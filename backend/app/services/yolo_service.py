"""
YOLOv8 Skin Condition Detector — REAL INFERENCE.

Trained 2026-05-04 on a merged Roboflow dataset (3,535 images).
Final 5 classes:
    0 Acne, 1 Dark Circles, 2 Redness, 3 Hyperpigmentation, 4 Wrinkles

Test-set accuracy (mAP@50): 54.7% overall
    Dark Circles  81%   ← strongest
    Acne          66%
    Redness       58%
    Hyperpigmentation  42%
    Wrinkles      27%   ← weakest (model less reliable on thin features)

Inference is tuned for ACCURACY over speed:
- Test-time augmentation (TTA) — averages multiple flipped/scaled versions
- Per-class confidence thresholds — weak classes need higher confidence to avoid spamming the user
- IoU threshold for NMS to dedupe overlapping boxes

The model is loaded once at module import; subsequent calls reuse the in-memory model.
"""

from __future__ import annotations

import io
import os
from functools import lru_cache
from pathlib import Path
from typing import Final

from PIL import Image

# Class names — must match the order used during training
CLASS_NAMES: Final[tuple[str, ...]] = (
    "Acne",
    "Dark Circles",
    "Redness",
    "Hyperpigmentation",
    "Wrinkles",
)

# Per-class confidence thresholds. Detections below the threshold are dropped.
# Stronger classes can use the default 0.25; weaker classes need higher
# confidence so we don't flood the user with noisy predictions.
CLASS_CONF_THRESHOLDS: Final[dict[int, float]] = {
    0: 0.30,   # Acne          — strong (~66% mAP)
    1: 0.30,   # Dark Circles  — strongest (~81% mAP)
    2: 0.35,   # Redness       — medium
    3: 0.45,   # Hyperpigmentation — weak, raise bar
    4: 0.50,   # Wrinkles      — weakest, only show when very confident
}

# Global NMS threshold (higher = keeps more overlapping detections)
IOU_THRESHOLD: Final[float] = 0.45

# Cap detections returned per class to avoid overwhelming the UI
MAX_PER_CLASS: Final[int] = 8

# Resolve the weights file.
# Local dev: backend runs from `backend/` so we go up one level to find
# ml-model/weights/best.pt.
# Production (HuggingFace Space, etc.): set YOLO_WEIGHTS_PATH env var.
_DEFAULT_WEIGHTS = (
    Path(__file__).resolve().parents[3] / "ml-model" / "weights" / "best.pt"
)
_WEIGHTS_PATH = Path(os.environ.get("YOLO_WEIGHTS_PATH", _DEFAULT_WEIGHTS))

MODEL_VERSION: Final[str] = "yolov8s-bbox-v1"


@lru_cache(maxsize=1)
def _load_model():
    """Lazy-load the YOLO model exactly once per process."""
    from ultralytics import YOLO  # local import — keeps module-load fast

    if not _WEIGHTS_PATH.exists():
        raise RuntimeError(
            f"YOLO weights not found at {_WEIGHTS_PATH}. "
            f"Place best.pt at ml-model/weights/best.pt."
        )
    model = YOLO(str(_WEIGHTS_PATH))
    return model


def _severity_from_confidence(conf: float) -> str:
    """Map detection confidence to user-facing severity label."""
    if conf >= 0.75:
        return "severe"
    if conf >= 0.55:
        return "moderate"
    return "mild"


def _aggregate_severity(class_dets: list[dict]) -> str:
    """When multiple lesions of the same class are detected, pick the worst."""
    order = {"mild": 0, "moderate": 1, "severe": 2}
    worst = max((d["severity"] for d in class_dets), key=lambda s: order[s])
    return worst


