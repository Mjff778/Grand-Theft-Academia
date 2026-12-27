import type { CrystalPoint } from '../appearance/parts/crystal.ts';
import type { BuildingProfile, RoofPart } from '../appearance/profile.ts';
import { lettering, textWidth } from './kit/lettering.ts';
import { nearOnly } from './kit/near-only.ts';
import {
  ab, BN, BS, COUNCIL, COURT, DECK, E, EN, FLOOR, HALL, HOUSES, NORTH, PAVILION, rect, S, SILL, SLIP, SLIPPED, SOFFIT, STAIR, SW, TERRACE, TOP, W, wall, WELL, WIN, WOUT, type AB,
} from './kit/new-college-residence-plan.ts';
import type { Face } from './kit/stonework.ts';

const BRICK = '#885943', MORTAR = '#6b4535', FLAT = '#845641', GROOVE = '#4a2f27', SHADE = '#5d3b31';
const CONCRETE = '#aba79c', CASTJOINT = '#827e74', STUCCO = '#a59787', WHITE = '#dededa', PALE = '#cfd1cd';
const METAL = '#848d97', SEAM = '#59616a', EASTMETAL = '#8f98a3', EASTSEAM = '#757e89', BLACK = '#2c3238', BLACKSEAM = '#1b1f23', DARK = '#24282b';
const FRAME = '#363c40', GLASS = '#5a6f7a', DEEPGLASS = '#34434a', PANE = '#3b4b53', CYAN = '#a3c3c6', FROSTED = '#a9b5b2', MULLION = '#c9cfcf', STEEL = '#a8acad', SLATS = '#7f8a83';
const STEP = '#a8a49a', NOSING = '#7d7a72', PAVER = '#8b8983', GREEN = '#4c5a36', NEON = '#43f268', LAMP = '#ffe0a2';
const GRAVEL = '#8f8780', PLANT = '#c2c6c7', DUCT = '#cdd0d0';

type Pt = readonly [s: number, y: number];
const range = (n: number): number[] => Array.from({ length: n }, (_, i) => i);
const bar = (F: Face, s0: number, s1: number, y0: number, y1: number, out: number, colour: string, from = -0.05): RoofPart & { type: 'crystal' } =>
  F.solid([[Math.min(s0, s1), y0], [Math.max(s0, s1), y0], [Math.max(s0, s1), y1], [Math.min(s0, s1), y1]], from, out, colour);
const prism = (at: readonly AB[], y0: number, y1: number, colour: string): RoofPart => ({ type: 'block', outline: at.map(([a, b]) => ab(a, b)), y: y0, height: y1 - y0, colour });
const slab = (a0: number, b0: number, a1: number, b1: number, y0: number, y1: number, colour: string): RoofPart => prism(rect(a0, b0, a1, b1), y0, y1, colour);
const on3 = (a: number, b: number, y: number): CrystalPoint => { const [x, z] = ab(a, b); return [x, y, z]; };
const marks = (F: Face, at: readonly (readonly [s0: number, s1: number, y: number])[], h: number, colour: string, t = 0): RoofPart[] => at.map(([s0, s1, y]) =>
  ({ type: 'scoreLines', faces: [[F.at3(s0, t, y - h), F.at3(s1, t, y - h), F.at3(s1, t, y + h), F.at3(s0, t, y + h)]], dir: 'courses', pitch: 90, width: h, start: y, colour, out: 0.015 }));
const uprights = (F: Face, at: readonly number[], y0: number, y1: number, t: number, colour: string, width = 0.05): RoofPart =>
  ({ type: 'scoreLines', faces: at.map((u) => [F.at3(u - 0.1, t, y0), F.at3(u + 0.1, t, y0), F.at3(u + 0.1, t, y1), F.at3(u - 0.1, t, y1)]), dir: 'ribs', pitch: 1, width, colour, out: 0.015 });
interface Pane { s0: number; s1: number; y0: number; y1: number }
const sheet = (F: Face, s0: number, s1: number, y0: number, y1: number, panes: readonly Pane[], colour: string, glass: string, out = 0.06, from = -0.05): RoofPart =>
  ({ type: 'crystal', colour, corners: [F.at3(s0, out, y0), F.at3(s1, out, y0), F.at3(s1, out, y1), F.at3(s0, out, y1), F.at3((s0 + s1) / 2, from - 0.05, (y0 + y1) / 2)], glass, bands: panes.map((p) => ({ from: F.at3((p.s0 + p.s1) / 2, out, p.y0), to: F.at3((p.s0 + p.s1) / 2, out, p.y1), width: p.s1 - p.s0 })) });
const lights = (us: readonly number[], ys: readonly number[], g = 0.035): Pane[] => ys.slice(1).flatMap((y1, r) => us.slice(1).map((s1, c) => ({ s0: us[c]! + g, s1: s1 - g, y0: ys[r]! + g, y1: y1 - g })));
const even = (s0: number, s1: number, n: number): number[] => range(n + 1).map((i) => s0 + ((s1 - s0) * i) / n);
const glazing = (F: Face, us: readonly number[], ys: readonly number[], frame: string, glass: string, out = 0.06, g = 0.035): RoofPart =>
  sheet(F, us[0]!, us[us.length - 1]!, ys[0]!, ys[ys.length - 1]!, lights(us, ys, g), frame, glass, out);
const pipe = (p: CrystalPoint, q: CrystalPoint, r: number, colour: string, n = 6): RoofPart => {
  const d = [q[0] - p[0], q[1] - p[1], q[2] - p[2]] as const, l = Math.hypot(...d), [x, y, z] = [d[0] / l, d[1] / l, d[2] / l];
  const h = Math.hypot(x, z), u = h > 0.01 ? [z / h, 0, -x / h] as const : [1, 0, 0] as const, v = [y * u[2] - z * u[1], z * u[0] - x * u[2], x * u[1] - y * u[0]] as const;
  return { type: 'crystal', colour, corners: [p, q].flatMap((c) => range(n).map((i): CrystalPoint => { const t = (2 * Math.PI * (i + 0.5)) / n, k = r * Math.cos(t), m = r * Math.sin(t); return [c[0] + k * u[0] + m * v[0], c[1] + k * u[1] + m * v[1], c[2] + k * u[2] + m * v[2]]; })) };
};
const run = (points: readonly CrystalPoint[], r: number, colour: string, n = 6): RoofPart[] => points.slice(1).map((q, i) => pipe(points[i]!, q, r, colour, n));
const strokes = (F: Face, lines: readonly (readonly Pt[])[], w: number, t: number, deep: number, colour: string): RoofPart[] => lines.flatMap((l) => l.slice(1).map(([x1, y1], i) => {
  const [x0, y0] = l[i]!, d = Math.hypot(x1 - x0, y1 - y0), u = ((x1 - x0) / d) * (w / 2), v = ((y1 - y0) / d) * (w / 2);
  return F.solid([[x0 - u - v, y0 - v + u], [x1 + u - v, y1 + v + u], [x1 + u + v, y1 + v - u], [x0 - u + v, y0 - v - u]], t, t + deep, colour);
}));
const cast = (F: Face, us: readonly number[], ys: readonly number[], y0: number, y1: number, t: number): RoofPart[] => [
  ...(us.length ? [uprights(F, us, y0 + 0.02, y1 - 0.02, t, CASTJOINT, 0.03)] : []), ...ys.flatMap((y) => marks(F, [[0.03, F.length - 0.03, y]], 0.03, CASTJOINT, t)),
];

