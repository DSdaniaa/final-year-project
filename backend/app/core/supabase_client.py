from functools import lru_cache

from supabase import Client, create_client

from app.core.config import settings


@lru_cache(maxsize=1)
def get_supabase() -> Client:
    """Service-role client. Bypasses RLS — use only on the backend."""
    return create_client(settings.SUPABASE_URL, settings.SUPABASE_SERVICE_ROLE_KEY)


@lru_cache(maxsize=1)
def get_supabase_anon() -> Client:
    """Anonymous client. Respects RLS."""
    return create_client(settings.SUPABASE_URL, settings.SUPABASE_ANON_KEY)
