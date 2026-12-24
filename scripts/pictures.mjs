// Profile pictures: LynkAssist (Neural Link) and LynkSupport (the emblem on a disc).
// Manifest: brand/pictures.v1.json. Built from the locked emblem sources, so the emblem is never redrawn here:
// the LynkAssist arc is the emblem's own arc path and the LynkSupport pictures hold the emblem's own two paths.
// No dependencies. Deterministic.

import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { parseSvg } from './lib/svg.mjs';
import { contrast } from './lib/color.mjs';

const SVG_NS = 'http://www.w3.org/2000/svg';
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
const n = (x) => String(Math.round(x * 100) / 100);

export function loadPictures(root) {
  return JSON.parse(readFileSync(join(root, 'brand/pictures.v1.json'), 'utf8'));
}

// The emblem's two paths, exactly as the source file holds them: [ink, accent].
export function emblemPaths(root, file) {
  const svg = parseSvg(readFileSync(join(root, file), 'utf8'));
  const paths = svg.children.filter((c) => c.tag === 'path');
  if (paths.length !== 2) throw new Error(`${file}: expected the emblem's two paths`);
  return paths.map((p) => ({ fill: p.attrs.fill, d: p.attrs.d.trim() }));
}

// The arc is the second closed part of the emblem's violet path.
export function emblemArc(root) {
  const accent = emblemPaths(root, 'src/logos/lynkomni-emblem-light.svg')[1].d;
  const parts = accent.split(/\sZ\s*(?=M)/);
  if (parts.length !== 2) throw new Error('emblem accent path: expected the bar part and the arc part');
  return parts[1].trim().endsWith('Z') ? parts[1].trim() : parts[1].trim() + ' Z';
}

// A four-point spark: points reach `reach` from the centre, sides curve through control points `control` away.
export function spark([cx, cy], reach, control) {
  const p = (x, y) => `${n(cx + x)} ${n(cy + y)}`;
  const k = control;
  return `M${p(0, -reach)} Q${p(k, -k)} ${p(reach, 0)} Q${p(k, k)} ${p(0, reach)} Q${p(-k, k)} ${p(-reach, 0)} Q${p(-k, -k)} ${p(0, -reach)}Z`;
}

const head = (label) => `<svg xmlns="${SVG_NS}" viewBox="0 0 100 100" role="img" aria-label="${esc(label)}" focusable="false">`;

export function assistantSvg(root, m, small) {
  const a = m.assistant;
  const v = small ? a.small : a.full;
  const id = small ? 'lynk-assist-disc-small' : 'lynk-assist-disc';
  const [hx, hy] = a.hub;
  const [dx, dy] = a.lowerDot.c;
  let inner = '';
  if (!small) {
    const [n1, n2] = v.nodes;
    const line = (p, q) => `<line x1="${p[0]}" y1="${p[1]}" x2="${q[0]}" y2="${q[1]}" stroke="${a.soft}" stroke-width="${v.nodeLine}" stroke-linecap="round"/>`;
    inner += line(a.hub, n1.c) + line(n1.c, n2.c) + line(n2.c, a.lowerDot.c);
    inner += v.nodes.map((nd) => `<circle cx="${nd.c[0]}" cy="${nd.c[1]}" r="${nd.r}" fill="${a.white}"/>`).join('');
  }
  inner += `<path fill="${a.white}" d="${emblemArc(root)}"/>`;
  inner += `<line x1="${hx}" y1="${hy}" x2="${dx}" y2="${dy}" stroke="${a.white}" stroke-width="${a.bar}"/>`;
  inner += `<circle cx="${dx}" cy="${dy}" r="${a.lowerDot.r}" fill="${a.white}"/>`;
  inner += `<path fill="${a.white}" d="${spark(a.hub, v.spark.reach, v.spark.control)}"/>`;
  const extra = small ? '' : v.smallSparks.map((s) => `<path fill="${a.white}" d="${spark(s.c, s.reach, s.control)}"/>`).join('');
  const d = a.disc;
  return (
    head(a.accessibleName) +
    `<defs><radialGradient id="${id}" gradientUnits="userSpaceOnUse" cx="${d.cx}" cy="${d.cy}" r="${d.r}"><stop offset="0" stop-color="${d.from}"/><stop offset="1" stop-color="${d.to}"/></radialGradient></defs>` +
    `<circle cx="50" cy="50" r="50" fill="url(#${id})"/>` +
    `<g transform="translate(${v.place.tx} ${v.place.ty}) scale(${v.place.scale})">${inner}</g>${extra}</svg>\n`
  );
}

export function supportSvg(root, m, theme, small) {
  const s = m.support;
  const [ink, accent] = emblemPaths(root, `src/logos/lynkomni-emblem-${small ? 'small-' : ''}${theme}.svg`);
  return (
    head(s.accessibleName) +
    `<circle cx="50" cy="50" r="50" fill="${s.discs[theme]}"/>` +
    `<g transform="translate(${s.place.tx} ${s.place.ty}) scale(${s.place.scale})">` +
    `<path fill="${ink.fill.toUpperCase()}" fill-rule="evenodd" d="${ink.d}"/><path fill="${accent.fill.toUpperCase()}" fill-rule="evenodd" d="${accent.d}"/></g></svg>\n`
  );
}

