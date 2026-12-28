-- Rules and reports for the daily and weekly runs.
--
-- A run should not have to invent its own queries or its own decision rules: it calls one function and gets
-- the numbers, the signals that need attention and, for an experiment, the decision the rules lead to.
-- The thresholds live in recruitment.settings under 'agent.rules', so they can be tuned with one update.

insert into recruitment.settings (key, value) values (
  'agent.rules',
  jsonb_build_object(
    'min_visitors_per_variant', 300,
    'min_days', 14,
    'win_probability', 0.95,
    'max_days', 56,
    'max_visitors_per_variant', 1500,
    'indeed_refresh_days', 25,
    'min_visitors_for_rate_goal', 200))
on conflict (key) do nothing;

-- Today at midnight in the Netherlands: every report counts whole Dutch days.
create or replace function recruitment.today_start()
returns timestamptz
language sql
stable
set search_path = ''
as $$
  select date_trunc('day', now() at time zone 'Europe/Amsterdam') at time zone 'Europe/Amsterdam';
$$;

-- The funnel of the vacancy pages between two moments. Visitors of the overview page (/werk) are counted
-- apart: that page has no apply button, so it would water down the click rate.
create or replace function recruitment.funnel(p_from timestamptz, p_to timestamptz)
returns jsonb
language sql
stable
set search_path = ''
as $$
  -- Vacancy pages and the overview are counted apart: the click rate is about vacancy pages only, so that it
  -- means the same as in an experiment.
  select jsonb_build_object(
    'visitors', count(distinct e.visitor) filter (where e.event = 'view' and e.landing_slug is not null),
    'read_half', count(distinct e.visitor) filter (where e.event = 'scroll50' and e.landing_slug is not null),
    'apply_clicks', count(distinct e.visitor) filter (where e.event = 'cta_click' and e.landing_slug is not null),
    -- WhatsApp and the phone together: a position that starts with "bel-" is the phone.
    'whatsapp_clicks', count(distinct e.visitor) filter (where e.event = 'wa_click'),
    'contact_clicks', count(distinct e.visitor) filter (where e.event in ('cta_click', 'wa_click') and e.landing_slug is not null),
    'contact_rate', case when count(distinct e.visitor) filter (where e.event = 'view' and e.landing_slug is not null) > 0 then
      round(100.0 * count(distinct e.visitor) filter (where e.event in ('cta_click', 'wa_click') and e.landing_slug is not null)
        / count(distinct e.visitor) filter (where e.event = 'view' and e.landing_slug is not null), 1) end,
    'applications', count(*) filter (where e.event = 'apply'),
    'apply_click_rate', case when count(distinct e.visitor) filter (where e.event = 'view' and e.landing_slug is not null) > 0 then
      round(100.0 * count(distinct e.visitor) filter (where e.event = 'cta_click' and e.landing_slug is not null)
        / count(distinct e.visitor) filter (where e.event = 'view' and e.landing_slug is not null), 1) end,
    'overview_visitors', count(distinct e.visitor) filter (where e.event = 'view' and e.landing_slug is null),
    'overview_to_vacancy', count(distinct e.visitor) filter (where e.event = 'nav_click'),
    'overview_apply_clicks', count(distinct e.visitor) filter (where e.event = 'cta_click' and e.landing_slug is null),
    'overview_contact_clicks', count(distinct e.visitor) filter (where e.event in ('cta_click', 'wa_click') and e.landing_slug is null))
  from recruitment.events e
  where e.ts >= p_from and e.ts < p_to;
$$;

-- Where every goal stands. A goal on a rate only counts as reached with enough visitors behind it.
create or replace function recruitment.goal_progress()
returns jsonb
language sql
stable
set search_path = ''
as $$
  with f as (
    select
      recruitment.funnel(now() - interval '7 days', now()) as w,
      recruitment.funnel(now() - interval '28 days', now()) as m,
      (select (s.value ->> 'min_visitors_for_rate_goal')::int from recruitment.settings s where s.key = 'agent.rules') as min_rate_visitors
  ),
  g as (
    select
      g.key, g.description, g.metric, g.target, g.status, g.reached_at,
      case g.metric
        when 'applications_7d' then (f.w ->> 'applications')::numeric
        when 'visitors_7d' then (f.w ->> 'visitors')::numeric
        when 'apply_click_rate_28d' then (f.m ->> 'apply_click_rate')::numeric
        when 'contact_rate_28d' then (f.m ->> 'contact_rate')::numeric
      end as value,
      case when g.metric in ('apply_click_rate_28d', 'contact_rate_28d') then (f.m ->> 'visitors')::int >= coalesce(f.min_rate_visitors, 200) else true end as enough_data
    from recruitment.goals g cross join f
  )
  select coalesce(jsonb_agg(jsonb_build_object(
    'key', g.key, 'description', g.description, 'metric', g.metric, 'target', g.target, 'value', g.value,
    'status', g.status, 'reached_at', g.reached_at,
    'reached_now', g.status = 'open' and g.enough_data and coalesce(g.value, 0) >= g.target) order by g.key), '[]'::jsonb)
  from g;
