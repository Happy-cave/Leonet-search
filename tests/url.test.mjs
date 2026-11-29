import { test } from 'node:test';
import assert from 'node:assert/strict';
import { normaliseUrl, nameFromUrl } from '../src/core/url.js';

test('normalises addresses', () => {
  assert.equal(normaliseUrl('example.com'), 'https://example.com');
  assert.equal(normaliseUrl(' https://a.b/c/ '), 'https://a.b/c');
  assert.equal(normaliseUrl('javascript:alert(1)'), '');
  assert.equal(normaliseUrl('hello'), '');
  assert.equal(normaliseUrl(''), '');
});

test('names pinned sites', () => {
  assert.equal(nameFromUrl('https://en.wikipedia.org/wiki/X'), 'Wikipedia');
  assert.equal(nameFromUrl('https://www.github.com'), 'Github');
  assert.equal(nameFromUrl('https://news.ycombinator.com'), 'News');
});
