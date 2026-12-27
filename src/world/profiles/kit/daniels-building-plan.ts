import type { LocalXZ } from '../../appearance/profile.ts';
import { packGrid } from './pack-grid.ts';
import type { Face } from './stonework.ts';

export type AB = readonly [a: number, b: number];
const GRID = packGrid(16.4, [-404.00103973752675, 360.7555360317151]), AXIS = -1.05;
export const ab = (a: number, b: number): LocalXZ => GRID.at(a + AXIS, b);
export const corner = (a: number, b: number): LocalXZ => GRID.corner(a + AXIS, b);
export const rect = (a0: number, b0: number, a1: number, b1: number): AB[] => [[a0, b0], [a1, b0], [a1, b1], [a0, b1]];

export interface Side { F: Face; s(at: number): number }
export function side(l: AB, r: AB): Side {
  const da = r[0] - l[0], db = r[1] - l[1], n = Math.hypot(da, db);
  const F = GRID.wall([l[0] + AXIS, l[1]], [r[0] + AXIS, r[1]], [(l[0] + r[0]) / 2 + AXIS + (db / n) * 2, (l[1] + r[1]) / 2 - (da / n) * 2]);
  return { F, s: (at) => (Math.abs(da) > Math.abs(db) ? (at - l[0]) * Math.sign(da) : (at - l[1]) * Math.sign(db)) };
}

export const TOWER = { half: 2.75, n: 25.9, s: 31.4, top: 23.1 } as const;
export const BAY = { half: 7.7, n: 16.5, s: 29.6, eaves: 11.6, ridge: 17.3, c: 22.6 } as const;
export const RANGE = { n: 19.6, s: 27.2, eaves: 10.45, ridge: 15.6, c: 23.3 } as const;
export const WING = { in: 20.85, out: 28.9, s: 29.4, eaves: 10.6, ridge: 15.6, c: 24.875 } as const;
export const ARM = { w: -38.2, n: -5.6, s: 3.2, c: -1.2, eaves: 10.6, ridge: 15.6 } as const;
export const CHAPEL = { e: 38.3, n: -6.4, s: 5.8, c: -0.3, eaves: 8.4, ridge: 15.6 } as const;
export const STAIR = { w: 25.65, e: 29.05, n: 5.9, s: 9.3, top: 16.9 } as const;
export const WELL = { w: -4, e: 2.9, n: 10.5, s: 17.5, top: 15, tip: 20 } as const;

export const BLOCK = { half: 27.7, n: -29.3, fold: -9.2, top: 14.4 } as const;
export const FLOORS = [4.7, 8.6, 12] as const;
export const SAW = { half: 17.6, rows: [-22.6, -17.4, -11.9, -7.2], foot: 16.4 } as const;
export const PLANT = { in: 17.6, out: 22.8, n: -24.8, s: -11.5, foot: 17.4, top: 19.3 } as const;
export const BOX = { half: 15.6, n: -7.2, s: 8.7, top: 19.8 } as const;
export const COURT = 14.2, BACK = { n: 8, top: 13.8 } as const;
export const VESTIBULE = { top: 2.9, plan: [[27.7, -17], [31.2, -12.6], [31.2, -9.4], [27.7, -9.3]] as AB[] } as const;

export const PAVING = { top: 0.15, east: [[31.2, -14.6], [34.9, -10.2], [31.2, -9.4]] as AB[], west: [[-34.4, -12.5], [-27.7, -12.5], [-27.7, -6.7], [-34.4, -7]] as AB[] } as const;
export const DOOR = { sill: 1.05, half: 1.15, landing: 1.3, tread: 0.3, risers: 6, west: 17, east: 17.6 } as const;
export const treads = Array.from({ length: DOOR.risers - 1 }, (_, i) => ({ reach: DOOR.landing + (i + 1) * DOOR.tread, y: DOOR.sill - ((i + 1) * DOOR.sill) / DOOR.risers }));
export const BANK = {
  foot: [[8.3, -29.5], [8.7, -40.4], [13.6, -42], [23.4, -37.6], [27.6, -30.5]] as AB[],
  crest: [[9.9, -29.5, 3.7], [10.5, -33.6, 3.5], [14, -34.6, 3.1], [25.4, -32.2, 2], [26.6, -29.5, 2.2]] as (readonly [number, number, number])[],
} as const;

export interface Piece { outline: readonly AB[]; top: number }
const piece = (outline: readonly AB[], top: number): Piece => ({ outline, top });
const both = (f: (d: 1 | -1) => Piece): Piece[] => [f(1), f(-1)];
const beside = (d: number, p: number, q: number, b0: number, b1: number): AB[] => rect(Math.min(d * p, d * q), b0, Math.max(d * p, d * q), b1);
const under = 0.05, inset = 0.06, reachOf = [DOOR.landing, ...treads.map((t) => t.reach)];
const flight = (d: 1 | -1, b: number): Piece[] => [
  piece(beside(d, WING.out + 0.12, WING.out + DOOR.landing - inset, b - DOOR.half + inset, b + DOOR.half - inset), DOOR.sill - under),
  ...treads.map(({ reach, y }, i) => piece(beside(d, WING.out + reachOf[i]! - inset, WING.out + reach - inset, b - DOOR.half + inset, b + DOOR.half - inset), y - under)),
];

export const PIECES: readonly Piece[] = [
  piece(rect(-TOWER.half, TOWER.n, TOWER.half, TOWER.s), TOWER.top),
  piece(rect(-BOX.half, BOX.n, BOX.half, BOX.s), BOX.top),
  ...both((d) => piece(beside(d, PLANT.in, PLANT.out, PLANT.n, PLANT.s), PLANT.foot)),
  piece(rect(STAIR.w, STAIR.n, STAIR.e, STAIR.s), STAIR.top),
  piece(rect(-SAW.half, SAW.rows[0], SAW.half, BOX.n), SAW.foot),
  piece(rect(WELL.w, WELL.n, WELL.e, WELL.s), WELL.top),
  piece([[-BLOCK.half, BLOCK.n], [BLOCK.half, BLOCK.n], [BLOCK.half, BLOCK.fold], [26.4, -7.6], [26.4, CHAPEL.n], [WING.in, CHAPEL.n], [WING.in, -4], [-WING.in, -4], [-WING.in, ARM.n], [-26.4, ARM.n], [-26.4, -7.6], [-BLOCK.half, BLOCK.fold]], BLOCK.top),
  piece(rect(-WING.in, -4, WING.in, BACK.n), COURT),
  piece(rect(-WING.in, BACK.n, WING.in, RANGE.n), BACK.top),
  piece(rect(-BAY.half, BAY.n, BAY.half, BAY.s), BAY.eaves),
  ...both((d) => piece(beside(d, WING.in, WING.out, d > 0 ? CHAPEL.s : ARM.n, WING.s), WING.eaves)),
  piece(rect(ARM.w, ARM.n, -WING.out, ARM.s), ARM.eaves),
  piece(rect(-WING.in, RANGE.n, WING.in, RANGE.s), RANGE.eaves),
  piece(rect(WING.in, CHAPEL.n, CHAPEL.e, CHAPEL.s), CHAPEL.eaves),
  piece(VESTIBULE.plan, VESTIBULE.top),
  ...flight(1, DOOR.east), ...flight(-1, DOOR.west),
  piece(PAVING.east, PAVING.top - 0.05), piece(PAVING.west, PAVING.top - 0.05),
  ...both((d) => piece(([[10.4, -30], [10.6, -38.8], [14, -39.8], [21.8, -35.8], [25.4, -30]] as AB[]).map(([a, b]): AB => [d * a, b]), 0.5)),
];
