import type { LocalXZ } from '../../appearance/profile.ts';
import { packGrid } from './pack-grid.ts';
import { face, type Face } from './stonework.ts';

export type AB = readonly [a: number, b: number];
const GRID = packGrid(16.5, [56.91119, -177.01145]);
export const { at: ab, corner } = GRID;
export const DEEP = 0.26;
export const rect = (a0: number, b0: number, a1: number, b1: number): AB[] => [[a0, b0], [a1, b0], [a1, b1], [a0, b1]];
export const polar = (c: AB, r: number, deg: readonly number[]): AB[] => deg.map((d) => [c[0] + r * Math.sin((d * Math.PI) / 180), c[1] - r * Math.cos((d * Math.PI) / 180)]);

export const F = -12.1, G = -12.5, R = -11.85, BACK = 0.3, BACK_E = -1;
export const EAST_GABLE = { a0: -9.9, a1: -0.9, mid: -5.4, shoulder: 13.9, apex: 18.7 } as const;
export const WEST_GABLE = { a0: -30.9, a1: -20.5, mid: -25.7, shoulder: 13.9, apex: 18.9 } as const;
export const TOWER = { a0: -16.7, a1: -12.5, mid: -14.6, b: -12.65, top: 15.6 } as const;
export const PORCH = { a0: -16.85, a1: -12.35, mid: -14.6, b: -14.75, floor: 1.35, n: 8, tread: 0.32, half: 1.42 } as const;
export const RIDGE = { b: -5.75, y: 19.15 } as const, EAVE = 12.6;
export const PARTY = 6.8;
export const COLUMNS = [17.2, 14.1, 11, 7.95, 4.3, 0.85] as const;

export const PAV = { a0: 18.6, a1: 28.8, b0: -15.4, b1: 3.7, mid: 23.7, eave: 13.9, ridge: 18.35 } as const;
export const BAY = { a0: 20.2, a1: 26.9, b: -16.9, top: 7.05 } as const;
export const WEST = { a0: -44.2, a1: -33.5, b0: -14.8, b1: 8, mid: -38.85, eave: 12.6, join: -7.2, east: -30, low: 11.2, step: -0.4 } as const;
export const CANT: readonly AB[] = [[-44.2, 8], [-43.25, 9.15], [-41.55, 9.15], [-40.6, 8]];
export const WEST_BAY = { b0: -3.9, b1: -0.4, a: -44.55 } as const, BREAST = { b0: 2.4, b1: 4.1, a: -44.5 } as const;
export const SIDE_PORCH = { a0: -40.3, a1: -37.3, b: 10.2, floor: 1.2 } as const;
export const BELL = { a0: -26.25, a1: -23.65, b: 2.7, sill: 17.5, top: 19.9 } as const;

export const WING = { a0: -5.2, a1: 5.2, b1: 17.3, eave: 13.1, ridge: 18.1, mid: 0 } as const;
export const COURT_GABLE = { a: -6, b0: 5.3, b1: 11.7, mid: 8.5, shoulder: 13.6, apex: 17.3 } as const;
export const END = { a0: -4, a1: 7.7, b0: 17, b1: 26.6, ridge: 21.3, y: 15.3, north: 12.3, south: 10.3 } as const;
export const END_GABLE = { a0: -4, a1: 1.3, b: 26.6, mid: -1.35, shoulder: 11.3, apex: 14.8 } as const;
export const FLAT_ROOM = { a0: -8, a1: -3.7, b0: 20, b1: 25.3, top: 8.3 } as const;
export const APSE = { c: [5.2, 3.15] as AB, r: 4.75, top: 8.2 } as const;
export const DINING = { a0: -14.5, a1: -5.2, b0: 11.2, b1: 16.4, eave: 6.8, ridge: 10.4 } as const;
export const PASSAGE = { a0: -16.6, a1: -12.6, b1: 11.2, eave: 4.9, ridge: 6.7 } as const;
export const SERVERY: readonly AB[] = [[-16.6, 10.1], [-20.2, 10.1], [-21.1, 11], [-21.1, 13.1], [-20.2, 14], [-16.6, 14]];

