import { packGrid } from './pack-grid.ts';
import type { Face } from './stonework.ts';

export type AB = readonly [a: number, b: number];
const GRID = packGrid(16.4, [-148.90922, 253.93865]);
export const { at: ab, corner } = GRID;
export const rect = (a0: number, b0: number, a1: number, b1: number): AB[] => [[a0, b0], [a1, b0], [a1, b1], [a0, b1]];

export const MAIN = { north: -16.75, inner: -14.65, step: 15.35, west: 9.65, court: 3.65, end: -11.35, notch: 8.45, front: -9.35, south: 16.2, jog: 15.6, south2: 15.9, east: 24.25, bay: 24.9, east2: 24.35, bay0: 1.55, bay1: 7.8 } as const;
export const WING = { a0: -26.15, a1: -11, b0: -14.15, b1: 11.5 } as const;
export const TOWER = { a0: -13.25, a1: -9.35, b0: 7.95, b1: 16.55 } as const;
export const HOUSE = { a0: 9.65, a1: 19.05, b0: 1.9, b1: 7.4 } as const;
export const LEAN = { a0: 5.9, a1: 9.65, b0: -15.15, b1: 3.65 } as const;
export const TOP = { main: 11.4, wing: 8.95, tower: 9.5, house: 13.7, lean: 3.95 } as const, CAP = 0.3;
export const PORCH = { a: -7.5, half: 1.5, b: 18.35, floor: 0.15 } as const;
export const STEP = { b: 5.72, half: 1.5, a: 25.75, top: 0.15 } as const;

export const MAIN_OUTLINE: readonly AB[] = [
  [MAIN.east, MAIN.north], [MAIN.east, MAIN.bay0], [MAIN.bay, MAIN.bay0], [MAIN.bay, MAIN.bay1], [MAIN.east2, MAIN.bay1], [MAIN.east2, MAIN.south2], [MAIN.jog, MAIN.south2], [MAIN.jog, MAIN.south],
  [MAIN.front, MAIN.south], [MAIN.front, MAIN.notch], [MAIN.end, MAIN.notch], [MAIN.end, MAIN.court], [MAIN.west, MAIN.court], [MAIN.west, MAIN.inner], [MAIN.step, MAIN.inner], [MAIN.step, MAIN.north],
];
const whole = ({ a0, a1, b0, b1 }: { a0: number; a1: number; b0: number; b1: number }): AB[] => rect(a0, b0, a1, b1);

export interface Side { F: Face; s(at: number): number }
export function side(l: AB, r: AB): Side {
  const da = r[0] - l[0], db = r[1] - l[1], n = Math.hypot(da, db);
  const F = GRID.wall(l, r, [(l[0] + r[0]) / 2 + (db / n) * 2, (l[1] + r[1]) / 2 - (da / n) * 2]);
  return { F, s: (at) => (Math.abs(da) > Math.abs(db) ? (at - l[0]) * Math.sign(da) : (at - l[1]) * Math.sign(db)) };
}

export interface Piece { outline: readonly AB[]; top: number }
export const PIECES: readonly Piece[] = [
  { outline: whole(HOUSE), top: TOP.house }, { outline: MAIN_OUTLINE, top: TOP.main }, { outline: whole(TOWER), top: TOP.tower },
  { outline: rect(WING.a0, WING.b0, WING.a1, WING.b1), top: TOP.wing }, { outline: rect(LEAN.a0, LEAN.b0, LEAN.a1 + 0.3, LEAN.b1 + 0.3), top: TOP.lean },
  { outline: rect(PORCH.a - PORCH.half + 0.08, MAIN.south + 0.12, PORCH.a + PORCH.half - 0.08, PORCH.b - 0.08), top: 0.1 },
  { outline: rect(MAIN.bay + 0.12, STEP.b - STEP.half + 0.08, STEP.a - 0.08, STEP.b + STEP.half - 0.08), top: 0.1 },
];
