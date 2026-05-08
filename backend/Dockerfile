# SkinVision API — production Dockerfile
#
# Used by HuggingFace Spaces (Docker SDK).
# HF Spaces listen on port 7860 by default.

FROM python:3.11-slim

WORKDIR /app

# System libraries needed by ultralytics / OpenCV / Pillow
RUN apt-get update && apt-get install -y --no-install-recommends \
        libglib2.0-0 \
        libsm6 \
        libxext6 \
        libxrender1 \
        libgl1 \
        libgomp1 \
        ca-certificates \
        curl \
    && rm -rf /var/lib/apt/lists/*

# Install Python deps first (cached layer)
COPY requirements.txt /app/
RUN pip install --no-cache-dir --upgrade pip \
    && pip install --no-cache-dir -r requirements.txt

# Copy application code + trained model
# (best.pt lives at /app/best.pt; we point YOLO_WEIGHTS_PATH at it)
COPY app/      /app/app/
COPY best.pt   /app/best.pt

# Tell yolo_service where to load weights from
ENV YOLO_WEIGHTS_PATH=/app/best.pt
# Hugging Face Spaces convention
ENV PORT=7860

EXPOSE 7860

# `${PORT}` is provided by HF Spaces; uvicorn reads it from env.
CMD ["sh", "-c", "uvicorn app.main:app --host 0.0.0.0 --port ${PORT}"]
