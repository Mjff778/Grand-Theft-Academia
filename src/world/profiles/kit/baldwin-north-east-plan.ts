import { rect, type AB, type House, type Piece } from './baldwin-north-plan.ts';

const walk = (a0: number, a1: number, b0: number, b1 = 9.35): Piece => ({ outline: rect(a0, b0, a1, b1), top: 0.1 });
const bed = (a: number, b: number): Piece => ({ outline: rect(a - 0.45, b - 0.4, a + 0.45, b + 0.4), top: 0.1 });

export const ROOF_W = { front: [3.05, 6.4], back: [-7.9, 5.85], ridge: [-1.6, 9.6] } as const;
export const H100 = {
  a0: 92.6, a1: 98.0, b0: -6.4, b1: 2.05, top: 6.1, gable: { a: 95.4, y: 9.7, half: 3.05, foot: 6.2, b: 2.5 }, room: { a0: 92.85, a1: 97.7, b: 3.3, top: 3.3 },
  wing: { a1: 96.6, ridge: 94.4, b: -14.4, eave: 5.65, y: 8.15 }, shed: { b: -17.0, top: 2.6, wall: 3.43 },
} as const;
export const NO_100: House = {
  osm: 'w1494114887', centre: [-95.21968, 821.87321],
  pieces: [
    { outline: rect(H100.a0, H100.b0, H100.a1, H100.b1), top: H100.top }, { outline: rect(H100.a0, H100.wing.b, H100.wing.a1, H100.b0 + 0.3), top: 5.55 }, { outline: rect(H100.room.a0, 1.5, H100.room.a1, H100.room.b), top: H100.room.top },
    { outline: rect(H100.a0, H100.shed.b, H100.wing.a1, H100.wing.b + 0.3), top: H100.shed.top }, walk(93.1, 97.2, 4.2),
  ],
};

export const flip = (party: number, k: 1 | -1, q: readonly AB[]): AB[] => (k > 0 ? q.map(([d, b]): AB => [party + d, b]) : q.map(([d, b]): AB => [party - d, b]).reverse());
export const COTTAGES_A = { party: 102.9, end: [4.85, 5.0], step: [1.85, 2.15], block: 2.7, mid: 1.85, back: -7.6, gable: { half: 1.6, y: 9.55, foot: 6.25 }, over: 0.6, wing: { end: [4.5, 4.5], b: -14.9, eave: 5.75, y: 8.15 }, floor: 0.52 } as const;
export const COTTAGES_B = { party: 113.2, end: [4.85, 5.2], step: [1.9, 2.2], block: 2.55, mid: 1.85, back: -7.6, gable: { half: 1.6, y: 9.6, foot: 6.25 }, over: 0.6, wing: { end: [4.6, 4.3], b: -14.9, eave: 5.75, y: 8.05 }, floor: 0.5 } as const;
export type Cottages = typeof COTTAGES_A | typeof COTTAGES_B;
const cottage = (T: Cottages, k: 1 | -1, tail = 0): Piece[] => {
  const i = k > 0 ? 1 : 0, e = T.end[i], s = T.step[i], w = T.wing.end[i];
  return [
    { outline: flip(T.party, k, [[0, -6.8], [e + tail, -6.8], [e + tail, T.mid], ...(tail ? [[e, T.mid] as const] : []), [e, T.block], [s, T.block], [s, T.mid], [0, T.mid]]), top: 6.25 },
    { outline: flip(T.party, k, [[0, T.back], [e + tail, T.back], [e + tail, -6.5], [0, -6.5]]), top: 5.8 }, { outline: flip(T.party, k, [[0, T.wing.b], [w, T.wing.b], [w, T.back + 0.3], [0, T.back + 0.3]]), top: T.wing.eave - 0.05 },
  ];
};
export const NO_98: House = { osm: 'w103096622', centre: [-89.57753, 820.48158], pieces: [...cottage(COTTAGES_A, -1), walk(101.9, 102.9, 4.9), bed(99.2, 6.0)] };
export const NO_96: House = { osm: 'w1494114888', centre: [-84.89347, 819.09746], pieces: [...cottage(COTTAGES_A, 1, 0.2), walk(102.9, 103.9, 4.9), bed(106.4, 5.4)] };
export const NO_94: House = { osm: 'w1494114889', centre: [-79.64685, 817.38708], pieces: [...cottage(COTTAGES_B, -1, 0.25), bed(109.6, 4.9)] };
export const NO_92: House = { osm: 'w1494114890', centre: [-74.78291, 816.80697], pieces: [...cottage(COTTAGES_B, 1), walk(113.9, 114.9, 5.0), bed(117.6, 5.6)] };

