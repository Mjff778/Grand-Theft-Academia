import type { LocalXZ } from '../../appearance/profile.ts';
import { packGrid } from './pack-grid.ts';
import type { Face } from './stonework.ts';

export type AB = readonly [a: number, b: number];
export type P3 = readonly [a: number, b: number, y: number];
export const TURN = 17.3;
export const GRID = packGrid(TURN, [142.37715473519967, -423.6705994580487]);
export const { at: ab, corner } = GRID;
export const rect = (a0: number, b0: number, a1: number, b1: number): AB[] => [[a0, b0], [a1, b0], [a1, b1], [a0, b1]];

export const FLOOR = 1.05, WALL = 7.05, FLAT = 5.1, LIB_TOP = 5.2;
export const EAST = 13.5, NORTH = -12.85;
export const BIG = { a: 15.1, b0: 2.06, b1: 8.4, mid: 5.23 } as const;
export const NARROW = { a: 14.4, b: 9.9 } as const;
export const SMALL = { b0: -5.9, b1: -2.85, mid: -4.38 } as const;
export const WING = { a0: -15, a1: -8.6, b0: 3.5, b1: 13.95, mid: -11.75 } as const;
export const TIMBER = { a: -16.2, b0: -3.7, b1: 0.9, mid: -1.4, top: 4.45 } as const;
export const LOW = { a0: -16.2, a1: -9.8, a2: -1.05, b0: -9.4, b1: NORTH } as const;
export const SECOND = { a0: -5.7, a1: -1.6, b: 12.5, mid: -3.6 } as const;
export const THIRD = { a0: 1.85, a1: 7.4, b: 9.1, mid: 4.65 } as const;
export const RECESS = 11.2, BETWEEN = 9.95;
export const BOW = { wall: BIG.a, at: BIG.mid, r: 2.35, top: 4.9 } as const;
export const BACK_BOW = { wall: WING.b1, at: -11.8, r: 2.25, top: 7.75 } as const;
const ring = (n: number, r: number): [out: number, along: number][] => Array.from({ length: n + 1 }, (_, i) => { const q = (Math.PI * i) / n; return [r * Math.sin(q), r * Math.cos(q)]; });
export const bow = (g = 0): AB[] => ring(5, BOW.r + g).map(([o, l]): AB => [BOW.wall + o, BOW.at + l]);
export const backBow = (g = 0): AB[] => ring(5, BACK_BOW.r + g).map(([o, l]): AB => [BACK_BOW.at - l, BACK_BOW.wall + o]);
export const NORTH_BOW: readonly AB[] = [[EAST, -6.65], [13.88, -7.55], [14.02, -8.85], [13.88, -10.15], [EAST, -11.05]];
export const ORIEL: readonly AB[] = [[WING.a0, 6.3], [-16.15, 7.15], [-16.15, 8.85], [WING.a0, 9.7]], ORIEL_TOP = 8.7;
export const BAY: readonly AB[] = [[2.5, THIRD.b], [3.45, 10.3], [5.85, 10.3], [6.8, THIRD.b]], BAY_TOP = 8.2;
export const GARDEN_BAY: readonly AB[] = [[-5.55, SECOND.b], [-4.75, 13.3], [-2.5, 13.3], [-1.75, SECOND.b]];
export const LIBRARY: readonly AB[] = [
  [10.05, NARROW.b], [10.05, 11.4], [10.6, 12.95], [10.6, 14.88], [10.05, 16.42], [10.05, 17.9], [7.05, 17.9], [5.7, 18.6], [3.5, 18.6], [2.15, 17.9], [-0.85, 17.9], [-0.85, 16.3], [-1.6, 15.1], [-1.6, SECOND.b],
];
export const PORCH = { b: -4.38, half: 0.86, door: 11.95, landing: 13.05, tread: 0.32, inner: 4, broad: 3, front: 14.42, over: 3.95 } as const;
const RISE = FLOOR / (PORCH.inner + PORCH.broad);
export const TREADS: readonly { a: number; half: number; y: number }[] = [
  ...[1, 2, 3].map((i) => ({ a: PORCH.landing + i * PORCH.tread, half: PORCH.half, y: FLOOR - i * RISE })),
  ...[0, 1, 2].map((i) => ({ a: 14.85 + i * 0.36, half: 1.75 + i * 0.28, y: (PORCH.broad - i) * RISE })),
];
export const TERRACE = { a0: -13.9, a1: -1.9, b: 17.2, y: 1 } as const;
export const DECK = { a1: 12.05, b0: 10.7, b1: 19.2, y: 0.3 } as const;
export const RAMP = { b0: 11.85, b1: 14.4, a1: 15.6 } as const;
export const GARDEN_STEPS = { a0: -8.55, a1: -6.75, n: 6, tread: 0.32 } as const;
export const FENCE_A = 32.35;
export const FENCES: readonly (readonly [AB, AB])[] = [[[FENCE_A, 19.6], [FENCE_A, -2.35]], [[FENCE_A, -6.9], [FENCE_A, -12.3]], [[FENCE_A, -12.3], [19.4, -12.3]]];
export const HEDGES: readonly { from: AB; to: AB; w: number; h: number; red?: boolean }[] = [
  { from: [20.9, -3.05], to: [31.9, -3.05], w: 0.95, h: 0.85, red: true }, { from: [15, -7.3], to: [15, -12.6], w: 1, h: 0.95 },
  { from: [-5.4, 21.2], to: [13.2, 21.2], w: 0.9, h: 1.15 },
];
export const LAWNS: readonly (readonly AB[])[] = [
  [[18.3, -12.2], [32.25, -12.2], [32.25, -6.35], [18.3, -6.35]],
  [[-17.5, -13.85], [-9.83, -13.85], [-9.83, -9.43], [-17.5, -9.43]], [[-17.5, -9.43], [-16.23, -9.43], [-16.23, 0.95], [-17.5, 0.95]], [[-17.5, 0.95], [-15.1, 0.95], [-15.1, 1.3], [-17.5, 1.3]],
  [[-17.5, 3.25], [-15.03, 3.25], [-15.03, 6.25], [-17.5, 6.25]], [[-17.5, 6.25], [-15.03, 6.25], [-16.2, 7.1], [-17.5, 7.1]], [[-17.5, 7.1], [-16.2, 7.1], [-16.2, 8.9], [-17.5, 8.9]],
  [[-17.5, 8.9], [-16.2, 8.9], [-15.03, 9.75], [-17.5, 9.75]], [[-17.5, 9.75], [-15.03, 9.75], [-15.03, 11], [-17.5, 11]],
];
export const RAILS: readonly (readonly AB[])[] = [[[-10.1, -13.95], [-17.55, -13.95], [-17.55, 1.35]], [[-17.55, 3.2], [-17.55, 11.1], [-16, 11.1]]];
export const BACK_PAD = { a0: -17.7, a1: WING.a0, b0: 1.4, b1: 3.15 } as const;
export const SIGNS: readonly { at: AB; along: 'a' | 'b' }[] = [{ at: [31.1, -1.35], along: 'b' }, { at: [15.4, 21.2], along: 'a' }];

