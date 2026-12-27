// The whole vacancy site in one function: overview, vacancy pages, anonymous event tracking and feeds.
import { randomBytes } from 'node:crypto';
import { getPreview, getSite, imageReachable, track, trackerReachable } from '../lib/data.js';
import { indeedFeed, liveJobs, robots, sitemap } from '../lib/feed.js';
import { SHARE_IMAGE, renderIndex, renderLanding, renderMeasureSwitch, renderMessage, selfCheck } from '../lib/render.js';
import { cleanTag, deviceOf, isBot, isUuid, isVisitorId, newVisitorId, parseCookies, pickVariant, shortLink, sourceFromReferrer } from '../lib/util.js';

const VISITOR_COOKIE = 'tcw';
const SOURCE_COOKIE = 'tcw_src';
/** Remembers that this visitor switched measuring off (/werk/niet-meten); it holds nothing else. */
const OFF_COOKIE = 'tcw_uit';
const NINETY_DAYS = 60 * 60 * 24 * 90;
const ONE_YEAR = 60 * 60 * 24 * 365;
const EVENTS = new Set(['view', 'scroll50', 'cta_click', 'wa_click', 'faq_open', 'nav_click']);
const SEARCH_ENGINES = new Set(['google', 'bing', 'duckduckgo']);
// Codes that networks put behind the link in an ad. Not `fbclid`: Facebook and Instagram put that behind every link.
const AD_CLICKS = { gclid: 'google', ttclid: 'tiktok', li_fat_id: 'linkedin' };

/** The address this request came in on. */
function originOf(req) {
  if (process.env.SITE_ORIGIN) return process.env.SITE_ORIGIN.replace(/\/$/, '');
  const host = String(req.headers['x-forwarded-host'] ?? req.headers.host ?? 'localhost').split(',')[0].trim();
  const proto = String(req.headers['x-forwarded-proto'] ?? (host.startsWith('localhost') || host.startsWith('127.') ? 'http' : 'https')).split(',')[0].trim();
  return `${proto}://${host}`;
}

/**
 * The address search engines and feeds get. The site answers on more than one (its own address and the one of
 * the hosting company), so the public one is a setting: change it there and every page follows within a minute.
 */
function publicOrigin(site, origin) {
  if (process.env.SITE_ORIGIN) return origin;
  const address = String(site?.settings?.['site.address']?.url ?? '').replace(/\/$/, '');
  return /^https:\/\/[a-z0-9.-]+$/.test(address) ? address : origin;
}

function send(res, status, body, headers = {}) {
  res.statusCode = status;
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  for (const [name, value] of Object.entries(headers)) res.setHeader(name, value);
  res.end(body);
}

function html(res, status, body, nonce, extra = {}) {
  send(res, status, body, {
    'Content-Type': 'text/html; charset=utf-8',
    'Cache-Control': 'private, no-cache',
    'Content-Security-Policy': `default-src 'self'; script-src 'nonce-${nonce}'; style-src 'unsafe-inline'; img-src 'self' data:; font-src 'self'; connect-src 'self'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'`,
    ...extra,
  });
}

function cookie(name, value, secure, maxAge) {
  return `${name}=${encodeURIComponent(value)}; Path=/; SameSite=Lax${secure ? '; Secure' : ''}${maxAge ? `; Max-Age=${maxAge}` : ''}`;
}

/** Tells the browser to forget a cookie. */
const forget = (name, secure) => `${name}=; Path=/; SameSite=Lax${secure ? '; Secure' : ''}; Max-Age=0`;

/** Where this visitor came from: campaign tags win, then what we remembered this visit, then the referring site. */
function attributionOf(url, cookies, req, ownHost) {
  const q = url.searchParams;
  if (q.get('utm_source')) {
    return {
      fresh: true,
      source: cleanTag(q.get('utm_source')),
      medium: cleanTag(q.get('utm_medium')),
      campaign: cleanTag(q.get('utm_campaign')),
      content: cleanTag(q.get('utm_content')),
    };
  }
  for (const [param, network] of Object.entries(AD_CLICKS)) {
    if (q.has(param)) return { fresh: true, source: network, medium: 'paid', campaign: '', content: '' };
  }
  const referrer = sourceFromReferrer(req.headers.referer, ownHost);
  if (q.has('fbclid')) {
    // Without a referrer the app of Instagram still names itself.
    const instagram = referrer?.source === 'instagram' || /Instagram/.test(req.headers['user-agent'] ?? '');
    return { fresh: true, source: instagram ? 'instagram' : 'facebook', medium: 'referral', campaign: '', content: '' };
  }
  if (cookies[SOURCE_COOKIE]) {
    const [source, medium, campaign, content] = cookies[SOURCE_COOKIE].split('|').map((part) => cleanTag(part));
    if (source) return { fresh: false, source, medium, campaign, content };
  }
  if (referrer) {
    return { fresh: true, source: referrer.source, medium: SEARCH_ENGINES.has(referrer.source) ? 'organic' : 'referral', campaign: '', content: '' };
  }
  return { fresh: true, source: 'direct', medium: '', campaign: '', content: '' };
}