export const TALL = {
  party: 125.25, end: [6.0, 5.85], front: 1.31, back: -7.9, eave: 7.0, roof: { front: [1.65, 7.2], back: [-8.1, 6.05], ridge: [-1.6, 10.2] }, gable: { half: 2.3, y: 10.8, foot: 7.05 }, over: 0.5,
  wing: { end: [3.75, 4.45], b: -14.5, eave: 5.7, y: 8.1 }, tail: { b: [-17.8, -19.5], top: 3.0 }, porch: { b: 2.6, floor: 0.45 },
} as const;
export const BAY_90: readonly AB[] = [[119.72, 1.31], [120.42, 2.38], [122.0, 2.38], [122.7, 1.31]];
export const BAY_88: readonly AB[] = [[127.4, 1.31], [128.2, 2.2], [129.95, 2.2], [130.75, 1.31]];
const tall = (k: 1 | -1, bay: readonly AB[]): Piece[] => {
  const T = TALL, i = k > 0 ? 1 : 0, w = T.wing.end[i], r = (d0: number, b0: number, d1: number, b1: number): AB[] => flip(T.party, k, [[d0, b0], [d1, b0], [d1, b1], [d0, b1]]);
  return [
    { outline: r(0, -6.2, T.end[i], T.front), top: T.eave }, { outline: r(0, T.back, T.end[i], -5.9), top: 5.95 }, { outline: r(0, T.wing.b, w, T.back + 0.3), top: T.wing.eave - 0.05 },
    { outline: [[bay[0]![0], 0.5], [bay[3]![0], 0.5], ...[...bay].reverse()], top: 3.68 }, { outline: r(0, T.tail.b[i], w, T.wing.b + 0.3), top: T.tail.top },
  ];
};
export const NO_90: House = { osm: 'w103096623', centre: [-68.39883, 813.04065], pieces: [...tall(-1, BAY_90), bed(121.6, 4.9)] };
export const NO_88: House = { osm: 'w103096624', centre: [-64.06173, 810.29918], pieces: [...tall(1, BAY_88), walk(124.6, 126.0, 4.0), bed(130.3, 5.3)] };

export const BOWED = {
  party: 138.42, end: 6.55, wall: 1.05, back: -8.5, ledge: 4.4, foot: 4.65, top: 7.15, rear: 6.6, bay: [[1.92, 1.05], [2.95, 1.97], [4.85, 1.97], [6.1, 1.2]], curb: [[2.1, 0.85], [3.05, 1.6], [4.65, 1.6], [5.5, 0.95], [6.55, 0.8]],
  fire: 0.32, dormer: { d: 3.82, b: 2.1 }, porch: { d: 3.3, b: 2.13, y: 3.22, wall: 3.85, floor: 0.5 }, wing: { d0: 0.3, d1: 4.6, b: -13.0, ridge: -10.5, y: 6.4, eave: 4.8 },
} as const;
const bowed = (k: 1 | -1): Piece[] => {
  const T = BOWED;
  return [
    { outline: flip(T.party, k, [[0, T.back], [T.end, T.back], [T.end, 0.35], [5.35, 0.45], [4.55, 1.1], [3.15, 1.1], [2.2, 0.35], [0, 0.35]]), top: T.rear - 0.1 }, { outline: flip(T.party, k, [[0, T.back], [T.end, T.back], [T.end, T.wall], ...[...T.bay].reverse(), [0, T.wall]]), top: T.ledge },
    { outline: flip(T.party, k, [[T.wing.d0, T.wing.b], [T.wing.d1, T.wing.b], [T.wing.d1, T.back + 0.3], [T.wing.d0, T.back + 0.3]]), top: T.wing.eave - 0.05 },
  ];
};
export const NO_86: House = { osm: 'w1494114891', centre: [-55.85261, 811.33134], pieces: [...bowed(-1), walk(137.5, 138.4, 2.6), bed(134.3, 5.4)] };
export const NO_84: House = { osm: 'w103096625', centre: [-50.5071, 809.88854], pieces: [...bowed(1), walk(138.42, 139.8, 2.6, 7.0), bed(141.4, 5.2), bed(144.2, 6.3)] };
