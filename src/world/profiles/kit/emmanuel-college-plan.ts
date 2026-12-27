import type { LocalXZ } from '../../appearance/profile.ts';
import { packGrid } from './pack-grid.ts';
import type { Face } from './stonework.ts';

export type AB = readonly [a: number, b: number];
const GRID = packGrid(15.9, [242.06494, -421.28679]);
export const { at: ab, corner } = GRID;
export const rect = (a0: number, b0: number, a1: number, b1: number): AB[] => [[a0, b0], [a1, b0], [a1, b1], [a0, b1]];

export interface Side { F: Face; s(at: number): number }
export function side(l: AB, r: AB): Side {
  const da = r[0] - l[0], db = r[1] - l[1], n = Math.hypot(da, db);
  const F = GRID.wall(l, r, [(l[0] + r[0]) / 2 + (db / n) * 2, (l[1] + r[1]) / 2 - (da / n) * 2]);
  return { F, s: (at) => (Math.abs(da) > Math.abs(db) ? (at - l[0]) * Math.sign(da) : (at - l[1]) * Math.sign(db)) };
}

export const TOP = 14.2, DECK = 13.35, THICK = 0.42;
export const CAP = 0.15;
export const MAIN = { a0: -10.1, a1: 5.6, b0: -29.55, b1: 23.05 } as const;
export const WING = { a1: 20.7, b0: 13.05, b1: 23.4, g0: 13.95, g1: 22.5, gable: 14.95, peak: 15.4 } as const;
export const WEST = { a: -12.85, b: -6, half: 3.6, low: { half: 3.85, top: 8.05 }, steps: [[3.6, 14.65], [2.4, 15], [1.1, 15.3]] } as const;
export const SOUTH = { b: 24, a: -1.05, half: 3.35, mid: { half: 3.58, top: 11.2, b: 23.87 }, low: { half: 3.8, top: 7.7, b: 23.74 }, steps: [[3.35, 15.55], [1.85, 15.9]], spur: { a0: -4.85, a1: -3.15, b: 24.36, top: 7.5 }, shoulder: { a0: -6.5, b: 23.38, top: 14.7 } } as const;
export const EAST = { a: 8.2, b: -6.12, half: 3.32, steps: [[3.32, 14.2], [2.7, 14.55], [0.98, 14.85]] } as const;
export const LOW = { a1: 8, b0: 9.6, top: 10.5 } as const;
export const BAY = { a0: 15.75, a1: 19.15, b: 10.55, top: 7.6, base: 1.7 } as const;
export const bayAt = (d: number, end: number = WING.b0): AB[] => [[20 + d, end], [BAY.a1 + d * 0.6, BAY.b - d], [BAY.a0 - d * 0.6, BAY.b - d], [14.75 - d, end]];
export const CLASP = [[12.95, 0.14], [10.6, 0.27], [4.3, 0.4]] as const;
export const CORNERS = { sw: { a: -9.05, b: 21.65 }, se: { a: 19.3, b: 22.45 }, ne: { b: 14.2 } } as const;
export const PIER = { b: 1.55, stages: [[6.6, 0.5, 0.32], [3.1, 0.88, 0.42]] } as const;

export const SOUTH_PORCH = { a: -1.05, b: 25.55, floor: 0.98, half: 1.45, inner: 1, spring: 2.25, apex: 4.3, body: 1.75, ends: 2.15, back: 25.3, top: 4.85, buttress: { in: 1.72, out: 2.6, b0: 24.75, b1: 25.68, top: 2.25, upper: { out: 2.48, top: 3.1 } } } as const;
export const WEST_PORCH = { b: -6, a: -14.35, floor: 0.45, half: 1.36, inner: 0.95, spring: 1.8, apex: 4.4, body: 2.5, top: 6.95 } as const;
const TREAD = 0.3;
export const STEPS = [1.25, 1.43, 1.68, 1.94, 2.2, 2.42].map((half, i) => ({ half, b: SOUTH_PORCH.b + 0.08 + (i + 1) * TREAD, y: SOUTH_PORCH.floor * (1 - (i + 1) / 7) }));
export const RAMP = { a0: -20, half: 1.12 } as const;
export const rampAt = (a: number): number => Math.max(0, Math.min(1, (a - RAMP.a0) / (WEST_PORCH.a - RAMP.a0))) * WEST_PORCH.floor;
export const BACK = { door: { b: 7.3, floor: 0.6, edge: 6.95, half: 0.95, tread: 0.3 }, low: { b: 11.1, floor: 0.12 } } as const;

