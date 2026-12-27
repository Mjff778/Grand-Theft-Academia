import type { CrystalPoint } from '../../appearance/parts/crystal.ts';
import type { LocalXZ } from '../../appearance/profile.ts';
import { packGrid } from './pack-grid.ts';
import { face, type Face } from './stonework.ts';

export type ES = readonly [e: number, s: number];
export const TURN = 16.8;
const GRID = packGrid(TURN, [172.19452, -610.1023]), A0 = -14.5134, B0 = -28.7182;
const COS = Math.cos((TURN * Math.PI) / 180), SIN = Math.sin((TURN * Math.PI) / 180);
export const P = (e: number, s: number): LocalXZ => { const a = e + A0, b = s + B0; return [a * COS + b * SIN, b * COS - a * SIN]; };
export const P3 = (e: number, y: number, s: number): CrystalPoint => { const p = P(e, s); return [p[0], y, p[1]]; };
export const corner = (p: ES): LocalXZ => GRID.corner(p[0] + A0, p[1] + B0);
export const INSIDE = P(8, 28);
export const line = (l: ES, r: ES, inside: LocalXZ = INSIDE): Face => face(P(...l), P(...r), inside);
export const packed = (l: ES, r: ES, inside: LocalXZ = INSIDE): Face => face(corner(l), corner(r), inside);
export const rect = (e0: number, s0: number, e1: number, s1: number): ES[] => [[e0, s0], [e1, s0], [e1, s1], [e0, s1]];

export const LEDGE = 1.15, CAP = 10.04, CORNICE = 11.9, ROOF = 15, PARAPET = 15.57, RAISE = 0.33;
export const N_END = 0.35, N_MID = 0.87, S_END = 57.42, S_MID = 56.9, WING = 0.35, BAY = -1.6, MIDDLE = -2.25, EAST = 33.5;
export const N_E = [9.3, 25.25] as const, S_E = [8.85, 25.1] as const, W_S = [14.05, 23.1, 34.75, 43.8] as const;
export const SKIN = 0.12, RECESS = 0.8, PORCH_WALL = -1.9;
export const PIER = 1.75;

export const PORTICO = { axis: 28.93, column: -4.65, face: -5.1, s0: 23.5, s1: 34.36, foot: -6, front: -5.45, back: -3.86, floor: -4.2, half: 0.69 } as const;
export const COLUMNS = [-1.5, -0.5, 0.5, 1.5].map((k) => PORTICO.axis + k * 3.26);
export const OPENINGS = [0, 1, 2].map((i): readonly [s0: number, s1: number] => [COLUMNS[i]! + PORTICO.half, COLUMNS[i + 1]! - PORTICO.half]);
export const RISER = LEDGE / 7, TREAD = 0.3;
export const SHOP = { e: 17.27, half: 1, sill: 1.32, head: 0.75, tread: 0.3, n: 8 } as const;
export const SLAB = -4.85;
export const RAMP = { out: -5, in: -3.75, foot: 36.4, turn: 44.4, level: 0.57, back: -3.2, wall: -1.98, head: 37.3, landing: -3.75 } as const;
export const LEVEL: readonly ES[] = [[RAMP.out, 45.4], [-4.8, 46.6], [-4.25, 47.6], [-3.4, 48.25], [-2.3, 48.5], [-1.2, 48.4], [-0.03, 48.05], [-0.03, 44.35], [RAMP.out, 44.35]];
export const HEDGES: readonly (readonly [e0: number, s0: number, e1: number, s1: number])[] = [[-5.4, 14.3, -2.1, 22.6], [-4.9, 49.9, -2.6, 55.4]];

export const COURT: readonly ES[] = [
  [33.4, 57.3], [33.4, 38.5], [28.95, 38.5], [28.95, 36.4], [25.05, 36.4], [25.05, 38.6], [10.8, 38.6], [10.8, 36.8], [13, 36.8], [13, 34.8], [15.7, 34.8],
  [15.7, 19.45], [18.45, 19.45], [18.45, 21.35], [28.6, 21.35], [28.6, 19.1], [33.4, 19.1], [33.4, 0.47],
];
export const SERVICE = rect(26.1, 25.6, 31.5, 36.2);

