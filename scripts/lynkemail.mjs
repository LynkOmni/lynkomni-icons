// LynkEmail app files: launcher and alert icons, opening screens, email pictures, share images (dist/lynkemail/).
// Manifest: brand/lynkemail.v1.json. The emblem is the locked LynkOmni emblem and the logo is the LynkEmail logo from
// src/logos; nothing is redrawn here.
// No dependencies. Deterministic. The PNG and ICO files are made by scripts/raster.mjs.

import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { parseSvg, walk, viewBoxOf, normHex, compactPath } from './lib/svg.mjs';

const SVG_NS = 'http://www.w3.org/2000/svg';
const NS = 'xmlns:android="http://schemas.android.com/apk/res/android"';
const XML = '<?xml version="1.0" encoding="utf-8"?>\n';
const n = (x) => String(Math.round(x * 1000) / 1000);
const json = (o) => JSON.stringify(o, null, 2) + '\n';
const info = { author: 'xcode', version: 1 };
const DARK = [{ appearance: 'luminosity', value: 'dark' }];

export function loadLynkEmail(root) {
  return JSON.parse(readFileSync(join(root, 'brand/lynkemail.v1.json'), 'utf8'));
}

// The ink and accent paths of one source file, exactly as drawn. Every file used here has no moved groups.
export function artOf(root, art, themes) {
  const svg = parseSvg(readFileSync(join(root, `src/logos/lynkomni-${art}-light.svg`), 'utf8'));
  const paths = [];
  walk(svg, (node) => {
    if (node.tag === 'g' && node.attrs.transform && /[1-9]/.test(node.attrs.transform)) throw new Error(`${art}: moved groups are not supported`);
    if (node.tag === 'path') paths.push({ role: normHex(node.attrs.fill) === themes.light.accent ? 'accent' : 'ink', d: compactPath(node.attrs.d) });
  });
  return { vb: viewBoxOf(svg), paths };
}

const colour = (kind, role, themes) => (kind === 'white' ? '#FFFFFF' : themes[kind][role]);

// Where the emblem goes on a square sheet: its smallest enclosing circle, centred, at this radius.
function onCircle(m, sheet, radius) {
  const { c, r } = m.emblem.enclosingCircle;
  const k = radius / r;
  return { k, x: sheet / 2 - c[0] * k, y: sheet / 2 - c[1] * k };
}

function vector(m, art, sheet, at, fill) {
  const paths = art.paths
    .map((p) => `        <path\n            android:fillColor="${fill(p.role).replace('#', '#FF')}"\n            android:fillType="evenOdd"\n            android:pathData="${p.d}" />`)
    .join('\n');
  return `${XML}<vector ${NS}\n    android:width="${sheet}dp"\n    android:height="${sheet}dp"\n    android:viewportWidth="${sheet}"\n    android:viewportHeight="${sheet}">\n    <group\n        android:translateX="${n(at.x)}"\n        android:translateY="${n(at.y)}"\n        android:scaleX="${at.k.toFixed(6)}"\n        android:scaleY="${at.k.toFixed(6)}">\n${paths}\n    </group>\n</vector>\n`;
}

/** One picture on its sheet, as SVG text: used by the raster step. */
export function tileSvg(root, r, m, themes) {
  const art = artOf(root, r.art, themes);
  const isEmblem = r.art.startsWith('emblem');
  const [aw, ah] = isEmblem ? m.emblem.size : [art.vb[2], art.vb[3]];
  let w, h, k, x, y;
  if (r.width) {
    [w, h, k] = [art.vb[2], art.vb[3], 1];
    x = -art.vb[0];
    y = -art.vb[1];
  } else {
    [w, h] = r.size;
    k = Math.min((w * r.fill) / aw, (h * r.fill) / ah);
    const c = isEmblem ? (r.centre === 'circle' ? m.emblem.enclosingCircle.c : [aw / 2, ah / 2]) : [art.vb[0] + aw / 2, art.vb[1] + ah / 2];
    x = w / 2 - c[0] * k;
    y = h / 2 - c[1] * k;
  }
  const bg = r.tile ? `<rect width="${w}" height="${h}" rx="${(r.corner || 0) * w}" fill="${r.tile === 'black' ? '#000000' : m.tiles[r.tile]}"/>` : '';
  const body = art.paths.map((p) => `<path fill="${colour(r.kind, p.role, themes)}" fill-rule="evenodd" d="${p.d}"/>`).join('');
  return `<svg xmlns="${SVG_NS}" viewBox="0 0 ${w} ${h}">${bg}<g transform="translate(${n(x)} ${n(y)}) scale(${k.toFixed(6)})">${body}</g></svg>`;
}

