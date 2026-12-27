import type { LocalXZ } from '../../appearance/profile.ts';
import { packGrid } from './pack-grid.ts';

export type AB = readonly [a: number, b: number];
const GRID = packGrid(16.3, [-414.6, 213.8]);
export const { at: ab, wall } = GRID;
export const rect = (a0: number, b0: number, a1: number, b1: number): AB[] => [[a0, b0], [a1, b0], [a1, b1], [a0, b1]];

export const W = -12.8, WOUT = -13.1, WIN = -12.35;
export const BN = -31, BS = 24.6, E = 11.4, EN = -31.2, S = 33.4;
export const SW = -5.9;
export const SOFFIT = 5.2, SLIP = 14.1, DECK = 25.7, TOP = 26.3;
export const SILL = 6.68, FLOOR = 2.8;
export const TERRACE = { n: -18.5, s: -8.4, e: 0.2, top: 15 } as const;
export const SLIPPED = { n: 0.94, s: 15.6, low: 9.5, slot: 11.3 } as const;
export const NORTH = { brick: -7.1, joint: -27.5, box0: -2.4, box1: 4.57, box: -28.6, gap: -27.2, metal: 6.05 } as const;
export const HALL = { w: -2.9, e: 5.7, n: -29, s: -13.5 } as const;
export const STAIR = { w: -2.65, e: 5.55, foot: -28.2, tread: 0.36, first: 8, landing: 1.9, second: 6, riser: 0.15 } as const;
export const COURT = { n: 10.55, s: 23.95, back: 6.9, foot: 5.9, head: 13.5 } as const;
export const PAVILION = { n: 24.6, s: 32.1, e: 17.4, glass: 15.7, top: 4.6 } as const;
export const COUNCIL = { w: -6.9, n: 24.7, s: 32.6, top: 5.5 } as const;
export const WELL = { w: 0, e: 4.2, n: 10.3, s: 20.6, floor: 8 } as const;
export const HOUSES = [{ w: -7.5, e: -1.5, n: -7.4, s: 4.2, top: 31.3 }, { w: -7.5, e: -1.5, n: 4.2, s: 11.8, top: 29.7 }] as const;

export interface Piece { outline: readonly AB[]; top: number }
export const PIECES: readonly Piece[] = [
  { outline: rect(W, BN, NORTH.brick, TERRACE.n), top: DECK },
  { outline: rect(WOUT, BN, W, TERRACE.n), top: DECK },
  { outline: rect(W, TERRACE.n, TERRACE.e, TERRACE.s), top: TERRACE.top },
  { outline: [[W, TERRACE.s], [WELL.w, TERRACE.s], [WELL.w, BS], [W, BS], [W, SLIPPED.low], [WIN, SLIPPED.low], [WIN, SLIPPED.n], [W, SLIPPED.n]], top: DECK },
  { outline: rect(WOUT, SLIPPED.n, W, SLIPPED.low), top: DECK },
  { outline: rect(W, SLIPPED.n, WIN, SLIPPED.low), top: SLIPPED.slot },
  { outline: rect(WOUT, SLIPPED.low, W, SLIPPED.s), top: DECK },
  { outline: rect(WOUT, SLIPPED.s, W, BS), top: SLIP },
  { outline: [[NORTH.brick, NORTH.joint], [NORTH.box0, NORTH.joint], [NORTH.box0, NORTH.box], [NORTH.box1, NORTH.box], [NORTH.box1, NORTH.gap], [NORTH.metal, NORTH.gap], [NORTH.metal, TERRACE.s], [TERRACE.e, TERRACE.s], [TERRACE.e, TERRACE.n], [NORTH.brick, TERRACE.n]], top: DECK },
  { outline: rect(WELL.w, TERRACE.s, NORTH.metal, WELL.n), top: DECK },
  { outline: rect(WELL.w, WELL.n, WELL.e, WELL.s), top: WELL.floor },
  { outline: [[NORTH.metal, EN], [E, EN], [E, S], [6.55, S], [6.55, 30.4], [4.55, 30.4], [4.55, S], [SW, S], [SW, BS], [WELL.w, BS], [WELL.w, WELL.s], [WELL.e, WELL.s], [WELL.e, WELL.n], [NORTH.metal, WELL.n]], top: DECK },
  ...HOUSES.map(({ w, e, n, s, top }) => ({ outline: rect(w, n, e, s), top })),
  { outline: rect(COUNCIL.w, COUNCIL.n, SW, COUNCIL.s), top: COUNCIL.top },
  { outline: rect(E, PAVILION.n, PAVILION.glass, PAVILION.s), top: PAVILION.top },
  { outline: rect(PAVILION.glass, PAVILION.n, PAVILION.e, PAVILION.n + 0.45), top: PAVILION.top },
  { outline: rect(PAVILION.glass, PAVILION.s - 0.45, PAVILION.e, PAVILION.s), top: PAVILION.top },
];

export const LIFTED: readonly { at: AB; clear: number; outline?: readonly AB[] }[] = [
  { at: [-12.95, -25], clear: SLIP }, { at: [-12.95, 5], clear: SLIP }, { at: [-12.6, 5], clear: SOFFIT }, { at: [-12.95, 12], clear: SOFFIT }, { at: [-12.95, 20], clear: SOFFIT },
  { at: [-10, -30], clear: SOFFIT, outline: rect(-14, -32, -6.5, -28.6) }, { at: [-12.4, -26.5], clear: SOFFIT, outline: rect(-14, -29.2, -12, -24.5) },
  { at: [-10, -22], clear: SOFFIT, outline: rect(-14, -25, -7.4, -20.1) }, { at: [-12.2, -19], clear: SOFFIT, outline: rect(-14, -20.6, -11.5, -17.5) },
  { at: [-12.2, -17], clear: SOFFIT, outline: rect(-14, -19.5, -11.5, -14.9) }, { at: [-11, -12], clear: SOFFIT, outline: rect(-14, -15.3, -9.6, -7.5) },
  { at: [-11, 0], clear: SOFFIT, outline: rect(-14, -9.5, -9.6, 25.5) },
  { at: [1, -20], clear: SOFFIT, outline: rect(HALL.w, HALL.n, 6.6, HALL.s) }, { at: [-1, -16], clear: SOFFIT, outline: rect(HALL.w, -19.5, 0.8, HALL.s) },
  { at: [9, -26], clear: SOFFIT, outline: rect(5.5, -32, 12, -21.5) }, { at: [11.15, -10], clear: SOFFIT, outline: rect(10.9, -22, 12, 9.5) },
  { at: [9, 17], clear: COURT.head, outline: rect(COURT.back, COURT.n, 12, COURT.s) }, { at: [9, 10], clear: SOFFIT, outline: rect(COURT.back, 9.5, 12, 11) }, { at: [9, 24.2], clear: SOFFIT, outline: rect(COURT.back, 23.5, 12, PAVILION.n) },
];
export const corner = ([a, b]: AB): LocalXZ => GRID.corner(a, b);
