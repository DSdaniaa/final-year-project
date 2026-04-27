from fastapi import APIRouter, HTTPException

from app.core.security import CurrentUserDep
from app.prompts.remedies import REMEDIES_SYSTEM, build_user_prompt
from app.schemas.remedy import RemediesIn
from app.services.openai_service import chat_json
from app.services.personalization import get_user_context

router = APIRouter(prefix="/remedies")


def _normalize(raw: dict, available: list[str]) -> list[dict]:
    """Coerce model output → strict list, capped at 5 items."""
    items = raw.get("remedies") or []
    if not isinstance(items, list):
        return []

    available_lower = {x.lower().strip() for x in available}
    cleaned: list[dict] = []
    for item in items[:5]:
        if not isinstance(item, dict):
            continue

        title = str(item.get("title", "")).strip()
        if not title:
            continue

        ingredients_used = item.get("ingredients_used") or []
        if not isinstance(ingredients_used, list):
            ingredients_used = []
        # Drop any ingredient the model hallucinated outside the available list
        ingredients_used = [
            str(i).strip()
            for i in ingredients_used
            if str(i).strip().lower() in available_lower
        ]
        if not ingredients_used:
            continue

        preparation = item.get("preparation") or []
        if isinstance(preparation, str):
            preparation = [preparation]
        if not isinstance(preparation, list):
            preparation = []
        preparation = [str(s).strip()[:300] for s in preparation if str(s).strip()][:8]

        cleaned.append({
            "title": title[:120],
            "ingredients_used": ingredients_used,
            "preparation": preparation,
            "usage": str(item.get("usage", "")).strip()[:300],
            "timing": str(item.get("timing", "")).strip()[:120],
            "benefits": str(item.get("benefits", "")).strip()[:300],
        })

    return cleaned


@router.post("/generate")
def generate_remedies(payload: RemediesIn, user: CurrentUserDep):
    """
    Generate up to 5 personalized herbal remedies using ONLY the
    ingredients the user said they have. Pass `exclude_titles` on
    repeat calls to drive the "Load More" experience.
    """
    ctx = get_user_context(user.id)

    user_prompt = build_user_prompt(
        profile_block=ctx.as_prompt_block(),
        available=payload.ingredients,
        exclude_titles=payload.exclude_titles,
        target_count=payload.target_count,
    )

    try:
        raw = chat_json(
            system=REMEDIES_SYSTEM,
            user=user_prompt,
            temperature=0.7,
            max_tokens=1800,
        )
    except RuntimeError as e:
        raise HTTPException(status_code=502, detail=str(e))

    remedies = _normalize(raw, payload.ingredients)

    return {
        "success": True,
        "data": {
            "remedies": remedies,
            "personalized": ctx.has_profile,
        },
        "meta": {"version": "v1"},
    }
