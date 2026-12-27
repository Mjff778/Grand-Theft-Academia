import type { Slopes } from './baldwin-north-gables.ts';
import { rect, type AB, type House, type Piece, type Row } from './baldwin-north-plan.ts';
import type { Peak } from './huron-gabled.ts';
import { MCCAUL } from './mccaul-west-plan.ts';

export const DARCY: Row = { deg: 15.3, origin: [285, 845] }, PATRICK: Row = { deg: 16.8, origin: [370, 825] };
const box = (a0: number, b0: number, a1: number, b1: number, top: number): Piece => ({ outline: rect(a0, b0, a1, b1), top });
const pad = (a0: number, b0: number, a1: number, b1: number): Piece => box(a0, b0, a1, b1, 0.08);
const bay = (path: readonly AB[], top: number): Piece => { const p = path[0]!, s = path[3]!; return { outline: [...path, [s[0], s[1] - 1], [p[0], p[1] - 1]], top }; };
const on = (row: Row) => (osm: string, centre: readonly [number, number], pieces: readonly Piece[], open?: House['open']): House => ({ osm, centre: [centre[0], centre[1]], row, pieces, ...(open ? { open } : {}) });
const darcy = on(DARCY), mccaul = on(MCCAUL);

export const MANSARD = { eave: 7.55, wall: 7.5, curb: 10.1, set: 0.85, back: -11.6, attic: -5.0 } as const;
const M = MANSARD;
export const P2 = {
  a0: 5.65, party: 10.4, a1: 16.1, wall4: -3.85, wall2: -2.9, back2: -12.6, top2: 10.4, bay4: [5.95, 8.2, -3.4], floor4: 0.75, notch: { a: 14.8, b: -4.25, clear: 3.05 }, shop: { b: -8.55, y0: 3.1, y1: 3.55 },
  brick: { a0: 11.9, a1: 15.95, b: -18.5, top: 7.2 }, vinyl: { a0: 11.95, a1: 14.9, b: -17.9, top: 9.5 }, low: { a0: 11.9, a1: 15.3, b: -22.55, top: 6.3 }, rear4: { a0: 7.1, a1: 11.8, b: -22.4, top: 6.4 }, porch4: { a0: 7.75, a1: 10.35, b: -2.0 },
} as const;
const A = P2;
export const NO_2 = darcy('w109200434', [292.73194, 830.66308], [
  box(A.party, A.back2 + 0.9, A.a1 - 0.95, A.wall2 - 1.1, A.top2), box(A.a0, M.back, A.party, M.attic, M.curb), box(A.party, A.back2, A.a1, A.wall2, M.wall), box(A.bay4[0], -4.6, A.bay4[1], A.bay4[2], M.wall), box(A.a0, M.back, A.party, A.wall4, M.wall),
  box(A.vinyl.a0, A.vinyl.b, A.vinyl.a1, A.back2 + 0.2, A.vinyl.top), box(A.brick.a0, A.brick.b, A.brick.a1, A.back2 + 0.2, A.brick.top), box(A.low.a0, A.low.b, A.low.a1, A.brick.b + 0.2, A.low.top), box(A.rear4.a0, A.rear4.b, A.rear4.a1, M.back + 0.2, A.rear4.top), pad(7.85, -3.6, 10.25, -2.1), pad(5.8, -1.7, 10.2, 1.8),
], { at: [15.5, -3.5], clear: A.notch.clear, outline: rect(A.notch.a, A.notch.b, 16.8, -2.2) });

