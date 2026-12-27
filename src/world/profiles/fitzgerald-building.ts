import type { CrystalPoint } from '../appearance/parts/crystal.ts';
import type { BuildingProfile, LocalXZ, RoofPart } from '../appearance/profile.ts';
import {
  ab, ARM, ATRIUM, ATTIC, DECK, E, EAST_WALL, EAVES, flightPoint, flightTop, flightTurn, MID, MID_TOP, N, NE, NE_TOP, NORTH_BAY, NORTH_STEPS, northEnd, northTop, PIER, RIDGE, S, S2, STAIR, STEP, TERRACE, W, wall, WEST_BAY,
  WEST_STEPS, WING_N, WN, WN_END, type AB,
} from './kit/fitzgerald-plan.ts';
import { glazing } from './kit/glass-walls.ts';
import { lettering } from './kit/lettering.ts';
import { nearOnly } from './kit/near-only.ts';
import { archOutline, circle, loft, ringStones, squareWindow, type Face } from './kit/stonework.ts';


const PLUM = '#745348';
const RED = '#98604d';
const SHADOW = '#573a34', ROSE = '#80594d', ORANGE = '#a26852';
const STONE = '#c3bbaa', PALE = '#d2cab8', WORN = '#a9a79a', FOOT = '#a19b8f';
const FLASHING = '#4a312d';
const SLATE = '#5f656b', SLATE_LINE = '#50565c', MEMBRANE = '#b4aea2', TIN = '#6d6a6e';
const FRAME = '#b7c1c3', GLASS = '#50636d';
const IRON = '#25272a', GREEN = '#1f4036', STEPS = '#b1ada3', CONCRETE = '#a9a9a4', NAVY = '#262a5e';

type Pt = readonly [s: number, y: number];
const range = (n: number): number[] => Array.from({ length: n }, (_, i) => i);
const box = (s: number, w: number, y0: number, y1: number): Pt[] => [[s - w / 2, y0], [s + w / 2, y0], [s + w / 2, y1], [s - w / 2, y1]];
const bar = (F: Face, s0: number, s1: number, y0: number, y1: number, out: number, colour: string, from = -0.1): RoofPart => F.solid([[s0, y0], [s1, y0], [s1, y1], [s0, y1]], from, out, colour);
const slab = (a0: number, b0: number, a1: number, b1: number, y0: number, y1: number, colour: string): RoofPart =>
  ({ type: 'block', outline: [ab(a0, b0), ab(a1, b0), ab(a1, b1), ab(a0, b1)], y: y0, height: y1 - y0, colour });
const lines = (F: Face, rects: readonly { s0: number; s1: number; y0: number; y1: number }[], t: number, dir: 'courses' | 'ribs', pitch: number, width: number, colour: string, start = 0): RoofPart =>
  ({ type: 'scoreLines', faces: rects.map(({ s0, s1, y0, y1 }) => [F.at3(s0, t, y0), F.at3(s1, t, y0), F.at3(s1, t, y1), F.at3(s0, t, y1)]), dir, pitch, width, colour, start, out: 0.015 });

const Y = { base: 2.8, string: [7.45, 7.7], frieze: 11.65, cornice: 12.83, upper: 15.6, top: 16.38, parapet: 17.6, band: [17.36, 17.52] } as const;
interface Row { sill: number; h: number; rows: number; foot: number; arch: number }
const ROWS: readonly Row[] = [{ sill: 3.75, h: 2.95, rows: 6, foot: Y.base, arch: 7.42 }, { sill: 8.51, h: 2.38, rows: 5, foot: Y.string[1], arch: 11.62 }, { sill: 12.86, h: 1.82, rows: 4, foot: Y.cornice, arch: 15.3 }];
const ATTIC_ROW: Row = { sill: 17.62, h: 1.35, rows: 3, foot: 17.52, arch: 19.4 };
const WIDE = 1.55, RIM = 0.23;

const pane = (F: Face, s: number, y: number, w: number, h: number, cols: number, rows: number, out = 0.08, glass = GLASS): RoofPart[] => {
  const r = [{ s0: s - w / 2 + 0.04, s1: s + w / 2 - 0.04, y0: y + 0.04, y1: y + h - 0.04 }], pitch = h / rows;
  return [squareWindow(F, s, y, w, h, 1, 1, FRAME, glass, { out, bar: 0.07 }), lines(F, r, out + 0.055, 'ribs', w / cols, 0.045, FRAME), lines(F, r, out + 0.055, 'courses', pitch, 0.045, FRAME, y % pitch)];
};
const framed = (F: Face, s: number, row: Row, arch: string, o: { w?: number; cols?: number; foot?: number; plain?: boolean } = {}): RoofPart[] => {
  const { sill: y, h, rows } = row, { w = WIDE, cols = 4, foot = row.foot, plain = false } = o, head = y + h + RIM, W2 = w / 2 + RIM;
  return [
    F.solid(box(s, 2 * W2, foot, head), -0.05, 0.06, STONE), ...pane(F, s, y, w, h, cols, rows),
    ...nearOnly([
      ...[-1, 1].map((k) => F.solid(box(s + k * (w / 2 + RIM / 2), RIM, y, head), 0.04, 0.17, STONE)), F.solid(box(s, w, y + h, head), 0.04, 0.17, STONE), F.solid(box(s, 2 * W2 - 0.14, y - 0.14, y), 0, 0.24, PALE),
      ...(y - foot > 0.6 ? [F.solid(box(s, w - 0.1, foot + 0.16, y - 0.24), 0.04, 0.1, PALE)] : []),
      ...(plain ? [] : [
        F.solid([[s - W2 + 0.02, head], [s + W2 - 0.02, head], [s + W2 + 0.2, row.arch], [s - W2 - 0.2, row.arch]], -0.05, 0.045, arch), F.solid([[s - 0.11, head - 0.02], [s + 0.11, head - 0.02], [s + 0.17, row.arch], [s - 0.17, row.arch]], -0.05, 0.1, STONE),
      ]),
    ]),
  ];
};
const attic = (F: Face, s: number, arch: string, w = 1.05): RoofPart[] => {
  const { sill: y, h, arch: top } = ATTIC_ROW;
  return [...pane(F, s, y, w, h, 3, 3), ...nearOnly([F.solid([[s - w / 2, y + h], [s + w / 2, y + h], [s + w / 2 + 0.14, top], [s - w / 2 - 0.14, top]], -0.05, 0.03, arch), F.solid([[s - 0.08, y + h], [s + 0.08, y + h], [s + 0.12, top + 0.02], [s - 0.12, top + 0.02]], -0.05, 0.09, STONE)])];
};
const low = (F: Face, s: number, w = 1.45, y = 0.85, h = 1.2): RoofPart[] => [...pane(F, s, y, w, h, 4, 3, 0.12), ...nearOnly([F.solid(box(s, w + 0.16, y - 0.12, y), 0, 0.2, STONE)])];
const tall = (F: Face, s: number, w = 1.5): RoofPart => squareWindow(F, s, 0.06, w, 2.1, 1, 1, '#4c5256', '#53656c', { out: 0.12, bar: 0.06 });

type Layer = readonly [y0: number, y1: number, out: number, colour: string, near?: boolean];
const mould = (F: Face, layers: readonly Layer[], left: boolean, right: boolean, s0 = 0, s1 = F.length): RoofPart[] =>
  layers.flatMap(([y0, y1, out, colour, near]) => { const p = bar(F, s0 - (left ? out : 0), s1 + (right ? out : 0), y0, y1, out, colour); return near ? nearOnly([p]) : [p]; });
