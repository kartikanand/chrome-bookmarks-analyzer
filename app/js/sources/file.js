// Source: a file. Either the HTML that Chrome's "Export bookmarks" writes, or plain text.

import { fromText } from './text.js';

export const MAX_FILE_BYTES = 20 * 1024 * 1024;

// DOMParser builds an inert document: no scripts run and nothing is fetched.
// Trusted Types still wants the string vouched for, and this is its only use.
const policy = globalThis.trustedTypes?.createPolicy('bookmarks-file', {
  createHTML: (html) => html,
});

function fromBookmarksHtml(html) {
  const doc = new DOMParser().parseFromString(policy?.createHTML(html) ?? html, 'text/html');
  return Array.from(doc.querySelectorAll('a[href]'), (link) => ({
    url: link.getAttribute('href'),
    title: link.textContent,
  }));
}

export async function fromFile(file) {
  if (file.size > MAX_FILE_BYTES) throw new Error('That file is over 20 MB, too large to read here.');
  const text = await file.text();
  const isHtml = /^\s*<(!doctype|html|dl|meta)/i.test(text);
  return isHtml ? fromBookmarksHtml(text) : fromText(text);
}
