import type { LocalXZ } from '../../appearance/profile.ts';

const A = (16.05 * Math.PI) / 180, COS = Math.cos(A), SIN = Math.sin(A);
export const uv = (u: number, v: number): LocalXZ => [u * COS + v * SIN, v * COS - u * SIN];
export type UV = readonly [u: number, v: number];
export const rect = (u0: number, v0: number, u1: number, v1: number): UV[] => [[u0, v0], [u1, v0], [u1, v1], [u0, v1]];

export const SLAB = { west: -74.7, east: 25.6, north: -25.3, south: -6.6, top: 25, plate: 28.2, bay: 6.1, storey: 4, sill: 5.2, rows: 5 } as const;
export const NEW = { west: -6.3, east: 35.9, north: -44.9, south: -14.6, soffit: 4.4, top: 18.2, recess: 2.2, recessWest: 21.4, recessSouth: -37 } as const;
export const WING = { west: -3.1, east: 33.5, north: -1.3, south: 54.6, base: 9, top: 18.1, rim: 19.7 } as const;

export interface Piece { outline: readonly UV[]; top: number;  at: UV }
export const PIECES = {
  westTower: { outline: rect(-78.6, -18.9, SLAB.west, SLAB.south), top: SLAB.plate, at: [-76.6, -12] },
  slab: { outline: rect(SLAB.west, SLAB.north, SLAB.east, SLAB.south), top: SLAB.top, at: [-40, -15] },
  expansion: { outline: [[NEW.west, NEW.north], [NEW.east, NEW.north], [NEW.east, NEW.south], [SLAB.east, NEW.south], [SLAB.east, SLAB.north], [NEW.west, SLAB.north]], top: NEW.top, at: [10, -34] },
  wing: {
    outline: [[WING.west, SLAB.south], [20.9, SLAB.south], [20.9, WING.north], [WING.east, WING.north], [WING.east, WING.south], [19.7, WING.south], [19.7, 59.2], [6.8, 59.2], [6.8, WING.south], [WING.west, WING.south]],
    top: WING.top, at: [15, 25],
  },
  stairFoot: { outline: rect(20.2, WING.south, 24.2, 60.9), top: 7.7, at: [22, 58] },
} satisfies Record<string, Piece>;
