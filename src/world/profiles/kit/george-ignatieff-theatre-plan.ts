import type { LocalXZ } from '../../appearance/profile.ts';
import type { CrystalPoint } from '../../appearance/parts/crystal.ts';
import { packGrid } from './pack-grid.ts';
import type { Face } from './stonework.ts';

export type AB = readonly [a: number, b: number];
const DEG = 16.1546, A0 = -13.3805, B0 = 11.1835;
const GRID = packGrid(DEG, [-114.45923, -327.26441]);
const cos = Math.cos((DEG * Math.PI) / 180), sin = Math.sin((DEG * Math.PI) / 180);
export const ab = (a: number, b: number): LocalXZ => GRID.at(a + A0, b + B0);
export const corner = (a: number, b: number): LocalXZ => GRID.corner(a + A0, b + B0);
export const at3 = (a: number, b: number, y: number): CrystalPoint => { const p = a + A0, q = b + B0; return [p * cos + q * sin, y, q * cos - p * sin]; };
export const wall = (l: AB, r: AB, inside: AB): Face =>
  GRID.wall([l[0] + A0, l[1] + B0], [r[0] + A0, r[1] + B0], [inside[0] + A0, inside[1] + B0]);

export const TERRACE = 1.62;
export const SEAM = -0.02;

export const LOUNGE = { front: -1.74, deep: 0.42, north: -24.56, south: -0.6, east: 3.5, skin: 0.12, top: 5.8 } as const;
export const FRONT = {
  plinth: TERRACE + 0.3, glass0: TERRACE + 0.52, glass1: TERRACE + 2.63, lintel: TERRACE + 3.17, courses: TERRACE + 3.7, soldiers: TERRACE + 4.28, coping: TERRACE + 4.41,
} as const;
export const THEATRE: readonly AB[] = [
  [3.5, -14.15], [9.1, -19.9], [20.3, -19.9], [20.3, -10.1], [21.3, -9.1], [21.3, -3.6], [18.3, -1.2], [18.3, SEAM], [6.3, SEAM], [6.3, -2.3], [3.5, -2.3],
];
export const THEATRE_TOP = 6.6;
export const WING = { a0: 20.3, a1: 24.1, a2: 25.6, b0: -16.4, b1: -9.8, cut0: -14.9, cut1: -10.9, top: 4.5, eave: 3.6 } as const;

export const BED: readonly [AB, AB] = [[-7.8, LOUNGE.north], [-3.3, -2.2]];
export const bedAt = (b: number): number => BED[0][0] + ((b - BED[0][1]) * (BED[1][0] - BED[0][0])) / (BED[1][1] - BED[0][1]);
export const BED_END = -6;

export interface Piece { outline: readonly AB[]; top: number }
const body = LOUNGE.front + LOUNGE.deep, { skin } = LOUNGE;
export const PIECES: readonly Piece[] = [
  { outline: THEATRE, top: THEATRE_TOP },
  { outline: [[body, LOUNGE.north + skin], [LOUNGE.east - skin, LOUNGE.north + skin], [LOUNGE.east - skin, -14.6], [5, -12], [5, -3], [7, -1.5], [7, SEAM], [0, SEAM], [0, LOUNGE.south - skin], [body, LOUNGE.south - skin]], top: LOUNGE.top },
  { outline: [[WING.a0 - 0.5, WING.b0], [WING.a1, WING.b0], [WING.a1, WING.b1], [WING.a0 - 0.5, WING.b1]], top: WING.top },
  { outline: [[WING.a1 - 0.3, WING.b0 + 0.12], [WING.a1, WING.b0 + 0.12], [WING.a2 - 0.12, WING.cut0], [WING.a2 - 0.12, WING.cut1], [WING.a1, WING.b1 - 0.15], [WING.a1 - 0.3, WING.b1 - 0.15]], top: 3.4 },
  { outline: [[body + 0.3, LOUNGE.north + skin], [bedAt(LOUNGE.north) + 0.15, LOUNGE.north + skin], [bedAt(BED_END) + 0.15, BED_END], [body + 0.3, BED_END]], top: 1.5 },
];
