import type { LocalXZ } from '../../appearance/profile.ts';
import { packGrid } from './pack-grid.ts';
import type { Face } from './stonework.ts';

export type AB = readonly [a: number, b: number];
const GRID = packGrid(1.7, [536.0660579835111, -385.7489674231866]);
export const { at: ab, corner } = GRID;
export const rect = (a0: number, b0: number, a1: number, b1: number): AB[] => [[a0, b0], [a1, b0], [a1, b1], [a0, b1]];

export interface Side { F: Face; s(at: number): number }
export function side(l: AB, r: AB): Side {
  const da = r[0] - l[0], db = r[1] - l[1], n = Math.hypot(da, db);
  const F = GRID.wall(l, r, [(l[0] + r[0]) / 2 + (db / n) * 2, (l[1] + r[1]) / 2 - (da / n) * 2]);
  return { F, s: (at) => (Math.abs(da) > Math.abs(db) ? (at - l[0]) * Math.sign(da) : (at - l[1]) * Math.sign(db)) };
}

export const NAVE = { w: -11.55, e: 4.6, n: -24.15, s: 26, c: -3.5, ridge: 18.5, kink: { half: 4.5, y: 11.98 }, eaves: { half: 8.42, y: 9.42 }, top: 9.3 } as const;
export const roofAt = (d: number): number => { const { half, y } = NAVE.kink, e = NAVE.eaves; return d < half ? NAVE.ridge - (d * (NAVE.ridge - y)) / half : y - ((d - half) * (y - e.y)) / (e.half - half); };
export const FRONT = { w: -8.2, e: 1.2, foot: 13, peak: 19.85, recess: { half: 2.15, y0: 7.5, spring: 11.1, apex: 15, b: 25.72 } } as const;
export const NORTH = { foot: 9.75, kink: { half: 4.1, y: 12.5 }, peak: 18.95 } as const;
export const BAY = { w: -11.9, n: 20.2, s: 24.92, top: 9.5, c: 22.55, ridge: 14, gable: 14.4 } as const;
export const TOWER = { w: 0.25, e: 5.37, n: 20.43, s: 25.47, in: 0.22, low: 11.2, top: 22, eaves: 22.1 } as const;
export const SPIRE = { a: (TOWER.w + TOWER.e) / 2, b: (TOWER.n + TOWER.s) / 2, tip: 44.4 } as const;
export const spireAt = (y: number): number => 0.33 + 0.1018 * (SPIRE.tip - y);
export const PORCH = { b: 22.9, a: 6.05, floor: 1.28, half: 1.6, inner: 1.08, spring: 4.25, door: 4.7, void: 1.2, piers: { in: 1.62, out: 2.65, top: 6.3 }, foot: 6.35, peak: 8.75, land: 5.65 } as const;
export const STEPS = [1, 2, 3, 4, 5, 6, 7].map((i) => ({ y: PORCH.floor * (1 - i / 8), a: PORCH.land + 0.3 * i, half: i < 2 ? 1.5 : i < 6 ? 1.32 : i === 6 ? 1.75 : 1.95 }));
export const WEST = { b: 22.55, floor: 0.92, half: 0.72, spring: 4.2, apex: 6.05, land: -13.05, n: 19.66, s: 23.36, cheek: { a: -14.22, b: 24.72, back: -12.75, top: 0.86 } } as const;
export const WEST_STEPS = [1, 2, 3, 4, 5].map((i) => ({ y: WEST.floor * (1 - i / 6), a: WEST.land - 0.3 * i, s: i === 5 ? WEST.cheek.b : WEST.s }));
export const RANGE = { e: 16.06, n: -4.84, s: 8.01, top: 10.1, c: 1.59, ridge: 16, eave: 10, out: 0.32 } as const;
export const BLOCK = { e: 8.5, n: -14, top: 9.6 } as const;
export const LOW = { e: 20.9, n: -10.55, s: -4.9, top: 6.2 } as const;
export const SIDE = { w: -14.2, n: 0.35, s: 3, top: 2.35, c: 1.67, peak: 3.75, flat: { w: -13.7, n: -2.95, top: 2.6 } } as const;
export const GARAGE = { w: -19.35, e: -15.65, n: 12.9, s: 21.32, top: 2.7, peak: 4.15, wall: { n: 19.2, s: 19.6, top: 1.9 }, west: { w: -21.5, n: 20.85, s: 21.25, top: 1.7 } } as const;
export const RAMP = { w: 5.5, e: 7.35, n: -23.7, s: -16.4, top: 0.36 } as const;
export const rampAt = (b: number): number => Math.max(0, Math.min(1, (b - RAMP.n) / (RAMP.s - RAMP.n))) * RAMP.top;
export const MARY: AB = [-15.2, -17], BASIL: AB = [6.65, 15.6];
export const BED: readonly AB[] = [[6.6, 20.1], [7.3, 19.2], [7.7, 17.8], [7.72, 16.2], [7.38, 14.75]];
export const SOIL = 0.44;
export const KERB: readonly AB[] = [[-12.95, 24.95], [-12.7, 26.1], [-11.7, 27.15], [-10, 27.75], [-6, 28.15], [0, 28.25], [4.6, 28.05], [6.5, 27.4], [7.35, 26.3], [7.5, 25.05]];
export const BUTTRESSES = [16, 11.55, 7.3, 3.1, -1.45, -6.05, -10.2, -14.7, -19] as const;

