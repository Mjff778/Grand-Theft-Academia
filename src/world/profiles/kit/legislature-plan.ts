import type { LocalXZ } from '../../appearance/profile.ts';

const A = (17 * Math.PI) / 180, COS = Math.cos(A), SIN = Math.sin(A);
export const uv = (u: number, v: number): LocalXZ => [u * COS + v * SIN, v * COS - u * SIN];
export type UV = readonly [u: number, v: number];
export const rect = (u0: number, v0: number, u1: number, v1: number): UV[] => [[u0, v0], [u1, v0], [u1, v1], [u0, v1]];
export const round = (u: number, v: number, r: number, n: number, turn = 0): UV[] =>
  Array.from({ length: n }, (_, i): UV => [u + r * Math.cos(turn + (2 * Math.PI * i) / n), v + r * Math.sin(turn + (2 * Math.PI * i) / n)]);
export const octagon = (u: number, v: number, r: number): UV[] => round(u, v, r / Math.cos(Math.PI / 8), 8, Math.PI / 8);

export const AXIS = -0.65;
export const TOWERS = { frontWest: [-14.9, 50.3], frontEast: [13.6, 50.3], rearWest: [-14.55, 24.1], rearEast: [12.9, 24.1] } as const satisfies Record<string, UV>;
export const SHAFT = 3.65, DRUM = 3.5;
export const LEDGE = 15.1, SQUARE_TOP = 30.3, DRUM_TOP = 37.5;
export const STACKS = [[-7, 1.1], [5.9, 1.1]] as const satisfies readonly UV[];
export const STACK_TOP = 43;
export const BOWS = { west: [-41.6, -23, 4.7], east: [40.6, -23.4, 4.4], northWest: [-21.7, -44.7, 5.1], northEast: [18.3, -44.8, 5.3] } as const;

export const EAVES = { westRange: 21.4, eastRange: 20.3, westPavilion: 28.2, eastPavilion: 26, westWing: 21.6, eastWing: 20.5, ends: 23.4, central: 33, north: 20.7 } as const;

export const PORCH = { v0: 51.6, v1: 56.3, spring: 4.55, under: 7.6, top: 10.6, floor: 1.2, landing: 0.4, arches: [[-8.1, 1.75], [AXIS, 2.8], [6.8, 1.75]] } as const;
export const SIDE = { v: 14.5, half: 5.8, west: { wall: -65.5, front: -74.5 }, east: { wall: 65.8, front: 74.9 }, under: 6.9, top: 9.3, floor: 1.36 } as const;
export const NORTH = { front: -68.85, back: -67.1, axis: -0.95, terrace: 0.9, porchTop: 6 } as const;

export interface Piece { outline: readonly UV[]; top: number;  under?: number; at?: UV }
const piece = (outline: readonly UV[], top: number): Piece => ({ outline, top });
const square = ([u, v]: UV, r: number): UV[] => rect(u - r, v - r, u + r, v + r);

const sidePorch = (d: -1 | 1): Piece[] => {
  const { wall, front } = d < 0 ? SIDE.west : SIDE.east, a = SIDE.v - SIDE.half, b = SIDE.v + SIDE.half, at = (u: number, v: number): UV => [front - d * u, v];
  return [
    piece([at(0, a), at(2.4, a), at(2.4, a + 1.4), at(1.5, a + 1.4), at(1.5, a + 2.8), at(0, a + 2.8)], SIDE.top),
    piece([at(0, b), at(2.4, b), at(2.4, b - 1.4), at(1.5, b - 1.4), at(1.5, b - 2.8), at(0, b - 2.8)], SIDE.top),
    piece([[wall, a], [wall + d * 2.9, a], [wall + d * 2.9, a + 1.4], [wall, a + 1.4]], SIDE.top),
    piece([[wall, b], [wall + d * 2.9, b], [wall + d * 2.9, b - 1.4], [wall, b - 1.4]], SIDE.top),
    { outline: [[wall, a], [front, a], [front, b], [wall, b]], top: SIDE.top, under: SIDE.under, at: [(wall + front) / 2, SIDE.v] },
  ];
};
const piers = (): Piece[] => {
  const e = PORCH.arches.map(([c, r]) => [c - r, c + r] as const), slots = [[e[0]![0] - 1.5, e[0]![0]], [e[0]![1], e[1]![0]], [e[1]![1], e[2]![0]], [e[2]![1], e[2]![1] + 1.5]] as const;
  return slots.map(([a, b]) => piece(rect(a + 0.12, 54.75, b - 0.12, 56.05), PORCH.top));
};

