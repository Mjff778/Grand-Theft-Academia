import type { LocalXZ } from '../../appearance/profile.ts';
import { packGrid } from './pack-grid.ts';

export type AB = readonly [a: number, b: number];
const GRID = packGrid(15.5, [-327.0584913, 312.55457254]);
export const { at: ab, corner: packed, wall } = GRID;
export const corner = ([a, b]: AB): LocalXZ => GRID.corner(a, b);
export const rect = (a0: number, b0: number, a1: number, b1: number): AB[] => [[a0, b0], [a1, b0], [a1, b1], [a0, b1]];

export const DECK = 14.3, TALL = 15.6, COPING = 15.76, PLAIN = 14.8, PLAIN_COPING = 15.02;

const U: AB = [0.2008, 0.9796], N0: AB = [-13.09, -8.92];
export const crescent = (s: number, out = 0): AB => [N0[0] + U[0] * s - U[1] * out, N0[1] + U[1] * s + U[0] * out];
const BLOCK = 6.35, FAR_BLOCK = 18.4, STEP = 0.85, LENGTH = 24.59;
export const SOUTH = 15.55, BAY = { a0: -3.5, a1: 2.75, b: 16.32 } as const, EAST = 13.75, NORTH_E = -10.3, NORTH_W = -9.58;
export const SEAM = 6.1;
const Q = crescent(LENGTH, -0.95);
export const PATH: readonly AB[] = [
  crescent(-1, -5.65), crescent(-1, -0.95), crescent(0, -0.95), crescent(0), crescent(BLOCK), crescent(BLOCK, -STEP), crescent(FAR_BLOCK, -STEP), crescent(FAR_BLOCK), crescent(LENGTH), Q, [Q[0] + 0.08, SOUTH],
  [BAY.a0, SOUTH], [BAY.a0, BAY.b], [BAY.a1, BAY.b], [BAY.a1, SOUTH], [SEAM, SOUTH],
];

export interface Line { length: number;  knots: readonly number[]; at(u: number, out?: number): LocalXZ; cut(u0: number, u1: number, out?: number): LocalXZ[] }
export function line(points: readonly LocalXZ[]): Line {
  const s = [0]; for (let i = 1; i < points.length; i++) s.push(s[i - 1]! + Math.hypot(points[i]![0] - points[i - 1]![0], points[i]![1] - points[i - 1]![1]));
  const dir = (i: number): LocalXZ => { const p = points[i]!, q = points[i + 1]!, l = s[i + 1]! - s[i]!; return [(q[0] - p[0]) / l, (q[1] - p[1]) / l]; };
  const at = (u: number, out = 0): LocalXZ => {
    let i = s.findIndex((v) => v > u + 1e-6) - 1; if (i < 0) i = u < 0 ? 0 : points.length - 2;
    const d = dir(i), p = points[i]!, t = u - s[i]!, j = Math.abs(t) < 1e-5 && i > 0 ? i - 1 : i, e = dir(j), k = out / (1 + d[0] * e[0] + d[1] * e[1]);
    return [p[0] + d[0] * t - (d[1] + e[1]) * k, p[1] + d[1] * t + (d[0] + e[0]) * k];
  };
  const cut = (u0: number, u1: number, out = 0): LocalXZ[] => [u0, ...s.filter((k) => k > u0 + 0.02 && k < u1 - 0.02), u1].map((u) => at(u, out));
  return { length: s[s.length - 1]!, knots: s, at, cut };
}
export const FRONT: Line = line(PATH.map(corner));

export const DOCK = { near: 3.5, far: 13, top: 1.2 } as const;
const NL = Math.hypot(EAST + 7.62, NORTH_W - NORTH_E), NU: AB = [-(EAST + 7.62) / NL, (NORTH_W - NORTH_E) / NL];
export const yard = (s: number, t = 0): AB => [EAST + NU[0] * s + NU[1] * t * -1, NORTH_E + NU[1] * s + NU[0] * t];
export const YARD_LENGTH = NL;
export const DOCK_PLAN: readonly AB[] = [yard(DOCK.near, 0.05), yard(DOCK.near + 0.15, 2.3), yard(DOCK.far - 0.2, 3.75), yard(DOCK.far, 0.05)];

export const HOUSE = { a0: -1.3, b0: -6.0, a1: 4.1, b1: -2.8, top: 17.3 } as const;
export const LANE_CUT = -4.75, YARD_CUTS = [7, 11.8, 13.2, 15.2] as const;

export interface Piece { outline: readonly AB[]; top: number }
const T = 0.35, inner: AB[] = [...PATH].reverse().map((p, i, all): AB => {
  const prev = all[i - 1], next = all[i + 1], d = (q: AB, r: AB): AB => { const l = Math.hypot(r[0] - q[0], r[1] - q[1]); return [(r[0] - q[0]) / l, (r[1] - q[1]) / l]; };
  const e = prev ? d(prev, p) : d(p, next!), f = next ? d(p, next) : e, k = 0.4 / (1 + e[0] * f[0] + e[1] * f[1]);
  return [p[0] + -(e[1] + f[1]) * k, p[1] + (e[0] + f[0]) * k];
});
const strip = (s0: number, s1: number, t = T): AB[] => [yard(s0, -t), yard(s0), yard(s1), yard(s1, -t)];
export const PIECES: readonly Piece[] = [
  { outline: rect(HOUSE.a0, HOUSE.b0, HOUSE.a1, HOUSE.b1), top: HOUSE.top },
  { outline: [...PATH, ...inner.slice(0, -1), crescent(-0.6, -5.25), crescent(0.6, -5.25), crescent(0.6, -5.65)], top: TALL },
  { outline: rect(SEAM, SOUTH - T, EAST, SOUTH), top: PLAIN },
  { outline: rect(EAST - T, LANE_CUT, EAST, SOUTH - T), top: PLAIN },
  { outline: [[EAST - T, NORTH_E + 0.012], [EAST, NORTH_E], [EAST, LANE_CUT], [EAST - T, LANE_CUT]], top: PLAIN },
  ...([[T, YARD_CUTS[0]], [YARD_CUTS[0], YARD_CUTS[1]], [YARD_CUTS[1], YARD_CUTS[2]], [YARD_CUTS[2], YARD_CUTS[3]], [YARD_CUTS[3], YARD_LENGTH]] as const).map(([s0, s1]) => ({ outline: strip(s0, s1, s1 - s0 < 3 ? 0.45 : T), top: PLAIN })),
  { outline: [...PATH, [EAST, SOUTH], [EAST, NORTH_E], yard(YARD_LENGTH), crescent(0.6, -5.65)], top: DECK },
  { outline: DOCK_PLAN, top: DOCK.top },
];
