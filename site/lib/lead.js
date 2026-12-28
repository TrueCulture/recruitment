// "Laat je nummer achter" on the vacancy pages: checks what someone fills in and mails it to the team at once.
//
// Nothing about a candidate is stored here, in the database or in a log: the details go into that one e-mail and nowhere
// else. The form needs two things: the key of the mail service (RESEND_API_KEY in the hosting project) and the setting
// 'site.form' {"on": true}, which the agent only writes after it has seen a test mail arrive. Until then every button opens
// the form on the company website, as before. {"on": false} closes the form again within a minute.
import { createHash, randomBytes, timingSafeEqual } from 'node:crypto';
import { esc } from './util.js';

/** A local run or a test: no mail ever leaves. Asked at every call, so it does not matter which file is loaded first. */
const isLocal = () => Boolean(process.env.TCW_FIXTURE);
const RESEND = 'https://api.resend.com';
const TIMEOUT_MS = 5_000;

/** The same choices as in the form on the company website. */
export const DAYS = ['1 à 2 dagen', '3 à 4 dagen', 'Fulltime', 'Weet ik nog niet'];

/** 'uit': no key. 'klaar': the key is there, the agent still has to see a test mail arrive. 'aan': the buttons open the form. */
export const formState = (site) => (!process.env.RESEND_API_KEY ? 'uit' : site?.settings?.['site.form']?.on === true ? 'aan' : 'klaar');
export const formOn = (site) => formState(site) === 'aan';

/** One line of plain text: no line breaks or other control characters, no double spaces. */
const line = (value, max) => String(value ?? '').replace(/[\p{Cc}\p{Cf}\u2028\u2029]+/gu, ' ').replace(/\s+/g, ' ').trim().slice(0, max);

/** A telephone number as people type it, in one spelling: 0612345678, or +4915112345678 from abroad. Empty when it cannot be right. */
export function phoneOf(value) {
  let number = String(value ?? '').replace(/[^\d+]/g, '').replace(/(?!^)\+/g, '').replace(/^00/, '+');
  if (/^6\d{8}$/.test(number)) number = `0${number}`; // without the first 0
  if (/^31\d{9}$/.test(number)) number = `+${number}`; // without the +
  number = number.replace(/^\+310?(?=\d{9}$)/, '0'); // +31 6 and +31 (0)6
  // 0800, 0900, 0906 and 0909 are services, some of them expensive to call: never someone's own number.
  return /^0(?![89]0)[1-9]\d{8}$/.test(number) || /^\+(?!31|0)\d{8,15}$/.test(number) ? number : '';
}

/** The team and the agent try the form with the name "Proef": the mail goes out as always, but it is not an application. */
export const isProof = (name) => /^proef\b/i.test(name);

const international = (phone) => phone.replace(/^0/, '+31');
/** 0612345678 -> 06 12345678, the way the company writes a number. */
export const phoneText = (phone) => phone.replace(/^06/, '06 ');

/** What is filled in, cleaned up, with a message for every field that cannot be used. */
export function checkLead(data) {
  const lead = {
    name: line(data?.naam, 80),
    phone: phoneOf(data?.nummer),
    place: line(data?.plaats, 60),
    days: DAYS.includes(data?.dagen) ? data.dagen : '',
  };
  const errors = {};
  if (!/\p{L}/u.test(lead.name) || /https?:|www\.|[<>@/\\]/i.test(lead.name)) errors.naam = 'Vul je naam in.';
  if (!lead.phone) errors.nummer = String(data?.nummer ?? '').trim() ? 'Dit nummer klopt niet. Een 06-nummer heeft 10 cijfers.' : 'Vul je telefoonnummer in.';
  if (/https?:|www\.|[<>@\\]/i.test(lead.place)) lead.place = '';
  return { lead, errors };
}

/**
 * The e-mail to the team, made to act on from a telephone: one tap calls, one tap opens a chat (not for a home number). The
 * last two lines are for the agent, which counts applications in the mailbox; the reference keeps it from counting this one
 * twice. Someone who asked not to be measured has no `origin`: then the mail only says so.
 */
