import type { CrystalPoint } from '../appearance/parts/crystal.ts';
import type { StripWindow } from '../appearance/parts/strip-windows.ts';
import type { BuildingProfile, DoorSpec, RoofPart } from '../appearance/profile.ts';
import { GLYPHS, lettering, textWidth } from './kit/lettering.ts';
import { nearOnly } from './kit/near-only.ts';
import { ringStones, type Face } from './kit/stonework.ts';
import {
  ab, CHAMFER, COLUMN, CORNER, COURT, FRONT, freeFace, GABLE, HOUSE, packFace, PORCH, SIDES, SIGN, sill, STRIP, TOP, TOWER, UPPER, type AB, type Half,
} from './kit/innis-residence-plan.ts';


const BRICK = '#873f28', MORTAR = '#8b5a43';
const MAROON = '#6f382c', GROOVE = '#4a2520', REDPANEL = '#6f3e35';
const STUCCO = '#aaa18f', SIDING = '#8a8270', SLAB = '#a1998a', RIBBED = '#a9a290', RIB = '#c6bfac';
const STONE = '#979084', SMOOTH = '#aba497', ARCH = '#9f9889';
const METAL = '#b4b7b3', SEAM = '#868b88', COPING = '#d3d2cb', GRAVEL = '#8c867b';
const FRAME = '#38332f', GLASS = '#2b3236', BLIND = '#767b74', PANEL = '#4a4642', DOOR = '#1f2021';
const RAIL = '#dcdcd6', AWNING = '#236c5a', TEAK = '#83786b', NAVY = '#1f3258', STEEL = '#6f7a80', PANE = '#a3bdbd', UNDER = '#b8d4fa', WHITE = '#eceae4';

const range = (n: number): number[] => Array.from({ length: n }, (_, i) => i);
const HALVES: readonly Half[] = [SIDES.n, SIDES.s];
const p3 = (a: number, b: number, y: number): CrystalPoint => { const p = ab(a, b); return [p[0], y, p[1]]; };
const block = (pts: readonly AB[], y0: number, y1: number, colour: string): RoofPart => ({ type: 'block', outline: pts.map(([a, b]) => ab(a, b)), y: +y0.toFixed(3), height: +(y1 - y0).toFixed(3), colour });
const box = (h: Half, k0: number, b0: number, k1: number, b1: number, y0: number, y1: number, colour: string): RoofPart => block([[h.d * k0, b0], [h.d * k1, b0], [h.d * k1, b1], [h.d * k0, b1]], y0, y1, colour);

interface Line { F: Face; d: 1 | -1; s(v: number): number }
const line = (h: Half, p: AB, q: AB, free = false): Line => {
  const P: AB = [h.d * p[0], p[1]], Q: AB = [h.d * q[0], q[1]], make = free ? freeFace : packFace, F = h.d > 0 ? make(P, Q) : make(Q, P);
  const along = p[1] === q[1] ? (v: number) => Math.abs(v - p[0]) : p[0] === q[0] ? (v: number) => Math.abs(v - p[1]) : (v: number) => v;
  return { F, d: h.d as 1 | -1, s: (v) => (h.d > 0 ? along(v) : F.length - along(v)) };
};
type Pt = readonly [v: number, y: number];
const solid = (L: Line, pts: readonly Pt[], t0: number, t1: number, colour: string): RoofPart & { type: 'crystal' } => L.F.solid(pts.map(([v, y]) => [L.s(v), y] as const), t0, t1, colour);
const bar = (L: Line, v0: number, v1: number, y0: number, y1: number, out: number, colour: string, from = -0.05): RoofPart & { type: 'crystal' } => solid(L, [[v0, y0], [v1, y0], [v1, y1], [v0, y1]], from, out, colour);
const skin = (L: Line, y0: number, y1: number, colour: string, out = 0.06): RoofPart => L.F.solid([[-out, y0], [L.F.length + out, y0], [L.F.length + out, y1], [-out, y1]], -0.05, out, colour);
const quad = (L: Line, v0: number, v1: number, y0: number, y1: number, t: number): CrystalPoint[] => { const s0 = Math.min(L.s(v0), L.s(v1)), s1 = Math.max(L.s(v0), L.s(v1)); return [L.F.at3(s0, t, y0), L.F.at3(s1, t, y0), L.F.at3(s1, t, y1), L.F.at3(s0, t, y1)]; };
const whole = (L: Line, y0: number, y1: number, t: number): CrystalPoint[] => [L.F.at3(0, t, y0), L.F.at3(L.F.length, t, y0), L.F.at3(L.F.length, t, y1), L.F.at3(0, t, y1)];
const beside = (pts: readonly AB[], d: number): AB[] => pts.map((p, i) => {
  const n = [[pts[i - 1], p], [p, pts[i + 1]]].flatMap(([u, v]) => { if (!u || !v) return []; const l = Math.hypot(v[0] - u[0], v[1] - u[1]); return [[(v[1] - u[1]) / l, (u[0] - v[0]) / l] as const]; });
  const x = n.reduce((t, q) => t + q[0], 0), y = n.reduce((t, q) => t + q[1], 0), k = d / (x * n[0]![0] + y * n[0]![1]);
  return [p[0] + x * k, p[1] + y * k];
});
const mirrored = (h: Half, pts: readonly AB[]): AB[] => { const m = pts.map(([k, b]): AB => [h.d * k, b]); return h.d > 0 ? m : m.reverse(); };
const cap = (h: Half, pts: readonly AB[], y0: number, y1: number, back = 0.28, out = 0.07, colour = COPING): RoofPart[] => { const l = mirrored(h, pts), f = beside(l, out), r = beside(l, -back); return range(l.length - 1).map((i) => block([f[i]!, f[i + 1]!, r[i + 1]!, r[i]!], y0, y1, colour)); };

const WINDOWS: StripWindow[] = [], GROOVES: CrystalPoint[][] = [], REDGROOVES: CrystalPoint[][] = [], RIBS: CrystalPoint[][] = [], SEAMS: CrystalPoint[][] = [], TRANSOMS: RoofPart[] = [], VENTS: RoofPart[] = [];
let count = 0;
const win = (L: Line, v0: number, v1: number, y0: number, y1: number, lights: readonly number[], o: { t?: number; transom?: number; glass?: string } = {}): void => {
  const t = o.t ?? 0, a = Math.min(L.s(v0), L.s(v1)), b = Math.max(L.s(v0), L.s(v1)), l = L.F.at3(a, t, 0), r = L.F.at3(b, t, 0), drawn = [1, 3, 7, 8, 12, 14].includes(count++ % 17);
  WINDOWS.push({ left: [l[0], l[2]], right: [r[0], r[2]], y: y0, height: y1 - y0, lights: L.d > 0 ? lights : [...lights].reverse(), glass: o.glass ?? (drawn ? BLIND : GLASS) });
  if (o.transom !== undefined) TRANSOMS.push(L.F.solid([[a, o.transom - 0.035], [b, o.transom - 0.035], [b, o.transom + 0.035], [a, o.transom + 0.035]], t, t + 0.08, FRAME));
};
const W = 0.62, NARROW = [1, 2.1], WIDE = [2.1, 1];
const lowSill = (n: number): number => (n === 1 ? 1.08 : sill(n));
const column = (L: Line, v: number, floors: readonly number[], flip = false, t = 0): void => { for (const n of floors) win(L, v - W, v + W, lowSill(n), lowSill(n) + 1.5, flip ? WIDE : NARROW, { t: n === 1 ? Math.max(t, 0.06) : t }); };
const pair = (L: Line, v0: number, v1: number, floors: readonly number[], t = 0): void => { for (const n of floors) win(L, v0, v1, lowSill(n), lowSill(n) + 1.5, [1, 2, 0.7, 2, 1], { t }); };
const GLAZED = [[0.53, 2.53], [3.2, 5.35], [6.0, 8.1], [8.8, 10.85], [11.55, 13.6], [14.25, 16.3], [17.0, 19.05]] as const;
const glazed = (L: Line, v0: number, v1: number, floors: readonly number[], lights: readonly number[], t = 0.06): void => { for (const n of floors) { const [y0, y1] = GLAZED[n - 1]!; win(L, v0, v1, y0, y1, lights, { t, transom: y0 + 0.5 }); } };
const ALL = [1, 2, 3, 4, 5, 6, 7], UP = [3, 4, 5, 6, 7], LOW2 = [1, 2];

