import type { LocalXZ, RoofPart } from '../../appearance/profile.ts';
import type { CrystalPoint } from '../../appearance/parts/crystal.ts';
import { packGrid } from './pack-grid.ts';
import { face, type Face } from './stonework.ts';

export type SD = readonly [s: number, d: number];
const DEG = 16.6, CENTRE = [236.85, 424.25] as const, GRID = packGrid(DEG, CENTRE), RAD = (DEG * Math.PI) / 180, C = Math.cos(RAD), N = Math.sin(RAD);
const NW = [193.4 - CENTRE[0], 424.2 - CENTRE[1]] as const, A0 = NW[0] * C - NW[1] * N, B0 = NW[0] * N + NW[1] * C;
export const at = (s: number, d: number): LocalXZ => GRID.at(A0 + s, B0 + d);
export const cornerOf = ([s, d]: SD): LocalXZ => GRID.corner(A0 + s, B0 + d);
const exact = (s: number, d: number): readonly [number, number] => { const a = A0 + s, b = B0 + d; return [a * C + b * N, b * C - a * N]; };
export const p3 = (s: number, d: number, y: number): CrystalPoint => { const [x, z] = exact(s, d); return [x, y, z]; };
export const rect = (s0: number, d0: number, s1: number, d1: number): SD[] => [[s0, d0], [s1, d0], [s1, d1], [s0, d1]];
export const range = (n: number): number[] => Array.from({ length: n }, (_, i) => i);

export const LEN = 82.3, WIDE = 27.7, END = 0.35, M = (LEN - 2 * END) / 48, COL = 4 * M;
export const pier = (i: number): number => END + i * M;
export const column = (k: number): number => END + k * COL;
export const H0 = 3.9, ROW = 4.81, STOREY = 3.69, TALL = 3.32, LEDGE = 24.5, SOFFIT = 26.95, ROOF = 27.6, TOP = 32.8;
export const row = (r: number): number => ROW + r * STOREY;
export const GLASS = 0.34, IN = 0.62;
export const PORTAL = { s0: pier(12), s1: pier(24), head: 7.63, deep: 1.75 } as const;
export const LANDING = 0.72, STEPS = { s0: 24.5, s1: 37.05, edge: 2.45, tread: 0.36 } as const, RAMP = { s0: 14.6, s1: PORTAL.s0, d0: -0.8, d1: -2.05 } as const;
export const BED = { back: 1.95, front: 5.1, top: 0.42 } as const;
export const BEDS: readonly (readonly [s0: number, s1: number])[] = [0, 1, 2, 6, 7, 8, 9, 10, 11].map((k) => [column(k) + 0.8, column(k + 1) - 0.8] as const);
export const STRIP = { d0: 4.2, d1: WIDE - 0.6, out: 1.35 } as const;

export const BACK = 2.1;
export const WELLS = [
  { s0: 2.15, d0: 1.9, s1: 6.9, d1: 5.4 }, { s0: 2.1, d0: 22.9, s1: 6.9, d1: 26.1 },
  { s0: 77.45, d0: 1.85, s1: 80.95, d1: 9.05 }, { s0: 77.5, d0: 18.9, s1: 81, d1: 26.1 },
] as const;
export const PENT = { s0: 17.95, d0: 3.75, s1: 67.15, d1: 25.05 } as const, EAVES = 0.45;

export interface Piece { outline: readonly SD[]; top: number }
const E = LEN - BACK, S = WIDE - BACK, [NWW, SWW, NEW, SEW] = WELLS;
export const PIECES: readonly Piece[] = [
  { outline: rect(PENT.s0, PENT.d0, PENT.s1, PENT.d1), top: TOP - 0.3 },
  { outline: [[NWW.s1, BACK], [NEW.s0, BACK], [NEW.s0, NEW.d1], [E, NEW.d1], [E, SEW.d0], [SEW.s0, SEW.d0], [SEW.s0, S], [SWW.s1, S], [SWW.s1, SWW.d0], [BACK, SWW.d0], [BACK, NWW.d1], [NWW.s1, NWW.d1]], top: ROOF - 0.3 },
  { outline: [[0.42, IN], [PORTAL.s0, IN], [PORTAL.s0, PORTAL.deep], [PORTAL.s1, PORTAL.deep], [PORTAL.s1, IN], [LEN - 0.42, IN], [LEN - 0.42, WIDE - IN], [0.42, WIDE - IN]], top: LEDGE - 0.12 },
  { outline: rect(STEPS.s0 + 0.07, -STEPS.edge + 0.07, STEPS.s1 - 0.07, PORTAL.deep - 0.35), top: LANDING - 0.05 },
  { outline: rect(PORTAL.s0 + 0.35, RAMP.d1 + 0.07, STEPS.s0 + 0.5, PORTAL.deep - 0.35), top: LANDING - 0.05 },
  ...[1, 2, 3].map((i): Piece => ({ outline: rect(STEPS.s0 + 0.07, -STEPS.edge - i * STEPS.tread + 0.06, STEPS.s1 - 0.07, -0.5), top: LANDING * (1 - i / 4) - 0.05 })),
  ...BEDS.map(([a, b]): Piece => ({ outline: rect(a + 0.08, -BED.front + 0.08, b - 0.08, -BED.back - 0.45), top: BED.top - 0.12 })),
  { outline: rect(-STRIP.out + 0.08, STRIP.d0 + 0.08, -0.35, STRIP.d1 - 0.08), top: 0.12 },
];

