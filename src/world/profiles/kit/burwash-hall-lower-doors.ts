import type { FleckFace } from '../../appearance/parts/flecks.ts';
import type { RoofPart } from '../../appearance/profile.ts';
import { PORCH, RAIL, west, type AB, type Side } from './burwash-hall-plan.ts';
import { at3, bar, box, cants, FRAME, hull, IRON, LIME, MORTAR, oriel, quoins, RAILING, range, ring, spandrels, VOID, WALL, WEATHER } from './burwash-hall-walls.ts';
import { nearOnly } from './near-only.ts';
import { face, type Face } from './stonework.ts';

const PORCH_FLOOR = '#8f897e', LEAF = '#7c532e', FLAGS = ['#8c8a84', '#969187', '#83827d', '#9b978d'], SETTS = ['#5d5550', '#6f6a66', '#54504e', '#7b7571'];
const IVY = ['#4c6b2c', '#5b7d34', '#3f5a26', '#69893d'], WOOD = '#6c594a';

export function porch(F: Face, s: number, b: number, floor: number): RoofPart[] {
  const w = 1.28, h = w / 2, spring = 2.2, rise = 0.34, X = 1.02, B = west(PORCH.back, b - PORCH.half, b + PORCH.half), m = B.s(b), top = floor + 1.98;
  return [
    ...[-1, 1].map((d) => bar(F, Math.min(s + d * h, s + d * (PORCH.half + 0.06)), Math.max(s + d * h, s + d * (PORCH.half + 0.06)), 0, 2.64, 0.03, LIME, -0.36)),
    ...spandrels(F, s, w, spring, rise, 2.66, -0.36, 0.03, LIME), ...[-1, 1].map((d) => bar(F, Math.min(s + d * h, s + d * X), Math.max(s + d * h, s + d * X), 0, 2.62, 0.035, LIME)), bar(F, s - X, s + X, 2.6, 2.88, 0.035, LIME),
    box(-4.04, b - PORCH.half - 0.05, PORCH.back + 0.05, b + PORCH.half + 0.05, 0, floor, PORCH_FLOOR), bar(B.F, m - 0.47, m + 0.47, floor, top, 0.07, LEAF), bar(B.F, m - 0.72, m + 0.72, floor, 2.62, 0.03, '#857d71'),
    ...nearOnly([
      box(-4.02, b - PORCH.half, PORCH.back, b + PORCH.half, 2.55, 2.64, '#a39a90'),
      ...range(3).flatMap((k) => { const e = h + 0.05 + k * 0.11, o = 0.08 + k * 0.06, c = k % 2 ? '#aea398' : '#b6aba0'; return [...[-1, 1].map((d) => bar(F, s + d * e - 0.055, s + d * e + 0.055, 0.78, spring, o, c)), ...ring(F, s, w + k * 0.22, spring, rise + k * 0.07, 0.115, 0, o, c)]; }),
      ...[-1, 1].flatMap((d) => [bar(F, s + d * 0.83 - 0.19, s + d * 0.83 + 0.19, 0, 0.72, 0.13, LIME), bar(F, s + d * 0.83 - 0.17, s + d * 0.83 + 0.17, 0.7, 0.8, 0.09, LIME)]),
      bar(F, s - 1.24, s + 1.24, 2.84, 2.97, 0.2, WEATHER), ...[-1, 1].flatMap((d) => [bar(F, s + d * 1.18 - 0.06, s + d * 1.18 + 0.06, 2.42, 2.86, 0.15, WEATHER), bar(F, s + d * 1.24 - 0.12, s + d * 1.24 + 0.12, 2.37, 2.45, 0.17, WEATHER)]),
      ...[-1, 1].map((d) => bar(B.F, m + d * 0.51 - 0.05, m + d * 0.51 + 0.05, floor, top + 0.06, 0.12, LIME)), bar(B.F, m - 0.56, m + 0.56, top, top + 0.1, 0.12, LIME),
      bar(B.F, m + 0.34, m + 0.4, floor + 0.95, floor + 1.15, 0.14, '#9a9a96'), bar(B.F, m - 0.45, m + 0.45, floor, floor + 0.05, 0.1, '#b9b4a8'), bar(B.F, m - 0.16, m + 0.1, floor + 1.35, floor + 1.68, 0.08, '#d7d3c8'),
      box(-3.42, b - 0.12, -3.18, b + 0.12, 2.36, 2.55, '#e2c993'),
    ]),
  ];
}