export interface Side { F: Face; s(at: number): number }
export function side(l: AB, r: AB): Side {
  const da = r[0] - l[0], db = r[1] - l[1], n = Math.hypot(da, db);
  const F = GRID.wall(l, r, [(l[0] + r[0]) / 2 + (db / n) * 2, (l[1] + r[1]) / 2 - (da / n) * 2]);
  return { F, s: (at) => (Math.abs(da) > Math.abs(db) ? (at - l[0]) * Math.sign(da) : (at - l[1]) * Math.sign(db)) };
}

export interface Piece { outline: readonly AB[]; top: number }
const strip = ([p, q]: readonly [AB, AB], h: number): AB[] => { const l = Math.hypot(q[0] - p[0], q[1] - p[1]), u = ((q[0] - p[0]) / l) * h, v = ((q[1] - p[1]) / l) * h; return [[p[0] - v, p[1] + u], [q[0] - v, q[1] + u], [q[0] + v, q[1] - u], [p[0] + v, p[1] - u]]; };
const P = PORCH;
export const PIECES: readonly Piece[] = [
  { outline: [[WING.a0 + 0.4, 6.3], ...ORIEL, [WING.a0 + 0.4, 9.7]], top: ORIEL_TOP },
  { outline: [[2.5, THIRD.b - 0.4], ...BAY, [6.8, THIRD.b - 0.4]], top: BAY_TOP },
  { outline: [[BACK_BOW.at - BACK_BOW.r, WING.b1 - 0.4], ...backBow(), [BACK_BOW.at + BACK_BOW.r, WING.b1 - 0.4]], top: BACK_BOW.top - 0.1 },
  { outline: [
    [LOW.a2, NORTH], [EAST, NORTH], [EAST, P.b - P.half - 0.12], [P.door, P.b - P.half - 0.12], [P.door, P.b + P.half + 0.12], [EAST, P.b + P.half + 0.12], [EAST, BIG.b0], [BIG.a, BIG.b0], [BIG.a, BIG.b1], [NARROW.a, BIG.b1], [NARROW.a, NARROW.b], [9.9, NARROW.b], [9.9, THIRD.b], [THIRD.a0, THIRD.b], [THIRD.a0, BETWEEN],
    [SECOND.a1, BETWEEN], [SECOND.a1, SECOND.b], [SECOND.a0, SECOND.b], [SECOND.a0, RECESS], [WING.a1, RECESS], [WING.a1, WING.b1], [WING.a0, WING.b1], [WING.a0, WING.b0], [-9, WING.b0], [-9, -3], [1.9, -3], [1.9, -5.3], [LOW.a2, -5.3],
  ], top: WALL },
  { outline: rect(WING.a0, TIMBER.b1 - 0.4, -8.8, WING.b0 + 0.3), top: 6.15 },
  { outline: [[BOW.wall - 0.4, BOW.at + BOW.r], ...bow(), [BOW.wall - 0.4, BOW.at - BOW.r]], top: BOW.top - 0.1 },
  { outline: [...LIBRARY, [-1.6, THIRD.b], [9.5, THIRD.b], [9.5, NARROW.b]], top: LIB_TOP - 0.4 },
  { outline: [[LOW.a0, LOW.b0], [LOW.a1, LOW.b0], [LOW.a1, LOW.b1], [LOW.a2 + 0.4, LOW.b1], [LOW.a2 + 0.4, -5.6], [2.2, -5.6], [2.2, -2.7], [LOW.a0, -2.7]], top: FLAT - 0.4 },
  { outline: rect(TIMBER.a, TIMBER.b0, -8.8, TIMBER.b1), top: TIMBER.top },
  { outline: [[EAST - 0.4, -6.65], ...NORTH_BOW, [EAST - 0.4, -11.05]], top: 4.45 },
  { outline: [[GARDEN_BAY[0]![0], SECOND.b - 0.4], ...GARDEN_BAY, [GARDEN_BAY[3]![0], SECOND.b - 0.4]], top: 3.95 },
  { outline: rect(P.door + 0.12, P.b - 0.94, P.landing - 0.05, P.b + 0.94), top: FLOOR - 0.06 },
  ...TREADS.map((t): Piece => { const h = t.half > 1 ? t.half - 0.06 : 0.94; return { outline: rect(P.door + 0.2, P.b - h, t.a - 0.06, P.b + h), top: t.y - 0.07 }; }),
  { outline: rect(TERRACE.a0 + 0.12, WING.b1 - 0.4, TERRACE.a1, TERRACE.b - 0.12), top: TERRACE.y - 0.08 },
  ...Array.from({ length: GARDEN_STEPS.n - 1 }, (_, i): Piece => ({ outline: rect(GARDEN_STEPS.a0 + 0.06, TERRACE.b - 0.4, GARDEN_STEPS.a1 - 0.06, TERRACE.b + GARDEN_STEPS.tread * (i + 1) - 0.06), top: TERRACE.y - (TERRACE.y / GARDEN_STEPS.n) * (i + 1) - 0.06 })),
  { outline: rect(-0.3, DECK.b0, DECK.a1 - 0.1, DECK.b1 - 0.1), top: DECK.y - 0.08 },
  { outline: rect(DECK.a1 - 0.3, RAMP.b0 + 0.05, 13.8, RAMP.b1 - 0.05), top: 0.1 },
  ...FENCES.map((f): Piece => ({ outline: strip(f, 0.09), top: 0.08 })), ...HEDGES.map((h): Piece => ({ outline: strip([h.from, h.to], h.w / 2 - 0.12), top: 0.1 })),
  ...RAILS.flatMap((r) => r.slice(1).flatMap((q, i): Piece[] => { const p = r[i]!; return Math.hypot(q[0] - p[0], q[1] - p[1]) > 3 ? [{ outline: strip([p, q], 0.09), top: 0.08 }] : []; })), ...SIGNS.map(({ at: [a, b] }): Piece => ({ outline: rect(a - 0.37, b - 0.37, a + 0.37, b + 0.37), top: 0.07 })),
];
export const local = (p: AB): LocalXZ => corner(p[0], p[1]);
