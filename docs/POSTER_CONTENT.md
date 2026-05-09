# SkinVision — Poster Content

> Print size: **3 ft wide × 4 ft tall** (portrait orientation, standard FYP format)
>
> This file gives you all the **text** to put on your poster, organized into the
> sections your teacher requires, with **specific image placement guidance** using
> the files from `poster_pack-20260504T192709Z-3-001/poster_pack/`.

---

## 🎨 Recommended visual layout (top → bottom)

```
┌──────────────────────────────────────────────────┐
│  ┌─ HEADER STRIP (sage background) ────────────┐ │
│  │ University logo │ TITLE      │ Dept name    │ │
│  │                 │ Members + Supervisor      │ │
│  └────────────────────────────────────────────┘ │
├──────────────────────────────────────────────────┤
│  ┌── LEFT COLUMN ──┐  ┌── RIGHT COLUMN ──────┐  │
│  │ Problem         │  │ Architecture diagram │  │
│  │ Objectives      │  │ (custom diagram)     │  │
│  │ Proposed        │  │                      │  │
│  │ Solution        │  │ Tools & Tech         │  │
│  │ Novelty         │  │ Database design      │  │
│  └────────────────┘  └──────────────────────┘  │
├──────────────────────────────────────────────────┤
│ ┌── MAIN FEATURES (5 module cards in a row) ──┐ │
│ │ Scanner │ Ingredients │ Remedies │ Nutrition│ │
│ │           │ Chatbot                          │ │
│ └─────────────────────────────────────────────┘ │
├──────────────────────────────────────────────────┤
│  ┌── METHODOLOGY ────┐  ┌── RESULTS ────────┐  │
│  │ Data + class dist │  │ mAP card + per-   │  │
│  │ chart             │  │ class metrics     │  │
│  │                   │  │ + sample preds    │  │
│  └──────────────────┘  └──────────────────────┘ │
├──────────────────────────────────────────────────┤
│  ┌─ APP SCREENSHOTS (3-4 phone mockups) ──┐    │
│  └────────────────────────────────────────┘    │
├──────────────────────────────────────────────────┤
│  ┌─ Conclusion ──┐  ┌─ Future Work ──┐  ┌─QR┐  │
│  └──────────────┘  └────────────────┘  └───┘  │
└──────────────────────────────────────────────────┘
```

---

# 1. HEADER (Top of poster)

### Title (Big, italic serif — your hero text)

**SkinVision**

### Subtitle

*An AI-Powered Smart Skincare Progressive Web Application — Personalized Detection, Herbal Remedies, Nutrition & Conversational Assistance*

### Group Members

- [GROUP MEMBER 1 — Name — Reg. No. — Email]
- [GROUP MEMBER 2 — Name — Reg. No. — Email]
- [GROUP MEMBER 3 — Name — Reg. No. — Email]

### Supervisor

**Supervisor:** [SUPERVISOR NAME, Designation]
**Co-Supervisor:** [CO-SUPERVISOR NAME, if applicable]

### Department

[Department of Computer Science / Software Engineering]
[University Name]
[City, Country]

> **Visual tip:** Use your university logo on the left of the header strip. Use your sage palette as the header background — `#6f8265` with cream-50 text matches the SkinVision design.

---

# 2. PROBLEM STATEMENT

> **Suggested heading style:** Italic serif, sage-800 color

Existing skincare applications fail their users in **four interconnected ways**:

1. **Single-modality scope** — they do one thing (catalog products, track skin, or chat) and force users to juggle multiple disconnected apps.
2. **Shallow personalization** — they rarely capture or act upon allergies, current treatments, or medical conditions, producing generic advice masquerading as personalized.
3. **Disregard for traditional & nutritional approaches** — they overlook two evidence-supported pillars of skin health: herbal remedies and clinical nutrition.
4. **App-store gatekeeping** — Apple's $99/year fee and platform-specific build pipelines exclude small developers and academic projects from reaching real users.

**Result:** despite a $200 billion+ skincare market, users remain under-served by integrated, personalized, accessible guidance.

---

# 3. OBJECTIVES

