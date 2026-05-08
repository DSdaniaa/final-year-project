from collections import defaultdict

from fastapi import APIRouter, File, HTTPException, UploadFile

from app.core.security import CurrentUserDep
from app.core.supabase_client import get_supabase
from app.prompts.scanner_suggestions import (
    GENERAL_RECOMMENDATIONS_SYSTEM,
    SCANNER_RECOMMENDATIONS_SYSTEM,
    build_general_user_prompt,
    build_user_prompt as build_scanner_prompt,
)
from app.services.openai_service import chat_json
from app.services.personalization import get_user_context
from app.services.storage_service import upload_scan_image
from app.services.yolo_service import predict_skin_conditions

router = APIRouter(prefix="/scan")


# Minimum number of detections per class before we consider it "real".
# Only Acne requires ≥2 spots — a single isolated pimple is normal and
# we don't want to alarm the user. Every other class (Dark Circles,
# Redness, Hyperpigmentation, Wrinkles) is meaningful even when detected
# in just one region.
MIN_COUNT_PER_CLASS: dict[str, int] = {
    "Acne":              2,
    "Dark Circles":      1,
    "Redness":           1,
    "Hyperpigmentation": 1,
    "Wrinkles":          1,
}
DEFAULT_MIN_COUNT = 1


def _severity_from_confidence(conf: float) -> str:
    if conf >= 0.75: return "severe"
    if conf >= 0.55: return "moderate"
    return "mild"


def _aggregate_by_class(detections: list[dict]) -> tuple[list[dict], set[str]]:
    """
    Group raw detections by class and drop classes with too few detections
    (likely false positives). Returns:
      - summary: one entry per surviving class, sorted by max confidence
      - surviving_classes: set of class names that passed the count filter
    """
    grouped: dict[str, list[dict]] = defaultdict(list)
    for d in detections:
        grouped[d["class"]].append(d)

    summary: list[dict] = []
    surviving: set[str] = set()

    for class_name, dets in grouped.items():
        min_required = MIN_COUNT_PER_CLASS.get(class_name, DEFAULT_MIN_COUNT)
        if len(dets) < min_required:
            continue   # too few — likely noise, drop

        confidences = [float(d["confidence"]) for d in dets]
        max_conf = max(confidences)
        avg_conf = sum(confidences) / len(confidences)
        severity = _severity_from_confidence(max_conf)

        surviving.add(class_name)
        summary.append({
            "class": class_name,
            "count": len(dets),
            "avg_confidence": round(avg_conf, 3),
            "max_confidence": round(max_conf, 3),
            "severity": severity,
        })

    summary.sort(key=lambda s: -s["max_confidence"])
    return summary, surviving


def _enrich_with_recommendations(
    user_id: str,
    summary: list[dict],
) -> tuple[list[dict], bool]:
    """Attach chemical/herbal/nutrition recs from OpenAI to each condition."""
    if not summary:
        return summary, False

    ctx = get_user_context(user_id)
    if not ctx.has_profile:
        for s in summary:
            s["chemical_suggestions"] = []
            s["herbal_remedy"] = ""
            s["nutrition_tip"] = ""
        return summary, False

    try:
        raw = chat_json(
            system=SCANNER_RECOMMENDATIONS_SYSTEM,
            user=build_scanner_prompt(ctx.as_prompt_block(), summary),
            temperature=0.4,
            max_tokens=1600,
        )
    except RuntimeError as e:
        print(f"[scanner] AI recs failed: {e}")
        for s in summary:
            s["chemical_suggestions"] = []
            s["herbal_remedy"] = ""
            s["nutrition_tip"] = ""
        return summary, False

    by_class = {}
    for r in raw.get("conditions", []) or []:
        if not isinstance(r, dict): continue
        cname = str(r.get("class", "")).strip()
        if not cname: continue
        chem = r.get("chemical_suggestions") or []
        if not isinstance(chem, list): chem = []
        chem = [str(s).strip()[:300] for s in chem if str(s).strip()][:4]
        by_class[cname] = {
            "chemical_suggestions": chem,
            "herbal_remedy": str(r.get("herbal_remedy", "")).strip()[:400],
            "nutrition_tip":  str(r.get("nutrition_tip", "")).strip()[:400],
        }

    for s in summary:
        rec = by_class.get(s["class"], {})
        s["chemical_suggestions"] = rec.get("chemical_suggestions", [])
        s["herbal_remedy"] = rec.get("herbal_remedy", "")
        s["nutrition_tip"] = rec.get("nutrition_tip", "")

    return summary, True


