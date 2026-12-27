import type { LocalXZ } from '../../appearance/profile.ts';
import { packGrid } from './pack-grid.ts';
import type { Face } from './stonework.ts';

export type AB = readonly [a: number, b: number];
const GRID = packGrid(16.4, [-173.261, 322.486]);
export const { at: ab, wall } = GRID;
export const rect = (a0: number, b0: number, a1: number, b1: number): AB[] => [[a0, b0], [a1, b0], [a1, b1], [a0, b1]];

export const HALL = { w: -21, e: 31.6, n: -14.5, s: 2.5, deck: 16.1, top: 16.4 } as const;
export const RANGE = { w: -21, e: 32.75, n: 2.4, s: 10.1, deck: 22, top: 22.3, m0: 10.6, m1: 21.1, middle: 22.7 } as const;
export const WING = { w: -30.8, e: -21, n: -14, s: 6.2, deck: 9.7, top: 10, clear: 3.6, pier: -29.4 } as const;
export const GAP = { n: -10.2, s: -8.2 } as const;
export const BLOCK = { w: -9.3, e: 2.3, n: 10.1, s: 25.1, deck: 13.1, top: 13.35 } as const;
export const LOW = { w: 4.9, e: 9, s: 19.6, back: 15, top: 5 } as const;
export const GATE = { w: 31.6, e: 36.5, n: -9.5, s: -4, deck: 5.9, top: 6.2 } as const;
export const AREA = { w: 17.4, e: 31.2, n: -18.2, wall: 1.8, top: 2, thick: 0.36, gate: -15.6 } as const;
export const DOOR = { w: -14.2, e: -11.5, back: -13.6, head: 3.4, step: 0.17 } as const;

export const STACK = { at: [-15.75, 16.85] as AB, foot: 4.55, head: 3.4, top: 91.5, seam: 9.05 } as const;
export const radius = (h: number): number => STACK.foot - ((STACK.foot - STACK.head) * h) / STACK.top;
export const polar = (q: number, r: number): AB => { const t = (q * Math.PI) / 180; return [STACK.at[0] + r * Math.cos(t), STACK.at[1] + r * Math.sin(t)]; };
export const PLINTH: readonly AB[] = [[-20.9, 12.6], [-21.5, 19.8], [-18.6, 22.4], [-12.2, 22.4], [-10.4, 19.6], [-10.4, 12.6]];
export const PLINTH_TOP = 0.4;

export const PADS: readonly { outline: readonly AB[]; top: number }[] = [
  { outline: rect(-22.7, -18.2, -19.7, -14.3), top: 0.35 }, { outline: rect(-24.1, 5.9, -21.2, 7.9), top: 0.3 }, { outline: rect(2.2, 14.9, 9.5, 23.9), top: 0.2 },
];

export const COOLERS: readonly AB[] = [[12.9, 13.1], [18.2, 13.1], [23.4, 13.1], [28.6, 13.1]];
export const STAIR = { b0: 22.9, b1: 24.4, out: 0.95, top: 5.1, treads: 27, run: 0.235 } as const;

export interface Piece { outline: readonly AB[]; top: number }
export const PIECES: readonly Piece[] = [
  { outline: rect(RANGE.w, RANGE.n, RANGE.m0, RANGE.s), top: RANGE.deck }, { outline: rect(RANGE.m0, RANGE.n, RANGE.m1, RANGE.s), top: RANGE.middle }, { outline: rect(RANGE.m1, RANGE.n, RANGE.e, RANGE.s), top: RANGE.deck },
  { outline: rect(HALL.w, HALL.n, HALL.e, HALL.s), top: HALL.deck },
  { outline: rect(WING.w, WING.n, WING.e + 0.1, WING.s), top: WING.deck },
  { outline: rect(BLOCK.w, BLOCK.n - 0.1, BLOCK.e, BLOCK.s), top: BLOCK.deck },
  { outline: [[BLOCK.e - 0.1, RANGE.s - 0.1], [LOW.e, RANGE.s - 0.1], [LOW.e, LOW.s], [LOW.w, LOW.s], [LOW.w, LOW.back], [BLOCK.e - 0.1, LOW.back]], top: LOW.top },
  { outline: rect(GATE.w - 0.1, GATE.n, GATE.e, GATE.s), top: GATE.deck },
  { outline: rect(AREA.w, AREA.n, AREA.e, AREA.n + AREA.thick), top: AREA.wall }, { outline: rect(AREA.w, AREA.n + 0.1, AREA.w + AREA.thick, AREA.gate), top: AREA.wall }, { outline: rect(AREA.e - AREA.thick, AREA.n + 0.1, AREA.e, HALL.n + 0.1), top: AREA.wall },
  { outline: Array.from({ length: 16 }, (_, i) => polar(i * 22.5 + 11.25, 4.2)), top: 8.8 },
  { outline: PLINTH, top: PLINTH_TOP }, ...PADS, ...COOLERS.map(([a, b]): Piece => ({ outline: rect(a - 1, b + 0.1, a + 1, b + 2), top: 1.9 })),
];
export const PASSAGES: readonly { at: AB; clear: number; outline: readonly AB[] }[] = [
  { at: [-25, -4], clear: WING.clear, outline: rect(WING.pier, WING.n - 0.5, WING.e + 0.5, WING.s + 0.5) },
  { at: [-30.1, -9.2], clear: WING.clear, outline: rect(WING.w - 0.5, GAP.n, WING.pier + 0.5, GAP.s) },
  { at: [-13, -14], clear: DOOR.head, outline: rect(DOOR.w, HALL.n - 0.5, DOOR.e, DOOR.back) },
];
export const corner = ([a, b]: AB): LocalXZ => { const [x, z] = ab(a, b); return [x, z]; };
export interface Front { F: Face; s(u: number): number }
export const front = (left: AB, right: AB, inside: AB): Front => {
  const F = wall(left, right, inside), along = Math.abs(right[0] - left[0]) > Math.abs(right[1] - left[1]) ? 0 : 1;
  return { F, s: (u) => ((u - left[along]) / (right[along] - left[along])) * F.length };
};
