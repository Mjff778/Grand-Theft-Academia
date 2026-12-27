import type { RoofPart } from '../../appearance/profile.ts';
import { bar, disc, houseKit, letters, painted, range, type P3, type Pt, type Side } from './baldwin-north-pieces.ts';
import { len, sheet } from './elm-street-pieces.ts';
import { panes, patch, type Box, type Light } from './shop-walls.ts';
import { bush, flatRoof, plant, spot } from './yonge-isabella-pieces.ts';
import { N555, NO_555 } from './yonge-maitland-plan.ts';
import { glassDoor, shopfront } from './yonge-wellesley-pieces.ts';

export const CONC = '#9c968b', ROOF_555 = '#8a857b';
const PIER = '#928d82', GROOVE = '#6f695e', MULLION = '#4b463f', GLASS = '#454d52', GRANITE = '#474a4e', INK = '#2a2c2f', RED = '#a8262d', WHITE = '#cdccc7', STEEL = '#8d9091', SHOP = '#4a4b47', PALE = '#7d8181', SKIN = '#96725a', SOFFIT = '#93a6c0';
const K = houseKit(NO_555, { brick: CONC, mortar: GROOVE, frame: MULLION, sill: false, surface: 'panel' }), { slab, hull } = K, T = N555, R = T.crown, Y = T.terrace;

function crate(X: Side, from = 0): RoofPart[] {
  const l = len(X), w = l / 5, y0 = T.sill + from * T.floor, y1 = T.sill + T.rows * T.floor, foot = from ? y0 - 2.1 : 0;
  return [
    sheet(X, 0, l, y0, y1, { w: w / 6 - 0.1, h: 1.6, every: w / 6, floor: T.floor, sill: 0.03, start: w / 12, out: 0.03 }, MULLION),
    ...range(6).map((i) => { const s = i * w; return bar(X.F, i ? s - 0.4 : -T.out, i < 5 ? s + 0.4 : l + T.out, foot, T.head, T.out, PIER, 0); }),
    ...range(T.rows - from).flatMap((i) => { const y = y0 + i * T.floor; return [bar(X.F, 0, l, y - 0.4, y, 0.42, CONC, 0), bar(X.F, 0, l, y - 2.08, y - 0.5, 0.34, CONC, 0), bar(X.F, 0, l, y - 0.5, y - 0.4, 0.26, GROOVE, 0)]; }), bar(X.F, 0, l, y1 - 2.08, T.head, 0.42, CONC, 0),
  ];
}
const rainbow = (X: Side, s0: number, s1: number, y0: number, y1: number, colours: readonly string[], out: number): RoofPart[] => colours.flatMap((c, i) => { const w = (s1 - s0) / colours.length; return patch(X.F, [[s0 + i * w, s0 + (i + 1) * w, y0, y1]], c, out); });
const bright = (X: Side, c: number, y: number, k = 1): RoofPart[] => [...letters(X.F, c, y + 0.62 * k, 0.4 * k, 'LOOK ON THE', WHITE, 0.09, 3.3 * k, 0.16), ...letters(X.F, c - 0.1, y, 0.4 * k, 'BRIGHT SIDE', WHITE, 0.09, 3.2 * k, 0.16)];
const posts = (X: Side, s0: number, s1: number, y0: number, y1: number, n: number, colour = MULLION): RoofPart[] => patch(X.F, [...range(n + 1).map((i): Box => { const s = s0 + ((s1 - s0) * i) / n; return [s - 0.04, s + 0.04, y0, y1]; }), [s0, s1, y0 - 0.05, y0 + 0.05], [s0, s1, y1 - 0.06, y1 + 0.02]], colour, 0.1);
const bank = (X: Side, s0: number, s1: number): RoofPart[] => [bar(X.F, s0, s1, 5.95, 7.12, 0.64, RED, 0.3), ...letters(X.F, (s0 + s1) / 2, 6.2, 0.62, 'SCOTCH BANK', WHITE, 0.655, 5.4, 0.2)];
const dado = (X: Side, s: number, y: number): RoofPart => bar(X.F, s - 0.43, s + 0.43, 0, y, T.out + 0.03, '#35373a', 0);
const lamp = (X: Side, s: number, y: number): RoofPart => bar(X.F, s - 0.07, s + 0.07, y, y + 0.42, T.out + 0.14, '#77797a', T.out);

