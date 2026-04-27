# SkinVision — ML Model (YOLOv8)

> **Status:** ⚠️ Deferred — backend currently returns mock predictions.

## What goes here

| Folder | Contents |
|--------|----------|
| `dataset/` | Your 5-class skin condition dataset (gitignored — too large) |
| `notebooks/` | Training experiments (`train_yolov8.ipynb`) |
| `weights/` | Trained `.pt` files (gitignored) |
| `inference/` | Standalone predict script for verification |

## Training plan

1. Organize dataset in YOLO format:
   ```
   dataset/
   ├── images/{train,val,test}/*.jpg
   └── labels/{train,val,test}/*.txt
   ```
2. Edit `classes.yaml` with your 5 classes.
3. Run `notebooks/train_yolov8.ipynb` (uses Ultralytics).
4. Export best weights to `weights/best.pt`.
5. Update `backend/app/services/yolo_service.py` to use the real model
   (see the commented-out template in that file).

## When ready to integrate

```python
# backend/requirements.txt — uncomment:
ultralytics==8.3.0

# Then in backend/app/services/yolo_service.py,
# replace `predict_skin_conditions` with the real implementation.
```

No router, schema, or frontend changes needed — the contract stays the same.