export const FLAT_LINK = { a0: 15.5, a1: 28.6, b1: 6.2, top: 4.5 } as const;
export const LINK = { a1: 48, b0: 2.3, b1: 6.2, eave: 3.4, ridge: 5.2 } as const;
export const KIOSK = { c: [49.4, 5.1] as AB, r: 2.1, eave: 3.5, tip: 5.9 } as const;
export const CHAPEL = { a0: 41.9, a1: 51.1, b0: -13.9, b1: 2.3, mid: 46.5, eave: 7.6, ridge: 12.1 } as const;
export const CHANCEL = { c: [46.5, -13.9] as AB, r: 3.85, eave: 6.8, tip: 10.3, turns: [90, 54, 18, -18, -54, -90] } as const;
export const ORGAN = { a: 39.4, b0: -13.3, b1: -8.1, mid: -10.7, eave: 5.5, shoulder: 5.9, apex: 8.7 } as const;

export interface Side { F: Face; s(at: number): number; p(s: number, t: number): AB }
export function side(l: AB, r: AB): Side {
  const da = r[0] - l[0], db = r[1] - l[1], n = Math.hypot(da, db);
  const frame = face(ab(...l), ab(...r), ab((l[0] + r[0]) / 2 + (db / n) * 2, (l[1] + r[1]) / 2 - (da / n) * 2));
  return { F: frame, p: (q, t) => [l[0] + (da * q - db * t) / n, l[1] + (db * q + da * t) / n], s: (at) => (Math.abs(da) > Math.abs(db) ? ((at - l[0]) * n) / da : ((at - l[1]) * n) / db) };
}

export const middle = (l: AB, r: AB): number => (Math.abs(r[0] - l[0]) > Math.abs(r[1] - l[1]) ? (l[0] + r[0]) / 2 : (l[1] + r[1]) / 2);

export interface Piece { outline: readonly AB[]; top: number }
const D = DEEP, box = (a0: number, b0: number, a1: number, b1: number, top: number): Piece => ({ outline: rect(a0, b0, a1, b1), top });
const UNDER = 0.05, INSET = 0.06;
const steps = (n: number, floor: number): number[] => Array.from({ length: n - 1 }, (_, i) => (floor * (n - 1 - i)) / n);

