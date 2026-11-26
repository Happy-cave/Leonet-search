// Run with: node --test tests/
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseBang, asUrl, resolve } from '../src/search/query.js';

const bangs = {
  gh: { url: 'https://github.com/search?q=%s' },
  w: { url: 'https://en.wikipedia.org/w/index.php?search=%s' },
};
const engine = { url: 'https://duckduckgo.com/?q=%s' };

test('bang at the start or the end', () => {
  assert.deepEqual(parseBang('!gh react hooks', bangs), { bang: 'gh', terms: 'react hooks' });
  assert.deepEqual(parseBang('react hooks !gh', bangs), { bang: 'gh', terms: 'react hooks' });
  assert.equal(parseBang('hello!gh', bangs), null);
  assert.equal(parseBang('!nope x', bangs), null);
});

test('URLs and domains are opened directly', () => {
  assert.equal(asUrl('example.com'), 'https://example.com');
  assert.equal(asUrl('https://a.b/c?d=1'), 'https://a.b/c?d=1');
  assert.equal(asUrl('localhost:8000'), 'http://localhost:8000');
  assert.equal(asUrl('192.168.1.1/admin'), 'http://192.168.1.1/admin');
  assert.equal(asUrl('two words.com'), null);
  assert.equal(asUrl('what is css'), null);
});

test('resolve picks bang, url, then engine', () => {
  assert.equal(resolve('!w Lisbon', { engine, bangs }), 'https://en.wikipedia.org/w/index.php?search=Lisbon');
  assert.equal(resolve('!gh', { engine, bangs }), 'https://github.com');
  assert.equal(resolve('github.com', { engine, bangs }), 'https://github.com');
  assert.equal(resolve('a & b', { engine, bangs }), 'https://duckduckgo.com/?q=a%20%26%20b');
});
