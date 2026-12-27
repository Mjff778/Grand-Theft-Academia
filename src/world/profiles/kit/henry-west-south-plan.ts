import { rect, type AB, type House, type Piece } from './baldwin-north-plan.ts';
import type { Garage } from './cecil-south-plan.ts';
import { along, HENRY_WEST, type Front } from './henry-west-plan.ts';

const low = (a0: number, b0: number, a1: number, b1: number): Piece => ({ outline: rect(a0, b0, a1, b1), top: 0.1 });
type Half = Pick<Front, 'party' | 'k'>;
const box = (h: Half, d0: number, b0: number, d1: number, b1: number, top: number): Piece => { const p = along(h, d0), q = along(h, d1); return { outline: rect(Math.min(p, q), b0, Math.max(p, q), b1), top }; };
const pad = (h: Half, d0: number, b0: number, d1: number, b1: number): Piece => box(h, d0 + 0.08, b0, d1 - 0.08, b1, 0.08);

export interface GroundBay { in: number; f0: number; f1: number; out: number; b: number; top: number }
export const groundLine = ({ in: i, f0, f1, out, b }: GroundBay, wall: number): AB[] => [[i, wall], [f0, b], [f1, b], [out, wall]];
const bay = (h: Half, wall: number, q: GroundBay): Piece => ({ outline: [...groundLine(q, wall), [q.out, wall - 1] as const, [q.in, wall - 1] as const].map(([d, b]): AB => [along(h, d), b]), top: q.top });

export interface Block { d0?: number; d1: number; b: number; top: number }

export interface Middle { party: number; k: 1 | -1; end: number; wall: number;  flat: boolean; blocks: readonly Block[] }
export const MID = {
  deep: 0.92, bay: { in: 1.95, f0: 2.82, f1: 4.4, out: 5.22, top: 3.55 }, eave: 7.05, over: 0.35, gable: { half: 1.9, y: 10.3, foot: 6.85 }, ridge: { b: 1.0, y: 10.0 }, top: 9.7, back: -3.5,
  ledge: { out: 0.36, y0: 3.6, y1: 3.82, high: 4.12 }, floor: 0.54, deck: 2.8, post: 1.72,
} as const;
export const middleBay = (h: Pick<Middle, 'wall'>): GroundBay => ({ ...MID.bay, b: h.wall + MID.deep });
const middle = (h: Middle, yard: readonly Piece[]): Piece[] => {
  let from: number = MID.back;
  return [
    ...(h.flat ? [box(h, 0, MID.back, h.end, 0.75, MID.top), box(h, 0, 0.4, h.end, h.wall, 6.95)] : [box(h, 0, MID.back, h.end, h.wall, 6.95)]), bay(h, h.wall, middleBay(h)),
    ...h.blocks.map((q) => { const p = box(h, q.d0 ?? 0, q.b, q.d1, from + 0.3, q.top); from = q.b; return p; }), ...yard,
  ];
};
export const M58: Middle = { party: -5.33, k: 1, end: 5.55, wall: 4.3, flat: true, blocks: [{ d1: 4.55, b: -8.3, top: MID.top }, { d1: 4.55, b: -12.1, top: 6.5 }, { d1: 2.6, b: -15.5, top: 3.0 }] };
export const M56: Middle = { party: -5.33, k: -1, end: 5.65, wall: 4.3, flat: true, blocks: [{ d1: 4.6, b: -8.3, top: MID.top }, { d1: 4.6, b: -12.2, top: 6.4 }, { d1: 4.6, b: -15.7, top: 3.2 }] };
export const NO_58: House = { osm: 'w804457402', centre: [91.7772, 548.945], row: HENRY_WEST, pieces: middle(M58, [pad(M58, 0, 6.4, 1.9, 9.05), pad(M58, 3.1, 7.4, 4.2, 8.2)]) };
export const NO_56: House = { osm: 'w1513656721', centre: [92.5029, 553.9311], row: HENRY_WEST, pieces: middle(M56, [pad(M56, 0, 6.4, 1.9, 9.05), pad(M56, 3.0, 7.0, 4.6, 8.0)]) };
export const M54: Middle = { party: -18.25, k: 1, end: 5.65, wall: 4.3, flat: true, blocks: [{ d1: 4.65, b: -8.2, top: MID.top }, { d1: 4.65, b: -12.2, top: 6.5 }, { d1: 4.65, b: -15.6, top: 3.3 }] };
export const M52: Middle = { party: -18.25, k: -1, end: 5.67, wall: 4.3, flat: true, blocks: [{ d1: 4.65, b: -8.2, top: MID.top }, { d1: 4.65, b: -12.1, top: 6.5 }, { d1: 3.0, b: -15.6, top: 3.3 }] };
export const NO_54: House = { osm: 'w1513656720', centre: [94.96, 561.336], row: HENRY_WEST, pieces: middle(M54, [pad(M54, 0, 6.4, 1.7, 9.05), pad(M54, 2.6, 6.9, 3.8, 7.7)]) };
export const NO_52: House = { osm: 'w804457406', centre: [97.0145, 565.9936], row: HENRY_WEST, pieces: middle(M52, [pad(M52, 0, 6.4, 1.7, 9.05), pad(M52, 2.5, 6.9, 5.4, 7.7)]) };
export const M46: Middle = { party: -46.8, k: 1, end: 5.5, wall: 4.5, flat: true, blocks: [{ d1: 4.75, b: -11.6, top: 6.35 }] };
export const M44: Middle = { party: -46.8, k: -1, end: 5.6, wall: 4.5, flat: true, blocks: [{ d1: 4.55, b: -11.6, top: 6.35 }] };
export const NO_46: House = { osm: 'w1513656718', centre: [105.1133, 587.9566], row: HENRY_WEST, pieces: middle(M46, [pad(M46, 0, 6.6, 1.9, 9.05), pad(M46, 2.6, 6.8, 5.2, 7.8)]) };
export const NO_44: House = { osm: 'w804457357', centre: [106.4117, 592.9631], row: HENRY_WEST, pieces: middle(M44, [pad(M44, 0, 6.6, 1.9, 9.05), pad(M44, 3.4, 7.0, 4.6, 7.8)]) };
export const M42: Middle = { party: -59.72, k: 1, end: 5.45, wall: 4.65, flat: true, blocks: [{ d1: 4.5, b: -11.0, top: 6.5 }] };
export const M40: Middle = { party: -59.72, k: -1, end: 5.65, wall: 4.65, flat: false, blocks: [{ d1: 5.05, b: -11.0, top: 6.3 }] };
export const NO_42: House = { osm: 'w1513656717', centre: [108.6847, 600.6348], row: HENRY_WEST, pieces: middle(M42, [pad(M42, 0, 6.8, 2.1, 9.05), pad(M42, 3.0, 7.0, 5.2, 7.8)]) };
export const NO_40: House = { osm: 'w804457347', centre: [110.5773, 605.6019], row: HENRY_WEST, pieces: middle(M40, [pad(M40, 0, 6.8, 1.6, 9.05), pad(M40, 1.6, 6.9, 4.6, 7.9)]) };

