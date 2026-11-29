// Static acceptance checks for the generated site. Usage: node site/check.mjs [--production]
// --production additionally requires every public page to be indexable (used by the deploy workflow).
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { brand, enquiryOptions, nav } from './content.mjs';

const production = process.argv.includes('--production');
const publicDir = join(dirname(fileURLToPath(import.meta.url)), '..', 'public');
const files = readdirSync(publicDir).filter((f) => f.endsWith('.html')).sort();
const failures = [];
const fail = (page, msg) => failures.push(`${page}: ${msg}`);

const titles = new Map();
const canonicals = [];
const validTopics = new Set(enquiryOptions.map((o) => o.value));

for (const file of files) {
  const html = readFileSync(join(publicDir, file), 'utf8');
  const is404 = file === '404.html';
  const one = (re) => (html.match(re) ?? []).length;

  if (one(/<h1[\s>]/g) !== 1) fail(file, `expected exactly one <h1>, found ${one(/<h1[\s>]/g)}`);
  const title = html.match(/<title>(.*?)<\/title>/s)?.[1];
  if (!title) fail(file, 'missing <title>');
  else if (titles.has(title)) fail(file, `duplicate title (also ${titles.get(title)})`);
  else titles.set(title, file);
  if (!/<meta name="description" content="[^"]{40,}"/.test(html)) fail(file, 'missing or short meta description');

  const robots = html.match(/<meta name="robots" content="([^"]+)"/)?.[1];
  if (is404) {
    if (!/noindex/.test(robots ?? '')) fail(file, '404 page must be noindex');
  } else {
    if (production && robots !== 'index, follow') fail(file, `not indexable (robots="${robots}")`);
    const canonical = html.match(/<link rel="canonical" href="([^"]+)"/)?.[1];
    if (!canonical?.startsWith(brand.url)) fail(file, `canonical is not on ${brand.url}: ${canonical}`);
    else canonicals.push(canonical);
    for (const prop of ['og:url', 'og:image']) {
      const v = html.match(new RegExp(`<meta property="${prop}" content="([^"]+)"`))?.[1];
      if (!v?.startsWith(brand.url)) fail(file, `${prop} is not on ${brand.url}: ${v}`);
    }
    if (!/<meta name="twitter:card" content="summary_large_image"/.test(html)) fail(file, 'missing twitter:card');
    const ld = html.match(/<script type="application\/ld\+json">(.*?)<\/script>/s)?.[1];
    if (!ld) fail(file, 'missing JSON-LD');
    else {
      try {
        const data = JSON.parse(ld);
        if (JSON.stringify(data).includes('skillssolutionsaustralia.com/')) fail(file, 'JSON-LD still references the .com domain');
        const types = data['@graph'].map((n) => n['@type']);
        if (!types.includes('Organization') || !types.some((t) => /^(Web|About|Contact)Page$/.test(t))) fail(file, 'JSON-LD missing Organization/WebPage');
      } catch (e) {
        fail(file, 'JSON-LD is not valid JSON');
      }
    }
  }

  // Tag Manager: exactly one head snippet before <title>, exactly one noscript right after <body>.
  if (one(new RegExp(`GTM-TVM55TLQ`, 'g')) !== 2) fail(file, 'expected the GTM container ID exactly twice (head + noscript)');
  if (html.indexOf('googletagmanager.com/gtm.js') > html.indexOf('<title>') || html.indexOf('gtm.js') < 0) fail(file, 'GTM head snippet must come before <title>');
  if (!/<body>\s*<!-- Google Tag Manager \(noscript\) -->/.test(html)) fail(file, 'GTM noscript must follow <body>');
  if (/gtag\(|googletagmanager\.com\/gtag\/js/.test(html)) fail(file, 'direct GA4 tag found (GA4 must go through GTM only)');

  const navLinks = (html.match(/<nav class="ssa-nav"[\s\S]*?<\/nav>/)?.[0].match(/<a /g) ?? []).length;
  if (navLinks !== nav.length) fail(file, `expected ${nav.length} main nav links, found ${navLinks}`);

  // Local links and assets must exist; images need alt text and dimensions.
  for (const m of html.matchAll(/(?:href|src)="([^"#?]+)(?:[?#][^"]*)?"/g)) {
    const ref = m[1];
    if (/^(https?:|mailto:|tel:|\/\/|data:)/.test(ref)) continue;
    const target = join(publicDir, ref.replace(/^\//, ''));
    if (!existsSync(target)) fail(file, `broken local reference: ${ref}`);
  }
  for (const m of html.matchAll(/<img\b[^>]*>/g)) {
    if (!/\balt="/.test(m[0])) fail(file, `image without alt: ${m[0].slice(0, 80)}`);
    if (!/\bwidth="/.test(m[0]) || !/\bheight="/.test(m[0])) fail(file, `image without dimensions: ${m[0].slice(0, 80)}`);
  }
  for (const m of html.matchAll(/contact\.html\?service=([a-z-]+)/g)) {
    if (!validTopics.has(m[1])) fail(file, `unknown enquiry topic: ${m[1]}`);
  }
  if (/\$\s?\d/.test(html.replace(/<script[\s\S]*?<\/script>/g, ''))) fail(file, 'looks like a published price');
  if (/chatbot|calendly|book(ing)? online|book career coaching/i.test(html)) fail(file, 'chatbot or online-booking text found');
}

// Sitemap, robots.txt, CSP.
const sitemap = readFileSync(join(publicDir, 'sitemap.xml'), 'utf8');
const sitemapUrls = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
if (sitemapUrls.length !== 9) fail('sitemap.xml', `expected 9 URLs, found ${sitemapUrls.length}`);
for (const url of canonicals) if (!sitemapUrls.includes(url)) fail('sitemap.xml', `missing ${url}`);
if (!readFileSync(join(publicDir, 'robots.txt'), 'utf8').includes(`Sitemap: ${brand.url}/sitemap.xml`)) fail('robots.txt', 'missing production Sitemap line');

const script = readFileSync(join(publicDir, 'index.html'), 'utf8').match(/<!-- Google Tag Manager -->\s*<script>([\s\S]*?)<\/script>/)?.[1];
const config = JSON.parse(readFileSync(join(publicDir, 'staticwebapp.config.json'), 'utf8'));
const hash = createHash('sha256').update(script ?? '').digest('base64');
if (!config.globalHeaders['content-security-policy'].includes(`'sha256-${hash}'`)) fail('staticwebapp.config.json', 'CSP does not allow the Tag Manager snippet (run node site/build.mjs)');

console.log(`${files.length} pages, ${sitemapUrls.length} sitemap URLs checked${production ? ' (production mode)' : ''}.`);
if (failures.length) {
  console.error(`\n${failures.length} problem(s):\n- ${failures.join('\n- ')}`);
  process.exit(1);
}
console.log('All checks passed.');
