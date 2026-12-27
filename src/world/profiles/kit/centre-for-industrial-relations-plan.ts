import type { LocalXZ } from '../../appearance/profile.ts';
import { packGrid } from './pack-grid.ts';
import type { Face } from './stonework.ts';

export type AB = readonly [a: number, b: number];
const GRID = packGrid(16.09, [-273.6383, -421.1274]);
export const { at: ab, corner } = GRID;
export const local = (p: AB): LocalXZ => corner(p[0], p[1]);
export const rect = (a0: number, b0: number, a1: number, b1: number): AB[] => [[a0, b0], [a1, b0], [a1, b1], [a0, b1]];

export const M = -10.72, P = -12, N = -9.6, S = 1.6, FE = -1.7, E = 13.26;
export const MID = -0.6, PAV = { a0: 4.03, s: 1.59 } as const, NE = { e: 14.75, s: -3.96 } as const;
export const PORCH = { n: -6.7, s: 1.42, floor: 1.28, top: 5.3, clear: 4.5, w0: -6.33, w1: -3.72, arch: -11.35, steps: { b0: -5.93, b1: -4.05, n: 8, tread: 0.29 } } as const;
export const BAY: readonly AB[] = [[M, S], [M, 3.13], [-9.6, 4.15], [-8.1, 4.15], [-6.1, S]];
export const REAR: readonly AB[] = [[6.5, PAV.s], [7.64, 2.9], [9.8, 2.9], [10.95, PAV.s]];
export const WING = { w: -8.57, w2: -7.6, step: 9.07, s: 11.57, e: 0.425, top: 5.42 } as const;
export const LOW: readonly AB[] = [[WING.e, 3.08], [2.39, 3.08], [PAV.a0, 1.77]], LOW_TOP = 5.12;
export const STACKS = {
  south: { r: [-5.8, 0.95, -4.3, 2.2], top: 15.9 }, back: { r: [-5.7, -4.15, -4.2, -3.1], top: 15 }, ridge: { r: [0, -5.85, 1.75, -4.95], top: 14.95 }, rear: { r: [8, -4.7, 10.35, -3.7], top: 15.6 },
  wing: { r: [-4.65, 10.65, -2.4, 11.92], top: 9.7 },
} as const;
export const TERRACE = { floor: 1.28, e: 6.72, b0: 3.33, n: 8, tread: 0.3 } as const;
export const IRON = { a0: 13.34, a1: 14.57, low: 1.36, lowB: [1.6, 2.8] as const, foot: 4.2, top: 5.2, topB: [-3.9, -2.6] as const } as const;
export const FENCE = { a: -20.7, half: 0.16, base: 0.12, rail: 0.95, n: -9.25, gate: [-5.75, -3.95] as const, s: 10.5, pier: [-20.98, 10.5, -20.18, 11.35] as const } as const;
export const LAWNS: readonly (readonly AB[])[] = [
  [[-20.5, -9.25], [-20.5, -5.97], [-14.1, -5.97], [-14.1, -6.6], [-13.4, -6.6], [-13.4, -9.25]],
  [[-20.5, -3.73], [-14.1, -3.73], [-14.1, -3.48], [-13.6, -3.48], [-13.6, 1.5], [-12.5, 4.9], [-10.5, 5.6], [-10.5, 11.35], [-20.15, 11.35], [-20.15, 10.5], [-20.5, 10.5]],
];
export const BEDS: readonly (readonly AB[])[] = [
  [[-13.4, -9.25], [-13.4, -6.6], [-12.05, -6.6], [-12.05, -6.75], [-10.78, -6.75], [-10.78, -9.25]],
  [[-13.6, -3.48], [-12.05, -3.48], [-12.05, 1.47], [-10.78, 1.47], [-10.78, 3.15], [-9.62, 4.2], [-8.62, 4.2], [-8.62, 9.12], [-7.65, 9.12], [-7.65, 11.35], [-10.5, 11.35], [-10.5, 5.6], [-12.5, 4.9], [-13.6, 1.5]],
];
export const SIGN = { a: -18, b0: -2.5, b1: -1.35 } as const;
export const EAVES = 8.4;

export interface Side { F: Face; s(at: number): number }
export function side(l: AB, r: AB): Side {
  const da = r[0] - l[0], db = r[1] - l[1], n = Math.hypot(da, db);
  const F = GRID.wall(l, r, [(l[0] + r[0]) / 2 + (db / n) * 2, (l[1] + r[1]) / 2 - (da / n) * 2]);
  return { F, s: (at) => (Math.abs(da) > Math.abs(db) ? (at - l[0]) * Math.sign(da) : (at - l[1]) * Math.sign(db)) };
}

export interface Piece { outline: readonly AB[]; top: number }
const T = TERRACE, P0 = PORCH.steps;
const under = (y: number): number => Math.floor((y - 0.03) * 10 + 1e-6) / 10;
export const PIECES: readonly Piece[] = [
  ...[STACKS.south, STACKS.rear, STACKS.back, STACKS.ridge, STACKS.wing].map(({ r: [a0, b0, a1, b1], top }) => ({ outline: rect(a0, b0, a1, b1), top })),
  { outline: [...rect(M, N, FE, S).slice(0, 3), ...[...BAY].reverse().slice(0, 4)], top: EAVES },
  { outline: rect(E - 0.96, N, NE.e, NE.s), top: EAVES },
  { outline: rect(FE - 0.5, N, E, MID), top: EAVES },
  { outline: rect(PAV.a0, MID - 0.5, E, PAV.s), top: EAVES },
  { outline: [[REAR[0]![0], 1], ...REAR, [REAR[3]![0], 1]], top: EAVES },
  { outline: [[WING.w, 1.2], [WING.w, WING.step], [WING.w2, WING.step], [WING.w2, WING.s], [WING.e, WING.s], [WING.e, 1.2]], top: WING.top },
  { outline: rect(P, PORCH.n, M + 0.5, PORCH.s), top: PORCH.top },
  { outline: [[WING.e - 0.3, -1.1], [WING.e - 0.3, 3.08], ...LOW.slice(1), [PAV.a0 + 0.3, -1.1]], top: LOW_TOP },
  { outline: rect(WING.e - 0.3, 1.2, T.e - 0.05, WING.s - 0.07), top: T.floor - 0.05 },
  ...Array.from({ length: T.n - 1 }, (_, i): Piece => ({ outline: rect(T.e - 0.5, T.b0 + 0.06, T.e + (i + 1) * T.tread - 0.06, WING.s - 0.06), top: under(T.floor * (1 - (i + 1) / T.n)) })),
  ...Array.from({ length: P0.n - 1 }, (_, i): Piece => ({ outline: rect(P - 0.1 - (i + 1) * P0.tread + 0.05, P0.b0 - 0.05, P + 0.5, P0.b1 + 0.05), top: under(PORCH.floor * (1 - (i + 1) / P0.n)) })),
  { outline: rect(FENCE.a - 0.1, FENCE.n + 0.06, FENCE.a + 0.1, FENCE.gate[0] - 0.06), top: 0.1 },
  { outline: rect(FENCE.a - 0.1, FENCE.gate[1] + 0.06, FENCE.a + 0.1, FENCE.pier[3] - 0.1), top: 0.1 },
];
export const ENTRY: { at: AB; clear: number; outline: readonly AB[] } = { at: [-11.5, -5], clear: PORCH.clear, outline: rect(P - 0.6, PORCH.w0, M - 0.02, PORCH.w1) };
