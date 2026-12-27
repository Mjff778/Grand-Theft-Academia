import type { LocalXZ } from '../../appearance/profile.ts';
import { packGrid } from './pack-grid.ts';
import { face, type Face } from './stonework.ts';

export type AB = readonly [a: number, b: number];
const GRID = packGrid(16.5, [-312.65394, -298.77075]);
export const ab = (a: number, b: number): LocalXZ => GRID.at(a, b);
export const cornerOf = ([a, b]: AB): LocalXZ => GRID.corner(a, b);
const behind = (p: AB, q: AB): AB => { const l = Math.hypot(q[0] - p[0], q[1] - p[1]); return [(p[0] + q[0]) / 2 + (3 * (q[1] - p[1])) / l, (p[1] + q[1]) / 2 - (3 * (q[0] - p[0])) / l]; };
export const packFace = (p: AB, q: AB): Face => face(cornerOf(p), cornerOf(q), ab(...behind(p, q)));
export const freeFace = (p: AB, q: AB): Face => face(ab(...p), ab(...q), ab(...behind(p, q)));

export const EAST = { w: 10, slope: 13.3, e: 21.15, n: -27.25, s: 18.75, notch: -24.3, hall: -7.2, eaves: 8.35, brick: 11.2, top: 11.55 } as const;
export const ARCADE = { clear: 3.85, s: 15.6, e: 19.5, end: 4.75, nw: 17.5, ns: -22.18 } as const;
export const ANNEX = { w: 5.7, n: -24.4, s: -13.8, top: 4.1 } as const;
export const HALL = { w: -10.5, e: 6.1, f0: -7.5, f1: 3.1, n: -7.2, s: 18.75, eaves: 8.5, top: 11.2, clear: 3.86, back: 18.25, a0: -9.8, a1: 5.25 } as const;
export const GALLERY = { s: 16.2, out: 18.55, lobby: 3.25, eaves: 7.35, ridge: 8.95 } as const;
export const HOUSE = { w: -26, e: -14.15, n: 2.9, s: 18.4, eaves: 8.3, deck: 11.2, d0: -24.1, d1: -16.7, d2: 16.1 } as const;
export const TOWER = { a0: -24.75, a1: -21.35, b: 18.95, back: 14.9, top: 10.75 } as const;
export const BAY = { a0: -18.75, b: 19.65, back: 15.5, top: 8.8, apex: 11.35, ridge: -16.6 } as const;
export const PORCH = { a: -26.2, b0: 14.9, b1: 18.35, floor: 1.45, clear: 4.35 } as const;
export const DOOR = { a0: -20.75, a1: -19.2, back: 17.5, clear: 4.6, floor: 1.44 } as const;
export const WING = { w: -26.4, n: -33.1, e: -13.9, s: -0.7, top: 12.45, belt: 3.42, brickEnd: -15.8 } as const;
export const JOINT = { w: -25.2, top: 12.0 } as const;
export const PENT = { w: -22.0, e: -14.2, n: -32.85, s: 2.2, louvre: 13.8, top: 18.7, over: 0.35 } as const;
export const COURT = { e: -9.75, n: -30, s: -7.2, top: 16.6 } as const;
export const GLASSBAY = { w: -13.2, e: -9.9, n: -32.9, clear: 3.75, top: 12.45 } as const;
export const LINK = { n: -13.7, e: 6.1, top: 11.4 } as const;
export const CORNER = { n: -13.95, top: 11.15 } as const;
export const FORECOURT = { w: -13.6, e: -9.4, n: -35.9, top: 0.1 } as const;
export const TERRACE = { e: 24.3, n: -0.9, s: 7.9, top: 0.64, risers: 4, tread: 0.32 } as const;
export const BED = { e: 23.9, n: -21.9, s: -0.9 } as const;
export const STAIR = { a0: -21.2, a1: -18.8, edge: 19.65, risers: 8, tread: 0.3 } as const;

