import type { LocalXZ } from '../../appearance/profile.ts';
import { packGrid } from './pack-grid.ts';
import type { Face } from './stonework.ts';

export type AB = readonly [a: number, b: number];
export type P3 = readonly [a: number, b: number, y: number];
export const TURN = 16.5, SHIFT: AB = [0.9, 0];
const GRID = packGrid(TURN, [469.4, -282.2]);
export const ab = (a: number, b: number): LocalXZ => GRID.at(a + SHIFT[0], b + SHIFT[1]);
export const corner = (a: number, b: number): LocalXZ => GRID.corner(a + SHIFT[0], b + SHIFT[1]);
export const local = (p: AB): LocalXZ => corner(p[0], p[1]);
export const rect = (a0: number, b0: number, a1: number, b1: number): AB[] => [[a0, b0], [a1, b0], [a1, b1], [a0, b1]];

export const TOP = 8, TOP_W = 7.35, TOP_N = 7.5, TOP_NW = 6.05;
export const ROCK = 1.1, STRING = 1.6;
export const SE = { a0: -2.14, a1: 5.53, b1: 11.15 } as const;
export const GABLE = { wall: 6.3, b1: 6.75, cant: 2.2, pier: 6.62, p1: 1.74, p0: 0.15, end: [5.75, -1.5] } as const;
export const SOUTH = { a0: -9.6, a1: -3.55, b1: 11.95, mid: -6.76 } as const;
export const WEST = { a0: -11.85, b0: 2.6, b1: 9.95, mid: 6.4 } as const;
export const RANGE = { a0: -10.4, b0: -1.6 } as const;
export const NW = { a0: -8, b0: -8.6, mid: -2.05 } as const;
export const NICHE = 9.3;
export const NE = { a0: 5.75, a1: 9.35, b0: -8.5, b1: -4, mid: -6.75 } as const;
export const STACK = { a0: 8.6, a1: 9.4, b0: -5.02, b1: -3.74, top: 11.05 } as const;
export const WING = { a0: 4, a1: 8.75, b0: -11.6, mid: 6.4 } as const;
export const BOW: readonly AB[] = [[6.3, -0.95], [6.95, -1.15], [7.9, -1.65], [8.85, -2.35], [9.38, -3.25], [9.42, -4.05]];
export const BOW_TOP = 5.35;
export const TURRET = { a: 5.36, b: 11.11, r: 1.6, foot: 4.95, top: 8.1 } as const;
export const PORCH = { a: 8.72, b0: 1.42, b1: 9.12, floor: 1.44, columns: [8.65, 5.94, 3.64, 1.85], line: 8.4, s0: 3.82, s1: 5.84, tread: 0.3, risers: 8 } as const;
export const rise = PORCH.floor / PORCH.risers;
export const PATIO = { a0: -17.15, a1: -9.75, b0: -13.3, b1: -3, wall: 0.6, w0: -10.5, strip: -1.8 } as const;
export const BACK = { b: -2.45, half: 0.75, out: 1.3, top: 0.3 } as const;
export const WPORCH = { floor: 1.44, wall: 0.42, cap: 2.2, beam: 4.55, tiles: 4.95, piers: [[2.6, 3.05], [6.0, 6.7], [9.3, 9.95]], s0: -11.22, s1: -9.66, b: 9.8, tread: 0.28, risers: 8, door: 4.25 } as const;
export const WSIGN: AB = [-14.3, 6.5];
export const WALK = { a1: 19.5, b0: 3.55, b1: 5.45, foot: 6 } as const;
export interface Hedge { p: AB; q: AB; w: number; h: number; kind: 0 | 1 }
export const HEDGES: readonly Hedge[] = [
  { p: [7.3, 12.1], q: [17.4, 21.35], w: 1.1, h: 0.8, kind: 0 }, { p: [12.6, 6.7], q: [18.8, 6.15], w: 1.1, h: 0.95, kind: 0 }, { p: [11.5, 2.75], q: [18.8, 2.75], w: 1.1, h: 0.95, kind: 0 }, { p: [10.35, 1.5], q: [10.35, -0.9], w: 1.1, h: 1.15, kind: 1 },
  { p: [8.6, 12.0], q: [12.75, 7.75], w: 1.1, h: 1.05, kind: 1 }, { p: [11.2, -13.35], q: [18.8, -13.35], w: 1.1, h: 0.95, kind: 0 }, { p: [10.75, -4.9], q: [10.75, -8.6], w: 0.8, h: 0.55, kind: 1 },
];
export const SHRUBS: readonly (readonly [a: number, b: number, r: number, h: number])[] = [[9.9, 9.6, 0.55, 1.25], [10.9, 8.4, 0.6, 1.4], [9.75, 7.6, 0.5, 1.2], [11.2, 7.1, 0.5, 1.3], [7.9, 10.6, 0.6, 1.1], [-11.3, -0.6, 0.5, 0.9], [-11.35, 0.6, 0.55, 1.1], [-11.3, 1.9, 0.5, 0.95], [-12.7, 5.3, 0.4, 0.6]];
export const SIGN: AB = [16.6, 0.95];
export const PLAQUE: AB = [-3.3, 19.4];
export const LAWNS: readonly (readonly AB[])[] = [
  [[-9.1, SOUTH.b1 + 0.03], [SOUTH.a1 + 0.03, SOUTH.b1 + 0.03], [SOUTH.a1 + 0.03, NICHE + 0.03], [SE.a0 - 0.03, NICHE + 0.03], [SE.a0 - 0.03, SE.b1 + 0.03], [SE.a1 + 0.03, SE.b1 + 0.03], [SE.a1 + 0.03, 9.2], [8.8, 9.2], [8.8, 6.1], [11.5, 6.1], [12.5, 5.55], [18.8, 5.55], [18.8, 21.4], [-8.1, 21.4], [-10.25, 14.5], [-10.2, 13.6], [-9.1, 13]],
  [[18.8, 3.45], [10.55, 3.45], [8.8, 3.45], [8.8, 1.35], [GABLE.pier + 0.05, 1.35], [6.65, -1.04], [7.95, -1.72], [8.95, -2.4], [9.48, -3.3], [9.48, -8.55], [WING.a1 + 0.04, -8.55], [WING.a1 + 0.04, -11.65], [WING.a1 + 0.04, -13.95], [18.8, -13.95]],
  [[-17, -1.72], [RANGE.a0 - 0.03, -1.72], [RANGE.a0 - 0.03, WEST.b0 - 0.03], [WEST.a0 - 0.03, WEST.b0 - 0.03], [WEST.a0 - 0.03, 9], [-12.5, 8.35], [-14.7, 6.8], [-16.3, 5.2]],
  [[-16.6, 10.6], [-15.9, 10.6], [-14.3, 12.4], [-13.4, 13.9], [-10.65, 21.4], [-15.6, 21.4], [-15.6, 18], [-16.3, 15]],
  [[PATIO.a1 + 0.03, -12.7], [-6.8, -12.7], [-6.8, NW.b0 - 0.05], [NW.a0 - 0.05, NW.b0 - 0.05], [NW.a0 - 0.05, -3.35], [PATIO.a1 + 0.03, -3.35]],
];
export const BEDS: readonly (readonly AB[])[] = [[[8.82, 9.1], [8.82, 6.2], [11.4, 6.2], [12.3, 7.6], [8.6, 11.6], [7.6, 11.2], [6.8, 9.3]], [[-10.45, -1.1], [-12, -1.1], [-12.9, 2.9], [-13.1, 6.4], [-11.9, 8.1], [-11.9, 2.55], [-10.45, 2.55]]];
export const KERBS: readonly (readonly [number, number])[] = [[-13.95, -8.6], [-8.6, -2.6], [-2.6, 3.45], [5.55, 13.3], [13.3, 21.1]];
export const SWELLS: readonly AB[] = [[-7.2, 19.5], [-13.4, 19.4], [-15.2, 13.2]];
export const GATE = { b: 21.6, piers: [18.5, 27.3], posts: [20.15, 25.75] } as const;

