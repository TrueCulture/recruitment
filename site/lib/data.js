// Reads the vacancy content the recruitment agent manages in the database, and writes anonymous page events.
// Content is fetched through two database functions (rec_site, rec_track); no table is exposed directly.
import { readFileSync } from 'node:fs';

const SUPABASE_URL = (process.env.SUPABASE_URL ?? '').replace(/\/$/, '');
const SUPABASE_KEY = process.env.SUPABASE_KEY ?? '';
/** Local development and tests read the content from a JSON file instead of the database. */
const FIXTURE = process.env.TCW_FIXTURE ?? '';

const CACHE_MS = 60_000;
const TIMEOUT_MS = 4_000;
let cache = { at: 0, data: null };

async function rpc(name, body) {
  const response = await fetch(`${SUPABASE_URL}/rest/v1/rpc/${name}`, {
    method: 'POST',
    headers: { apikey: SUPABASE_KEY, authorization: `Bearer ${SUPABASE_KEY}`, 'content-type': 'application/json' },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
  if (!response.ok) throw new Error(`${name}: HTTP ${response.status} ${(await response.text()).slice(0, 200)}`);
  return response.status === 204 ? null : response.json();
}

function shape(raw) {
  const data = raw ?? {};
  return {
    settings: data.settings ?? {},
    roles: data.roles ?? [],
    landings: data.landings ?? [],
    variants: data.variants ?? [],
  };
}

/**
 * Everything that is live. Kept in memory for a minute; if the database cannot be reached, the last
 * good copy keeps the pages up.
 */
export async function getSite() {
  if (FIXTURE) return shape(JSON.parse(readFileSync(FIXTURE, 'utf8')));
  if (cache.data && Date.now() - cache.at < CACHE_MS) return cache.data;
  try {
    cache = { at: Date.now(), data: shape(await rpc('rec_site', {})) };
  } catch (error) {
    console.error('[data] rec_site failed:', error.message);
    if (!cache.data) throw error;
  }
  return cache.data;
}

/** Live content plus one variant that is not live yet, for looking at a page before it is published. */
export async function getPreview(variantId) {
  if (FIXTURE) return shape(JSON.parse(readFileSync(FIXTURE, 'utf8')));
  return shape(await rpc('rec_site', { p_preview: variantId }));
}

/** Local runs collect events here, so tests can check what would have been stored. */
export const fixtureEvents = [];

export async function track(event) {
  if (FIXTURE) {
    fixtureEvents.push(event);
    return;
  }
  try {
    await rpc('rec_track', { p: event });
  } catch (error) {
    // Measuring must never break a page view.
    console.error('[data] rec_track failed:', error.message);
  }
}

/** Can an app fetch this image? When the file was not rolled out, the site answers with its own "not found" page. */
export async function imageReachable(url) {
  try {
    const response = await fetch(url, { method: 'HEAD', signal: AbortSignal.timeout(TIMEOUT_MS) });
    return response.ok && String(response.headers.get('content-type')).startsWith('image/');
  } catch {
    return false;
  }
}

/**
 * Checks that the tracker can reach the database, without storing anything: the database ignores events
 * it does not know. Used by the self-check of the site.
 */
export async function trackerReachable() {
  if (FIXTURE) return true;
  try {
    await rpc('rec_track', { p: { e: 'probe' } });
    return true;
  } catch (error) {
    console.error('[data] tracker probe failed:', error.message);
    return false;
  }
}
