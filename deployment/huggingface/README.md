---
title: SkinVision API
emoji: 🌿
colorFrom: green
colorTo: pink
sdk: docker
app_port: 7860
pinned: false
license: mit
---

# SkinVision API

Backend for the SkinVision Final Year Project — AI-powered skincare PWA.

## Stack

- **FastAPI** REST API
- **YOLOv8s** trained on 5 skin conditions (Acne, Dark Circles, Redness, Hyperpigmentation, Wrinkles)
- **OpenAI** for personalized chemical / herbal / nutrition recommendations
- **Supabase** for auth + storage

## Endpoints

- `POST /api/v1/scan/skin` — skin condition detection + per-class recommendations
- `POST /api/v1/scan/ingredients` — vision OCR + product label safety verdict
- `POST /api/v1/remedies/generate` — personalized herbal remedies
- `POST /api/v1/nutrition/generate` — personalized nutrition tips
- `POST /api/v1/chat/message` — skincare-only chatbot
- `POST /api/v1/survey` — user onboarding survey
- `GET  /api/v1/health` — health check

## Auth

All endpoints (except `/health`) require a Supabase JWT in the `Authorization: Bearer <token>` header.

Frontend: <https://github.com/DSdaniaa/final-year-project>
