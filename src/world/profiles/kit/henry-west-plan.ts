import { rect, type AB, type House, type Piece, type Row } from './baldwin-north-plan.ts';
import type { Garage } from './cecil-south-plan.ts';

export const HENRY_WEST: Row = { deg: 106.5, origin: [95, 545] };
const low = (a0: number, b0: number, a1: number, b1: number): Piece => ({ outline: rect(a0, b0, a1, b1), top: 0.1 });

export interface Front {
  party: number; k: 1 | -1; end: number;
  wall: number; face: number; back: number;
  bay: { in: number; f0: number; f1: number; out: number };
  gable: { d: number; half: number; y: number; foot: number };
  ridge: { b: number; y: number }; eave: number; floor: number;
}
export const along = ({ party, k }: Pick<Front, 'party' | 'k'>, d: number): number => party + k * d;
const box = (h: Front, d0: number, b0: number, d1: number, b1: number, top: number): Piece => { const p = along(h, d0), q = along(h, d1); return { outline: rect(Math.min(p, q), b0, Math.max(p, q), b1), top }; };
const pad = (h: Front, d0: number, b0: number, d1: number, b1: number): Piece => box(h, d0 + 0.08, b0, d1 - 0.08, b1, 0.08);
export const bayLine = ({ wall, face, bay: { in: i, f0, f1, out } }: Front): AB[] => [[i, wall], [f0, face], [f1, face], [out, wall]];
const bay = (h: Front, top: number): Piece => ({ outline: [...bayLine(h), [h.bay.out, h.wall - 1], [h.bay.in, h.wall - 1]].map(([d, b]): AB => [along(h, d!), b!]), top });

const FIRST = { wall: 3.8, face: 5.25, back: -4.4, bay: { in: 1.97, f0: 2.77, f1: 4.4, out: 5.5 }, gable: { d: 3.6, half: 2.03, y: 11.45, foot: 8.75 }, ridge: { b: 1.0, y: 11.2 }, eave: 8.1, floor: 1.05 };
export const H76: Front = { party: 56.78, k: 1, end: 5.8, ...FIRST }, H74: Front = { party: 56.78, k: -1, end: 6.15, ...FIRST };
export const WING_76 = { end: 4.25, b: -13.05, eave: 6.85, ridge: 9.75, porch: { d0: 0.3, d1: 4.1, b: -16.2, top: 2.6 } } as const, WING_74 = { end: 4.8, b: -13.05, top: 9.7 } as const;
export const NO_76: House = { osm: 'w371379674', centre: [75.0353, 488.91676], row: HENRY_WEST, pieces: [bay(H76, 8.0), box(H76, 0, H76.back, H76.end, H76.wall, 8.0), box(H76, 0, WING_76.b, WING_76.end, -4.1, 6.75), pad(H76, 0.6, -16.1, 3.9, -13), pad(H76, 1.0, 6.4, 2.2, 9.05)] };
export const NO_74: House = { osm: 'w1513656725', centre: [76.4768, 494.1973], row: HENRY_WEST, pieces: [box(H74, 0, WING_74.b, WING_74.end, -3.0, WING_74.top), bay(H74, 8.0), box(H74, 0, H74.back, H74.end, H74.wall, 8.0), pad(H74, 0.3, 6.4, 1.5, 9.05), pad(H74, 1.9, -16.0, 4.4, -13)] };

export const H72: Front = { party: 50.2, k: -1, end: 7.1, wall: 4.55, face: 5.7, back: -4.5, bay: { in: 2.79, f0: 3.43, f1: 5.17, out: 6.13 }, gable: { d: 4.33, half: 1.76, y: 11.4, foot: 8.35 }, ridge: { b: 1.1, y: 11.05 }, eave: 7.8, floor: 0.92 };
export const WING_72 = { d0: 0.05, d1: 5.45, b: -12.6, top: 7.2, shed: -16.6, low: 3.2 } as const;
export const NO_72: House = { osm: 'w371379675', centre: [77.02028, 501.23563], row: HENRY_WEST, pieces: [bay(H72, 7.7), box(H72, 0, H72.back, H72.end, H72.wall, 7.7), box(H72, WING_72.d0, WING_72.b, WING_72.d1, -4.2, WING_72.top), box(H72, WING_72.d0, WING_72.shed, WING_72.d1, WING_72.b + 0.3, WING_72.low), pad(H72, 0.6, 6.4, 1.7, 9.0), pad(H72, 3.0, 8.0, 5.0, 9.05)] };

