// Machine-readable outputs: the job feed for Indeed and other job boards, the sitemap and robots.txt.
import { cdata, esc, fill } from './util.js';
import { jobDescriptionHtml, settingsOf } from './render.js';

const JOB_TYPE = { FULL_TIME: 'fulltime', PART_TIME: 'parttime', TEMPORARY: 'temporary', CONTRACTOR: 'contract', INTERN: 'internship' };

/** Live vacancy pages with their role and the control variant (crawlers always see the control). */
export function liveJobs(site) {
  return site.landings
    .map((landing) => {
      const role = site.roles.find((r) => r.slug === landing.role_slug);
      const variants = site.variants.filter((v) => v.role_slug === landing.role_slug && v.status === 'live');
      const control = variants.find((v) => v.is_control) ?? variants.sort((a, b) => a.key.localeCompare(b.key))[0];
      return role && control ? { landing, role, control } : null;
    })
    .filter(Boolean);
}

/**
 * Job feed in Indeed's XML format. One job per city, with the same text as the page it links to.
 * The link carries campaign tags, so applications that come in through the feed can be recognised.
 */
export function indeedFeed(site, origin) {
  const settings = settingsOf(site);
  const jobs = liveJobs(site)
    .filter(({ landing }) => landing.in_feed !== false)
    .map(({ landing, role, control }) => {
      const vars = { stad: landing.city, provincie: landing.region, functie: role.job_title };
      const content = fill(control.content, vars);
      const url = `${origin}/werk/${landing.slug}?utm_source=indeed&utm_medium=jobboard&utm_content=feed`;
      const types = (role.employment_types ?? []).map((t) => JOB_TYPE[t]).filter(Boolean).join(', ');
      return `<job>
<title>${cdata(role.job_title)}</title>
<date>${cdata(new Date(landing.published_at ?? Date.now()).toUTCString())}</date>
<referencenumber>${cdata(landing.slug)}</referencenumber>
<requisitionid>${cdata(landing.slug)}</requisitionid>
<url>${cdata(url)}</url>
<company>${cdata(settings.company.name)}</company>
<sourcename>${cdata(settings.company.name)}</sourcename>
<city>${cdata(landing.city)}</city>
<state>${cdata(landing.region)}</state>
<country>${cdata('NL')}</country>
<email>${cdata(settings.company.email)}</email>
<description>${cdata(jobDescriptionHtml(content))}</description>
${types ? `<jobtype>${cdata(types)}</jobtype>` : ''}
<category>${cdata('Sales, Marketing')}</category>
</job>`;
    });
  return `<?xml version="1.0" encoding="utf-8"?>
<source>
<publisher>${esc(settings.company.name)}</publisher>
<publisherurl>${esc(settings.company.url)}</publisherurl>
<lastBuildDate>${new Date().toUTCString()}</lastBuildDate>
${jobs.join('\n')}
</source>
`;
}

export function sitemap(site, origin) {
  const pages = liveJobs(site).filter(({ landing }) => landing.indexable !== false);
  const urls = [
    `<url><loc>${esc(origin)}/werk</loc></url>`,
    ...pages.map(
      ({ landing }) =>
        `<url><loc>${esc(origin)}/werk/${esc(landing.slug)}</loc><lastmod>${String(landing.updated_at ?? landing.published_at ?? new Date().toISOString()).slice(0, 10)}</lastmod></url>`,
    ),
  ];
  return `<?xml version="1.0" encoding="utf-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.join('\n')}
</urlset>
`;
}

export const robots = (origin) => `User-agent: *
Allow: /
Disallow: /werk/t

Sitemap: ${origin}/sitemap.xml
`;