const PLINTH: Layer[] = [[0, 0.78, 0.1, FOOT], [0.78, 2.45, 0.07, STONE], [2.45, 2.62, 0.13, STONE], [2.62, Y.base, 0.22, PALE]];
const STRING: Layer[] = [[Y.string[0], Y.string[1], 0.09, PALE]];
const CORNICE: Layer[] = [[Y.frieze, 12.2, 0.07, STONE], [12.2, 12.36, 0.17, STONE, true], [12.36, 12.6, 0.34, STONE], [12.6, 12.74, 0.62, PALE], [12.74, Y.cornice, 0.72, WORN]];
const UPPER: Layer[] = [[Y.upper, 15.98, 0.07, STONE], [15.98, 16.14, 0.2, PALE, true], [16.14, Y.top, 0.36, WORN]];
const BAND: Layer[] = [[Y.band[0], Y.band[1], 0.06, STONE]];
const modillions = (F: Face, s0 = 0, s1 = F.length): RoofPart[] => { const n = Math.max(1, Math.round((s1 - s0) / 0.62)); return nearOnly(range(n).map((i) => F.solid(box(s0 + ((i + 0.5) * (s1 - s0)) / n, 0.3, 12.42, 12.61), 0.3, 0.56, PALE))); };
const joints = (F: Face, s0 = 0, s1 = F.length): RoofPart => lines(F, [{ s0, s1, y0: 0.8, y1: 2.44 }], 0.075, 'courses', 0.41, 0.03, '#a89f8c', 0.04);
interface Ends { left: boolean; right: boolean;  ql?: boolean; qr?: boolean }
const quoins = (F: Face, end: 'left' | 'right', brick: string): RoofPart[] => nearOnly(([[Y.base, Y.string[0], 8], [Y.string[1], Y.frieze, 7], [Y.cornice, Y.upper, 5]] as const).flatMap(([y0, y1, n]) => {
  const p = (y1 - y0) / n;
  return range(n).flatMap((i) => {
    const w = i % 2 ? 0.72 : 0.98, [s0, s1] = end === 'left' ? [-0.07, w] : [F.length - w, F.length + 0.07];
    return [bar(F, s0, s1, y0 + i * p + 0.05, y0 + (i + 1) * p - 0.05, 0.07, brick, -0.05), bar(F, end === 'left' ? 0 : s0, end === 'left' ? s1 : F.length, y0 + (i + 1) * p - 0.05, y0 + (i + 1) * p + 0.05, 0.02, SHADOW, -0.05)];
  });
}));
const dress = (F: Face, e: Ends, brick: string, o: { plinth?: boolean;  door?: number } = {}): RoofPart[] => [
  ...(o.plinth === false ? [] : [...(o.door ? [...mould(F, PLINTH, e.left, false, 0, F.length / 2 - o.door), ...mould(F, PLINTH, false, e.right, F.length / 2 + o.door)] : mould(F, PLINTH, e.left, e.right)), joints(F)]), ...mould(F, STRING, e.left, e.right), ...mould(F, CORNICE, e.left, e.right), ...modillions(F), ...mould(F, UPPER, e.left, e.right),
  ...(e.ql ? quoins(F, 'left', brick) : []), ...(e.qr ? quoins(F, 'right', brick) : []),
];
const parapet = (F: Face, at: readonly number[], e: Ends, brick: string, w = 1.5): RoofPart[] => {
  const s0 = e.left ? 0 : -0.05, s1 = F.length + (e.right ? 0 : 0.05), y0 = 16.8, y1 = 17.4, B = 0.42, cuts = [s0, ...[...at].sort((p, q) => p - q).flatMap((s) => [s - w / 2, s + w / 2]), s1];
  return [
    bar(F, s0, s1, 16.36, y0, 0.02, brick, -B), bar(F, s0, s1, y1, 17.5, 0.02, brick, -B), bar(F, s0 - (e.left ? 0.08 : 0), s1 + (e.right ? 0.08 : 0), 17.5, Y.parapet, 0.09, FLASHING, -B - 0.05),
    ...range(cuts.length / 2).filter((i) => cuts[2 * i + 1]! - cuts[2 * i]! > 0.05).map((i) => bar(F, cuts[2 * i]!, cuts[2 * i + 1]!, y0, y1, 0.02, brick, -B)),
    ...nearOnly([bar(F, s0, s1, 16.72, y0, 0.05, SHADOW, -0.05), ...at.flatMap((s) => [
      bar(F, s - w / 2, s + w / 2, y0, y0 + 0.07, 0, PALE, -0.36),
      ...range(5).flatMap((i) => { const x = s + ((i - 2) * w) / 5, ring = (r: number, y: number): CrystalPoint[] => [[-r, -r], [r, -r], [r, r], [-r, r]].map(([d, t]) => F.at3(x + d!, -0.18 + t!, y));
        return [[0.05, y0 + 0.07, 0.095, y0 + 0.22], [0.095, y0 + 0.22, 0.05, y1 - 0.08], [0.085, y1 - 0.08, 0.085, y1]].map(([r0, a, r1, b]): RoofPart => ({ type: 'crystal', colour: PALE, corners: [...ring(r0!, a!), ...ring(r1!, b!)] })); }),
    ])]),
  ];
};
const eaves = (F: Face, e: Ends): RoofPart[] => [...mould(F, BAND, e.left, e.right), bar(F, e.left ? -0.14 : 0, F.length + (e.right ? 0.14 : 0), 19.38, 19.56, 0.14, FLASHING), bar(F, e.left ? -0.42 : 0, F.length + (e.right ? 0.42 : 0), 19.56, 19.78, 0.42, FLASHING)];
const floors = (F: Face, at: readonly number[], arch: string, from = 0): RoofPart[] => at.flatMap((s) => ROWS.slice(from).flatMap((r) => framed(F, s, r, arch)));

const fence = (p: CrystalPoint, q: CrystalPoint, high = 0.95, colour = IRON): RoofPart[] => {
  const l = Math.hypot(q[0] - p[0], q[2] - p[2]), nx = (0.022 * (q[2] - p[2])) / l, nz = (-0.022 * (q[0] - p[0])) / l;
  const rail = (y: number, h: number): RoofPart => ({ type: 'crystal', colour, corners: [p, q].flatMap(([x, v, z]) => [-1, 1].flatMap((k): CrystalPoint[] => [[x + k * nx, v + y, z + k * nz], [x + k * nx, v + y + h, z + k * nz]])) });
  const face = (u: CrystalPoint, v: CrystalPoint): CrystalPoint[] => [[u[0], u[1] + 0.06, u[2]], [v[0], v[1] + 0.06, v[2]], [v[0], v[1] + high, v[2]], [u[0], u[1] + high, u[2]]];
  return [rail(high - 0.05, 0.05), ...nearOnly([rail(0.06, 0.03)]), { type: 'scoreLines', faces: [face(p, q), face(q, p)], dir: 'ribs', pitch: 0.14, width: 0.028, out: 0.004, colour }];
};
const at3 = ([a, b]: AB, y: number): CrystalPoint => { const p = ab(a, b); return [p[0], y, p[1]]; };

const BAY = 2.93;
const south = (): RoofPart[] => {
  const F = wall([W, S], [STEP, S], [0, 20]), G = wall([STEP, S2], [E, S2], [18, 28]), at = range(9).map((i) => 2.33 + i * BAY), wing = [1.55, 1.55 + BAY, 1.55 + 2 * BAY];
  const A = wall([ATTIC.w, S], [EAST_WALL, S], [-2, 20]);
  const order = (s: number): RoofPart[] => {
    const w = WIDE + 2 * RIM + 0.16;
    return [
      F.solid(box(s, w, 6.93, Y.string[0]), -0.05, 0.09, STONE), F.solid(box(s, w + 0.36, Y.string[0], Y.string[1]), -0.05, 0.36, WORN),
      ...nearOnly([...[-1, 1].flatMap((k) => [F.solid(box(s + k * (w / 2 - 0.09), 0.18, 3.75, 6.95), 0, 0.22, STONE), F.solid(box(s + k * (w / 2 - 0.09), 0.24, 7.2, Y.string[0]), 0, 0.26, STONE)]), F.solid(box(s, w + 0.14, 7.36, Y.string[0]), 0, 0.24, PALE), F.solid(box(s, w + 0.1, 8.3, 8.46), 0, 0.27, PALE)]),
    ];
  };
  const door = (s: number, stone: boolean): RoofPart[] => [
    ...(stone ? [F.solid(box(s, 2.3, 0.02, 2.42), -0.05, 0.16, STONE)] : []), F.solid(box(s, 1.75, 0.02, 2.2), -0.05, 0.18, '#3b4043'),
    { ...F.solid(box(s, 1.7, 0.04, 2.14), 0, 0.2, '#3b4043'), glass: '#5d6d70', bands: [{ from: F.at3(s - 0.28, 0.2, 0.12), to: F.at3(s - 0.28, 0.2, 1.9), width: 0.92 }, { from: F.at3(s + 0.52, 0.2, 0.12), to: F.at3(s + 0.52, 0.2, 1.9), width: 0.5 }] },
    ...nearOnly([F.solid(box(s - 0.28, 0.98, 1, 1.05), 0.2, 0.28, '#6f7679'), F.solid(box(s + 0.13, 0.04, 0.6, 1.5), 0.2, 0.33, '#d5d6d3')]),
  ];
  const lamp = (s: number): RoofPart[] => nearOnly([F.solid(box(s, 0.12, 2.1, 2.32), 0.05, 0.3, '#4b4d4e')]);
  return [
    ...dress(F, { left: true, right: true, ql: true, qr: true }, PLUM), ...dress(G, { left: false, right: true, qr: true }, PLUM),
    ...dress(wall([STEP, S], [STEP, S2], [12, 34]), { left: false, right: false }, PLUM), ...floors(F, at, ROSE), ...floors(G, wing, ROSE), ...at.slice(2, 7).flatMap(order),
    ...at.slice(0, 2).map((s) => tall(F, s)), ...door(at[2]!, true), ...door(at[3]!, false), ...at.slice(4).flatMap((s) => low(F, s)), ...wing.flatMap((s) => low(G, s)),
    ...[1.5, 2.5, 3.5].flatMap((i) => lamp(2.33 + i * BAY)), ...nearOnly([F.solid(box(at[3]! + 1.55, 0.62, 0.95, 1.32), 0.05, 0.12, '#b8322e'), F.solid(box(at[3]! + 1.55, 0.5, 1.07, 1.2), 0.1, 0.14, '#eee9e2')]),
    ...parapet(wall([W, S], [ATTIC.w, S], [-10, 20]), at.slice(0, 3), { left: true, right: false }, PLUM), ...parapet(wall([EAST_WALL, S], [STEP, S], [8, 28]), [6, 7, 8].map((i) => 2.33 + i * BAY - (EAST_WALL - W)), { left: false, right: true }, PLUM), ...parapet(G, wing, { left: false, right: true }, PLUM),
    ...eaves(A, { left: true, right: true }), ...[-1, 1].flatMap((k) => attic(A, 2.95 + k * BAY / 2, ROSE)),
    ...nearOnly([-1, 1].flatMap((k) => [A.solid(box(2.95 + k * 2.6, 0.62, Y.top, 19.38), -0.05, 0.05, STONE)])),
    ...[[F, at[5]! - 1.1, at[6]! + 1.1], [G, wing[0]! - 1, wing[2]! + 1.1]].flatMap(([H, a, b]) => { const K = H as Face, s0 = a as number, s1 = b as number, T = 1.05; return [...fence(K.at3(s0, T, 0), K.at3(s1, T, 0), 1), ...fence(K.at3(s0, 0.1, 0), K.at3(s0, T, 0), 1), ...fence(K.at3(s1, 0.1, 0), K.at3(s1, T, 0), 1)]; }),
    ...sign(F, 2.33 + 5 * BAY + 4.4),
  ];
};
const sign = (F: Face, s: number): RoofPart[] => {
  const t = 2.3, y = 0.3, white = '#e8eaf4';
  return [
    F.solid(box(s, 1.25, y, y + 1.6), t, t + 0.12, NAVY), ...[-0.7, 0.7].map((d) => F.solid(box(s + d, 0.09, 0, y + 1.5), t - 0.02, t + 0.14, IRON)),
    ...nearOnly([...lettering(F, s - 0.5, y + 1.24, 0.21, 'IS0', white, { t: t + 0.1, deep: 0.05, bold: 0.18 }), ...lettering(F, s - 0.52, y + 0.78, 0.14, 'FITZGERALD', white, { t: t + 0.1, deep: 0.05, bold: 0.22 }), ...lettering(F, s - 0.52, y + 0.56, 0.14, 'BUILDING', white, { t: t + 0.1, deep: 0.05, bold: 0.22 }),
      F.solid(box(s - 0.4, 0.2, y + 0.12, y + 0.32), t + 0.1, t + 0.14, white), F.solid(box(s + 0.4, 0.2, y + 1.24, y + 1.46), t + 0.1, t + 0.14, '#c9cfe6')]),
  ];
};

