-- Ergo: run once in Supabase → SQL Editor. Each user can only see and change their own attempts (row-level security).
create table if not exists public.attempts (
  id         uuid primary key,
  user_id    uuid not null default auth.uid() references auth.users on delete cascade,
  at         timestamptz not null default now(),
  problem_id text not null check (length(problem_id) <= 64),
  seed       bigint not null default 0,
  input      text not null default '' check (length(input) <= 2000),
  answer     text not null default '' check (length(answer) <= 500),
  correct    boolean,                       -- null = self-marked problem not yet marked
  secs       integer not null default 0 check (secs >= 0),
  reasoning  text not null default '' check (length(reasoning) <= 10000)
);

create index if not exists attempts_user_at on public.attempts (user_id, at);

-- Signed-in users only; guests (anon) get no access. Needed when "grant API access to new tables" is off.
grant select, insert, update, delete on public.attempts to authenticated;

alter table public.attempts enable row level security;

create policy "read own attempts"   on public.attempts for select using (auth.uid() = user_id);
create policy "add own attempts"    on public.attempts for insert with check (auth.uid() = user_id);
create policy "update own attempts" on public.attempts for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "delete own attempts" on public.attempts for delete using (auth.uid() = user_id);