export interface Piece { outline: readonly AB[]; top: number }
export const rect = (a0: number, b0: number, a1: number, b1: number): AB[] => [[a0, b0], [a1, b0], [a1, b1], [a0, b1]];
const terraceSteps: Piece[] = Array.from({ length: TERRACE.risers - 1 }, (_, i) => { const d = (TERRACE.risers - 1 - i) * TERRACE.tread; return { outline: rect(EAST.e, TERRACE.n + 0.12, TERRACE.e + d - 0.12, TERRACE.s + d - 0.12), top: +(((i + 1) * TERRACE.top) / TERRACE.risers - 0.05).toFixed(2) }; });
const houseSteps: Piece[] = Array.from({ length: STAIR.risers - 1 }, (_, i) => ({ outline: rect(STAIR.a0 + 0.12, HOUSE.s, STAIR.a1 - 0.12, STAIR.edge + (STAIR.risers - 1 - i) * STAIR.tread - 0.12), top: +(((i + 1) * DOOR.floor) / STAIR.risers - 0.05).toFixed(2) }));
export const PIECES: readonly Piece[] = ([
  { outline: [[EAST.slope, EAST.n], [EAST.e, EAST.n], [EAST.e, EAST.s], [EAST.slope, EAST.s], [EAST.slope, EAST.hall], [EAST.w, EAST.hall], [EAST.w, EAST.notch], [EAST.slope, EAST.notch]], top: EAST.brick },
  { outline: rect(EAST.w, EAST.n, EAST.slope, EAST.notch), top: EAST.eaves },
  { outline: rect(EAST.w, EAST.hall, EAST.slope, EAST.s), top: EAST.eaves },
  { outline: rect(ANNEX.w, ANNEX.n, EAST.w, ANNEX.s), top: ANNEX.top },
  { outline: rect(HALL.f0, HALL.n, HALL.f1, HALL.s), top: HALL.top },
  { outline: rect(HALL.w, HALL.n, HALL.f0, HALL.s), top: HALL.eaves },
  { outline: rect(HALL.f1, HALL.n, HALL.e, HALL.s), top: HALL.eaves },
  { outline: rect(HOUSE.e, COURT.s, HALL.w, GALLERY.s), top: GALLERY.eaves },
  { outline: rect(HALL.e, HALL.n, EAST.w, GALLERY.s), top: GALLERY.eaves },
  { outline: rect(HOUSE.e, GALLERY.s, HALL.w, GALLERY.out), top: GALLERY.lobby },
  { outline: rect(HALL.e, GALLERY.s, EAST.w, GALLERY.out), top: GALLERY.lobby },
  { outline: rect(TOWER.a0, TOWER.back, TOWER.a1, TOWER.b), top: TOWER.top },
  { outline: rect(BAY.a0, BAY.back, HOUSE.e, BAY.b), top: BAY.top },
  { outline: rect(HOUSE.w, HOUSE.n, HOUSE.e, HOUSE.s), top: HOUSE.eaves },
  { outline: rect(PENT.w, PENT.n, PENT.e, PENT.s), top: PENT.top },
  { outline: rect(PENT.e, COURT.n, COURT.e, COURT.s), top: COURT.top },
  { outline: [[WING.w, WING.n], [WING.e, WING.n], [WING.e, COURT.n], [PENT.e, COURT.n], [PENT.e, WING.s], [WING.w, WING.s]], top: WING.top },
  { outline: rect(GLASSBAY.w, GLASSBAY.n, GLASSBAY.e, COURT.n), top: GLASSBAY.top - 0.02 },
  { outline: rect(JOINT.w, WING.s, HOUSE.e, HOUSE.n), top: JOINT.top },
  { outline: rect(COURT.e, LINK.n, LINK.e, HALL.n), top: LINK.top },
  { outline: rect(LINK.e, CORNER.n, EAST.w, HALL.n), top: CORNER.top },
  { outline: rect(FORECOURT.w, FORECOURT.n, FORECOURT.e, GLASSBAY.n), top: FORECOURT.top },
  { outline: rect(EAST.e, TERRACE.n + 0.1, TERRACE.e - 0.1, TERRACE.s - 0.1), top: TERRACE.top - 0.04 }, ...terraceSteps,
  { outline: rect(STAIR.a0 + 0.12, HOUSE.s, STAIR.a1 - 0.12, STAIR.edge - 0.12), top: DOOR.floor - 0.05 }, ...houseSteps,
  { outline: rect(EAST.e, BED.n + 0.1, BED.e - 0.1, BED.s - 0.1), top: 0.6 },
] as Piece[]).sort((p, q) => q.top - p.top);

const X = 0.3;
export const LIFTED: readonly { at: AB; clear: number; outline: readonly AB[] }[] = [
  { at: [18, 17], clear: ARCADE.clear, outline: [[EAST.slope - X, ARCADE.s], [ARCADE.e, ARCADE.s], [ARCADE.e, ARCADE.end], [EAST.e + X, ARCADE.end], [EAST.e + X, EAST.s + X], [EAST.slope - X, EAST.s + X]] },
  { at: [11.5, 17], clear: ARCADE.clear, outline: rect(EAST.w - X, ARCADE.s, EAST.slope + X, EAST.s + X) },
  { at: [19, -25], clear: ARCADE.clear, outline: rect(ARCADE.nw, EAST.n - X, EAST.e + X, ARCADE.ns) },
  { at: [-2, 18.5], clear: HALL.clear, outline: rect(HALL.f0 - X, HALL.back, HALL.f1 + X, HALL.s + X) },
  { at: [-8.5, 18.5], clear: HALL.clear, outline: rect(HALL.a0, HALL.back, HALL.f0 + X, HALL.s + X) },
  { at: [4, 18.5], clear: HALL.clear, outline: rect(HALL.f1 - X, HALL.back, HALL.a1, HALL.s + X) },
  { at: [-11.5, -31.5], clear: GLASSBAY.clear, outline: rect(GLASSBAY.w - X, GLASSBAY.n - X, GLASSBAY.e + X, COURT.n + X) },
  { at: [-25.4, 17], clear: PORCH.clear, outline: rect(HOUSE.w - X, PORCH.b0, TOWER.a0 + X, HOUSE.s + X) },
  { at: [-20, 18], clear: DOOR.clear, outline: rect(DOOR.a0, DOOR.back, DOOR.a1, HOUSE.s + X) },
];
