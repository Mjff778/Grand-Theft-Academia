import type { Slopes } from './baldwin-north-gables.ts';
import { rect, type AB, type House, type Piece, type Row } from './baldwin-north-plan.ts';
import type { Peak } from './huron-gabled.ts';

export const MCCAUL: Row = { deg: 107, origin: [250.45, 694] };
const box = (a0: number, b0: number, a1: number, b1: number, top: number): Piece => ({ outline: rect(a0, b0, a1, b1), top });
const pad = (a0: number, b0: number, a1: number, b1: number): Piece => box(a0, b0, a1, b1, 0.08);
const bay = (path: readonly AB[], top: number): Piece => { const p = path[0]!, s = path[3]!; return { outline: [...path, [s[0], s[1] - 1], [p[0], p[1] - 1]], top }; };
const canted = (c: number, wall: number, face: number, out: number, flat: number): readonly AB[] => [[c - out, wall], [c - flat, face], [c + flat, face], [c + out, wall]];
const house = (osm: string, x: number, z: number, pieces: readonly Piece[]): House => ({ osm, centre: [x, z], row: MCCAUL, pieces });

export const SHOP = { a0: 3.95, a1: 10.65, b0: -36.95, b1: -14.4, top: 4.1, paint: 2.45 } as const;
export const NO_LANE = house('w122168563', 223.75, 694.55, [box(SHOP.a0, SHOP.b0, SHOP.a1, SHOP.b1, SHOP.top)]);

export const P192 = {
  a0: 10.0, party: 15.98, a1: 21.55, wall: -0.4, back: -10.2, floor: 0.6, S: { front: [-0.02, 6.75], ridge: [-5.8, 9.35], back: [-10.45, 6.55] } as Slopes,
  bay192: canted(12.33, -0.4, 0.5, 1.42, 0.72), bay194: canted(19.5, -0.4, 0.5, 1.35, 0.66), gable192: { a: 12.33, half: 2.15, foot: 6.8, y: 9.85 } as Peak, gable194: { a: 19.45, half: 2.05, foot: 6.8, y: 9.75 } as Peak,
  porch: { b: 1.9, a0: 10.1, m: 15.98, a1: 20.3 }, rear192: { a0: 10.6, a1: 14.8, b: -16.5, top: 6.2 }, low192: { a0: 10.8, a1: 14.5, b: -24.4, top: 2.8 }, rear194: { a0: 15.2, a1: 19.2, b: -16.3, top: 5.9 }, low194: { a0: 15.2, a1: 19.2, b: -21.2, top: 4.1 },
} as const;
const A = P192, rear = (r: { a0: number; a1: number; b: number; top: number }, from: number): Piece => box(r.a0, r.b, r.a1, from + 0.3, r.top);
export const NO_192 = house('w122168537', 235.59278, 682.0096, [
  bay(A.bay192, 6.6), bay(A.bay194, 6.6), box(A.a0, A.back, A.a1, A.wall, 6.65), rear(A.rear192, A.back), rear(A.low192, A.rear192.b), rear(A.rear194, A.back), rear(A.low194, A.rear194.b), pad(10.2, -0.2, 20.2, 1.8), pad(14.0, 2.2, 17.5, 3.46),
]);

export const H196 = {
  a0: 21.6, a1: 28.6, wall: -0.25, back: -11.3, floor: 0.36, S: { front: [0.1, 6.6], ridge: [-5.8, 9.7], back: [-11.55, 6.5] } as Slopes, gable: { a: 24.4, half: 2.05, foot: 6.65, y: 9.75 } as Peak, bay: canted(24.33, -0.25, 0.55, 1.75, 0.74),
  rear: { a0: 22.4, a1: 25.7, b: -21.4, top: 6.1 }, side: { a0: 25.6, a1: 28.55, b: -17.8, top: 5.5 },
} as const;
export const P198 = {
  a0: 28.65, party: 33.27, a1: 37.85, wall: -0.55, face: 0.0, left: 30.0, right: 36.5, back: -12.7, floor: 0.92, S: { front: [-0.2, 8.3], ridge: [-6.0, 11.35], back: [-12.95, 7.6] } as Slopes, gable198: { a: 31.6, half: 1.67, foot: 8.35, y: 10.85 } as Peak, gable200: { a: 34.95, half: 1.67, foot: 8.35, y: 10.95 } as Peak,
  porch: { b: 2.3, a0: 28.5, a1: 37.95 }, rear198: { a0: 28.7, a1: 31.4, b: -17.9, top: 6.4 }, rear200: { a0: 33.4, a1: 36.9, b: -17.9, top: 6.6 }, low200: { a0: 33.4, a1: 36.9, b: -21.5, top: 2.7 },
} as const;
const B = H196, C = P198;
export const NO_196 = house('w122168547', 233.05762, 668.29085, [
  bay(B.bay, 3.3), box(B.a0, B.back, B.a1, B.wall, 6.5), rear(B.rear, B.back), rear(B.side, B.back), box(C.left, C.back, C.right, C.face, 8.25), box(C.a0, C.back, C.a1, C.wall, 8.2), rear(C.rear198, C.back), rear(C.rear200, C.back), rear(C.low200, C.rear200.b),
  pad(28.7, -0.4, 37.8, 2.2), pad(26.9, 0.0, 28.4, 3.46), pad(21.7, 0.9, 26.8, 3.46), pad(30.5, 2.6, 36.0, 3.46), pad(29.2, 2.7, 30.3, 3.46), pad(36.3, 2.7, 37.3, 3.46),
]);