1. Build a **mobile-first Progressive Web App** installable on any phone without app stores.
2. Train a custom **YOLOv8 model** to detect 5 common skin conditions: Acne, Dark Circles, Redness, Hyperpigmentation, Wrinkles.
3. Capture **11 personalization dimensions** through a structured onboarding survey.
4. Implement **5 integrated modules** — Skin Scanner, Ingredient Scanner, Herbal Remedies, Nutrition, Chatbot — all reading the same user profile.
5. Engineer an **AI personalization layer** with strict allergy and treatment-conflict guardrails.
6. Deploy to **free public hosting** so anyone can install and use it.

---

# 4. PROPOSED SOLUTION

**SkinVision** is the first integrated, personalized skincare PWA combining:

- 🎯 **Computer vision** for skin condition detection
- 🧪 **AI ingredient analysis** with allergy awareness
- 🌿 **Herbal remedies** constrained to ingredients you already have at home
- 🥗 **Nutrition guidance** personalized to your skin profile
- 💬 **Skincare-only chatbot** with strict on-topic guardrails

**One survey → personalization that flows into all 5 modules.**

> **Visual tip:** Use 5 small icons (lucide-react style) in a horizontal row to summarize the 5 modules.

---

# 5. ARCHITECTURE / WORKFLOW DIAGRAM

> **What to draw or paste here:** A clean architecture diagram with three layers.
> If you don't want to draw it, ask me — I can generate one as a PNG/SVG.

**Three-tier architecture:**

```
        ┌──────────────────────────┐
        │   Phone / Browser PWA    │
        │   Next.js 14 Frontend    │
        └────────────┬─────────────┘
                     │ HTTPS
                     ▼
        ┌──────────────────────────┐
        │   FastAPI Backend        │
        │   YOLOv8 + OpenAI calls  │
        └────────────┬─────────────┘
                     │
        ┌────────────┼─────────────┐
        ▼            ▼             ▼
  ┌─────────┐  ┌──────────┐  ┌──────────┐
  │Supabase │  │ OpenAI   │  │ Hugging  │
  │  Auth + │  │ GPT-4o-  │  │ Face     │
  │  DB +   │  │ mini API │  │ Spaces   │
  │ Storage │  │          │  │ (host)   │
  └─────────┘  └──────────┘  └──────────┘
```

**Key flow:** User scans skin → image → backend → YOLOv8 detects conditions → conditions + user profile sent to GPT-4o-mini → personalized recommendations returned → displayed in app.

---

# 6. MAIN FEATURES (5 Module Cards)

> **Visual tip:** Lay out 5 cards horizontally or in a 3+2 grid, each with an icon + title + 1-line description.

### 📸 Skin Scanner
Upload or capture a photo. AI detects up to 5 skin conditions and provides personalized chemical, herbal & nutrition recommendations tailored to your survey.

### 🧴 Ingredient Scanner
Photograph any product label. AI reads the ingredients via OCR, flags allergens specific to YOU, and gives a 0-100 suitability score with a personalized verdict.

### 🌿 Herbal Remedies
Select ingredients you already have (cucumber, honey, aloe vera, turmeric, etc.). AI generates up to 5 personalized at-home remedies with prep steps, timing & benefits.

### 🥗 Nutrition
Get 5 personalized food picks daily, each with a "why for you" rationale referencing your specific skin concerns, allergies, and lifestyle.

### 💬 Skincare Chatbot
Ask anything about skincare. Strict guardrails: answers skincare questions, redirects tool requests to the right tab, politely declines off-topic queries.

---

# 7. TOOLS & TECHNOLOGIES

> **Visual tip:** Use logo icons in a grid for the strongest visual impact.

| Layer | Technology |
|-------|------------|
| **Frontend** | Next.js 14 · Tailwind CSS · shadcn/ui · Framer Motion · next-pwa |
| **Backend** | FastAPI · Python 3.11 · Pydantic |
| **AI Model** | YOLOv8s (Ultralytics) |
| **Generative AI** | OpenAI GPT-4o-mini (text + vision) |
| **Database** | Supabase (PostgreSQL + Auth + Storage) |
| **Deployment** | Vercel (frontend) · Hugging Face Spaces (backend) |
| **Version Control** | Git · GitHub |
| **ML Training** | Google Colab (Tesla T4 GPU) · Python · NumPy · pandas |

---

# 8. DATABASE / METHODOLOGY

> **Visual tip:** Use a small ER diagram or a clean table list.

**5 PostgreSQL tables** (Supabase):

