import type { Slopes } from './baldwin-north-gables.ts';
import { rect, type AB, type House, type Piece } from './baldwin-north-plan.ts';
import type { Garage } from './cecil-south-plan.ts';
import { HENRY_EAST } from './henry-east-plan.ts';
import type { Peak } from './huron-gabled.ts';

const box = (a0: number, b0: number, a1: number, b1: number, top: number): Piece => ({ outline: rect(a0, b0, a1, b1), top });
const pad = (a0: number, b0: number, a1: number, b1: number): Piece => box(a0, b0, a1, b1, 0.08);
const bay = (path: readonly AB[], top: number): Piece => { const p = path[0]!, s = path[3]!; return { outline: [...path, [s[0], s[1] - 1], [p[0], p[1] - 1]], top }; };
const house = (osm: string, x: number, z: number, pieces: readonly Piece[]): House => ({ osm, centre: [x, z], row: HENRY_EAST, pieces });

export const H21 = {
  a0: 109.0, a1: 115.7, wall: 1.6, back: -9.7, floor: 0.6, bay: [[111.2, 1.6], [111.8, 2.25], [113.55, 2.25], [115.55, 1.6]] as readonly AB[], gable: { a: 113.4, half: 2.5, foot: 6.95, y: 10.05 } as Peak,
  S: { front: [1.95, 6.8], ridge: [-4.0, 9.65], back: [-9.95, 6.8] } as Slopes, wing: { a: 107.75, b0: -7.0, b1: -1.7, ridge: 8.6 }, porch: { a0: 108.2, a1: 112.8, b: 4.0, y: 3.8 }, rear: { a0: 109.3, a1: 114.5, b: -18.5, top: 6.3 }, shed: { b: -21.25, top: 3.2 },
} as const;
export const NO_21 = house('w122168606', 169.7669, 638.77808, [
  bay(H21.bay, 6.9), box(H21.a0, H21.back, H21.a1, H21.wall, 6.7), box(H21.wing.a, H21.wing.b0, H21.a0 + 0.3, H21.wing.b1, 6.7), box(H21.rear.a0, H21.rear.b, H21.rear.a1, H21.back + 0.3, H21.rear.top), box(H21.rear.a0, H21.shed.b, H21.rear.a1, H21.rear.b + 0.3, H21.shed.top),
  pad(108.4, 1.8, 112.6, 3.8), pad(109.7, 4.95, 110.7, 9.05), pad(112.1, 3.3, 115.4, 4.6),
]);

export const ROW = { a: [121.5, 126.7, 131.9, 136.9], wall: 3.5, back: -6.95, S: { front: [3.88, 6.7], ridge: [-1.8, 9.4], back: [-7.25, 6.6] } as Slopes, gable: { a: 128.5, half: 1.82, foot: 6.7, y: 9.45 } as Peak, floor: 0.6, stoop: 0.72 } as const;
const R = ROW;
export const BAY_19: readonly AB[] = [[123.35, 3.5], [124.0, 4.4], [125.35, 4.4], [126.05, 3.5]], BAY_17: readonly AB[] = [[127.35, 3.5], [127.95, 4.45], [129.25, 4.45], [129.95, 3.5]], BAY_15: readonly AB[] = [[133.6, 3.5], [134.2, 4.45], [135.65, 4.45], [136.55, 3.5]];
export const PORCH_19 = { a0: 121.25, a1: 126.85, b: 6.4 } as const, PORCH_17 = { a0: 129.2, a1: 134.9, b: 6.4, y0: 3.5, y1: 3.85 } as const;
export const REAR_19 = { a0: 121.7, a1: 125.6, mid: -12.0, b: -16.8, top: 6.1 } as const, REAR_17 = { a0: 128.5, a1: 132.2, mid: -12.3, b: -16.6, top: 5.8 } as const, REAR_15 = { a0: 132.2, a1: 136.8, mid: -12.3, b: -16.5, top: 3.1 } as const;
export const NO_19 = house('w1513656726', 168.48871, 652.33174, [bay(BAY_19, 3.4), box(R.a[0], R.back, R.a[1], R.wall, 6.6), box(REAR_19.a0, REAR_19.b, REAR_19.a1, R.back + 0.3, 5.9), pad(121.4, 3.8, 126.5, 6.2), pad(122.05, 7.3, 123.0, 9.05), pad(123.5, 6.85, 126.4, 7.9), pad(117.0, 1.0, 120.6, 9.05)]);
export const NO_17 = house('w122168551', 170.80063, 657.88278, [bay(BAY_17, 3.7), box(R.a[1], R.back, R.a[2], R.wall, 6.6), box(REAR_17.a0, REAR_17.b, REAR_17.a1, R.back + 0.3, 5.6), pad(129.4, 3.8, 131.8, 6.2), pad(131.0, 7.8, 131.7, 9.05), pad(127.1, 4.9, 129.0, 7.6)]);
export const NO_15 = house('w1513656727', 172.79222, 662.16739, [bay(BAY_15, 3.7), box(R.a[2], R.back, R.a[3], R.wall, 6.6), box(REAR_15.a0, REAR_15.mid, REAR_15.a1, R.back + 0.3, 5.6), box(REAR_15.a0, REAR_15.b, REAR_15.a1, REAR_15.mid + 0.3, REAR_15.top), pad(132.0, 3.8, 134.7, 6.2), pad(132.45, 7.8, 133.3, 9.05), pad(135.05, 4.9, 136.7, 7.6)]);

