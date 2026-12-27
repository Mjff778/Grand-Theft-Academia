import type { LocalXZ } from '../../appearance/profile.ts';
import { packGrid } from './pack-grid.ts';

export type AB = readonly [a: number, b: number];
const GRID = packGrid(17.1, [-64.69, 282.502]);
export const { at: ab, wall } = GRID;
export const rect = (a0: number, b0: number, a1: number, b1: number): AB[] => [[a0, b0], [a1, b0], [a1, b1], [a0, b1]];

export const E = 13.1, W = -12.15, FRONT = -13.42, B = 8.84, FB = 7;
export const DECK = 16.9;

export interface Flight { floor: number; tops: readonly number[]; run: number }
export const TERRACE = { a0: -18.2, a1: -15.12, b: 5.4, top: 1.2 } as const;
export const END_FLIGHT: Flight = { floor: TERRACE.top, tops: [1.03, 0.86, 0.69, 0.51, 0.34, 0.17, 0.02], run: 0.3 };
export const DOOR = { half: 0.98, sill: 2.08, landing: 0.55, cheek: 1.9, out: 1.95, top: 2.3 } as const;
export const DOOR_FLIGHT: Flight = { floor: DOOR.sill, tops: [1.9, 1.73, 1.55, 1.38], run: 0.33 };
export const BED_TOP = 1.65;
export const SIDE = { a: 5.53, half: 0.93, landing: 0.95 } as const, SIDE_FLIGHT: Flight & { half: readonly number[] } = { floor: 0.4, tops: [0.27, 0.13], run: 0.35, half: [1.1, 1.3] };
export const NORTH_BED = { a0: -11.4, a1: 12.6, b: -11.1, top: 1.2 } as const;

export interface Piece { outline: readonly AB[]; top: number }
const under = (top: number): number => Math.floor((top - 0.03) * 10) / 10;
const treads = (f: Flight, strip: (near: number, far: number, i: number) => AB[]): Piece[] => f.tops.flatMap((top, i) => (under(top) > 0 ? [{ outline: strip(i * f.run - 0.1, (i + 1) * f.run - 0.1, i), top: under(top) }] : []));
export const PIECES: readonly Piece[] = [
  { outline: [[FRONT, -FB], [W, -FB], [W, -B], [E, -B], [E, B], [W, B], [W, FB], [FRONT, FB]], top: DECK },
  ...[-1, 1].map((k) => ({ outline: rect(FRONT - DOOR.cheek + 0.04, k * (DOOR.half + 0.12), FRONT + 0.2, k * (DOOR.out - 0.1)), top: DOOR.top - 0.1 })),
  { outline: rect(FRONT - DOOR.landing + 0.1, -DOOR.half, FRONT + 0.2, DOOR.half), top: under(DOOR.sill) },
  ...treads(DOOR_FLIGHT, (near, far) => rect(FRONT - DOOR.landing - far, -DOOR.half, FRONT - DOOR.landing - near, DOOR.half)),
  ...[-1, 1].map((k) => ({ outline: rect(TERRACE.a1 + 0.08, k * (DOOR.out - 0.2), FRONT + 0.2, k * (TERRACE.b - 0.1)), top: BED_TOP - 0.15 })),
  { outline: rect(TERRACE.a0 + 0.1, -TERRACE.b + 0.1, FRONT + 0.2, TERRACE.b - 0.1), top: under(TERRACE.top) },
  ...[-1, 1].flatMap((k) => treads(END_FLIGHT, (near, far) => rect(TERRACE.a0 + 0.1, k * (TERRACE.b + near), TERRACE.a1 - 0.1, k * (TERRACE.b + far)))),
  { outline: rect(SIDE.a - SIDE.half + 0.1, B + 0.15, SIDE.a + SIDE.half - 0.1, B + SIDE.landing - 0.1), top: under(SIDE_FLIGHT.floor) },
  ...treads(SIDE_FLIGHT, (near, far, i) => rect(SIDE.a - SIDE_FLIGHT.half[i]! + 0.1, B + SIDE.landing + near, SIDE.a + SIDE_FLIGHT.half[i]! - 0.1, B + SIDE.landing + far)),
];
export const corner = ([a, b]: AB): LocalXZ => ab(a, b);
