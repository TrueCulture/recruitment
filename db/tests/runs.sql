-- Proves the rules of the run log (start_run, run_due and the signals about runs), on the real database,
-- without leaving a trace: the block ends with an exception, so the database rolls all of it back.
-- Run it with execute_sql after any change to db/007_runs.sql or to the signals in daily_check.
-- The "error" it returns is the result: TESTRESULT {...}. A value in CAPITALS is a failure.
do $$
declare
  res jsonb := '{}'::jsonb;
  monday boolean := extract(isodow from now() at time zone 'Europe/Amsterdam') = 1;
  today_due text;
  v_id bigint;
  v_id2 bigint;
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

  -- a run that never reported its end is not "busy", and the next start closes it
  delete from recruitment.runs;
  v_id := recruitment.start_run('daily');
  update recruitment.runs set started_at = now() - interval '3 hours' where id = v_id;
  d := recruitment.run_due();
  res := res || jsonb_build_object('08_stuck_is_not_busy', case when d ->> 'due' = today_due then 'due' else 'WRONG ' || (d ->> 'due') end);
  v_id2 := recruitment.start_run('daily', 'vangnet');
  res := res || jsonb_build_object(
    '09_stuck_closed', (select r.status from recruitment.runs r where r.id = v_id),
    '10_new_run', (select r.status || ' by ' || r.origin from recruitment.runs r where r.id = v_id2));

  -- the daily check: the run that is busy is not "the previous run"; the closed one is reported
  d := recruitment.daily_check();
  res := res || jsonb_build_object(
    '11_signal_previous_failed', (select count(*) from jsonb_array_elements(d -> 'signals') s where s ->> 'code' = 'vorige-run-mislukt'),
    '12_last_runs', (select jsonb_agg(x ->> 'status') from jsonb_array_elements(d -> 'last_runs') x));

  -- no finished run for 40 hours is a missed day; a weekly run counts as the run of its day
  update recruitment.runs set status = 'ok', started_at = now() - interval '40 hours' where id = v_id;
  d := recruitment.daily_check();
  res := res || jsonb_build_object('13_signal_run_missed', (select count(*) from jsonb_array_elements(d -> 'signals') s where s ->> 'code' = 'run-gemist'));
  insert into recruitment.runs (kind, status, started_at, finished_at) values ('weekly', 'ok', now() - interval '20 hours', now() - interval '19 hours');
  d := recruitment.daily_check();
  res := res || jsonb_build_object('14_weekly_counts_as_run', (select count(*) from jsonb_array_elements(d -> 'signals') s where s ->> 'code' = 'run-gemist'));

  -- seven days of runs by the scheduled tasks and no net needed: the net may switch itself off
  delete from recruitment.runs;
  insert into recruitment.runs (kind, origin, status, started_at, finished_at)
  select 'daily', 'taak', 'ok', now() - make_interval(days => g), now() - make_interval(days => g) from generate_series(0, 6) g;
  res := res || jsonb_build_object('15_retire_net', recruitment.run_due() -> 'retire_net');
  update recruitment.runs set origin = 'vangnet' where started_at < now() - interval '5 days 12 hours';
  res := res || jsonb_build_object('16_net_still_needed', recruitment.run_due() -> 'retire_net');

  raise exception 'TESTRESULT %', res;
end $$;
