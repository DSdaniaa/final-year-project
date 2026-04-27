# SkinVision 🌿

> **AI-Powered Smart Skincare Progressive Web App** — Final Year Project

A mobile-first PWA combining computer vision, generative AI, and personalized survey data to deliver tailored skincare insights.

## ✨ Features

- 📸 **Skin Scanner** — YOLOv8-powered detection (custom 5-class model)
- 🧴 **Ingredient Scanner** — OCR + AI verdict on product labels
- 🌱 **Herbal Remedies** — generated from ingredients you already have at home
- 🥗 **Nutrition** — personalized food guidance
- 💬 **Skincare Assistant** — focused chatbot with strict topic guardrails

## 🛠 Tech Stack

| Layer | Tech |
|-------|------|
| Frontend | Next.js 14 (App Router) · Tailwind · shadcn/ui · Framer Motion · next-pwa |
| Backend  | FastAPI · Pydantic · supabase-py · OpenAI |
| Database | Supabase (Postgres + Auth + Storage) |
| CV       | YOLOv8 (Ultralytics) — *deferred, mock returns now* |
| AI       | OpenAI GPT-4o-mini |
| Hosting  | Vercel + Render + Supabase Cloud |

## 📁 Folder structure

```
.
├── frontend/    Next.js PWA
├── backend/     FastAPI server
├── database/    Supabase migrations + RLS policies
├── ml-model/    YOLOv8 training (deferred)
└── docs/        Plan, setup, architecture
```

## 🚀 Quick start

See [`docs/SETUP.md`](docs/SETUP.md) for the full step-by-step setup guide.

```bash
# Frontend
cd frontend && npm install && npm run dev

# Backend (in another terminal)
cd backend && python -m venv .venv && .venv/Scripts/activate
pip install -r requirements.txt
uvicorn app.main:app --reload
```

## 📚 Documentation

- [`docs/PROJECT_PLAN.md`](docs/PROJECT_PLAN.md) — full architectural blueprint
- [`docs/SETUP.md`](docs/SETUP.md) — local development setup
- [`database/README.md`](database/README.md) — schema setup
- [`backend/README.md`](backend/README.md) — API reference

## 🎨 Design system

Premium spa aesthetic — sage green · cream · blush · pill-shaped CTAs · italic serif display fonts. See plan §9.
