import type { LocalXZ } from '../../appearance/profile.ts';
import { rect, type AB } from './newman-centre-plan.ts';
import { packGrid } from './pack-grid.ts';
import type { Side } from './newman-centre-plan.ts';

const GRID = packGrid(16.3, [-169.50227, -180.31923]);
export const { at: ab, corner } = GRID;

export const NAVE = { a0: -0.73, a1: 7.35, b0: -6.2, b1: 16.95, ridge: 3.31, top: 12.4, eave: 6.8 } as const;
export const CHANCEL = { a0: -0.2, a1: 6.82, b0: -14.9, ridge: 3.31, top: 11.55, eave: 6.5 } as const;
export const AISLE = { a: -4.78, b0: -6.5, b1: 16.2, eave: 4.3, top: 6.5, low: { a: -4.6, b: -11.1, eave: 3.65, top: 5.75 } } as const;
export const PORCH = { a: -7.88, b0: 7.35, b1: 11.95, mid: 9.65, eave: 2.35, top: 5.1, floor: 0.3, arch: { r: 0.85, spring: 1.95, rise: 1.25 }, steps: { out: 1.7, tread: 0.42, low: 0.075 } } as const;
export const BELL = { a0: -3.95, a1: -0.65, b0: -11.5, b1: -9.8, top: 10.8, open: { a0: -3.05, a1: -2.15, sill: 7.7, spring: 9.2 }, stack: { a0: -2.5, a1: -0.95, top: 12.75 } } as const;
export const REAR = { a0: -4.2, a1: 7.12, b0: -18.1, eave: 3.25, top: 4.35 } as const;
export const LANE = { buttresses: [16.45, 8.8, 4.95, -0.25, -5.75], out: 0.45, door: 6.5, windows: [11.6, 2.35, -2.95] } as const;
export const FLIGHT = { floor: 0.66, n: 4, a1: 9, b0: 5.7, b1: 7.2, tread: 0.38 } as const;

export function side(l: AB, r: AB): Side {
  const da = r[0] - l[0], db = r[1] - l[1], n = Math.hypot(da, db);
  const F = GRID.wall(l, r, [(l[0] + r[0]) / 2 + (db / n) * 2, (l[1] + r[1]) / 2 - (da / n) * 2]);
  return { F, s: (at) => (Math.abs(da) > Math.abs(db) ? (at - l[0]) * Math.sign(da) : (at - l[1]) * Math.sign(db)) };
}

export interface Piece { outline: readonly AB[]; top: number }
export const PIECES: readonly Piece[] = [
  { outline: rect(BELL.a0, BELL.b0, BELL.a1, BELL.b1), top: BELL.open.sill },
  { outline: rect(NAVE.a0, NAVE.b0, NAVE.a1, NAVE.b1), top: NAVE.eave - 0.1 },
  { outline: rect(CHANCEL.a0, CHANCEL.b0, CHANCEL.a1, NAVE.b0 + 0.6), top: CHANCEL.eave - 0.1 },
  { outline: rect(AISLE.a, AISLE.b0, NAVE.a0 + 0.6, AISLE.b1), top: AISLE.eave - 0.1 },
  { outline: rect(AISLE.low.a, AISLE.low.b, CHANCEL.a0 + 0.6, AISLE.b0 + 0.6), top: AISLE.low.eave - 0.1 },
  { outline: rect(REAR.a0, CHANCEL.b0 - 0.1, CHANCEL.a0 + 0.6, AISLE.low.b + 0.6), top: 3.4 },
  { outline: rect(REAR.a0, REAR.b0, REAR.a1, CHANCEL.b0 + 0.6), top: REAR.eave - 0.1 },
  { outline: rect(PORCH.a, PORCH.b0, AISLE.a + 0.6, PORCH.b1), top: PORCH.eave },
  { outline: rect(NAVE.a1 - 0.5, FLIGHT.b0 + 0.05, FLIGHT.a1 - 0.05, FLIGHT.b1 - 0.1), top: FLIGHT.floor - 0.05 },
  ...[1, 2, 3].map((i): Piece => ({ outline: rect(NAVE.a1 - 0.5, FLIGHT.b0 + 0.3, FLIGHT.a1 - 0.05, FLIGHT.b1 + i * FLIGHT.tread - 0.1), top: FLIGHT.floor * (1 - i / FLIGHT.n) - 0.05 })),
  { outline: rect(PORCH.a - PORCH.steps.out + PORCH.steps.tread + 0.1, PORCH.b0 + 0.28, PORCH.a - 0.12, PORCH.b1 - 0.28), top: PORCH.floor - 0.05 },
];
export const local = (p: AB): LocalXZ => corner(p[0], p[1]);
