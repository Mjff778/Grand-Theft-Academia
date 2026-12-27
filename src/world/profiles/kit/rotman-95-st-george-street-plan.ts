import type { LocalXZ } from '../../appearance/profile.ts';
import { packGrid } from './pack-grid.ts';

export type AB = readonly [a: number, b: number];
const GRID = packGrid(16.4, [-199.943, -212.596]);
export const { at: ab, wall } = GRID;
export const rect = (a0: number, b0: number, a1: number, b1: number): AB[] => [[a0, b0], [a1, b0], [a1, b1], [a0, b1]];

export const BOX = { w: -24.87, e: -8.3, n: -2.96, s: 27.02, foot: 4.92, mid: 9.24, top: 13.6 } as const;
export const GROUND = { w: -22, n: -2.2, s: 15.46 } as const;
export const DRIVE = { n: GROUND.s, s: 22.4, head: 4.5, core: -17.5 } as const;
export const CORE = { s: 30.2, top: 6.05 } as const;
export const BACK = { w: -8.3, frame: -8.74, e: 8.2, glass: 6.7, n: -7.4, s: 30.65, top: 17.0 } as const;
export const STRIP = { w: -8.7, glass: -8.3, n: -32.3, e: -4.5, low: 13.85, high: 17.15, b0: -22.5, b1: -7.4, thick: 0.62 } as const;
export const TOWER = { w: -7.58, e: 6.39, n: -28.3, s: 11.03, foot: 20.08, storeys: [20.08, 24.38, 27.88, 31.87, 35.84, 39.65], top: 39.65, core: { w: -4.5, s: 1.3 } } as const;
export const COURTS = { plant: [-2.9, -28.0, 5.9, -21.5], middle: [-3.2, -13.25, 5.8, -9.4], corner: [-7.4, 3.3, -1.1, 10.85], east: [6.39, -6.2, 9.0, 0.6] } as const;
export const SLAB = { e: 21.95, s: 3.1, top: 35.7, storeys: [4.5, 10.0, 13.9, 17.2, 20.75, 24.2, 27.7, 31.9, 35.7], house: [9.0, -25.2, 17.6, 0.6], houseTop: 39.2 } as const;
export const LOW = { w: 8.2, s: 15.0, mid: 10.0, top: 13.9, foot: 4.5 } as const;
export const CORNER = { w: 16, n: -0.8 } as const;
export const NORTH = { w: -4.6, step: 10.6, b0: -32.28, b1: -32.66, e: 12.2, top: 20.5, corner: -6.8, cornerTop: 19.05 } as const;
export const TERRACE = { s: -31.3, e: 22.4, top: 0.75 } as const;
export const YARD = { w: 8.2, e: 15, n: 23, s: 30, top: 4.6 } as const;
export const GARDEN = { w: -29.9, e: -28.9, n: 3.4, s: 14.9, top: 1.15, end: { w: -30.7, b1: 16.0, top: 1.2 } } as const;
export const GARAGE = { gate: -21.3, e: -8.6, n: -30.85, s: -25.85, top: 2.1, kerb: [-28.4, -25.95, -21.3, -25.45], kerbTop: 0.85 } as const;

export interface Piece { outline: readonly AB[]; top: number }
export const PIECES: readonly Piece[] = [
  { outline: rect(TOWER.core.w, TOWER.n, TOWER.e, TOWER.core.s), top: 35.84 },
  { outline: rect(TOWER.e, TOWER.n, SLAB.e, SLAB.s), top: SLAB.top },
  { outline: [[NORTH.w, NORTH.b0], [NORTH.step, NORTH.b0], [NORTH.step, NORTH.b1], [NORTH.e, NORTH.b1], [NORTH.e, TOWER.n], [NORTH.w, TOWER.n]], top: NORTH.top },
  { outline: rect(NORTH.corner, NORTH.b0, NORTH.w, TOWER.n), top: NORTH.cornerTop },
  { outline: rect(BACK.w, BOX.n, BACK.glass, BOX.s), top: BACK.top }, { outline: rect(BACK.frame, BOX.s, BACK.glass, BACK.s), top: BACK.top }, { outline: rect(STRIP.glass, BACK.n, TOWER.e, BOX.n), top: BACK.top },
  { outline: rect(TOWER.e, SLAB.s, LOW.w, LOW.s), top: BACK.top },
  { outline: rect(LOW.w, SLAB.s, SLAB.e, LOW.s), top: LOW.top },
  { outline: rect(BOX.w, BOX.n, BOX.e, BOX.s), top: BOX.top },
  { outline: rect(STRIP.glass, STRIP.n, TOWER.core.w, BACK.n), top: 13.2 },
  { outline: rect(DRIVE.core, BOX.s, BACK.frame, CORE.s), top: CORE.top },
  { outline: rect(YARD.w, YARD.n, YARD.e, YARD.s), top: YARD.top - 0.4 },
  { outline: [[GARDEN.end.w, GARDEN.s], [GARDEN.w, GARDEN.s], [GARDEN.w, GARDEN.n], [GARDEN.e, GARDEN.n], [GARDEN.e, GARDEN.s], [GROUND.w, GARDEN.s], [GROUND.w, GROUND.s], [GROUND.w - 0.1, GARDEN.end.b1], [GARDEN.end.w, GARDEN.end.b1]], top: GARDEN.top - 0.1 },
  { outline: rect(GARAGE.gate, GARAGE.n, GARAGE.e, GARAGE.s), top: GARAGE.top - 0.05 }, { outline: rect(...GARAGE.kerb), top: GARAGE.kerbTop - 0.05 },
  { outline: rect(NORTH.e, TERRACE.s, TERRACE.e, TOWER.n), top: TERRACE.top - 0.05 },
];

export const LIFTED: readonly { at: AB; clear: number; outline?: readonly AB[] }[] = [
  { at: [-15, -2.6], clear: BOX.foot, outline: rect(BOX.w - 0.5, BOX.n - 0.5, BOX.e + 0.15, GROUND.n) },
  { at: [-23.5, 0], clear: BOX.foot, outline: rect(BOX.w - 0.5, GROUND.n - 0.2, GROUND.w, GROUND.s + 0.2) },
  { at: [-20, 18], clear: BOX.foot, outline: rect(BOX.w - 0.5, DRIVE.n, DRIVE.core, BOX.s + 0.5) },
  { at: [-13, 18], clear: BOX.foot, outline: rect(DRIVE.core - 0.2, DRIVE.n, BOX.e + 0.15, DRIVE.s) },
  { at: [0, 18], clear: DRIVE.head, outline: rect(BACK.w - 0.15, DRIVE.n, BACK.glass + 0.5, DRIVE.s) },
  { at: [19, 1], clear: LOW.foot, outline: rect(CORNER.w, CORNER.n, SLAB.e + 0.5, SLAB.s + 0.2) },
  { at: [19, 8], clear: LOW.foot, outline: rect(CORNER.w, SLAB.s - 0.2, SLAB.e + 0.5, LOW.s + 0.5) },
];
export const cornerOf = ([a, b]: AB): LocalXZ => GRID.corner(a, b);
