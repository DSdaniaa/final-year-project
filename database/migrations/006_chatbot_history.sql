-- ─────────────────────────────────────────────────────────────
-- 006 — Chatbot History (skincare-only assistant)
-- ─────────────────────────────────────────────────────────────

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