$$;

-- What the rules say about an experiment: wait, a winner, the control stays, or stop without a difference.
create or replace function recruitment.experiment_decision(p_slug text)
returns jsonb
language sql
stable
set search_path = ''
as $$
  with rules as (select s.value as r from recruitment.settings s where s.key = 'agent.rules'),
  ex as (
    select x.slug, x.status, x.started_at,
      case when x.started_at is null then 0 else greatest(0, floor(extract(epoch from now() - x.started_at) / 86400))::int end as days
    from recruitment.experiments x where x.slug = p_slug
  ),
  rep as (select * from recruitment.experiment_report(p_slug)),
  agg as (
    select
      (select count(*) from rep) as arms,
      (select count(*) from rep where is_control) as controls,
      (select coalesce(min(visitors), 0) from rep) as least_visitors,
      (select variant_key from rep where not is_control order by prob_beats_control desc nulls last, variant_key limit 1) as best_key,
      (select max(prob_beats_control) from rep where not is_control) as best_prob,
      (select coalesce(jsonb_agg(to_jsonb(rep) order by rep.is_control desc, rep.variant_key), '[]'::jsonb) from rep) as report
  ),
  calc as (
    select
      ex.*, agg.*,
      (rules.r ->> 'min_visitors_per_variant')::int as min_visitors,
      (rules.r ->> 'min_days')::int as min_days,
      (rules.r ->> 'win_probability')::numeric as win,
      (rules.r ->> 'max_days')::int as max_days,
      (rules.r ->> 'max_visitors_per_variant')::int as max_visitors
    from ex cross join agg cross join rules
  ),
  verdict as (
    select c.*,
      case
        when c.status <> 'running' then 'not_running'
        when c.arms < 2 or c.controls <> 1 then 'not_measurable'
        when c.least_visitors >= c.min_visitors and c.days >= c.min_days and c.best_prob >= c.win then 'variant_wins'
        when c.least_visitors >= c.min_visitors and c.days >= c.min_days and c.best_prob <= 1 - c.win then 'control_stays'
        when c.days >= c.max_days or c.least_visitors >= c.max_visitors then 'no_difference'
        else 'wait'
      end as decision
    from calc c
  )
  select jsonb_build_object(
    'slug', v.slug,
    'status', v.status,
    'days_running', v.days,
    'decision', v.decision,
    'winner', case when v.decision = 'variant_wins' then v.best_key end,
    'reason', case v.decision
      when 'not_running' then 'Het experiment loopt niet.'
      when 'not_measurable' then 'Er horen precies één controlevariant en minstens één uitdager live te staan.'
      when 'variant_wins' then format('Variant %s is met %s%% kans echt beter dan de controle. Maak hem de nieuwe controle.', v.best_key, round(v.best_prob * 100))
      when 'control_stays' then format('De uitdager is met %s%% kans slechter dan de controle. De controle blijft.', round((1 - v.best_prob) * 100))
      when 'no_difference' then format('Na %s dagen en minstens %s bezoekers per variant is er geen aantoonbaar verschil. Stop, houd de controle en test iets dat sterker verschilt.', v.days, v.least_visitors)
      else format('Nog niet beslissen: de kleinste variant heeft %s van de %s bezoekers en het experiment loopt %s van de minimaal %s dagen.', v.least_visitors, v.min_visitors, v.days, v.min_days)
    end,
    'visitors_still_needed', greatest(0, v.min_visitors - v.least_visitors),
    'days_until_minimum_at_this_pace', case when v.decision = 'wait' and v.days >= 3 and v.least_visitors > 0
      then ceil((v.min_visitors - v.least_visitors) / (v.least_visitors::numeric / v.days)) end,
    'report', v.report)
  from verdict v;
