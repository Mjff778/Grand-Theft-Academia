import type { LocalXZ } from '../../appearance/profile.ts';

const A = (16.5 * Math.PI) / 180, COS = Math.cos(A), SIN = Math.sin(A);
export const uv = (u: number, v: number): LocalXZ => [u * COS + v * SIN, v * COS - u * SIN];
export type UV = readonly [u: number, v: number];
export const rect = (u0: number, v0: number, u1: number, v1: number): UV[] => [[u0, v0], [u1, v0], [u1, v1], [u0, v1]];

export const BAYS = { south: 24, north: -4.8, n: 7, pitch: 28.8 / 7 } as const;
export const APSE: readonly UV[] = [[-8.6, -29.4], [-3.9, -31.2], [-0.1, -31.6], [4.9, -30.8], [8.9, -28.9]];
export const TURRETS: readonly UV[] = [[-9, -30.2], [9.3, -29.8]];

export interface Piece { outline: readonly UV[]; top: number;  at: UV }
const piece = (outline: readonly UV[], top: number, at?: UV): Piece => ({
  outline, top, at: at ?? [outline.reduce((s, p) => s + p[0], 0) / outline.length, outline.reduce((s, p) => s + p[1], 0) / outline.length],
});
const buttress = (i: number): Piece => { const v = BAYS.south - i * BAYS.pitch; return piece(rect(8.9, v - 0.46, 9.65, v + 0.46), 13.4, [9.3, v]); };
const prop = ([u, v]: UV): Piece => piece(rect(u - 0.5, v - 0.75, u + 0.5, v + 0.6), 8.9, [u, v - 0.6]);
export const PIECES = {
  range: piece(rect(-11.3, BAYS.north, 8.9, BAYS.south), 18.2),
  pavilionS: piece(rect(-11.3, 24, 9.7, 31.5), 18.4),
  pavilionN: piece(rect(-11.3, -11.7, 9.7, BAYS.north), 18.4),
  gableN: piece(rect(-5.7, -16, 2, -11.7), 17.4),
  penthouse: piece(rect(-9.4, 14.9, 0.3, 20.7), 21.6),
  lift: piece(rect(-6.2, 8.7, -3.2, 12.6), 21.3),
  leanTo: piece(rect(8.9, BAYS.north, 10.3, 19.9), 4.5, [10, 8]),
  porch: piece(rect(8.9, 19.9, 10.9, 23.9), 3.9, [10.5, 21.9]),
  theatre: piece([...APSE, [8.9, -11.7], [-8.6, -11.7]], 10.1, [0, -24]),
  turretW: piece(rect(TURRETS[0]![0] - 1.1, TURRETS[0]![1] - 1.1, TURRETS[0]![0] + 1.1, TURRETS[0]![1] + 1.1), 11.4),
  turretE: piece(rect(TURRETS[1]![0] - 1.1, TURRETS[1]![1] - 1.1, TURRETS[1]![0] + 1.1, TURRETS[1]![1] + 1.1), 11.4),
  tower: piece(rect(-15.1, 19.8, -11.3, 25.4), 14.5),
  b1: buttress(1), b2: buttress(2), b3: buttress(3), b4: buttress(4), b5: buttress(5), b6: buttress(6),
  p1: prop(APSE[1]!), p2: prop(APSE[2]!), p3: prop(APSE[3]!),
} satisfies Record<string, Piece>;
