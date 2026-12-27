/* Writes the SEO tags, sitemap.xml and robots.txt for the site.
   The site has no build step, so the results are saved in the HTML files and committed.

   After changing SITE_URL or a page's title or description:
     node scripts/seo.mjs          update the files
     node scripts/seo.mjs --check  fail if any file is out of date */
import { existsSync, readFileSync, writeFileSync } from 'node:fs';

const SITE_URL = 'https://www.devboyz.com.ng';

const SHARE_IMAGE = { path: '/assets/share-card.png', width: 1200, height: 630, alt: 'Dev Boyz: websites, booking systems and business tools, built in Nigeria' };

// `crumbs` are the pages between Home and this one.
const PAGES = [
  {
    file: 'index.html', path: '/', name: 'Home',
    title: 'Dev Boyz — Websites, Booking Systems & Tools in Nigeria',
    description: 'Dev Boyz is a four-person team in Nigeria building websites, booking systems and business tools for schools and businesses. Projects start at ₦150,000.',
  },
  {
    file: 'services.html', path: '/services.html', name: 'Services',
    title: 'School Sites, Booking Systems & Business Websites | Dev Boyz',
    description: 'School websites and portals, booking systems, business websites and final-year project support. Projects start at ₦150,000, with a written quote first.',
    services: [
      ['School website & portal', 'Publish term dates and admissions information. Add a portal for parents or staff when you need one.'],
      ['Booking system', 'Customers request open appointment times. Staff get a schedule they can manage from a phone.'],
      ['Business website', 'Show your services, opening hours and contact details. Let customers message you directly on WhatsApp.'],
      ['Final-year projects', 'Pick from 130 topics or bring your own. We help you scope it, debug it, review the code and prepare for your viva.'],
    ],
  },
  {
    file: 'work.html', path: '/work.html', name: 'Work',
    title: 'Our Work: Afri Index, GradePath and Live Projects | Dev Boyz',
    description: 'See live projects built by the Dev Boyz team: Afri Index, an African music ranking platform, and GradePath, a three-product education platform.',
  },
  {
    file: 'gradepath.html', path: '/gradepath.html', name: 'GradePath', crumbs: ['work.html'], type: 'article',
    title: 'GradePath Case Study: Study and Exam Platform | Dev Boyz',
    description: 'How Dev Boyz built GradePath: a student study platform, an offline exam server for schools and an admin app, with what is live and what is in progress.',
  },
  {
    file: 'team.html', path: '/team.html', name: 'Team',
    title: 'Meet the Team: Four Developers in Nigeria | Dev Boyz',
    description: 'Meet the four developers behind Dev Boyz. We cover frontend, backend, design and cloud engineering, and agree scope, price and timeline in writing.',
  },
  {
    file: 'projects.html', path: '/projects.html', name: 'Topics',
    title: '130 Final-Year Project Topics and Code Review | Dev Boyz',
    description: 'Browse 130 final-year project topics across computing and engineering. Build your idea yourself, then get debugging, code review or viva practice.',
  },
  {
    file: 'contact.html', path: '/contact.html', name: 'Contact',
    title: 'Contact Us for a Website or Software Quote | Dev Boyz',
    description: 'Tell Dev Boyz what you need built, who will use it and when you’d like it ready. Send your brief on WhatsApp or by email and get a written quote.',
  },
];

const url = path => SITE_URL + path;
const escape = text => text.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
const ORG_ID = url('/#organization');
const SITE_ID = url('/#website');

function structuredData(page) {
  if (page.path === '/') {
    return [
      {
        '@type': 'Organization', '@id': ORG_ID, name: 'Dev Boyz', url: url('/'), logo: url('/logo.png'),
        description: 'A four-person development team in Nigeria building websites, booking systems and business tools.',
        email: 'imegufavour30@gmail.com',
        telephone: '+2347062723107',
        address: { '@type': 'PostalAddress', addressLocality: 'Ibadan', addressCountry: 'NG' },
      },
      { '@type': 'WebSite', '@id': SITE_ID, name: 'Dev Boyz', url: url('/'), inLanguage: 'en', publisher: { '@id': ORG_ID } },
    ];
  }
  const trail = [PAGES[0], ...(page.crumbs || []).map(file => PAGES.find(p => p.file === file)), page];
  return [
    { '@type': 'WebPage', '@id': url(page.path), url: url(page.path), name: page.title, description: page.description, inLanguage: 'en', isPartOf: { '@id': SITE_ID } },
    { '@type': 'BreadcrumbList', itemListElement: trail.map((p, i) => ({ '@type': 'ListItem', position: i + 1, name: p.name, item: url(p.path) })) },
    ...(page.services || []).map(([name, description]) => ({ '@type': 'Service', name, description, provider: { '@type': 'Organization', '@id': ORG_ID, name: 'Dev Boyz', url: url('/') } })),
  ];
}

function head(page) {
  const title = escape(page.title), description = escape(page.description);
  const json = JSON.stringify({ '@context': 'https://schema.org', '@graph': structuredData(page) }).replace(/</g, '\\u003c');
  return `<!-- seo:start (written by scripts/seo.mjs, edit it there) -->
<title>${title}</title>
<meta name="description" content="${description}">
<link rel="canonical" href="${url(page.path)}">
<meta property="og:site_name" content="Dev Boyz">
<meta property="og:type" content="${page.type || 'website'}">
<meta property="og:title" content="${title}">
<meta property="og:description" content="${description}">
<meta property="og:url" content="${url(page.path)}">
<meta property="og:image" content="${url(SHARE_IMAGE.path)}">
<meta property="og:image:width" content="${SHARE_IMAGE.width}">
<meta property="og:image:height" content="${SHARE_IMAGE.height}">
<meta property="og:image:alt" content="${SHARE_IMAGE.alt}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${title}">
<meta name="twitter:description" content="${description}">
<meta name="twitter:image" content="${url(SHARE_IMAGE.path)}">
<script type="application/ld+json">${json}</script>
<!-- seo:end -->`;
}

const check = process.argv.includes('--check');
const root = new URL('../', import.meta.url);
const stale = [];

// Compares and writes with LF or CRLF, whichever the file already uses.
function save(file, content) {
  const target = new URL(file, root);
  const current = existsSync(target) ? readFileSync(target, 'utf8') : null;
  if (current?.replace(/\r\n/g, '\n') === content) return;
  stale.push(file);
  if (!check) writeFileSync(target, current?.includes('\r\n') ? content.replace(/\n/g, '\r\n') : content);
}

for (const page of PAGES) {
  const html = readFileSync(new URL(page.file, root), 'utf8').replace(/\r\n/g, '\n');
  const block = /<!-- seo:start[\s\S]*?<!-- seo:end -->/;
  if (!block.test(html)) throw new Error(`${page.file} has no seo:start / seo:end block`);
  save(page.file, html.replace(block, () => head(page)));
}

save('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${PAGES.map(page => `  <url><loc>${url(page.path)}</loc></url>`).join('\n')}
</urlset>
`);

save('robots.txt', `User-agent: *
Allow: /

Sitemap: ${url('/sitemap.xml')}
`);

if (check && stale.length) {
  console.error(`Out of date: ${stale.join(', ')}. Run: node scripts/seo.mjs`);
  process.exit(1);
}
console.log(stale.length ? `Updated ${stale.join(', ')}` : 'Everything is up to date');