const ROOMS = [
  '-29.28L -27.17L -23.84L -20.86L -5.89R -3.83L -0.57L 2.94L 5.05L 8.05L 11.06R 14.04L 16.51L 20.26R 22.64R',
  '-29.85L -26.27R -23.25R -21.16R -6.79R -2.95R -0.27R 2.03L 5.63R 8.61L 10.99L 14.00R 17.25R 19.68R 22.64R',
  '-28.00R -26.25R -24.19L -21.18R -5.91L -2.95R 0.03L 2.88L 4.99R 8.59R 10.97L 13.63L 16.51L 19.68R 23.22L',
  '-29.10L -27.29L -24.31L -21.03L -5.94R -3.57R -0.63L 2.88R 5.29R 7.95L 11.57R 13.93L 16.87R 20.24R 22.34L',
  '-30.00L -26.29R -23.31R -21.01L -18.29R -15.33R -12.32L -9.68L -6.04L -3.13R -0.74R 2.67L 5.29L 7.67R 10.63L 14.12L 17.40R 19.47R 23.62R',
  '-28.06R -26.27R -23.93L -20.35R -17.41R -15.39L -11.71R -8.79L -6.66L -3.70L -0.44L 2.07R 5.54L 8.20R 11.42L 13.80L 16.81L 19.51R 22.51L',
  '-28.79L -26.93L -23.93L -20.99L -17.46L -15.09L -12.62L -8.75R -6.09R -3.74L -0.78L 2.62R 4.63L 8.12L 11.38R 14.04L 16.76R 20.13R 22.49L',
].map((row) => row.split(' ').map((t) => ({ b: parseFloat(t), leaf: t.endsWith('L') ? -1 : 1 })));
const sill = (row: number): number => SILL + FLOOR * (6 - row);
const FRONTS: readonly { a: number; b0: number; b1: number; top: number; foot: number }[] = [
  { a: WOUT, b0: BN, b1: TERRACE.n, top: 0, foot: 3 }, { a: W, b0: BN, b1: TERRACE.n, top: 4, foot: 6 }, { a: W, b0: TERRACE.n, b1: TERRACE.s, top: 4, foot: 6 }, { a: W, b0: TERRACE.s, b1: SLIPPED.n, top: 0, foot: 6 },
  { a: WOUT, b0: SLIPPED.n, b1: SLIPPED.low, top: 0, foot: 3 }, { a: WIN, b0: SLIPPED.n, b1: SLIPPED.low, top: 4, foot: 4 }, { a: W, b0: SLIPPED.n, b1: SLIPPED.low, top: 5, foot: 6 },
  { a: WOUT, b0: SLIPPED.low, b1: SLIPPED.s, top: 0, foot: 6 }, { a: WOUT, b0: SLIPPED.s, b1: BS, top: 4, foot: 6 }, { a: W, b0: SLIPPED.s, b1: BS, top: 0, foot: 3 },
];
const room = (F: Face, s: number, y: number, leaf: number): RoofPart[] => {
  const l = s + leaf * 0.61, p0 = leaf < 0 ? s - 0.32 : s - 0.9, p1 = leaf < 0 ? s + 0.9 : s + 0.32;
  return [
    sheet(F, s - 0.9, s + 0.9, y, y + 1.67, [{ s0: p0 + 0.06, s1: p1 - 0.06, y0: y + 0.06, y1: y + 1.61 }, { s0: l - 0.19, s1: l + 0.19, y0: y + 0.05, y1: y + 1.62 }], WHITE, GLASS, 0.03, -0.06),
    ...nearOnly([bar(F, p0, p1, y - 0.005, y + 1.675, 0.05, FRAME), bar(F, l - 0.29, l - 0.19, y - 0.07, y + 1.74, 0.24, WHITE), bar(F, l + 0.19, l + 0.29, y - 0.07, y + 1.74, 0.24, WHITE), bar(F, l - 0.19, l + 0.19, y - 0.07, y + 0.05, 0.24, WHITE), bar(F, l - 0.19, l + 0.19, y + 1.62, y + 1.74, 0.24, WHITE), bar(F, l - 0.2, l + 0.2, y, y + 1.65, 0.19, PANE)]),
  ];
};
function brick(): RoofPart[] {
  const parts: RoofPart[] = [];
  for (const { a, b0, b1, top, foot } of FRONTS) {
    const F = wall([a, b0], [a, b1], [0, (b0 + b1) / 2]);
    for (let r = top; r <= foot; r++) {
      const y = sill(r);
      for (const { b, leaf } of ROOMS[r]!) if (b >= b0 && b < b1) parts.push(...room(F, b - b0, y, leaf));
      if (y + 1.9 < (top === 4 ? SLIP : 99)) parts.push(...marks(F, [[0, F.length, y + 1.8]], 0.045, GROOVE, 0.05));
    }
  }
  const low = wall([W, BN], [W, TERRACE.s], [0, -20]), corner = wall([WOUT, BN], [WOUT, TERRACE.n], [0, -20]);
  return [
    ...parts,
    bar(low, 17.05, 17.5, SOFFIT + 0.02, SLIP, 0.05, GROOVE), ...marks(low, [[0, 12.4, SLIP - 0.05]], 0.1, GROOVE, 0.03),
    slab(WOUT, SLIPPED.n, WIN + 0.05, SLIPPED.low, SLIP - 0.07, SLIP + 0.03, GROOVE), slab(W, SLIPPED.n, WIN + 0.05, SLIPPED.low, SLIPPED.slot - 0.02, SLIPPED.slot + 0.05, SHADE), slab(W - 0.05, SLIPPED.n, WIN + 0.05, SLIPPED.low, DECK - 0.1, DECK + 0.02, GRAVEL),
    ...nearOnly([slab(WOUT, SLIPPED.s, W, BS, SLIP - 0.02, SLIP + 0.04, SHADE)]),
    bar(corner, corner.length - 1.02, corner.length + 0.02, SLIP, TOP + 0.02, 0.06, STUCCO), ...stuccoEnds(),
    ...northJoints(),
  ];
}
const stuccoEnds = (): RoofPart[] => {
  const N = wall([TERRACE.e, TERRACE.n + 0.04], [WOUT, TERRACE.n + 0.04], [-6, -25]), Q = wall([W, TERRACE.s], [TERRACE.e, TERRACE.s], [-6, 0]), B = wall([TERRACE.e, TERRACE.n], [TERRACE.e, TERRACE.s], [4, -13]);
  const w = wall([W, TERRACE.s], [W, 0.94], [0, -4]);
  return [
    bar(N, 0, N.length, 14.9, TOP, 0.05, STUCCO), bar(Q, -0.02, Q.length, 14.9, TOP, 0.05, STUCCO), bar(w, -0.04, 0.62, SLIP, TOP, 0.05, STUCCO),
    glazing(Q, even(5.9, 7.7, 2), [17.95, 20.3, 21.2], MULLION, DEEPGLASS, 0.1), glazing(Q, even(5.9, 7.7, 2), [15.1, 17.3], MULLION, DEEPGLASS, 0.1),
    sheet(B, 0, B.length, 15, TOP, lights(even(0.1, B.length - 0.1, 7), [15.1, 17.5, 17.95, 20.3, 20.75, 23.1, 23.55, 25.6], 0.05), EASTMETAL, DEEPGLASS, 0.08),
  ];
};
const northJoints = (): RoofPart[] => { const F = wall([NORTH.brick, BN], [W, BN], [-10, -20]); return marks(F, range(7).map((r): [number, number, number] => [0, F.length, sill(r) + 1.8]), 0.045, GROOVE, 0.06); };
function terrace(): RoofPart[] {
  const { n, s, e } = TERRACE, P = wall([W, n], [W, s], [0, -13]);
  return [
    slab(W - 0.08, n - 0.02, W + 0.3, s + 0.02, SLIP, 15.9, CONCRETE), uprights(P, range(22).map((i) => 0.25 + i * 0.46), SLIP + 0.03, 15.87, 0.09, '#97938a', 0.035),
    ...nearOnly([slab(W + 0.3, n + 0.05, W + 1.6, s - 0.05, 14.95, 15.35, GREEN)]), slab(W + 1.6, n + 0.05, e - 0.05, s - 0.05, 14.95, 15.06, '#a39f96'),
    slab(-6.7, n, -5.0, s, 17.45, 17.92, PALE),
    ...[-6.68, -5.05].flatMap((a) => { const G = wall([a, n], [a, s], [0, -13]); return [glazing(G, even(0.05, G.length - 0.05, 6), [17.95, 19.05], STEEL, '#8ea3a5', 0.03, 0.02)]; }),
  ];
}

