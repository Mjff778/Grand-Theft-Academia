import type { LocalXZ } from '../../appearance/profile.ts';
import { packGrid } from './pack-grid.ts';

export type AB = readonly [a: number, b: number];
const GRID = packGrid(16.15, [-371.32959635, 76.41890441]);
export const { at: ab, wall } = GRID;
export const corner = ([a, b]: AB): LocalXZ => GRID.corner(a, b);
export const rect = (a0: number, b0: number, a1: number, b1: number): AB[] => [[a0, b0], [a1, b0], [a1, b1], [a0, b1]];

export const FASCIA = 3.8, BRICK1 = 4.3, STOREY = 2.77, BRICK_TOP = 5.56, SILL = 5.7, HEAD = 6.71, LINTEL = 6.84, EDGE = 14.1, DECK = 13.7;
export const BACK = 0.4;

export interface Line { length: number; at(u: number, out?: number): AB;  cut(u0: number, u1: number, out?: number): AB[] }
function line(points: readonly AB[], knots: readonly number[] = []): Line {
  const s = [0]; for (let i = 1; i < points.length; i++) s.push(s[i - 1]! + Math.hypot(points[i]![0] - points[i - 1]![0], points[i]![1] - points[i - 1]![1]));
  const length = s[s.length - 1]!;
  const dir = (i: number): AB => { const p = points[i]!, q = points[i + 1]!, l = s[i + 1]! - s[i]!; return [(q[0] - p[0]) / l, (q[1] - p[1]) / l]; };
  const at = (u: number, out = 0): AB => {
    let i = s.findIndex((v) => v > u + 1e-9) - 1; if (i < 0) i = u < 0 ? 0 : points.length - 2;
    const d = dir(i), p = points[i]!, t = u - s[i]!, here: AB = [p[0] + d[0] * t, p[1] + d[1] * t];
    if (out === 0) return here;
    const j = Math.abs(t) < 1e-6 && i > 0 ? i - 1 : i, e = dir(j), k = out / (1 + d[0] * e[0] + d[1] * e[1]);
    return [here[0] - (d[1] + e[1]) * k, here[1] + (d[0] + e[0]) * k];
  };
  const bends = [...new Set([...(knots.length ? knots : s.slice(1, -1))])].sort((p, q) => p - q);
  return { length, at, cut: (u0, u1, out = 0) => [u0, ...bends.filter((k) => k > u0 + 0.05 && k < u1 - 0.05), u1].map((u) => at(u, out)) };
}

const smooth = (k: readonly AB[], n = 12): AB[] => [...k.slice(0, -1).flatMap((q, i) => {
  const p = k[Math.max(0, i - 1)]!, r = k[i + 1]!, s = k[Math.min(k.length - 1, i + 2)]!;
  return Array.from({ length: n }, (_, j): AB => { const t = j / n, f = (m: 0 | 1): number => 0.5 * (2 * q[m] + (r[m] - p[m]) * t + (2 * p[m] - 5 * q[m] + 4 * r[m] - s[m]) * t * t + (3 * q[m] - p[m] - 3 * r[m] + s[m]) * t * t * t); return [f(0), f(1)]; });
}), k[k.length - 1]!];

const BENDS: readonly AB[] = [
  [-59.4, -4.7], [-49, -2], [-40, 0.3], [-33, 2.1], [-28, 3.1], [-24, 3.3], [-19.6, 2.6], [-14.5, 0.5], [-9, -2.7], [-4.2, -5.4], [-0.6, -6.8], [3.5, -7.25], [8.5, -6.6], [17, -4.2], [24, -2.3],
  [28.5, -1], [31.4, 0.7], [33.6, 3], [35, 5.8], [35.6, 9.2], [35.1, 13], [33.7, 17.2], [32, 20.6], [29.2, 23.5], [26.4, 25.7], [24.4, 28.2], [23, 31], [21.2, 37], [19, 44.8], [16.8, 52.7],
];
export const COURT_FINS: readonly number[] = [
  5.73, 8.35, 10.97, 13.59, 16.21, 18.83, 21.38, 24.1, 26.9, 30, 33, 35.85, 38.7, 41.55, 44.4, 47.2, 50.05, 52.95, 55.8, 58.65, 63.5, 67.9, 70.4, 73, 75.7, 78.4, 81.05, 83.65, 86.3, 88.95, 93.05, 97.15, 101, 103.9, 105.7, 107.6, 110,
  112.35, 114.75, 117.15, 119.55, 121.95, 124.3, 126.7, 129.1, 131.5, 133.95, 136.4, 138.6, 141, 143.3, 145.7,
];
const CURVE = smooth(BENDS), CURVED = line(CURVE).length;
export const W_END = Math.hypot(0.1, 6.3);
const KNOTS = [0, ...COURT_FINS.flatMap((f, i) => { const g = COURT_FINS[i - 1] ?? 0; return f - g > 3.5 ? [(f + g) / 2, f] : [f]; }), CURVED];
export const COURT: Line = line([[-59.5, -11], ...CURVE, [22.3, 52.8]], KNOTS.map((k) => k + W_END));
export const c = (s: number): number => s + W_END;
export const N_WALL = -18.8, E_WALL = 48.36;
export const NORTH: Line = line([[35.1, -12.15], [35.1, N_WALL], [-13.2, N_WALL], [-13.2, -15.75]]);
export const EAST: Line = line([[44.4, 35.3], [E_WALL, 35.3], [E_WALL, -11.2], [42, -11.2]]);
export const WING: Line = line([[30.3, 51.35], [35.4, 51.4], [35.4, 35.45], [40.3, 35.45]]);
export const n = (a: number): number => 35.1 - a - 12.15 - N_WALL;
export const e = (b: number): number => E_WALL - 44.4 + 35.3 - b;
export const w = (b: number): number => 5.1 + 51.4 - b;