/** Adds the text files (SVG, Android XML, iOS JSON) to the build and returns the brand.json entry. */
export function addLynkEmailFiles(root, files, themes) {
  const m = loadLynkEmail(root);
  const set = (path, text) => files.set(`${m.out}/${path}`, text);
  const emblem = artOf(root, 'emblem', themes);
  const small = artOf(root, 'emblem-small', themes);
  const by = (kind) => (role) => colour(kind, role, themes);

  // Browser tab: the same small emblem the platform uses, following the reader's colour scheme.
  set('web/favicon.svg', files.get('web/favicon.svg'));

  // The picture mail services show beside the sender's name (BIMI: SVG Tiny PS, square, solid background).
  const s = m.senderLogo;
  const at = onCircle(m, s.sheet, s.radius);
  set(
    'email/sender-logo.svg',
    `<svg xmlns="${SVG_NS}" version="1.2" baseProfile="tiny-ps" viewBox="0 0 ${s.sheet} ${s.sheet}"><title>${m.accessibleName}</title><rect width="${s.sheet}" height="${s.sheet}" fill="${m.tiles.light}"/><g transform="translate(${n(at.x)} ${n(at.y)}) scale(${at.k.toFixed(6)})">${emblem.paths.map((p) => `<path fill="${by('light')(p.role)}" fill-rule="evenodd" d="${p.d}"/>`).join('')}</g></svg>\n`,
  );

  // Android: launcher (adaptive, themed), opening screen, alert icon.
  const res = 'android/res/';
  const L = m.launcher;
  const S = m.splash;
  for (const [kind, folder] of [['light', ''], ['dark', '-night']]) {
    set(`${res}drawable${folder}/ic_launcher_foreground.xml`, vector(m, emblem, L.sheet, onCircle(m, L.sheet, L.radius), by(kind)));
    set(`${res}drawable${folder}/ic_splash.xml`, vector(m, emblem, S.sheet, onCircle(m, S.sheet, S.radius), by(kind)));
    set(`${res}values${folder}/lynkemail_app_colors.xml`, `${XML}<resources>\n    <color name="ic_launcher_background">${m.tiles[kind]}</color>\n    <color name="splash_background">${m.tiles[kind]}</color>\n</resources>\n`);
  }
  set(`${res}drawable/ic_launcher_monochrome.xml`, vector(m, emblem, L.sheet, onCircle(m, L.sheet, L.radius), () => '#000000'));
  const N = m.notification;
  const k = N.width / m.emblem.size[0];
  set(`${res}drawable/ic_notification.xml`, vector(m, small, N.sheet, { k, x: (N.sheet - N.width) / 2, y: (N.sheet - m.emblem.size[1] * k) / 2 }, () => '#FFFFFF'));
  for (const name of ['ic_launcher', 'ic_launcher_round']) {
    set(
      `${res}mipmap-anydpi-v26/${name}.xml`,
      `${XML}<adaptive-icon ${NS}>\n    <background android:drawable="@color/ic_launcher_background" />\n    <foreground android:drawable="@drawable/ic_launcher_foreground" />\n    <monochrome android:drawable="@drawable/ic_launcher_monochrome" />\n</adaptive-icon>\n`,
    );
  }

  // iOS: app icon in light, dark and tinted, and the opening screen's background. Pictures inside the app come from LynkOmniBrand.xcassets.
  const cat = 'ios/LynkEmail.xcassets/';
  const base = { idiom: 'universal', platform: 'ios', size: '1024x1024' };
  const srgb = (hex) => ({ 'color-space': 'srgb', components: { alpha: '1.000', red: `0x${hex.slice(1, 3)}`, green: `0x${hex.slice(3, 5)}`, blue: `0x${hex.slice(5, 7)}` } });
  set(`${cat}Contents.json`, json({ info }));
  set(
    `${cat}AppIcon.appiconset/Contents.json`,
    json({
      images: [
        { filename: 'icon-light.png', ...base },
        { appearances: DARK, filename: 'icon-dark.png', ...base },
        { appearances: [{ appearance: 'luminosity', value: 'tinted' }], filename: 'icon-tinted.png', ...base },
      ],
      info,
    }),
  );
  set(`${cat}LaunchBackground.colorset/Contents.json`, json({ colors: [{ color: srgb(m.tiles.light), idiom: 'universal' }, { appearances: DARK, color: srgb(m.tiles.dark), idiom: 'universal' }], info }));

  return { accessibleName: m.accessibleName, folder: m.out, logo: 'lynkemail-logo', wordmark: 'lynkemail-wordmark', emblem: 'emblem' };
}

/** Source gates: returns a list of problems; empty means the app files follow the rules. */
export function checkLynkEmail(root, manifest, themes) {
  const bad = [];
  let m;
  try { m = loadLynkEmail(root); } catch (e) { return [e.message]; }
  // LynkEmail is the only product whose name may be drawn into an image.
  for (const a of manifest.assets) {
    if (a.accessibleName !== 'LynkOmni' && a.accessibleName !== 'LynkEmail') bad.push(`asset ${a.id}: only LynkEmail may have its name drawn into an image`);
    if (a.accessibleName === 'LynkEmail' && !a.exception) bad.push(`asset ${a.id}: must say why its name is drawn into the image`);
  }
  // The LynkEmail logo carries the same emblem as the LynkOmni logo.
  const symbol = (f) => /<g id="symbol"[^>]*>([\s\S]*?)<\/g>/.exec(readFileSync(join(root, f), 'utf8'))?.[1].replace(/\s+/g, ' ').trim();
  for (const t of ['light', 'dark']) if (symbol(`src/logos/lynkomni-lynkemail-logo-${t}.svg`) !== symbol(`src/logos/lynkomni-logo-${t}.svg`)) bad.push(`logo ${t}: the emblem differs from the LynkOmni logo's`);
  // Launcher art stays inside the circle every Android phone shows (66 of 108), and the opening screen's (192 of 288).
  if (m.launcher.radius > 33) bad.push('launcher: the emblem leaves the safe circle');
  if (m.splash.radius > 96) bad.push('splash: the emblem leaves the safe circle');
  const outs = new Set();
  for (const r of m.rasters) {
    if (outs.has(r.out)) bad.push(`${r.out} is listed twice`);
    outs.add(r.out);
    if (r.kind !== 'white' && !themes[r.kind]) bad.push(`${r.out}: unknown kind ${r.kind}`);
    if (r.tile && r.tile !== 'black' && r.tile !== r.kind) bad.push(`${r.out}: ${r.kind} artwork on a ${r.tile} sheet`);
  }
  return bad;
}
