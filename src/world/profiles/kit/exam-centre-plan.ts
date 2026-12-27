import type { LocalXZ } from '../../appearance/profile.ts';
import { packGrid } from './pack-grid.ts';
import { rotatedPlan } from './rotated-plan.ts';

export type AB = readonly [a: number, b: number];
const CENTRE: LocalXZ = [231.38845, 491.64915];
export const GRID = packGrid(17, CENTRE);
export const { at: ab, corner } = GRID;
export const local = ([a, b]: AB): LocalXZ => rotatedPlan(17)(a, b);
export const rect = (a0: number, b0: number, a1: number, b1: number): AB[] => [[a0, b0], [a1, b0], [a1, b1], [a0, b1]];

export const W = -18.03, E = 16.4, N = -31.5, S = 33.9;
export const INSET = 0.42;
export const BODY = { w: W + INSET, e: E - INSET, n: N + INSET, s: S - INSET, roof: 13.1 };
export const BLOCK = { w: E - INSET, e: 20.6, n: -30.12, s: -22.2, top: 13.2 };
export const STACK = { a: 20.37, b: -18.71, half: 2.25, top: 13.5, tip: 38.4 };
export const STOOP = { a0: 16.62, a1: 19.4, back: BLOCK.n, front: -31.18, top: 0.8, risers: 5, run: 0.28 };
export const TERRACE = { a0: -15.4, a1: 21.4, b0: -35.05, b1: -34.75, top: 0.3 };
const step = STOOP.top / STOOP.risers;
export const TREADS = Array.from({ length: STOOP.risers - 1 }, (_, i) => ({ top: STOOP.top - (i + 1) * step, front: STOOP.front - (i + 1) * STOOP.run }));

export const PIECES: { outline: AB[]; top: number }[] = [
  { outline: rect(STACK.a - STACK.half, STACK.b - STACK.half, STACK.a + STACK.half, STACK.b + STACK.half), top: STACK.top },
  { outline: rect(BLOCK.w, BLOCK.n, BLOCK.e, BLOCK.s), top: BLOCK.top },
  { outline: rect(BODY.w, BODY.n, BODY.e, BODY.s), top: BODY.roof },
  { outline: rect(STOOP.a0 + 0.07, STOOP.front + 0.06, STOOP.a1 - 0.07, STOOP.back - 0.12), top: STOOP.top - 0.05 },
  ...TREADS.map(({ top, front }) => ({ outline: rect(STOOP.a0 + 0.07, front + 0.06, STOOP.a1 - 0.07, STOOP.front + 0.4), top: +(top - 0.05).toFixed(2) })),
  { outline: rect(TERRACE.a0 + 0.02, TERRACE.b0 + 0.02, TERRACE.a1 - 0.02, TERRACE.b1 - 0.02), top: TERRACE.top - 0.05 },
];
