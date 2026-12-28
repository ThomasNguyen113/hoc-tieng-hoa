-- Curriculum. Written only by the project owner (service role), readable by every signed-in learner.
-- The app ships with its lessons built in; these tables are where later curriculum versions are kept.
create type public.lang as enum ('zh', 'en');
create type public.skill as enum ('pronunciation', 'vocabulary', 'grammar', 'listening', 'speaking', 'reading', 'writing');

create table public.content_versions (
  id bigint generated always as identity primary key,
  version text not null unique,
  framework text not null,
  sources jsonb not null default '[]',
  published_at timestamptz,
  created_at timestamptz not null default now()
);
create table public.courses (
  id text primary key,
  content_version_id bigint not null references public.content_versions,
  lang public.lang not null,
  title_vi text not null,
  title_en text not null,
  position int not null default 0
);
create table public.course_levels (
  id text primary key,
  course_id text not null references public.courses on delete cascade,
  framework text not null check (framework in ('foundation', 'hsk', 'cefr', 'business')),
  code text not null,
  position int not null default 0,
  unique (course_id, code)
);
create table public.modules (
  id text primary key,
  level_id text not null references public.course_levels on delete cascade,
  title_vi text not null,
  title_en text not null,
  position int not null default 0
);
create table public.lessons (
  id text primary key,
  module_id text not null references public.modules on delete cascade,
  title_vi text not null,
  title_en text not null,
  pass_score int not null default 80 check (pass_score between 0 and 100),
  position int not null default 0
);
create table public.grammar (
  id text primary key,
  lesson_id text references public.lessons on delete set null,
  lang public.lang not null,
  title_vi text not null,
  title_en text not null,
  body_vi text not null,
  body_en text not null
);
create table public.vocabulary (
  id text primary key,
  lang public.lang not null,
  text text not null,
  reading text,
  hsk_level int check (hsk_level between 1 and 9),
  cefr_level text check (cefr_level in ('A1', 'A2', 'B1', 'B2', 'C1', 'C2')),
  topic text,
  check (lang = 'en' or reading is not null)
);
create table public.lesson_vocabulary (
  lesson_id text references public.lessons on delete cascade,
  vocabulary_id text references public.vocabulary on delete cascade,
  position int not null default 0,
  primary key (lesson_id, vocabulary_id)
);
-- A meaning in a language, optionally tied to the matching entry of the other language (Chinese ↔ English).
create table public.vocabulary_translations (
  id bigint generated always as identity primary key,
  vocabulary_id text not null references public.vocabulary on delete cascade,
  target text not null check (target in ('vi', 'en', 'zh')),
  meaning text not null,
  linked_vocabulary_id text references public.vocabulary on delete set null,
  unique (vocabulary_id, target, meaning)
);
create table public.example_sentences (
  id bigint generated always as identity primary key,
  vocabulary_id text references public.vocabulary on delete cascade,
  grammar_id text references public.grammar on delete cascade,
  zh text,
  reading text,
  vi text not null,
  en text not null,
  check (vocabulary_id is not null or grammar_id is not null)
);
create table public.audio_assets (
  id bigint generated always as identity primary key,
  vocabulary_id text references public.vocabulary on delete cascade,
  sentence_id bigint references public.example_sentences on delete cascade,
  storage_path text not null unique,
  speed text not null default 'normal' check (speed in ('slow', 'normal', 'natural')),
  source text not null,
  check (num_nonnulls(vocabulary_id, sentence_id) = 1)
);
create table public.exercises (
  id text primary key,
  lesson_id text not null references public.lessons on delete cascade,
  skill public.skill not null,
  kind text not null,
  position int not null default 0
);
create table public.questions (
  id bigint generated always as identity primary key,
  exercise_id text not null references public.exercises on delete cascade,
  prompt jsonb not null,
  explanation_vi text,
  explanation_en text,
  position int not null default 0
);
create table public.answers (
  id bigint generated always as identity primary key,
  question_id bigint not null references public.questions on delete cascade,
  text text not null,
  is_correct boolean not null default false
);

create index on public.courses (content_version_id);
create index on public.modules (level_id);
create index on public.lessons (module_id);
create index on public.grammar (lesson_id);
create index on public.vocabulary (lang, hsk_level);
create index on public.vocabulary (topic);
create index on public.lesson_vocabulary (vocabulary_id);
create index on public.vocabulary_translations (linked_vocabulary_id);
create index on public.example_sentences (vocabulary_id);
create index on public.example_sentences (grammar_id);
create index on public.audio_assets (vocabulary_id);
create index on public.audio_assets (sentence_id);
create index on public.exercises (lesson_id);
create index on public.questions (exercise_id);
create index on public.answers (question_id);

do $$
declare name text;
begin
  foreach name in array array['content_versions', 'courses', 'course_levels', 'modules', 'lessons', 'grammar', 'vocabulary', 'lesson_vocabulary',
    'vocabulary_translations', 'example_sentences', 'audio_assets', 'exercises', 'questions', 'answers'] loop
    execute format('alter table public.%I enable row level security', name);
    execute format('revoke all on public.%I from anon, authenticated', name);
    execute format('grant select on public.%I to authenticated', name);
    execute format('grant all on public.%I to service_role', name);
    execute format('create policy "signed-in learners read" on public.%I for select to authenticated using (true)', name);
  end loop;
end $$;
