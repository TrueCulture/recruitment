// The QR code on the poster. A wrong module cannot be seen by eye, so the code is read back here the way a phone
// does it: format, mask, codewords in zigzag order, blocks put back in order, text.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { posts } from '../content/posts.mjs';
import { publicLink, shortLinks } from '../scripts/content.mjs';
import { qrMatrix, qrSvg } from '../scripts/qr.mjs';

const MASKS = [
  (x, y) => (x + y) % 2 === 0, (x, y) => y % 2 === 0, (x) => x % 3 === 0, (x, y) => (x + y) % 3 === 0,
  (x, y) => (Math.floor(x / 3) + Math.floor(y / 2)) % 2 === 0, (x, y) => ((x * y) % 2) + ((x * y) % 3) === 0,
  (x, y) => (((x * y) % 2) + ((x * y) % 3)) % 2 === 0, (x, y) => (((x + y) % 2) + ((x * y) % 3)) % 2 === 0,
];
// Level M, from the standard: per version the data codewords of each block, and where the alignment patterns are.
const VERSIONS = {
  1: { blocks: [16], align: [] },
  2: { blocks: [28], align: [6, 18] },
  3: { blocks: [44], align: [6, 22] },
  4: { blocks: [32, 32], align: [6, 26] },
  5: { blocks: [43, 43], align: [6, 30] },
  6: { blocks: [27, 27, 27, 27], align: [6, 34] },
  7: { blocks: [31, 31, 31, 31], align: [6, 22, 38] },
  8: { blocks: [38, 38, 39, 39], align: [6, 24, 42] },
  9: { blocks: [36, 36, 36, 37, 37], align: [6, 26, 46] },
};

function read(grid) {
  const size = grid.length;
  const ver = (size - 17) / 4;
  const { blocks, align } = VERSIONS[ver];
  const reserved = (x, y) =>
    (x < 9 && y < 9) || (x >= size - 8 && y < 9) || (x < 9 && y >= size - 8) || x === 6 || y === 6
    || (ver >= 7 && ((x >= size - 11 && x < size - 8 && y < 6) || (y >= size - 11 && y < size - 8 && x < 6)))
    || align.some((cx, i) => align.some((cy, j) => !((i === 0 && j === 0) || (i === 0 && j === align.length - 1) || (i === align.length - 1 && j === 0)) && Math.abs(x - cx) <= 2 && Math.abs(y - cy) <= 2));
  // Bits 14 to 10 of the format: two for the level (00 is M), three for the mask.
  const format = [0, 1, 2, 3, 4].reduce((sum, i) => (sum << 1) | (grid[8][i] ? 1 : 0), 0) ^ 0b10101;
  assert.equal(format >> 3, 0, 'level M');
  const mask = MASKS[format & 7];
  const bits = [];
  for (let right = size - 1, up = true; right > 0; right -= 2, up = !up) {
    if (right === 6) right -= 1;
    for (let step = 0; step < size; step += 1) {
      const y = up ? size - 1 - step : step;
      for (const x of [right, right - 1]) if (!reserved(x, y)) bits.push(grid[y][x] !== mask(x, y) ? 1 : 0);
    }
  }
  const words = [];
  for (let i = 0; i + 8 <= bits.length; i += 8) words.push(parseInt(bits.slice(i, i + 8).join(''), 2));
  const parts = blocks.map(() => []);
  let at = 0;
  for (let i = 0; i < Math.max(...blocks); i += 1) blocks.forEach((length, b) => i < length && parts[b].push(words[at++]));
  const data = parts.flat().map((w) => w.toString(2).padStart(8, '0')).join('');
  assert.equal(data.slice(0, 4), '0100', 'text in bytes');
  const length = parseInt(data.slice(4, 12), 2);
  return new TextDecoder().decode(Uint8Array.from({ length }, (_, i) => parseInt(data.slice(12 + i * 8, 20 + i * 8), 2)));
}

test('a QR code holds exactly the text it was made from', () => {
  // One text for every size from 1 to 9, and one with letters that take more than one byte.
  for (const length of [1, 14, 26, 42, 62, 84, 106, 122, 152, 180]) {
    const text = 'https://werk.trueculture.nl/'.padEnd(length, 'abc-123/').slice(0, length);
    assert.equal(read(qrMatrix(text)), text);
  }
  assert.equal(read(qrMatrix('é€ñ'.repeat(20))), 'é€ñ'.repeat(20));
  assert.throws(() => qrMatrix('x'.repeat(2000)), /Te lang/);
});

test('the poster sends people to its own page, with its own code', () => {
  for (const post of posts.filter((p) => p.content.type === 'poster')) {
    const address = read(qrMatrix(publicLink(post.content.link_path)));
    // The shorter the address, the larger the squares and the easier the code is to scan: at most 29 by 29.
    assert.ok(qrMatrix(address).length <= 29, `${address}: ${qrMatrix(address).length} squares wide`);
    const page = shortLinks()[new URL(address).pathname.slice(1)];
    assert.match(page, /^\/werk\/[a-z-]+\?/);
    assert.equal(new URLSearchParams(page.split('?')[1]).get('utm_content'), post.code);
    assert.match(qrSvg(address), /^<svg [^>]*viewBox="0 0 \d+ \d+"/);
  }
});
