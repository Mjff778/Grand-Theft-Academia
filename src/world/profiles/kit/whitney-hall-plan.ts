import type { LocalXZ } from '../../appearance/profile.ts';
import { packGrid } from './pack-grid.ts';
import type { Face } from './stonework.ts';

export type AB = readonly [a: number, b: number];
const GRID = packGrid(17, [-169.84521, -100.46201]);
export const { at: ab, corner } = GRID;
export const rect = (a0: number, b0: number, a1: number, b1: number): AB[] => [[a0, b0], [a1, b0], [a1, b1], [a0, b1]];

export const BLOCK = {
  nw: { a0: -22.17, a1: -9.32, b0: -34.5, b1: 0.42 }, sw: { a0: -22.17, a1: -9.32, b0: 4.93, b1: 40 },
  ne: { a0: 15.78, a1: 28.58, b0: -34.5, b1: -5.5 }, se: { a0: 15.78, a1: 28.58, b0: 11.3, b1: 40 },
} as const;
export const RANGE = { n: { b0: -33, b1: -19.3 }, s: { b0: 21.2, b1: 34.7 } } as const;
export const LINK = { a0: -21.05, a1: -10.45, mid: 2.67, half: 0.95, floor: 1.05, spring: 3.05, crown: 4 } as const;
export const SHED = { a1: -6.9, b0: 35.2, b1: 39.4, top: 3 } as const;
export const BAY = { at: [-3.02, 9.65], foot: 3.07, front: 1.38, out: 1.75, top: 4.78 } as const;
export const BEDS: readonly (readonly AB[])[] = [rect(26.9, -0.5, 28, 0.6), rect(26.9, 4, 28, 5.6)];
export const WALL_TOP = 8.5, DECK = 12.45, LINK_DECK = 11.6;

export interface Side { F: Face; s(at: number): number }
export function side(l: AB, r: AB): Side {
  const da = r[0] - l[0], db = r[1] - l[1], n = Math.hypot(da, db);
  const F = GRID.wall(l, r, [(l[0] + r[0]) / 2 + (db / n) * 2, (l[1] + r[1]) / 2 - (da / n) * 2]);
  return { F, s: (at) => (Math.abs(da) > Math.abs(db) ? (at - l[0]) * Math.sign(da) : (at - l[1]) * Math.sign(db)) };
}

export interface Piece { outline: readonly AB[]; top: number }
const whole = ({ a0, a1, b0, b1 }: { a0: number; a1: number; b0: number; b1: number }): AB[] => rect(a0, b0, a1, b1);
const canted = (at: number, wall: number, k: 1 | -1): AB[] => {
  const d = 0.12, foot = BAY.foot - 1.4 * d, front = BAY.front - 0.4 * d, out = BAY.out - d;
  return [[at - foot, wall - 0.4 * k], [at + foot, wall - 0.4 * k], [at + foot, wall], [at + front, wall + out * k], [at - front, wall + out * k], [at - foot, wall]];
};
export const PIECES: readonly Piece[] = [
  ...Object.values(BLOCK).map((b): Piece => ({ outline: whole(b), top: WALL_TOP })),
  ...Object.values(RANGE).map(({ b0, b1 }): Piece => ({ outline: rect(BLOCK.nw.a1 - 0.6, b0, BLOCK.ne.a0 + 0.6, b1), top: WALL_TOP })),
  { outline: rect(LINK.a0, BLOCK.nw.b1 - 0.6, LINK.a1, BLOCK.sw.b0 + 0.6), top: WALL_TOP },
  ...BAY.at.flatMap((at): Piece[] => [{ outline: canted(at, RANGE.n.b1, 1), top: BAY.top - 0.3 }, { outline: canted(at, RANGE.s.b0, -1), top: BAY.top - 0.3 }]),
  { outline: rect(BLOCK.sw.a1 - 0.6, SHED.b0, SHED.a1, SHED.b1), top: SHED.top },
  ...BEDS.map((outline): Piece => ({ outline, top: 0.1 })),
];
export const WAY: { at: AB; clear: number; outline: readonly AB[] } = {
  at: [-15.75, LINK.mid], clear: LINK.crown, outline: rect(LINK.a0 - 0.5, LINK.mid - LINK.half, LINK.a1 + 0.5, LINK.mid + LINK.half),
};
export const local = (p: AB): LocalXZ => corner(p[0], p[1]);