const foot = (L: Line, v0: number, v1: number, gaps: readonly AB[] = []): RoofPart[] => {
  const cuts = [v0, ...gaps.flat(), v1];
  return range(cuts.length / 2).flatMap((i): RoofPart[] => {
    const a = L.s(cuts[2 * i]!), b = L.s(cuts[2 * i + 1]!), lo = Math.min(a, b), hi = Math.max(a, b);
    if (hi - lo < 0.06) return [];
    const s0 = lo < 0.03 ? -0.07 : lo, s1 = hi > L.F.length - 0.03 ? L.F.length + 0.07 : hi;
    const run = (y: number, height: number, out: number, colour: string, surface?: 'rough-stone'): RoofPart => ({ type: 'wallCourse', path: [L.F.at(s0, out), L.F.at(s1, out)], y, height, depth: out + 0.03, colour, ...(surface ? { surface, mortar: '#7d776c' } : {}) });
    return [run(0, 1.15, 0.07, STONE, 'rough-stone'), run(1.15, 0.27, 0.05, SMOOTH)];
  });
};
const footAll = (L: Line, a: number, b: number): RoofPart[] => foot(L, a, b);
const BAND = { y: TOP.ribs, out: 0.13 } as const;
const wingWall = (L: Line, o: { from?: number; red?: boolean; siding?: boolean; to?: number } = {}): RoofPart[] => {
  const { from = TOP.brick, red = false, siding = !red, to = TOP.wing } = o;
  RIBS.push(whole(L, BAND.y + 0.05, to, BAND.out));
  if (siding) for (const n of [3, 4, 5, 6]) if (sill(n) > from - 0.3) GROOVES.push(whole(L, Math.max(from, sill(n) - 0.12), sill(n) + 1.62, 0.06));
  return [skin(L, from, BAND.y, red ? REDPANEL : STUCCO), skin(L, BAND.y, to, RIBBED, BAND.out), ...nearOnly([skin(L, BAND.y - 0.06, BAND.y + 0.02, COPING, BAND.out + 0.02), skin(L, from - 0.05, from + 0.03, red ? MAROON : SLAB, 0.08)])];
};
const T7 = BAND.out;
const up = (L: Line, v: number, floors: readonly number[], flip = false): void => { for (const n of floors) column(L, v, [n], flip, n === 7 ? T7 : n < 3 ? 0 : 0.06); };
const upPair = (L: Line, v0: number, v1: number, floors: readonly number[]): void => { for (const n of floors) pair(L, v0, v1, [n], n === 7 ? T7 : n < 3 ? 0 : 0.06); };

const figure = (L: Line, v0: number, v1: number, w: number, floors: readonly number[], t = 0): RoofPart[] => {
  const lo = Math.min(v0, v1), hi = Math.max(v0, v1);
  return floors.flatMap((n, i): RoofPart[] => {
    const y0 = sill(n), y1 = y0 + 1.5;
    win(L, lo, lo + w, y0, y1, NARROW, { t: t + 0.03 }); win(L, hi - w, hi, y0, y1, WIDE, { t: t + 0.03 });
    REDGROOVES.push(quad(L, lo + w, hi - w, y0, y1, t + 0.05));
    return [bar(L, lo + w - 0.02, hi - w + 0.02, y0, y1, t + 0.05, MAROON), ...(i > 0 ? [bar(L, lo, hi, sill(floors[i - 1]!) + 1.5, y0, t + 0.04, STUCCO)] : [])];
  });
};
const doorway = (L: Line, v0: number, v1: number, y1: number, n: number, t = 0.05, colour = DOOR): RoofPart[] => {
  const head = Math.min(2.2, y1 - 0.2);
  win(L, v0, v1, 0.03, y1, range(n).map(() => 1), { t });
  const lo = Math.min(L.s(v0), L.s(v1)), hi = Math.max(L.s(v0), L.s(v1)), w = (hi - lo) / n;
  return nearOnly([L.F.solid([[lo, head - 0.05], [hi, head - 0.05], [hi, head + 0.05], [lo, head + 0.05]], t, t + 0.09, colour), L.F.solid([[lo, 0.02], [hi, 0.02], [hi, 0.24], [lo, 0.24]], t, t + 0.09, colour),
    ...range(n).map((i) => { const x = lo + (i + (i % 2 ? 0.14 : 0.82)) * w; return L.F.solid([[x, 0.85], [x + 0.045, 0.85], [x + 0.045, 1.35], [x, 1.35]], t + 0.05, t + 0.14, '#b6b4ad'); })]);
};
const rails = (h: Half, pts: readonly AB[], y: number, height: number, bars: readonly number[], colour = RAIL): RoofPart[] => nearOnly([...bars.flatMap((v) => cap(h, pts, y + v - 0.025, y + v + 0.025, 0.02, 0.03, colour)),
  ...pts.slice(1).flatMap(([k, b], i) => { const [k0, b0] = pts[i]!, n = Math.max(1, Math.round(Math.hypot(k - k0, b - b0) / 1.2)); return range(n + 1).map((j) => { const x = k0 + ((k - k0) * j) / n, z = b0 + ((b - b0) * j) / n; return box(h, x - 0.025, z - 0.025, x + 0.025, z + 0.025, y, y + height, colour); }); })]);
const lean = (h: Half, k0: number, y0: number, k1: number, y1: number, b0: number, b1: number, thick = 0.14, colour = METAL): RoofPart => {
  const c = (k: number, b: number, y: number): CrystalPoint => p3(h.d * k, b, y), f = [c(k0, b0, y0), c(k0, b1, y0), c(k1, b1, y1), c(k1, b0, y1)];
  SEAMS.push((h.d > 0) === (k1 > k0) ? f : [...f].reverse());
  return { type: 'crystal', colour, corners: [...f, ...f.map(([x, y, z]): CrystalPoint => [x, y - thick, z])] };
};