const SECOND = { wall: 4.8, face: 5.95, bay: { in: 2.3, f0: 2.3, f1: 5.45, out: 5.45 }, gable: { d: 3.88, half: 1.76, y: 10.45, foot: 7.2 }, ridge: { b: 0.4, y: 10.35 }, eave: 6.9, floor: 0.42 };
export const H70: Front = { party: 34.45, k: 1, end: 6.1, back: -6.3, ...SECOND }, H68: Front = { party: 34.45, k: -1, end: 6.05, back: -6.3, ...SECOND };
export const WING_70 = { end: 6.9, b: -10.0, top: 6.3, side: -2.5, shed: { d0: 0.05, d1: 2.4, b: -15.8, top: 3.3 } } as const, WING_68 = { end: 6.5, b: -10.0, top: 7.6, side: -2.5, shed: { d0: 0, d1: 4.3, b: -15.8, top: 3.3 } } as const;
const behind = (h: Front, w: typeof WING_70 | typeof WING_68): Piece[] => [box(h, 0, w.b, w.end, h.back + 0.3, w.top), box(h, h.end - 0.2, h.back, w.end, w.side, w.top), box(h, w.shed.d0, w.shed.b, w.shed.d1, w.b + 0.3, w.shed.top)];
export const NO_70: House = { osm: 'w371379676', centre: [82.0752, 509.34402], row: HENRY_WEST, pieces: [bay(H70, 6.8), box(H70, 0, H70.back, H70.end, H70.wall, 6.8), ...behind(H70, WING_70), pad(H70, 0.2, 6.3, 1.3, 9.0), pad(H70, 3.0, 8.2, 4.4, 9.05)] };
export const NO_68: House = { osm: 'w371379677', centre: [84.03814, 515.54559], row: HENRY_WEST, pieces: [bay(H68, 6.8), box(H68, 0, H68.back, H68.end, H68.wall, 6.8), ...behind(H68, WING_68), pad(H68, 0.5, 6.3, 1.7, 9.0), pad(H68, 3.2, 7.75, 4.2, 8.55)] };

const THIRD = { wall: 4.02, face: 5.05, bay: { in: 2.08, f0: 2.88, f1: 4.52, out: 5.5 }, gable: { d: 3.78, half: 1.92, y: 10.55, foot: 7.55 }, ridge: { b: 0.95, y: 10.1 }, eave: 6.93, floor: 0.8 };
export const H66: Front = { party: 20.4, k: 1, end: 5.92, back: -12.36, ...THIRD }, H64: Front = { party: 20.4, k: -1, end: 5.8, back: -9.3, ...THIRD };
export const FLAT_66 = { top: 9.8, step: -4.14, end: 4.85, shed: { d0: 0.1, d1: 2.08, b: -15.5, top: 3.0 } } as const, FLAT_64 = { top: 9.8, step: -4.14, end: 4.48, deck: { b: -12.4, top: 6.6 } } as const;
export const NO_66: House = { osm: 'w804457399', centre: [84.59271, 523.98356], row: HENRY_WEST, pieces: [box(H66, 0, FLAT_66.step, H66.end, 0.75, FLAT_66.top), box(H66, 0, H66.back, FLAT_66.end, FLAT_66.step + 0.3, FLAT_66.top), bay(H66, 6.8), box(H66, 0, 0.4, H66.end, H66.wall, 6.8), box(H66, FLAT_66.shed.d0, FLAT_66.shed.b, FLAT_66.shed.d1, H66.back + 0.3, FLAT_66.shed.top), pad(H66, 0.3, 5.6, 1.5, 9.05)] };
export const NO_64: House = { osm: 'w1513656723', centre: [86.91744, 528.78116], row: HENRY_WEST, pieces: [box(H64, 0, FLAT_64.step, H64.end, 0.75, FLAT_64.top), box(H64, 0, H64.back, FLAT_64.end, FLAT_64.step + 0.3, FLAT_64.top), bay(H64, 6.8), box(H64, 0, 0.4, H64.end, H64.wall, 6.8), box(H64, 0, FLAT_64.deck.b, FLAT_64.end, H64.back + 0.3, FLAT_64.deck.top), pad(H64, 0.5, 6.2, 2.3, 8.0)] };

