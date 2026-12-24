import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { ROOT } from '../scripts/build.mjs';
import { loadPictures, checkPictures, assistantSvg, supportSvg, emblemArc, emblemPaths, spark, pictureSafetyProblems } from '../scripts/pictures.mjs';

const m = loadPictures(ROOT);

test('the profile pictures pass their gates', () => {
  assert.deepEqual(checkPictures(ROOT), []);
});

test('the LynkAssist arc is the emblem own arc, unchanged', () => {
  const accent = emblemPaths(ROOT, 'src/logos/lynkomni-emblem-light.svg')[1].d;
  assert.ok(accent.endsWith(emblemArc(ROOT)));
  assert.ok(emblemArc(ROOT).startsWith('M 579 265.9'));
  for (const small of [false, true]) assert.ok(assistantSvg(ROOT, m, small).includes(`d="${emblemArc(ROOT)}"`));
});

test('the bar runs from the centre dot to the lower dot of the locked emblem', () => {
  const g = JSON.parse(readFileSync(join(ROOT, 'brand/manifest.v1.json'), 'utf8')).geometry;
  assert.ok(Math.abs(m.assistant.hub[0] - g.hub.cx) < 0.5 && Math.abs(m.assistant.hub[1] - g.hub.cy) < 0.5);
  assert.ok(Math.abs(m.assistant.lowerDot.c[0] - g.lowerDot.cx) < 0.5 && Math.abs(m.assistant.lowerDot.c[1] - g.lowerDot.cy) < 0.5);
  assert.equal(m.assistant.lowerDot.r, g.lowerDot.r);
});

test('the spark matches the approved drawing', () => {
  assert.equal(spark([758, 576], 268, 61.64), 'M758 308 Q819.64 514.36 1026 576 Q819.64 637.64 758 844 Q696.36 637.64 490 576 Q696.36 514.36 758 308Z');
  assert.equal(spark([758, 576], 290, 66.7), 'M758 286 Q824.7 509.3 1048 576 Q824.7 642.7 758 866 Q691.3 642.7 468 576 Q691.3 509.3 758 286Z');
  assert.equal(spark([20, 24], 5, 1.2), 'M20 19 Q21.2 22.8 25 24 Q21.2 25.2 20 29 Q18.8 25.2 15 24 Q18.8 22.8 20 19Z');
});

test('the small LynkAssist picture leaves out the nodes, their lines and the small sparks', () => {
  const full = assistantSvg(ROOT, m, false);
  const small = assistantSvg(ROOT, m, true);
  assert.equal((full.match(/<circle/g) || []).length, 4);
  assert.equal((small.match(/<circle/g) || []).length, 2);
  assert.equal((full.match(/<line/g) || []).length, 4);
  assert.equal((small.match(/<line/g) || []).length, 1);
  assert.ok(!small.includes(m.assistant.soft));
});

test('the LynkSupport pictures hold the emblem itself, each theme its own', () => {
  for (const theme of ['light', 'dark']) {
    const [ink, accent] = emblemPaths(ROOT, `src/logos/lynkomni-emblem-${theme}.svg`);
    const svg = supportSvg(ROOT, m, theme, false);
    assert.ok(svg.includes(`d="${ink.d}"`) && svg.includes(`d="${accent.d}"`));
    assert.ok(svg.includes(`fill="${m.support.discs[theme]}"`));
    assert.ok(svg.includes('aria-label="LynkSupport"'));
  }
  assert.ok(supportSvg(ROOT, m, 'dark', false).includes('fill="#FFFFFF"'));
  assert.ok(supportSvg(ROOT, m, 'light', false).includes('fill="#18181B"'));
});

test('no picture has a name, a face or anything unsafe inside', () => {
  assert.deepEqual(pictureSafetyProblems(assistantSvg(ROOT, m, false)), []);
  assert.ok(pictureSafetyProblems('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><text>LynkAssist</text></svg>').length > 0);
  assert.ok(pictureSafetyProblems('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><circle cx="1" cy="1" r="1" fill="url(https://x.example/a)"/></svg>').length > 0);
});
