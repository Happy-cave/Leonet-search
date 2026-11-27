import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { preloadBlock, currentBlock, startupModules } from '../tools/preload.mjs';

test('index.html preloads every startup module (run: node tools/preload.mjs)', () => {
  const html = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  assert.equal(currentBlock(html), preloadBlock());
});

test('settings and widget editor stay out of the startup bundle', () => {
  const mods = startupModules();
  assert.ok(!mods.includes('src/settings/panel.js'));
  assert.ok(!mods.includes('src/widgets/editor.js'));
});
