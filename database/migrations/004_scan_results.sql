-- ─────────────────────────────────────────────────────────────
-- 004 — Scan Results (Skin Scanner history)
-- ─────────────────────────────────────────────────────────────

create table if not exists public.scan_results (
  id              uuid primary key default uuid_generate_v4(),
  user_id         uuid not null references public.profiles (id) on delete cascade,
  image_url       text not null,
  detections      jsonb not null default '[]'::jsonb,
  suggestions     text[] not null default '{}',
  model_version   text not null default 'placeholder-v0',
  created_at      timestamptz not null default now()
);

create index if not exists scan_results_user_created_idx
  on public.scan_results (user_id, created_at desc);