export const H202 = {
  a0: 37.95, step: 40.3, a1: 44.4, wall: -0.4, face: -0.05, back: -9.8, floor: 0.66, S: { front: [-0.05, 7.1], ridge: [-4.7, 9.75], back: [-10.05, 6.9] } as Slopes, gable: { a: 42.18, half: 2.05, foot: 7.0, y: 10.25 } as Peak, bay: canted(42.05, -0.05, 0.75, 1.72, 0.84),
  porch: { a: 39.88, half: 2.1, foot: 3.98, y: 5.05, b: 2.55, cols: [38.4, 41.35] }, rear: { a0: 38.0, a1: 41.4, b: -15.9, top: 6.1 }, low: { a0: 38.1, a1: 42.0, b: -20.4, top: 2.7 },
} as const;
const D = H202;
export const NO_202 = house('w122168576', 230.58916, 656.23186, [bay(D.bay, 3.4), box(D.step, D.back, D.a1, D.face, 7.0), box(D.a0, D.back, D.a1, D.wall, 7.0), rear(D.rear, D.back), rear(D.low, D.rear.b), pad(38.1, -0.2, 41.5, 2.4), pad(38.65, 3.0, 39.95, 3.46), pad(40.2, 2.7, 44.7, 3.46)]);

export const H204 = {
  a0: 45.15, corner: 50.7, a1: 52.75, wall: -0.05, inner: -1.1, floor: 0.69, S: { front: [0.3, 6.75], ridge: [-4.7, 9.25], back: [-5.1, 9.2] } as Slopes, gable: { a: 48.0, half: 2.85, foot: 6.85, y: 9.7 } as Peak, flat: 9.3, back: -16.2, bay: canted(47.75, -0.05, 1.1, 1.9, 0.85),
  porch: { a: 50.42, half: 2.1, foot: 3.8, y: 5.0, b: 2.6, cols: [48.72, 52.05] },
} as const;
const E = H204;
export const NO_204 = house('w122168600', 228.25794, 649.21746, [bay(E.bay, 3.4), box(E.a0, E.back, E.a1, -4.7, E.flat), box(E.a0, -4.9, E.corner, E.wall, 6.65), box(E.corner - 0.2, -4.9, E.a1, E.inner, 6.65), pad(48.6, -0.9, 52.3, 2.5), pad(50.3, 3.0, 51.9, 3.46), pad(45.3, 2.6, 50.2, 3.46)]);

export const H206 = { a0: 54.7, a1: 64.75, wall: -0.45, back: -6.2, top: 10.05, floor: 1.8, axis: 59.55, hall: { a0: 54.85, a1: 63.35, b: -29.8, eave: 6.3, ridge: 9.15 }, landing: 0.95, stair: [58.5, 60.6] } as const;
const F = H206;
export const NO_206 = house('w122168581', 218.55, 641.25, [box(F.a0, F.back, F.a1, F.wall, F.top), box(F.hall.a0, F.hall.b, F.hall.a1, F.back + 0.3, F.hall.eave), pad(58.2, 0, 60.9, 3.46), pad(54.9, 2.9, 57.9, 3.46), pad(61.2, 2.9, 64.6, 3.46)]);

