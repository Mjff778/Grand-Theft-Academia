import type { LocalXZ } from '../../appearance/profile.ts';

const A = (16.6 * Math.PI) / 180, COS = Math.cos(A), SIN = Math.sin(A);
export const uv = (u: number, v: number): LocalXZ => [u * COS + v * SIN, v * COS - u * SIN];
export type UV = readonly [u: number, v: number];
export const rect = (u0: number, v0: number, u1: number, v1: number): UV[] => [[u0, v0], [u1, v0], [u1, v1], [u0, v1]];

export const T = 2, LANDING = 0.9;
export const TOWER = { u0: -55.1, v0: -38.7, u1: 52.4, v1: -19.8, under: T + 3.1, roof: T + 23.6 } as const;
export const LOW = { u0: -32.8, v0: -7.3, u1: 29.9, v1: 38.6, under: T + 3.2, roof: T + 9.3 } as const;
export const LINK = { u0: -25.3, v0: -19.8, u1: 22.5, v1: -7.3, under: T + 3, roof: T + 12 } as const;
export const PLANT = { u0: -22.2, v0: -37, u1: 19.9, v1: -21.5, roof: T + 29.1 } as const;
export const BAY = 7.62, STOREY = 3.861;
export const COLUMNS: readonly number[] = Array.from({ length: 14 }, (_, i) => 48.18 - i * BAY);

export const ANNEX: { outline: readonly UV[]; roof: number } = {
  outline: [[-28.8, 38.6], [18.1, 38.6], [18.1, 48.2], [10.4, 48.2], [10.4, 49.8], [1.5, 49.8], [1.5, 46.5], [-4.7, 46.5], [-4.7, 51.2], [-13.6, 51.2],
    [-13.6, 49.6], [-21.3, 49.6], [-21.3, 48], [-28.8, 48]],
  roof: T + 3.6,
};
export const TERRACE_EAST: readonly UV[] = [[22.5, -19.8], [43.9, -19.8], [43.9, 43], [40.2, 43], [40.2, 40.3], [18.1, 40.3], [18.1, 38.6], [29.9, 38.6], [29.9, -7.3], [22.5, -7.3]];
export const TERRACE_WEST: readonly UV[] = [[-47.8, -19.8], [-25.3, -19.8], [-25.3, -7.3], [-32.8, -7.3], [-32.8, 38.6], [-28.8, 38.6], [-28.8, 40], [-46.3, 40], [-46.3, -8.7], [-49.4, -8.7],
  [-49.4, -17.5], [-47.8, -17.5]];
export const STEPS = { north: -18.4, west: 40.2, corner: 0.9, landing: 48.7, lower: 49.45 } as const;
export const UPPER_STEPS = [44.25, 44.6, 45.9, 46.25, 46.6] as const;
export const SIGN_BED = rect(57.2, -23.9, 60.4, -20.2);

export interface Piece { outline: readonly UV[]; top: number;  under?: number; at?: UV }
const box = (b: { u0: number; v0: number; u1: number; v1: number }): UV[] => rect(b.u0, b.v0, b.u1, b.v1);
export const PIECES: readonly Piece[] = [
  { outline: box(PLANT), top: PLANT.roof, under: TOWER.roof, at: [0, -30] },
  { outline: box(TOWER), top: TOWER.roof, under: TOWER.under, at: [45, -30] },
  { outline: box(LINK), top: LINK.roof, under: LINK.under, at: [0, -13] },
  { outline: box(LOW), top: LOW.roof, under: LOW.under, at: [0, 15] },
  { outline: ANNEX.outline, top: ANNEX.roof },
  { outline: TERRACE_EAST, top: T },
  { outline: TERRACE_WEST, top: T },
  ...UPPER_STEPS.map((u, i) => ({ outline: rect(STEPS.west + 0.12, STEPS.north, u - 0.12, u - STEPS.corner - 0.12), top: LANDING + ((5 - i) * (T - LANDING)) / 6 - 0.05 })),
  { outline: rect(STEPS.west, STEPS.north, STEPS.landing, STEPS.landing - STEPS.corner), top: LANDING },
  { outline: rect(STEPS.west + 0.12, STEPS.north, 48.98, 48.98 - STEPS.corner), top: 0.68 },
  { outline: rect(STEPS.west, STEPS.north, STEPS.lower, STEPS.lower - STEPS.corner), top: 0.5 },
  { outline: SIGN_BED, top: 0.3 },
];
