import type { RoofPart } from '../../appearance/profile.ts';
import { bar, disc, houseKit, painted, range, type Kit, type P3, type Pt, type Side } from './baldwin-north-pieces.ts';
import { band, len, sheet } from './elm-street-pieces.ts';
import { archOutline, letters, panes, patch, type Box, type Light } from './shop-walls.ts';
import { bush, flatRoof } from './yonge-isabella-pieces.ts';
import { glassDoor } from './yonge-wellesley-pieces.ts';
import { HO, NO_HN, NO_HP, NO_HS } from './yonge-college-plan.ts';

export const PRECAST = '#a59b8c', JOINT = '#8f8678', ROOF = '#8b8479';
const PALE = '#bdb9af', BROWN = '#8c8173', FASCIA = '#978d7e', STALL = '#aaa193', DARK = '#2e3236', PANEL = '#45464a', FRAME = '#2c3033', GLASS = '#46525a', AWNING = '#2f5f55', FOLD = '#264d45', POST = '#cfd0ce', LAMP = '#c9bd9c', RAIL = '#838a8f', WHITE = '#dcdbd6', SLAB = '#96929c', RED = '#9c2f2d', BLIND = '#a9b3b1';
const FLOOR = 3.05, HEAD = 4.1;
const kit = (h: typeof NO_HN): Kit => houseKit(h, { brick: PRECAST, mortar: JOINT, frame: FRAME, sill: false, surface: 'panel' });
const span = (X: Side, p: number, q: number): [number, number] => { const s = X.s(p), t = X.s(q); return s < t ? [s, t] : [t, s]; };

function strip(X: Side, at: number, w: number, y0: number, spring: number, y1: number, floors: number, arch = true): RoofPart[] {
  const F = X.F, s = X.s(at), a = s - w / 2, b = s + w / 2, rows: Light[] = [[s, w - 0.2, y0 + 0.75, y0 + 2.75], [s, w - 0.2, y0 + 3.65, spring - 0.1]];
  return [
    ...(arch ? [...painted(F, [archOutline(s, y0, w, spring, 0.42, 6)], PANEL, 0.05), panes(F, rows, FRAME, GLASS, [1, 1], 0.04)] : []),
    sheet(X, a, b, y1, y1 + floors * FLOOR, { w: w / 2 - 0.14, h: 1.75, every: w / 2, floor: FLOOR, sill: 1.05 }, PANEL), ...patch(F, [...(arch ? [[s - 0.09, s + 0.09, y0, spring + 0.38] as Box] : []), [s - 0.09, s + 0.09, y1, y1 + floors * FLOOR]], POST, 0.17),
  ];
}
const bands = (X: Side, cuts: readonly (readonly [number, number])[], pale: readonly [number, number] | null, brown: readonly [number, number]): RoofPart[] => {
  const edges = [0, ...cuts.flatMap(([p, q]) => [p, q]), len(X)];
  return [...(pale ? patch(X.F, range(edges.length / 2).map((i): Box => [edges[2 * i]!, edges[2 * i + 1]!, ...pale]).filter(([a, b]) => b - a > 0.1), PALE, 0.02) : []), band(X, 0, len(X), brown[0], brown[1], 0.08, BROWN, { closed: false }), bar(X.F, 0, len(X), brown[1], brown[1] + 0.16, 0.14, FASCIA)];
};
const sign = (X: Side, at: number, y: number, size: number, text: string, colour: string, room: number, out = 0.12, bold = 0.2): RoofPart[] => letters(X.F, X.s(at), y, size, text, colour, out, room, bold);

