-- Rules, website functions and reports of the recruitment agent's data layer.

-- ---------------------------------------------------------------------------------------------------------
-- The critic gate: nothing goes out before the critic has reviewed it at least three times, and the last
-- round approves exactly the text that is about to go out.
-- ---------------------------------------------------------------------------------------------------------

create or replace function recruitment.critic_ok(p_type text, p_id uuid, p_hash text)
returns boolean
language sql
stable
set search_path = ''
as $$
  select (select count(*) from recruitment.critic_reviews r where r.item_type = p_type and r.item_id = p_id) >= 3
     and coalesce(
       (select r.verdict = 'approve' and r.content_hash = p_hash
          from recruitment.critic_reviews r
         where r.item_type = p_type and r.item_id = p_id
         order by r.round desc
         limit 1),
       false);
$$;

-- Variants and posts share one guard. tg_argv[0] is the item type, tg_argv[1] the statuses that mean "out"
-- (the gate applies when an item gets there), tg_argv[2] the statuses in which the text is frozen.
create or replace function recruitment.guard_item()
returns trigger
language plpgsql
set search_path = ''
as $$
declare
  v_type text := tg_argv[0];
  v_out text[] := string_to_array(tg_argv[1], ',');
  v_frozen text[] := string_to_array(tg_argv[2], ',');
begin
  new.content_hash := md5(new.content::text);
  new.updated_at := now();

  if tg_op = 'UPDATE' and old.status = any (v_frozen) and new.content_hash is distinct from old.content_hash then
    raise exception 'Een % met status "%" wordt niet meer aangepast. Maak een nieuwe versie en laat die opnieuw beoordelen.', v_type, old.status
      using errcode = 'check_violation';
  end if;

  if new.status = any (v_out)
     and not (tg_op = 'UPDATE' and old.status = any (v_out))
     and not recruitment.critic_ok(v_type, new.id, new.content_hash) then
    raise exception 'Criticus-poort: % % mag nog niet naar status "%". Er zijn minimaal 3 criticus-rondes nodig en de laatste ronde moet precies deze tekst goedkeuren.', v_type, new.id, new.status
      using errcode = 'check_violation';
  end if;
  return new;
end;
$$;

create or replace function recruitment.variant_dates()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if new.status = 'live' and new.live_at is null then new.live_at := now(); end if;
  if new.status = 'retired' and new.retired_at is null then new.retired_at := now(); end if;
  return new;
end;
$$;

create or replace function recruitment.post_dates()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if new.status = 'published' and (tg_op = 'INSERT' or old.status not in ('ready', 'published')) then
    raise exception 'Een post wordt eerst "ready" (na 3 criticus-rondes) en pas daarna "published".' using errcode = 'check_violation';
  end if;
  if new.status = 'published' and new.published_at is null then new.published_at := now(); end if;
  return new;
end;
$$;

drop trigger if exists variants_guard on recruitment.variants;
create trigger variants_guard before insert or update on recruitment.variants
  for each row execute function recruitment.guard_item('variant', 'live,paused', 'live,paused,retired');
drop trigger if exists variants_dates on recruitment.variants;
create trigger variants_dates before insert or update on recruitment.variants
  for each row execute function recruitment.variant_dates();

drop trigger if exists posts_guard on recruitment.posts;
create trigger posts_guard before insert or update on recruitment.posts
  for each row execute function recruitment.guard_item('post', 'ready,published', 'ready,published,retired');
drop trigger if exists posts_dates on recruitment.posts;
create trigger posts_dates before insert or update on recruitment.posts
  for each row execute function recruitment.post_dates();

-- A vacancy page can only go live when its role has an approved, live control text.
create or replace function recruitment.guard_landing()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at := now();
  if new.status = 'live' and (tg_op = 'INSERT' or old.status <> 'live') then
    if not exists (select 1 from recruitment.variants v where v.role_slug = new.role_slug and v.status = 'live' and v.is_control) then
      raise exception 'Pagina % kan niet live: de functie % heeft nog geen goedgekeurde, live controlevariant.', new.slug, new.role_slug
        using errcode = 'check_violation';
    end if;
    if new.published_at is null then new.published_at := now(); end if;
  end if;
  return new;
end;
$$;

