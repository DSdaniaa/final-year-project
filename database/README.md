# SkinVision — Database (Supabase)

## Quick start

You only need **one file** to set everything up:

1. Open your Supabase project dashboard
2. Click **SQL Editor** → **New query**
3. Open `run_all_inline.sql` in this folder, copy ALL of it
4. Paste into the SQL editor and click **Run**
5. ✅ Done — all 5 tables, RLS policies, triggers, and storage buckets created

## File layout

```
database/
├── run_all_inline.sql        ← THE ONE FILE TO RUN
├── migrations/               ← individual files (reference only)
│   ├── 001_extensions.sql
│   ├── 002_profiles.sql
│   ├── 003_survey_responses.sql
│   ├── 004_scan_results.sql
│   ├── 005_ingredient_analysis.sql
│   └── 006_chatbot_history.sql
└── policies/
    ├── rls_policies.sql      ← row-level security
    └── storage_buckets.sql   ← scans + ingredient-images buckets
```

## Tables created

| Table | Purpose |
|-------|---------|
| `profiles` | Mirrors `auth.users`, stores name + avatar + onboarded flag |
| `survey_responses` | One row per user — drives all AI personalization |
| `scan_results` | History of skin-scanner results |
| `ingredient_analysis` | History of product/ingredient checks |
| `chatbot_history` | Full chat transcript per user |

## Storage buckets created

| Bucket | What's stored |
|--------|---------------|
| `scans` | User skin photos (private, per-user folder) |
| `ingredient-images` | Product label photos (private, per-user folder) |

Both use the convention `<user_id>/<filename>` and are protected by RLS.

## Where to find your keys (for `.env` files)

Supabase dashboard → **Settings → API**:

- `SUPABASE_URL` → "Project URL"
- `SUPABASE_ANON_KEY` → "Project API keys → anon / public"
- `SUPABASE_SERVICE_ROLE_KEY` → "Project API keys → service_role" (⚠️ secret)
- `SUPABASE_JWT_SECRET` → "JWT Settings → JWT Secret" (⚠️ secret)
