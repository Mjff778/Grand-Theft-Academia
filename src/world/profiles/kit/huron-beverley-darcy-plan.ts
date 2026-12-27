import type { Slopes } from './baldwin-north-gables.ts';
import { rect, type AB, type House, type Piece, type Row } from './baldwin-north-plan.ts';
import { EAST_ROW } from './baldwin-south-east-plan.ts';
import type { Garage } from './cecil-south-plan.ts';

export const EASTWARD: Row = { deg: 106.04, origin: [0, 850] }, WESTWARD: Row = { deg: 286.04, origin: [0, 850] };
export const NORTHWARD: Row = { deg: 16.04, origin: [0, 850] };
const box = (a0: number, b0: number, a1: number, b1: number, top: number): Piece => ({ outline: rect(a0, b0, a1, b1), top });
const shape = (top: number, ...outline: AB[]): Piece => ({ outline, top });
const low = (a0: number, b0: number, a1: number, b1: number): Piece => box(a0, b0, a1, b1, 0.1);

export const HURON_GARAGE = { a0: -1.45, a1: 5.33, b0: 79.6, b1: 85.7, eave: 2.85, y: 4.25, ridge: [1.75, 2.25], doors: [[-0.9, 1.8], [2.35, 4.9]], shed: { a0: -1.0, a1: 5.2, b0: 74.0, top: 2.75, y: 3.4 } } as const;
export const G_HURON: House = { osm: 'w1346514952', centre: [-78.85784, 874.74857], row: WESTWARD, pieces: [box(HURON_GARAGE.a0, HURON_GARAGE.b0, HURON_GARAGE.a1, HURON_GARAGE.b1, 2.7), box(HURON_GARAGE.shed.a0, HURON_GARAGE.shed.b0, HURON_GARAGE.shed.a1, HURON_GARAGE.b0 + 0.1, HURON_GARAGE.shed.top)] };
export const LANE_WEST: Garage = { osm: 'w184503218', centre: [-46.88672, 882.12307], row: EAST_ROW, a0: -57.75, a1: -51.0, b0: -38.5, b1: -31.6, top: 4.0 };
export const LANE_EAST: Garage & { ridge: { b: number; y: number } } = { osm: 'w184484373', centre: [-40.92498, 878.68913], row: EAST_ROW, a0: -64.5, a1: -57.75, b0: -37.7, b1: -29.1, top: 2.45, ridge: { b: -33.4, y: 3.65 } };
export const YARD_HOUSE = { a0: -164.6, a1: -159.2, b0: -91.9, b1: -79.8, eave: 4.9, y: 6.7 } as const;
export const NO_108R: House = { osm: 'w1540380939', centre: [-179.31711, 812.18637], row: NORTHWARD, pieces: [box(YARD_HOUSE.a0, YARD_HOUSE.b0, YARD_HOUSE.a1, YARD_HOUSE.b1, YARD_HOUSE.eave - 0.1)] };

export const HURON_ROW = {
  front: 84.5, back: 76.0, roof: { front: [84.92, 5.85], back: [75.7, 5.95], ridge: [80.2, 8.1] }, party: [7.77, 12.83, 17.35, 22.42],
  wing: { top: 5.3, b111: 69.8, b109: 71.6, b107: 71.7, a111: 11.3, a109: 13.6, a107: 20.9 }, lean: { a0: 17.45, a1: 22.3, b: 66.75, low: 2.3, high: 2.95 }, porch: { b: 86.6, floor: 0.2, y: 2.98 },
} as const;
export const HURON_ROOF: Slopes = HURON_ROW.roof;
export const BAY_111: readonly [AB, AB, AB, AB] = [[9.55, 84.5], [10.3, 85.25], [12.0, 85.25], [12.7, 84.5]];
const R = HURON_ROW, [p0, p1, p2, p3] = R.party;
export const NO_111: House = { osm: 'w1176914162', centre: [-71.56084, 881.29603], row: WESTWARD, pieces: [shape(2.8, ...BAY_111, [12.7, 83.5], [9.55, 83.5]), box(p0, R.back, p1, R.front, 5.7), box(p0, R.wing.b111, R.wing.a111, R.back + 0.1, R.wing.top), low(8.0, 84.4, 9.2, 89.2)] };
export const NO_109: House = { osm: 'w1176914160', centre: [-70.85, 886.05], row: WESTWARD, pieces: [box(p1, R.back, p2, R.front, 5.7), box(R.wing.a109, R.wing.b109, p2, R.back + 0.1, R.wing.top), low(12.95, 84.4, 14.05, 89.2)] };
export const NO_107: House = {
  osm: 'w1176914161', centre: [-67.72111, 890.06875], row: WESTWARD,
  pieces: [box(p2, R.back, p3, R.front, 5.7), box(p2, R.wing.b107, R.wing.a107, R.back + 0.1, R.wing.top), box(R.lean.a0, R.lean.b, R.lean.a1, R.wing.b107 + 0.1, 2.2), low(17.4, 84.4, 22.5, 86.5), low(17.5, 86.4, 18.75, 89.2), low(21.0, 86.4, 22.0, 87.6)],
};