drop trigger if exists landings_guard on recruitment.landings;
create trigger landings_guard before insert or update on recruitment.landings
  for each row execute function recruitment.guard_landing();

-- Critic rounds are a record, not a draft.
create or replace function recruitment.reviews_append_only()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  raise exception 'Criticus-rondes worden niet gewijzigd of verwijderd.' using errcode = 'check_violation';
end;
$$;

drop trigger if exists critic_reviews_append_only on recruitment.critic_reviews;
create trigger critic_reviews_append_only before update or delete on recruitment.critic_reviews
  for each row execute function recruitment.reviews_append_only();

-- Keep every version of a text.
create or replace function recruitment.keep_history()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if tg_op = 'INSERT' or new.content_hash is distinct from old.content_hash or new.status is distinct from old.status then
    insert into recruitment.history (item_type, item_id, status, content) values (tg_argv[0], new.id, new.status, new.content);
  end if;
  return null;
end;
$$;

drop trigger if exists variants_history on recruitment.variants;
create trigger variants_history after insert or update on recruitment.variants
  for each row execute function recruitment.keep_history('variant');
drop trigger if exists posts_history on recruitment.posts;
create trigger posts_history after insert or update on recruitment.posts
  for each row execute function recruitment.keep_history('post');

-- ---------------------------------------------------------------------------------------------------------
-- The two functions the website calls.
-- ---------------------------------------------------------------------------------------------------------

-- Everything that is live. With p_preview (the id of a variant that is not live yet) that variant and the
-- pages of its role are included too, so a text can be looked at on the real site before it goes out.
create or replace function public.rec_site(p_preview uuid default null)
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  with preview as (
    select v.id, v.role_slug from recruitment.variants v where v.id = p_preview and v.status in ('concept', 'live', 'paused')
  )
  select jsonb_build_object(
    'settings', (select coalesce(jsonb_object_agg(s.key, s.value), '{}'::jsonb) from recruitment.settings s where s.key like 'site.%'),
    'roles', (
      select coalesce(jsonb_agg(jsonb_build_object(
        'slug', r.slug, 'name', r.name, 'job_title', r.job_title, 'apply_slug', r.apply_slug,
        'employment_types', r.employment_types, 'sort_order', r.sort_order) order by r.sort_order), '[]'::jsonb)
      from recruitment.roles r where r.status = 'live'),
    'landings', (
      select coalesce(jsonb_agg(jsonb_build_object(
        'slug', l.slug, 'role_slug', l.role_slug, 'city', l.city, 'region', l.region, 'status', l.status,
        'indexable', l.indexable, 'in_feed', l.in_feed, 'sort_order', l.sort_order,
        'published_at', l.published_at, 'updated_at', l.updated_at) order by l.sort_order, l.slug), '[]'::jsonb)
      from recruitment.landings l
      where l.status = 'live'
         or (l.status in ('concept', 'paused') and exists (select 1 from preview p where p.role_slug = l.role_slug))),
    'variants', (
      select coalesce(jsonb_agg(jsonb_build_object(
        'id', v.id, 'role_slug', v.role_slug, 'key', v.key, 'is_control', v.is_control,
        'weight', v.weight, 'status', v.status, 'content', v.content) order by v.role_slug, v.key), '[]'::jsonb)
      from recruitment.variants v
      where v.status = 'live' or exists (select 1 from preview p where p.id = v.id))
  );
$$;

-- Store one anonymous page event. Only a fixed set of events is accepted and every text is cut to size.
create or replace function public.rec_track(p jsonb)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_event text := left(p ->> 'e', 20);
  v_variant uuid;