export const H13 = {
  a0: 138.0, a1: 144.85, wall: 5.1, face: 5.65, bay: [138.55, 141.8] as const, floor: 1.0, gable: { a: 140.18, half: 1.65, foot: 6.6, y: 9.9 } as Peak, S: { front: [5.45, 6.55], ridge: [0.9, 9.15], back: [0.5, 9.1] } as Slopes, flat: 9.1, back: -10.2,
  porch: { a0: 137.6, a1: 145.05, b: 7.5 }, mid: { b: -12.2, top: 6.1 }, low: { b: -16.3, top: 3.1 },
} as const;
export const NO_13 = house('w1513656728', 173.96644, 669.30014, [
  box(H13.bay[0], 4.4, H13.bay[1], H13.face, 6.5), box(H13.a0, H13.back, H13.a1, 0.9, H13.flat), box(H13.a0, 0.7, H13.a1, H13.wall, 6.45), box(138.4, H13.mid.b, H13.a1, H13.back + 0.3, H13.mid.top), box(138.4, H13.low.b, H13.a1, H13.mid.b + 0.3, H13.low.top),
  pad(137.8, 5.4, 144.9, 7.3), pad(142.95, 8.2, 144.05, 9.05), pad(137.5, 7.7, 141.4, 8.9),
]);

export const H11 = {
  a0: 146.75, a1: 152.1, wall: 4.65, face: 5.2, bay: [148.3, 151.85] as const, floor: 0.12, gable: { a: 150.05, half: 1.72, foot: 5.75, y: 9.0 } as Peak, S: { front: [5.05, 6.3], ridge: [1.4, 8.85], back: [1.0, 8.8] } as Slopes, flat: 8.95, back: -13.2,
  porch: { a0: 146.1, a1: 151.9, b: 7.2 }, low: { b: -14.6, top: 2.6, high: 3.3 },
} as const;
export const NO_11 = house('w1513656732', 174.57463, 677.14399, [
  box(H11.bay[0], 4.0, H11.bay[1], H11.face, 5.7), box(H11.a0, H11.back, H11.a1, 1.2, H11.flat), box(H11.a0, 1.0, H11.a1, H11.wall, 6.2), box(H11.a0, H11.low.b, 151.3, H11.back + 0.3, H11.low.top), pad(146.4, 5.0, 151.7, 7.1), pad(147.1, 7.5, 148.0, 9.05),
]);

export const PAIR = {
  a0: 152.15, party: 156.8, a1: 161.65, wall: 4.6, face: 5.05, back: -2.0, bay9: [152.15, 155.3] as const, bay7: [158.4, 161.65] as const, floor: 0.4, S: { front: [4.95, 6.1], ridge: [1.0, 7.9], back: [-2.25, 6.1] } as Slopes,
  gable9: { a: 153.72, half: 1.72, foot: 5.8, y: 9.1 } as Peak, gable7: { a: 159.93, half: 1.72, foot: 5.8, y: 9.05 } as Peak, porch: { a0: 154.5, a1: 159.2, b: 6.5 }, wing: { a0: 153.3, a1: 161.05, b: -8.3, eave: 5.5, ridge: 7.2 }, low: { b: -12.8, top: 2.2 },
} as const;
const P = PAIR, wings = (a0: number, a1: number): Piece[] => [box(a0, P.wing.b, a1, P.back + 0.3, P.wing.eave - 0.1), box(a0, P.low.b, a1, P.wing.b + 0.3, P.low.top)];
export const NO_9 = house('w122168641', 175.26185, 682.61843, [box(P.bay9[0], 3.9, P.bay9[1], P.face, 5.75), box(P.a0, P.back, P.party, P.wall, 6.0), ...wings(P.wing.a0, P.party), pad(154.6, 4.8, 156.7, 6.3), pad(155.45, 7.1, 156.4, 9.05), pad(152.45, 5.5, 154.25, 8.9)]);
export const NO_7 = house('w1513656731', 177.01377, 686.50152, [box(P.bay7[0], 3.9, P.bay7[1], P.face, 5.75), box(P.party, P.back, P.a1, P.wall, 6.0), ...wings(P.party, P.wing.a1), pad(156.9, 4.8, 159.1, 6.3), pad(157.15, 7.1, 158.1, 9.05), pad(158.6, 6.8, 160.9, 8.9)]);

