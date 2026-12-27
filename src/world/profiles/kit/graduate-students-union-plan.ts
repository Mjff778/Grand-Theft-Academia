import type { LocalXZ } from '../../appearance/profile.ts';
import { packGrid } from './pack-grid.ts';

export type AB = readonly [a: number, b: number];
const GRID = packGrid(15.8, [-371.65453437, 232.07069657]);
export const { at: ab, wall } = GRID;
export const corner = ([a, b]: AB): LocalXZ => GRID.corner(a, b);
export const rect = (a0: number, b0: number, a1: number, b1: number): AB[] => [[a0, b0], [a1, b0], [a1, b1], [a0, b1]];

export const W = -6.05, E = 6.45, S = 13.55, N = -13.55, OVER = 0.65;
export const EAVES = 6.88, SOFFIT = 6.7, GYM_EAVES = 6.55, GYM_SOFFIT = 6.37, RIDGE = 10.55;
export const JOIN = S - 7.3;
export const STRING = [6.03, 6.21] as const, STONE_BAND = [0.73, 1.02] as const;
export const GABLE = { a0: W + 4.17, a1: W + 8.44, pier: 0.58, out: 0.2, foot: 8.7, crown: 9.42, piers: 8.83 } as const;
export const SIDE_WEST = { b: S - 7.3, half: 1.85, foot: 8.25, crown: 9.36 } as const, SIDE_EAST = { b: S - 8.05, half: 1.6, foot: 8.25, crown: 9.2 } as const;
export const CHIMNEY = { a0: W - 0.12, a1: W + 1, b0: S - 5.35, b1: S - 4.2, top: 10.3 } as const;
export const BOX = { b: -18.4, top: 3.8 } as const;
export const YARD = { a0: -6.85, walk: 2.75, a1: 5.5, b: 19.3, top: 0.15 } as const;
export const DOOR = W + 9.8, DOORSTEP = { half: 1.36, out: 0.42, top: 0.3 } as const;

const piece = (outline: AB[], top: number) => ({ outline, top });
export const PIECES = [
  piece(rect(CHIMNEY.a0, CHIMNEY.b0, CHIMNEY.a1, CHIMNEY.b1), CHIMNEY.top),
  piece(rect(GABLE.a0, S - 0.45, GABLE.a1, S), GABLE.foot),
  piece(rect(W, SIDE_WEST.b - SIDE_WEST.half, W + 0.45, SIDE_WEST.b + SIDE_WEST.half), SIDE_WEST.foot),
  piece(rect(E - 0.45, SIDE_EAST.b - SIDE_EAST.half, E, SIDE_EAST.b + SIDE_EAST.half), SIDE_EAST.foot),
  piece(rect(W, JOIN, E, S), SOFFIT), piece(rect(W, N, E, JOIN), GYM_SOFFIT), piece(rect(W, BOX.b, E, N), BOX.top),
  piece(rect(YARD.a0 + 0.08, S + 0.12, YARD.a1, YARD.b - 0.08), YARD.top - 0.05),
  piece(rect(DOOR - DOORSTEP.half + 0.08, S + 0.12, DOOR + DOORSTEP.half - 0.08, S + DOORSTEP.out - 0.05), DOORSTEP.top - 0.05),
];
