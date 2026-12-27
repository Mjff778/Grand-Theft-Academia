import type { RoofPart } from '../../appearance/profile.ts';
import { bar, houseKit, range, type P3, type Side } from './baldwin-north-pieces.ts';
import { band, len, ribbon, sheet } from './elm-street-pieces.ts';
import { letters, panes, type Face } from './shop-walls.ts';
import { CH, NO_CH } from './university-east-plan.ts';

export const CONCRETE = '#a39d90', ROOF = '#918d84', RAIL = '#b1afab';
const JOINT = '#8c867a', WALL = '#958c7d', FRAME = '#4a4640', GLASS = '#6a757a', DARK = '#33363a', AWNING = '#55585c', BRONZE = '#4b4f55', BEIGE = '#a8987c', SLAB = '#9095a4', GOLD = '#7d6b43', PALE = '#8f9da2', INK = '#4a463f';
const K = houseKit(NO_CH, { brick: CONCRETE, mortar: JOINT, frame: FRAME, sill: false }), { hull, slab } = K, { west: W, joint: J, east: E, south: S0, deep, floor } = CH;

function balconies(S: Side, at: readonly number[], y0: number, y1: number, real: number): RoofPart[] {
  const F = S.F, s0 = at[0]! - 0.17, s1 = at.at(-1)! + 0.17, n = Math.floor((y1 - y0 - 0.6) / floor), y = (k: number): number => y0 + floor * k, room = 3.9, rail = K.lift(S, deep);
  return [
    sheet(S, s0, s1, y0, y1, { w: 3.3, h: 2.1, every: room, floor, sill: 0.12, out: 0.12 }, '#8b8275'), ...at.map((s) => bar(F, s - 0.17, s + 0.17, y0, y1, deep, CONCRETE)),
    ...range(real).flatMap((k) => [bar(F, s0, s1, y(k) - 0.2, y(k), deep - 0.02, SLAB), bar(F, s0, s1, y(k) + 0.18, y(k) + 1.02, deep - 0.04, RAIL, deep - 0.1), sheet(rail, s0, s1, y(k) + 0.2, y(k) + 0.94, { w: 0.1, h: 0.66, every: 0.24, floor: 0.74, sill: 0.04, out: 0.0 }, RAIL), ...at.slice(1).map((s, i) => bar(F, (s + at[i]!) / 2 - 0.06, (s + at[i]!) / 2 + 0.06, y(k), y(k) + 2.3, deep - 0.35, WALL))]),
    ...range(n - real + 1).map((i) => { const k = i + real; return band(S, s0, s1, y(k) - 0.2, k === n ? y1 : y(k) + 1.0, deep - 0.03, k === n ? CONCRETE : RAIL); }),
  ];
}
const every = (p: number, q: number, n: number): number[] => range(n + 1).map((i) => p + ((q - p) * i) / n);
const blank = (S: Side, y0: number, y1: number): RoofPart => band(S, 0, len(S), y0, y1, 0.14, CONCRETE, { surface: 'panel', mortar: JOINT });