export const COTTAGES = { a0: -23.34, a1: -7.85, party: -15.45, front: -105.41, back: -114.25, wall: 3.3, roof: { front: [-105.02, 3.35], back: [-114.6, 3.2], ridge: [-109.8, 6.0] }, gable: [{ a: -19.25, half: 1.75, y: 6.45, foot: 3.35 }, { a: -11.3, half: 1.65, y: 6.45, foot: 3.35 }], strip: { a0: -20.9, a1: -10.0, b: -118.1, top: 2.55, high: 2.95 }, fence: -100.5 } as const;
const C = COTTAGES;
export const NO_106: House = {
  osm: 'w804457344', centre: [-102.84665, 895.5537], row: EASTWARD,
  pieces: [box(C.a0, C.back, C.a1, C.front, 3.2), box(C.strip.a0, C.strip.b, C.strip.a1, C.back + 0.1, 2.45), box(C.strip.a1 - 0.1, C.strip.b, -6.8, -116.35, 2.35), low(-19.85, -105.5, -18.65, -100.6), low(-22.6, -103.1, -21.6, -102.1), low(-16.95, -102.4, -16.05, -101.6), low(-11.9, -105.5, -10.7, -100.6), low(-9.6, -103.4, -8.6, -102.4)],
};

export const TERRACE = {
  wall: 82.8, mid: 72.2, back: 66.0, south: -5.4, party: [0.5, 6.05], north: 11.17, eave: { b: 83.35, y: 7.35 }, ridge: { b: 78.0, y: 10.55 }, brow: { b: 72.3, y: 9.35 }, flat: 8.35,
  end: { b: 74.2, y: 9.45, b1: 71.9, y1: 7.0, back: 65.8, y2: 6.6 }, porch: { b: 85.2, floor: 1.3, beam: 3.68, deck: 4.35 }, stairs: [[-2.35, -1.05], [1.5, 2.75], [9.4, 10.6]],
} as const;
const T = TERRACE, [q0, q1] = T.party;
export const ORIELS = { n180: { c: 7.72, w: 1.4, n: 0.85 }, n178: { c: 4.05, w: 1.5, n: 0.85 }, n176: { c: -3.2, w: 1.3, n: 0.75 } } as const;
const terrace = (a0: number, a1: number, rear: readonly Piece[], [s0, s1]: readonly [number, number], bed: number): Piece[] => [box(a0, T.mid, a1, T.wall, 7.2), ...rear, box(a0, T.wall - 0.1, a1, T.porch.b, 1.2), low(s0, T.porch.b - 0.1, s1, 88.0), low(bed - 0.5, 86.0, bed + 0.5, 87.0)];
export const NO_180: House = { osm: 'w1176914541', centre: [68.79738, 821.4041], row: EASTWARD, pieces: terrace(q1, T.north, [box(q1, T.back, 11.0, T.mid + 0.1, T.flat), box(6.4, 63.6, 8.1, T.back + 0.1, 2.9)], T.stairs[2], 7.6) };
export const NO_178: House = { osm: 'w1176914540', centre: [70.50841, 826.03808], row: EASTWARD, pieces: terrace(q0, q1, [box(2.0, T.back, q1, T.mid + 0.1, T.flat), box(4.0, 63.6, q1, T.back + 0.1, 2.9)], T.stairs[1], 4.4) };
export const NO_176: House = { osm: 'w804457414', centre: [71.95035, 832.13012], row: EASTWARD, pieces: terrace(T.south, q0, [box(T.south, T.end.back, -1.0, T.mid + 0.1, 6.5), box(T.south, 62.8, -2.7, T.end.back + 0.1, 2.9)], T.stairs[0], -4.1) };

export const VILLA = {
  a0: 18.5, joint: 24.4, a1: 31.0, wall: -112.3, inner: -113.3, back: -131.6, eave: 7.7, cant: 25.3, cross: { b: -117.5, y: 12.6 }, ridge: { a: 25.2, y: 12.5, b: -126.8 }, spire: { a: 22.4, b: -115.3, y: 13.0 }, tall: { a0: 25.2, b: -119.6, top: 10.7 },
  wing: { a0: 25.4, a1: 30.7, b: -138.8, top: 6.3 }, gable: { a: 28.15, half: 1.5, shoulder: 9.25, y: 11.3 }, floor: 0.95, way: { a0: 28.45, a1: 30.2, b: -114.9, top: 3.35 },
} as const;
const V = VILLA;
export const NO_163: House = {
  osm: 'w109200423', centre: [126.0749, 839.94345], row: WESTWARD,
  pieces: [
    box(V.a0, V.back, V.joint, V.wall, 7.6), shape(7.6, [V.joint - 0.1, V.wall], [V.joint, V.wall], [V.cant, V.inner], [V.cant, V.inner - 1], [V.joint - 0.1, V.inner - 1]), box(V.tall.a0, V.back, V.a1, V.tall.b, V.tall.top), box(V.joint - 0.1, V.tall.b - 0.1, V.a1, V.inner, 7.6), box(V.wing.a0, V.wing.b, V.wing.a1, V.back + 0.1, V.wing.top),
    low(20.9, -112.4, 24.2, -110.8), low(V.way.a0 + 0.2, -113.4, V.way.a1 - 0.2, -111.3), low(25.7, -112.4, 27.5, -110.9),
  ],
  open: { at: [29.3, -114.1], clear: V.way.top, outline: rect(V.way.a0, V.way.b, V.way.a1, V.inner + 0.3) },
};
