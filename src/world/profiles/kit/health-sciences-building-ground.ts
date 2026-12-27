import type { RoofPart } from '../../appearance/profile.ts';
import {
  bar, BED, BEDS, box, column, course, FRAME, GRANITE, H0, IN, LANDING, NORTH, p3, patch, pier, poly, PORTAL, RAMP, range, sides, SOUTH, STEEL, STEPS, STONE, STRIP, strut, tint, UNDER, WIDE, type Solid,
} from './health-sciences-building-plan.ts';
import { light, text, textLength } from './health-sciences-building-walls.ts';
import { nearOnly } from './near-only.ts';

const PAVING = '#a59f93', TREAD = '#aca597', CURB = '#8f8d88', HEDGE = '#35442b', HEDGE_PALE = '#3e4e30', SOIL = '#5c5443', LEAF = ['#4f6a3a', '#5f7a45', '#6f8650', '#42582f'] as const;
const NAVY = '#1c2f63', BLUE = '#3f9fd2', DEEP = '#2b3a8f', GREEN = '#2f9c7c', PALE = '#e6e8ea';

const panes = (W: typeof NORTH, v0: number, v1: number, n: number, y: number, height: number, t: number, colour: string, seed: number, o: { bar?: number; deep?: number; glass?: string } = {}): RoofPart => ({
  type: 'stripWindows', colour, bar: o.bar ?? 0.06, deep: o.deep ?? 0.09, out: 0.02,
  windows: range(n).map((i) => { const [left, right] = sides(W, v0 + ((v1 - v0) * i) / n, v0 + ((v1 - v0) * (i + 1)) / n, t); return { left, right, y, height, glass: o.glass ?? tint(i + seed, seed % 4) }; }),
});

function front(): RoofPart[] {
  const parts: RoofPart[] = [];
  for (const k of [0, 1, 2, 6, 7, 8, 9, 10, 11]) {
    const a = column(k) + 0.28, b = column(k + 1) - 0.28;
    parts.push(panes(NORTH, a, b, 4, 2, H0 - 2 + 0.01, -0.52, FRAME, k * 3 + 1), course(NORTH, a - 0.02, b + 0.02, 1.74, 2.02, -0.36, 0.3, STONE), course(NORTH, a - 0.02, b + 0.02, 0, 1.76, -0.45, 0.25, GRANITE));
  }
  for (const k of [0, 1, 2, 7, 8, 9, 10, 11, 12]) parts.push(bar(NORTH, Math.max(0.12, column(k) - 0.28), Math.min(82.18, column(k) + 0.28), 0, H0 + 0.02, -IN - 0.05, -0.12, GRANITE));
  return parts;
}