export const T0 = { w: -20.1, n: -15.75, e: -13.2, s: -10.7, top: 16.9 } as const, T4 = { w: -39, n: -11.2, e: -29.5, s: -5.9, top: 17.4 } as const, T6 = { w: 33.85, n: -12.15, e: 42, s: -7.3, top: 17.4 } as const;
export const T5 = { w: 40.3, n: 32.1, e: 44.4, s: 41.6, top: 17 } as const, LIFT = { w: 35.3, n: 24.6, e: 40.45, s: 33.7, top: 17.2 } as const;
export const SCREEN = { b: -11.2, deep: 0.45, top: 16.9 } as const;
export const FIN_W: readonly AB[] = [[-62.1, -11.75], [-59, -11.75], [-59, -11], [-62.1, -11]], FIN_S: readonly AB[] = [[23.1, 49.7], [23.75, 49.7], [23.7, 50.8], [22.2, 56], [21.5, 55.8]];

export const DOORS = { west: [53.65, 58.4], east: [78.8, 83.5], deep: 1.9, landing: 0.83, steps: 5, tread: 0.32 } as const;
export const HURON = { w: 44.4, n: 31.95, riser: 0.135, side: 32.5 } as const;
export const FLIGHT: readonly AB[] = [[50.2, 38.85], [49.95, 38.53], [49.7, 38.2], [49.45, 37.87], [49.2, 37.54], [48.95, 37.2], [48.1, 36.0], [47.78, 35.66], [47.46, 35.32], [47.14, 34.98]];
export const PORCH_NE: readonly AB[] = [[33.7, N_WALL + BACK], [33.7, -17.4], [32.3, -17.4], [32.3, T6.n], [35.1 - BACK, T6.n], [35.1 - BACK, N_WALL + BACK]];
export const S_CORNER = 150.6;

export const LOW = { n: -23.05, edge: -23.42, e: -2.45, w: -49.2, back: -22.4, top: 4.1, eastEdge: -2.2, porch: -5.3 } as const;
export const CLERESTORY = { n: -19.65, w: -48.7, e: -25.7, s: -9.3, top: 7.5 } as const;
export const ROOF_BOX = { w: -55.8, n: -16.9, e: -50.6, s: -12.5, top: 5.6 } as const;
export const PEN = { w: -89.6, n: -19, s: -8.5, t: 0.35, top: 3.7 } as const, CLAD = { w: -88, n: -2.2, e: -84.9, s: 4.6, top: 6.7 } as const;
export const LINK: readonly AB[] = [COURT.at(c(0.2), -0.3), COURT.at(c(9), -0.3), [-48.9, 3.3], [-63.2, 6.2], [-65.7, -4.0], [-66.5, -6.5], [-60.4, -6.5], [-60.4, -5]];
export const LINK_TOP = 3.75;
export const YARD = { e: 50.05, n: -19.55, w: 42.3, s: -4.5, t: 0.35, top: 2.7 } as const;
export const CANOPY = { a: 40.2, b: 56.5, half: 2.52, deep: 2.25 } as const;

