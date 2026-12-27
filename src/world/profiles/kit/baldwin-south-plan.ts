import { rect, type AB, type House, type Piece, type Row } from './baldwin-north-plan.ts';

const row: Row = { deg: 196.04, origin: [-108.836, 863.4905] };

const bed = (a: number, b: number): Piece => ({ outline: rect(a - 0.45, b - 0.4, a + 0.45, b + 0.4), top: 0.1 });
const walk = (a0: number, a1: number, b0: number, b1 = 9.3): Piece => ({ outline: rect(a0, b0, a1, b1), top: 0.1 });

export const H131 = { a0: 63.1, a1: 75.85, b0: -38, b1: 6.2, roof: 10.15, side: 10.55, step: 10.9, apex: 11.52 } as const;
export const SO_131: House = { row, osm: 'w184483368', centre: [-171.44989, 897.21684], pieces: [{ outline: rect(H131.a0, H131.b0, H131.a1, H131.b1), top: H131.roof }] };

export const PAIR_A = {
  party: 55.88, end: 6.0, main: 0.75, back: -8.9, eave: 6.63, ridge: { b: -4.0, y: 9.55 }, mid: { d: 2.13, b: 2.4, half: 2.25, y: 9.78, foot: 7.15 },
  bay: { d0: 2.76, d1: 5.5, b: 1.68, c: 4.13, half: 1.73, y: 9.7, foot: 7.76 }, floor: 0.5,
} as const;
const A = PAIR_A;
export const SO_129: House = {
  row, osm: 'w1494114884', centre: [-162.25788, 887.97921],
  pieces: [
    { outline: rect(A.party, A.back, A.party + A.end, A.ridge.b), top: 9.5 }, { outline: rect(56.7, -14.4, 60.7, A.back + 0.3), top: 9.5 }, { outline: rect(A.party + A.bay.d0, 0.3, A.party + A.bay.d1, A.bay.b), top: 6.9 },
    { outline: rect(A.party, A.ridge.b - 0.2, A.party + A.end, A.main), top: 6.55 }, { outline: rect(A.party, 0.3, A.party + A.mid.d, A.mid.b), top: 6.4 }, { outline: rect(A.party, -14.4, 57.0, A.back + 0.3), top: 6.9 },
    { outline: rect(55.65, -22, 57.9, -14.1), top: 3.9 }, walk(57.2, 58.4, 5.0), bed(61.7, 8.2),
  ],
};
export const SO_127: House = {
  row, osm: 'w1494114883', centre: [-157.37777, 886.13152],
  pieces: [
    { outline: rect(A.party - A.bay.d1, 0.3, A.party - A.bay.d0, A.bay.b), top: 6.9 }, { outline: rect(A.party - A.end, A.back, A.party, A.main), top: 6.55 }, { outline: rect(A.party - A.mid.d, 0.3, A.party, A.mid.b), top: 6.4 },
    { outline: rect(52.4, -14.4, A.party, A.back + 0.3), top: 6.0 }, { outline: rect(52.2, -22, 55.65, -14.1), top: 3.9 }, walk(54.0, 55.3, 5.0),
  ],
};

export const PAIR_B = {
  party: 42.78, end: 6.27, bay: 1.7, front: 2.15, mid: 1.6, back: -8.3, eave: 6.8, gable: { d: 3.96, half: 2.3, y: 10.0, foot: 6.88, over: 0.53 }, low: { eave: 6.55, b: 2.0, ridge: { b: -2.0, y: 9.45 } },
  wing: { d: 4.4, b: -13.6, eave: 6.85, ridge: 8.0 }, shed: { d: 4.2, b: -20, top: 3.3 }, floor: 0.6,
} as const;
const B = PAIR_B;
const gothic = (k: 1 | -1): Piece[] => {
  const r = (d0: number, b0: number, d1: number, b1: number): AB[] => (k > 0 ? rect(B.party + d0, b0, B.party + d1, b1) : rect(B.party - d1, b0, B.party - d0, b1));
  return [
    { outline: r(B.bay, B.back, B.end, B.front), top: B.eave - 0.1 }, { outline: r(0, B.back, B.bay, B.mid), top: B.low.eave - 0.1 }, { outline: r(0, B.wing.b, B.wing.d, B.back + 0.3), top: B.wing.eave - 0.05 },
    { outline: r(0, B.shed.b, B.shed.d, B.wing.b + 0.3), top: B.shed.top },
  ];
};
export const SO_125: House = { row, osm: 'w1498862411', centre: [-150.21309, 885.04826], pieces: [...gothic(1), walk(43.2, 44.5, 4.6)] };
export const SO_123: House = { row, osm: 'w804457431', centre: [-145.08162, 883.54942], pieces: [...gothic(-1), walk(41.2, 42.4, 4.6)] };