const west = (): RoofPart[] => {
  const R = wall([W, WEST_BAY.b1], [W, S], [-8, 20]), P = wall([WEST_BAY.a, WEST_BAY.b0], [WEST_BAY.a, WEST_BAY.b1], [-8, 14]), L = wall([W, WN_END], [W, WEST_BAY.b0], [-8, 0]), Q = wall([WN, N], [WN, WN_END], [-8, -20]);
  const c = WEST_BAY.c - WEST_BAY.b0, five = range(5).map((i) => 1.55 + 2.6 * i), mirror = five.map((s) => L.length - s), eleven = range(11).map((i) => Q.length / 2 + (i - 5) * 2.66), three = [c - 2.84, c, c + 2.84];
  const sides = [wall([WEST_BAY.a, WEST_BAY.b1], [W, WEST_BAY.b1], [-8, 14]), wall([W, WEST_BAY.b0], [WEST_BAY.a, WEST_BAY.b0], [-8, 14])], corner = wall([WN, WN_END], [W, WN_END], [-10, -20]);
  return [
    ...dress(R, { left: false, right: true, qr: true }, PLUM), ...floors(R, five, ROSE), ...five.flatMap((s, i) => (i > 2 ? [tall(R, s)] : low(R, s))), ...parapet(R, five, { left: false, right: true }, PLUM),
    ...dress(L, { left: false, right: false }, PLUM), ...floors(L, mirror, ROSE), ...mirror.flatMap((s) => low(L, s)), ...parapet(L, mirror, { left: false, right: false }, PLUM),
    ...dress(Q, { left: true, right: true, ql: true, qr: true }, PLUM), ...floors(Q, eleven, ROSE), ...eleven.flatMap((s) => low(Q, s)), ...parapet(Q, eleven, { left: true, right: true }, PLUM),
    ...[...sides, corner].flatMap((F) => dress(F, { left: false, right: false }, PLUM)), ...[...sides, corner].flatMap((F) => parapet(F, [], { left: false, right: false }, PLUM)),
    ...dress(P, { left: true, right: true, ql: true, qr: true }, PLUM, { door: 1.36 }), ...parapet(P, three, { left: true, right: true }, PLUM),
    ...three.flatMap((s, i) => [...(i === 1 ? [] : framed(P, s, ROWS[1]!, ROSE)), ...framed(P, s, ROWS[2]!, ROSE)]),
    ...[-3.25, 3.25].flatMap((d) => [...framed(P, c + d, { sill: 3.75, h: 2.05, rows: 5, foot: 3.5, arch: 6.5 }, ROSE, { w: 0.85, cols: 3 }), ...nearOnly([P.solid(box(c + d, 0.22, 6.62, 6.86), 0.02, 0.2, '#4d4a47')])]), ...nearOnly([P.solid(box(c + 4.4, 1, 3.55, 3.95), 0.02, 0.07, '#4b4540')]),
    ...portico(P, c), ...horseshoe(),
    ...westAttic(),
  ];
};
const aedicule = (F: Face, s: number): RoofPart[] => {
  const { sill: y, h } = ROWS[1]!, top = y + h, w = WIDE;
  const scroll = (k: number): RoofPart[] => range(5).map((i) => { const p = (q: number, g: number): [number, number] => [s + k * (1.42 - 1.2 * q + g * 0.2), 11.62 + 0.62 * Math.sin((q * Math.PI) / 2.1) + g]; return F.solid([p(i / 5, 0), p((i + 1) / 5, 0), p((i + 1) / 5, 0.17), p(i / 5, 0.17)], -0.05, 0.42, STONE); });
  return [
    F.solid(box(s, w + 1.05, Y.string[1], 11.3), -0.05, 0.1, STONE), ...pane(F, s, y - 0.15, w, h + 0.15, 4, 5, 0.12), F.solid(box(s, w + 1.2, 11.3, 11.62), -0.05, 0.38, STONE), F.solid([[s - 1.35, 11.62], [s + 1.35, 11.62], [s + 0.5, 12.05], [s - 0.5, 12.05]], -0.05, 0.2, STONE), ...scroll(1), ...scroll(-1),
    ...nearOnly([
      ...[-1, 1].flatMap((k) => [F.solid(box(s + k * (w / 2 + 0.13), 0.26, Y.string[1], top + 0.2), 0.05, 0.24, STONE), F.solid(box(s + k * (w / 2 + 0.42), 0.2, 10.45, 11.3), 0.05, 0.34, PALE), F.solid(box(s + k * (w / 2 + 0.42), 0.15, 10.2, 10.45), 0.05, 0.24, PALE)]),
      F.solid(box(s, w + 0.5, top, top + 0.24), 0.05, 0.24, STONE), F.solid(box(s, w + 1.36, 11.52, 11.64), 0, 0.46, PALE), ...range(16).map((i) => F.solid(box(s - 1.2 + i * 0.16, 0.09, 11.2, 11.3), 0.1, 0.28, PALE)),
      F.solid([[s, 11.75], [s + 0.24, 12.05], [s + 0.27, 12.45], [s + 0.12, 12.62], [s - 0.12, 12.62], [s - 0.27, 12.45], [s - 0.24, 12.05]], 0.1, 0.5, PALE), F.solid([[s, 11.95], [s + 0.14, 12.15], [s + 0.14, 12.4], [s - 0.14, 12.4], [s - 0.14, 12.15]], 0.45, 0.56, STONE),
    ]),
  ];
};
const doors = (F: Face, s: number, w: number, y0: number, y1: number, y2: number, out: number): RoofPart[] => [
  F.solid(box(s, w + 0.16, y0, y2 + 0.08), -0.05, out - 0.06, PALE), F.solid(box(s, w, y0, y1), -0.05, out, GREEN),
  { ...F.solid(box(s, w, y1 + 0.1, y2), -0.05, out, '#d8d0bc'), glass: '#6d6a58', bands: [{ from: F.at3(s, out, y1 + 0.16), to: F.at3(s, out, y2 - 0.05), width: w - 0.1 }] },
  ...nearOnly([
    F.solid(box(s, 0.035, y0, y1), out - 0.01, out + 0.03, '#122a23'),
    ...[-1, 1].flatMap((k) => [[0.08, 0.36], [0.42, 0.56], [0.62, 0.74], [0.8, 0.95]].map(([a, b]) => F.solid(box(s + (k * w) / 4, w / 2 - 0.26, y0 + a! * (y1 - y0), y0 + b! * (y1 - y0)), out, out + 0.035, '#2d5547'))),
    ...[-0.1, 0.1].map((d) => F.solid(box(s + d, 0.05, y0 + 1, y0 + 1.25), out, out + 0.07, IRON)),
    ...range(7).map((i) => { const q = (Math.PI * (i + 0.5)) / 7, r = (y2 - y1 - 0.12) * 1.25, c = Math.cos(q), v = Math.min(1, Math.sin(q) * 1.1), n = 0.014; return F.solid([[s + c * 0.12 - n, y1 + 0.16], [s + c * 0.12 + n, y1 + 0.16], [s + c * r + n, y1 + 0.14 + v * (y2 - y1 - 0.2)], [s + c * r - n, y1 + 0.14 + v * (y2 - y1 - 0.2)]], out + 0.04, out + 0.075, IRON); }),
    ...ringStones(F, s, 0.8, y1 + 0.16, IRON, { deep: 0.03, out: out + 0.075, k: 8, t0: out + 0.04, rise: 0.36 }),
  ]),
];
const drum = (F: Face, s: number, t: number, y0: number, r0: number, y1: number, r1: number, colour: string, n = 12): RoofPart => { const c = F.at3(s, t, 0), p: LocalXZ = [c[0], c[2]]; return loft(circle(p, r0, n), y0, circle(p, r1, n), y1, colour); };
const portico = (F: Face, s: number): RoofPart[] => {
  const y = WEST_STEPS.landing, t = 0.7, D = 1.5;
  return [
    F.solid(box(s, 2.75, y, 6.6), -0.05, 0.1, STONE), F.solid(box(s, 1.95, y, y + 0.16), 0, 0.5, STEPS), ...doors(F, s, 1.62, y + 0.16, 4.95, 5.85, 0.16),
    ...[-1, 1].flatMap((k) => [
      F.solid(box(s + k * D, 0.64, y, y + 0.42), t - 0.32, t + 0.32, STONE), drum(F, s + k * D, t, y + 0.42, 0.33, y + 0.6, 0.31, PALE), drum(F, s + k * D, t, y + 0.6, 0.29, 6.2, 0.245, STONE), F.solid(box(s + k * D, 0.68, 6.42, 6.6), t - 0.32, t + 0.32, STONE),
      ...nearOnly([...[-1, 1].flatMap((d) => [t - 0.3, t + 0.24].map((q) => F.solid(circle([s + k * D + d * 0.25, 6.31], 0.13, 8), q, q + 0.08, PALE))), F.solid(box(s + k * D, 0.5, 6.28, 6.44), t - 0.28, t + 0.28, PALE), F.solid(box(s + k * D, 0.55, y, 6.6), 0.05, 0.2, STONE)]),
    ]),
    F.solid(box(s, 3.85, 6.6, 6.82), -0.05, t + 0.3, STONE), F.solid(box(s, 3.78, 6.82, 7.24), -0.05, t + 0.26, STONE), F.solid(box(s, 4.1, 7.24, 7.4), -0.05, t + 0.42, PALE), F.solid(box(s, 4.36, 7.4, 7.58), -0.05, t + 0.58, WORN),
    ...nearOnly([
      ...range(20).map((i) => F.solid(box(s - 1.9 + i * 0.2, 0.1, 7.14, 7.24), t + 0.2, t + 0.36, PALE)), ...[-1, 1].map((k) => F.solid(box(s + k * D, 0.42, 6.88, 7.16), t + 0.2, t + 0.31, PALE)), ...ringStones(F, s, 0.7, 7.12, PALE, { deep: 0.1, out: t + 0.31, k: 6, t0: t + 0.2, rise: -0.2 }),
      F.solid(box(s, 2.05, 6.0, 6.2), 0.05, 0.24, STONE), ...[-1, 1].map((k) => F.solid(box(s + k * 1.02, 0.2, y, 6.2), 0.05, 0.22, STONE)),
    ]),
    ...fence(F.at3(s - 2, t + 0.48, 7.58), F.at3(s + 2, t + 0.48, 7.58), 1), ...[-2, 2].flatMap((d) => fence(F.at3(s + d, 0.1, 7.58), F.at3(s + d, t + 0.48, 7.58), 1)),
    ...nearOnly([-1.68, 1.68].flatMap((d) => [7.92, 8.26].flatMap((v) => ringStones(F, s + d, 0.2, v, IRON, { deep: 0.035, out: t + 0.5, k: 4, t0: t + 0.46 }).concat(ringStones(F, s + d, 0.2, v, IRON, { deep: 0.035, out: t + 0.5, k: 4, t0: t + 0.46, rise: -0.1 }))))),
    ...aedicule(F, s),
  ];
};
const horseshoe = (): RoofPart[] => {
  const { a, off, r0, r1, landing, n } = WEST_STEPS, c = WEST_BAY.c;
  const tread = (k: 1 | -1, i: number): RoofPart => { const [q0, q1] = [flightTurn(i), flightTurn(i + 1)], y = flightTop(i); return { type: 'crystal', colour: STEPS, corners: [[r0, q0 - 0.02], [r1, q0 - 0.02], [r1, q1], [r0, q1]].flatMap(([r, q]) => [at3(flightPoint(k, r!, q!), 0), at3(flightPoint(k, r!, q!), y)]) }; };
  const rail = (k: 1 | -1, r: number): RoofPart[] => range(4).flatMap((j) => { const p = (m: number): CrystalPoint => { const q = (m * flightTurn(n - 1.5)) / 4; return at3(flightPoint(k, r, q), landing * (1 - q / flightTurn(n)) + 0.06); }; return fence(p(j), p(j + 1)); });
  const front: AB[] = [[a + r0, c - off], [a + r0, c + off]];
  return [
    slab(a + r0, c - off, WEST_BAY.a, c + off, 0, landing, '#b9b2a2'), ...([1, -1] as const).flatMap((k) => [...range(n).map((i) => tread(k, i)), ...rail(k, r0 + 0.08), ...rail(k, r1 - 0.08),
      { type: 'block' as const, outline: [flightPoint(k, r0, Math.PI / 2), flightPoint(k, r1, Math.PI / 2)].flatMap(([p, q], i) => (i ? [ab(p - 0.42, q), ab(p + 0.1, q)] : [ab(p + 0.1, q), ab(p - 0.42, q)])), y: 0, height: 0.02, colour: STEPS }]),
    ...fence(at3(front[0]!, landing), at3(front[1]!, landing)), lines(wall([a + r0, c - off], [a + r0, c + off], [0, c]), [{ s0: 0, s1: 2 * off, y0: 0.05, y1: landing - 0.12 }], 0.01, 'courses', 0.45, 0.03, '#938c7c'),
    ...nearOnly([slab(a + r0 - 0.06, c - off, a + r0 + 0.3, c + off, landing - 0.14, landing + 0.01, STEPS)]),
  ];
};