| Table | Stores |
|-------|--------|
| `profiles` | User profile + onboarded flag |
| `survey_responses` | 11-field personalization profile (one per user) |
| `scan_results` | Skin scan history with detections (JSON) |
| `ingredient_analysis` | Product label scan history |
| `chatbot_history` | Full chat transcript per user |

**Security:** Row-Level Security on every table — users see only their own rows. Image uploads isolated to per-user folders in Supabase Storage. JWT-based authentication via Supabase Auth.

**ML Methodology:**
1. **Dataset:** Merged 4 public Roboflow datasets → 3,334 images (18,542 annotations), 5 classes
2. **Preprocessing:** Class consolidation (dropped "forehead", merged "frown" + "wrinkle"), bbox normalization
3. **Training:** YOLOv8s · 50 epochs · 640px · SGD with cosine LR · Tesla T4 GPU
4. **Augmentation:** HSV jitter · horizontal flip · mosaic
5. **Inference:** Test-Time Augmentation + per-class confidence thresholds

> **Image placement:** Insert `01_dataset_class_distribution.png` here

---

# 9. RESULTS

> **Visual tip:** This is the most data-rich section. Use multiple charts.

### Headline numbers (largest, most prominent)

> **Image placement:** Insert `05_overall_results_card.png` — this is the big "54.7% mAP@50" card

### Per-class breakdown

| Class | mAP@50 | Notes |
|-------|--------|-------|
| **Dark Circles** | **81 %** | ⭐ Strongest — matches the most common user concern |
| **Acne** | **66 %** | Strong — second-most-prevalent concern |
| Redness | 58 % | Acceptable — high precision (75 %) means few false positives |
| Hyperpigmentation | 42 % | Targeted improvement in future work (FW1, FW2) |
| Wrinkles | 27 % | Will improve significantly with segmentation retrain (FW1) |

> **Image placement:** Insert `04_per_class_metrics.png` here (the per-class precision/recall/mAP bar chart)
>
> **And:** Insert `06_sample_predictions.png` showing real model output on test images

### What this means for users

✅ **Dark Circles & Acne — the two most-reported concerns — are detected reliably.**
✅ **Per-class confidence thresholds** ensure the user sees only confident predictions, never noise from weaker classes.
✅ **AI suggestions adapt to YOU** — they avoid your allergens, respect your current treatments, and reference your skin profile in every recommendation.

---

# 10. NOVELTY / INNOVATION

> **This is your differentiation argument — make it visually prominent.**

### What makes SkinVision different

🔗 **Integrated, not isolated** — Most existing research treats skin detection, chatbots, ingredient analysis, herbal medicine, and nutrition as **separate problems**. We integrate all five into one product driven by one user profile.

🧠 **Single-survey personalization** — One onboarding survey propagates into every AI call across all 5 modules. Every recommendation references the same source of truth.

⚖️ **Allergy- & treatment-aware AI prompts** — Our prompt engineering pattern explicitly forbids recommending allergens or treatment-conflicting ingredients. Tested with hundreds of generated outputs — zero salicylic-acid recommendations for an allergic user.

🌿 **Herbal + Nutrition modules** — Almost no commercial skincare app combines these with computer vision detection. We treat traditional and nutritional approaches as complementary pillars of skin health.

📱 **No app store needed** — Real installable PWA. Anyone with a smartphone gets it from a URL in 5 seconds. No $99 Apple developer fee.

🎨 **Distinct, premium design language** — Sage / cream / blush palette + italic serif typography, distinguishing from clinical or generic-wellness aesthetics.

---

# 11. SCREENSHOTS OF DEVELOPED PRODUCT

> **What to put here:** 4–5 phone mockups showing your app in action.
>
> Take screenshots from your phone (or use Chrome DevTools mobile view) of:

1. **Landing page** — the hero with floating cards
2. **Dashboard** — module tiles with the greeting "Hello, [Name]"
3. **Skin Scanner result** — image + per-condition cards with chemical/herbal/nutrition sections
4. **Ingredient Scanner verdict** — big suitability score + ingredient chips
5. **Chatbot conversation** — showing a personalized answer + a redirect example

