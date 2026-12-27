// LynkEmail (owner, 2026-12-27): the one product whose name is drawn into its logo, and its app files.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { ROOT, build, loadConfig } from '../scripts/build.mjs';
import { checkLynkEmail, loadLynkEmail, tileSvg } from '../scripts/lynkemail.mjs';

const { manifest, themes } = loadConfig(ROOT);
const out = mkdtempSync(join(tmpdir(), 'lynkemail-'));
build({ root: ROOT, outDir: out });
const read = (f) => readFileSync(join(out, f), 'utf8');

test('LynkEmail follows its gates', () => {
  assert.deepEqual(checkLynkEmail(ROOT, manifest, themes), []);
});

test('no other product may have its name drawn into an image', () => {
  const other = { ...manifest, assets: [...manifest.assets, { id: 'x-logo', accessibleName: 'LynkChat' }] };
  assert.ok(checkLynkEmail(ROOT, other, themes).some((p) => p.includes('only LynkEmail')));
});

test('Email is as heavy as Lynk: the last letter is as wide as the k is thick', () => {
  const [ink, accent] = [...read('svg/lynkomni-lynkemail-wordmark-light.svg').matchAll(/ d="([^"]+)"/g)].map((m) => m[1]);
  const xs = (d) => [...d.matchAll(/(-?[\d.]+) (-?[\d.]+)/g)].map((m) => Number(m[1]));
  const l = xs(accent.split('M').filter(Boolean).at(-1));
  const thick = Math.max(...l) - Math.min(...l);
  assert.ok(Math.abs(thick - 230 * (175 / 600)) < 0.1, `l is ${thick} wide`);
  assert.ok(ink.length > 0);
});

test('Android names hold no hyphens, and every app picture resolves', () => {
  const brand = JSON.parse(read('brand.json'));
  for (const id of ['lynkemail-logo', 'lynkemail-wordmark']) for (const v of Object.values(brand.assets[id].variants)) assert.match(v.android, /^[a-z0-9_]+$/);
  const icon = JSON.parse(read('lynkemail/ios/LynkEmail.xcassets/AppIcon.appiconset/Contents.json'));
  const listed = loadLynkEmail(ROOT).rasters.map((r) => r.out);
  for (const i of icon.images) assert.ok(listed.includes(`ios/LynkEmail.xcassets/AppIcon.appiconset/${i.filename}`));
  assert.match(read('lynkemail/android/res/mipmap-anydpi-v26/ic_launcher.xml'), /ic_launcher_monochrome/);
});

test('alert icons are one flat colour and the sender picture follows the BIMI rules', () => {
  const m = loadLynkEmail(ROOT);
  const badge = tileSvg(ROOT, m.rasters.find((r) => r.out === 'web/notification-badge-96.png'), m, themes);
  assert.deepEqual([...new Set([...badge.matchAll(/fill="(#[^"]+)"/g)].map((x) => x[1]))], ['#FFFFFF']);
  const bimi = read('lynkemail/email/sender-logo.svg');
  assert.match(bimi, /baseProfile="tiny-ps"/);
  assert.match(bimi, /<title>LynkEmail<\/title>/);
  assert.doesNotMatch(bimi, /<(script|image|style|a|use)\b|href/);
  assert.ok(Buffer.byteLength(bimi) < 32000);
});