const north = (): RoofPart[] => {
  const P = wall([NORTH_BAY.a1, NORTH_BAY.b], [NORTH_BAY.a0, NORTH_BAY.b], [0, -20]), R = wall([NORTH_BAY.a0, N], [WN, N], [-10, -20]), L = wall([ARM.a1, N], [NORTH_BAY.a1, N], [8, -30]), c = NORTH_BAY.a1 - NORTH_BAY.c, three = [c - 3.45, c, c + 3.45];
  const K = wall([NE.a1, NE.b0], [NE.a0, NE.b0], [15, -30]), right = [1.5, 4.15, 6.8], left = [1.35, 4, 6.65];
  const gable: CrystalPoint[] = [], g = (s: number, t: number, y: number): CrystalPoint => P.at3(s, t, y);
  for (const t of [-0.45, 0]) gable.push(g(-0, t, EAVES - 0.1), g(P.length, t, EAVES - 0.1), g(c, t, RIDGE - 0.45));
  const rake = (k: number): RoofPart => { const end = c + k * (c + 0.5), low2 = EAVES - 0.02, high = RIDGE - 0.38; return { type: 'crystal', colour: FLASHING, corners: [-0.45, 0.42].flatMap((t) => [g(end, t, low2), g(end, t, low2 + 0.28), g(c, t, high), g(c, t, high + 0.28)]) }; };
  return [
    ...dress(P, { left: true, right: true, ql: true, qr: true }, PLUM, { door: 1.98 }), ...[wall([NORTH_BAY.a0, NORTH_BAY.b], [NORTH_BAY.a0, N], [0, -36.6]), wall([NORTH_BAY.a1, N], [NORTH_BAY.a1, NORTH_BAY.b], [0, -36.6])].flatMap((F) => dress(F, { left: false, right: false }, PLUM)),
    ...floors(P, [three[0]!, three[2]!], ROSE), ...framed(P, c, ROWS[2]!, ROSE), ...mould(P, BAND, true, true), ...three.flatMap((s) => attic(P, s, ROSE)), ...[three[0]!, three[2]!].flatMap((s) => low(P, s)),
    { type: 'crystal', colour: PLUM, corners: gable }, rake(-1), rake(1),
    ...dress(R, { left: false, right: true, qr: true }, PLUM), ...floors(R, right, ROSE), ...right.flatMap((s) => low(R, s)), ...parapet(R, right, { left: false, right: true }, PLUM),
    ...dress(L, { left: false, right: false }, PLUM), ...floors(L, left, ROSE), ...left.flatMap((s) => low(L, s)), ...parapet(L, left, { left: false, right: false }, PLUM),
    ...dress(K, { left: true, right: true, ql: true, qr: true }, RED), ...floors(K, [K.length / 2], ORANGE), ...mould(K, BAND, true, true), ...attic(K, K.length / 2, ORANGE),
    ...northDoor(P, c), ...northSteps(),
  ];
};
const northDoor = (F: Face, s: number): RoofPart[] => {
  const y = NORTH_STEPS.landing, D = 1.62;
  const scroll = (k: number): RoofPart[] => range(6).map((i) => { const p = (q: number, g: number): [number, number] => [s + k * (2.42 - 1.4 * q + g * 0.35), 7.62 + 1.02 * Math.sin((q * Math.PI) / 2) ** 0.9 + g]; return F.solid([p(i / 6, 0), p((i + 1) / 6, 0), p((i + 1) / 6, 0.22), p(i / 6, 0.22)], -0.05, 0.75, STONE); });
  return [
    F.solid(box(s, 4, y, 7.35), -0.05, 0.09, STONE), F.solid(box(s, 2, y, y + 0.17), 0, 0.42, STEPS), ...doors(F, s, 1.68, y + 0.17, 4.85, 5.85, 0.15),
    ...[-1, 1].flatMap((k) => [F.solid(box(s + k * D, 0.64, y, y + 0.4), 0, 0.36, STONE), F.solid(box(s + k * D, 0.52, y + 0.4, 6.05), 0, 0.26, STONE), F.solid([[s + k * D - 0.26, 6.05], [s + k * D + 0.26, 6.05], [s + k * D + 0.34, 6.55], [s + k * D - 0.34, 6.55]], 0, 0.32, PALE), F.solid(box(s + k * D, 0.6, 6.55, 7.3), 0, 0.3, STONE)]),
    F.solid(box(s, 4.1, 7.3, 7.45), -0.05, 0.45, PALE), F.solid(box(s, 4.85, 7.45, 7.64), -0.05, 0.78, WORN), ...scroll(1), ...scroll(-1), ...[-1, 1].map((k) => F.solid([[s + k * 2.3, 7.62], [s + k * 1.15, 7.62], [s + k * 1.15, 8.5], [s + k * 1.7, 8.25]], -0.05, 0.2, STONE)),
    ...nearOnly([
      ...[-1, 1].flatMap((k) => range(6).map((i) => F.solid(box(s + k * D + (i - 2.5) * 0.082, 0.042, y + 0.5, 6), 0.24, 0.3, PALE))), ...[-1, 1].flatMap((k) => [F.solid(circle([s + k * 1.02, 8.42], 0.23, 10), 0.05, 0.86, PALE), F.solid(circle([s + k * 1.02, 8.42], 0.13, 8), 0.8, 0.92, STONE), F.solid(box(s + k * D, 0.4, 6.75, 7.1), 0.28, 0.36, PALE)]),
      ...[-1, 1].map((k) => F.solid(box(s + k * 1.06, 0.26, y, 6.2), 0.05, 0.24, STONE)), F.solid(box(s, 2.4, 6.02, 6.3), 0.05, 0.3, STONE), F.solid(box(s, 2.5, 6.42, 6.55), 0.05, 0.2, STONE), F.solid(box(s, 1.1, 6.7, 7.2), 0.05, 0.16, PALE), ...ringStones(F, s, 0.62, 7.05, STONE, { deep: 0.1, out: 0.2, k: 6, t0: 0.1, rise: -0.2 }),
      ...range(24).map((i) => F.solid(box(s - 1.96 + i * 0.17, 0.09, 7.33, 7.44), 0.4, 0.58, PALE)),
    ]),
    ...fence(F.at3(s - 0.95, 0.72, 7.64), F.at3(s + 0.95, 0.72, 7.64), 1), ...nearOnly([[8.0, -1], [8.32, 1]].flatMap(([v, k]) => [-0.17, 0.17].flatMap((d) => ringStones(F, s + d, 0.26, v!, IRON, { deep: 0.035, out: 0.75, k: 6, t0: 0.7, rise: 0.13 * k! })))),
    ...aedicule(F, s),
  ];
};
const northSteps = (): RoofPart[] => {
  const { half, landing, n, deep, run } = NORTH_STEPS, c = NORTH_BAY.c, b = NORTH_BAY.b, end = northEnd(n);
  const tread = (h: number, t: number, y: number): RoofPart => ({ type: 'block', outline: [ab(c - h, b), ab(c + h, b), ab(c + h, b - t + 0.3), ab(c + h - 0.28, b - t), ab(c - h + 0.28, b - t), ab(c - h, b - t + 0.3)], y: 0, height: y, colour: STEPS });
  return [
    slab(c - half[0], b - deep, c + half[0], b, 0, landing, STEPS), ...half.map((h, i) => tread(h, northEnd(i + 1), northTop(i + 1))), slab(c - 3.6, b - end - 0.4, c + 3.6, b - end + 0.1, 0, 0.02, STEPS),
    ...[-1, 1].flatMap((k) => { const p = (h: number, t: number, y: number): CrystalPoint => at3([c + k * h, b - t], y), path = [p(2.3, 0.3, landing), p(2.3, deep, landing), p(2.3, deep + 5 * run, northTop(5)), p(2.6, deep + 6.8 * run, northTop(7)), p(3.05, deep + 7.7 * run, northTop(8))]; return range(4).flatMap((i) => fence(path[i]!, path[i + 1]!)); }),
  ];
};