$$;

-- Starts an experiment: the live controls become its control arm and the clock starts. Earlier visits do
-- not count. One experiment runs at a time, because every visitor sees one variant letter on all pages.
create or replace function recruitment.start_experiment(p_slug text)
returns jsonb
language plpgsql
set search_path = ''
as $$
declare
  v_id uuid;
  v_status text;
begin
  select x.id, x.status into v_id, v_status from recruitment.experiments x where x.slug = p_slug;
  if v_id is null then raise exception 'Experiment % bestaat niet.', p_slug; end if;
  if v_status <> 'draft' then raise exception 'Experiment % is al gestart of afgesloten (status %).', p_slug, v_status; end if;
  if exists (select 1 from recruitment.experiments x where x.status = 'running') then
    raise exception 'Er loopt al een experiment. Sluit dat eerst af met recruitment.close_experiment.';
  end if;
  if not exists (select 1 from recruitment.variants v where v.experiment_id = v_id and v.status = 'live' and not v.is_control) then
    raise exception 'Experiment % heeft nog geen uitdager die live staat.', p_slug;
  end if;
  update recruitment.variants v set experiment_id = v_id where v.status = 'live' and v.is_control and v.experiment_id is distinct from v_id;
  update recruitment.experiments x set status = 'running', started_at = now() where x.id = v_id;
  return recruitment.experiment_decision(p_slug);
end;
$$;

-- Closes the running experiment and keeps one variant letter. In every role where that letter is live it
-- becomes the control and the other variants of the experiment are retired. What the rules said and the
-- numbers at that moment are stored with the experiment.
create or replace function recruitment.close_experiment(p_slug text, p_keep text, p_note text)
returns jsonb
language plpgsql
set search_path = ''
as $$
declare
  v_id uuid;
  v_status text;
  v_decision jsonb;
  v_result jsonb;
begin
  select x.id, x.status into v_id, v_status from recruitment.experiments x where x.slug = p_slug;
  if v_id is null then raise exception 'Experiment % bestaat niet.', p_slug; end if;
  if v_status <> 'running' then raise exception 'Experiment % loopt niet (status %).', p_slug, v_status; end if;
  if coalesce(trim(p_note), '') = '' then raise exception 'Schrijf erbij waarom het experiment zo wordt afgesloten.'; end if;
  if not exists (select 1 from recruitment.variants v where v.experiment_id = v_id and v.key = p_keep and v.status = 'live') then
    raise exception 'Variant % van experiment % staat niet live.', p_keep, p_slug;
  end if;
  v_decision := recruitment.experiment_decision(p_slug);

  -- First retire, then promote: a role has one live control at a time.
  update recruitment.variants v set status = 'retired'
  where v.experiment_id = v_id and v.key <> p_keep and v.status in ('live', 'paused')
    and exists (select 1 from recruitment.variants k where k.experiment_id = v_id and k.role_slug = v.role_slug and k.key = p_keep and k.status = 'live');
  update recruitment.variants v set is_control = true
  where v.experiment_id = v_id and v.key = p_keep and v.status = 'live' and not v.is_control;

  v_result := jsonb_build_object(
    'kept', p_keep, 'rule_said', v_decision -> 'decision', 'followed_rule',
    (v_decision ->> 'decision' = 'variant_wins' and v_decision ->> 'winner' = p_keep)
      or (v_decision ->> 'decision' in ('control_stays', 'no_difference')
          and p_keep = (select r ->> 'variant_key' from jsonb_array_elements(v_decision -> 'report') r where (r ->> 'is_control')::boolean limit 1)),
    'note', p_note, 'days_running', v_decision -> 'days_running', 'report', v_decision -> 'report');
  update recruitment.experiments x
     set status = case when v_decision ->> 'decision' in ('variant_wins', 'control_stays') then 'decided' else 'stopped' end,
         decided_at = now(), decision = v_result::text
   where x.id = v_id;
  return v_result;
end;
$$;

-- Records an application the agent learned of (for example from the notification e-mail of the website).
-- Stores no name, phone number or e-mail address: only when it came in and which page, variant and
-- channel it came from. p_ref is any stable reference to the notification, so nothing is counted twice.
create or replace function recruitment.record_application(
  p_ref text, p_ts timestamptz, p_source text, p_medium text, p_campaign text, p_content text)
