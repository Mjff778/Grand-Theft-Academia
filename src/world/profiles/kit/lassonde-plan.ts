import type { LocalXZ } from '../../appearance/profile.ts';
import type { CrystalPoint } from '../../appearance/parts/crystal.ts';
import { packGrid } from './pack-grid.ts';
import type { Face } from './stonework.ts';

export type AB = readonly [a: number, b: number];
const TURN = 17.1, CENTRE: LocalXZ = [178.17, 373.38], C = Math.cos((TURN * Math.PI) / 180), Z = Math.sin((TURN * Math.PI) / 180);
const A0 = (CENTRE[0] - 180) * C - (CENTRE[1] - 335) * Z, B0 = (CENTRE[0] - 180) * Z + (CENTRE[1] - 335) * C;
const GRID = packGrid(TURN, CENTRE);
export const ab = (a: number, b: number): LocalXZ => GRID.at(a - A0, b - B0);
export const at3 = (a: number, b: number, y: number): CrystalPoint => [(a - A0) * C + (b - B0) * Z, y, (b - B0) * C - (a - A0) * Z];
export const wall = (left: AB, right: AB, inside: AB): Face => GRID.wall([left[0] - A0, left[1] - B0], [right[0] - A0, right[1] - B0], [inside[0] - A0, inside[1] - B0]);
export const rect = (a0: number, b0: number, a1: number, b1: number): AB[] => [[a0, b0], [a1, b0], [a1, b1], [a0, b1]];

export const WEST = { a0: -50.7, a1: -34.2, b0: 10.95, b1: 51.2 } as const, EAST = { a0: 12.9, a1: 29.5, b0: 25.02, b1: 51.35 } as const;
export const RANGE = { b0: 28.35, b1: 47 } as const, STUB = { a0: 8.5 } as const;
export const SOUTH = { c: -10.9, half: 8.3, face: 49.8,  low: 50.25 } as const, KING = { c: 38, half: 6.5, face: -52 } as const;
export const YARD = { c: 38.5, half: 6.5, face: 30.7 } as const, COURT = { c: -10.8, half: 5.4, face: 25.4 } as const;
export const EAVE = 0.87, LIP = 20, RIDGE = { range: 25.2, west: 24.85, east: 24.85 } as const, GABLE = 0.42;

export const WALLS: readonly AB[] = [
  [WEST.a0, WEST.b0], [WEST.a1, WEST.b0], [WEST.a1, RANGE.b0], [COURT.c - COURT.half, RANGE.b0], [COURT.c - COURT.half, COURT.face], [COURT.c + COURT.half, COURT.face], [COURT.c + COURT.half, RANGE.b0],
  [STUB.a0, RANGE.b0], [STUB.a0, EAST.b0], [EAST.a1, EAST.b0], [EAST.a1, YARD.c - YARD.half], [YARD.face, YARD.c - YARD.half], [YARD.face, YARD.c + YARD.half], [EAST.a1, YARD.c + YARD.half], [EAST.a1, EAST.b1], [EAST.a0, EAST.b1],
  [EAST.a0, RANGE.b1], [SOUTH.c + SOUTH.half, RANGE.b1], [SOUTH.c + SOUTH.half, SOUTH.face], [SOUTH.c - SOUTH.half, SOUTH.face], [SOUTH.c - SOUTH.half, RANGE.b1], [WEST.a1, RANGE.b1], [WEST.a1, WEST.b1], [WEST.a0, WEST.b1],
  [WEST.a0, KING.c + KING.half], [KING.face, KING.c + KING.half], [KING.face, KING.c - KING.half], [WEST.a0, KING.c - KING.half],
];