function portal(): RoofPart[] {
  const { s0, s1, head, deep } = PORTAL, W = NORTH, t = -1.62, low = 3.06, mid = 3.42, top = head - 0.18, L = LANDING;
  const frame: RoofPart[] = [
    bar(W, s0 - 0.12, s0 + 0.28, 0, head + 0.05, -deep - 0.1, 0.05, GRANITE), bar(W, s1 - 0.28, s1 + 0.12, 0, head + 0.05, -deep - 0.1, 0.05, GRANITE),
    bar(W, s0 + 0.2, s1 - 0.2, top, head + 0.05, -deep - 0.1, 0.05, GRANITE),
  ];
  const cols = [16, 20].map((i) => bar(W, pier(i) - 0.34, pier(i) + 0.34, 0, top + 0.02, -0.98, -0.13, GRANITE));
  const light4 = (a: number, b: number, y0: number, y1: number, seed: number): RoofPart => panes(W, pier(a), pier(b), b - a, y0, y1 - y0, t, STEEL, seed, { bar: 0.06, deep: 0.1, glass: '#454f52' });
  const w0 = s0 + 0.25, w1 = s1 - 0.25;
  const glass: RoofPart[] = [
    light4(13, 23, mid, top, 0), panes(W, w0, pier(13), 1, mid, top - mid, t, STEEL, 0, { glass: '#454f52' }), panes(W, pier(23), w1, 1, mid, top - mid, t, STEEL, 0, { glass: '#454f52' }),
    light4(13, 17, L, mid - 0.06, 0), panes(W, w0, pier(13), 1, L, mid - 0.06 - L, t, STEEL, 0, { glass: '#454f52' }),
    light4(19, 20, L, mid - 0.06, 0), light4(20, 23, 0.12, mid - 0.06, 0), panes(W, pier(23), w1, 1, 0.12, mid - 0.18, t, STEEL, 0, { glass: '#454f52' }),
    bar(W, pier(20) - 0.1, w1, 0, 0.14, -deep, t + 0.12, GRANITE),
    ...[17, 18].map((i) => panes(W, pier(i) + 0.04, pier(i + 1) - 0.04, 2, L + 0.02, low - L - 0.04, t + 0.03, STEEL, 0, { bar: 0.09, deep: 0.11, glass: '#3b4447' })),
    bar(W, pier(16) + 0.3, pier(20) - 0.3, low, mid - 0.02, -deep, t + 0.2, '#33373a'),
  ];
  const name = 'HEALTH SCIENCES BUILDING', size = 0.15;
  const small: RoofPart[] = [
    bar(W, s0 + 0.29, s1 - 0.29, top - 0.005, top + 0.03, t + 0.1, 0, UNDER),
    ...text(W, pier(18) + textLength(name, size, 0.3) / 2, low + 0.1, size, name, '#c9ccca', { dir: -1, t0: t + 0.18, t1: t + 0.23, bold: 0.18, gap: 0.3 }),
    ...[17, 18].flatMap((i) => [bar(W, pier(i) + 0.16, pier(i) + 0.78, L + 1.02, L + 1.07, t + 0.1, t + 0.19, STEEL), bar(W, pier(i) + 0.92, pier(i) + 1.54, L + 1.02, L + 1.07, t + 0.1, t + 0.19, STEEL), ...[0.76, 0.9].map((u) => bar(W, pier(i) + u, pier(i) + u + 0.045, L + 0.75, L + 1.35, t + 0.1, t + 0.24, '#d3d5d2'))]),
    ...[16, 20].flatMap((i) => text(W, pier(i) + 0.17, L + 2.55, 0.13, '155', '#4a4946', { dir: -1, t0: -0.16, t1: -0.08, bold: 0.2 })),
  ];
  const f0 = t + 0.09, f1 = t + 0.13, nw = pier(14) + 0.06, ne = pier(15) - 0.06, bw = pier(22) + 0.06, be = pier(23) - 0.06;
  const films: RoofPart[] = [
    bar(W, nw, ne, L, mid - 0.06, f0 - 0.1, f1, NAVY), bar(W, nw, ne, mid + 0.03, top - 0.05, f0 - 0.1, f1, NAVY), bar(W, bw, be, 0.14, mid - 0.06, f0 - 0.1, f1, BLUE), bar(W, bw, be, mid + 0.03, top - 0.05, f0 - 0.1, f1, BLUE),
  ];
  const [mw, me] = [pier(14.5), pier(22.5)];
  const words = (v: number, y: number, z: number, w: string, c: string): Solid[] => text(W, v + textLength(w, z) / 2, y, z, w, c, { dir: -1, t0: f1 - 0.02, t1: f1 + 0.05 });
  small.push(
    poly(W, [[bw, 5.0], [be, 4.55], [bw + 0.1, 6.55], [bw, 6.45]], f1 - 0.02, f1 + 0.03, DEEP), poly(W, [[bw, mid + 0.05], [be, mid + 0.05], [be, 4.55], [bw, 5.0]], f1 - 0.02, f1 + 0.03, DEEP), poly(W, [[bw, 0.16], [be, 0.16], [bw, 1.75]], f1 - 0.02, f1 + 0.03, '#8fc9e6'),
    ...words(me, 2.85, 0.18, 'BLOOMBERG', PALE), ...words(me, 2.55, 0.18, 'NURSING', PALE), ...words(mw, 2.62, 0.17, 'DALLA LANA', PALE), ...words(mw, 2.42, 0.085, 'SCHOOL OF PUBLIC HEALTH', PALE), ...words(mw, 3.72, 0.075, 'UNIVERSITY OF TORONTO', PALE),
    ...[4.2, 5.2, 6.2].map((y) => bar(W, nw, ne, y, y + 0.035, f1 - 0.02, f1 + 0.03, '#33497f')), bar(W, mw - 0.02, mw + 0.02, 4.2, top - 0.05, f1 - 0.02, f1 + 0.03, '#33497f'),
  );
  const y0 = 4.35, y1 = top - 0.02, wrap = (i: number, c: string): RoofPart => bar(W, pier(i) - 0.36, pier(i) + 0.36, y0, y1, -1, -0.11, c);
  films.push(wrap(16, NAVY), wrap(20, GREEN));
  small.push(...['THANK', 'YOU', 'PUBLIC', 'HEALTH', 'AND', 'HEALTH', 'SYSTEMS', 'HEROES'].flatMap((w, i) => { const z = Math.max(0.17, Math.min(0.24, 0.72 / textLength(w, 1))); return text(W, pier(16) + 0.3, y1 - 0.36 - i * 0.345, z, w, PALE, { dir: -1, t0: -0.13, t1: -0.06, bold: 0.17, wide: Math.min(0.85, 0.6 / textLength(w, z)) }); }));
  small.push(...upright('NURSING IN ACTION.', pier(20) + 0.11, y1 - 0.18, 0.215, '#e9dc6a'));
  return [...frame, ...cols, ...glass, ...films, ...nearOnly(small)];
}
function upright(words: string, s: number, y: number, size: number, colour: string): Solid[] {
  const flat = text(NORTH, 0, 0, size, words, colour, { dir: 1, t0: -0.13, t1: -0.06, bold: 0.2 });
  const o = p3(0, 0, 0), e = p3(1, 0, 0), ux = e[0] - o[0], uz = e[2] - o[2];
  return flat.map((q) => ({ ...q, corners: q.corners.map(([x, h, z]) => {
    const along = (x - o[0]) * ux + (z - o[2]) * uz, out = [x - o[0] - along * ux, z - o[2] - along * uz] as const, n = p3(s - h, 0, y - along);
    return [n[0] + out[0], n[1], n[2] + out[1]] as const;
  }) }));
}