export function houseOriel(w: Side, at: number): RoofPart[] {
  const F = w.F, s = w.s(at), half = 1.02, front = 0.71, out = 0.68, floor = [4, 4.98] as const, C = cants(F, s, half, front, out, face)[1];
  return [
    bar(F, s - 1.12, s + 1.12, 3.7, 5.36, 0.03, LIME), ...quoins(F, s - 1.12, -1, 3.74, 5.3, 0.02), ...quoins(F, s + 1.12, 1, 3.74, 5.3, 0.02),
    ...oriel(F, s, face, { floor, foot: 2.98, crown: 5.92, half, front, out, rubble: true }), ...cuspedHeads(C, C.length / 2, floor[1], 2, (2 * front - 0.42 - FRAME) / 2),
  ];
}

export function drain(F: Face, s: number, down: number): RoofPart[] {
  const y0 = 9.12, y1 = 8.42;
  return nearOnly([
    F.solid([[s - 0.07, y0 - 0.12], [s + 0.07, y0 - 0.12], [s + 0.12, y0 + 0.06], [s + 0.12, y0 + 0.26], [s - 0.12, y0 + 0.26], [s - 0.12, y0 + 0.06]], 0, 0.24, '#443f42'),
    F.solid([[s, y0 - 0.12], [s, y0], [down, y1 + 0.06], [down, y1 - 0.06]], 0.06, 0.17, '#443f42'),
    bar(F, down - 0.055, down + 0.055, 0.1, y1 + 0.06, 0.19, '#443f42', 0.07), ...[1.6, 3.6, 5.6, 7.6].map((v) => bar(F, down - 0.1, down + 0.1, v, v + 0.07, 0.2, '#443f42')),
  ]);
}

export function fence(pts: readonly AB[]): RoofPart[] {
  const { half, kerb, top } = RAIL, near: RoofPart[] = [], out: RoofPart[] = [];
  for (let i = 0; i + 1 < pts.length; i++) {
    const [p, q] = [pts[i]!, pts[i + 1]!], a0 = Math.min(p[0], q[0]), a1 = Math.max(p[0], q[0]), b0 = Math.min(p[1], q[1]), b1 = Math.max(p[1], q[1]), L = Math.max(a1 - a0, b1 - b0), n = Math.max(1, Math.round(L / 1.75));
    const line = (e: number, y0: number, y1: number, c: string): RoofPart => box(a0 - e, b0 - e, a1 + e, b1 + e, y0, y1, c);
    out.push(line(half, 0, kerb, WEATHER), line(0.03, top - 0.05, top, RAILING));
    near.push(line(0.025, 0.2, 0.25, RAILING), ...range(n + 1).map((k) => { const a = a0 + ((a1 - a0) * k) / n, b = b0 + ((b1 - b0) * k) / n; return box(a - 0.028, b - 0.028, a + 0.028, b + 0.028, kerb, top + 0.05, RAILING); }));
    const quad = (l: AB, r: AB): [number, number, number][] => [at3(...l, 0.24), at3(...r, 0.24), at3(...r, top - 0.04), at3(...l, top - 0.04)] as [number, number, number][];
    const [l, r]: [AB, AB] = [[a0, b0], [a1, b1]];
    out.push({ type: 'scoreLines', faces: [quad(l, r), quad(r, l)], dir: 'ribs', pitch: 0.13, width: 0.022, out: 0.005, colour: RAILING });
  }
  return [...out, ...nearOnly(near)];
}
export const grate = (a0: number, b0: number, a1: number, b1: number): RoofPart[] => nearOnly([box(a0, b0, a1, b1, -0.05, 0.02, '#363f47')]);

