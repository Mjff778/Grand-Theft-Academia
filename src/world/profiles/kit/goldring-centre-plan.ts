import type { LocalXZ, RoofPart } from '../../appearance/profile.ts';
import type { CrystalPoint } from '../../appearance/parts/crystal.ts';
import { packGrid } from './pack-grid.ts';
import { face, type Face } from './stonework.ts';

export type DS = readonly [d: number, s: number];
const GRID = packGrid(16.4, [-216.57364808523593, -452.95964714665126]);
const RAD = (16.4 * Math.PI) / 180, SE = [28.0736, 35.8596] as const;
const A0 = SE[0] * Math.cos(RAD) - SE[1] * Math.sin(RAD), B0 = SE[0] * Math.sin(RAD) + SE[1] * Math.cos(RAD);
export const at = (d: number, s: number): LocalXZ => GRID.at(A0 - d, B0 - s);
export const cornerOf = ([d, s]: DS): LocalXZ => GRID.corner(A0 - d, B0 - s);
const exact = (d: number, s: number): readonly [number, number] => { const a = A0 - d, b = B0 - s, c = Math.cos(RAD), n = Math.sin(RAD); return [a * c + b * n, b * c - a * n]; };
export const p3 = (d: number, s: number, y: number): CrystalPoint => { const [x, z] = exact(d, s); return [x, y, z]; };
export const rect = (d0: number, s0: number, d1: number, s1: number): DS[] => [[d0, s0], [d1, s0], [d1, s1], [d0, s1]];

export const LEN = 67.7, WIDE = 33.35;
export const north = (d: number): number => LEN + (0.45 * d) / WIDE;
export const BAY = LEN / 22, BAYS = WIDE / 11;
export const TOP = 20.3, ROOF = 20, ROOF_N = 19.6, STRIP = 17.5, SCREEN = 17.65, CLER = [13.7, 15.1] as const, HEM = 10.35, HEAD = 11.7, LOW = [5.87, 7.3] as const, HIGH = [9.85, 12.27] as const, HEM_S = 2.28, HEM_W = 2.8;
export const DEEP = 2.5, SOUTH = 0.9;
export const BAR = { e: 6.2, w: 26.6, sed: 44, n: 58, le: 15.4, lw: 19.6 } as const, NOTCH = { d0: 13.5, d1: 20.1, s: 3 } as const;
export const CUT = { s0: 0.95, y: 11.3, s: 10.3 } as const, GATE = [7 * BAY, 11 * BAY] as const;

export const WELLS = [[15.4, 22.45], [24.6, 31.95], [41.7, 49], [51.15, 58.35]] as const, WELL = [-2.68, -5.5] as const;
export const LANE_WELLS = [[15.2, 22.6], [41.5, 48.8], [51.2, 57.8]] as const, LANE_WELL = [WIDE + 2.3, WIDE + 5.1] as const;
export const BENCHES = [[19.6, 25.95], [29.5, 35.85], [39.4, 45.75], [49.1, 55.5]] as const, BENCH = [-8.2, -9.05] as const;
export const LANE_BENCHES = [24.6, 26.7, 28.8, 30.9, 33, 35.1, 37.2, 39.3] as const, LANE_BENCH = [WIDE + 2.1, WIDE + 5.1] as const;
export const WALL = { s0: -0.35, s1: 0, w: WIDE - 0.3, e: -1.7, end: [-1.7, -1.15, -2.95, 0], top: 0.5 } as const;