export const P6 = {
  a0: -3.9, party: 1.0, a1: 5.65, wall8: -3.95, wall6: -3.75, bay8: [-3.3, -0.75, -3.5], bay6: [2.43, 4.98, -3.3], floor8: 0.55, floor6: 0.62, porch8: { a0: -3.95, a1: 0.98, b: -2.0 }, porch6: { a0: 1.02, a1: 3.15, b: -2.0 }, deck8: -1.75,
  rear: { a0: -2.9, a1: 4.9, b: -17.8, top: 6.6 }, low: { a0: -2.9, a1: 4.9, b: -21.0, top: 4.9 },
} as const;
const B = P6;
export const NO_6 = darcy('w109200429', [283.31920, 831.59682], [
  box(B.a0, M.back, B.a1, M.attic, M.curb), box(B.bay8[0], -4.6, B.bay8[1], B.bay8[2], M.wall), box(B.bay6[0], -4.6, B.bay6[1], B.bay6[2], M.wall), box(B.a0, M.back, B.party, B.wall8, M.wall), box(B.party, M.back, B.a1, B.wall6, M.wall), box(B.rear.a0, B.rear.b, B.rear.a1, M.back + 0.2, B.rear.top), box(B.low.a0, B.low.b, B.low.a1, B.rear.b + 0.2, B.low.top),
  pad(-3.3, -3.3, 0.85, -2.1), pad(1.1, -3.6, 3.0, -2.1), pad(-3.8, -1.2, -0.4, 1.8), pad(-0.1, -0.9, 0.9, 1.8), pad(1.25, -1.2, 5.5, 1.8),
]);

export const H10 = { a0: -10.6, a1: -4.6, wall: -9.8, back: -15.8, eave: 5.85, ridge: 8.2, floor: 0.35, porch: { a0: -10.65, a1: -4.65, b: -8.2, low: 2.85, high: 3.62 }, rear: { a0: -9.9, a1: -4.7, b: -20.5, eave: 4.5, ridge: 6.1 }, low: { a0: -9.3, a1: -4.8, b: -26.6, top: 2.9 } } as const;
const D = H10;
export const NO_10 = darcy('w109200432', [274.70041, 830.06735], [box(D.a0, D.back, D.a1, D.wall, D.eave), box(D.rear.a0, D.rear.b, D.rear.a1, D.back + 0.2, D.rear.eave), box(D.low.a0, D.low.b, D.low.a1, D.rear.b + 0.2, D.low.top), pad(-10.4, -9.6, -4.8, -8.0), pad(-9.8, -7.4, -4.9, -4.4), pad(-9.8, -4.0, -4.9, -0.8), pad(-9.8, -0.4, -4.9, 1.8)]);

export const H12 = {
  a0: -17.95, step: -14.2, a1: -11.5, face: -4.45, wall: -5.2, back: -15.3, floor: 0.2, S: { front: [-4.95, 6.3], ridge: [-10.3, 9.5], back: [-15.55, 6.3] } as Slopes, gable: { a: -15.95, half: 2.2, foot: 6.15, y: 9.55 } as Peak, bay: [[-17.55, -4.45], [-16.95, -3.75], [-15.2, -3.75], [-14.6, -4.45]] as readonly AB[],
  porch: { a0: -15.55, a1: -11.45, b: -2.2, beam: 3.2, top: 3.6 }, rear: { a0: -16.8, a1: -11.8, b: -20.4, eave: 4.5, ridge: 6.3 }, low: { a0: -16.9, a1: -12.0, b: -24.4, top: 3.6 },
} as const;
const E = H12;
export const NO_12 = darcy('w109200424', [268.14976, 834.71627], [
  bay(E.bay, 3.3), box(E.a0, E.back, E.step, E.face, 6.25), box(E.a0, E.back, E.a1, E.wall, 6.25), box(E.rear.a0, E.rear.b, E.rear.a1, E.back + 0.2, E.rear.eave), box(E.low.a0, E.low.b, E.low.a1, E.rear.b + 0.2, E.low.top), pad(-14.4, -5.0, -11.6, -2.3), pad(-17.8, -1.9, -14.4, 1.8), pad(-13.9, -1.9, -12.0, 1.8),
]);

export const H16 = {
  a0: -24.4, a1: -19.15, wall: -6.65, back: -13.9, floor: 0.35, S: { front: [-6.3, 6.6], ridge: [-10.3, 8.7], back: [-14.15, 6.5] } as Slopes, gable: { a: -21.9, half: 1.25, foot: 6.65, y: 9.25 } as Peak, porch: { a0: -24.3, a1: -19.1, b: -4.4, y: 2.85 },
  rear: { a0: -22.8, a1: -19.3, b: -21.0, eave: 5.1, ridge: 6.8 }, low: { a0: -22.7, a1: -19.4, b: -25.1, top: 4.7 },
} as const;
const F = H16;
export const NO_16 = darcy('w109200426', [261.11514, 835.11729], [box(F.a0, F.back, F.a1, F.wall, 6.5), box(F.rear.a0, F.rear.b, F.rear.a1, F.back + 0.2, F.rear.eave), box(F.low.a0, F.low.b, F.low.a1, F.rear.b + 0.2, F.low.top), pad(-24.2, -6.3, -19.3, -4.5), pad(-24.2, -4.0, -21.0, 1.8), pad(-20.5, -4.0, -19.3, 1.8)]);

