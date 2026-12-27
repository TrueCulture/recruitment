-- Proves the rules of the run log (start_run, run_due and the signals about runs). Run it with
-- "npm run test:db" after any change to db/007_runs.sql or to the signals in daily_check: that builds a
-- throwaway database and compares every step with the EXPECT lines below. Do not run it on the real database:
-- it empties tables, and the Supabase connector then asks a person to confirm. The block ends with an
-- exception that carries the result, so it never leaves a trace.
-- EXPECT {"01_nothing_yet": "due", "02_busy": "none", "03_second_run": "blocked", "04_daily_done": "as expected"}
-- EXPECT {"05_failed_does_not_count": "due", "06_weekly_done": "none", "07_weekly_missed": "weekly"}
-- EXPECT {"08_weekly_failed_this_week": "weekly", "09_weekly_done_this_week": "none", "10_stuck_is_not_busy": "due"}
-- EXPECT {"11_stuck_closed": "failed", "12_new_run": "running by vangnet", "13_signal_previous_failed": 1}
-- EXPECT {"14_last_runs": ["failed"], "15_signal_run_missed": 1, "16_weekly_counts_as_run": 0}
-- EXPECT {"17_retire_net": true, "18_net_still_needed": false}
do $$
declare
  res jsonb := '{}'::jsonb;
  monday boolean := extract(isodow from now() at time zone 'Europe/Amsterdam') = 1;
  today_due text;
  v_id bigint;
  v_id2 bigint;
  v_monday timestamptz;
  d jsonb;
begin
  today_due := case when monday then 'weekly' else 'daily' end;
  delete from recruitment.runs;

  -- nothing logged yet: the run of today is due
  d := recruitment.run_due();
  res := res || jsonb_build_object('01_nothing_yet', case when d ->> 'due' = today_due then 'due' else 'WRONG ' || (d ->> 'due') end);

  -- a run that is busy keeps a second one out
  v_id := recruitment.start_run('daily');
  d := recruitment.run_due();
  res := res || jsonb_build_object('02_busy', case when d ->> 'due' = 'none' then 'none' else 'WRONG ' || (d ->> 'due') end);
  begin
    perform recruitment.start_run('weekly', 'vangnet');
    res := res || jsonb_build_object('03_second_run', 'ALLOWED');
  exception when others then
    res := res || jsonb_build_object('03_second_run', 'blocked');
  end;

  -- finished: on a Monday the weekly run is still due, on other days nothing
  update recruitment.runs set status = 'ok', finished_at = now() where id = v_id;
  d := recruitment.run_due();
  res := res || jsonb_build_object('04_daily_done', case when d ->> 'due' = case when monday then 'weekly' else 'none' end then 'as expected' else 'WRONG ' || (d ->> 'due') end);

  -- a failed run does not count: it is due again
  update recruitment.runs set status = 'failed' where id = v_id;
  d := recruitment.run_due();
  res := res || jsonb_build_object('05_failed_does_not_count', case when d ->> 'due' = today_due then 'due' else 'WRONG ' || (d ->> 'due') end);

  -- the weekly run of today is done: nothing left, on any day
  v_id2 := recruitment.start_run('weekly', 'vangnet');
  update recruitment.runs set status = 'attention', finished_at = now() where id = v_id2;
  d := recruitment.run_due();
  res := res || jsonb_build_object('06_weekly_done', case when d ->> 'due' = 'none' then 'none' else 'WRONG ' || (d ->> 'due') end);

  -- the last weekly run was nine days ago: catch up, whatever day it is
  update recruitment.runs set started_at = now() - interval '9 days' where id = v_id2;
  update recruitment.runs set status = 'ok' where id = v_id;
  d := recruitment.run_due();
  res := res || jsonb_build_object('07_weekly_missed', case when d ->> 'due' = 'weekly' then 'weekly' else 'WRONG ' || (d ->> 'due') end);

  -- the weekly run of this week failed on Monday, the last good one was a week earlier: still due, on any day
  v_monday := date_trunc('week', now() at time zone 'Europe/Amsterdam') at time zone 'Europe/Amsterdam';
  delete from recruitment.runs;
  insert into recruitment.runs (kind, status, started_at, finished_at) values
    ('weekly', 'ok', v_monday - interval '7 days' + interval '5 hours', v_monday - interval '7 days' + interval '8 hours'),
    ('weekly', 'failed', v_monday + interval '5 hours', v_monday + interval '6 hours'),
    ('daily', 'ok', now(), now());
  d := recruitment.run_due();
  res := res || jsonb_build_object('08_weekly_failed_this_week', case when d ->> 'due' = 'weekly' then 'weekly' else 'WRONG ' || (d ->> 'due') end);
  update recruitment.runs set status = 'ok' where status = 'failed';
  d := recruitment.run_due();
  res := res || jsonb_build_object('09_weekly_done_this_week', case when d ->> 'due' = 'none' then 'none' else 'WRONG ' || (d ->> 'due') end);

  -- a run that never reported its end is not "busy", and the next start closes it
  delete from recruitment.runs;
  v_id := recruitment.start_run('daily');
  update recruitment.runs set started_at = now() - interval '3 hours' where id = v_id;
  d := recruitment.run_due();
  res := res || jsonb_build_object('10_stuck_is_not_busy', case when d ->> 'due' = today_due then 'due' else 'WRONG ' || (d ->> 'due') end);
  v_id2 := recruitment.start_run('daily', 'vangnet');
  res := res || jsonb_build_object(
    '11_stuck_closed', (select r.status from recruitment.runs r where r.id = v_id),
    '12_new_run', (select r.status || ' by ' || r.origin from recruitment.runs r where r.id = v_id2));

  -- the daily check: the run that is busy is not "the previous run"; the closed one is reported
  d := recruitment.daily_check();
  res := res || jsonb_build_object(
    '13_signal_previous_failed', (select count(*) from jsonb_array_elements(d -> 'signals') s where s ->> 'code' = 'vorige-run-mislukt'),
    '14_last_runs', (select jsonb_agg(x ->> 'status') from jsonb_array_elements(d -> 'last_runs') x));

  -- no finished run for 40 hours is a missed day; a weekly run counts as the run of its day
  update recruitment.runs set status = 'ok', started_at = now() - interval '40 hours' where id = v_id;
  d := recruitment.daily_check();
  res := res || jsonb_build_object('15_signal_run_missed', (select count(*) from jsonb_array_elements(d -> 'signals') s where s ->> 'code' = 'run-gemist'));
  insert into recruitment.runs (kind, status, started_at, finished_at) values ('weekly', 'ok', now() - interval '20 hours', now() - interval '19 hours');
  d := recruitment.daily_check();
  res := res || jsonb_build_object('16_weekly_counts_as_run', (select count(*) from jsonb_array_elements(d -> 'signals') s where s ->> 'code' = 'run-gemist'));

  -- seven days of runs by the scheduled tasks and no net needed: the net may switch itself off
  delete from recruitment.runs;
  insert into recruitment.runs (kind, origin, status, started_at, finished_at)
  select 'daily', 'taak', 'ok', now() - make_interval(days => g), now() - make_interval(days => g) from generate_series(0, 6) g;
  res := res || jsonb_build_object('17_retire_net', recruitment.run_due() -> 'retire_net');
  update recruitment.runs set origin = 'vangnet' where started_at < now() - interval '5 days 12 hours';
  res := res || jsonb_build_object('18_net_still_needed', recruitment.run_due() -> 'retire_net');

  raise exception 'TESTRESULT %', res;
end $$;
