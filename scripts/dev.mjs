// Local server for the vacancy site: serves site/public as static files and everything else through the
// same function that runs on Vercel. Reads content from tests/fixture.json unless TCW_FIXTURE says otherwise.
//
//   node scripts/dev.mjs            -> http://localhost:4173/werk
import { createServer } from 'node:http';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { extname, join, normalize } from 'node:path';

const root = new URL('..', import.meta.url).pathname;
const TYPES = { '.woff2': 'font/woff2', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.css': 'text/css', '.js': 'text/javascript' };

/** Starts the site on the given port (0 = any free port) and resolves with the server once it listens. */
export async function startDevServer(port = 0) {
  process.env.TCW_FIXTURE ??= join(root, 'tests/fixture.json');
  const { default: handler } = await import('../site/api/app.js');
  const { fixtureEvents } = await import('../site/lib/data.js');
  const server = createServer(async (req, res) => {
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
  });
  await new Promise((resolve) => server.listen(port, '127.0.0.1', resolve));
  return server;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const server = await startDevServer(Number(process.env.PORT ?? 4173));
  console.log(`Vacaturesite lokaal: http://localhost:${server.address().port}/werk`);
}