type Kind = 'shop' | 'food' | 'sales' | 'blind' | 'bare' | 'entry';
interface Bay { p: number; q: number; kind: Kind; awning?: boolean; n?: number; text?: string }
function shops(K: Kit, X: Side, p: number, q: number, piers: readonly (readonly [number, number])[], bays: readonly Bay[], fascia = true): RoofPart[] {
  const F = X.F, [u0, u1] = span(X, p, q);
  return [
    ...(fascia ? [bar(F, u0, u1, HEAD, HEAD + 0.18, 0.15, DARK), bar(F, u0, u1, HEAD + 0.18, 5.5, 0.1, FASCIA), bar(F, u0, u1, 5.5, HO.podium + 0.05, 0.2, BROWN)] : [bar(F, u0, u1, HEAD, HEAD + 0.16, 0.13, DARK), band(X, u0, u1, HEAD + 0.16, 5.3, 0.08, FASCIA, { closed: false }), bar(F, u0, u1, 5.3, 5.5, 0.16, BROWN)]),
    ...piers.flatMap(([a, b]) => { const [s0, s1] = span(X, a, b), c = (s0 + s1) / 2; return [bar(F, s0, s1, 0, HEAD, 0.12, PRECAST), ...patch(F, [0.95, 1.55, 2.15, 3.75].map((y): Box => [c - 0.07, c + 0.07, y, y + 0.14]), DARK, 0.13), bar(F, c - 0.13, c + 0.13, 2.75, 3.3, 0.24, LAMP)]; }),
    ...bays.flatMap((B): RoofPart[] => {
      const [s0, s1] = span(X, B.p, B.q), c = (s0 + s1) / 2, w = s1 - s0, n = B.n ?? Math.max(1, Math.round(w / 1.9)), open = B.kind === 'entry';
      return [
        ...patch(F, [[s0, s1, 3.0, HEAD]], DARK, 0.03), ...(open ? patch(F, [[s0, s1, 0.02, 3.0]], '#1f2224', 0.03) : [bar(F, s0, s1, 0, 0.62, 0.1, STALL), panes(F, [[c, w, 0.62, 3.0]], FRAME, B.kind === 'blind' ? '#6f7d80' : GLASS, range(n).map(() => 1), 0.02)]),
        ...(B.kind === 'blind' ? patch(F, range(n).map((i): Box => [s0 + (i * w) / n + 0.12, s0 + ((i + 1) * w) / n - 0.12, 0.8, 2.9]), BLIND, 0.1) : []), ...(B.kind === 'food' ? food(X, s0, s1) : []), ...(B.kind === 'sales' ? skyline(X, s0, s1) : []),
        ...(B.text ? letters(F, c, 3.68, 0.28, B.text, WHITE, 0.05, w - 0.6, 0.16) : []),
        ...(B.awning ? [F.solid([[s0 - 0.1, 3.48], [s1 + 0.1, 3.48], [s1 + 0.1, 3.56], [s0 - 0.1, 3.56]], 0, 0.06, FOLD), { type: 'crystal', colour: AWNING, corners: [s0 - 0.1, s1 + 0.1].flatMap((s) => [F.at3(s, 0.02, 3.55), F.at3(s, 0.95, 3.02), F.at3(s, 0.95, 2.78), F.at3(s, 0.02, 3.2)]) } as RoofPart] : []),
      ];
    }),
  ];
}
const food = (X: Side, s0: number, s1: number): RoofPart[] => {
  const n = Math.max(2, Math.round((s1 - s0) / 1.15)), w = (s1 - s0 - 0.2) / n;
  return [...patch(X.F, [[s0 + 0.08, s1 - 0.08, 0.7, 2.92]], '#3f2a20', 0.1), ...range(n).flatMap((i) => { const c = s0 + 0.1 + (i + 0.5) * w, y = 1.35 + (i % 2) * 0.85; return [...painted(X.F, [disc(c, y, 0.5, 10)], '#c2b6a2', 0.11), ...painted(X.F, [disc(c, y, 0.4, 9)], ['#9a3f22', '#a86a2c', '#7c2f1e'][i % 3]!, 0.12), ...patch(X.F, [[c - 0.2, c - 0.02, y - 0.05, y + 0.12], [c + 0.05, c + 0.24, y - 0.16, y - 0.02]], ['#c9a04a', '#6f8040', '#d0c5a8'][i % 3]!, 0.13)]; })];
};
const skyline = (X: Side, s0: number, s1: number): RoofPart[] => {
  const n = Math.max(5, Math.round((s1 - s0) / 0.42)), w = (s1 - s0 - 0.24) / n;
  return [...patch(X.F, [[s0 + 0.12, s1 - 0.12, 0.7, 2.92]], '#26364f', 0.1), ...patch(X.F, [[s0 + 0.12, s1 - 0.12, 1.75, 2.1]], '#6d5a63', 0.105), ...patch(X.F, range(n).map((i): Box => [s0 + 0.14 + i * w, s0 + 0.1 + (i + 0.86) * w, 0.7, 1.25 + ((i * 7) % 5) * 0.27]), '#171d29', 0.11), ...patch(X.F, range(n * 2).map((i): Box => { const s = s0 + 0.2 + ((i * 0.5) % n) * w, y = 0.85 + ((i * 5) % 7) * 0.17; return [s, s + 0.09, y, y + 0.07]; }), '#c3a562', 0.12)];
};