function zinc(): RoofPart[] {
  const F = wall([E, EN], [NORTH.metal, EN], [9, -20]), R = wall([NORTH.metal, EN], [NORTH.metal, NORTH.gap], [9, -28]), w = F.length / 7, y0 = SOFFIT;
  return [
    bar(F, -0.06, F.length + 0.05, y0, TOP, 0.06, METAL), bar(R, 0, R.length, y0, TOP, 0.05, METAL), uprights(F, range(6).map((i) => (i + 1) * w), y0, TOP, 0.06, SEAM, 0.045), uprights(R, [2, 3.2], y0, TOP, 0.05, SEAM, 0.045),
    ...range(7).flatMap((i) => marks(F, range(9).map((k): [number, number, number] => [i * w, (i + 1) * w, (i % 2 ? 7.15 : 5.95) + 2.5 * k]).filter(([, , y]) => y < TOP), 0.04, SEAM, 0.06)),
    bar(F, -0.12, 0.1, y0, TOP, 0.1, SEAM),
  ];
}
function northGlass(): RoofPart[] {
  const { brick, joint, box0, box1, box: b, gap, metal } = NORTH, F = wall([box1, b], [box0, b], [1, -20]), w = F.length / 6, us = even(0, F.length, 6), foot = 4.78;
  const rows = range(7).map((i) => 6.05 + FLOOR * i), J = wall([box0, joint], [brick, joint], [-5, -20]), G = wall([metal, gap], [box1, gap], [5, -20]);
  const ledges = range(7).flatMap((i) => [6.05 + FLOOR * i, 8.38 + FLOOR * i]);
  const sides = [wall([box0, b], [box0, joint], [1, -28]), wall([box1, gap], [box1, b], [1, -28])];
  return [
    sheet(F, -0.04, F.length + 0.04, foot, TOP + 0.05, rows.flatMap((y) => range(4).map((c) => ({ s0: (c + 1) * w + 0.04, s1: (c + 2) * w - 0.04, y0: y + 0.04, y1: y + 2.29 }))), CYAN, GLASS, 0.08),
    uprights(F, us.map((u) => Math.min(F.length - 0.05, Math.max(0.05, u))), foot, TOP + 0.05, 0.15, MULLION, 0.07), ...marks(F, [foot + 0.05, ...ledges, TOP].map((y) => [0, F.length, y]), 0.04, MULLION, 0.15),
    ...nearOnly(rows.flatMap((y, r) => range(4).filter((c) => (c * 3 + r) % 4 !== 0).map((c) => bar(F, (c + 1) * w + 0.05, (c + 2) * w - 0.05, y + 0.62, y + 0.69, 0.15, FRAME)))),
    ...sides.map((Q) => bar(Q, 0, Q.length + 0.05, foot, TOP + 0.05, 0.05, CYAN)),
    sheet(J, 0, J.length, 4.75, TOP, range(8).flatMap((i) => range(3).map((c) => ({ s0: (c * J.length) / 3 + 0.04, s1: ((c + 1) * J.length) / 3 - 0.04, y0: i ? 3.75 + 2.8 * i : 4.85, y1: i === 7 ? TOP - 0.15 : 6.3 + 2.8 * i }))), '#7d878a', DEEPGLASS),
    uprights(J, [J.length / 3, (2 * J.length) / 3], 4.8, TOP - 0.1, 0.13, MULLION, 0.05),
    sheet(G, 0, G.length, SOFFIT, TOP, range(8).map((i) => ({ s0: 0.12, s1: G.length - 0.08, y0: i ? 3.75 + 2.8 * i : 5.6, y1: i === 7 ? TOP - 0.15 : 6.3 + 2.8 * i - (i ? 0 : 0.35) })), '#6d7a86', DEEPGLASS),
    slab(box0 + 0.02, b + 0.08, box1 - 0.02, -26.3, foot, SOFFIT + 0.05, '#66706b'),
    ...nearOnly([...us.slice(1, 6).map((u) => slab(box1 - (u * (box1 - box0)) / F.length - 0.03, b, box1 - (u * (box1 - box0)) / F.length + 0.03, -26.32, foot - 0.02, foot + 0.03, MULLION)), slab(box0, -27.5, box1, -27.44, foot - 0.02, foot + 0.03, MULLION)]),
  ];
}
const THREE: Pt[][] = [[[0, 0.92], [0.12, 1], [0.45, 1], [0.58, 0.88], [0.58, 0.62], [0.46, 0.52], [0.18, 0.52]], [[0.46, 0.52], [0.6, 0.4], [0.6, 0.14], [0.46, 0], [0.12, 0], [0, 0.1]]];
const FIVE: Pt[][] = [[[0.58, 1], [0.04, 1], [0.02, 0.56], [0.42, 0.6], [0.58, 0.46], [0.58, 0.14], [0.44, 0], [0.1, 0], [0, 0.1]]];
const placed = (g: readonly Pt[][], s: number, y: number, k: number): Pt[][] => g.map((l) => l.map(([u, v]): Pt => [s + u * k, y + v * k]));
function nameBox(): RoofPart[] {
  const w = 5.76, e = 12.44, n = -31.4, y0 = 2.24, y1 = SOFFIT, F = wall([e, n], [w, n], [9, -25]), L = wall([e, 5.6], [e, n], [9, -10]), H = wall([w, n], [w, HALL.s], [9, -20]);
  const size = 0.235, text = 'NEW COLLEGE 200', s0 = e - 10.28, width = textWidth('NEW COLLEGE 2003', size), k = 3.72 / (width + 0.1);
  const at = (b: number): number => 5.6 - b, posts = even(2.5, at(-31.05), 23);
  return [
    slab(w, n, e, -21.3, y0, y1, CONCRETE), slab(10.7, -21.35, e, 5.6, y0, y1, CONCRETE),
    ...cast(F, [], [3.03], y0, y1, 0), ...nearOnly(range(8).flatMap((i) => [3.4, 4.7].map((y) => bar(F, 0.5 + i * 0.82, 0.55 + i * 0.82, y, y + 0.05, 0.012, '#6b675f')))),
    bar(F, s0 - 0.08, s0 + 3.9, 2.6, 2.97, 0.015, '#918d83'), ...nearOnly([bar(F, s0 - 0.08, s0 + 3.9, 2.95, 2.985, 0.05, '#6b675f'), bar(F, s0 - 0.08, s0 + 3.9, 2.585, 2.62, 0.05, '#6b675f'),
      ...lettering(F, s0, 2.675, size * k, text, '#4d4a45', { bold: 0.2, deep: 0.06 }), ...strokes(F, placed(THREE, s0 + (textWidth(text, size) + 0.22 * size) * k, 2.675, size * k), 0.046, 0, 0.06, '#4d4a45')]),
    glazing(L, posts, [2.72, 5.1], '#565d60', GLASS, 0.05, 0.025), sheet(L, 0, 2.4, 2.65, y1, [], CONCRETE, GLASS, 0.03),
    glazing(H, even(0.35, H.length - 0.1, 13), [2.62, 5.12], '#3c4144', DEEPGLASS, 0.06, 0.02),
    slab(10.85, -29.9, 11.5, -28.9, 0, y0 + 0.05, CONCRETE), slab(5.85, -29.7, 6.6, -28.9, 0, y0 + 0.05, CONCRETE), slab(5.56, -27.1, 6.0, HALL.s, 0, 2.62, DARK),
  ];
}
function lane(): RoofPart[] {
  const B = wall([10.95, -21.57], [6, -21.57], [8, -15]), L = wall([10.99, 9.5], [10.99, -21.57], [8, -5]), G = wall([E, 9.5], [E, 5.6], [8, 7]), louvre = (F: Face, s0: number, s1: number, y0: number, y1: number): RoofPart[] => [bar(F, s0, s1, y0, y1, 0.09, '#3a3e40'), ...marks(F, range(Math.floor((y1 - y0) / 0.13)).map((i) => [s0 + 0.05, s1 - 0.05, y0 + 0.08 + i * 0.13]), 0.045, '#1d2022', 0.095)];
  const door = (s: number): RoofPart[] => [bar(L, s - 0.55, s + 0.55, 0.02, 2.12, 0.09, '#33383b'), ...nearOnly([bar(L, s + 0.4, s + 0.46, 0.95, 1.15, 0.14, STEEL)])];
  return [
    bar(B, 0, B.length, 0, 5.2, 0.05, DARK), ...louvre(B, 0.6, 3.6, 0.05, 2.15), bar(L, 0, L.length, 0, 2.3, 0.05, DARK), uprights(L, range(20).map((i) => 1.2 + i * 1.5), 0.03, 2.25, 0.05, '#121416', 0.035),
    ...louvre(L, 6.6, 8.9, 0.6, 2.1), ...louvre(L, 23.5, 25.9, 0.6, 2.1), ...door(11.4), ...door(20.4), ...door(28.6),
    slab(10.8, 5.6, E, 9.5, 0, SOFFIT + 0.05, DARK), glazing(G, even(0.1, G.length - 0.1, 3), [3.0, 5.1], '#565d60', GLASS, 0.05),
  ];
}
function stair(): RoofPart[] {
  const { w, e, foot, tread, first, landing, second, riser } = STAIR, n = first + second, top = n * riser, mid = foot + first * tread, upper = mid - tread + landing, end = upper + second * tread;
  const at = (i: number): number => (i < first ? foot + i * tread : upper + (i - first) * tread), next = (i: number): number => (i === n - 1 ? HALL.s : at(i + 1) + 0.15);
  const D = wall([HALL.e, HALL.s - 0.07], [HALL.w, HALL.s - 0.07], [1, 0]), V = wall([HALL.w + 0.07, HALL.s], [HALL.w + 0.07, NORTH.joint], [-5, -20]), N = wall([HALL.e, -26.3], [HALL.w, -26.3], [1, -20]);
  const y = (b: number): number => (b < foot ? 0 : b < mid ? riser * (Math.floor((b - foot) / tread) + 1) : b < upper ? first * riser : Math.min(top, riser * (first + Math.floor((b - upper) / tread) + 1)));
  const rail = (a: number): RoofPart[] => {
    const line: CrystalPoint[] = [on3(a, foot - 0.25, 0.92), on3(a, mid - tread, first * riser + 0.92), on3(a, upper - 0.1, first * riser + 0.92), on3(a, end - tread, top + 0.92), on3(a, end + 0.3, top + 0.92)];
    return [...run(line, 0.03, '#b7a98c', 4), ...nearOnly([foot - 0.25, foot + 0.9, mid - tread, upper - 0.1, upper + 1, end + 0.3].map((b) => pipe(on3(a, b, y(b)), on3(a, b, b < upper - 0.05 && b > mid - tread - 0.01 ? first * riser + 0.92 : y(b) + 0.86), 0.02, STEEL, 4)))];
  };
  const face = (x: number): Pt[][] => [[[x - 0.36, 3.78], [x - 0.48, 3.98], [x - 0.3, 3.86], [x - 0.12, 3.8], [x + 0.12, 3.8], [x + 0.3, 3.86], [x + 0.48, 3.98], [x + 0.36, 3.78]], [[x - 0.36, 3.78], [x - 0.2, 3.62], [x - 0.13, 3.2], [x - 0.05, 3.02], [x + 0.05, 3.02], [x + 0.13, 3.2], [x + 0.2, 3.62], [x + 0.36, 3.78]]];
  const ceil = 4.36, size = 3.45 / textWidth('NEW COLLEGE III', 1);
  const ZIG: readonly AB[][] = [[[4.6, -25.2], [3.6, -23.4], [3.9, -22.6]], [[3.4, -25.4], [2.4, -23.2], [2.2, -22]], [[2.1, -25.6], [1.8, -23.6], [2.0, -21.4]], [[4.7, -22.6], [4.0, -20.2], [2.6, -18.6]], [[1.0, -25.2], [1.5, -22.6]], [[0.4, -24], [0.9, -22.8], [1.6, -21.2]], [[3.0, -21], [2.5, -18.6], [1.6, -17]], [[-0.4, -25.2], [0.2, -22.4]], [[-1.4, -24.6], [-1.6, -22.8], [-0.8, -21]], [[-0.6, -21.4], [-0.9, -19.4], [0.3, -17.6]], [[1.0, -19.6], [0.5, -17.4], [1.0, -15.6]], [[4.4, -17.8], [3.6, -15.4]]];
  return [
    ...range(n).map((i) => slab(w - 0.22, at(i), e + 0.03, next(i), 0, i === n - 1 ? 2.098 : riser * (i + 1), i % 2 ? STEP : '#a29e94')),
    ...nearOnly(range(n).map((i) => slab(w - 0.2, at(i) - 0.02, e, at(i) + 0.04, riser * (i + 1) - 0.035, riser * (i + 1) + 0.004, NOSING))),
    slab(w - 0.2, foot - 1.6, e, foot + 0.02, 0, 0.03, '#b1ada3'), ...rail(3.55), ...rail(1.0), ...rail(-0.05),
    slab(0.22, -28.1, 0.78, -27.5, 0, 4.9, CONCRETE), ...nearOnly([slab(0.32, -28.12, 0.68, -28.05, 1.45, 2.1, '#e8e8e4')]), slab(-0.5, -17.6, 0.1, -17, 2, ceil + 0.05, '#b8a88c'),
    slab(HALL.w - 0.05, -26.3, HALL.e + 0.02, HALL.s + 0.05, ceil, SOFFIT + 0.05, '#cdc6b8'), slab(HALL.w, NORTH.joint - 0.02, NORTH.box0 + 0.03, -26.25, 4.75, SOFFIT + 0.05, '#cdc6b8'), slab(NORTH.box1 - 0.03, -28.6, 6.6, -26.25, SOFFIT - 0.05, SOFFIT + 0.05, '#9b9a94'),
    ...nearOnly([...lettering(N, HALL.e - 4.22, ceil + 0.05, size, 'NEW COLLEGE III', DARK, { bold: 0.17, deep: 0.05 }), ...ZIG.flatMap((l) => l.slice(1).map((q, i) => beam(l[i]!, q, ceil - 0.05, ceil + 0.02, 0.06, LAMP)))]),
    bar(D, 0, 2.45, 2, ceil, 0.05, DARK), bar(D, 2.4, 5.25, 4.2, ceil, 0.06, DARK), glazing(D, [2.45, 3.36, 4.28, 5.2], [2.12, 4.26], MULLION, DEEPGLASS, 0.07, 0.07), glazing(D, even(5.2, D.length, 3), [2.12, 3.0, ceil], '#3c4144', DEEPGLASS, 0.06),
    ...nearOnly([...[2.9, 3.82, 4.74].map((s) => bar(D, s + 0.28, s + 0.32, 2.95, 3.35, 0.15, STEEL)), ...strokes(D, face(1.35), 0.05, 0.08, 0.05, NEON)]),
    bar(V, V.length - 6, V.length, 0, SOFFIT, 0.05, DARK), glazing(V, even(0, V.length - 6, 6), [2.1, 4.36], '#3c4144', DEEPGLASS, 0.05),
    ...nearOnly([...lettering(V, V.length - 1.55, 3.55, 0.5, '4', '#d8c49a', { bold: 0.17, t: 0.09, deep: 0.05 }), ...strokes(V, placed(FIVE, V.length - 1.55 + 0.45, 3.55, 0.5), 0.085, 0.09, 0.05, '#d8c49a')]),
  ];
}
const beam = ([a0, b0]: AB, [a1, b1]: AB, y0: number, y1: number, w: number, colour: string): RoofPart => {
  const l = Math.hypot(a1 - a0, b1 - b0), u = ((a1 - a0) / l) * (w / 2), v = ((b1 - b0) / l) * (w / 2);
  return { type: 'crystal', colour, corners: ([[a0 - u - v, b0 - v + u], [a1 + u - v, b1 + v + u], [a1 + u + v, b1 + v - u], [a0 - u + v, b0 - v - u]] as const).flatMap(([a, b]) => [on3(a, b, y0), on3(a, b, y1)]) };
};

