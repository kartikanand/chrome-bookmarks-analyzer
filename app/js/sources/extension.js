// Source: the browser's own bookmarks. This is the only file that uses an extension API.

export function canReadBookmarks() {
  return Boolean(globalThis.chrome?.bookmarks?.getTree);
}

export function flatten(nodes) {
  return nodes.flatMap((node) =>
    node.url ? [{ url: node.url, title: node.title }] : flatten(node.children ?? []),
  );
}

export async function fromBrowser() {
  return flatten(await chrome.bookmarks.getTree());
}
