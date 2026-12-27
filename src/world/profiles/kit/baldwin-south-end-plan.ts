import type { Bay } from './baldwin-north-end-plan.ts';
import { rect, type AB, type House } from './baldwin-north-plan.ts';
import { box, canted, EAST_ROW, half } from './baldwin-south-east-plan.ts';

const row = EAST_ROW, low = 0.1;
const bed = (d: number, b: number): readonly [AB[], number] => [box(d - 0.45, b - 0.4, d + 0.45, b + 0.4), low];
const at = (a: number, b: number): { outline: AB[]; top: number } => ({ outline: rect(a - 0.45, b - 0.4, a + 0.45, b + 0.4), top: low });

export const PAIR_85 = {
  party: -93.05, end: [4.92, 5.1], wall: 2.35, front: 2.85, back: -7.6, bay: [[1.65, 4.2], [1.92, 4.36]], roof: { front: [2.95, 7.2], back: [-7.75, 7.15], ridge: [0.9, 9.6] }, flat: -4.4,
  gable: [{ d: 3.05, half: 1.6, y: 10.4, foot: 7.55 }, { d: 3.17, half: 1.6, y: 10.2, foot: 7.55 }], wing: { b: -11.8, top: 6.2 }, tail: { b: -14.3, top: 5.2 },
  porch: { b: 5.0, post: 4.78, reach: [5.75, 5.8], low: 3.6, high: 4.42, floor: 0.8, stairs: [1.85, 1.7] },
} as const;
const A = PAIR_85;
export const SO_85: House = {
  row, osm: 'w1176914547', centre: [-20.09779, 843.59535],
  pieces: half(A.party, 1, [[box(0, A.flat, A.end[1], A.roof.ridge[0]), 9.5], [box(0, A.back, A.end[1], A.wall), 7.05], [box(A.bay[1][0], A.wall - 0.8, A.bay[1][1], A.front), 7.05], [box(0, A.wing.b, 4.6, A.back + 0.3), A.wing.top], [box(0, A.tail.b, 4.6, A.wing.b + 0.3), A.tail.top], [box(0, 6.6, 1.5, 9.35), low]]),
};
export const SO_83: House = {
  row, osm: 'w1176914546', centre: [-15.50672, 841.99931],
  pieces: half(A.party, -1, [[box(0, A.flat, A.end[0], A.roof.ridge[0]), 9.5], [box(0, A.back, A.end[0], A.wall), 7.05], [box(A.bay[0][0], A.wall - 0.8, A.bay[0][1], A.front), 7.05], [box(0, A.wing.b, 4.6, A.back + 0.3), A.wing.top], [box(0, A.tail.b, 4.6, A.wing.b + 0.3), A.tail.top], [box(0, 6.6, 1.5, 9.35), low]]),
};

