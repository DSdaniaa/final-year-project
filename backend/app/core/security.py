"""
JWT verification — delegated to Supabase.

Why not verify locally with PyJWT?
  Supabase signs user-session JWTs with ES256 on modern projects (asymmetric
  keys, rotated automatically). Local verification would require fetching and
  caching the JWKS, which adds complexity for no real benefit. Calling
  `supabase.auth.get_user(token)` lets Supabase do the cryptography for us
  and works regardless of which algorithm or key version they use.

The trade-off is one extra HTTP round-trip per request (~50–150 ms). For an
FYP-scale workload this is negligible; in production you'd add an LRU cache
keyed by token fingerprint with a short TTL.
"""

from typing import Annotated

from fastapi import Depends, Header, HTTPException, status
from pydantic import BaseModel

from app.core.supabase_client import get_supabase_anon


class CurrentUser(BaseModel):
    id: str
    email: str | None = None


def get_current_user(
    authorization: Annotated[str | None, Header()] = None,
) -> CurrentUser:
    if not authorization or not authorization.lower().startswith("bearer "):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Missing or malformed Authorization header.",
        )

    token = authorization.split(" ", 1)[1].strip()
    if not token:
        raise HTTPException(status_code=401, detail="Empty bearer token.")

    sb = get_supabase_anon()
    try:
        response = sb.auth.get_user(token)
    except Exception as e:
        raise HTTPException(status_code=401, detail=f"Invalid token: {e}")

    user = getattr(response, "user", None)
    if user is None or not user.id:
        raise HTTPException(status_code=401, detail="Token did not resolve to a user.")

    return CurrentUser(id=user.id, email=user.email)


CurrentUserDep = Annotated[CurrentUser, Depends(get_current_user)]
