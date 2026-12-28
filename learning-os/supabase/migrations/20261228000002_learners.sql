-- Everything that belongs to one learner. Accounts themselves live in auth.users (Supabase Auth).
create table public.profiles (
  user_id uuid primary key references auth.users on delete cascade,
  explain_in text not null default 'vi' check (explain_in in ('vi', 'en')),
  time_zone text not null default 'Asia/Ho_Chi_Minh',
  created_at timestamptz not null default now()
);
-- Chinese and English are always kept in separate rows, never in one score.
create table public.language_profiles (
  user_id uuid not null references auth.users on delete cascade,
  lang public.lang not null,
  level text not null,
  daily_minutes int not null check (daily_minutes between 0 and 600),
  updated_at timestamptz not null default now(),
  primary key (user_id, lang)
);
create table public.learning_goals (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users on delete cascade,
  lang public.lang,
  period text not null check (period in ('day', 'week', 'month')),
  minutes int not null check (minutes > 0),
  unique nulls not distinct (user_id, lang, period)
);
create table public.learning_progress (
  user_id uuid not null references auth.users on delete cascade,
  lang public.lang not null,
  lesson_id text not null,
  step text not null,
  best_score int not null check (best_score between 0 and 100),
  is_self_rated boolean not null default false,
  updated_at timestamptz not null default now(),
  primary key (user_id, lesson_id, step)
);
create table public.skill_assessments (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users on delete cascade,
  lang public.lang not null,
  skill public.skill not null,
  score int not null check (score between 0 and 100),
  source text not null,
  taken_at timestamptz not null default now()
);
-- Kept apart on purpose: recognising the words is not the same as good sounds, tones or fluency.
create table public.pronunciation_assessments (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users on delete cascade,
  lang public.lang not null,
  reference_text text not null,
  recognition_confidence numeric check (recognition_confidence between 0 and 1),
  phoneme_score numeric check (phoneme_score between 0 and 100),
  expected_tone int check (expected_tone between 1 and 5),
  detected_tone int check (detected_tone between 1 and 5),
  tone_likelihood numeric check (tone_likelihood between 0 and 1),
  fluency_score numeric check (fluency_score between 0 and 100),
  method text not null,
  taken_at timestamptz not null default now()
);
create table public.review_schedules (
  user_id uuid not null references auth.users on delete cascade,
  lang public.lang not null,
  item_id text not null,
  recall_mode text not null check (recall_mode in ('meaning', 'produce', 'listen', 'speak')),
  due_at timestamptz not null,
  stability numeric not null,
  difficulty numeric not null,
  reps int not null default 0,
  lapses int not null default 0,
  is_favorite boolean not null default false,
  primary key (user_id, item_id)
);
create table public.study_sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users on delete cascade,
  lang public.lang not null,
  skill public.skill not null,
  studied_on date not null,
  seconds int not null check (seconds between 0 and 86400)
);
create table public.conversations (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users on delete cascade,
  mode text not null check (mode in ('zh', 'en', 'tri', 'scenario')),
  scenario_id text,
  turns jsonb not null default '[]' check (jsonb_typeof(turns) = 'array'),
  started_at timestamptz not null default now(),
  unique (id, user_id)
);
create table public.speaking_sessions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users on delete cascade,
  lang public.lang not null,
  conversation_id uuid,
  seconds int not null check (seconds >= 0),
  started_at timestamptz not null default now(),
  -- The conversation must belong to the same learner.
  foreign key (conversation_id, user_id) references public.conversations (id, user_id) on delete cascade
);
create table public.writing_submissions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users on delete cascade,
  lang public.lang not null,
  task_id text not null,
  body text not null check (length(body) <= 5000),
  submitted_at timestamptz not null default now(),
  unique (id, user_id)
);
create table public.ai_feedback (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users on delete cascade,
  conversation_id uuid,
  submission_id uuid,
  feedback jsonb not null,
  created_at timestamptz not null default now(),
  check (num_nonnulls(conversation_id, submission_id) = 1),
  foreign key (conversation_id, user_id) references public.conversations (id, user_id) on delete cascade,
  foreign key (submission_id, user_id) references public.writing_submissions (id, user_id) on delete cascade
);
create table public.notifications (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users on delete cascade,
  kind text not null check (kind in ('study', 'review')),
  local_time time not null,
  is_enabled boolean not null default true,
  unique (user_id, kind)
);
-- What the app syncs today: one snapshot per learner, joined on the device, guarded by a revision number.
create table public.learner_states (
  user_id uuid primary key references auth.users on delete cascade,
  state jsonb not null check (jsonb_typeof(state) = 'object' and pg_column_size(state) <= 5000000),
  revision int not null default 1,
  updated_at timestamptz not null default now()
);

create index on public.skill_assessments (user_id, lang, skill, taken_at desc);
create index on public.pronunciation_assessments (user_id, taken_at desc);
create index on public.review_schedules (user_id, lang, due_at);
create index on public.study_sessions (user_id, studied_on desc);
create index on public.conversations (user_id, started_at desc);
create index on public.speaking_sessions (user_id, started_at desc);
create index on public.speaking_sessions (conversation_id, user_id);
create index on public.writing_submissions (user_id, submitted_at desc);
create index on public.ai_feedback (user_id, created_at desc);
create index on public.ai_feedback (conversation_id, user_id);
create index on public.ai_feedback (submission_id, user_id);

do $$
declare name text;
begin
  foreach name in array array['profiles', 'language_profiles', 'learning_goals', 'learning_progress', 'skill_assessments', 'pronunciation_assessments',
    'review_schedules', 'study_sessions', 'conversations', 'speaking_sessions', 'writing_submissions', 'ai_feedback', 'notifications', 'learner_states'] loop
    execute format('alter table public.%I enable row level security', name);
    execute format('revoke all on public.%I from anon, authenticated', name);
    execute format('grant all on public.%I to service_role', name);
    -- The app writes only learner_states (through a function). Open the others one by one, with size limits, when it starts to use them.
    execute format('grant select on public.%I to authenticated', name);
    execute format('create policy "own rows only" on public.%I for all to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id)', name);
  end loop;
end $$;
-- Snapshots change only through save_learner_state, so that the revision check cannot be skipped.

create function public.save_learner_state(new_state jsonb, expected_revision int) returns boolean
language plpgsql security definer set search_path = '' as $$
declare me uuid := auth.uid();
begin
  if me is null then raise exception 'not signed in' using errcode = '28000'; end if;
  if expected_revision = 0 then
    insert into public.learner_states (user_id, state) values (me, new_state) on conflict (user_id) do nothing;
  else
    update public.learner_states set state = new_state, revision = revision + 1, updated_at = now()
    where user_id = me and revision = expected_revision;
  end if;
  return found;
end $$;

-- Deletes the learner's own data. The sign-in account stays until its owner removes it.
create function public.delete_my_data() returns void
language plpgsql security definer set search_path = '' as $$
declare me uuid := auth.uid(); name text;
begin
  if me is null then raise exception 'not signed in' using errcode = '28000'; end if;
  foreach name in array array['ai_feedback', 'speaking_sessions', 'writing_submissions', 'conversations', 'study_sessions', 'review_schedules', 'pronunciation_assessments',
    'skill_assessments', 'learning_progress', 'learning_goals', 'language_profiles', 'notifications', 'learner_states', 'profiles'] loop
    execute format('delete from public.%I where user_id = $1', name) using me;
  end loop;
end $$;
revoke all on function public.save_learner_state(jsonb, int), public.delete_my_data() from public, anon;
grant execute on function public.save_learner_state(jsonb, int), public.delete_my_data() to authenticated;
