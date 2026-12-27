import type { Slopes } from './baldwin-north-gables.ts';
import { rect, type AB, type House, type Piece, type Row } from './baldwin-north-plan.ts';

const ORIGIN = [-392, 722] as const;
export const NORTHWARD: Row = { deg: 195.4, origin: [...ORIGIN] }, SOUTHWARD: Row = { deg: 15.4, origin: [...ORIGIN] };
const box = (a0: number, b0: number, a1: number, b1: number, top: number): Piece => ({ outline: rect(a0, b0, a1, b1), top });
const shape = (top: number, ...outline: AB[]): Piece => ({ outline, top });
const low = (a0: number, b0: number, a1: number, b1: number): Piece => box(a0, b0, a1, b1, 0.1);

export const OXFORD = {
  front: 0, back: -9.2, wall: 6.4, fence: 5.9, roof: { front: [0.45, 6.5], back: [-9.6, 6.4], ridge: [-4.6, 9.3] },
  party: { n7: [-33.45, -27.9], n9: [-27.9, -22.35], n11: [-22.35, -16.85], n13: [-16.85, -11.35], n15: [-11.35, -5.85], n17: [-5.85, -0.25] },
  gable: { n7: { a: -29.65, half: 1.7, y: 9.45, foot: 6.48 }, n9: { a: -24.2, half: 1.7, y: 9.5, foot: 6.48 }, n11: { a: -18.6, half: 1.7, y: 9.35, foot: 6.45 }, n13: { a: -13.25, half: 1.68, y: 9.45, foot: 6.45 }, n15: { a: -7.68, half: 1.7, y: 9.6, foot: 6.75 } },
  wing: { n7: [-33.42, -28.3, -14.1, 5.7], n9: [-27.4, -22.8, -14.1, 5.7], n11: [-21.6, -17.3, -14.0, 6.1], n13: [-16.6, -11.4, -21.0, 5.5], n15: [-10.9, -6.9, -14.1, 5.9], n17: [-5.4, -1.1, -14.1, 6.0] },
  shed: { n7: [-33.42, -28.9, -18.3, 2.95], n9: [-27.2, -23.3, -18.3, 2.95], n11: [-21.7, -17.2, -21.0, 3.1], n15: [-10.9, -7.0, -19.8, 3.1], n17: [-5.4, -1.6, -20.9, 2.95] },
  tail: { ridge: -13.95, y: 8.4 },
} as const;
export const OXFORD_ROOF: Slopes = OXFORD.roof;
export const BAY_13: readonly [AB, AB, AB, AB] = [[-14.55, 0], [-14.05, 0.8], [-12.5, 0.8], [-11.85, 0]];
const O = OXFORD, back = ([a0, a1, b, top]: readonly [number, number, number, number], from: number): Piece => box(a0, b, a1, from + 0.1, top);
export const NO_OXFORD: House = {
  osm: 'w804618120', centre: [-373.49994, 724.9038], row: NORTHWARD,
  pieces: [
    shape(3.55, ...BAY_13, [-11.85, -0.9], [-14.55, -0.9]), box(O.party.n7[0], O.back, O.party.n17[1], O.front, O.wall),
    ...Object.values(O.wing).map((w) => back(w, O.back)), back(O.shed.n7, -14.1), back(O.shed.n9, -14.1), back(O.shed.n11, -14.0), back(O.shed.n15, -14.1), back(O.shed.n17, -14.1),
    low(-33.4, -0.1, -28.0, 5.9), low(-27.85, -0.1, -22.4, 5.9), low(-22.3, -0.1, -16.9, 5.9), low(-16.8, -0.1, -11.4, 5.9), low(-11.3, -0.1, -5.9, 5.9), low(-5.8, -0.1, -0.3, 5.9),
  ],
};

export const WORKSHOP = { a0: 23.45, a1: 33.6, step: 34.35, b0: 39.7, b1: 53.2, mid: 48.9, top: 4.3, high: 4.75 } as const;
const K = WORKSHOP;
export const G_WORKSHOP: House = { osm: 'w373502056', centre: [-352.14485, 759.12059], row: SOUTHWARD, pieces: [box(K.a0, K.b0, K.a1, K.mid, K.top), box(K.a0, K.mid - 0.1, K.step, K.b1, K.high)] };

