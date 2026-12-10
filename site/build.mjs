// Generates public/*.html, sitemap.xml, robots.txt, the CSP header and docs/IMAGERY_PLAN.md from
// site/content.mjs + site/pages.mjs.  Usage: node site/build.mjs
import { createHash } from 'node:crypto';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { brand, nav, imageSlots } from './content.mjs';
import { pages } from './pages.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const publicDir = join(root, 'public');
const ASSET_VERSION = 7;

const esc = (s) => String(s).replace(/&(?!(amp|lt|gt|quot|#\d+);)/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
const logo = (src, w = 400, h = 90) => `<img src="${src}" alt="${brand.name}" width="${w}" height="${h}">`;
const canonicalOf = (page) => (page.path === '/' ? `${brand.url}/` : `${brand.url}${page.path}`);

// ---------- Google Tag Manager (standard container snippets) ----------
// The inline script is allowed by hash in the Content-Security-Policy (computed below), so the
// snippet stays exactly as Google provides it. GA4 is configured inside Tag Manager only.
const gtmScript = `(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':
new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],
j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src=
'https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);
})(window,document,'script','dataLayer','${brand.gtmId}');`;
const gtmHead = `<!-- Google Tag Manager -->
<script>${gtmScript}</script>
<!-- End Google Tag Manager -->`;
const gtmBody = `<!-- Google Tag Manager (noscript) -->
<noscript><iframe src="https://www.googletagmanager.com/ns.html?id=${brand.gtmId}"
height="0" width="0" style="display:none;visibility:hidden"></iframe></noscript>
<!-- End Google Tag Manager (noscript) -->`;
const gtmHash = createHash('sha256').update(gtmScript).digest('base64');

// ---------- Structured data ----------
const orgId = `${brand.url}/#organization`;
const siteId = `${brand.url}/#website`;
const socialImage = (page) => `${brand.url}/assets/images/social/${page.key}.jpg`;
const crumbName = (page) => page.heading || nav.find((n) => n.key === page.key)?.label || page.title;

function structuredData(page) {
  const url = canonicalOf(page);
  const graph = [
    {
      '@type': 'Organization',
      '@id': orgId,
      name: brand.name,
      url: `${brand.url}/`,
      logo: { '@type': 'ImageObject', url: `${brand.url}/assets/ssa-forest-green-logo.svg` },
      email: brand.email,
      telephone: '+61414670863',
      sameAs: [brand.linkedin],
      address: { '@type': 'PostalAddress', addressLocality: 'Hobart', addressRegion: 'TAS', addressCountry: 'AU' },
      areaServed: { '@type': 'Country', name: 'Australia' },
    },
  ];
  if (page.key === 'index') {
    graph.push({ '@type': 'WebSite', '@id': siteId, url: `${brand.url}/`, name: brand.name, inLanguage: 'en-AU', publisher: { '@id': orgId } });
  }
  graph.push({
    '@type': page.key === 'contact' ? 'ContactPage' : page.key === 'about' ? 'AboutPage' : 'WebPage',
    '@id': `${url}#webpage`,
    url,
    name: page.title,
    description: page.description,
    inLanguage: 'en-AU',
    isPartOf: { '@id': siteId },
    about: { '@id': orgId },
    primaryImageOfPage: { '@type': 'ImageObject', url: socialImage(page) },
  });
  if (page.key !== 'index') {
    const trail = [{ name: 'Home', url: `${brand.url}/` }];
    if (page.parent) trail.push({ name: page.parent.name, url: `${brand.url}${page.parent.path}` });
    trail.push({ name: crumbName(page), url });
    graph.push({
      '@type': 'BreadcrumbList',
      '@id': `${url}#breadcrumb`,
      itemListElement: trail.map((t, i) => ({ '@type': 'ListItem', position: i + 1, name: t.name, item: t.url })),
    });
  }
  if (page.service) {
    graph.push({
      '@type': 'Service',
      '@id': `${url}#service`,
      name: crumbName(page),
      serviceType: page.service.type,
      description: page.description,
      url,
      provider: { '@id': orgId },
      areaServed: { '@type': 'Country', name: 'Australia' },
      audience: { '@type': 'Audience', audienceType: page.service.audience },
    });
  }
  return { '@context': 'https://schema.org', '@graph': graph };
}

// ---------- Shared layout ----------
function header(page) {
  const links = nav
    .map((n) => `<a href="${n.href}"${n.key === page.key ? ' aria-current="page"' : ''}>${n.label}</a>`)
    .join('\n        ');
  return `<header class="ssa-header">
  <a class="ssa-skip" href="#main">Skip to content</a>
  <div class="ssa-header-inner">
    <a class="ssa-brand" href="index.html">${logo('assets/ssa-forest-green-logo.svg')}</a>
    <nav class="ssa-nav" aria-label="Main navigation">
        ${links}
    </nav>
    <a class="ssa-button ssa-book" href="${page.cta}">Enquire Now</a>
  </div>
</header>`;
}

const icons = {
  phone:
    '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M6.62 10.79c1.44 2.83 3.76 5.14 6.59 6.59l2.2-2.2c.27-.27.67-.36 1.02-.24 1.12.37 2.33.57 3.57.57.55 0 1 .45 1 1V20c0 .55-.45 1-1 1-9.39 0-17-7.61-17-17 0-.55.45-1 1-1h3.5c.55 0 1 .45 1 1 0 1.25.2 2.45.57 3.57.11.35.03.74-.25 1.02l-2.2 2.2z"/></svg>',
  mail:
    '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M20 4H4c-1.1 0-1.99.9-1.99 2L2 18c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 14H4V8l8 5 8-5v10zm-8-7L4 6h16l-8 5z"/></svg>',
  linkedin:
    '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zM7.119 20.452H3.555V9h3.564v11.452z"/></svg>',
};

// Decorative wave (layered green and lime ribbons). aria-hidden; never overlaps text.
const wave = `<svg class="ssa-footer-wave" viewBox="0 0 1440 220" preserveAspectRatio="none" aria-hidden="true" focusable="false">
    <defs>
      <linearGradient id="ssa-wave-a" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stop-color="#C4DF45" stop-opacity="0"/>
        <stop offset=".35" stop-color="#C4DF45" stop-opacity=".75"/>
        <stop offset=".8" stop-color="#DDF36A"/>
        <stop offset="1" stop-color="#F1FBA0"/>
      </linearGradient>
      <linearGradient id="ssa-wave-b" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stop-color="#9CCB3B" stop-opacity=".95"/>
        <stop offset=".45" stop-color="#C4DF45"/>
        <stop offset="1" stop-color="#C4DF45" stop-opacity=".15"/>
      </linearGradient>
    </defs>
    <path d="M0 125C260 70 560 170 880 120S1290 40 1440 70V220H0Z" fill="#1C5030"/>
    <path d="M0 108C250 40 560 70 840 130S1250 150 1440 118V150C1250 186 1050 186 820 160S270 92 0 142Z" fill="url(#ssa-wave-b)" opacity=".85"/>
    <path d="M0 152C300 176 600 122 900 92S1300 40 1440 28V54C1300 70 1100 122 880 138S300 218 0 190Z" fill="url(#ssa-wave-a)"/>
    <path d="M0 168C300 150 560 206 880 160S1300 112 1440 122V220H0Z" fill="#0E3D22" opacity=".95"/>
  </svg>`;

function footer() {
  return `<footer class="ssa-footer">
  <div class="ssa-footer-inner">
    <div class="ssa-footer-brand">
      <a href="index.html" aria-label="${brand.name} home">${logo('assets/ssa-footer-logo.svg')}</a>
      <p>Australia-wide services.<br>ABN ${brand.abn}</p>
    </div>
    <div class="ssa-footer-cols">
      <nav aria-labelledby="footer-explore">
        <h2 id="footer-explore">Explore</h2>
        <ul>${nav.map((n) => `<li><a href="${n.href}">${n.label}</a></li>`).join('')}</ul>
      </nav>
      <div class="ssa-footer-contact">
        <h2>Get in touch</h2>
        <ul>
          <li><a href="${brand.phoneHref}">${icons.phone}<span>${brand.phone}</span></a></li>
          <li><a href="mailto:${brand.email}">${icons.mail}<span>${brand.email.replace('@', '@<wbr>')}</span></a></li>
          <li><a class="ssa-linkedin" href="${brand.linkedin}" target="_blank" rel="noopener noreferrer" aria-label="${brand.name} on LinkedIn (opens in a new tab)">${icons.linkedin}</a></li>
        </ul>
      </div>
    </div>
  </div>
  ${wave}
</footer>`;
}

/** The 404 page can be served from any path, so it needs root-absolute URLs. */
function absolutise(html) {
  return html.replace(/(href|src|srcset)="(?!https?:|\/|#|mailto:|tel:)/g, '$1="/');
}

function document_(page) {
  const title = esc(page.title);
  const description = esc(page.description);
  const canonical = canonicalOf(page);
  const image = socialImage(page);
  const indexable = !page.noindex;
  return `<!DOCTYPE html>
<html lang="en-AU">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
${gtmHead}
<title>${title}</title>
<meta name="description" content="${description}">
<meta name="theme-color" content="#245638">
${indexable ? '<meta name="robots" content="index, follow">' : '<meta name="robots" content="noindex">'}
${indexable ? `<link rel="canonical" href="${canonical}">` : ''}
<meta property="og:type" content="website">
<meta property="og:site_name" content="${brand.name}">
<meta property="og:title" content="${title}">
<meta property="og:description" content="${description}">
${indexable ? `<meta property="og:url" content="${canonical}">` : ''}
<meta property="og:locale" content="en_AU">
<meta property="og:image" content="${image}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="${title}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${title}">
<meta name="twitter:description" content="${description}">
<meta name="twitter:image" content="${image}">
<link rel="icon" href="favicon.ico?v=2" sizes="48x48">
<link rel="icon" href="favicon.svg?v=2" type="image/svg+xml">
<link rel="apple-touch-icon" href="apple-touch-icon.png?v=2">
${page.preload ? `<link rel="preload" as="image" href="${page.preload}" type="image/webp" fetchpriority="high">` : ''}
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&amp;family=Playfair+Display:wght@500;600;700&amp;display=swap">
<link rel="stylesheet" href="assets/css/ssa.css?v=${ASSET_VERSION}">
${indexable ? `<script type="application/ld+json">${JSON.stringify(structuredData(page)).replace(/</g, '\\u003c')}</script>` : ''}
</head>
<body>
${gtmBody}
${header(page)}
<main id="main" tabindex="-1">
${page.body}
</main>
${footer()}
<script src="assets/js/ssa.js?v=${ASSET_VERSION}" defer></script>
${(page.scripts ?? []).join('\n')}
</body>
</html>
`;
}

for (const page of pages) {
  const html = document_(page);
  writeFileSync(join(publicDir, page.file), page.file === '404.html' ? absolutise(html) : html);
  console.log('wrote public/' + page.file);
}

// ---------- sitemap.xml and robots.txt (production domain) ----------
const indexable = pages.filter((p) => !p.noindex);
const priority = (p) => (p.key === 'index' ? '1.0' : '0.8');
writeFileSync(
  join(publicDir, 'sitemap.xml'),
  `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${indexable.map((p) => `  <url><loc>${canonicalOf(p)}</loc><priority>${priority(p)}</priority></url>`).join('\n')}
</urlset>
`,
);
writeFileSync(join(publicDir, 'robots.txt'), `User-agent: *\nAllow: /\nDisallow: /api/\n\nSitemap: ${brand.url}/sitemap.xml\n`);
console.log(`wrote public/sitemap.xml (${indexable.length} URLs) and public/robots.txt`);

// ---------- Content-Security-Policy (kept in sync with the Tag Manager snippet) ----------
const csp = [
  "default-src 'self'",
  `script-src 'self' 'sha256-${gtmHash}' https://www.googletagmanager.com`,
  "style-src 'self' https://fonts.googleapis.com",
  'font-src https://fonts.gstatic.com',
  "img-src 'self' data: https://www.googletagmanager.com https://*.google-analytics.com https://*.googletagmanager.com",
  "connect-src 'self' https://*.google-analytics.com https://*.analytics.google.com https://*.googletagmanager.com https://stats.g.doubleclick.net",
  'frame-src https://www.googletagmanager.com',
  "frame-ancestors 'none'",
  "base-uri 'self'",
  "form-action 'self'",
].join('; ');
const configPath = join(publicDir, 'staticwebapp.config.json');
const config = JSON.parse(readFileSync(configPath, 'utf8'));
config.globalHeaders['content-security-policy'] = csp;
writeFileSync(configPath, JSON.stringify(config, null, 2) + '\n');
console.log('updated Content-Security-Policy in staticwebapp.config.json');

// ---------- Imagery plan ----------
const plan = [
  '# Imagery plan',
  '',
  '_Generated by `node site/build.mjs` from `site/content.mjs`. Do not edit by hand._',
  '',
  "All hero, industry and portrait images are Julia's finals. Original masters for the three V6 landing-page heroes are in `source-images/`. To swap an image, replace the file and rebuild.",
  '',
  '| Slot | Supplied file | File in use | Where it is set |',
  '| --- | --- | --- | --- |',
  ...imageSlots.map((s) => `| ${s.slot} | \`${s.final}\` | ${s.placeholder} | \`${s.css}\` |`),
  '',
].join('\n');
mkdirSync(join(root, 'docs'), { recursive: true });
writeFileSync(join(root, 'docs', 'IMAGERY_PLAN.md'), plan);
console.log('wrote docs/IMAGERY_PLAN.md');