returns text
language plpgsql
set search_path = ''
as $$
declare
  v_role text;
  v_variant uuid;
  v_rows int;
begin
  if coalesce(trim(p_ref), '') = '' then raise exception 'Een verwijzing (p_ref) is nodig om dubbel tellen te voorkomen.'; end if;
  select l.role_slug into v_role from recruitment.landings l where l.slug = p_campaign;
  if v_role is not null then
    select v.id into v_variant from recruitment.variants v where v.role_slug = v_role and v.key = split_part(coalesce(p_content, ''), '-', 1);
  end if;
  insert into recruitment.events (ts, event, landing_slug, role_slug, variant_id, source, medium, campaign, content, meta)
  values (coalesce(p_ts, now()), 'apply', case when v_role is not null then p_campaign end, v_role, v_variant,
    coalesce(nullif(left(p_source, 40), ''), 'direct'), coalesce(left(p_medium, 40), ''), coalesce(left(p_campaign, 80), ''),
    coalesce(left(p_content, 60), ''), jsonb_build_object('ref', left(p_ref, 80)))
  on conflict ((meta ->> 'ref')) where event = 'apply' and meta ? 'ref' do nothing;
  get diagnostics v_rows = row_count;
  return case when v_rows = 1 then 'recorded' else 'duplicate' end;
end;
$$;