export const H5 = {
  a0: 161.75, a1: 168.1, wall: 4.7, floor: 0.62, bay: [[164.6, 4.7], [165.0, 5.75], [166.3, 5.75], [167.15, 4.7]] as readonly AB[], S: { front: [5.05, 7.4], ridge: [1.2, 9.85], back: [0.8, 9.8] } as Slopes, flat: 9.9, back: -8.6,
  porch: { a: 163.23, half: 1.68, foot: 3.72, y: 4.68, b: 6.75, cols: [162.05, 164.4] as readonly number[] }, tower: { a0: 162.0, a1: 166.1, b: -12.9, top: 8.8 },
} as const;
export const NO_5 = house('w122168623', 179.15147, 691.43113, [
  bay(H5.bay, 3.95), box(H5.a0, H5.back, H5.a1, 1.2, H5.flat), box(H5.a0, 1.0, H5.a1, H5.wall, 7.3), box(H5.a1 - 0.3, H5.back, 168.8, -3.0, H5.flat), box(H5.tower.a0, H5.tower.b, H5.tower.a1, H5.back + 0.3, H5.tower.top), pad(161.8, 4.9, 164.6, 6.6), pad(162.55, 7.6, 163.5, 9.05), pad(165.1, 6.1, 167.9, 8.9),
]);

export const H3 = {
  a0: 169.3, a1: 176.2, wall: 4.75, floor: 0.45, foot: 7.4, top: 9.2, curb: 4.2, flat: 9.45, back: -4.95, oriels: [[[169.92, 4.75], [170.32, 5.45], [171.5, 5.45], [171.95, 4.75]], [[173.45, 4.75], [173.85, 5.45], [175.1, 5.45], [175.5, 4.75]]] as readonly (readonly AB[])[],
  bay: [[173.35, 4.75], [173.95, 5.5], [175.3, 5.5], [175.75, 4.75]] as readonly AB[], porch: { a0: 169.65, a1: 176.35, b: 7.3 }, dormers: [170.9, 174.1] as readonly number[], rear: { a0: 169.6, a1: 173.75, b: -11.7, top: 6.3 }, low: { b: -14.9, top: 2.35 },
} as const;
export const NO_3 = house('w122168636', 180.63504, 699.31073, [
  box(H3.a0, H3.back, H3.a1, 4.0, H3.flat), box(H3.a0, 3.8, H3.a1, H3.wall, 7.35), bay(H3.bay, 2.95), box(H3.rear.a0, H3.rear.b, H3.rear.a1, H3.back + 0.3, H3.rear.top), box(H3.rear.a0, H3.low.b, H3.rear.a1, H3.rear.b + 0.3, H3.low.top), pad(169.8, 5.0, 176.2, 7.1), pad(170.3, 7.9, 171.5, 9.05), pad(172.3, 7.55, 176.0, 8.9),
]);

export const H1 = {
  a0: 177.6, a1: 185.0, wall: 5.05, back: -6.3, floor: 0.9, gable: { a: 181.25, half: 4.2, foot: 6.35, y: 10.1 } as Peak, bay: [[181.4, 5.05], [182.0, 6.15], [183.95, 6.15], [184.8, 5.05]] as readonly AB[], hall: { a0: 177.55, a1: 181.45, b: 7.15, top: 3.45 }, rear: { a0: 177.9, a1: 184.9, b: -10.3, top: 6.0 },
} as const;
export const NO_1 = house('w122168629', 182.5452, 707.98306, [
  bay(H1.bay, 6.3), box(H1.hall.a0, 4.0, H1.hall.a1, H1.hall.b, H1.hall.top), box(H1.a0, H1.back, H1.a1, H1.wall, 6.35), box(H1.rear.a0, H1.rear.b, H1.rear.a1, H1.back + 0.3, H1.rear.top), pad(178.6, 8.1, 179.65, 9.05), pad(180.2, 7.5, 184.8, 8.9),
]);

export const G1: Garage = { osm: 'w122168566', centre: [179.45, 719.95], row: HENRY_EAST, a0: 188.25, a1: 195.25, b0: 1.35, b1: 7.45, top: 2.9 };