export interface Piece { outline: readonly ES[]; top: number }
const n = N_END + SKIN, s = S_END - SKIN, w = WING + SKIN, b = BAY + SKIN, back = WING + RECESS;
const PO = PORTICO;
const slope = (e0: number, e1: number, s0: number, y0: number, s1: number, y1: number): Piece[] =>
  Array.from({ length: 13 }, (_, k) => (k + 1) / 10).filter((h) => h > y0 - 0.08 && h < y1 - 0.06).map((h) => ({ outline: rect(e0, s0 + ((s1 - s0) * Math.max(0, h + 0.015 - y0)) / (y1 - y0), e1, s1), top: h }));
export const PIECES: readonly Piece[] = [
  {
    outline: [
      [w, n], [N_E[0] - SKIN, n], [N_E[0] - SKIN, N_MID + RECESS], [N_E[1] + SKIN, N_MID + RECESS], [N_E[1] + SKIN, n], ...[...COURT].reverse(),
      [S_E[1] + SKIN, s], [S_E[1] + SKIN, S_MID - RECESS], [S_E[0] - SKIN, S_MID - RECESS], [S_E[0] - SKIN, s], [w, s], [w, S_END - PIER + SKIN], [back, S_END - PIER + SKIN],
      [back, W_S[3] - SKIN], [b, W_S[3] - SKIN], [b, W_S[2] - SKIN], [PORCH_WALL, W_S[2] - SKIN], [PORCH_WALL, W_S[1] + SKIN], [b, W_S[1] + SKIN], [b, W_S[0] + SKIN], [back, W_S[0] + SKIN],
      [back, N_END + PIER - SKIN], [w, N_END + PIER - SKIN],
    ],
    top: ROOF,
  },
  { outline: SERVICE, top: 3 },
  ...COLUMNS.map((c) => ({ outline: rect(PO.column - 0.45, c - 0.45, PO.column + 0.45, c + 0.45), top: 1.4 })),
  { outline: rect(PO.floor + 0.06, 23.1, PORCH_WALL - 0.15, W_S[2]), top: 1.1 },
  { outline: rect(SLAB + 0.07, OPENINGS[2]![0] - 0.02, PO.floor + 0.2, OPENINGS[2]![1] + 0.02), top: 1.1 },
  { outline: rect(RAMP.landing + 0.07, W_S[2], RAMP.wall - 0.07, RAMP.head - 0.05), top: 1.1 },
  ...[0, 1].flatMap((o) => [5, 4, 3, 2].map((i) => ({ outline: rect(PO.foot + i * TREAD + 0.06, OPENINGS[o]![0] - 0.02, PO.back, OPENINGS[o]![1] + 0.02), top: RISER * (i + 1) - 0.05 }))),
  ...[1, 0].map((i) => ({ outline: rect(PO.foot + i * TREAD + 0.06, COLUMNS[0]! - 0.8 + 0.06, PO.column - 0.45, COLUMNS[3]! + 0.8 - 0.06), top: RISER * (i + 1) - 0.05 })),
  ...slope(RAMP.back + 0.07, RAMP.wall - 0.07, RAMP.turn, RAMP.level, RAMP.head, LEDGE).sort((p, q) => q.top - p.top),
  { outline: LEVEL.map(([e, q]): ES => [Math.min(Math.max(e + 0.08, RAMP.out + 0.08), -0.1), q > 45 ? q - 0.08 : q]), top: 0.5 },
  { outline: rect(RAMP.in + 0.03, RAMP.head + 0.1, RAMP.back - 0.03, 44.2), top: 0.6 },
  ...slope(RAMP.out + 0.07, RAMP.in - 0.07, RAMP.foot, 0, RAMP.turn, RAMP.level).sort((p, q) => q.top - p.top),
  ...HEDGES.map(([e0, s0, e1, s1]) => ({ outline: rect(e0 + 0.1, s0 + 0.1, e1 - 0.1, s1 - 0.1), top: 0.3 })),
  ...Array.from({ length: SHOP.n }, (_, k) => SHOP.n - 1 - k).map((i) => ({
    outline: rect(SHOP.e - SHOP.half + 0.03, SHOP.head - (SHOP.n - 1 - i) * SHOP.tread + 0.06, SHOP.e + SHOP.half - 0.03, N_MID + RECESS - 0.13), top: (SHOP.sill / SHOP.n) * (i + 1) - 0.05,
  })),
];