const court = (): RoofPart[] => {
  const Z = wall([NE.a0, NE.b1], [NE.a1, NE.b1], [15, -30]), X = wall([NE.a1, NE.b1], [NE.a1, NE.b0], [15, -30]), A = wall([ARM.a1, ARM.b], [ARM.a1, NE.b1], [8, -25]), F = wall([STAIR.a, ARM.b], [ARM.a1, ARM.b], [8, -28]);
  const M = wall([EAST_WALL, MID.b0], [EAST_WALL, STAIR.b], [-3, -10]), T = wall([STAIR.a, STAIR.b], [STAIR.a, ARM.b], [0, -21]), U = wall([EAST_WALL, STAIR.b], [STAIR.a, STAIR.b], [1.5, -21]);
  const four = range(4).map((i) => 1.15 + i * 2.44), range4 = range(4).map((i) => M.length - 2 - i * 2.75), up = wall([STAIR.a, ARM.b], [ARM.attic, ARM.b], [6, -28]), beyond = wall([ARM.attic, ARM.b], [ARM.a1, ARM.b], [11, -28]);
  const s = T.length / 2, arch = (y: number, h: number): RoofPart[] => pane(T, s, y, 1.05, h, 3, 5, 0.12);
  const terraceFront = wall([MID.a1, MID.b0], [MID.a1, TERRACE.b0], [5, -12]), terraceSide = wall([EAST_WALL, TERRACE.b0], [MID.a1, TERRACE.b0], [5, -12]).length, y = TERRACE.top;
  return [
    ...dress(Z, { left: false, right: true, qr: true }, RED), ...mould(Z, BAND, false, true), ...dress(X, { left: true, right: true, ql: true, qr: true }, RED), ...floors(X, [1.75], ORANGE), ...mould(X, BAND, true, true), ...attic(X, 1.75, ORANGE, 0.75),
    ...[Z, X, wall([NE.a1, NE.b0], [NE.a0, NE.b0], [15, -30]), wall([NE.a0, NE.b0], [NE.a0, NE.b1], [15, -30])].flatMap((H) => mould(H, [[18.95, 19.15, 0.12, STONE], [19.15, 19.32, 0.26, WORN], [19.32, NE_TOP + 0.08, 0.3, FLASHING]], true, true)),
    ...dress(A, { left: true, right: false, ql: true }, RED), ...floors(A, [A.length / 2], ORANGE), ...low(A, A.length / 2), ...parapet(A, [A.length / 2], { left: true, right: false }, RED),
    ...dress(F, { left: false, right: true, qr: true }, RED), ...floors(F, four, ORANGE), ...four.slice(1).flatMap((v) => low(F, v)), ...eaves(up, { left: false, right: false }), ...four.slice(0, 3).flatMap((v) => attic(up, v, ORANGE)), ...parapet(beyond, [1.6], { left: false, right: true }, RED),
    ...dress(M, { left: false, right: false }, RED, { plinth: false }), ...floors(M, range4, ORANGE), ...eaves(M, { left: false, right: false }), ...range4.flatMap((v) => attic(M, v, ORANGE)),
    ...[T, U].flatMap((H) => [...eaves(H, { left: H === T, right: H === U }), ...mould(H, [...STRING, [Y.frieze, 12.3, 0.07, STONE], ...UPPER.slice(0, 1)], H === T, H === U)]),
    T.solid(archOutline(s, y, 1.62, 17.3, 0.81, 8), -0.05, 0.09, STONE), ...[[7.1, 2.55], [11.15, 2.35], [14.95, 2.25]].flatMap(([v, h]) => [...arch(v!, h!), ...nearOnly([T.solid(box(s, 1.3, v! - 0.13, v!), 0.05, 0.2, PALE)])]),
    ...nearOnly([...ringStones(T, s, 1.3, 17.3, PALE, { deep: 0.16, out: 0.17, k: 8 }), ...range(7).map((i) => { const q = (Math.PI * (i + 0.5)) / 7, d = 0.05; return T.solid([[s + 0.16 * Math.cos(q), 17.36 + 0.16 * Math.sin(q)], [s + 0.6 * Math.cos(q - d * 2), 17.32 + 0.6 * Math.sin(q - d * 2)], [s + 0.6 * Math.cos(q + d * 2), 17.32 + 0.6 * Math.sin(q + d * 2)]], 0.07, 0.15, PALE); }),
      T.solid([[s - 1.05, 5.1], [s + 1.05, 5.1], [s, 5.65]], 0, 0.36, STONE), T.solid(box(s, 1.9, 4.85, 5.1), 0, 0.28, STONE), T.solid(box(s, 1.7, y, 4.85), 0, 0.14, STONE)]), T.solid(box(s, 1, y, 4.6), 0, 0.17, '#4f5450'),
    ...[[terraceFront, terraceFront.length], [wall([EAST_WALL, TERRACE.b0], [MID.a1, TERRACE.b0], [5, -12]), terraceSide]].flatMap(([H, l]) => { const K = H as Face, e = l as number; return [bar(K, -0.02, e + 0.02, 0, y - 0.2, 0.05, '#a59f91'), bar(K, -0.1, e + 0.1, y - 0.2, y + 0.06, 0.12, FLASHING, -0.35)]; }),
    slab(EAST_WALL + 0.3, TERRACE.b0 + 0.3, MID.a1 - 0.3, MID.b0 - 0.05, y - 0.1, y + 0.03, '#b7b3a8'), slab(EAST_WALL + 1, TERRACE.b0 + 1, MID.a1 - 1, MID.b0 - 0.7, y - 0.1, y + 0.06, '#4c5451'), ...fence(at3([MID.a1 - 0.15, MID.b0 - 0.1], y + 0.05), at3([MID.a1 - 0.15, TERRACE.b0 + 0.15], y + 0.05), 1.15, '#6b6d6c'), ...fence(at3([MID.a1 - 0.15, TERRACE.b0 + 0.15], y + 0.05), at3([EAST_WALL + 0.2, TERRACE.b0 + 0.15], y + 0.05), 1.15, '#6b6d6c'),
  ];
};

