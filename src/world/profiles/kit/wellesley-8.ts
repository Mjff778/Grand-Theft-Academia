import type { RoofPart } from '../../appearance/profile.ts';
import { bar, houseKit, range, type P3, type Side } from './baldwin-north-pieces.ts';
import { band, len, sheet } from './elm-street-pieces.ts';
import { flatRoof, plant, spot } from './yonge-isabella-pieces.ts';
import { letters, panes, patch, type Box, type Light } from './shop-walls.ts';
import { number } from './spadina-bloor-signs.ts';
import { bars, glassDoor, shopfront } from './yonge-wellesley-pieces.ts';
import { N8 as H, NO_8 } from './yonge-wellesley-plan.ts';

export const BEIGE_8 = '#9a958a';
const JOINT = '#837e72', GRANITE = '#85756a', FOOT = '#6d483d', BASE = '#26272a', SLAB = '#bcbdba', BOARD = '#b4b6b8', FRAME = '#8f9396', BLUE = '#46617c', GLASS = '#5d625f', DARK = '#3a434d', WHITE = '#cfcfca', UNDER = '#7f879c';
const K = houseKit(NO_8, { brick: BEIGE_8, mortar: JOINT, frame: FRAME, sill: false }), { slab, hull } = K, T = H.tower;
const W = K.west(T.a0, T.b0, H.south), S = K.front(T.a0, T.a1, H.south), E = K.east(T.a1, T.b0, H.south), N = K.back(T.a0, T.a1, T.b0);

const WEST = [[47.75, 49.1, 0], [50.3, 52.5, 1], [52.75, 54.4, 0], [56.3, 58.2, 1], [59.1, 60.8, 0], [61.0, 62.7, 0], [66.4, 68.9, 1], [69.1, 71.3, 1], [72.9, 74.45, 0]] as const;
const SOUTH = [[4.15, 6.4, 0], [6.6, 9.2, 0], [10.9, 12.8, 1], [13.7, 16.4, 0], [17.2, 18.9, 1], [21.7, 24.2, 1], [24.7, 26.4, 0], [28.3, 30.1, 1], [30.3, 33.1, 0]] as const;
const NORTH = [[4.15, 6.0, 0], [8, 10.2, 1], [12, 14, 0], [16.4, 18.6, 1], [20.6, 22.6, 0], [25, 27.2, 1], [30.4, 34.4, 0]] as const, EAST = [[49, 51, 1], [54, 56.2, 0], [59.4, 61.4, 1], [64.6, 66.8, 0], [70, 74.4, 0]] as const;
type Openings = readonly (readonly [number, number, number])[];
const span = (X: Side, p: number, q: number): [number, number] => { const s = X.s(p), t = X.s(q); return s < t ? [s, t] : [t, s]; };

