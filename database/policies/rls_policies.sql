-- ─────────────────────────────────────────────────────────────
-- Row Level Security — run AFTER all migrations are applied.
-- Each user can only read/write their own rows.
-- ─────────────────────────────────────────────────────────────

-- ── profiles ───────────────────────────────────────────────
alter table public.profiles enable row level security;

drop policy if exists "profiles select own" on public.profiles;
create policy "profiles select own"
  on public.profiles for select
  using (auth.uid() = id);

drop policy if exists "profiles update own" on public.profiles;
create policy "profiles update own"
  on public.profiles for update
  using (auth.uid() = id);

-- ── survey_responses ───────────────────────────────────────
alter table public.survey_responses enable row level security;

drop policy if exists "survey rw own" on public.survey_responses;
create policy "survey rw own"
  on public.survey_responses for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- ── scan_results ───────────────────────────────────────────
alter table public.scan_results enable row level security;

drop policy if exists "scans rw own" on public.scan_results;
create policy "scans rw own"
  on public.scan_results for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- ── ingredient_analysis ────────────────────────────────────
alter table public.ingredient_analysis enable row level security;

drop policy if exists "ingredients rw own" on public.ingredient_analysis;
create policy "ingredients rw own"
  on public.ingredient_analysis for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

-- ── chatbot_history ────────────────────────────────────────
alter table public.chatbot_history enable row level security;

drop policy if exists "chat rw own" on public.chatbot_history;
create policy "chat rw own"
  on public.chatbot_history for all
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);