const OUTER = { wall: 4.2, face: 4.2, back: -3.45, bay: { in: 2.0, f0: 2.9, f1: 4.4, out: 5.3 }, gable: { d: 3.57, half: 1.95, y: 10.45, foot: 6.75 }, ridge: { b: 0.8, y: 10.0 }, eave: 7.0, floor: 0.54 };
export const H50: Front = { party: -32.56, k: 1, end: 5.72, ...OUTER }, H48: Front = { party: -32.56, k: -1, end: 5.75, ...OUTER };
export const OUTER_BAY: GroundBay = { in: 2.0, f0: 2.9, f1: 4.4, out: 5.3, b: 5.2, top: 3.5 }, OUTER_PORCH = { b: 6.65, d: 1.86, low: 2.95, high: 4.15 } as const;
export const BLOCKS_50: readonly Block[] = [{ d1: 4.6, b: -7.0, top: 9.6 }, { d1: 4.6, b: -12.2, top: 6.2 }, { d1: 2.7, b: -15.35, top: 3.0 }], BLOCKS_48: readonly Block[] = [{ d1: 4.85, b: -7.0, top: 9.6 }, { d1: 4.85, b: -11.9, top: 7.1 }, { d1: 4.1, b: -15.35, top: 3.0 }];
const outer = (h: Front, blocks: readonly Block[], yard: readonly Piece[]): Piece[] => { let from = h.back; return [box(h, 0, h.back, h.end, 0.6, 9.6), box(h, 0, 0.3, h.end, h.wall, 6.9), bay(h, h.wall, OUTER_BAY), ...blocks.map((q) => { const p = box(h, q.d0 ?? 0, q.b, q.d1, from + 0.3, q.top); from = q.b; return p; }), ...yard]; };
export const NO_50: House = { osm: 'w1513656719', centre: [99.6495, 575.2882], row: HENRY_WEST, pieces: outer(H50, BLOCKS_50, [pad(H50, 2.0, 7.0, 5.6, 9.05)]) };
export const NO_48: House = { osm: 'w804457404', centre: [101.3122, 580.0377], row: HENRY_WEST, pieces: outer(H48, BLOCKS_48, [pad(H48, 2.0, 7.0, 5.0, 9.05), pad(H48, 0.2, 7.2, 1.6, 8.2)]) };