def predict_skin_conditions(image_bytes: bytes) -> dict:
    """
    Run real YOLO inference on a single image.

    Returns the SAME shape the previous mock returned, so the rest of the
    pipeline (scanner router, frontend) needs zero changes.
    """
    model = _load_model()

    # Decode the image (PIL handles JPEG/PNG/WebP)
    img = Image.open(io.BytesIO(image_bytes)).convert("RGB")

    # Inference with test-time augmentation for ~1-3% accuracy boost
    results = model.predict(
        img,
        conf=0.20,           # initial low threshold; we filter further below
        iou=IOU_THRESHOLD,
        augment=True,        # TTA — flips + scales, slower but more accurate
        verbose=False,
        max_det=50,
    )

    if not results:
        return _empty_response()

    res = results[0]
    boxes = res.boxes

    if boxes is None or len(boxes) == 0:
        return _empty_response()

    # Build raw detection list, filtered by per-class threshold
    raw: list[dict] = []
    cls_arr = boxes.cls.cpu().numpy().astype(int)
    conf_arr = boxes.conf.cpu().numpy()
    xyxy = boxes.xyxyn.cpu().numpy()  # normalized [0,1] xyxy

    for i in range(len(cls_arr)):
        cid = int(cls_arr[i])
        if cid >= len(CLASS_NAMES):
            continue
        conf = float(conf_arr[i])
        if conf < CLASS_CONF_THRESHOLDS.get(cid, 0.30):
            continue
        x1, y1, x2, y2 = xyxy[i]
        raw.append({
            "class_id": cid,
            "class": CLASS_NAMES[cid],
            "confidence": round(conf, 3),
            "severity": _severity_from_confidence(conf),
            "bbox": [round(float(v), 4) for v in (x1, y1, x2, y2)],
        })

    # Sort by confidence (highest first), then cap per class
    raw.sort(key=lambda d: -d["confidence"])
    capped: list[dict] = []
    counts: dict[int, int] = {}
    for d in raw:
        cid = d["class_id"]
        if counts.get(cid, 0) >= MAX_PER_CLASS:
            continue
        counts[cid] = counts.get(cid, 0) + 1
        capped.append(d)

    # The frontend gets a flat list. We strip class_id (internal only).
    detections = [{k: v for k, v in d.items() if k != "class_id"} for d in capped]

    # Static fallback suggestions in case the OpenAI personalizer fails.
    # The scanner router will normally override these with personalized text.
    suggestions = _default_suggestions(capped)

    return {
        "detections": detections,
        "suggestions": suggestions,
        "model_version": MODEL_VERSION,
        "model_pending": False,
    }


def _empty_response() -> dict:
    return {
        "detections": [],
        "suggestions": [
            "No specific skin concerns were detected with high confidence.",
            "Continue your usual routine and protect your skin from the sun.",
            "Consider rescanning in better lighting if you have specific concerns.",
        ],
        "model_version": MODEL_VERSION,
        "model_pending": False,
    }


def _default_suggestions(detections: list[dict]) -> list[str]:
    if not detections:
        return [
            "No clear concerns detected — keep up your current routine.",
            "Use SPF 30+ daily and stay hydrated.",
        ]

    by_class: dict[int, list[dict]] = {}
    for d in detections:
        by_class.setdefault(d["class_id"], []).append(d)

    tips_by_class = {
        0: "Use a salicylic acid or benzoyl peroxide cleanser twice daily for acne.",
        1: "Apply a vitamin C or caffeine eye serum each morning for dark circles.",
        2: "Choose fragrance-free, calming products with niacinamide or centella for redness.",
        3: "Use vitamin C, niacinamide, or AHA exfoliants to fade hyperpigmentation.",
        4: "Add a retinoid at night and a peptide moisturizer to soften wrinkles.",
    }

    out = []
    for cid in sorted(by_class.keys(), key=lambda c: -max(d["confidence"] for d in by_class[c])):
        tip = tips_by_class.get(cid)
        if tip:
            out.append(tip)
    out.append("Always patch-test new actives and consult a dermatologist if concerns persist.")
    return out[:4]
