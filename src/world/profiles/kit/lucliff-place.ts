import type { RoofPart } from '../../appearance/profile.ts';
import { bar, disc, houseKit, range, type P3, type Side } from './baldwin-north-pieces.ts';
import { band, len, ribbon, sheet } from './elm-street-pieces.ts';
import { LU, NO_LU } from './gerrard-south-plan.ts';
import { letters, numerals, patch } from './shop-walls.ts';

export const CONCRETE = '#a2998a', ROOF = '#7b7468', TRIM = '#8f8779';
const STONE = '#b4aea1', JOINT = '#968f82', BROWN = '#9c8c7a', METAL = '#69717f', SEAM = '#5a616e', WHITE = '#c6c9cd', LINE = '#aeb2b7', FRAME = '#2b3035', DARK = '#2f3338', NAVY = '#363e4b', GLASS = '#46545c', LIT = '#5e6f77', RAIL = '#8c989c', WOOD = '#a5804f', COLUMN = '#a19d95', PALE = '#d9dadb';
const K = houseKit(NO_LU, { brick: CONCRETE, mortar: JOINT, frame: FRAME, sill: false }), { hull, slab } = K, { west: W, bar: B, office: O, step: S0, crown: C, podium: P } = LU;
const on2 = (S: Side, p: number, q: number): [number, number] => { const s = S.s(p), t = S.s(q); return s < t ? [s, t] : [t, s]; };
const rows = (S: Side, p: number, q: number, y0: number, y1: number, n: number, h: number, floor: number, sill: number, colour: string, gap = 0.1): RoofPart => { const [s0, s1] = on2(S, p, q), w = (s1 - s0) / n; return sheet(S, s0, s1, y0, y1, { w: w - gap, h, every: w, floor, sill, start: w / 2 }, colour); };
const coat = (S: Side, y0: number, y1: number, colour: string, mortar: string, out = 0.07): RoofPart => band(S, -out, len(S) + out, y0, y1, out, colour, { surface: 'panel', mortar, closed: false });