export const P208 = {
  a0: 67.6, a1: 78.6, wall: -1.85, left: [67.65, 70.35], mid: [70.8, 75.1], right: [75.3, 77.95], side: -1.35, face: -1.0, party: 73.0, floor: 0.4, back: -11.9, S: { front: [-1.55, 6.45], ridge: [-6.5, 9.05], back: [-12.15, 6.4] } as Slopes,
  gables: [{ a: 69.0, half: 1.5, foot: 7.0, y: 8.95 }, { a: 72.95, half: 2.15, foot: 6.45, y: 10.1 }, { a: 76.62, half: 1.5, foot: 6.9, y: 8.95 }] as readonly Peak[], lift: { a0: 67.9, a1: 73.1, b0: -11.9, b1: -7.0, top: 9.15 }, deck: { a0: 68.4, a1: 76.4, b: -15.9, top: 6.3 }, rear: { a0: 69.0, a1: 76.3, b: -22.2, top: 5.8 }, stoop: { a0: 70.75, a1: 75.05, b: 0.5 },
} as const;
const G = P208;
export const NO_208 = house('w122168574', 222.57031, 626.04266, [
  box(G.left[0], -3, G.left[1], G.side, 6.35), box(G.mid[0], -3, G.mid[1], G.face, 6.35), box(G.right[0], -3, G.right[1], G.side, 6.35), box(G.lift.a0, G.back, G.lift.a1, G.lift.b1, G.lift.top), box(G.a0, G.back, G.a1, G.wall, 6.35), rear(G.deck, G.back), rear(G.rear, G.deck.b), pad(70.8, -0.8, 75.0, 0.4), pad(67.8, 1.0, 78.4, 3.46),
]);

export interface Terraced { no: string; a0: number; a1: number; bay: number; door: readonly [number, number]; over: readonly [number, number]; floor: number; rear: { a0: number; a1: number; b: number; low: number; high: 1 | -1 }; shed?: { a0: number; a1: number; b: number } }
export const SIX = { wall: -0.9, face: 0.0, back: -12.3, S: { front: [-0.55, 7.5], ridge: [-6.5, 10.65], back: [-12.6, 8.0] } as Slopes, porch: { a0: 82.05, a1: 117.55, b: 1.35, low: 3.9, high: 4.72 }, half: 2.1, foot: 7.3, y: 10.6 } as const;
export const TERRACE: readonly Terraced[] = [
  { no: '212', a0: 82.0, a1: 88.3, bay: 84.55, door: [86.65, 87.85], over: [86.87, 87.86], floor: 0.92, rear: { a0: 83.0, a1: 87.9, b: -17.6, low: 6.3, high: 1 }, shed: { a0: 83.2, a1: 87.8, b: -23.6 } },
  { no: '214', a0: 88.3, a1: 94.1, bay: 90.15, door: [92.35, 93.5], over: [92.48, 93.5], floor: 1.1, rear: { a0: 90.4, a1: 94.0, b: -17.4, low: 6.3, high: -1 } },
  { no: '216', a0: 94.1, a1: 99.7, bay: 96.0, door: [98.3, 99.33], over: [98.34, 99.32], floor: 0.42, rear: { a0: 95.7, a1: 99.65, b: -17.8, low: 6.2, high: 1 }, shed: { a0: 95.7, a1: 99.65, b: -24.2 } },
  { no: '218', a0: 99.7, a1: 105.7, bay: 103.55, door: [100.0, 101.1], over: [100.2, 101.2], floor: 0.42, rear: { a0: 99.75, a1: 103.9, b: -17.8, low: 6.2, high: -1 }, shed: { a0: 99.75, a1: 103.9, b: -24.2 } },
  { no: '220', a0: 105.7, a1: 111.4, bay: 109.2, door: [105.95, 107.05], over: [106.1, 107.05], floor: 0.44, rear: { a0: 105.8, a1: 110.3, b: -18.2, low: 6.0, high: -1 }, shed: { a0: 106.0, a1: 110.3, b: -23.2 } },
  { no: '222', a0: 111.4, a1: 117.3, bay: 115.0, door: [111.5, 112.6], over: [111.85, 112.8], floor: 0.66, rear: { a0: 111.45, a1: 116.0, b: -18.4, low: 6.0, high: -1 }, shed: { a0: 111.5, a1: 115.5, b: -23.4 } },
];
export const sixBay = (h: Terraced): readonly AB[] => canted(h.bay, SIX.wall, SIX.face, 1.55, 0.74);
export const NO_212 = house('w122168554', 211.60017, 601.53334, [
  ...TERRACE.map((h) => bay(sixBay(h), 6.95)), box(82.0, SIX.back, 117.3, SIX.wall, 7.4), ...TERRACE.map((h) => box(h.rear.a0, h.rear.b, h.rear.a1, SIX.back + 0.3, h.rear.low)), ...TERRACE.flatMap((h) => (h.shed ? [box(h.shed.a0, h.shed.b, h.shed.a1, h.rear.b + 0.3, 2.7)] : [])), pad(82.1, -0.7, 117.2, 1.25), pad(82.2, 1.5, 117.2, 3.46),
]);

