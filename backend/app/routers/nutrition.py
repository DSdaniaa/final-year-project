from fastapi import APIRouter, HTTPException

from app.core.security import CurrentUserDep
from app.prompts.nutrition import NUTRITION_SYSTEM, build_user_prompt
from app.schemas.nutrition import NutritionIn
from app.services.openai_service import chat_json
from app.services.personalization import get_user_context

router = APIRouter(prefix="/nutrition")


def _normalize(raw: dict) -> list[dict]:
    items = raw.get("items") or []
    if not isinstance(items, list):
        return []

    cleaned: list[dict] = []
    for item in items[:5]:
        if not isinstance(item, dict):
            continue
        food = str(item.get("food", "")).strip()
        if not food:
            continue
        cleaned.append({
            "food": food[:80],
            "why_for_you": str(item.get("why_for_you", "")).strip()[:400],
            "timing": str(item.get("timing", "")).strip()[:120],
            "portion": str(item.get("portion", "")).strip()[:120],
        })

    return cleaned


@router.post("/generate")
def generate_nutrition(payload: NutritionIn, user: CurrentUserDep):
    """
    Generate up to 5 personalized food suggestions. Pass `exclude_foods`
    on repeat calls to power the "Load More" experience.
    """
    ctx = get_user_context(user.id)

    user_prompt = build_user_prompt(
        profile_block=ctx.as_prompt_block(),
        exclude_foods=payload.exclude_foods,
        target_count=payload.target_count,
    )

    try:
        raw = chat_json(
            system=NUTRITION_SYSTEM,
            user=user_prompt,
            temperature=0.6,
            max_tokens=1200,
        )
    except RuntimeError as e:
        raise HTTPException(status_code=502, detail=str(e))

    items = _normalize(raw)

    return {
        "success": True,
        "data": {
            "items": items,
            "personalized": ctx.has_profile,
        },
        "meta": {"version": "v1"},
    }
