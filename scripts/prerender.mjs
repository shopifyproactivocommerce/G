/**
 * Static prerender: renders every route to HTML at build time so pages are
 * crawlable, fast to first paint, and work on any static host (no rewrites).
 * Also inlines the CSS (no render-blocking request) and writes robots.txt /
 * sitemap.xml.
 */
import fs from 'node:fs/promises';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const DIST = 'dist';
const SSR = 'dist-ssr';

const { render, pages, site } = await import(pathToFileURL(path.resolve(SSR, 'entry-server.js')).href);

let template = await fs.readFile(path.join(DIST, 'index.html'), 'utf8');

// Inline the stylesheet.
const cssLink = template.match(/<link rel="stylesheet"[^>]*href="([^"]+)"[^>]*>/);
if (cssLink) {
  const css = await fs.readFile(path.join(DIST, cssLink[1]), 'utf8');
  template = template.replace(cssLink[0], () => `<style>${css}</style>`);
}

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
const abs = (p) => (site.url ? `${site.url}${p}` : p);

function head(route, page) {
  // No canonical / og:url on the 404 page (it is noindex).
  const url = site.url && route !== '/404' ? `${site.url}${route}` : null;
  const image = abs(site.ogImage);
  const tags = [
    `<title>${esc(page.title)}</title>`,
    `<meta name="description" content="${esc(page.description)}" />`,
    url && `<link rel="canonical" href="${url}" />`,
    `<meta property="og:type" content="website" />`,
    `<meta property="og:site_name" content="${esc(site.name)}" />`,
    `<meta property="og:locale" content="${site.locale}" />`,
    `<meta property="og:title" content="${esc(page.title)}" />`,
    `<meta property="og:description" content="${esc(page.description)}" />`,
    url && `<meta property="og:url" content="${url}" />`,
    `<meta property="og:image" content="${image}" />`,
    `<meta property="og:image:width" content="1200" />`,
    `<meta property="og:image:height" content="630" />`,
    `<meta property="og:image:alt" content="Gaurav Shukla, Shopify expert and SEO specialist" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<meta name="twitter:title" content="${esc(page.title)}" />`,
    `<meta name="twitter:description" content="${esc(page.description)}" />`,
    `<meta name="twitter:image" content="${image}" />`,
  ];
  if (route === '/') {
    const person = {
      '@context': 'https://schema.org',
      '@type': 'Person',
      name: 'Gaurav Shukla',
      alternateName: 'G',
      jobTitle: 'Founder & CEO',
      worksFor: { '@type': 'Organization', name: 'Proactivo Commerce' },
      description: site.description,
      knowsAbout: ['Shopify', 'Shopify Plus', 'SEO', 'Generative Engine Optimization', 'Conversion Rate Optimization', 'Store migration'],
      ...(site.url ? { url: site.url, image: abs(site.ogImage) } : {}),
    };
    tags.push(`<script type="application/ld+json">${JSON.stringify(person).replace(/</g, '\\u003c')}</script>`);
  }
  return tags.filter(Boolean).join('\n    ');
}

const routes = [...Object.keys(pages), '/404'];
for (const route of routes) {
  const page = pages[route] ?? { title: `Page not found | ${site.name}`, description: site.description };
  const html = template
    .replace('<!--app-head-->', () => head(route, page) + (route === '/404' ? '\n    <meta name="robots" content="noindex" />' : ''))
    .replace('<!--app-html-->', () => render(route));
  const out = route === '/' ? path.join(DIST, 'index.html') : route === '/404' ? path.join(DIST, '404.html') : path.join(DIST, route, 'index.html');
  await fs.mkdir(path.dirname(out), { recursive: true });
  await fs.writeFile(out, html);
  console.log('prerendered', route, '→', out);
}

// robots.txt + sitemap.xml
const robots = ['User-agent: *', 'Allow: /', site.url && `Sitemap: ${site.url}/sitemap.xml`].filter(Boolean).join('\n') + '\n';
await fs.writeFile(path.join(DIST, 'robots.txt'), robots);
if (site.url) {
  const today = new Date().toISOString().slice(0, 10);
  const urls = Object.keys(pages)
    .map((r) => `  <url><loc>${site.url}${r}</loc><lastmod>${today}</lastmod><priority>${r === '/' ? '1.0' : '0.8'}</priority></url>`)
    .join('\n');
  await fs.writeFile(
    path.join(DIST, 'sitemap.xml'),
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`,
  );
  console.log('sitemap.xml written');
} else {
  console.warn('\n⚠  site.url is empty in src/config/site.js — sitemap.xml, canonical and og:url were skipped.\n');
}

await fs.rm(SSR, { recursive: true, force: true });
