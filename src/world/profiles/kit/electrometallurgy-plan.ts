import type { LocalXZ } from '../../appearance/profile.ts';
import { packGrid } from './pack-grid.ts';

export type AB = readonly [a: number, b: number];
const GRID = packGrid(17.4, [29.5, 380]);
export const { at: ab, corner: packCorner, wall } = GRID;
export const rect = (a0: number, b0: number, a1: number, b1: number): AB[] => [[a0, b0], [a1, b0], [a1, b1], [a0, b1]];

export const A = 8, B = 3.85, TOP = 9.1;
export const PIERS = [{ a0: -3.08, a1: -2.3 }, { a0: 2.2, a1: 2.98 }] as const, PIER = { out: 0.24, top: 9.0 } as const;
export const WEST = { a0: -15.1, a1: -A, b0: -3.2, b1: 2, top: 2.8 } as const;
export const DECK = 0.92;
export const YARD = { bend: [12.48, -3.6], end: [17.33, -9.2], east: 19.2, north: -10.2, annex: [12.8, -6.35], west: 4 } as const;
export const PLATFORM: readonly AB[] = [[YARD.west, -B + 0.15], [YARD.west, YARD.annex[1]], [YARD.annex[0], YARD.annex[1]], [YARD.annex[0], YARD.north], [YARD.east, YARD.north], [YARD.east, YARD.end[1]], YARD.end, YARD.bend, [A - 0.1, YARD.bend[1]], [A - 0.1, -B + 0.15]];

export interface Tread { outline: readonly AB[]; top: number }
const RISE = [0.02, 0.18, 0.36, 0.55, 0.73];
const flight = (run: number, strip: (near: number, far: number) => AB[]): Tread[] => RISE.map((top, i) => ({ top, outline: strip((4 - i) * run - (i === 4 ? 0.1 : 0), (5 - i) * run) }));
export const SOUTH_STEPS = flight(0.32, (n, f) => rect(YARD.end[0], YARD.end[1] + n, YARD.east, YARD.end[1] + f));
export const NORTH_STEPS = flight(0.34, (n, f) => rect(YARD.annex[0], YARD.north - f, YARD.east, YARD.north - n));
export const WEST_STEPS = flight(0.34, (n, f) => rect(YARD.west - f, YARD.annex[1], YARD.west - n, -B + 0.15));

export interface Piece { outline: readonly AB[]; top: number }
const under = (treads: readonly Tread[]): Piece[] => treads.filter((t) => t.top > 0.1).map(({ outline, top }) => ({ outline, top: Math.floor((top - 0.03) * 10) / 10 }));
export const PIECES: readonly Piece[] = [
  ...PIERS.map(({ a0, a1 }) => ({ outline: rect(a0, B - 0.75, a1, B + PIER.out), top: PIER.top })),
  { outline: rect(-A, -B, A, B), top: TOP },
  { outline: rect(WEST.a0, WEST.b0, WEST.a1 + 0.2, WEST.b1), top: WEST.top },
  { outline: PLATFORM, top: 0.9 },
  ...[SOUTH_STEPS, NORTH_STEPS, WEST_STEPS].flatMap((f) => under([...f].reverse())),
];
export const corner = ([a, b]: AB): LocalXZ => ab(a, b);
