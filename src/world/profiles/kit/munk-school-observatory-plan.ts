import type { LocalXZ } from '../../appearance/profile.ts';
import { packGrid } from './pack-grid.ts';
import { rotatedPlan } from './rotated-plan.ts';
import type { Face } from './stonework.ts';

export type AB = readonly [a: number, b: number];
export const DEG = 15.5, CENTRE: LocalXZ = [-229.43817, -507.89135];
const GRID = packGrid(DEG, CENTRE);
export const { at: ab, corner } = GRID;
const turn = (Math.PI / 180) * DEG, C = Math.cos(turn), S = Math.sin(turn);
export const exact = (a: number, b: number): LocalXZ => [a * C + b * S, b * C - a * S];
export const rect = (a0: number, b0: number, a1: number, b1: number): AB[] => [[a0, b0], [a1, b0], [a1, b1], [a0, b1]];
export const ring = (c: AB, r: number, n: number, from = 0): AB[] => Array.from({ length: n }, (_, i) => { const t = ((from + (360 * i) / n) * Math.PI) / 180; return [c[0] + r * Math.sin(t), c[1] - r * Math.cos(t)]; });

export const MAIN = { w: -14.45, e: 12.7, n: -7.95, s: 10.5, top: 10.05, eave: 10.4, over: 0.6 } as const;
export const RIDGE = { y: 15.4, b: 1.28, w: -5.9, e: 3.5 } as const;
export const BAY = { a: -1.6, half: 2.95, b: -8.4, back: -5.1, top: 12.1, apex: 13.6 } as const;
export const PORTAL = { half: 1.6, back: -7.5, head: 5.7, spring: 4.13, sill: 2 } as const;
export const TOWER = { c: [13.55, 1.9] as AB, r: 3.62, ring: 16.05, drum: 3.02, deck: 18.1 } as const;
export const HOUSE = { a0: 6.7, a1: 11, b0: -0.2, b1: 3.4, top: 14.5 } as const;
export const STACK = { a0: 6.5, a1: 8.3, b0: -0.75, b1: 0.4, top: 15.9 } as const;
export const REAR_STACK = { a0: 0.6, a1: 1.75, b0: 5.9, b1: 7.5, top: 16 } as const;

export const COURT = { floor: 0.5, a0: -14.2, a1: 12.6, b: -14.95, wall: { b0: -15.55, b1: -15, w: -15.7, e: 14.4, top: 0.95 }, path: { a0: -3.4, a1: 0.2 } } as const;
export const LOWER = { n: 3, tread: 0.32 } as const;
export const STAIR = { half: 1.75, n: 9, tread: 0.3, landing: -8.95 } as const;
export interface Tread { a0: number; a1: number; b0: number; b1: number; top: number }
export const LOWER_TREADS: readonly Tread[] = [1, 2].map((k) => ({ a0: COURT.path.a0, a1: COURT.path.a1, b0: COURT.b - k * LOWER.tread, b1: COURT.b + 0.1, top: COURT.floor * (1 - k / LOWER.n) }));
export const TREADS: readonly Tread[] = Array.from({ length: STAIR.n - 1 }, (_, i) => ({
  a0: BAY.a - STAIR.half, a1: BAY.a + STAIR.half, b0: STAIR.landing - (i + 1) * STAIR.tread, b1: STAIR.landing + 0.15 - i * STAIR.tread,
  top: PORTAL.sill - ((i + 1) * (PORTAL.sill - COURT.floor)) / STAIR.n,
}));
export const SIGNS: readonly { from: AB; to: AB }[] = [{ from: [12.2, -17.7], to: [15.5, -17.7] }, { from: [17.9, -17.4], to: [17.9, -14.1] }];

const down = (a: number, ...bs: number[]): AB[] => bs.map((b): AB => [a, b]), along = (b: number, ...as: number[]): AB[] => as.map((a): AB => [a, b]);
export const FENCE = {
  runs: [
    along(-20, -17.2, -14.45, -11.65, -8.8, -5.95, -3.1), along(-20.1, 0.15, 2.95, 5.7, 8.45, 11.2, 14, 16.8),
    [[16.8, -20.1], [19.5, -18.07]], down(19.5, ...Array.from({ length: 8 }, (_, i) => -18.07 + (i * 18.37) / 7), 2.95, 5.5, 8.25),
  ] as readonly (readonly AB[])[],
  low: down(19.5, 8.25, 11.1), corner: [19.6, -20.5] as AB, post: 0.17, kerb: 0.1,
} as const;
export const strip = (run: readonly AB[], h: number, end = 0): AB[] => {
  const p = run[0]!, q = run.at(-1)!, l = Math.hypot(q[0] - p[0], q[1] - p[1]), u = (q[0] - p[0]) / l, v = (q[1] - p[1]) / l, at = (r: AB, e: number, k: number): AB => [r[0] + u * e - v * k, r[1] + v * e + u * k];
  return [at(p, -end, -h), at(q, end, -h), at(q, end, h), at(p, -end, h)];
};

export interface Side { F: Face; s(at: number): number }
export function side(l: AB, r: AB): Side {
  const da = r[0] - l[0], db = r[1] - l[1], n = Math.hypot(da, db);
  const F = GRID.wall(l, r, [(l[0] + r[0]) / 2 + (db / n) * 2, (l[1] + r[1]) / 2 - (da / n) * 2]);
  return { F, s: (at) => (Math.abs(da) > Math.abs(db) ? (at - l[0]) * Math.sign(da) : (at - l[1]) * Math.sign(db)) };
}

export interface Piece { outline: readonly AB[]; top: number }
const M = MAIN, B = BAY, W = COURT.wall, IN = 0.06;
const under = (y: number): number => Math.floor((y - 0.03) * 10) / 10;
export const PIECES: readonly Piece[] = [
  { outline: ring(TOWER.c, TOWER.r - 0.12, 16, 11.25), top: 16 },
  { outline: rect(HOUSE.a0, HOUSE.b0, HOUSE.a1, HOUSE.b1), top: HOUSE.top },
  { outline: rect(B.a - B.half, B.b, B.a + B.half, B.back), top: B.top },
  { outline: rect(M.w, M.n, M.e, M.s), top: M.top },
  { outline: rect(B.a - STAIR.half + IN, STAIR.landing + IN, B.a + STAIR.half - IN, B.b + 0.02), top: under(PORTAL.sill) },
  ...TREADS.map((t): Piece => ({ outline: rect(t.a0 + IN, t.b0 + IN, t.a1 - IN, B.b + 0.02), top: under(t.top) })),
  { outline: rect(COURT.a0 + IN, COURT.b + IN, COURT.a1 - IN, M.n + 0.02), top: under(COURT.floor) },
  ...LOWER_TREADS.map((t): Piece => ({ outline: rect(t.a0 + IN, t.b0 + IN, t.a1 - IN, COURT.b + 0.5), top: under(t.top) })),
  { outline: rect(W.w + 0.15, W.b0 + 0.12, COURT.path.a0 - 0.2, W.b1 - 0.1), top: 0.8 }, { outline: rect(COURT.path.a1 + 0.2, W.b0 + 0.12, W.e - 0.15, W.b1 - 0.1), top: 0.8 },
  { outline: [[11.6, -18.4], [18.6, -18.4], [18.6, -13.4], [17.2, -13.4], [17.2, -17], [11.6, -17]], top: 0.1 },
  ...[...FENCE.runs, FENCE.low].map((run): Piece => ({ outline: strip(run, 0.14), top: FENCE.kerb })),
];
