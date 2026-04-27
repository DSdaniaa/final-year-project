"""Image preprocessing for OpenAI vision calls.

Phone-camera photos are routinely 3–5 MB / 4000 px wide. Sending those
to GPT-4o-mini in 'low' detail makes text unreadable; in 'high' detail
they cost more and take longer. The sweet spot is to resize to ~1280 px
on the longest side with quality 85 JPEG and use 'high' detail — the
label text stays crisp, the call stays under 5s, cost stays under $0.01.
"""

from __future__ import annotations

import io

from PIL import Image, ImageOps

# Max longest-edge after resize. 1280 keeps small text readable while
# staying well under OpenAI's 'high' detail break-even point (~768 tile size).
MAX_DIMENSION = 1280

# JPEG quality. 85 is the standard "indistinguishable from original" mark.
JPEG_QUALITY = 85


def prepare_for_vision(image_bytes: bytes) -> tuple[bytes, str]:
    """
    Resize + re-encode an image so it's optimal for OpenAI vision.

    Returns: (jpeg_bytes, content_type)
    """
    try:
        img = Image.open(io.BytesIO(image_bytes))
    except Exception:
        # Not a valid image — pass through unchanged so the model can complain.
        return image_bytes, "image/jpeg"

    # Honor EXIF rotation so mobile portraits aren't sideways.
    img = ImageOps.exif_transpose(img)

    # Drop alpha if any — JPEG doesn't support it.
    if img.mode in ("RGBA", "LA", "P"):
        bg = Image.new("RGB", img.size, (255, 255, 255))
        bg.paste(img, mask=img.split()[-1] if img.mode == "RGBA" else None)
        img = bg
    elif img.mode != "RGB":
        img = img.convert("RGB")

    # Resize if larger than max dim
    longest = max(img.size)
    if longest > MAX_DIMENSION:
        scale = MAX_DIMENSION / longest
        new_size = (int(img.size[0] * scale), int(img.size[1] * scale))
        img = img.resize(new_size, Image.Resampling.LANCZOS)

    out = io.BytesIO()
    img.save(out, format="JPEG", quality=JPEG_QUALITY, optimize=True)
    return out.getvalue(), "image/jpeg"