export const ROOF_81 = { front: [2.85, 6.92], back: [-8.25, 6.9], ridge: [-0.8, 9.5] } as const;
export const PAIR_81 = {
  party: -103.9, end: [4.55, 5.25], wall: 2.4, back: -8.1, roof: ROOF_81, gable: { half: 1.9, y: 9.6, foot: 6.9 }, wing: { end: [4.2, 3.55], b: [-21.3, -19.4], top: 5.85 }, hut: { d0: 0.7, d1: 2.2, b0: -19.4, b1: -17.0, top: 6.7 },
  porch: { b: 3.62, post: 3.5, low: 3.62, high: 4.05, floor: 0.75, side: 1.6 },
} as const;
export const BAY_81: Bay = [[2.3, 2.4], [2.79, 3.2], [4.45, 3.2], [4.95, 2.4]];
export const BAY_79: Bay = [[2.25, 2.4], [2.78, 3.2], [4.1, 3.2], [4.5, 2.4]];
const B = PAIR_81;
export const SO_81: House = {
  row, osm: 'w1176914542', centre: [-9.05288, 842.44433],
  pieces: half(B.party, 1, [[box(0, B.back, B.end[1], B.wall), 6.8], [canted(BAY_81, B.wall), 3.6], [box(0, B.wing.b[1], B.wing.end[1], B.back + 0.3), B.wing.top], [box(0.3, 4.9, 1.4, 9.35), low], bed(3.4, 6.2)]),
};
export const SO_79: House = {
  row, osm: 'w1176914543', centre: [-4.21923, 841.94393],
  pieces: half(B.party, -1, [[box(0, B.back, B.end[0], B.wall), 6.8], [box(B.hut.d0, B.hut.b0, B.hut.d1, B.hut.b1), B.hut.top], [canted(BAY_79, B.wall), 3.6], [box(0, B.wing.b[0], B.wing.end[0], B.back + 0.3), B.wing.top], [box(0.2, 4.9, 1.2, 9.35), low], bed(3.0, 6.2)]),
};
export const ONE_77 = {
  party: -108.45, end: 5.85, wall: 2.4, back: -8.1, roof: ROOF_81, gable: { d: 1.51, half: 1.62, y: 9.47, foot: 6.75 }, arch: { d: 1.51, y: 7.22, r: 0.93 }, wing: { d0: 1.2, d1: 5.1, b: -17.0, top: 6.0 }, tail: { b: -20.5, top: 3.6 },
  porch: { b: 3.62, post: 3.5, low: 3.55, high: 3.95, floor: 0.6, at: [0.95, 2.95] },
} as const;
export const BAY_77: Bay = [[2.75, 2.4], [3.18, 3.2], [4.71, 3.2], [5.25, 2.4]];
const C = ONE_77;
export const SO_77: House = {
  row, osm: 'w1176914544', centre: [0.90994, 840.06117],
  pieces: half(C.party, -1, [[box(0, C.back, C.end, C.wall), 6.8], [canted(BAY_77, C.wall), 3.55], [box(C.wing.d0, C.wing.b, C.wing.d1, C.back + 0.3), C.wing.top], [box(C.wing.d0, C.tail.b, C.wing.d1, C.wing.b + 0.3), C.tail.top], [box(0.95, 4.6, 1.95, 9.35), low], bed(4.0, 6.2)]),
};

export const ONE_75 = {
  party: -114.3, end: 6.2, wall: 2.4, back: -12.4, short: -8.5, roof: { front: [2.8, 6.75], ridge: [0.6, 9.0] }, dormer: { d0: 1.35, d1: 4.45, b: 2.15, top: 8.8 }, wing: { d0: 2.3, b: -22.6, top: 6.0 }, fill: { b: -14.5, top: 4.7 }, deck: { b0: -16.2, b1: -12.6 },
  balcony: { b: 4.45, y0: 3.12, y1: 3.45, d0: 0.4, d1: 5.95 }, floor: 0.68, stairs: [0.6, 2.05], stack: { d: 5.75, b: 1.7 },
} as const;
const D = ONE_75;
export const SO_75: House = {
  row, osm: 'w1176914545', centre: [6.76728, 838.80976],
  pieces: half(D.party, -1, [
    [box(D.dormer.d0, 0.3, D.dormer.d1, D.dormer.b), D.dormer.top - 0.1], [box(0, D.short, D.end, D.roof.ridge[0]), 8.95], [box(D.wing.d0, D.back, D.end, D.short + 0.3), 8.95], [box(0, 0.3, D.end, D.wall), 6.65], [box(D.wing.d0, D.wing.b, D.end, D.back + 0.3), D.wing.top], [box(0, D.fill.b, D.wing.d0 + 0.3, D.short + 0.3), D.fill.top],
    [box(0.75, 6.3, 1.85, 9.35), low], bed(4.8, 6.4),
  ]),
};

