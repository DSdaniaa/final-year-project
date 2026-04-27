# SkinVision – AI-Powered Smart Skincare PWA
## Complete Modular Build Plan (Final Year Project)

> **Document version:** 1.0
> **Created:** 2026-04-27
> **Author / Owner:** Dania Saqib
> **Project type:** Final Year Project (FYP)
> **Deployment target:** Progressive Web App (mobile-first)

---

## TABLE OF CONTENTS

1. [Executive Summary](#1-executive-summary)
2. [Tech Stack (Locked)](#2-tech-stack-locked)
3. [Folder Architecture](#3-folder-architecture)
4. [User Flow](#4-user-flow)
5. [Database Schema (Supabase)](#5-database-schema-supabase)
6. [Backend (FastAPI) – API Design](#6-backend-fastapi--api-design)
7. [Frontend (Next.js) – Pages & Components](#7-frontend-nextjs--pages--components)
8. [Module Specifications](#8-module-specifications)
9. [UI / UX System](#9-ui--ux-system)
10. [PWA Configuration](#10-pwa-configuration)
11. [AI Layer (OpenAI + YOLOv8)](#11-ai-layer-openai--yolov8)
12. [Security & Authentication](#12-security--authentication)
13. [Build Phases & Milestones](#13-build-phases--milestones)
14. [Deployment Strategy](#14-deployment-strategy)
15. [Future Work](#15-future-work)

---

## 1. EXECUTIVE SUMMARY

**SkinVision** is a personalized skincare assistant that combines computer vision, generative AI, and a structured user health profile to deliver:

- AI-driven skin condition detection (via custom YOLOv8 model on 5 conditions).
- Ingredient safety analysis from product photos (OCR + AI).
- Personalized herbal remedies based on what the user already has at home.
- Personalized nutrition guidance.
- A skincare-focused conversational assistant with strict topic guardrails.

The product is delivered as a **mobile-first Progressive Web App** so users can install it directly on their smartphone without going through an app store.

---

## 2. TECH STACK (LOCKED)

| Layer | Technology | Reason |
|-------|------------|--------|
| Frontend | **Next.js 14+ (JavaScript, App Router)** | React-based, SSR, PWA support, fast |
| Styling | **Tailwind CSS + shadcn/ui** | Utility-first, premium components |
| Animation | **Framer Motion** | Smooth, declarative animations |
| Icons | **lucide-react** | Modern icon set |
| Backend | **FastAPI (Python 3.11+)** | Async, type-safe, fast API delivery |
| Database / Auth | **Supabase (Postgres)** | Managed Postgres + built-in auth + storage |
| Computer Vision | **YOLOv8 (Ultralytics)** | Trained on 5 skin condition classes (deferred) |
| Generative AI | **OpenAI API (GPT-4o-mini / GPT-4o)** | Remedies, nutrition, chatbot |
| OCR | **Tesseract / Google Vision (TBD)** | Ingredient list extraction |
| Deployment | **Vercel (frontend) + Render/Railway (backend)** | PWA-friendly, simple CI/CD |
| Version Control | **GitHub** | Already MCP-connected for automation |
| MCP Automation | **Supabase MCP + GitHub MCP** | Direct DB & repo operations from Claude |

> **Locked:** Do not substitute any of the above without explicit approval.

---

## 3. FOLDER ARCHITECTURE

```
Final Year Project/
│
├── frontend/                    # Next.js PWA (App Router, JavaScript)
│   ├── public/
│   │   ├── icons/               # PWA icons (192, 512, maskable)
│   │   ├── manifest.json        # PWA manifest
│   │   └── sw.js                # Service worker (next-pwa generates)
│   ├── src/
│   │   ├── app/                 # App Router pages
│   │   │   ├── (auth)/
│   │   │   │   ├── login/page.jsx
│   │   │   │   └── signup/page.jsx
│   │   │   ├── (onboarding)/
│   │   │   │   └── survey/page.jsx
│   │   │   ├── dashboard/
│   │   │   │   ├── layout.jsx           # Bottom tab nav
│   │   │   │   ├── page.jsx             # Default tab
│   │   │   │   ├── scanner/page.jsx
│   │   │   │   ├── ingredients/page.jsx
│   │   │   │   ├── remedies/page.jsx
│   │   │   │   ├── nutrition/page.jsx
│   │   │   │   └── chat/page.jsx
│   │   │   ├── layout.jsx               # Root layout
│   │   │   ├── page.jsx                 # Landing
│   │   │   └── globals.css
│   │   ├── components/
│   │   │   ├── ui/                      # shadcn/ui + custom
│   │   │   │   ├── button.jsx
│   │   │   │   ├── card.jsx
│   │   │   │   ├── input.jsx
│   │   │   │   ├── gradient-text.jsx
│   │   │   │   └── hero-dithering-card.jsx
│   │   │   ├── layout/
│   │   │   │   ├── BottomNav.jsx
│   │   │   │   ├── TopBar.jsx
│   │   │   │   └── PageContainer.jsx
│   │   │   ├── auth/
│   │   │   │   ├── LoginForm.jsx
│   │   │   │   └── SignupForm.jsx
│   │   │   ├── survey/
│   │   │   │   ├── SkinToneSelector.jsx
│   │   │   │   ├── SurveyStep.jsx
│   │   │   │   └── SurveyProgress.jsx
│   │   │   ├── scanner/
│   │   │   │   ├── CameraCapture.jsx
│   │   │   │   └── ScanResultCard.jsx
│   │   │   ├── ingredients/
│   │   │   │   └── IngredientUploader.jsx
│   │   │   ├── remedies/
│   │   │   │   ├── IngredientPicker.jsx
│   │   │   │   └── RemedyCard.jsx
│   │   │   ├── nutrition/
│   │   │   │   └── NutritionCard.jsx
│   │   │   └── chat/
│   │   │       ├── ChatBubble.jsx
│   │   │       └── ChatInput.jsx
│   │   ├── lib/
│   │   │   ├── api.js                   # FastAPI fetch wrapper
│   │   │   ├── supabase.js              # Supabase client
│   │   │   ├── auth.js                  # Session helpers
│   │   │   └── utils.js                 # cn(), formatters
│   │   ├── hooks/
│   │   │   ├── useAuth.js
│   │   │   ├── useSurvey.js
│   │   │   └── useCamera.js
│   │   └── store/
│   │       └── userStore.js             # Zustand global state
│   ├── next.config.mjs
│   ├── tailwind.config.js
│   ├── postcss.config.js
│   ├── jsconfig.json
│   ├── package.json
│   └── .env.local.example
│
├── backend/                     # FastAPI server
│   ├── app/
│   │   ├── main.py              # FastAPI entry, CORS, router includes
│   │   ├── core/
│   │   │   ├── config.py        # Env settings (pydantic-settings)
│   │   │   ├── security.py      # JWT verify (Supabase)
│   │   │   └── supabase_client.py
│   │   ├── routers/
│   │   │   ├── auth.py          # /auth/* (signup completion hooks)
│   │   │   ├── survey.py        # /survey/*
│   │   │   ├── scanner.py       # /scan/skin (placeholder)
│   │   │   ├── ingredients.py   # /scan/ingredients
│   │   │   ├── remedies.py      # /remedies/generate
│   │   │   ├── nutrition.py     # /nutrition/generate
│   │   │   └── chatbot.py       # /chat/message
│   │   ├── schemas/             # Pydantic request/response models
│   │   │   ├── survey.py
│   │   │   ├── scan.py
│   │   │   ├── remedy.py
│   │   │   ├── nutrition.py
│   │   │   └── chat.py
│   │   ├── services/
│   │   │   ├── openai_service.py
│   │   │   ├── yolo_service.py  # placeholder, mock response
│   │   │   ├── ocr_service.py
│   │   │   └── personalization.py  # builds user context for prompts
│   │   ├── prompts/
│   │   │   ├── remedies.py
│   │   │   ├── nutrition.py
│   │   │   └── chatbot.py       # strict guardrail system prompt
│   │   └── utils/
│   │       └── logger.py
│   ├── tests/
│   ├── requirements.txt
│   ├── .env.example
│   └── README.md
│
├── database/                    # Supabase schema + migrations
│   ├── migrations/
│   │   ├── 001_init.sql
│   │   ├── 002_profiles_survey.sql
│   │   ├── 003_scan_results.sql
│   │   ├── 004_ingredient_analysis.sql
│   │   └── 005_chatbot_history.sql
│   ├── policies/
│   │   └── rls_policies.sql     # Row Level Security
│   ├── seed/
│   │   └── seed_dev.sql
│   └── README.md
│
├── ml-model/                    # YOLOv8 (deferred)
│   ├── dataset/                 # 5-class skin dataset (gitignored)
│   ├── notebooks/
│   │   └── train_yolov8.ipynb
│   ├── weights/                 # *.pt (gitignored)
│   ├── inference/
│   │   └── predict.py           # called by backend later
│   ├── classes.yaml
│   └── README.md
│
└── docs/                        # Project documentation
    ├── PROJECT_PLAN.md          # ← this file
    ├── ARCHITECTURE.md          # System diagrams (later)
    ├── API_REFERENCE.md         # Endpoint contracts (later)
    ├── SETUP.md                 # Local dev setup (later)
    └── DEPLOYMENT.md            # Vercel + Render steps (later)
```

---

## 4. USER FLOW

```
┌─────────────────┐
│  Landing Page   │  ← /
│  (Hero + CTAs)  │
└────────┬────────┘
         │
   ┌─────┴─────┐
   │           │
[Sign Up]   [Login]
   │           │
   ▼           ▼
┌────────┐  ┌──────────┐
│ Survey │  │Dashboard │
│(11 Qs) │  └──────────┘
└───┬────┘
    │ store in Supabase
    ▼
┌──────────┐
│Dashboard │  ← 5 tabs (bottom nav on mobile)
└──────────┘
   │
   ├── Skin Scanner   (camera + YOLO placeholder)
   ├── Ingredients    (upload + OCR + AI verdict)
   ├── Remedies       (ingredient picker → 5 remedies + Load More)
   ├── Nutrition      (5 suggestions + Load More)
   └── Chatbot        (skincare-only, redirects)
```

**Auth gating rules:**
- Unauthenticated users → can only see `/`, `/login`, `/signup`.
- New signups whose `survey_responses` row does not exist → forced redirect to `/survey`.
- Returning users → straight to `/dashboard`.

---

## 5. DATABASE SCHEMA (SUPABASE)

> Supabase Auth handles the `auth.users` table automatically. We add our own tables in the `public` schema and link via `user_id` foreign key.

### 5.1 Tables

#### `profiles`
| Column | Type | Notes |
|--------|------|-------|
| id (PK) | uuid | = `auth.users.id` |
| full_name | text | |
| avatar_url | text | optional |
| onboarded | boolean | default `false`; set true after survey |
| created_at | timestamptz | default now() |
| updated_at | timestamptz | |

#### `survey_responses`
| Column | Type | Notes |
|--------|------|-------|
| id (PK) | uuid | |
| user_id (FK → profiles.id) | uuid | UNIQUE — one survey per user |
| age | int | |
| gender | text | enum: male / female / other |
| skin_tone | text | enum: 1–6 (Fitzpatrick) |
| skin_type | text | dry / oily / combination / normal / sensitive |
| sensitivity | text | low / medium / high |
| concerns | text[] | acne, pigmentation, aging, dryness, custom… |
| custom_concerns | text | free text |
| water_intake_liters | numeric | |
| allergies | text | free text |
| medications | text | free text |
| skin_diseases | text | free text |
| current_treatments | text | free text |
| created_at | timestamptz | |
| updated_at | timestamptz | |

#### `scan_results`
| Column | Type | Notes |
|--------|------|-------|
| id (PK) | uuid | |
| user_id (FK) | uuid | |
| image_url | text | Supabase Storage URL |
| detections | jsonb | `[{class, confidence, severity, bbox}]` |
| suggestions | text[] | mock for now, real later |
| model_version | text | "placeholder-v0" until trained |
| created_at | timestamptz | |

#### `ingredient_analysis`
| Column | Type | Notes |
|--------|------|-------|
| id (PK) | uuid | |
| user_id (FK) | uuid | |
| image_url | text | |
| extracted_text | text | OCR raw |
| ingredients | text[] | parsed list |
| suitability_score | int | 0–100 |
| verdict | text | safe / caution / avoid |
| reasoning | text | AI explanation |
| created_at | timestamptz | |

#### `chatbot_history`
| Column | Type | Notes |
|--------|------|-------|
| id (PK) | uuid | |
| user_id (FK) | uuid | |
| role | text | user / assistant |
| message | text | |
| was_redirected | boolean | true if guardrail triggered |
| created_at | timestamptz | |

### 5.2 Indexes
- `survey_responses(user_id)` UNIQUE
- `scan_results(user_id, created_at DESC)`
- `ingredient_analysis(user_id, created_at DESC)`
- `chatbot_history(user_id, created_at DESC)`

### 5.3 Row Level Security (RLS)
**Enable RLS on all tables.** Policy template:
```sql
CREATE POLICY "users see own rows"
  ON <table> FOR ALL
  USING (auth.uid() = user_id);
```

---

## 6. BACKEND (FASTAPI) – API DESIGN

### 6.1 Base URL
- Local: `http://localhost:8000/api/v1`
- Production: `https://api.skinvision.app/api/v1`

### 6.2 Auth model
- The Next.js client authenticates **directly with Supabase** (Supabase Auth).
- Each request to FastAPI includes the Supabase JWT in `Authorization: Bearer <token>`.
- A FastAPI dependency validates the token using Supabase's JWKS / shared secret and exposes `current_user`.

### 6.3 Endpoints

| Method | Path | Purpose | Auth |
|--------|------|---------|------|
| POST | `/survey` | Submit user survey | ✅ |
| GET | `/survey/me` | Fetch current user's survey | ✅ |
| POST | `/scan/skin` | Upload image → mock YOLO response | ✅ |
| GET | `/scan/skin/history` | Past scans | ✅ |
| POST | `/scan/ingredients` | Upload product image → OCR + AI verdict | ✅ |
| POST | `/remedies/generate` | Body: `{ingredients: [...]}` → ≤5 remedies | ✅ |
| POST | `/remedies/generate?load_more=true` | Next 5 remedies | ✅ |
| POST | `/nutrition/generate` | 5 personalized suggestions | ✅ |
| POST | `/nutrition/generate?load_more=true` | Next 5 | ✅ |
| POST | `/chat/message` | Send message → guarded response | ✅ |
| GET | `/chat/history` | Conversation history | ✅ |
| GET | `/health` | Liveness check | ❌ |

### 6.4 Response shape (uniform)
```json
{
  "success": true,
  "data": { ... },
  "error": null,
  "meta": { "version": "v1" }
}
```

---

## 7. FRONTEND (NEXT.JS) – PAGES & COMPONENTS

### 7.1 Pages
| Route | Purpose | Auth |
|-------|---------|------|
| `/` | Landing (hero + features + CTAs) | public |
| `/login` | Login form | public |
| `/signup` | Signup form | public |
| `/survey` | Multi-step onboarding survey | required, unonboarded |
| `/dashboard` | Default tab redirect | required |
| `/dashboard/scanner` | Skin Scanner | required |
| `/dashboard/ingredients` | Ingredient Scanner | required |
| `/dashboard/remedies` | Herbal Remedies | required |
| `/dashboard/nutrition` | Nutrition | required |
| `/dashboard/chat` | Chatbot | required |

### 7.2 Layout strategy
- **Mobile (<768px):** Bottom tab navigation (5 icons), full-width content, sticky top app bar with profile avatar.
- **Tablet/Desktop (≥768px):** Left sidebar nav, content max-width 1200px, centered.
- All cards: `rounded-2xl` or `rounded-3xl`, soft shadows, subtle gradient backgrounds.

### 7.3 Required custom components
| Component | Path | Purpose |
|-----------|------|---------|
| `GradientText` | `components/ui/gradient-text.jsx` | Animated gradient hero text (uses `motion`) |
| `HeroDitheringCard` | `components/ui/hero-dithering-card.jsx` | Landing CTA card (uses `lucide-react` + `@paper-design/shaders-react`) |
| `BottomNav` | `components/layout/BottomNav.jsx` | Mobile bottom tab bar |
| `IngredientPicker` | `components/remedies/IngredientPicker.jsx` | Chip selector for available household ingredients |

---

## 8. MODULE SPECIFICATIONS

### 8.1 Skin Scanner ⚠️ MODEL PENDING
**UI:**
- Big circular "Scan" button → opens camera (uses `getUserMedia`).
- Fallback: file picker upload.
- After capture: preview → "Analyze" button.
- Result card: detected condition, severity bar, suggestion list.
- Visible badge: **"⚠️ Model Integration Pending – showing sample output"**.

**Backend (`POST /scan/skin`):**
- Receives `multipart/form-data` image.
- Uploads to Supabase Storage bucket `scans/`.
- Calls `yolo_service.predict(image)` → returns mock for now:
```json
{
  "detections": [
    {"class": "Acne", "confidence": 0.87, "severity": "moderate"},
    {"class": "Dark Spots", "confidence": 0.62, "severity": "mild"}
  ],
  "suggestions": [
    "Use a salicylic acid cleanser twice daily.",
    "Apply non-comedogenic moisturizer.",
    "Consult a dermatologist if condition worsens."
  ],
  "model_version": "placeholder-v0"
}
```

### 8.2 Ingredient Scanner
**UI:** Upload area (drag/drop on desktop, tap-to-pick on mobile), preview, "Analyze" button → result card.

**Backend (`POST /scan/ingredients`):**
1. Save image to Supabase Storage.
2. Run OCR → extract raw text.
3. Parse ingredient list (split on commas/numbers).
4. Build OpenAI prompt with: ingredients + survey context.
5. Return: `{ingredients, suitability_score, verdict, reasoning}`.
6. Store result in `ingredient_analysis`.

### 8.3 Herbal Remedies (UPDATED LOGIC)
**UI:**
- Step 1: Ingredient picker — chips like 🥒 Cucumber, 🍯 Honey, 🌿 Aloe Vera, 🥛 Yogurt, 🫒 Olive Oil, etc. User taps to select.
- Step 2: "Generate Remedies" button.
- Step 3: 5 cards, each with: title, ingredients used, preparation steps, when to use, how often, expected benefits.
- "Load More" → fetches 5 more.

**Backend (`POST /remedies/generate`):**
- Input: `{ingredients: ["cucumber", "honey"], offset: 0}`.
- Prompt **must** include: "Use ONLY these ingredients: …"
- Returns max 5 remedies as JSON array.

### 8.4 Nutrition
**UI:** 5 cards: food, benefits, best timing. "Load More" button.

**Backend (`POST /nutrition/generate`):**
- Pulls survey data (skin concerns, allergies, medications).
- Prompt builds personalized food suggestions excluding allergens.
- Returns 5 items, supports pagination via `offset`.

### 8.5 Chatbot (STRICT GUARDRAILS)
**System prompt outline:**
```
You are SkinVision's skincare assistant. STRICT RULES:
1. ONLY answer skincare-related questions.
2. If asked about herbal remedies → reply EXACTLY:
   "Please check the Herbal Remedies tab for personalized suggestions."
3. If asked about nutrition/diet → reply EXACTLY:
   "Please visit the Nutrition tab for your recommendations."
4. If asked to scan/analyze skin → reply EXACTLY:
   "Go to the Skin Scanner tab to analyze your skin."
5. If unrelated (weather, news, general knowledge) → reply EXACTLY:
   "I can only assist with skincare-related queries."
6. NEVER produce a full herbal plan or full meal plan.
7. NEVER answer programming, math, or non-skincare topics.
```

**UI:** WhatsApp-style bubbles, sticky input bar at bottom, redirect responses styled with a subtle "↗ Open Tab" CTA that deep-links to the correct dashboard tab.

---

## 9. UI / UX SYSTEM

> **Design direction:** Premium wellness/spa aesthetic. Inspired by high-end skincare brand apps (sage green + cream + blush palette, elegant serif display fonts, pill-shaped dark CTAs, very rounded cards, organic natural imagery). NOT a clinical/techy look.

### 9.1 Visual Design Language (NEW)

**Mood board keywords:** spa · botanical · breathable · premium · calm · organic · editorial

**Imagery treatment:**
- Use natural elements as backgrounds/accents: aloe vera leaves, eucalyptus, smooth stones, wood textures, soft fabric folds.
- Product/scanner photos placed on soft cream or sage backgrounds with subtle drop shadows.
- Avoid stock-photo "tech" imagery (no circuit boards, no neon glows, no UI mockups in mockups).

**Section rhythm:**
- Generous whitespace — let content breathe like a magazine spread.
- Color blocking — alternate sage / cream / blush sections to create visual chapters.
- Layered depth — overlap cards slightly, use soft shadows to suggest paper-like layers.

### 9.2 Design tokens (Tailwind config)

```js
theme: {
  extend: {
    colors: {
      // Primary — Sage / Olive (the "calm" green from inspirations)
      sage: {
        50:  '#f4f6f1',
        100: '#e6ebdf',
        200: '#cdd7be',
        300: '#a9b993',
        400: '#8a9b7a',   // mid sage
        500: '#6f8265',   // brand primary
        600: '#556b50',
        700: '#42533f',
        800: '#3e4f3a',
        900: '#2c3a2a',   // deep olive (dark mode bg accents)
      },
      // Cream / Sand — backgrounds and surfaces
      cream: {
        50:  '#fdfaf3',
        100: '#f9f4e8',
        200: '#f5f0e6',   // default light bg
        300: '#ebe4d3',
        400: '#ddd3bf',
        500: '#c9bda3',
      },
      // Blush / Peach — warm accent
      blush: {
        100: '#fbe9df',
        200: '#f7d5c2',
        300: '#f4d6c5',   // accent default
        400: '#e8b8a3',
        500: '#d99a82',
      },
      // Charcoal — for dark CTAs and text
      ink: {
        50:  '#f7f7f7',
        500: '#3a3a3a',
        700: '#222222',
        900: '#0f0f0f',   // pill button bg
      },
    },
    borderRadius: {
      xl:  '1rem',
      '2xl': '1.5rem',
      '3xl': '2rem',
      '4xl': '2.5rem',   // for large hero cards
      pill: '9999px',    // CTAs
    },
    fontFamily: {
      // Elegant serif for hero/display — italic variant used for emphasis
      display: ['"Cormorant Garamond"', 'Georgia', 'serif'],
      // Modern serif alternative (cleaner, more body-friendly)
      serif:   ['"DM Serif Display"', 'serif'],
      // Body sans
      sans:    ['"DM Sans"', 'Inter', 'sans-serif'],
    },
    boxShadow: {
      'soft':    '0 4px 20px rgba(60, 50, 40, 0.06)',
      'card':    '0 10px 30px rgba(60, 50, 40, 0.08)',
      'lift':    '0 20px 50px rgba(60, 50, 40, 0.12)',
      'pill':    '0 8px 24px rgba(15, 15, 15, 0.18)',
    },
  }
}
```

**Google Fonts to load** (in `app/layout.jsx`):
- `Cormorant Garamond` (400, 500, italic 400, italic 600) — display
- `DM Serif Display` (400) — section headings
- `DM Sans` (400, 500, 600, 700) — body

### 9.3 Component styling rules

**Buttons (CTAs):**
- Primary CTA → `rounded-pill bg-ink-900 text-cream-50 px-8 py-4 shadow-pill font-medium tracking-wide`.
- Secondary CTA → `rounded-pill border border-sage-700 text-sage-700 bg-transparent px-8 py-4`.
- Min height 52px on mobile (touch friendly).
- On hover: subtle scale (1.02) via Framer Motion.

**Cards:**
- Default → `rounded-3xl bg-cream-100 dark:bg-sage-900 p-6 shadow-card`.
- Hero card → `rounded-4xl` with overlapping image element extending past the edge.
- Result cards → cream background with sage accent border-left (4px) by severity.

**Headings:**
- H1 (hero) → `font-display text-5xl md:text-7xl italic text-sage-800` (the "Your Skin Breathe" style).
- H2 (section) → `font-serif text-3xl md:text-4xl text-ink-700`.
- H3 (card titles) → `font-sans text-xl font-semibold text-ink-700`.
- Body → `font-sans text-base leading-relaxed text-ink-500`.

**Bottom Nav (mobile):**
- Floating, not docked: `fixed bottom-4 left-4 right-4 rounded-pill bg-ink-900/95 backdrop-blur-xl shadow-lift`.
- 5 icons centered, active icon gets a small cream pill background behind it.
- Height ~64px.

**Inputs:**
- `rounded-2xl bg-cream-100 border-0 px-5 py-4 placeholder:text-ink-500/50`.
- Focus ring → `ring-2 ring-sage-400/40`.

**Image containers:**
- Always `rounded-3xl overflow-hidden`.
- Natural objects (aloe leaf, eucalyptus) often "break the frame" — extend past card edges (use negative margins + z-index).

### 9.4 Design rules (general)

- **Mobile-first:** every component must look right at 360px before scaling up.
- **Touch targets:** min 44×44 px (52×52 preferred for primary actions).
- **Gradients:** subtle, earthy — `from-sage-100 to-cream-200` or `from-blush-100 to-cream-100`. NEVER neon or rainbow.
- **Shadows:** warm-toned (rgba uses brown undertones, not blue) — see token shadows above.
- **Dark mode:** swap cream→sage-900, ink-700→cream-100, sage stays as accent. Toggle in TopBar.
- **Animation:** Framer Motion only. `duration: 0.4, ease: [0.22, 1, 0.36, 1]` (custom ease for that "soft landing" feel).
- **Typography pairing:** italic serif for emotional/feature headlines, regular serif for sections, sans for everything else. Never mix more than these 3.
- **Iconography:** `lucide-react` with `strokeWidth={1.5}` (thinner strokes feel more refined than default 2).

### 9.5 Module-specific UI hooks

| Module | Visual treatment |
|--------|------------------|
| **Landing** | Hero with italic serif "Discover Your Skin's Story" + sage gradient + aloe leaf accent + dark pill "Get Started" CTA |
| **Survey** | Step cards on cream bg, progress dots in sage, large tap-targets, illustrated icons per question |
| **Dashboard home** | "Welcome back, {name}" in serif italic + 5 large rounded tiles (one per module), each with a soft sage/cream/blush bg |
| **Skin Scanner** | Camera viewport in `rounded-4xl` frame, capture button is a large dark pill at bottom, result card uses sage accent stripe |
| **Ingredient Scanner** | Upload zone styled like a polaroid (cream card with subtle shadow), result verdict in big serif type |
| **Remedies** | Ingredient chips in pill shape (selected = sage-700 bg, unselected = cream border), remedy cards layered like recipe cards |
| **Nutrition** | Each card has a small food illustration top-left, blush accent for "best timing" tag |
| **Chatbot** | User bubbles in sage-100, assistant in cream-100, redirect responses get a subtle blush highlight + arrow CTA |

### 9.6 shadcn/ui components to install

`button`, `card`, `input`, `label`, `select`, `dialog`, `sheet`, `tabs`, `toast`, `badge`, `avatar`, `progress`, `skeleton`, `separator`, `dropdown-menu`, `scroll-area`.

Setup:
```bash
cd frontend
npx shadcn@latest init
npx shadcn@latest add button card input label select dialog sheet tabs toast badge avatar progress skeleton separator dropdown-menu scroll-area
```

> After installing, **override the default shadcn theme** in `globals.css` to use sage/cream/blush instead of the default zinc palette. I'll handle this in Phase 0.

---

## 10. PWA CONFIGURATION

### 10.1 Manifest (`public/manifest.json`)
```json
{
  "name": "SkinVision",
  "short_name": "SkinVision",
  "description": "AI-Powered Smart Skincare Assistant",
  "start_url": "/",
  "display": "standalone",
  "orientation": "portrait",
  "background_color": "#0f172a",
  "theme_color": "#14b8a6",
  "icons": [
    {"src": "/icons/icon-192.png", "sizes": "192x192", "type": "image/png"},
    {"src": "/icons/icon-512.png", "sizes": "512x512", "type": "image/png"},
    {"src": "/icons/maskable-512.png", "sizes": "512x512", "type": "image/png", "purpose": "maskable"}
  ]
}
```

### 10.2 Service worker
Use **`next-pwa`** plugin (handles SW generation, runtime caching, offline shell).

```js
// next.config.mjs
import withPWA from 'next-pwa';

export default withPWA({
  dest: 'public',
  register: true,
  skipWaiting: true,
  disable: process.env.NODE_ENV === 'development',
})({ reactStrictMode: true });
```

### 10.3 Mobile installability checklist
- ✅ HTTPS (Vercel auto)
- ✅ Manifest with required icons (192 + 512 + maskable)
- ✅ Service worker registered
- ✅ `theme-color` meta tag in `<head>`
- ✅ `viewport` meta with `width=device-width, initial-scale=1, viewport-fit=cover`
- ✅ Apple touch icon for iOS

---

## 11. AI LAYER (OPENAI + YOLOv8)

### 11.1 OpenAI usage matrix
| Module | Model | Temperature | Output format |
|--------|-------|-------------|---------------|
| Remedies | gpt-4o-mini | 0.7 | JSON (5 items) |
| Nutrition | gpt-4o-mini | 0.7 | JSON (5 items) |
| Ingredient verdict | gpt-4o-mini | 0.3 | JSON (score, verdict, reasoning) |
| Chatbot | gpt-4o-mini | 0.4 | Plain text (guarded) |

All prompts use **JSON mode** where structured output is needed (`response_format={"type": "json_object"}`).

### 11.2 Personalization context builder
Every AI call (except chatbot redirects) prepends:
```
USER PROFILE:
- Age: {age}, Gender: {gender}
- Skin type: {skin_type} ({sensitivity} sensitivity)
- Skin tone: Fitzpatrick {skin_tone}
- Concerns: {concerns}
- Allergies: {allergies}
- Current medications: {medications}
- Existing skin diseases: {skin_diseases}
- Current treatments: {current_treatments}
```

### 11.3 YOLOv8 (deferred)
- Folder `/ml-model` already scaffolded.
- Backend `yolo_service.predict()` returns mock until `weights/best.pt` exists.
- When ready: load with `from ultralytics import YOLO; model = YOLO('weights/best.pt')` at startup.

---

## 12. SECURITY & AUTHENTICATION

- **Auth provider:** Supabase Auth (email + password to start; OAuth optional later).
- **Sessions:** stored in HTTP-only cookies via Supabase SSR helpers.
- **Backend verification:** validate JWT signature on every protected route.
- **RLS:** enabled on all tables — users can only read/write their own rows.
- **Secrets:** never commit `.env` files; use `.env.local.example` as template. Vercel env vars for prod.
- **CORS:** FastAPI `CORSMiddleware` allows only `frontend` origin in prod.
- **Rate limiting:** add `slowapi` middleware on `/chat`, `/remedies`, `/nutrition`, `/scan/*` (e.g. 30 req/min/user).
- **Input validation:** Pydantic schemas on every endpoint.
- **File uploads:** size cap (max 5 MB), MIME-type allowlist (jpeg/png/webp).

---

## 13. BUILD PHASES & MILESTONES

### Phase 0 — Foundation (Day 1)
- [x] Folder structure created
- [ ] Initialize `frontend` (Next.js + Tailwind + shadcn)
- [ ] Initialize `backend` (FastAPI + uvicorn + supabase-py + openai)
- [ ] Create Supabase project, copy URL + anon/service keys
- [ ] Push to GitHub (via MCP)

### Phase 1 — Auth + Survey (Days 2–3)
- [ ] Supabase Auth integration in frontend
- [ ] Login / Signup pages with shadcn forms
- [ ] Survey multi-step form
- [ ] `survey_responses` table + RLS
- [ ] FastAPI `/survey` endpoint
- [ ] Onboarding redirect logic

### Phase 2 — Dashboard Shell + PWA (Day 4)
- [ ] Dashboard layout with bottom nav (mobile) / sidebar (desktop)
- [ ] PWA manifest, icons, service worker
- [ ] Install `next-pwa`
- [ ] Verify "Add to Home Screen" on Android + iOS

### Phase 3 — Skin Scanner (placeholder) (Day 5)
- [ ] Camera capture component
- [ ] Image upload to Supabase Storage
- [ ] Mock YOLO response from backend
- [ ] Result card UI with "Pending" badge

### Phase 4 — Ingredient Scanner (Days 6–7)
- [ ] OCR integration (Tesseract or Google Vision)
- [ ] Ingredient parser
- [ ] OpenAI verdict prompt
- [ ] Result card UI

### Phase 5 — Remedies + Nutrition (Days 8–9)
- [ ] Ingredient picker UI (chips)
- [ ] Remedy generation (5 + Load More)
- [ ] Nutrition generation (5 + Load More)
- [ ] Persist generated content for history

### Phase 6 — Chatbot (Days 10–11)
- [ ] Strict system prompt with guardrails
- [ ] Redirect detection (regex + LLM check)
- [ ] Chat UI with deep-link redirect buttons
- [ ] `chatbot_history` persistence

### Phase 7 — Polish + Deploy (Days 12–14)
- [ ] Dark mode toggle
- [ ] Loading skeletons everywhere
- [ ] Error boundaries + toasts
- [ ] Lighthouse PWA score ≥ 90
- [ ] Deploy frontend to Vercel
- [ ] Deploy backend to Render/Railway
- [ ] Final mobile QA (test on real Android + iOS)

### Phase 8 — YOLOv8 Integration (after model is trained)
- [ ] Train YOLOv8 on 5-class dataset
- [ ] Export `best.pt` to `ml-model/weights/`
- [ ] Wire into `yolo_service.py`
- [ ] Replace mock responses

---

## 14. DEPLOYMENT STRATEGY

| Component | Host | Why |
|-----------|------|-----|
| Frontend | **Vercel** | First-class Next.js + free HTTPS + global CDN |
| Backend | **Render** (free tier) or **Railway** | Easy Python deploys, free for FYP |
| Database | **Supabase** (already cloud) | No deployment needed |
| Storage | **Supabase Storage** | Same project |
| Domain | Vercel `*.vercel.app` initially; custom later | Free |

**CI/CD via GitHub MCP:**
- Push to `main` → Vercel auto-deploys frontend.
- Push to `main` → Render auto-deploys backend.
- I (Claude) will commit & push directly through the GitHub MCP.

---

## 15. FUTURE WORK

- Real YOLOv8 model (Phase 8)
- Push notifications (skincare reminders, water intake)
- Progress tracking (weekly skin photos timeline)
- Community feed (anonymous tips)
- Doctor/dermatologist directory + booking
- Multi-language support (Urdu, Arabic for regional users)
- Apple Health / Google Fit integration

---

## ✅ NEXT IMMEDIATE STEPS

When you say "go", I will execute Phase 0 in this exact order:

1. Create the **GitHub repo** via MCP (name: `skinvision-fyp`, private).
2. Initialize the **Supabase project schema** (run all migrations) via MCP.
3. Scaffold the **Next.js frontend** with Tailwind + shadcn + next-pwa.
4. Scaffold the **FastAPI backend** with starter routers + Supabase client.
5. Push everything to GitHub on a `main` branch.

After Phase 0 you'll have a clickable, deployable skeleton. We then build outward module by module.

---

*End of plan — version 1.0*
