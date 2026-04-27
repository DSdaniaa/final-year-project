"""Helpers for uploading user images to Supabase Storage."""

from __future__ import annotations

import uuid
from typing import Final

from app.core.config import settings
from app.core.supabase_client import get_supabase

# Signed URLs are good for 1 year by default — long enough for FYP demos
# and history views without re-signing on every read.
SIGNED_URL_TTL_SECONDS: Final[int] = 60 * 60 * 24 * 365


def upload_user_image(
    *,
    user_id: str,
    bucket: str,
    image_bytes: bytes,
    content_type: str = "image/jpeg",
    filename_hint: str = "scan",
) -> dict:
    """
    Upload an image to `bucket/<user_id>/<uuid>.jpg` and return both the
    storage path and a long-lived signed URL.

    Returns:
        {
          "path": "<user_id>/<uuid>.jpg",
          "signed_url": "https://...supabase.co/storage/v1/object/sign/...",
        }
    """
    sb = get_supabase()
    ext = ".jpg" if "jpeg" in content_type else ("." + content_type.split("/")[-1])
    path = f"{user_id}/{filename_hint}_{uuid.uuid4().hex}{ext}"

    sb.storage.from_(bucket).upload(
        path=path,
        file=image_bytes,
        file_options={"content-type": content_type, "upsert": "false"},
    )

    signed = sb.storage.from_(bucket).create_signed_url(
        path, SIGNED_URL_TTL_SECONDS
    )
    # supabase-py returns either {"signedURL": ...} or {"signedUrl": ...}
    signed_url = signed.get("signedURL") or signed.get("signedUrl") or ""

    return {"path": path, "signed_url": signed_url}


def upload_scan_image(user_id: str, image_bytes: bytes, content_type: str) -> dict:
    return upload_user_image(
        user_id=user_id,
        bucket=settings.SUPABASE_BUCKET_SCANS,
        image_bytes=image_bytes,
        content_type=content_type,
        filename_hint="scan",
    )
