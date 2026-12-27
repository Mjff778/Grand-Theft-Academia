import type { LocalXZ } from '../../appearance/profile.ts';
import { packGrid } from './pack-grid.ts';
import type { Face } from './stonework.ts';

export type UV = readonly [u: number, v: number];
const GRID = packGrid(16.7, [256.86337, 457.04402]);
const A0 = -10.18, B0 = -13.24;
export const at = (u: number, v: number): LocalXZ => GRID.at(A0 + u, B0 + v);
export const corner = (u: number, v: number): LocalXZ => GRID.corner(A0 + u, B0 + v);
export const rect = (u0: number, v0: number, u1: number, v1: number): UV[] => [[u0, v0], [u1, v0], [u1, v1], [u0, v1]];

export const SIZE = { u: 21.5, v: 27.3 } as const;
export const BACK = 0.3;
export const PAVILION = 4.2;
export const RECESS = { u0: PAVILION, u1: SIZE.u - PAVILION, y0: 7.1, y1: 14.6, back: 1.35 } as const;
export const GUTTER = 20, ROOF = 24.3;
export const TOWER = { u1: 25, v0: 11.45, v1: 16.05, top: 19.5 } as const;
export const LINK = { u0: -3.65, v0: 8, v1: 17, y0: 3.85, y1: 9.95 } as const;

export interface Piece { outline: readonly UV[]; top: number }
const { u: W, v: L } = SIZE, b = BACK;
export const PIECES: readonly Piece[] = [
  { outline: [[b, b], [RECESS.u0, b], [RECESS.u0, RECESS.back], [RECESS.u1, RECESS.back], [RECESS.u1, b], [W - b, b], [W - b, L - b], [b, L - b]], top: GUTTER },
  { outline: rect(RECESS.u0, b, RECESS.u1, RECESS.back + 0.5), top: RECESS.y0 },
  { outline: rect(W - 1, TOWER.v0, TOWER.u1, TOWER.v1), top: TOWER.top },
  { outline: rect(LINK.u0, LINK.v0, 1, LINK.v1), top: LINK.y1 },
];
export const PASSAGE = { at: at((LINK.u0 + b) / 2, (LINK.v0 + LINK.v1) / 2), clear: LINK.y0, outline: rect(LINK.u0 - 0.5, LINK.v0 - 0.5, b, LINK.v1 + 0.5).map(([u, v]) => at(u, v)) } as const;

export interface Side { F: Face; s(at: number): number }
export function side(l: UV, r: UV): Side {
  const du = r[0] - l[0], dv = r[1] - l[1], n = Math.hypot(du, dv);
  const F = GRID.wall([A0 + l[0], B0 + l[1]], [A0 + r[0], B0 + r[1]], [A0 + (l[0] + r[0]) / 2 + (dv / n) * 2, B0 + (l[1] + r[1]) / 2 - (du / n) * 2]);
  return { F, s: (p) => (Math.abs(du) > Math.abs(dv) ? (p - l[0]) * Math.sign(du) : (p - l[1]) * Math.sign(dv)) };
}
