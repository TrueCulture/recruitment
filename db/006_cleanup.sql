-- The footer of the site promises that measurements are kept for 12 months. The daily run calls this
-- function; it removes older events and says how many. Already applied to the database.
create or replace function recruitment.cleanup()
returns jsonb
language plpgsql
set search_path = recruitment, pg_temp
as $$
declare
  n bigint;
begin
  delete from recruitment.events where ts < now() - interval '12 months';
  get diagnostics n = row_count;
  return jsonb_build_object('events_deleted', n, 'older_than', '12 months');
end $$;
revoke all on function recruitment.cleanup() from public, anon, authenticated;
