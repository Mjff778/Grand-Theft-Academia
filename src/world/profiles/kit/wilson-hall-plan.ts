import type { LocalXZ } from '../../appearance/profile.ts';
import { packGrid } from './pack-grid.ts';

export type AB = readonly [a: number, b: number];
const GRID = packGrid(16, [-411.6897, 121.6815]);
export const { at: ab, wall } = GRID;
export const corner = ([a, b]: AB): LocalXZ => GRID.corner(a, b);
export const rect = (a0: number, b0: number, a1: number, b1: number): AB[] => [[a0, b0], [a1, b0], [a1, b1], [a0, b1]];

export const TALL = 19.4, FRONT = 17.15, DECK = 16.6, SOFFIT = 5;
export const SILL = 7.75, RIBBON = 1.15, STOREY = 2.85;
export const BACK = 0.6, MODULE = 2.677;
export const PIERS: readonly number[] = Array.from({ length: 8 }, (_, i) => -18.75 + i * 2 * MODULE);

const steps = (from: number, to: number, n: number): number[] => Array.from({ length: n + 1 }, (_, i) => from + ((to - from) * i) / n);
const lerp = (p: AB, q: AB, k: number): AB => [p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k];
const far = (p: AB, q: AB): number => Math.hypot(q[0] - p[0], q[1] - p[1]);

const BENDS: readonly AB[] = [
  [46.85, -14], [45.6, -10], [44.7, -7], [43.8, -4.6], [42.5, -2.75], [40.7, -1.25], [38.6, -0.25], [36, 0.5], [27, 3.05], [18, 5.6], [15.55, 6.4], [13.1, 7.7], [11.4, 9.35], [10.05, 11.05],
  [8.5, 13.25], [6.5, 14.95], [4.2, 15.85], [1.95, 16.05], [-0.2, 15.55], [-2, 14.65], [-4.6, 13.15], [-8.5, 10.9], [-11.3, 9.25], [-13.3, 7.4], [-14.5, 5.2], [-14.95, 2.8], [-14.7, 0.6],
  [-13.8, -1.7], [-12.5, -3.9], [-11.15, -6.2], [-10.05, -8.6], [-9.4, -10.8], [-9.15, -14.24],
];
function smooth(k: readonly AB[], n = 16): AB[] {
  const P = (i: number): AB => (i < 0 ? lerp(k[1]!, k[0]!, 2) : i >= k.length ? lerp(k[k.length - 2]!, k[k.length - 1]!, 2) : k[i]!);
  const out: AB[] = [];
  for (let i = 0; i + 1 < k.length; i++) {
    const p = [P(i - 1), P(i), P(i + 1), P(i + 2)] as const, t = [0, 0, 0, 0];
    for (let j = 1; j < 4; j++) t[j] = t[j - 1]! + Math.sqrt(far(p[j - 1]!, p[j]!));
    for (let j = 0; j < n; j++) {
      const s = t[1]! + ((t[2]! - t[1]!) * j) / n, L = (u: AB, v: AB, a: number, b: number): AB => lerp(u, v, (s - t[a]!) / (t[b]! - t[a]!));
      const A = [L(p[0], p[1], 0, 1), L(p[1], p[2], 1, 2), L(p[2], p[3], 2, 3)] as const;
      out.push(L(L(A[0], A[1], 0, 2), L(A[1], A[2], 1, 3), 1, 2));
    }
  }
  return [...out, k[k.length - 1]!];
}
function facets(curve: readonly AB[]): AB[] {
  const L = [0]; for (let i = 1; i < curve.length; i++) L.push(L[i - 1]! + far(curve[i - 1]!, curve[i]!));
  const total = L[L.length - 1]!, n = Math.round(total / MODULE);
  const on = (s: number): AB => { const i = Math.min(L.length - 2, Math.max(0, L.findIndex((l) => l > s) - 1)); return s >= total ? curve[curve.length - 1]! : lerp(curve[i]!, curve[i + 1]!, (s - L[i]!) / (L[i + 1]! - L[i]!)); };
  const out: AB[] = [];
  for (let i = 0; i < n; i++) {
    const s0 = (i * total) / n, s1 = ((i + 1) * total) / n, m = on((s0 + s1) / 2), p = on(s0), q = on(s1);
    const turn = Math.abs(Math.atan2((m[0] - p[0]) * (q[1] - m[1]) - (m[1] - p[1]) * (q[0] - m[0]), (m[0] - p[0]) * (q[0] - m[0]) + (m[1] - p[1]) * (q[1] - m[1])));
    out.push(p); if (turn > 0.1) out.push(m);
  }
  return [...out, curve[curve.length - 1]!];
}
export function inset(pts: readonly AB[], d: number): AB[] {
  const dir = (i: number): AB => { const p = pts[i]!, q = pts[i + 1]!, l = far(p, q); return [(q[0] - p[0]) / l, (q[1] - p[1]) / l]; };
  return pts.map((p, i) => {
    const u = dir(Math.max(0, i - 1)), v = dir(Math.min(pts.length - 2, i)), k = d / (1 + u[0] * v[0] + u[1] * v[1]);
    return [p[0] + (u[1] + v[1]) * k, p[1] - (u[0] + v[0]) * k];
  });
}

