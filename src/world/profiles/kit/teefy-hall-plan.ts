import type { LocalXZ } from '../../appearance/profile.ts';
import { packGrid } from './pack-grid.ts';
import type { Face } from './stonework.ts';

export type AB = readonly [a: number, b: number];
const GRID = packGrid(17, [386.48296968520793, -306.83395158135335]);
export const { at: ab, corner } = GRID;
export const local = (p: AB): LocalXZ => corner(p[0], p[1]);
export const rect = (a0: number, b0: number, a1: number, b1: number): AB[] => [[a0, b0], [a1, b0], [a1, b1], [a0, b1]];

export interface Side { F: Face; s(at: number): number; length: number }
export function side(l: AB, r: AB): Side {
  const da = r[0] - l[0], db = r[1] - l[1], n = Math.hypot(da, db);
  const F = GRID.wall(l, r, [(l[0] + r[0]) / 2 + (db / n) * 2, (l[1] + r[1]) / 2 - (da / n) * 2]);
  return { F, length: n, s: (at) => (Math.abs(da) > Math.abs(db) ? (at - l[0]) * Math.sign(da) : (at - l[1]) * Math.sign(db)) };
}
export const west = (a: number, b0: number, b1: number): Side => side([a, b0], [a, b1]);
export const east = (a: number, b0: number, b1: number): Side => side([a, b1], [a, b0]);
export const north = (b: number, a0: number, a1: number): Side => side([a1, b], [a0, b]);
export const south = (b: number, a0: number, a1: number): Side => side([a0, b], [a1, b]);
export type Wall = Side | readonly Side[];
export const on = (w: Wall, at: number): Side => (Array.isArray(w) ? (w as readonly Side[]).find((x) => x.s(at) >= -0.02 && x.s(at) <= x.length + 0.02) ?? (w as readonly Side[])[0]! : (w as Side));

export const RANGE = { west: 0.9, east: 11, b0: -11.1, b1: 43.2, eave: 9.9, ridge: 15.1, crest: 6 } as const;
export const CROSSES = {
  north: { b0: 0, b1: 5.8, west: 0.76, east: 11.14, foot: 11.75, apex: 14.6 },
  south: { b0: 27.1, b1: 32.9, west: 0.76, east: 11.14, foot: 11.75, apex: 14.6 },
  middle: { b0: 13.6, b1: 19.3, west: -0.7, east: 11.47, foot: 12, apex: 15.1 },
} as const;
export const HOUSE_GABLES = { fisher: 24.45, more: 8.35, half: 1.7, foot: 11, apex: 12.85 } as const;
export const SLYPE = { b: 16.45, half: 0.96, floor: 0.33, spring: 2.2, apex: 3.46, clear: 3.6 } as const;

export const NORTH = { west: -19.35, neck: -14.7, b0: -11.1, b1: 0.05, inner: -1.75, eave: 7.4, ridge: 13.1, crest: -5.55, hip: -9.4, low: 12.1, lowCrest: -6.45 } as const;
export const NORTH_X = { a0: -5.1, a1: 0.9, b1: 0.15, eave: 9.5, ridge: 13.2, crest: -2.05, hip: -3.04 } as const;
export const SOUTH = { west: -19.45, b0: 32.2, b1: 43.3, eave: 7.65, ridge: 14.1, crest: 37.72 } as const;
export const SOUTH_X = { a0: -6.2, a1: 0.9, n0: -5.3, eave: 10.1, eaveN: 10.3, ridge: 14, crest: -2.5, hip: 35.4 } as const;
export const WALL_GABLE = { a: -12.3, half: 1.55, foot: 9.5, apex: 11.2 } as const;

const cut = (wall: (line: number, p: number, q: number) => Side, line: number, ...at: number[]): Side[] => at.slice(1).map((q, i) => wall(line, at[i]!, q));
const { north: CN, middle: CM, south: CS } = CROSSES, WAY = [SLYPE.b - SLYPE.half - 0.04, SLYPE.b + SLYPE.half + 0.04] as const;
export const FRONTS = {
  quad: [...cut(east, RANGE.east, RANGE.b0, CN.b0), side([11.04, 13.55], [11, 5.8]), side([10.97, 27.13], [11.05, 19.31]), side([10.96, 43.23], [10.98, 32.88])],
  court: [...cut(west, RANGE.west, NORTH_X.b1, CN.b0 + 0.3), side([0.97, 5.77], [0.98, 13.62]), side([0.93, 19.25], [0.94, 27.09])],
  quadGables: [east(CN.east, CN.b0, CN.b1), east(CS.east, CS.b0, CS.b1)], courtGables: [west(CN.west, CN.b0, CN.b1), west(CS.west, CS.b0, CS.b1)],
  quadMiddle: cut(east, CM.east, CM.b0, WAY[0], WAY[1], CM.b1), courtMiddle: [side([-0.7, 13.63], [-0.62, 15.43]), side([-0.62, 15.43], [-0.6, 17.42]), side([-0.6, 17.42], [-0.65, 19.29])],
  north: cut(north, NORTH.b0, NORTH.west, NORTH.neck, NORTH_X.a0, RANGE.west, RANGE.east),
  south: [...cut(south, SOUTH.b1, SOUTH.west, SOUTH_X.a0, 1), south(RANGE.b1, 1, RANGE.east)], southIn: [...cut(north, SOUTH.b0, SOUTH.west, SOUTH_X.n0), side([0.72, 32.25], [-5.33, 32.18])],
} as const;