def _general_recommendations(user_id: str) -> dict | None:
    """Generic healthy-skin recommendations when nothing concerning was detected."""
    ctx = get_user_context(user_id)
    if not ctx.has_profile:
        return None

    try:
        raw = chat_json(
            system=GENERAL_RECOMMENDATIONS_SYSTEM,
            user=build_general_user_prompt(ctx.as_prompt_block()),
            temperature=0.5,
            max_tokens=800,
        )
    except RuntimeError as e:
        print(f"[scanner] general recs failed: {e}")
        return None

    chem = raw.get("chemical_suggestions") or []
    if not isinstance(chem, list): chem = []
    chem = [str(s).strip()[:300] for s in chem if str(s).strip()][:4]

    return {
        "chemical_suggestions": chem,
        "herbal_remedy":  str(raw.get("herbal_remedy", "")).strip()[:400],
        "nutrition_tip":  str(raw.get("nutrition_tip", "")).strip()[:400],
    }


@router.post("/skin")
async def scan_skin(
    user: CurrentUserDep,
    image: UploadFile = File(...),
):
    """
    Skin Scanner endpoint — final.

    Pipeline:
      1. Upload image to Supabase Storage.
      2. Real YOLOv8 inference (5 classes).
      3. Aggregate per class — DROP classes with too few detections
         (per-class minimums; e.g. need ≥2 acne spots to count).
      4. If anything survived → ask OpenAI for per-class
         chemical/herbal/nutrition recs.
         Otherwise → ask OpenAI for general healthy-skin recs.
      5. Persist + return.

    Response shape:
      data.detections — only for surviving classes (so bbox overlay
                        won't show isolated false positives)
      data.summary    — one entry per surviving class (with full recs)
      data.general_recommendations — only present when summary is empty
    """
    image_bytes = await image.read()
    if len(image_bytes) > 5 * 1024 * 1024:
        raise HTTPException(status_code=413, detail="Image must be 5 MB or smaller.")

    # 1. Upload (best-effort)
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

    # 2. Real YOLO
    prediction = predict_skin_conditions(image_bytes)
    raw_detections = prediction["detections"]

    # 3. Aggregate + filter
    summary, surviving = _aggregate_by_class(raw_detections)
    # Drop bbox detections for filtered-out classes
    detections = [d for d in raw_detections if d["class"] in surviving]

    # 4. Recommendations branch
    general_recs: dict | None = None
    personalized: bool

    if summary:
        summary, personalized = _enrich_with_recommendations(user.id, summary)
    else:
        general_recs = _general_recommendations(user.id)
        personalized = general_recs is not None

    # 5. Persist (best-effort)
    flat_suggestions = []
    for s in summary:
        flat_suggestions.extend(s.get("chemical_suggestions", []))
    if not flat_suggestions and general_recs:
        flat_suggestions.extend(general_recs.get("chemical_suggestions", []))

    try:
        sb = get_supabase()
        sb.table("scan_results").insert(
            {
                "user_id": user.id,
                "image_url": image_url or "placeholder://no-image",
                "detections": detections,
                "suggestions": flat_suggestions,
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
            "summary": summary,
            "general_recommendations": general_recs,
            "model_version": prediction["model_version"],
            "model_pending": prediction.get("model_pending", False),
            "personalized": personalized,
        },
        "meta": {"version": "v3"},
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
