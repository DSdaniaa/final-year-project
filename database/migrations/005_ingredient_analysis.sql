-- ─────────────────────────────────────────────────────────────
-- 005 — Ingredient Analysis (product photo verdicts)
-- ─────────────────────────────────────────────────────────────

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