const DEEP = { wall: 4.35, face: 5.0, back: -3.5, ridge: { b: 0.7, y: 10.1 }, eave: 7.1, floor: 0.54 };
export const H38: Front = { party: -72.65, k: 1, end: 5.5, ...DEEP, bay: { in: 2.2, f0: 2.2, f1: 5.3, out: 5.3 }, gable: { d: 3.62, half: 1.92, y: 10.6, foot: 7.05 } };
export const H36: Front = { party: -72.65, k: -1, end: 5.75, ...DEEP, bay: { in: 2.2, f0: 2.2, f1: 5.45, out: 5.45 }, gable: { d: 3.64, half: 1.95, y: 10.6, foot: 7.05 } };
export const DEEP_PORCH = { b: 7.6, beam: 3.35, top: 3.85 } as const;
export const WING_38 = { d1: 4.9, b: -12.0, low: 6.2, high: 9.3, shed: { d1: 4.9, b: -19.2, top: 2.8 } } as const, WING_36 = { d1: 4.85, b: -12.0, top: 9.2, shed: { d1: 4.3, b: -19.0, top: 3.0 } } as const;
const square = (h: Front): Piece => box(h, h.bay.in, h.wall - 1, h.bay.out, h.face, 7.0);
export const NO_38: House = { osm: 'w1513656716', centre: [109.9666, 613.4894], row: HENRY_WEST, pieces: [square(H38), box(H38, 0, H38.back, H38.end, H38.wall, 7.0), box(H38, 0, WING_38.b, WING_38.d1, H38.back + 0.3, WING_38.low - 0.1), box(H38, 0, WING_38.shed.b, WING_38.shed.d1, WING_38.b + 0.3, WING_38.shed.top), pad(H38, 0.1, 7.7, 1.5, 9.05), pad(H38, 4.5, 7.7, 5.5, 8.6)] };
export const NO_36: House = { osm: 'w804457403', centre: [111.8197, 618.4468], row: HENRY_WEST, pieces: [square(H36), box(H36, 0, H36.back, H36.end, H36.wall, 7.0), box(H36, 0, WING_36.b, WING_36.d1, H36.back + 0.3, WING_36.top), box(H36, 0, WING_36.shed.b, WING_36.shed.d1, WING_36.b + 0.3, WING_36.shed.top), pad(H36, 0, 7.7, 1.3, 9.05), pad(H36, 2.4, 7.7, 4.6, 8.4)] };

export const H34: Front = { party: -79.6, k: -1, end: 6.2, wall: 4.4, face: 4.4, back: -3.5, bay: { in: 2.42, f0: 3.35, f1: 4.85, out: 5.8 }, gable: { d: 4.1, half: 1.78, y: 10.3, foot: 6.8 }, ridge: { b: 0.7, y: 10.0 }, eave: 7.05, floor: 0.96 };
export const BAY_34: GroundBay = { in: 2.42, f0: 3.35, f1: 4.85, out: 5.8, b: 5.5, top: 3.75 }, WING_34 = { d1: 5.25, b: -16.4, eave: 6.0, knee: 8.9, y: 9.9 } as const;
export const NO_34: House = {
  osm: 'w804457424', centre: [113.3058, 625.8749], row: HENRY_WEST,
  pieces: [box(H34, 0, H34.back, H34.end, H34.wall, 6.95), bay(H34, H34.wall, BAY_34), box(H34, 0, WING_34.b, WING_34.d1, H34.back + 0.3, WING_34.eave - 0.05), pad(H34, 0.4, 6.0, 2.2, 9.05), pad(H34, 2.9, 7.0, 5.6, 8.4), low(-88.3, -2.0, -86.9, 3.0)],
};

export const G56: Garage = { osm: 'w1521090760', centre: [73.7, 560.5], row: HENRY_WEST, a0: -12.05, a1: -5.6, b0: -28.6, b1: -21.05, top: 3.0 };
export const G54: Garage = { osm: 'w1521090759', centre: [75.5583, 566.6703], row: HENRY_WEST, a0: -18.5, a1: -12.05, b0: -28.5, b1: -21.0, top: 2.5 };
export const G50: Garage & { step: number; low: number } = { osm: 'w1521090758', centre: [80.45, 579.5], row: HENRY_WEST, a0: -33.0, a1: -24.9, b0: -27.8, b1: -19.7, top: 3.5, step: -28.9, low: 3.3 };
export const G48: Garage = { osm: 'w198548634', centre: [82.1, 587.25], row: HENRY_WEST, a0: -40.7, a1: -33.0, b0: -27.8, b1: -20.9, top: 2.45 };
export const ROW_44: Garage = { osm: 'w198548643', centre: [88.9, 612.95], row: HENRY_WEST, a0: -79.25, a1: -47.6, b0: -28.4, b1: -21.9, top: 2.9 };