export const H224 = {
  a0: 117.75, a1: 125.1, wall: 2.0, back: -13.0, S: { front: [2.35, 6.7], ridge: [-2.0, 9.5], back: [-2.3, 9.45] } as Slopes, flat: 9.55, floor: 0.6, porch: { a0: 117.65, a1: 125.2, b: 3.55, low: 3.2, high: 3.55 }, dormers: [[119.15, 121.65], [121.95, 124.5]] as readonly (readonly [number, number])[], cut: [123.05, 124.2], edge: 2.8, stair: { a0: 118.2, a1: 121.2, b: -14.5, top: 3.0 },
} as const;
const J = H224;
export const NO_224 = house('w122168589', 209.1, 580, [box(J.a0, J.back, J.a1, -1.9, J.flat), box(J.a0, -2.1, J.a1, J.wall, 6.6), rear(J.stair, J.back), pad(117.8, 2.2, 125.0, 3.45)]);

export const P226 = {
  a0: 125.3, party: 130.5, a1: 136.05, wall: 0.45, back: -12.4, floor: 1.0, S: { front: [0.82, 7.8], ridge: [-5.7, 11.0], back: [-12.65, 7.7] } as Slopes, gable226: { a: 127.28, half: 1.75, foot: 8.35, y: 10.65 } as Peak, gable228: { a: 134.0, half: 1.75, foot: 8.35, y: 10.6 } as Peak, oriel226: canted(127.15, 0.45, 1.4, 1.4, 0.55), oriel228: canted(133.65, 0.45, 1.4, 1.48, 0.62),
  porch: { a0: 128.3, a1: 132.4, b: 1.95 }, rear: { a0: 126.4, a1: 135.0, b: -17.4, eave: 5.9, ridge: 8.4 }, low: { a0: 126.4, a1: 134.8, b: -20.8, top: 2.7 },
} as const;
const L = P226;
export const NO_226 = house('w122168615', 205.30128, 571.29296, [box(L.a0, L.back, L.a1, L.wall, 7.7), rear({ ...L.rear, top: L.rear.eave - 0.1 }, L.back), rear(L.low, L.rear.b), pad(128.4, 0.6, 132.3, 1.85), pad(128.4, 2.2, 129.6, 3.46), pad(131.1, 2.2, 132.3, 3.46), pad(125.5, 0.8, 128.1, 3.5), pad(132.7, 0.8, 135.9, 3.5)]);

export const P230 = {
  a0: 136.65, party: 142.1, a1: 148.0, wall: -0.4, back: -9.1, floor: 0.44, S: { front: [-0.02, 6.55], ridge: [-4.7, 9.25], back: [-9.35, 6.4] } as Slopes, gable: { a: 142.1, half: 2.2, foot: 6.45, y: 9.1 } as Peak, box: { a0: 140.05, a1: 144.2, b: 0.5, y0: 4.15, y1: 6.4 }, porch: { a0: 136.5, a1: 148.25, b: 1.6 },
  rear230: { a0: 137.9, a1: 142.1, b: -16.4, top: 6.0 }, rear232: { a0: 142.1, a1: 147.1, b: -16.4, top: 6.0 }, low: { a0: 138.8, a1: 145.2, b: -20.8, top: 2.6 },
} as const;
const M = P230;
export const NO_230 = house('w122168632', 202.09072, 559.87492, [box(M.a0, M.back, M.a1, M.wall, 6.45), rear(M.rear230, M.back), rear(M.rear232, M.back), rear(M.low, M.rear230.b), pad(136.7, -0.2, 148.0, 1.5), pad(137.0, 1.8, 141.0, 3.46), pad(141.2, 2.0, 147.8, 3.46)]);

export const P234 = {
  a0: 149.85, party: 155.45, a1: 161.1, wall: -0.6, back: -9.05, floor: 0.6, S: { front: [-0.25, 6.6], ridge: [-4.7, 9.65], back: [-9.3, 6.5] } as Slopes, gable: { a: 155.42, half: 2.0, foot: 6.6, y: 9.95 } as Peak, bay234: canted(151.75, -0.6, 0.1, 1.75, 0.72), bay236: canted(159.2, -0.6, 0.1, 1.75, 0.72), porch: { a0: 153.6, a1: 157.35, b: 1.05 },
  rear234: { a0: 150.7, a1: 155.4, b: -16.4, top: 6.3 }, rear236: { a0: 155.7, a1: 160.5, b: -18.8, top: 6.0 }, low: { a0: 150.8, a1: 155.3, b: -20.6, top: 2.9 },
} as const;
const N = P234;
export const NO_234 = house('w122168619', 195.40697, 549.04249, [bay(N.bay234, 3.6), bay(N.bay236, 3.6), box(N.a0, N.back, N.a1, N.wall, 6.5), rear(N.rear234, N.back), rear(N.low, N.rear234.b), rear(N.rear236, N.back), pad(153.7, -0.4, 158.3, 0.95), pad(153.9, 1.8, 156.9, 3.46), pad(156.9, 1.9, 161.2, 3.5)]);