export interface Side { F: Face; s(at: number): number }
export function side(l: AB, r: AB): Side {
  const da = r[0] - l[0], db = r[1] - l[1], n = Math.hypot(da, db), q = (p: AB): [number, number] => [p[0] + SHIFT[0], p[1] + SHIFT[1]];
  const F = GRID.wall(q(l), q(r), q([(l[0] + r[0]) / 2 + (db / n) * 2, (l[1] + r[1]) / 2 - (da / n) * 2]));
  return { F, s: (at) => (Math.abs(da) > Math.abs(db) ? (at - l[0]) * Math.sign(da) : (at - l[1]) * Math.sign(db)) };
}
export const range = (n: number): number[] => Array.from({ length: n }, (_, i) => i);
export const onRing = (r: number, n: number, c: AB, turn = 0): AB[] => range(n).map((i) => { const q = turn + (2 * Math.PI * i) / n; return [c[0] + r * Math.cos(q), c[1] + r * Math.sin(q)]; });

export interface Piece { outline: readonly AB[]; top: number }
const pad = (a: number, b: number, h = 0.41): Piece => ({ outline: rect(a - h, b - h, a + h, b + h), top: 0.1 });
const along = ({ p, q }: Hedge, t: number): AB => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];
export const PADS: readonly AB[] = [
  along(HEDGES[0]!, 0.2), along(HEDGES[0]!, 0.55), along(HEDGES[0]!, 0.9), along(HEDGES[1]!, 0.25), along(HEDGES[1]!, 0.8), along(HEDGES[2]!, 0.25), along(HEDGES[2]!, 0.8), along(HEDGES[4]!, 0.7), along(HEDGES[5]!, 0.2), along(HEDGES[5]!, 0.75),
  ...[...GATE.piers, ...GATE.posts].map((a): AB => [a, GATE.b]), PLAQUE, WSIGN, [10.35, 0.3], ...SWELLS, [-9.2, -11], [-16.6, -2.42], [-12.3, -2.42], [-16.6, -11.4], [-16.6, -6.6], [-12.4, -11.6], [-12.4, -6.6],
];
export const PIECES: readonly Piece[] = [
  { outline: [[SE.a0, SE.b1], [SE.a1, SE.b1], [SE.a1, GABLE.b1], [GABLE.wall, GABLE.b1], [GABLE.wall, GABLE.cant], [GABLE.pier, GABLE.p1], [GABLE.pier, GABLE.p0], GABLE.end, [NW.mid, GABLE.end[1]], [NW.mid, RANGE.b0], [SOUTH.a0, RANGE.b0], [SOUTH.a0, SOUTH.b1], [SOUTH.a1, SOUTH.b1], [SOUTH.a1, NICHE], [SE.a0, NICHE]], top: TOP },
  { outline: rect(RANGE.a0, RANGE.b0, SOUTH.a0 + 0.3, WEST.b0), top: TOP_W },
  { outline: rect(NW.mid, NW.b0, NE.a0, GABLE.end[1] + 0.3), top: TOP_N },
  { outline: rect(NE.a0 - 0.3, NE.b0, NE.a1, NE.b1), top: TOP_N - 0.1 },
  { outline: rect(WING.a0, WING.b0, WING.a1, NE.b0 + 0.3), top: TOP_N - 0.2 },
  { outline: rect(NW.a0, NW.b0, NW.mid + 0.3, RANGE.b0 + 0.3), top: TOP_NW },
  { outline: [...BOW.slice(0, 5), [9.3, -4.3], [5.6, -4.3], [5.6, -1.2]], top: BOW_TOP },
  { outline: rect(GABLE.wall + 0.12, GABLE.cant + 0.1, PORCH.a - 0.12, GABLE.b1 + 0.14), top: PORCH.floor - 0.1 },
  { outline: rect(SE.a1 + 0.12, GABLE.b1 + 0.14, PORCH.a - 0.12, PORCH.b1 - 0.08), top: PORCH.floor - 0.1 },
  ...range(PORCH.risers - 1).map((i): Piece => ({ outline: rect(PORCH.a - 0.3, PORCH.s0 + 0.05, PORCH.a + PORCH.tread * (i + 1) - 0.06, PORCH.s1 - 0.05), top: PORCH.floor - rise * (i + 1) - 0.07 })),
  { outline: rect(NW.a0 - BACK.out + 0.05, BACK.b - BACK.half + 0.03, NW.a0 - 0.12, BACK.b + BACK.half - 0.03), top: BACK.top - 0.1 }, { outline: rect(NW.a0 - BACK.out - 0.44, BACK.b - BACK.half + 0.03, NW.a0 - BACK.out + 0.2, BACK.b + BACK.half - 0.03), top: 0.1 },
  { outline: rect(WEST.a0 + 0.25, WEST.b0 + 0.15, SOUTH.a0 - 0.12, WPORCH.b - 0.1), top: WPORCH.floor - 0.1 },
  ...range(WPORCH.risers - 1).map((i): Piece => ({ outline: rect(WEST.a0 + 0.12, WPORCH.b - 0.35, WPORCH.s1 - 0.06, WPORCH.b + WPORCH.tread * (i + 1) - 0.06), top: WPORCH.floor - (WPORCH.floor / WPORCH.risers) * (i + 1) - 0.07 })),
  ...PADS.map(([a, b]) => pad(a, b)), ...KERBS.map(([p, q]): Piece => ({ outline: rect(18.83, (p + q) / 2 - 2, 19.05, (p + q) / 2 + 2), top: 0.1 })),
];
