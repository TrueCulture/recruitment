// Builds the local test fixture (what the database function rec_site returns) from content/seed.mjs.
// Usage: node scripts/build-seed.mjs            -> tests/fixture.json (everything live)
import { createHash } from 'node:crypto';
import { writeFileSync } from 'node:fs';
import { cities, roles, settings, variantContent, variantKeys } from '../content/seed.mjs';

/** A stable id per role and variant key, so fixtures and seed data line up between runs. */
export function variantId(roleSlug, key) {
  const h = createHash('md5').update(`tc-variant:${roleSlug}:${key}`).digest('hex');
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-4${h.slice(13, 16)}-8${h.slice(17, 20)}-${h.slice(20, 32)}`;
}

export function buildSite({ status = 'live' } = {}) {
  const now = '2026-12-26T12:00:00.000Z';
  return {
    settings,
    roles: roles.map((r) => ({ slug: r.slug, name: r.name, job_title: r.job_title, apply_slug: r.apply_slug, employment_types: ['PART_TIME', 'FULL_TIME'], sort_order: r.sort_order })),
    landings: roles.flatMap((r) =>
      cities.map((c, i) => ({
        slug: `${r.landing_prefix}-${c.slug}`,
        role_slug: r.slug,
        city: c.city,
        region: c.region,
        status,
        indexable: true,
        in_feed: true,
        sort_order: i + 1,
        published_at: now,
        updated_at: now,
      })),
    ),
    variants: roles.flatMap((r) =>
      variantKeys.map((key) => ({ id: variantId(r.slug, key), role_slug: r.slug, key, is_control: key === 'A', weight: 1, status, content: variantContent(r, key) })),
    ),
  };
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const out = new URL('../tests/fixture.json', import.meta.url).pathname;
  writeFileSync(out, JSON.stringify(buildSite(), null, 2));
  console.log(`Wrote ${out}`);
}
