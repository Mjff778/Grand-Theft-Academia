import type { LocalXZ } from '../../appearance/profile.ts';
import { packGrid } from './pack-grid.ts';
import { face, type Face } from './stonework.ts';

export type AB = readonly [a: number, b: number];
const GRID = packGrid(16.45, [-199.7, 413]);
export const { at: ab, wall } = GRID;
export const rect = (a0: number, b0: number, a1: number, b1: number): AB[] => [[a0, b0], [a1, b0], [a1, b1], [a0, b1]];

export const W = -16.48, E = 21.05, N = -11.62, S = 11.31;
export const MODULE = 1.825, STRIP = 0.515;
export const SOFFIT = 2.55, SILL = 4.1, STOREY = 3.575, LIGHT = 1.76, STOREYS = 9;
export const DECK = 35.3, RIM = 36.3;
export const CORE = { w: W + 0.65, e: E - 0.65, n: N + 0.35, s: S - 0.8 } as const;
export const BAY = { u0: 22.4, u1: 28.8, deep: 8 } as const;
export const ANNEX = { w: W + 0.35, e: W + 7.95, n: S - 0.75, s: 21.6, top: 2.4 } as const;

export type Side = 'n' | 'e' | 's' | 'w';
const ENDS: Record<Side, readonly [AB, AB]> = { n: [[E, N], [W, N]], e: [[E, S], [E, N]], s: [[W, S], [E, S]], w: [[W, N], [W, S]] };
export const front = (side: Side): Face => { const [l, r] = ENDS[side]; return face(ab(...l), ab(...r), ab(0, 0)); };
export const RIBBONS: Record<Side, readonly (readonly [from: number, to: number])[]> = { n: [[2, 16], [17, 18]], e: [[0, 10]], s: [[1, 19]], w: [[2, 12]] };
export const MODULES: Record<Side, number> = { n: 20, e: 12, s: 20, w: 12 };

export interface Piece { outline: readonly AB[]; top: number }
export const PIECES: readonly Piece[] = [
  { outline: rect(W + BAY.u0, CORE.s - BAY.deep, W + BAY.u1, CORE.s), top: DECK + 0.01 },
  { outline: rect(CORE.w, CORE.n, CORE.e, CORE.s), top: DECK },
  { outline: rect(ANNEX.w, ANNEX.n, ANNEX.e, ANNEX.s), top: ANNEX.top },
];
export const IN_BAY: AB = [W + 25.6, CORE.s - 4], IN_CORE: AB = [0, 0], IN_ANNEX: AB = [W + 4, 17];
export const corner = ([a, b]: AB): LocalXZ => { const [x, z] = ab(a, b); return [x, z]; };
