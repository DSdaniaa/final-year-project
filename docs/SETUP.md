# SkinVision — Local Setup Guide

> Complete this checklist once. After that you only need `npm run dev` and `uvicorn` to work daily.

---

## 0. Prerequisites (already verified ✅)

- Node.js v22.x · npm v10.x
- Python 3.11
- Git

---

## 1. Create the Supabase project

1. Open https://supabase.com → **New project**
2. Name: **`FINAL YEAR PROJECT`**
3. Database password: choose anything strong, save it somewhere
4. Region: pick closest to you
5. Click **Create** (takes ~2 minutes to provision)

### Apply the database schema

1. In your project, go to **SQL Editor** → **New query**
2. Open `database/run_all_inline.sql` from this repo
3. Copy the **entire file**, paste it in, click **Run**
4. ✅ You should see "Success. No rows returned"

### Copy your keys

Go to **Settings → API** and copy these four values:

| Key | Where to find it |
|-----|------------------|
| `Project URL` | top of the API page |
| `anon public` | "Project API keys" |
| `service_role` | "Project API keys" — ⚠️ secret |
| `JWT Secret` | "JWT Settings" — ⚠️ secret |

Keep these tab open — you'll paste them in step 3.

---

## 2. Get an OpenAI API key

1. https://platform.openai.com/api-keys → **Create new secret key**
2. Name it `skinvision-fyp`
3. Copy the key (starts with `sk-...`)

---

## 3. Configure environment variables

### Frontend
```bash
cd frontend
cp .env.local.example .env.local
```
Edit `.env.local` and fill in:
```env
NEXT_PUBLIC_SUPABASE_URL=https://<your-project-ref>.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=<your-anon-key>
NEXT_PUBLIC_API_URL=http://localhost:8000/api/v1
```

### Backend
```bash
cd ../backend
cp .env.example .env
```
Edit `.env` and fill in:
```env
SUPABASE_URL=https://<your-project-ref>.supabase.co
SUPABASE_ANON_KEY=<your-anon-key>
SUPABASE_SERVICE_ROLE_KEY=<your-service-role-key>
SUPABASE_JWT_SECRET=<your-jwt-secret>
OPENAI_API_KEY=sk-...
FRONTEND_ORIGIN=http://localhost:3030
# (Next.js dev runs on port 3030; see frontend/package.json)
```

---

## 4. Install dependencies

### Frontend
```bash
cd frontend
npm install
```
(takes 1–2 minutes the first time)

### Backend
```bash
cd ../backend
python -m venv .venv

# Windows
.venv\Scripts\activate

# macOS / Linux
source .venv/bin/activate

pip install -r requirements.txt
```

---

## 5. Run both servers

### Terminal 1 — backend
```bash
cd backend
.venv\Scripts\activate          # Windows  (or source .venv/bin/activate)
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```
✅ Open http://localhost:8000/api/v1/docs — you should see the Swagger UI.

### Terminal 2 — frontend
```bash
cd frontend
npm run dev
```
✅ Open http://localhost:3030 — you should see the SkinVision landing page.

---

## 6. Test on your phone (real PWA install)

The dev server is configured to bind to **all network interfaces** (`-H 0.0.0.0`),
so any device on the same Wi-Fi can reach it.

### A. Find your laptop's Wi-Fi IP

Open PowerShell and run:
```powershell
Get-NetIPAddress -AddressFamily IPv4 | Where-Object { $_.InterfaceAlias -like 'Wi-Fi*' } | Select-Object IPAddress
```

You'll get something like `192.168.10.2`. **Use that** in the URL on your phone.

### B. Open on phone

1. Make sure your phone is on the **same Wi-Fi network** as your laptop.
2. Open the browser (Chrome on Android, Safari on iOS).
3. Go to **`http://<your-laptop-ip>:3030`** (example: `http://192.168.10.2:3030`).
4. The landing page should load.

### C. Install as PWA

**Android (Chrome):**
- Tap the **⋮ menu** → **Install app** (or "Add to Home screen")
- The SkinVision icon appears on your home screen — opens fullscreen, no URL bar

**iOS (Safari):**
- Tap the **Share** button → scroll down → **Add to Home Screen**
- Same fullscreen experience

### D. PWA score check

For a production-grade PWA score:
1. `npm run build && npm run start` in `frontend/`
2. Chrome desktop → DevTools → **Lighthouse** → "Progressive Web App" → Generate

### Troubleshooting mobile

| Problem | Fix |
|---------|-----|
| Phone can't reach the URL | Check Windows Firewall — allow Node.js on Private networks |
| Page loads but API calls fail | Backend isn't running, OR phone hit a CORS error — restart backend |
| Service worker / install option missing | Only works in production build (`npm run build && npm run start`) |

---

## 7. Common issues

| Symptom | Fix |
|---------|-----|
| `Cannot find module 'next-pwa'` | Run `npm install` in `frontend/` |
| `401 Unauthorized` from API | `SUPABASE_JWT_SECRET` in `backend/.env` is wrong |
| CORS error in browser console | `FRONTEND_ORIGIN` in `backend/.env` doesn't match `http://localhost:3030` |
| Page shows default fonts | First load takes a moment to fetch Google Fonts; refresh once |
| `pip install` fails on `psycopg` | You don't need it — make sure you copied the latest `requirements.txt` |

---

## 8. Project structure (high level)

```
Final Year Project/
├── frontend/    Next.js 14 PWA — landing, auth, dashboard
├── backend/     FastAPI — APIs, Supabase, OpenAI, YOLO placeholder
├── database/    Supabase SQL — run_all_inline.sql is the one-shot file
├── ml-model/    YOLOv8 dataset + training (deferred)
└── docs/        PROJECT_PLAN.md, SETUP.md, ARCHITECTURE.md (later)
```