const B = FRONT.b, OUT = FRONT.out;
const brick = (h: Half, pts: readonly AB[], y0: number, y1: number, depth = 0.22): RoofPart => ({ type: 'wallCourse', path: mirrored(h, pts).map(([a, b]) => ab(a, b)), y: y0, height: +(y1 - y0).toFixed(3), depth, surface: 'brick', mortar: MORTAR, colour: BRICK });
const mirrorBlock = (h: Half, pts: readonly AB[], y0: number, y1: number, colour: string): RoofPart => block(pts.map(([k, b]): AB => [h.d * k, b]), y0, y1, colour);
const [BAY0, BAY1] = FRONT.squareBay, BAYSPLIT = 9.4, BOXY = 8.08;
const street = (h: Half): RoofPart[] => {
  const north = h.d < 0, L = line(h, [0, B], [FRONT.block, B]), low = north ? 0.5 : 0.05;
  column(L, 3.15, [2, 3, 4], true); column(L, 12.5, [2, 3, 4], false);
  const shop = (v0: number, v1: number, y0: number): void => win(L, v0, v1, y0, 2.6, [1, 1.35, 1.35], { t: 0.06, transom: 2.05 });
  shop(2.75, 5.3, 0.04); shop(7.0, 9.5, low); shop(10.9, 13.5, low);
  VENTS.push(...([5.15, 4.95] as const).flatMap((v, i) => [2, 3, 4].filter((n) => (n + i) % 2 === 0 || i === 0).map((n) => bar(L, v - 0.2, v + 0.2, sill(n) + 1.32, sill(n) + 1.5, 0.05, '#5a3a30'))));
  const F = line(h, [BAY0, OUT], [BAYSPLIT, OUT], true), X = line(h, [BAY0, OUT - 0.08], [BAY1, OUT - 0.08], true);
  for (const n of [2, 3]) win(F, 6.1, 9.32, sill(n), sill(n) + 1.5, [1, 2, 0.7, 2, 1], { t: 0.01 });
  win(X, 6.0, 9.35, sill(4) - 0.03, sill(4) + 1.5, [1, 2, 0.7, 2, 1], { t: 0.01 });
  REDGROOVES.push(quad(X, 9.6, BAY1, BOXY + 0.1, TOP.block - 0.1, 0));
  return [
    ...foot(L, PORCH.k + 0.35, FRONT.block, [[2.72, 5.33], ...(north ? [] : [[6.97, 9.53], [10.87, 13.53]] as AB[])]),
    ...[[2.75, 5.3], [7.0, 9.5], [10.9, 13.5]].map(([a, b]) => bar(L, a!, b!, 2.57, 2.66, 0.05, SLAB)),
    brick(h, [[BAY0, B], [BAY0, OUT], [BAYSPLIT, OUT], [BAY1, B]], 2.65, BOXY), mirrorBlock(h, [[BAY0 + 0.1, B + 0.1], [BAY0 + 0.1, OUT + 0.1], [BAYSPLIT - 0.05, OUT + 0.1], [BAY1 - 0.15, B + 0.1]], 2.63, BOXY, SLAB),
    ...[2, 3].flatMap((n) => nearOnly([bar(F, 5.83, 6.1, sill(n), sill(n) + 1.5, 0.03, PANEL)])),
    box(h, BAY0, OUT - 0.08, BAY1, B + 0.05, BOXY, TOP.block + 0.08, MAROON),
    ...nearOnly([bar(X, 5.9, 9.5, 9.0, 9.15, 0.14, SLAB, 0), bar(X, 9.42, 9.53, 9.0, 12.0, 0.17, SLAB, 0)]),
    ...cap(h, [[PORCH.k, B], [BAY0, B]], TOP.block, TOP.block + 0.12), ...cap(h, [[BAY0, B + 0.2], [BAY0, OUT - 0.08], [BAY1, OUT - 0.08], [BAY1, B + 0.2]], TOP.block + 0.06, TOP.block + 0.18, 0.25, 0.05), ...cap(h, [[BAY1, B], [FRONT.block, B], [FRONT.block, TOWER.b0]], TOP.block, TOP.block + 0.12),
    bar(L, PORCH.k - 0.05, 4.8, 9.03, 9.17, 0.14, SLAB), bar(L, PORCH.k - 0.05, PORCH.k + 0.18, 5.05, 9.1, 0.12, SLAB),
  ];
};
const A0 = packFace([-FRONT.block, B], [FRONT.block, B]), sA = (a: number): number => a + FRONT.block;
const IN: Line = { F: packFace([-PORCH.k, FRONT.void], [PORCH.k, FRONT.void]), d: 1, s: (v) => v + PORCH.k };
const AX: Line = { F: A0, d: 1, s: sA };
const ARCHED = { y: 2.48, r: 1.73, deep: 0.51 } as const;
const ENTRANCE: RoofPart[] = [
  ...doorway(IN, -1.73, 1.73, 2.6, 4, 0.1), bar(IN, -PORCH.k, PORCH.k, 2.6, 3.27, 0.16, SLAB), bar(IN, -PORCH.k, PORCH.k, 3.2, PORCH.clear, 0.04, SLAB),
  { ...IN.F.solid([...range(9).map((i): [number, number] => [PORCH.k - 1.5 * Math.cos((Math.PI * i) / 8), 3.5 + 1.42 * Math.sin((Math.PI * i) / 8)]), [PORCH.k + 1.5, 3.32], [PORCH.k - 1.5, 3.32]], 0, 0.12, FRAME), glass: GLASS, bands: [{ from: IN.F.at3(PORCH.k, 0.12, 3.35), to: IN.F.at3(PORCH.k, 0.12, 4.9), width: 2.9 }] },
  ...nearOnly([-0.5, 0.5].map((v) => bar(IN, v - 0.03, v + 0.03, 3.32, 4.8, 0.2, FRAME, 0.1))),
  block([[-PORCH.k, B - 0.02], [PORCH.k, B - 0.02], [PORCH.k, FRONT.void + 0.02], [-PORCH.k, FRONT.void + 0.02]], PORCH.clear - 0.06, PORCH.clear + 0.02, SLAB),
  ...ringStones(A0, sA(0), 2 * ARCHED.r, ARCHED.y, ARCH, { deep: ARCHED.deep, out: 0.5, k: 12, t0: -0.1 }),
  ...[-1, 1].flatMap((d): RoofPart[] => { const lo = Math.min(d * ARCHED.r, d * (ARCHED.r + ARCHED.deep)), hi = lo + ARCHED.deep, F = freeFace([lo - 0.06, B - 0.55], [hi + 0.06, B - 0.55]);
    return [bar(AX, lo, hi, 1.45, ARCHED.y, 0.5, ARCH, -0.1), block([[lo - 0.02, B - 0.5], [hi + 0.02, B - 0.5], [hi + 0.02, B + 0.1], [lo - 0.02, B + 0.1]], 0, 1.3, STONE),
      { type: 'wallCourse', path: [[lo - 0.06, B + 0.05], [lo - 0.06, B - 0.55], [hi + 0.06, B - 0.55], [hi + 0.06, B + 0.05]].map(([a, b]) => ab(a!, b!)), y: 0, height: 1.3, depth: 0.1, colour: STONE, surface: 'rough-stone', mortar: '#7d776c' }, F.solid([[-0.05, 1.3], [F.length + 0.05, 1.3], [F.length + 0.05, 1.48], [-0.05, 1.48]], -0.62, 0.05, SMOOTH)]; }),
  ...nearOnly([...[-0.3, 0.3].map((v) => AX.F.solid([[sA(v) - 0.05, 4.65], [sA(v) + 0.05, 4.65], [sA(v) + 0.05, 5.4], [sA(v) - 0.05, 5.4]], 0.28, 0.42, SLAB)), ...[4.85, 5.02].map((y) => bar(AX, -0.3, 0.3, y, y + 0.05, 0.38, SLAB, 0.32))]),
];
const BAYR = 2.28, BAYC = 1.53;
const arc = (r: number, n = 8): AB[] => { const q = Math.asin(1.93 / BAYR); return range(n + 1).map((i): AB => { const w = -q + (2 * q * i) / n; return [r * Math.sin(w), BAYC - r * Math.cos(w)]; }); };
const drum = (y0: number, y1: number, r: number, colour: string): RoofPart => block([...arc(r), [1.9, B + 0.05], [-1.9, B + 0.05]], y0, y1, colour);
const ROUND: RoofPart[] = ((): RoofPart[] => {
  const q = Math.asin(1.93 / BAYR), cut = [-1, -0.66, -0.17, 0.17, 0.66, 1].map((k) => k * q), at = (w: number, r: number): AB => [r * Math.sin(w), BAYC - r * Math.cos(w)];
  for (const [y0, y1] of [[5.85, 7.92], [8.45, 10.62]] as const) for (const i of range(5)) { const F = freeFace(at(cut[i]!, BAYR - 0.08), at(cut[i + 1]!, BAYR - 0.08)), L: Line = { F, d: 1, s: (v) => v }; win(L, 0.01, F.length - 0.01, y0, y1, [1], { t: 0.01, transom: y0 + 0.5, glass: GLASS }); }
  return [
    drum(5.2, 5.88, BAYR, SLAB), drum(7.9, 8.47, BAYR, SLAB), drum(10.6, 11.25, BAYR, SLAB), drum(5.8, 10.7, BAYR - 0.16, PANEL),
    ...nearOnly([drum(5.42, 5.45, BAYR + 0.012, '#79746a'), drum(5.64, 5.67, BAYR + 0.012, '#79746a'), drum(8.17, 8.2, BAYR + 0.012, '#79746a'), drum(10.9, 10.93, BAYR + 0.012, '#79746a')]),
    ...[11.62, 12.32].flatMap((y) => { const f = arc(BAYR + 0.03, 10), r = arc(BAYR - 0.05, 10); return range(10).map((i) => block([f[i]!, f[i + 1]!, r[i + 1]!, r[i]!], y, y + 0.09, RAIL)); }),
    ...nearOnly(arc(BAYR - 0.01, 6).map(([a, b]) => block([[a - 0.03, b - 0.03], [a + 0.03, b - 0.03], [a + 0.03, b + 0.03], [a - 0.03, b + 0.03]], 11.2, 12.36, RAIL))),
    ...cap(SIDES.s, [[-PORCH.k, B], [PORCH.k, B]], TOP.block, TOP.block + 0.12),
  ];
})();

