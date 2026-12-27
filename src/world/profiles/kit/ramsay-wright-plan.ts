import type { LocalXZ } from '../../appearance/profile.ts';
import { packGrid } from './pack-grid.ts';

export type AB = readonly [a: number, b: number];
const GRID = packGrid(16.6, [-266.00675769208715, -34.66108512385641]);
export const { at: ab, wall } = GRID;
export const corner = ([a, b]: AB): LocalXZ => GRID.corner(a, b);
export const rect = (a0: number, b0: number, a1: number, b1: number): AB[] => [[a0, b0], [a1, b0], [a1, b1], [a0, b1]];

export const FLOOR = 1.4, UNDER = 9.2, TOP = 27.2, EAVES = 30.3, ATTIC = 30.9, PENT = 34.7;
export const FINS = 22.95, FINS_TOP = 24.95;
export const MODULE = 1.524, STOREY = 3.861, SILL = 11.45;

export const SLAB = { a0: -38.7, b0: -3.3, a1: 50.9, b1: 17.5 } as const;
export const WEST = { a0: -58.7, b0: -15.1, a1: -38.7, b1: 22.6 } as const;
export const JOINT = -8.2, SOUTH = -5.44;
export const NORTH_0 = (SLAB.a0 + SLAB.a1) / 2 - 28.5 * MODULE, SOUTH_0 = (SOUTH + SLAB.a1) / 2 - 17.5 * MODULE, HURON_0 = (WEST.b0 + WEST.b1) / 2 - 11.5 * MODULE;
export const RECESS = { a0: -37.2, a1: NORTH_0 + 9.5 * MODULE, b: -1.3 } as const;
export const SCREEN_E = { a0: 53.65, b0: 5.1, a1: 54, b1: 9.2, top: 26.4 } as const;
export const SCREEN_N = { a0: -50.5, b0: -17.9, a1: -46.8, b1: -17.55, top: 27.5 } as const;

function arc(p: AB, q: AB, r: AB, n: number): AB[] {
  const d = 2 * (p[0] * (q[1] - r[1]) + q[0] * (r[1] - p[1]) + r[0] * (p[1] - q[1])), s = [p, q, r].map(([x, y]) => x * x + y * y) as [number, number, number];
  const c: AB = [(s[0] * (q[1] - r[1]) + s[1] * (r[1] - p[1]) + s[2] * (p[1] - q[1])) / d, (s[0] * (r[0] - q[0]) + s[1] * (p[0] - r[0]) + s[2] * (q[0] - p[0])) / d];
  const R = Math.hypot(p[0] - c[0], p[1] - c[1]), from = Math.atan2(p[1] - c[1], p[0] - c[0]);
  let turn = Math.atan2(r[1] - c[1], r[0] - c[0]) - from;
  if (turn > Math.PI) turn -= 2 * Math.PI; else if (turn < -Math.PI) turn += 2 * Math.PI;
  return Array.from({ length: n + 1 }, (_, i): AB => (i === 0 ? p : i === n ? r : [c[0] + R * Math.cos(from + (turn * i) / n), c[1] + R * Math.sin(from + (turn * i) / n)]));
}
export const WING_TOP = 6, NORTH_ARC = arc([31.5, -40.5], [39.2, -39.2], [47.1, -36.2], 6), SOUTH_ARC = arc([47.1, -16.2], [40, -13.5], [28.3, -11.4], 7);
export const WING: readonly AB[] = [[15.4, -42.2], [31.5, -42.2], ...NORTH_ARC, [46, -25.8], ...SOUTH_ARC, [28.3, -10.9], [14.9, -10.2], [14.9, -13.6], [14, -13.6], [14, -39], [15.4, -39]];
export const COPPER_N = arc([27.2, -40.2], [39.2, -39.1], [47.1, -36.2], 6), COPPER_S = arc([47.1, -16], [39.6, -13.3], [27.6, -11.5], 6), COPPER_E: AB = [46, -25.7], COPPER_W: AB = [26.1, -26];
export const LINK = { a0: 19.8, b0: -11.2, a1: 28.3, b1: SLAB.b0, top: 5.3 } as const;
export const BRIDGE = { a0: -34, b0: 17.3, a1: -30, b1: 22.4, top: 14.5 } as const;
export const DECK = { a0: -9.5, b0: SLAB.b1, a1: 23.2, b1: 27.8, top: 2.35 } as const;

