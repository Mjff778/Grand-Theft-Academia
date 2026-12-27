import type { LocalXZ } from '../../appearance/profile.ts';
import { packGrid } from './pack-grid.ts';

export type AB = readonly [a: number, b: number];
const GRID = packGrid(16.2, [-397.5102088518283, 256.2265880088343]);
export const { at: ab } = GRID;
export const corner = ([a, b]: AB): LocalXZ => GRID.corner(a, b);
export const rect = (a0: number, b0: number, a1: number, b1: number): AB[] => [[a0, b0], [a1, b0], [a1, b1], [a0, b1]];

export const BASE = 0.72, PAIR = 4.05, STOREY = 4.16, STONE_H = 0.2, PAIR_H = 0.8, HEAD = 2.08, THIN = 12.4, COPE = 13.12, TOP = 13.3, DECK = 12.9;
export const LEDGE = 9.12, LEDGE_DECK = 8.6;
export const BACK = 0.24;

export interface Front { at(u: number, out?: number): AB; cut(u0: number, u1: number, out?: number): AB[]; length: number }
export function straight(p: AB, q: AB): Front {
  const length = Math.hypot(q[0] - p[0], q[1] - p[1]), d = [(q[0] - p[0]) / length, (q[1] - p[1]) / length] as const;
  const at = (u: number, out = 0): AB => [p[0] + d[0] * u - d[1] * out, p[1] + d[1] * u + d[0] * out];
  return { at, length, cut: (u0, u1, out = 0) => [at(u0, out), at(u1, out)] };
}
export const CURVE = { a: 8.75, b: 3.58, r: 20.72, low: 21.65 } as const;
const KNOTS = [0, 4, 8.9, 13.8, 16.4, 18.95, 23.45, 27.95, 31.3, 34.3, 39.4, 42.2, 47.1, 49.8, 55, 57, 59.05];
export function arc(r: number): Front {
  const at = (u: number, out = 0): AB => { const t = (u * Math.PI) / 180; return [CURVE.a - (r + out) * Math.cos(t), CURVE.b + (r + out) * Math.sin(t)]; };
  return { at, length: 59.05, cut: (u0, u1, out = 0) => [u0, ...KNOTS.filter((k) => k > u0 + 0.4 && k < u1 - 0.4), u1].map((u) => at(u, out)) };
}
export const UPPER = arc(CURVE.r), LOWER = arc(CURVE.low);

export const TIP = UPPER.at(59.05), SE: AB = [6.5, 12.55], W_WALL = CURVE.a - CURVE.r, TAN = 6.5, S_WALL = 2.7, E_WALL = 16.6, E_BACK = 14.9, JOG = -4.7, N_WALL = -10.75, N_WEST = -9.65, N_JOG = 5.2;
export const CHAMFER = [[-7.62, N_WEST], [W_WALL, -5.8]] as const;
export const SOUTH_EAST = straight(TIP, SE), EAST_DEEP = straight(SE, [TAN, S_WALL]), WING_S = straight([TAN, S_WALL], [E_WALL, S_WALL]), WING_E = straight([E_WALL, S_WALL], [E_WALL, JOG]);
export const WING_JOG = straight([E_WALL, JOG], [E_BACK, JOG]), WING_BACK = straight([E_BACK, JOG], [E_BACK, N_WALL]), NORTH = straight([E_BACK, N_WALL], [N_JOG, N_WALL]), NORTH_JOG = straight([N_JOG, N_WALL], [N_JOG, N_WEST]);
export const NORTH_W = straight([N_JOG, N_WEST], CHAMFER[0]), CUT = straight(CHAMFER[0], CHAMFER[1]), WEST = straight(CHAMFER[1], [W_WALL, CURVE.b]);

export const DRUM = { a: 5.3, b: 7.7, r: 3.05, band: 3.18 } as const, BAY = { a: 12, b: 1.75, r: 3.05, band: 3.18, foot: 2.25, y0: 3.96, y1: 8.97 } as const;
export const ring = (c: { a: number; b: number }, r: number, degrees: readonly number[]): AB[] => degrees.map((d) => [c.a + r * Math.cos((d * Math.PI) / 180), c.b + r * Math.sin((d * Math.PI) / 180)]);
export const every = (from: number, to: number, n: number): number[] => Array.from({ length: n + 1 }, (_, i) => from + ((to - from) * i) / n);

