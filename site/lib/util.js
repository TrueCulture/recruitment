// Small helpers shared by the page renderer, the tracker and the feeds.
import { createHash, randomBytes } from 'node:crypto';

const ESCAPES = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };

/** Escape text for use in HTML text and attribute values. */
export const esc = (value) => String(value ?? '').replace(/[&<>"']/g, (c) => ESCAPES[c]);

/** JSON that is safe inside a <script> element. */
export const jsonForScript = (value) => JSON.stringify(value).replace(/</g, '\\u003c');

/** Text inside an XML CDATA section. */
export const cdata = (value) => `<![CDATA[${String(value ?? '').replace(/]]>/g, ']]]]><![CDATA[>')}]]>`;

/**
 * Vacancy texts are written once per role and reused for every city. They carry the placeholders
 * {stad}, {provincie} and {functie}, which are filled in for the page being shown.
 */
export function fill(value, vars) {
  if (typeof value === 'string') return value.replace(/\{(stad|provincie|functie)\}/g, (_, key) => vars[key] ?? '');
  if (Array.isArray(value)) return value.map((item) => fill(item, vars));
  if (value && typeof value === 'object') {
    return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, fill(item, vars)]));
  }
  return value;
}

/**
 * The page behind a short address: /<code> for a post or message, /<region> for a page (setting 'site.links',
 * code -> path with campaign codes). Only paths on this site count, so the setting can never send anyone away.
 */
export function shortLink(site, path) {
  const code = /^\/([a-z0-9]+(?:-[a-z0-9]+)*)$/i.exec(path)?.[1].toLowerCase();
  const links = site?.settings?.['site.links'] ?? {};
  const target = code && Object.hasOwn(links, code) ? String(links[code]) : '';
  return /^\/werk(?:\/[a-z0-9]+(?:-[a-z0-9]+)*)?(?:\?[\w=&.-]+)?$/.test(target) ? target : null;
}

export function parseCookies(header) {
  const cookies = {};
  for (const part of String(header ?? '').split(';')) {
    const index = part.indexOf('=');
    if (index < 1) continue;
    try {
      cookies[part.slice(0, index).trim()] = decodeURIComponent(part.slice(index + 1).trim());
    } catch {
      // A cookie we cannot decode is not one of ours.
    }
  }
  return cookies;
}

// Crawlers, link previews and tools. Deliberately specific: the in-app browsers of Indeed, WhatsApp,
// LinkedIn and Instagram carry the app's name in their user-agent and are real visitors.
const BOT =
  /(?<!cu)bot(?![a-z])|crawl|spider|slurp|facebookexternalhit|meta-externalagent|google-inspectiontool|bingpreview|lighthouse|pagespeed|headless|phantom|scrapy|uptime|pingdom|statuscake|python-|curl\/|wget|node-fetch|undici|axios|go-http|okhttp|java\/|libwww|httpclient/i;

/**
 * Crawlers and tools always get the control variant and are never counted as visitors. Every real browser
 * calls itself "Mozilla/..."; link previews (for example "WhatsApp/2.23") and scripts do not.
 */
export const isBot = (userAgent) => !/^Mozilla\//.test(String(userAgent ?? '')) || BOT.test(userAgent);

export function deviceOf(userAgent) {
  const ua = String(userAgent ?? '');
  if (/ipad|tablet|(android(?!.*mobile))/i.test(ua)) return 'tablet';
  if (/mobi|iphone|ipod|android/i.test(ua)) return 'mobile';
  return 'desktop';
}

export const newVisitorId = () => randomBytes(9).toString('hex');
export const isVisitorId = (value) => /^[0-9a-f]{18}$/.test(String(value ?? ''));
export const isUuid = (value) => /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(String(value ?? ''));

/**
 * Choose a variant for a visitor. The choice follows from the visitor id, so the same visitor keeps
 * seeing the same variant for as long as the set of live variants does not change.
 */
export function pickVariant(variants, visitorId, salt) {
  const live = variants.filter((v) => v.weight > 0).sort((a, b) => a.key.localeCompare(b.key));
  if (!live.length) return variants[0] ?? null;
  const total = live.reduce((sum, v) => sum + v.weight, 0);
  const hash = createHash('sha256').update(`${visitorId}:${salt}`).digest();
  let point = (hash.readUInt32BE(0) / 0x100000000) * total;
  for (const variant of live) {
    point -= variant.weight;
    if (point < 0) return variant;
  }
  return live[live.length - 1];
}

/** Keep a campaign tag short and harmless: it ends up in links and in the database. */
export const cleanTag = (value, max = 40) =>
  String(value ?? '')
    .toLowerCase()
    .replace(/[^a-z0-9._-]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, max);

/** "www.google.com" -> "google"; used as the source when a visitor arrives without campaign tags. */
export function sourceFromReferrer(referrer, ownHost) {
  try {
    const host = new URL(referrer).host.toLowerCase();
    if (!host || host === ownHost) return null;
    const known = ['google', 'bing', 'indeed', 'linkedin', 'facebook', 'instagram', 'tiktok', 'duckduckgo', 'whatsapp', 'trueculture'];
    const match = known.find((name) => host.includes(name));
    return { source: match ?? cleanTag(host.replace(/^www\./, '')), host };
  } catch {
    return null;
  }
}
