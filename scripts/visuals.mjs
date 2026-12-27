// Makes the image that goes with a post, from the texts in the post's own `visual` field (headline, accent, sub).
// The image says nothing the post does not say. `visual.format` is one of:
//   (none)   a square for the LinkedIn feed
//   story    upright, for a WhatsApp status or an Instagram story, with the three key points
//   poster   A4 to print, with a QR code to the post's own link; also saved as PDF
// The LinkedIn page itself needs a logo and a cover: li-logo.png and li-omslag.png, made along with the profile text.
// A link to a vacancy shows an image of its own (deelbeeld-<words>.jpg). It belongs to the site, so it is only made when asked for.
//
//   node scripts/visuals.mjs                      -> content/beelden/<code>.png for every post with a visual
//   node scripts/visuals.mjs <map> <code>...      -> the same, in another folder or for some posts
//   node scripts/visuals.mjs site/public/werk/_ deelbeeld   -> the image of a shared link
import { mkdirSync, readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { isAbsolute, join } from 'node:path';
import { posts } from '../content/posts.mjs';
import { SHARE, SHARE_IMAGE } from '../site/lib/render.js';
import { publicLink } from './content.mjs';
import { qrSvg } from './qr.mjs';

const root = new URL('..', import.meta.url).pathname;
const [dir = 'content/beelden', ...codes] = process.argv.slice(2);
const out = isAbsolute(dir) ? dir : join(root, dir);
mkdirSync(out, { recursive: true });

const asset = (file, type) => `data:${type};base64,${readFileSync(join(root, 'site/public/werk/_', file)).toString('base64')}`;
const esc = (text) => String(text ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

/** Every sentence of a heading on its own line: "Geen cv. Geen ervaring." reads as two statements. */
const lines = (text) => esc(text).replace(/([.!?]) (?=\S)/g, '$1<br>');

const FONTS = `@font-face{font-family:"Archivo";src:url(${asset('fonts/archivo.woff2', 'font/woff2')}) format("woff2");font-weight:100 900;font-stretch:62% 125%}
@font-face{font-family:"Inter";src:url(${asset('fonts/inter.woff2', 'font/woff2')}) format("woff2");font-weight:100 900}
*{box-sizing:border-box;margin:0}`;

/** Square, because that works in the LinkedIn feed on a phone and on a desktop. */
const SIZE = 1200;
const square = ({ visual }) => `<!doctype html><html lang="nl"><head><meta charset="utf-8"><style>
${FONTS}
body{width:${SIZE}px;height:${SIZE}px;padding:88px;display:flex;flex-direction:column;background:radial-gradient(120% 90% at 100% 0,#2a2710 0,#050505 58%);color:#fff;font-family:Inter,sans-serif}
img{width:300px;height:auto}
main{flex:1;display:flex;flex-direction:column;justify-content:center;min-height:0;padding:34px 0}
h1{font-family:Archivo,sans-serif;font-stretch:62%;font-variation-settings:"wdth" 62;font-weight:900;text-transform:uppercase;line-height:.93;letter-spacing:-.005em;word-spacing:.08em;font-size:200px}
h1 span{display:block}
h1 em{display:block;font-style:normal;color:#fece00}
p{margin-top:44px;font-size:44px;line-height:1.3;font-weight:500;color:#e6e6e2;max-width:960px;text-wrap:pretty}
footer{display:flex;align-items:center;justify-content:space-between;gap:32px}
.how{font-size:36px;font-weight:700;color:#fece00}
.where{font-size:36px;font-weight:700;color:#fff;text-align:right;white-space:nowrap}
</style></head><body>
<img src="${asset('wordmark.png', 'image/png')}" alt="">
<main><h1><span>${lines(visual.headline)}</span><em>${lines(visual.accent)}</em></h1><p>${esc(visual.sub)}</p></main>
<footer><span class="how">${esc(visual.footer)}</span><span class="where">${esc(visual.tag)}</span></footer>
</body></html>`;

const check = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12.5l5 5L20 6.5"/></svg>';
/** *text* is bold; a phone number is larger too, because calling counts as much as scanning the code. */
const contact = (line) => esc(line).replace(/\*([^*]+)\*/g, (_, bold) => `<b${/^0\d/.test(bold) ? ' class="phone"' : ''}>${bold}</b>`);
const points = (visual) => `<ul>${visual.points.map((point) => `<li>${check}<span>${esc(point)}</span></li>`).join('')}</ul>`;

/** Upright. An app draws its own buttons over the top and bottom, so nothing that matters stands there. */
const story = ({ visual }) => `<!doctype html><html lang="nl"><head><meta charset="utf-8"><style>
${FONTS}
body{width:1080px;height:1920px;padding:270px 84px 300px;display:flex;flex-direction:column;background:radial-gradient(120% 70% at 100% 0,#2a2710 0,#050505 60%);color:#fff;font-family:Inter,sans-serif}
img{width:330px;height:auto}
main{flex:1;display:flex;flex-direction:column;justify-content:center;min-height:0;padding:46px 0 52px}
h1{font-family:Archivo,sans-serif;font-stretch:62%;font-variation-settings:"wdth" 62;font-weight:900;text-transform:uppercase;line-height:.93;letter-spacing:-.005em;word-spacing:.08em}
h1 span{display:block}
h1 em{display:block;font-style:normal;color:#fece00}
p{margin-top:48px;font-size:48px;line-height:1.3;font-weight:500;text-wrap:balance}
ul{list-style:none;padding:0;margin-top:56px;display:grid;gap:26px}
li{display:flex;align-items:center;gap:24px;font-size:44px;font-weight:600}
li span{text-wrap:balance}
li svg{width:46px;height:46px;flex:none;color:#fece00}
footer{font-size:44px;line-height:1.35;color:#e6e6e2}
footer b{display:block;font-size:58px;color:#fece00}
</style></head><body>
<img src="${asset('wordmark.png', 'image/png')}" alt="">
<main><h1><span>${lines(visual.headline)}</span><em>${lines(visual.accent)}</em></h1><p>${esc(visual.sub)}</p>${points(visual)}</main>
<footer>${esc(visual.footer)}<b>${esc(visual.tag)}</b></footer>
</body></html>`;

/** A4 for an ordinary printer: dark where the message is, white where the QR code needs it. */
const poster = ({ visual, link_path: path }) => `<!doctype html><html lang="nl"><head><meta charset="utf-8"><style>
${FONTS}
@page{size:A4;margin:0}
html{-webkit-print-color-adjust:exact;print-color-adjust:exact}
body{width:794px;height:1123px;display:flex;flex-direction:column;background:#fff;color:#050505;font-family:Inter,sans-serif}
.top{flex:1;min-height:0;padding:56px 60px 40px;display:flex;flex-direction:column;background:radial-gradient(120% 90% at 100% 0,#2a2710 0,#050505 58%);color:#fff}
img{width:220px;height:auto}
main{flex:1;display:flex;flex-direction:column;justify-content:center;min-height:0;padding:26px 0 6px}
h1{font-family:Archivo,sans-serif;font-stretch:62%;font-variation-settings:"wdth" 62;font-weight:900;text-transform:uppercase;line-height:.93;letter-spacing:-.005em;word-spacing:.08em}
h1 span{display:block}
h1 em{display:block;font-style:normal;color:#fece00}
p{margin-top:26px;font-size:27px;line-height:1.35;font-weight:500;text-wrap:balance}
ul{list-style:none;padding:0;margin-top:30px;display:grid;gap:13px}
li{display:flex;align-items:center;gap:14px;font-size:23px;line-height:1.3;font-weight:600}
li span{text-wrap:balance}
li svg{width:25px;height:25px;flex:none;color:#fece00}
.bottom{display:flex;align-items:center;gap:36px;padding:34px 60px 40px;border-top:12px solid #fece00}
/* Large enough to scan from about a metre away. The code has a white edge of its own, so it may stand close to the rest. */
.qr{width:300px;height:300px;flex:none;margin:-20px 0 -20px -26px}
.qr svg{display:block;width:100%;height:100%}
h2{font-family:Archivo,sans-serif;font-stretch:62%;font-variation-settings:"wdth" 62;font-weight:900;text-transform:uppercase;font-size:45px;line-height:1.02;word-spacing:.08em;text-wrap:balance}
.how{margin-top:14px;font-size:21px;line-height:1.5;font-weight:500}
.how b{font-weight:700}
.how .phone{font-size:32px;line-height:1.35}
</style></head><body>
<div class="top"><img src="${asset('wordmark.png', 'image/png')}" alt="">
<main><h1><span>${lines(visual.headline)}</span><em>${lines(visual.accent)}</em></h1><p>${esc(visual.sub)}</p>${points(visual)}</main></div>
<div class="bottom"><div class="qr">${qrSvg(publicLink(path))}</div><div><h2>${esc(visual.footer)}</h2><p class="how">${visual.contact.map(contact).join('<br>')}</p></div></div>
</body></html>`;

/** The logo and the cover of the LinkedIn page, in the sizes LinkedIn recommends (help article a563309): 400 x 400 and
 *  4200 x 700. The page shows its logo over the bottom left of the cover, so nothing stands there. */
const PAGE_IMAGES = {
  'li-logo': { width: 400, height: 400, scale: 1, html: `<style>*{margin:0}img{display:block;width:400px;height:400px}</style><img src="${asset('favicon.png', 'image/png')}" alt="">` },
  'li-omslag': { width: 2100, height: 350, scale: 2, html: `<style>*{margin:0;box-sizing:border-box}
body{width:2100px;height:350px;position:relative;overflow:hidden;background:radial-gradient(70% 180% at 100% 0,#2f2b10 0,#050505 62%);border-bottom:12px solid #fece00}
.ape{position:absolute;right:84px;top:-20px;height:435px;opacity:.13}.word{position:absolute;left:50%;top:50%;height:208px;transform:translate(-50%,-53%)}</style>
<img class="ape" src="${asset('gorilla-mark.webp', 'image/webp')}" alt=""><img class="word" src="${asset('wordmark.png', 'image/png')}" alt="">` },
};

/** The image of a shared link, 1200 x 630. WhatsApp shows it about as wide as a thumb is long, so it holds the
 *  headline and its explanation and nothing else. A small preview is the square in the middle (x 285 to 915): everything
 *  fits in there, so neither of them is cut in two. Every line ends at a comma or a full stop. */
const share = `<style>${FONTS}
body{width:1200px;height:630px;position:relative;overflow:hidden;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;background:radial-gradient(90% 130% at 100% 0,#2f2b10 0,#050505 62%);color:#fff;font-family:Inter,sans-serif}
.ape{position:absolute;z-index:-1;right:-60px;top:-24px;height:720px;opacity:.1}
.word{height:62px;width:auto}
h1{margin-top:24px;font-family:Archivo,sans-serif;font-stretch:62%;font-variation-settings:"wdth" 62;font-weight:900;text-transform:uppercase;line-height:.93;letter-spacing:-.005em;word-spacing:.08em;font-size:101px}
h1 em{display:block;font-style:normal;color:#fece00}
p{margin-top:22px;width:600px;font-family:Archivo,sans-serif;font-variation-settings:"wdth" 80;font-size:53px;line-height:1.14;font-weight:600;text-wrap:balance}
</style><img class="ape" src="${asset('gorilla-mark.webp', 'image/webp')}" alt=""><img class="word" src="${asset('wordmark.png', 'image/png')}" alt="">
<h1>${esc(SHARE.headline)}<em>${esc(SHARE.accent)}</em></h1><p>${lines(SHARE.sub).replaceAll(', ', ',<br>')}</p>`;

/** Per format: the page, its size, how dense the pixels are and how large the heading may get. */
const FORMATS = {
  square: { html: square, width: SIZE, height: SIZE, scale: 1, largest: 200, smallest: 72, tallest: 560 },
  story: { html: story, width: 1080, height: 1920, scale: 1, largest: 210, smallest: 90, tallest: 620 },
  poster: { html: poster, width: 794, height: 1123, scale: 2, largest: 150, smallest: 60, tallest: 420 },
};

const { chromium } = createRequire(import.meta.url)('playwright');
const browser = await chromium.launch();
for (const post of posts.filter((p) => p.content.visual && (!codes.length || codes.includes(p.code)))) {
  const format = FORMATS[post.content.visual.format ?? 'square'];
  const page = await browser.newPage({ viewport: { width: format.width, height: format.height }, deviceScaleFactor: format.scale });
  await page.setContent(format.html(post.content), { waitUntil: 'load' });
  await page.evaluate(() => document.fonts.ready);
  // The largest heading that fits: no word wider than the image, and room left for the line below it. When both
  // parts fit on a line of their own at nearly that size, that reads better than one of them broken in two.
  const size = await page.evaluate(({ largest: top, smallest, tallest }) => {
    const heading = document.querySelector('h1');
    const main = document.querySelector('main');
    const parts = [...heading.children];
    // Measured by hand: what is centred and too tall runs out at the top as well, and scrollHeight does not count that.
    const { paddingTop, paddingBottom } = getComputedStyle(main), room = main.clientHeight - parseFloat(paddingTop) - parseFloat(paddingBottom);
    window.fitsInMain = () => main.lastElementChild.getBoundingClientRect().bottom - heading.getBoundingClientRect().top <= room + 1;
    const largest = (from, to, extra = () => true) => {
      for (let px = from; px >= to; px -= 4) {
        heading.style.fontSize = `${px}px`;
        const fits = heading.scrollWidth <= heading.clientWidth && window.fitsInMain() && heading.getBoundingClientRect().height <= tallest;
        if (fits && extra(px)) return px;
      }
      return 0;
    };
    const free = largest(top, smallest) || smallest;
    const whole = largest(top, Math.round(free * 0.85), (px) => parts.every((part) => part.getBoundingClientRect().height <= px));
    heading.style.fontSize = `${whole || free}px`;
    return whole || free;
  }, { largest: format.largest, smallest: format.smallest, tallest: format.tallest });
  // Whatever runs off the image or into the next line is not made: a longer text once ran off the edge of the poster.
  const cut = await page.evaluate(() => {
    const off = [...document.querySelectorAll('h1 *, p, li, li *, footer *, h2')].find((el) => { const r = el.getBoundingClientRect(); return r.left < 0 || r.right > innerWidth - 40 || r.bottom > innerHeight; });
    return off?.textContent || (window.fitsInMain() ? '' : document.querySelector('main').textContent.slice(0, 60));
  });
  if (cut) throw new Error(`${post.code}: er is geen plek voor "${cut}". Maak de tekst op het beeld korter.`);
  await page.screenshot({ path: join(out, `${post.code}.png`) });
  if (post.content.visual.format === 'poster') await page.pdf({ path: join(out, `${post.code}.pdf`), format: 'A4', printBackground: true, preferCSSPageSize: true });
  await page.close();
  console.log(`${post.code}.png (kop ${size}px)`);
}
if (!codes.length || codes.some((code) => code.startsWith('li-profiel'))) {
  for (const [name, { width, height, scale, html }] of Object.entries(PAGE_IMAGES)) {
    const page = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: scale });
    await page.setContent(`<!doctype html><html lang="nl"><head><meta charset="utf-8"></head><body>${html}</body></html>`, { waitUntil: 'load' });
    await page.screenshot({ path: join(out, `${name}.png`) });
    await page.close();
    console.log(`${name}.png`);
  }
}
if (codes.includes('deelbeeld')) {
  const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
  await page.setContent(`<!doctype html><html lang="nl"><head><meta charset="utf-8"></head><body>${share}</body></html>`, { waitUntil: 'load' });
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: join(out, SHARE_IMAGE), type: 'jpeg', quality: 86 });
  await page.close();
  console.log(SHARE_IMAGE);
}
await browser.close();
