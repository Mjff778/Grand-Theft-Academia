import type { LocalXZ } from '../../appearance/profile.ts';
import { packGrid } from './pack-grid.ts';
import type { Face } from './stonework.ts';

export type AB = readonly [a: number, b: number];
export const DEG = 16.5;
const GRID = packGrid(DEG, [460.370539, -315.01247]);
export const { at: ab, corner } = GRID;
export const rect = (a0: number, b0: number, a1: number, b1: number): AB[] => [[a0, b0], [a1, b0], [a1, b1], [a0, b1]];

export const HOUSE = { front: 5.65, back: -7.6, n: -4.4, s: 2.5, party: 4.59 } as const;
export const BACK = { a: -8.4, b: 0.75 } as const;
export const LINK = { front: 4.78, eave: 5.17, y: 7.04 } as const;
export const GABLE = { b: -0.95, thick: 0.65, low: [3.45, 8.36], high: [2.92, 8.92], foot: 2.3, peak: 11.05 } as const;
export const ROOF = { ridge: 11, n: -5.3, eave: 7.02, foot: 7.28, w: -8, w2: -8.8, wall: 6.95 } as const;
export const PITCH = (ROOF.ridge - ROOF.eave) / (GABLE.b - ROOF.n);
export const BOW = { b: -1.7, half: [[2.15, 0], [1.31, 0.84], [1.1, 0.99], [0.8, 1.05]], top: 7.85 } as const;
export const bow = (): AB[] => [...BOW.half.map(([d, t]): AB => [HOUSE.front + t, BOW.b + d]), ...[...BOW.half].reverse().map(([d, t]): AB => [HOUSE.front + t, BOW.b - d])];
export const PORCH = { a: 6.55, b: 1.8, r: 3.4, floor: 0.9, front: 8.95, eave: 3.62, peak: 5 } as const;
export const PIERS: readonly { at: AB; half: number }[] = [{ at: [8.5, 3.72], half: 0.35 }, { at: [8.5, -0.12], half: 0.35 }];
export const STEPS = { b0: 0.75, b1: 2.82, tread: 0.3, risers: 6, cheek: 0.27 } as const;
export const FLOOR: readonly AB[] = [[5.6, 4.5], [7.55, 4.5], [8.95, 3.2], [8.95, 0.4], [7.75, -0.72], [6.6, -0.72], [6.45, -0.33], [5.6, 0.5]];
export const DOOR = { b0: 2.56, b1: 4.14, top: 3.05, lintel: 3.35, wall: 3.78 } as const;
export const BACK_DOOR = { b0: -3.55, b1: -2.15, deep: 0.36, top: 2.95, leaf: 0.55 } as const;
export const WEST_DOOR = { b0: -1.45, b1: -0.25, top: 2.12 } as const;
export const BAY = { a0: -7.4, a1: -4.5, b: -5.25, y0: 0.75, sill: 1.85, head: 3.05, east: -1.75 } as const;
export const HEDGES = [{ a0: 10.75, a1: 18.9, b0: 3.12, b1: 4.12, h: 1.1 }, { a0: 10.9, a1: 18.9, b0: -0.65, b1: 0.4, h: 1.15 }] as const;
export const LAWNS: readonly (readonly AB[])[] = [
  [[19.3, -0.6], [10.85, -0.6], [10.85, 0.26], [8.95, 0.26], [7.76, -0.76], [6.6, -0.76], ...bow().filter(([, b]) => b < -0.8).map(([a, b]): AB => [a + 0.03, b]),
    [HOUSE.front + 0.03, HOUSE.n - 0.03], [HOUSE.back - 0.03, HOUSE.n - 0.03], [HOUSE.back - 0.03, -1.75], [-17.12, -1.75], [-16.9, -5.7], [-12.3, -9.6], [15.95, -23.45], [18.75, -23.85]],
  [[HOUSE.back - 0.03, -0.1], [HOUSE.back - 0.03, BACK.b - 0.03], [BACK.a - 0.03, BACK.b - 0.03], [BACK.a - 0.03, HOUSE.party], [-17.3, HOUSE.party], [-17.22, -0.1]],
  [[4.88, 4.66], [7.6, 4.56], [9, 3.35], [10.7, 3.35], [10.7, 4.1], [19.3, 4.1], [19.3, 8.22], [7.7, 8.4], [7.7, 7.08], [4.88, 7.08]],
];
export const KERBS: readonly (readonly [AB, AB])[] = [[[18.75, -23.85], [19.3, -0.6]], [[19.3, 4.1], [19.3, 8.22]]];
export const SWELLS: readonly (readonly [number, number, number, number])[] = [[-15.3, -5.2, -14.7, -2.6], [-15.3, 1, -14.7, 3.2], [-10.8, -8, -9.9, -7.2], [9.5, 5.9, 10.4, 6.7]];
export const SIGN: readonly [AB, AB] = [[17.15, -0.92], [17.32, -1.79]];

