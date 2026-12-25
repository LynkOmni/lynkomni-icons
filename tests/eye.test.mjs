import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ROOT } from '../scripts/build.mjs';
import { loadIcons } from '../scripts/icons.mjs';

// The LynkOmni eye (owner, 25 December 2026, EYE): locked, so its lids, its pupil and its 45 degree bar never drift.
test('the LynkOmni eye keeps its locked drawing', () => {
  const { icons } = loadIcons(ROOT);
  const d = (id) => icons.find((i) => i.id === id).d[0];
  assert.ok(d('ui-eye').startsWith('M1.8 11.6C4.3 7.2 7.9 4.9 12 4.9C16.1 4.9 19.7 7.2 22.2 11.6'));
  assert.ok(!d('ui-eye').includes('M4.2 4.2L19.6 19.6'));
  assert.ok(d('ui-eye-bar').includes('M4.2 4.2L19.6 19.6'), 'the bar runs at exactly 45 degrees through the pupil');
  assert.ok(d('ui-eye-bar').includes('M21 20a1 1 0 1 1-2 0'), 'the bar ends in the dot');
});
