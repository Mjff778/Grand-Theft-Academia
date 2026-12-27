import type { LocalXZ } from '../../appearance/profile.ts';
import { packGrid } from './pack-grid.ts';
import type { Face } from './stonework.ts';

export type UV = readonly [u: number, v: number];
const GRID = packGrid(15.8, [-149.4, 455.3]), U0 = -10.9, V0 = 14.4;
export const uv = (u: number, v: number): LocalXZ => GRID.at(u + U0, v + V0);
export const wall = (l: UV, r: UV, inside: UV = [13.3, -12]): Face =>
  GRID.wall([l[0] + U0, l[1] + V0], [r[0] + U0, r[1] + V0], [inside[0] + U0, inside[1] + V0]);
export const rect = (u0: number, v0: number, u1: number, v1: number): UV[] => [[u0, v0], [u1, v0], [u1, v1], [u0, v1]];

export const W = 26.6, D = 25.7;
export const LEDGE = 4.4, TOP = 17, DECK = 16.2, CORNER_TOP = 16.1, NORTH_TOP = 16.6;
export const DEEP = 0.7;
export const CUT = { x: 2.4, z: 2.5, cheek: 0.5 } as const;
export const END = { thick: 0.6, back: 0.4 } as const;
export const TOWERS = { w: [1.9, 7.6], e: [18.7, 24.4], v0: -29.4, v1: -24.7, top: 18.7, skin: 0.12 } as const;
export const FRONT = { mid: 13.33, step: 2.88 } as const, FLANK = { mid: -14.1, step: 3.13 } as const;
export const FRONT_OPEN = Array.from({ length: 9 }, (_, i) => 1.98 + i * 2.83), FLANK_OPEN = Array.from({ length: 8 }, (_, i) => -1.95 - i * 3.04);
export const OPEN = { w: 1.94, sill: 0.55, head: 2.95 } as const;
export const STEP = { u0: 3.5, u1: 9.7, v0: 0.2, v1: 4.9, top: 0.1 } as const;
export const NORTH = { deck: 3.85, u0: 8.6, u1: 10.1, n: 22, run: 0.28, edge: -29.3, wall: -28.4 } as const;
export const STAIR_FOOT = NORTH.edge - NORTH.n * NORTH.run;
export const PAD = { u0: 7.9, u1: 10.8, v0: STAIR_FOOT - 1.1, v1: STAIR_FOOT + 1.5, top: 0.1 } as const;

const { x, z, cheek } = CUT, NW = -(D - END.back);
const SOUTH: readonly UV[] = [[x, 0], [W - x, 0], [W - x, -cheek], [W - x - 0.65, -DEEP], [x + 0.65, -DEEP], [x, -cheek]];
const EAST: readonly UV[] = [[W, -z], [W, -D], [W - END.thick, -D], [W - END.thick, NW + DEEP], [W - DEEP, NW + DEEP], [W - DEEP, -z - 0.6], [W - cheek, -z]];
const WEST: readonly UV[] = [[0, -z], [cheek, -z], [DEEP, -z - 0.6], [DEEP, NW + DEEP], [END.thick, NW + DEEP], [END.thick, -D], [0, -D]];
const CORNER_W: readonly UV[] = [[x, -cheek], [x + 0.65, -DEEP], [DEEP, -z - 0.6], [cheek, -z]];
const CORNER_E: readonly UV[] = CORNER_W.map(([u, v]) => [W - u, v] as const);
export const CORE: readonly UV[] = [
  [x + 0.65, -DEEP], [W - x - 0.65, -DEEP], [W - DEEP, -z - 0.6], [W - DEEP, NW + DEEP], [DEEP, NW + DEEP], [DEEP, -z - 0.6],
];
const { skin } = TOWERS;
const tower = ([u0, u1]: readonly [number, number]): UV[] => rect(u0 + skin, TOWERS.v0 + skin, u1 - skin, TOWERS.v1);
export const PIECES: readonly { outline: readonly UV[]; top: number }[] = [
  { outline: tower(TOWERS.w), top: TOWERS.top - 0.1 }, { outline: tower(TOWERS.e), top: TOWERS.top - 0.1 },
  { outline: rect(TOWERS.w[1] - skin, NORTH.wall + skin, TOWERS.e[0] + skin, NW), top: NORTH.deck - 0.25 },
  { outline: rect(END.thick, NW, W - END.thick, NW + DEEP), top: NORTH_TOP - 0.05 }, { outline: CORE, top: DECK }, { outline: SOUTH, top: TOP },
  { outline: EAST, top: TOP }, { outline: WEST, top: TOP }, { outline: CORNER_W, top: CORNER_TOP }, { outline: CORNER_E, top: CORNER_TOP },
  { outline: rect(STEP.u0, STEP.v0, STEP.u1, STEP.v1), top: STEP.top }, { outline: rect(PAD.u0, PAD.v0, PAD.u1, PAD.v1), top: PAD.top },
];
export const IN_WALLS: readonly UV[] = [[13.3, -0.35], [W - 0.35, -12], [0.35, -12], [1.7, -1.7], [W - 1.7, -1.7]];
