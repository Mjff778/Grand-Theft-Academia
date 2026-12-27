import { rect, type AB, type House, type Piece, type Row } from './baldwin-north-plan.ts';
import type { Lift } from './elm-street-plan.ts';

export const COLLEGE: Row = { deg: 16.9, origin: [986.6, 29.1] };
const box = (a0: number, b0: number, a1: number, b1: number, top: number): Piece => ({ outline: rect(a0, b0, a1, b1), top });

export const HO = {
  front: 1.3, podium: 5.9, end: 57.5, wood: 57, seam: [0, 17.65],
  block: { a1: 53.8, b0: -21.9, top: 31, plant: { a0: 19, a1: 45, b0: -13, b1: -6, top: 36.5 } },
  tower: { a0: 2.7, a1: 43.4, b0: 24.6, b1: 51.4, top: 52, bow: { a1: 44.8, b0: 28, b1: 45.6 }, roof: { a0: 8.3, a1: 38.7, b0: 31.5, b1: 45, top: 54.4 }, core: { a1: 34.4, b0: 35.7, top: 56.9 } },
} as const;
const { block: B, tower: T } = HO;
export const NO_HN: House = { osm: 'w30987165', centre: [1008.81123, 9.88609], row: COLLEGE, pieces: [box(B.plant.a0, B.plant.b0, B.plant.a1, B.plant.b1, B.plant.top), box(HO.front, B.b0, B.a1, HO.seam[0], B.top)] };
export const NO_HP: House = { osm: 'w204494405', centre: [1016.74057, 29.18351], row: COLLEGE, pieces: [box(HO.front, HO.seam[0], HO.end, HO.seam[1], HO.podium)] };
export const NO_HS: House = {
  osm: 'w302007660', centre: [1025.04524, 56.38627], row: COLLEGE, pieces: [
    box(T.roof.a0, T.core.b0, T.core.a1, T.roof.b1, T.core.top), box(T.roof.a0, T.roof.b0, T.roof.a1, T.core.b0, T.roof.top), box(T.core.a1, T.core.b0, T.roof.a1, T.roof.b1, T.roof.top),
    box(T.a0, T.b0, T.a1, T.b1, T.top), box(HO.front, T.bow.b0, T.a0, T.bow.b1, T.top), box(T.a1, T.bow.b0, T.bow.a1, T.bow.b1, T.top), box(HO.front, HO.seam[1], HO.end, HO.wood, HO.podium),
  ],
};

export const CT = {
  front: -0.4, north: 78.35, east: 38.4, podium: 14.2, deck: { a0: 5.8, a1: 23.3, b0: 78.95, top: 42 }, fin: 0.6,
  slab: { a0: 4.5, a1: 25.6, b0: 83.5, b1: 128.6, top: 62 }, wing: { a1: 38.3, b0: 105 }, bend: 12.8, south: [130.8, 139.3], core: { a0: 10.6, a1: 26.5, b0: 98.6, b1: 123.6, top: 69.6 }, crown: { a0: 16, a1: 23, b1: 104.4, top: 74 },
} as const;
export const carlton = (a: number): number => 131.96 + 0.3308 * a;
export const southOf = (a: number): number => CT.south[0] + ((CT.south[1] - CT.south[0]) * (a - CT.bend)) / (CT.wing.a1 - CT.bend);
const { slab: S, wing: W, core: C, crown: Q, deck: D } = CT;
export const NO_CT: House = {
  osm: 'w55031878', centre: [1036.64458, 126.25593], row: COLLEGE, pieces: [
    box(Q.a0, C.b0, Q.a1, Q.b1, Q.top), box(C.a0, C.b0, C.a1, C.b1, C.top), box(S.a0, S.b0, CT.bend, S.b1, S.top), { outline: [[CT.bend, S.b0], [S.a1, S.b0], [S.a1, southOf(S.a1)], [CT.bend, CT.south[0]]], top: S.top },
    { outline: [[S.a1, W.b0], [W.a1, W.b0], [W.a1, CT.south[1]], [S.a1, southOf(S.a1)]], top: S.top }, box(D.a0, D.b0, D.a1, S.b0, D.top),
    { outline: [[CT.front, CT.north], [D.a0, CT.north], [D.a0, D.b0], [D.a1, D.b0], [D.a1, CT.north], [CT.east, CT.north], [CT.east, carlton(CT.east)], [CT.front, carlton(CT.front)]], top: CT.podium },
  ],
};

export const Y5 = {
  front: 1.9, end: 37.5, south: -46.3, glass: { b0: -78.4, top: 24.6, roof: 28.5, in: 5 }, drive: { a0: 32.2, b0: -50.5, clear: 4.4 },
  tall: { a0: 7.4, b0: -79.5, b1: -47, top: 159, crown: { a0: 11.5, a1: 34, b0: -75.5, b1: -52.8, top: 168.8 } },
  mid: { b0: -98, louvre: 14, in: 8.5, top: 29.2, east: 33, low: 22.5 }, brick: { a0: 2, b0: -133.5, top: 14.3, in: 4.2, set: -131.6, storey: 20 },
  lean: { a1: 32, b0: -130.8, b1: -99.6, steps: [[9.3, 53], [10.45, 57.5], [11.6, 62], [12.85, 66.5], [14.1, 71], [15.3, 75.5], [16.5, 80], [19.5, 87.5]] },
} as const;
const { tall: A, mid: M, brick: R, lean: L, glass: G, drive: V } = Y5;
export const NO_Y5: House = {
  osm: 'w991383065', centre: [980.39987, -61.2655], row: COLLEGE, pieces: [
    box(V.a0, V.b0, Y5.end, A.b1, A.top), box(V.a0, A.b1, Y5.end, Y5.south, G.top), box(A.crown.a0, A.crown.b0, A.crown.a1, A.crown.b1, A.crown.top), box(A.a0, A.b0, Y5.end, A.b1, A.top),
    ...L.steps.map(([a, top], i): Piece => box(a, L.b0, L.steps[i + 1]?.[0] ?? L.a1, L.b1, top)),
    box(G.in, G.b0, A.a0, A.b1, G.roof), box(Y5.front, G.b0, G.in, Y5.south, G.top), box(G.in, A.b1, V.a0, Y5.south, G.top), box(M.in, M.b0, M.east, A.b0, M.top), box(M.east, M.b0, Y5.end, A.b0, M.low), box(Y5.front, M.b0, M.in, G.b0, M.louvre),
    box(R.in, R.set, L.steps[0][0], M.b0, R.storey), box(L.a1, R.set, Y5.end, M.b0, R.storey), box(L.steps[0][0], R.set, L.a1, L.b0, R.storey), box(L.steps[0][0], L.b1, L.a1, M.b0, R.storey), box(R.a0, R.b0, R.in, M.b0, R.top), box(R.in, R.b0, Y5.end, R.set, R.top),
  ],
};
export const LIFT_Y5: readonly Lift[] = [{ at: [35, -48.7], clear: V.clear }, { at: [35, -46.6], clear: V.clear }];
export const leaning = (y: number): number => { const k = L.steps.findIndex(([, top]) => y <= top); if (y <= 50) return 9.3; const i = k < 0 ? L.steps.length - 1 : k; return Math.min(19.5, 9.3 + Math.max(0, y - 50) * 0.24 + (i > 6 ? 0.4 : 0)); };
export type { AB };
