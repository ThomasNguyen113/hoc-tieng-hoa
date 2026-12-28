-- One row per paid AI call. Learners can read their own cost; only the server writes.
create table public.ai_usage (
  id bigint generated always as identity primary key,
  -- Money already spent still counts after an account is deleted.
  user_id uuid references auth.users on delete set null,
  kind text not null check (kind in ('tutor', 'speech')),
  model text,
  input_tokens int not null default 0,
  output_tokens int not null default 0,
  speech_seconds int not null default 0,
  usd numeric(12, 6) not null default 0,
  created_at timestamptz not null default now()
);
create index on public.ai_usage (user_id, created_at desc);
create index on public.ai_usage (created_at);
alter table public.ai_usage enable row level security;
revoke all on public.ai_usage from anon, authenticated;
grant all on public.ai_usage to service_role;
grant select on public.ai_usage to authenticated;
create policy "own usage" on public.ai_usage for select to authenticated using ((select auth.uid()) = user_id);

-- Books a call BEFORE it is made, so parallel requests cannot slip past the limits.
-- Returns the booking and how many calls are left today, or no row when a limit is reached.
create function public.book_ai_call(for_user uuid, daily_limit int, monthly_usd numeric, reserve_usd numeric)
returns table (booking bigint, calls_left int)
language plpgsql security definer set search_path = '' as $$
declare used int; spent numeric;
begin
  perform pg_advisory_xact_lock(hashtext('book_ai_call'));
  select count(*) into used from public.ai_usage where user_id = for_user and created_at >= date_trunc('day', now());
  select coalesce(sum(usd), 0) into spent from public.ai_usage where created_at >= date_trunc('month', now());
  if used >= daily_limit or spent + reserve_usd > monthly_usd then return; end if;
  return query insert into public.ai_usage (user_id, kind, usd) values (for_user, 'tutor', reserve_usd) returning id, daily_limit - used - 1;
end $$;
revoke all on function public.book_ai_call(uuid, int, numeric, numeric) from public, anon, authenticated;
grant execute on function public.book_ai_call(uuid, int, numeric, numeric) to service_role;
