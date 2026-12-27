import { packGrid } from './pack-grid.ts';

export type AB = readonly [a: number, b: number];
const GRID = packGrid(15.6, [-390.2213, 197.3621]);
export const { at: ab, corner, wall } = GRID;
export const rect = (a0: number, b0: number, a1: number, b1: number): AB[] => [[a0, b0], [a1, b0], [a1, b1], [a0, b1]];

export const W = -7, E = 12, N = -20, MID = 2.5, RETURN_W = -11.8, RETURN_E = -17.95;
export const PARTED = -14.36, BREAST = -13.35;
export const HALL_W = -6.8, SPINE = 1.4, HALL_E = 4.4, HALL_S = 14.7, BEND: readonly AB[] = [[HALL_W, -0.3], [-4.6, -1.7], [-1.9, -3], [SPINE, -3.9]];
export const HOUSE_E = 11.8, HOUSE_W = 3.1, HOUSE_N = -18.2, HOUSE_S = -5.8, TAIL_W = 5.1, TAIL_S = 0.4;
export const LEAN_S = 16.2, WING_S = 16.5, WING_E = 12, SHED_E = 16.1, SHED_N = 6.4;
export const DECK = 8.9, HALL_TOP = 8, HOUSE_TOP = 7.9, TAIL_TOP = 7.3, CHANNEL = 8.3, LEAN_TOP = 3.9, WING_TOP = 5.3, SHED_TOP = 4.6;

export interface Flight { a: number; floor: number; landing: number; half: readonly number[]; tops: readonly number[]; run: number }
export const PORCH: Flight = { a: MID, floor: 1.05, landing: 0.65, half: [0.96, 0.96, 0.96, 1.55, 2.05], tops: [0.88, 0.7, 0.53, 0.35, 0.18], run: 0.33 };
export const PEDESTAL = { in: 0.96, out: 1.78, deep: 1.62, top: 1.22 } as const;
export const SIDE: Flight = { a: 10.3, floor: 1.05, landing: 0.85, half: [0.92, 0.92, 0.92, 0.92, 0.92], tops: [0.88, 0.7, 0.53, 0.35, 0.18], run: 0.32 };
export const SIDE_CHEEK = { in: 0.92, out: 1.24, deep: 1.35, top: 1.05 } as const;
export const PIER = { d: 1.5, half: 0.37, b: -25.5, top: 1.15 } as const;
export const HEDGE = { b0: -25.95, b1: -25.1, top: 1.12, east: 8.3, west: -8.2, back: -22.9 } as const;
export const HEDGES: readonly (readonly AB[])[] = [
  rect(HEDGE.west, HEDGE.b0, MID - PIER.d - PIER.half - 0.02, HEDGE.b1), rect(MID + PIER.d + PIER.half + 0.02, HEDGE.b0, HEDGE.east, HEDGE.b1), rect(HEDGE.east - 0.85, HEDGE.b1, HEDGE.east, HEDGE.back),
];
export const PATIO = { a: -13.3, b0: -2.4, b1: 17, top: 0.12 } as const;

export interface Piece { outline: readonly AB[]; top: number }
const under = (top: number): number => Math.floor((top - 0.03) * 10) / 10;
const flight = (f: Flight): Piece[] => [
  { outline: rect(f.a - f.half[0]! + 0.08, N - f.landing + 0.1, f.a + f.half[0]! - 0.08, N - 0.13), top: under(f.floor) },
  ...f.tops.map((top, i): Piece => ({ outline: rect(f.a - f.half[i]! + 0.08, N - f.landing - (i + 1) * f.run + 0.1, f.a + f.half[i]! - 0.08, N - f.landing - i * f.run + 0.1), top: Math.max(0.1, under(top)) })),
];
const inset = (outline: readonly AB[], d: number): AB[] => {
  const as = outline.map(([a]) => a), bs = outline.map(([, b]) => b), a0 = Math.min(...as), a1 = Math.max(...as), b0 = Math.min(...bs), b1 = Math.max(...bs);
  return outline.map(([a, b]) => [a === a0 ? a + d : a === a1 ? a - d : a, b === b0 ? b + d : b === b1 ? b - d : b]);
};
export const PIECES: readonly Piece[] = [
  { outline: [[W, N], [E, N], [E, RETURN_E], [SPINE, RETURN_E], [SPINE, PARTED], [W, PARTED]], top: DECK },
  { outline: [[W, PARTED], [SPINE, PARTED], ...[...BEND].reverse(), [HALL_W, RETURN_W], [W, RETURN_W]], top: DECK },
  { outline: rect(SPINE, RETURN_E, HOUSE_W, HOUSE_S), top: CHANNEL }, { outline: rect(SPINE, HOUSE_S, TAIL_W, -4.4), top: CHANNEL },
  { outline: [...BEND, [HALL_E, -4.4], [HALL_E, HALL_S], [HALL_W, HALL_S]], top: HALL_TOP },
  { outline: rect(HOUSE_W, RETURN_E, HOUSE_E, HOUSE_S), top: HOUSE_TOP }, { outline: rect(TAIL_W, HOUSE_S, HOUSE_E - 0.15, TAIL_S), top: TAIL_TOP },
  { outline: [[HALL_E, -4.4], [TAIL_W, -4.4], [TAIL_W, TAIL_S], [WING_E, TAIL_S], [WING_E, WING_S], [HALL_E, WING_S]], top: WING_TOP }, { outline: rect(WING_E, SHED_N, SHED_E, WING_S - 0.1), top: SHED_TOP },
  { outline: rect(HALL_W, HALL_S, HALL_E, LEAN_S), top: LEAN_TOP },
  ...[-1, 1].map((k): Piece => ({ outline: rect(MID + k * (PEDESTAL.in + 0.08), N - PEDESTAL.deep + 0.08, MID + k * (PEDESTAL.out - 0.08), N + 0.1), top: PEDESTAL.top - 0.12 })), ...flight(PORCH), ...flight(SIDE),
  ...[-1, 1].map((k): Piece => ({ outline: rect(MID + k * (PIER.d - PIER.half), PIER.b - PIER.half, MID + k * (PIER.d + PIER.half), PIER.b + PIER.half), top: PIER.top })),
  ...HEDGES.map((h): Piece => ({ outline: inset(h, 0.12), top: 0.9 })),
  { outline: rect(PATIO.a + 0.08, PATIO.b0 + 0.08, HALL_W, PATIO.b1 - 0.08), top: 0.1 },
];
