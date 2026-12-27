import type { ReliefBar } from '../../appearance/parts/relief-panels.ts';
import type { LocalXZ } from '../../appearance/profile.ts';

const A = (16.4 * Math.PI) / 180, COS = Math.cos(A), SIN = Math.sin(A);
export const uv = (u: number, v: number): LocalXZ => [u * COS + v * SIN, v * COS - u * SIN];
export type UV = readonly [u: number, v: number];
export const rect = (u0: number, v0: number, u1: number, v1: number): UV[] => [[u0, v0], [u1, v0], [u1, v1], [u0, v1]];

export const SEGMENTS = {
  west: rect(-26.8, -10.1, 12.4, 28.5), middle: rect(14.9, -1.8, 54.1, 37.8), east: rect(57, 9.1, 95.8, 47.6),
  neckWest: rect(12.4, 0.3, 14.9, 26.9), neckEast: rect(54.1, 11.2, 57, 37),
} as const;
export const SLAB = { loggia: 27.2, band: 29.1, top: 36, foot: 6.75, storey: 4.05, sill: 7.2, rows: 5, bay: 3.92 } as const;

export const PASSAGE = { ceiling: 4.05, glass: -37.6, floor: 0.9, end: 18.5 } as const;

export interface Piece { outline: readonly UV[]; top: number;  at: UV }
const piece = (outline: readonly UV[], top: number, at?: UV): Piece => ({
  outline, top, at: at ?? [outline.reduce((s, p) => s + p[0], 0) / outline.length, outline.reduce((s, p) => s + p[1], 0) / outline.length],
});
export const PIECES = {
  slab: piece([[-26.8, -10.1], [12.4, -10.1], [12.4, 0.3], [14.9, 0.3], [14.9, -1.8], [54.1, -1.8], [54.1, 11.2], [57, 11.2], [57, 9.1], [95.8, 9.1],
    [95.8, 47.6], [57, 47.6], [57, 37], [54.1, 37], [54.1, 37.8], [14.9, 37.8], [14.9, 26.9], [12.4, 26.9], [12.4, 28.5], [-26.8, 28.5]], SLAB.loggia, [30, 18]),
  stairSW: piece([[11.6, 28.5], [12.4, 28.5], [12.4, 26.9], [14.9, 26.9], [14.9, 34.5], [11.6, 34.5]], 31.3, [13.2, 31]),
  stairSE: piece([[53.1, 37.8], [54.1, 37.8], [54.1, 37], [57, 37], [57, 45], [53.1, 45]], 31.3, [55, 41]),
  stairNW: piece([[12.4, -7.4], [16.6, -7.4], [16.6, -1.8], [14.9, -1.8], [14.9, 0.3], [12.4, 0.3]], 27.6, [14, -4]),
  stairNE: piece([[54.1, 1.2], [58.4, 1.2], [58.4, 9.1], [57, 9.1], [57, 11.2], [54.1, 11.2]], 27.6, [56, 5]),
  stairEast: piece(rect(95.8, 22.3, 99.1, 39.7), 31.3),
  stairWest: piece(rect(-30.4, -5.3, -26.8, 11.7), 31.3),
  southWest: piece(rect(-35.2, 11.7, -26.8, 28.5), 19),
  lectures: piece(rect(-60.4, -35.9, -28.8, 12.2), 23.6, [-45, -10]),
  lecturesWest: piece(rect(-65.3, -23.3, -60.4, 2), 18.1),
  low: piece([[-72.4, -46.6], [-27.2, -46.6], [-27.2, -47.2], [-16.2, -47.2], [-16.2, -10.1], [-26.8, -10.1], [-26.8, 25], [-72.4, 25]], 14.5, [-68, 10]),
  westFoot: piece(rect(-74.6, -42.1, -72.4, 19.2), 3),
  auditoriums: piece(rect(-16.2, -30, 27.2, -9.5), 12.7),
  entrance: piece(rect(-16.2, -44, 16.2, -30), 10.3, [0, -34]),
  balcony: piece(rect(-16.2, -47, 8.9, -44), 6.45),
  landing: piece(rect(8.9, -47.35, PASSAGE.end, -43.4), 0.8, [17.5, -45]),
  passageEnd: piece(rect(16.2, -43.4, 18.4, -30), 6.4),
  link: piece(rect(12.4, -9.5, 27.2, -1.8), 10.4, [22, -5]),
  canopyNE: piece(rect(49.1, -6.9, 65.2, 9.3), 5.4, [62, 0]),
  terrace: piece(rect(-21, -57, 4.4, -47), 0.8, [-10, -52]),
  seats: piece([[-21, -58.6], [-21, -57.7], [-43.6, -62.2], [-43.6, -63.1]], 0.8),
  seatFoot: piece([[-21, -59.4], [-21, -58.6], [-43.6, -63.1], [-43.6, -63.9]], 0.4),
  rampWall: piece([[-7.4, -65], [-6.3, -65], [-6.3, -57], [-7.4, -57]], 0.4),
  planting: piece(rect(1.45, -67, 4.35, -57), 0.3),
  longSeat: piece([[-12.2, -65], [-11.5, -65.3], [-18.9, -84.3], [-19.6, -84]], 0.5),
} satisfies Record<string, Piece>;

const chance = (seed: number, i: number): number => { const x = Math.sin(seed * 127.1 + i * 311.7) * 43758.5453; return x - Math.floor(x); };
const r2 = (n: number) => +n.toFixed(2);

export function bars(seed: number, s0: number, s1: number, y0: number, y1: number, pitch: number): ReliefBar[] {
  const n = Math.max(1, Math.round((s1 - s0) / pitch)), step = (s1 - s0) / n, tall = y1 - y0;
  return Array.from({ length: n }, (_, i): ReliefBar => {
    const w = step * (0.32 + 0.3 * chance(seed, i)), h = tall * (0.62 + 0.36 * chance(seed + 9, i)), hangs = chance(seed + 5, i) > 0.45;
    return [r2(s0 + i * step + (step - w) * chance(seed + 3, i)), r2(hangs ? y1 - h : y0), r2(w), r2(h), r2(0.12 + 0.15 * chance(seed + 7, i))];
  });
}
