import { flip } from './baldwin-north-east-plan.ts';
import { rect, type AB, type House, type Piece } from './baldwin-north-plan.ts';

export type Bay = readonly [AB, AB, AB, AB];
const box = (d0: number, b0: number, d1: number, b1: number): AB[] => [[d0, b0], [d1, b0], [d1, b1], [d0, b1]];
const half = (party: number, k: 1 | -1, list: readonly (readonly [outline: readonly AB[], top: number])[]): Piece[] => list.map(([q, top]) => ({ outline: flip(party, k, q), top }));
const canted = (bay: Bay, wall: number): AB[] => { const q: AB[] = [[bay[0][0], wall - 0.8], ...bay, [bay[3][0], wall - 0.8]]; return q; };
const low = 0.1;

export const PAIR_82 = {
  party: 151.72, end: [6.42, 6.53], wall: 2.2, back: -7.9, eave: 6.7, roof: { front: [2.52, 6.72], back: [-8.1, 6.42], ridge: [-2.3, 9.95] },
  gable: [{ d: 4.34, half: 2.02, y: 10.22, foot: 6.72 }, { d: 4.05, half: 1.5, y: 10.0, foot: 6.85 }], wing: { end: [4.1, 4.75], b: -17.3, eave: 5.6, y: 7.65 }, tail: { b: -20.3, top: 2.4 },
  porch: [{ b: 4.55, floor: 0.12 }, { b: 5.0, floor: 0.25 }],
} as const;
export const BAY_82: Bay = [[2.62, 2.2], [3.57, 3.05], [5.02, 3.05], [6.02, 2.2]];
export const BAY_80: Bay = [[2.45, 2.2], [3.6, 3.05], [5.15, 3.05], [5.95, 2.2]];
export const SIDE_BAYS = { out: 5.35, top: 5.85, at: [[-11.6, -8.2], [-17.1, -13.9]] } as const;
const T = PAIR_82;
export const NO_82: House = {
  osm: 'w103096626', centre: [-43.84217, 806.96501], pieces: half(T.party, -1, [
    [box(0, -6.2, T.end[0], T.wall), T.eave], [canted(BAY_82, T.wall), 6.6], [box(0, T.back, T.end[0], -5.9), 6.3],
    ...SIDE_BAYS.at.map(([b0, b1]) => [[[3.8, b0], [T.wing.end[0], b0], [SIDE_BAYS.out, b0 + 0.75], [SIDE_BAYS.out, b1 - 0.75], [T.wing.end[0], b1], [3.8, b1]], SIDE_BAYS.top] as const),
    [box(0, T.wing.b, T.wing.end[0], T.back + 0.3), 5.55], [box(0, T.tail.b, 3.6, T.wing.b + 0.3), T.tail.top], [box(0.55, 4.6, 1.85, 6.2), low], [box(5.6, 5.4, 6.4, 6.2), low],
  ]),
};
export const NO_80: House = {
  osm: 'w103096654', centre: [-38.45235, 805.33568], pieces: half(T.party, 1, [
    [box(0, -6.2, T.end[1], T.wall), T.eave], [box(0, T.back, T.end[1], -5.9), 6.3], [box(0, T.wing.b, T.wing.end[1], T.back + 0.3), 5.55], [canted(BAY_80, T.wall), 3.35],
    [box(0, T.tail.b, 4.4, T.wing.b + 0.3), T.tail.top], [box(0.65, 5.05, 2.05, 9.35), low], [box(5.3, 5.6, 6.2, 6.4), low],
  ]),
};

export const PAIR_78 = {
  party: 164.3, end: [5.47, 5.35], wall: 2.65, back: -7.5, side: -4.9, eave: 6.85, roof: { front: [2.95, 6.85], back: [-7.7, 6.5], ridge: [-2.0, 10.1] }, gable: { half: 1.95, y: 10.3, foot: 6.8 },
  wing: { d0: 0, d1: 4.85, b: -11.4, top: 6.2 }, shed: { b: -14.2, top: 2.9 }, block: { d0: 0.1, d1: 4.85, b0: -11.3, b1: -2.4, top: 9.85 }, low: { d1: 4.65, b: -18.5, top: 3.4 }, porch: { b: 5.4, floor: [0.75, 0.52] },
} as const;
export const BAY_78: Bay = [[2.2, 2.65], [3.25, 3.6], [4.7, 3.6], [5.3, 2.65]];
export const BAY_76: Bay = [[1.8, 2.65], [2.45, 3.5], [3.68, 3.5], [4.95, 2.65]];
const U = PAIR_78;
export const NO_78: House = {
  osm: 'w1494114892', centre: [-29.95518, 807.18344], pieces: half(U.party, -1, [
    [box(0, -6.2, U.end[0], U.wall), U.eave - 0.05], [box(0, U.back, U.end[0], -5.9), 6.35], [box(U.wing.d0, U.wing.b, U.wing.d1, U.back + 0.3), U.wing.top], [canted(BAY_78, U.wall), 3.45],
    [box(0, U.shed.b, U.wing.d1, U.wing.b + 0.3), U.shed.top], [box(0.4, 5.6, 1.7, 6.6), low],
  ]),
};
export const NO_76: House = {
  osm: 'w804457401', centre: [-25.73912, 802.76458], pieces: half(U.party, 1, [
    [box(U.block.d0, U.block.b0, U.block.d1, U.block.b1), U.block.top], [box(0, U.side, U.end[1], U.wall), U.eave - 0.05], [canted(BAY_76, U.wall), 3.45], [box(U.block.d0, U.low.b, U.low.d1, U.block.b0 + 0.3), U.low.top], [box(0.45, 5.6, 1.75, 7.0), low], [box(4.3, 5.9, 5.2, 6.7), low],
  ]),
};

