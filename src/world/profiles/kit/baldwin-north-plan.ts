import type { LocalXZ } from '../../appearance/profile.ts';
import { packGrid } from './pack-grid.ts';
import type { Face } from './stonework.ts';

export type AB = readonly [a: number, b: number];
export interface Piece { outline: readonly AB[]; top: number }
export interface House {
  osm: string;
  centre: LocalXZ;
  pieces: readonly Piece[];
  open?: { at: AB; clear: number; outline: readonly AB[] };
  row?: Row;
}
export interface Row { deg: number; origin: LocalXZ }
const NORTH: Row = { deg: 16.04, origin: [-184.4, 854] };

export interface Side { F: Face; s(at: number): number }
export interface Lot { ab(a: number, b: number): LocalXZ; corner(a: number, b: number): LocalXZ; side(l: AB, r: AB): Side }
export function lot({ centre, row = NORTH }: Pick<House, 'centre' | 'row'>): Lot {
  const C = Math.cos((row.deg * Math.PI) / 180), S = Math.sin((row.deg * Math.PI) / 180), dx = centre[0] - row.origin[0], dz = centre[1] - row.origin[1], A0 = dx * C - dz * S, B0 = dx * S + dz * C, G = packGrid(row.deg, centre);
  return {
    ab: (a, b) => G.at(a - A0, b - B0),
    corner: (a, b) => G.corner(a - A0, b - B0),
    side(l, r) {
      const da = r[0] - l[0], db = r[1] - l[1], n = Math.hypot(da, db);
      const F = G.wall([l[0] - A0, l[1] - B0], [r[0] - A0, r[1] - B0], [(l[0] + r[0]) / 2 + (db / n) * 2 - A0, (l[1] + r[1]) / 2 - (da / n) * 2 - B0]);
      return { F, s: (at) => (Math.abs(da) > Math.abs(db) ? (at - l[0]) * Math.sign(da) : (at - l[1]) * Math.sign(db)) };
    },
  };
}
export const rect = (a0: number, b0: number, a1: number, b1: number): AB[] => [[a0, b0], [a1, b0], [a1, b1], [a0, b1]];
export function massing(h: House) {
  const { corner } = lot(h), out = (q: readonly AB[]): LocalXZ[] => q.map((p) => corner(...p));
  return {
    osm: h.osm, clips: [[[-60, -60], [60, -60], [60, 60], [-60, 60]]] as LocalXZ[][],
    adds: h.pieces.map(({ outline, top }) => ({ outline: out(outline), top })),
    ...(h.open ? { passages: [{ at: corner(...h.open.at), clear: h.open.clear, outline: out(h.open.outline) }] } : {}),
  };
}

const walk = (a0: number, a1: number, b0: number, b1 = 9.35): Piece => ({ outline: rect(a0, b0, a1, b1), top: 0.1 });

const bed = (a: number, b: number): Piece => ({ outline: rect(a - 0.45, b - 0.4, a + 0.45, b + 0.4), top: 0.1 });

