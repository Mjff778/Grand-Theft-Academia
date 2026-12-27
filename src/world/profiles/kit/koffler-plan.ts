import type { LocalXZ } from '../../appearance/profile.ts';

const A = (16.25 * Math.PI) / 180, COS = Math.cos(A), SIN = Math.sin(A), U0 = 25.28, V0 = 64.08;
export const uv = (u: number, v: number): LocalXZ => [(u - U0) * COS + (v - V0) * SIN, (v - V0) * COS - (u - U0) * SIN];
export type UV = readonly [u: number, v: number];
export const rect = (u0: number, v0: number, u1: number, v1: number): UV[] => [[u0, v0], [u1, v0], [u1, v1], [u0, v1]];

export const PAVILIONS = { east: 40.2, west: -0.1, middle: 20.05, half: 6.9, wall: 99.6, face: 100.2 } as const;
export const PORCH = { v: 39.7, half: 5.3, face: 48.6 } as const;

export type Wall = 'buff' | 'sooty' | 'stone';
export interface Piece { outline: readonly UV[]; top: number; wall: Wall;  at: UV }
const piece = (outline: readonly UV[], top: number, wall: Wall, at?: UV): Piece => ({
  outline, top, wall, at: at ?? [outline.reduce((s, p) => s + p[0], 0) / outline.length, outline.reduce((s, p) => s + p[1], 0) / outline.length],
});
const P = PAVILIONS;
export const PIECES = {
  south: piece(rect(-8.4, 82.4, 48.5, P.wall), 14.3, 'buff'),
  parapetS: piece(rect(-8.4, 99.1, 48.5, P.wall), 15.6, 'buff'),
  parapetE: piece(rect(48, 82.4, 48.5, 99.1), 15.6, 'buff', [48.25, 83]), parapetW: piece(rect(-8.4, 82.4, -7.9, 99.1), 15.6, 'buff', [-8.15, 83]),
  headE: piece(rect(48, 85.8, 48.5, 95.4), 16.5, 'buff'), headW: piece(rect(-8.4, 85.8, -7.9, 95.4), 16.5, 'buff'),
  pavilionE: piece(rect(P.east - P.half, P.wall, 48.5, P.face), 15.6, 'buff'), pavilionW: piece(rect(-8.4, P.wall, P.west + P.half, P.face), 15.6, 'buff'),
  wing: piece(rect(35.5, 45, 47.5, 82.4), 13.4, 'buff'), wingParapet: piece(rect(47.5, 45, 48, 82.4), 14, 'buff'),
  middle: piece(rect(16, 43.7, 35.5, 76.5), 12.6, 'sooty'), back: piece(rect(15.2, 72, 35.5, 82.4), 12.9, 'sooty', [31, 79]),
  penthouse: piece(rect(13.9, 76.5, 27, 82.4), 17.8, 'buff'), west: piece(rect(8, 43.7, 16, 72), 12.5, 'sooty'), stair: piece(rect(5.1, 72, 15.2, 82.4), 12.5, 'sooty', [8, 77]),
  annexS: piece(rect(-2.8, 67.2, 5.1, 82.4), 5.7, 'sooty'), annexN: piece(rect(2.2, 50.8, 8, 64), 5.1, 'sooty'), lift: piece(rect(-2, 51.4, 2.2, 54.6), 6.4, 'sooty'),
  chimney: piece(rect(0, 81.7, 1.7, 83.4), 19, 'sooty'),
  tower: piece(rect(35.3, 34.4, 44, 45), 18.8, 'buff'),
  porch: piece(rect(44, PORCH.v - PORCH.half, PORCH.face, PORCH.v + PORCH.half), 15.8, 'sooty', [44.6, 40]), attic: piece(rect(45.4, 35.6, PORCH.face, 43.8), 16.9, 'sooty'),
  east: piece(rect(35.3, 23.5, 47.5, 34.4), 14.1, 'sooty', [40, 28]), eastParapet: piece(rect(47.5, 20, 48, 34.4), 14.4, 'sooty'),
  north: piece(rect(11.6, 12.1, 47, 23.5), 14.1, 'sooty', [25, 18]), corner: piece(rect(46, 12.4, PORCH.face, 20), 14.9, 'sooty', [47.5, 16]),
  well: piece(rect(16, 23.5, 35.3, 43.7), 6.4, 'sooty'),
  landing: piece(rect(P.east - 4.9, P.face, P.east + 4.9, 103.6), 1.2, 'stone'),
} satisfies Record<string, Piece>;
