// Draws a report. All bookmark data reaches the DOM through textContent or href.

const RIBBONS = 10;
const $ = (selector) => document.querySelector(selector);

function el(tag, props = {}, ...children) {
  const node = Object.assign(document.createElement(tag), props);
  node.append(...children);
  return node;
}

const plural = (count, one, many = `${one}s`) => `${count.toLocaleString()} ${count === 1 ? one : many}`;

const MATCHES = {
  all: () => true,
  repeated: (page) => page.repeated,
  insecure: (page) => page.insecure,
};

let report;

function summary() {
  const { total, sites, skipped, repeated, insecure } = report;
  $('#headline').textContent = `${plural(total, 'bookmark')} across ${plural(sites.length, 'site')}.`;

  const notes = [];
  if (repeated) notes.push(`${plural(repeated, 'page is', 'pages are')} saved more than once.`);
  if (insecure) notes.push(`${plural(insecure, 'link uses', 'links use')} unencrypted http.`);
  if (skipped) notes.push(`${plural(skipped, 'entry', 'entries')} left out for not being a web address.`);
  $('#notes').textContent = notes.join(' ');
}

function ribbons() {
  const top = report.sites.slice(0, RIBBONS);
  const longest = top[0]?.pages.length ?? 1;

  $('#ribbons-title').textContent = top.length < RIBBONS ? 'Your sites' : `Your top ${RIBBONS} sites`;
  $('#ribbons').replaceChildren(
    ...top.map(({ name, pages }, index) => {
      const button = el(
        'button',
        { type: 'button', title: `Show ${name} in the index` },
        // Zero-width spaces let long host names wrap at their dots.
        el('span', { className: 'name', textContent: name.replaceAll('.', '.\u200b') }),
        el('span', { className: 'ribbon' }, el('span', { textContent: pages.length.toLocaleString() })),
      );
      // Set through the CSSOM, which the content security policy allows.
      button.style.setProperty('--share', pages.length / longest);
      button.style.setProperty('--order', index);
      button.addEventListener('click', () => reveal(name));
      return el('li', {}, button);
    }),
  );
}

function pageItem(page) {
  const link = el('a', {
    href: page.href,
    target: '_blank',
    rel: 'noopener noreferrer',
    referrerPolicy: 'no-referrer',
    textContent: page.title || page.href,
  });
  const item = el('li', {}, link);
  if (page.repeated) item.append(el('em', { textContent: 'saved twice or more' }));
  if (page.insecure) item.append(el('em', { textContent: 'http' }));
  return item;
}

function siteEntry(name, pages) {
  const list = el('ol');
  const entry = el(
    'details',
    { name: 'site' },
    el(
      'summary',
      {},
      el('span', { className: 'name', textContent: name }),
      el('span', { className: 'leader', ariaHidden: 'true' }),
      el('span', { className: 'count', textContent: pages.length.toLocaleString() }),
    ),
    list,
  );
  entry.dataset.site = name;
  // Links are built on first open, so large collections stay quick.
  entry.addEventListener('toggle', () => {
    if (entry.open && !list.childElementCount) list.append(...pages.map(pageItem));
  });
  return entry;
}

function index() {
  const query = $('#find').value.trim().toLowerCase();
  const matches = MATCHES[$('input[name="show"]:checked').value];

  const entries = report.sites.flatMap(({ name, pages }) => {
    const siteHit = name.includes(query);
    const kept = pages.filter(
      (page) => matches(page) && (siteHit || `${page.title} ${page.href}`.toLowerCase().includes(query)),
    );
    return kept.length ? [siteEntry(name, kept)] : [];
  });

  $('#index').replaceChildren(...entries);
  $('#nothing').hidden = entries.length > 0;
}

function reveal(name) {
  $('#filters').reset();
  index();
  const entry = [...$('#index').children].find((node) => node.dataset.site === name);
  entry.open = true;
  entry.querySelector('summary').focus({ preventScroll: true });
  entry.scrollIntoView({ block: 'center' });
}

export function setupView() {
  $('#filters').addEventListener('input', index);
  $('#filters').addEventListener('submit', (event) => event.preventDefault());
}

export function show(next) {
  report = next;
  $('#filters').reset();
  summary();
  ribbons();
  index();
  $('#results').hidden = false;
}

export function hide() {
  $('#results').hidden = true;
}