begin
  -- The mail service did not take an application. Only how often in a row and when last, for the signal in daily_check:
  -- nothing about who tried it or on which page.
  if v_event = 'apply_failed' then
    insert into recruitment.settings as s (key, value) values ('agent.form_failed', jsonb_build_object('n', 1, 'last', now()))
    on conflict (key) do update set updated_at = now(), value = jsonb_build_object('last', now(), 'n',
      case when (s.value ->> 'last')::timestamptz > now() - interval '1 day' then (s.value ->> 'n')::int + 1 else 1 end);
    return;
  end if;
  if v_event is null or v_event not in ('view', 'scroll50', 'cta_click', 'wa_click', 'faq_open', 'nav_click', 'apply') then
    return;
  end if;
  -- The form on the page was sent. The same reference stands in the e-mail to the team, so the agent, who counts
  -- applications in the mailbox, never counts this one twice (see record_application). Without it nothing is stored.
  if v_event = 'apply' and coalesce(p #>> '{m,ref}', '') !~ '^form-[0-9a-f]{12}$' then
    return;
  end if;
  -- A flood of events is noise, not visitors.
  if (select count(*) from recruitment.events e where e.ts > now() - interval '10 minutes') > 3000 then
    return;
  end if;
  if (p ->> 'v') ~ '^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$' then
    v_variant := (p ->> 'v')::uuid;
  end if;
  insert into recruitment.events (event, visitor, landing_slug, role_slug, variant_id, source, medium, campaign, content, device, meta)
  values (
    v_event,
    case when v_event <> 'apply' then left(p ->> 'visitor', 40) end, -- an application is never tied to what someone looked at
    left(p ->> 'l', 80),
    left(p ->> 'r', 60),
    v_variant,
    coalesce(nullif(left(p ->> 'source', 40), ''), 'direct'),
    coalesce(left(p ->> 'medium', 40), ''),
    coalesce(left(p ->> 'campaign', 80), ''),
    coalesce(left(p ->> 'content', 60), ''),
    case when p ->> 'device' in ('mobile', 'tablet', 'desktop') then p ->> 'device' end,
    case when jsonb_typeof(p -> 'm') = 'object' and length((p -> 'm')::text) <= 200 then p -> 'm' end
  );
end;
$$;

revoke execute on function public.rec_site(uuid) from public;
revoke execute on function public.rec_track(jsonb) from public;
grant execute on function public.rec_site(uuid) to anon, authenticated, service_role;
grant execute on function public.rec_track(jsonb) to anon, authenticated, service_role;

-- ---------------------------------------------------------------------------------------------------------
-- Reports the agent reads every day.
-- ---------------------------------------------------------------------------------------------------------

-- Funnel per day, page, variant and source. A visitor counts once per day per row.
create or replace view recruitment.v_daily
with (security_invoker = true) as
select
  (e.ts at time zone 'Europe/Amsterdam')::date as day,
  e.landing_slug,
  e.role_slug,
  v.key as variant_key,
  e.source,
  e.medium,
  e.device,
  count(distinct e.visitor) filter (where e.event = 'view') as visitors,
  count(distinct e.visitor) filter (where e.event = 'scroll50') as read_half,
  count(distinct e.visitor) filter (where e.event = 'cta_click') as apply_clicks,
  count(distinct e.visitor) filter (where e.event = 'wa_click') as whatsapp_clicks,
  count(*) filter (where e.event = 'apply') as applications
from recruitment.events e
left join recruitment.variants v on v.id = e.variant_id
group by 1, 2, 3, 4, 5, 6, 7;

-- Where applicants click: which button position gets the clicks.
create or replace view recruitment.v_cta_positions
with (security_invoker = true) as
select e.landing_slug, e.event, coalesce(e.meta ->> 'pos', '?') as position, count(*) as clicks, count(distinct e.visitor) as visitors
from recruitment.events e
where e.event in ('cta_click', 'wa_click')
group by 1, 2, 3;

-- Results per post or listing, matched on the tag in its link (utm_content).
create or replace view recruitment.v_posts
with (security_invoker = true) as
select
  p.code, p.channel, p.kind, p.status, p.published_at,
  count(distinct e.visitor) filter (where e.event = 'view') as visitors,
  count(distinct e.visitor) filter (where e.event = 'cta_click') as apply_clicks,
  count(*) filter (where e.event = 'apply') as applications,
  -- Applying, a message and a call count the same.
  count(distinct e.visitor) filter (where e.event in ('cta_click', 'wa_click')) as contact_clicks
from recruitment.posts p
left join recruitment.events e on e.content = p.code or e.content like '%-' || p.code
group by 1, 2, 3, 4, 5;

-- An experiment's score: visitors and apply clicks per variant key, pooled over all roles and cities,
-- counted from the moment the experiment started. z and p_value compare each variant with the control
-- (two-sided test on two proportions); prob_beats_control is the chance that the variant is truly better
-- (normal approximation with a flat prior). Small numbers mean wide uncertainty: see the decision rules
-- in the playbook before acting on it.
-- What counts as a click follows from the experiment's metric: 'contact_rate' counts everyone who clicked to
-- apply, to message or to call (event wa_click is both WhatsApp and the phone; a position that starts with
-- "bel-" is the phone), any other metric counts clicks to the application form only. The column keeps its name.
create or replace function recruitment.experiment_report(p_slug text)
returns table (
  variant_key text,
  is_control boolean,
  visitors bigint,
  apply_clicks bigint,
  rate numeric,
  lift_vs_control numeric,
  z numeric,
  p_value numeric,
  prob_beats_control numeric
)
language sql
stable
set search_path = ''
as $$
  with ex as (
    select x.id, x.metric, coalesce(x.started_at, x.created_at) as since from recruitment.experiments x where x.slug = p_slug
  ),
  arms as (
    select
      v.key,
      bool_or(v.is_control) as is_control,
      count(distinct e.visitor) filter (where e.event = 'view') as n,
      count(distinct e.visitor) filter (where e.event = 'cta_click' or (e.event = 'wa_click' and ex.metric = 'contact_rate')) as c
    from recruitment.variants v
    join ex on ex.id = v.experiment_id
    left join recruitment.events e on e.variant_id = v.id and e.ts >= ex.since
    group by v.key
  ),
  ctl as (select a.n, a.c from arms a where a.is_control limit 1),
  calc as (
    select
      a.*,
      ctl.n as n0,
      ctl.c as c0,
      (a.c + 1)::float8 / (a.n + 2) as post,
      (ctl.c + 1)::float8 / (ctl.n + 2) as post0
    from arms a cross join ctl
  )
  select
    k.key,
    k.is_control,
    k.n,
    k.c,
    case when k.n > 0 then round((k.c::numeric / k.n) * 100, 1) end,
    case when not k.is_control and k.n > 0 and k.c0 > 0 then round(((k.c::numeric / k.n) / (k.c0::numeric / k.n0) - 1) * 100, 1) end,
    case when not k.is_control and k.n > 0 and k.n0 > 0 and (k.c + k.c0) > 0 and (k.c + k.c0) < (k.n + k.n0) then
      round((((k.c::float8 / k.n) - (k.c0::float8 / k.n0))
        / sqrt(((k.c + k.c0)::float8 / (k.n + k.n0)) * (1 - (k.c + k.c0)::float8 / (k.n + k.n0)) * (1.0 / k.n + 1.0 / k.n0)))::numeric, 2) end,
    case when not k.is_control and k.n > 0 and k.n0 > 0 and (k.c + k.c0) > 0 and (k.c + k.c0) < (k.n + k.n0) then
      round(erfc(abs(((k.c::float8 / k.n) - (k.c0::float8 / k.n0))
        / sqrt(((k.c + k.c0)::float8 / (k.n + k.n0)) * (1 - (k.c + k.c0)::float8 / (k.n + k.n0)) * (1.0 / k.n + 1.0 / k.n0))) / sqrt(2.0))::numeric, 3) end,
    case when not k.is_control then
      round((0.5 * erfc(-((k.post - k.post0) / sqrt(k.post * (1 - k.post) / (k.n + 3) + k.post0 * (1 - k.post0) / (k.n0 + 3))) / sqrt(2.0)))::numeric, 3) end
  from calc k
  order by k.is_control desc, k.key;
$$;

-- One call that tells a run where everything stands.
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
    'goals', (select coalesce(jsonb_agg(to_jsonb(g)), '[]'::jsonb) from recruitment.goals g),
    'open_needs', (select coalesce(jsonb_agg(jsonb_build_object('key', n.key, 'description', n.description)), '[]'::jsonb) from recruitment.needs n where n.status = 'open'),
    'last_7_days', (
      select jsonb_build_object(
        'visitors', count(distinct e.visitor) filter (where e.event = 'view'),
        'apply_clicks', count(distinct e.visitor) filter (where e.event = 'cta_click'),
        'whatsapp_clicks', count(distinct e.visitor) filter (where e.event = 'wa_click'),
        'applications', count(*) filter (where e.event = 'apply'))
      from recruitment.events e where e.ts > now() - interval '7 days'),
    'last_run', (select to_jsonb(r) from (select kind, started_at, status, summary from recruitment.runs order by started_at desc limit 1) r)
  );
$$;
