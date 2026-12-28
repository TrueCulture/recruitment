-- Proves that the critic gate and the experiment rules work. Run it with "npm run test:db" after any change to
-- db/002_functions.sql or db/005_reports.sql: that builds a throwaway database and compares every step with the
-- EXPECT lines below. Do not run it on the real database: it deletes rows, and the Supabase connector then asks
-- a person to confirm. The block ends with an exception that carries the result, so it never leaves a trace.
-- EXPECT {"01_broken_shape": "blocked", "02_page_live_without_text": "blocked", "03_live_without_reviews": "blocked"}
-- EXPECT {"04_insert_as_live": "blocked", "05_live_after_two_rounds": "blocked"}
-- EXPECT {"06_live_when_third_round_says_revise": "blocked", "07_live_when_approval_is_for_other_text": "blocked"}
-- EXPECT {"08_same_round_twice": "blocked", "09_live_after_approval_of_this_text": "allowed", "10_change_live_text": "blocked"}
-- EXPECT {"11_edit_review": "blocked", "12_delete_review": "blocked", "13_page_live_with_approved_text": "allowed"}
-- EXPECT {"14_post_published_directly": "blocked", "15_post_ready_without_reviews": "blocked", "16_post_ready_then_published": "allowed"}
-- EXPECT {"17_start_without_live_challenger": "blocked", "18_started": "wait", "19_big_difference_day_2": "wait"}
-- EXPECT {"20_big_difference_day_20": "variant_wins", "21_challenger_much_worse": "control_stays"}
-- EXPECT {"22_about_equal_day_20": "wait", "23_about_equal_day_60": "no_difference"}
-- EXPECT {"24_closed": {"kept": "T2", "rule_said": "variant_wins", "followed_rule": true, "experiment": "decided", "variants": [{"key": "T1", "status": "retired", "control": true}, {"key": "T2", "status": "live", "control": true}]}}
-- EXPECT {"25_application_first": "recorded", "26_application_again": "duplicate"}
-- EXPECT {"27_application_row": {"counted_for_t2": true, "page": true, "no_visitor_id": true}}
-- EXPECT {"28_daily_signals": ["meting-onvolledig", "doel-bereikt", "doel-bereikt"]}
-- EXPECT {"29_goals": {"bezoekers-per-week": 800, "sollicitaties-per-week": 1, "doorklik-naar-formulier": 14}}
-- EXPECT {"30_week": {"visitors": 800, "read_half": 0, "apply_clicks": 112, "apply_click_rate": 14, "whatsapp_clicks": 0, "contact_clicks": 112, "contact_rate": 14, "applications": 1, "overview_visitors": 0, "overview_to_vacancy": 0, "overview_apply_clicks": 0, "overview_contact_clicks": 0}}
-- EXPECT {"31_next_test": {"decision": "wait", "arms": [{"key": "T2", "control": true, "visitors": 0}, {"key": "T3", "control": false, "visitors": 0}]}}
-- EXPECT {"35_application_outside_the_site": {"recorded": ["recorded", "duplicate", "recorded"], "post": 3, "goal_went_up_by": 2, "no_page": true}}
-- EXPECT {"36_new_control": {"next_to_the_old_one": "blocked", "first_test": "stopped", "decision": "wait", "live": [{"key": "T5", "control": true}, {"key": "T6", "control": false}], "page_shows": ["T5", "T6"], "visitors": 0}}
-- EXPECT {"32_contact_counts_form_message_and_call": 5, "33_form_metric_counts_the_form_only": 2, "34_contact_goal": 14.4}
-- EXPECT {"37_form_on_the_page": {"stored": 1, "no_visitor_id": true, "agent_finds_the_mail": "duplicate"}}
-- EXPECT {"38_form_that_does_not_send": {"counted": 2, "kept": ["last", "n"], "events_added": 0, "signal": 1, "two_days_later": 1}}
do $$
declare
  res jsonb := '{}'::jsonb;
  v_a uuid := gen_random_uuid();
  v_b uuid := gen_random_uuid();
  v_c uuid := gen_random_uuid();
  v_p uuid := gen_random_uuid();
  v_ex uuid;
  v_ex2 uuid;
  v_ex3 uuid;
  v_d uuid := gen_random_uuid();
  v_e uuid := gen_random_uuid();
  c jsonb := '{"hero":{"h1":"Test","intro":"Test"},"sections":[],"facts":[],"seo":{}}'::jsonb;
  c2 jsonb := '{"hero":{"h1":"Test twee","intro":"Test"},"sections":[],"facts":[],"seo":{}}'::jsonb;
  c3 jsonb := '{"hero":{"h1":"Test drie","intro":"Test"},"sections":[],"facts":[],"seo":{}}'::jsonb;
  c5 jsonb := '{"hero":{"h1":"Test vijf","intro":"Test"},"sections":[],"facts":[],"seo":{}}'::jsonb;
  c6 jsonb := '{"hero":{"h1":"Test zes","intro":"Test"},"sections":[],"facts":[],"seo":{}}'::jsonb;
  pc jsonb := '{"title":"Test"}'::jsonb;
  d jsonb;
  n bigint;
  page text := (select l.slug from recruitment.landings l where l.role_slug = 'deur-aan-deur' order by l.slug limit 1);
