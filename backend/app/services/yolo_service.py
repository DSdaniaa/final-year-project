"""
YOLOv8 Skin Condition Detector — PLACEHOLDER.

⚠️  Real model is NOT yet trained. This module returns mock predictions
    so the rest of the app (UI, storage, history) can be built end-to-end.

When the trained model lands at `ml-model/weights/best.pt`:
    1. Add `ultralytics==8.x` to requirements.txt (already commented in).
    2. Replace `predict_skin_conditions` with the real inference function
       below (see _real_predict_template).
    3. No router or schema changes needed.
"""

from __future__ import annotations


# ─── Public API ──────────────────────────────────────────────────────
def predict_skin_conditions(image_bytes: bytes) -> dict:
    """Mock skin scanner output. Same shape as future real model."""
    return {
        "detections": [
            {
                "class": "Acne",
                "confidence": 0.87,
                "severity": "moderate",
                "bbox": [120, 145, 220, 245],
            },
            {
                "class": "Dark Spots",
                "confidence": 0.62,
                "severity": "mild",
                "bbox": [80, 300, 160, 360],
            },
        ],
        "suggestions": [
            "Use a salicylic acid cleanser twice daily.",
            "Apply non-comedogenic moisturizer morning and night.",
            "Wear SPF 30+ sunscreen during the day.",
            "Consult a dermatologist if condition worsens after 4 weeks.",
        ],
        "model_version": "placeholder-v0",
        "model_pending": True,
    }


# ─── Future real implementation (commented) ──────────────────────────
# def _real_predict_template(image_bytes: bytes) -> dict:
#     from ultralytics import YOLO
#     from PIL import Image
#     import io
#
#     model = YOLO("../ml-model/weights/best.pt")
#     img = Image.open(io.BytesIO(image_bytes))
#     results = model(img)[0]
#
#     detections = []
#     for box in results.boxes:
#         cls_id = int(box.cls[0])
#         detections.append({
#             "class": model.names[cls_id],
#             "confidence": float(box.conf[0]),
#             "severity": _severity_from_confidence(float(box.conf[0])),
#             "bbox": box.xyxy[0].tolist(),
#         })
#
#     return {
#         "detections": detections,
#         "suggestions": _generate_suggestions(detections),
#         "model_version": "yolov8-skin-v1",
#         "model_pending": False,
#     }
