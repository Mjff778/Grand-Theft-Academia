import { rect, ring, type AB, type Piece, type Side } from './newman-centre-plan.ts';
import { packGrid } from './pack-grid.ts';

const GRID = packGrid(16.5, [-284.35, -444.7]);
export const { at: ab, corner } = GRID;

export const W = -7.43, N = -7.4, S = 6, E = { low: 5, north: 5.3, south: 6.3 } as const, STEP_AT = -1.2, REAR_N = -5;
export const EAVES = 6.95;
export const JETTY = { a: -8.15, b0: -7.05, b1: 2.39, y: 4.22 } as const;
export const BAY: readonly AB[] = [[W, -2.75], [-7.92, -2.17], [-7.92, 0.96], [W, 1.54]];
export const WING = { a0: -2.08, a1: 2.8, b: 7.56 } as const, LOGGIA = { a1: 6.75, b: 7.9, floor: 4.5 } as const, BACK = { a1: 10.8, b0: -6.9, b1: 0.2, eave: 6.3 } as const;
export const ROUND = { c: [-6.25, 7.85] as AB, r: 2.05, corners: [334, 321, 298, 276, 253, 231, 208, 186, 163, 141], end: [WING.a0, 7.5] as AB, base: 1.5, eave: 3.62 } as const;
export const roundWall = (d = 0): AB[] => ring(ROUND.c, ROUND.r + d, ROUND.corners);
export const GLAZED = { a0: -0.85, a1: 2.9, b: 8.75, base: 1.45, eave: 3.5 } as const;
export const FENCE = { a: -14.95, half: 0.15, runs: [[-7.6, -4.98], [-2.98, 8.7]], posts: [-4.98, -2.98, 3, 5.9, 8.7] } as const, SIGN_AT = { a: -14.63, b0: -2.33, b1: -1.27 } as const;
export const PORCH = { b: -4.81, r: 0.91, floor: 0.64, spring: 2.68, clear: 3.78, b0: -6.2, b1: -3.55, a1: -5.6, steps: { n: 3, tread: 0.36, b0: -5.88, b1: -3.74 } } as const;

export function side(l: AB, r: AB): Side {
  const da = r[0] - l[0], db = r[1] - l[1], n = Math.hypot(da, db);
  const F = GRID.wall(l, r, [(l[0] + r[0]) / 2 + (db / n) * 2, (l[1] + r[1]) / 2 - (da / n) * 2]);
  return { F, s: (at) => (Math.abs(da) > Math.abs(db) ? (at - l[0]) * Math.sign(da) : (at - l[1]) * Math.sign(db)) };
}

export const PIECES: readonly Piece[] = [
  { outline: rect(W, N, 2.4, S), top: EAVES },
  { outline: rect(1.8, REAR_N, E.north, S), top: EAVES },
  { outline: rect(E.north - 0.6, STEP_AT, E.south, S), top: EAVES },
  { outline: rect(WING.a0, S - 0.6, WING.a1, WING.b), top: EAVES - 0.1 },
  { outline: rect(E.north - 0.6, BACK.b0, BACK.a1, BACK.b1), top: BACK.eave },
  { outline: rect(1.8, N, E.low, REAR_N + 0.6), top: 4.4 },
  { outline: rect(WING.a1 - 0.6, S - 0.6, LOGGIA.a1, LOGGIA.b), top: LOGGIA.floor },
  { outline: [[W + 0.6, BAY[0]![1]], ...BAY, [W + 0.6, BAY[3]![1]]], top: JETTY.y },
  { outline: [[-7, S - 0.6], ...roundWall(), ROUND.end, [ROUND.end[0], S - 0.6]], top: ROUND.eave },
  { outline: rect(GLAZED.a0, WING.b - 0.6, GLAZED.a1, GLAZED.b), top: GLAZED.eave - 0.1 },
  ...Array.from({ length: PORCH.steps.n - 1 }, (_, i): Piece => { const { b0, b1, n, tread } = PORCH.steps; return { outline: rect(W - 0.2 - (i + 1) * tread + 0.09, b0 + 0.09, W + 0.4, b1 - 0.09), top: PORCH.floor * (1 - (i + 1) / n) - 0.05 }; }),
  ...FENCE.runs.map(([b0, b1]): Piece => ({ outline: rect(FENCE.a - FENCE.half, b0, FENCE.a + FENCE.half, b1), top: 0.1 })),
];
export const PORCH_ROOM: { at: AB; clear: number; outline: readonly AB[] } = { at: [-6.5, PORCH.b], clear: PORCH.clear, outline: rect(W - 0.3, PORCH.b0, PORCH.a1, PORCH.b1) };
export { rect, ring, type AB, type Side };
