import type { LocalXZ } from '../../appearance/profile.ts';
import { packGrid } from './pack-grid.ts';

export type AB = readonly [a: number, b: number];
const GRID = packGrid(16.45, [33.8, 413.5]);
export const { at: ab, wall } = GRID;
export const rect = (a0: number, b0: number, a1: number, b1: number): AB[] => [[a0, b0], [a1, b0], [a1, b1], [a0, b1]];

export const W = -69.1, E = 76.5, S = 15.7, N = -5.42, NE = -3.8;
export const TOP = 15.5, PAV_TOP = 16.1, ATTIC = 18.9, RIDGE = 17.2;
export const WEST_PAV = { a0: -41.54, a1: -22.12, b: 17.55 } as const, EAST_PAV = { a0: 25.4, a1: 44.3, b: 17.1 } as const;
export const WING = { a1: -49.75, b: -18 } as const, WING_STAIR = { a0: -56.6, a1: -49.75, b: -21, top: 17.4 } as const;
export const HALL = { a0: -38.9, a1: -24.55, b: -20.2, top: 7.2 } as const;
export const MID = { a0: -9.8, a1: 8.3, b: -20.4 } as const, MID_STAIR = { a0: -7.4, a1: -0.85, b: -23.1, top: 17.3 } as const;
export const ENTRY = { a0: -13.85, b0: -20.15, b1: -10.15, top: 2.4 } as const, RED = { a1: 13.25, b0: -20.5, b1: -10.27, top: 6.2, pier: 9.4 } as const;
export const LINK = { a0: 26.23, a1: 43.8, b: -25.55 } as const, SHAFT = { a0: 39, b1: -17, top: 22.3 } as const;
export const PORCH = { a0: 23.75, b1: -22.5, top: 16.3 } as const;
export const EAST_STAIR = { a0: 66.25, a1: 75.1, b: -7.13, top: 15.1 } as const;
export const ATTIC_AT = { a0: -42.3, a1: 12.4 } as const, HUT = { a0: -9.9, b0: 1.1, a1: -2.7, b1: 5.25, top: 22.3 } as const;
export const ROOM = { a0: 41.5, a1: 50, b1: 5, top: 18.9 } as const, ROOF_STAIR = { a0: 60, a1: 65, b1: 14, top: 17.9 } as const, SPINE = { a0: -57, a1: -53.5, top: 17.2 } as const;

export interface Flight { half: number; deep: number; run: number; n: number; top: number }
export const FRONT_FLIGHT: Flight = { half: 7.1, deep: 3.2, run: 0.34, n: 8, top: 1.3 };
export const CHEEK = 3.5;
export const SIDE_FLIGHT: Flight = { half: 1.6, deep: 1.7, run: 0.32, n: 8, top: 1.3 }, SIDE_DOOR = -3.1;
export const YARD_FLIGHT = { a0: 21.75, b0: -26.3, b1: -22.2, top: 0.8, n: 5, run: 0.34 } as const;
export const treadTop = (f: { top: number; n: number }, i: number): number => (f.top * (f.n - i)) / f.n;

export interface Piece { outline: readonly AB[]; top: number }
const under = (y: number): number => Math.floor((y - 0.03) * 10) / 10;
const treads = (f: { top: number; n: number; run: number }, strip: (near: number, far: number) => AB[]): Piece[] =>
  Array.from({ length: f.n - 1 }, (_, i) => ({ outline: strip(i * f.run - 0.12, (i + 1) * f.run - 0.12), top: under(treadTop(f, i + 1)) }));
const front = (p: { a0: number; a1: number; b: number }): Piece[] => {
  const f = FRONT_FLIGHT, m = (p.a0 + p.a1) / 2, edge = p.b + f.deep, foot = edge + (f.n - 1) * f.run, out = f.half + CHEEK;
  return [
    { outline: [[m - out + 0.08, p.b - 0.2], [m + out - 0.08, p.b - 0.2], [m + out - 0.08, foot - 0.08], [m + f.half + 0.08, foot - 0.08], [m + f.half + 0.08, edge - 0.12], [m - f.half - 0.08, edge - 0.12], [m - f.half - 0.08, foot - 0.08], [m - out + 0.08, foot - 0.08]], top: under(f.top) },
    ...treads(f, (near, far) => rect(m - f.half + 0.12, edge + near, m + f.half - 0.12, edge + far)),
  ];
};
const sideEdge = W - SIDE_FLIGHT.deep, yard = YARD_FLIGHT;

