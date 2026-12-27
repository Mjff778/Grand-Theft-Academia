import type { LocalXZ } from '../../appearance/profile.ts';
import { packGrid } from './pack-grid.ts';
import { face, type Face } from './stonework.ts';

export const CENTRE: LocalXZ = [-248.75532, -498.65261];
const GRID = packGrid(0, CENTRE);
export type XZ = readonly [x: number, z: number];
export const corner = ([x, z]: XZ): LocalXZ => GRID.corner(x - CENTRE[0], z - CENTRE[1]);
export const at = (x: number, z: number): LocalXZ => [x - CENTRE[0], z - CENTRE[1]];
export const plane = (l: XZ, r: XZ): Face => { const dx = r[0] - l[0], dz = r[1] - l[1], n = Math.hypot(dx, dz); return face(at(...l), at(...r), at((l[0] + r[0]) / 2 + dz / n, (l[1] + r[1]) / 2 - dx / n)); };
export const rect = (x0: number, z0: number, x1: number, z1: number): XZ[] => [[x0, z0], [x1, z0], [x1, z1], [x0, z1]];

export const RANGE = { x0: -252.2, x1: -247.7, z0: -503, z1: -493.3, top: 2.1, ridge: 4.62 } as const;
export const WING = { x0: -247.7, x1: -244.4, z0: -501.2, z1: -495.5, top: 2.1, ridge: 4.55 } as const;
export const PASSAGE = { x0: -247.7, x1: -241.1, z0: -494.9, z1: -492.7, top: 3.1 } as const;
export interface Piece { outline: readonly XZ[]; top: number }
export const PIECES: readonly Piece[] = [PASSAGE, RANGE, WING].map(({ x0, x1, z0, z1, top }) => ({ outline: rect(x0, z0, x1, z1), top }));
