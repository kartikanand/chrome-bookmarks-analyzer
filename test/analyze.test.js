import assert from 'node:assert/strict';
import { test } from 'node:test';

import { analyze, parseWebUrl } from '../app/js/analyze.js';
import { flatten } from '../app/js/sources/extension.js';
import { fromText } from '../app/js/sources/text.js';

test('only web addresses are accepted', () => {
  for (const bad of ['javascript:alert(1)', 'data:text/html,x', 'file:///etc/passwd', 'chrome://settings', 'me@example.com', 'hello', 'mailto:a@b.co']) {
    assert.equal(parseWebUrl(bad), null, bad);
  }
  assert.equal(parseWebUrl('example.com/a').href, 'https://example.com/a');
  assert.equal(parseWebUrl('localhost:3000').host, 'localhost:3000');
});

test('credentials are removed from links', () => {
  assert.equal(parseWebUrl('https://user:secret@example.com/').href, 'https://example.com/');
});

test('sites are grouped without www and ordered by count', () => {
  const report = analyze(fromText('https://b.com/1\nhttps://www.a.com/1 http://a.com/2 nonsense'));
  assert.deepEqual(report.sites.map((site) => [site.name, site.pages.length]), [['a.com', 2], ['b.com', 1]]);
  assert.equal(report.total, 3);
  assert.equal(report.skipped, 1);
  assert.equal(report.insecure, 1);
});

test('duplicates ignore anchors, tracking and trailing slashes, not real queries or routes', () => {
  const same = ['https://a.com/x', 'http://www.a.com/x/#top', 'https://a.com/x?utm_source=n'];
  assert.equal(analyze(same.map((url) => ({ url }))).repeated, 1);

  const different = ['https://a.com/?v=1', 'https://a.com/?v=2', 'https://a.com/#/one', 'https://a.com/#/two'];
  assert.equal(analyze(different.map((url) => ({ url }))).repeated, 0);
});

test('text source strips wrapping punctuation but keeps balanced brackets', () => {
  const urls = fromText('<https://a.com>, (https://b.com) https://c.org/Foo_(bar)').map((e) => e.url);
  assert.deepEqual(urls, ['https://a.com', 'https://b.com', 'https://c.org/Foo_(bar)']);
});

test('the bookmark tree is flattened through every folder', () => {
  const tree = [{ children: [{ title: 'Bar', children: [{ url: 'https://a.com', title: 'A' }] }, { children: [] }] }];
  assert.deepEqual(flatten(tree), [{ url: 'https://a.com', title: 'A' }]);
});