export const bench = (b: number): RoofPart[] => {
  const a = -5.42, h = 1, slat = (x: number, y: number, dx: number, dy: number): RoofPart => box(a + x, b - h, a + x + dx, b + h, y, y + dy, WOOD);
  return [slat(-0.55, 0.42, 0.43, 0.035), ...nearOnly([
    ...range(3).map((i) => slat(-0.1 + i * 0.045, 0.52 + i * 0.13, 0.03, 0.1)),
    ...[-0.85, 0, 0.85].flatMap((d) => [box(a - 0.55, b + d - 0.025, a - 0.5, b + d + 0.025, 0, 0.42, IRON), box(a - 0.12, b + d - 0.025, a - 0.06, b + d + 0.025, 0, 0.46, IRON), box(a - 0.53, b + d - 0.025, a - 0.08, b + d + 0.025, 0.36, 0.42, IRON), hull(IRON, ...[-0.025, 0.025].flatMap((e) => [[a - 0.1, b + d + e, 0.42], [a - 0.05, b + d + e, 0.42], [a + 0.05, b + d + e, 0.92], [a, b + d + e, 0.92]] as const))]),
    ...[-0.98, 0.98].map((d) => box(a - 0.55, b + d - 0.02, a - 0.1, b + d + 0.02, 0.62, 0.66, IRON)),
  ])];
};

const hash = (i: number, k: number): number => { const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return x - Math.floor(x); };
export function flags(b0: number, b1: number): RoofPart[] {
  const out: RoofPart[] = [box(-6.62, b0, -5.13, b1, -0.05, 0.015, '#6d6a62')], g = 0.02;
  let i = Math.round(b0 * 10);
  for (let b = b0; b < b1 - 0.2; i++) {
    const e = Math.min(b1, b + 0.55 + hash(i, 1) * 0.6), m = -5.9 + (hash(i, 2) - 0.5) * 0.7;
    for (const [p, q] of [[-6.6, m], [m, -5.14]] as const) out.push(box(p + g, b + g, q - g, e - g, 0, 0.03, FLAGS[Math.floor(hash(i, q) * FLAGS.length)]!));
    b = e;
  }
  for (let b = b0, k = i; b < b1 - 0.1; k++) { const e = Math.min(b1, b + 0.3 + hash(k, 3) * 0.35); for (const [p, q] of [[-7.04, -6.84], [-6.83, -6.63]] as const) out.push(box(p, b, q, e - 0.015, -0.05, 0.03, SETTS[Math.floor(hash(k, p) * SETTS.length)]!)); b = e; }
  return nearOnly(out);
}

export function ivy(w: Side, b0: number, b1: number, y1: number, grown: (b: number, y: number) => boolean, clear: readonly (readonly [b0: number, b1: number, y0: number, y1: number])[]): RoofPart[] {
  const cell = 0.2, row = 0.3, faces: FleckFace[] = [], F = w.F, n = Math.floor((b1 - b0) / cell);
  for (let j = 0; j < y1 / row; j++) {
    const y = (j + 0.5) * row, on = (i: number): boolean => { const b = b0 + (i + 0.5) * cell, d = (hash(Math.floor(i / 2) + b0, j) - 0.5) * 0.8; return i < n && grown(b + d, y + d * 0.7) && !clear.some(([p, q, r, t]) => b > p && b < q && y > r && y < t); };
    for (let i = 0; i < n; i++) {
      if (!on(i)) continue;
      let k = i;
      while (on(k + 1)) k++;
      if (k > i) faces.push({ left: F.at(w.s(b0 + i * cell) - 0.08, 0.05), right: F.at(w.s(b0 + (k + 1) * cell) + 0.08, 0.05), y0: Math.max(0.05, y - row * 0.95), y1: y + row * 0.95 });
      i = k;
    }
  }
  return faces.length ? [{ type: 'flecks', faces, density: 62, size: 0.24, colours: IVY, out: 0.02 }] : [];
}

