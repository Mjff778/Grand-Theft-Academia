import type { LocalXZ } from '../../appearance/profile.ts';
import { packGrid } from './pack-grid.ts';
import type { Face } from './stonework.ts';

export type AB = readonly [a: number, b: number];
const CENTRE: LocalXZ = [568.6333158648636, -384.5873881144521];
const GRID = packGrid(1.7, CENTRE);
export const { at: ab, corner } = GRID;
export const rect = (a0: number, b0: number, a1: number, b1: number): AB[] => [[a0, b0], [a1, b0], [a1, b1], [a0, b1]];
const T = (1.7 * Math.PI) / 180;
export const world = (x: number, z: number): AB => { const p = x - CENTRE[0], q = z - CENTRE[1]; return [p * Math.cos(T) - q * Math.sin(T), p * Math.sin(T) + q * Math.cos(T)]; };

export interface Side { F: Face; s(at: number): number }
export function side(l: AB, r: AB): Side {
  const da = r[0] - l[0], db = r[1] - l[1], n = Math.hypot(da, db);
  const F = GRID.wall(l, r, [(l[0] + r[0]) / 2 + (db / n) * 2, (l[1] + r[1]) / 2 - (da / n) * 2]);
  return { F, s: (at) => (Math.abs(da) > Math.abs(db) ? (at - l[0]) * Math.sign(da) : (at - l[1]) * Math.sign(db)) };
}

export const RANGE = { w: -16.43, e: 17.57, n: -6.96, s: 5.89, top: 10.2 } as const;
export const ROOF = { ridge: 16, c: -0.535, eave: 10, out: 0.32 } as const;
export const PITCH = (ROOF.ridge - ROOF.eave) / (RANGE.s + ROOF.out - ROOF.c);
export const slopeAt = (y: number, side: 1 | -1): number => ROOF.c + side * ((ROOF.ridge - y) / PITCH);
export const GABLES = [-13.25, 2.95] as const;
export const GABLE = { half: 2.6, front: 8.44, top: 11.3, peak: 16.35 } as const;
export const ROWS = { second: [6.4, 8.42], first: [2.6, 4.72], cellar: [0.16, 1.2] } as const;
export const COLUMNS = { middle: [-8.87, -5.3, -1.42], east: [6.85, 10.8, 14.4] } as const;
export const NORTHERN = [14.45, 10.4, 6.7, 2.2, -1.55, -5.8, -10.8] as const;

export const DOOR = { a: GABLES[0], floor: 0.9, half: 0.78, spring: 1.8, rise: 1.2 } as const;
export const LANDING = { w: -16, e: -10.3, back: 8.5, s: 10.88 } as const;
const c = DOOR.a;
export const landing = (d = 0): AB[] => [[LANDING.w, LANDING.back + (d ? 0.12 : 0)], [LANDING.e - d, LANDING.back + (d ? 0.12 : 0)], [LANDING.e - d, 10.25], [LANDING.e - 0.62 - d * 0.6, LANDING.s - d], [c + 1.45 - d * 0.4, LANDING.s - d], [c + 1.1, 11.12 - d], [c - 1.1, 11.12 - d], [c - 1.45 + d * 0.4, LANDING.s - d], [LANDING.w, LANDING.s - d]];
export const STEPS = [4, 3, 2, 1].map((k) => ({ y: DOOR.floor * (1 - k / 5), outline: (d = 0): AB[] => [[c - 1.45 - 0.07 * k + d, 10.5], [c + 1.45 + 0.07 * k - d, 10.5], [c + 1.45 + 0.07 * k - d, LANDING.s + 0.02 - d * 0.5], [c + 1.1 + 0.05 * k - d, 11.12 + 0.3 * k - d], [c - 1.1 - 0.05 * k + d, 11.12 + 0.3 * k - d], [c - 1.45 - 0.07 * k + d, LANDING.s + 0.02 - d * 0.5]] }));
export const RAMP = { w: -25, turn: -23.8, foot: -19.2, n0: 9.75, n1: 10.88, s0: 11.12, s1: 12.3, mid: 0.36 } as const;
export const rampNorth = (a: number): number => RAMP.mid + ((DOOR.floor - RAMP.mid) * (a - RAMP.turn)) / (LANDING.w - RAMP.turn);
export const rampSouth = (a: number): number => (RAMP.mid * (RAMP.foot - a)) / (RAMP.foot - RAMP.turn);