function side(X: Side, list: Openings, near: boolean): RoofPart[] {
  const top = T.top, drawn = near ? 4 : 0, y0 = H.first + drawn * H.floor;
  return [
    ...(near ? [panes(X.F, list.flatMap(([p, q]) => { const [s0, s1] = span(X, p, q); return range(drawn).map((k): Light => [(s0 + s1) / 2, s1 - s0, H.first + k * H.floor + 0.42, H.first + k * H.floor + 3.0]); }), FRAME, BLUE, [1, 1], 0.03)] : []),
    ...(near ? patch(X.F, list.flatMap(([p, q]) => { const [s0, s1] = span(X, p, q); return range(drawn).map((k): Box => [s0, s1, H.first + k * H.floor + 1.0, H.first + k * H.floor + 1.07]); }), FRAME, 0.13) : []),
    ...(near ? list.filter((o) => o[2]).flatMap(([p, q]) => { const [s0, s1] = span(X, p, q); return range(drawn).flatMap((k) => bars(X.F, s0, s1, H.first + k * H.floor + 0.45, H.first + k * H.floor + 1.4, 0.24, '#a5a89f', 0.15, 0.025)); }) : []),
    ...list.map(([p, q]) => { const [s0, s1] = span(X, p, q); return sheet(X, s0, s1, y0, top - 0.2, { w: s1 - s0 - 0.12, h: 2.55, every: s1 - s0, floor: H.floor, sill: 0.42 }, FRAME); }),
    ...range(10).map((k) => band(X, 0, len(X), H.first + k * H.floor - 0.5, H.first + k * H.floor + 0.3, 0.16, BEIGE_8, { closed: false })),
    ...patch(X.F, list.filter((o) => o[2]).flatMap(([p, q]) => { const [, s1] = span(X, p, q); return range(9).map((k): Box => [s1 + 0.3, s1 + 0.62, H.first + k * H.floor + 0.7, H.first + k * H.floor + 2.7]); }), '#6d6a60', 0.02),
  ];
}
function top(): RoofPart[] {
  const Q = H.strip, C = H.core, w = K.west(Q.a0, Q.b0, H.south), s = K.front(Q.a0, T.a1 - 0.4, H.south), n = K.back(Q.a0, T.a1 - 0.4, Q.b0), cw = K.west(C.a0, C.b0, Q.b0), cn = K.back(C.a0, C.a1, C.b0);
  return [
    ...[w, s].map((X) => sheet(X, 0.3, len(X) - 0.3, T.top + 0.3, Q.top - 0.9, { w: 2.3, h: 1.9, every: 2.9, floor: 3, sill: 0.15 }, BEIGE_8)), ...[w, s, n].map((X) => band(X, 0, len(X), Q.top - 0.7, Q.top + 0.35, 0.18, BEIGE_8)), ...[cw, cn].map((X) => band(X, 0, len(X), C.top - 0.5, C.top + 0.3, 0.12, '#8d897e')),
    ...flatRoof(K, [T.a0, T.b0, T.a1, Q.b0], T.top, '#8b867b', BEIGE_8, 'nwe', 0.55), slab(Q.a0, Q.b0, T.a1 - 0.4, H.south, Q.top, Q.top + 0.08, '#8b867b'), slab(C.a0, C.b0, C.a1, Q.b0, C.top, C.top + 0.08, '#8b867b'), ...plant(K, 15, 56, 3.4, 2.4, C.top, 1.3), ...plant(K, 21, 61, 2.2, 2.0, C.top, 1.1), ...plant(K, 30, 57, 2.0, 1.6, T.top, 1.2),
  ];
}
function shops(): RoofPart[] {
  const F = K.west(H.front, H.north, H.south).F, G = K.front(H.front, T.a1, H.south).F, B = (b: number): number => b - H.north, A = (a: number): number => a - H.front, NN = K.back(H.front, H.link.a1, H.north), end = K.east(T.a1, 47.6, H.south);
  const pier = (X: typeof F, s: number, w = 0.72): RoofPart[] => [bar(X, s - w / 2, s + w / 2, 2.2, 5.75, 0.2, GRANITE), bar(X, s - w / 2, s + w / 2, 0, 2.2, 0.21, FOOT)];
  const board = (X: typeof F, s0: number, s1: number): RoofPart => bar(X, s0, s1, 4.02, 5.3, 0.14, BOARD);
  const glass = (X: typeof F, s0: number, s1: number, n: number): RoofPart[] => [...shopfront(X, s0, s1, [0.52, 3.98], n, { frame: '#9a9d9f', glass: GLASS, stall: BASE, rail: 2.95 })];
  const c = H.corner, door = K.front(H.front, c.a, c.b), inner = K.west(c.a, c.b, H.south), P = H.porch, hall = K.front(P.a0, P.a1, P.b0);
  const quarter = (r: number, y0: number, y1: number, colour: string): RoofPart => hull(colour, ...[y0, y1].flatMap((y): P3[] => [[c.a, c.b, y], ...range(7).map((i): P3 => { const t = (Math.PI / 2) * (i / 6); return [c.a - r * Math.cos(t), c.b + r * Math.sin(t), y]; })]));
  return [
    bar(F, 0, B(c.b), 5.3, 5.8, 0.06, GRANITE), bar(G, A(c.a), A(P.a0), 5.3, 5.8, 0.06, GRANITE), bar(G, A(P.a1), G.length, 5.3, 5.8, 0.06, GRANITE), slab(H.front - 0.4, H.north, T.a0 + 0.02, H.south + 0.4, 5.8, 6.4, SLAB), slab(T.a0, H.south - 0.05, T.a1 + 0.35, H.south + 0.4, 5.8, 6.4, SLAB), slab(H.front, H.north + 0.02, T.a0, H.south, 6.38, 6.46, '#55564f'), slab(T.a0, H.north + 0.02, H.link.a1, T.b0, 6.1, 6.2, '#55564f'),
    ...[50.5, 57.25, 63.65, 70.6].flatMap((b) => pier(F, B(b))), ...pier(F, 0.3, 0.6), ...[3.7, 10.45, 20.0, 26.9, 34.05].flatMap((a) => pier(G, A(a))),
    board(F, B(45.0), B(50.1)), ...letters(F, B(48.0), 4.42, 0.55, 'WIKI POKE', '#4f3380', 0.155, 3.3, 0.24), ...spot(F, B(45.85), 4.68, 0.42, '#4f3380', 0.155, 10), ...spot(F, B(45.85), 4.68, 0.26, BOARD, 0.165, 8), ...glass(F, B(45.0), B(47.2), 2), bar(F, B(47.2), B(50.1), 0, 4.0, 0.05, '#26282b'), ...glassDoor(F, B(48.15), 1.0, 2.75, FRAME, '#3b3e40', 0.08), ...shopfront(F, B(48.8), B(50.05), [0.15, 2.8], 1, { frame: FRAME, glass: GLASS, out: 0.07 }), ...patch(F, [[B(48.85), B(50.0), 2.95, 3.9]], '#b8862f', 0.08), ...patch(F, [[B(45.2), B(45.85), 0.7, 1.55]], '#8fa577', 0.13),
    board(F, B(50.95), B(56.8)), ...letters(F, B(54.4), 4.45, 0.46, 'THE HALAL PALS', '#a8272d', 0.155, 4.1, 0.24), ...spot(F, B(51.75), 4.66, 0.5, '#b8862f', 0.155, 12), ...spot(F, B(51.75), 4.66, 0.32, '#a8272d', 0.165, 8), ...glass(F, B(50.95), B(56.8), 2), ...patch(F, [[B(51.05), B(53.8), 3.0, 3.88], [B(53.95), B(56.7), 3.0, 3.88]], '#b98f2f', 0.13), ...patch(F, [[B(52.1), B(53.2), 1.9, 2.55], [B(54.5), B(55.6), 1.9, 2.55], [B(54.3), B(54.9), 0.8, 1.7]], '#98402f', 0.13), ...patch(F, range(6).map((i): Box => [B(51.4) + i * 0.95, B(51.9) + i * 0.95, 3.25, 3.6]), '#a5502c', 0.14),
    board(F, B(57.7), B(63.2)), ...letters(F, B(59.9), 4.78, 0.42, 'CANNA', '#55585c', 0.155, 1.9, 0.18), ...letters(F, B(60.7), 4.22, 0.42, 'CASITA', '#b03a34', 0.155, 2.0, 0.2), ...patch(F, range(5).map((i): Box => [B(62.0) + i * 0.16, B(62.09) + i * 0.16, 4.3, 4.95 - Math.abs(i - 2) * 0.14]), '#b03a34', 0.155), bar(F, B(57.7), B(58.9), 0, 4.0, 0.05, '#4a3230'), ...glassDoor(F, B(58.3), 0.95, 2.5, FRAME, '#6a3a35', 0.08), ...glass(F, B(58.95), B(63.2), 2), ...patch(F, [[B(60.7), B(63.0), 0.95, 2.5]], '#ad3a33', 0.13), ...letters(F, B(61.7), 1.95, 0.3, 'GOOD', WHITE, 0.14, 1.9), ...letters(F, B(61.9), 1.5, 0.3, 'PRICES', WHITE, 0.14, 1.9), ...letters(F, B(61.7), 1.12, 0.2, 'EVERY DAY', WHITE, 0.14, 1.9),
    board(F, B(64.1), B(70.15)), ...glass(F, B(64.1), B(70.15), 2), ...patch(F, [[B(67.9), B(69.8), 0.75, 1.35]], '#6d5b3c', 0.13), ...letters(F, B(68.85), 1.05, 0.2, 'CATERING', '#b9a878', 0.14, 1.7), ...patch(F, [[B(64.3), B(69.9), 1.42, 1.48]], '#8f6c48', 0.13),
    bar(F, B(71.0), F.length, 3.9, 5.8, 0.05, GRANITE), board(F, B(71.2), B(74.45)), bar(G, 0, A(0.75), 3.9, 5.8, 0.05, GRANITE), board(G, 0.12, A(0.7)), ...[F, G].flatMap((X, i) => { const s = i ? A(-0.8) : B(72.8); return [...letters(X, s, 4.85, 0.36, 'GOOD', BASE, 0.155, 1.7, 0.26), ...letters(X, s, 4.42, 0.36, 'BERTH', BASE, 0.155, 1.9, 0.26), ...letters(X, s, 4.16, 0.14, 'COFFEEHOUSE', BASE, 0.155, 1.5)]; }), slab(H.front + 0.02, c.b + 0.02, c.a - 0.02, H.south - 0.02, 3.82, 3.92, UNDER),
    quarter(2.6, 0, 0.17, '#8f8c84'), quarter(2.25, 0.17, 0.34, '#99958c'), quarter(1.9, 0.34, 0.5, '#a19d93'), ...glassDoor(door.F, 2.2, 1.05, 3.0, '#b3b5b5', '#4c4f4c', 0.05, 0.5), ...shopfront(door.F, 0.15, 1.6, [0.6, 3.8], 1, { frame: '#9a9d9f', glass: GLASS, out: 0.03 }), ...shopfront(inner.F, 0.7, 3.4, [0.6, 3.8], 2, { frame: '#9a9d9f', glass: GLASS, out: 0.03 }),
    bar(G, A(c.a), A(1.35), 0, 5.75, 0.2, GRANITE), ...glass(G, A(1.4), A(3.3), 1), board(G, A(1.4), A(3.3)), ...glass(G, A(4.15), A(9.95), 2), board(G, A(4.15), A(9.95)), ...patch(G, [[A(8.6), A(9.8), 0.8, 2.7]], '#a8393a', 0.13), ...patch(G, [[A(7.7), A(8.4), 0.8, 2.0]], '#8fa577', 0.13),
    ...shopfront(hall.F, 0.2, 1.9, [0.55, 4.3], 1, { frame: '#9a9d9f', glass: '#3d4447', out: 0.04, stall: BASE }), ...glassDoor(hall.F, 3.5, 1.1, 2.9, FRAME, '#3d4447', 0.05, 0.51), ...shopfront(hall.F, 4.3, 5.6, [0.6, 4.0], 1, { frame: FRAME, glass: '#3d4447', out: 0.04 }), slab(P.a0 + 2.1, P.b0, P.a1, P.b0 + 1.1, 0, 0.51, '#a19d93'), slab(P.a0 + 2.1, P.b0 + 1.0, P.a1, P.b0 + 1.45, 0, 0.34, '#99958c'), slab(P.a0 + 2.1, P.b0 + 1.4, P.a1, P.b0 + 1.85, 0, 0.17, '#8f8c84'), slab(P.a0 + 0.02, P.b0 + 0.02, P.a1 - 0.02, H.south, 4.6, 4.72, UNDER),
    hull(SLAB, [P.a0 - 0.1, H.south - 0.02, 5.8], [P.a1 + 0.1, H.south - 0.02, 5.8], [P.a0 + 1.1, H.south + 1.5, 5.8], [P.a1 + 0.1, H.south + 1.5, 5.8], [P.a0 - 0.1, H.south - 0.02, 4.62], [P.a1 + 0.1, H.south - 0.02, 4.62], [P.a0 + 1.1, H.south + 1.5, 5.45], [P.a1 + 0.1, H.south + 1.5, 5.45]), hull(UNDER, [P.a0 - 0.08, H.south, 4.6], [P.a1 + 0.08, H.south, 4.6], [P.a0 + 1.1, H.south + 1.48, 5.43], [P.a1 + 0.08, H.south + 1.48, 5.43], [P.a0 - 0.08, H.south, 4.63], [P.a1 + 0.08, H.south, 4.63], [P.a0 + 1.1, H.south + 1.48, 5.46], [P.a1 + 0.08, H.south + 1.48, 5.46]), slab(H.front - 0.38, H.north, T.a0, H.south + 0.38, 5.77, 5.81, UNDER), slab(T.a0, H.south, T.a1 + 0.3, H.south + 0.38, 5.77, 5.81, UNDER), bar(G, A(19.1), A(19.62), 0, 4.7, 0.06, '#77797b'), ...patch(G, [[A(19.15), A(19.58), 2.2, 3.0]], WHITE, 0.07), ...number(G, A(19.26), 2.45, 0.34, '8', BASE, 0.08),
    board(G, A(20.75), A(26.35)), ...letters(G, A(24.1), 4.6, 0.42, 'SMILE STUDIO', '#6d5a55', 0.155, 3.3, 0.15), ...letters(G, A(24.1), 4.24, 0.2, 'FAMILY DENTAL', '#6d5a55', 0.155, 2.4), ...spot(G, A(21.75), 4.66, 0.44, '#6d5a55', 0.155, 12), ...glass(G, A(20.75), A(23.5), 1), bar(G, A(23.5), A(26.35), 0, 4.0, 0.04, '#55585a'), ...glassDoor(G, A(25.7), 0.95, 3.3, '#6d8781', '#4c5655', 0.07, 0.6), ...shopfront(G, A(23.7), A(25.1), [1.0, 3.6], 1, { frame: FRAME, glass: GLASS, out: 0.05 }), ...bars(G, A(23.6), A(25.0), 0.1, 1.5, 0.14, '#1f2022', 0.13), ...range(3).map((i) => bar(G, A(25.1), A(26.3), i * 0.2, i * 0.2 + 0.2, 0.62 - i * 0.2, '#99958c')),
    board(G, A(27.5), A(33.7)), ...letters(G, A(30.6), 4.42, 0.55, 'VELVET NAILS', '#7e2f35', 0.155, 5.2, 0.2), ...glass(G, A(27.5), A(33.7), 2), ...patch(G, [[A(29.9), A(30.5), 0.7, 1.4], [A(31.0), A(32.2), 2.0, 3.3]], WHITE, 0.13), ...patch(G, [[A(20.6), A(26.4), 0, 0.5], [A(27.4), A(33.8), 0, 0.5]], '#8f8a7f', 0.17),
    ...patch(end.F, [[0.5, 5, 0.6, 3.4]], '#6f6a5e', 0.02), bar(end.F, 9, 11.4, 0.05, 2.9, 0.05, '#6b7074'), bar(end.F, 15, 16.1, 0.05, 2.2, 0.05, '#4f5356'), bar(end.F, 0, len(end), 5.8, 6.4, 0.12, SLAB), ...patch(NN.F, [[1, 2.2, 1, 3.2]], '#5a5d60', 0.02),
  ];
}
export const parts8 = (): RoofPart[] => [...side(W, WEST, true), ...side(S, SOUTH, true), ...side(N, NORTH, false), ...side(E, EAST, false), ...top(), ...shops()];