const middle = (): RoofPart[] => {
  const F = wall([MID.a1, MID.b1], [MID.a1, MID.b0], [8, 0]), G = wall([EAST_WALL, MID.b1], [MID.a1, MID.b1], [8, 0]), H = wall([MID.a1, MID.b0], [EAST_WALL, MID.b0], [8, 0]), c = F.length / 2, three = [c - 3.75, c, c + 3.75];
  const four = [1.7, 4.6, 7.5, 10.4], back = [2.2, 6, 9.8];
  const louvre = (K: Face, s: number, w: number, h: number): RoofPart[] => [K.solid(box(s, w, 17.75, 17.75 + h), -0.05, 0.07, '#4b4544'), lines(K, [{ s0: s - w / 2 + 0.06, s1: s + w / 2 - 0.06, y0: 17.8, y1: 17.72 + h }], 0.075, 'courses', 0.12, 0.05, '#6d6462')];
  const head: Layer[] = [[20.55, 20.75, 0.12, SHADOW, true], [20.75, 20.98, 0.3, FLASHING], [20.98, MID_TOP + 0.05, 0.42, FLASHING]];
  return [
    ...dress(F, { left: true, right: true, ql: true, qr: true }, PLUM), ...floors(F, three, ROSE, 1), ...framed(F, three[2]!, ROWS[0]!, ROSE), ...low(F, three[2]!), ...three.flatMap((s) => louvre(F, s, 1.25, 1.55)),
    ...dress(G, { left: false, right: true, qr: true }, PLUM), ...four.flatMap((s) => framed(G, s, ROWS[2]!, ROSE)), ...framed(G, 11.35, { ...ROWS[1]!, h: 2.38 }, ROSE, { w: 0.7, cols: 2 }), ...louvre(G, 9.3, 2.7, 1.9), ...louvre(G, 4.2, 1.25, 1.55),
    ...dress(H, { left: true, right: false, ql: true }, RED), ...floors(H, back, ORANGE), ...back.flatMap((s) => louvre(H, s, 1.25, 1.55)),
    ...[F, G, H].flatMap((K) => [...mould(K, BAND, K !== G, K !== H), ...mould(K, head, true, true)]), ...mould(wall([EAST_WALL, MID.b0], [EAST_WALL, MID.b1], [8, 0]), head.slice(1), true, true),
    ...yardDoor(F, three[0]!),
  ];
};
const yardDoor = (F: Face, s: number): RoofPart[] => {
  const top = 2.75, n = 14, s1 = s + 1.6, run = 0.29, t = 1.55, low2 = s1 + n * run;
  return [
    F.solid(box(s, WIDE + 2 * RIM, top, 7), -0.05, 0.08, STONE), F.solid(box(s, WIDE, top, 6.75), -0.05, 0.13, '#33383b'),
    { ...F.solid(box(s, WIDE - 0.08, top + 0.04, 6.7), 0, 0.15, '#33383b'), glass: GLASS, bands: [{ from: F.at3(s, 0.15, 5.4), to: F.at3(s, 0.15, 6.62), width: 1.3 }, { from: F.at3(s + 0.3, 0.15, 2.95), to: F.at3(s + 0.3, 0.15, 5.2), width: 0.75 }, { from: F.at3(s - 0.46, 0.15, 2.95), to: F.at3(s - 0.46, 0.15, 5.2), width: 0.4 }] },
    F.slab(s - 1.75, s1, 0.02, t, 0, top, '#a59f91'), ...range(n - 1).map((i) => F.slab(s1 + i * run - 0.02, s1 + (i + 1) * run, 0.02, t, 0, top * (1 - (i + 1) / n), STEPS)), F.slab(low2 - run, low2 + 0.3, 0.02, t, 0, 0.02, STEPS),
    lines(F, [{ s0: s - 1.7, s1, y0: 0.1, y1: top - 0.1 }], t + 0.005, 'courses', 0.5, 0.035, '#87806f'), ...nearOnly([F.slab(s - 1.8, s1, 0.02, t + 0.06, top - 0.16, 0.17, STONE)]),
    ...fence(F.at3(s - 1.68, t - 0.08, top), F.at3(s1, t - 0.08, top)), ...fence(F.at3(s - 1.68, 0.1, top), F.at3(s - 1.68, t - 0.08, top)), ...fence(F.at3(s1, t - 0.08, top), F.at3(low2 - run, t - 0.08, 0.2)),
  ];
};