export const CORNER = { w: -32.1, e: -25.52, n: 9.7, mid: 20, s: 26, top: 12.35, lip: 2.2, east: -26.9 } as const;
export type Front = 'slabWest' | 'slab' | 'slabEast' | 'back' | 'east' | 'north' | 'court' | 'link' | 'northWest' | 'cornerWest' | 'cornerSouth';
const line = (at: (u: number) => AB, us: readonly number[]): AB[] => us.map(at);
const JOINTS = [-24.42, ...Array.from({ length: 17 }, (_, k) => -21.427 + k * MODULE), 22.93];
export const FRONTS: Record<Front, readonly AB[]> = {
  slabWest: [[-24.42, 27.84], [-24.42, 30]],
  slab: line((a) => [a, 30], JOINTS),
  slabEast: line((b) => [22.93, b], [30, 27.98, 25.3, 23.1, 20.89]),
  back: line((a) => [a, 20.89], [22.93, ...steps(24.6, 57.1, 12)]),
  east: steps(20.89, -1.7, 8).map((b, i): AB => [57.1 - (i % 2) * 0.08, b]),
  north: line((a) => [a, -14], steps(55.3, 46.85, 3)),
  court: facets(smooth(BENDS)),
  link: [...steps(0, 1, 8).map((k): AB => [-9.15 - 5.48 * k, -14.24 - 21.23 * k]), [-15.69, -38.68], [-17.4, -39.59]],
  northWest: steps(0, 1, 3).map((k): AB => [-17.4 - 7.26 * k, -39.59 - 0.09 * k]),
  cornerWest: line((b) => [CORNER.w, b], [CORNER.n, 12.2, 14.8, 17.4, CORNER.mid, 23, CORNER.s]),
  cornerSouth: line((a) => [a, CORNER.s], [CORNER.w, -29.5, CORNER.east]),
};
const chain = (...names: Front[]): AB[] => names.flatMap((n, i) => FRONTS[n].slice(i ? 1 : 0));
const STREET = chain('slabWest', 'slab', 'slabEast', 'back', 'east'), YARD = chain('north', 'court');
const STREET_IN = inset(STREET, BACK), YARD_IN = inset(YARD, BACK);
export const LOWER_WEST: readonly (readonly [AB, AB])[] = [[[-23.82, 29.58], [-21.427, 29.58]], [[-21.427, 29.58], [-20.1, 29.58]], [[-20.1, 29.4], [-18.75, 29.4]]];
const STREET_FOOT: AB[] = STREET_IN.flatMap((p): AB[] => (p[1] > 29.3 && p[0] < -23 ? [LOWER_WEST[0]![0]] : p[1] > 29.3 && p[0] < -21 ? [LOWER_WEST[0]![1], LOWER_WEST[1]![1], LOWER_WEST[2]![0]] : [p]));
export const lower = (name: Front): readonly AB[] => {
  const [out, back] = name === 'north' || name === 'court' ? [YARD, YARD_IN] : [STREET, STREET_IN], p = FRONTS[name][0]!, i = out.findIndex((q) => far(p, q) < 1e-6);
  return back.slice(i, i + FRONTS[name].length);
};

