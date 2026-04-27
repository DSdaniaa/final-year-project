-- ═════════════════════════════════════════════════════════════
-- 🌿 SkinVision — Complete Database Setup (one-shot)
--
-- HOW TO USE:
--   1. Go to your Supabase project → SQL Editor → "New query"
--   2. Copy this ENTIRE file
--   3. Paste it and click "Run"
--   4. You should see "Success. No rows returned"
--
-- Safe to re-run (uses IF NOT EXISTS / DROP-CREATE patterns).
-- ═════════════════════════════════════════════════════════════


-- ─── 1. EXTENSIONS ──────────────────────────────────────────
create extension if not exists "uuid-ossp";
create extension if not exists "pgcrypto";


-- ─── 2. PROFILES (one row per auth user) ────────────────────
create table if not exists public.profiles (
  id          uuid primary key references auth.users (id) on delete cascade,
  full_name   text,
  avatar_url  text,
  onboarded   boolean not null default false,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (id, full_name)
  values (new.id, coalesce(new.raw_user_meta_data ->> 'full_name', ''));
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

create or replace function public.touch_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists profiles_touch_updated_at on public.profiles;
create trigger profiles_touch_updated_at
  before update on public.profiles
  for each row execute procedure public.touch_updated_at();


-- ─── 3. SURVEY RESPONSES ────────────────────────────────────
create table if not exists public.survey_responses (
  id                 uuid primary key default uuid_generate_v4(),
  user_id            uuid not null unique references public.profiles (id) on delete cascade,
  age                int  not null check (age between 10 and 120),
  gender             text not null check (gender in ('male','female','other')),
  skin_tone          text not null check (skin_tone in ('1','2','3','4','5','6')),
  skin_type          text not null check (skin_type in ('dry','oily','combination','normal','sensitive')),
  sensitivity        text not null check (sensitivity in ('low','medium','high')),
  concerns           text[] not null default '{}',
  custom_concerns    text,
  water_intake_liters numeric(3,1),
  allergies          text,
  medications        text,
  skin_diseases      text,
  current_treatments text,
  created_at         timestamptz not null default now(),
  updated_at         timestamptz not null default now()
);

create index if not exists survey_responses_user_id_idx
  on public.survey_responses (user_id);

drop trigger if exists survey_responses_touch_updated_at on public.survey_responses;
create trigger survey_responses_touch_updated_at
  before update on public.survey_responses
  for each row execute procedure public.touch_updated_at();

create or replace function public.mark_profile_onboarded()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  update public.profiles set onboarded = true, updated_at = now()
   where id = new.user_id;
  return new;
end;
$$;

drop trigger if exists on_survey_submitted on public.survey_responses;
create trigger on_survey_submitted
  after insert on public.survey_responses
  for each row execute procedure public.mark_profile_onboarded();


-- ─── 4. SCAN RESULTS ────────────────────────────────────────
create table if not exists public.scan_results (
  id            uuid primary key default uuid_generate_v4(),
  user_id       uuid not null references public.profiles (id) on delete cascade,
  image_url     text not null,
  detections    jsonb not null default '[]'::jsonb,
  suggestions   text[] not null default '{}',
  model_version text not null default 'placeholder-v0',
  created_at    timestamptz not null default now()
);

create index if not exists scan_results_user_created_idx
  on public.scan_results (user_id, created_at desc);


-- ─── 5. INGREDIENT ANALYSIS ─────────────────────────────────
create table if not exists public.ingredient_analysis (
  id                 uuid primary key default uuid_generate_v4(),
  user_id            uuid not null references public.profiles (id) on delete cascade,
  image_url          text not null,
  extracted_text     text,
  ingredients        text[] not null default '{}',
  suitability_score  int check (suitability_score between 0 and 100),
  verdict            text check (verdict in ('safe','caution','avoid')),
  reasoning          text,
  created_at         timestamptz not null default now()
);

create index if not exists ingredient_analysis_user_created_idx
  on public.ingredient_analysis (user_id, created_at desc);


-- ─── 6. CHATBOT HISTORY ─────────────────────────────────────
create table if not exists public.chatbot_history (
  id              uuid primary key default uuid_generate_v4(),
  user_id         uuid not null references public.profiles (id) on delete cascade,
  role            text not null check (role in ('user','assistant')),
  message         text not null,
  was_redirected  boolean not null default false,
  redirect_to     text check (redirect_to in ('scanner','ingredients','remedies','nutrition')),
  created_at      timestamptz not null default now()
);

create index if not exists chatbot_history_user_created_idx
  on public.chatbot_history (user_id, created_at desc);


-- ─── 7. ROW LEVEL SECURITY ──────────────────────────────────
alter table public.profiles            enable row level security;
alter table public.survey_responses    enable row level security;
alter table public.scan_results        enable row level security;
alter table public.ingredient_analysis enable row level security;
alter table public.chatbot_history     enable row level security;

drop policy if exists "profiles select own" on public.profiles;
create policy "profiles select own" on public.profiles
  for select using (auth.uid() = id);

drop policy if exists "profiles update own" on public.profiles;
create policy "profiles update own" on public.profiles
  for update using (auth.uid() = id);

drop policy if exists "survey rw own" on public.survey_responses;
create policy "survey rw own" on public.survey_responses
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "scans rw own" on public.scan_results;
create policy "scans rw own" on public.scan_results
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "ingredients rw own" on public.ingredient_analysis;
create policy "ingredients rw own" on public.ingredient_analysis
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

drop policy if exists "chat rw own" on public.chatbot_history;
create policy "chat rw own" on public.chatbot_history
  for all using (auth.uid() = user_id) with check (auth.uid() = user_id);


-- ─── 8. STORAGE BUCKETS ─────────────────────────────────────
insert into storage.buckets (id, name, public)
values
  ('scans',             'scans',             false),
  ('ingredient-images', 'ingredient-images', false)
on conflict (id) do nothing;

drop policy if exists "scans user folder rw" on storage.objects;
create policy "scans user folder rw" on storage.objects
  for all
  using (
    bucket_id = 'scans'
    and auth.uid()::text = (storage.foldername(name))[1]
  )
  with check (
    bucket_id = 'scans'
    and auth.uid()::text = (storage.foldername(name))[1]
  );

drop policy if exists "ingredients user folder rw" on storage.objects;
create policy "ingredients user folder rw" on storage.objects
  for all
  using (
    bucket_id = 'ingredient-images'
    and auth.uid()::text = (storage.foldername(name))[1]
  )
  with check (
    bucket_id = 'ingredient-images'
    and auth.uid()::text = (storage.foldername(name))[1]
  );


-- ═════════════════════════════════════════════════════════════
-- ✅ Done. SkinVision database is ready.
-- ═════════════════════════════════════════════════════════════