const doors = (F: Face, us: readonly number[], y0: number, y1: number, out = 0.17): RoofPart[] => nearOnly(us.slice(1).flatMap((s1, i) => {
  const s0 = us[i]!, g = 0.09;
  return [bar(F, s0, s0 + g, y0, y1, out, MULLION), bar(F, s1 - g, s1, y0, y1, out, MULLION), bar(F, s0, s1, y1 - g, y1, out, MULLION), bar(F, s0, s1, y0, y0 + 0.16, out, MULLION), bar(F, i % 2 ? s0 + 0.14 : s1 - 0.18, i % 2 ? s0 + 0.18 : s1 - 0.14, y0 + 0.7, y0 + 1.5, out + 0.05, STEEL)];
}));
function ground(): RoofPart[] {
  const nW = wall([-12.05, -28.6], [-12.05, -25], [-8, -27]), nN = wall([NORTH.brick, -28.65], [-12, -28.65], [-9, -26]), nS = wall([-12, -24.95], [-7.4, -24.95], [-9, -27]), nE = wall([-7.46, -25], [-7.46, -20.1], [-5, -22]);
  const J = wall([HALL.w, NORTH.joint], [NORTH.brick, NORTH.joint], [-5, -20]), LN = wall([-7.4, -20.17], [-11.57, -20.17], [-9, -17]), LW = wall([-11.57, -20.17], [-11.57, -15.23], [-9, -17]), LS = wall([-11.57, -15.23], [-9.6, -15.23], [-10, -17]);
  const M = wall([-9.69, -15.3], [-9.69, BS], [0, 5]), at = (b: number): number => b + 15.3, floor = 0.5;
  const Z = wall([-9.6, BS], [SW, BS], [-8, 20]), C = wall([COUNCIL.w, COUNCIL.n], [COUNCIL.w, COUNCIL.s], [-6, 28]), CS = wall([COUNCIL.w, COUNCIL.s + 0.06], [SW, COUNCIL.s + 0.06], [-6, 28]);
  return [
    bar(nW, -0.05, nW.length + 0.05, 0, SOFFIT, 0.05, CONCRETE), bar(nN, -0.05, nN.length + 0.05, 0, SOFFIT, 0.05, CONCRETE), bar(nS, -0.05, nS.length, 0, SOFFIT, 0.05, '#9d998f'), bar(nE, 0, nE.length, 0, SOFFIT, 0.05, DARK),
    ...cast(nW, [1.75], [1.3, 2.65, 3.95], 0, SOFFIT, 0.05), ...cast(nN, [2.4], [1.3, 2.65, 3.95], 0, SOFFIT, 0.05),
    glazing(J, [0.1, 0.62, 1.6, 2.58, 3.25, J.length - 0.05], [0, 2.43, 4.72], MULLION, DEEPGLASS, 0.07, 0.05), ...doors(J, [0.62, 1.6, 2.58], 0.03, 2.4), ...nearOnly([bar(J, 1.35, 1.85, 3.5, 3.62, 0.14, '#dfe3e2'), bar(J, 1.2, 2.0, 3.25, 3.35, 0.14, '#dfe3e2')]),
    glazing(LN, [0.05, 0.75, 1.4, 2.25, 3.1, LN.length], [0, 2.7, SOFFIT], '#5f676a', DEEPGLASS, 0.06), ...doors(LN, [1.4, 2.25, 3.1], 0.05, 2.65), glazing(LW, even(0, LW.length, 6), [0, 2.7, SOFFIT], '#5f676a', DEEPGLASS, 0.06), glazing(LS, even(0, LS.length, 2), [0, 2.7, SOFFIT], '#5f676a', DEEPGLASS, 0.06),
    glazing(M, even(0, at(10.4), 16), [floor, 2.75, 4.75], '#4a5154', DEEPGLASS, 0.06), bar(M, 0, at(10.4), 4.7, SOFFIT, 0.05, '#a29e95'), slab(-12.1, -15.2, -9.55, 10.4, 0, floor, '#aaa69c'), slab(-12.12, -15.25, -11.75, 10.45, 0, floor + 0.02, CONCRETE),
    ...[-14, -8, -2.4, 3.4, 9].map((b) => slab(-11.7, b - 0.45, -10.55, b + 0.45, 0, SOFFIT + 0.03, CONCRETE)), ...nearOnly([-14, -8, -2.4, 3.4, 9].map((b) => slab(-11.72, b - 0.47, -10.53, b + 0.47, 2.62, 2.65, CASTJOINT))),
    glazing(M, even(at(10.4), at(14.8), 3), [0, 2.5, SOFFIT], '#4a5154', DEEPGLASS, 0.06), glazing(M, [at(15.25), at(16.35), at(17.27), at(18.2), at(19.13), at(20.75)], [0, 2.52, SOFFIT], MULLION, DEEPGLASS, 0.07, 0.045), ...doors(M, [at(16.35), at(17.27), at(18.2), at(19.13)], 0.05, 2.45), glazing(M, even(at(21.2), at(BS) + 0.08, 3), [0, 2.5, SOFFIT], '#4a5154', DEEPGLASS, 0.06),
    slab(-10.5, 14.8, -9.4, 15.25, 0, SOFFIT + 0.02, CONCRETE), slab(-10.5, 20.75, -9.4, 21.2, 0, SOFFIT + 0.02, CONCRETE), slab(WOUT - 0.12, 11.2, -9.5, 23.4, SOFFIT - 0.16, SOFFIT + 0.03, SLATS), slab(WOUT - 0.16, 11.15, WOUT - 0.02, 23.45, SOFFIT - 0.2, SOFFIT + 0.06, PALE),
    ...nearOnly(range(22).map((i) => slab(WOUT, 11.45 + i * 0.54, -9.6, 11.49 + i * 0.54, SOFFIT - 0.175, SOFFIT - 0.12, '#5f6964'))),
    slab(-9.8, BS - 0.12, -9.55, BS + 0.12, 0, SOFFIT + 0.02, '#4a5154'), slab(COUNCIL.w - 0.1, COUNCIL.s - 0.1, COUNCIL.w + 0.12, COUNCIL.s + 0.14, 0, COUNCIL.top + 0.05, '#33393c'),
    slab(-14.75, -14, -14.4, -8.4, 0, 0.6, CONCRETE), slab(-14.4, -8.4, -14.05, -2.1, 0, 0.6, CONCRETE), slab(-14.15, -2, -13.8, 3.6, 0, 0.6, CONCRETE),
    glazing(Z, even(-0.08, 2.7, 2), [0, 2.5, SOFFIT], '#4a5154', DEEPGLASS, 0.06), sheet(C, 0, C.length, 0, COUNCIL.top + 0.05, lights(even(0.05, C.length - 0.05, 5), [2.75, 5.45]), '#33393c', DEEPGLASS, 0.05), bar(C, 0.08, C.length - 0.08, 0.1, 2.68, 0.09, FROSTED),
    uprights(C, even(0.05, C.length - 0.05, 5), 0.05, 2.7, 0.09, '#33393c', 0.06), glazing(C, even(0.05, C.length - 0.05, 5), [5.55, 6.95], '#33393c', '#6f8488', 0.02, 0.03), sheet(CS, 0, CS.length, 0, COUNCIL.top + 0.05, [], '#33393c', GLASS),
  ];
}
function south(): RoofPart[] {
  const F = wall([SW, BS], [SW, S], [0, 28]), SA = wall([SW, S], [4.55, S], [0, 28]), SB = wall([6.55, S], [E, S], [9, 28]), notch = wall([4.55, 30.4], [6.55, 30.4], [5, 28]), n1 = wall([4.55, S], [4.55, 30.4], [2, 32]), n2 = wall([6.55, 30.4], [6.55, S], [9, 32]), B = wall([W, BS + 0.02], [SW, BS + 0.02], [-9, 20]);
  return [
    bar(F, COUNCIL.s - BS - 0.05, F.length + 0.05, 0, COUNCIL.top + 0.05, 0.05, BLACK), bar(F, 0, COUNCIL.n - BS + 0.02, 0, COUNCIL.top + 0.05, 0.05, BLACK),
    ...range(7).map((r) => { const y = sill(r), y0 = r === 6 ? COUNCIL.top : y - 0.5, y1 = r === 0 ? TOP : y + 2.3; return sheet(F, 0, F.length + 0.05, y0, y1, [{ s0: 0.08, s1: 0.8, y0: y, y1: y + 1.67 }, { s0: 1.45, s1: 3.4, y0: y, y1: y + 1.67 }], BLACK, GLASS, 0.05); }),
    ...range(7).flatMap((r) => [1.12, 3.74].map((s) => bar(F, s - 0.29, s + 0.29, sill(r) - 0.05, sill(r) + 1.72, 0.17, WHITE))), ...nearOnly(range(7).flatMap((r) => [1.12, 3.74].map((s) => bar(F, s - 0.19, s + 0.19, sill(r) + 0.06, sill(r) + 1.61, 0.19, PANE, 0.1)))),
    ...marks(F, range(7).flatMap((r): [number, number, number][] => [[0, F.length, sill(r) - 0.5], [4.1, F.length, sill(r) + 0.85]]), 0.03, BLACKSEAM, 0.05), uprights(F, [4.1, 6.4], SOFFIT, TOP, 0.05, BLACKSEAM, 0.035),
    bar(SA, -0.05, SA.length + 0.05, 0, TOP, 0.05, BLACK), bar(n1, 0, n1.length, 0, TOP, 0.04, BLACK), bar(SB, -0.05, SB.length + 0.05, 0, TOP, 0.05, METAL), bar(n2, 0, n2.length, 0, TOP, 0.04, METAL),
    sheet(notch, 0, notch.length, 0, TOP, range(7).map((r) => ({ s0: 0.2, s1: notch.length - 0.2, y0: sill(r), y1: sill(r) + 1.8 })), BLACK, DEEPGLASS),
    uprights(SA, range(6).map((i) => 1.5 * (i + 1)), 0.05, TOP, 0.05, BLACKSEAM, 0.035), ...marks(SA, range(8).map((i): [number, number, number] => [0, SA.length, 6.18 + 2.8 * i]), 0.03, BLACKSEAM, 0.05), uprights(SB, range(5).map((i) => 0.8 * (i + 1)), 0.05, TOP, 0.05, SEAM, 0.04),
    ...marks(B, range(7).map((r): [number, number, number] => [0, B.length, sill(r) + 1.8]), 0.045, GROOVE, 0.06),
  ];
}

