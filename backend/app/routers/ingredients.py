from fastapi import APIRouter, File, HTTPException, UploadFile

from app.core.config import settings
from app.core.security import CurrentUserDep
from app.core.supabase_client import get_supabase
from app.prompts.ingredients import INGREDIENT_SYSTEM, build_user_prompt
from app.services.image_utils import prepare_for_vision
from app.services.openai_service import chat_json
from app.services.personalization import get_user_context
from app.services.storage_service import upload_user_image

router = APIRouter(prefix="/scan")


def _normalize_analysis(raw: dict) -> dict:
    """Coerce model output into our strict response shape (defensive)."""
    ingredients = raw.get("ingredients") or []
    if not isinstance(ingredients, list):
        ingredients = []

    cleaned = []
    for item in ingredients[:60]:  # hard cap to keep payload sane
        if isinstance(item, str):
            cleaned.append({"name": item, "concern_for_user": False, "note": None})
        elif isinstance(item, dict) and item.get("name"):
            cleaned.append({
                "name": str(item["name"])[:120],
                "concern_for_user": bool(item.get("concern_for_user", False)),
                "note": (str(item["note"])[:300] if item.get("note") else None),
            })

    score = int(raw.get("suitability_score", 0))
    score = max(0, min(100, score))

    verdict = raw.get("verdict", "caution")
    if verdict not in ("safe", "caution", "avoid"):
        verdict = "caution"

    reasoning = str(raw.get("reasoning", "")).strip() or "No reasoning provided."

    return {
        "ingredients": cleaned,
        "suitability_score": score,
        "verdict": verdict,
        "reasoning": reasoning,
    }


@router.post("/ingredients")
async def scan_ingredients(
    user: CurrentUserDep,
    image: UploadFile = File(...),
):
    """
    Vision OCR + personalized verdict for a product label.

    Flow:
      1. Read image (≤5 MB).
      2. Upload to Supabase Storage `ingredient-images/<user>/<uuid>.jpg`.
      3. Fetch the user's survey context.
      4. Send image + profile to GPT-4o-mini (vision) → JSON verdict.
      5. Persist row in `ingredient_analysis`.
      6. Return verdict to client.
    """
    image_bytes = await image.read()
    if len(image_bytes) > 5 * 1024 * 1024:
        raise HTTPException(status_code=413, detail="Image must be 5 MB or smaller.")

    content_type = image.content_type or "image/jpeg"

    # 1. Upload image (best-effort)
    image_url = ""
    try:
        upload = upload_user_image(
            user_id=user.id,
            bucket=settings.SUPABASE_BUCKET_INGREDIENTS,
            image_bytes=image_bytes,
            content_type=content_type,
            filename_hint="label",
        )
        image_url = upload["signed_url"] or upload["path"]
    except Exception as e:
        print(f"[ingredients] storage upload failed: {e}")

    # 2. Build personalized prompt
    ctx = get_user_context(user.id)
    profile_block = ctx.as_prompt_block()
    user_prompt = build_user_prompt(profile_block)

    # 3. Resize for vision (phone photos are huge — slow + expensive otherwise)
    vision_bytes, vision_mime = prepare_for_vision(image_bytes)

    # 4. Vision call to OpenAI
    try:
        raw = chat_json(
            system=INGREDIENT_SYSTEM,
            user=user_prompt,
            image_bytes=vision_bytes,
            image_mime=vision_mime,
            temperature=0.3,
            max_tokens=1200,
        )
    except RuntimeError as e:
        raise HTTPException(status_code=502, detail=str(e))

    analysis = _normalize_analysis(raw)

    # 4. Persist (best-effort)
    try:
        sb = get_supabase()
        sb.table("ingredient_analysis").insert(
            {
                "user_id": user.id,
                "image_url": image_url or "placeholder://no-image",
                "extracted_text": ", ".join(i["name"] for i in analysis["ingredients"]),
                "ingredients": [i["name"] for i in analysis["ingredients"]],
                "suitability_score": analysis["suitability_score"],
                "verdict": analysis["verdict"],
                "reasoning": analysis["reasoning"],
            }
        ).execute()
    except Exception as e:
        print(f"[ingredients] db insert failed: {e}")

    return {
        "success": True,
        "data": {
            "image_url": image_url,
            "personalized": ctx.has_profile,
            **analysis,
        },
        "meta": {"version": "v1"},
    }