export function partsBlock(): RoofPart[] {
  const K = kit(NO_HN), { slab } = K, B = HO.block, W = K.west(HO.front, B.b0, 0), N = K.back(HO.front, B.a1, B.b0), S = K.front(HO.front, B.a1, 0), E = K.east(B.a1, B.b0, 0), P = B.plant;
  const west = [-19.7, -13.75, -9.75, -3.65], north = range(12).map((i) => 8.3 + i * 4), cuts = (X: Side, list: readonly number[], w: number): [number, number][] => list.map((a) => X.s(a)).sort((p, q) => p - q).map((s) => [s - w / 2 - 0.03, s + w / 2 + 0.03]);
  return [
    ...west.flatMap((b) => strip(W, b, 2.75, 5.55, 10.2, 11.35, 6)), ...bands(W, cuts(W, west, 2.75), [7.1, 7.75], [10.75, 11.2]), ...north.flatMap((a) => strip(N, a, 2.75, 5.55, 10.2, 11.35, 6)), ...bands(N, cuts(N, north, 2.75), [7.1, 7.75], [10.75, 11.2]),
    ...north.flatMap((a) => strip(S, a, 2.75, 5.55, 10.2, 5.6, 8, false)), ...[-15, -7.5].flatMap((b) => strip(E, b, 2.75, 5.55, 10.2, 5.6, 8, false)), ...[W, N, S, E].map((X) => bar(X.F, 0, len(X), B.top - 0.15, B.top + 0.45, 0.1, BROWN)), ...flatRoof(K, [P.a0, P.b0, P.a1, P.b1], P.top, ROOF, BROWN),
    ...shops(K, W, B.b0, 0, [[-21.9, -21.3], [-18.2, -17.4], [-16.1, -15.4], [-12.35, -11.5], [-8.2, -7.2], [-5.9, -5.1], [-2.2, -0.05]], [{ p: -21.2, q: -18.3, kind: 'entry', awning: true }, { p: -15.3, q: -12.45, kind: 'shop', awning: true, n: 2 }, { p: -11.4, q: -8.3, kind: 'shop', awning: true, n: 2 }, { p: -5.0, q: -2.3, kind: 'food', awning: true }], false),
    ...glassDoor(W.F, W.s(-19.1), 1.0, 2.35, FRAME, GLASS, 0.1, 0.32), ...patch(W.F, [[W.s(-21.1), W.s(-19.7), 0.5, 2.9]], '#6e3a2a', 0.06), ...sign(W, -19.6, 4.5, 0.46, 'SPUD AND BONE', WHITE, 4.0), ...painted(W.F, [[[W.s(-18.6), 5.12], [W.s(-17.7), 5.36], [W.s(-16.9), 5.12], [W.s(-17.7), 5.2]]], '#c9b878', 0.13),
    slab(-0.35, -21.0, HO.front, -18.6, 0, 0.3, '#99948a'), K.hull('#99948a', ...([[-0.35, -18.6, 0.3], [HO.front, -18.6, 0.3], [-0.35, -17.15, 0.02], [HO.front, -17.15, 0.02], [-0.35, -18.6, 0], [HO.front, -18.6, 0], [-0.35, -17.15, 0], [HO.front, -17.15, 0]] as P3[])),
    ...([[K.west(-0.32, -21.0, -17.2), 3.8], [K.back(-0.32, HO.front, -20.97), 1.6]] as const).flatMap(([X, m]) => { const n = Math.round(m / 0.9); return [...[0.72, 1.12].map((y) => bar(X.F, 0, m, y, y + 0.05, 0.03, RED, -0.02)), ...range(n + 1).map((i) => { const s = Math.min(m - 0.03, 0.03 + (i * m) / n); return bar(X.F, s - 0.025, s + 0.025, 0.02, 1.15, 0.03, RED, -0.02); })]; }),
    ...shops(K, N, HO.front, B.a1, [[1.3, 6.5], ...range(11).map((i): [number, number] => [9.9 + i * 4, 10.7 + i * 4]), [53.0, 53.8]], north.map((a, i): Bay => ({ p: a - 1.45, q: a + 1.45, kind: i === 9 ? 'entry' : i > 1 ? 'blind' : 'shop', awning: i < 2, n: 2 })), false),
    ...glassDoor(N.F, N.s(44.3), 1.0, 2.35, FRAME, GLASS, 0.06), ...sign(N, 4.0, 7.35, 0.85, 'COURTYAWN', WHITE, 4.9, 0.14, 0.2), ...sign(N, 4.0, 6.6, 0.4, 'NAPS BY THE NIGHT', RED, 3.4, 0.14, 0.22), ...sign(N, 3.6, 4.5, 0.42, 'SPUD AND BONE', WHITE, 3.6),
    ...[13.5, 19.5, 25.5, 32, 38.5, 50].flatMap((a, i) => bush(K, a, B.b0 - 1.35, 0.95 + (i % 3) * 0.12, 1.05 + (i % 2) * 0.35, i * 3 + 1)),
  ];
}
export function partsShops(): RoofPart[] {
  const K = kit(NO_HP), [b0, b1] = HO.seam as readonly [number, number], W = K.west(HO.front, b0, b1), E = K.east(HO.end, b0, b1), N = K.back(HO.block.a1, HO.end, b0);
  return [
    ...shops(K, W, b0, b1, [[0.02, 0.4], [5.2, 5.8], [11.1, 11.7], [17.2, 17.63]], [{ p: 0.5, q: 5.1, kind: 'food', awning: true }, { p: 5.9, q: 9.0, kind: 'food', awning: true }, { p: 9.05, q: 11.0, kind: 'entry', awning: true }, { p: 11.8, q: 14.6, kind: 'shop', awning: true, n: 2 }, { p: 14.65, q: 17.1, kind: 'entry', awning: true }]),
    ...glassDoor(W.F, W.s(10.0), 0.95, 2.3, FRAME, '#30383c', 0.05), ...glassDoor(W.F, W.s(15.9), 0.95, 2.3, FRAME, '#30383c', 0.05), ...flatRoof(K, [HO.front, b0 + 0.02, HO.end, b1], HO.podium, ROOF, FASCIA, 'we'),
    ...[E, N].flatMap((X) => [bar(X.F, 0, len(X), 5.5, HO.podium + 0.05, 0.12, BROWN)]), bar(E.F, 5, 9, 0.02, 3, 0.08, '#6e6f6e'), ...patch(E.F, range(5).map((i): Box => [5, 9, 0.5 + i * 0.5, 0.54 + i * 0.5]), '#55575a', 0.1),
    ...[14.8, 17.2].flatMap((b, i) => [K.slab(1.9, b - 0.05, 2.0, b + 0.05, HO.podium, 12.6, '#b9bbba'), K.hull(i ? '#a03236' : '#3b4a6e', [1.95, b + 0.05, 12.2], [1.95, b + 0.05, 10.6], [2.0, b + 0.75, 11.6], [2.0, b + 0.6, 9.9], [1.9, b + 0.45, 10.9])]),
  ];
}
export function partsTower(): RoofPart[] {
  const K = kit(NO_HS), { slab } = K, T = HO.tower, b0 = HO.seam[1], y0 = HO.podium + 0.1, W = K.west(HO.front, b0, HO.wood), S = K.front(HO.front, HO.end, HO.wood), E = K.east(HO.end, b0, HO.wood);
  const Tw = K.west(HO.front, T.bow.b0, T.bow.b1), Te = K.east(T.bow.a1, T.bow.b0, T.bow.b1), Ts = K.front(T.a0, T.a1, T.b1), Tn = K.back(T.a0, T.a1, T.b0), rows = 12, first = 13.6, side = [32.9, 37.2, 41.4], south = range(8).map((i) => 9.6 + i * 3.87), cuts = (X: Side, list: readonly number[], w: number): [number, number][] => list.map((a) => X.s(a)).sort((p, q) => p - q).map((s) => [s - w / 2 - 0.03, s + w / 2 + 0.03]);
  const corner = (a0: number, a1: number, c0: number, c1: number, west: boolean, north: boolean): RoofPart[] => {
    const X = west ? K.west(a0, c0, c1) : K.east(a1, c0, c1), Z = north ? K.back(a0, a1, c0) : K.front(a0, a1, c1), R = west ? K.west(T.a0, c0, c1) : K.east(T.a1, c0, c1), l = len(X), m = len(Z), up = range(15).map((k) => y0 + 0.15 + k * FLOOR + (k > 1 ? 1.4 : 0)).filter((y) => y < T.top - 2.5);
    return [...up.map((y) => slab(a0, c0, a1, c1, y - 0.24, y, SLAB)), ...patch(X.F, up.flatMap((y): Box[] => [[0, l, y + 0.95, y + 1.02], [0, l, y + 0.1, y + 0.16]]), RAIL, 0.02), ...patch(X.F, up.map((y): Box => [0, l, y + 0.16, y + 0.95]), '#5d666c', 0.01), ...patch(Z.F, up.map((y): Box => [0, m, y + 0.1, y + 1.02]), '#6a7379', 0.01), sheet(R, 0.05, len(R) - 0.05, y0, T.top - 0.4, { w: len(R) - 0.9, h: 2.1, every: len(R) - 0.1, floor: FLOOR, sill: 0.3 }, BROWN), slab(a0, c0, a1, c1, T.top - 0.35, T.top + 0.4, BROWN)];
  };
  return [
    ...side.flatMap((b) => [...strip(Tw, b, 2.65, y0, 12.05, first, rows), ...strip(Te, b, 2.65, y0, 12.05, first, rows)]), ...south.flatMap((a) => [...strip(Ts, a, 2.65, y0, 12.05, first, rows), ...strip(Tn, a, 2.65, y0, 12.05, y0, 15, false)]), ...[Tw, Te].flatMap((X) => bands(X, cuts(X, side, 2.65), [7.4, 8.1], [12.6, 13.4])), ...bands(Ts, cuts(Ts, south, 2.65), null, [12.6, 13.4]),
    ...corner(HO.front, T.a0, T.b0, T.bow.b0, true, true), ...corner(HO.front, T.a0, T.bow.b1, T.b1, true, false), ...corner(T.a1, T.bow.a1, T.b0, T.bow.b0, false, true), ...corner(T.a1, T.bow.a1, T.bow.b1, T.b1, false, false),
    ...[Tw, Te, Ts, Tn].map((X) => bar(X.F, 0, len(X), T.top - 0.35, T.top + 0.4, 0.08, BROWN)), ...flatRoof(K, [T.roof.a0, T.core.b0, T.core.a1, T.roof.b1], T.core.top, ROOF, BROWN), ...sign(Ts, 5.4, 10.6, 0.9, 'COURTYAWN', WHITE, 4.8, 0.14, 0.2), ...sign(Ts, 5.4, 9.7, 0.45, 'NAPS BY THE NIGHT', RED, 3.6, 0.14, 0.22),
    ...painted(Ts.F, [disc(Ts.s(5.2), 47.6, 1.7, 14).map(([s, y]): Pt => [s, 47.6 + (y - 47.6) * 0.62])], '#7d2f33', 0.06), ...sign(Ts, 5.2, 47.25, 0.62, 'COURTYAWN', WHITE, 2.9, 0.08, 0.18),
    ...shops(K, W, b0, HO.wood, [[17.68, 17.95], [23.4, 23.95], [29.85, 30.4], [36.45, 37.1], [41.25, 41.9], [48.2, 48.6], [54.85, 55.4], [56.75, 57]], [
      { p: 18.05, q: 20.6, kind: 'entry', awning: true, text: 'NINE OAK' }, { p: 20.65, q: 23.3, kind: 'sales', awning: true, text: 'ON YONGE' }, { p: 24.05, q: 26, kind: 'sales', awning: true }, { p: 26.05, q: 29.75, kind: 'shop', awning: true, n: 3, text: 'NINE OAK' }, { p: 30.5, q: 36.35, kind: 'sales', awning: true, text: 'NINE OAK ON YONGE' },
      { p: 37.2, q: 41.15, kind: 'entry', awning: true }, { p: 42, q: 48.1, kind: 'shop', awning: true, n: 4 }, { p: 48.7, q: 54.75, kind: 'shop', awning: true, n: 4 }, { p: 55.5, q: 56.65, kind: 'shop', awning: true, n: 1 },
    ]),
    ...[38.35, 39.95].flatMap((b) => glassDoor(W.F, W.s(b), 1.3, 2.4, '#55595b', '#4f5b60', 0.06)), ...glassDoor(W.F, W.s(19.4), 0.95, 2.35, FRAME, '#30383c', 0.05), ...sign(W, 45.05, 2.6, 0.24, 'CORNER CUP', '#c98a4a', 2.2, 0.12), ...patch(W.F, [[W.s(44.4), W.s(45.3), 1.1, 2.3]], '#b9bdb8', 0.11),
    ...shops(K, S, HO.front, HO.end, [[1.3, 1.6], [2.9, 3.4], [7.7, 8.2], [11.9, 12.5], [16, 16.6], [20.3, 21], [24.8, 25.3], [29, 29.6], [33.2, 33.8], [37.5, 38], [42.6, 43.1], [46.4, 47], [50.2, 50.8], [54.2, 57.5]], [
      { p: 1.65, q: 2.85, kind: 'entry', awning: true }, { p: 3.5, q: 7.6, kind: 'shop', awning: true, n: 3 }, { p: 8.3, q: 11.8, kind: 'shop', awning: true, n: 2 }, { p: 12.6, q: 15.9, kind: 'blind', awning: true, n: 2 }, { p: 16.7, q: 20.2, kind: 'blind', awning: true, n: 2 }, { p: 21.1, q: 24.7, kind: 'entry' },
      ...([[25.4, 28.9], [29.7, 33.1], [33.9, 37.4], [38.1, 42.5], [43.2, 46.3], [47.1, 50.1], [50.9, 54.1]] as const).map(([p, q]): Bay => ({ p, q, kind: 'blind', n: 2 })),
    ]),
    ...glassDoor(S.F, S.s(2.25), 1.0, 2.4, '#55595b', GLASS, 0.06), ...glassDoor(S.F, S.s(22.4), 1.0, 2.35, '#55595b', '#30383c', 0.06), ...glassDoor(S.F, S.s(23.45), 1.0, 2.35, '#55595b', '#30383c', 0.06), ...sign(S, 5.55, 2.25, 0.34, 'CORNER CUP', '#c98a4a', 3.0, 0.12),
    bar(E.F, 0, len(E), 5.5, HO.podium + 0.05, 0.12, BROWN), ...flatRoof(K, [HO.front, b0, HO.end, HO.wood], HO.podium, ROOF, FASCIA, 'wse'), slab(53, 40, 57, 49, HO.podium, 9.0, '#93836d'), slab(52.9, 39.9, 57.1, 49.1, 9.0, 9.2, BROWN),
  ];
}
