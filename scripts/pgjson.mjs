// Postgres stores jsonb in a canonical form. Writing a value the same way here lets a local script compute
// the same content hash the database computes (md5(content::text)), so local texts and the database can be
// compared without downloading them.
import { createHash } from 'node:crypto';

const ESC = { '"': '\\"', '\\': '\\\\', '\b': '\\b', '\f': '\\f', '\n': '\\n', '\r': '\\r', '\t': '\\t' };
const str = (s) => `"${s.replace(/["\\\u0000-\u001f]/g, (c) => ESC[c] ?? `\\u${c.charCodeAt(0).toString(16).padStart(4, '0')}`)}"`;

/** Object keys sorted the way jsonb sorts them: shorter keys first, then byte order. */
function keyOrder(a, b) {
  const [x, y] = [Buffer.from(a, 'utf8'), Buffer.from(b, 'utf8')];
  return x.length - y.length || Buffer.compare(x, y);
}

export function pgJsonbText(value) {
  if (value === null) return 'null';
  if (typeof value === 'string') return str(value);
  if (typeof value === 'number' || typeof value === 'boolean') return String(value);
  if (Array.isArray(value)) return `[${value.map(pgJsonbText).join(', ')}]`;
  return `{${Object.keys(value).sort(keyOrder).map((k) => `${str(k)}: ${pgJsonbText(value[k])}`).join(', ')}}`;
}

export const contentHash = (value) => createHash('md5').update(pgJsonbText(value), 'utf8').digest('hex');
