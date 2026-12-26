// Local server for the vacancy site: serves site/public as static files and everything else through the
// same function that runs on Vercel. Reads content from tests/fixture.json unless TCW_FIXTURE says otherwise.
import { createServer } from 'node:http';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { extname, join, normalize } from 'node:path';

const root = new URL('..', import.meta.url).pathname;
process.env.TCW_FIXTURE ??= join(root, 'tests/fixture.json');
process.chdir(join(root, 'site'));
const { default: handler } = await import('../site/api/app.js');
const { fixtureEvents } = await import('../site/lib/data.js');

const TYPES = { '.woff2': 'font/woff2', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.css': 'text/css', '.js': 'text/javascript' };
const port = Number(process.env.PORT ?? 4173);

createServer(async (req, res) => {
  const path = normalize(decodeURIComponent(new URL(req.url, 'http://x').pathname));
  // Test hook: what the tracker would have stored.
  if (path === '/__events') {
    res.setHeader('content-type', 'application/json');
    if (req.method === 'DELETE') fixtureEvents.length = 0;
    return res.end(JSON.stringify(fixtureEvents));
  }
  const file = join(root, 'site/public', path);
  if (file.startsWith(join(root, 'site/public')) && existsSync(file) && statSync(file).isFile()) {
    res.setHeader('content-type', TYPES[extname(file)] ?? 'application/octet-stream');
    return res.end(readFileSync(file));
  }
  await handler(req, res);
}).listen(port, () => console.log(`Vacaturesite lokaal: http://localhost:${port}/werk`));
