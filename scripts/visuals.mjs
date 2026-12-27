// Makes the image that goes with a LinkedIn post, from the texts in the post's own `visual` field
// (headline, accent, sub). The image says nothing the post does not say.
//
//   node scripts/visuals.mjs                      -> content/beelden/<code>.png for every post with a visual
//   node scripts/visuals.mjs <map> <code>...      -> the same, in another folder or for some posts
import { mkdirSync, readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { isAbsolute, join } from 'node:path';
import { posts } from '../content/posts.mjs';

const root = new URL('..', import.meta.url).pathname;
const [dir = 'content/beelden', ...codes] = process.argv.slice(2);
const out = isAbsolute(dir) ? dir : join(root, dir);
mkdirSync(out, { recursive: true });

const asset = (file, type) => `data:${type};base64,${readFileSync(join(root, 'site/public/werk/_', file)).toString('base64')}`;
const esc = (text) => String(text ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

/** Every sentence of a heading on its own line: "Geen cv. Geen ervaring." reads as two statements. */
const lines = (text) => esc(text).replace(/([.!?]) (?=\S)/g, '$1<br>');

/** Square, because that works in the LinkedIn feed on a phone and on a desktop. */
const SIZE = 1200;
const html = (visual) => `<!doctype html><html lang="nl"><head><meta charset="utf-8"><style>
@font-face{font-family:"Archivo";src:url(${asset('fonts/archivo.woff2', 'font/woff2')}) format("woff2");font-weight:100 900;font-stretch:62% 125%}
@font-face{font-family:"Inter";src:url(${asset('fonts/inter.woff2', 'font/woff2')}) format("woff2");font-weight:100 900}
*{box-sizing:border-box;margin:0}
body{width:${SIZE}px;height:${SIZE}px;padding:88px;display:flex;flex-direction:column;background:radial-gradient(120% 90% at 100% 0,#2a2710 0,#050505 58%);color:#fff;font-family:Inter,sans-serif}
img{width:300px;height:auto}
main{flex:1;display:flex;flex-direction:column;justify-content:center;min-height:0}
h1{font-family:Archivo,sans-serif;font-stretch:62%;font-variation-settings:"wdth" 62;font-weight:900;text-transform:uppercase;line-height:.93;letter-spacing:-.005em;word-spacing:.08em;font-size:200px}
h1 span{display:block}
h1 em{display:block;font-style:normal;color:#fece00}
p{margin-top:44px;font-size:44px;line-height:1.3;font-weight:500;color:#e6e6e2;max-width:960px}
footer{display:flex;align-items:center;justify-content:space-between;gap:32px}
.how{font-size:36px;font-weight:700;color:#fece00}
.where{font-size:30px;font-weight:600;letter-spacing:.04em;text-transform:uppercase;color:#bdbdb7;text-align:right}
</style></head><body>
<img src="${asset('wordmark.png', 'image/png')}" alt="">
<main><h1><span>${lines(visual.headline)}</span><em>${lines(visual.accent)}</em></h1><p>${esc(visual.sub)}</p></main>
<footer><span class="how">${esc(visual.footer)}</span><span class="where">${esc(visual.tag)}</span></footer>
</body></html>`;

const { chromium } = createRequire(import.meta.url)('playwright');
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: SIZE, height: SIZE }, deviceScaleFactor: 1 });
for (const post of posts.filter((p) => p.content.visual && (!codes.length || codes.includes(p.code)))) {
  await page.setContent(html(post.content.visual), { waitUntil: 'load' });
  await page.evaluate(() => document.fonts.ready);
  // The largest heading that fits: no word wider than the image, and room left for the line below it. When both
  // parts fit on a line of their own at nearly that size, that reads better than one of them broken in two.
  const size = await page.evaluate(() => {
    const heading = document.querySelector('h1');
    const main = document.querySelector('main');
    const parts = [...heading.children];
    const largest = (from, to, extra = () => true) => {
      for (let px = from; px >= to; px -= 4) {
        heading.style.fontSize = `${px}px`;
        const fits = heading.scrollWidth <= heading.clientWidth && main.scrollHeight <= main.clientHeight && heading.getBoundingClientRect().height <= 560;
        if (fits && extra(px)) return px;
      }
      return 0;
    };
    const free = largest(200, 72) || 72;
    const whole = largest(200, Math.round(free * 0.85), (px) => parts.every((part) => part.getBoundingClientRect().height <= px));
    heading.style.fontSize = `${whole || free}px`;
    return whole || free;
  });
  await page.screenshot({ path: join(out, `${post.code}.png`) });
  console.log(`${post.code}.png (kop ${size}px)`);
}
await browser.close();