export const PIECES: readonly Piece[] = [
  box(BELL.a0, -1.5, BELL.a1, BELL.b, BELL.sill),
  box(TOWER.a0 + D, TOWER.b + D, TOWER.a1 - D, -9, TOWER.top - 0.1),
  box(EAST_GABLE.a0 + 0.6, G + D, EAST_GABLE.a1 - 0.4, -9.5, 13.8), box(WEST_GABLE.a0 + D, G + D, WEST_GABLE.a1 - 0.6, -7, 13.8),
  box(PAV.a0 + D, PAV.b0 + D, PAV.a1 - D, PAV.b1 - D, PAV.eave - 0.1),
  box(-30 + D, -2, -20.9 - D, BACK - D, 13.4),
  box(-31, R + D, -20.2, BACK - D, EAVE - 0.1), box(-20.2, R + D, PARTY, BACK - D, EAVE - 0.1), box(PARTY, F + D, PAV.a0 + D, BACK_E - D, EAVE - 0.1),
  box(-0.95, F + D, PARTY, R + D, EAVE - 0.1),
  box(WEST.a0 + D, WEST.b0 + D, WEST.a1 - D, WEST.step, WEST.eave - 0.1), box(WEST.a1 - D, WEST.join + D, -31, WEST.step, WEST.eave - 0.1),
  { outline: [[WEST.a0 + D, WEST.step], [WEST.east - D, WEST.step], [WEST.east - D, WEST.b1 - D], [-40.8, WEST.b1 - D], [-41.67, 9.15 - D], [-43.13, 9.15 - D], [WEST.a0 + D, WEST.b1 - 0.1]], top: WEST.low - 0.1 },
  box(COURT_GABLE.a + D, COURT_GABLE.b0 + D, -3, COURT_GABLE.b1 - D, 13.4), box(WING.a0 + D, BACK - D, WING.a1 - D, WING.b1, WING.eave - 0.1),
  box(END.a0 + D, WING.b1, END_GABLE.a1, END.b1 - D, 11.1), box(END_GABLE.a1, END.b0 + D, END.a1 - D, END.b1 - D, END.south - 0.1), box(FLAT_ROOM.a0 + D, FLAT_ROOM.b0 + D, END.a0 + D, FLAT_ROOM.b1 - D, FLAT_ROOM.top - 0.1),
  { outline: [[WING.a1 - D, -1.3], ...polar(APSE.c, APSE.r - D, [4, 24, 44, 64, 84, 104, 124, 144, 164, 176]), [WING.a1 - D, 7.6]], top: APSE.top - 0.1 },
  box(DINING.a0 + D, DINING.b0 + D, WING.a0 + D, DINING.b1 - D, DINING.eave - 0.1), box(PASSAGE.a0 + D, BACK - D, PASSAGE.a1 - D, DINING.b0 + D + 0.5, PASSAGE.eave - 0.1),
  { outline: [[-14.6, 10.36], [-20.09, 10.36], [-20.84, 11.11], [-20.84, 12.99], [-20.09, 13.74], [-14.6, 13.74]], top: 4.2 },
  box(PAV.a1 - D, LINK.b0 + D, CHAPEL.a0 + 0.8, LINK.b1 - D, LINK.eave - 0.1), box(CHAPEL.a0 + 0.8, CHAPEL.b1 - D, KIOSK.c[0] - 1, LINK.b1 - D, LINK.eave - 0.1),
  { outline: [[FLAT_LINK.a0 + D, 2], [PAV.a0 + D, 2], [PAV.a0 + D, PAV.b1 - D], [PAV.a1 - D, PAV.b1 - D], [PAV.a1 - D, FLAT_LINK.b1 - D], [FLAT_LINK.a0 + D, FLAT_LINK.b1 - D]], top: FLAT_LINK.top - 0.1 },
  { outline: polar(KIOSK.c, KIOSK.r - D, [22.5, 67.5, 112.5, 157.5, 202.5, 247.5, 292.5, 337.5]), top: KIOSK.eave - 0.1 },
  box(CHAPEL.a0 + D, CHAPEL.b0 + D, CHAPEL.a1 - D, CHAPEL.b1 - D, CHAPEL.eave - 0.1), box(ORGAN.a + D, ORGAN.b0 + D, CHAPEL.a0 + D, ORGAN.b1 - D, ORGAN.eave - 0.1),
  { outline: [...polar(CHANCEL.c, CHANCEL.r - D, CHANCEL.turns), [CHANCEL.c[0] - CHANCEL.r + D, -13.5], [CHANCEL.c[0] + CHANCEL.r - D, -13.5]], top: CHANCEL.eave - 0.1 },
  box(BAY.a0 + D, BAY.b + D, BAY.a1 - D, PAV.b0 + D, BAY.top - 0.1),
  box(PORCH.a0 + D, PORCH.b + INSET, PORCH.a1 - D, R + D, PORCH.floor - UNDER),
  ...steps(PORCH.n, PORCH.floor).map((y, i) => box(PORCH.mid - PORCH.half, PORCH.b - (i + 1) * PORCH.tread + INSET, PORCH.mid + PORCH.half, PORCH.b - i * PORCH.tread + INSET, y - UNDER)),
  box(SIDE_PORCH.a0 + INSET, WEST.b1 - 0.1, SIDE_PORCH.a1 - INSET, SIDE_PORCH.b - INSET, SIDE_PORCH.floor - UNDER),
  ...steps(7, SIDE_PORCH.floor).map((y, i) => box(SIDE_PORCH.a1 + i * 0.31 - INSET, WEST.b1 + 0.1, SIDE_PORCH.a1 + (i + 1) * 0.31 - INSET, SIDE_PORCH.b - 0.25, Math.max(0.07, y - UNDER))),
];
export const local = (p: AB): LocalXZ => corner(p[0], p[1]);