-- Everything the daily run needs in one call: the numbers, the goals, the experiment and the signals.
-- A signal with level "attention" is something the company should hear about or the run should fix.
create or replace function recruitment.daily_check()
returns jsonb
language sql
stable
set search_path = ''
as $$
  with t as (select recruitment.today_start() as d0),
  rules as (select s.value as r from recruitment.settings s where s.key = 'agent.rules'),
  f as (
    select
      recruitment.funnel(t.d0 - interval '1 day', t.d0) as yesterday,
      recruitment.funnel(t.d0 - interval '7 days', t.d0) as last7,
      recruitment.funnel(t.d0 - interval '14 days', t.d0 - interval '7 days') as prev7,
      recruitment.funnel(t.d0 - interval '28 days', t.d0) as last28
    from t
  ),
  ex as (
    select coalesce(jsonb_agg(recruitment.experiment_decision(x.slug)), '[]'::jsonb) as list
    from recruitment.experiments x where x.status = 'running'
  ),
  goals as (select recruitment.goal_progress() as list),
  traffic as (
    select
      (select count(*) from recruitment.events e where e.ts > now() - interval '48 hours') as events_48h,
      (select count(*) from recruitment.events e where e.ts > now() - interval '24 hours' and e.event = 'view') as views_24h,
      (select coalesce(max(n), 0) from (select count(*) as n from recruitment.events e where e.ts > now() - interval '24 hours' group by e.visitor) s) as busiest_visitor_24h,
      (select count(*) from recruitment.events e) as events_total
  ),
  signals as (
    select 'attention' as level, 'geen-live-paginas' as code, 'Er staat geen enkele vacaturepagina live.' as text
      where not exists (select 1 from recruitment.landings l where l.status = 'live')
    union all
    select 'attention', 'pagina-zonder-tekst', format('Pagina %s staat live, maar de functie heeft geen live controlevariant.', l.slug)
      from recruitment.landings l
      where l.status = 'live' and not exists (select 1 from recruitment.variants v where v.role_slug = l.role_slug and v.status = 'live' and v.is_control)
    union all
    select 'attention', 'meting-stil', format('In de afgelopen 7 dagen kwamen er %s bezoekers, maar de laatste 48 uur is er niets gemeten. Controleer de site en de meting.', f.last7 ->> 'visitors')
      from f, traffic where (f.last7 ->> 'visitors')::int >= 10 and traffic.events_48h = 0
    union all
    select 'attention', 'meting-onvolledig', format('%s bezoekers in 7 dagen, maar niemand las tot de helft. Waarschijnlijk werkt het meetscript niet goed.', f.last7 ->> 'visitors')
      from f where (f.last7 ->> 'visitors')::int >= 40 and (f.last7 ->> 'read_half')::int = 0
    union all
    select 'attention', 'opvallend-verkeer', format('Eén bezoeker veroorzaakte %s metingen in 24 uur. Dat lijkt op een robot; reken deze dag niet mee.', traffic.busiest_visitor_24h)
      from traffic where traffic.busiest_visitor_24h > 60
    union all
    select 'attention', 'formulier-mislukt', format('Versturen vanaf de vacaturepagina mislukte %s keer, voor het laatst op %s. Wie het overkwam, kreeg een appje dat klaarstond.', s.value ->> 'n', to_char((s.value ->> 'last')::timestamptz at time zone 'Europe/Amsterdam', 'DD-MM HH24:MI'))
      from recruitment.settings s where s.key = 'agent.form_failed' and (s.value ->> 'last')::timestamptz > now() - interval '26 hours'
    union all
    select 'attention', 'bezoek-gedaald', format('Bezoek daalde van %s naar %s bezoekers per week.', f.prev7 ->> 'visitors', f.last7 ->> 'visitors')
      from f where (f.prev7 ->> 'visitors')::int >= 40 and (f.last7 ->> 'visitors')::int * 2 < (f.prev7 ->> 'visitors')::int
    union all
    select 'attention', 'contact-gedaald', format('Het aandeel bezoekers dat contact zoekt (formulier, appen of bellen) daalde van %s%% naar %s%%.', f.prev7 ->> 'contact_rate', f.last7 ->> 'contact_rate')
      from f where (f.prev7 ->> 'visitors')::int >= 50 and (f.last7 ->> 'visitors')::int >= 50
        and (f.last7 ->> 'contact_rate')::numeric * 2 < (f.prev7 ->> 'contact_rate')::numeric
    union all
    select 'info', 'geen-bezoek', 'Er staat een pagina live, maar in 7 dagen kwam er geen bezoeker. De kanalen leveren nog niets op.'
      from f where (f.last7 ->> 'visitors')::int = 0 and exists (select 1 from recruitment.landings l where l.status = 'live' and l.published_at < now() - interval '7 days')
    union all
    select 'attention', 'indeed-verloopt', format('Vacature %s staat sinds %s op Indeed en verdwijnt na 30 dagen. Vervang hem door een nieuwe.', p.code, to_char(p.published_at at time zone 'Europe/Amsterdam', 'DD-MM'))
      from recruitment.posts p, rules
      where p.channel = 'indeed' and p.status = 'published' and p.published_at < now() - make_interval(days => (rules.r ->> 'indeed_refresh_days')::int)
    union all
    select 'info', 'post-klaar', format('%s (%s) is goedgekeurd en gepland voor %s, maar nog niet geplaatst.', p.code, p.channel, to_char(p.planned_for, 'DD-MM'))
      from recruitment.posts p where p.status = 'ready' and p.planned_for is not null and p.planned_for <= (now() at time zone 'Europe/Amsterdam')::date
    union all
    select 'attention', 'doel-bereikt', format('Doel bereikt: %s (nu %s, doel %s).', g ->> 'description', g ->> 'value', g ->> 'target')
      from goals, jsonb_array_elements(goals.list) g where (g ->> 'reached_now')::boolean
    union all
    select 'info', 'experiment-beslisbaar', format('Experiment %s: %s', e ->> 'slug', e ->> 'reason')
      from ex, jsonb_array_elements(ex.list) e where e ->> 'decision' in ('variant_wins', 'control_stays', 'no_difference', 'not_measurable')
    union all
    select 'attention', 'vorige-run-mislukt', format('De vorige run (%s, %s) is mislukt: %s', r.kind, to_char(r.started_at at time zone 'Europe/Amsterdam', 'DD-MM HH24:MI'), coalesce(r.summary, 'geen toelichting'))
      from (select * from recruitment.runs x where x.status <> 'running' order by x.started_at desc limit 1) r where r.status = 'failed'
    union all
    select 'info', 'run-gemist', format('De laatste run was op %s. Er is minstens één dag overgeslagen.', to_char(r.last at time zone 'Europe/Amsterdam', 'DD-MM HH24:MI'))
      from (select max(started_at) as last from recruitment.runs x where x.kind in ('daily', 'weekly') and x.status <> 'running') r where r.last < now() - interval '36 hours'
    union all
    select 'attention', 'weekrun-gemist', format('De laatste wekelijkse verbeterrun was op %s.', to_char(r.last at time zone 'Europe/Amsterdam', 'DD-MM'))
      from (select max(started_at) as last from recruitment.runs x where x.kind = 'weekly' and x.status <> 'running') r where r.last < now() - interval '9 days'
  )
  select jsonb_build_object(
    'at', now(),
    'live', jsonb_build_object(
      'pages', (select count(*) from recruitment.landings l where l.status = 'live'),
      'variants', (select count(*) from recruitment.variants v where v.status = 'live'),
      'posts', (select coalesce(jsonb_object_agg(s.k, s.n), '{}'::jsonb) from (select p.channel || ':' || p.status as k, count(*) as n from recruitment.posts p group by 1) s)),
    'yesterday', f.yesterday,
    'last_7_days', f.last7,
    'previous_7_days', f.prev7,
    'last_28_days', f.last28,
    'by_source_7_days', (
      select coalesce(jsonb_agg(to_jsonb(s) order by s.visitors desc), '[]'::jsonb) from (
        select e.source, e.medium,
          count(distinct e.visitor) filter (where e.event = 'view') as visitors,
          count(distinct e.visitor) filter (where e.event = 'cta_click') as apply_clicks,
          count(distinct e.visitor) filter (where e.event in ('cta_click', 'wa_click')) as contact_clicks,
          count(*) filter (where e.event = 'apply') as applications
        from recruitment.events e, t where e.ts >= t.d0 - interval '7 days' and e.ts < t.d0
        group by 1, 2) s),
    'experiments', ex.list,
    'goals', goals.list,
    'posts_out', (select coalesce(jsonb_agg(to_jsonb(p) order by p.code), '[]'::jsonb) from recruitment.v_posts p where p.status in ('ready', 'published')),
    'open_needs', (select coalesce(jsonb_agg(n.key order by n.key), '[]'::jsonb) from recruitment.needs n where n.status = 'open'),
    'events_total', traffic.events_total,
    'signals', (select coalesce(jsonb_agg(jsonb_build_object('level', s.level, 'code', s.code, 'text', s.text)), '[]'::jsonb) from signals s),
    'needs_attention', exists (select 1 from signals s where s.level = 'attention'),
    'last_runs', (select coalesce(jsonb_agg(to_jsonb(r)), '[]'::jsonb) from (select kind, started_at, status, summary from recruitment.runs x where x.status <> 'running' order by x.started_at desc limit 3) r))
  from f, ex, goals, traffic;