const under = (y: number): number => Math.max(0.1, Math.floor((y - 0.02) * 10) / 10);
export interface Piece { outline: readonly AB[]; top: number }
const T = TOWER, P = PORCH, W = WEST, F = FRONT, N = NAVE, G = GARAGE;
const pieces: Piece[] = [
  { outline: rect(N.c - N.kink.half + 0.05, N.n, N.c + N.kink.half - 0.05, 25.4), top: 11.85 }, { outline: rect(N.w, N.n, N.e, 20.5), top: N.top },
  { outline: rect(F.w, 24.9, F.e, F.recess.b), top: F.foot }, { outline: rect(F.w, 24.9, F.e, N.s), top: F.recess.y0 },
  { outline: rect(F.w, 24.9, N.c - F.recess.half, N.s), top: F.foot }, { outline: rect(N.c + F.recess.half, 24.9, F.e, N.s), top: F.foot },
  { outline: rect(BAY.w, BAY.n, N.c - N.kink.half + 0.1, BAY.s), top: BAY.top },
  { outline: rect(T.w + T.in, T.n + T.in, P.door, T.s - T.in), top: T.top }, { outline: rect(T.w, T.n, P.door, T.s), top: T.low },
  { outline: rect(P.door - 0.1, T.n, T.e, P.b - P.void), top: T.low }, { outline: rect(P.door - 0.1, P.b + P.void, T.e, T.s), top: T.low },
  ...[-1, 1].map((k): Piece => ({ outline: rect(T.e - 0.1, Math.min(P.b + k * P.piers.in, P.b + k * P.piers.out), P.a, Math.max(P.b + k * P.piers.in, P.b + k * P.piers.out)), top: P.piers.top })),
  { outline: rect(N.e - 0.1, RANGE.n, RANGE.e, RANGE.s), top: RANGE.top }, { outline: rect(N.e - 0.1, BLOCK.n, BLOCK.e, RANGE.n + 0.1), top: BLOCK.top }, { outline: rect(BLOCK.e - 0.1, LOW.n, LOW.e, LOW.s), top: LOW.top },
  { outline: rect(SIDE.w, SIDE.n, N.w + 0.1, SIDE.s), top: SIDE.top }, { outline: rect(SIDE.flat.w, SIDE.flat.n, N.w + 0.1, SIDE.n + 0.1), top: SIDE.flat.top },
  { outline: rect(G.w, G.n, G.e, G.s), top: G.top }, { outline: rect(G.e - 0.1, G.wall.n, N.w + 0.1, G.wall.s), top: G.wall.top }, { outline: rect(G.west.w, G.west.n, G.w + 0.1, G.west.s), top: G.west.top },
  { outline: rect(P.door - 0.1, P.b - P.piers.in - 0.05, P.land - 0.06, P.b + P.piers.in + 0.05), top: under(P.floor) },
  ...STEPS.map(({ y, a, half }): Piece => ({ outline: rect(P.door + 0.05, P.b - half + 0.06, a - 0.06, P.b + half - 0.06), top: under(y) })),
  { outline: rect(W.land + 0.06, W.n + 0.06, BAY.w + 0.1, W.s), top: under(W.floor) }, { outline: rect(W.cheek.a + 0.06, W.s, W.cheek.back, W.cheek.b - 0.06), top: under(W.cheek.top) },
  ...WEST_STEPS.map(({ y, a, s }): Piece => ({ outline: rect(a + 0.06, W.n + 0.06, BAY.w, s - 0.06), top: under(y) })),
  ...[0.1, 0.2, 0.3].map((top): Piece => ({ outline: rect(N.e - 0.05, RAMP.n + ((top + 0.02) / RAMP.top) * (RAMP.s - RAMP.n), RAMP.e - 0.2, BLOCK.n + 0.05), top })),
  { outline: rect(MARY[0] - 0.42, MARY[1] - 0.42, MARY[0] + 0.42, MARY[1] + 0.42), top: 0.5 },
  { outline: [[-11.8, 24.95], ...KERB.map(([a, b]): AB => [a, b]), [5.3, 25.05]], top: 0.1 },
  { outline: [[N.e - 0.05, 20.05], ...BED.map(([a, b]): AB => [a - 0.1, b]), [7.28, 14.6], [7.25, 8.1], [N.e - 0.05, 8.1]], top: under(SOIL) },
  { outline: rect(7.1, 7.9, 15.4, 11.7), top: 0.1 },
];
export const PIECES: readonly Piece[] = [...pieces].sort((p, q) => q.top - p.top);
export const local = (p: AB): LocalXZ => corner(p[0], p[1]);