/** Adds the picture files to the build and returns the brand.json entry. */
export function addPictureFiles(root, files) {
  const m = loadPictures(root);
  const out = {
    sizesPx: m.sizesPx,
    smallAtOrBelowPx: m.smallAtOrBelowPx,
    fullFromPx: m.fullFromPx,
    assistant: { accessibleName: m.assistant.accessibleName, name: m.assistant.name, svg: 'svg/lynkomni-picture-assistant.svg', small: 'svg/lynkomni-picture-assistant-small.svg' },
    support: { accessibleName: m.support.accessibleName, clearSpaceException: m.support.clearSpaceException, variants: {}, small: {} },
  };
  files.set(out.assistant.svg, assistantSvg(root, m, false));
  files.set(out.assistant.small, assistantSvg(root, m, true));
  for (const theme of ['light', 'dark']) {
    out.support.variants[theme] = `svg/lynkomni-picture-support-${theme}.svg`;
    out.support.small[theme] = `svg/lynkomni-picture-support-small-${theme}.svg`;
    files.set(out.support.variants[theme], supportSvg(root, m, theme, false));
    files.set(out.support.small[theme], supportSvg(root, m, theme, true));
  }
  return out;
}

const ALLOWED = {
  svg: ['xmlns', 'viewBox', 'role', 'aria-label', 'focusable'],
  defs: [],
  radialGradient: ['id', 'gradientUnits', 'cx', 'cy', 'r'],
  stop: ['offset', 'stop-color'],
  circle: ['cx', 'cy', 'r', 'fill'],
  line: ['x1', 'y1', 'x2', 'y2', 'stroke', 'stroke-width', 'stroke-linecap'],
  path: ['fill', 'fill-rule', 'd'],
  g: ['transform'],
};

/** Safe-picture gate: only the plain shapes above, and the only reference is the picture's own gradient. */
export function pictureSafetyProblems(text) {
  const bad = [];
  if (/<script|<foreignObject|<image|<text|<use|<style|<!DOCTYPE|<!ENTITY|javascript:|data:|\son[a-z]+\s*=|href\s*=/i.test(text)) bad.push('forbidden markup');
  for (const u of text.matchAll(/url\(([^)]*)\)/g)) if (!/^#lynk-assist-disc(-small)?$/.test(u[1])) bad.push(`reference ${u[1]} is not allowed`);
  let svg;
  try { svg = parseSvg(text); } catch (e) { return [...bad, `cannot be read: ${e.message}`]; }
  const walk = (node) => {
    if (!(node.tag in ALLOWED)) bad.push(`element <${node.tag}> is not allowed`);
    else for (const k of Object.keys(node.attrs)) if (!ALLOWED[node.tag].includes(k)) bad.push(`<${node.tag}> attribute "${k}" is not allowed`);
    node.children.forEach(walk);
  };
  walk(svg);
  return bad;
}

/** Source gates: returns a list of problems; empty means the pictures follow the approved design. */
export function checkPictures(root) {
  const bad = [];
  let m;
  try { m = loadPictures(root); } catch (e) { return [`pictures: ${e.message}`]; }
  const s = m.support;
  // The emblem fills 80% of the circle, centred by its smallest enclosing circle.
  const scale = s.radiusOnDisc / s.enclosingCircle.r;
  if (Math.abs(scale - s.place.scale) > 0.00002) bad.push(`support: scale ${s.place.scale} does not put the enclosing circle at radius ${s.radiusOnDisc}`);
  if (Math.abs(50 - s.enclosingCircle.c[0] * s.place.scale - s.place.tx) > 0.02 || Math.abs(50 - s.enclosingCircle.c[1] * s.place.scale - s.place.ty) > 0.02) bad.push('support: the emblem is not centred by its enclosing circle');
  if (s.radiusOnDisc !== 40) bad.push('support: the emblem must fill 80% of the circle');
  for (const theme of ['light', 'dark']) {
    const [ink, accent] = emblemPaths(root, `src/logos/lynkomni-emblem-${theme}.svg`);
    for (const [role, p] of [['ink', ink], ['accent', accent]]) {
      const c = contrast(p.fill, s.discs[theme]);
      if (c < s.minAccentContrast) bad.push(`support ${theme}: ${role} ${p.fill} on ${s.discs[theme]} is ${c.toFixed(2)}:1, needs ${s.minAccentContrast}:1`);
    }
  }
  const a = m.assistant;
  if (m.smallAtOrBelowPx >= m.fullFromPx) bad.push('the small version must stop below where the full one starts');
  if (new Set(Object.values(m.sizesPx)).size !== 3) bad.push('three places, three sizes');
  for (const colour of [a.white]) for (const disc of [a.disc.from, a.disc.to]) {
    if (contrast(colour, disc) < 3) bad.push(`assistant: ${colour} on ${disc} is under 3:1`);
  }
  for (const [name, text, budget] of [
    ['assistant', assistantSvg(root, m, false), a.sizeBudgetBytes], ['assistant-small', assistantSvg(root, m, true), a.sizeBudgetBytes],
    ...['light', 'dark'].flatMap((t) => [[`support-${t}`, supportSvg(root, m, t, false), s.sizeBudgetBytes], [`support-small-${t}`, supportSvg(root, m, t, true), s.sizeBudgetBytes]]),
  ]) {
    for (const p of pictureSafetyProblems(text)) bad.push(`${name}: ${p}`);
    if (Buffer.byteLength(text) > budget) bad.push(`${name}: ${Buffer.byteLength(text)} bytes, over the ${budget} byte budget`);
  }
  return bad;
}