const recess = (h: Half): RoofPart[] => {
  const L = line(h, [FRONT.block, FRONT.recess], [FRONT.gable, FRONT.recess]), k0 = FRONT.block, k1 = FRONT.gable;
  glazed(L, k0 + 0.12, k1 - 0.12, h.d < 0 ? [1, 2, 3, 4] : [2, 3, 4], [2.3, 1], 0.05);
  if (h.d > 0) { win(L, k0 + 0.12, k1 - 0.12, 0.1, 1.95, [2.3, 1], { t: 0.05 }); GROOVES.push(quad(L, k0 + 0.12, k1 - 0.12, 2.02, 2.6, 0.06)); }
  return [
    skin(L, 0, TOP.recess, SLAB, 0.05), ...foot(line(h, [k0, B], [k0, FRONT.recess]), B, FRONT.recess), ...foot(line(h, [k1, FRONT.recess], [k1, B]), FRONT.recess, B), ...cap(h, [[k0, FRONT.recess], [k1, FRONT.recess]], TOP.recess - 0.02, TOP.recess + 0.1, 0.25, 0.06),
    ...rails(h, [[k0 + 0.1, FRONT.recess + 0.1], [k1 - 0.05, FRONT.recess + 0.1]], TOP.recess + 0.08, 0.72, [0.12, 0.32, 0.52, 0.72]),
    ...(h.d < 0 ? [mirrorBlock(h, [[k0 + 0.02, 2.3], [k1, 2.3], [k1, 2.42], [k0 + 0.02, 2.42]], TOP.recess, 13.2, TEAK), mirrorBlock(h, [[k0 - 0.1, 2.3], [k0 + 0.02, 2.3], [k0 + 0.02, 6.9], [k0 - 0.1, 6.9]], TOP.recess, 13.2, TEAK),
      { type: 'scoreLines' as const, dir: 'ribs' as const, pitch: 0.24, width: 0.05, out: 0.02, colour: '#4a4038', faces: [whole(line(h, [k0, 2.3], [k1, 2.3], true), 11.6, 13.2, 0), whole(line(h, [k0 - 0.1, 6.9], [k0 - 0.1, 2.3], true), 12.2, 13.2, 0)] }] : []),
  ];
};

const G0 = FRONT.gable, G1 = FRONT.house, GB = OUT - 0.08, GBACK = 7.0;
const gableY = (k: number): number => GABLE.low + ((k - G0) / (G1 - G0)) * (GABLE.high - GABLE.low);
const gable = (h: Half): RoofPart[] => {
  const north = h.d < 0, F = line(h, [G0, OUT], [18.65, OUT], true), S = line(h, [18.65, OUT], [20.6, B], true), X = line(h, [G0, GB], [G1, GB], true), L = line(h, [G0, B], [FRONT.houseEnd, B]), O = line(h, [G1, GB], [G1, GBACK], true);
  for (const n of [2, 3]) { win(F, G0 + 0.1, 18.58, sill(n), sill(n) + 1.5, [1, 2], { t: 0.01 }); win(S, 0.07, 1.75, sill(n), sill(n) + 1.5, [2, 1], { t: 0.01 }); }
  win(X, 17.42, 20.0, sill(4) - 0.03, sill(4) + 1.55, [1, 2, 0.6, 2, 1], { t: 0.01 });
  if (north) column(L, 19.45, [1]); else win(L, 18.8, 20.1, 0.04, 2.6, [1, 1.6], { t: 0.02, transom: 1.95 });
  const pts: Pt[] = [[G0, BOXY - 0.03], [G1, BOXY - 0.03], [G1, GABLE.high], [G0, GABLE.low]];
  const boards = ([[G0 + 0.3, 12.62], [20.0, 12.62], [20.0, 14.6], [19.4, 14.5]] as const).map(([k, y]) => X.F.at3(X.s(k), 0, y));
  REDGROOVES.push(h.d > 0 ? boards : boards.reverse());
  REDGROOVES.push(quad(X, 20.1, G1 - 0.05, 8.1, 12.4, 0));
  const lid = (k0: number, k1: number, b0: number, b1: number): RoofPart => lean(h, k0, gableY(k0) + 0.16, k1, gableY(k1) + 0.16, b0, b1);
  return [
    brick(h, [[G0, FRONT.recess], [G0, OUT], [18.65, OUT], [20.6, B]], 2.65, BOXY), mirrorBlock(h, [[G0 + 0.1, B + 0.1], [G0 + 0.1, OUT + 0.1], [18.6, OUT + 0.1], [20.4, B + 0.1]], 2.63, BOXY, SLAB),
    solid(X, pts, -(B + 0.04 - GB), 0, MAROON), solid(X, [[G0, 12.1], [G1, 12.1], [G1, GABLE.high], [G0, GABLE.low]], -(GBACK - GB), -(B - GB), MAROON),
    bar(O, B + 0.9, B + 1.5, 14.6, 15.6, 0.04, STUCCO),
    ...nearOnly([bar(X, 16.85, 20.5, 9.0, 9.15, 0.14, SLAB, 0), bar(X, 20.14, 20.26, 9.0, 12.2, 0.17, SLAB, 0), bar(X, 16.88, 17.42, 9.2, 10.85, 0.02, PANEL, -0.02), bar(X, 20.03, 20.07, 8.05, 14.95, 0.012, GROOVE, -0.02)]),
    lid(G0 - 0.18, G1 + 0.1, GB - 0.1, 4.5), lid(19.2, G1 + 0.1, 4.5, GBACK), mirrorBlock(h, [[G0 + 0.05, 4.5], [19.3, 4.5], [19.3, UPPER], [G0 + 0.05, UPPER]], 11.4, 14.35, STUCCO), ...cap(h, [[G0 + 0.05, UPPER], [G0 + 0.05, 4.5], [19.3, 4.5]], 14.3, 14.42, 0.2, 0.04, SLAB),
    ...nearOnly([bar(line(h, [G0 + 0.05, UPPER], [G0 + 0.05, 4.5], true), 5.4, 6.3, TOP.recess, 13.5, 0.05, DOOR)]),
  ];
};
const house = (h: Half): RoofPart[] => {
  const north = h.d < 0, L = line(h, [G1, B], [HOUSE.flat, B]), R = line(h, [HOUSE.flat, B], [FRONT.houseEnd, B]), W0 = line(h, [G0, B], [FRONT.houseEnd, B]);
  column(W0, 25.35, [4]);
  win(W0, 22.42, 23.43, 9.3, 10.87, [1, 1.7], { t: 0.04 }); win(W0, 22.42, 23.43, 12.1, 13.65, [1, 1.7], { t: 0.04 });
  if (north) { column(W0, 22.6, [1]); column(W0, 25.7, [1]); } else win(W0, 21.75, 25.85, 0.04, 2.64, [1, 1, 1, 1], { t: 0.02, transom: 2.1 });
  const slope = (y: number): number => FRONT.houseEnd - ((y - HOUSE.low) / (HOUSE.top - HOUSE.low)) * (FRONT.houseEnd - HOUSE.flat), steps = 8, y0 = TOP.block, dy = (HOUSE.top - y0) / steps;
  return [
    ...foot(W0, G0, FRONT.houseEnd, north ? [] : [[18.77, 20.13], [21.72, 25.88]]),
    ...(north ? [] : [bar(W0, 21.75, 25.85, 2.6, 2.7, 0.06, SLAB)]),
    bar(W0, 22.35, 23.5, 9.2, HOUSE.top - 0.05, 0.04, STUCCO), ...figure(W0, 22.1, 26.1, 1.2, [2, 3]),
    ...range(steps).flatMap((i): RoofPart[] => { const a = y0 + i * dy, b = a + dy; return [brick(h, [[HOUSE.flat - 0.02, B], [slope(b), B]], a, b, 0.3), solid(R, [[slope(b) - 0.01, a], [slope(a), a], [slope(b) - 0.01, b]], -0.3, 0, BRICK)]; }),
    lean(h, FRONT.houseEnd + 0.12, HOUSE.low + 0.1, HOUSE.flat, HOUSE.top + 0.18, B - 0.08, UPPER, 0.16), solid(line(h, [HOUSE.flat, B + 0.3], [FRONT.houseEnd, B + 0.3], true), [[HOUSE.flat, 12.1], [FRONT.houseEnd, 12.1], [HOUSE.flat, HOUSE.top + 0.02]], -(UPPER - B - 0.3), 0, STUCCO),
    ...cap(h, [[G1, B], [HOUSE.flat, B]], HOUSE.top, HOUSE.top + 0.14), ...nearOnly([bar(L, G1, HOUSE.flat, HOUSE.top - 0.03, HOUSE.top + 0.02, 0.04, SLAB)]),
  ];
};
const ends = (h: Half): RoofPart[] => {
  const north = h.d < 0, E = FRONT.houseEnd, F = line(h, [E, COLUMN.b], [COLUMN.k, COLUMN.b]), S = line(h, [COLUMN.k, COLUMN.b], [COLUMN.k, CORNER.b]), C = line(h, [E, CORNER.b], [CORNER.k, CORNER.b]), D = line(h, [CORNER.k, CORNER.b], [CORNER.k, h.corner]);
  glazed(F, E + 0.12, COLUMN.k - 0.06, north ? [1, 2, 3, 4] : [2, 3, 4], [2.2, 1]); glazed(S, COLUMN.b + 0.06, CORNER.b - 0.12, north ? [1, 2, 3, 4] : [2, 3, 4], [1, 1.3]);
  const deep = 1.35, red = north ? 8.4 : 9.1;
  for (const [y0, y1] of [[11.0, 13.1], [13.72, 15.85]] as const) { win(C, E + 0.15, CORNER.k + 0.02, y0, y1, [1, 1.5, 1.5, 1], { t: 0.1, transom: y0 + 0.5 }); win(D, CORNER.b - 0.02, CORNER.b + deep, y0, y1, [1], { t: 0.1, transom: y0 + 0.5 }); }
  return [
    skin(F, north ? 0 : 2.62, COLUMN.top, SLAB), skin(S, north ? 0 : 2.62, COLUMN.top, SLAB), ...cap(h, [[E, COLUMN.b], [COLUMN.k, COLUMN.b], [COLUMN.k, CORNER.b]], COLUMN.top - 0.02, COLUMN.top + 0.1, 0.25, 0.09),
    ...rails(h, [[E + 0.1, COLUMN.b + 0.12], [COLUMN.k - 0.12, COLUMN.b + 0.12], [COLUMN.k - 0.12, CORNER.b - 0.05]], COLUMN.top + 0.08, 0.72, [0.12, 0.42, 0.72]),
    skin(C, TOP.cornerBrick, CORNER.box, STUCCO), skin(C, CORNER.box, CORNER.top + 0.05, MAROON, 0.1), bar(D, CORNER.b, red, CORNER.box, CORNER.top + 0.05, 0.1, MAROON),
    ...foot(C, COLUMN.k, CORNER.k), ...foot(line(h, [E, B], [E, COLUMN.b]), B, COLUMN.b), ...cap(h, [[E, CORNER.b], [CORNER.k, CORNER.b], [CORNER.k, UPPER]], CORNER.top, CORNER.top + 0.16, 0.28, 0.13, MAROON),
    ...(north ? [] : [...doorway(F, E + 0.1, COLUMN.k + 0.06, 2.6, 2, 0.05), ...doorway(S, COLUMN.b - 0.06, CORNER.b - 0.1, 2.6, 2, 0.05)]),
  ];
};

