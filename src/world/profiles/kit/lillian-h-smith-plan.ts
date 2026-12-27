import type { LocalXZ } from '../../appearance/profile.ts';
import { packGrid } from './pack-grid.ts';

export const PICTURE = 0.92;
export type AB = readonly [a: number, b: number];
export const GRID = packGrid(15.57, [-215.49, 548.894]);
export const { at: ab, wall } = GRID;
export const rect = (a0: number, b0: number, a1: number, b1: number): AB[] => [[a0, b0], [a1, b0], [a1, b1], [a0, b1]];

export const BODY = { w: -15.05, e: 15.2, n: -14.33, s: 16.45, mid: 0.05, eaves: 15.1 } as const;
export const RECESS = { half: 2.67, back: 1.78, depth: 5, porch: 5.3, head: 14.0, doors: 3 } as const;
export const ARCH = { r: 2.62, spring: 1.12 } as const;
export const DECK = { w: -5.6, e: 5.7, n: -7.0, s: 7.5, top: 19.2 } as const;
export const MACHINES = { w: -2.0, e: 1.5, n: -4.6, s: 2.6, top: 21.4 } as const;
export const PLANT = { w: -5.2, e: 5.0, n: 6.7, s: 13.7, top: 21.9 } as const;

export interface Piece { outline: readonly AB[]; top: number }
const { mid } = BODY, back = BODY.n + RECESS.depth;
export const across = (d: number): number => RECESS.half - ((RECESS.half - RECESS.back) * d) / RECESS.depth;
const DOORS = BODY.n + RECESS.doors;
export const PIECES: readonly Piece[] = [
  { outline: rect(PLANT.w, PLANT.n, PLANT.e, PLANT.s), top: PLANT.top },
  { outline: rect(MACHINES.w, MACHINES.n, MACHINES.e, MACHINES.s), top: MACHINES.top },
  { outline: rect(DECK.w, DECK.n, DECK.e, DECK.s), top: DECK.top },
  { outline: [[mid - across(RECESS.doors) - 0.1, DOORS], [mid + across(RECESS.doors) + 0.1, DOORS], [mid + RECESS.back, back + 0.1], [mid - RECESS.back, back + 0.1]], top: 5.0 },
  { outline: [[BODY.w, BODY.n], [mid - RECESS.half, BODY.n], [mid - RECESS.back, back], [mid + RECESS.back, back], [mid + RECESS.half, BODY.n], [BODY.e, BODY.n], [BODY.e, BODY.s], [BODY.w, BODY.s]], top: BODY.eaves },
];
export const cornerOf = ([a, b]: AB): LocalXZ => GRID.corner(a, b);