export const PAIR_74 = {
  party: 175.79, end: [5.44, 5.68], wall: 2.65, back: -7.8, side: -4.8, eave: 6.8, roof: { front: [2.95, 6.8], back: [-8.0, 6.6], ridge: [-2.0, 10.0] }, gable: [{ d: 3.42, half: 1.45, y: 10.4, foot: 6.75 }, { d: 3.59, half: 1.42, y: 10.46, foot: 6.83 }],
  block: { d0: 0.1, d1: 4.4, b0: -11.3, b1: -2.4, top: 9.75 }, mid: { b: -14.3, top: 6.2 }, low: { b: -17.3, top: 3.6 }, wing: { d1: 4.8, b: -14.3, top: 6.4 }, shed: { d1: 4.6, b: -17.3, top: 2.8 }, porch: { b: 5.35, floor: [0.8, 0.2] },
} as const;
export const BAY_74: Bay = [[1.75, 2.65], [2.7, 3.6], [4.05, 3.6], [5.1, 2.65]];
export const BAY_72: Bay = [[2.15, 2.65], [3.45, 3.6], [4.88, 3.6], [5.5, 2.65]];
const V = PAIR_74;
export const NO_74: House = {
  osm: 'w1494114893', centre: [-19.07043, 801.63868], pieces: half(V.party, -1, [
    [box(V.block.d0, V.block.b0, V.block.d1, V.block.b1), V.block.top], [box(0, V.side, V.end[0], V.wall), V.eave - 0.05], [box(V.block.d0, V.mid.b, V.block.d1, V.block.b0 + 0.3), V.mid.top], [canted(BAY_74, V.wall), 3.45],
    [box(V.block.d0, V.low.b, V.block.d1, V.mid.b + 0.3), V.low.top], [box(0.32, 5.6, 1.62, 9.35), low], [box(4.0, 5.8, 4.9, 6.6), low],
  ]),
};
export const NO_72: House = {
  osm: 'w804457400', centre: [-14.3992, 799.51791], pieces: half(V.party, 1, [
    [box(0, -6.2, V.end[1], V.wall), V.eave - 0.05], [box(0, V.back, V.end[1], -5.9), 6.45], [box(0, V.wing.b, V.wing.d1, V.back + 0.3), V.wing.top], [canted(BAY_72, V.wall), 3.45], [box(0, V.shed.b, V.shed.d1, V.wing.b + 0.3), V.shed.top], [box(0.32, 5.6, 1.52, 7.5), low], [box(4.5, 5.8, 5.4, 6.6), low],
  ]),
};

export const H70 = {
  a0: 182.27, a1: 188.23, wall: 2.65, back: -7.0, eave: 7.55, roof: { front: [2.98, 7.55], back: [-7.2, 7.65], ridge: [-1.6, 11.45] }, gable: { a: 184.42, half: 1.72, y: 11.58, foot: 7.6 }, wing: { a0: 183.0, a1: 188.0, b: -14.9, top: 7.4 }, porch: { b: 5.25, floor: 1.0 },
} as const;
export const BAY_70: Bay = [[182.95, 2.65], [183.95, 3.65], [185.42, 3.65], [186.35, 2.65]];
export const NO_70: House = {
  osm: 'w1494114894', centre: [-7.62774, 798.34289], pieces: [
    { outline: rect(H70.a0, -5.4, H70.a1, H70.wall), top: H70.eave - 0.05 }, { outline: rect(H70.a0, H70.back, H70.a1, -5.1), top: 7.5 }, { outline: rect(H70.wing.a0, H70.wing.b, H70.wing.a1, H70.back + 0.3), top: H70.wing.top },
    { outline: canted(BAY_70, H70.wall), top: 3.45 }, { outline: rect(186.8, 5.9, 188.1, 6.7), top: low }, { outline: rect(183.95, 6.1, 184.85, 6.9), top: low },
  ],
};