const wings = (h: Half): RoofPart[] => {
  const north = h.d < 0, K = CORNER.k, [st0, st1] = h.stack, [sb0, sb1] = STRIP.b, inB = h.inner + STRIP.deep;
  const L = (p: AB, q: AB): Line => line(h, p, q);
  const west = L([FRONT.block, UPPER], [K, UPPER]), corner = L([K, CORNER.b], [K, h.corner]), cornerEast = L([K, h.corner], [h.link, h.corner]), link = L([h.link, h.corner], [h.link, st0]);
  const st = [L([h.link, st0], [h.stackIn, st0]), L([h.stackIn, st0], [h.stackIn, st1]), L([h.stackIn, st1], [h.outer, st1])] as const, outer = L([h.outer, st1], [h.outer, h.lounge]);
  const lounge = [L([h.outer, h.lounge], [h.loungeIn, h.lounge]), L([h.loungeIn, h.lounge], [h.loungeIn, h.loungeB]), L([h.loungeIn, h.loungeB], [h.turn, h.loungeB])] as const;
  const greyTurn = L([h.turn, h.loungeB], [h.turn, h.greyEnd]), grey = L([h.turn, h.greyEnd], [h.step, h.greyEnd]), redTurn = L([h.step, h.greyEnd], [h.step, h.end]), red = L([h.step, h.end], [h.blockIn, h.end]);
  const side = L([h.blockIn, h.end], [h.blockIn, h.block]), nook = L([h.blockIn, h.block], [h.inner, h.block]), court1 = L([h.inner, h.block], [h.inner, sb1]), strip = L([inB, sb1], [inB, sb0]), court2 = L([h.inner, sb0], [h.inner, TOWER.b1]);
  win(west, 14.55, 17.15, 17.5, 19.05, [1, 2, 0.7, 2, 1], { t: T7 }); win(west, 14.55, 17.15, sill(6), sill(6) + 1.5, [1, 2, 0.7, 2, 1], { t: 0.06 });
  if (north) { up(west, 22.95, [6, 7]); up(west, 25.95, [6, 7]); } else upPair(west, 23.1, 26.0, [6, 7]);
  const parts: RoofPart[] = [];
  if (north) { parts.push(...figure(corner, 6.2, 10.3, 1.2, [2, 3])); upPair(corner, 6.75, 9.75, [4, 7]); up(corner, 13.4, [2, 3, 4, 5, 6, 7]); up(corner, 10.2, [5, 6]); }
  else { up(corner, 8.35, [2, 3, 4, 7]); parts.push(...figure(corner, 10.1, 14.1, 1.2, [2, 3])); up(corner, 10.72, [4, 5, 6, 7]); up(corner, 13.48, [4, 5, 6, 7], true); win(corner, 7.6, 9.1, 0.05, 2.6, [1, 1.6], { t: 0.02, transom: 1.95 }); parts.push(...doorway(corner, 10.4, 14.1, 2.6, 4, 0.03)); }
  up(link, h.corner + 1.4, ALL); up(link, h.corner + 4.0, ALL, true);
  glazed(st[1], st0 + 0.1, st1 - 0.1, ALL, [1, 1.2]);
  const o0 = north ? -1.05 : 0;
  for (const b of [38.9, 36.1, 33.0, 30.05]) column(outer, b + o0, LOW2); up(outer, 26.95 + o0, ALL);
  upPair(outer, 36.15 + o0, 39.05 + o0, UP); upPair(outer, 30.35 + o0, 33.25 + o0, UP);
  glazed(lounge[1], h.lounge + 0.1, h.loungeB + 0.02, ALL, [1, 2]); glazed(lounge[2], h.loungeIn + 0.02, h.turn + 0.1, ALL, [2, 1]);
  up(grey, (h.turn + h.step) / 2, [2, 3, 4, 5, 6, 7]);
  const kS = h.step - 2.1, kQ = h.blockIn + 3.25;
  up(red, kS, ALL); upPair(red, kQ - 1.45, kQ + 1.45, [4, 5, 6, 7]);
  for (const n of [2, 3]) { win(red, kQ + 0.75, kQ + 1.85, sill(n), sill(n) + 1.5, [1, 1.6], { t: n < 3 ? 0.03 : 0.06 }); win(red, kQ - 1.85, kQ - 0.75, sill(n), sill(n) + 1.5, [1.6, 1], { t: n < 3 ? 0.03 : 0.06 }); parts.push(bar(red, kQ - 0.77, kQ + 0.77, sill(n), sill(n) + 1.5, 0.08, STUCCO)); GROOVES.push(quad(red, kQ - 0.77, kQ + 0.77, sill(n), sill(n) + 1.5, 0.08)); }
  parts.push(...nearOnly([bar(red, h.step - 5.6, h.step - 3.2, 0, 2.5, 0.06, '#5c5a55'), bar(red, h.step - 5.7, h.step - 3.1, 2.5, 2.62, 0.09, SLAB)]));
  upPair(side, 35.35, 38.25, [2, 3, 4, 5, 6, 7]); column(side, 35.4, [1]); column(side, 38.2, [1]);
  glazed(nook, h.inner - 0.1, h.inner - 1.75, ALL, [1, 1.4]); glazed(court1, h.block - 0.08, h.block - 2.3, ALL, [1, 1.4]);
  up(court1, 28.2, ALL); glazed(strip, sb1 - 0.12, sb0 + 0.12, [2, 3, 4, 5, 6, 7], [1, 1.2]); win(strip, sb1 - 0.12, sb0 + 0.12, 0.35, 2.6, [1, 1.2], { t: 0.06, transom: 0.95 });
  up(court2, 22.75, ALL); up(court2, 19.4, ALL, true);
  const stucco = [link, st[0], st[1], st[2], outer, lounge[0], lounge[1], lounge[2], greyTurn, grey, nook, court1, strip, court2];
  const cheeks = [L([h.inner, sb1], [inB, sb1]), L([inB, sb0], [h.inner, sb0])];
  const glassy: readonly Line[] = [st[1], lounge[1], lounge[2], strip];
  const roofline: AB[] = [[FRONT.block, UPPER], [K, UPPER], [K, h.corner], [h.link, h.corner], [h.link, st0], [h.stackIn, st0], [h.stackIn, st1], [h.outer, st1], [h.outer, h.lounge - 0.6]];
  const roofline2: AB[] = [[h.turn, h.greyEnd], [h.step, h.greyEnd], [h.step, h.end], [h.blockIn, h.end], [h.blockIn, h.block], [h.inner, h.block], [h.inner, sb1], [inB, sb1], [inB, sb0], [h.inner, sb0], [h.inner, TOWER.b1]];
  return [
    ...parts,
    ...wingWall(L([FRONT.block, TOWER.b1], [FRONT.block, UPPER]), { from: 11.4, siding: false }), ...wingWall(west, { from: 11.4, siding: false }), ...wingWall(corner, { from: TOP.cornerBrick, siding: false }), ...wingWall(cornerEast, { from: TOP.cornerBrick, siding: false }),
    ...stucco.flatMap((l) => (glassy.includes(l) ? [skin(l, 0, TOP.wing, SLAB)] : wingWall(l))), ...[redTurn, red, side].flatMap((l) => wingWall(l, { red: true })),
    bar(nook, h.inner, h.inner - 1.85, 0, TOP.ribs, 0.066, SLAB), bar(court1, h.block, h.block - 2.4, 0, TOP.ribs, 0.066, SLAB), ...foot(nook, h.blockIn, h.inner - 1.87),
    ...cheeks.map((l) => skin(l, TOP.brick, TOP.wing, SLAB, 0.05)),
    ...foot(corner, CORNER.b, h.corner, north ? [] : [[7.57, 9.13], [10.37, 14.13]]),
    ...[[cornerEast, K, h.link], [link, h.corner, st0], [outer, st1, h.lounge], [grey, h.turn, h.step], [redTurn, h.greyEnd, h.end], [red, h.step, h.blockIn], [side, h.end, h.block], [court1, h.block - 2.4, sb1], [court2, sb0, CHAMFER.b]].flatMap(([l, a, b]) => footAll(l as Line, a as number, b as number)),
    ...cap(h, roofline, TOP.wing - 0.04, TOP.wing + 0.14, 0.3, 0.2), ...cap(h, roofline2, TOP.wing - 0.04, TOP.wing + 0.14, 0.3, 0.2),
    ...((): RoofPart[] => { const b0 = h.lounge - 0.7, b1 = h.loungeB + 0.25, k0 = h.turn - 0.1, k1 = h.loungeIn + 0.2, y0 = 21.35, y1 = 20.35, c = (k: number, b: number, y: number): CrystalPoint => p3(h.d * k, b, y), f = [c(k0, b0, y0), c(k0, b1, y1), c(k1, b1, y1), c(k1, b0, y0)]; SEAMS.push(h.d > 0 ? f : [...f].reverse());
      return [{ type: 'crystal', colour: METAL, corners: [...f, ...[c(k0, b0, 20.3), c(k0, b1, 20.2), c(k1, b1, 20.2), c(k1, b0, 20.3)]] }]; })(),
    ...(north ? nearOnly([bar(corner, 14.0, 15.1, 0, 2.45, 0.09, DOOR), ...[5.6, 11.6].flatMap((b) => [bar(corner, b - 0.03, b + 0.03, 3.2, 3.26, 0.5, FRAME), bar(corner, b - 0.17, b + 0.17, 3.0, 3.34, 0.72, WHITE, 0.4)])]) : []),
  ];
};
const REDJOINTS: RoofPart[] = ((): RoofPart[] => { const f = HALVES.flatMap((h) => [whole(line(h, [h.step, h.end], [h.blockIn, h.end]), TOP.brick, TOP.ribs, 0.06), whole(line(h, [h.blockIn, h.end], [h.blockIn, h.block]), TOP.brick, TOP.ribs, 0.06)]);
  return [{ type: 'scoreLines', faces: f, dir: 'courses', pitch: 1.3625, start: 0.98, width: 0.03, out: 0.012, colour: '#5c312d' }, { type: 'scoreLines', faces: f, dir: 'ribs', pitch: 1.5, width: 0.03, out: 0.012, colour: '#5c312d' }]; })();