export interface Tread { outline: readonly AB[]; top: number }
export function flight(along: 'a' | 'b', edge: number, dir: 1 | -1, s0: number, s1: number, y0: number, y1: number, n: number, run: number): (Tread & { mass: Tread })[] {
  const strip = (p: number, q: number, l: number, r: number): AB[] => (along === 'a' ? rect(Math.min(p, q), l, Math.max(p, q), r) : rect(l, Math.min(p, q), r, Math.max(p, q)));
  return Array.from({ length: n - 1 }, (_, i) => {
    const q = edge + dir * (i + 1) * run, top = y0 - ((i + 1) * (y0 - y1)) / n;
    return { outline: strip(edge + dir * (i * run - 0.15), q, s0, s1), top, mass: { outline: strip(edge - dir * 0.1, q - dir * 0.06, s0 + 0.12, s1 - 0.12), top: top - 0.05 } };
  });
}
export const MAIN = { a: -30.6, half: 2.95, edge: -8.3, a0: -34.4, a1: -27.3, platform: { a0: -37.3, a1: -25.6, b0: -11.4, b1: -10.2, top: 0.467 } } as const;
export const RAMP = { top: -25.5, foot: -23.2, a0: -15.5, a1: -13.7, b0: -11.2, b1: -9.7, b2: -6, b3: -4.5, y: 0.63 } as const;
export const LANDINGS: readonly Tread[] = [
  { outline: rect(MAIN.platform.a0, MAIN.platform.b0, MAIN.platform.a1, MAIN.platform.b1 + 0.1), top: MAIN.platform.top },
  { outline: rect(13.2, -42, 15.4, -39.2), top: FLOOR }, { outline: rect(11.6, -14, 14.9, -10.2), top: FLOOR }, { outline: rect(LINK.a1, -9.6, 30.3, -5.5), top: FLOOR },
];
export const TREADS: readonly (Tread & { mass: Tread })[] = [
  ...flight('b', MAIN.edge, -1, MAIN.a0, MAIN.a1, FLOOR, MAIN.platform.top, 6, 0.38),
  ...flight('b', MAIN.platform.b0, -1, MAIN.platform.a0, MAIN.platform.a1, MAIN.platform.top, 0, 3, 0.36),
  ...flight('a', 13.2, -1, -42, -39.2, FLOOR, 0, 9, 0.35), ...flight('a', 11.6, -1, -14, -10.2, FLOOR, 0, 9, 0.35), ...flight('a', 30.3, 1, -9.6, -5.5, FLOOR, 0, 9, 0.35),
];

export interface Piece { outline: readonly AB[]; top: number;  under?: number; at?: AB }
const IN = 0.07;
export const PIECES: readonly Piece[] = [
  { outline: rect(SLAB.a0, SLAB.b0, SLAB.a1, 12), top: TOP, under: UNDER, at: [0, 5] },
  { outline: rect(SOUTH, 12, SLAB.a1, SLAB.b1), top: TOP, under: UNDER, at: [30, 15] },
  { outline: rect(JOINT, 12, SOUTH, SLAB.b1), top: TOP, under: UNDER, at: [-7, 15] },
  { outline: rect(SLAB.a0, 12, JOINT, BRIDGE.b0), top: TOP, under: UNDER, at: [-20, 15] },
  { outline: rect(WEST.a0, WEST.b0, WEST.a1, WEST.b1), top: FINS, under: UNDER, at: [-50, 5] },
  ...[SCREEN_E, SCREEN_N].map((s) => ({ outline: rect(s.a0, s.b0, s.a1, s.b1), top: s.top })),
  { outline: WING, top: WING_TOP },
  { outline: rect(LINK.a0, LINK.b0, LINK.a1, LINK.b1), top: LINK.top },
  { outline: rect(BRIDGE.a0, BRIDGE.b0, BRIDGE.a1, BRIDGE.b1), top: BRIDGE.top },
  { outline: rect(DECK.a0, DECK.b0, DECK.a1, DECK.b1), top: DECK.top - 0.05 },
  { outline: [[MAIN.a0 + IN, MAIN.edge + IN], [MAIN.a1 - IN, MAIN.edge + IN], [MAIN.a1 - IN, RAMP.b2 + IN], [RAMP.top - IN, RAMP.b2 + IN], [RAMP.top - IN, SLAB.b0 - IN], [MAIN.a0 + IN, SLAB.b0 - IN]], top: FLOOR - 0.05 },
  ...LANDINGS.map(({ outline: [p, , q], top }) => ({ outline: rect(p![0] + IN, p![1] + IN, q![0] - IN, q![1] - IN), top: top - 0.05 })),
  { outline: rect(RAMP.a0 + IN, RAMP.b0 + IN, RAMP.a1 - IN, RAMP.b3 - IN), top: RAMP.y - 0.05 },
  ...[0, 1, 2, 3].map((i) => { const w = (RAMP.a0 - RAMP.foot) / 5; return { outline: rect(RAMP.a0 - (i + 1) * w, RAMP.b0 + IN, RAMP.a0 - i * w, RAMP.b1 - IN), top: RAMP.y * (1 - (i + 1) / 5) - 0.02 }; }),
  ...TREADS.map((t) => t.mass),
];
