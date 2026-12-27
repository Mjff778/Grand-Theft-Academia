import type { RoofPart } from '../../appearance/profile.ts';
import { bar, houseKit, range, type P3, type Side } from './baldwin-north-pieces.ts';
import { band, len, sheet } from './elm-street-pieces.ts';
import { flatRoof, plant } from './yonge-isabella-pieces.ts';
import { coat, letters, panes, patch, type Box, type Light } from './shop-walls.ts';
import { number } from './spadina-bloor-signs.ts';
import { glassDoor, shopfront } from './yonge-wellesley-pieces.ts';
import { N599 as H, NO_599 } from './yonge-wellesley-plan.ts';

export const STEEL = '#454953';
const BRICK = '#774b3e', SEAM = '#623d32', SILL = '#aaa79c', GREY = '#8f9294', CONCRETE = '#9b978d', FIN = '#2c3037', DARK = '#33373f', SILVER = '#7f8f9d', LINE = '#4e5963', GLASS = '#4f5a62', SHOP = '#4c4f4c', CURTAIN = '#8f8f78', PALE = '#93a0ab', SOFFIT = '#5d6275', UNDER = '#7f879c', GREEN = '#8fa8a0', NAVY = '#26345c', GOLD = '#a98a58', WHITE = '#cbcbc6', RED = '#8c2329', ROOF = '#85837b';
const K = houseKit(NO_599, { brick: STEEL, mortar: STEEL, frame: GREY, sill: false }), { slab, hull } = K;
type Span = readonly [a0: number, b0: number, a1: number, b1: number];
const around = ([a0, b0, a1, b1]: Span): Side[] => [K.back(a0, a1, b0), K.west(a0, b0, b1), K.front(a0, a1, b1), K.east(a1, b0, b1)];
const span = (X: Side, p: number, q: number): [number, number] => { const s = X.s(p), t = X.s(q); return s < t ? [s, t] : [t, s]; };

const silver = (X: Side, y0: number, y1: number, every = 1.45, s0 = 0, s1 = len(X)): RoofPart[] => [sheet(X, s0, s1, y0, y1, { w: 0.06, h: y1 - y0 - 0.02, every, floor: y1 - y0, sill: 0.01 }, SILVER)];
const storeysOf = (X: Side, s0: number, s1: number, y0: number, y1: number, floor: number): RoofPart => sheet(X, s0, s1, y0, y1, { w: s1 - s0 - 0.1, h: 0.3, every: s1 - s0, floor, sill: floor - 0.34 }, SILVER);
const slabs = (X: Side, y0: number, y1: number, colour = PALE): RoofPart => { const n = Math.max(1, Math.round(len(X) / 3.1)), w = len(X) / n; return sheet(X, 0, len(X), y0, y1, { w: w - 0.14, h: 1.5, every: w, floor: 3.0, sill: 0.9 }, colour); };
const grid = (X: Side, y0: number, y1: number, s0 = 0, s1 = len(X)): RoofPart => { const n = Math.max(1, Math.round((s1 - s0) / 1.85)), w = (s1 - s0) / n; return sheet(X, s0, s1, y0, y1, { w: w * 0.7, h: 2.5, every: w, floor: 2.95, sill: 0.2 }, CONCRETE); };
const fins = (X: Side, y0: number, y1: number, s0: number, s1: number, step: number, out: number): RoofPart[] => { const n = Math.round((s1 - s0) / step), w = (s1 - s0) / n; return range(n + 1).map((i) => { const s = Math.min(s1 - 0.05, Math.max(s0 + 0.05, s0 + i * w)); return bar(X.F, s - 0.045, s + 0.045, y0, y1, out, FIN); }); };