function slabs(): RoofPart[] {
  const wn = K.back(W.a0, J.a0, W.b0 + deep), ws = K.front(W.a0, J.a0, W.b1 - deep), en = K.back(J.a1, E.a1, E.b0 + deep), es = K.front(S0.a1, E.a1, E.b1 - deep), sw = K.west(S0.a0 + deep, S0.b0, S0.b1), se = K.east(S0.a1 - deep, S0.b0, S0.b1), jn = K.back(J.a0, J.a1, J.b0), we = K.west(W.a0, W.b0 + deep, W.b1 - deep), ee = K.east(E.a1, E.b0 + deep, E.b1 - deep), end = K.front(S0.a0 + deep, S0.a1 - deep, S0.b1), l = len(se), u = [K.back(28, J.a0, 5), K.front(28, S0.a0, 18), K.west(28, 5, 18)];
  const gw = [0.17, 8.1, 16, 24, 31.7, 37.4, len(wn) - W.grid + W.a0], ge = [E.a1 - E.grid, 19, 26, 33, 39.1, 46.1, len(en) - 0.17];
  return [
    ...balconies(wn, gw, CH.foot, W.top, 5), ...balconies(en, ge, E.foot, E.top, 2), ...balconies(ws, every(0.17, len(ws) - 3.4, 6), 11.8, W.top, 0), ...balconies(es, every(0.17, len(es) - 0.17, 6), CH.back, E.top, 0),
    ...balconies(sw, every(2, len(sw) - 6.5, 7), 11.8, S0.top - 4, 0), ...balconies(se, every(6.5, l - 2.2, 7), CH.back, S0.top - 4, 0), ...[sw, se].flatMap((S) => [bar(S.F, 0, len(S), S0.top - 4, S0.top + 0.5, deep, CONCRETE)]), slab(S0.a0, S0.b1 - 6.4, S0.a0 + deep, S0.b1, 0, S0.top - 4, CONCRETE), slab(S0.a1 - deep, S0.b1 - 6.4, S0.a1, S0.b1, 0, S0.top - 4, CONCRETE), slab(S0.a0, S0.b0, S0.a0 + deep, S0.b0 + 1.9, 11.8, S0.top - 4, CONCRETE),
    slab(E.grid, E.b0, E.a1, E.b0 + deep, E.foot, E.top, BRONZE), sheet(K.back(E.grid, E.a1, E.b0), 0.1, E.a1 - E.grid - 0.1, E.foot, E.top - 0.6, { w: 2.5, h: 1.5, every: 3, floor, sill: 0.7 }, BRONZE), sheet(wn, len(wn) - W.grid + W.a0 + 0.2, len(wn), CH.foot, W.top - 0.6, { w: 2.1, h: 1.6, every: 2.5, floor, sill: 0.6, out: 0.4 }, BRONZE),
    ...[we, ee].flatMap((S, i) => [sheet(S, 0, len(S), i ? 0 : CH.foot, i ? E.top : W.top, { w: 1.5, h: 1.5, every: 40, floor, sill: i ? 0.9 : 0.7, surface: 'panel', mortar: JOINT }, CONCRETE), band(S, -deep, len(S) + deep, (i ? E.top : W.top) - 0.5, (i ? E.top : W.top) + 0.6, 0.2, CONCRETE)]), slab(E.a1 - 0.2, E.b1 - deep, E.a1, E.b1, 0, E.top, CONCRETE), slab(W.a0, W.b1 - deep, W.a0 + 3.2, W.b1, 11.8, W.top, CONCRETE),
    sheet(jn, 0, len(jn), CH.foot + 10.2, J.top - 0.5, { w: 0.05, h: 0.05, every: 4, floor: 4, sill: 0.1, surface: 'panel', mortar: JOINT }, CONCRETE), ...letters(jn.F, len(jn) / 2, 75, 1.1, 'CHELSEA HOTEL', INK, 0.2, 7.4), blank(end, 0, S0.top + 0.5), ...letters(end.F, len(end) / 2, 69.5, 2.6, 'CHELSEA', INK, 0.2, 12), ...letters(end.F, len(end) / 2 + 2, 66, 1.9, 'HOTEL', INK, 0.2, 7), ...letters(ee.F, len(ee) / 2, 62.5, 1.9, 'CHELSEA', INK, 0.2, 10),
    ...u.map((S) => blank(S, W.top, 76.9)), ...[K.west(47, 28, 38), K.east(60, 28, 38), K.front(47, 60, 38), K.back(47, 60, 28)].map((S) => blank(S, S0.top, 81.4)), slab(66, 6, 74, 13, E.top, E.top + 2.8, CONCRETE), slab(12, 6, 17, 11, W.top, W.top + 2.5, CONCRETE), blank(K.east(J.a1, J.b0 + 1.4, J.b1), E.top, J.top + 0.4), blank(K.west(J.a0, J.b0, W.b0 + deep), CH.foot, J.top),
  ];
}
function street(): RoofPart[] {
  const F = K.back(W.a0, J.a0, 0.1), G = K.back(J.a1, E.a1, 0), M = K.back(J.a0, J.a1, J.b0), L = len(F), l = len(G);
  const awning = (X: Side, s: number, w: number): RoofPart[] => {
    const lean: Face = { ...X.F, at3: (p, t, y) => X.F.at3(p, t + 0.1 + ((5.9 - y) / 2.1) * 1.6, y) };
    return [hull2(X, AWNING, [[s - w / 2, 0.05, 5.9], [s + w / 2, 0.05, 5.9], [s - w / 2, 1.68, 3.8], [s + w / 2, 1.68, 3.8], [s - w / 2, 0.05, 3.7], [s + w / 2, 0.05, 3.7], [s - w / 2, 1.68, 3.62], [s + w / 2, 1.68, 3.62]]), ...letters(lean, s, 4.65, 0.5, 'CHELSEA', '#d9dadb', 0.02, 2.6), ...letters(lean, s + 0.5, 4.15, 0.34, 'HOTEL', '#d9dadb', 0.02, 1.6)];
  };
  const bays = range(6).map((i) => 6.2 + i * 6.9), cs = range(9).map((i): [number, number] => { const t = (i * Math.PI) / 16; return [2.9 * Math.sin(t) + 0.05, 4.3 + 2.1 * Math.cos(t)]; }), c0 = 24.6, c1 = 49;
  return [
    band(F, 0, L, 3.7, CH.foot + 0.1, 0.14, WALL), bar(F.F, 0, L, CH.foot - 0.05, CH.foot + 0.25, 0.4, CONCRETE), bar(F.F, 0, L, 0, 0.35, 0.16, BEIGE), ...bays.flatMap((s) => [...awning(F, s, 5.9), ribbon(F, s - 2.7, s + 2.7, 0.4, 3.65, 6, GOLD, GLASS), bar(F.F, s - 2.7, s + 2.7, 1.45, 1.53, 0.22, GOLD), bar(F.F, s - 2.7, s + 2.7, 2.55, 2.63, 0.22, GOLD)]), ...[...bays, bays.at(-1)! + 6.9].map((s) => bar(F.F, s - 3.45 - 0.55, Math.min(L, s - 3.45 + 0.55), 0, 3.75, 0.3, BEIGE)),
    band(M, 0, len(M), 0, CH.foot + 10.3, 0.12, WALL), hull2(M, PALE, range(7).flatMap((i): P3[] => { const t = (i * Math.PI) / 6; return [[4 - 2.5 * Math.cos(t), 0.05, 4.1], [4 - 2.5 * Math.cos(t), 2.2 * Math.sin(t) + 0.05, 4.1], [4 - 1.7 * Math.cos(t), 0.05, 5.9], [4 - 1.7 * Math.cos(t), 1.4 * Math.sin(t) + 0.05, 5.9]]; })), hull2(M, DARK, range(7).flatMap((i): P3[] => { const t = (i * Math.PI) / 6; return [3.7, 4.12].map((y): P3 => [4 - 2.6 * Math.cos(t), 2.3 * Math.sin(t) + 0.05, y]); })), bar(M.F, 1.6, 6.4, 0.02, 3.7, 0.16, DARK), panes(M.F, [[4, 3.8, 0.05, 2.7]], '#8d7a4e', GLASS, [1, 1, 1], 0.2), ribbon(M, 0.4, 7.6, 7.3, 9, 4, FRAME, GLASS), ribbon(M, 0.4, 7.6, 12, 14, 4, FRAME, GLASS),
    band(G, 0, l, 5.9, 7.2, 0.14, WALL), band(G, 0, l, 9, 11.9, 0.14, WALL), band(G, 0, l, 14, E.foot + 0.1, 0.14, WALL), bar(G.F, 0, l, E.foot - 0.05, E.foot + 0.2, 0.4, CONCRETE), ribbon(G, 6, l, 7.25, 8.95, 32, FRAME, GLASS), ribbon(G, 0, l, 11.95, 13.95, 36, FRAME, GLASS), bar(G.F, 0.4, 6, 7.4, 8.9, 0.4, DARK), band(G, 0, l, 3.75, 5.9, 0.12, WALL), ribbon(G, 0.4, l - 0.4, 0.35, 3.7, 26, FRAME, GLASS), bar(G.F, 0, l, 0, 0.35, 0.16, BEIGE), ...range(9).map((i) => { const s = 0.5 + (i * (l - 1)) / 8; return bar(G.F, s - 0.45, s + 0.45, 0, 3.8, 0.3, BEIGE); }), ...[4.4, 11.6, 18.8].flatMap((s) => awning(G, s, 6.4)),
    hull2(G, PALE, [c0, c1].flatMap((s) => [...cs, [0.05, 4.3] as [number, number]].map(([t, y]): P3 => [s, t, y]))), ...range(13).map((i) => { const s = c0 + (i * (c1 - c0)) / 12; return hull2(G, DARK, [s - 0.05, s + 0.05].flatMap((q) => [...cs.map(([t, y]): P3 => [q, t + 0.03, y + 0.03]), [q, 0.05, 4.3] as P3])); }), bar(G.F, c0 - 0.1, c1 + 0.1, 3.75, 4.32, 2.9, DARK),
    bar(G.F, 40.4, 47.4, 1.7, 3.5, 0.6, DARK), ...letters(G.F, 43.9, 2.75, 0.44, 'CHELSEA HOTEL PARKING', '#e0e0dc', 0.63, 6.5), ...letters(G.F, 43.9, 2.05, 0.34, 'MONTHLY SPOTS AVAILABLE', '#e0533a', 0.63, 6.2),
    ...[2.8, 9.7, 16.6, 23.5, 30.4].flatMap((s) => [hull2(F, '#b9ad97', range(8).flatMap((i): P3[] => { const t = i * 0.785; return [[s + 0.7 * Math.cos(t), 2 + 0.7 * Math.sin(t), 0], [s + 0.85 * Math.cos(t), 2 + 0.85 * Math.sin(t), 0.75]]; })), hull2(F, '#4f6236', range(7).flatMap((i): P3[] => { const t = i * 0.9; return [[s + 0.75 * Math.cos(t), 2 + 0.75 * Math.sin(t), 0.72], [s + 0.5 * Math.cos(t), 2 + 0.5 * Math.sin(t), 1.35]]; }))]),
  ];
}
const hull2 = (X: Side, colour: string, pts: readonly P3[]): RoofPart => ({ type: 'crystal', colour, corners: pts.map(([s, t, y]) => X.F.at3(s, t, y)) });
function back(): RoofPart[] {
  const sides = [K.west(11.4, W.b1 - deep, 62.8), K.front(11.4, S0.a0 + deep, 62.8), K.east(96.3, 23.3, 40.8), K.side([S0.a1 - deep, 74.8], [96.3, 40.8])], g = sides[3]!;
  return [
    ...sides.flatMap((S) => [blank(S, 0, 12.3), ribbon(S, 1, len(S) - 1, 6.6, 8.4, Math.round(len(S) / 2.6), FRAME, GLASS, 0.2)]), ribbon(g, 6, 24, 0.5, 4.4, 8, FRAME, GLASS, 0.2), ...range(12).map((i) => hull(CONCRETE, [38.2, 23 + i * 3.2, 11.8], [38.6, 23 + i * 3.2, 11.8], [38.2, 23 + i * 3.2, 14], [38.6, 23 + i * 3.2, 14], [38.2, 25.6 + i * 3.2, 11.8], [38.6, 25.6 + i * 3.2, 11.8])),
    ...(() => { const X = K.west(S0.a0, S0.b1 - 6.4, S0.b1); return [bar(X.F, 0.8, 5.6, 0.02, 3.3, 0.06, DARK), panes(X.F, [[3.2, 4, 0.05, 2.7]], '#8d7a4e', GLASS, [1, 1, 1], 0.12), bar(X.F, 0.3, 6.1, 3.4, 4.15, 1.2, CONCRETE), ...letters(X.F, 3.2, 3.6, 0.4, 'CHELSEA HOTEL', INK, 1.23, 5.2)]; })(),
  ];
}
export const chelsea = (): RoofPart[] => [...slabs(), ...street(), ...back()];
