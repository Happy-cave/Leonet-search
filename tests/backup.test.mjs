import { test } from 'node:test';
import assert from 'node:assert/strict';
import { buildBackup, parseBackup } from '../src/settings/backup.js';
import { checkTemplate } from '../src/settings/search-section.js';

test('backup round-trips', () => {
  const data = { 'pref.brand': 'Mine', widgets: { clock: { size: 'm' } }, history: ['a'] };
  const text = JSON.stringify(buildBackup(data, new Date(0)));
  assert.deepEqual(parseBackup(text), data);
});

test('rejects files that are not backups', () => {
  assert.throws(() => parseBackup('nope'), /valid JSON/);
  assert.throws(() => parseBackup('{"app":"other","data":{}}'), /isn’t a Leonet Search backup/);
  assert.throws(() => parseBackup('{"app":"leonet-search","data":[]}'), /isn’t a Leonet Search backup/);
});

test('drops keys with odd characters', () => {
  const out = parseBackup(JSON.stringify({ app: 'leonet-search', data: { ok: 1, '../evil': 2, 'a b': 3 } }));
  assert.deepEqual(out, { ok: 1 });
});

test('search address templates', () => {
  assert.equal(checkTemplate('https://kagi.com/search?q=%s'), null);
  assert.match(checkTemplate('kagi.com/search?q=%s'), /https/);
  assert.match(checkTemplate('https://kagi.com/search'), /%s/);
  assert.match(checkTemplate('javascript:alert(%s)'), /https/);
});