const ridgeY = (k: number): number => TOWER.low + ((k - TOWER.k) / (TOWER.ridge - TOWER.k)) * (TOWER.high - TOWER.low);
const towers = (h: Half): RoofPart[] => {
  const T = TOWER, W0 = line(h, [T.k, T.b0], [FRONT.block, T.b0]), A = line(h, [T.k, T.b0], [T.ridge, T.b0], true), E = line(h, [FRONT.block, T.b1], [T.k, T.b1]), N = line(h, [T.k, T.b1], [T.k, T.b0]), CH = line(h, [h.inner, CHAMFER.b], [CHAMFER.k, T.b1]);
  win(W0, 8.4, 13.5, 14.35, 16.05, [1, 1, 1], { t: 0.06 }); win(W0, 8.4, 13.5, 12.45, 13.65, [1, 1, 1], { t: 0.06 });
  const tri: Pt[] = [[8.6, 16.6], [13.5, 16.6], [13.5, 18.65], [11.5, 18.65]];
  for (const n of [3, 4, 5, 6]) win(E, 10.95, 8.05, GLAZED[n - 1]![0] + 0.15, GLAZED[n - 1]![1], [1, 1.1], { t: 0.06, transom: GLAZED[n - 1]![0] + 0.6 });
  win(E, 10.95, 8.05, sill(2), sill(2) + 1.45, [1, 1.1], { t: 0.02 }); win(E, 11.25, 8.0, 0.08, 3.05, [1, 1, 1, 1], { t: 0.02, transom: 2.2 });
  const cl = CH.F.length; for (const n of [2, 3, 4]) for (const [a, b] of [[0.12, cl / 2 - 0.06], [cl / 2 + 0.06, cl - 0.1]] as const) win(CH, a, b, GLAZED[n - 1]![0], GLAZED[n - 1]![1], [1.7, 1], { t: 0.06, transom: GLAZED[n - 1]![0] + 0.5 });
  win(CH, 0.2, cl / 2 - 0.1, 0.9, 2.45, [1], { t: 0.08 });
  const body: Pt[] = [[T.k, T.low - 0.1], [T.ridge, T.low - 0.1], [T.ridge, T.high], [T.k, T.low]];
  RIBS.push(whole(N, TOP.block, T.low, 0.08), whole(line(h, [18.8, 18.3], [18.8, 9.7], true), 23.3, 25.5, 0.01));
  const P = { k0: T.ridge - 0.1, k1: 18.8, b0: 8.3, b1: 18.2, top: 23.2 }, Q = { k0: 18.8, k1: 27.6, b0: 9.7, b1: 18.3, flat: 24.6, top: 25.6, low: 23.6 }, y = TOP.wing;
  const PW = line(h, [P.k0, P.b0], [P.k1, P.b0], true), QW = line(h, [Q.k0, Q.b0], [Q.k1, Q.b0], true), QE = line(h, [Q.k1, Q.b1], [Q.k0, Q.b1], true);
  win(QW, 19.6, 20.9, 22.5, 24.3, [1, 1.6], { t: 0.02 });
  return [
    solid(A, body, -(T.b1 - T.b0), 0.06, STUCCO), skin(W0, TOP.block, T.low, STUCCO), skin(E, TOP.brick, T.low, STUCCO), skin(N, TOP.block, T.low, RIBBED, 0.08),
    lean(h, T.k - 0.12, T.low + 0.1, T.ridge, T.high + 0.18, T.b0 - 0.14, T.b1 + 0.14, 0.2),
    solid(A, tri, 0, 0.1, FRAME), { ...solid(A, tri.map(([v, u], i): Pt => [v + (i === 0 || i === 3 ? 0.14 : -0.08), u + (i < 2 ? 0.07 : -0.07)]), 0, 0.12, FRAME), glass: GLASS, bands: [{ from: A.F.at3(A.s(11), 0.12, 16.5), to: A.F.at3(A.s(11), 0.12, 18.8), width: 5.2 }] }, ...nearOnly([11.5, 9.9].map((v) => bar(A, v - 0.035, v + 0.035, 16.6, v > 11 ? 18.62 : 17.5, 0.2, FRAME, 0.1))),
    ...foot(E, T.k + 0.02, 8.0 - 0.02), ...foot(E, CHAMFER.k, 11.28),
    skin(CH, 0, CHAMFER.top, SLAB), bar(CH, 0.06, cl - 0.06, 0, 2.7, 0.07, PANEL), ...cap(h, [[h.inner, CHAMFER.b], [CHAMFER.k, T.b1]], CHAMFER.top - 0.02, CHAMFER.top + 0.12, 0.25, 0.12), bar(CH, cl / 2 + 0.1, cl - 0.25, 0.02, 2.3, 0.12, '#3c3a38'), ...nearOnly([bar(CH, cl / 2 + 0.3, cl - 0.45, 1.1, 2.1, 0.14, '#8d9694'), bar(CH, cl / 2 + 0.17, cl / 2 + 0.22, 0.95, 1.15, 0.18, '#b6b4ad')]),
    box(h, P.k0, P.b0, P.k1, P.b1, y - 0.1, P.top, STUCCO), ...cap(h, [[P.k0, P.b0], [P.k1, P.b0]], P.top - 0.02, P.top + 0.14, 0.28, 0.06), ...cap(h, [[P.k1, P.b1], [P.k0, P.b1], [P.k0, P.b0]], P.top - 0.02, P.top + 0.14, 0.28, 0.06), box(h, P.k0 + 0.25, P.b0 + 0.25, P.k1, P.b1 - 0.25, P.top - 0.05, P.top + 0.04, GRAVEL),
    solid(QW, [[Q.k0, y - 0.1], [Q.k1, y - 0.1], [Q.k1, Q.low], [Q.flat, Q.top], [Q.k0, Q.top]], -(Q.b1 - Q.b0), 0, STUCCO), lean(h, Q.k1 + 0.1, Q.low + 0.06, Q.flat, Q.top + 0.14, Q.b0 - 0.06, Q.b1 + 0.06),
    ...cap(h, [[Q.flat, Q.b1], [Q.k0, Q.b1], [Q.k0, Q.b0], [Q.flat, Q.b0]], Q.top - 0.02, Q.top + 0.16, 0.28, 0.06), box(h, Q.flat - 0.02, Q.b0, Q.flat + 0.28, Q.b1, Q.top - 0.02, Q.top + 0.16, COPING), box(h, Q.k0 + 0.25, Q.b0 + 0.25, Q.flat, Q.b1 - 0.25, Q.top - 0.05, Q.top + 0.05, GRAVEL),
    ...nearOnly([bar(QW, 23.9, 24.7, 24.1, 24.7, 0.05, '#6b665c'), ...[16.2, 17.1, 18.0].map((v) => bar(PW, v - 0.3, v + 0.3, 21.9, 22.35, 0.05, '#6b665c')), bar(QE, 20.2, 21.2, y, y + 2.1, 0.05, '#7d7970')]),
  ];
};