export const H18 = {
  a0: -29.8, a1: -24.4, wall: -5.55, back: -15.4, floor: 0.5, eave: 6.65, curb: 9.3, bay: [[-29.7, -5.55], [-28.9, -4.65], [-27.35, -4.65], [-26.95, -5.55]] as readonly AB[], porch: { a0: -27.45, a1: -24.6, b: -3.1, low: 3.0, high: 4.0 }, rear: { a0: -28.8, a1: -24.8, b: -22.9, top: 6.2 },
} as const;
const G = H18;
export const NO_18 = darcy('w109200435', [256.28423, 838.74652], [box(G.a0, G.back, G.a1, G.wall - 1.0, G.curb - 0.05), bay(G.bay, 2.95), box(G.a0, G.back, G.a1, G.wall, G.eave - 0.05), box(G.rear.a0, G.rear.b, G.rear.a1, G.back + 0.2, G.rear.top), pad(-27.3, -5.2, -24.7, -3.2), pad(-29.6, -4.0, -27.7, 1.8), pad(-26.5, -2.2, -25.2, 1.8)]);

export const H20 = {
  a0: -36.1, a1: -31.1, wall: -5.4, back: -11.6, floor: 0.9, S: { front: [-5.0, 7.0], ridge: [-8.6, 8.9], back: [-11.85, 7.1] } as Slopes, oriel: { a: -32.8, half: 1.32, flat: 0.72, out: 0.8, y0: 4.3, y1: 6.75 }, turret: { a: -32.9, b: -5.95, r: 1.5, y0: 7.0, y1: 9.6, y: 10.75 },
  porch: { a0: -36.1, a1: -31.05, b: -2.85, gable: { a: -34.95, half: 1.3, foot: 3.25, y: 4.35 } as Peak }, attic: { a0: -36.0, a1: -31.9, b: -15.4, top: 9.2 }, rear: { a0: -36.6, a1: -32.0, b: -26.0, eave: 5.5, ridge: 7.0 },
} as const;
const H = H20;
export const NO_20 = darcy('w109200442', [249.27038, 839.04108], [box(H.a0, H.back, H.a1, H.wall, 6.95), box(H.attic.a0, H.attic.b, H.attic.a1, H.back + 0.2, H.attic.top), box(H.rear.a0, H.rear.b, H.rear.a1, H.attic.b + 0.2, H.rear.eave), pad(-36.0, -5.1, -31.2, -3.0), pad(-35.6, -1.1, -34.2, 1.8), pad(-33.7, -2.3, -31.2, 1.8)]);

export const GARAGE = { a0: -110.4, a1: -102.4, b0: -47.4, b1: -34.0, eave: 2.65, ridge: 4.2 } as const;
export const LANE_GARAGE = mccaul('w109200433', [242.65000, 807.65000], [box(GARAGE.a0, GARAGE.b0, GARAGE.a1, GARAGE.b1, GARAGE.eave)]);

export const H168 = { a0: -98.6, a1: -85.5, wall: 6.4, back: -5.3, top: 10.2, cornice: 4.3, arch: { a0: -91.6, a1: -90.1, b: 5.2, spring: 2.6, y: 3.35 }, wing: { a0: -98.6, a1: -90.0, b: -11.4, top: 4.2 } } as const;
const J = H168;
export const NO_168 = mccaul('w109200476', [277.87021, 781.49263], [box(J.a0, J.back, J.a1, J.wall, J.top), box(J.wing.a0, J.wing.b, J.wing.a1, J.back + 0.2, J.wing.top)], { at: [-90.85, 5.8], clear: J.arch.y, outline: rect(J.arch.a0, J.arch.b, J.arch.a1, 7.2) });