export const FLOOR = 2.05, RISERS = 12;
export const treadTop = (i: number): number => (FLOOR * (RISERS - 1 - i)) / RISERS;
export const treadEnds = (runs: readonly number[]): [number, number][] => { let t = 0; return runs.map((r): [number, number] => [t, (t += r)]); };
export const FRONT = { landing: 55.2, half: [2.65, 2.65, 2.65, 2.65, 2.65, 2.65, 2.65, 3.3, 3.6, 3.9, 4.2], runs: Array.from({ length: 11 }, () => 0.36) } as const;
export const SIDE = { landing: -54.6, half: [...Array.from({ length: 8 }, () => 2.1), 3.4, 3.4, 3.4], runs: [...Array.from({ length: 8 }, () => 0.34), 0.5, 0.5, 0.5] } as const;
export const BACK = { a0: 32.1, a1: 34.2, half: 1.75, runs: Array.from({ length: 11 }, () => 0.32) } as const;
export const PORCH = { b0: 32.6, b1: 34.85, a: -53.7, top: 0.34, run: 0.4 } as const;
export const SIGN = { a: -56.1, b0: 21.3, b1: 31.4, low: 0.85, high: 1.65 } as const;
export const SEATS: readonly (readonly [a0: number, b0: number, a1: number, b1: number, top: number])[] = [[-58.9, 29.4, -58.2, 34.3, 0.5], [-58.9, 41.7, -58.2, 46.6, 0.5], [-61, 20.6, -60.4, 29, 0.45]];
export const LOW = { roof: { a0: -24.2, a1: 0, b0: 14, top: 2.4 }, hut: { a0: -5.4, a1: -2, b0: 21, b1: 24.2, top: 4 } } as const;

export interface Piece { outline: readonly AB[]; top: number }
export const PIECES: readonly Piece[] = [
  { outline: WALLS, top: LIP - 0.1 }, { outline: rect(SOUTH.c - SOUTH.half, 48, SOUTH.c + SOUTH.half, SOUTH.low), top: 7.9 },
  { outline: rect(LOW.hut.a0, LOW.hut.b0, LOW.hut.a1, LOW.hut.b1), top: LOW.hut.top },
  { outline: rect(LOW.roof.a0, LOW.roof.b0, LOW.roof.a1, 30), top: LOW.roof.top },
  { outline: rect(SOUTH.c - FRONT.half[0] + 0.12, 49, SOUTH.c + FRONT.half[0] - 0.12, FRONT.landing - 0.12), top: FLOOR - 0.05 },
  ...treadEnds(FRONT.runs).map(([t0, t1], i) => ({ outline: rect(SOUTH.c - FRONT.half[i]! + 0.12, FRONT.landing + t0 - 0.12, SOUTH.c + FRONT.half[i]! - 0.12, FRONT.landing + t1 - 0.12), top: treadTop(i) - 0.05 })),
  { outline: rect(SIDE.landing + 0.12, KING.c - SIDE.half[0]! + 0.12, -51, KING.c + SIDE.half[0]! - 0.12), top: FLOOR - 0.05 },
  ...treadEnds(SIDE.runs).map(([t0, t1], i) => ({ outline: rect(SIDE.landing - t1 + 0.12, KING.c - SIDE.half[i]! + 0.12, SIDE.landing - t0 + 0.12, KING.c + SIDE.half[i]! - 0.12), top: treadTop(i) - 0.05 })),
  { outline: rect(30, YARD.c - BACK.half + 0.12, BACK.a1 - 0.12, YARD.c + BACK.half - 0.12), top: FLOOR - 0.05 },
  ...treadEnds(BACK.runs).flatMap(([t0, t1], i) => [1, -1].map((k) => {
    const [p, q] = [YARD.c + k * (BACK.half + t0 - 0.12), YARD.c + k * (BACK.half + t1 - 0.12)];
    return { outline: rect(BACK.a0 + 0.12, Math.min(p, q), BACK.a1 - 0.12, Math.max(p, q)), top: treadTop(i) - 0.05 };
  })),
  { outline: rect(PORCH.a + 0.12, PORCH.b0 + 0.12, -51, PORCH.b1 - 0.12), top: PORCH.top - 0.05 }, { outline: rect(PORCH.a - PORCH.run + 0.12, PORCH.b0 + 0.12, PORCH.a + 0.12, PORCH.b1 - 0.12), top: PORCH.top / 2 - 0.05 },
  { outline: rect(SIGN.a - 0.3, SIGN.b0, SIGN.a + 0.3, SIGN.b1), top: 0.6 }, ...SEATS.map(([a0, b0, a1, b1, top]) => ({ outline: rect(a0 + 0.05, b0 + 0.05, a1 - 0.05, b1 - 0.05), top: top - 0.08 })),
];
export const corner = ([a, b]: AB): LocalXZ => { const [x, z] = ab(a, b); return [x, z]; };