export function leadMail({ lead, job, region, origin, ref }) {
  const first = lead.name.split(' ')[0];
  const number = international(lead.phone);
  const vacancy = [job, region].filter(Boolean).join(', ');
  const facts = [
    ['Vacature', vacancy],
    ['Woonplaats', lead.place || 'niet ingevuld'],
    ['Dagen per week', lead.days || 'niet ingevuld'],
  ];
  const chat = /^(06|\+)/.test(lead.phone) ? `https://wa.me/${number.slice(1)}` : '';
  const trail = origin
    ? [`Herkomst: ${['source', 'medium', 'campaign', 'content'].map((key) => `${key}=${origin[key] ?? ''}`).join('; ')}`, `Kenmerk: ${ref}`]
    : ['Herkomst: niet gemeten'];
  const intro = isProof(lead.name)
    ? 'Proef: zo komt een sollicitatie van de vacaturepagina bij jullie binnen. Je hoeft niets te doen.'
    : 'Nieuwe sollicitatie via de vacaturepagina. Bel het liefst meteen, in elk geval binnen 24 uur.';
  const done = isProof(lead.name) ? '' : 'Gesproken? Archiveer deze mail. Staat hij de volgende ochtend nog in het postvak, dan krijg je een herinnering. Wordt het niets, gooi hem dan weg, uiterlijk vier weken later.';
  const button = (href, text, color) => `<a href="${esc(href)}" style="display:inline-block;margin:0 8px 8px 0;padding:14px 22px;border-radius:999px;background:${color};color:${color === '#fece00' ? '#050505' : '#ffffff'};font-weight:bold;text-decoration:none">${esc(text)}</a>`;
  return {
    subject: `Nieuwe sollicitatie: ${lead.name}${lead.place ? ` (${lead.place})` : ''}, ${vacancy}`,
    text: [intro, `Naam: ${lead.name}\nTelefoon: ${phoneText(lead.phone)}\n${facts.map(([name, value]) => `${name}: ${value}`).join('\n')}`, chat && `Appen: ${chat}`, done, trail.join('\n')].filter(Boolean).join('\n\n'),
    html: `<div style="font-family:Arial,sans-serif;font-size:16px;line-height:1.5;color:#050505">
<p>${esc(intro)}</p>
<p style="font-size:22px;line-height:1.3"><b>${esc(lead.name)}</b><br>${esc(phoneText(lead.phone))}</p>
<p>${button(`tel:${number}`, `Bel ${first}`, '#fece00')}${chat && button(chat, `App ${first}`, '#178f45')}</p>
<p>${facts.map(([name, value]) => `${esc(name)}: <b>${esc(value)}</b>`).join('<br>')}</p>
${done && `<p>${esc(done)}</p>`}
<p style="font-size:12px;color:#77776f">${trail.map(esc).join('<br>')}</p>
</div>`,
  };
}

export const newRef = () => `form-${randomBytes(6).toString('hex')}`;

/** Local runs collect the mails here, so tests can read what the team would have received. TCW_MAIL_FAILS plays a mail that does not go out. */
export const fixtureMails = [];

/** Sends one mail to the company itself; an answer to it goes there too. True only when the mail service has accepted it. */
export async function sendMail({ to, subject, text, html }) {
  if (isLocal()) {
    if (process.env.TCW_MAIL_FAILS) return false;
    fixtureMails.push({ to, subject, text, html });
    return true;
  }
  try {
    const response = await fetch(`${RESEND}/emails`, {
      method: 'POST',
      headers: { authorization: `Bearer ${process.env.RESEND_API_KEY}`, 'content-type': 'application/json' },
      body: JSON.stringify({ from: process.env.EMAIL_FROM || 'True Culture Marketing <onboarding@resend.dev>', to: [to], reply_to: [to], subject, text, html }),
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    if (response.ok) return true;
    // Only the name of the error: the message of the mail service can repeat what was filled in.
    const reason = await response.json().catch(() => ({}));
    console.error('[lead] mail refused:', response.status, line(reason.name, 60));
  } catch (error) {
    console.error('[lead] mail failed:', error.name);
  }
  return false;
}

/** Does the mail service accept the key? Sends nothing. A key that may only send mail is refused here by that name: it works. */
export async function mailReady() {
  if (isLocal()) return !process.env.TCW_MAIL_FAILS;
  try {
    const response = await fetch(`${RESEND}/domains`, { headers: { authorization: `Bearer ${process.env.RESEND_API_KEY}` }, signal: AbortSignal.timeout(TIMEOUT_MS) });
    return response.ok || (await response.json().catch(() => ({}))).name === 'restricted_api_key';
  } catch {
    return false;
  }
}

/** For the agent: with its code a test gets through the form, also while it is still closed. Whoever has the key of the website
 *  can read the settings of the site, so 'site.proef' only holds the SHA-256 of the code; the code itself is in 'agent.proefcode'. */
export function proofAllowed(site, code) {
  const known = Buffer.from(String(site?.settings?.['site.proef']?.sha256 ?? ''), 'hex');
  const given = createHash('sha256').update(String(code ?? '')).digest();
  return String(code ?? '').length >= 24 && known.length === given.length && timingSafeEqual(known, given);
}

// Kept in the memory of the running function only, and gone when it stops: enough to stop a script that keeps sending, and
// to send one mail when someone taps twice. An address or a number is never written down.
const TEN_MINUTES = 10 * 60 * 1000;
export const recent = new Map();
/** How often this key was seen in the last ten minutes, this time included. */
export function seen(key, now = Date.now()) {
  for (const [name, times] of recent) if (now - times.at(-1) > TEN_MINUTES) recent.delete(name);
  const times = [...(recent.get(key) ?? []).filter((time) => now - time < TEN_MINUTES), now].slice(-50);
  recent.set(key, times);
  return times.length;
}

/** One connection: an IPv4 address, or the first half of an IPv6 address (a device picks the other half itself). */
export function network(address) {
  if (!address.includes(':') || address.includes('.')) return address.split(':').at(-1);
  return [...address.split('::')[0].split(':').slice(0, 4), 0, 0, 0, 0].slice(0, 4).join(':');
}

const sending = new Map();
/**
 * One mail per person: who taps twice, or sends again because the answer got lost on the way, gets the outcome of the first
 * mail ('again'), also while that one is still under way. A mail that did not go out (false) is forgotten: the next try counts.
 */
export async function sendOnce(key, send, now = Date.now()) {
  for (const [name, { at }] of sending) if (now - at > TEN_MINUTES) sending.delete(name);
  const earlier = sending.get(key);
  if (earlier) return (await earlier.result) && 'again';
  const result = send().catch(() => false);
  sending.set(key, { at: now, result });
  if (await result) return 'sent';
  sending.delete(key);
  return false;
}
