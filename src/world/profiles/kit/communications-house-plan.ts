import type { LocalXZ } from '../../appearance/profile.ts';
import { packGrid } from './pack-grid.ts';

export type AB = readonly [a: number, b: number];
const GRID = packGrid(16.47, [172.06667, 445.45807]);
export const { at: ab, corner, wall } = GRID;
export const rect = (a0: number, b0: number, a1: number, b1: number): AB[] => [[a0, b0], [a1, b0], [a1, b1], [a0, b1]];

export const W = -6.52, E = 5.98, N = -19.5, S = 20.34, LONG = S - N, WIDE = E - W, ROOF = 8.3;
export const DEEP = 0.78, SOFFIT = 2.68, FLOOR = 0.2;
export const ENTRANCES = [{ n0: 9.6, n1: 12.4 }, { n0: 26.86, n1: 29.66 }] as const;

export const BODY = { outline: rect(W, N, E, S), top: ROOF } as const;
export const LIFTED = ENTRANCES.map(({ n0, n1 }) => ({ at: [E - 0.4, N + (n0 + n1) / 2] as AB, clear: SOFFIT, outline: rect(E - DEEP, N + n0, E + 0.5, N + n1) }));
export const cornerOf = ([a, b]: AB): LocalXZ => corner(a, b);