export const BED = { wall: { a0: 23.75, a1: 24.75, b0: -11.35, b1: 7.7, top: 0.55 }, north: { a0: 10.75, b: -11.4 }, west: { a: 19, b0: -1.1 }, south: { b: 7.3 }, kerb: 0.2 } as const;
export const COOLER: readonly AB[] = [world(558, -394.75), world(560.45, -395.35), world(561, -392.85), world(558.6, -392.3)];
export const COVER: readonly AB[] = [world(563.6, -398.35), world(569.6, -399.75), world(571.05, -395.45), world(565.3, -393.65)];
export const drawnIn = (ring: readonly AB[], d: number): AB[] => { const m: AB = [ring.reduce((t, p) => t + p[0], 0) / ring.length, ring.reduce((t, p) => t + p[1], 0) / ring.length]; return ring.map(([a, b]) => { const l = Math.hypot(a - m[0], b - m[1]), k = 1 - (d * 1.4) / l; return [m[0] + (a - m[0]) * k, m[1] + (b - m[1]) * k]; }); };

export interface Piece { outline: readonly AB[]; top: number }
const R = RANGE, G = GABLE, B = BED, K = BED.kerb;
const lane = (n: number, a0: number, a1: number, b0: number, b1: number, y: (a: number) => number): Piece[] => Array.from({ length: n }, (_, i) => { const p = a0 + ((a1 - a0) * i) / n, q = a0 + ((a1 - a0) * (i + 1)) / n; return { outline: rect(Math.min(p, q), b0, Math.max(p, q), b1), top: Math.max(0.06, Math.min(y(p), y(q)) - 0.02) }; });
export const PIECES: readonly Piece[] = [
  ...GABLES.map((m): Piece => ({ outline: rect(m - G.half, 1.5, m + G.half, G.front), top: G.top })),
  { outline: rect(R.w, R.n, R.e, R.s), top: R.top },
  { outline: drawnIn(COOLER, 0.08), top: 1.85 },
  { outline: landing(0.07), top: DOOR.floor - 0.05 }, ...[...STEPS].reverse().map(({ y, outline }): Piece => ({ outline: outline(0.06), top: y - 0.05 })),
  ...lane(4, LANDING.w, RAMP.turn, RAMP.n0 + 0.06, RAMP.n1 - 0.06, rampNorth), { outline: rect(RAMP.w + 0.06, RAMP.n0 + 0.06, RAMP.turn, RAMP.s1 - 0.06), top: RAMP.mid - 0.03 },
  ...lane(3, RAMP.turn, RAMP.foot - 0.7, RAMP.s0 + 0.06, RAMP.s1 - 0.06, rampSouth),
  { outline: rect(B.wall.a0 + 0.08, B.wall.b0 + 0.08, B.wall.a1 - 0.08, B.wall.b1 - 0.08), top: B.wall.top - 0.08 },
  { outline: rect(B.north.a0, B.north.b, B.wall.a0, B.north.b + K), top: 0.1 }, { outline: rect(B.west.a, B.west.b0, B.west.a + K, B.south.b - K), top: 0.1 }, { outline: rect(B.west.a, B.south.b - K, B.wall.a0, B.south.b), top: 0.1 },
  { outline: drawnIn(COVER, 0.12), top: 0.2 },
  { outline: rect(-7.95, 13.3, -6.78, 13.84), top: 0.05 },
];
export const local = (p: AB): LocalXZ => corner(p[0], p[1]);