function steps(): RoofPart[] {
  const { s0, s1, edge, tread } = STEPS, L = LANDING, back = PORTAL.deep - 0.05, r = RAMP, H = 0.92, IRON = '#8e8c86';
  const end = r.s0;
  const parts: RoofPart[] = [
    box(s0, -edge, s1, back, 0, L, TREAD), box(PORTAL.s0 + 0.05, r.d1, s0 + 0.1, back, 0, L - 0.004, PAVING),
    ...[1, 2, 3].map((i) => box(s0, -edge - i * tread, s1, -edge + 0.15, 0, L * (1 - i / 4), TREAD)),
    { type: 'crystal', colour: PAVING, corners: [p3(PORTAL.s0 + 0.1, r.d0, L), p3(PORTAL.s0 + 0.1, r.d1, L), p3(PORTAL.s0 + 0.1, r.d0, -0.1), p3(PORTAL.s0 + 0.1, r.d1, -0.1), p3(end, r.d0, 0.015), p3(end, r.d1, 0.015), p3(end, r.d0, -0.1), p3(end, r.d1, -0.1)] },
  ];
  const rail = (a: readonly [number, number, number], b: readonly [number, number, number], gap = 0.16): RoofPart[] => {
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(l / gap)), q = (f: number): readonly [number, number, number] => [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, a[2] + (b[2] - a[2]) * f];
    return [
      strut([a[0], a[1], a[2] + H], [b[0], b[1], b[2] + H], 0.045, IRON),
      ...nearOnly([strut([a[0], a[1], a[2] + 0.12], [b[0], b[1], b[2] + 0.12], 0.03, IRON), ...range(n + 1).map((i) => { const p = q(i / n), post = i === 0 || i === n; return strut([p[0], p[1], p[2] + (post ? 0 : 0.12)], [p[0], p[1], p[2] + H], post ? 0.045 : 0.018, IRON); })]),
    ];
  };
  const foot = -edge - 3 * tread - 0.12;
  for (const s of [s0 + 0.12, 28.65, 32.85, s1 - 0.12]) parts.push(...rail([s, -edge + 0.3, L], [s, foot, 0.04], 0.2));
  parts.push(...rail([s0, r.d1 + 0.09, L], [PORTAL.s0 + 0.1, r.d1 + 0.09, L]), ...rail([PORTAL.s0 + 0.1, r.d1 + 0.09, L], [end, r.d1 + 0.09, 0]), ...rail([PORTAL.s0 - 0.1, r.d0 - 0.09, L], [end, r.d0 - 0.09, 0]), ...rail([s1 - 0.09, -edge + 0.35, L], [s1 - 0.09, 1.45, L]));
  parts.push(strut([23.6, -2.45, 0], [23.6, -2.45, 7.1], 0.09, WHITEPOLE), box(23.4, -2.66, 23.8, -2.24, 0, 0.12, CURB));
  parts.push(...nearOnly([box(22.85, -2.47, 23.55, -2.43, 4.7, 6.7, '#d2743a'), strut([22.8, -2.45, 6.7], [23.6, -2.45, 6.7], 0.03, STEEL)]));
  const S = { a: 18.2, b: 19.35, d: -3.4 };
  parts.push(box(S.a, S.d - 0.05, S.b, S.d + 0.05, 0.42, 1.95, NAVY), strut([S.a - 0.07, S.d, 0.3], [S.a - 0.07, S.d, 1.85], 0.07, '#33363c'), strut([S.b + 0.07, S.d, 0.3], [S.b + 0.07, S.d, 1.85], 0.07, '#33363c'));
  const T = -S.d + 0.05, say = (y: number, z: number, w: string): Solid[] => text(NORTH, S.b - 0.1, y, z, w, PALE, { dir: -1, t0: T - 0.04, t1: T + 0.02, bold: 0.2 });
  parts.push(...nearOnly([...say(1.68, 0.15, '155'), ...say(1.36, 0.075, 'HEALTH SCIENCES'), ...say(1.24, 0.075, 'BUILDING'), ...say(1.02, 0.06, 'DALLA LANA'), ...say(0.92, 0.06, 'PUBLIC HEALTH'), ...say(0.76, 0.06, 'BLOOMBERG NURSING')]));
  return parts;
}
const WHITEPOLE = '#d9d9d4';

