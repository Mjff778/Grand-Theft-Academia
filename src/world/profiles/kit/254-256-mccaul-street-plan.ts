import type { LocalXZ } from '../../appearance/profile.ts';
import { packGrid } from './pack-grid.ts';

export type AB = readonly [a: number, b: number];
const GRID = packGrid(16.7, [170.768, 480.733]);
export const { at: ab, wall } = GRID;
export const rect = (a0: number, b0: number, a1: number, b1: number): AB[] => [[a0, b0], [a1, b0], [a1, b1], [a0, b1]];

export const FRONT = { e: 17.15, w: 9.2, n: -9.55, s: 14.5, step: 10.6, top: 18.65 } as const;
export const RANGE = { w: -21.6, s: 8.45, nw: -18.35, top: 18.25, roof: 17.8 } as const;
export const TOWER = { w: 9.2, e: 12.5, n: 10.05, s: 14.5, top: 21.3 } as const;
export const STAIR = { w: 6.85, e: 9.2, n: 10.35, s: 13.9, top: 18.9 } as const;
export const BACK = { w: -21.95, e: -18.6, n: -6.3, s: -0.9, top: 20.3 } as const;
export const CORNER = { e: -12.6, s: -6.9, top: 19.9 } as const;
export const PORTAL = { n: 8.72, s: 11.42, in: 16.05, head: 3.55, floor: 0.34 } as const;
export const SHOP_DOOR = { n: 0.08, s: 2.2, in: 15.85, head: 2.95 } as const;
export const PADS = [[-0.65, 10.25, 1.35, 12.55], [2.05, 10.0, 4.6, 12.95]] as const;

export interface Piece { outline: readonly AB[]; top: number }
const P = 0.3;
export const PIECES: readonly Piece[] = [
  { outline: rect(TOWER.w, TOWER.n, TOWER.e, TOWER.s), top: TOWER.top },
  { outline: rect(BACK.w, BACK.n, BACK.e, BACK.s), top: BACK.top },
  { outline: rect(RANGE.nw, FRONT.n, CORNER.e, CORNER.s), top: CORNER.top },
  { outline: rect(STAIR.w, STAIR.n, STAIR.e, STAIR.s), top: STAIR.top },
  { outline: rect(FRONT.e - P, FRONT.n, FRONT.e, FRONT.s), top: FRONT.top },
  { outline: rect(TOWER.e, FRONT.s - P, FRONT.e - P, FRONT.s), top: FRONT.top },
  { outline: rect(FRONT.step, FRONT.n, FRONT.e - P, FRONT.n + P), top: FRONT.top },
  { outline: rect(FRONT.w, RANGE.s, FRONT.w + 0.4, TOWER.n), top: FRONT.top },
  { outline: rect(RANGE.w, RANGE.s - P, FRONT.w, RANGE.s), top: RANGE.top },
  { outline: rect(RANGE.w, BACK.s, RANGE.w + P, RANGE.s - P), top: RANGE.top },
  { outline: rect(CORNER.e, FRONT.n, FRONT.step, FRONT.n + P), top: RANGE.top },
  { outline: [[RANGE.nw, FRONT.n], [FRONT.e, FRONT.n], [FRONT.e, FRONT.s], [FRONT.w, FRONT.s], [FRONT.w, RANGE.s], [RANGE.w, RANGE.s], [RANGE.w, BACK.n + 0.3], [RANGE.nw, BACK.n + 0.3]], top: RANGE.roof },
  ...PADS.map(([a0, b0, a1, b1]) => ({ outline: rect(a0, b0, a1, b1), top: 0.12 })),
];

export const LIFTED: readonly { at: AB; clear: number; outline: readonly AB[] }[] = [PORTAL, SHOP_DOOR].flatMap(({ n, s, in: a, head }) => [
  { at: [FRONT.e - 0.15, (n + s) / 2] as AB, clear: head, outline: rect(FRONT.e - P - 0.3, n, FRONT.e + 0.5, s) },
  { at: [(a + FRONT.e - P) / 2, (n + s) / 2] as AB, clear: head, outline: rect(a, n, FRONT.e - P + 0.2, s) },
]);
export const cornerOf = ([a, b]: AB): LocalXZ => GRID.corner(a, b);