export const PAIR = { party: -19.23, west: -23.95, east: -14.9, eave: 7.5, ridge: { b: 0.7, y: 11.7 }, back: -7.2, front130: 2.35, front128: 2.9, foot: 7.65, curb: 9.55 } as const;
export const TOWER: readonly AB[] = [[-22.65, 2.35], [-22.1, 3.8], [-19.2, 3.8], [-19.2, 1.2], [-22.65, 1.2]];
export const NO_130: House = {
  osm: 'w1498862412', centre: [-207.05268, 854.02607],
  pieces: [
    { outline: TOWER, top: 9.6 }, { outline: rect(PAIR.west, PAIR.back, PAIR.party, PAIR.front130), top: PAIR.eave },
    { outline: rect(-24.0, -12.2, -20.2, PAIR.back + 0.3), top: 7.1 }, { outline: rect(-24.0, -17.1, -20.25, -11.9), top: 2.9 }, walk(-23.95, -22.6, 5.2), bed(-20.0, 8.3),
  ],
};
export const DORMER_128 = { a0: -18.05, a1: -16.4, b: 2.9, top: 9.85 } as const;
export const NO_128: House = {
  osm: 'w804457468', centre: [-202.18267, 853.25768],
  pieces: [
    { outline: rect(DORMER_128.a0, 0.8, DORMER_128.a1, DORMER_128.b), top: DORMER_128.top }, { outline: rect(PAIR.party, PAIR.back, PAIR.east, PAIR.front128), top: PAIR.eave },
    { outline: rect(-18.45, -12.2, -15.0, PAIR.back + 0.3), top: 7.0 }, { outline: rect(-17.53, -16.07, -15.04, -11.9), top: 2.7 }, walk(-16.6, -15.35, 6.4),
  ],
};
export const H126 = { a0: -14.88, a1: -8.45, b0: -8.0, b1: 2.5, eave: 7.0, ridge: { b: -1.3, y: 9.3 }, gable: { a: -10.8, half: 1.6, y: 9.25 } } as const;
export const NO_126: House = {
  osm: 'w1498862413', centre: [-197.60457, 849.62426],
  pieces: [
    { outline: rect(H126.a0, H126.b0, H126.a1, H126.b1), top: H126.eave }, { outline: rect(-13.15, -17.84, -8.95, H126.b0 + 0.3), top: 5.5 },
    { outline: rect(-12.46, -21.06, -8.95, -17.5), top: 2.4 }, walk(-9.75, -8.5, 6.3), bed(-13.6, 7.8),
  ],
};
export const H124 = { a0: -8.45, a1: -1.87, b0: -8.0, b1: 2.1, eave: 7.3, ridge: { b: -2, y: 11.3 }, back: 8.45, gable: { a: -4.33, y: 11.45 } } as const;
export const BAY_124: readonly AB[] = [[-5.7, 2.1], [-5.1, 3.2], [-3.55, 3.2], [-2.95, 2.1]];
export const NO_124: House = {
  osm: 'w1498862414', centre: [-191.77101, 849.22915],
  pieces: [
    { outline: rect(H124.a0, H124.b0, H124.a1, 0.2), top: H124.back }, { outline: [...BAY_124, [-2.95, 0], [-5.7, 0]], top: 7.0 }, { outline: rect(H124.a0, 0, H124.a1, H124.b1), top: H124.eave },
    { outline: rect(-8.9, -14.2, -4.1, H124.b0 + 0.3), top: 7.1 }, { outline: rect(-8.9, -17.8, -4.13, -13.9), top: 4.6 }, walk(-8.3, -2.9, 4.9, 8.6),
  ],
};
export const H122 = { a0: -0.35, low: -0.88, a1: 5.83, b0: -15.2, b1: 2.1, eave: 11.35, shoulder: 6.75, roof: { y: 13.7, a0: 0.75, a1: 4.25, b: 1.1 } } as const;
export const NO_122: House = {
  osm: 'w804457397', centre: [-183.66713, 846.53346],
  pieces: [
    { outline: rect(H122.a0, H122.b0, H122.a1, H122.b1), top: H122.eave }, { outline: rect(H122.low, -7.98, 0.3, H122.b1), top: H122.shoulder },
    { outline: rect(1.47, -17.85, 5.23, H122.b0 + 0.3), top: 6.2 }, walk(H122.low, 5.8, 5.6, 7.8),
  ],
};
export const H120 = { a0: 6.4, a1: 12.12, over: 13.48, b0: -20.2, b1: 2.1, eave: 8.7, clear: 2.95, hang0: -17.7, hang1: -0.28, ridge: { a: 9.85, y: 12.1 }, front: { a: 9.35, y: 11.4 } } as const;
export const BAY_120: readonly AB[] = [[7.3, 2.1], [7.9, 2.9], [10.4, 2.9], [11.0, 2.1]];
export const NO_120: House = {
  osm: 'w804457422', centre: [-177.50118, 842.75687],
  pieces: [
    { outline: rect(H120.a1, H120.hang0, H120.over, H120.hang1), top: H120.eave }, { outline: [...BAY_120, [11.0, 1], [7.3, 1]], top: H120.eave },
    { outline: rect(H120.a0, H120.b0, H120.a1, H120.b1), top: H120.eave }, { outline: rect(8.6, 5.0, 9.6, 8.2), top: 0.1 },
  ],
  open: { at: [12.8, -8], clear: H120.clear, outline: rect(H120.a1, H120.hang0 - 0.3, H120.over + 0.3, H120.hang1 + 0.3) },
};
export const H118 = { a0: 15.08, a1: 21.5, b0: -6.2, b1: 4.0, eave: 6.4, ridge: { b: -1.1, y: 9.35 }, gable: { a: 17.5, y: 9.55, half: 1.58, foot: 6.5 } } as const;
export const BAY_118: readonly AB[] = [[16.1, 4.0], [16.8, 4.62], [18.3, 4.62], [19.0, 4.0]];
export const NO_118: House = {
  osm: 'w1540380936', centre: [-168.00709, 843.343],
  pieces: [
    { outline: [...BAY_118, [19.0, 3], [16.1, 3]], top: 3.4 }, { outline: rect(H118.a0, H118.b0, H118.a1, H118.b1), top: H118.eave }, { outline: rect(17.0, -17.12, H118.a1, H118.b0 + 0.3), top: 6.0 }, walk(20.0, 21.35, 5.4), bed(16.2, 7.6),
  ],
};
export const H116 = { a0: 21.98, a1: 26.48, block: 24.55, pier: 26.24, b1: 4.7, recess: 3.85, b0: -5.44, top: 6.85 } as const;
export const NO_116: House = {
  osm: 'w1540380935', centre: [-162.52608, 842.23862],
  pieces: [
    { outline: [[H116.a0, H116.b0], [H116.a1, H116.b0], [H116.a1, H116.b1], [H116.pier, H116.b1], [H116.pier, H116.recess], [H116.block, H116.recess], [H116.block, H116.b1], [H116.a0, H116.b1]], top: H116.top },
    { outline: rect(22.7, -14.55, 26.25, H116.b0 + 0.3), top: 6.3 }, walk(24.75, 26.0, 6.9), bed(22.5, 8.2),
  ],
};
export const H114 = { a0: 26.52, a1: 32.1, b0: -5.73, b1: 4.6, eave: 7.0, ridge: { b: -0.7, y: 9.3 }, gable: { a: 29.58, y: 8.35, half: 1.95, foot: 7.2 } } as const;
export const BAY_114: readonly AB[] = [[28.2, 4.6], [28.9, 5.35], [30.25, 5.35], [30.95, 4.6]];
export const NO_114: House = {
  osm: 'w804457459', centre: [-157.69217, 841.99177],
  pieces: [
    { outline: [...BAY_114, [30.95, 3], [28.2, 3]], top: H114.eave }, { outline: rect(H114.a0, H114.b0, H114.a1, H114.b1), top: H114.eave }, { outline: rect(H114.a0, -14.56, 30.4, H114.b0 + 0.3), top: 6.3 }, walk(26.75, 28.0, 6.7), bed(30.8, 8.1),
  ],
};
export const TWINS = {
  party: 38.17, end: 5.58, front: 2.2, back: -9.35, eave: 9.5, ridge: { b: -2.9, y: 13.6 }, bay: { d0: 2.0, d1: 4.98, b: 3.62, top: 10 }, gable: { d: 3.49, half: 1.7, y: 12.85, foot: 9.92 },
  wing: { b: -14.98, eave: 9.1, ridge: 11.9 }, floor: 1.2, edge: 3.42,
} as const;
const twin = (k: 1 | -1, wing: number): Piece[] => {
  const T = TWINS, r = (d0: number, b0: number, d1: number, b1: number): AB[] => (k > 0 ? rect(T.party + d0, b0, T.party + d1, b1) : rect(T.party - d1, b0, T.party - d0, b1));
  return [{ outline: r(T.bay.d0, 1.2, T.bay.d1, T.bay.b), top: T.bay.top }, { outline: r(0, T.back, T.end, T.front), top: T.eave }, { outline: r(0, T.wing.b, wing, T.back + 0.3), top: T.wing.eave }];
};
export const NO_112: House = { osm: 'w1540380934', centre: [-152.0029, 838.72614], pieces: twin(-1, 5.2) };
export const NO_110: House = { osm: 'w804457461', centre: [-146.68416, 837.42363], pieces: [...twin(1, 4.55), walk(37.7, 38.9, 5.1, 6.6), bed(41.6, 8.3)] };
export const H108 = {
  a0: 44.1, a1: 49.85, b0: -7.6, b1: 3.0, eave: 8.95, back: 8.4, ridge: { b: -1.85, y: 12.25 }, bay: { a0: 44.45, a1: 47.4, b: 3.4, top: 9.4 }, gable: { a: 45.94, half: 1.64, y: 12.15, foot: 9.4 },
  wing: { b: -12.28, low: 8.3, high: 9.8 }, porch: { a0: 44.72, a1: 49.68, b: 5.0, floor: 0.88 },
} as const;
export const NO_108: House = {
  osm: 'w1540380940', centre: [-140.26956, 837.65498],
  pieces: [
    { outline: rect(H108.bay.a0, 2, H108.bay.a1, H108.bay.b), top: H108.bay.top }, { outline: rect(H108.a0, H108.b0, H108.a1, H108.b1), top: 8.85 }, { outline: rect(H108.a0, H108.wing.b, 49.62, H108.b0 + 0.3), top: 8.1 },
    walk(48.0, 49.2, 6.6), bed(46.2, 8.0),
  ],
};
export const H106 = {
  a0: 49.97, a1: 56.08, b0: -6.73, b1: 3.65, eave: 7.05, ridge: { b: -1.7, y: 10.05 }, bay: { a1: 53.47, b: 3.98, top: 7.2 }, gable: { a: 51.75, half: 1.76, y: 10.02, foot: 7.05 },
  wing: { a0: 51.08, a1: 55.72, b: -12.65, end: -16.76, eave: 6.1, ridge: 7.1, low: 3.0 }, porch: { a0: 49.72, a1: 55.68, b: 5.7, floor: 0.48, deck: 4.1 },
} as const;
export const BAY_106: readonly AB[] = [[50.3, 3.98], [50.9, 4.47], [52.5, 4.47], [53.1, 3.98]];
export const NO_106: House = {
  osm: 'w1540380941', centre: [-134.70236, 834.33018],
  pieces: [
    { outline: rect(H106.a0, 2.6, H106.bay.a1, H106.bay.b), top: H106.bay.top }, { outline: [...BAY_106, [53.1, 3], [50.3, 3]], top: 3.6 }, { outline: rect(H106.a0, H106.b0, H106.a1, H106.b1), top: H106.eave - 0.1 },
    { outline: rect(H106.wing.a0, H106.wing.b, H106.wing.a1, H106.b0 + 0.3), top: H106.wing.eave }, { outline: rect(H106.wing.a0, H106.wing.end, H106.wing.a1, H106.wing.b + 0.3), top: H106.wing.low }, walk(53.8, 55.1, 6.6), bed(51.6, 8.1),
  ],
};
export const H104 = {
  a0: 56.24, a1: 62.24, b0: -4.4, b1: 3.75, eave: 6.85, ridge: { b: -0.1, y: 9.15 }, bay: { a0: 58.7, b: 4.05 }, gable: { a: 60.15, half: 1.47, y: 9.12, foot: 6.77 },
  wing: { a1: 60.45, b: -9.3, top: 5.7 }, shed: { a1: 60.2, b: -12.96, top: 2.9 }, floor: 0.6,
} as const;
export const BAY_104: readonly AB[] = [[58.72, 4.05], [59.42, 4.85], [60.98, 4.85], [61.75, 4.05]];
export const NO_104: House = {
  osm: 'w1494114885', centre: [-128.60127, 834.12253],
  pieces: [
    { outline: rect(H104.bay.a0, 2.6, H104.a1, H104.bay.b), top: 6.8 }, { outline: [...BAY_104, [61.75, 3], [58.72, 3]], top: 3.5 }, { outline: rect(H104.a0, H104.b0, H104.a1, H104.b1), top: 6.7 },
    { outline: rect(H104.a0, H104.wing.b, H104.wing.a1, H104.b0 + 0.3), top: H104.wing.top }, { outline: rect(H104.a0, H104.shed.b, H104.shed.a1, H104.wing.b + 0.3), top: H104.shed.top }, { outline: rect(56.6, 6.0, 61.6, 8.9), top: 0.1 },
  ],
};
export const H102 = {
  a0: 62.28, a1: 67.55, b0: -6.4, b1: 4.02, eave: 6.95, ridge: { b: -1.0, y: 9.7 }, gable: { a: 64.45, half: 1.57, y: 9.42, foot: 6.95 },
  room: { a0: 62.28, open: 62.78, a: 64.2, a1: 67.1, b: 5.45, top: 3.3 }, wing: { a0: 62.4, a1: 66.95, b: -15.0, eave: 5.95, ridge: 6.75 }, shed: { a0: 64.0, a1: 66.0, b: -17.45, top: 2.5 },
} as const;
export const NO_102: House = {
  osm: 'w804457458', centre: [-123.46269, 830.92208],
  pieces: [
    { outline: rect(H102.a0, H102.b0, H102.a1, H102.b1), top: H102.eave - 0.1 }, { outline: rect(H102.room.a, 3.6, H102.room.a1, H102.room.b), top: H102.room.top }, { outline: rect(H102.room.a0, 3.6, H102.room.open, H102.room.b), top: H102.room.top },
    { outline: rect(H102.wing.a0, H102.wing.b, H102.wing.a1, H102.b0 + 0.3), top: H102.wing.eave }, { outline: rect(H102.shed.a0, H102.shed.b, H102.shed.a1, H102.wing.b + 0.3), top: H102.shed.top }, { outline: rect(61.95, 6.0, 66.7, 8.9), top: 0.1 },
  ],
};
export const H132 = { a0: -36.05, a1: -26.75, b0: -0.4, b1: 5.42, top: 3.4 } as const;
export const NO_132: House = { osm: 'w804457390', centre: [-216.55936, 865.45614], pieces: [{ outline: rect(H132.a0, H132.b0, H132.a1, H132.b1), top: H132.top }] };
export const YARD = { a0: -41.1, a1: -36.15, b0: -25.3, b1: -21.95, top: 7.5 } as const;
export const YARD_BLOCK: House = { osm: 'w804457332', centre: [-228.28695, 841.76401], pieces: [{ outline: rect(YARD.a0, YARD.b0, YARD.a1, YARD.b1), top: YARD.top }] };