export interface Piece { outline: readonly AB[]; top: number }
const box = (r: { w: number; n: number; e: number; s: number; top: number }): Piece => ({ outline: rect(r.w, r.n, r.e, r.s), top: r.top });
const cutBay = ([s0, s1]: readonly [number, number]): AB[] => [COURT.at(c(s1), -BACK), COURT.at(c(s1), -DOORS.deep), COURT.at(c(s0), -DOORS.deep), COURT.at(c(s0), -BACK)];
const court = (s0: number, s1: number): AB[] => COURT.cut(c(s0), c(s1), -BACK).reverse();
const RANGE: readonly AB[] = [
  [-13.2 + BACK, N_WALL + BACK], [33.7, N_WALL + BACK], [33.7, -17.4], [32.3, -17.4], [32.3, T6.n], [T6.w + 0.2, T6.n], [T6.w + 0.2, T6.s - 0.5], [T6.e - 0.2, T6.s - 0.5], [T6.e - 0.2, -11.2 + BACK], [E_WALL - BACK, -11.2 + BACK],
  [E_WALL - BACK, HURON.n], [T5.e - 0.1, HURON.n], [T5.e - 0.1, 32.3], [T5.w + 0.1, 32.3], [T5.w + 0.1, 35.45 - BACK], [35.4 - BACK, 35.45 - BACK], [35.4 - BACK, 51.4 - BACK], [30.4, 51.35 - BACK], [30.4, 50.7], [23.65, 50.75], [23.65, 49.7], [23.2, 49.7],
  ...court(DOORS.east[1], S_CORNER).slice(0, -1), ...cutBay(DOORS.east), ...court(DOORS.west[1], DOORS.east[0]).slice(1, -1), ...cutBay(DOORS.west), ...court(0, DOORS.west[0]).slice(1, -1),
  [-59.5 + BACK, -5], [-59.5 + BACK, -11], [-56.3, -11], [-56.3, -11.8], [-47, -11.8], [-47, -9.5], [-38.8, -9.5], [-38.8, -8], [-29.7, -8], [-29.7, SCREEN.b + 0.2], [-20, SCREEN.b + 0.2], [-20, -11.6], [-13.2 + BACK, -11.6],
];
const OVER_S: readonly AB[] = [COURT.at(c(S_CORNER), -BACK), COURT.at(COURT.length - Math.hypot(5.5, 0.1), -BACK), [22.2, 52.4], [23.1, 49.75], [18.15, 49.7]];
export const LIFTED = [{ at: [20, 51.5], clear: FASCIA }] as const;
const under = (y: number): number => Math.max(0.1, Math.floor((y - 0.03) * 10 + 1e-6) / 10);
const flight = ([s0, s1]: readonly [number, number]): Piece[] => {
  const { deep, landing, steps, tread } = DOORS, band = (out0: number, out1: number): AB[] => [COURT.at(c(s0 + 0.12), out0), COURT.at(c(s1 - 0.12), out0), COURT.at(c(s1 - 0.12), out1), COURT.at(c(s0 + 0.12), out1)];
  return [{ outline: band(-deep + 0.12, 0.08), top: under(landing) }, ...Array.from({ length: steps - 1 }, (_, i): Piece => ({ outline: band(-0.4, 0.08 + (i + 1) * tread), top: under((landing * (steps - 1 - i)) / steps) }))];
};
export const PIECES: readonly Piece[] = [
  box(T4), box(T6), box(LIFT), box(T5), box(T0), { outline: rect(T4.e - 0.2, SCREEN.b, T0.w + 0.2, SCREEN.b + SCREEN.deep), top: SCREEN.top },
  { outline: FIN_W, top: EDGE }, { outline: FIN_S, top: EDGE }, { outline: OVER_S, top: DECK }, { outline: RANGE, top: DECK },
  box(CLERESTORY), box(CLAD), box(ROOF_BOX),
  { outline: [[LOW.w, LOW.n], [LOW.e, LOW.n], [LOW.e, LOW.n + 0.4], [LOW.porch, LOW.n + 0.4], [LOW.porch, -18], [-13, -18], [-13, -9], [-59.2, -9], [-59.2, -5.1], [-60.4, -5], [-60.4, -6.5], [-66.9, -6.5], [-68.6, -7.4], [-75.9, -7.5], [-76.1, 5.7], [-85, 5.7], [-85, -19.2], [-79.6, -19.2], [-79.4, LOW.back], [LOW.w, LOW.back]], top: LOW.top },
  { outline: LINK, top: LINK_TOP },
  { outline: rect(PEN.w, PEN.n, PEN.w + PEN.t, PEN.s), top: PEN.top }, { outline: rect(PEN.w, PEN.s - PEN.t, -84.9, PEN.s), top: PEN.top },
  { outline: rect(CANOPY.a - 0.8, CANOPY.b - 0.9, CANOPY.a + 0.8, CANOPY.b + 0.9), top: 0.3 },
  { outline: rect(YARD.e - YARD.t, YARD.n, YARD.e, YARD.s), top: YARD.top }, { outline: rect(YARD.w, YARD.n, YARD.e, YARD.n + YARD.t), top: YARD.top }, { outline: rect(YARD.w, YARD.n, YARD.w + YARD.t, T6.n), top: YARD.top }, { outline: rect(E_WALL - 0.5, YARD.s - YARD.t, YARD.e, YARD.s), top: YARD.top },
  ...flight(DOORS.west), ...flight(DOORS.east),
  ...[...FLIGHT].reverse().map(([a, b], i): Piece => ({ outline: rect(HURON.w + 0.12, HURON.n + 0.12 + (i > 3 ? HURON.side - HURON.n : 0), a - 0.12, b - 0.12), top: under(HURON.riser * (FLIGHT.length - i)) })),
];
