import type { LocalXZ } from '../../appearance/profile.ts';
import { packGrid } from './pack-grid.ts';

export type AB = readonly [a: number, b: number];
export const GRID = packGrid(16.85, [-235.4, 563.45]);
export const { at: ab, wall } = GRID;
export const rect = (a0: number, b0: number, a1: number, b1: number): AB[] => [[a0, b0], [a1, b0], [a1, b1], [a0, b1]];

export const BODY = { w: -6.17, e: 6.26, n: -19.65, s: 21.85, roof: 20.3 } as const;
export const PARAPET = { deep: 0.45, middle: 20.9, ends: 21.3 } as const;
export const SHAFT = { w: 0.3, e: 4.3, n: -2.7, s: 3.4, top: 25.6 } as const;
export const ENTRY = { w: -5.15, e: -3.25, depth: 1.5, head: 4.1 } as const;

export interface Piece { outline: readonly AB[]; top: number }
const { w, e, n, s, roof } = BODY, k = 0.3, low = roof + 0.35;
export const PIECES: readonly Piece[] = [
  { outline: rect(SHAFT.w, SHAFT.n, SHAFT.e, SHAFT.s), top: SHAFT.top },
  { outline: rect(w, n, e, n + PARAPET.deep), top: PARAPET.middle },
  { outline: rect(w, n + PARAPET.deep, w + k, s), top: low },
  { outline: rect(e - k, n + PARAPET.deep, e, s), top: low },
  { outline: rect(w + k, s - k, e - k, s), top: low },
  { outline: rect(w + 0.15, n + 0.2, e - 0.15, s - 0.15), top: roof },
];
export const LIFTED: readonly { at: AB; clear: number; outline: readonly AB[] }[] = [
  { at: [(ENTRY.w + ENTRY.e) / 2, n + 0.2], clear: ENTRY.head, outline: rect(ENTRY.w, n - 0.5, ENTRY.e, n + PARAPET.deep + 0.1) },
  { at: [(ENTRY.w + ENTRY.e) / 2, n + 1], clear: ENTRY.head, outline: rect(ENTRY.w, n + PARAPET.deep - 0.1, ENTRY.e, n + ENTRY.depth) },
];
export const cornerOf = ([a, b]: AB): LocalXZ => GRID.corner(a, b);