export const S164 = {
  a0: -112.5, party: -107.35, a1: -102.45, wall: 6.4, back0: -3.0, eave: 8.15, S: { front: [6.75, 8.1], ridge: [2.0, 10.65], back: [-3.1, 8.0] } as Slopes, dormers: [{ a: -110.25, half: 1.8, foot: 9.5, y: 11.05 }, { a: -104.7, half: 1.8, foot: 9.4, y: 10.95 }] as readonly Peak[],
  doors: { left: [-108.6, -107.5], right: [-107.05, -105.8], b: 5.3, clear: 3.0 }, wing: { b: -12.3, eave: 6.7, ridge: 9.1 }, low: { outline: [[-112.3, -12.5], [-112.3, -21.9], [-107.3, -23.8], [-107.3, -12.5]] as readonly AB[], a1: -107.3, top: 6.3 }, deck: { a0: -107.0, a1: -104.4, b0: -15.0, y: 2.8 },
} as const;
const K = S164;
export const SHOPS_164 = mccaul('w109200430', [275.17779, 800.59692], [box(K.a0, K.back0, K.a1, K.wall, K.eave), box(K.a0, K.wing.b, K.a1, -2.8, K.wing.eave), { outline: [K.low.outline[1]!, K.low.outline[2]!, [K.low.outline[3]![0], K.wing.b + 0.2], [K.low.outline[0]![0], K.wing.b + 0.2]], top: K.low.top }]);

export const S162 = {
  a0: -125.8, a1: -116.4, wall: 5.62, bays: [[-125.8, -123.1], [-118.85, -116.4]] as readonly (readonly [number, number])[], face: 5.76, back: -2.6, eave: 7.45, curb: 9.7, floor: 0.92, landing: 6.7, cut: [-118.9, -116.55], dormers: [-124.45, -121.95, -120.15, -117.7], block: { a0: -125.6, a1: -116.7, b: -10.0, top: 7.0 }, shed: { a0: -125.4, a1: -118.2, b: -12.0, top: 2.5 },
} as const;
const L = S162;
export const SHOPS_162 = mccaul('w109200438', [287.92046, 809.44092], [box(L.a0, L.back, L.a1, 4.6, L.curb), ...L.bays.map(([p, q]) => box(p, 4.0, q, L.face, L.eave)), box(L.a0, L.back, L.a1, L.wall, L.eave), box(L.block.a0, L.block.b, L.block.a1, L.back + 0.2, L.block.top), box(L.shed.a0, L.shed.b, L.shed.a1, L.block.b + 0.2, L.shed.top), pad(-125.6, 5.9, -116.6, 6.6)]);

export const CENTRE = {
  back: 6.8, face: 17.3, bay: 19.35, b0: -9.9, b1: 8.65, bay0: -3.85, bay1: 2.65, ridge: { b: -0.6, y: 13.15 }, eave: 12.6, joint: 12.95, floor: 0.6, way: { b0: -3.15, b1: 1.95, a: 17.0, clear: 3.05 },
  hall: { a0: -17.5, b0: -6.8, b1: 8.55, top: 9.9 }, side: { a0: -13.0, b0: -9.8, top: 9.3 }, step: { a0: -17.4, a1: -7.8, b1: 12.2, top: 6.9 },
} as const;
const N = CENTRE;
export const NO_200 = on(PATRICK)('w984725395', [369.79837, 825.00656], [
  box(12, N.bay0, N.bay, N.bay1, N.eave - 0.1), box(N.back, N.b0, N.face, N.b1, N.eave - 0.1), box(N.hall.a0, N.hall.b0, N.back + 0.2, N.hall.b1, N.hall.top), box(N.side.a0, N.side.b0, N.back + 0.2, N.hall.b0 + 0.2, N.side.top), box(N.step.a0, N.hall.b1 - 0.2, N.step.a1, N.step.b1, N.step.top),
  pad(19.6, -3.8, 20.9, 2.6), pad(17.7, 3.3, 18.9, 8.1), pad(19.6, -8.6, 20.7, -4.2),
], { at: [18.5, -0.6], clear: N.way.clear, outline: rect(N.way.a, N.way.b0, 20.2, N.way.b1) });