export const LOW_W = -13.3, WEST_LOW = straight([LOW_W, -10.86], [LOW_W, 9.96]), WING_END = 4.5, PIERS = [[5.35, 6.05], [9.24, 9.96]] as const, PIER_DEEP = 0.62, OPENING = [-8.5, -6.4] as const, SCREEN_N = -10.86, TERRACE = 4.4;
export const w = (b: number): number => b + 10.86, W = (b: number): number => b + 5.8;
export const ALCOVE = { u0: 7.7, u1: 15.7, back: -9.75, top: 8.05 } as const;
export const SKIN = { u0: 32.8, u1: 55.1, slot0: 31.2, slot1: 56.9 } as const, TALL = { u0: 18.95, u1: 27.95, out: 0.72 } as const;
export const BOX: readonly AB[] = [[-11.35, -9.05], [-8.2, -9.05], [-11.35, -6.2]], BOX_TOP = 12.05;
export const NICHE = { b0: -1.7, b1: -3.9, back: 15.35, top: PAIR } as const;

function setBack(points: readonly AB[], d: number): AB[] {
  return points.map((p, i): AB => {
    const o = points[(i + points.length - 1) % points.length]!, q = points[(i + 1) % points.length]!;
    const l0 = Math.hypot(p[0] - o[0], p[1] - o[1]), l1 = Math.hypot(q[0] - p[0], q[1] - p[1]), e = [(p[0] - o[0]) / l0, (p[1] - o[1]) / l0] as const, f = [(q[0] - p[0]) / l1, (q[1] - p[1]) / l1] as const;
    const k = d / (1 + e[0] * f[0] + e[1] * f[1]);
    return [p[0] + (e[1] + f[1]) * k, p[1] - (e[0] + f[0]) * k];
  });
}
const OUTER: readonly AB[] = [...UPPER.cut(0, 59.05), SE, [TAN, S_WALL], [E_WALL, S_WALL], [E_WALL, JOG], [E_BACK, JOG], [E_BACK, N_WALL], [N_JOG, N_WALL], [N_JOG, N_WEST], ...CHAMFER];

export interface Piece { outline: readonly AB[]; top: number }
const alcoveB = (u: number, side: number): number => UPPER.at(u)[1] + side * BACK;
export const PIECES: readonly Piece[] = [
  { outline: ring(DRUM, 2.76, every(0, 337.5, 15)), top: 13.6 },
  { outline: [[ALCOVE.back, alcoveB(ALCOVE.u0, -1)], [ALCOVE.back, alcoveB(ALCOVE.u1, 1)], ...[ALCOVE.u1 + 0.68, 12.2, ALCOVE.u0 - 0.68].map((u) => UPPER.at(u, 0.13 - BACK))], top: DECK + 0.02 },
  { outline: rect(NICHE.back, NICHE.b1 - BACK, E_WALL + 0.13 - BACK, NICHE.b0 + BACK), top: DECK + 0.01 },
  { outline: setBack(OUTER, BACK), top: DECK },
  { outline: BOX, top: BOX_TOP - 0.15 },
  { outline: ring(BAY, 2.0, every(10, 170, 8)), top: BAY.y1 - 0.2 },
  { outline: [...LOWER.cut(SKIN.u0 + 0.7, SKIN.u1 - 0.7, -BACK), ...LOWER.cut(SKIN.u0 + 0.7, SKIN.u1 - 0.7, -1.4).reverse()], top: LEDGE_DECK },
  { outline: rect(LOW_W + BACK, -5.7, W_WALL + 0.5, WING_END - BACK), top: LEDGE_DECK },
  { outline: [[LOW_W + BACK, SCREEN_N + BACK], [-7.5, SCREEN_N + BACK], [-7.5, N_WEST + 0.5], [W_WALL + 0.5, -5.6], [LOW_W + BACK, -5.6]], top: TERRACE },
  { outline: [[-13.82, 9.2], [-13.25, 9.2], [-13.25, 9.29], [-12.73, 9.29], [-12.73, 9.91], [-13.25, 9.91], [-13.25, 9.6], [-13.82, 9.6]], top: PAIR - 0.05 },
];
export const LIFTED = [{ at: [-10.6, 7.8], clear: ALCOVE.top }, { at: [15.8, -2.8], clear: NICHE.top }] as const;