function planting(): RoofPart[] {
  const parts: RoofPart[] = [], small: RoofPart[] = [], w = 0.16;
  const tuft = (s: number, d: number, y: number, r: number, h: number, c: string, lean = 0): Solid => ({ type: 'crystal', colour: c, corners: [...[0, 1, 2, 3, 4].map((i) => p3(s + r * Math.cos(i * 1.257 + r * 40), d + r * Math.sin(i * 1.257 + r * 40), y)), ...[0, 1, 2].map((i) => p3(s + lean + r * 0.62 * Math.cos(i * 2.094 + r * 25), d + r * 0.62 * Math.sin(i * 2.094 + r * 25), y + h * (0.8 + i * 0.12)))] });
  for (const [k, [a, b]] of BEDS.entries()) {
    const d0 = -BED.front, d1 = -BED.back - 0.35, y = BED.top;
    parts.push(box(a, d0, b, d0 + w, 0, y, CURB), box(a, d0 + w, a + w, d1, 0, y, CURB), box(b - w, d0 + w, b, d1, 0, y, CURB), box(a + w - 0.02, d0 + w - 0.02, b - w + 0.02, d1, 0, y - 0.07, SOIL));
    for (const i of range(33)) {
      const c = i % 11, r = Math.floor(i / 11), s = a + 0.5 + c * ((b - a - 1) / 10) + ((i * 7) % 3) * 0.06 - 0.06, d = d0 + 0.5 + r * 0.66 + ((i * 5 + k) % 4) * 0.08, l = 0.27 + ((i * 7 + k) % 3) * 0.05, h = 0.15 + ((i * 3 + k) % 4) * 0.035;
      for (const j of range(5)) { const q = j * 1.257 + i, x = Math.cos(q), z = Math.sin(q), w = l * 0.4; small.push({ type: 'crystal', colour: LEAF[(i * 5 + k + j % 2) % 4]!, corners: [p3(s, d, y - 0.06), p3(s + x * l * 0.55 - z * w, d + z * l * 0.55 + x * w, y + h), p3(s + x * l * 0.55 + z * w, d + z * l * 0.55 - x * w, y + h), p3(s + x * l, d + z * l, y + h * 0.55)] }); }
    }
  }
  const hedge = (s0: number, s1: number, d0: number, d1: number, h: number): void => {
    parts.push({ type: 'crystal', colour: HEDGE, corners: [...[[s0, d0], [s1, d0], [s1, d1], [s0, d1]].map(([s, d]) => p3(s!, d!, 0)), ...[[s0 + 0.05, d0 + 0.05], [s1 - 0.05, d0 + 0.05], [s1 - 0.05, d1 - 0.05], [s0 + 0.05, d1 - 0.05]].map(([s, d]) => p3(s!, d!, h))] });
    const n = Math.round((s1 - s0) / 0.42);
    for (const i of range(n)) { const s = s0 + 0.22 + i * ((s1 - s0 - 0.44) / Math.max(1, n - 1)); small.push(tuft(s, (d0 + d1) / 2 + ((i * 3) % 5 - 2) * 0.09, h - 0.06, 0.2, 0.12 + (i % 3) * 0.02, i % 2 ? HEDGE_PALE : HEDGE), { type: 'crystal', colour: i % 3 ? '#3b4a2e' : '#2f3d27', corners: [p3(s - 0.17, d0 + 0.05, 0.3 + ((i * 7) % 5) * 0.17), p3(s + 0.17, d0 + 0.05, 0.34 + ((i * 7) % 5) * 0.17), p3(s, d0 + 0.05, 0.62 + ((i * 7) % 5) * 0.17), p3(s, d0 - 0.005, 0.45 + ((i * 7) % 5) * 0.17)] }); }
  };
  hedge(0.6, RAMP.s0 - 1.7, -1.9, -0.75, 1.38); hedge(RAMP.s0 - 0.1, PORTAL.s0 - 0.35, -0.62, -0.02, 1.38); hedge(PORTAL.s1 + 0.5, 81.7, -1.9, -0.75, 1.38);
  const { d0, d1, out } = STRIP;
  parts.push(box(-out, d0, -out + 0.14, d1, 0, 0.2, '#a7a49c'), box(-out + 0.1, d0, 0.02, d1, 0, 0.14, '#55493a'));
  for (const i of range(64)) { const d = d0 + 0.3 + i * ((d1 - d0 - 0.6) / 63), s = -0.3 - ((i * 5) % 4) * 0.22, h = 0.7 + ((i * 7) % 5) * 0.1; for (const j of range(5)) { const q = (i * 2.1 + j * 1.257) % 6.28; small.push(strut([s, d, 0.1], [s + Math.cos(q) * 0.2, d + Math.sin(q) * 0.24, h - (j % 3) * 0.12], 0.03, j % 3 ? '#74443a' : '#8d6350')); } }
  for (const i of range(9)) { const d = d0 + 2 + i * 2.35, s = -0.32, g = '#7d7468', fork = 0.75 + (i % 3) * 0.15; small.push(strut([s, d, 0.1], [s, d + 0.05, fork], 0.06, g)); for (const j of range(5)) { const q = (j - 2) * 0.42, l = 1.15 + ((i + j) % 3) * 0.3; small.push(strut([s, d + 0.05, fork], [s - 0.06 + (j % 2) * 0.12, d + 0.05 + Math.sin(q) * l, fork + Math.cos(q) * l], 0.035, g), strut([s - 0.03 + (j % 2) * 0.06, d + 0.05 + Math.sin(q) * l * 0.6, fork + Math.cos(q) * l * 0.6], [s, d + 0.05 + Math.sin(q + 0.5) * l * 0.95, fork + Math.cos(q + 0.3) * l * 0.9], 0.03, g)); } }
  return [...parts, ...nearOnly(small)];
}