export interface Piece { outline: readonly DS[]; top: number }
const N = (d: number): DS => [d, north(d)], W = WIDE - DEEP;
export const PIECES: readonly Piece[] = [
  { outline: rect(NOTCH.d0, SOUTH, NOTCH.d1, NOTCH.s), top: 17 },
  { outline: [[DEEP, SOUTH], [W, SOUTH], [W, BAR.lw], [BAR.w, BAR.lw], [BAR.w, BAR.sed], [BAR.e, BAR.sed], [BAR.e, BAR.le], [DEEP, BAR.le]], top: ROOF },
  { outline: rect(BAR.e, BAR.sed, BAR.w, BAR.n), top: ROOF_N },
  { outline: [[DEEP, BAR.le], N(DEEP), N(W), [W, BAR.lw]], top: STRIP },
  { outline: rect(WALL.w, WALL.s0, WALL.e, WALL.s1), top: 0.45 }, { outline: rect(WALL.end[0], WALL.end[1], WALL.end[2], WALL.end[3]), top: 0.45 },
  ...WELLS.map(([a, b]): Piece => ({ outline: rect(WELL[0], a, WELL[1], b), top: 0.1 })),
  ...LANE_WELLS.map(([a, b]): Piece => ({ outline: rect(LANE_WELL[0], a, LANE_WELL[1], b), top: 0.1 })),
  ...BENCHES.map(([a, b]): Piece => ({ outline: rect(BENCH[0], a, BENCH[1], b), top: 0.42 })),
  ...LANE_BENCHES.map((s): Piece => ({ outline: rect(LANE_BENCH[0], s, LANE_BENCH[1], s + 0.85), top: 0.42 })),
];

export type Solid = RoofPart & { type: 'crystal' };
export interface Front { F: Face; x(v: number): number }
const front = (l: DS, r: DS, x: (v: number) => number): Front => ({ F: face(exact(...l), exact(...r), exact(WIDE / 2, LEN / 2)), x });
export const EAST = front([0, 0], [0, LEN], (s) => s);
export const LANE = front([WIDE, LEN], [WIDE, 0], (s) => LEN - s);
export const SOUTHF = front([WIDE, 0], [0, 0], (d) => WIDE - d);

export const poly = ({ F, x }: Front, pts: readonly (readonly [v: number, y: number])[], t0: number, t1: number, colour: string): Solid => F.solid(pts.map(([v, y]) => [x(v), y] as const), t0, t1, colour);
export const bar = (W: Front, v0: number, v1: number, y0: number, y1: number, t0: number, t1: number, colour: string): Solid => poly(W, [[v0, y0], [v1, y0], [v1, y1], [v0, y1]], t0, t1, colour);
export const box = (d0: number, s0: number, d1: number, s1: number, y0: number, y1: number, colour: string): RoofPart =>
  ({ type: 'block', outline: rect(d0, s0, d1, s1).map(([d, s]) => at(d, s)), y: +y0.toFixed(3), height: +(y1 - y0).toFixed(3), colour });
export const slab = (pts: readonly DS[], y0: number, y1: number, colour: string): RoofPart => ({ type: 'block', outline: pts.map(([d, s]) => at(d, s)), y: +y0.toFixed(3), height: +(y1 - y0).toFixed(3), colour });
export const strut = (p: readonly [d: number, s: number, y: number], q: readonly [d: number, s: number, y: number], w: number, colour: string): Solid => {
  const v = [q[0] - p[0], q[1] - p[1], q[2] - p[2]] as const, l = Math.hypot(v[0], v[1]) || 1, upright = Math.hypot(v[0], v[1]) < 1e-6;
  const n = upright ? ([1, 0] as const) : ([-v[1] / l, v[0] / l] as const), h = w / 2;
  const ring = (c: readonly [number, number, number]): CrystalPoint[] => upright
    ? [[-h, -h], [h, -h], [h, h], [-h, h]].map(([a, b]) => p3(c[0] + a!, c[1] + b!, c[2]))
    : [[-h, -h], [h, -h], [h, h], [-h, h]].map(([a, b]) => p3(c[0] + n[0] * a!, c[1] + n[1] * a!, c[2] + b!));
  return { type: 'crystal', colour, corners: [...ring(p), ...ring(q)] };
};
export const range = (n: number): number[] => Array.from({ length: n }, (_, i) => i);