const wing = (): RoofPart[] => {
  const F = wall([E, WING_N], [EAST_WALL, WING_N], [15, 28]), G = wall([E, S2], [E, WING_N], [15, 28]), at = range(7).map((i) => 3.06 + i * 2.95), M = wall([EAST_WALL, WING_N], [EAST_WALL, MID.b1], [-3, 14]), P = wall([PIER.a, PIER.b1], [PIER.a, PIER.b0], [0, 14.4]);
  const outer = (E - ATRIUM.a) - 0.3, c = P.length / 2, beside = [1.6, 4.15, 11.95, 14.5];
  return [
    ...dress(F, { left: true, right: false, ql: true }, RED), ...at.slice(0, 3).flatMap((s) => [...floors(F, [s], ORANGE), ...low(F, s)]), ...floors(F, at.slice(3, 6), ORANGE, 2), ...parapet(F, at.slice(0, 6), { left: true, right: false }, RED),
    ...nearOnly([bar(F, outer - 0.55, outer, Y.base, Y.string[0], 0.05, RED, -0.05), bar(F, outer - 0.55, outer, Y.string[1], Y.frieze, 0.05, RED, -0.05), bar(F, outer - 0.55, outer, Y.cornice, 17.4, 0.05, RED, -0.05)]),
    ...dress(G, { left: true, right: true, ql: true, qr: true }, PLUM), ...floors(G, [3.4, 8], ROSE), ...low(G, 3.4), ...low(G, 8), ...parapet(G, [3.4, 8], { left: true, right: true }, PLUM),
    ...mould(M, [...CORNICE, ...UPPER], false, false), ...modillions(M), ...beside.flatMap((s) => [...framed(M, s, ROWS[2]!, ORANGE), ...attic(M, s, ORANGE)]), ...eaves(M, { left: false, right: false }),
    ...[P, wall([EAST_WALL, PIER.b1], [PIER.a, PIER.b1], [1, 14]), wall([PIER.a, PIER.b0], [EAST_WALL, PIER.b0], [1, 14])].flatMap((K, i) => [...mould(K, [...CORNICE.slice(0, 1), ...UPPER], i !== 1, i !== 2), ...eaves(K, { left: i !== 1, right: i !== 2 })]),
    P.solid(archOutline(c, 12.4, 1.9, 17.4, 0.95, 8), -0.05, 0.08, STONE), ...pane(P, c, 13.1, 1.35, 2.7, 4, 6, 0.12),
    ...nearOnly([...ringStones(P, c, 1.6, 17.4, PALE, { deep: 0.17, out: 0.16, k: 8 }), ...range(9).map((i) => { const q = (Math.PI * (i + 0.5)) / 9; return P.solid([[c + 0.2 * Math.cos(q), 17.45 + 0.2 * Math.sin(q)], [c + 0.75 * Math.cos(q - 0.1), 17.42 + 0.75 * Math.sin(q - 0.1)], [c + 0.75 * Math.cos(q + 0.1), 17.42 + 0.75 * Math.sin(q + 0.1)]], 0.06, 0.14, PALE); })]),
    ...atrium(),
  ];
};
const DARK = '#25292b';
const HALL_LIGHTS = [[0, 0, 2, 38], [0, 2, 5, 46], [0, 5, 8, 53], [0, 8, 10, 57], [1, 0, 3, 59], [1, 3, 5, 77], [1, 5, 8, 66], [1, 8, 10, 85], [2, 0, 2, 17], [2, 2, 5, 94], [2, 5, 7, 64], [2, 7, 10, 61]] as const;
const TIERS = [[0.05, 3.72, '#c2cdbd'], [5.02, 7.75, '#b9d3cd'], [7.75, ATRIUM.top - 0.1, '#c3dcdc']] as const;
const hallGlass = (): Map<number, RoofPart> => {
  const F = wall([ATRIUM.a, WING_N], [ATRIUM.a, MID.b1], [5, 14]), w = F.length / 10;
  return new Map(HALL_LIGHTS.map(([tier, c0, c1, n]) => { const [y0, y1, glass] = TIERS[tier]!; return [n, glazing(F, { s0: c0 * w + 0.01, s1: c1 * w - 0.01, y0, y1 }, 1, 1, DARK, glass, { out: 0.12, bar: 0.04 })[0]!]; }));
};
const numbered = (parts: readonly RoofPart[], hall: Map<number, RoofPart>): RoofPart[] => {
  const single = (p: RoofPart): boolean => p.type === 'crystal' && p.bands?.length === 1, plain = parts.filter(single), last = Math.max(...hall.keys());
  let next = 0;
  return [...range(last + 1).map((n) => hall.get(n) ?? plain[next++]!), ...plain.slice(next), ...parts.filter((p) => !single(p))];
};
const atrium = (): RoofPart[] => {
  const F = wall([ATRIUM.a, WING_N], [ATRIUM.a, MID.b1], [5, 14]), L = F.length, COLS = 10, w = L / COLS, top = ATRIUM.top;
  const c = WING_N - WEST_BAY.c, D = 2.15, HALF = 1.8, H = 3.35, GREY = '#a7a8a5';
  const high = top + 0.55, low2 = top + 0.12, a1 = ATRIUM.a + 0.1, a0 = EAST_WALL, rows = 5, cols = 7, roofAt = (u: number, v: number, lift = 0): CrystalPoint => at3([a0 + (a1 - a0) * u, MID.b1 + (WING_N - MID.b1) * v], high + (low2 - high) * u + lift);
  return [
    bar(F, 0.02, L - 0.02, 3.7, 5.04, 0.15, '#9a6337'), bar(F, -0.02, L + 0.02, top - 0.12, top + 0.2, 0.2, DARK, -0.3), bar(F, 0, L, 0, 0.08, 0.2, '#6e7271'),
    ...nearOnly([...range(COLS - 1).filter((i) => i % 2 === 0).map((i) => F.solid([[(i + 1) * w + 0.06, 0.1], [(i + 1) * w + 0.24, 0.1], [(i + 1) * w + 0.24, top - 0.15], [(i + 1) * w + 0.06, top - 0.15]], 0.1, 0.178, '#b7c6c2')), ...range(COLS + 1).map((i) => F.solid(box(Math.min(L - 0.03, Math.max(0.03, i * w)), 0.055, 0.05, top - 0.1), 0.1, 0.24, DARK)), ...[3.72, 7.75].map((y) => bar(F, 0, L, y - 0.035, y + 0.035, 0.24, DARK, 0.1)),]),
    ...range(COLS).flatMap((i) => [lines(F, [{ s0: i * w + 0.1, s1: (i + 1) * w - 0.1, y0: 3.8, y1: 4.98 }], 0.175, 'ribs', 0.13, 0.03, '#7a4e2c')]),
    ...[-1, 1].map((k) => F.slab(c + k * (HALF - 0.27) - 0.27, c + k * (HALF - 0.27) + 0.27, 0.05, D, 0, H, GREY)), F.slab(c - HALF, c + HALF, 0.05, D, H - 0.5, 0.5, GREY), F.solid(box(c, 2 * HALF - 1, 0, H - 0.4), 0.1, D - 0.62, '#383d40'),
    { ...F.solid(box(c, 2 * HALF - 1.1, 0.03, H - 0.52), 0.2, D - 0.6, '#383d40'), glass: '#8d8f7c', bands: [[-0.63, 0.1, 2.15, 1.12], [0.63, 0.1, 2.15, 1.12], [0, 2.3, 2.75, 2.4]].map(([d, y0, y1, width]) => ({ from: F.at3(c + d!, D - 0.6, y0!), to: F.at3(c + d!, D - 0.6, y1!), width: width! })) },
    ...nearOnly([F.solid(box(c, 0.07, 0.03, 2.2), D - 0.6, D - 0.5, '#2a2e30'), ...[-0.13, 0.13].map((d) => F.solid(box(c + d, 0.045, 0.35, 1.95), D - 0.5, D - 0.42, '#d9dbd9')), F.slab(c + HALF + 0.55, c + HALF + 0.7, D + 0.25, D + 0.4, 0, 1.05, '#b5b7b5')]),
    {
      type: 'crystal', colour: '#d5dad9', glass: '#7e9db0', corners: [[0, 0], [1, 0], [1, 1], [0, 1]].flatMap(([u, v]) => [roofAt(u!, v!), at3([a0 + (a1 - a0) * u!, MID.b1 + (WING_N - MID.b1) * v!], top - 0.05)]),
      bands: range(rows * cols).map((i) => { const u = i % rows, v = Math.floor(i / rows); return { from: roofAt((u + 0.04) / rows, (v + 0.5) / cols), to: roofAt((u + 0.96) / rows, (v + 0.5) / cols), width: (WING_N - MID.b1) / cols - 0.16 }; }),
    },
    ...[13.9, 16.4, 18.9].flatMap((a) => [slab(a, 20.2, a + 1.8, 20.65, 0.42, 0.5, '#4d4038'), ...[a + 0.1, a + 1.6].map((x) => slab(x, 20.22, x + 0.1, 20.63, 0, 0.44, IRON))]),
  ];
};