function west(): RoofPart[] {
  const X = K.west(T.a0, T.b0, T.b1), F = X.F, w = len(X) / 5, at = (i: number): [number, number] => [i * w + 0.42, (i + 1) * w - 0.42], y = Y.y, [p0, p1] = at(0), [q0, q1] = at(1), [r0, r1] = at(2), [t0, t1] = at(3), [u0, u1] = at(4);
  const sun = (q0 + q1) / 2;
  return [
    bar(F, 0, len(X), 0, 5.95, 0.02, '#5d5a54', 0), ...[1, 2, 3, 4].map((i) => dado(X, i * w, 3.4)), ...[1, 2, 3, 4].map((i) => lamp(X, i * w, 3.75)), ...bank(X, -0.55, 2 * w + 0.35),
    ...rainbow(X, p0, p1, 3.45, 5.3, ['#6f5a96', '#6a63a3', '#5a78ad', '#4c8bb0', '#4a96a3', '#4e9b86', '#5c9b66', '#6f9b58'], 0.05), ...bright(X, (p0 + p1) / 2 - 0.2, 4.0), ...posts(X, p0, p1, 3.45, 5.3, 4), ...shopfront(F, p0, p1, [y + 0.05, 3.4], 5, { frame: MULLION, glass: SHOP }), ...patch(F, [[p1 - 1.9, p1 - 0.1, y + 0.1, 3.3]], PALE, 0.12), ...spot(F, p0 + 1.7, 2.35, 0.16, RED, 0.13), ...spot(F, p0 + 1.7, 1.95, 0.13, '#c5a64c', 0.13),
    ...patch(F, [[q0, q1, 4.55, 5.3]], '#8b8a8a', 0.05), ...patch(F, [[q0, q1, 3.95, 4.55]], '#b08a68', 0.05), ...patch(F, [[q0, q1, 3.45, 3.95]], '#77482f', 0.05), ...spot(F, sun, 4.25, 0.42, '#d9b078', 0.06, 12), ...painted(F, [disc(sun - 0.72, 4.62, 0.52, 10), disc(sun + 0.72, 4.62, 0.52, 10), [[sun - 2.3, 3.45], [sun - 0.35, 3.45], [sun - 0.55, 4.2], [sun - 1.4, 4.4]], [[sun + 0.35, 3.45], [sun + 2.3, 3.45], [sun + 1.4, 4.4], [sun + 0.55, 4.2]]] as Pt[][], '#33251f', 0.07), ...posts(X, q0, q1, 3.45, 5.3, 4),
    bar(F, q0, q1, y, 3.4, 0.06, '#85796a'), ...range(3).flatMap((i) => { const s = q0 + 1.15 + i * 1.75; return [bar(F, s - 0.5, s + 0.5, 1.95, 3.0, 0.16, '#a2a5a5'), ...patch(F, [[s - 0.36, s + 0.36, 2.4, 2.86]], '#3f5360', 0.17), ...patch(F, [[s - 0.36, s + 0.36, 2.12, 2.2]], INK, 0.17)]; }),
    ...shopfront(F, r0, r1, [y + 0.05, 5.6], 5, { frame: MULLION, glass: '#3a3d3c', rail: 3.5 }), bar(F, r0 + 1.55, r1 - 1.35, y, 3.75, 0.3, '#807d77'), ...patch(F, [[r0 + 2.05, r1 - 1.85, y, 3.2]], INK, 0.31), ...glassDoor(F, (r0 + r1) / 2 + 0.1, 1.5, 3.05, STEEL, '#4d5553', 0.32, y + 0.02),
    ...(() => { const a0 = T.a0 - T.out, a1 = 4.7, b0 = T.b0 + 2 * w - 0.1, b1 = T.b0 + 3 * w + 0.1, n = 5, edge = (i: number, a: number, yy: number): P3 => [a, b0 + ((b1 - b0) * i) / n, yy]; return [
      hull('#8b9391', edge(0, a0, 6.55), edge(n, a0, 6.55), edge(0, a1 + 0.35, 5.25), edge(n, a1 + 0.35, 5.25), edge(0, a0, 6.47), edge(n, a0, 6.47), edge(0, a1 + 0.35, 5.17), edge(n, a1 + 0.35, 5.17)),
      hull(SOFFIT, edge(0, a1 + 0.35, 5.2), edge(n, a1 + 0.35, 5.2), edge(0, a1, 4.85), edge(n, a1, 4.85), edge(0, a1 + 0.1, 4.8), edge(n, a1 + 0.1, 4.8)),
      ...range(n + 1).map((i) => { const b = b0 + ((b1 - b0) * i) / n; return hull('#77706a', ...[b - 0.05, b + 0.05].flatMap((v): P3[] => [[a0, v, 6.72], [a0, v, 6.55], [a1 + 0.3, v, 5.3], [a1 + 0.3, v, 5.45]])); }), slab(a1 - 0.02, b0 - 0.05, a1 + 0.12, b1 + 0.05, 4.72, 4.86, '#77706a'), slab(a1 + 0.28, b0 - 0.05, a1 + 0.42, b1 + 0.05, 5.2, 5.36, '#77706a'),
    ]; })(),
    ...([[3 * w - 0.35, 4 * w - 0.25], [4 * w + 0.25, 5 * w + 0.3]] as const).map(([s0, s1]) => bar(F, s0, s1, 5.85, 7.08, 0.62, RED, 0.3)), ...letters(F, t0 + 2.0, 6.15, 0.6, 'TIM HORIZONS', WHITE, 0.635, 4.4, 0.18), ...letters(F, u1 - 1.55, 6.2, 0.3, 'COFFEE HOUSE', WHITE, 0.635, 2.7, 0.18),
    ...shopfront(F, t0, t1, [y + 0.05, 5.75], 5, { frame: '#5a4a40', glass: SHOP, rail: 3.5 }), ...shopfront(F, u0, u1, [y + 0.35, 5.75], 5, { frame: '#5a4a40', glass: SHOP, rail: 3.5, stall: '#5a4a40' }), ...patch(F, [[t0 + 0.05, t0 + 2.3, 4.55, 5.7], [t1 - 1.5, t1 - 0.05, 4.55, 5.7], [u0 + 0.05, u1 - 0.05, 4.55, 5.7]], RED, 0.14), ...glassDoor(F, t0 + 2.9, 1.15, 3.4, '#5a4a40', '#5b5a52', 0.13, y + 0.02), ...patch(F, [[t0 + 0.25, t0 + 1.0, 1.7, 3.1]], '#b9b3a6', 0.13), ...patch(F, [[t0 + 0.3, t0 + 0.95, 2.5, 3.0]], RED, 0.14), ...spot(F, u0 + 1.75, 2.45, 0.36, WHITE, 0.14, 12), ...spot(F, u0 + 4.9, 2.6, 0.36, WHITE, 0.14, 12), ...[u0 + 1.75, u0 + 4.9].flatMap((s, i) => patch(F, [[s - 0.24, s + 0.24, 2.38 + i * 0.15, 2.52 + i * 0.15]], RED, 0.15)),
  ];
}
function terrace(): RoofPart[] {
  const S = T.steps, Q = T.small, g = (a0: number, b0: number, a1: number, b1: number, h: number): RoofPart => slab(a0, b0, a1, b1, 0, h, GRANITE), h = Y.rail, cap = (a0: number, b0: number, a1: number, b1: number): RoofPart => slab(a0 - 0.02, b0 - 0.02, a1 + 0.02, b1 + 0.02, h, h + 0.05, '#5b5e62');
  const steps = (b0: number, b1: number): RoofPart[] => range(4).map((i) => slab(S.a1 - (i + 1) * 0.24, b0 + 0.24, S.a1 + 0.05, b1 - 0.24, 0, Y.y * (4 - i) / 5, i % 2 ? '#74777a' : '#7b7e81'));
  const wall = (b0: number, b1: number): RoofPart[] => { const e = Y.a0 - 0.2, X = K.west(e, b0, b1), l = b1 - b0; return [g(e, b0, Y.a0 + 0.2, b1, h), cap(e, b0, Y.a0 + 0.2, b1), ...patch(X.F, range(Math.floor(l / 1.05)).map((i): Box => [1.05 * (i + 1) - 0.012, 1.05 * (i + 1) + 0.012, 0.03, h - 0.02]).filter(([s]) => s < l - 0.2), '#33363a', 0.012)]; };
  const block = (b: number, w = 0.5): RoofPart[] => [g(Y.a0 - 0.24, b - w / 2, Y.a0 + 0.5, b + w / 2, h + 0.35), slab(Y.a0 + 0.05, b - 0.16, Y.a0 + 0.4, b + 0.16, h + 0.35, h + 0.47, '#a9b3c6')];
  const rail = (b: number): RoofPart[] => K.fence([[S.a1 - 1.0, b, 0.05], [S.a1 + 0.05, b, Y.y], [S.a1 + 0.5, b, Y.y]], 0.95, STEEL, { pitch: 5, foot: 0.5 });
  return [
    slab(Y.a0 + 0.1, Y.b0 - 0.02, T.a0, S.b0, 0, Y.y + 0.03, '#85827c'), slab(S.a1, S.b0, T.a0, S.b1, 0, Y.y + 0.03, '#85827c'), slab(Y.a0 + 0.1, S.b1, T.a0, Q.b0, 0, Y.y + 0.03, '#85827c'), slab(Q.a1, Q.b0, T.a0, Q.b1, 0, Y.y + 0.03, '#85827c'), slab(Y.a0 + 0.1, Q.b1, T.a0, Y.b1, 0, Y.y + 0.03, '#85827c'),
    ...wall(Y.b0, S.b0), ...wall(S.b1, Q.b0), ...wall(Q.b1, Y.b1), ...[S.b0, S.b1 - 0.25, Q.b0, Q.b1 - 0.25].flatMap((b, i) => { const k = i % 2 ? 0 : 0.12, p = b + (i % 2 ? -0.12 : 0); return [g(Y.a0 - 0.2, p, S.a1, b + 0.25 + k, h), cap(Y.a0 - 0.2, p, S.a1, b + 0.25 + k)]; }), g(Y.a0 - 0.2, Y.b0 - 0.2, T.a0 - T.out, Y.b0 + 0.25, h), cap(Y.a0 - 0.2, Y.b0 - 0.2, T.a0 - T.out, Y.b0 + 0.25),
    ...steps(S.b0, S.b1), ...steps(Q.b0, Q.b1), ...[-57.8, S.b0 + 0.05, S.b1 - 0.05, -39.6, -33.4].flatMap((b) => block(b)), ...rail(-51.6), ...rail(Q.b0 + 0.35),
    slab(3.0, -63.25, 3.55, -61.95, Y.y, 3.75, RED), ...(() => { const X = K.west(3.0, -63.25, -61.95); return [...spot(X.F, 0.62, 2.75, 0.36, WHITE, 0.012, 12), ...spot(X.F, 0.62, 2.75, 0.2, RED, 0.02, 10), ...letters(X.F, 0.65, 1.75, 0.22, 'BANK', WHITE, 0.012, 0.8)]; })(),
  ];
}
function north(): RoofPart[] {
  const X = K.back(T.a0, T.a1, T.b0), F = X.F, w = len(X) / 5, bay = (i: number): [number, number] => [(4 - i) * w + 0.42, (5 - i) * w - 0.42], y = 1.0;
  const lattice = (i: number): RoofPart[] => { const [s0, s1] = bay(i), n = 14, d = (s1 - s0) / n; return [bar(F, s0, s1, 0, 0.62, 0.2, '#5c5650', 0), ...painted(F, range(n).flatMap((k): Pt[][] => [[[s0 + k * d, 0.66], [s0 + k * d + 0.04, 0.66], [s0 + (k + 1) * d, 0.96], [s0 + (k + 1) * d - 0.04, 0.96]], [[s0 + (k + 1) * d - 0.04, 0.66], [s0 + (k + 1) * d, 0.66], [s0 + k * d + 0.04, 0.96], [s0 + k * d, 0.96]]]), STEEL, 0.2), ...patch(F, [[s0, s1, 0.95, 0.99], [s0, s1, 0.63, 0.67]], STEEL, 0.205)]; };
  const [a0, a1] = bay(0), [b0, b1] = bay(1), [c0, c1] = bay(2), [d0, d1] = bay(3), [e0, e1] = bay(4), face = (s: number, yy: number, r: number, skin: string, coat: string, hair: string): RoofPart[] => [...painted(F, [[[s - r * 2, y], [s + r * 2, y], [s + r * 1.5, yy - r * 0.9], [s - r * 1.5, yy - r * 0.9]]], coat, 0.06), ...spot(F, s, yy + r * 0.45, r * 1.05, hair, 0.065, 10), ...spot(F, s, yy, r * 0.88, skin, 0.07, 10)];
  return [
    bar(F, 0, len(X), 0, 5.95, 0.02, '#77706a', 0), ...range(5).flatMap((i) => dado(X, i * w, i < 3 ? 1.0 : 3.4)).slice(1), ...range(4).map((i) => lamp(X, (i + 1) * w, 3.75)), ...bank(X, 3 * w - 0.35, 5 * w + 0.55), ...range(5).flatMap(lattice),
    ...rainbow(X, a0, a1, 3.4, 5.3, ['#a5463f', '#ac5a4c', '#98527c', '#6f5a96', '#5a78ad', '#4a96a3', '#5c9b66', '#6f9b58'], 0.05), ...bright(X, (a0 + a1) / 2 - 0.2, 4.0), ...posts(X, a0, a1, 3.4, 5.3, 4), ...shopfront(F, a0, a1, [y, 3.35], 4, { frame: MULLION, glass: SHOP }),
    ...rainbow(X, b0, b1, 3.4, 5.3, ['#b98a66', '#b3705a', '#ad5b50', '#a84c55', '#a04a70', '#8c4a86'], 0.05), ...letters(F, (b0 + b1) / 2 - 0.6, 4.75, 0.2, 'PROUD OF EVERY NEIGHBOUR', WHITE, 0.06, 4.2), ...posts(X, b0, b1, 3.4, 5.3, 4), ...shopfront(F, b0, b1, [y, 3.35], 4, { frame: MULLION, glass: PALE }),
    ...patch(F, [[c0, c1, y, 5.3]], '#98a4aa', 0.05), ...face(c0 + 1.45, 3.9, 0.85, SKIN, '#5d4a88', '#2c2522'), ...face(c1 - 1.5, 2.9, 0.62, '#a5806a', '#6b6a55', '#2c2522'), ...patch(F, [[c1 - 1.0, c1 - 0.1, y, 1.9]], RED, 0.075), ...posts(X, c0, c1, y, 5.3, 4),
    ...patch(F, [[d0, d1, y, 5.3]], '#a7aeb0', 0.05), ...painted(F, [[[d0, y], [d0 + 2.4, y], [d0 + 1.4, 3.4], [d0, 4.4]], [[d0 + 2.4, y], [d0 + 3.6, y], [d0 + 2.6, 3.0], [d0 + 1.6, 3.2]]] as Pt[][], '#b5963f', 0.055), ...face(d0 + 2.6, 3.4, 0.72, SKIN, '#4d7a5c', '#a24a3a'), ...face(d1 - 1.3, 4.0, 0.6, '#b0907a', '#8f4038', '#b99a3c'), ...posts(X, d0, d1, y, 5.3, 4),
    ...rainbow(X, e0, e1, y, 5.3, ['#6f9b58', '#8f9b4c', '#b39a45', '#b5773f', '#ab5538', '#a43c3a', '#9c3a55', '#8c4a86'], 0.05), ...bright(X, (e0 + e1) / 2 + 0.3, 2.3), ...posts(X, e0, e1, y, 5.3, 4),
  ];
}
function top(): RoofPart[] {
  const w = (T.b1 - T.b0) / 5, b0 = T.b0 + w, b1 = T.b0 + 4 * w, mid = (b0 + b1) / 2, half = (b1 - b0) / 2, y = (b: number): number => 40.5 + 1.9 * (1 - ((b - mid) / half) ** 2), n = 8, a0 = T.a0 - T.out, X = K.west(R.a0, R.b0, R.b1), sides = [K.back(R.a0, R.a1, R.b0), K.front(R.a0, R.a1, R.b1), K.east(R.a1, R.b0, R.b1)];
  return [
    ...flatRoof(K, [T.a0, T.b0, T.a1, T.b1], T.top, ROOF_555, PIER, 'nesw', T.head - T.top, 0.4), ...range(n).map((i) => { const p = b0 - 0.4 + ((b1 - b0 + 0.8) * i) / n, q = b0 - 0.4 + ((b1 - b0 + 0.8) * (i + 1)) / n, u = y(Math.max(b0, p)), v = y(Math.min(b1, q)); return hull(CONC, ...[a0, R.a0 + 0.3].flatMap((a): P3[] => [[a, p, u - 0.75], [a, p, u], [a, q, v - 0.75], [a, q, v]])); }),
    ...range(4).map((i) => slab(a0, b0 + i * w - 0.4, a0 + 0.9, b0 + i * w + 0.4, T.head - 0.1, y(b0 + i * w) - 0.3, PIER)), panes(X.F, [[X.s(mid), b1 - b0 - 0.8, T.head + 0.5, 40.0]], MULLION, GLASS, range(12).map(() => 1), 0.05),
    ...sides.flatMap((Z) => [bar(Z.F, 0, len(Z), R.top - 0.25, R.top + 0.35, 0.1, CONC), ...patch(Z.F, range(Math.floor(len(Z) / 5)).map((i): Box => [(i + 1) * 5 - 0.03, (i + 1) * 5 + 0.03, T.top, R.top - 0.25]), GROOVE, 0.012)]), ...flatRoof(K, [R.a0, R.b0, R.a1, R.b1], R.top, ROOF_555, CONC, 'nesw', 0.35, 0.3),
    ...([[14, -55, 3, 3.4, 1.3], [21, -56, 4.4, 2.6, 1.0], [30, -54, 3.6, 5, 1.2], [16, -45, 2.2, 2.2, 0.9], [25, -46, 5.2, 3, 1.5], [31, -40, 4, 2.4, 1.2], [20, -40, 2, 1.6, 0.8]] as const).flatMap(([a, b, p, q, h]) => plant(K, a, b, p, q, R.top, h)),
    ...range(7).flatMap((i) => bush(K, 14 + i * 3.4, -63.2 + (i % 2) * 0.5, 0.85 + (i % 3) * 0.2, 1.3 + (i % 3) * 0.5, i + 3, undefined, T.top)),
  ];
}
function lane(): RoofPart[] {
  const X = K.east(T.a1, T.b0, T.b1), F = X.F, w = len(X) / 5;
  return [...crate(X), K.course([[T.a1, T.b1], [T.a1, T.b0]], 0, 5.1, 0.12, '#77655a', 'brick', '#8c8279', { closed: false }), ...range(3).flatMap((i) => shopfront(F, (4 - i) * w + 0.6, (5 - i) * w - 0.6, [1.0, 4.6], 4, { frame: MULLION, glass: SHOP, out: 0.16 })), bar(F, 0.6, w - 0.6, 0.05, 3.6, 0.16, '#5d6064'), ...patch(F, range(8).map((i): Box => [0.6, w - 0.6, 0.45 + i * 0.4, 0.48 + i * 0.4]), '#4c4f53', 0.17), ...glassDoor(F, w * 1.5, 1.0, 2.3, '#5d6064', '#44474a', 0.16)];
}
export const parts555 = (): RoofPart[] => [...crate(K.west(T.a0, T.b0, T.b1)), ...crate(K.back(T.a0, T.a1, T.b0)), ...crate(K.front(T.a0, T.a1, T.b1), 2), ...lane(), ...west(), ...terrace(), ...north(), ...top()];
export const FRONT_555 = K.ab(T.a0, -45);
