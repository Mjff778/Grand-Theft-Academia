import type { Slopes } from './baldwin-north-gables.ts';
import { rect, type AB, type House, type Piece } from './baldwin-north-plan.ts';
import { BEVERLEY_E } from './beverley-east-plan.ts';

const box = (a0: number, b0: number, a1: number, b1: number, top: number): Piece => ({ outline: rect(a0, b0, a1, b1), top });
const low = (a0: number, b0: number, a1: number, b1: number): Piece => box(a0, b0, a1, b1, 0.1);

export const TERRACE = { wall: -5.2, attic: -6.2, back: -16.2, eave: 7.5, top: 11.0, floor: 0.35, porch: -2.1, bay: 0.7 } as const;
const T = TERRACE;
export interface Terraced { a0: number; a1: number;  bay?: readonly AB[] }
const bayAt = (a0: number, a1: number): AB[] => [[a0, T.wall], [a0 + 0.6, T.wall + T.bay], [a1 - 0.6, T.wall + T.bay], [a1, T.wall]];
export const T229 = { a0: 52.9, a1: 58.95, bay: bayAt(55.55, 58.45), wing: { a1: 57.4, b: -19.5, y: 7.0 } } as const;
export const T227 = { a0: 58.95, a1: 64.65, bay: bayAt(59.4, 62.2), wing: { b: -27.2, y: 8.7 } } as const;
export const T225 = { a0: 64.65, a1: 70.4, bay: bayAt(67.1, 69.9), wing: { a1: 68.9, b: -20.75, y: 10.7, end: -27.2, low: 8.7 } } as const;
export const T223 = { a0: 70.4, a1: 76.0, bay: bayAt(70.8, 73.6), wing: { a0: 71.5, b: -21.4, y: 8.4, end: -24.2, low: 5.6 } } as const;
export const T221 = { a0: 76.0, a1: 81.8, room: { a0: 76.1, b: -2.2, y: 3.25 }, wing: { a1: 80.6, b: -21.4, y: 8.3, end: -26.6, low: 3.0 } } as const;
const terraced = ({ a0, a1, bay }: Terraced): Piece[] => [...(bay ? [{ outline: bay, top: 3.3 }] : []), box(a0, T.attic, a1, T.wall, T.eave - 0.15), box(a0, T.back, a1, T.attic, T.top)];
export const NO_229: House = { osm: 'w371379667', centre: [36.25, 563.75], row: BEVERLEY_E, pieces: [...terraced(T229), box(T229.a0, T229.wing.b, T229.wing.a1, T.back, T229.wing.y), low(52.9, -5.2, 58.9, 1.5)] };
export const NO_227: House = { osm: 'w371379668', centre: [37.851, 569.38], row: BEVERLEY_E, pieces: [...terraced(T227), box(T227.a0, T227.wing.b, T227.a1, T.back, T227.wing.y), low(58.95, -5.2, 62.75, 1.4), low(62.75, -5.2, 64.65, 1.5)] };
export const NO_225: House = { osm: 'w371379669', centre: [41.49, 574.104], row: BEVERLEY_E, pieces: [...terraced(T225), box(T225.a0, T225.wing.b, T225.wing.a1, T.back, T225.wing.y), box(T225.a0 + 0.1, T225.wing.end, T225.wing.a1 - 0.15, T225.wing.b, T225.wing.low), low(64.65, -5.35, 70.35, -1.85)] };
export const NO_223: House = { osm: 'w371379670', centre: [43.402, 579.804], row: BEVERLEY_E, pieces: [...terraced(T223), box(T223.wing.a0, T223.wing.b, T223.a1, T.back, T223.wing.y), box(T223.wing.a0, T223.wing.end, T223.a1, T223.wing.b, T223.wing.low), low(70.4, -5.2, 76.0, -1.9)] };
export const NO_221: House = { osm: 'w371379671', centre: [44.905, 585.015], row: BEVERLEY_E, pieces: [...terraced(T221), box(T221.room.a0, T.wall, T221.a1, T221.room.b, T221.room.y), box(T221.a0, T221.wing.b, T221.wing.a1, T.back, T221.wing.y), box(T221.a0, T221.wing.end, T221.wing.a1, T221.wing.b, T221.wing.low)] };