begin
  update recruitment.experiments set status = 'stopped' where status = 'running';
  update recruitment.variants set status = 'retired' where role_slug = 'deur-aan-deur' and status in ('live', 'paused');
  update recruitment.landings set status = 'concept' where slug = page;
  insert into recruitment.experiments (slug, name, hypothesis, metric) values ('zz-test', 'Test', 'Test', 'cta_click') returning id into v_ex;
  insert into recruitment.variants (id, role_slug, key, experiment_id, hypothesis, content, is_control) values
    (v_a, 'deur-aan-deur', 'T1', v_ex, 'test', c, true), (v_b, 'deur-aan-deur', 'T2', v_ex, 'test', c2, false);

  begin
    insert into recruitment.variants (role_slug, key, hypothesis, content, is_control) values ('deur-aan-deur', 'T3', 'test', '{"hero":{"h1":""}}'::jsonb, false);
    res := res || jsonb_build_object('01_broken_shape', 'ALLOWED');
  exception when others then res := res || jsonb_build_object('01_broken_shape', 'blocked');
  end;
  begin
    update recruitment.landings set status = 'live' where slug = page;
    res := res || jsonb_build_object('02_page_live_without_text', 'ALLOWED');
  exception when others then res := res || jsonb_build_object('02_page_live_without_text', 'blocked');
  end;
  begin
    update recruitment.variants set status = 'live' where id = v_a;
    res := res || jsonb_build_object('03_live_without_reviews', 'ALLOWED');
  exception when others then res := res || jsonb_build_object('03_live_without_reviews', 'blocked');
  end;
  begin
    insert into recruitment.variants (role_slug, key, hypothesis, content, is_control, status) values ('deur-aan-deur', 'T4', 'test', c, false, 'live');
    res := res || jsonb_build_object('04_insert_as_live', 'ALLOWED');
  exception when others then res := res || jsonb_build_object('04_insert_as_live', 'blocked');
  end;

  insert into recruitment.critic_reviews (item_type, item_id, round, content_hash, score, verdict, summary, findings, reviewer) values
    ('variant', v_a, 1, md5(c::text), 6, 'revise', 't', '[]', 'test'), ('variant', v_a, 2, md5(c::text), 9, 'approve', 't', '[]', 'test');
  begin
    update recruitment.variants set status = 'live' where id = v_a;
    res := res || jsonb_build_object('05_live_after_two_rounds', 'ALLOWED');
  exception when others then res := res || jsonb_build_object('05_live_after_two_rounds', 'blocked');
  end;
  insert into recruitment.critic_reviews (item_type, item_id, round, content_hash, score, verdict, summary, findings, reviewer) values
    ('variant', v_a, 3, md5(c::text), 7, 'revise', 't', '[]', 'test');
  begin
    update recruitment.variants set status = 'live' where id = v_a;
    res := res || jsonb_build_object('06_live_when_third_round_says_revise', 'ALLOWED');
  exception when others then res := res || jsonb_build_object('06_live_when_third_round_says_revise', 'blocked');
  end;
  insert into recruitment.critic_reviews (item_type, item_id, round, content_hash, score, verdict, summary, findings, reviewer) values
    ('variant', v_a, 4, md5('other text'), 9, 'approve', 't', '[]', 'test');
  begin
    update recruitment.variants set status = 'live' where id = v_a;
    res := res || jsonb_build_object('07_live_when_approval_is_for_other_text', 'ALLOWED');
  exception when others then res := res || jsonb_build_object('07_live_when_approval_is_for_other_text', 'blocked');
  end;
  begin
    insert into recruitment.critic_reviews (item_type, item_id, round, content_hash, score, verdict, summary, findings, reviewer) values
      ('variant', v_a, 4, md5(c::text), 9, 'approve', 't', '[]', 'test');
    res := res || jsonb_build_object('08_same_round_twice', 'ALLOWED');
  exception when others then res := res || jsonb_build_object('08_same_round_twice', 'blocked');
  end;
  insert into recruitment.critic_reviews (item_type, item_id, round, content_hash, score, verdict, summary, findings, reviewer) values
    ('variant', v_a, 5, md5(c::text), 9, 'approve', 't', '[]', 'test');
  begin
    update recruitment.variants set status = 'live' where id = v_a;
    res := res || jsonb_build_object('09_live_after_approval_of_this_text', 'allowed');
  exception when others then res := res || jsonb_build_object('09_live_after_approval_of_this_text', 'BLOCKED ' || sqlerrm);
  end;
  begin
    update recruitment.variants set content = c2 where id = v_a;
    res := res || jsonb_build_object('10_change_live_text', 'ALLOWED');
  exception when others then res := res || jsonb_build_object('10_change_live_text', 'blocked');
  end;
  begin
    update recruitment.critic_reviews set verdict = 'approve' where item_id = v_a and round = 1;
    res := res || jsonb_build_object('11_edit_review', 'ALLOWED');
  exception when others then res := res || jsonb_build_object('11_edit_review', 'blocked');
  end;
  begin
    delete from recruitment.critic_reviews where item_id = v_a;
    res := res || jsonb_build_object('12_delete_review', 'ALLOWED');
  exception when others then res := res || jsonb_build_object('12_delete_review', 'blocked');
  end;
  begin
    update recruitment.landings set status = 'live' where slug = page;
    res := res || jsonb_build_object('13_page_live_with_approved_text', 'allowed');
  exception when others then res := res || jsonb_build_object('13_page_live_with_approved_text', 'BLOCKED ' || sqlerrm);
  end;

  insert into recruitment.posts (id, code, channel, kind, content) values (v_p, 'zz-test-post', 'indeed', 'job_listing', pc);
  begin
    update recruitment.posts set status = 'published' where id = v_p;
    res := res || jsonb_build_object('14_post_published_directly', 'ALLOWED');
  exception when others then res := res || jsonb_build_object('14_post_published_directly', 'blocked');
  end;
  begin
    update recruitment.posts set status = 'ready' where id = v_p;
    res := res || jsonb_build_object('15_post_ready_without_reviews', 'ALLOWED');
  exception when others then res := res || jsonb_build_object('15_post_ready_without_reviews', 'blocked');
  end;
  insert into recruitment.critic_reviews (item_type, item_id, round, content_hash, score, verdict, summary, findings, reviewer)
  select 'post', v_p, g, md5(pc::text), 9, 'approve', 't', '[]', 'test' from generate_series(1, 3) g;
  begin
    update recruitment.posts set status = 'ready' where id = v_p;
    update recruitment.posts set status = 'published' where id = v_p;
    res := res || jsonb_build_object('16_post_ready_then_published', 'allowed');
  exception when others then res := res || jsonb_build_object('16_post_ready_then_published', 'BLOCKED ' || sqlerrm);
  end;

  begin
    perform recruitment.start_experiment('zz-test');
    res := res || jsonb_build_object('17_start_without_live_challenger', 'ALLOWED');
  exception when others then res := res || jsonb_build_object('17_start_without_live_challenger', 'blocked');
  end;
  insert into recruitment.critic_reviews (item_type, item_id, round, content_hash, score, verdict, summary, findings, reviewer)
  select 'variant', v_b, g, md5(c2::text), 9, 'approve', 't', '[]', 'test' from generate_series(1, 3) g;
  update recruitment.variants set status = 'live' where id = v_b;
  d := recruitment.start_experiment('zz-test');
  res := res || jsonb_build_object('18_started', d ->> 'decision');

  -- Control: 40 of 400 visitors click (10%). Challenger: 72 of 400 (18%).
  insert into recruitment.events (ts, event, visitor, landing_slug, role_slug, variant_id, source)
  select now() - interval '1 day', 'view', 'a' || g, page, 'deur-aan-deur', v_a, 'zz-test' from generate_series(1, 400) g;
  insert into recruitment.events (ts, event, visitor, landing_slug, role_slug, variant_id, source)
  select now() - interval '1 day', 'cta_click', 'a' || g, page, 'deur-aan-deur', v_a, 'zz-test' from generate_series(1, 40) g;
  insert into recruitment.events (ts, event, visitor, landing_slug, role_slug, variant_id, source)
  select now() - interval '1 day', 'view', 'b' || g, page, 'deur-aan-deur', v_b, 'zz-test' from generate_series(1, 400) g;
  insert into recruitment.events (ts, event, visitor, landing_slug, role_slug, variant_id, source)
  select now() - interval '1 day', 'cta_click', 'b' || g, page, 'deur-aan-deur', v_b, 'zz-test' from generate_series(1, 72) g;

  update recruitment.experiments set started_at = now() - interval '2 days' where id = v_ex;
  res := res || jsonb_build_object('19_big_difference_day_2', recruitment.experiment_decision('zz-test') ->> 'decision');
  update recruitment.experiments set started_at = now() - interval '20 days' where id = v_ex;
  res := res || jsonb_build_object('20_big_difference_day_20', recruitment.experiment_decision('zz-test') ->> 'decision');

  delete from recruitment.events where source = 'zz-test' and event = 'cta_click' and variant_id = v_b and visitor not in (select 'b' || g from generate_series(1, 15) g);
  res := res || jsonb_build_object('21_challenger_much_worse', recruitment.experiment_decision('zz-test') ->> 'decision');
  insert into recruitment.events (ts, event, visitor, landing_slug, role_slug, variant_id, source)
  select now() - interval '1 day', 'cta_click', 'b' || g, page, 'deur-aan-deur', v_b, 'zz-test' from generate_series(16, 42) g;
  res := res || jsonb_build_object('22_about_equal_day_20', recruitment.experiment_decision('zz-test') ->> 'decision');
  update recruitment.experiments set started_at = now() - interval '60 days' where id = v_ex;
  res := res || jsonb_build_object('23_about_equal_day_60', recruitment.experiment_decision('zz-test') ->> 'decision');

  update recruitment.experiments set started_at = now() - interval '20 days' where id = v_ex;
  insert into recruitment.events (ts, event, visitor, landing_slug, role_slug, variant_id, source)
  select now() - interval '1 day', 'cta_click', 'b' || g, page, 'deur-aan-deur', v_b, 'zz-test' from generate_series(43, 72) g;
  d := recruitment.close_experiment('zz-test', 'T2', 'test');
  res := res || jsonb_build_object('24_closed', jsonb_build_object('kept', d -> 'kept', 'rule_said', d -> 'rule_said', 'followed_rule', d -> 'followed_rule',
    'variants', (select jsonb_agg(jsonb_build_object('key', v.key, 'status', v.status, 'control', v.is_control) order by v.key) from recruitment.variants v where v.id in (v_a, v_b)),
    'experiment', (select x.status from recruitment.experiments x where x.id = v_ex)));

  res := res || jsonb_build_object('25_application_first', recruitment.record_application('zz-msg-1', now() - interval '1 hour', 'indeed', 'werk', page, 'T2-zz-test-post'));
  res := res || jsonb_build_object('26_application_again', recruitment.record_application('zz-msg-1', now() - interval '1 hour', 'indeed', 'werk', page, 'T2-zz-test-post'));
  res := res || jsonb_build_object('27_application_row', (select jsonb_build_object('counted_for_t2', e.variant_id = v_b, 'page', e.landing_slug = page, 'no_visitor_id', e.visitor is null) from recruitment.events e where e.meta ->> 'ref' = 'zz-msg-1'));

  d := recruitment.daily_check();
  res := res || jsonb_build_object('28_daily_signals', (select jsonb_agg(s ->> 'code') from jsonb_array_elements(d -> 'signals') s),
    '29_goals', (select jsonb_object_agg(g ->> 'key', g -> 'value') from jsonb_array_elements(d -> 'goals') g));
  d := recruitment.week_report(((now() at time zone 'Europe/Amsterdam')::date + 1));
  res := res || jsonb_build_object('30_week', d -> 'this_week');

  -- The winner is the control from here on: the next test runs against it and starts counting at zero.
  insert into recruitment.experiments (slug, name, hypothesis, metric) values ('zz-test-2', 'Test', 'Test', 'cta_click') returning id into v_ex2;
  insert into recruitment.variants (id, role_slug, key, experiment_id, hypothesis, content, is_control) values (v_c, 'deur-aan-deur', 'T3', v_ex2, 'test', c3, false);
  insert into recruitment.critic_reviews (item_type, item_id, round, content_hash, score, verdict, summary, findings, reviewer)
  select 'variant', v_c, g, md5(c3::text), 9, 'approve', 't', '[]', 'test' from generate_series(1, 3) g;
  update recruitment.variants set status = 'live' where id = v_c;
  d := recruitment.start_experiment('zz-test-2');
  res := res || jsonb_build_object('31_next_test', jsonb_build_object('decision', d ->> 'decision',
    'arms', (select jsonb_agg(jsonb_build_object('key', r ->> 'variant_key', 'control', r -> 'is_control', 'visitors', r -> 'visitors') order by r ->> 'variant_key') from jsonb_array_elements(d -> 'report') r)));

  -- With the metric "contact_rate" a message or a call counts as much as a click to the form, and a visitor who
  -- does both counts once. 10 visitors: 2 click to the form, 4 message or call, 1 of them did both.
  update recruitment.experiments set metric = 'contact_rate', started_at = now() - interval '2 days' where id = v_ex2;
  insert into recruitment.events (ts, event, visitor, landing_slug, role_slug, variant_id, source)
  select now() - interval '1 day', 'view', 'c' || g, page, 'deur-aan-deur', v_c, 'zz-test' from generate_series(1, 10) g;
  insert into recruitment.events (ts, event, visitor, landing_slug, role_slug, variant_id, source)
  select now() - interval '1 day', 'cta_click', 'c' || g, page, 'deur-aan-deur', v_c, 'zz-test' from generate_series(1, 2) g;
  insert into recruitment.events (ts, event, visitor, landing_slug, role_slug, variant_id, source, meta)
  select now() - interval '1 day', 'wa_click', 'c' || g, page, 'deur-aan-deur', v_c, 'zz-test', jsonb_build_object('pos', case when g % 2 = 0 then 'hero' else 'bel-hero' end) from generate_series(2, 5) g;
  res := res || jsonb_build_object('32_contact_counts_form_message_and_call', (select r.apply_clicks from recruitment.experiment_report('zz-test-2') r where r.variant_key = 'T3'));
  update recruitment.experiments set metric = 'cta_rate' where id = v_ex2;
  res := res || jsonb_build_object('33_form_metric_counts_the_form_only', (select r.apply_clicks from recruitment.experiment_report('zz-test-2') r where r.variant_key = 'T3'));
  update recruitment.goals set metric = 'contact_rate_28d' where key = 'doorklik-naar-formulier';
  res := res || jsonb_build_object('34_contact_goal', (select g -> 'value' from jsonb_array_elements(recruitment.goal_progress()) g where g ->> 'key' = 'doorklik-naar-formulier'));

  -- Someone who applies on Indeed itself never saw the site: no page, no variant. It counts for the vacancy (which already
  -- had one) and for the goal, and the same mail read twice counts once.
  d := (select g from jsonb_array_elements(recruitment.goal_progress()) g where g ->> 'metric' like 'applications%' limit 1);
  res := res || jsonb_build_object('35_application_outside_the_site', jsonb_build_object(
    'recorded', jsonb_build_array(
      recruitment.record_application('zz-mail-1', now() - interval '2 hours', 'indeed', 'job', '', 'zz-test-post'),
      recruitment.record_application('zz-mail-1', now() - interval '2 hours', 'indeed', 'job', '', 'zz-test-post'),
      recruitment.record_application('zz-mail-1-2', now() - interval '2 hours', 'indeed', 'job', '', 'zz-test-post'))));
  res := jsonb_set(res, '{35_application_outside_the_site}', (res -> '35_application_outside_the_site') || jsonb_build_object(
    'post', (select p.applications from recruitment.v_posts p where p.code = 'zz-test-post'),
    'goal_went_up_by', (select (g ->> 'value')::numeric from jsonb_array_elements(recruitment.goal_progress()) g where g ->> 'metric' like 'applications%' limit 1) - (d ->> 'value')::numeric,
    'no_page', (select bool_and(e.landing_slug is null and e.variant_id is null and e.visitor is null) from recruitment.events e where e.meta ->> 'ref' like 'zz-mail-1%')));

  -- The form on the page itself: the site stores that it was sent, without the number of the visitor. The agent finds the
  -- same application in the mailbox and does not count it again. Without a proper reference nothing is stored.
  perform public.rec_track(jsonb_build_object('e', 'apply', 'visitor', 'c1', 'l', page, 'r', 'deur-aan-deur', 'v', v_c, 'source', 'zz-form', 'content', 'T3-zz', 'm', jsonb_build_object('ref', 'form-0123456789ab')));
  perform public.rec_track(jsonb_build_object('e', 'apply', 'visitor', 'c1', 'l', page, 'source', 'zz-form', 'm', jsonb_build_object('ref', 'verzonnen')));
  perform public.rec_track(jsonb_build_object('e', 'apply', 'visitor', 'c1', 'l', page, 'source', 'zz-form'));
  res := res || jsonb_build_object('37_form_on_the_page', jsonb_build_object(
    'stored', (select count(*) from recruitment.events e where e.source = 'zz-form'),
    'no_visitor_id', (select bool_and(e.visitor is null) from recruitment.events e where e.source = 'zz-form'),
    'agent_finds_the_mail', recruitment.record_application('form-0123456789ab', now(), 'zz-form', 'werk', page, 'T3-zz')));

  -- The mail service refuses an application: counted, seen by the daily run, and nothing kept about who or where.
  select count(*) into n from recruitment.events;
  perform public.rec_track(jsonb_build_object('e', 'apply_failed', 'visitor', 'c1', 'l', page));
  perform public.rec_track(jsonb_build_object('e', 'apply_failed'));
  res := res || jsonb_build_object('38_form_that_does_not_send', jsonb_build_object(
    'counted', (select s.value -> 'n' from recruitment.settings s where s.key = 'agent.form_failed'),
    'kept', (select jsonb_agg(k order by k) from recruitment.settings s, jsonb_object_keys(s.value) k where s.key = 'agent.form_failed'),
    'events_added', (select count(*) from recruitment.events) - n,
    'signal', (select count(*) from jsonb_array_elements(recruitment.daily_check() -> 'signals') g where g ->> 'code' = 'formulier-mislukt')));
  update recruitment.settings set value = jsonb_set(value, '{last}', to_jsonb(now() - interval '2 days')) where key = 'agent.form_failed';
  perform public.rec_track(jsonb_build_object('e', 'apply_failed'));
  res := jsonb_set(res, '{38_form_that_does_not_send,two_days_later}', (select s.value -> 'n' from recruitment.settings s where s.key = 'agent.form_failed'));

  -- A better text for both arms between two tests: the running test closes, and in the same statement block the old
  -- control retires and the new pair goes live, so a visitor always gets a page. The new test starts counting at zero.
  d := recruitment.close_experiment('zz-test-2', 'T2', 'nieuwe tekst voor beide varianten');
  insert into recruitment.experiments (slug, name, hypothesis, metric) values ('zz-test-3', 'Test', 'Test', 'contact_rate') returning id into v_ex3;
  insert into recruitment.variants (id, role_slug, key, experiment_id, hypothesis, content, is_control) values
    (v_d, 'deur-aan-deur', 'T5', v_ex3, 'test', c5, true), (v_e, 'deur-aan-deur', 'T6', v_ex3, 'test', c6, false);
  insert into recruitment.critic_reviews (item_type, item_id, round, content_hash, score, verdict, summary, findings, reviewer)
  select 'variant', v.id, g, v.content_hash, 9, 'approve', 't', '[]', 'test' from recruitment.variants v, generate_series(1, 3) g where v.id in (v_d, v_e);
  begin
    update recruitment.variants set status = 'live' where id = v_d;
    res := res || jsonb_build_object('36_new_control', jsonb_build_object('next_to_the_old_one', 'ALLOWED'));
  exception when unique_violation then res := res || jsonb_build_object('36_new_control', jsonb_build_object('next_to_the_old_one', 'blocked'));
  end;
  update recruitment.variants set status = 'retired' where id = v_b;
  update recruitment.variants set status = 'live' where id = v_d;
  update recruitment.variants set status = 'live' where id = v_e;
  d := recruitment.start_experiment('zz-test-3');
  res := jsonb_set(res, '{36_new_control}', (res -> '36_new_control') || jsonb_build_object(
    'first_test', (select x.status from recruitment.experiments x where x.id = v_ex2),
    'decision', d -> 'decision',
    'live', (select jsonb_agg(jsonb_build_object('key', v.key, 'control', v.is_control) order by v.key) from recruitment.variants v where v.role_slug = 'deur-aan-deur' and v.status = 'live'),
    'page_shows', (select jsonb_agg(v ->> 'key' order by v ->> 'key') from jsonb_array_elements(public.rec_site() -> 'variants') v where v ->> 'role_slug' = 'deur-aan-deur'),
    'visitors', (select sum((r ->> 'visitors')::int) from jsonb_array_elements(d -> 'report') r)));

  raise exception 'TESTRESULT %', res;
end $$;
