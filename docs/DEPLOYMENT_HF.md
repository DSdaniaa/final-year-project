# SkinVision Deployment — HuggingFace Spaces (Backend) + Vercel (Frontend)

> Free, always-on deployment. Anyone can use the app from any phone, 24/7,
> without your laptop running.

---

## Architecture

```
        Phone / browser
             │
             ▼
   ┌──────────────────────┐         ┌──────────────────────┐
   │  Vercel (frontend)   │   API   │  HuggingFace Space    │
   │  Next.js PWA         │ ──────► │  (FastAPI + YOLO)    │
   │  free, always-on     │         │  free, 16 GB RAM     │
   └──────────────────────┘         └──────────────────────┘
             │                              │
             └──────────────┬───────────────┘
                            ▼
                  ┌────────────────────┐
                  │  Supabase (cloud)  │
                  │  DB + Auth + Storage│
                  └────────────────────┘
```

Total cost: **$0/month**.

---

## ⏱️ Time budget

| Phase | What | Time |
|-------|------|------|
| 0 | Push final commit to GitHub (I do) | 3 min |
| 1 | Sign up for HuggingFace + create Space | 5 min |
| 2 | Clone Space + run helper script + push | 10 min |
| 3 | Wait for Space to build (HF builds Docker image) | 5–8 min |
| 4 | Set environment variables in Space | 3 min |
| 5 | Deploy frontend to Vercel | 8 min |
| 6 | Connect frontend → backend (env vars) | 3 min |
| 7 | Test on phone + install as PWA | 5 min |
| **Total** | | **~40 min** |

---

# 📋 Step-by-Step

## Phase 0: Push final commit (I do — say "go")

I'll commit and push the deployment artifacts (Dockerfile, helper script, env-configurable weights path, CORS update for Vercel) to your GitHub repo. Just say **"push deployment commit"** when ready.

---

## Phase 1: Create the HuggingFace Space (5 min)

### Step 1.1 — Create a HuggingFace account

1. Open https://huggingface.co/join
2. Sign up (use the same email as your other accounts to keep things simple)
3. Verify your email when prompted

### Step 1.2 — Create the Space

1. Open https://huggingface.co/new-space
2. Fill in:

   | Field | Value |
   |-------|-------|
   | **Space name** | `skinvision-api` |
   | **License** | MIT |
   | **Space SDK** | **Docker → Blank** (NOT Streamlit/Gradio) |
   | **Hardware** | CPU basic · 16 GB RAM (the free default) |
   | **Public/Private** | Public is fine for FYP |

3. Click **Create Space**
4. You'll land on the Space page. Note the URL — it'll be:
   ```
   https://huggingface.co/spaces/<your-username>/skinvision-api
   ```
   The runtime URL (the actual API):
   ```
   https://<your-username>-skinvision-api.hf.space
   ```

### Step 1.3 — Get a HuggingFace access token

You need this to push code to your Space.

1. Open https://huggingface.co/settings/tokens
2. Click **+ New token**
3. Name: `skinvision-deploy`
4. Type: **Write**
5. Click **Create token**
6. **Copy the token** (starts with `hf_...`) — you won't see it again

---

## Phase 2: Push code to the Space (10 min)

### Step 2.1 — Clone the Space repo locally

Open a NEW PowerShell window and run:

```powershell
cd C:\
mkdir hf -Force
cd hf
git clone https://<your-username>:<your-token>@huggingface.co/spaces/<your-username>/skinvision-api
cd skinvision-api
```

Replace `<your-username>` with your HF username and `<your-token>` with the `hf_...` token from step 1.3.

This creates `C:\hf\skinvision-api\` containing the empty Space repo.

### Step 2.2 — Run the helper script to copy files in

In the SAME PowerShell window:

```powershell
cd "C:\FYP\Final Year Project\deployment\huggingface"
powershell -ExecutionPolicy Bypass -File .\copy-to-space.ps1 -SpacePath "C:\hf\skinvision-api"
```

The script copies:
- `backend/app/` (your FastAPI code)
- `backend/requirements.txt`
- `backend/Dockerfile`
- `backend/.dockerignore`
- `ml-model/weights/best.pt` → into the Space root
- `deployment/huggingface/README.md` (HF Space metadata)

When done, it'll print "Done." and list the files in the Space dir.

### Step 2.3 — Commit and push

```powershell
cd C:\hf\skinvision-api
git add .
git commit -m "Initial deploy of SkinVision API"
git push
```

The push will be ~80 MB (mostly `best.pt`) — give it 1–2 min on a normal connection.

When the push finishes, HuggingFace **automatically starts building** your Docker image. You can watch the build at:
```
https://huggingface.co/spaces/<your-username>/skinvision-api
```
Click the **Logs** tab. You'll see Docker build progress.

---

## Phase 3: Wait for the Space to build (~5–8 min)

Watch the **Logs** tab on your Space page. You'll see:

1. `Building` — installing apt packages, then `pip install ultralytics torch ...` (slowest step)
2. `Pushing image to registry`
3. `Starting service`
4. Finally: `Application startup complete.` and `Uvicorn running on http://0.0.0.0:7860`

⚠️ The first build is slow because PyTorch is huge. Subsequent rebuilds use cached layers and take ~1–2 min.

If the build fails, copy the error log + send it to me — I'll fix it.

---

## Phase 4: Set environment variables in the Space (3 min)

