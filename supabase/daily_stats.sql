-- Ergo: daily totals. Run once in Supabase → SQL Editor, after schema.sql.
-- Returns counts only for one problem on one UTC day: how many signed-in players tried it, how many were right
-- on their first attempt, and the median time of those first attempts. It never returns rows, names or answers,
-- so the row-level security on attempts stays as it is. "security definer" lets it count across all users.
create or replace function public.daily_stats(p_problem text, p_seed bigint, p_day date)
returns table (players bigint, correct bigint, median_secs integer)
language sql stable security definer set search_path = public
as $$
  with firsts as (
    select distinct on (user_id) correct, secs
    from attempts
    where problem_id = p_problem and seed = p_seed
      and at >= (p_day::timestamp at time zone 'utc')
      and at <  ((p_day + 1)::timestamp at time zone 'utc')
    order by user_id, at
  )
  select count(*), count(*) filter (where correct), (percentile_disc(0.5) within group (order by secs))::integer
  from firsts;
$$;

revoke all on function public.daily_stats(text, bigint, date) from public;
grant execute on function public.daily_stats(text, bigint, date) to anon, authenticated;

create index if not exists attempts_problem_at on public.attempts (problem_id, at);
