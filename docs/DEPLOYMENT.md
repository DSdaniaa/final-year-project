# SkinVision — Deployment Guide

> Get the app running on **public URLs** so anyone (your teacher, friends,
> external testers) can use it on their phone — without you running a
> laptop server.

---

## What "deployed" means for SkinVision

| Piece | Where it lives | Who pays |
|-------|---------------|----------|
| Frontend (Next.js PWA) | **Vercel** | Free forever for hobby projects |
| Backend (FastAPI) | **Render** (free tier) | Free with cold-start delay; ~$7/mo to remove cold starts |
| Database + Storage + Auth | **Supabase** (already cloud) | Free up to 500 MB DB / 1 GB Storage |
| Trained model weights | **GitHub Releases** or bundled with backend | Free |

After deployment you'll have:
- `https://skinvision-fyp.vercel.app` — the app
- `https://skinvision-api.onrender.com` — the API
- The whole thing **installable as a real PWA on any phone** with no app store

---

## Will it work as a real app on the phone after deployment?

**Yes — fully.** Here's exactly what your users will be able to do:

1. Open `https://skinvision-fyp.vercel.app` in Chrome (Android) or Safari (iOS)
2. Tap the menu / share button
3. Tap **"Install app"** (Android) or **"Add to Home Screen"** (iOS)
4. SkinVision icon appears on their home screen
5. Tap it → opens **fullscreen, no browser bar** — looks and feels native
6. Works **offline** for the cached pages (service worker is active)
7. Updates **automatically** in the background when you redeploy

It's not the same as App Store distribution but for an FYP demo it's better:
- No Apple Developer account ($99/yr) needed
- No Google Play store review
- Anyone can install in 5 seconds
- You can update at any time and users get the new version instantly

---

## 🚀 Step-by-step deployment

### Prerequisites (5 min)

You'll need these accounts (all free):
- ☐ **Vercel** account — sign up at https://vercel.com (use "Continue with GitHub")
- ☐ **Render** account — sign up at https://render.com (use "Continue with GitHub")
- ☐ Your existing **Supabase** + **OpenAI** accounts

### Phase 1 — Deploy the backend (Render) · ~15 min

#### 1.1 Push the trained model to GitHub Release

Render needs `best.pt` to ship with the backend, but it's gitignored. Easiest approach: upload it as a GitHub Release asset.

1. Go to https://github.com/DSdaniaa/final-year-project/releases/new
2. Tag: `v1.0-model`
3. Title: `Trained YOLOv8 model — v1`
4. Drag-and-drop your `ml-model/weights/best.pt` file into the assets area
5. Click **Publish release**
6. Right-click the uploaded `best.pt` link → **Copy link address** — save it (e.g. `https://github.com/DSdaniaa/final-year-project/releases/download/v1.0-model/best.pt`)

#### 1.2 Add a model-download script to the backend

Tell me when you've published the release and I'll add a small download script that runs at backend startup to fetch `best.pt` from your release URL.

#### 1.3 Create the Render service

1. Open https://dashboard.render.com → **New** → **Web Service**
2. Connect your GitHub → pick `DSdaniaa/final-year-project`
3. Fill in:
   - **Name:** `skinvision-api`
   - **Region:** closest to you
   - **Branch:** `master`
   - **Root Directory:** `backend`
   - **Runtime:** `Python 3`
   - **Build Command:** `pip install -r requirements.txt`
   - **Start Command:** `uvicorn app.main:app --host 0.0.0.0 --port $PORT`
   - **Instance Type:** `Free`
4. Scroll down to **Environment Variables** → add ALL of these (copy from your local `backend/.env`):
   - `SUPABASE_URL`
   - `SUPABASE_ANON_KEY`
   - `SUPABASE_SERVICE_ROLE_KEY`
   - `SUPABASE_JWT_SECRET`
   - `OPENAI_API_KEY`
   - `OPENAI_MODEL` = `gpt-4o-mini`
   - `FRONTEND_ORIGIN` = (leave blank for now — we'll fill after Vercel deploys)
   - `MODEL_DOWNLOAD_URL` = the GitHub Release URL from 1.1
5. Click **Create Web Service**
6. Wait ~5–10 min for the first build. When you see `Application startup complete.` in logs, copy the URL at the top — it'll be something like `https://skinvision-api.onrender.com`

### Phase 2 — Deploy the frontend (Vercel) · ~10 min

1. Open https://vercel.com/new
2. Import `DSdaniaa/final-year-project`
3. Vercel auto-detects Next.js. Configure:
   - **Root Directory:** `frontend`
   - **Framework Preset:** Next.js (auto)
4. Click **Environment Variables**, add:
   - `NEXT_PUBLIC_SUPABASE_URL` = same as Render
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY` = same as Render
   - `NEXT_PUBLIC_API_URL` = `https://skinvision-api.onrender.com/api/v1` (your Render URL)
5. Click **Deploy** → wait ~3–5 min
6. When done you get a URL like `https://final-year-project.vercel.app`

### Phase 3 — Connect them (CORS) · ~3 min

1. Back to **Render dashboard** → your `skinvision-api` service → **Environment**
2. Set `FRONTEND_ORIGIN` = your Vercel URL (e.g. `https://final-year-project.vercel.app`)
3. Tell me to update the backend's CORS regex to allow `*.vercel.app` so preview deployments work too — I'll push that as a small commit
4. Render auto-redeploys — wait ~3 min

### Phase 4 — Test on your phone · ~5 min

1. Open your Vercel URL on your phone's browser
2. Sign up with a test email (or use your existing account)
3. Complete the survey (or skip if already done)
4. Try the Skin Scanner with a real photo
5. Tap browser menu → **Add to Home Screen** / **Install app**
6. Open the icon from your home screen — it should look fullscreen, no URL bar

---

## Cold-start gotcha (important to know)

Render's free tier **spins down after 15 min of inactivity**. The first request after a cold-start takes ~30-50 seconds because:
1. Render boots the container (~10-15 sec)
2. Backend loads the YOLO model into memory (~5-8 sec)
3. Then your request runs

For the demo:
- **Warm up before the demo** by hitting any endpoint 1 minute before you start
- Tell your teacher: "first scan after a pause might take ~30 seconds"
- Or upgrade to Render's **Starter** plan ($7/mo) for always-on

The frontend (Vercel) doesn't have this problem — it's instant.

---

## Optional: custom domain

If you want `skinvision.dania.dev` instead of `final-year-project.vercel.app`:

1. Buy a domain (Namecheap, $10-15/yr — pick a `.app` or `.dev` for free HTTPS)
2. Vercel dashboard → your project → **Domains** → add the domain
3. Update DNS at your registrar to point to Vercel
4. Done in ~10 min

---

## When you're ready to deploy

Just say **"start deployment"** and we'll go through the steps together. You'll need to:

1. Upload `best.pt` to a GitHub Release first (I'll guide you)
2. Send me your Render service URL once it's created
3. Send me your Vercel URL once it's deployed

I'll handle the small code changes (CORS update, model download script) needed to make everything work in production.
