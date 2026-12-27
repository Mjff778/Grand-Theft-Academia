import type { LocalXZ } from '../../appearance/profile.ts';
import { packGrid } from './pack-grid.ts';
import type { Face } from './stonework.ts';

export type AB = readonly [a: number, b: number];
const GRID = packGrid(16.5, [509.55214, -322.60285]), A0 = -8, B0 = -5.37;
export const ab = (a: number, b: number): LocalXZ => GRID.at(a + A0, b + B0);
export const corner = (a: number, b: number): LocalXZ => GRID.corner(a + A0, b + B0);
export const rect = (a0: number, b0: number, a1: number, b1: number): AB[] => [[a0, b0], [a1, b0], [a1, b1], [a0, b1]];

export const HOUSE = { a1: 16.4, b1: 9.05, top: 7.9, step: 13.65, out: 0.1 } as const;
export const ROOF = { ridge: 4.46, y: 13.4, foot: 7.8, b0: -0.55, b1: 9.47, a0: -0.6, a1: 16.85 } as const;
export const roofAt = (b: number): number => ROOF.y - (Math.abs(b - ROOF.ridge) * (ROOF.y - ROOF.foot)) / (ROOF.ridge - ROOF.b0);
export const PORCH = {
  a1: 3.1, b1: 2.4, wall: 0.32, floor: 0.8, clear: 3.5,
  front: { at: 1.26, r: 0.63, spring: 2.55 }, side: [{ at: 0.75, r: 0.43, spring: 2.66 }, { at: 1.945, r: 0.43, spring: 2.66 }], sill: 1.62,
} as const;
export const BLOCK = { a0: 1.35, a1: 9.6, b1: 13.6, top: 4.5 } as const;
export const BAY: readonly AB[] = [[0.1, 9.05], [0.1, 10.93], [0.8, 13.15], [1.35, 13.15]];
export const REAR = { a1: 12.4, b1: 13.2, top: 2.7, floor: 0.75, landing: 13.6, tread: 0.28, risers: 5, s0: 10.3, s1: 12.15 } as const;
export const BOX = { a1: 17.1, b0: 5.0, b1: 7.55, top: 2.5 } as const;
export const SIGN = { a: -7.7, b: 3.45 } as const;
export const HEDGE = { a0: -6.5, a1: -0.9, b: 2.95 } as const;

export interface Side { F: Face; s(at: number): number }
export function side(l: AB, r: AB): Side {
  const da = r[0] - l[0], db = r[1] - l[1], n = Math.hypot(da, db);
  const F = GRID.wall([l[0] + A0, l[1] + B0], [r[0] + A0, r[1] + B0], [(l[0] + r[0]) / 2 + (db / n) * 2 + A0, (l[1] + r[1]) / 2 - (da / n) * 2 + B0]);
  return { F, s: (at) => (Math.abs(da) > Math.abs(db) ? (at - l[0]) * Math.sign(da) : (at - l[1]) * Math.sign(db)) };
}

export interface Piece { outline: readonly AB[]; top: number }
export const PIECES: readonly Piece[] = [
  { outline: [[0, 0], [HOUSE.step, 0], [HOUSE.step, -HOUSE.out], [HOUSE.a1, -HOUSE.out], [HOUSE.a1, HOUSE.b1], [0, HOUSE.b1]], top: HOUSE.top },
  { outline: [[BAY[0]![0], 8.7], [BLOCK.a1, 8.7], [BLOCK.a1, BLOCK.b1], [BLOCK.a0, BLOCK.b1], [BLOCK.a0, BAY[2]![1]], BAY[2]!, BAY[1]!], top: BLOCK.top },
  { outline: rect(BLOCK.a1 - 0.3, 8.7, REAR.a1, REAR.b1), top: REAR.top },
  { outline: rect(HOUSE.a1 - 0.3, BOX.b0, BOX.a1, BOX.b1), top: BOX.top },
  { outline: rect(HEDGE.a0, HEDGE.b - 0.3, HEDGE.a1, HEDGE.b + 0.3), top: 0.1 },
  { outline: rect(SIGN.a - 0.4, SIGN.b - 0.75, SIGN.a + 0.4, SIGN.b + 0.75), top: 0.1 },
];
export const OPEN: { at: AB; clear: number; outline: readonly AB[] } = { at: [1, 1], clear: PORCH.clear, outline: rect(-0.3, -0.3, PORCH.a1, PORCH.b1) };
