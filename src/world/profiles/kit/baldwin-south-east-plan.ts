import { flip } from './baldwin-north-east-plan.ts';
import type { Bay } from './baldwin-north-end-plan.ts';
import { massing, rect, type AB, type House, type Piece, type Row } from './baldwin-north-plan.ts';

export const EAST_ROW: Row = { deg: 196.04, origin: [-108.836, 863.4905] };
const row = EAST_ROW;
export const box = (d0: number, b0: number, d1: number, b1: number): AB[] => [[d0, b0], [d1, b0], [d1, b1], [d0, b1]];
export const half = (party: number, k: 1 | -1, list: readonly (readonly [outline: readonly AB[], top: number])[]): Piece[] => list.map(([q, top]) => ({ outline: flip(party, k, q), top }));
export const canted = (bay: Bay, wall: number): AB[] => [[bay[0][0], wall - 0.8], ...bay, [bay[3][0], wall - 0.8]];
const low = 0.1, bed = (d: number, b: number): readonly [AB[], number] => [box(d - 0.45, b - 0.4, d + 0.45, b + 0.4), low];
export function laid(h: House, raw: readonly [x: number, z: number]) {
  const { adds, ...rest } = massing(h), dx = h.centre[0] - raw[0], dz = h.centre[1] - raw[1];
  return { ...rest, adds: adds.map(({ outline, top }) => ({ outline: outline.map(([x, z]): [number, number] => [x + dx, z + dz]), top })) };
}

export const H107 = {
  a0: -28.2, a1: -21.2, b0: -4.1, b1: 7.0, eave: 7.1, ridge: { a: -24.7, y: 10.25 }, corner: { a: -22.5, b: 5.7, top: 2.8, floor: 0.66 },
  wing: { a0: -27.9, a1: -21.4, b: -9.0, eave: 6.55, ridge: { a: -25.3, y: 8.2 } }, shed: { b: -11.6, high: 4.2, low: 2.95 },
} as const;
export const SO_107: House = {
  row, osm: 'w1176914165', centre: [-84.19415, 859.30237],
  pieces: [
    { outline: rect(H107.a0, H107.b0, H107.a1, H107.b1), top: 7.0 }, { outline: rect(H107.wing.a0, H107.wing.b, H107.wing.a1, H107.b0 + 0.3), top: 6.45 },
    { outline: rect(H107.wing.a0, H107.shed.b, H107.wing.a1, H107.wing.b + 0.3), top: 2.9 }, { outline: rect(-23.4, 8.3, -21.6, 9.2), top: low },
  ],
  open: { at: [-21.85, 6.35], clear: H107.corner.top, outline: rect(H107.corner.a, H107.corner.b, H107.a1, H107.b1) },
};

export const ROOF_105 = { front: [5.42, 7.1], back: [-4.35, 6.95], ridge: [0.6, 9.4] } as const;
export const PAIR_105 = {
  party: -33.45, end: [5.5, 5.25], wall: 5.1, back: -4.1, eave: 7.1, gable: { half: 1.6, y: 9.35, foot: 6.8 }, wing: { end: [3.5, 4.35], b: -9.0, eave: 6.25, y: 8.5 },
  porch: { b: 7.05, floor: 0.82, low: 3.87, high: 4.5 }, stairs: [[0.18, 1.2], [0.2, 1.4]],
} as const;
const A = PAIR_105;
export const SO_105: House = {
  row, osm: 'w1176914166', centre: [-78.23459, 859.31904],
  pieces: half(A.party, 1, [[box(0, A.back, A.end[1], A.wall), 6.95], [box(0, A.wing.b, A.wing.end[1], A.back + 0.3), 6.2], [box(2.45, -13.6, A.end[1], A.wing.b + 0.3), 2.9], [box(0.2, 7.4, 1.4, 9.35), low], bed(2.9, 7.5)]),
};
export const SO_103: House = {
  row, osm: 'w1176914167', centre: [-73.97461, 855.50511],
  pieces: half(A.party, -1, [[box(0, A.back, A.end[0], A.wall), 6.95], [box(0, A.wing.b, A.wing.end[0], A.back + 0.3), 6.2], [box(0.1, -11.8, A.wing.end[0], A.wing.b + 0.3), 2.8], [box(0.2, 7.4, 1.2, 9.35), low], bed(3.2, 7.5)]),
};