export const PAIR_219 = {
  a0: 83.1, party: 89.4, a1: 95.65, wall: -3.9, back: -20.6, flat: 10.0, slopes: { front: [-3.45, 7.95], ridge: [-7.3, 10.3], back: [-8.3, 10.05] } as Slopes, gables: [84.9, 93.85], gable: { half: 1.88, y: 11.95, foot: 7.8 },
  floor: 1.15, deck: { a0: 86.9, a1: 92.0, b: -2.45, n: 6, tread: 0.3 }, balcony: { b: -1.6, y0: 4.15, y1: 4.75, top: 6.05 }, end: { a0: 89.5, a1: 95.5, b: -23.8, y: 7.0 },
} as const;
const P = PAIR_219;
const gabled = (a0: number, a1: number, c: number): Piece[] => [{ outline: ([[c - 1.5, P.wall], [c - 0.8, P.wall + 0.7], [c + 0.8, P.wall + 0.7], [c + 1.5, P.wall]] as AB[]), top: 4.1 }, box(a0, -7.3, a1, P.wall, 7.7), box(a0, P.back, a1, -7.3, P.flat)];
export const NO_219: House = { osm: 'w371379672', centre: [47.134, 592.167], row: BEVERLEY_E, pieces: [...gabled(P.a0, P.party, P.gables[0]), low(83.1, P.wall, 89.4, -2.1)] };
export const NO_217: House = { osm: 'w371379673', centre: [50.525, 597.647], row: BEVERLEY_E, pieces: [...gabled(P.party, P.a1, P.gables[1]), box(P.end.a0, P.end.b, P.end.a1, P.back, P.end.y), low(89.4, P.wall, 95.6, -2.3)] };

export const bay219 = (c: number): AB[] => [[c - 1.5, PAIR_219.wall], [c - 0.8, PAIR_219.wall + 0.7], [c + 0.8, PAIR_219.wall + 0.7], [c + 1.5, PAIR_219.wall]];

export const TURRETS = {
  party: 103.87, wall: -5.0, back: -17.9, end: 6.33, slopes: { front: [-4.65, 7.85], ridge: [-11.6, 12.35], back: [-18.2, 8.3] } as Slopes, bay: [[1.15, -5.03], [2.35, -3.75], [4.45, -3.75], [5.75, -5.03]] as readonly AB[],
  turret: { y0: 8.15, y1: 11.1, back: -7.2, apex: 13.0, d: 3.4, b: -5.5 }, porch: { d: 1.5, b: -3.0, floor: 1.05, y: 3.75 }, steps: { d0: 0.1, d1: 1.03, n: 6, tread: 0.28 }, wing: { d: 4.25, b: -22.6, eave: 7.2, ridge: 10.1 },
} as const;
const U = TURRETS;
export const out = (k: 1 | -1) => (d: number): number => U.party + k * d;
const turreted = (k: 1 | -1, pads: readonly Piece[]): Piece[] => {
  const X = out(k), across = (d0: number, b0: number, d1: number, b1: number, top: number): Piece => box(Math.min(X(d0), X(d1)), b0, Math.max(X(d0), X(d1)), b1, top), bay = U.bay.map(([d, b]): AB => [X(d), b]), ring: AB[] = [...bay, [X(5.75), U.turret.back], [X(1.15), U.turret.back]];
  return [{ outline: k > 0 ? ring : ring.reverse(), top: U.turret.y1 }, across(0, -11, U.end, U.wall, 7.7), across(0, U.back, U.end, -11, 8.2), across(0, U.wing.b, U.wing.d, U.back, U.wing.eave), across(0, U.wall - 0.2, 0.75, 0.9, 0.1), ...pads];
};
export const NO_215: House = { osm: 'w198548645', centre: [51.371, 606.047], row: BEVERLEY_E, pieces: turreted(-1, []) };
export const NO_213: House = { osm: 'w1521090770', centre: [53.211, 611.764], row: BEVERLEY_E, pieces: turreted(1, []) };

