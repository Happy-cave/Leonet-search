import { test } from 'node:test';
import assert from 'node:assert/strict';
import { findZone } from '../src/widgets/worldclock.js';
import { daysUntil } from '../src/widgets/countdown.js';

test('world clock finds time zones by city', () => {
  assert.equal(findZone('Tokyo'), 'Asia/Tokyo');
  assert.equal(findZone('new york'), 'America/New_York');
  assert.equal(findZone('Los Angeles'), 'America/Los_Angeles');
  assert.equal(findZone('Europe/Paris'), 'Europe/Paris');
  assert.equal(findZone('Atlantis'), null);
});

test('countdown counts calendar days', () => {
  const today = new Date(2026, 10, 26, 22, 0);
  assert.equal(daysUntil('2026-11-27', today), 1);
  assert.equal(daysUntil('2026-11-26', today), 0);
  assert.equal(daysUntil('2026-12-25', today), 29);
  assert.equal(daysUntil('2026-11-20', today), -6);
  assert.equal(daysUntil('nope', today), null);
});

test('DEFAULT_ON matches each widget defaults.enabled', async () => {
  const { widgetIds, DEFAULT_ON, loadWidget } = await import('../src/widgets/registry.js');
  for (const id of widgetIds) {
    const def = await loadWidget(id);
    assert.equal(def.id, id);
    assert.equal(def.defaults.enabled, DEFAULT_ON.has(id), `${id}: defaults.enabled vs DEFAULT_ON`);
  }
});