const westAttic = (): RoofPart[] => {
  const { w, n, lump, big, small } = ATTIC, one = (l: AB, r: AB, inside: AB, e: Ends, at: number[]): RoofPart[] => { const F = wall(l, r, inside); return [...eaves(F, e), ...at.flatMap((s) => attic(F, s, ROSE))]; }, both = { left: true, right: true }, none = { left: false, right: false };
  return [
    ...one([w, lump.b1], [w, S], [-2, 28], { left: false, right: true }, [2, 5, 8, 10.6]), ...one([lump.a, lump.b0], [lump.a, lump.b1], [-6, 14], both, range(5).map((i) => 7.65 + (i - 2) * 2.84)), ...one([lump.a, lump.b1], [w, lump.b1], [-6, 14], { left: true, right: false }, [1.6]),
    ...one([w, lump.b0], [lump.a, lump.b0], [-6, 14], { left: false, right: true }, []), ...one([w, small.b1], [w, lump.b0], [-2, 0], none, range(4).map((i) => 1.9 + i * 3)), ...one([small.a, small.b1], [w, small.b1], [-6, -10], { left: true, right: false }, []),
    ...one([small.a, big.b1], [small.a, small.b1], [-6, -8], { left: false, right: true }, [1.75]), ...one([big.a, big.b1], [small.a, big.b1], [-10, -12], { left: true, right: false }, [2]), ...one([big.a, n], [big.a, big.b1], [-6, -20], both, range(8).map((i) => 11.5 + (i - 3.5) * 2.66)),
    ...one([NORTH_BAY.a0, n], [big.a, n], [-10, -30], { left: false, right: true }, [2.4]), ...one([ARM.attic, n], [NORTH_BAY.a1, n], [6, -30], { left: true, right: false }, [2.4]), ...one([ARM.attic, ARM.b], [ARM.attic, n], [5, -28], { left: true, right: true }, [2.2, 7.6]),
    ...one([NORTH_BAY.a1, n], [NORTH_BAY.a1, NORTH_BAY.b], [0, -34], { left: false, right: true }, []), ...one([NORTH_BAY.a0, NORTH_BAY.b], [NORTH_BAY.a0, n], [0, -34], { left: true, right: false }, []),
  ];
};
const EDGE = 0.45, FOOT_Y = EAVES + 0.16, RUN = RIDGE - FOOT_Y + 0.5;
const slates = (eave: readonly [number, number, number, number], head: readonly [number, number, number, number], top: number = RIDGE): RoofPart[] => {
  const ring = ([a0, b0, a1, b1]: readonly [number, number, number, number]): AB[] => [[a0, b0], [a1, b0], [a1, b1], [a0, b1]], lo = ring(eave), hi = ring(head);
  const sides = range(4).map((i) => { const j = (i + 1) % 4; return [at3(lo[j]!, FOOT_Y), at3(lo[i]!, FOOT_Y), at3(hi[i]!, top), at3(hi[j]!, top)]; }).filter((f) => Math.hypot(f[1]![0] - f[2]![0], f[1]![2] - f[2]![2]) > 1.2);
  const hip = (i: number): RoofPart => { const p = at3(lo[i]!, FOOT_Y), q = at3(hi[i]!, top); return { type: 'crystal', colour: FLASHING, corners: [[-0.09, -0.04, 0], [0.09, -0.04, 0], [0, -0.04, 0.09], [0, -0.04, -0.09], [0, 0.07, 0]].flatMap(([x, y, z]): CrystalPoint[] => [[p[0] + x!, p[1] + y!, p[2] + z!], [q[0] + x!, q[1] + y!, q[2] + z!]]) }; };
  return [
    { type: 'crystal', colour: SLATE, corners: [...lo.map((p) => at3(p, FOOT_Y)), ...hi.map((p) => at3(p, top))] }, ...(sides.length ? [{ type: 'scoreLines' as const, faces: sides, dir: 'courses' as const, pitch: 0.22, width: 0.035, out: 0.02, colour: SLATE_LINE }] : []),
    ...nearOnly(range(4).filter((i) => Math.hypot(lo[i]![0] - hi[i]![0], lo[i]![1] - hi[i]![1]) > 4).map(hip)),
  ];
};
const roofs = (): RoofPart[] => {
  const R = (ATTIC.w + EAST_WALL) / 2, x0 = ATTIC.w - EDGE, x1 = EAST_WALL + EDGE, { lump, big, small, n } = ATTIC, r = NORTH_BAY.c, half = 6.45, gableTop = RIDGE - 0.12;
  const flat = (a0: number, b0: number, a1: number, b1: number, colour = MEMBRANE, lift = 0.05): RoofPart => slab(a0, b0, a1, b1, RIDGE - 0.1, RIDGE + lift, colour);
  const deck = (a0: number, b0: number, a1: number, b1: number, y: number, colour = MEMBRANE): RoofPart => slab(a0, b0, a1, b1, y - 0.1, y + 0.03, colour);
  const chimney = (a: number, b: number, w: number, d: number, y0: number, top: number, brick: string): RoofPart[] => [slab(a - w / 2, b - d / 2, a + w / 2, b + d / 2, y0, top - 0.45, brick), slab(a - w / 2 - 0.1, b - d / 2 - 0.1, a + w / 2 + 0.1, b + d / 2 + 0.1, top - 0.45, top - 0.28, STONE), slab(a - w / 2 - 0.2, b - d / 2 - 0.2, a + w / 2 + 0.2, b + d / 2 + 0.2, top - 0.28, top, WORN)];
  return [
    ...slates([x0, -24, x1, S + EDGE], [R, -24, R, S + EDGE - RUN]), ...slates([lump.a - EDGE, lump.b0 - EDGE, R, lump.b1 + EDGE], [lump.a - EDGE + RUN, lump.b0 - EDGE + RUN, R, lump.b1 + EDGE - RUN]),
    ...slates([big.a - EDGE, n - EDGE, R, big.b1 + EDGE], [big.a - EDGE + RUN, n - EDGE + RUN, R, big.b1 + EDGE - RUN]), ...slates([small.a - EDGE, -20, R, small.b1 + EDGE], [small.a - EDGE + RUN, -20, R, small.b1 + EDGE - RUN]),
    ...slates([-6, n - EDGE, ARM.attic + EDGE, ARM.b + EDGE], [-6, n - EDGE + RUN, ARM.attic + EDGE - RUN, ARM.b + EDGE - RUN]), ...slates([R, -26, STAIR.a + EDGE, STAIR.b + EDGE], [R, -26, STAIR.a + EDGE - RUN, STAIR.b + EDGE - RUN]),
    ...slates([R, PIER.b0 - EDGE, PIER.a + EDGE, PIER.b1 + EDGE], [R, WEST_BAY.c, 0.6, WEST_BAY.c], 22.05),
    { type: 'crystal', colour: SLATE, corners: [[NORTH_BAY.b - 0.42, 0], [n + 3, 0]].flatMap(([b]) => [at3([r - half, b!], EAVES + 0.22), at3([r + half, b!], EAVES + 0.22), at3([r, b!], gableTop)]) },
    flat(big.a - EDGE + RUN, n - EDGE + RUN, R, big.b1 + EDGE - RUN), flat(small.a - EDGE + RUN, big.b1 + EDGE - RUN, R, small.b1 + EDGE - RUN), flat(R, n - EDGE + RUN, ARM.attic + EDGE - RUN, ARM.b + EDGE - RUN), flat(lump.a - EDGE + RUN, lump.b0 - EDGE + RUN, R, lump.b1 + EDGE - RUN, TIN, 0.04),
    lines(wall([R, 19], [R, 9], [-3, 14]), [{ s0: 0, s1: 10, y0: RIDGE + 0.04, y1: RIDGE + 0.1 }], 0.01, 'courses', 0.05, 0.03, FLASHING),
    ...nearOnly(range(9).map((i) => slab(lump.a - EDGE + RUN + 0.1, 10.4 + i * 1, R, 10.46 + i * 1, RIDGE, RIDGE + 0.09, '#5b585c'))),
    slab(-4.2, -18.6, -2, -13.6, RIDGE, RIDGE + 0.85, '#6a5d5a'), { type: 'crystal', colour: TIN, corners: [...([[-4.4, -18.8], [-1.8, -18.8], [-1.8, -13.4], [-4.4, -13.4]] as AB[]).map((p) => at3(p, RIDGE + 0.85)), at3([-3.1, -17.5], RIDGE + 1.6), at3([-3.1, -14.7], RIDGE + 1.6)] },
    slab(-4.7, -25.6, -3.9, -23.8, RIDGE, RIDGE + 0.95, '#b9bfc1'), slab(-6.8, -27.8, -5.7, -26.8, RIDGE, RIDGE + 0.4, '#4a4745'), slab(1.2, -28.3, 2.6, -27.2, RIDGE, RIDGE + 0.7, '#a9aba8'),
    deck(W + 0.42, 22.7, ATTIC.w, S - 0.42, DECK, '#a39c91'), deck(W + 0.42, WN_END, lump.a, 22.7, DECK), deck(lump.a, WN_END, ATTIC.w, lump.b0, DECK), deck(lump.a, lump.b1, ATTIC.w, 22.7, DECK), deck(WN + 0.42, N + 0.42, big.a, WN_END, DECK), deck(big.a, big.b1, small.a, WN_END, DECK), deck(big.a, N + 0.42, NORTH_BAY.a0, n, DECK),
    deck(NORTH_BAY.a1, N + 0.42, NE.a0, n, DECK), deck(ARM.attic, n, NE.a0, ARM.b - 0.42, DECK), deck(EAST_WALL, WING_N + 0.42, E - 0.42, S2 - 0.42, DECK),
    ...[[-12, 24.6], [-9.2, 25.6], [-11.6, 28], [-8.4, 29], [-12.2, 31.4], [-9, 32]].flatMap(([a, b]) => nearOnly([slab(a! - 0.45, b! - 0.45, a! + 0.45, b! + 0.45, DECK + 0.68, DECK + 0.74, '#dcdad3'), slab(a! - 0.05, b! - 0.05, a! + 0.05, b! + 0.05, DECK, DECK + 0.7, '#55585a'), ...[-0.85, 0.85].map((d) => slab(a! + d - 0.2, b! - 0.2, a! + d + 0.2, b! + 0.2, DECK, DECK + 0.45, '#c9c4b8'))])),
    slab(-6.9, 23.4, -5.2, 26, DECK, DECK + 0.9, '#8d8a84'),
    slab(1.8, 27, 21.6, 31.4, DECK, 19.8, '#b9bbb8'), slab(14.4, 23.9, 21.6, 27, DECK, 19.8, '#b9bbb8'), slab(1.7, 26.9, 21.7, 31.5, 19.78, 19.88, '#c4c2bb'), slab(14.3, 23.8, 21.7, 27, 19.78, 19.87, '#c4c2bb'), ...[[3, 25.2], [6.2, 25.4], [9.4, 25.2], [12, 25.5]].map(([a, b], i) => slab(a! - 1.1, b! - 0.8, a! + 1.1, b! + 0.8, DECK, DECK + 1 + 0.25 * (i % 3), '#8f9598')),
    slab(EAST_WALL + 0.2, MID.b0 + 0.35, MID.a1 - 0.35, MID.b1 - 0.35, MID_TOP - 0.05, MID_TOP + 0.03, MEMBRANE), slab(8.6, 0.2, 9.5, 1, MID_TOP, MID_TOP + 0.35, '#7a4038'), slab(NE.a0 + 0.35, NE.b0 + 0.35, NE.a1 - 0.35, NE.b1 - 0.35, NE_TOP - 0.02, NE_TOP + 0.03, MEMBRANE), slab(10.2, -31.4, 12.6, -28.9, DECK, DECK + 1.5, '#8a8280'),
    ...chimney(1.95, 22.0, 1.1, 1.3, 16, 24.4, RED), ...chimney(-9.6, -5, 1.2, 1.7, DECK, 24.6, PLUM), ...chimney(-2.3, -23.3, 1, 1.2, 22, 24.3, RED),
  ];
};

const on = (...points: AB[]): LocalXZ[] => points.map(([a, b]) => ab(a, b));

export default {
  osm: 'w240330043',
  name: 'Fitzgerald Building',
  style: 'blank', wall: PLUM, roof: MEMBRANE, trim: STONE, glass: GLASS,
  surface: 'brick', mortar: '#94817a',
  wallColours: [
    { parts: on([6, 14]), colour: '#5b6a69', minLength: 0.1 }, { parts: on([6, -12]), colour: '#a59f91', minLength: 0.1 },
    { walls: on([EAST_WALL, -12], [STAIR.a, -21], [1.85, STAIR.b], [6, ARM.b], [EAST_WALL, 8], [EAST_WALL, 19], [PIER.a, 14.4], [1.85, PIER.b0], [1.85, PIER.b1]), parts: on([0, 25]), colour: RED },
    { parts: on([11.3, -25]), colour: RED, minLength: 0.1 }, { parts: on([15, -32]), colour: RED, minLength: 0.1 }, { walls: on([11, WING_N]), parts: on([15, 28]), colour: RED },
    { walls: on([7, MID.b0]), parts: on([8, 0]), colour: RED }, { walls: on([8.8, N]), parts: on([11.3, -25]), colour: PLUM },
    { parts: on([-16, 14.4], [NORTH_BAY.c, -37.3], ...range(WEST_STEPS.n).flatMap((i) => ([1, -1] as const).map((k) => flightPoint(k, 3.2, flightTurn(i) + 0.03))), ...range(NORTH_STEPS.n).map((i): AB => [NORTH_BAY.c, NORTH_BAY.b - northEnd(i) - 0.05])), colour: STEPS, minLength: 0.1 },
  ],
  roofParts: numbered([...south(), ...west(), ...north(), ...court(), ...middle(), ...wing(), ...roofs()], hallGlass()),
} satisfies BuildingProfile;
