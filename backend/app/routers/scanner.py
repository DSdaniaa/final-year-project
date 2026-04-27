from fastapi import APIRouter, File, HTTPException, UploadFile

from app.core.security import CurrentUserDep
from app.core.supabase_client import get_supabase
from app.prompts.scanner_suggestions import (
    SCANNER_SUGGESTIONS_SYSTEM,
    build_user_prompt as build_scanner_prompt,
)
from app.services.openai_service import chat_json
from app.services.personalization import get_user_context
from app.services.storage_service import upload_scan_image
from app.services.yolo_service import predict_skin_conditions

router = APIRouter(prefix="/scan")


def _personalized_suggestions(user_id: str, detections: list[dict]) -> list[str]:
    """Ask OpenAI for 4 personalized suggestions given the detections.

    Falls back to the static suggestions baked into the YOLO mock if the
    AI call fails — the scanner never breaks because of an AI hiccup.
    """
    ctx = get_user_context(user_id)
    if not ctx.has_profile:
        return []

    try:
        raw = chat_json(
            system=SCANNER_SUGGESTIONS_SYSTEM,
            user=build_scanner_prompt(ctx.as_prompt_block(), detections),
            temperature=0.5,
            max_tokens=600,
        )
    except RuntimeError as e:
        print(f"[scanner] AI suggestions failed: {e}")
        return []

    items = raw.get("suggestions") or []
    return [str(s).strip() for s in items if s][:4]


@router.post("/skin")
async def scan_skin(
    user: CurrentUserDep,
    image: UploadFile = File(...),
):
    """
    Skin Scanner endpoint.

    Flow:
      1. Read uploaded image bytes.
      2. Upload to Supabase Storage.
      3. Run YOLO inference  (PLACEHOLDER — returns mock detections).
      4. Generate PERSONALIZED suggestions via OpenAI using the
         detections + user's survey profile.
      5. Persist scan_results row.
      6. Return everything.

    ⚠️  YOLOv8 model is NOT yet trained — `model_pending=true` in the
        response so the UI shows the "model integration pending" badge.
        BUT the suggestions ARE personalized and real.
    """
    image_bytes = await image.read()
    if len(image_bytes) > 5 * 1024 * 1024:
        raise HTTPException(status_code=413, detail="Image must be 5 MB or smaller.")

    # 1. Upload to storage (best-effort)
    image_url = ""
    try:
        upload = upload_scan_image(
            user_id=user.id,
            image_bytes=image_bytes,
            content_type=image.content_type or "image/jpeg",
        )
        image_url = upload["signed_url"] or upload["path"]
    except Exception as e:
        print(f"[scanner] storage upload failed: {e}")

    # 2. (Mock) detection
    prediction = predict_skin_conditions(image_bytes)
    detections = prediction["detections"]

    # 3. Personalized suggestions — overrides the generic ones from the mock
    ai_suggestions = _personalized_suggestions(user.id, detections)
    suggestions = ai_suggestions or prediction["suggestions"]
    personalized = bool(ai_suggestions)

    # 4. Persist scan result (best-effort)
    try:
        sb = get_supabase()
        sb.table("scan_results").insert(
            {
                "user_id": user.id,
                "image_url": image_url or "placeholder://no-image",
                "detections": detections,
                "suggestions": suggestions,
                "model_version": prediction["model_version"],
            }
        ).execute()
    except Exception as e:
        print(f"[scanner] db insert failed: {e}")

    return {
        "success": True,
        "data": {
            "image_url": image_url,
            "detections": detections,
            "suggestions": suggestions,
            "model_version": prediction["model_version"],
            "model_pending": True,
            "personalized": personalized,
        },
        "meta": {"version": "v1"},
    }


@router.get("/skin/history")
def scan_history(user: CurrentUserDep):
    """Return the user's past scans (most recent first)."""
    sb = get_supabase()
    result = (
        sb.table("scan_results")
        .select("id, image_url, detections, suggestions, model_version, created_at")
        .eq("user_id", user.id)
        .order("created_at", desc=True)
        .limit(20)
        .execute()
    )
    return {"success": True, "data": result.data or []}