export const H73 = {
  a0: -134.2, a1: -123.95, wall: 3.0, back: -12.5, eave: 8.1, roof: { front: 3.65, y: 8.55, back: [-13.0, 6.9] }, bay: { b: 3.5, at: [[-133.3, -130.8], [-127.4, -124.9]] }, box: { a0: -132.6, a1: -127.7, b0: -10.4, b1: 1.4, top: 10.15 },
  porch: { a0: -134.05, a1: -123.75, b: 4.45, top: 4.15, floor: 0.6, eave: 5.2 }, deck: { a0: -134.45, a1: -123.6, b: 4.85, y: 4.55, rail: 6.05 }, door: [-129.5, -128.6],
} as const;
const E = H73;
export const SO_73: House = {
  row, osm: 'w184484367', centre: [16.60391, 831.77002],
  pieces: [
    { outline: rect(E.box.a0, E.box.b0, E.box.a1, E.box.b1), top: E.box.top - 0.1 }, { outline: rect(E.a0, -10.6, E.a1, E.wall), top: E.eave }, { outline: rect(E.a0, E.back, E.a1, -10.3), top: 6.8 }, ...E.bay.at.map(([p, q]) => ({ outline: rect(p, 2.2, q, E.bay.b), top: E.eave })),
    { outline: rect(E.porch.a0, 2.7, E.porch.a1, E.porch.b), top: E.porch.top }, { outline: rect(-129.6, 6.2, -128.5, 9.35), top: low }, at(-132.2, 7.4), at(-125.8, 7.4),
  ],
};

export const H69 = {
  a0: -148.6, a1: -134.55, wall: 3.75, front: 4.68, back: -20.6, roof: 8.85, cornice: [9.05, 9.75], parapet: 10.55, c: -141.72, hut: [[-145.6, -5.6, -142.4, -1.2], [-141.2, -6.2, -137.6, -1.4]], floors: [2.32, 5.32], balcony: 5.25,
} as const;
export const BAY_69L: Bay = [[-148.35, 3.75], [-147.5, 4.68], [-146.02, 4.68], [-145.42, 3.75]];
export const BAY_69R: Bay = [[-138.06, 3.75], [-137.46, 4.68], [-135.98, 4.68], [-135.13, 3.75]];
const F = H69, full = (q: Bay): AB[] => [[q[0][0], F.wall - 0.8], ...q, [q[3][0], F.wall - 0.8]];
export const SO_69: House = {
  row, osm: 'w184484915', centre: [29.1081, 831.92614],
  pieces: [
    ...F.hut.map(([p, b, q, c]) => ({ outline: rect(p, b, q, c), top: 10.4 })), { outline: full(BAY_69L), top: F.parapet - 0.05 }, { outline: full(BAY_69R), top: F.parapet - 0.05 }, { outline: rect(F.a0, 3.3, F.a1, F.wall), top: F.parapet - 0.05 }, { outline: rect(F.a0, -4.0, F.a1, 3.4), top: F.roof },
    { outline: rect(-148.2, -11.0, -136.0, -3.7), top: F.roof }, { outline: rect(-148.2, F.back, -135.0, -10.7), top: F.roof }, { outline: rect(-142.6, 6.6, -140.85, 9.35), top: low }, at(-146.6, 7.0), at(-136.8, 7.0),
  ],
};

