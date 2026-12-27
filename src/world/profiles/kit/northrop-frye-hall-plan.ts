import type { LocalXZ } from '../../appearance/profile.ts';
import type { CrystalPoint } from '../../appearance/parts/crystal.ts';
import { packGrid } from './pack-grid.ts';

export type UV = readonly [u: number, v: number];
const GRID = packGrid(16, [286.79218, -390.33816]);
export const { at, corner, wall: gridWall } = GRID;
export const at3 = (u: number, y: number, v: number): CrystalPoint => { const p = at(u, v); return [p[0], y, p[1]]; };
export const rect = (u0: number, v0: number, u1: number, v1: number): UV[] => [[u0, v0], [u1, v0], [u1, v1], [u0, v1]];
export const local = (p: UV): LocalXZ => corner(p[0], p[1]);

export const MAIN = { w: -17.2, e: 20.2, n: -9.95, s: 12.3 } as const;
export const STAIR = { w: 4.38, e: 11.31, n: -12.83 } as const;
export const CORNER = { w: -20.7, n: 4.35, s: 10.4 } as const;
export const LOW = { w: -20.7, top: 2.3, rim: 2.52 } as const;
export const BASE = { s: 11.1, e: 20 } as const;

export const SOFFIT = 2.5, PORCH_TOP = 3, SILLS = [3.7, 7.6, 11.45] as const, TALL = 1.7, LEDGE = 13.35, TOP = 14.45;

export const PORCH = { deep: 1, side: 0.2, pier: 0.8, step: 0.15 } as const;
export const LOBBY = { s: 4.43, n: 2, back: 17.6 } as const;
export const NICHE = { s: -0.72, n: -2.65, back: 18.8 } as const;
export const SERVICE = { n: 2.1, back: -19.2, clear: 2.1 } as const;
export const WEST_DOOR = { v: 7.55, w: 2.4, h: 2.3 } as const;
export const EAST_DOOR = { v: 6.66, w: 3, h: 2.3 } as const;

const range = (n: number): number[] => Array.from({ length: n }, (_, i) => i);
export const SOUTH_WINDOWS: readonly (readonly [number, number])[] = [[-16.05, -13.75], ...range(10).map((i) => [-13.2 + i * 3.05, -10.7 + i * 3.05] as const), [17.3, 19.6]];
export const NORTH_WEST: readonly (readonly [number, number])[] = [[-16.35, -13.95], ...range(5).map((i) => [-13.35 + i * 3.06, -10.85 + i * 3.06] as const), [1.93, 3.16]];
export const NORTH_EAST: readonly (readonly [number, number])[] = [[12.4, 13.6], [14.05, 16.55], [17.05, 19.4]];
export const WEST_WINDOW = [-1.95, 2.8] as const, EAST_WINDOW = [-2.3, 4.2] as const;

export const BED_NW = { u0: -24.2, v0: -11.6, u1: 4.1 } as const;
export const BED_NE = { u0: 11.6, v0: -12.9, u1: 20.1 } as const;
export const BED_W = { u0: -24.2, v0: -9.4, v1: 1.2 } as const;
export const BED_E = { u1: 23.5, v0: -9.3, v1: -2.9, wall: 0.4 } as const;
export const GARDEN_WALL = { v0: 10.35, v1: 10.7, u1: 27.6, top: 1.1 } as const;
export const PLANTER = { u0: 19.9, v0: -19.4, u1: 22.6, v1: -16.8, top: 0.45 } as const;
export const STATUE = { at: [-8.95, -21.4], along: [-0.59, -0.807], out: [0.807, -0.59], half: [1.38, 1.03] } as const;
export const ROUND_BED = { at: [-30.3, -9.2], r: 1.5, top: 0.45 } as const;
export const ring = (r: number, n = 12): UV[] => range(n).map((i) => { const q = ((i + 0.5) / n) * Math.PI * 2; return [ROUND_BED.at[0] + Math.cos(q) * r, ROUND_BED.at[1] + Math.sin(q) * r] as const; });
export const seat = (a: number, b: number): UV => [STATUE.at[0] + STATUE.along[0] * a + STATUE.out[0] * b, STATUE.at[1] + STATUE.along[1] * a + STATUE.out[1] * b];