export const PAIR_101 = {
  party: -44.35, end: [5.25, 5.4], wall: 5.1, back: -4.1, wing: { end: 4.65, b: -9.0, eave: 6.25, y: 8.5 }, tall: { b: -8.0, top: 10.55 }, deck: { d: 3.6, b: -12.7, top: 6.5 }, rear: { d: 3.4, b: -15.5, top: 2.7 }, shed: { d: 4.0, b: -12.7, top: 2.9 },
  canopy: { b: 6.3, y0: 4.18, y1: 4.52 }, floor: [1.14, 1.08], stairs: [[0.36, 1.8], [0.18, 1.3]], landing: 6.05,
} as const;
export const BAY_101: Bay = [[2.25, 5.1], [2.85, 5.9], [4.55, 5.9], [5.15, 5.1]];
const B = PAIR_101;
export const SO_101: House = {
  row, osm: 'w1176914168', centre: [-68.18607, 854.33326],
  pieces: half(B.party, 1, [[box(0, B.back, B.end[1], B.wall), 6.95], [box(0, B.wing.b, B.wing.end, B.back + 0.3), 6.2], [canted(BAY_101, B.wall), 4.1], [box(0, B.shed.b, B.shed.d, B.wing.b + 0.3), B.shed.top], [box(0.2, 7.3, 1.3, 9.35), low], bed(3.6, 7.5)]),
};
export const SO_99: House = {
  row, osm: 'w1176914169', centre: [-63.13504, 854.96584],
  pieces: half(B.party, -1, [[box(0, B.tall.b, B.end[0], B.wall), B.tall.top], [box(0, B.deck.b, B.deck.d, B.tall.b + 0.3), B.deck.top], [box(0, B.rear.b, B.rear.d, B.deck.b + 0.3), B.rear.top], [box(0.4, 7.3, 1.7, 9.35), low], bed(3.2, 7.5)]),
};

export const PAIR_97 = {
  party: -56.75, end: [5.7, 6.0], wall: 3.7, back: -8.2, eave: 7.2, roof: { front: [4.3, 7.2], back: [-8.4, 7.3], ridge: [-1.8, 10.9] }, gable: [{ d: 3.76, half: 1.9, y: 10.75, foot: 7.3 }, { d: 3.42, half: 1.9, y: 10.7, foot: 7.3 }],
  loft: { d: 5.45, b0: [-7.2, -8.1], b1: -2.5, top: 10.4 }, wing: { b: -14.3, top: 7.15 }, tail: { b: -25.1, top: 4.15 }, porch: { b: 6.5, front: 6.15, y0: 3.28, y1: 3.72, floor: [0.68, 0.46] }, stairs: [[0.46, 1.34], [0.5, 1.6]],
} as const;
export const BAY_97: Bay = [[1.65, 3.7], [2.74, 4.6], [4.1, 4.6], [5.2, 3.7]];
export const BAY_95: Bay = [[1.8, 3.7], [3.15, 4.6], [4.4, 4.6], [5.35, 3.7]];
const C = PAIR_97;
export const SO_97: House = {
  row, osm: 'w1176914164', centre: [-54.06175, 858.77289],
  pieces: half(C.party, 1, [
    [box(0, C.loft.b0[1], C.loft.d, C.loft.b1), C.loft.top], [box(0, C.back, C.end[1], C.wall), 7.05], [canted(BAY_97, C.wall), 7.05], [box(0, C.wing.b, C.end[1] - 0.1, C.back + 0.3), C.wing.top - 0.1], [box(0, C.tail.b, C.end[1] - 0.15, C.wing.b + 0.3), C.tail.top - 0.05], [box(0.5, 7.2, 1.6, 9.35), low], bed(3.4, 7.5),
  ]),
};
export const SO_95: House = {
  row, osm: 'w1176914163', centre: [-48.23825, 856.92711],
  pieces: half(C.party, -1, [
    [box(0, C.loft.b0[0], C.loft.d, C.loft.b1), C.loft.top], [box(0, C.back, C.end[0], C.wall), 7.05], [canted(BAY_95, C.wall), 7.05], [box(0, C.wing.b, C.end[0], C.back + 0.3), C.wing.top - 0.1], [box(0, C.tail.b, C.end[0], C.wing.b + 0.3), C.tail.top - 0.05], [box(0.45, 7.2, 1.35, 9.35), low], bed(3.4, 7.5),
  ]),
};

export const PAIR_93 = {
  party: -68.8, end: [4.95, 5.05], wall: 3.65, back: -7.0, eave: 6.6, roof: { front: [3.95, 6.6], back: [-7.2, 6.85], ridge: [-1.9, 9.8] }, gable: { half: 2.1, y: 9.45, foot: 6.55 },
  wing: { end: [4.35, 3.45], b: [-20.2, -12.3], eave: [6.2, 6.1], y: 8.0 }, low: { d: 3.45, b: -17.0, top: 4.0 }, hut: { d: 3.4, b: -20.6, top: 2.7 }, balcony: { b: 5.9, y0: 3.36, y1: 3.8 }, floor: [0.42, 0.38],
} as const;
export const BAY_93: Bay = [[2.2, 3.65], [2.9, 4.45], [4.25, 4.45], [4.75, 3.65]];
export const BAY_91: Bay = [[1.7, 3.65], [2.62, 4.5], [3.92, 4.5], [4.5, 3.65]];
const D = PAIR_93;
export const SO_93: House = {
  row, osm: 'w1176914548', centre: [-42.26056, 852.5437],
  pieces: half(D.party, 1, [[box(0, D.back, D.end[1], D.wall), 6.45], [box(0, D.wing.b[1], D.wing.end[1], D.back + 0.3), 6.05], [box(0, D.low.b, D.low.d, D.wing.b[1] + 0.3), D.low.top], [canted(BAY_93, D.wall), 3.2], [box(0.2, D.hut.b, D.hut.d, D.low.b + 0.3), D.hut.top], [box(0.35, 6.3, 1.4, 9.35), low], bed(3.4, 6.9)]),
};
export const SO_91: House = {
  row, osm: 'w1176914549', centre: [-38.05703, 850.17883],
  pieces: half(D.party, -1, [[box(0, D.back, D.end[0], D.wall), 6.45], [box(0, D.wing.b[0], D.wing.end[0], D.back + 0.3), 6.15], [canted(BAY_91, D.wall), 3.2], [box(0, 6.3, 1.5, 9.35), low], bed(3.3, 6.9)]),
};