export const PIECES: readonly Piece[] = [
  { outline: rect(SHAFT.a0, LINK.b + 0.12, LINK.a1, SHAFT.b1), top: SHAFT.top },
  { outline: rect(ATTIC_AT.a0, N, ATTIC_AT.a1, 7), top: ATTIC },
  { outline: rect(HUT.a0, HUT.b0, HUT.a1, HUT.b1), top: HUT.top },
  { outline: rect(ROOM.a0, NE + 0.3, ROOM.a1, ROOM.b1), top: ROOM.top },
  { outline: rect(ROOF_STAIR.a0, 4, ROOF_STAIR.a1, ROOF_STAIR.b1), top: ROOF_STAIR.top },
  { outline: rect(WING_STAIR.a0, WING_STAIR.b, WING_STAIR.a1, WING.b + 4), top: WING_STAIR.top },
  { outline: rect(MID_STAIR.a0, MID_STAIR.b, MID_STAIR.a1, MID.b + 1.6), top: MID_STAIR.top },
  { outline: rect(ATTIC_AT.a1 - 0.4, 3.2, ROOF_STAIR.a1, 7), top: RIDGE },
  { outline: rect(SPINE.a0, WING.b + 3.8, SPINE.a1, 7), top: SPINE.top },
  { outline: rect(PORCH.a0, LINK.b, LINK.a0 + 0.8, PORCH.b1), top: PORCH.top },
  { outline: rect(WEST_PAV.a0, 9, WEST_PAV.a1, WEST_PAV.b), top: PAV_TOP },
  { outline: rect(EAST_PAV.a0, 7.4, EAST_PAV.a1, EAST_PAV.b), top: PAV_TOP },
  { outline: rect(W, WING.b, WING.a1, S), top: TOP },
  { outline: rect(WING.a1 - 0.3, 6.6, E, S), top: TOP },
  { outline: rect(WING.a1 - 0.3, N, ATTIC_AT.a0 + 0.3, 7), top: TOP },
  { outline: rect(MID.a0, MID.b, MID.a1, N + 0.5), top: TOP },
  { outline: rect(ATTIC_AT.a1 - 0.3, N, LINK.a0 + 0.4, 7), top: TOP },
  { outline: [[LINK.a0, LINK.b], [LINK.a1, LINK.b + 0.15], [LINK.a1, 7], [LINK.a0, 7]], top: TOP },
  { outline: rect(LINK.a1 - 0.4, NE, E, 7), top: TOP },
  { outline: rect(EAST_STAIR.a0, EAST_STAIR.b, EAST_STAIR.a1, NE + 0.6), top: EAST_STAIR.top },
  { outline: rect(HALL.a0, HALL.b, HALL.a1, N + 0.6), top: HALL.top },
  { outline: rect(MID.a1 - 0.6, RED.b0 - 0.35, RED.pier, RED.b0 + 1), top: RED.top + 0.25 },
  { outline: rect(MID.a1 - 0.6, RED.b0, RED.a1, RED.b1), top: RED.top },
  { outline: rect(ENTRY.a0, ENTRY.b0, MID.a0 + 0.6, ENTRY.b1), top: ENTRY.top },
  ...front(WEST_PAV), ...front(EAST_PAV),
  { outline: rect(sideEdge + 0.12, SIDE_DOOR - SIDE_FLIGHT.half - 0.2, W + 0.2, SIDE_DOOR + SIDE_FLIGHT.half + 0.2), top: under(SIDE_FLIGHT.top) },
  ...treads(SIDE_FLIGHT, (near, far) => rect(sideEdge - far, SIDE_DOOR - SIDE_FLIGHT.half + 0.12, sideEdge - near, SIDE_DOOR + SIDE_FLIGHT.half - 0.12)),
  { outline: rect(yard.a0 + 0.08, yard.b0 + 0.08, PORCH.a0 + 0.2, yard.b1 - 0.12), top: under(yard.top) },
  ...treads(yard, (near, far) => rect(yard.a0 + 0.12, yard.b1 + near, PORCH.a0 - 0.12, yard.b1 + far)),
];
export const corner = ([a, b]: AB): LocalXZ => { const [x, z] = ab(a, b); return [x, z]; };
