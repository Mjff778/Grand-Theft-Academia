import type { LocalXZ } from '../../appearance/profile.ts';

const A = (17 * Math.PI) / 180, COS = Math.cos(A), SIN = Math.sin(A);
export const uv = (u: number, v: number): LocalXZ => [u * COS + v * SIN, v * COS - u * SIN];
type UV = readonly [u: number, v: number];
export const rect = (u0: number, v0: number, u1: number, v1: number): UV[] => [[u0, v0], [u1, v0], [u1, v1], [u0, v1]];

export const TOWER_V = -5.35, PORCH_V = -5.7;
export const FOUNTAIN = { u: -5, v: 5, r: 2 } as const;

export interface Piece { outline: readonly UV[]; top: number }
export interface Rubble { outline: LocalXZ[]; top: number; lift?: { at: LocalXZ; clear: number } }
const piece = (outline: readonly UV[], top: number): Piece => ({ outline, top });
export const PIECES = {
  turretNW: piece(rect(-32.3, -11.25, -29.4, -8.35), 21.9),
  turretSW: piece(rect(-32.3, -2.35, -29.4, 0.55), 21.9),
  turretNE: piece(rect(-22.9, -11.25, -20, -8.35), 21.9),
  turretSE: piece(rect(-22.9, -2.35, -20, 0.55), 21.9),
  tower: piece(rect(-31.7, -10.9, -20.6, 0.2), 19.6),
  common: piece(rect(-20.6, -10.9, -17, 0.2), 8.6),
  diningNW: piece(rect(-32.2, -33.1, -28.6, -28.7), 13.9),
  diningNE: piece(rect(-23.8, -33.1, -20.8, -30.1), 13.9),
  dining: piece(rect(-31.3, -32.8, -21.2, -10.9), 12.4),
  kitchens: piece(rect(-21.2, -28.8, -17.2, -10.9), 7.8),
  flatBlock: piece(rect(-8.2, 21.4, -2.2, 33.2), 13.9),
  west: piece(rect(-31.3, 0.2, -20.4, 34), 12),
  westGable: piece(rect(-33.1, 22.2, -31.3, 31.9), 12),
  south: piece(rect(-20.4, 21.6, 17, 32.8), 11.9),
  belfry: piece(rect(18.6, 21.9, 27.6, 30.7), 22.4),
  chapelNE: piece(rect(25.9, 4.5, 29.2, 8.1), 14.4),
  chapelNW: piece(rect(16.4, 4.5, 19.6, 8.1), 14.4),
  transept: piece(rect(28.5, 21, 29.7, 29.3), 13.2),
  chapel: piece(rect(17, 4.8, 28.5, 34.2), 12.4),
  librarySE: piece(rect(25.9, -19.3, 29.2, -15.7), 14.4),
  librarySW: piece(rect(16.4, -19.3, 19.6, -15.7), 14.4),
  libraryNE: piece(rect(25.9, -47.7, 29.2, -42.7), 14.2),
  library: piece(rect(17, -47.4, 28.5, -15.8), 12.2),
  mapRoom: piece(rect(7.3, -47.4, 17, -33.1), 12.3),
  porchN: piece(rect(25, PORCH_V - 4.6, 27.6, PORCH_V - 2.3), 8.7),
  porchS: piece(rect(25, PORCH_V + 2.3, 27.6, PORCH_V + 4.6), 8.7),
  porch: piece(rect(25, PORCH_V - 2.3, 26.5, PORCH_V + 2.3), 8.2),
  footN: piece(rect(25, -15.8, 27.8, -13.6), 9.4),
  footS: piece(rect(25, 2.4, 27.8, 4.8), 9.4),
  hall: piece(rect(10.4, -15.8, 25, 4.8), 8.2),
  officesNorth: piece(rect(10.4, -33.1, 17, -15.8), 8.4),
  officesSouth: piece(rect(10.4, 4.8, 17, 21.6), 7.1),
  cloister: piece(rect(-17, -7.9, 10.4, -2.9), 0.42),
  terrace: piece(rect(-37.6, TOWER_V - 2.8, -31.7, TOWER_V + 2.8), 0.72),
  fountain: piece(Array.from({ length: 12 }, (_, i): UV => { const q = (i * Math.PI) / 6; return [FOUNTAIN.u + FOUNTAIN.r * Math.cos(q), FOUNTAIN.v + FOUNTAIN.r * Math.sin(q)]; }), 0.2),
} satisfies Record<string, Piece>;