The Space starts but **all OpenAI / Supabase calls will fail** until you set env vars.

1. On your Space page, click **Settings** (top right)
2. Scroll to **Variables and secrets**
3. Click **New secret** for EACH of these (use **secret** for the sensitive ones, **variable** for non-sensitive):

| Name | Type | Value (copy from your local `backend/.env`) |
|------|------|---------------------------------------------|
| `SUPABASE_URL` | variable | `https://pktshrzbgndsmfhvgzwq.supabase.co` |
| `SUPABASE_ANON_KEY` | secret | (your anon key) |
| `SUPABASE_SERVICE_ROLE_KEY` | secret | (your service role key — NEVER share) |
| `SUPABASE_JWT_SECRET` | secret | (your JWT secret) |
| `OPENAI_API_KEY` | secret | (your OpenAI key) |
| `OPENAI_MODEL` | variable | `gpt-4o-mini` |
| `FRONTEND_ORIGIN` | variable | (leave for now — fill after Vercel deploys) |

4. The Space **auto-restarts** after you save the last one (~30 sec)
5. Test: open `https://<your-username>-skinvision-api.hf.space/api/v1/health` in a new tab
6. You should see: `{"status":"ok","service":"skinvision-api"}`

🎉 If you see that, the backend is live and reachable from the public internet.

---

## Phase 5: Deploy frontend to Vercel (~8 min)

### Step 5.1 — Sign up

1. Open https://vercel.com → **Sign up**
2. Click **Continue with GitHub** (no credit card)

### Step 5.2 — Import the project

1. Vercel dashboard → **Add New… → Project**
2. Find `DSdaniaa/final-year-project` → click **Import**
3. Configure:

   | Field | Value |
   |-------|-------|
   | Framework Preset | Next.js (auto-detected) |
   | Root Directory | click **Edit** → select `frontend` |
   | Build Command | leave default |
   | Install Command | leave default |

### Step 5.3 — Add environment variables

Scroll to **Environment Variables** → add three:

| Name | Value |
|------|-------|
| `NEXT_PUBLIC_SUPABASE_URL` | `https://pktshrzbgndsmfhvgzwq.supabase.co` |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | (your anon key — same as HF) |
| `NEXT_PUBLIC_API_URL` | `https://<your-username>-skinvision-api.hf.space/api/v1` |

### Step 5.4 — Deploy

1. Click **Deploy** → wait ~3–5 min
2. When done, copy your Vercel URL (e.g. `https://final-year-project-dania.vercel.app`)

---

## Phase 6: Connect them (3 min)

Now the frontend knows where the backend is, but the backend still needs to know it's allowed to talk to the frontend.

### Step 6.1 — Update FRONTEND_ORIGIN in HF Space

1. Go back to your HF Space → **Settings → Variables and secrets**
2. Edit (or add) `FRONTEND_ORIGIN` = your full Vercel URL (e.g. `https://final-year-project-dania.vercel.app`)
3. Save → Space auto-restarts

### Step 6.2 — CORS already handles `*.vercel.app`

I already updated the backend's CORS regex to allow any `https://*.vercel.app` origin, so any Vercel preview/prod URL works automatically. No code change needed.

---

## Phase 7: Test on your phone (~5 min)

### Step 7.1 — Open in mobile browser
1. On your phone, open the Vercel URL: `https://final-year-project-dania.vercel.app`
2. Sign up / log in with a fresh email
3. Complete the survey if needed
4. Try the Skin Scanner with a real photo
5. Try the Chatbot, Ingredient Scanner, Remedies, Nutrition

### Step 7.2 — Install as PWA
- **Android (Chrome):** ⋮ menu → **Install app**
- **iOS (Safari):** Share button → **Add to Home Screen**

The SkinVision icon (sage square + serif "S") appears on your home screen.
Tap it → opens fullscreen, no browser bar, looks like a native app.

🎉 **You're deployed.** Your teacher can now visit the URL and install it on their phone too.

---

## ⚠️ Things to know

### Cold start
HF Spaces sleep after ~48 hours of inactivity. The first request after a long sleep takes ~30–45 seconds while it boots and loads the YOLO model. Subsequent requests are fast (~3–10 sec).

For your demo: hit the URL once a few minutes before showing your teacher — keeps it warm.

### Updating the deployed app

Frontend updates are easy: just `git push` to GitHub `master` → Vercel auto-rebuilds.

Backend updates are also easy:
```powershell
cd C:\FYP\Final Year Project\deployment\huggingface
.\copy-to-space.ps1 -SpacePath "C:\hf\skinvision-api"
cd C:\hf\skinvision-api
git add . && git commit -m "Update API" && git push
```
HF rebuilds + redeploys automatically.

### If something breaks

1. **Backend not responding** → Check HF Space **Logs** tab → fix what it shows
2. **CORS error in browser console** → Check `FRONTEND_ORIGIN` is set correctly in HF Space
3. **401 errors** → JWT secret mismatch — re-paste from Supabase Settings → API → JWT Secret
4. **OpenAI 429 errors** → Out of credits — top up at platform.openai.com

---

## ✅ Summary

After this:
- 🌐 `https://final-year-project-dania.vercel.app` — public app URL
- 📱 Installable on any phone in 5 sec
- 💾 All AI features work — scanner, chatbot, recommendations
- 💰 $0/month
- 🔄 Auto-redeploys on `git push`
