-- ─────────────────────────────────────────────────────────────
-- ⚡ ONE-SHOT SETUP for SkinVision Supabase project
--
-- HOW TO USE:
--   1. Open your Supabase project dashboard.
--   2. Go to SQL Editor → New query.
--   3. Paste the ENTIRE contents of this file.
--   4. Click "Run". You should see "Success. No rows returned".
--
-- Order matters — do not rearrange these blocks.
-- ─────────────────────────────────────────────────────────────

\i migrations/001_extensions.sql
\i migrations/002_profiles.sql
\i migrations/003_survey_responses.sql
\i migrations/004_scan_results.sql
\i migrations/005_ingredient_analysis.sql
\i migrations/006_chatbot_history.sql
\i policies/rls_policies.sql
\i policies/storage_buckets.sql

-- NOTE: Supabase's web SQL editor doesn't support \i includes.
-- For the web editor, use the inline version: database/run_all_inline.sql