export const H121 = { a0: 30.0, a1: 36.1, b0: -7.0, b1: 2.15, eave: 7.1, attic: { a0: 30.65, a1: 35.85, b: 2.05, top: 8.62 }, gable: { a: 33.0, half: 2.98, y: 9.82, foot: 8.76 }, porch: { a0: 32.72, a1: 35.9, b: 3.1, top: 3.75, floor: 0.75 } } as const;
export const BOW_121: readonly AB[] = [[30.32, 2.15], [30.5, 2.55], [30.85, 2.8], [32.45, 2.8], [32.72, 2.65]];
export const SO_121: House = {
  row, osm: 'w804457393', centre: [-138.73342, 881.19049],
  pieces: [
    { outline: rect(H121.attic.a0, H121.b0, H121.attic.a1, H121.attic.b), top: H121.attic.top }, { outline: rect(H121.a0, H121.b0, H121.a1, H121.b1), top: H121.eave }, { outline: rect(31.9, -14.8, H121.a1, H121.b0 + 0.3), top: 8.0 },
    { outline: [...BOW_121, [32.72, 1.5], [30.32, 1.5]], top: 3.75 }, { outline: rect(32.6, 1.5, H121.porch.a1, H121.porch.b), top: H121.porch.top }, { outline: rect(31.6, -18.8, 36.0, -14.5), top: 4.5 }, { outline: rect(31.3, -21.8, 36.1, -18.5), top: 3.4 }, walk(33.9, 35.2, 4.2), bed(31.6, 5.9),
  ],
};

export const H119 = { a0: 24.15, a1: 29.95, b0: -19.3, b1: 3.24, top: 13.15, floor: 1.4, stoop: 4.6 } as const;
export const SO_119: House = { row, osm: 'w1494114879', centre: [-132.27745, 878.8805], pieces: [{ outline: rect(H119.a0, H119.b0, H119.a1, H119.b1), top: H119.top }, walk(27.2, 29.6, 6.6)] };

export const ROW_C = {
  walls: [10.2, 14.6, 23.2] as const, thick: 0.32, party: 18.98, a0: 10.2, mid: 14.76, a1: 23.52, b0: -6.8, b1: 1.45, eave: { b: 2.5, y: 7.35 }, top: { b: 0.35, y: 10.0 },
  porch: { a0: 10.66, a1: 23.2, b: 3.5, post: 3.25, floor: 1.4, beam: 3.8, eave: 4.36, over: 3.9, wall: 5.05 },
} as const;
const R = ROW_C;
const terrace = (a0: number, a1: number): Piece[] => [{ outline: rect(a0, R.b0, a1, R.top.b), top: R.top.y }, { outline: rect(a0, 0.1, a1, R.b1), top: 7.2 }];
export const SO_117: House = { row, osm: 'w804457350', centre: [-126.27148, 877.08524], pieces: [...terrace(R.party, R.a1), { outline: rect(18.95, -12.6, 22.1, R.b0 + 0.3), top: 9.3 }, { outline: rect(18.95, -14.5, 22.1, -12.3), top: 7.4 }, { outline: rect(20.0, -17, 22.3, -14.2), top: 4.4 }, walk(19.1, 20.2, 5.6)] };
export const SO_115: House = { row, osm: 'w1494114880', centre: [-122.64003, 875.63475], pieces: [...terrace(R.mid, R.party), { outline: rect(15.1, -14.9, 18.95, R.b0 + 0.3), top: 7.6 }, { outline: rect(15.0, -17, 17.4, -14.6), top: 3.6 }, walk(17.8, 19.0, 5.6)] };
export const SO_113: House = { row, osm: 'w1494114881', centre: [-118.62607, 874.17952], pieces: [...terrace(R.a0, R.mid), { outline: rect(10.5, -16.8, 13.7, R.b0 + 0.3), top: 7.7 }, walk(11.1, 12.4, 5.6)] };

export const PAIR_D = { party: 3.1, a0: -3.45, a1: 9.25, b0: -5.8, b1: 2.7, eave: 6.55, ridge: { b: -1.5, y: 8.55 }, gable111: { a: 7.08, half: 1.42, y: 9.66, foot: 6.72 }, gable109: { a: -1.12, half: 1.42, y: 9.66, foot: 6.72 } } as const;
const D = PAIR_D;
export const BAY_111: readonly AB[] = [[5.75, 2.7], [6.28, 3.25], [7.88, 3.25], [8.42, 2.7]];
export const SO_111: House = {
  row, osm: 'w1494114882', centre: [-112.22785, 871.86764],
  pieces: [
    { outline: rect(D.party, D.b0, D.a1, D.b1), top: D.eave - 0.1 }, { outline: [...BAY_111, [8.42, 1.5], [5.75, 1.5]], top: 3.4 }, { outline: rect(3.1, -12, 6.9, D.b0 + 0.3), top: 5.6 }, { outline: rect(3.0, -19, 7.0, -11.7), top: 3.4 },
    { outline: rect(3.3, 4.0, 9.0, 9.2), top: 0.1 },
  ],
};
export const FRONT_109 = { b: 3.9, a1: 3.15, top: 3.6, door: [1.2, 2.65] as const, recess: 2.62 } as const;
export const SO_109: House = {
  row, osm: 'w804457388', centre: [-106.03816, 872.47345],
  pieces: [
    { outline: rect(D.a0, D.b0, D.party, D.b1), top: D.eave - 0.1 },
    { outline: [[D.a0, 1.5], [D.party, 1.5], [D.party, FRONT_109.b], [2.65, FRONT_109.b], [2.65, FRONT_109.recess], [1.2, FRONT_109.recess], [1.2, FRONT_109.b], [D.a0, FRONT_109.b]], top: FRONT_109.top },
    { outline: rect(-3.3, -22.3, 2.85, -13.9), top: 4.0 }, { outline: rect(-1.1, -12.2, 2.95, D.b0 + 0.3), top: 2.9 }, { outline: rect(0.4, -14.2, 2.9, -11.9), top: 2.8 }, { outline: rect(-5.9, 0.5, 2.6, 7.6), top: 0.1 },
  ],
};
