// Pure functions: a list of { url, title? } goes in, a report comes out.
// Nothing here knows where the URLs came from or how they are shown.

const WEB_PROTOCOLS = new Set(['http:', 'https:']);
const HAS_SCHEME = /^[a-z][a-z0-9+.-]*:(?!\d)/i;

/** Returns the parsed web address, or null for anything that is not one. */
export function parseWebUrl(raw) {
  const text = String(raw).trim();
  const typedScheme = HAS_SCHEME.test(text);
  // "name@host" without a scheme is an email address, not a site.
  if (!typedScheme && text.split('/')[0].includes('@')) return null;

  const url = URL.parse(typedScheme ? text : `https://${text}`);
  if (!url || !WEB_PROTOCOLS.has(url.protocol)) return null;

  const host = url.hostname;
  if (!typedScheme && !host.includes('.') && host !== 'localhost' && !host.startsWith('[')) return null;

  url.username = '';
  url.password = '';
  return url;
}

export function siteName(url) {
  return url.host.replace(/^www\./, '');
}

/** Two bookmarks with the same key point at the same page. */
function pageKey(url) {
  const query = new URLSearchParams(url.search);
  for (const name of [...query.keys()]) {
    if (name.startsWith('utm_')) query.delete(name);
  }
  const path = url.pathname.replace(/\/+$/, '');
  // Plain anchors are the same page; "#/..." is a route in a single-page app.
  const route = /^#[!/]/.test(url.hash) ? url.hash : '';
  return `${siteName(url)}${path}?${query}${route}`;
}

export function analyze(entries) {
  const pages = [];
  let skipped = 0;

  for (const { url: raw, title = '' } of entries) {
    const url = parseWebUrl(raw);
    if (!url) {
      skipped += 1;
      continue;
    }
    pages.push({
      href: url.href,
      title: title.trim(),
      site: siteName(url),
      key: pageKey(url),
      insecure: url.protocol === 'http:',
    });
  }

  const copies = Map.groupBy(pages, (page) => page.key);
  for (const page of pages) page.repeated = copies.get(page.key).length > 1;

  const sites = [...Map.groupBy(pages, (page) => page.site)]
    .map(([name, list]) => ({ name, pages: list }))
    .sort((a, b) => b.pages.length - a.pages.length || a.name.localeCompare(b.name));

  return {
    total: pages.length,
    skipped,
    repeated: [...copies.values()].filter((list) => list.length > 1).length,
    insecure: pages.filter((page) => page.insecure).length,
    sites,
  };
}