export const PAIR_89 = {
  party: -79.95, end: [5.65, 5.55], wall: 3.95, back: -7.0, eave: 6.62, roof: { front: [4.25, 6.62], back: [-7.2, 6.9], ridge: [-1.9, 9.95] }, gable: { half: 2.3, y: 9.5, foot: 6.65 }, arch: { r: 1.18, y: 6.68 },
  wing: { end: [2.6, 3.0], b: -12.7, eave: 6.35, y: 7.85 }, strip: { d: 4.65, top: 6.15 }, tail: { b: -15.6, top: 5.6 }, deck: { b: -18.7, top: 2.9 }, shed: { d: 3.3, b: -23.9, top: 2.8 }, block: { d: 5.6, b0: -19.6, b1: -9.3, top: 6.0 },
  balcony: { b: 6.6, y0: 3.38, y1: 3.8 }, floor: 0.36, front: 6.85, dormer: { d0: 0.05, d1: 2.4, b: -6.0, top: 9.55 },
} as const;
export const BAY_89: Bay = [[2.2, 3.95], [2.9, 4.6], [4.45, 4.6], [5.0, 3.95]];
export const BAY_87: Bay = [[2.05, 3.95], [2.85, 4.6], [4.5, 4.6], [5.2, 3.95]];
const E = PAIR_89;
export const SO_89: House = {
  row, osm: 'w1176914550', centre: [-31.40594, 850.20943],
  pieces: half(E.party, 1, [
    [box(E.dormer.d0, E.dormer.b, E.dormer.d1, -2.2), E.dormer.top], [box(0, E.back, E.end[1], E.wall), 6.5], [box(0, E.wing.b, E.wing.end[1], E.back + 0.3), 6.3], [box(E.wing.end[1] - 0.3, E.wing.b, E.strip.d, E.back + 0.3), E.strip.top], [box(0.2, E.tail.b, 4.1, E.wing.b + 0.3), E.tail.top],
    [canted(BAY_89, E.wall), 3.2], [box(0.2, E.deck.b, 4.1, E.tail.b + 0.3), E.deck.top], [box(0.2, E.shed.b, E.shed.d, E.deck.b + 0.2), E.shed.top], [box(0.3, 7.0, 1.6, 9.35), low], bed(3.6, 7.6),
  ]),
};
export const SO_87: House = {
  row, osm: 'w1176914551', centre: [-26.60565, 847.4753],
  pieces: half(E.party, -1, [
    [box(0, E.back, E.end[0], E.wall), 6.5], [box(0, E.wing.b, E.wing.end[0], E.back + 0.3), 6.3], [[[0, E.block.b0], [E.block.d, E.block.b0], [E.block.d, E.block.b1], [E.wing.end[0] - 0.2, E.block.b1], [E.wing.end[0] - 0.2, E.wing.b + 0.2], [0, E.wing.b + 0.2]], E.block.top],
    [box(E.wing.end[0] - 0.2, E.block.b1 - 0.2, 4.1, E.back + 0.3), 6.0], [canted(BAY_87, E.wall), 3.2], [box(0.7, 7.0, 2.1, 9.35), low], bed(3.9, 7.6),
  ]),
};

export const GARAGE_91 = { a0: -75.4, a1: -70.1, b0: -35.7, b1: -27.15, front: 3.95, back: 3.45 } as const;
export const GARAGE_89 = { a0: -81.25, a1: -75.4, b0: -35.7, b1: -27.05, eave: 2.95, ridge: { b: -30.9, y: 4.0 } } as const;
export const SO_GARAGE_91: House = { row, osm: 'w184484371', centre: [-30.2, 873.6], pieces: [{ outline: rect(GARAGE_91.a0, GARAGE_91.b0, GARAGE_91.a1, GARAGE_91.b1), top: 3.4 }] };
export const SO_GARAGE_89: House = { row, osm: 'w184484368', centre: [-24.93007, 871.93924], pieces: [{ outline: rect(GARAGE_89.a0, GARAGE_89.b0, GARAGE_89.a1, GARAGE_89.b1), top: 2.85 }] };
