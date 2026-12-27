import type { LocalXZ } from '../../appearance/profile.ts';
import { packGrid } from './pack-grid.ts';
import type { Face } from './stonework.ts';

export type AB = readonly [a: number, b: number];
const GRID = packGrid(16.3, [-196.90541, -169.67711]);
export const { at: ab, corner } = GRID;
export const rect = (a0: number, b0: number, a1: number, b1: number): AB[] => [[a0, b0], [a1, b0], [a1, b1], [a0, b1]];
export const ring = (c: AB, r: number, deg: readonly number[]): AB[] => deg.map((d) => [c[0] + r * Math.sin((d * Math.PI) / 180), c[1] - r * Math.cos((d * Math.PI) / 180)]);

export const W = -11.5, N = -6.25, S = 6.61, S2 = 4.6, E = 6.9, STEP_AT = -1;
export const BACK = { a0: -0.6, a1: 6.4, b: -8 } as const, KITCHEN = { a1: 15.7, n: -7.2, s: -0.4 } as const;
export const BAY_W: readonly AB[] = [[W, -2.55], [-12.7, -1.6], [-12.7, 1.1], [W, 2.25]];
export const BAY_S: readonly AB[] = [[-6.35, S], [-6.35, 7.3], [-5.6, 7.45], [-4.35, 8.25], [-3.2, 8.25], [-1.95, 7.45], [-1.2, 7.3], [-1.2, S]];
export const TOWER = { c: [-12.47, 6.92] as AB, r: 2.02, top: 13.2, windows: [152, 237, 303], corners: [15, 45, 75, 105, 136, 168, 194, 221, 253, 270, 287, 319, 345] } as const;
export const TURRET = { c: [6.5, 4.25] as AB, r: 1.85, top: 9.3, windows: [156, 106], corners: [0, 30, 61, 91, 121, 141, 171, 195, 220, 245, 270, 300, 330] } as const;
export const WING = { a0: -1.6, a1: 6.65, b: 14, top: 5.92, bow: { a0: -0.35, a1: 4.25, out: 1.4, at: [-0.35, -0.08, 0.65, 0.92, 1.65, 1.91, 2.64, 2.91, 3.64, 4.25] } } as const;
export const BOW: readonly AB[] = (() => {
  const { a0, a1, out, at } = WING.bow, half = (a1 - a0) / 2, r = (half * half + out * out) / (2 * out), c: AB = [(a0 + a1) / 2, WING.b + out - r];
  return at.map((a): AB => [a, c[1] + Math.sqrt(r * r - (a - c[0]) ** 2)]);
})();
export const STACK = { a0: 5.85, a1: 6.95, b0: 10.45, b1: 11.7, top: 14.75 } as const, BREAST = { a1: 7.15, b0: 10.05, b1: 12.05, top: 7.5 } as const;
export const VERANDA = { floor: 1.12, r: 3.75, from: 178, to: 40, end: [9.35, KITCHEN.s] as AB, stairs: { b0: -0.38, b1: 1.3, a: 9.4, n: 7, tread: 0.33 } } as const;
export const verandaEdge = (d = 0, n = 9): AB[] => [
  ...ring(TURRET.c, VERANDA.r + d, Array.from({ length: n + 1 }, (_, i) => VERANDA.from + ((VERANDA.to - VERANDA.from) * i) / n)), [VERANDA.end[0] + d, VERANDA.end[1]],
];
export const PORCH = { floor: 1.05, a1: -9.4, b1: -3.1, crown: 4.45, spring: 3.38, w: { b: -4.55, r: 1.07 }, n: { a: -10.2, r: 0.62 }, steps: { n: 6, tread: 0.32, b0: -5.95, b1: -3 } } as const;
export const EAVES = 9.3;

export interface Side { F: Face; s(at: number): number }
export function side(l: AB, r: AB): Side {
  const da = r[0] - l[0], db = r[1] - l[1], n = Math.hypot(da, db);
  const F = GRID.wall(l, r, [(l[0] + r[0]) / 2 + (db / n) * 2, (l[1] + r[1]) / 2 - (da / n) * 2]);
  return { F, s: (at) => (Math.abs(da) > Math.abs(db) ? (at - l[0]) * Math.sign(da) : (at - l[1]) * Math.sign(db)) };
}

export interface Piece { outline: readonly AB[]; top: number }
const inset = (p: readonly AB[], c: AB, d: number): AB[] => p.map(([a, b]) => { const l = Math.hypot(a - c[0], b - c[1]); return [a + ((c[0] - a) * d) / l, b + ((c[1] - b) * d) / l]; });
export const PIECES: readonly Piece[] = [
  { outline: rect(STACK.a0, STACK.b0, STACK.a1, STACK.b1), top: STACK.top },
  { outline: ring(TOWER.c, TOWER.r, TOWER.corners), top: TOWER.top },
  { outline: ring(TURRET.c, TURRET.r, TURRET.corners), top: TURRET.top },
  { outline: rect(W, N, STEP_AT, S), top: EAVES },
  { outline: rect(STEP_AT - 0.6, N, E, S2), top: EAVES },
  { outline: rect(BACK.a0, BACK.b, BACK.a1, N + 0.6), top: EAVES },
  { outline: rect(E - 0.6, KITCHEN.n, KITCHEN.a1, KITCHEN.s), top: 8.9 },
  { outline: [[W + 0.6, BAY_W[0]![1]], ...BAY_W, [W + 0.6, BAY_W[3]![1]]], top: 8.52 },
  { outline: [[BAY_S[0]![0], S - 0.6], ...BAY_S, [BAY_S[7]![0], S - 0.6]], top: 8.52 },
  { outline: rect(BREAST.a1 - 1, BREAST.b0, BREAST.a1, BREAST.b1), top: BREAST.top },
  { outline: [[WING.a0, S - 0.5], [WING.a0, WING.b], ...BOW, [WING.a1, WING.b], [WING.a1, S2 - 0.5], [STEP_AT + 0.2, S2 - 0.5], [STEP_AT + 0.2, S - 0.5]], top: WING.top },
  { outline: [...inset(verandaEdge(0), TURRET.c, 0.15), [E - 0.3, KITCHEN.s], [E - 0.3, S2]], top: VERANDA.floor - 0.05 },
  ...Array.from({ length: VERANDA.stairs.n - 1 }, (_, i): Piece => { const { a, b0, b1, n, tread } = VERANDA.stairs; return { outline: rect(a - 0.8, b0, a + (i + 1) * tread - 0.03, b1), top: VERANDA.floor * (1 - (i + 1) / n) - 0.05 }; }),
  ...Array.from({ length: PORCH.steps.n - 1 }, (_, i): Piece => { const { b0, b1, n, tread } = PORCH.steps; return { outline: rect(W - 0.1 - (i + 1) * tread + 0.03, b0 + 0.05, W + 0.4, b1 - 0.05), top: PORCH.floor * (1 - (i + 1) / n) - 0.05 }; }),
];
export const PORCH_ROOM: { at: AB; clear: number; outline: readonly AB[] } = { at: [-10.5, -4.6], clear: PORCH.crown, outline: rect(W - 0.6, N - 0.6, PORCH.a1, PORCH.b1) };
export const local = (p: AB): LocalXZ => corner(p[0], p[1]);