const VENTS = ['RMLRRMRRLRRLRLMRLM', 'LLLMRLLRLRMLMRLRMR', 'LRMRRRLMRMLMRLRMLR', 'RRLRRLRMLRMLLRMLRM', 'L     LLRLLMRMLRML', 'R     LRRMLRMRLMRL', 'R     RMLRRLLRMRLM'];
const ENDVENTS = ['LM', 'MR', 'LM', 'MR', 'LR', 'LM', 'MR'];
const UNITS = 22;
function grid(): RoofPart[] {
  const F = wall([E, S], [E, EN], [8, 0]), u = F.length / UNITS, post = 0.15, out = 0.07, vent = 0.42, parts: RoofPart[] = [];
  const gap: readonly [number, number] = [S - COURT.s - 0.55, S - COURT.n + 0.75];
  range(7).forEach((r) => {
    const y = sill(r), y0 = r === 6 ? SOFFIT : y - 0.52, y1 = r === 0 ? TOP : y + FLOOR - 0.52, panes: Pane[] = [], vents: number[] = [];
    const bay = (s0: number, s1: number, v: string, wide: boolean): void => {
      const a = s0 + post, b = s1 - post, m = (a + b) / 2, spots = [...v].map((c) => (c === 'L' ? a + vent / 2 : c === 'R' ? b - vent / 2 : m));
      vents.push(...spots);
      const cuts = [a, ...spots.flatMap((s) => [s - vent / 2, s + vent / 2]).sort((p, q) => p - q), b];
      for (let i = 0; i + 1 < cuts.length; i += 2) { const p = cuts[i]!, q = cuts[i + 1]!; if (q - p < 0.2) continue; if (wide && q - p > 3) panes.push({ s0: p, s1: (p + q) / 2 - 0.05, y0: y, y1: y + 1.79 }, { s0: (p + q) / 2 + 0.05, s1: q, y0: y, y1: y + 1.79 }); else panes.push({ s0: p, s1: q, y0: y, y1: y + 1.79 }); }
    };
    bay(0, 2 * u, ENDVENTS[r]!, true); bay((UNITS - 2) * u, UNITS * u, ENDVENTS[(r + 3) % 7]!, true);
    [...VENTS[r]!].forEach((v, i) => { if (v !== ' ') bay((i + 2) * u, (i + 3) * u, v, false); });
    const piece = (s0: number, s1: number): RoofPart => sheet(F, s0, s1, y0, y1, panes.filter((p) => p.s0 > s0 - 0.01 && p.s1 < s1 + 0.01).map((p) => ({ ...p, s0: p.s0 + 0.03, s1: p.s1 - 0.03 })), EASTMETAL, GLASS, out);
    if (r < 4) parts.push(piece(-0.05, F.length + 0.05)); else parts.push(piece(-0.05, gap[0]), piece(gap[1], F.length + 0.05));
    parts.push(...nearOnly(vents.flatMap((s) => [bar(F, s - vent / 2, s + vent / 2, y - 0.02, y + 1.81, out + 0.09, WHITE), bar(F, s - vent / 2 + 0.1, s + vent / 2 - 0.1, y + 0.09, y + 1.7, out + 0.1, PANE, 0)])));
    const spans: [number, number][] = r < 4 ? [[0, F.length]] : [[0, gap[0]], [gap[1], F.length]];
    parts.push(...marks(F, spans.flatMap(([p, q]): [number, number, number][] => [[p, q, y - 0.33], [p, q, y - 0.62]]), 0.022, EASTSEAM, out), ...marks(F, spans.map(([p, q]): [number, number, number] => [p, q, y + 1.79]), 0.05, SEAM, out + 0.06));
  });
  const posts = [0, ...range(19).map((i) => i + 2), 22].map((i) => Math.min(F.length - 0.1, Math.max(0.1, i * u)));
  parts.push(bar(F, gap[0] - 0.02, gap[1] + 0.02, COURT.head + 0.3, sill(3) - 0.5, out, EASTMETAL), bar(F, -0.05, S - PAVILION.n, 4.3, SOFFIT + 0.02, out, DARK));
  return [...parts, ...nearOnly(posts.map((s) => bar(F, s - 0.12, s + 0.12, s > gap[0] && s < gap[1] ? COURT.head + 0.5 : SOFFIT, TOP, out + 0.08, EASTMETAL))), bar(F, -0.05, F.length + 0.05, TOP - 0.12, TOP + 0.02, out + 0.1, '#7a838d')];
}
function opening(): RoofPart[] {
  const { n, s, back, foot, head } = COURT, out = E + 0.55, n0 = n - 0.75, s1 = s + 0.55, B = wall([back + 0.08, s], [back + 0.08, n], [3, 17]);
  return [
    slab(back - 0.05, s - 0.15, out, s1, SOFFIT + 0.1, head + 0.5, WHITE), slab(back - 0.05, n0, out, n + 0.2, SOFFIT + 0.1, head + 0.5, WHITE), slab(back - 0.05, n0, out, s1, head - 0.15, head + 0.52, WHITE), slab(back - 0.05, n0 + 0.1, out - 0.1, s1 - 0.1, SOFFIT + 0.1, foot, PALE),
    slab(out - 0.45, n + 0.2, out - 0.05, s - 0.15, foot + 0.03, 7.05, CONCRETE), ...nearOnly([slab(out - 1.1, n + 0.4, out - 0.45, s - 0.35, foot, 6.6, GREEN)]),
    glazing(B, even(0.1, B.length - 0.1, 9), [foot + 0.05, 8.3, 8.8, 11.1, 11.6, head - 0.15], '#4a5154', DEEPGLASS, 0.06), bar(B, 0.1, B.length - 0.1, 8.3, 8.8, 0.12, PALE), bar(B, 0.1, B.length - 0.1, 11.1, 11.6, 0.12, PALE),
    pipe(on3(9.4, 17.6, foot), on3(9.4, 17.6, head - 0.1), 0.3, CONCRETE, 12),
  ];
}
function hall(): RoofPart[] {
  const { back } = COURT, F = wall([back + 0.08, PAVILION.n], [back + 0.08, 9.5], [3, 17]), at = (b: number): number => PAVILION.n - b, N = wall([back, 9.57], [10.9, 9.57], [9, 5]), Q = wall([E + 0.05, PAVILION.n - 0.06], [back, PAVILION.n - 0.06], [9, 30]), C = wall([E - 0.05, 23.5], [E - 0.05, 11.9], [8, 17]);
  return [
    glazing(F, [0, at(22.5), at(20.4), at(18.15), at(17.23), at(16.32), at(15.4), at(13.2), at(11.4), at(9.5)], [0, 2.45, SOFFIT], MULLION, DEEPGLASS, 0.07, 0.045), ...doors(F, [at(18.15), at(17.23), at(16.32), at(15.4)], 0.05, 2.4),
    bar(N, 0, N.length + 0.52, 0, SOFFIT, 0.05, DARK), bar(Q, 0, Q.length, 0, SOFFIT, 0.05, CONCRETE), slab(back, 9.5, 9.7, 12.4, 0, 2.35, '#d6d6d1'), pipe(on3(9.2, 16.9, 0), on3(9.2, 16.9, SOFFIT + 0.1), 0.34, CONCRETE, 12),
    slab(back, 9.5, E, PAVILION.n, SOFFIT - 0.12, SOFFIT + 0.12, '#8d9692'), slab(E - 0.4, 11.9, E - 0.05, 23.5, 4.55, SOFFIT, PALE), uprights(C, range(38).map((i) => 0.2 + i * 0.3), 4.58, SOFFIT - 0.03, 0, '#9fa3a0', 0.05), slab(E - 0.5, 9.5, E - 0.05, 11.9, 4.4, SOFFIT, DARK),
  ];
}
function pavilion(): RoofPart[] {
  const { n, s, e, glass, top } = PAVILION, F = wall([glass, s - 0.45], [glass, n + 0.45], [13, 28]), L = F.length, D = wall([E, S], [E, s], [8, 33]), N = wall([e, n], [E, n], [14, 28]);
  return [
    slab(E - 0.05, n - 0.04, e + 0.04, n + 0.49, 0, top + 0.05, CONCRETE), slab(E - 0.05, s - 0.49, e + 0.04, s + 0.04, 0, top + 0.05, CONCRETE), slab(E - 0.05, n - 0.06, e + 0.08, s + 0.06, 4.28, top + 0.12, CONCRETE), slab(E, n + 0.1, e - 0.15, s - 0.1, top + 0.1, top + 0.16, GRAVEL),
    glazing(F, [-0.02, 0.6, 2.7, 3.2, 5.2, L + 0.02], [2.55, 4.35], MULLION, GLASS, 0.07, 0.05), glazing(F, [-0.02, 1.8, 3.6, 5.2, L + 0.02], [0, 2.55], MULLION, DEEPGLASS, 0.07, 0.05), bar(F, 0, L, 2.45, 2.66, 0.14, MULLION), ...doors(F, [5.2, L - 0.05], 0.06, 2.45, 0.15),
    bar(D, 0, D.length, 0, SOFFIT, 0.06, DARK), ...cast(N, [2, 4.2], [2.6], 0, 4.25, 0.05),
  ];
}

