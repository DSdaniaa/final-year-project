-- ─────────────────────────────────────────────────────────────
-- 003 — Survey Responses
-- One row per user. Personalization context for every AI module.
-- ─────────────────────────────────────────────────────────────

create table if not exists public.survey_responses (
  id                 uuid primary key default uuid_generate_v4(),
  user_id            uuid not null unique references public.profiles (id) on delete cascade,

  age                int  not null check (age between 10 and 120),
  gender             text not null check (gender in ('male', 'female', 'other')),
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

-- Mark profile as onboarded when survey is submitted.
create or replace function public.mark_profile_onboarded()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  update public.profiles
     set onboarded = true,
         updated_at = now()
   where id = new.user_id;
  return new;
end;
$$;

drop trigger if exists on_survey_submitted on public.survey_responses;
create trigger on_survey_submitted
  after insert on public.survey_responses
  for each row execute procedure public.mark_profile_onboarded();
