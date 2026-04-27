# SkinVision — Backend (FastAPI)

## Run locally

```bash
cd backend
python -m venv .venv
# Windows
.venv\Scripts\activate
# macOS / Linux
source .venv/bin/activate

pip install -r requirements.txt
cp .env.example .env   # then fill in real values

uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
# Or just: double-click run-dev.bat
```

Open http://localhost:8000/api/v1/docs for the interactive API explorer.

## Project layout

```
backend/
├── app/
│   ├── main.py             # FastAPI entry, CORS, router includes
│   ├── core/               # config, security (JWT), supabase client
│   ├── routers/            # one file per feature
│   ├── schemas/            # pydantic request/response models
│   └── services/           # YOLO (placeholder), OpenAI, OCR
├── requirements.txt
└── .env.example
```

## Phase 0 status

| Endpoint | Status |
|---|---|
| `GET  /api/v1/health` | ✅ live |
| `POST /api/v1/survey` | 🔧 stub (needs Supabase write — Phase 1) |
| `GET  /api/v1/survey/me` | 🔧 stub |
| `POST /api/v1/scan/skin` | 🔧 returns mock YOLO output |
| `POST /api/v1/scan/ingredients` | 🔧 returns mock OCR + verdict |
| `POST /api/v1/remedies/generate` | 🔧 returns 1 placeholder remedy |
| `POST /api/v1/nutrition/generate` | 🔧 returns 1 placeholder item |
| `POST /api/v1/chat/message` | 🔧 returns canned reply |

All endpoints already enforce JWT auth (Supabase-issued). Wire-up of
real DB / OpenAI / YOLO happens in subsequent phases per the plan.