const courtFront = (h: Half): RoofPart[] => {
  const L = line(h, [TOWER.k, COURT.b], [COURT.strip, COURT.b]), S = line(h, [COURT.strip, COURT.b], [COURT.strip, 14.45]);
  const [v0, v1] = [2.1, 6.95];
  if (h.d > 0) { win(L, v1, 4.0, 0.06, 2.75, [1, 1, 1, 1], { t: 0.02, transom: 2.2 }); } else for (const [a, b] of [[v1, 4.53], [4.53, v0]] as const) win(L, a, b, 0.06, 2.75, [1, 1, 1], { t: 0.02, transom: 2.2, glass: GLASS });
  return [
    ...figure(L, 2.8, 6.55, 1.18, [2, 3]), ...figure(L, 2.8, 6.55, 1.18, [4], 0.05), skin(L, TOP.cornerBrick, TOP.block, STUCCO), skin(S, 2.9, TOP.block, STUCCO), ...foot(L, TOWER.k, v1), ...foot(L, v0, COURT.strip), ...(h.d > 0 ? doorway(L, 3.95, v0, 2.75, 2, 0.02) : []),
    ...cap(h, [[TOWER.k, TOWER.b1 + 0.2], [TOWER.k, COURT.b], [COURT.strip, COURT.b], [COURT.strip, 14.45]], TOP.block, TOP.block + 0.14, 0.28, 0.12),
  ];
};
const COURTSTRIP: RoofPart[] = ((): RoofPart[] => {
  const c = COURT.strip, F = packFace([c, 14.45], [-c, 14.45]), L: Line = { F, d: 1, s: (v) => c - v };
  win(L, c - 0.08, -c + 0.08, 3.72, 5.35, [1, 1, 1], { t: 0.05 }); for (const [y0, y1] of [[6.0, 8.1], [8.8, 10.95]] as const) win(L, c - 0.08, -c + 0.08, y0, y1, [1, 1, 1], { t: 0.05, transom: y0 + 0.55 });
  return [skin(L, 2.75, TOP.block, SLAB, 0.05), ...doorway(L, c - 0.05, -c + 0.05, 2.75, 4, 0.03), ...cap(SIDES.s, [[c, 14.45], [-c, 14.45]], TOP.block, TOP.block + 0.14, 0.28, 0.08)];
})();
const AWNINGS: RoofPart[] = ([[-7.5, -2.55], [-2.45, 2.45], [2.55, 7.5]] as const).flatMap(([a0, a1]): RoofPart[] => {
  const b0 = COURT.b + 0.04, b1 = COURT.b + 2.45, hi = 3.2, lo = 2.42, c = (a: number, b: number, y: number): CrystalPoint => p3(a, b, y);
  return [{ type: 'crystal', colour: AWNING, corners: [a0, a1].flatMap((a) => [c(a, b0, hi), c(a, b0, hi - 0.06), c(a, b1, lo), c(a, b1, lo - 0.06)]) }, block([[a0, b1 - 0.02], [a1, b1 - 0.02], [a1, b1 + 0.03], [a0, b1 + 0.03]], lo - 0.24, lo + 0.01, AWNING),
    ...nearOnly([block([[a0, b1 - 0.03], [a1, b1 - 0.03], [a1, b1 + 0.045], [a0, b1 + 0.045]], lo - 0.02, lo + 0.05, WHITE), block([[a0, b0 - 0.02], [a1, b0 - 0.02], [a1, b0 + 0.16], [a0, b0 + 0.16]], hi - 0.02, hi + 0.08, WHITE), ...[a0 + 0.5, a1 - 0.5].map((a): RoofPart => ({ type: 'crystal', colour: FRAME, corners: [a - 0.02, a + 0.02].flatMap((x) => [c(x, b0, hi - 0.1), c(x, b0, hi - 0.15), c(x, b1 - 0.05, lo - 0.08), c(x, b1 - 0.05, lo - 0.13)]) }))])];
});

