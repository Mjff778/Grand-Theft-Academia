import { rect, type AB, type House, type Piece, type Row } from './baldwin-north-plan.ts';
import type { Garage } from './cecil-south-plan.ts';
import { groundLine, MID, middleBay, type Block, type GroundBay, type Middle } from './henry-west-south-plan.ts';
import { along, type Front } from './henry-west-plan.ts';

export const HENRY_EAST: Row = { deg: 286.5, origin: [129.23, 534.861] };
type Half = Pick<Front, 'party' | 'k'>;
const box = (h: Half, d0: number, b0: number, d1: number, b1: number, top: number): Piece => { const p = along(h, d0), q = along(h, d1); return { outline: rect(Math.min(p, q), b0, Math.max(p, q), b1), top }; };
const pad = (h: Half, d0: number, b0: number, d1: number, b1: number): Piece => box(h, d0 + 0.08, b0, d1 - 0.08, b1, 0.08);
const bay = (h: Half, wall: number, q: GroundBay): Piece => ({ outline: [...groundLine(q, wall), [q.out, wall - 1] as const, [q.in, wall - 1] as const].map(([d, b]): AB => [along(h, d), b]), top: q.top });
const behind = (h: Half, blocks: readonly Block[], back: number): Piece[] => { let from = back; return blocks.map((q) => { const p = box(h, q.d0 ?? 0, q.b, q.d1, from + 0.3, q.top); from = q.b; return p; }); };

const middle = (h: Middle, yard: readonly Piece[]): Piece[] => [
  ...(h.flat ? [box(h, 0, MID.back, h.end, 0.75, MID.top), box(h, 0, 0.4, h.end, h.wall, 6.95)] : [box(h, 0, MID.back, h.end, h.wall, 6.95)]), bay(h, h.wall, middleBay(h)), ...behind(h, h.blocks, MID.back), ...yard,
];
export const M41: Middle = { party: 34.15, k: -1, end: 5.75, wall: 4.2, flat: true, blocks: [{ d1: 4.5, b: -12.2, top: MID.top }, { d1: 3.4, b: -16.0, top: 3.0 }] };
export const M39: Middle = { party: 34.15, k: 1, end: 5.75, wall: 4.2, flat: true, blocks: [{ d1: 5.0, b: -11.8, top: MID.top }, { d1: 3.25, b: -16.0, top: 3.2 }] };
export const M37: Middle = { party: 47.05, k: -1, end: 5.4, wall: 4.4, flat: false, blocks: [{ d1: 4.6, b: -12.1, top: 6.5 }] };
export const M35: Middle = { party: 47.05, k: 1, end: 5.4, wall: 4.4, flat: false, blocks: [{ d1: 5.1, b: -8.2, top: 6.4 }, { d1: 5.1, b: -12.1, top: 3.1 }] };
export const M33: Middle = { party: 62.4, k: -1, end: 5.75, wall: 4.4, flat: false, blocks: [{ d1: 4.3, b: -11.4, top: 6.3 }, { d1: 4.3, b: -14.9, top: 3.2 }] };
export const M31: Middle = { party: 62.4, k: 1, end: 5.85, wall: 4.4, flat: false, blocks: [{ d1: 4.45, b: -10.6, top: 6.3 }, { d1: 4.45, b: -14.9, top: 3.3 }] };
export const NO_41: House = { osm: 'w122168544', centre: [143.28491, 563.6796], row: HENRY_EAST, pieces: middle(M41, [pad(M41, 0, 6.3, 1.75, 9.05), pad(M41, 1.9, 6.0, 5.4, 7.4)]) };
export const NO_39: House = { osm: 'w1513656736', centre: [144.71548, 568.51172], row: HENRY_EAST, pieces: middle(M39, [pad(M39, 0, 6.3, 1.75, 9.05), pad(M39, 1.9, 6.0, 5.4, 7.4)]) };
export const NO_37: House = { osm: 'w122168541', centre: [145.42409, 576.47312], row: HENRY_EAST, pieces: middle(M37, [pad(M37, 0, 6.5, 1.75, 9.05), pad(M37, 2.6, 6.6, 4.6, 7.6)]) };
export const NO_35: House = { osm: 'w1513656737', centre: [147.25, 581.3], row: HENRY_EAST, pieces: middle(M35, [pad(M35, 0, 6.5, 1.75, 9.05), pad(M35, 1.9, 6.8, 3.5, 7.9)]) };
export const NO_33: House = { osm: 'w122168639', centre: [150.884, 590.91646], row: HENRY_EAST, pieces: middle(M33, [pad(M33, 0, 6.5, 1.75, 9.05), pad(M33, 1.9, 5.5, 5.4, 7.4)]) };
export const NO_31: House = { osm: 'w1513656735', centre: [152.30118, 595.80147], row: HENRY_EAST, pieces: middle(M31, [pad(M31, 0, 6.5, 1.75, 9.05), pad(M31, 1.9, 6.4, 4.8, 7.6)]) };

export const H33H = { a0: 52.25, a1: 55.88, b1: -7.1, step: -15.2, b0: -21.5, eave: 8.6, ridge: 9.8, low: 6.4 } as const;
export const NO_33H: House = { osm: 'w1513656738', centre: [158.53461, 582.53595], row: HENRY_EAST, pieces: [{ outline: rect(H33H.a0, H33H.step, H33H.a1, H33H.b1), top: H33H.eave }, { outline: rect(H33H.a0, H33H.b0, H33H.a1, H33H.step + 0.3), top: H33H.low }, { outline: rect(53.0, H33H.b1, 54.6, -5.2), top: 0.08 }] };

