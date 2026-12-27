-- The run log as a lifecycle. A run reports its start, so a second session knows the first is busy, and a run
-- that died halfway leaves a trace. The safety net asks run_due() what is still to do today.
-- Already applied to the database.

-- Who did the run: a scheduled task, the safety net, or the conversation with the team.
alter table recruitment.runs add column if not exists origin text not null default 'taak';
alter table recruitment.runs drop constraint if exists runs_origin_check;
alter table recruitment.runs add constraint runs_origin_check check (origin in ('taak', 'vangnet', 'gesprek'));

-- A run that still says "running" after this long did not finish.
create or replace function recruitment.run_stuck_after(p_kind text)
returns interval
language sql
immutable
set search_path = ''
as $$
  select case p_kind when 'weekly' then interval '9 hours' when 'daily' then interval '2 hours' else interval '24 hours' end;
$$;

-- Start of every run. Closes runs that never reported their end, refuses when another daily or weekly run
-- is busy (two sessions must not change things at the same time) and returns the number of the new run.
create or replace function recruitment.start_run(p_kind text, p_origin text default 'taak')
returns bigint
language plpgsql
set search_path = ''
as $$
declare
  v_id bigint;
  v_busy record;
begin
  lock table recruitment.runs in share row exclusive mode;
  update recruitment.runs r
    set status = 'failed', finished_at = now(), summary = 'Niet afgerond: de run meldde zijn begin, maar geen einde.'
    where r.status = 'running' and r.started_at < now() - recruitment.run_stuck_after(r.kind);
  if p_kind in ('daily', 'weekly') then
    select r.kind, r.started_at into v_busy from recruitment.runs r
      where r.status = 'running' and r.kind in ('daily', 'weekly') order by r.started_at desc limit 1;
    if found then
      raise exception 'Er loopt al een run (% sinds %). Start geen tweede.', v_busy.kind,
        to_char(v_busy.started_at at time zone 'Europe/Amsterdam', 'DD-MM HH24:MI');
    end if;
  end if;
  insert into recruitment.runs (kind, origin, status, summary) values (p_kind, p_origin, 'running', '') returning id into v_id;
  return v_id;
end $$;

-- What is still to do today (Dutch date): due = none | daily | weekly, with the reason. A run counts when it
-- ended as ok or attention; a run that is busy keeps a second one out. A weekly run that did not succeed on
-- Monday stays due on the days after it, except in the week in which the agent started. retire_net: the
-- scheduled tasks did the run themselves on seven of the last eight days and the safety net was not needed,
-- so it can switch itself off.
create or replace function recruitment.run_due()
returns jsonb
language sql
stable
set search_path = ''
as $$
  with t as (
    select recruitment.today_start() as d0,
      date_trunc('week', now() at time zone 'Europe/Amsterdam') at time zone 'Europe/Amsterdam' as monday,
      extract(isodow from now() at time zone 'Europe/Amsterdam')::int as weekday
  ),
  r as (
    select x.kind, x.origin, x.started_at,
      x.status in ('ok', 'attention') as done,
      (x.status = 'running' and x.started_at >= now() - recruitment.run_stuck_after(x.kind)) as busy
    from recruitment.runs x
  ),
  s as (
    select
      (select r.kind from r where r.busy and r.kind in ('daily', 'weekly') order by r.started_at desc limit 1) as busy_kind,
      exists (select 1 from r, t where r.kind = 'weekly' and r.done and r.started_at >= t.d0) as weekly_today,
      exists (select 1 from r, t where r.kind in ('daily', 'weekly') and r.done and r.started_at >= t.d0) as run_today,
      exists (select 1 from r, t where r.kind = 'weekly' and r.done and r.started_at >= t.monday) as weekly_this_week,
      exists (select 1 from r, t where r.started_at < t.monday) as before_this_week,
      (select count(distinct (r.started_at at time zone 'Europe/Amsterdam')::date) from r
        where r.origin = 'taak' and r.kind in ('daily', 'weekly') and r.done and r.started_at > now() - interval '8 days') as task_days,
      exists (select 1 from r where r.origin = 'vangnet' and r.started_at > now() - interval '8 days') as net_used
  )
  select jsonb_build_object(
    'today', to_char(now() at time zone 'Europe/Amsterdam', 'YYYY-MM-DD'),
    'weekday', t.weekday,
    'due', c.due,
    'reason', c.reason,
    'task_days_of_last_8', s.task_days,
    'retire_net', (s.task_days >= 7 and not s.net_used))
  from t, s, lateral (
    select v.due, v.reason from (values
      (1, 'none', format('Er loopt nu een run (%s). Start geen tweede.', s.busy_kind), s.busy_kind is not null),
      (2, 'weekly', 'Het is maandag en de wekelijkse run van vandaag is nog niet gedaan.', t.weekday = 1 and not s.weekly_today),
      (3, 'weekly', 'De wekelijkse run van deze week is nog niet gelukt: haal hem vandaag in.', t.weekday <> 1 and s.before_this_week and not s.weekly_this_week),
      (4, 'daily', 'De dagelijkse run van vandaag is nog niet gedaan.', not s.run_today),
      (5, 'none', 'De run van vandaag is al gedaan.', true)
    ) as v(prio, due, reason, applies) where v.applies order by v.prio limit 1
  ) c;
$$;

revoke all on function recruitment.run_stuck_after(text) from public, anon, authenticated;
revoke all on function recruitment.start_run(text, text) from public, anon, authenticated;
revoke all on function recruitment.run_due() from public, anon, authenticated;