export const DOORS = { fisher: 22.75, more: 10.18, institute: -9.07, south: -16.88, end: 7.5 } as const;
export const FLOORS = { house: 0.5, institute: 0.3, south: 0.72, end: 0.54 } as const;
export interface Tread { a0: number; a1: number; b0: number; b1: number; y: number }
const E = RANGE.east, KE = CROSSES.middle.east, KW = CROSSES.middle.west, N = NORTH.b1, S = SOUTH.b1;
export const TREADS: readonly Tread[] = [
  { a0: E, a1: 11.85, b0: 21.35, b1: 23.35, y: 0.5 }, { a0: E, a1: 12.15, b0: 21.35, b1: 24, y: 0.33 }, { a0: E, a1: 12.45, b0: 21.35, b1: 25.3, y: 0.17 },
  { a0: E, a1: 11.85, b0: 9.55, b1: 11.55, y: 0.5 }, { a0: E, a1: 12.15, b0: 8.95, b1: 11.55, y: 0.33 }, { a0: E, a1: 12.45, b0: 7.65, b1: 11.55, y: 0.17 },
  { a0: KE, a1: 11.98, b0: 15.12, b1: 17.78, y: 0.33 }, { a0: KE, a1: 12.38, b0: 15.12, b1: 17.78, y: 0.17 },
  { a0: -1.21, a1: KW, b0: 15.12, b1: 17.78, y: 0.33 }, { a0: -1.61, a1: KW, b0: 15.12, b1: 17.78, y: 0.17 },
  { a0: -10.75, a1: -7.75, b0: N, b1: 1.7, y: 0.15 },
  { a0: -18.15, a1: -15.55, b0: S, b1: 44.25, y: 0.72 }, { a0: -18.15, a1: -15.55, b0: S, b1: 44.53, y: 0.54 }, { a0: -18.15, a1: -15.55, b0: S, b1: 44.81, y: 0.36 }, { a0: -18.15, a1: -15.55, b0: S, b1: 45.09, y: 0.18 },
  { a0: 5.75, a1: 8.15, b0: RANGE.b1, b1: 45.05, y: 0.54 }, { a0: 5.75, a1: 8.5, b0: RANGE.b1, b1: 45.05, y: 0.36 }, { a0: 5.75, a1: 8.85, b0: RANGE.b1, b1: 45.05, y: 0.18 },
];
export const RAMP = { a0: -0.75, a1: 5.75, b0: RANGE.b1 + 0.08, b1: 45.05, y: 0.54 } as const;

export const fenceA = (b: number): number => -31.38 - 0.0046 * (b + 5);
export const FENCE = {
  kerb: 0.28, runs: [[-35.1, -8.05], [-5.0, 35.1], [38.5, 70.3]], piers: [-35.1, -30.65, -26.2, -21.7, -17.2, -12.75, -0.44, 4.12, 8.72, 13.4, 18, 22.55, 27.12, 31.4, 43.15, 47.95, 52.25, 56.75, 61.25, 65.75], gates: [-8.05, -5.0, 35.1, 38.5], corner: 70.3,
} as const;
export const SIGNS = { institute: [[-6.9, 2.4], [-6.9, 3.8]], plaque: [-24.6, -7.3] } as const satisfies Record<string, unknown>;

export interface Piece { outline: readonly AB[]; top: number }
const at = (a0: number, b0: number, a1: number, b1: number, top: number): Piece => ({ outline: rect(a0, b0, a1, b1), top });
const under = (t: Tread): Piece => {
  const o = 0.08, wallB = t.b0 === N || t.b0 === S || t.b0 === RANGE.b1, right = t.a0 === E || t.a0 === KE;
  return at(wallB ? t.a0 + o : right ? t.a0 + 0.12 : t.a0 + o, wallB ? t.b0 + 0.12 : t.b0 + o, wallB ? t.a1 - o : right ? t.a1 - o : t.a1 - 0.12, t.b1 - o, t.y - 0.05);
};
export const PIECES: readonly Piece[] = [
  ...Object.values(CROSSES).map((c) => at(c.west, c.b0, c.east, c.b1, c.foot - 0.06)),
  at(RANGE.west, RANGE.b0, RANGE.east, RANGE.b1, RANGE.eave - 0.06),
  at(NORTH_X.a0, RANGE.b0, 1, NORTH_X.b1, NORTH_X.eave - 0.06), at(NORTH.neck, NORTH.b0, NORTH_X.a0 + 0.1, NORTH.b1, NORTH.eave - 0.06), at(NORTH.west, NORTH.b0, NORTH.neck + 0.1, NORTH.inner, NORTH.eave - 0.07),
  at(SOUTH_X.a0, 37.7, 1, SOUTH.b1, SOUTH_X.eave - 0.06), at(SOUTH_X.n0, SOUTH.b0, 1, 37.8, SOUTH_X.eave - 0.07), at(SOUTH.west, SOUTH.b0, SOUTH_X.a0 + 1, SOUTH.b1, SOUTH.eave - 0.06),
  ...TREADS.map(under),
  ...FENCE.runs.map(([b0, b1]): Piece => ({ outline: [[fenceA(b0) - 0.17, b0 + 0.05], [fenceA(b0) + 0.17, b0 + 0.05], [fenceA(b1) + 0.17, b1 - 0.05], [fenceA(b1) - 0.17, b1 - 0.05]], top: 0.1 })),
  at(-7.18, 2.45, -6.62, 3.75, 0.07), at(-25.03, -7.73, -24.17, -6.87, 0.07),
];
export const PASSAGES: readonly { at: AB; clear: number; outline: readonly AB[] }[] = [
  { at: [5, SLYPE.b], clear: SLYPE.clear, outline: rect(KW - 0.3, SLYPE.b - SLYPE.half - 0.04, KE + 0.3, SLYPE.b + SLYPE.half + 0.04) },
];
