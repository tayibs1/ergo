-- Ergo metrics. Read-only. In Supabase → SQL Editor, paste one query at a time, run it, and save it ("Save as snippet").
-- Counts signed-in users only. Guest visits are in GoatCounter.

-- 1. Sign-ups so far
select count(*) as users, count(*) filter (where email_confirmed_at is not null) as confirmed
from auth.users;

-- 2. Weekly active users: anyone who committed at least one answer that week (UTC)
select date_trunc('week', at) as week, count(distinct user_id) as active_users, count(*) as attempts
from public.attempts
where at > now() - interval '12 weeks'
group by 1 order by 1;

-- 3. Daily active users, last 30 days
select (at at time zone 'utc')::date as day, count(distinct user_id) as active_users, count(*) as attempts
from public.attempts
where at > now() - interval '30 days'
group by 1 order by 1;

-- 4. Week-1 retention by cohort: of the users whose first attempt was in a given week,
--    the share who came back 7 to 13 days after their first attempt
with firsts as (
  select user_id, min(at) as first_at from public.attempts group by user_id
), flagged as (
  select f.user_id, f.first_at,
         exists (select 1 from public.attempts a
                 where a.user_id = f.user_id
                   and a.at >= f.first_at + interval '7 days'
                   and a.at <  f.first_at + interval '14 days') as came_back
  from firsts f
  where f.first_at < now() - interval '14 days'   -- only cohorts old enough to measure
)
select date_trunc('week', first_at) as cohort_week, count(*) as new_users,
       count(*) filter (where came_back) as retained,
       round(100.0 * count(*) filter (where came_back) / count(*), 1) as retained_pct
from flagged group by 1 order by 1;

-- 5. Attempts per user: how engaged the typical user is
with per_user as (select user_id, count(*) as n from public.attempts group by user_id)
select count(*) as users,
       percentile_disc(0.5) within group (order by n) as median_attempts,
       percentile_disc(0.9) within group (order by n) as p90_attempts,
       max(n) as max_attempts
from per_user;

-- 6. Most-tried problems, with first-attempt accuracy
with firsts as (
  select distinct on (user_id, problem_id) problem_id, correct
  from public.attempts order by user_id, problem_id, at
)
select problem_id, count(*) as players, round(100.0 * count(*) filter (where correct) / count(*), 0) as pct_right_first_time
from firsts group by 1 order by players desc limit 20;
