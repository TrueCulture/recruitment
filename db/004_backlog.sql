-- Ideas the agent wants to try, with why. The weekly run picks from here and writes down what became of each.
create table if not exists recruitment.backlog (
  id bigint generated always as identity primary key,
  kind text not null check (kind in ('experiment', 'page', 'post', 'channel', 'measurement', 'question')),
  idea text not null,
  why text not null,
  needs text,
  priority int not null default 2 check (priority between 1 and 3),
  status text not null default 'open' check (status in ('open', 'doing', 'done', 'dropped')),
  outcome text,
  created_at timestamptz not null default now(),
  closed_at timestamptz
);
alter table recruitment.backlog enable row level security;

-- The texts need the shape the pages are built from: a broken shape must not be able to go live.
alter table recruitment.variants drop constraint if exists variants_content_shape;
alter table recruitment.variants add constraint variants_content_shape check (
  jsonb_typeof(content -> 'hero') = 'object'
  and coalesce(content -> 'hero' ->> 'h1', '') <> ''
  and coalesce(content -> 'hero' ->> 'intro', '') <> ''
  and jsonb_typeof(content -> 'sections') = 'array'
  and jsonb_typeof(content -> 'facts') = 'array'
  and jsonb_typeof(content -> 'seo') = 'object'
);
