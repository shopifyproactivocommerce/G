import { useEffect } from 'react';
import { pages, site } from '../config/site.js';

const setMeta = (selector, attr, value) => {
  const el = document.head.querySelector(selector);
  if (el && value != null) el.setAttribute(attr, value);
};

/**
 * Keeps <title>, description, canonical and social tags in sync on client-side
 * navigation. The initial values are written into the static HTML at build time
 * (scripts/prerender.mjs) so crawlers see them without running JS.
 */
export function useSeo(path) {
  useEffect(() => {
    const page = pages[path] ?? { title: `Page not found | ${site.name}`, description: site.description };
    document.title = page.title;
    setMeta('meta[name="description"]', 'content', page.description);
    setMeta('meta[property="og:title"]', 'content', page.title);
    setMeta('meta[property="og:description"]', 'content', page.description);
    setMeta('meta[name="twitter:title"]', 'content', page.title);
    setMeta('meta[name="twitter:description"]', 'content', page.description);
    if (site.url && pages[path]) {
      const url = `${site.url}${path === '/' ? '/' : path}`;
      setMeta('link[rel="canonical"]', 'href', url);
      setMeta('meta[property="og:url"]', 'content', url);
    }
  }, [path]);
}
