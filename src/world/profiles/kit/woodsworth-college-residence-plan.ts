import type { LocalXZ } from '../../appearance/profile.ts';
import { packGrid } from './pack-grid.ts';

export type AB = readonly [a: number, b: number];
const GRID = packGrid(16.1, [-280.7, -490.6]);
export const { at: ab, wall } = GRID;
export const rect = (a0: number, b0: number, a1: number, b1: number): AB[] => [[a0, b0], [a1, b0], [a1, b1], [a0, b1]];

export const W = -26, N = -17.3, WS = 20.5, SW = -22.3, S = 28.85, SE = -11.8;
export const E = 28.1, E1 = -0.1, E2 = 26.47, E3 = 8.9, E4 = 27.93, CW = 13.5, CN = -3;
export const REVEAL = 0.35, SOFFIT = 2.77, BRICKTOP = 12.53, ROOF = 12.6;
export const FRONT: readonly AB[] = [[-1.9, CN], [CW, CN], [CW, S], [E4, S], [E4, E3], [E2, E3], [E2, E1], [E, E1], [E, N], [W, N], [W, WS], [SW, WS], [SW, S], [SE, S], [SE, 8.1]];

export const NW = { w: -24.5, n: -16.1, e: -16.5, s: -0.3 } as const;
export const NE = { w: -16.5, n: -15.05, e: -1.9, s: 3.2 } as const;
export const SWB = { w: -23.4, n: -0.3, e: -11.3, s: 8.1 } as const;
export const SEB = { w: -11.3, n: 3.2, e: -2.4, s: 7.9 } as const;
export const JOINT = 14.1, FLOOR = 2.8, FLOORS = 12;
export const joint = (k: number): number => (k >= 0 ? JOINT + k * FLOOR : [11.5, 8.9, 6.3, 3.75][-k - 1]!);
export const TOP = 52.1, DECK = 51.2, CROWN = 55.2, RIBBONTOP = 48.9, LOUVRE = 51.7;

export const YARD = { w: -28.9, n: -3.5, s: 26.6, y: 0.44, riser: 0.11, tread: 0.38 } as const;
export const RAMP = { n: 26.75, s: 28.75, flat: -21.4, foot: -15.6 } as const;
export const SKYLIGHT = { w: 1.7, e: 11.1, n: 15, s: 16.4, top: 0.22 } as const;
export const SIGN: readonly AB[] = [[-33.3, -13.9], [-32, -13.8], [-33.1, 0.3], [-34.4, 0.2]];
export const TABLES: readonly AB[] = [[3.4, 8.9], [5.5, 20.4], [8.4, 23.8]];
export const PLINTH: readonly AB[] = [[-36.9, 18.2], [-35.7, 18.1], [-36.7, 26.4], [-38, 26.3]];

const i = REVEAL;
export interface Piece { outline: readonly AB[]; top: number }
export const PIECES: readonly Piece[] = [
  { outline: rect(NW.w, NW.n, NW.e, NW.s), top: DECK },
  { outline: [[NE.w, NE.n], [NE.e, NE.n], [NE.e, NE.s], [SWB.e, NE.s], [SWB.e, SWB.s], [SWB.w, SWB.s], [SWB.w, SWB.n], [NE.w, SWB.n]], top: TOP },
  { outline: rect(SEB.w, SEB.n, SEB.e - 0.7, SEB.s - 0.7), top: LOUVRE },
  { outline: [[SEB.e - 0.7, SEB.n], [SEB.e, SEB.n], [SEB.e, SEB.s], [SEB.w, SEB.s], [SEB.w, SEB.s - 0.7], [SEB.e - 0.7, SEB.s - 0.7]], top: RIBBONTOP },
  { outline: [[W + i, N + i], [NE.e, N + i], [NE.e, NE.n], [NE.w, NE.n], [NE.w, NW.n], [NW.w, NW.n], [NW.w, NW.s], [SWB.w, SWB.n], [SWB.w, SWB.s], [SE - i, SWB.s], [SE - i, S - i], [SW + i, S - i], [SW + i, WS - i], [W + i, WS - i]], top: ROOF },
  { outline: [[NE.e, N + i], [E - i, N + i], [E - i, E1 - i], [E2 - i, E1 - i], [E2 - i, E3 + i], [E4 - i, E3 + i], [E4 - i, S - i], [CW + i, S - i], [CW + i, CN - i], [NE.e, CN - i]], top: ROOF },
  { outline: SIGN, top: 1.15 },
  { outline: PLINTH, top: 0.95 },
  ...TABLES.map(([a, b]) => ({ outline: rect(a - 0.37, b - 0.37, a + 0.37, b + 0.37), top: 0.66 })),
  { outline: rect(SKYLIGHT.w, SKYLIGHT.n, SKYLIGHT.e, SKYLIGHT.s), top: SKYLIGHT.top },
  { outline: rect(YARD.w + 0.2, YARD.n + 0.2, W + i - 0.05, WS - i), top: YARD.y - 0.04 },
  { outline: rect(YARD.w + 0.2, WS - i, SW + i - 0.05, YARD.s - 0.2), top: YARD.y - 0.04 },
];

export const LIFTED: readonly { at: AB; clear: number; outline: readonly AB[] }[] = [
  { at: [-17, 28], clear: SOFFIT, outline: rect(-24, YARD.s, -10, 30) },
  { at: [27, -10], clear: SOFFIT, outline: rect(26.1, -19, 30, E1 - i) },
  { at: [20, 28], clear: SOFFIT, outline: rect(12, 27.3, 30, 30) },
];
export const corner = ([a, b]: AB): LocalXZ => GRID.corner(a, b);
