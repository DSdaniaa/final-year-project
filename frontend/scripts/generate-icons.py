"""
Generate PWA icons for SkinVision in the project palette.

Outputs into ../public/icons/:
  icon-192.png         (Android home screen, any purpose)
  icon-512.png         (splash, any purpose)
  maskable-512.png     (Android adaptive — has 20% safe-zone padding)
  apple-touch-icon.png (180x180 — iOS home screen)
  favicon-32.png       (browser tab)

Run from project root once:
  python frontend/scripts/generate-icons.py

Requires Pillow (already in backend/requirements.txt).
"""

from pathlib import Path

from PIL import Image, ImageDraw, ImageFilter, ImageFont

SAGE_700  = (66, 83, 63)
CREAM_50  = (253, 250, 243)
CREAM_200 = (245, 240, 230)
BLUSH_300 = (244, 214, 197)

OUT_DIR = Path(__file__).resolve().parent.parent / "public" / "icons"


def _draw_logo(size: int, padding_ratio: float = 0.0):
    """
    Compose one icon: cream background, sage rounded square, white 'S' glyph.
    `padding_ratio` adds inner safe-zone (used for maskable icons).
    """
    img = Image.new("RGBA", (size, size), CREAM_200 + (255,))
    draw = ImageDraw.Draw(img)

    inset = int(size * padding_ratio / 2)
    inner = size - 2 * inset

    # Soft blush blob in the corner for warmth
    blob = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    blob_draw = ImageDraw.Draw(blob)
    blob_draw.ellipse(
        (size * 0.55, -size * 0.15, size * 1.15, size * 0.45),
        fill=BLUSH_300 + (180,),
    )
    blob = blob.filter(ImageFilter.GaussianBlur(size // 18))
    img.alpha_composite(blob)

    # Rounded square in sage
    radius = int(inner * 0.28)
    sq = Image.new("RGBA", (inner, inner), (0, 0, 0, 0))
    sq_draw = ImageDraw.Draw(sq)
    sq_draw.rounded_rectangle((0, 0, inner, inner), radius=radius, fill=SAGE_700 + (255,))
    img.alpha_composite(sq, (inset, inset))

    # 'S' glyph centered
    glyph = "S"
    font_size = int(inner * 0.62)
    font = None
    for name in ("georgia.ttf", "Georgia.ttf", "DejaVuSerif.ttf", "arial.ttf"):
        try:
            font = ImageFont.truetype(name, font_size)
            break
        except OSError:
            continue
    if font is None:
        font = ImageFont.load_default()

    bbox = draw.textbbox((0, 0), glyph, font=font)
    text_w = bbox[2] - bbox[0]
    text_h = bbox[3] - bbox[1]
    x = (size - text_w) // 2 - bbox[0]
    y = (size - text_h) // 2 - bbox[1] - int(inner * 0.04)
    draw.text((x, y), glyph, fill=CREAM_50 + (255,), font=font)

    return img


def main():
    OUT_DIR.mkdir(parents=True, exist_ok=True)

    targets = [
        ("icon-192.png",         192, 0.0),
        ("icon-512.png",         512, 0.0),
        ("maskable-512.png",     512, 0.20),  # 20% safe-zone padding
        ("apple-touch-icon.png", 180, 0.0),
        ("favicon-32.png",       32,  0.0),
    ]

    for filename, size, padding in targets:
        img = _draw_logo(size, padding_ratio=padding)
        out = OUT_DIR / filename
        img.save(out, format="PNG", optimize=True)
        print(f"  wrote {out.name}  ({size}x{size})")

    print(f"\nDone. {len(targets)} icons in {OUT_DIR}")


if __name__ == "__main__":
    main()