const CANOPY: RoofPart[] = ((): RoofPart[] => {
  const y = 3.12, up = 0.78, reach = 1.55, out: RoofPart[] = [];
  const run = (p: AB, q: AB, n0: AB, n1: AB, n: number): void => {
    const at = (t: number, r: number): AB => { const w: AB = [n0[0] + (n1[0] - n0[0]) * t, n0[1] + (n1[1] - n0[1]) * t]; return [p[0] + (q[0] - p[0]) * t + w[0] * r, p[1] + (q[1] - p[1]) * t + w[1] * r]; };
    const v = (t: number, r: number, u: number): CrystalPoint => p3(...at(t, r), y + u);
    for (const i of range(n)) { const t0 = i / n + 0.012, t1 = (i + 1) / n - 0.012; out.push({ type: 'crystal', colour: PANE, corners: [v(t0, 0.12, 0.12), v(t1, 0.12, 0.12), v(t1, reach, up), v(t0, reach, up), v(t0, 0.12, 0.09), v(t1, 0.12, 0.09), v(t1, reach, up - 0.03), v(t0, reach, up - 0.03)] }); }
    const d = 0.03 / Math.hypot(q[0] - p[0], q[1] - p[1]);
    out.push(...nearOnly([...range(n + 1).map((i): RoofPart => { const t = i / n; return { type: 'crystal', colour: STEEL, corners: [t - d, t + d].flatMap((x) => [v(x, 0, -0.12), v(x, 0, 0.1), v(x, reach + 0.25, up + 0.12), v(x, reach + 0.25, up + 0.02)]) }; })]), { type: 'crystal', colour: STEEL, corners: [0, 1].flatMap((t) => [v(t, 0.7, 0.02), v(t, 0.82, 0.02), v(t, 0.82, 0.24), v(t, 0.7, 0.24)]) });
  };
  const c: AB = [COLUMN.k, COLUMN.b], e: AB = [CORNER.k, CORNER.b];
  run([FRONT.houseEnd + 0.2, COLUMN.b], c, [0, -1], [1, -1], 2); run(c, [COLUMN.k, CORNER.b - 0.12], [1, -1], [1, 0], 2); run([e[0], e[1] + 0.05], [e[0], 7.0], [1, 0], [1, 0], 2);
  const m = 9.9, a0 = CORNER.k + 0.1, a1 = 34.4;
  for (const [b, s] of [[7.1, -1], [12.7, 1]] as const) for (const i of range(2)) { const x0 = a0 + ((a1 - a0) * i) / 2 + 0.03, x1 = a0 + ((a1 - a0) * (i + 1)) / 2 - 0.03; out.push({ type: 'crystal', colour: PANE, corners: [x0, x1].flatMap((a) => [p3(a, m + s * 0.1, y + 0.16), p3(a, m + s * 0.1, y + 0.2), p3(a, b, y + 0.86), p3(a, b, y + 0.9)]) }); }
  out.push(box(SIDES.s, a0 - 0.1, m - 0.1, a1, m + 0.1, y - 0.12, y + 0.2, STEEL), ...nearOnly(range(3).flatMap((i) => ([[6.9, -1], [12.9, 1]] as const).map(([b]): RoofPart => { const a = a0 + 0.04 + ((a1 - a0 - 0.08) * i) / 2; return { type: 'crystal', colour: STEEL, corners: [a - 0.03, a + 0.03].flatMap((x) => [p3(x, m, y - 0.08), p3(x, m, y + 0.14), p3(x, b, y + 0.98), p3(x, b, y + 0.86)]) }; }))));
  return out.flatMap((p) => (p.type === 'crystal' && p.colour === PANE ? [p, { ...p, colour: UNDER, corners: p.corners.map(([x, h, z]): CrystalPoint => [x, h - 0.035, z]) }] : [p]));
})();
const BOARD: RoofPart[] = ((): RoofPart[] => {
  const F = freeFace([SIGN.a - 0.75, SIGN.b], [SIGN.a + 0.75, SIGN.b]), put = (t: string, y: number, size: number): RoofPart[] => [...t].every((c) => c === ' ' || c in GLYPHS) ? lettering(F, 0.75 - textWidth(t, size) / 2, y, size, t, WHITE, { bold: 0.22, t: 0, deep: 0.05 }) : [];
  return [F.solid([[0, 0.45], [1.5, 0.45], [1.5, 1.85], [0, 1.85]], -0.1, 0, NAVY), ...nearOnly([...[0.08, 1.42].map((s) => F.solid([[s - 0.05, 0], [s + 0.05, 0], [s + 0.05, 1.95], [s - 0.05, 1.95]], -0.12, 0.02, STEEL)), ...put('INNIS', 1.45, 0.2), ...put('COLLEGE', 1.16, 0.17), ...put('RESIDENCE', 0.9, 0.14)])];
})();
const seen = (px: number, py: number, d: number): AB => (d < 0 ? [-35 + py / 34 + 0.4, 5 + px / 34] : [-5 + py / 34 - 0.15, 5 + px / 34]);
const ROOFTOP: RoofPart[] = [
  ...nearOnly(([[-1, [[100, 338], [82, 377], [100, 424], [585, 442], [688, 442], [797, 504], [877, 500], [1035, 370], [1162, 370], [988, 728], [1100, 642]]], [1, [[105, 975], [125, 1025], [265, 1132], [218, 1172], [608, 905], [712, 903], [817, 837], [900, 835], [1060, 967], [1192, 958], [1118, 683], [1003, 600]]]] as const).flatMap(([d, list]) => list.map(([x, y]) => { const [a, b] = seen(x, y, d); return block([[a - 0.25, b - 0.25], [a + 0.25, b - 0.25], [a + 0.25, b + 0.25], [a - 0.25, b + 0.25]], TOP.wing, TOP.wing + 0.42, COPING); }))),
  ...([[-1, 880, 358], [-1, 1115, 515], [-1, 478, 550], [1, 905, 955], [1, 1135, 805], [1, 505, 810]] as const).flatMap(([d, x, y]) => { const [a, b] = seen(x, y, d); return nearOnly([block(range(8).map((i): AB => [a + 0.42 * Math.cos((Math.PI * i) / 4), b + 0.42 * Math.sin((Math.PI * i) / 4)]), TOP.wing + 0.5, TOP.wing + 0.85, '#c9cbc8'), block(range(6).map((i): AB => [a + 0.22 * Math.cos((Math.PI * i) / 3), b + 0.22 * Math.sin((Math.PI * i) / 3)]), TOP.wing, TOP.wing + 0.55, '#a9aca9')]); }),
  ...([[-1, 1165, 445], [1, 1187, 877]] as const).flatMap(([d, x, y]): RoofPart[] => { const [a, b] = seen(x, y, d), s = (r: number): AB[] => [[a - r, b - r], [a + r, b - r], [a + r, b + r], [a - r, b + r]]; return [block(s(0.75), TOP.wing, TOP.wing + 1.8, '#c3bdb0'), block(s(0.8), TOP.wing + 1.7, TOP.wing + 1.86, COPING), ...nearOnly([-1, 1].map((k) => block([[a - 0.55, b + k * 0.32 - 0.2], [a + 0.55, b + k * 0.32 - 0.2], [a + 0.55, b + k * 0.32 + 0.2], [a - 0.55, b + k * 0.32 + 0.2]], TOP.wing + 1.8, TOP.wing + 1.9, BRICK)))]; }),
  ...nearOnly(([[-6, 7.6], [-2.9, 7.6], [0.15, 7.6], [2.9, 7.7], [6.1, 7.4], [10.1, 6.9], [12.6, 6.9]] as const).map(([a, b]) => block([[a - 0.25, b - 0.25], [a + 0.25, b - 0.25], [a + 0.25, b + 0.25], [a - 0.25, b + 0.25]], TOP.block, TOP.block + 0.4, COPING))),
];

const HALF: RoofPart[] = HALVES.flatMap((h) => [...street(h), ...recess(h), ...gable(h), ...house(h), ...ends(h), ...wings(h), ...towers(h), ...courtFront(h)]);
const LINES: RoofPart[] = [
  { type: 'scoreLines', faces: GROOVES, dir: 'courses', pitch: 0.23, width: 0.028, out: 0.012, colour: SIDING },
  { type: 'scoreLines', faces: REDGROOVES, dir: 'courses', pitch: 0.29, width: 0.035, out: 0.012, colour: GROOVE },
  { type: 'scoreLines', faces: RIBS, dir: 'ribs', pitch: 0.74, width: 0.07, out: 0.03, colour: RIB },
  { type: 'scoreLines', faces: SEAMS, dir: 'ribs', pitch: 0.6, width: 0.05, out: 0.02, colour: SEAM },
];
const DOORS: DoorSpec[] = [
  { wall: ab(0, FRONT.void), width: 3.2, height: 2.2, shape: 'rect' }, { wall: ab(28.95, COLUMN.b), width: 1.8, height: 2.2, shape: 'rect' },
];

export default {
  osm: 'w20898043',
  name: 'Innis College Residence',
  wall: BRICK,
  roof: GRAVEL,
  trim: FRAME,
  glass: GLASS,
  style: 'blank',
  surface: 'brick',
  mortar: MORTAR,
  wallColours: [{ parts: [ab(SIGN.a, SIGN.b)], minLength: 0.5, colour: SMOOTH }],
  doors: DOORS,
  roofParts: [...HALF, ...ENTRANCE, ...ROUND, ...COURTSTRIP, ...AWNINGS, ...CANOPY, ...BOARD, ...ROOFTOP, ...REDJOINTS,
    { type: 'stripWindows', windows: WINDOWS, bar: 0.065, deep: 0.055, out: 0.03, glass: GLASS, colour: FRAME }, ...nearOnly(TRANSOMS), ...nearOnly(VENTS), ...LINES],
} satisfies BuildingProfile;