$$;

-- The week in numbers, for the weekly improvement run. p_until is the first day that no longer counts
-- (default: today), so a run on Monday morning reports Monday to Sunday.
create or replace function recruitment.week_report(p_until date default null)
returns jsonb
language sql
stable
set search_path = ''
as $$
  with t as (
    select coalesce(p_until::timestamp at time zone 'Europe/Amsterdam', recruitment.today_start()) as d1
  ),
  w as (select t.d1 - interval '7 days' as d0, t.d1, t.d1 - interval '28 days' as m0 from t),
  ev28 as (select e.* from recruitment.events e, w where e.ts >= w.m0 and e.ts < w.d1)
  select jsonb_build_object(
    'from', (w.d0 at time zone 'Europe/Amsterdam')::date,
    'until', (w.d1 at time zone 'Europe/Amsterdam')::date,
    'this_week', recruitment.funnel(w.d0, w.d1),
    'week_before', recruitment.funnel(w.d0 - interval '7 days', w.d0),
    'last_28_days', recruitment.funnel(w.m0, w.d1),
    'weeks', (
      select coalesce(jsonb_agg(jsonb_build_object('week_from', (g.s at time zone 'Europe/Amsterdam')::date) || recruitment.funnel(g.s, g.s + interval '7 days') order by g.s), '[]'::jsonb)
      from generate_series(w.d0 - interval '49 days', w.d0, interval '7 days') g(s)),
    'by_page', (
      select coalesce(jsonb_agg(to_jsonb(s) order by s.visitors desc, s.landing_slug), '[]'::jsonb) from (
        select e.landing_slug,
          count(distinct e.visitor) filter (where e.event = 'view') as visitors,
          count(distinct e.visitor) filter (where e.event = 'scroll50') as read_half,
          count(distinct e.visitor) filter (where e.event = 'cta_click') as apply_clicks,
          count(distinct e.visitor) filter (where e.event = 'wa_click') as whatsapp_clicks,
          count(*) filter (where e.event = 'apply') as applications
        from ev28 e where e.landing_slug is not null group by 1) s),
    'by_source', (
      select coalesce(jsonb_agg(to_jsonb(s) order by s.visitors desc), '[]'::jsonb) from (
        select e.source, e.medium,
          count(distinct e.visitor) filter (where e.event = 'view') as visitors,
          count(distinct e.visitor) filter (where e.event = 'cta_click') as apply_clicks,
          count(distinct e.visitor) filter (where e.event in ('cta_click', 'wa_click')) as contact_clicks,
          count(*) filter (where e.event = 'apply') as applications
        from ev28 e group by 1, 2) s),
    'by_device', (
      select coalesce(jsonb_agg(to_jsonb(s) order by s.visitors desc), '[]'::jsonb) from (
        select coalesce(e.device, '?') as device,
          count(distinct e.visitor) filter (where e.event = 'view') as visitors,
          count(distinct e.visitor) filter (where e.event = 'scroll50') as read_half,
          count(distinct e.visitor) filter (where e.event = 'cta_click') as apply_clicks,
          count(distinct e.visitor) filter (where e.event in ('cta_click', 'wa_click')) as contact_clicks
        from ev28 e where e.landing_slug is not null group by 1) s),
    'button_positions', (
      select coalesce(jsonb_agg(to_jsonb(s) order by s.clicks desc), '[]'::jsonb) from (
        select e.event, coalesce(e.meta ->> 'pos', '?') as position, count(*) as clicks, count(distinct e.visitor) as visitors
        from ev28 e where e.event in ('cta_click', 'wa_click') group by 1, 2) s),
    'questions_opened', (
      select coalesce(jsonb_agg(to_jsonb(s) order by s.visitors desc), '[]'::jsonb) from (
        select coalesce(e.meta ->> 'q', '?') as question, count(distinct e.visitor) as visitors
        from ev28 e where e.event = 'faq_open' group by 1) s),
    'experiments', (
      select coalesce(jsonb_agg(recruitment.experiment_decision(x.slug)), '[]'::jsonb) from recruitment.experiments x where x.status = 'running'),
    'posts', (select coalesce(jsonb_agg(to_jsonb(p) order by p.code), '[]'::jsonb) from recruitment.v_posts p where p.status in ('ready', 'published')),
    'goals', recruitment.goal_progress(),
    'ideas', (
      select coalesce(jsonb_agg(jsonb_build_object('id', b.id, 'kind', b.kind, 'priority', b.priority, 'idea', b.idea, 'needs', b.needs) order by b.priority, b.id), '[]'::jsonb)
      from recruitment.backlog b where b.status in ('open', 'doing')),
    'open_needs', (select coalesce(jsonb_agg(jsonb_build_object('key', n.key, 'description', n.description, 'asked_at', n.asked_at) order by n.key), '[]'::jsonb) from recruitment.needs n where n.status = 'open'),
    'note', 'by_page, by_source, by_device, button_positions and questions_opened cover the last 28 days: one week is too little to read anything from.')
  from w;
