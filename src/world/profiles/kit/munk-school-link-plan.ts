import type { LocalXZ } from '../../appearance/profile.ts';
import { CENTRE as OLD, DEG, rect, type AB } from './munk-school-observatory-plan.ts';
import { packGrid } from './pack-grid.ts';
import { face, type Face } from './stonework.ts';

export const CENTRE: LocalXZ = [-232.5, -493.65];
const turn = (Math.PI / 180) * DEG, C = Math.cos(turn), S = Math.sin(turn), dx = CENTRE[0] - OLD[0], dz = CENTRE[1] - OLD[1], A0 = dx * C - dz * S, B0 = dx * S + dz * C;
const GRID = packGrid(DEG, CENTRE);
export const corner = (a: number, b: number): LocalXZ => GRID.corner(a - A0, b - B0);
export const ab = (a: number, b: number): LocalXZ => GRID.at(a - A0, b - B0);
export const exact = (a: number, b: number): LocalXZ => [(a - A0) * C + (b - B0) * S, (b - B0) * C - (a - A0) * S];
export const plane = (l: AB, r: AB): Face => { const da = r[0] - l[0], db = r[1] - l[1], n = Math.hypot(da, db); return face(exact(...l), exact(...r), exact((l[0] + r[0]) / 2 + db / n, (l[1] + r[1]) / 2 - da / n)); };

export const SOUTH = 17.75;
export const BLOCK = { a0: -17.1, a1: -8.8, b: 11.7, top: 13.55, screen: 15.6 } as const;
export const SLOT = { a0: -8.9, a1: -8.25, b: 12.25, top: 13.3 } as const;
export const SHAFT = { a0: -8.35, a1: -3.4, b: 12.2, top: 15.9 } as const;
export const NECK = { a0: -8.35, a1: -3.4, b: 10.45, top: 9.95 } as const;
export const HALL = { a0: -3.45, a1: 2.6, b: 10.75, top: 8.5, roof: { a0: -2.9, a1: 4.05, y0: 8.5, y1: 9.1 } } as const;

export interface Piece { outline: readonly AB[]; top: number }
export const PIECES: readonly Piece[] = [
  { outline: rect(SHAFT.a0, SHAFT.b, SHAFT.a1, SOUTH), top: SHAFT.top }, { outline: rect(BLOCK.a0, BLOCK.b, BLOCK.a1, SOUTH), top: BLOCK.top },
  { outline: rect(BLOCK.a1, SLOT.b, SHAFT.a0, SOUTH), top: SLOT.top }, { outline: rect(NECK.a0, NECK.b, NECK.a1, SHAFT.b), top: NECK.top }, { outline: rect(SHAFT.a1, HALL.b, HALL.a1, SOUTH), top: HALL.top },
];