function controlByRole(site) {
  const map = {};
  for (const { role, control } of liveJobs(site)) map[role.slug] = control;
  return map;
}

async function readBody(req, limit = 2048) {
  if (typeof req.body === 'string') return req.body.slice(0, limit);
  if (req.body && typeof req.body === 'object' && !Buffer.isBuffer(req.body)) return JSON.stringify(req.body).slice(0, limit);
  if (Buffer.isBuffer(req.body)) return req.body.toString('utf8', 0, limit);
  const chunks = [];
  let size = 0;
  for await (const chunk of req) {
    size += chunk.length;
    if (size > limit) return '';
    chunks.push(chunk);
  }
  return Buffer.concat(chunks).toString('utf8');
}

/**
 * Not counted and no cookies: crawlers, visitors whose browser asks not to be followed (Global Privacy Control
 * or Do Not Track), and visitors who switched measuring off. They get the control variant.
 */
const untracked = (req, cookies) => isBot(req.headers['user-agent']) || req.headers['sec-gpc'] === '1' || req.headers.dnt === '1' || cookies[OFF_COOKIE] === '1';

async function handleTrack(req, res, cookies) {
  const userAgent = req.headers['user-agent'];
  if (req.method !== 'POST') return send(res, 405, '', { Allow: 'POST' });
  // Only count real browsers that we gave a visitor id on a page view.
  if (untracked(req, cookies) || !isVisitorId(cookies[VISITOR_COOKIE])) return send(res, 204, '');
  let data;
  try {
    data = JSON.parse(await readBody(req));
  } catch {
    return send(res, 204, '');
  }
  if (!data || !EVENTS.has(data.e)) return send(res, 204, '');
  const [source, medium, campaign, content] = String(cookies[SOURCE_COOKIE] ?? '').split('|').map((part) => cleanTag(part));
  await track({
    e: data.e,
    visitor: cookies[VISITOR_COOKIE],
    l: typeof data.l === 'string' ? data.l.slice(0, 80) : null,
    r: typeof data.r === 'string' ? data.r.slice(0, 60) : null,
    v: isUuid(data.v) ? data.v : null,
    source: source || 'direct',
    medium: medium || '',
    campaign: campaign || '',
    content: content || '',
    device: deviceOf(userAgent),
    m: data.m && typeof data.m === 'object' ? { pos: cleanTag(data.m.pos, 20) || undefined, q: Number(data.m.q) || undefined } : null,
  });
  return send(res, 204, '');
}