export interface Fretted { k: 1 | -1; end: number; bay: readonly AB[]; gable: { a: number; half: number; y: number; foot: number } }
export const PAIR_211 = { party: 117.45, wall: -4.2, face: -3.15, tip: -2.5, back: -15.4, slopes: { front: [-3.75, 7.75], ridge: [-9.4, 12.75], back: [-15.8, 8.4] } as Slopes, porch: -1.0 } as const;
const F = PAIR_211, frettedBay = (c: number): AB[] => [[c - 2.35, F.wall], [c - 1.2, F.face], [c + 1.2, F.face], [c + 2.35, F.wall]];
export const F211: Fretted = { k: -1, end: 110.75, bay: frettedBay(113.68), gable: { a: 113.68, half: 2.52, y: 12.3, foot: 8.3 } };
export const F209: Fretted = { k: 1, end: 124.0, bay: frettedBay(121.36), gable: { a: 121.36, half: 2.42, y: 12.2, foot: 8.3 } };
export const REAR_211 = { a0: 111.1, a1: 117.2, b: -24.4, y: 7.6, end: -27.4, low: 3.7 } as const, REAR_209 = { a0: 117.6, a1: 123.6, b: -24.1, y: 8.1 } as const;
const fretted = ({ end, bay }: Fretted): Piece[] => { const lo = Math.min(end, F.party), hi = Math.max(end, F.party); return [{ outline: [...bay, [bay[3]![0], -5.2], [bay[0]![0], -5.2]], top: 8.3 }, box(lo, -9.4, hi, F.wall, 7.55), box(lo, F.back, hi, -9.4, 8.3)]; };
export const NO_211: House = { osm: 'w198548361', centre: [57.4, 618.15], row: BEVERLEY_E, pieces: [...fretted(F211), box(REAR_211.a0, REAR_211.b, REAR_211.a1, F.back, REAR_211.y), box(REAR_211.a0, REAR_211.end, REAR_211.a1, REAR_211.b, REAR_211.low), low(110.8, F.wall, 114.95, 0.8), low(114.95, F.wall, 117.45, 0.85)] };
export const NO_209: House = { osm: 'w1521090771', centre: [57.65, 625], row: BEVERLEY_E, pieces: [...fretted(F209), box(REAR_209.a0, REAR_209.b, REAR_209.a1, F.back, REAR_209.y), low(117.45, F.wall, 119.6, 0.85), low(119.6, F.wall, 124.0, 0.8)] };

export const CORNER = {
  a0: 124.6, step: 128.6, a1: 138.3, face: 139.9, west: -0.75, east: -36.7, strip: 3.65, parapet: 4.3, brick: 10.55, top: 11.7, roof: 12.1, boxes: { first: -0.95, pitch: 4.96, wide: 3.3, fin: 0.42, y: 10.75 },
} as const;
const C = CORNER;
export const BOXES: readonly number[] = Array.from({ length: 7 }, (_, i) => C.boxes.first - i * C.boxes.pitch);
export const NO_207: House = {
  osm: 'w240072298', centre: [66.736, 634.367], row: BEVERLEY_E,
  pieces: [...BOXES.map((b) => box(C.a1, b - C.boxes.wide, C.face, b, C.boxes.y)), box(C.a1, C.east, C.face - 0.1, BOXES[6]! - C.boxes.wide - 0.05, 10.3), box(C.step, C.east, C.a1, C.west, C.top), box(C.a0, C.east, C.step, C.west, C.strip), low(C.a1, C.east, 141.6, C.west), low(C.a0, C.west, 139.9, 0.5)],
};

export const GARAGES = { b0: -36.55, b1: -30.3, a: [97.0, 102.9, 109.9, 117.0, 124.45], tops: [3.2, 3.3, 3.75, 3.1] } as const;
export const NO_GARAGES: House = { osm: 'w1521090769', centre: [74.985, 609.633], row: BEVERLEY_E, pieces: GARAGES.tops.map((top, i) => box(GARAGES.a[i]!, GARAGES.b0, GARAGES.a[i + 1]!, GARAGES.b1, top)) };