function towers(): RoofPart[] {
  const C = H.crown, T = H.tower, W = H.wing, N = H.north, Q = N.attic, y = H.garden;
  return [
    ...around([T.a0, T.b0, T.a1, T.b1]).map((X, i) => slabs(X, i === 1 ? 62 : i === 3 ? 0.2 : y + 0.3, T.top)), ...around([C.a0, C.b0, C.a1, C.b1]).map((X) => slabs(X, T.top + 0.1, C.top - 1.2, '#a3abb1')), ...around([C.a0, C.b0, C.a1, C.b1]).map((X) => band(X, 0, len(X), C.top - 1.2, C.top + 0.5, 0.15, '#a3abb1')),
    ...[K.west(W.a0, W.b0, T.b1), K.front(W.a0, T.a0, T.b1), K.back(W.a0, T.a0, W.b0)].map((X) => slabs(X, y + 0.3, W.top)), slab(W.a0, W.b0, T.a0, T.b1, W.top, W.top + 0.1, ROOF), slab(T.a0, T.b0, T.a1, T.b1, T.top, T.top + 0.1, ROOF), slab(C.a0, C.b0, C.a1, C.b1, C.top, C.top + 0.1, ROOF),
    ...around([N.a0, N.b0, N.a1, N.b1]).flatMap((X, i): RoofPart[] => { const l = len(X), e = 2.9, y0 = i === 3 ? 0.2 : i === 0 ? H.row.top + 1.4 : y + 0.3; return [grid(X, y0, N.top - 2.2, e, l - e), ...[[0, e], [l - e, l]].map(([p, q]) => sheet(X, p!, q!, y0, N.top, { w: q! - p! - 0.12, h: 2.3, every: q! - p!, floor: 2.95, sill: 0.38 }, PALE)), band(X, e, l - e, N.top - 2.2, N.top + 0.6, 0.3, CONCRETE)]; }),
    ...around([Q.a0, Q.b0, Q.a1, Q.b1]).map((X) => sheet(X, 0, len(X), N.top, Q.top, { w: 0.07, h: 3.8, every: 1.2, floor: 4, sill: 0.1 }, GREY)), slab(N.a0, N.b0, N.a1, N.b1, N.top, N.top + 0.1, ROOF), slab(Q.a0, Q.b0, Q.a1, Q.b1, Q.top, Q.top + 0.1, ROOF),
  ];
}
function brick(): RoofPart[] {
  const B = H.brick, L = H.loft, W = K.west(B.a0, B.b0, B.b1), S = K.front(B.a0, B.a1, B.b1), LS = K.front(L.a0, L.a1, L.b1), LW = K.west(L.a0, B.b0, L.b1), s = (a: number): number => S.s(a), w = (b: number): number => W.s(b), rows = [[4.5, 6.45], [7.45, 9.4]] as const;
  const south: Light[] = [...[0.15, 6.15, 7.35, 9.25, 10.45, 14.05].flatMap((a) => rows.map(([p, q]): Light => [s(a), 0.74, p, q])), [s(14.05), 0.74, 1.35, 3.3]], west: Light[] = [-38.9, -37.0, -35.1, -33.2].flatMap((b) => rows.map(([p, q]): Light => [w(b), 0.78, p, q]));
  const shopS: Light = [s(5.0), 11.1, 0.12, 3.3], shopsW: Light[] = [[w(-37.15), 4.4, 0.12, 3.75], [w(-33.35), 1.3, 0.12, 3.75]];
  return ([[S, south, [shopS]], [W, west, shopsW]] as const).flatMap(([X, list, shops]): RoofPart[] => [
    ...coat(X.F, [0, len(X), 0, B.top], [...list, ...shops].map(([c, q, y0, y1]): Box => [c - q / 2 - 0.04, c + q / 2 + 0.04, y0 - 0.02, y1 + 0.04]), BRICK, SEAM, 'brick', 0.05), panes(X.F, list, SILL, GLASS, [1], 0.0), ...list.map(([c, q, y0]) => bar(X.F, c - q / 2 - 0.08, c + q / 2 + 0.08, y0 - 0.14, y0, 0.12, SILL)),
    ...shops.flatMap(([c, q, y0, y1]) => [...shopfront(X.F, c - q / 2, c + q / 2, [y0, y1], Math.max(1, Math.round(q / 1.25)), { frame: GREY, glass: GLASS, out: 0.01, rail: y1 - 0.62 }), bar(X.F, c - q / 2, c + q / 2, y1 - 0.55, y1, 0.09, GREY)]), ...patch(X.F, [0.62, 0.92].map((d): Box => [0, len(X), 3.3 + d, 3.36 + d]), SEAM, 0.056), ...patch(X.F, [10.35, 10.75].map((y): Box => [0, len(X), y, y + 0.05]), SEAM, 0.056), bar(X.F, 0, len(X), B.top, B.top + 0.12, 0.09, DARK),
  ]).concat([
    ...glassDoor(S.F, s(8.05), 1.95, 2.55, '#a5a8a8', GLASS, 0.11), ...letters(W.F, w(-32.3), 2.75, 0.5, 'P', GOLD, 0.07, 0.45, 0.22), ...[1.0, 8.4, 11.6, 15.0].flatMap((a) => [bar(S.F, s(a) - 0.06, s(a) + 0.06, 9.25, 9.45, 0.25, DARK)]),
    ...[LS, LW].flatMap((X) => [sheet(X, 0, len(X), B.top, L.top, { w: 0.05, h: 2.6, every: 2.1, floor: 2.66, sill: 0.03 }, STEEL)]), panes(LS.F, [[LS.s(8.4), 1.7, 16.0, 18.5]], '#6f757c', '#7d8a94', [1], 0.12), bar(LS.F, 0, len(LS), L.top, L.top + 0.2, 0.08, DARK), bar(LW.F, 0, len(LW), L.top, L.top + 0.2, 0.08, DARK), slab(B.a0 + 0.2, L.b1, L.a1, B.b1 - 0.2, B.top - 0.02, B.top + 0.05, ROOF),
  ]);
}
function yonge(): RoofPart[] {
  const G = H.glass, U = H.upper, R = H.frame, W = K.west(G.a0, G.b0, G.b1), Wu = K.west(U.a0, G.b0, G.b1), shop = K.west(H.back, R.b0, G.b1), F = shop.F, s = (b: number): number => shop.s(b), RW = K.west(R.a0, R.b0, R.b1), RN = K.back(R.a0, H.north.a0, R.b0), l = len(RW), y1 = 4.85;
  const six = range(6).map((i) => 0.75 + ((i + 0.5) * (l - 1.5)) / 6), wide = (l - 1.5) / 6 - 1.15, storeys = [6.6, 9.85, 13.1] as const;
  const portal = (b: number, w: number, y: number): RoofPart[] => [bar(F, s(b) - w / 2 - 0.35, s(b) + w / 2 + 0.35, 0.02, y + 0.3, 0.16, GREY), ...patch(F, [[s(b) - w / 2, s(b) + w / 2, 0.04, y]], DARK, 0.17), ...[-1, 1].flatMap((k) => glassDoor(F, s(b) + k * 0.52, 0.95, Math.min(y, 2.4), '#a5a8a8', SHOP, 0.18))];
  return [
    ...silver(W, G.clear + 0.45, G.top - 0.3), band(W, 0, len(W), G.top - 0.3, G.top + 0.15, 0.2, GREY), band(W, 0, len(W), G.clear - 0.05, G.clear + 0.45, 0.2, SILVER), bar(W.F, 0, len(W), 8.55, 8.63, 0.17, LINE), ...[K.front(G.a0, U.a0, G.b1), K.back(G.a0, U.a0, G.b0)].map((X) => silver(X, G.clear, G.top, 0.9)[0]!),
    slab(G.a0 + 0.02, G.b0 + 0.02, H.back - 0.02, G.b1 - 0.02, G.clear - 0.12, G.clear + 0.02, SOFFIT), slab(G.a0, G.b0, U.a0, G.b1, G.top, G.top + 0.08, ROOF), slab(R.a0 + 0.02, R.b0 + 0.02, H.back - 0.02, R.b1 - 0.02, R.clear - 0.1, R.clear + 0.02, SOFFIT),
    storeysOf(Wu, 0, len(Wu), G.top + 0.1, U.top - 0.3, 2.62), ...fins(Wu, G.top + 0.1, U.top + 0.2, 0, len(Wu), 1.12, 0.5), slab(U.a0, G.b0, H.back, G.b1, U.top, U.top + 0.08, ROOF),
    ...([[RW, six, wide], [RN, [2.3, 5.6], 1.7]] as const).flatMap(([X, at, w]): RoofPart[] => { const m = len(X), edges = [0, ...at.flatMap((c) => [c - w / 2, c + w / 2]), m]; return [
      panes(X.F, at.flatMap((c) => storeys.map((y): Light => [c, w, y + 0.05, y + 2.85])), '#7d858b', '#7a8791', [1, 2], 0.03), ...at.flatMap((c) => storeys.slice(1).map((y) => bar(X.F, c - w / 2, c + w / 2, y - 0.38, y + 0.04, 0.09, GREY))),
      ...range(edges.length / 2).map((i) => bar(X.F, edges[i * 2]!, edges[i * 2 + 1]!, 6.4, 16.4, 0.32, CONCRETE)), bar(X.F, 0, m, R.clear - 0.05, 6.65, 0.42, CONCRETE), bar(X.F, 0, m, 16.3, R.top + 0.3, 0.42, CONCRETE), bar(X.F, 0.01, m - 0.01, R.clear - 0.08, R.clear - 0.04, 0.41, UNDER), bar(X.F, 0.01, m - 0.01, 16.27, 16.31, 0.41, UNDER), ...patch(X.F, range(Math.floor(m / 1.5)).map((i): Box => [1.5 + i * 1.5 - 0.012, 1.5 + i * 1.5 + 0.012, R.clear, 6.6]), '#86827a', 0.43),
    ]; }), slab(R.a0, R.b0, H.north.a0, R.b1, R.top, R.top + 0.08, ROOF),
    ...shopfront(F, 0.15, s(R.b1), [0.12, y1], 12, { frame: '#3b4046', glass: SHOP, rail: 2.72 }), ...patch(F, range(4).map((i): Box => [0.3 + i * 1.45, 1.6 + i * 1.45, 0.3, y1 - 0.15]), CURTAIN, 0.13), bar(F, s(R.b1), s(G.b0), 0, 5.9, 0.2, DARK), ...shopfront(F, s(G.b0), s(-50.2), [0.12, 5.2], 13, { frame: '#3b4046', glass: SHOP, rail: 3.2 }), bar(F, s(-50.2), s(-48.6), 0, 5.9, 0.12, '#6f757b'), ...shopfront(F, s(-48.6), s(G.b1) - 0.05, [0.12, 5.5], 6, { frame: '#5a6067', glass: '#6d7776', rail: 3.3 }),
    ...portal(-81.4, 2.1, 2.7), ...portal(-75.3, 2.1, 2.7), ...portal(-63.6, 2.1, 2.9), ...portal(-46.6, 2.3, 2.9), ...glassDoor(F, s(-49.4), 0.95, 2.4, '#a5a8a8', SHOP, 0.13), ...patch(F, [[s(-45.95), s(-45.45), 0.6, 1.9]], '#3f6a94', 0.2),
    ...letters(F, s(-75.3), 3.4, 0.34, 'SLOW STEEP', GOLD, 0.2, 2.5, 0.2), bar(F, s(-75.3) - 1.2, s(-75.3) + 1.2, 3.0, 3.3, 0.18, GOLD), ...letters(F, s(-75.3), 3.07, 0.17, 'LEMON TEA HOUSE', WHITE, 0.2, 2.2), ...letters(F, s(-63.6), 3.75, 0.55, 'NOA', GOLD, 0.2, 1.7, 0.18), bar(F, s(-63.6) - 0.8, s(-63.6) + 0.8, 3.32, 3.62, 0.18, GOLD), ...letters(F, s(-63.6), 3.39, 0.17, 'HAIR SALON', WHITE, 0.2, 1.4),
    ...([[-55.0, -49.2], [-45.6, -42.9]] as const).flatMap(([p, q]) => [slab(0.1, p, 1.75, q, 0, 0.62, '#26282c'), slab(0.2, p + 0.1, 1.65, q - 0.1, 0.6, 0.66, '#54402f')]), ...(() => { const X = K.west(0.1, -45.6, -42.9); return [...number(X.F, 0.3, 0.2, 0.26, '591', GOLD, 0.02), ...letters(X.F, 1.75, 0.2, 0.26, 'YONGE', GOLD, 0.02, 1.4)]; })(), slab(0.55, -56.2, 0.75, -55.7, 0, 1.75, GOLD),
  ];
}
function dundonald(): RoofPart[] {
  const A = H.hall, F = H.fins, V = H.wedge, S = K.front(A.a0, A.a1, A.b1), U = K.front(F.a0, F.a1, F.b1), D = K.front(F.low, F.a1, F.set), Z = K.front(F.a1, V.a1, V.b1), ZE = K.east(V.a1, H.tower.b1, V.b1), l = len(S), x = S.F, u = (a: number): number => U.s(a), d = (a: number): number => D.s(a);
  return [
    ...silver(S, 4.0, 6.9, 1.32), ...silver(S, 7.4, 10.6, 1.32), bar(x, 0, l, 6.9, 7.4, 0.16, GREY), bar(x, 0, l, 10.6, 11.0, 0.16, GREY), ...silver(S, 11.0, A.top, 1.32), bar(x, 0, l, A.top, A.top + 0.12, 0.16, GREY), slab(A.a0, F.b1, A.a1, A.b1, A.top, A.top + 0.05, ROOF), ...shopfront(x, 0.05, l - 0.05, [0.1, 3.75], 10, { frame: '#5a6067', glass: '#58625f' }),
    ...patch(x, [[0.1, 3.2, 1.5, 1.85], [5.4, 13.1, 1.5, 1.85]], NAVY, 0.14), ...patch(x, [[5.9, 8.75, 0.35, 3.3]], NAVY, 0.15), ...letters(x, 7.3, 2.65, 0.4, 'RETAIL SPACE', WHITE, 0.16, 2.5, 0.12), ...letters(x, 7.0, 2.1, 0.4, 'FOR LEASE', WHITE, 0.16, 2.0, 0.12), bar(x, 3.2, 5.4, 0.02, 2.75, 0.13, GREY), ...[3.8, 4.8].flatMap((s) => glassDoor(x, s, 0.92, 2.5, '#a5a8a8', GLASS, 0.14)), slab(A.a0 - 1.0, A.b1 - 0.02, A.a1 + 0.3, A.b1 + 1.35, 3.78, 3.98, GREEN), ...range(9).map((i) => bar(x, 0.4 + i * 1.55, 0.5 + i * 1.55, 3.98, 4.12, 1.2, '#b1b8b6')),
    bar(U.F, u(H.brick.a1), u(A.a0), 0, A.top + 0.3, 0.05, DARK), bar(U.F, u(H.brick.a1) + 0.2, u(A.a0) - 0.3, 5.9, 6.4, 0.1, '#73797f'),
    storeysOf(U, 0, u(F.low), 11.9, F.top - 0.3, 2.3), storeysOf(U, u(F.low), len(U), F.clear + 0.1, F.top - 0.3, 2.46), ...fins(U, 11.9, F.top + 0.25, 0, u(F.low) - 0.6, 1.17, 0.5), ...fins(U, F.clear, F.top + 0.25, u(F.low) + 0.4, len(U), 1.17, 0.5), sheet(K.west(F.a0, H.loft.b1, F.b1), 0, 2.8, H.brick.top, F.top, { w: 1.2, h: 2.2, every: 1.4, floor: 2.4, sill: 0.1 }, STEEL), ...flatRoof(K, [F.a0, H.brick.b0, F.a1, F.b1], F.top, ROOF, DARK, 's', 0.25), slab(F.low + 0.02, F.set + 0.02, F.a1 - 0.02, F.b1 - 0.02, F.clear - 0.12, F.clear + 0.02, SOFFIT),
    ...shopfront(D.F, 0.1, d(35.0), [0.1, 5.3], 5, { frame: '#5a6067', glass: '#626b6b', rail: 2.7 }), bar(D.F, 0.1, d(35.0), 2.75, 3.35, 0.1, GREY), bar(D.F, d(35.0), len(D), 2.75, F.clear, 0.08, GREY), ...shopfront(D.F, d(35.1), len(D) - 0.1, [0.05, 2.7], 3, { frame: '#a5a8a8', glass: SHOP }), bar(D.F, d(35.3), len(D) - 0.3, 2.95, 3.35, 0.2, '#1a1b1d'), ...letters(D.F, d(36.6), 3.06, 0.19, 'WELLESLEY', WHITE, 0.215, 1.3), ...patch(D.F, [[d(35.45), d(35.75), 3.04, 3.26]], '#b8322f', 0.215), ...patch(D.F, [[d(31.1), d(32.0), 0.7, 2.2]], NAVY, 0.13), ...patch(D.F, [[d(32.4), d(33.2), 0.7, 2.2]], '#9c4a52', 0.13),
    sheet(Z, 0, len(Z), 0, V.top, { w: 0.05, h: 1.3, every: 2.6, floor: 1.35, sill: 0.02 }, '#2b2d38'), hull('#a3a5a4', ...[0, 0.18].flatMap((t): P3[] => [[F.a1 + 1.9, V.b1 + t, 0], [F.a1 + 2.1, V.b1 + t, 0], [F.a1 + 2.35, V.b1 + t, V.top + 0.1], [F.a1 + 2.55, V.b1 + t, V.top + 0.1]])), bar(Z.F, 2.4, len(Z), V.top - 0.1, V.top + 0.12, 0.2, '#a3a5a4'), bar(Z.F, len(Z) - 0.2, len(Z), 0, V.top + 0.1, 0.2, '#a3a5a4'), sheet(ZE, 0, len(ZE), 0, V.top, { w: 0.05, h: 1.3, every: 1.7, floor: 1.35, sill: 0.02 }, '#2b2d38'), slab(F.a1, H.tower.b1, V.a1, V.b1, V.top, V.top + 0.06, ROOF),
  ];
}
function gloucester(): RoofPart[] {
  const R = H.row, N = K.back(H.north.a0, R.a1, R.b0), F = N.F, l = len(N), w = 1.12, at = range(5).map((i) => w / 2 + (i * (l - w)) / 4), gaps = at.slice(1).map((c, i) => [(at[i]! + c) / 2, c - at[i]! - w] as const), E = K.east(R.a1, R.b0, H.north.b0);
  const arc = (c: readonly [number, number], r0: number, r1: number, t0: number, t1: number, b0: number, b1: number, colour: string): RoofPart[] => range(5).map((i) => { const q = (r: number, t: number): [number, number] => [c[0] + r * Math.cos(t), c[1] + r * Math.sin(t)], u0 = t0 + ((t1 - t0) * i) / 5, u1 = t0 + ((t1 - t0) * (i + 1)) / 5; return hull(colour, ...[b0, b1].flatMap((b): P3[] => [q(r0, u0), q(r1, u0), q(r1, u1), q(r0, u1)].map(([a, y]): P3 => [a, b, y]))); });
  return [
    ...at.map((c) => bar(F, c - w / 2, c + w / 2, 0, R.top - 1.5, 0.42, CONCRETE)), bar(F, -0.1, l + 0.1, 5.5, 6.75, 0.55, CONCRETE), bar(F, -0.1, l + 0.1, 15.2, R.top + 0.1, 0.62, CONCRETE), bar(F, -0.09, l + 0.09, 5.47, 5.51, 0.54, UNDER), bar(F, -0.09, l + 0.09, 15.17, 15.21, 0.61, UNDER), panes(F, gaps.flatMap(([c, q]) => [0.12, 6.85, 9.7, 12.55].map((y, k): Light => [c, q, y, k ? y + 2.6 : 5.4])), '#6f777d', '#5b6770', [1, 2], 0.05), ...gaps.flatMap(([c, q]) => [9.45, 12.3].map((y) => bar(F, c - q / 2, c + q / 2, y, y + 0.28, 0.12, GREY))),
    slab(H.north.a0, R.b0, R.a1, H.north.b0, R.top, R.top + 0.1, ROOF), bar(E.F, 0, len(E), 0, R.top, 0.05, CONCRETE), slab(H.north.a0 + 0.2, R.b0 + 0.15, R.a1 - 0.2, R.b0 + 0.2, R.top + 0.1, R.top + 1.0, '#8d9a9c'),
    hull(RED, [2.7, -98.5, 0], [4.3, -98.5, 0], [4.3, -96.9, 0], [2.7, -96.9, 0], [2.95, -98.2, 5.6], [4.5, -98.2, 5.9], [4.5, -97.1, 5.9], [2.95, -97.1, 5.6]), hull('#a02a30', [4.6, -96.9, 0], [5.9, -96.5, 0], [5.5, -95.1, 0], [4.4, -95.4, 0], [3.9, -97.7, 5.8], [5.0, -97.4, 5.5], [4.8, -96.6, 5.7], [3.9, -96.9, 5.9]),
    hull(RED, [1.6, -98.4, 4.9], [2.0, -96.3, 4.5], [5.9, -95.3, 6.9], [5.6, -97.9, 7.2], [2.0, -98.4, 5.3], [5.6, -95.4, 7.4]), hull('#731c22', [2.2, -98.9, 6.0], [5.2, -98.6, 6.4], [5.6, -96.2, 8.6], [2.9, -96.6, 8.9], [2.3, -98.6, 6.5]), hull('#a02a30', [3.4, -99.0, 5.2], [3.9, -99.0, 7.6], [4.3, -95.0, 8.2], [3.9, -95.1, 5.7], [3.6, -98.8, 7.7]), hull(RED, [1.3, -97.0, 6.2], [2.7, -95.4, 5.6], [4.4, -95.2, 7.9], [3.0, -97.2, 8.9], [1.7, -96.8, 6.8]),
    ...arc([5.0, 6.6], 1.5, 2.1, 1.2, 4.0, -98.4, -97.4, RED), ...arc([2.4, 5.9], 1.0, 1.4, -1.2, 3.4, -97.0, -96.4, '#a02a30'), ...arc([4.0, 7.7], 1.2, 1.55, 0, 2.8, -98.7, -95.9, '#731c22'),
  ];
}
export const parts599 = (): RoofPart[] => [...towers(), ...brick(), ...yonge(), ...dundonald(), ...gloucester(), ...plant(K, 14, -55, 3, 2.4, H.garden, 1.2), ...flatRoof(K, [H.back, H.frame.b1, H.wing.a0, H.brick.b0], H.garden, '#7f7c70', GREY, '', 0), slab(4.2, -60, 7.6, -46, H.garden, H.garden + 0.12, '#4f97a5')];
