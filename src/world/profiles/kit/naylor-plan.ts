import type { LocalXZ } from '../../appearance/profile.ts';

const CORNER: LocalXZ = [-27.9, -9.9], LEN = Math.hypot(31.1, 9.3), COS = 31.1 / LEN, SIN = 9.3 / LEN, D = Math.SQRT1_2;
export type AB = readonly [a: number, b: number];
export const ab = (a: number, b: number): LocalXZ => [CORNER[0] + a * COS + b * SIN, CORNER[1] - a * SIN + b * COS];
export const rect = (a0: number, b0: number, a1: number, b1: number): AB[] => [[a0, b0], [a1, b0], [a1, b1], [a0, b1]];

export const NORTH = 0, WEST = 0, EAST = 44.1, SOUTH = 37.9, FRONT = 32.4, CUT = EAST - FRONT;
export const WING = { a: 15, b: 22 } as const;
export const COURT = { b0: 13.95, a1: 30.1, b1: 25.2, cut: 1.4 } as const;
export const LOW = { a0: 15.2, split: 25.9, a1: 27.5 } as const;

export const ROOF = 15.2, LOW_ROOF = 11.5, LAND = 2;
export const front = (s: number, t: number): AB => [EAST - (s - t) * D, CUT - (s + t) * D];
export const FRONT_LENGTH = CUT / D, DOOR = FRONT_LENGTH / 2;

export const STEPS = { half: 1.95, deep: 2, run: 0.31, n: 9, rise: 0.168, plat: 0.32, platHalf: 2.35, platEnd: 8.2, last: 8.55, lastTop: 0.16 } as const;
export const treadEnd = (i: number): number => STEPS.deep + i * STEPS.run;
export const treadTop = (i: number): number => LAND - i * STEPS.rise;

export const SIGN = { s: 1.75, t: 4.4, half: 1.08, thick: 0.52, top: 0.98 } as const;
export const BAY = { a0: 3, a1: 9.5, b: WING.b, out: 3.3, base: 2.2, eaves: 12.3, head: 13.2 } as const;
export const LIFT_WEST = { a0: 10.9, b0: 5.8, a1: 14.6, b1: 11.1, top: 17.7 } as const;
export const LIFT_SOUTH = { a0: 30.4, b0: 26.1, a1: 34.8, b1: 30.6, top: 18.7 } as const;
export const PLANT = { a0: 30.9, b0: 15.3, a1: 34.8, b1: 23.1, top: 17.6 } as const;

export interface Piece { outline: readonly AB[]; top: number }
const box = (r: { a0: number; b0: number; a1: number; b1: number }): AB[] => rect(r.a0, r.b0, r.a1, r.b1);
const under = (y: number): number => Math.floor((y - 0.02) * 10) / 10;
const strip = (half: number, t0: number, t1: number): AB[] => [front(DOOR - half, t0), front(DOOR + half, t0), front(DOOR + half, t1), front(DOOR - half, t1)];
export const PIECES: readonly Piece[] = [
  { outline: box(LIFT_WEST), top: LIFT_WEST.top },
  { outline: box(LIFT_SOUTH), top: LIFT_SOUTH.top },
  { outline: box(PLANT), top: PLANT.top },
  {
    outline: [[WEST, NORTH], [FRONT, NORTH], [EAST, CUT], [EAST, SOUTH], [LOW.a1, SOUTH], [LOW.a1, COURT.b1], [COURT.a1, COURT.b1], [COURT.a1, COURT.b0 + COURT.cut],
      [COURT.a1 - COURT.cut, COURT.b0], [WING.a, COURT.b0], [WING.a, WING.b], [WEST, WING.b]],
    top: ROOF,
  },
  { outline: rect(LOW.split, COURT.b1, LOW.a1, SOUTH), top: LOW_ROOF + 0.1 },
  { outline: rect(LOW.a0, COURT.b1, LOW.split, SOUTH), top: LOW_ROOF },
  { outline: rect(BAY.a0, BAY.b, BAY.a1, BAY.b + BAY.out), top: BAY.base },
  { outline: strip(STEPS.half - 0.12, 0, STEPS.deep - 0.12), top: under(LAND) },
  ...Array.from({ length: STEPS.n }, (_, i) => ({ outline: strip(STEPS.half - 0.12, treadEnd(i) - 0.12, treadEnd(i + 1) - 0.12), top: under(treadTop(i + 1)) })),
  { outline: strip(STEPS.platHalf - 0.12, treadEnd(STEPS.n) - 0.12, STEPS.platEnd - 0.12), top: under(STEPS.plat) },
  { outline: strip(STEPS.platHalf - 0.12, STEPS.platEnd - 0.12, STEPS.last - 0.12), top: under(STEPS.lastTop) },
  { outline: [front(SIGN.s - SIGN.half, SIGN.t - SIGN.thick / 2), front(SIGN.s + SIGN.half, SIGN.t - SIGN.thick / 2), front(SIGN.s + SIGN.half, SIGN.t + SIGN.thick / 2), front(SIGN.s - SIGN.half, SIGN.t + SIGN.thick / 2)], top: under(SIGN.top) },
  { outline: [front(DOOR + 4.2, 4.6), front(DOOR + 6.4, 4.6), front(DOOR + 6.4, 6), front(DOOR + 4.2, 6)], top: 0.1 },
];