function west(): RoofPart[] {
  const N = K.back(W.a0, W.a1, W.b0), S = K.front(W.a0, W.a1, W.b1), F = K.west(W.a0, W.b0, W.b1), E = K.east(W.a1, B.b1, W.b1), G = K.east(W.a1, W.b0, B.b0), floors = 30, foot = W.first - 0.15, top = foot + floors * W.floor;
  type Strip = readonly [from: number, to: number, rail: 0 | 1 | 2];
  const north: Strip[] = [[17.3, 18.9, 0], [12.25, 14.95, 1], [8.35, 10.05, 0], [4.95, 6.65, 0], [0.55, 3.25, 1]], south: Strip[] = [[0.9, 2.5, 0], [3.8, 5.4, 0], [7.3, 9.1, 0], [10.4, 12.6, 2], [13.9, 16.3, 2], [17.3, 18.9, 0]];
  const side: Strip[] = [[-0.3, 2.4, 2], [4.1, 5.7, 0], [7, 9.9, 2], [10.6, 13.4, 2], [14.1, 15.7, 0], [17.7, 20.4, 2], [21.5, 23.1, 0]];
  const strips = (X: Side, list: readonly Strip[]): RoofPart[] => list.flatMap(([p, q, rail]) => {
    const [s0, s1] = on2(X, p, q), wide = q - p > 2;
    return [
      sheet(X, s0, s1, foot, top, { w: (s1 - s0) / (wide ? 2 : 1) - 0.1, h: 2.35, every: (s1 - s0) / (wide ? 2 : 1), floor: W.floor, sill: 0.2 }, FRAME),
      ...(rail ? range(2).flatMap((k) => { const y = W.first + k * W.floor, d = rail === 2 ? 0.95 : 0.22; return [...(rail === 2 ? [bar(X.F, s0, s1, y - 0.18, y, d, FRAME)] : []), bar(X.F, s0, s1, y + (rail === 2 ? 0 : 0.1), y + 1.05, d, RAIL, d - 0.05)]; }) : []),
      ...(rail ? patch(X.F, range(floors - 2).map((i) => { const y = W.first + (i + 2) * W.floor; return [s0, s1, y, y + 1.0] as const; }), RAIL, rail === 2 ? 0.7 : 0.2) : []),
    ];
  });
  const glassW = K.west(W.a0, W.set, W.b1), glassN = K.back(W.a0, W.a1, W.set), cols = [19.3, 15.5, 11.5, 5.8, 1.9];
  return [
    ...[N, S, F, E, G].map((X) => coat(X, X === N || X === G ? W.open : X === E ? P.top : W.open, W.top, WHITE, LINE)), ...strips(N, north), ...strips(S, south), ...strips(F, side), ...[N, S, F].map((X) => band(X, -0.12, len(X) + 0.12, W.top - 0.1, W.top + 0.35, 0.12, WHITE)),
    slab(W.a0 + 0.05, W.b0 + 0.05, W.a1 - 0.05, W.set, W.open - 0.14, W.open + 0.02, WOOD), ...cols.map((a) => hull(COLUMN, ...[0, W.open - 0.1].flatMap((y) => disc(a, -0.3, 0.38, 10).map(([p, q]): P3 => [p, q, y])))), hull(DARK, ...[0, 3.3].flatMap((y) => disc(cols[0]!, -0.3, 0.4, 10).map(([p, q]): P3 => [p, q, y]))),
    ribbon(glassN, 0.2, len(glassN) - 0.2, 0.1, 3.0, 8, FRAME, GLASS), bar(glassN.F, 0, len(glassN), 3.0, 3.6, 0.2, DARK), upper(glassN, 3.6), ribbon(glassW, 0.1, len(glassW) - 0.1, 0.1, 3.0, 9, FRAME, GLASS), bar(glassW.F, 0, len(glassW), 3.0, 3.45, 0.2, DARK), upper(glassW, 3.45),
    ...doors(glassN, 9.8, 12.2),
    ribbon(S, 0.1, 7.1, 0.1, 3.3, 4, FRAME, GLASS), bar(S.F, 0, 7.2, 3.3, 3.8, 0.2, DARK), ribbon(S, 0.1, 7.1, 3.8, W.open - 0.12, 2, FRAME, LIT), bar(S.F, 7.2, len(S), 0, W.open, 0.12, NAVY), ...garage(S, 7.9, 16.4),
  ];
}
const upper = (S: Side, y: number): RoofPart => { const n = Math.round(len(S) / 2.4), w = len(S) / n; return sheet(S, 0, len(S), y, W.open - 0.1, { w: w - 0.12, h: W.open - y - 0.3, every: w, floor: W.open - y, sill: 0.1 }, FRAME); };
const doors = (S: Side, s0: number, s1: number): RoofPart[] => [bar(S.F, s0, s1, 0.02, 2.6, 0.2, FRAME), ...[0, 1].map((i) => bar(S.F, s0 + 0.12 + (i * (s1 - s0)) / 2, s0 + (i * (s1 - s0)) / 2 + (s1 - s0) / 2 - 0.08, 0.14, 2.48, 0.215, LIT)), ...[-0.14, 0.14].map((d) => bar(S.F, (s0 + s1) / 2 + d - 0.02, (s0 + s1) / 2 + d + 0.02, 0.8, 1.6, 0.27, '#b4b8ba'))];
const garage = (S: Side, p: number, q: number): RoofPart[] => { const [s0, s1] = on2(S, p, q); return [bar(S.F, s0, s1, 0.05, 3.9, 0.16, '#4d545e'), ...patch(S.F, range(5).map((i) => [s0, s1, 0.7 + i * 0.66, 0.75 + i * 0.66] as const), DARK, 0.18), bar(S.F, s0, s1, 4.7, 6.6, 0.16, DARK), ...patch(S.F, range(6).map((i) => [s0, s1, 4.8 + i * 0.3, 4.94 + i * 0.3] as const), '#4a515b', 0.18)]; };