function roofs(): RoofPart[] {
  const rim = (a0: number, b0: number, a1: number, b1: number, colour: string): RoofPart => slab(a0, b0, a1, b1, DECK - 0.02, TOP, colour), t = 0.3, { joint, brick, box0, box1, box: b, gap, metal } = NORTH;
  const wellWall = (F: Face): RoofPart => sheet(F, 0, F.length, WELL.floor, DECK + 0.05, range(6).flatMap((r) => range(2).map((c) => ({ s0: (c + 0.2) * (F.length / 2), s1: (c + 0.8) * (F.length / 2), y0: sill(r), y1: sill(r) + 1.7 }))), '#b9bdbd', GLASS);
  const { w, e, n, s } = WELL, y = 27.0, duct = (points: readonly AB[], r: number, up = y): RoofPart[] => run(points.map(([a, q]) => on3(a, q, up)), r, DUCT, 8);
  return [
    rim(WOUT, BN, WOUT + t, TERRACE.n, FLAT), rim(WOUT, BN, brick, BN + t, FLAT), rim(brick - t, BN, brick, joint, FLAT), rim(WOUT, TERRACE.n - t, TERRACE.e, TERRACE.n, STUCCO), rim(W, TERRACE.s, TERRACE.e, TERRACE.s + t, STUCCO), rim(TERRACE.e, TERRACE.n, TERRACE.e + t, TERRACE.s, '#7a838d'),
    rim(W, TERRACE.s, W + t, SLIPPED.n, FLAT), rim(WOUT, SLIPPED.n, WOUT + t, SLIPPED.s, FLAT), rim(W, SLIPPED.s, W + t, BS, FLAT), rim(W, BS - t, SW, BS, FLAT),
    rim(SW, BS, SW + t, S, BLACK), rim(SW, S - t, 4.55, S, BLACK), rim(4.25, 30.4, 6.85, 30.4 + t - 0.6, BLACK), rim(6.55, S - t, E, S, METAL), rim(E - t, EN, E, S, EASTMETAL), rim(metal, EN, E, EN + t, METAL), rim(box1, gap, metal, gap + t, METAL), rim(box0, b, box1, b + t, CYAN), rim(brick, joint, box0, joint + t, MULLION),
    ...nearOnly([[WOUT, BN, TERRACE.n], [W, TERRACE.s, SLIPPED.n], [WOUT, SLIPPED.n, SLIPPED.s], [W, SLIPPED.s, BS]].map(([a, b0, b1]) => slab(a! - 0.05, b0! - 0.03, a! + t, b1!, TOP - 0.02, TOP + 0.05, GROOVE))),
    ...HOUSES.map((h) => slab(h.w - 0.1, h.n - 0.1, h.e + 0.1, h.s + 0.1, DECK, h.top + 0.05, STUCCO)), ...nearOnly(HOUSES.map((h) => slab(h.w - 0.15, h.n - 0.15, h.e + 0.15, h.s + 0.15, h.top, h.top + 0.12, '#8d8272'))), slab(-8.25, -8.1, -8.0, 4.4, DECK, 28.4, WHITE), pipe(on3(-5.4, 2.4, 31.3), on3(-5.4, 2.4, 32.8), 0.12, '#6d3a2c', 8),
    slab(-7.3, 12.3, -2.9, 20.5, DECK, 29.8, PLANT), slab(-7.0, 20.6, -3.4, 23.8, DECK, 29.3, PLANT), ...nearOnly(range(9).map((i) => slab(-7.35, 12.9 + i * 0.85, -2.85, 12.96 + i * 0.85, DECK, 29.84, '#969b9c'))),
    ...nearOnly([...duct([[-1.6, -7], [-1.6, 18.5], [-3, 20.8]], 0.5, 27.4), ...duct([[4.6, -6.5], [6.6, -4], [6.6, 6.4], [5.2, 8.2], [0.2, 8.8], [-1.2, 10.4]], 0.45), ...duct([[-5.2, 23.4], [-5.2, 25.4]], 0.65, 27.4), pipe(on3(-5.2, 25.3, 27.4), on3(-5.2, 25.3, DECK), 0.65, DUCT, 8)]),
    slab(-0.9, -6.8, 1.9, 4.8, DECK, 27.1, WHITE), { ...(slabCrystal(-0.7, -6.6, 1.7, 4.6, 27.05, 27.2)), glass: DEEPGLASS, bands: range(6).map((i) => ({ from: on3(-0.6, -5.7 + i * 1.86, 27.2), to: on3(1.6, -5.7 + i * 1.86, 27.2), width: 1.6 })) },
    ...[wall([w, s], [w, n], [-3, 15]), wall([w, n], [e, n], [2, 5]), wall([e, n], [e, s], [6, 15]), wall([e, s], [w, s], [2, 23])].map(wellWall), slab(w - 0.35, n - 0.35, w, s + 0.35, DECK, 26.7, WHITE), slab(e, n - 0.35, e + 0.35, s + 0.35, DECK, 26.7, WHITE), slab(w, n - 0.35, e, n, DECK, 26.7, WHITE), slab(w, s, e, s + 0.35, DECK, 26.7, WHITE),
  ];
}
const slabCrystal = (a0: number, b0: number, a1: number, b1: number, y0: number, y1: number): RoofPart & { type: 'crystal' } => ({ type: 'crystal', colour: MULLION, corners: rect(a0, b0, a1, b1).flatMap(([a, b]) => [on3(a, b, y0), on3(a, b, y1)]) });

export default {
  osm: 'w8068859',
  name: 'New College Residence',
  style: 'blank', wall: BRICK, roof: GRAVEL, trim: WHITE, glass: GLASS,
  surface: 'brick', mortar: MORTAR,
  doors: [
    { wall: ab(-4.5, NORTH.joint), width: 1.6, height: 2.3, shape: 'rect' }, { wall: ab(1.9, HALL.s), width: 2.4, height: 4, shape: 'rect' }, { wall: ab(-9.6, -20.1), width: 1.5, height: 2.4, shape: 'rect' },
    { wall: ab(-9.6, 17.7), width: 2.4, height: 2.3, shape: 'rect' }, { wall: ab(COURT.back, 16.8), width: 2.4, height: 2.3, shape: 'rect' },
  ],
  roofParts: [...brick(), ...terrace(), ...zinc(), ...northGlass(), ...nameBox(), ...lane(), ...stair(), ...ground(), ...south(), ...grid(), ...opening(), ...hall(), ...pavilion(), ...roofs()],
} satisfies BuildingProfile;