export const TALL_EDGE: readonly AB[] = [
  [-24.66, -39.68], [-24.84, -26.32], [-22.08, -26.15], [-21.99, -8.97], [-25.85, -8.93], [-25.81, -3.61], [-27.24, -3.71], [-27.16, 5.47], [-28.61, 5.47], [-28.63, 14.62], [-25.52, 14.67], [-25.65, 27.84],
  [-20.29, 27.84], [-20.36, 25.72], [22.33, 25.3], [22.33, 19], [39.81, 18.98], [39.83, 15.25], [54.01, 15.14], [54.12, 1.65], [56.04, 1.65], [56.04, -17.46], [55.3, -17.46],
];
export const NOOK: readonly AB[] = [[18.73, 28.6], [20.3, 28.6], [21.2, 27.7], [21.2, 21.3]];
export const TERRACE = { w: -32.25, e: -25.9, s: 29.6, deck: 2.45, top: 3.25 } as const;
export const HALL = { w: -34.6, e: -22, n: -26.38, s: -4.35, top: 8.1 } as const;
export const BOX = { w: -34.8, e: -31, s: -0.9, top: 5.1 } as const;
export const LOBBY = { w: -29.4, n: -4.35, s: 5.47, top: 4.9 } as const;
export const CANOPY = { a: [30.6, 46.6, 51.6, 56.65, 61.7], b: 27.05, half: 2.52, deep: 2.25 } as const;
export const BENCH = { a: 1.2, b: 1.35 } as const;

export const RETAINING: readonly AB[] = [
  [18.75, 5.0], [19.35, 3.6], [19.35, 2.3], [18.6, 1.0], [17.2, 0.35], [15.2, 0.4], [12.3, 1.4], [9.8, 1.65], [7.2, 1.0], [4.4, -0.35], [1.6, -0.95], [-1.4, -0.65], [-5, 0.9], [-8.4, 2.95], [-10.3, 5.1], [-10.75, 7.1], [-9.75, 8.75], [-6.7, 10.75], [-4.2, 12.35],
];

export interface Piece { outline: readonly AB[]; top: number }
const ring = (out: readonly AB[], back: readonly AB[]): AB[] => [...out, ...[...back].reverse()];
const NOOK_EAST = STREET_IN.filter(([a, b]) => a > 22.2 && a < 22.4 && b > 21.5);
const nookOver: AB[] = [[18.73, 29.4], ...STREET_IN.filter(([a, b]) => a > 19.5 && a < 22.2 && b > 29.2), ...NOOK_EAST, [22.33, 21.3], ...[...NOOK].reverse()];
export const PIECES: readonly Piece[] = [
  { outline: ring(YARD, YARD_IN), top: TALL },
  { outline: [[21.2, 21.3], [21.2, 25.3], [22.33, 25.3], ...NOOK_EAST.filter(([, b]) => b < 25.2), [22.33, 21.3]], top: TALL },
  { outline: [...YARD_IN, ...FRONTS.link, ...FRONTS.northWest.slice(1, -1), ...TALL_EDGE], top: TALL },
  { outline: ring(STREET, STREET_FOOT), top: FRONT },
  { outline: nookOver, top: DECK },
  { outline: [...STREET_FOOT, [54, -1.7], [54, 15], [39, 15], [39, 18.9], [21, 18.9], [21, 25], [-23.82, 25]], top: DECK },
  { outline: [[CORNER.e, CORNER.mid], [CORNER.e, 24], [CORNER.east, 24], ...[...FRONTS.cornerSouth].reverse(), [CORNER.w, 23], [CORNER.w, CORNER.mid]], top: CORNER.top },
  { outline: [[CORNER.e, CORNER.n], [CORNER.e, CORNER.mid], ...FRONTS.cornerWest.slice(0, 5).reverse()], top: CORNER.top },
  { outline: rect(HALL.w, HALL.n, HALL.e, HALL.s), top: HALL.top },
  { outline: rect(BOX.w, HALL.s, BOX.e, BOX.s), top: BOX.top },
  { outline: rect(LOBBY.w, LOBBY.n, -27, LOBBY.s), top: LOBBY.top },
  { outline: rect(TERRACE.w, CORNER.s, TERRACE.w + 0.35, TERRACE.s), top: 3.1 },
  { outline: rect(TERRACE.e, CORNER.s, -24.4, 29.4), top: 3.1 },
  { outline: [...RETAINING, [-3.4, 13.7], [-0.2, 15.5], [4.2, 15.8], [8.4, 13.2], [11.4, 9.3], [15.5, 6.4]], top: 0.8 },
  ...CANOPY.a.map((a): Piece => ({ outline: rect(a - 0.85, CANOPY.b - 0.95, a + 0.85, CANOPY.b + 0.95), top: 0.3 })),
];
export const LIFTED: readonly { at: AB; clear: number }[] = [
  { at: [0, 29.7], clear: SOFFIT }, { at: [51, -13.7], clear: SOFFIT }, { at: [21.8, 28.6], clear: 2.25 }, { at: [21.8, 23], clear: 2.25 }, { at: [-30, 23], clear: CORNER.lip },
];