export default async function handler(req, res) {
  let origin = originOf(req);
  const url = new URL(req.url, origin);
  const path = url.pathname.replace(/\/+$/, '') || '/';
  const cookies = parseCookies(req.headers.cookie);
  const nonce = randomBytes(16).toString('base64');
  const secure = origin.startsWith('https://');

  try {
    if (path === '/werk/t') return await handleTrack(req, res, cookies);
    if (req.method !== 'GET' && req.method !== 'HEAD') return send(res, 405, '', { Allow: 'GET, HEAD' });
    if (path === '/') return send(res, 302, '', { Location: `/werk${url.search}` });
    if (path === '/robots.txt') {
      // Search engines must always get an answer here, also when the database cannot be reached.
      const known = await getSite().catch(() => null);
      return send(res, 200, robots(publicOrigin(known, origin)), { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'public, max-age=3600' });
    }

    // The switch under the notice about measuring. The team uses it too: then its own visits do not count.
    if (path === '/werk/niet-meten') {
      const on = url.searchParams.get('weer') === 'aan';
      const cookiesNow = on ? [forget(OFF_COOKIE, secure)] : [cookie(OFF_COOKIE, '1', secure, ONE_YEAR), forget(VISITOR_COOKIE, secure), forget(SOURCE_COOKIE, secure)];
      return html(res, 200, renderMeasureSwitch({ site: await getSite().catch(() => null), origin, on }), nonce, { 'Set-Cookie': cookiesNow });
    }

    const previewId = isUuid(url.searchParams.get('v')) ? url.searchParams.get('v') : null;
    const site = previewId ? await getPreview(previewId) : await getSite();
    origin = publicOrigin(site, origin);

    // A short address in a message or on the poster. Never cached: a changed link must work at once.
    const short = shortLink(site, path);
    if (short) return send(res, 302, '', { Location: short, 'Cache-Control': 'no-store' });
    // A typing error in such an address (/poster1): show the vacancies, not "this page does not exist".
    if (/^\/[a-z0-9-]+$/i.test(path) && path !== '/werk') return send(res, 302, '', { Location: '/werk', 'Cache-Control': 'no-store' });

    if (path === '/sitemap.xml' || path === '/werk/sitemap.xml') {
      return send(res, 200, sitemap(site, origin), { 'Content-Type': 'application/xml; charset=utf-8', 'Cache-Control': 'public, max-age=600' });
    }
    if (path === '/werk/feed/indeed.xml') {
      // Off until the company has given what Indeed asks for work on commission (setting 'site.feeds').
      if (site.settings?.['site.feeds']?.indeed !== true) return send(res, 404, 'Not found', { 'Content-Type': 'text/plain; charset=utf-8' });
      return send(res, 200, indeedFeed(site, origin), { 'Content-Type': 'application/xml; charset=utf-8', 'Cache-Control': 'public, max-age=600' });
    }
    if (path === '/werk/gezondheid') {
      const jobs = liveJobs(site);
      const health = { ok: true, live_pages: jobs.length, live_variants: site.variants.filter((v) => v.status === 'live').length, at: new Date().toISOString() };
      // ?diep=1: the site also builds every live page in every variant and checks that the tracker can store events.
      if (url.searchParams.has('diep')) {
        const check = selfCheck({ site, origin });
        // The image of a shared link is a file of its own: a page can name one that was never rolled out. A local run has no public address.
        const imageUrl = `${origin}/werk/_/${SHARE_IMAGE}`;
        const [tracker, image] = await Promise.all([trackerReachable(), process.env.TCW_FIXTURE ? true : imageReachable(imageUrl)]);
        if (!image) check.problems.push(`het beeld bij een gedeelde link is niet op te halen: ${imageUrl}`);
        Object.assign(health, { ok: check.problems.length === 0 && tracker, tracker, pages: check.pages, problems: check.problems });
      }
      return send(res, 200, JSON.stringify(health), { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
    }

    const bot = untracked(req, cookies);
    const robot = isBot(req.headers['user-agent']);
    const setCookies = [];
    let visitor = cookies[VISITOR_COOKIE];
    if (!bot && !isVisitorId(visitor)) {
      visitor = newVisitorId();
      setCookies.push(cookie(VISITOR_COOKIE, visitor, secure, NINETY_DAYS));
    }
    const attribution = attributionOf(url, cookies, req, url.host);
    if (!bot && attribution.fresh) {
      setCookies.push(cookie(SOURCE_COOKIE, [attribution.source, attribution.medium, attribution.campaign, attribution.content].join('|'), secure));
    }
    const headers = setCookies.length ? { 'Set-Cookie': setCookies } : {};

    if (path === '/werk') {
      return html(res, 200, renderIndex({ site, origin, controlByRole: controlByRole(site), attribution, track: !bot, nonce }), nonce, headers);
    }

    const match = /^\/werk\/([a-z0-9]+(?:-[a-z0-9]+)*)$/.exec(path);
    const landing = match ? site.landings.find((l) => l.slug === match[1]) : null;
    // A page that moved (setting 'site.redirects', old slug -> new slug): links in messages and search results keep working.
    const moved = match && !landing ? site.settings?.['site.redirects']?.[match[1]] : null;
    if (moved && site.landings.some((l) => l.slug === moved && l.status === 'live')) {
      return send(res, 301, '', { Location: `/werk/${moved}${url.search}`, 'Cache-Control': 'public, max-age=3600' });
    }
    const role = landing ? site.roles.find((r) => r.slug === landing.role_slug) : null;
    if (!landing || !role) {
      return html(res, 404, renderMessage({ site, origin, status: 404, title: 'Deze pagina bestaat niet', text: 'De vacature die je zoekt is er niet (meer). Bekijk de vacatures die nu openstaan.' }), nonce);
    }

    const preview = previewId ? site.variants.find((v) => v.id === previewId && v.role_slug === role.slug) : null;
    const live = site.variants.filter((v) => v.role_slug === role.slug && v.status === 'live');
    const control = live.find((v) => v.is_control) ?? live.sort((a, b) => a.key.localeCompare(b.key))[0];
    // One salt for all roles: a visitor who looks at several vacancies keeps seeing the same variant letter.
    // A search robot gets a variant by chance, like a first-time visitor: always showing robots one version
    // while visitors may see another is what search engines call cloaking. A browser that asks not to be
    // followed has no visitor number, so it gets the control.
    const variant = preview ?? (robot ? pickVariant(live, newVisitorId(), 'werk') : bot ? control : pickVariant(live, visitor, 'werk')) ?? control;
    // A page without a live variant is not published; it can only be opened as a preview.
    if (!variant || (!preview && landing.status !== 'live')) {
      return html(res, 404, renderMessage({ site, origin, status: 404, title: 'Deze pagina bestaat niet', text: 'De vacature die je zoekt is er niet (meer). Bekijk de vacatures die nu openstaan.' }), nonce);
    }

    return html(
      res,
      200,
      renderLanding({ site, landing, role, variant, attribution, origin, preview: Boolean(preview), track: !bot && !preview, nonce }),
      nonce,
      headers,
    );
  } catch (error) {
    console.error('[app] request failed:', path, error);
    return html(
      res,
      503,
      renderMessage({ site: null, origin, status: 503, title: 'Even geduld', text: 'De vacatures zijn tijdelijk niet bereikbaar. Probeer het over een paar minuten opnieuw, of ga naar onze website.' }),
      nonce,
      { 'Retry-After': '120' },
    );
  }
}