export const PAIR_67 = {
  party: -155.1, end: [5.3, 5.05], wall: 2.2, front: 2.85, back: -11.4, eave: 7.8, roof: { edge: 2.8, b0: -11.75, over: 0.45, flat: 0.95, ridge: [-0.2, -8.6], y: 11.05 }, bay: [{ d: 2.5, half: 1.13, y0: 5.05, y1: 6.85 }, { d: 2.4, half: 1.12, y0: 5.05, y1: 6.85 }], dormer: [{ d: 2.85, half: 1.17 }, { d: 2.45, half: 1.2 }],
  porch: { b: 5.0, post: 4.6, reach: [5.65, 5.4], low: 4.1, high: 4.95, floor: 1.2 }, posts: [[2.81, 4.93], [2.76, 4.77]], stairs: [[3.05, 4.7], [3.02, 4.55]], tail: { d: 3.3, b: -14.6, top: 2.9 }, side: { d: 6.05, b0: -6.8, b1: -4.3, top: 7.65 },
  garage: { a0: -167.5, a1: -161.2, b0: -6.6, b1: -0.3, top: 3.0, front: 4.35, annex: { a: -171.6, b: -2.6, top: 2.75 } },
} as const;
const G = PAIR_67;
export const SO_67: House = {
  row, osm: 'w1176914552', centre: [38.5002, 824.96694],
  pieces: half(G.party, 1, [[box(0, G.back, G.end[1], G.wall), 7.7], [box(0.4, G.tail.b, G.tail.d, G.back + 0.3), G.tail.top], [box(3.2, 7.0, 4.4, 9.35), low], bed(1.4, 7.2)]),
};
export const SO_65: House = {
  row, osm: 'w1176914553', centre: [43.53242, 823.40418],
  pieces: [
    ...half(G.party, -1, [[box(0, G.back, G.end[0], G.wall), 7.7], [box(4.9, G.side.b0, G.side.d, G.side.b1), G.side.top], [box(3.3, 7.0, 4.5, 9.35), low], bed(1.4, 7.2)]),
    { outline: rect(G.garage.a0, G.garage.b1 - 0.45, G.garage.a1, G.garage.b1), top: G.garage.front - 0.15 }, { outline: rect(G.garage.a0, G.garage.b0, G.garage.a1, G.garage.b1 - 0.4), top: G.garage.top }, { outline: rect(G.garage.annex.a, G.garage.b0, G.garage.a0 + 0.2, G.garage.annex.b), top: G.garage.annex.top },
    { outline: rect(-166.5, -0.2, -162.0, 9.35), top: low }, at(-171.4, 1.3),
  ],
};

export const CORNER = {
  a0: -190.5, a1: -177.8, b0: -3.6, b1: 3.95, eave: 7.25, over: 0.68, ridge: { a0: -187.0, a1: -181.3, b: 0.2, y: 11.3 }, ext: { a: -174.8, b1: 3.9, top: 5.1 }, box: { a: -193.7, b0: -4.2, b1: 1.13, top: 3.95, peak: 4.95, c: -1.5, floor: 1.15 }, dome: { a: -188.55, b: 2.6 }, sill: 2.15, bays: 3.8,
} as const;
export const TURRET: readonly AB[] = [[-190.95, 1.65], [-190.95, 3.5], [-189.35, 4.85], [-187.85, 4.85], [-186.85, 3.95]];
export const BAYS_CORNER: readonly Bay[] = [[-184.12, -183.62, -182.45, -181.95], [-181.1, -180.62, -179.45, -178.98], [-177.95, -177.42, -176.25, -175.8]].map((q): Bay => [[q[0]!, 3.95], [q[1]!, 4.65], [q[2]!, 4.65], [q[3]!, 3.95]]);
const H = CORNER;
export const SO_CORNER: House = {
  row, osm: 'w804457345', centre: [69.46041, 810.64293],
  pieces: [
    { outline: [...TURRET, [-186.85, 1.65]], top: 7.35 }, { outline: rect(H.a0, H.b0, H.a1, H.b1), top: 7.5 }, { outline: rect(H.a1 - 0.3, H.b0, H.ext.a, H.ext.b1), top: H.ext.top - 0.05 }, ...BAYS_CORNER.map((q) => ({ outline: [[q[0][0], 3.0] as const, ...q, [q[3][0], 3.0] as const], top: H.bays })),
    { outline: rect(H.box.a, H.box.b0, H.a0 + 0.3, H.box.b1), top: H.box.top }, { outline: rect(-197.6, -2.15, -196.2, -1.0), top: low }, at(-179.0, 7.7), at(-184.5, 7.7), at(-190.0, 7.6), at(-194.6, 4.2),
  ],
};