export interface Side { F: Face; s(at: number): number }
export function side(l: AB, r: AB): Side {
  const da = r[0] - l[0], db = r[1] - l[1], n = Math.hypot(da, db);
  const F = GRID.wall(l, r, [(l[0] + r[0]) / 2 + (db / n) * 2, (l[1] + r[1]) / 2 - (da / n) * 2]);
  return { F, s: (at) => (Math.abs(da) > Math.abs(db) ? (at - l[0]) * Math.sign(da) : (at - l[1]) * Math.sign(db)) };
}

export interface Piece { outline: readonly AB[]; top: number }
const rise = PORCH.floor / STEPS.risers, g = GABLE;
export const PIECES: readonly Piece[] = [
  { outline: rect(HOUSE.front - g.thick, g.b - g.high[0], HOUSE.front, g.b + g.high[0]), top: g.high[1] },
  { outline: rect(HOUSE.front - g.thick - 0.4, g.b - g.low[0], HOUSE.front, g.b + g.low[0]), top: g.low[1] },
  { outline: [[HOUSE.front - g.thick - 0.7, BOW.b + 2.15], ...bow(), [HOUSE.front - g.thick - 0.7, BOW.b - 2.15]], top: BOW.top },
  { outline: [[HOUSE.back, HOUSE.n], [HOUSE.front - 0.4, HOUSE.n], [HOUSE.front - 0.4, HOUSE.s - 0.3], [LINK.front, HOUSE.s - 0.3], [LINK.front, HOUSE.party], [BACK.a, HOUSE.party], [BACK.a, BACK.b], [HOUSE.back, BACK.b],
    [HOUSE.back, BACK_DOOR.b1], [HOUSE.back + BACK_DOOR.deep, BACK_DOOR.b1], [HOUSE.back + BACK_DOOR.deep, BACK_DOOR.b0], [HOUSE.back, BACK_DOOR.b0]], top: ROOF.wall },
  { outline: [[5.75, 4.42], [7.5, 4.42], [8.88, 3.16], [8.88, 0.44], [7.7, -0.64], [6.95, -0.64], [5.8, 0.55]], top: PORCH.floor - 0.1 },
  ...Array.from({ length: STEPS.risers - 1 }, (_, i): Piece => ({ outline: rect(8.6, STEPS.b0 + 0.03, PORCH.front + STEPS.tread * (i + 1) - 0.06, STEPS.b1 - 0.03), top: PORCH.floor - rise * (i + 1) - 0.07 })),
  ...HEDGES.map((h): Piece => ({ outline: rect(h.a0 + 0.3, h.b0 + 0.3, h.a1 - 0.3, h.b1 - 0.3), top: 0.1 })),
  ...SWELLS.map((q): Piece => ({ outline: rect(...q), top: 0.1 })),
  { outline: [[18.77, -23.8], [19.01, -23.8], [19.1, -20], [18.86, -20]], top: 0.1 }, { outline: rect(19.32, 4.4, 19.56, 8.2), top: 0.1 },
];
export const local = (p: AB): LocalXZ => corner(p[0], p[1]);
