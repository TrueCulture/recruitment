-- Data layer of the recruitment agent.
-- Lives in its own schema inside the existing Supabase project, so it never touches the sales dashboard's
-- tables. Nothing in this schema is exposed through the API; the website talks to two functions only
-- (public.rec_site and public.rec_track, see 002_functions.sql).
--
-- Run with the SQL editor or the Supabase connector (execute_sql). It is deliberately NOT a Supabase
-- migration: the sales dashboard owns that project's migration history.

create schema if not exists recruitment;
revoke all on schema recruitment from public, anon, authenticated;

-- Site-wide values the pages need (company details, where the application form lives).
create table if not exists recruitment.settings (
  key text primary key,
  value jsonb not null,
  updated_at timestamptz not null default now()
);

-- A role people can apply for. apply_slug is the vacancy on trueculture.nl the application form is opened for.
create table if not exists recruitment.roles (
  slug text primary key check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  name text not null,
  job_title text not null,
  apply_slug text not null,
  employment_types text[] not null default '{PART_TIME,FULL_TIME}',
  sort_order int not null default 0,
  status text not null default 'live' check (status in ('live', 'paused')),
  created_at timestamptz not null default now()
);

-- A test of one idea: several variants of a page, compared on one metric.
create table if not exists recruitment.experiments (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  name text not null,
  hypothesis text not null,
  metric text not null default 'cta_rate',
  status text not null default 'draft' check (status in ('draft', 'running', 'decided', 'stopped')),
  started_at timestamptz,
  decided_at timestamptz,
  decision text,
  created_at timestamptz not null default now()
);

-- One version of the vacancy text for a role. Texts carry {stad}, {provincie} and {functie}, so one variant
-- serves every city of that role and a test pools the visitors of all cities.
create table if not exists recruitment.variants (
  id uuid primary key default gen_random_uuid(),
  role_slug text not null references recruitment.roles (slug),
  key text not null check (key ~ '^[A-Z][0-9]*$'),
  experiment_id uuid references recruitment.experiments (id),
  hypothesis text not null default '',
  content jsonb not null,
  content_hash text not null default '',
  status text not null default 'concept' check (status in ('concept', 'live', 'paused', 'retired')),
  is_control boolean not null default false,
  weight int not null default 1 check (weight between 0 and 100),
  live_at timestamptz,
  retired_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (role_slug, key)
);
create unique index if not exists variants_one_live_control on recruitment.variants (role_slug) where is_control and status = 'live';

-- A vacancy page: a role in a city.
create table if not exists recruitment.landings (
  slug text primary key check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  role_slug text not null references recruitment.roles (slug),
  city text not null,
  region text not null,
  status text not null default 'concept' check (status in ('concept', 'live', 'paused', 'archived')),
  indexable boolean not null default true,
  in_feed boolean not null default true,
  sort_order int not null default 0,
  published_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Everything the agent writes for a channel: job listings, organic posts, profile texts, message templates.
-- code is the short tag that travels in links (utm_content), so results can be traced back to the post.
create table if not exists recruitment.posts (
  id uuid primary key default gen_random_uuid(),
  code text not null unique check (code ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  channel text not null check (channel in ('indeed', 'linkedin_page', 'linkedin_personal', 'linkedin_job', 'instagram', 'facebook', 'whatsapp', 'email', 'other')),
  kind text not null check (kind in ('job_listing', 'organic_post', 'profile', 'message_template')),
  role_slug text references recruitment.roles (slug),
  landing_slug text references recruitment.landings (slug),
  content jsonb not null,
  content_hash text not null default '',
  status text not null default 'concept' check (status in ('concept', 'ready', 'published', 'retired')),
  planned_for date,
  published_at timestamptz,
  published_url text,
  metrics jsonb not null default '{}',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- One row per round of the critic. Append-only: it is the proof that work was reviewed before it went out.
create table if not exists recruitment.critic_reviews (
  id bigint generated always as identity primary key,
  item_type text not null check (item_type in ('variant', 'post')),
  item_id uuid not null,
  round int not null check (round >= 1),
  content_hash text not null,
  score int not null check (score between 1 and 10),
  verdict text not null check (verdict in ('approve', 'revise', 'reject')),
  summary text not null,
  findings jsonb not null default '[]',
  reviewer text not null default 'criticus',
  created_at timestamptz not null default now(),
  unique (item_type, item_id, round)
);

-- Earlier versions of texts, so any change can be looked up and undone.
create table if not exists recruitment.history (
  id bigint generated always as identity primary key,
  item_type text not null,
  item_id uuid not null,
  status text not null,
  content jsonb not null,
  changed_at timestamptz not null default now()
);
create index if not exists history_item_idx on recruitment.history (item_type, item_id, changed_at);

-- Anonymous page events. No names, e-mail addresses or IP addresses: visitor is a random id from a cookie.
-- event 'apply' is an application: written by the website when the form on the page is sent, or by the agent when it learns
-- of one in another way. It never carries a visitor number.
create table if not exists recruitment.events (
  id bigint generated always as identity primary key,
  ts timestamptz not null default now(),
  event text not null check (event in ('view', 'scroll50', 'cta_click', 'wa_click', 'faq_open', 'nav_click', 'apply')),
  visitor text,
  landing_slug text,
  role_slug text,
  variant_id uuid,
  source text not null default 'direct',
  medium text not null default '',
  campaign text not null default '',
  content text not null default '',
  device text,
  meta jsonb
);
create index if not exists events_ts_idx on recruitment.events (ts);
create index if not exists events_variant_idx on recruitment.events (variant_id, event);
create unique index if not exists events_apply_ref_idx on recruitment.events ((meta ->> 'ref')) where event = 'apply' and meta ? 'ref';

-- The agent's logbook: every build, daily check and weekly improvement round.
create table if not exists recruitment.runs (
  id bigint generated always as identity primary key,
  kind text not null check (kind in ('build', 'daily', 'weekly', 'manual')),
  started_at timestamptz not null default now(),
  finished_at timestamptz,
  status text not null default 'running' check (status in ('running', 'ok', 'attention', 'failed')),
  summary text not null default '',
  checks jsonb not null default '[]',
  metrics jsonb not null default '{}',
  actions jsonb not null default '[]'
);

-- What the agent is working towards.
create table if not exists recruitment.goals (
  key text primary key,
  description text not null,
  metric text not null,
  target numeric not null,
  period text not null,
  status text not null default 'open' check (status in ('open', 'reached', 'dropped')),
  reached_at timestamptz,
  note text not null default ''
);

-- What the agent needs from people (accounts, access). Asked once, then tracked here.
create table if not exists recruitment.needs (
  key text primary key,
  description text not null,
  why text not null,
  status text not null default 'open' check (status in ('open', 'granted', 'dropped')),
  asked_at timestamptz not null default now(),
  resolved_at timestamptz
);

alter table recruitment.settings enable row level security;
alter table recruitment.roles enable row level security;
alter table recruitment.experiments enable row level security;
alter table recruitment.variants enable row level security;
alter table recruitment.landings enable row level security;
alter table recruitment.posts enable row level security;
alter table recruitment.critic_reviews enable row level security;
alter table recruitment.history enable row level security;
alter table recruitment.events enable row level security;
alter table recruitment.runs enable row level security;
alter table recruitment.goals enable row level security;
alter table recruitment.needs enable row level security;