export interface Low { party: number; k: 1 | -1; end: number }
export const LOW = {
  wall: 4.1, eave: 7.2, ridge: { b: 1.2, y: 10.25 }, gable: { half: 1.9, y: 10.4, foot: 7.1 }, oriel: { half: 1.85, b: 5.35, y0: 4.25, y1: 6.55 }, bay: { in: 2.05, f0: 2.75, f1: 4.45, out: 5.15, b: 4.9, top: 3.75 }, porch: { b: 6.75, floor: 0.9, beam: 3.55, top: 4.15 },
  flat: 9.8, step: -4.05, back: -7.6, second: { b: -12.7, top: 6.4 },
} as const;
export const H62: Low = { party: 7.45, k: 1, end: 5.65 }, H60: Low = { party: 7.45, k: -1, end: 5.9 };
export const NARROW_62 = 4.6, NARROW_60 = 4.85;
const lower = (h: Low, narrow: number): Piece[] => {
  const at = (d0: number, b0: number, d1: number, b1: number, top: number): Piece => { const p = along(h, d0), q = along(h, d1); return { outline: rect(Math.min(p, q), b0, Math.max(p, q), b1), top }; }, { in: i, f0, f1, out, b } = LOW.bay;
  return [
    at(0, LOW.step, h.end, 0.95, LOW.flat), at(0, LOW.back, narrow, LOW.step + 0.3, LOW.flat), at(0, 0.6, h.end, LOW.wall, 7.1), at(0, LOW.second.b, narrow, LOW.back + 0.3, LOW.second.top),
    { outline: ([[i, LOW.wall], [f0, b], [f1, b], [out, LOW.wall], [out, LOW.wall - 1], [i, LOW.wall - 1]] as const).map(([d, v]): AB => [along(h, d), v]), top: LOW.bay.top },
  ];
};
export const NO_62: House = { osm: 'w804457405', centre: [87.96373, 536.72118], row: HENRY_WEST, pieces: [...lower(H62, NARROW_62), { outline: rect(7.45, -18.5, 10.4, -12.4), top: 3.0 }, low(7.85, 8.0, 9.05, 9.05), low(10.4, 7.6, 11.6, 8.6)] };
export const NO_60: House = { osm: 'w1513656722', centre: [89.80471, 541.50766], row: HENRY_WEST, pieces: [...lower(H60, NARROW_60), { outline: rect(2.6, -16.3, 7.45, -12.4), top: 4.1 }, low(5.8, 8.0, 6.95, 9.05), low(2.0, 7.7, 3.4, 8.7)] };

export const COACH: Garage & { ridge: number } = { osm: 'w198548476', centre: [65.34255, 536.12966], row: HENRY_WEST, a0: 13.9, a1: 19.76, b0: -29.17, b1: -22.93, top: 6.0, ridge: 8.3 };
export const G66: Garage = { osm: 'w1521090761', centre: [65.32962, 529.61525], row: HENRY_WEST, a0: 19.79, a1: 26.43, b0: -28.53, b1: -19.94, top: 2.85 };
export const SHELTER: Garage = { osm: 'w198548589', centre: [69.45, 548.35], row: HENRY_WEST, a0: 0.86, a1: 7.04, b0: -28.77, b1: -22.39, top: 2.4 };
export const LONG: Garage & { middle: number } = { osm: 'w198548495', centre: [55.04754, 546.58057], row: HENRY_WEST, a0: 2.22, a1: 17.23, b0: -42.5, b1: -35.3, top: 2.8, middle: 9.6 };
export const shelterPieces: readonly Piece[] = [{ outline: rect(SHELTER.a0, SHELTER.b1 - 0.35, SHELTER.a1, SHELTER.b1), top: 2.1 }, low(SHELTER.a0, SHELTER.b0, SHELTER.a1, SHELTER.b1 - 0.35)];
export const SHELTER_HOUSE: House = { osm: SHELTER.osm, centre: SHELTER.centre, row: HENRY_WEST, pieces: shelterPieces };
