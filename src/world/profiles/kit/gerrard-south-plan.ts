import type { LocalXZ } from '../../appearance/profile.ts';
import { lot, rect, type AB, type House, type Piece, type Row } from './baldwin-north-plan.ts';
import type { Lift } from './elm-street-plan.ts';

const box = (a0: number, b0: number, a1: number, b1: number, top: number): Piece => ({ outline: rect(a0, b0, a1, b1), top });

export const LUCLIFF: Row = { deg: 16.9, origin: [767.7, 530.5] };
export const LU = {
  west: { a0: -0.6, a1: 20.5, b0: -1.2, b1: 30.6, set: 6, open: 7.6, first: 8.7, floor: 2.92, top: 97.6 },
  bar: { a0: 20.5, a1: 76.5, b0: 9.4, mid: 20.5, b1: 26.2, foot: 10.4, floor: 3.33, metal: 83.8, low: 97.6, top: 106.8 }, plant: { a0: 70, a1: 78, b0: 10, b1: 24, top: 108.8 },
  office: { a0: 76.5, a1: 100.7, b0: 5.6, b1: 31, floor: 3.3, top: 85.4 }, step: { a0: 76.5, a1: 87.5, b0: 9, b1: 28, top: 101.4 }, crown: { a0: 87.5, a1: 98.5, b0: 8, b1: 27, top: 90.4 }, podium: { b0: 5.6, b1: 31, top: 10.4 },
} as const;
const { west: LW, bar: LB, office: LO, step: LS, crown: LC, plant: LP0, podium: LD } = LU;
export const NO_LU: House = {
  osm: 'w55763690', centre: [820.315, 531.891], row: LUCLIFF, pieces: [
    box(LP0.a0, LP0.b0, LP0.a1, LP0.b1, LP0.top), box(10, LB.b0, LB.a0, LB.mid, LB.top), box(LB.a0, LB.b0, LB.a1, LB.mid, LB.top), box(LB.a0, LB.mid, LB.a1, LB.b1, LB.low), box(LS.a0, LS.b0, LS.a1, LS.b1, LS.top), box(LC.a0, LC.b0, LC.a1, LC.b1, LC.top),
    box(LW.a0, LW.b0, LW.a1, LW.set, LW.top), box(LW.a0, LW.set, LW.a1, LW.b1, LW.top), box(LO.a0, LO.b0, LO.a1, LO.b1, LO.top), box(LB.a0, LD.b0, LB.a1, LD.b1, LD.top),
  ],
};
export const LIFT_LU: readonly Lift[] = [{ at: [10, 2], clear: LW.open }];