export const NASSAU = {
  a0: 13.0, a1: 23.1, party: 18.15, front: 75.9, back: 64.2, wall: 7.3, fence: 83.0, roof: { front: [76.35, 7.45], back: [63.95, 9.1], ridge: [71.9, 10.45] },
  gable: { a: 18.15, half: 4.2, y: 10.65, foot: 6.55 }, jetty: 76.9, oriel: { n10: [14.75, 17.95], n8: [18.35, 21.35], y0: 4.9, y1: 6.6, b: 76.75 },
  wing: { a0: 13.6, a1: 22.0, b0: 57.4, top: 6.9 }, shed: { a0: 15.8, a1: 20.0, b0: 53.4, top: 3.1 }, porch: { a0: 12.75, a1: 18.3, b: 78.3, floor: 1.1 }, canopy: { a0: 18.35, a1: 22.7, b: 78.2, floor: 0.95 },
} as const;
export const NASSAU_ROOF: Slopes = NASSAU.roof;
const N = NASSAU;
export const NO_NASSAU: House = {
  osm: 'w804618105', centre: [-357.03394, 781.7049], row: SOUTHWARD,
  pieces: [
    box(N.a0, N.back, N.a1, N.front, N.wall), box(N.wing.a0, N.wing.b0, N.wing.a1, N.back + 0.1, N.wing.top), box(N.shed.a0, N.shed.b0, N.shed.a1, N.wing.b0 + 0.1, N.shed.top),
    low(13.0, 75.8, 18.1, 82.9), low(18.2, 75.8, 23.1, 82.9), low(20.1, 53.6, 22.9, 57.3), low(22.1, 57.3, 22.9, 64.1),
  ],
};

export const LINK = { path: [[15.17, 121.95], [26.26, 121.95], [24.61, 127.93], [30.71, 129.51], [30.74, 132.42], [15.14, 132.5]], top: 4.5 } as const;
export const G_LINK: House = { osm: 'w985680427', centre: [-337.43371, 839.4228], row: SOUTHWARD, pieces: [shape(LINK.top, ...(LINK.path as readonly AB[]))] };

export const SYNAGOGUE = {
  a0: 18.5, a1: 30.4, back: 220.7, front: 241.9, recess: 240.45, w1: 22.25, e0: 26.9, mid: 24.57, floor: 2.65, roof: 10.3, tower: 10.75, stairs: { a0: 22.35, a1: 26.85, b0: 242.3, n: 11, tread: 0.31 }, pier: { b0: 245.3, b1: 246.1, w: 0.75, top: 3.3 },
  dome: { a: 25.4, b: 228.6, r: 3.5, y0: 10.35, y1: 13.6 }, attic: { a0: 22.4, a1: 26.6, b0: 233.6, b1: 237.6, eave: 11.0, y: 11.95 },
} as const;
const Y = SYNAGOGUE;
export const NO_SYNAGOGUE: House = {
  osm: 'w292084378', centre: [-307.05, 938.5], row: SOUTHWARD,
  pieces: [
    box(Y.a0, Y.back, Y.a1, Y.recess, Y.roof), box(Y.a0, 238.9, Y.w1, Y.front, Y.tower), box(Y.e0, 238.9, Y.a1, Y.front, Y.tower), low(Y.w1, 240.3, Y.e0, 246.3), low(21.4, 241.8, 22.4, 246.3), low(26.8, 241.8, 27.8, 246.3), low(18.55, 241.8, 21.35, 243.4), low(27.85, 241.8, 30.35, 243.4),
  ],
};

export const RESTAURANTS = { a0: 32.45, a1: 43.3, back: 219.25, mid: 228.6, ridge: 240.0, wall: 243.9, bay: 244.6, shop: 246.9, bays: [[32.45, 35.75], [39.05, 42.75]], eave: 7.7, flat: 10.0, low: 7.3, front: 4.2 } as const;
const D = RESTAURANTS;
export const NO_6_8: House = {
  osm: 'w414740469', centre: [-293.96892, 935.01911], row: SOUTHWARD,
  pieces: [
    ...D.bays.map(([p, q]) => box(p, D.wall - 0.6, q, D.bay, D.eave)), box(D.a0, D.wall - 5.4, D.a1, D.wall, D.eave), box(D.a0, D.mid, D.a1, D.wall - 5.3, D.flat), box(D.a0, D.back, D.a1, D.mid + 0.1, D.low), box(D.a0 - 0.1, D.wall - 0.5, D.a1, D.shop, D.front),
  ],
};