function slabs(): RoofPart[] {
  const N = K.back(B.a0, B.a1, B.b0), S = K.front(B.a0, B.a1, B.b1), U = K.front(B.a0, S0.a0, B.mid), piers = [65.9, 58.9, 50, 41.1, 32.2, 23.3], high = B.foot + 22 * B.floor;
  const zones: [number, number, boolean][] = [[65.9, 63, false], [63, 54.4, true], [54.4, 45.6, false], [45.6, 36.7, true], [36.7, 27.6, false], [27.6, 20.7, true]];
  const face = (X: Side, real: number): RoofPart[] => [
    ...zones.map(([p, q, solid]) => rows(X, p, q, B.foot, high, Math.max(2, Math.round((p - q) / 1.48)), solid ? 1.62 : 2.3, B.floor, solid ? 1.2 : 0.55, CONCRETE)),
    ...piers.map((a) => K.on(X, a - 0.22, a + 0.22, B.foot, high + 0.1, 0.38, TRIM)),
    ...range(real).flatMap((k) => { const y = B.foot + k * B.floor; return [K.on(X, 20.7, 65.9, y - 0.02, y + 0.42, 0.34, CONCRETE), ...zones.filter((z) => z[2]).map(([p, q]) => K.on(X, q, p, y + 0.42, y + 1.12, 0.3, CONCRETE))]; }),
    coat({ F: X.F, s: X.s }, high, B.low, METAL, SEAM, 0.1), K.on(X, 65.95, B.a1, B.foot, high + 0.2, 0.1, METAL), rows(X, 66.2, 20.9, high + 0.1, high + 12.2, 11, 2.05, 3.0, 0.55, METAL, 2.1),
  ];
  return [
    ...face(N, 3), ...face(S, 0), coat(N, B.low, B.top + 0.4, METAL, SEAM, 0.1), rows(N, 65.6, 42, 93.4, 101, 14, 3.4, 3.8, 0.2, METAL), coat(U, B.low, B.top + 0.4, METAL, SEAM, 0.1), coat(K.west(10, B.b0, B.mid), W.top, B.top + 0.4, METAL, SEAM, 0.1), coat(K.back(10, B.a0, B.b0), W.top, B.top + 0.4, METAL, SEAM, 0.1),
    ...[K.front(10, B.a0, B.mid), K.east(S0.a0, B.b0, B.mid), K.east(S0.a0, B.mid, B.b1)].map((X) => coat(X, B.low, X.F.length > 8 ? B.top + 0.4 : B.low + 0.3, METAL, SEAM, 0.1)),
  ];
}
function offices(): RoofPart[] {
  const N = K.back(O.a0, O.a1, O.b0), E = K.east(O.a1, O.b0, O.b1), S = K.front(O.a0, O.a1, O.b1), y0 = P.top, up = y0 + 22 * O.floor;
  const face = (X: Side, n: number): RoofPart[] => { const w = len(X) / n; return [coat(X, y0, O.top + 0.4, BROWN, JOINT), ...range(n).map((i) => sheet(X, i * w + 0.55, (i + 1) * w - 0.55, y0 + 0.2, up, { w: (w - 1.1) / 4 - 0.1, h: 2.0, every: (w - 1.1) / 4, floor: O.floor, sill: 0.75 }, BROWN)), ...range(n + 1).map((i) => bar(X.F, Math.max(0, i * w - 0.4), Math.min(len(X), i * w + 0.4), y0, O.top + 0.2, 0.3, BROWN)), ...(X === S ? [] : range(3).map((k) => bar(X.F, 0, len(X), y0 + k * O.floor - 0.12, y0 + k * O.floor + 0.5, 0.22, BROWN)))]; };
  return [
    ...face(N, 4), ...face(S, 4), ...face(E, 4), ...[K.back(S0.a0, S0.a1, S0.b0), K.east(S0.a1, S0.b0, S0.b1), K.front(S0.a0, S0.a1, S0.b1)].map((X) => coat(X, O.top, S0.top + 0.3, BROWN, JOINT)), ...[K.back(C.a0, C.a1, C.b0), K.east(C.a1, C.b0, C.b1), K.front(C.a0, C.a1, C.b1)].map((X) => coat(X, O.top, C.top + 0.3, '#8f8b85', JOINT)),
  ];
}
function street(): RoofPart[] {
  const N = K.back(B.a0, O.a1, P.b0), E = K.east(O.a1, P.b0, P.b1), S = K.front(B.a0, O.a1, P.b1), slot = (X: Side, p: number, q: number, n: number): RoofPart => rows(X, p, q, 5.5, 8.95, n, 3.15, 3.45, 0.12, STONE, 0.33), stone = (X: Side, p: number, q: number, y0 = 4.1): RoofPart => { const [s0, s1] = on2(X, p, q); return band(X, s0, s1, y0, P.top + 0.1, 0.1, STONE, { surface: 'panel', mortar: JOINT }); };
  const fascia = (X: Side, p: number, q: number): RoofPart => K.on(X, p, q, 2.9, 4.1, 0.34, DARK), shop = (X: Side, p: number, q: number, n: number, sill = 0.12): RoofPart[] => { const [s0, s1] = on2(X, p, q); return [ribbon(X, s0, s1, sill, 2.9, n, FRAME, GLASS)]; }, pier = (X: Side, a: number, w = 0.45): RoofPart => K.on(X, a - w, a + w, 0, 2.95, 0.3, DARK);
  const sign = (X: Side, p: number, q: number, y: number, size: number, text: string, colour: string): RoofPart[] => letters(X.F, X.s((p + q) / 2), y, size, text, colour, 0.36, Math.abs(q - p) - 0.6), plate = (X: Side, p: number, q: number, colour: string, y0 = 3.05, y1 = 3.95): RoofPart[] => patch(X.F, [[...on2(X, p, q), y0, y1]], colour, 0.35);
  const groups: [number, number, number][] = [[66.6, 59.6, 5], [58.1, 50.8, 5], [49.2, 41.9, 5], [40.3, 33, 5], [31.4, 24.1, 5], [22.8, 20.7, 2]], office: [number, number, number][] = [[99.4, 96, 3], [94.9, 89.8, 4], [88.65, 83.7, 4], [82.6, 77.4, 4]];
  return [
    ...[N, S].flatMap((X) => [stone(X, B.a0, 68), stone(X, 76.5, O.a1), ...groups.map(([p, q, n]) => slot(X, p, q, n)), ...office.map(([p, q, n]) => slot(X, p, q, n)), band(X, 0, len(X), P.top - 0.12, P.top + 0.16, 0.2, STONE)]), stone(E, P.b0, P.b1), ...range(4).map((i) => { const b = P.b0 + 0.75 + i * 6.35; return slot(E, b, b + 5, 4); }), band(E, 0, len(E), P.top - 0.12, P.top + 0.16, 0.2, STONE),
    K.on(N, B.a0, O.a1, 0, 2.95, 0.05, DARK), K.on(E, P.b0, P.b1, 0, 2.95, 0.05, DARK), K.on(S, 95.8, O.a1, 0, 2.95, 0.05, DARK),
    K.on(N, 68, 76.5, 3.5, 9.7, 0.16, NAVY), K.on(N, 68, 76.5, 9.7, P.top + 0.1, 0.1, STONE), K.on(S, 68, 76.5, 4.1, P.top + 0.1, 0.1, STONE),
    fascia(N, 76.6, O.a1), ...shop(N, 95, 89.9, 4), ...shop(N, 88.6, 83.8, 4), K.on(N, 76.6, 82.6, 0, 2.95, 0.12, DARK), ...[100.2, 95.6, 89.2, 83.2, 77].map((a) => pier(N, a)), ...sign(N, 83.6, 95, 3.2, 0.62, 'SHOPPERS DRUG CART', PALE), ...doors(N, N.s(99), N.s(96.2)),
    ...shop(N, 76, 68.4, 7), K.on(N, 68, 76.5, 2.9, 3.5, 0.3, DARK), ...doors(N, N.s(73.6), N.s(71)), ...numerals(N.F, N.s(75.4), 3.02, 0.36, '77', PALE, 0.33),
    fascia(N, B.a0, 68), ...[67.3, 58.6, 50.2, 41.4, 32.6, 24.2, 21].map((a) => pier(N, a)), ...shop(N, 66.6, 59.2, 5, 0.5), ...sign(N, 59.4, 66.4, 3.25, 0.5, 'ROOT CAUSE DENTAL', PALE), ...shop(N, 58, 50.8, 5), ...plate(N, 50.9, 57.9, '#2b4a86'), ...sign(N, 51, 57.8, 3.25, 0.5, 'CANADIAN POSE', PALE),
    K.on(N, 41.9, 49.7, 0, 2.9, 0.06, '#1b1d20'), K.on(N, 42.2, 49.4, 2.55, 2.8, 0.36, '#c3a233'), ...sign(N, 42.2, 49.4, 3.25, 0.5, 'PARKING', PALE), ...plate(N, 42.4, 43.4, '#2f7a45'), ...sign(N, 42.2, 43.6, 3.22, 0.52, 'P', PALE),
    ...shop(N, 40.8, 37.2, 3), ...shop(N, 36.7, 33.2, 3), ...plate(N, 37, 40.7, '#8e2f2c'), ...sign(N, 37, 40.7, 3.25, 0.46, 'ROLL MODEL', PALE), ...sign(N, 33.2, 36.8, 3.25, 0.46, 'BREW HAHA', '#d8c39a'), ...shop(N, 32, 24.8, 5), ...sign(N, 25, 31.8, 3.25, 0.5, 'PRESS PLAY CLEANERS', PALE), ...shop(N, 23.6, 21.6, 2), ...sign(N, 20.7, 24, 3.27, 0.42, 'CELL OUT', PALE),
    ...([[64.4, 63.3], [54.2, 53.1], [38.6, 37.6], [34.6, 33.6], [28.4, 27.3]] as const).flatMap(([p, q]) => [K.on(N, q, p, 0.02, 2.5, 0.2, FRAME), K.on(N, q + 0.12, p - 0.12, 0.14, 2.38, 0.215, LIT)]),
    K.on(E, P.b0, 26, 2.9, 4.1, 0.34, DARK), ...range(3).flatMap((i) => shop(E, P.b0 + 1 + i * 6.4, P.b0 + 6 + i * 6.4, 4)), ...range(4).map((i) => pier(E, P.b0 + 0.5 + i * 6.4)), ...sign(E, 8, 18, 3.2, 0.62, 'SHOPPERS DRUG CART', PALE),
    K.on(E, 25.6, P.b1, 2.9, 5.7, 0.4, DARK), slab(O.a1, 25.8, O.a1 + 1.8, P.b1, 2.75, 3.0, WOOD), slab(O.a1, 25.8, O.a1 + 1.85, P.b1, 3.0, 3.3, DARK), ribbon(E, ...on2(E, 25.8, 30.6), 0.1, 2.75, 4, FRAME, GLASS), ...doors(E, E.s(29.6), E.s(27.2)),
    ...numerals(E.F, E.s(28.3) - 1.1, 4.1, 0.95, '7', PALE, 0.43), ...letters(E.F, E.s(28.3) + 0.5, 4.1, 0.95, '00', PALE, 0.43, 1.6),
    K.on(S, B.a0, 31.6, 0, P.top, 0.14, NAVY), ...garage(S, 22.9, 31), K.on(S, 31.6, 96, 3.6, 4.5, 0.3, DARK), ...[32, 40.5, 49.3, 58.1, 67, 76.5, 82.9, 89.2, 95.4].map((a) => K.on(S, a - 0.4, a + 0.4, 0, 3.65, 0.26, DARK)), K.on(S, 31.6, 95.8, 0, 0.7, 0.18, STONE),
    ...([[32.5, 40, 5], [41, 48.8, 5], [49.8, 57.6, 5], [58.6, 66.5, 5], [77, 82.4, 4], [83.4, 88.7, 4], [89.7, 94.9, 4]] as const).map(([p, q, n]) => ribbon(S, ...on2(S, p, q), 0.7, 3.6, n, FRAME, GLASS)), K.on(S, 67.4, 76.1, 0.7, 3.6, 0.12, STONE), ...doors(S, S.s(96.4), S.s(99.6)), K.on(S, 95.8, O.a1, 2.9, 5.7, 0.4, DARK),
  ];
}
export const partsLucliff = (): RoofPart[] => [...west(), ...slabs(), ...offices(), ...street()];
