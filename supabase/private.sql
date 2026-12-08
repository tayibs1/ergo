-- Ergo: optional private problems, visible only to the account that owns them (for example a personal practice set
-- you can't publish). Run once in Supabase → SQL Editor, after schema.sql.
-- The problems themselves are never in this repository: you load them with your own SQL in the same editor.
create table if not exists public.private_problems (
  owner    uuid not null references auth.users on delete cascade,
  id       text not null check (length(id) <= 48),   -- attempts use "<id>#<stage>", which must fit attempts.problem_id (64)
  position integer not null default 0,
  data     jsonb not null,
  primary key (owner, id)
);

alter table public.private_problems enable row level security;

-- Signed-in users may query the table at all (row-level security below still limits them to their own rows); guests
-- get nothing. Needed when "grant API access to new tables" is off, as for attempts in schema.sql.
grant select on public.private_problems to authenticated;

-- Read: only your own rows. Signed-out visitors and every other account get an empty list.
drop policy if exists "read own private problems" on public.private_problems;
create policy "read own private problems" on public.private_problems for select using (auth.uid() = owner);

-- Deliberately no insert, update or delete policy: rows can only be changed from the SQL Editor (or with the
-- service key), never from a browser, so a bug or a stolen session can't rewrite the set.