const BRICK = '#7d7370', MORTAR = '#a29b97', CREAM = '#cbc9b8', PANEL = '#939088', PANEL_JOINT = '#aeaba2';
type Low = 'brick' | 'louvre' | 'garage' | 'ribbon' | 'glass' | 'yard';
const DRIVE: readonly Low[] = ['yard', 'garage', 'louvre', 'ribbon', 'glass', 'garage', 'brick', 'garage', 'louvre', 'brick', 'garage', 'louvre'];
function drive(): RoofPart[] {
  const W = SOUTH, lo = 2.15, hi = 2.92, parts: RoofPart[] = [], small: RoofPart[] = [], t = -0.5;
  for (const k of range(13)) parts.push(bar(W, Math.max(0.12, column(k) - 0.28), Math.min(82.18, column(k) + 0.28), 0, H0 + 0.02, -IN - 0.05, -0.1, GRANITE));
  const wall = (a: number, b: number, y0: number, y1: number): RoofPart => course(W, a, b, y0, y1, t, 0.2, BRICK, MORTAR);
  const door = (a: number, b: number): RoofPart[] => [bar(W, a, b, 0.02, lo - 0.02, t - 0.1, t + 0.06, CREAM), ...nearOnly([bar(W, a + 0.05, a + 0.07, 0.05, lo - 0.1, t, t + 0.08, '#8f8d80'), bar(W, b - 0.18, b - 0.12, 0.95, 1.15, t, t + 0.12, '#55565a'), bar(W, a + 0.32, a + 0.55, 1.35, 1.65, t, t + 0.075, '#eceae2')])];
  for (const [k, kind] of DRIVE.entries()) {
    const a = column(k) + 0.28, b = column(k + 1) - 0.28, w = b - a;
    parts.push(panes(W, a, b, 4, hi, H0 - hi + 0.01, t, FRAME, k * 5 + 2), course(W, a - 0.02, b + 0.02, lo, hi + 0.02, -0.3, 0.34, PANEL));
    parts.push({ type: 'scoreLines', faces: [patch(W, a, b, lo, hi, -0.3)], dir: 'ribs', pitch: w / 8, width: 0.02, colour: PANEL_JOINT, out: 0.015 }, { type: 'scoreLines', faces: [patch(W, a, b, 2.45, 2.6, -0.3)], dir: 'courses', pitch: 99, start: 2.53, width: 0.02, colour: PANEL_JOINT, out: 0.015 });
    if (kind === 'garage') {
      const pad = k === 1 ? 1.25 : 0.25, far = k === 1 ? b - 0.75 : k === 10 ? b - 0.2 : b - 1.5, g0 = k === 10 ? a + 1.75 : a + pad;
      parts.push(bar(W, a, g0, 0, lo, t - 0.1, t + 0.12, CREAM), bar(W, far, b, 0, lo, t - 0.1, t + 0.12, CREAM), bar(W, g0, far, 0.02, lo, t - 0.12, t - 0.02, '#474b50'), bar(W, g0 - 0.02, far + 0.02, lo - 0.09, lo, t - 0.1, t + 0.1, CREAM));
      const n = 3, gw = far - g0;
      small.push(...range(n).map((i) => bar(W, g0 + ((i + 0.12) * gw) / n, g0 + ((i + 0.88) * gw) / n, 1.42, 1.72, t - 0.04, t + 0.005, '#2a2f31')), ...[0.45, 0.88, 1.3, 1.82].map((y) => bar(W, g0, far, y, y + 0.025, t - 0.04, t + 0.0, '#2f3236')));
      if (k === 1) small.push(...door(a + 0.15, a + 1.05)); if (k === 10) small.push(bar(W, a + 0.5, a + 0.52, 0.02, 1.95, t, t + 0.14, '#8f8d80'), bar(W, a + 1.42, a + 1.44, 0.02, 1.95, t, t + 0.14, '#8f8d80'), bar(W, a + 1.25, a + 1.31, 0.95, 1.12, t, t + 0.17, '#55565a'), bar(W, a + 0.7, a + 1.2, 1.2, 1.7, t, t + 0.135, '#eceae2'));
      small.push(...light(W, a + w * 0.3, 2.6), ...light(W, a + w * 0.72, 2.6));
    } else {
      if (kind === 'ribbon' || kind === 'glass') {
        const g = kind === 'ribbon' ? b - 1.55 : b;
        parts.push(wall(a - 0.02, g, 0, 0.62), panes(W, a, g, kind === 'ribbon' ? 6 : 8, 0.68, lo - 0.68, t - 0.03, FRAME, k + 4), bar(W, a, g, 0.6, 0.69, t - 0.1, t + 0.08, STONE));
        if (kind === 'ribbon') parts.push(bar(W, g, g + 0.6, 0, lo, t - 0.1, t - 0.02, '#8b8c88'), ...door(g + 0.58, g + 1.5));
      } else {
        const d = k === 2 ? 'e' : k === 9 ? 'w' : '';
        parts.push(wall(d === 'w' ? a + 1.02 : a - 0.02, d === 'e' ? b - 1.02 : b + 0.02, 0, lo + 0.02));
        if (d) parts.push(...(d === 'e' ? door(b - 1.0, b - 0.04) : door(a + 0.04, a + 1.0)));
      }
      if (kind === 'louvre') { const c = k === 11 ? a + w * 0.68 : a + w * (k === 8 ? 0.3 : 0.45), h = k === 11 ? 1.0 : 0.6, y1 = lo - 0.06, y0 = y1 - (k === 11 ? 0.75 : 0.4); parts.push(bar(W, c - h, c + h, y0, y1, t - 0.05, t + 0.03, '#26282a')); small.push(...range(5).map((i) => bar(W, c - h, c + h, y0 + ((i + 0.5) * (y1 - y0)) / 5, y0 + ((i + 0.5) * (y1 - y0)) / 5 + 0.025, t, t + 0.06, '#5a5c5c'))); }
      if (kind === 'yard') parts.push(bar(W, a + 1.2, a + 2.6, 1.0, 1.75, t - 0.05, t + 0.03, '#2a2d30'));
      if (kind === 'brick') small.push(bar(W, a + 2.6, a + 3.3, 1.35, 1.8, t, t + 0.03, '#d8d9d6'));
      small.push(...light(W, k % 2 ? b - 0.5 : a + 0.6, 2.62));
    }
  }
  for (const k of [2, 3, 5, 7, 8, 10, 11]) parts.push(strut([column(k) + 0.5, WIDE + 0.95, 0], [column(k) + 0.5, WIDE + 0.95, 1.05], 0.13, '#d9b23c'));
  return [...parts, ...nearOnly(small)];
}

export const ground = (): RoofPart[] => [...front(), ...portal(), ...steps(), ...planting(), ...drive()];