export type Solid = RoofPart & { type: 'crystal' };
export interface Front { F: Face; x(v: number): number }
const front = (l: SD, r: SD, x: (v: number) => number): Front => ({ F: face(exact(...l), exact(...r), exact(LEN / 2, WIDE / 2)), x });
export const NORTH = front([LEN, 0], [0, 0], (s) => LEN - s);
export const SOUTH = front([0, WIDE], [LEN, WIDE], (s) => s);
export const WEST = front([0, 0], [0, WIDE], (d) => d);
export const EAST = front([LEN, WIDE], [LEN, 0], (d) => WIDE - d);

export const poly = ({ F, x }: Front, pts: readonly (readonly [v: number, y: number])[], t0: number, t1: number, colour: string): Solid => F.solid(pts.map(([v, y]) => [x(v), y] as const), t0, t1, colour);
export const bar = (W: Front, v0: number, v1: number, y0: number, y1: number, t0: number, t1: number, colour: string): Solid => poly(W, [[v0, y0], [v1, y0], [v1, y1], [v0, y1]], t0, t1, colour);
export const spot = ({ F, x }: Front, v: number, t: number): LocalXZ => { const p = F.at3(x(v), t, 0); return [p[0], p[2]]; };
export const sides = (W: Front, v0: number, v1: number, t: number): [LocalXZ, LocalXZ] => (W.x(v0) < W.x(v1) ? [spot(W, v0, t), spot(W, v1, t)] : [spot(W, v1, t), spot(W, v0, t)]);
export const course = (W: Front, v0: number, v1: number, y0: number, y1: number, t: number, deep: number, colour: string, brick?: string): RoofPart =>
  ({ type: 'wallCourse', path: sides(W, v0, v1, t), y: y0, height: y1 - y0, depth: deep, colour, ...(brick ? { surface: 'brick' as const, mortar: brick } : {}) });
export const patch = ({ F, x }: Front, v0: number, v1: number, y0: number, y1: number, t: number): CrystalPoint[] => {
  const a = Math.min(x(v0), x(v1)), b = Math.max(x(v0), x(v1));
  return [F.at3(a, t, y0), F.at3(b, t, y0), F.at3(b, t, y1), F.at3(a, t, y1)];
};
export const slab = (pts: readonly SD[], y0: number, y1: number, colour: string): RoofPart => ({ type: 'block', outline: pts.map(([s, d]) => at(s, d)), y: +y0.toFixed(3), height: +(y1 - y0).toFixed(3), colour });
export const box = (s0: number, d0: number, s1: number, d1: number, y0: number, y1: number, colour: string): RoofPart =>
  slab(rect(Math.min(s0, s1), Math.min(d0, d1), Math.max(s0, s1), Math.max(d0, d1)), y0, y1, colour);
export const strut = (p: readonly [s: number, d: number, y: number], q: readonly [s: number, d: number, y: number], w: number, colour: string): Solid => {
  const v = [q[0] - p[0], q[1] - p[1]] as const, l = Math.hypot(v[0], v[1]), upright = l < 1e-6, n = upright ? ([1, 0] as const) : ([-v[1] / l, v[0] / l] as const), h = w / 2;
  const ring = (c: readonly [number, number, number]): CrystalPoint[] => [[-h, -h], [h, -h], [h, h], [-h, h]].map(([a, b]) => (upright ? p3(c[0] + a!, c[1] + b!, c[2]) : p3(c[0] + n[0] * a!, c[1] + n[1] * a!, c[2] + b!)));
  return { type: 'crystal', colour, corners: [...ring(p), ...ring(q)] };
};

export const STONE = '#aea99b', STONE_DARK = '#8f897c', GRANITE = '#9a9894', DARK = '#3f4247', FRAME = '#74756f', STEEL = '#b9bbb7', COPPER = '#a3b8aa', COPPER_PALE = '#c3d3c8', WHITE = '#d5d6cd', ROOFING = '#7f8886', UNDER = '#a3a6bd';
export const PANES = ['#46525a', '#4e5a61', '#3d4850', '#8f979a', '#c2c6c4'] as const;
export const tint = (i: number, r: number): string => PANES[[0, 1, 2, 3, 0, 4, 1, 3, 2, 0, 4, 1, 0, 3, 2, 1, 4][(i * 7 + r * 5 + ((i * r) % 3)) % 17]!]!;
