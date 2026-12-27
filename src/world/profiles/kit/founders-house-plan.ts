import type { LocalXZ } from '../../appearance/profile.ts';
import { packGrid } from './pack-grid.ts';
import { face, type Face } from './stonework.ts';

export type AB = readonly [a: number, b: number];
const GRID = packGrid(16.5, [515.5734, -291.1088]);
export const { at: ab, corner } = GRID;
export const rect = (a0: number, b0: number, a1: number, b1: number): AB[] => [[a0, b0], [a1, b0], [a1, b1], [a0, b1]];

export const HOUSE = { a0: -5.1, a1: 4.5, b0: -9.45, b1: 5.7 } as const;
export const NORTH = { a0: -2.95, a1: 4.5, b0: -12.1 } as const;
export const SUN = { a0: -4.75, a1: 4.45, b1: 11.25 } as const;
export const WALL_TOP = 8.2, SUN_TOP = 4.9;
export const ROOF = { eave: 8.3, out: 0.72, ridgeA: -0.3, ridge: 14.2, northA: 0.75, north: 13.08, gable: 13.35 } as const;
export const MID = -1.51;
export const CHIMNEY = { a0: -0.1, a1: 0.7, b0: 0.65, b1: 2.5, top: 14.7 } as const;
export const EAST_DORMER = { a0: 2.5, a1: 4.3, b0: -2.35, b1: 0.15, top: 10.7 } as const;
export const SOUTH_DORMER = { a0: -1.55, a1: 0.95, b0: 2.8, b1: 5.3, top: 10.7 } as const;
export const PORCH = { half: 1.22, pier: 1.24, a: -6.55, floor: 1.05, tread: 0.3, risers: 6, cheek: 0.52, cheekA: -7.6 } as const;
export const WALK = { a0: -19.2, a1: -8, half: 0.98 } as const;
export const NORTH_DOOR = { a: -1.95, half: 0.5, floor: 0.12 } as const;
export const HEDGE = { a0: -16.4, a1: -5.3, b0: 11.15, b1: 12.05, top: 0.95 } as const;
export const BOARD = { a: -17.2, b: -4.9 } as const;

const WALLS: readonly (readonly [AB, AB])[] = [
  [[HOUSE.a0, HOUSE.b0], [HOUSE.a0, HOUSE.b1]], [[HOUSE.a0, HOUSE.b1], [HOUSE.a1, HOUSE.b1]], [[HOUSE.a1, HOUSE.b1], [NORTH.a1, NORTH.b0]], [[NORTH.a1, NORTH.b0], [NORTH.a0, NORTH.b0]],
  [[SUN.a0, HOUSE.b1], [SUN.a0, SUN.b1]], [[SUN.a0, SUN.b1], [SUN.a1, SUN.b1]], [[SUN.a1, SUN.b1], [SUN.a1, HOUSE.b1]],
];
export function place(p: AB): LocalXZ {
  const near = (u: number, v: number): boolean => Math.abs(u - v) < 1e-6, inside = (v: number, l: number, r: number): boolean => v > Math.min(l, r) && v < Math.max(l, r);
  for (const [l, r] of WALLS) for (const i of [0, 1] as const) if (near(l[i], r[i]) && near(p[i], l[i]) && inside(p[1 - i]!, l[1 - i]!, r[1 - i]!)) {
    const k = (p[1 - i]! - l[1 - i]!) / (r[1 - i]! - l[1 - i]!), a = corner(...l), b = corner(...r);
    return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];
  }
  return corner(...p);
}
export interface Side { F: Face; s(at: number): number }
export function side(l: AB, r: AB): Side {
  const da = r[0] - l[0], db = r[1] - l[1], n = Math.hypot(da, db);
  const F = face(place(l), place(r), ab((l[0] + r[0]) / 2 + (db / n) * 2, (l[1] + r[1]) / 2 - (da / n) * 2));
  return { F, s: (at) => (Math.abs(da) > Math.abs(db) ? (at - l[0]) * Math.sign(da) : (at - l[1]) * Math.sign(db)) };
}

export interface Piece { outline: readonly AB[]; top: number }
const box = (o: { a0: number; a1: number; b0: number; b1: number }): AB[] => rect(o.a0, o.b0, o.a1, o.b1);
const { half, pier, floor, tread, risers, cheek } = PORCH, up = floor / risers;
export const PIECES: readonly Piece[] = [
  { outline: box(CHIMNEY), top: CHIMNEY.top },
  { outline: box(EAST_DORMER), top: EAST_DORMER.top },
  { outline: box(SOUTH_DORMER), top: SOUTH_DORMER.top - 0.1 },
  { outline: [[NORTH.a0, NORTH.b0], [NORTH.a1, NORTH.b0], [HOUSE.a1, HOUSE.b1], [HOUSE.a0, HOUSE.b1], [HOUSE.a0, HOUSE.b0], [NORTH.a0, HOUSE.b0]], top: WALL_TOP },
  { outline: rect(SUN.a0, HOUSE.b1 - 0.4, SUN.a1, SUN.b1), top: SUN_TOP },
  ...[-1, 1].map((k): Piece => { const [p, q] = [MID + k * half, MID + k * (half + pier)].sort((m, n) => m - n) as [number, number]; return { outline: rect(PORCH.a, p, HOUSE.a0 + 0.4, q), top: 1.75 }; }),
  ...[-1, 1].map((k): Piece => { const [p, q] = [MID + k * half, MID + k * (half + cheek)].sort((m, n) => m - n) as [number, number]; return { outline: rect(PORCH.cheekA, p, PORCH.a + 0.3, q), top: floor - 0.1 }; }),
  { outline: rect(PORCH.a + 0.06, MID - half + 0.07, HOUSE.a0 - 0.12, MID + half - 0.07), top: floor - 0.1 },
  ...Array.from({ length: risers - 1 }, (_, i): Piece => ({ outline: rect(PORCH.a - tread * (i + 1) + 0.06, MID - half + 0.07, PORCH.a + 0.2, MID + half - 0.07), top: floor - up * (i + 1) - 0.07 })),
  { outline: rect(WALK.a0 + 0.6, MID - WALK.half + 0.35, WALK.a1 - 0.3, MID + WALK.half - 0.35), top: 0.08 },
  { outline: rect(HEDGE.a0 + 0.3, HEDGE.b0 + 0.3, HEDGE.a1 - 0.3, HEDGE.b1 - 0.3), top: 0.08 },
  { outline: rect(BOARD.a - 0.45, BOARD.b - 0.45, BOARD.a + 0.45, BOARD.b + 0.45), top: 0.08 },
];
export const local = (p: AB): LocalXZ => corner(p[0], p[1]);
