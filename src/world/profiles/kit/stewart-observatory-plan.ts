import type { LocalXZ } from '../../appearance/profile.ts';

const A = (11.3 * Math.PI) / 180, COS = Math.cos(A), SIN = Math.sin(A);
const O = [-8.02, 3.21] as const;
export const uv = (u: number, v: number): LocalXZ => [O[0] + u * COS + v * SIN, O[1] - u * SIN + v * COS];
export type UV = readonly [u: number, v: number];
export const rect = (u0: number, v0: number, u1: number, v1: number): UV[] => [[u0, v0], [u1, v0], [u1, v1], [u0, v1]];

export const TOWER = { u0: 0.48, v0: 0.63, u1: 5.82, v1: 5.97, top: 11.6 } as const;
export const TOWER_MID: UV = [3.15, 3.3];
export const WING = { west: 1.04, north: -10.9, east: 13.75, south: 5.85, top: 4.85 } as const;
export const PORCH = { face: 0.55, v0: -7.05, v1: -3.2, door: -5.13, top: 4.9 } as const;
export const ANNEX = { corners: [[13.75, -1.2], [20.0, 0.1], [18.75, 5.2], [13.75, 4.05]] as readonly UV[], top: 3.65, ridge: 5.15 } as const;

export const PIECES: readonly { outline: readonly UV[]; top: number }[] = [
  { outline: rect(TOWER.u0, TOWER.v0, TOWER.u1, TOWER.v1), top: TOWER.top },
  { outline: rect(PORCH.face, PORCH.v0, WING.west, PORCH.v1), top: PORCH.top },
  { outline: [[WING.west, WING.north], [WING.east, WING.north], [WING.east, WING.south], [TOWER.u1, WING.south], [TOWER.u1, TOWER.v0], [WING.west, TOWER.v0]], top: WING.top },
  { outline: ANNEX.corners, top: ANNEX.top },
];
