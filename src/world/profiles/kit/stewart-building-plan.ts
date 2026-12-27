import type { LocalXZ } from '../../appearance/profile.ts';
import { packGrid } from './pack-grid.ts';
import { face, type Face } from './stonework.ts';

export type AB = readonly [a: number, b: number];
const GRID = packGrid(16.2, [299.02063, 409.84476]);
export const { at: ab, corner } = GRID;
export const DEEP = 0.28;
export const rect = (a0: number, b0: number, a1: number, b1: number): AB[] => [[a0, b0], [a1, b0], [a1, b1], [a0, b1]];
export const ring = (c: AB, r: number, deg: readonly number[]): AB[] => deg.map((d) => [c[0] + r * Math.sin((d * Math.PI) / 180), c[1] - r * Math.cos((d * Math.PI) / 180)]);
export const turn = (from: number, to: number, n: number): number[] => Array.from({ length: n + 1 }, (_, i) => from + ((to - from) * i) / n);

export const N = -20.3, E1 = 12.5, E2 = 12.2, W1 = -11.9, W2 = -9.5, STEP = -9.9, SW1 = -10.05;
export const S1 = 12.4, WING = { a0: -1.9, a1: 4.6, b: 13.7 } as const, S3 = 11.9;
export const ROUND = { c: [9.2, -17] as AB, bow: 3.3, drum: 2.98, west: 7.3 } as const;
export const octagon = (c: AB, flat: number): AB[] => ring(c, flat / Math.cos(Math.PI / 8), [22.5, 67.5, 112.5, 157.5, 202.5, 247.5, 292.5, 337.5]);
export const NW = { c: [-9.8, -18.65] as AB, flat: 2.1, eave: 19.75 } as const, SE = { c: [11.1, 10.05] as AB, flat: 2.3, eave: 18.2 } as const;
export const EAVE1 = 20.2, EAVE2 = 17.8;
export const RIDGE1 = { b: -13.75, y: 27.9 } as const, RIDGE2 = { a: 1.8, y: 25.9, b: 5.8 } as const;
export const ANNEX = { a0: -18.9, a1: 3.9, b0: 14, b1: 21.9, west: 3.75, east: 4.3, mid: -5.3 } as const;

export const PORCH = { a0: -2.95, a1: 3.05, back: -17.6, floor: 2.08 } as const;
export const STAIR = { b0: -22.55, b1: -22.2, e: 3.25, w: -2.45, n: 13, tread: 0.29 } as const;
export const BED: readonly AB[] = [[-15, -21.15], [-10.4, -21.15], [-9.6, -20.95], [-12.2, -19.75], [-12.2, -16.4]];
export const SIDE = { a: -13.25, b0: -14.75, b1: -11.6 } as const, LANE = { a: -19.2, b0: -16.5, b1: 13.9 } as const;

export interface Side { F: Face; s(at: number): number }
export function side(l: AB, r: AB): Side {
  const da = r[0] - l[0], db = r[1] - l[1], n = Math.hypot(da, db);
  const F = face(ab(...l), ab(...r), ab((l[0] + r[0]) / 2 + (db / n) * 2, (l[1] + r[1]) / 2 - (da / n) * 2));
  return { F, s: (at) => (Math.abs(da) > Math.abs(db) ? (at - l[0]) * Math.sign(da) : (at - l[1]) * Math.sign(db)) };
}

export interface Piece { outline: readonly AB[]; top: number }
const D = DEEP, treads = Array.from({ length: STAIR.n - 1 }, (_, i) => i + 1);
export const PIECES: readonly Piece[] = [
  { outline: ring(ROUND.c, ROUND.drum - D, turn(7.5, 352.5, 23)), top: 24.9 },
  { outline: [
    [W1 + D, -18.4], [-9.6, N + D], [PORCH.a0, N + D], [PORCH.a0, PORCH.back], [PORCH.a1, PORCH.back], [PORCH.a1, N + D], [ROUND.west - D, N + D], [ROUND.west - D, -18.3], ROUND.c, [11.5, -16.25], [E1 - D, -16.25],
    [E1 - D, STEP - D], [W2 + 0.6, STEP - D], [W2 + 0.6, SW1 - D], [W1 + D, SW1 - D],
  ], top: EAVE1 - 0.1 },
  { outline: [[ROUND.west - D, N + D], ...ring(ROUND.c, ROUND.bow - D, turn(0, 90, 10)), [E1 - D, -16.25], [11.5, -16.25], ROUND.c, [ROUND.west - D, -18.3]], top: 15.5 },
  { outline: octagon(NW.c, NW.flat - D), top: NW.eave - 0.05 },
  { outline: octagon(SE.c, SE.flat - D), top: SE.eave - 0.05 },
  { outline: [
    [W2 + D, STEP - D - 0.7], [E2 - D, STEP - D - 0.7], [E2 - D, 9], [10, S3 - D], [WING.a1 - D, S3 - D], [WING.a1 - D, WING.b - D], [WING.a0 + D, WING.b - D], [WING.a0 + D, S1 - D], [W2 + D, S1 - D],
  ], top: EAVE2 - 0.1 },
  { outline: rect(ANNEX.mid, ANNEX.b0, ANNEX.a1, ANNEX.b1), top: ANNEX.east },
  { outline: rect(-2.6, S1 - 1, ANNEX.a1, ANNEX.b0 + 0.6), top: ANNEX.east - 0.1 },
  { outline: rect(ANNEX.a0, ANNEX.b0, ANNEX.mid + 0.6, ANNEX.b1), top: ANNEX.west },
  { outline: rect(PORCH.a0 - 0.4, N + 0.1, PORCH.a1 + 0.4, PORCH.back + 0.5), top: PORCH.floor - 0.05 },
  { outline: [[STAIR.w + 0.06, STAIR.b1 - 0.2], [STAIR.e - 0.06, STAIR.b1 - 0.2], [STAIR.e - 0.06, N + 0.2], [STAIR.e - 0.5, N + 0.4], [STAIR.w + 0.5, N + 0.4], [STAIR.w + 0.06, N + 0.2]], top: PORCH.floor - 0.05 },
  ...treads.flatMap((i): Piece[] => {
    const top = PORCH.floor * (1 - i / STAIR.n) - 0.05, r0 = (i - 1) * STAIR.tread - 0.06, r1 = i * STAIR.tread - 0.06, b0 = STAIR.b1 - 0.2, b1 = N + 0.2;
    return top < 0.07 ? [] : [{ outline: rect(STAIR.e + r0, b0, STAIR.e + r1, b1), top }, { outline: rect(STAIR.w - r1, b0, STAIR.w - r0, b1), top }];
  }),
  { outline: BED.map(([a, b]): AB => [a + (a < -14 ? 0.25 : 0), b + (b < -21 ? 0.2 : 0)]), top: 0.12 },
  ...[-15.5, -9.5, -3.5, 2.5, 8.5].map((b): Piece => ({ outline: rect(LANE.a - 0.14, b, LANE.a + 0.14, b + 2.6), top: 0.1 })),
];
export const local = (p: AB): LocalXZ => corner(p[0], p[1]);