export interface Piece { outline: readonly UV[]; top: number;  under?: number; at?: UV }
const { w, e, n, s } = MAIN, side = PORCH.side, back = STAIR.n + PORCH.deep;
export const PIECES: readonly Piece[] = [
  { outline: [[w, n], [STAIR.w, n], [STAIR.w + side, n], [STAIR.w + side, back], [STAIR.e - side, back], [STAIR.e - side, n], [STAIR.e, n], [e, n], [e, n + 0.6], [BASE.e, n + 0.6], [BASE.e, NICHE.n], [NICHE.back, NICHE.n], [NICHE.back, NICHE.s],
    [BASE.e, NICHE.s], [BASE.e, LOBBY.n], [LOBBY.back, LOBBY.n], [LOBBY.back, LOBBY.s], [BASE.e, LOBBY.s], [BASE.e, BASE.s], [w, BASE.s], [w, CORNER.s], [CORNER.w, CORNER.s], [CORNER.w, CORNER.n], [w, CORNER.n]], top: LEDGE },
  { outline: [[w, BASE.s], [BASE.e, BASE.s], [BASE.e, LOBBY.s], [LOBBY.back, LOBBY.s], [LOBBY.back, LOBBY.n], [BASE.e, LOBBY.n], [BASE.e, NICHE.s], [NICHE.back, NICHE.s], [NICHE.back, NICHE.n], [BASE.e, NICHE.n], [BASE.e, n + 0.6], [e, n + 0.6], [e, s], [w, s]], top: LEDGE, under: SOFFIT, at: [0, (BASE.s + s) / 2] },
  { outline: [[STAIR.w, n], [STAIR.w, STAIR.n], [STAIR.e, STAIR.n], [STAIR.e, n], [STAIR.e - side, n], [STAIR.e - side, back], [STAIR.w + side, back], [STAIR.w + side, n]], top: LEDGE, under: PORCH_TOP, at: [7.8, STAIR.n + 0.5] },
  { outline: [[LOW.w, n], [w, n], [w, CORNER.n], [SERVICE.back, CORNER.n], [SERVICE.back, SERVICE.n], [LOW.w, SERVICE.n]], top: LOW.top },
  { outline: rect(LOW.w, SERVICE.n, SERVICE.back, CORNER.n), top: LOW.top, under: SERVICE.clear, at: [-20, 3.2] },
  { outline: rect(BED_NW.u0, BED_NW.v0, BED_NW.u1, n - 0.1), top: 0.1 }, { outline: rect(BED_NE.u0, BED_NE.v0, BED_NE.u1, n - 0.1), top: 0.1 },
  { outline: rect(BED_W.u0, BED_W.v0, LOW.w - 0.1, BED_W.v1), top: 0.1 }, { outline: rect(e + 0.1, BED_E.v0, BED_E.u1, BED_E.v1), top: BED_E.wall - 0.1 },
  { outline: rect(BASE.e + 0.3, GARDEN_WALL.v0, GARDEN_WALL.u1, GARDEN_WALL.v1), top: GARDEN_WALL.top },
  { outline: rect(PLANTER.u0, PLANTER.v0, PLANTER.u1, PLANTER.v1), top: PLANTER.top },
  { outline: ([[-1, -1], [1, -1], [1, 1], [-1, 1]] as const).map(([a, b]) => seat(a * (STATUE.half[0] - 0.07), b * (STATUE.half[1] - 0.07))), top: 0.08 },
  { outline: ring(ROUND_BED.r), top: ROUND_BED.top },
];