const ROW = { back: -5.05, ridge: { b: 0.45, y: 9.95 }, eave: 6.85 };
const steep = (d: number): Front['gable'] => ({ d, half: 1.45, y: 10.4, foot: 6.65 });
export const H29: Front = { party: 74.75, k: -1, end: 5.39, wall: 4.75, face: 4.75, ...ROW, bay: { in: 2.1, f0: 2.43, f1: 5.2, out: 5.33 }, gable: steep(3.88), floor: 0.42 };
export const H27: Front = { party: 74.75, k: 1, end: 4.86, wall: 4.75, face: 4.75, ...ROW, bay: { in: 2.0, f0: 2.3, f1: 4.65, out: 4.8 }, gable: { ...steep(3.57), half: 1.3 }, floor: 0.4 };
export const H25: Front = { party: 79.61, k: 1, end: 6.5, wall: 4.75, face: 4.75, ...ROW, bay: { in: 2.6, f0: 2.9, f1: 5.8, out: 6.1 }, gable: steep(4.35), floor: 0.45 };
export const BAY_29: GroundBay = { in: 2.1, f0: 2.75, f1: 4.43, out: 5.08, b: 5.6, top: 3.5 }, BAY_27: GroundBay = { in: 2.4, f0: 2.98, f1: 4.32, out: 4.8, b: 5.6, top: 3.5 }, BAY_25: GroundBay = { in: 3.15, f0: 3.8, f1: 5.2, out: 5.85, b: 5.6, top: 3.5 };
export const BLOCKS_29: readonly Block[] = [{ d1: 3.8, b: -10.9, top: 6.4 }], BLOCKS_27: readonly Block[] = [{ d1: 4.15, b: -10.9, top: 6.6 }], BLOCKS_25: readonly Block[] = [{ d0: 0.5, d1: 4.3, b: -10.85, top: 6.8 }];
const terraced = (h: Front, q: GroundBay, blocks: readonly Block[], yard: readonly Piece[]): Piece[] => [box(h, 0, h.back, h.end, h.wall, h.eave - 0.12), bay(h, h.wall, q), ...behind(h, blocks, h.back), ...yard];
export const PORCH_27 = { b: 6.65, d0: 0.05, d1: 2.95 } as const, PORCH_25 = { b: 6.75, d0: 0.35, d1: 4.35 } as const;
export const NO_29: House = { osm: 'w1513656733', centre: [152.49535, 603.40276], row: HENRY_EAST, pieces: terraced(H29, BAY_29, BLOCKS_29, [pad(H29, 0.1, 6.0, 1.6, 9.05), pad(H29, 2.0, 7.0, 5.2, 8.0)]) };
export const NO_27: House = { osm: 'w122168568', centre: [153.96075, 607.91889], row: HENRY_EAST, pieces: terraced(H27, BAY_27, BLOCKS_27, [pad(H27, 0.05, 6.9, 1.6, 9.05)]) };
export const NO_25: House = { osm: 'w1513656734', centre: [154.94211, 613.49355], row: HENRY_EAST, pieces: terraced(H25, BAY_25, BLOCKS_25, [pad(H25, 1.0, 7.0, 2.7, 9.05)]) };

export const G41: Garage & { ridge: number } = { osm: 'w122168560', centre: [164.75677, 557.17026], row: HENRY_EAST, a0: 28.2, a1: 34.9, b0: -30.6, b1: -24.15, top: 2.55, ridge: 3.6, tie: [34.9, -30.4, 40.9, -24.3] };
export const CARPORT = { a0: 35.15, a1: 40.85, b0: -30.4, b1: -24.3, top: 2.4, ridge: 3.5 } as const;

export const CHURCH = {
  mid: 96.36, front: 5.7, porch: 4.4, wall: 0.1, back: -18.7, end: -25.1, a0: 87.3, a1: 105.7, tower: { n0: 87.0, n1: 91.3, s0: 101.4, s1: 105.9, b: 1.0, top: 15.9 }, deck: 6.3, floor: 1.53, roof: 14.6, rim: 15.1, low: 8.6,
  dome: { b: -9.6, r: 5.5, y0: 15.2, y1: 20.4 }, garage: { a0: 87.0, a1: 93.2, b0: -30.5, b1: -26.0, top: 2.9 },
} as const;
const C = CHURCH, G = C.garage;
export const NO_23: House = {
  osm: 'w62057580', centre: [166.6471, 624.33326], row: HENRY_EAST,
  pieces: [
    { outline: rect(C.tower.n0, C.tower.b, C.tower.n1, C.front), top: C.tower.top }, { outline: rect(C.tower.s0, C.tower.b, C.tower.s1, C.front), top: C.tower.top }, { outline: rect(C.a0, C.back, C.a1, C.wall), top: C.roof },
    { outline: rect(C.a0, C.wall - 0.2, C.tower.n1, C.tower.b + 0.2), top: C.roof }, { outline: rect(C.tower.s0, C.wall - 0.2, C.a1, C.tower.b + 0.2), top: C.roof }, { outline: rect(C.tower.n1, C.wall - 0.3, C.tower.s0, C.porch), top: C.deck },
    { outline: rect(C.tower.n0, C.end, C.tower.s1, C.back + 0.3), top: C.low }, { outline: rect(G.a0, G.b0, G.a1, G.b1), top: G.top }, { outline: rect(C.tower.n0, C.porch, C.tower.s1, 9.4), top: 0.08 },
  ],
};