export const cuspedHeads = (F: Face, s: number, head: number, n: number, light: number): RoofPart[] => nearOnly(range(n).flatMap((i) => {
  const l = s - (n * light + (n - 1) * FRAME) / 2 + i * (light + FRAME), r = l + light, h = 0.27;
  return [[l, 1], [r, -1]].flatMap(([u, d]) => { const x = (k: number): number => u! + d! * light * k, slip = (p: [number, number][]): RoofPart => F.solid(p, 0.02, 0.11, LIME); return [slip([[x(-0.02), head + 0.01], [x(-0.02), head - h], [x(0.1), head - h * 0.52], [x(0.1), head + 0.01]]), slip([[x(0.1), head + 0.01], [x(0.1), head - h * 0.52], [x(0.24), head - h * 0.3], [x(0.24), head + 0.01]]), slip([[x(0.24), head + 0.01], [x(0.24), head - h * 0.3], [x(0.46), head - 0.01], [x(0.46), head + 0.01]])]; });
}));

export function buttress(F: Face, s: number, top = 2.92): RoofPart[] {
  const w = 0.5, d = 0.5, y = top - 0.58, half = w / 2;
  const cap = (y0: number, y1: number, e: number, e1: number): RoofPart => ({ type: 'crystal', colour: '#a69c8c', corners: [[y0, e], [y1, e1]].flatMap(([v, x]) => [-1, 1].flatMap((k) => [F.at3(s + k * x!, -0.05, v!), F.at3(s + k * x!, d + (x! > half ? 0.06 : 0.03), v!)])) });
  return [
    { type: 'wallCourse', path: [F.at(s - half, -0.02), F.at(s - half, d), F.at(s + half, d), F.at(s + half, -0.02)], y: 0, height: y + 0.02, depth: 0.1, surface: 'rough-stone', mortar: MORTAR, colour: WALL, closed: false },
    bar(F, s - half + 0.1, s + half - 0.1, 0, y, d - 0.1, WALL), cap(y, y + 0.1, half + 0.07, half + 0.07), { type: 'crystal', colour: '#a69c8c', corners: [-0.05, d + 0.02].flatMap((t) => [F.at3(s - half, t, y + 0.08), F.at3(s + half, t, y + 0.08), F.at3(s, t, top)]) },
    ...nearOnly(range(2).map((i) => cap(y + 0.1 + i * 0.17, y + 0.14 + i * 0.17, half * (0.86 - i * 0.36) + 0.03, half * (0.86 - i * 0.36) + 0.02))),
  ];
}

export function chimneyHead([a, b, da, db, top]: readonly [number, number, number, number, number]): RoofPart[] {
  const deck = top + 1.05, n = Math.max(da, db) > 2.2 ? 4 : 3, block = (y0: number, y1: number, e: number, c = WEATHER): RoofPart => box(a - da / 2 - e, b - db / 2 - e, a + da / 2 + e, b + db / 2 + e, y0, y1, c);
  return [
    block(top + 0.12, deck, -0.07, '#a39a8a'), hull(WEATHER, ...([[top - 0.12, 0.06], [top + 0.06, 0.13], [top + 0.3, -0.06]] as const).flatMap(([y, e]) => [-1, 1].flatMap((i) => [-1, 1].map((k) => [a + i * (da / 2 + e), b + k * (db / 2 + e), y] as const)))),
    ...nearOnly([block(deck, deck + 0.1, -0.13), ...range(n).map((i) => { const k = (i + 0.5) / n - 0.5, u = da > db ? a + k * (da - 0.35) : a, v = da > db ? b : b + k * (db - 0.35); return box(u - 0.15, v - 0.15, u + 0.15, v + 0.15, deck + 0.08, deck + 0.13, VOID); })]),
  ];
}