export const ROW = { a0: -54.48, a1: -45.1, b0: -21.9, b1: 5.7, eave: 6.0, ridge: 8.6 } as const;
export const WING = { a1: -39.3, end: -36.1, b0: 1.3, b1: 5.65, top: 6.1, low: 5.55 } as const;
export const LONG = { a1: -28.67, b0: -16.46, b1: -11.3, top: 9.2 } as const;
export const CORNER: House = {
  osm: 'w804457339', centre: [-226.19223, 852.40393], pieces: [
    { outline: rect(ROW.a0, ROW.b0, ROW.a1, ROW.b1), top: ROW.eave + 0.25 }, { outline: rect(ROW.a1, WING.b0, WING.a1, WING.b1), top: WING.top }, { outline: rect(WING.a1, WING.b0, WING.end, WING.b1), top: WING.low },
    { outline: rect(ROW.a1, LONG.b0, LONG.a1, LONG.b1), top: LONG.top },
    { outline: [[ROW.a1, LONG.b1], [-36, LONG.b1], [-36, -1.4], [-38.3, -1.4], [-38.3, -0.5], [-39.6, -0.5], [-39.6, WING.b0], [ROW.a1, WING.b0]], top: 5.5 }, { outline: rect(-36, LONG.b1, -32, -1.4), top: 4.5 }, { outline: rect(-32, LONG.b1, -28.1, -1.4), top: 3.8 },
    { outline: rect(ROW.a1, ROW.b0, -36.2, LONG.b0), top: 5.7 }, { outline: rect(-36.2, ROW.b0, -27.3, LONG.b0), top: 3.4 },
    { outline: [[-36.15, -28.2], [-24.4, -28.2], [-24.4, -26.95], [-19.1, -26.8], [-18.2, -25.7], [-18.2, -21.9], [-36.15, -21.9]], top: 3.2 }, { outline: rect(-36.2, -34.1, -31, -28.2), top: 7 },
  ],
};