export interface Piece { outline: readonly AB[]; top: number }
const P = SOUTH_PORCH, Q = WEST_PORCH, S = SOUTH, W = WEST, E = EAST, T = THICK;
const stepped = (steps: readonly (readonly [number, number])[], mid: number, at: (from: number, to: number) => AB[]): Piece[] =>
  steps.flatMap(([half, top], i): Piece[] => { const next = steps[i + 1]?.[0]; return next === undefined ? [{ outline: at(mid - half, mid + half), top }] : [{ outline: at(mid - half, mid - next), top }, { outline: at(mid + next, mid + half), top }]; });
const both = (c: number, x0: number, x1: number, at: (from: number, to: number) => AB[], top: number): Piece[] => [{ outline: at(c - x1, c - x0), top }, { outline: at(c + x0, c + x1), top }];
const pieces: Piece[] = [
  ...stepped(S.steps, S.a, (p, q) => rect(p, S.b - T, q, S.b)), ...both(S.a, S.half - T, S.half, (p, q) => rect(p, 21.6, q, S.b - T), S.steps[0][1]),
  ...stepped(W.steps, W.b, (p, q) => rect(W.a, p, W.a + T, q)), ...both(W.b, W.half - T, W.half, (p, q) => rect(W.a + T, p, -8.6, q), W.steps[0][1]),
  ...stepped([[E.steps[1][0], E.steps[1][1]], [E.steps[2][0], E.steps[2][1]]], E.b, (p, q) => rect(E.a - T, p, E.a, q)),
  ...[-1, 1].map((k): Piece => { const [p, q, r] = [E.b + k * E.half, E.b + k * (E.half - T), E.b + k * E.steps[1][0]]; return { outline: [[4.4, p], [E.a, p], [E.a, r], [E.a - T, r], [E.a - T, q], [4.4, q]], top: E.steps[0][1] }; }),
  { outline: rect(S.shoulder.a0, MAIN.b1 - T, S.a - S.half, S.shoulder.b), top: S.shoulder.top },
  { outline: rect(WING.a1 - T, WING.g0, WING.a1, WING.g1), top: WING.gable },
  { outline: rect(MAIN.a0, MAIN.b0, MAIN.a0 + T, W.b - W.half), top: TOP }, { outline: rect(MAIN.a0, W.b + W.half, MAIN.a0 + T, MAIN.b1), top: TOP },
  { outline: rect(MAIN.a0 + T, MAIN.b1 - T, S.shoulder.a0, MAIN.b1), top: TOP }, { outline: [[S.a + S.half, WING.b1 - T], [WING.a1 - T, WING.b1 - T], [WING.a1 - T, WING.g1], [WING.a1, WING.g1], [WING.a1, WING.b1], [S.a + S.half, WING.b1]], top: TOP },
  { outline: [[MAIN.a1, WING.b0], [WING.a1, WING.b0], [WING.a1, WING.g0], [WING.a1 - T, WING.g0], [WING.a1 - T, WING.b0 + T], [MAIN.a1, WING.b0 + T]], top: TOP }, { outline: rect(MAIN.a1 - T, E.b + E.half, MAIN.a1, WING.b0 + T), top: TOP },
  { outline: rect(MAIN.a1 - T, MAIN.b0, MAIN.a1, E.b - E.half), top: TOP }, { outline: rect(MAIN.a0 + T, MAIN.b0, MAIN.a1 - T, MAIN.b0 + T), top: TOP },
  { outline: rect(MAIN.a0 + 0.2, MAIN.b0 + 0.2, MAIN.a1 - 0.2, MAIN.b1 - 0.2), top: DECK }, { outline: rect(MAIN.a1 - 0.4, WING.b0 + 0.2, WING.a1 - 0.2, WING.b1 - 0.2), top: DECK },
  { outline: rect(W.a + 0.2, W.b - W.half + 0.2, MAIN.a0 + 0.5, W.b + W.half - 0.2), top: DECK }, { outline: rect(S.a - S.half + 0.2, MAIN.b1 - 0.5, S.a + S.half - 0.2, S.b - 0.2), top: DECK },
  { outline: rect(MAIN.a1 - 0.4, E.b - E.half + 0.2, E.a - 0.2, E.b + E.half - 0.2), top: DECK },
  { outline: rect(MAIN.a0 - CLASP[1][1], CORNERS.sw.b, CORNERS.sw.a, MAIN.b1 + CLASP[1][1]), top: CLASP[1][0] }, { outline: rect(CORNERS.se.a, CORNERS.se.b, WING.a1 + CLASP[1][1], WING.b1 + CLASP[1][1]), top: CLASP[1][0] },
  { outline: rect(WING.a1 - 0.9, WING.b0 - CLASP[1][1], WING.a1 + CLASP[1][1], CORNERS.ne.b), top: CLASP[1][0] },
  { outline: rect(W.a + 0.14, W.b - W.low.half, MAIN.a0 + 0.2, W.b + W.low.half), top: W.low.top }, { outline: rect(S.spur.a0, 23.2, S.spur.a1, S.spur.b), top: S.spur.top },
  { outline: rect(MAIN.a0 - PIER.stages[1][1], PIER.b - PIER.stages[1][2], MAIN.a0 + 0.2, PIER.b + PIER.stages[1][2]), top: PIER.stages[1][0] },
  { outline: rect(MAIN.a1 - 0.2, LOW.b0, LOW.a1, WING.b0 + 0.2), top: LOW.top }, { outline: rect(BAY.a0, BAY.b, BAY.a1, WING.b0 + 0.2), top: BAY.top },
  { outline: bayAt(0.24, WING.b0 + 0.2), top: BAY.base - 0.35 },
  ...[-1, 1].map((k): Piece => { const [i, m, e] = [P.a + k * (P.half + 0.02), P.a + k * P.body, P.a + k * P.ends]; return { outline: [[i, S.b - 0.3], [e, S.b - 0.3], [e, P.back], [m, P.back], [m, P.b], [i, P.b]], top: P.top }; }),
  ...both(P.a, P.buttress.in, P.buttress.out, (p, q) => rect(p, P.buttress.b0, q, P.buttress.b1), P.buttress.top),
  ...both(Q.b, Q.half + 0.02, Q.body, (p, q) => rect(Q.a, p, W.a + 0.3, q), Q.top),
  { outline: rect(P.a - P.half - 0.1, S.b - 0.3, P.a + P.half + 0.1, P.b), top: P.floor - 0.05 }, { outline: rect(Q.a, Q.b - Q.half - 0.1, W.a + 0.3, Q.b + Q.half + 0.1), top: Q.floor - 0.05 },
  ...STEPS.map(({ half, b, y }, i): Piece => ({ outline: rect(P.a - half + 0.06, P.b - 0.2 - i * 0.15, P.a + half - 0.06, b - 0.06), top: y - 0.05 })),
  ...Array.from({ length: 5 }, (_, i): Piece => { const l = (Q.a - RAMP.a0 - 0.7) / 5, a = Q.a - i * l; return { outline: rect(a - l, Q.b - RAMP.half + 0.05, i ? a : a + 0.2, Q.b + RAMP.half - 0.05), top: Math.max(0.06, rampAt(a - l) - 0.02) }; }),
  ...[0, 1, 2, 3].map((i): Piece => ({ outline: rect(MAIN.a1 - 0.08 - i * 0.1, BACK.door.b - BACK.door.half - i * 0.12 + 0.06, BACK.door.edge + i * BACK.door.tread - 0.06, BACK.door.b + BACK.door.half + i * 0.12 - 0.06), top: Math.max(0.1, BACK.door.floor * (1 - i / 4) - 0.05) })),
];
export const PIECES: readonly Piece[] = pieces.map((p) => (p.top > DECK + 0.5 ? { ...p, top: p.top - CAP } : p)).sort((p, q) => q.top - p.top);
export const local = (p: AB): LocalXZ => corner(p[0], p[1]);
