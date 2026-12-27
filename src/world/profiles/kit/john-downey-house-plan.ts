import type { LocalXZ } from '../../appearance/profile.ts';
import { packGrid } from './pack-grid.ts';
import type { Face } from './stonework.ts';

export type AB = readonly [a: number, b: number];
const OFF = [15.614, 18.311] as const, GRID = packGrid(16.4, [-220.092, -225.753]);
const from = ([a, b]: AB): [number, number] => [a + OFF[0], b + OFF[1]];
export const ab = (a: number, b: number): LocalXZ => GRID.at(...from([a, b]));
export const cornerOf = (p: AB): LocalXZ => GRID.corner(...from(p));
export const wall = (l: AB, r: AB, inside: AB): Face => GRID.wall(from(l), from(r), from(inside));
export const rect = (a0: number, b0: number, a1: number, b1: number): AB[] => [[a0, b0], [a1, b0], [a1, b1], [a0, b1]];

export const MAIN = { w: -22.93, e: -8.6, n: -23.5, s: -14.2, plate: 9.2, ridge: 14.72, mid: -18.85, slope: 1.04 } as const;
export const BAY: readonly AB[] = [[MAIN.w, -23.15], [-23.55, -21.5], [-23.55, -20.02], [MAIN.w, -18.3]];
export const GABLE = { w: -23.92, foot: 9.0, rake: -24.46 } as const;
export const WING = { w: -13.1, s: -8.0, plate: 9.35, ridge: 12.4, mid: -10.55, slope: 0.97 } as const;
export const BREAST = { w: -12.3, e: -9.1, s: -6.5, top: 9.8 } as const;
export const STACK = { w: -11.35, e: -9.85, n: -7.45, s: -6.65, top: 16.2 } as const;
export const PORCH = { w: -15.3, s: -7.95, top: 5.75 } as const;
export const STEPS = { w: -18.3, e: PORCH.w, s: -10.58, top: 1.68, n: 8, tread: 0.3 } as const;
export const BENCH = [-29.7, -9.3, -18.5, -8.75] as const;

export interface Piece { outline: readonly AB[]; top: number }
export const PIECES: readonly Piece[] = [
  { outline: rect(BREAST.w, WING.s, BREAST.e, BREAST.s), top: BREAST.top },
  { outline: rect(WING.w, MAIN.s, MAIN.e, WING.s), top: WING.plate },
  { outline: rect(MAIN.w, MAIN.n, MAIN.e, MAIN.s), top: MAIN.plate },
  { outline: BAY, top: GABLE.foot },
  { outline: rect(PORCH.w, MAIN.s, WING.w, PORCH.s), top: PORCH.top },
  { outline: rect(STEPS.w + 0.1, MAIN.s, STEPS.e, STEPS.s - 0.06), top: STEPS.top - 0.05 },
  ...Array.from({ length: STEPS.n - 1 }, (_, i): Piece => ({ outline: rect(STEPS.w + 0.15, STEPS.s + i * STEPS.tread - 0.06, STEPS.e - 0.15, STEPS.s + (i + 1) * STEPS.tread - 0.06), top: (STEPS.top * (STEPS.n - 1 - i)) / STEPS.n - 0.05 })),
  { outline: rect(BENCH[0] + 0.08, BENCH[1] + 0.06, BENCH[2] - 0.08, BENCH[3] - 0.06), top: 0.4 },
];