export const PIECES: readonly Piece[] = [
  ...Object.values(TOWERS).map(([u, v]) => piece(octagon(u, v, DRUM), DRUM_TOP)),
  ...Object.values(TOWERS).map((c) => piece(square(c, SHAFT), SQUARE_TOP)),
  piece(rect(-18.9, 45.9, -10.9, 54.5), LEDGE), piece(rect(9.6, 45.9, 17.6, 54.5), LEDGE),
  ...STACKS.map(([u, v]) => piece(round(u, v, 1.45, 14), STACK_TOP)),
  piece(rect(-17.6, 26.5, 16, PORCH.v0), EAVES.central),
  ...piers(),
  { outline: [[-11.45, 54.4], [-10.9, 54.4], [-10.9, PORCH.v0], [9.6, PORCH.v0], [9.6, 54.4], [10.15, 54.4], [10.15, PORCH.v1], [-11.45, PORCH.v1]], top: PORCH.top, under: PORCH.under, at: [AXIS, 53] },
  piece(rect(-12.2, 54.5, 11.4, 61.5), PORCH.landing),
  piece(rect(-18.4, -1.3, -8.1, 9), 25), piece(rect(6.6, -1.4, 16.6, 17), 25), piece(rect(-18.4, 2.9, 16.6, 26.5), 22),
  piece(rect(-61.3, 20.5, -44.4, 42.7), EAVES.westPavilion), piece(rect(46.8, 20, 62.9, 43.2), EAVES.eastPavilion), piece(rect(40.3, 20, 46.8, 36.5), EAVES.eastPavilion - 0.1),
  piece(rect(-65.5, 2.4, -44.5, 20.5), EAVES.westWing), piece(rect(43.2, 2.7, SIDE.east.wall, 20), EAVES.eastWing),
  piece([[-65.7, -31.8], [-57.5, -31.8], [-57.5, -35.3], [-41.6, -35.3], [-41.6, -13], [-65.7, -13]], EAVES.ends),
  piece([[40.6, -35.5], [56.5, -35.5], [56.5, -31.8], [64.9, -31.8], [64.9, -13], [40.6, -13]], EAVES.ends),
  piece(round(BOWS.west[0], BOWS.west[1], BOWS.west[2], 20, Math.PI / 20), EAVES.ends - 0.1), piece(round(BOWS.east[0], BOWS.east[1], BOWS.east[2], 20, Math.PI / 20), EAVES.ends - 0.1),
  piece(rect(-62.8, -13, -44.6, 2.4), EAVES.westWing - 0.1), piece(rect(43.2, -13, 62.8, 2.7), EAVES.eastWing - 0.1),
  piece(rect(-44.5, 2.3, -17.6, 30.2), EAVES.westRange), piece([[16, 2.5], [37.1, 2.5], [37.1, 0.5], [43.2, 0.5], [43.2, 20], [40.3, 20], [40.3, 29.6], [16, 29.6]], EAVES.eastRange),
  ...sidePorch(-1), ...sidePorch(1),
  piece(rect(-44, 30.2, -24.5, 36.6), 2.75),
  piece(rect(-65.4, -35.3, -57.5, -31.8), 6.6), piece(rect(56.5, -35.5, 64.6, -31.8), 6.6),
  piece(rect(-4.8, -4.3, 3.3, 2.9), 15), piece(rect(-4.8, -23.3, 3.3, -4.3), 17.3),
  piece([[-4.8, -23.3], [-17.9, -23.3], [-17.9, -32.5], [-20.7, -32.5], [-20.7, -38], [-21.5, -38], [-21.5, -52], [-20.7, -52], [-20.7, -57], [-19.8, -57], [-19.8, NORTH.back], [-17.3, NORTH.back],
    [-17.3, NORTH.front], [-7.5, NORTH.front], [-7.5, NORTH.back], [5.6, NORTH.back], [5.6, NORTH.front], [15.2, NORTH.front], [15.2, NORTH.back], [16.8, NORTH.back], [16.8, -57], [17.4, -57],
    [17.4, -51], [18.1, -51], [18.1, -38.7], [17.4, -38.7], [17.4, -32.7], [14.8, -32.7], [14.8, -23.3], [3.3, -23.3]], EAVES.north),
  piece(round(BOWS.northWest[0], BOWS.northWest[1], BOWS.northWest[2], 20, Math.PI / 20), 18.6), piece(round(BOWS.northEast[0], BOWS.northEast[1], BOWS.northEast[2], 20, Math.PI / 20), 18.6),
  piece(rect(-7.4, -69.4, 5.5, NORTH.back), NORTH.porchTop), piece(rect(-7.4, -72.4, 5.5, -69.4), NORTH.terrace - 0.05),
];