$$;

-- The short overview keeps using the same counting as the reports.
create or replace function recruitment.status()
returns jsonb
language sql
stable
set search_path = ''
as $$
  select jsonb_build_object(
    'at', now(),
    'pages', (select jsonb_object_agg(s.status, s.n) from (select l.status, count(*) as n from recruitment.landings l group by 1) s),
    'variants', (select jsonb_object_agg(s.status, s.n) from (select v.status, count(*) as n from recruitment.variants v group by 1) s),
    'posts', (select jsonb_object_agg(s.k, s.n) from (select p.channel || ':' || p.status as k, count(*) as n from recruitment.posts p group by 1) s),
    'experiments', (select coalesce(jsonb_agg(jsonb_build_object('slug', x.slug, 'status', x.status, 'started_at', x.started_at)), '[]'::jsonb) from recruitment.experiments x where x.status in ('draft', 'running')),
    'goals', recruitment.goal_progress(),
    'open_needs', (select coalesce(jsonb_agg(jsonb_build_object('key', n.key, 'description', n.description)), '[]'::jsonb) from recruitment.needs n where n.status = 'open'),
    'last_7_days', recruitment.funnel(now() - interval '7 days', now()),
    'last_run', (select to_jsonb(r) from (select kind, started_at, status, summary from recruitment.runs order by started_at desc limit 1) r)
  );
$$;