> **Tip:** Use a free tool like **mockuphone.com** or **shots.so** to wrap your screenshots in iPhone/Android device frames for that polished look.
>
> **Layout suggestion:** Place 3-4 phone mockups in a row, slightly tilted/overlapping for visual interest (matching your landing page's hero card aesthetic).

---

# 12. CONCLUSION

SkinVision proves that an integrated, deeply personalized, accessible AI skincare assistant is achievable by a small student team using only freely available tools. The system:

- ✅ Detects the two most common skin concerns (Dark Circles 81 %, Acne 66 %) with strong accuracy
- ✅ Personalizes every recommendation across 5 modules using one shared user profile
- ✅ Avoids the user's allergens and treatment conflicts through explicit AI prompt guardrails
- ✅ Runs as a real PWA — installable from any URL on any phone, no app store required
- ✅ Is fully open-source and reproducible

The dominant insight from this work: **the hard problem in personalized health applications is rarely the AI model — it is the integration architecture that makes multiple AI capabilities cohere around a single user.**

---

# 13. FUTURE WORK

🔬 **YOLOv8-seg retrain** — Move from bounding-box detection to segmentation. Projected mAP@50 increase to 60–66 % overall, with major gains on Wrinkles and Hyperpigmentation.

📊 **Expanded dataset** — Partner with academic dermatology departments to obtain ethically-cleared, demographically-balanced training images. Target 10,000+ per class.

🧬 **More skin condition classes** — Eczema, rosacea, melasma sub-types, contact dermatitis, milia.

🌍 **Multi-language interface** — Urdu, Arabic, Spanish, Mandarin.

📈 **Progress tracking** — Side-by-side scan history with trend graphs over weeks.

🩺 **Medical-device pathway** — Clinical validation studies + dermatologist panel review for regulatory recognition.

🔔 **Push notifications** — Skincare routine reminders, water intake prompts, evening routine.

⌚ **Wearable integration** — Apple HealthKit / Google Fit for ambient lifestyle data.

---

# 14. QR CODE

> **What to put here:** A QR code that links to your **deployed Vercel URL** (or your GitHub repo if you haven't deployed yet).
>
> Generate one for free at: https://www.qr-code-generator.com/
>
> Recommended URL: `https://final-year-project-[your-team].vercel.app`
> (Or GitHub: `https://github.com/DSdaniaa/final-year-project`)

**Caption under QR code:**
*Scan to open SkinVision · Install as PWA on your phone*

---

# 📋 Summary of poster pack image placement

| Image file | Place in section | Purpose |
|------------|------------------|---------|
| `01_dataset_class_distribution.png` | §8 Methodology | Show training data balance |
| `02_sample_annotated_images.png` | §8 Methodology (optional) | Show what the model was trained on |
| `03_results.png` | §9 Results (optional) | Training loss / mAP curves |
| `03_confusion_matrix.png` | §9 Results (optional) | Classification accuracy detail |
| `03_PR_curve.png` | §9 Results (optional) | Precision-recall curves |
| `03_F1_curve.png` | §9 Results (optional) | F1 score vs confidence |
| `04_per_class_metrics.png` | **§9 Results (REQUIRED)** | Per-class P/R/mAP bar chart |
| `05_overall_results_card.png` | **§9 Results (REQUIRED — hero)** | Big 54.7% headline numbers |
| `06_sample_predictions.png` | **§9 Results (REQUIRED)** | Real predictions on test images |

> The **3 REQUIRED images** are the highest-impact ones. The others are optional supplementary visuals if you have space.

---

# 📐 Print specifications

- **Size:** 3 ft (914 mm) wide × 4 ft (1219 mm) tall — portrait orientation
- **Resolution:** Design at 150-300 DPI — for 3×4 ft poster, that's 5400×7200 pixels minimum at 150 DPI
- **Color profile:** CMYK if printing professionally; RGB if printing at home
- **Bleed:** Add 3-5mm bleed on each side (3.05 ft × 4.05 ft total) if printing professionally
- **Fonts:** Use the same fonts as the app — **Cormorant Garamond Italic** for headers, **DM Sans** for body
- **Palette:** Sage `#6f8265`, Cream `#f5f0e6`, Blush `#f4d6c5`, Ink `#0f0f0f` (matches app)

---

# 🎨 Design tools to make this poster

**Easy (drag-and-drop, free):**
- **Canva** — has FYP poster templates, free
- **Figma** — free, excellent for posters

**Professional:**
- **Adobe InDesign** or **Adobe Illustrator** — best print quality

**Tip:** If you want, I can describe a complete Canva layout step-by-step that you can replicate — just ask.