export const LIVMORE: Row = { deg: 16.3, origin: [890.7, 493.9] };
export const LV = {
  core: { a0: 8, a1: 52, b0: 5, b1: 26.6 }, top: 137.4, foot: 15.4, cut: 66, over: 83.5, floor: 2.97,
  nw: [3.7, 3.9, 17, 17], sw: [5.5, 20.5, 18, 28], ne: [44.5, 3.4, 54, 14.2], se: [24, 26.6, 52, 28], boxes: [[5.2, 1.6, 16.6, 31.2, 66.6, 85.4], [40.6, 14, 53.4, 29.2, 66.6, 84.4]],
  body: { a0: 1.8, a1: 69.8, b0: 3.4, b1: 28 }, rim: { a0: -1, a1: 70.8, b0: 0.6, b1: 30.5 }, slabs: [[5.4, 6.2], [8.7, 9.7], [14.6, 15.6]], shop: { a0: 0.3, b0: 1.8, a1: 32.5 }, lobby: 52, drive: { a0: 52, a1: 61.6, open: 5.5 }, south: 30.2,
} as const;
type Span4 = readonly [number, number, number, number];
const at4 = ([a0, b0, a1, b1]: Span4, top: number): Piece => box(a0, b0, a1, b1, top), V = LV.body, D = LV.drive, H = LV.shop, Q = LV.core;
export const NO_LV: House = {
  osm: 'w24589759', centre: [926.799, 498.818], row: LIVMORE, pieces: [
    box(Q.a0, Q.b0, Q.a1, Q.b1, LV.top), at4(LV.nw, LV.cut), at4(LV.sw, LV.cut), box(LV.ne[0], LV.ne[1], D.a0, LV.ne[3], LV.cut), box(D.a0, LV.ne[1], LV.ne[2], LV.ne[3], LV.cut),
    box(V.a0, V.b0, LV.nw[0], V.b1, LV.foot), box(LV.nw[0], V.b0, D.a0, Q.b0, LV.foot), box(LV.nw[0], LV.nw[3], Q.a0, V.b1, LV.foot), box(Q.a0, Q.b1, D.a0, V.b1, LV.foot), box(D.a0, V.b0, D.a1, V.b1, LV.foot), box(D.a1, V.b0, V.a1, V.b1, LV.foot),
    box(H.a0, H.b0, H.a1, V.b0, 5.4), box(H.a0, V.b0, V.a0, LV.south, 5.4), box(H.a1, H.b0, D.a0, V.b0, 8.7), box(D.a0, H.b0, D.a1, V.b0, 8.7), box(D.a1, H.b0, V.a1, V.b0, 8.7),
    box(V.a0, V.b1, D.a0, LV.south, 6.9), box(D.a0, V.b1, D.a1, LV.south, 6.9), box(D.a1, V.b1, V.a1, LV.south, 6.9),
  ],
};
export const LIFT_LV: readonly Lift[] = [{ at: [53, 8], clear: D.open }, { at: [57, 20], clear: D.open }, { at: [57, 2.6], clear: D.open }, { at: [57, 29], clear: D.open }];

export const LAPLANTE: Row = { deg: 17, origin: [781.8, 385.3] };
export const LA = { b0: -8.1, b1: 0, in: 24, a1: 29.4, open: 5.3, deck: 8, frame: [10.2, 11.2] } as const;
export const NO_LA: House = {
  osm: 'w979868984', centre: [798.757, 378.561], row: LAPLANTE, pieces: [
    box(0, LA.b0, LA.in, LA.b1, LA.deck), box(LA.in, LA.b0, LA.a1, LA.b1, LA.deck), box(11.5, 0, 16.8, 2, LA.deck), box(16.8, 0, 26.9, 6.2, 8.4), box(26.9, 0, 32.2, 7.9, 12),
  ],
};
export const LIFT_LA: readonly Lift[] = [{ at: [10, -4], clear: LA.open }];

export const SICKKIDS: Row = { deg: 16.8, origin: [663.6, 569.1] };
export const SK = { a1: 76.8, face: -3.1, open: 8.1, glass: 10, top: 11.2, wall: 0, bed: 0.3, porch: { a0: -113.6, a1: -111, b0: 10, b1: 14.6, top: 2.7 } } as const;

export const BEDS: readonly AB[] = [[17.6, 41], [53.4, 65], [69.5, 78]];
export const NO_SK: House = {
  osm: 'w1364392692', centre: [559.603, 613.32], row: SICKKIDS, pieces: [
    { outline: [[0, 0], [0.1, -1.1], [0.9, -2.3], [2.9, SK.face], [73.9, SK.face], [75.9, -2.4], [76.7, -1.3], [76.8, 0]], top: SK.top }, box(SK.porch.a0, SK.porch.b0, SK.porch.a1, SK.porch.b1, SK.porch.top),
  ],
};
export const LIFT_SK: readonly Lift[] = [{ at: [40, -1.5], clear: SK.open }];
export const DROP_SK: LocalXZ[] = [lot(NO_SK).ab(40, -1.5)];
const inHospital = (a0: number, b0: number, a1: number, b1: number): LocalXZ[] => rect(a0, b0, a1, b1).map(([a, b]) => lot({ centre: [663.937, 623.938], row: SICKKIDS }).ab(a, b));
export const CLIP_SK: LocalXZ[][] = [inHospital(-4.6, -6, 80.6, 0), inHospital(-114.5, 9.3, SK.porch.a1, 15.3)];
