import type { RoofPart } from '../../appearance/profile.ts';
import { bar, disc, houseKit, range, type P3, type Side } from './baldwin-north-pieces.ts';
import { band, len, ribbon, sheet } from './elm-street-pieces.ts';
import { LV, NO_LV } from './gerrard-south-plan.ts';
import { letters, painted, patch, type Pt } from './shop-walls.ts';

export const DARK = '#2b3037', ROOF = '#777a7b', TRIM = '#4d5360';
const LOWER = '#4b5561', UPPER = '#8593a1', BOX = '#ccd0d4', SEAM = '#b3b8bd', ORANGE = '#a84f24', SLATE = '#343b44', FRAME = '#3a4149', GLASS = '#4a5860', PALE = '#d8dadb', RAIL = '#65737a', METAL = '#8b9399', RED = '#b8322f', GREEN = '#4b8a4a', SNOW = '#cfd0cc', INK = '#22262b';
const K = houseKit(NO_LV, { brick: DARK, mortar: '#23272d', frame: FRAME, sill: false, surface: 'panel' }), { hull, slab } = K, { core: C, body: V, rim: R, shop: H, drive: D } = LV;
type Span = readonly [a0: number, b0: number, a1: number, b1: number];
const span = (S: Side, p: number, q: number): [number, number] => { const s = S.s(p), t = S.s(q); return s < t ? [s, t] : [t, s]; };
const around = ([a0, b0, a1, b1]: Span): Side[] => [K.back(a0, a1, b0), K.west(a0, b0, b1), K.front(a0, a1, b1), K.east(a1, b0, b1)];

const curtain = (S: Side, y0: number, y1: number, colour: string, s0 = 0, s1 = len(S)): RoofPart => { const n = Math.max(1, Math.round((s1 - s0) / 1.35)), w = (s1 - s0) / n; return sheet(S, s0, s1, y0, y1, { w: w * 0.84, h: 2.3, every: w, floor: LV.floor, sill: 0.4 }, colour); };
const balconies = (S: Side, p: number, q: number, y0: number, y1: number, colour: string): RoofPart => { const [s0, s1] = span(S, p, q), n = Math.max(1, Math.round((s1 - s0) / 4.6)), w = (s1 - s0) / n; return sheet(S, s0, s1, y0, y1, { w: w - 0.08, h: 1.62, every: w, floor: LV.floor, sill: 1.2 }, colour); };
const hung = (o: Span, y0: number, y1: number): RoofPart[] => [slab(...o, y0, y1, UPPER), slab(o[0] + 0.2, o[1] + 0.2, o[2] - 0.2, o[3] - 0.2, y1, y1 + 0.06, ROOF), under(o, y0), ...around(o).map((S) => curtain(S, y0 + 0.1, y1 - 0.3, UPPER))];
const under = ([a0, b0, a1, b1]: Span, y: number): RoofPart => slab(a0 + 0.05, b0 + 0.05, a1 - 0.05, b1 - 0.05, y - 0.12, y, ORANGE);

function tower(): RoofPart[] {
  const N = K.back(C.a0, C.a1, C.b0), S = K.front(C.a0, C.a1, C.b1), W = K.west(C.a0, C.b0, C.b1), E = K.east(C.a1, C.b0, C.b1), y0 = LV.foot, { cut, over, top, floor } = LV, [nw, sw, ne, se] = [LV.nw, LV.sw, LV.ne, LV.se];
  const lower = (o: Span): RoofPart[] => around(o).map((X) => curtain(X, y0, cut - 0.2, LOWER));
  const terrace = (X: Side, p: number, q: number, n: number, colour: string): RoofPart[] => range(n).map((k) => K.on(X, p, q, y0 + k * floor - 0.06, y0 + k * floor + 1.05, 1.1, colour, 0.9)).concat(range(n).map((k) => K.on(X, p, q, y0 + k * floor - 0.2, y0 + k * floor - 0.02, 1.1, '#5d6484')));
  return [
    ...lower(nw), ...lower(sw), ...lower(ne),
    balconies(N, 17, 31, y0, cut, '#6d7882'), balconies(N, 17, 31, cut + 1.8, over, '#b9bfc4'), balconies(N, 17, 31, over, top - 7, '#8a96a1'), curtain(N, top - 7, top, UPPER, ...span(N, 17, 31)), curtain(N, y0, cut, LOWER, ...span(N, 31, 44.5)), balconies(N, 31, 44.5, cut, top, '#8a96a1'), curtain(W, y0, top, LOWER), curtain(E, y0, cut, LOWER), curtain(E, cut, top, UPPER),
    balconies(S, 18, 25, y0, top - 9, '#b7bcbf'), balconies(S, 25, 44, y0, cut, '#7f8a92'), curtain(S, y0, cut, LOWER, ...span(S, 44, 52)), balconies(S, 25, 52, cut, over, '#b7bcbf'), ...terrace(N, 17.2, 31, 3, '#5b656f'), ...terrace(S, 18.2, 44, 3, '#9aa1a6'),
    ...hung([nw[0] - 0.7, nw[1] - 0.6, nw[2], nw[3]], over, top + 0.3), ...hung([sw[0], sw[1], sw[2], sw[3] + 0.4], over + 1, top - 1), ...hung([ne[0], ne[1] - 0.6, ne[2] + 0.4, ne[3]], over, top - 0.5), ...hung([se[0], se[1] - 0.3, se[2] + 0.5, se[3] + 0.4], over, top - 1),
    ...LV.boxes.flatMap(([a0, b0, a1, b1, p, q]) => [slab(a0, b0, a1, b1, p, q, BOX), under([a0, b0, a1, b1], p), ...around([a0, b0, a1, b1]).flatMap((X) => [band(X, 0, len(X), p, q, 0.05, BOX, { surface: 'panel', mortar: SEAM, closed: false }), ...patch(X.F, range(5).flatMap((k) => [0.3, 0.7].map((u, i) => { const s = len(X) * u; return [s - 0.9, s + 0.9, p + 2 + k * 3.4 + i * 0.5, p + 2.2 + k * 3.4 + i * 0.5] as const; })), '#8a9299', 0.08)])]),
  ];
}

function eaves([y0, y1]: readonly [number, number], drop: number, sides: string, ends: { n?: number } = {}): RoofPart[] {
  const o = { a0: R.a0, a1: ends.n ?? R.a1, b0: R.b0, b1: R.b1 }, i = { a0: V.a0 + 0.1, a1: ends.n ?? V.a1, b0: V.b0 + 0.1, b1: V.b1 - 0.1 };
  const quads: Record<string, readonly (readonly [number, number])[]> = { n: [[o.a0, o.b0], [o.a1, o.b0], [i.a1, i.b0], [i.a0, i.b0]], w: [[o.a0, o.b0], [o.a0, o.b1], [i.a0, i.b1], [i.a0, i.b0]], s: [[o.a0, o.b1], [R.a1, o.b1], [V.a1, i.b1], [i.a0, i.b1]] };
  return [...sides].flatMap((k) => { const q = quads[k]!; return [hull(DARK, ...q.flatMap(([a, b]): P3[] => [[a, b, y0], [a, b, y1]])), hull(ORANGE, ...q.flatMap(([a, b], n): P3[] => (n < 2 ? [[a, b, y0], [a, b, y0 - 0.04]] : [[a, b, y0], [a, b, y0 - drop]])))]; });
}
const skyline = (S: Side, s: number, y: number, w: number): RoofPart[] => [...patch(S.F, [0.5, 0.75, 0.42, 0.9, 0.6, 0.35, 0.7, 0.55, 1, 0.45, 0.8, 0.5].map((h, i) => [s + (i * w) / 12, s + ((i + 0.82) * w) / 12, y, y + h * 0.75] as const), PALE, 0.12), ...painted(S.F, [[[s + w * 0.36, y], [s + w * 0.385, y], [s + w * 0.3725, y + 1.35]] as Pt[], disc(s + w * 0.3725, y + 0.86, 0.13, 8)], PALE, 0.13)];
const open24 = (S: Side, s: number, y: number): RoofPart[] => [...painted(S.F, [disc(s, y, 0.62, 12)], RED, 0.12), ...painted(S.F, [disc(s, y, 0.52, 12)], PALE, 0.13), ...letters(S.F, s, y + 0.06, 0.24, 'OPEN', RED, 0.15, 0.85), ...letters(S.F, s, y - 0.32, 0.3, '24H', RED, 0.15, 0.85)];
const grocer = (S: Side, s: number): RoofPart[] => [bar(S.F, s - 1.9, s + 1.9, 2.95, 5.1, 0.2, INK), ...letters(S.F, s, 4.15, 0.85, 'GRABBA', RED, 0.23, 3.7, 0.22), ...letters(S.F, s, 3.62, 0.38, 'FRESH FOOD', GREEN, 0.23, 2.2), ...letters(S.F, s, 3.08, 0.4, '24H', RED, 0.23, 1.6)];

function podium(): RoofPart[] {
  const W = K.west(V.a0, V.b0, V.b1), N = K.back(V.a0, V.a1, V.b0), S = K.front(V.a0, V.a1, V.b1), [low, mid, top] = LV.slabs, glass = (X: Side, y0: number, y1: number, s0 = 0, s1 = len(X)): RoofPart => sheet(X, s0, s1, y0, y1, { w: 1.02, h: y1 - y0 - 0.5, every: 1.2, floor: y1 - y0, sill: 0.25 }, METAL);
  const rail = (X: Side, y: number, s0 = 0, s1 = len(X)): RoofPart => bar(X.F, s0, s1, y, y + 1.02, 0, RAIL, -0.05), rw = K.west(R.a0 + 0.1, R.b0 + 0.1, R.b1), rn = K.back(R.a0 + 0.1, R.a1, R.b0 + 0.1), rs = K.front(R.a0 + 0.1, R.a1, R.b1 - 0.1);
  return [
    ...eaves(low, 0.3, 'nw', { n: H.a1 }), ...eaves(mid, 0.75, 'nw'), ...eaves(top, 1.2, 'nws'), glass(W, low[1], mid[0] - 0.6), glass(W, mid[1], top[0] - 1.1), glass(N, mid[1], top[0] - 1.1), glass(N, low[1], mid[0] - 0.6, ...span(N, V.a0, H.a1)), glass(S, 6.9, 10), glass(S, 10, top[0] - 1.1),
    rail(rw, low[1]), rail(rn, low[1], ...span(rn, R.a0 + 0.1, H.a1)), rail(rw, mid[1]), rail(rn, mid[1]), ...[rw, rn, rs].map((X) => rail(X, top[1])),
  ];
}

function shops(): RoofPart[] {
  const W = K.west(H.a0, H.b0, LV.south), N = K.back(H.a0, H.a1, H.b0), l = len(W), n = len(N), F = W.F, sb = (b: number): number => W.s(b), sa = (a: number): number => N.s(a);
  const food = ['#8c5a35', '#b7783a', '#6f8a3f', '#9b3b2c', '#c49a4a', '#75502f', '#5f7f3c', '#a8552f'];
  return [
    ...([[W, l], [N, n]] as const).flatMap(([X, m]) => [bar(X.F, 0, m, 2.95, 5.4, 0.06, SLATE), bar(X.F, 0, m, 2.6, 2.95, 0.85, DARK), bar(X.F, 0, m, 0, 0.28, 0.1, SLATE)]), ribbon(W, 0.1, l - 0.1, 0.28, 2.6, 12, FRAME, GLASS), ribbon(N, 0.1, n - 0.1, 0.28, 2.6, 13, FRAME, GLASS),
    ...range(8).flatMap((i) => patch(N.F, [[sa(28.5) + i * 2.9, sa(28.5) + i * 2.9 + 2.6, 0.95, 2.45]], food[i]!, 0.21)), ...range(4).flatMap((i) => patch(F, [[sb(2.6) + i * 1.55, sb(2.6) + i * 1.55 + 1.4, 0.95, 2.45]], food[(i * 3 + 1) % 8]!, 0.21)), bar(N.F, sa(30.6), sa(4.8), 0.6, 0.9, 0.18, RED), ...patch(N.F, [[sa(4.6), sa(0.8), 0.5, 2.5]], INK, 0.17), ...['FRESH FOOD', 'ALL DAY', 'ALL NIGHT'].flatMap((t, i) => letters(N.F, sa(2.7), 1.95 - i * 0.6, 0.42, t, PALE, 0.19, 3.4)),
    ...([[11.6, 13.4], [21.2, 23]] as const).flatMap(([p, q]) => [K.on(W, p, q, 0.02, 2.55, 0.17, FRAME), ...[0, 1].map((i) => K.on(W, p + 0.1 + i * 0.85, p + 0.85 + i * 0.85, 0.14, 2.42, 0.185, '#62747c'))]),
    ...grocer(W, sb(12.4)), ...open24(W, sb(9.2), 4.0), ...skyline(W, sb(2.4), 3.2, 5.6), ...grocer(N, sa(12.4)), ...open24(N, sa(3.6), 4.0), ...skyline(N, sa(9.8), 3.2, 5), ...skyline(N, sa(30), 3.2, 6), ...letters(F, sb(25.6), 3.85, 0.62, 'EGG HEADS CAFE', PALE, 0.12, 5.4), ...letters(F, sb(25.6), 3.35, 0.28, 'BREAKFAST AND LUNCH', PALE, 0.12, 4.4), ...painted(F, [disc(sb(22.3), 4.15, 0.36, 10)], PALE, 0.12), ...painted(F, [disc(sb(22.3), 4.15, 0.24, 10)], SLATE, 0.13),
    ...letters(K.west(R.a0, R.b0, R.b1).F, 3.4, 5.62, 0.36, 'THE LIVMORE', PALE, 0.03, 2.6),
  ];
}
function lobby(): RoofPart[] {
  const N = K.back(H.a1, LV.lobby, H.b0), n = 14, w = len(N) / n, y1 = 8.0, ball = (a: number, b: number, y: number, r: number): RoofPart => hull(SNOW, ...[[-1, 0], [-0.62, 0.78], [0, 1], [0.62, 0.78], [1, 0]].flatMap(([v, k]) => range(k ? 7 : 1).map((i): P3 => [a + r * k! * Math.cos(i * 0.898 + v!), b + r * k! * Math.sin(i * 0.898 + v!), y + r * v!])));
  const man = (a: number, b: number, rs: readonly number[]): RoofPart[] => { let y = 0; const parts = rs.map((r) => { const p = ball(a, b, y + r * 0.92, r); y += r * 1.72; return p; }); return [...parts, slab(a - 0.24, b - 0.24, a + 0.24, b + 0.24, y - 0.02, y + 0.42, INK), slab(a - 0.4, b - 0.4, a + 0.4, b + 0.4, y - 0.04, y + 0.04, INK), hull('#b5642c', [a, b - rs.at(-1)! - 0.28, y - rs.at(-1)! * 0.8], [a - 0.07, b - rs.at(-1)! * 0.9, y - rs.at(-1)! * 0.7], [a + 0.07, b - rs.at(-1)! * 0.9, y - rs.at(-1)! * 0.7], [a, b - rs.at(-1)! * 0.9, y - rs.at(-1)! * 0.95])]; };
  return [
    ...[0.12, 4.06].map((y): RoofPart => ({ type: 'stripWindows', colour: FRAME, glass: GLASS, windows: range(n).map((i) => ({ left: N.F.at(i * w, i % 2 ? 0.95 : 0.12), right: N.F.at((i + 1) * w, i % 2 ? 0.12 : 0.95), y, height: 3.92 })) })), bar(N.F, 0, len(N), y1, 8.72, 1.05, ORANGE), bar(N.F, 0, len(N), 0, 0.12, 1.0, SLATE),
    ...man(50.6, 0.1, [0.52, 0.46, 0.42, 0.38]), ...man(44.2, 0.0, [0.55, 0.36]), ...man(38.4, 0.1, [0.5, 0.46, 0.4]),
  ];
}
function back(): RoofPart[] {
  const N = K.back(D.a0, V.a1, H.b0), S = K.front(V.a0, V.a1, LV.south), we = K.east(D.a0, H.b0, LV.south), ew = K.west(D.a1, H.b0, LV.south), on = (p: number, q: number, y0: number, y1: number, out: number, c: string): RoofPart => K.on(S, p, q, y0, y1, out, c), no = (p: number, q: number, y0: number, y1: number, out: number, c: string): RoofPart => K.on(N, p, q, y0, y1, out, c), corner = K.west(H.a0, 27.8, LV.south);
  const board = K.back(D.a0 + 0.1, 57.6, 13.4), box = K.front(R.a0, 5, 31), side = K.west(R.a0, 27.6, 31);
  return [
    slab(D.a0 + 0.02, H.b0 + 0.02, D.a1 - 0.02, LV.south - 0.02, D.open - 0.1, D.open + 0.05, ORANGE), bar(we.F, 0, len(we), 0, D.open - 0.1, 0.05, DARK), bar(ew.F, 0, len(ew), 0, D.open - 0.1, 0.05, SLATE), slab(D.a0 + 0.1, 13.4, 57.6, 13.7, 3.4, D.open, DARK), ...letters(board.F, len(board) / 2, 4.62, 0.24, 'THE', PALE, 0.04, 1), ...letters(board.F, len(board) / 2, 4.0, 0.5, 'LIVMORE', PALE, 0.04, 3.4), ...range(3).flatMap((i) => [54, 59.4].map((a) => slab(a, 4.5 + i * 6.6, a + 0.9, 4.75 + i * 6.6, D.open - 0.16, D.open - 0.09, '#e6d9b0'))),
    no(D.a0, D.a1, D.open, 8.72, 0.08, ORANGE), no(D.a1, V.a1, 0, 8.72, 0.08, SLATE), ...patch(N.F, range(12).map((i) => [N.s(69.4), N.s(65), 0.8 + i * 0.42, 1.02 + i * 0.42] as const), '#454d57', 0.11), no(62, 63.1, 0.02, 2.2, 0.13, '#59626b'), no(63.6, 64.5, 0.02, 2.9, 0.35, INK), ...letters(N.F, N.s(64.05), 2.2, 0.2, 'PARKING', PALE, 0.37, 0.8), ...painted(N.F, [disc(N.s(63.4), 3.75, 0.5, 14)], '#2f5590', 0.4), no(63.1, 63.7, 3.45, 4.05, 0.38, DARK), ...letters(N.F, N.s(63.4), 3.45, 0.6, 'P', PALE, 0.43, 0.6),
    slab(R.a0, 27.6, 5, 31, 5.3, 8.8, DARK), slab(R.a0 + 0.05, 27.65, 4.95, 30.95, 5.18, 5.3, ORANGE), ...letters(box.F, len(box) / 2, 7.35, 0.3, 'THE', PALE, 0.04, 1.4), ...letters(box.F, len(box) / 2, 6.5, 0.68, 'LIVMORE', PALE, 0.04, 4.2), ...letters(side.F, len(side) / 2, 6.7, 0.4, 'LIVMORE', PALE, 0.04, 2.6),
    ribbon(S, ...span(S, V.a0, 5), 0.1, 5.1, 3, FRAME, GLASS), on(V.a0, 5, 2.75, 3.15, 0.2, DARK), ribbon(corner, 0, len(corner), 0.1, 2.6, 2, FRAME, GLASS), on(5, 24, 3.0, 5.5, 0.08, SLATE), on(5, 24, 2.6, 3.0, 0.3, DARK), on(5, 51.9, 5.5, 6.95, 0.35, SLATE), ...range(8).flatMap((i) => { const a = 5.3 + i * 2.35; return [on(a + 1.2, a + 2.35, 3.0, 5.5, 0.1, '#c4c7c8'), ...patch(S.F, range(4).map((k) => [...span(S, a + 1.3, a + 2.25), 3.2 + k * 0.3, 3.33 + k * 0.3] as const), '#8e9497', 0.13)]; }), ribbon(S, ...span(S, 5.4, 24), 0.15, 2.6, 8, FRAME, GLASS),
    on(24, 51.9, 0, 5.5, 0.08, DARK), on(25.6, 28.1, 0.05, 2.5, 0.12, INK), ...patch(S.F, range(10).map((i) => [...span(S, 25.7 + i * 0.25, 25.75 + i * 0.25), 0.1, 2.45] as const), '#5a636b', 0.15), on(D.a0, D.a1, D.open, 6.95, 0.35, SLATE), on(D.a1, V.a1, 5.5, 6.95, 0.35, SLATE), ...letters(S.F, S.s(57), 5.95, 0.5, 'LIVMORE', PALE, 0.38, 3.4), ...letters(S.F, S.s(57), 6.55, 0.2, 'THE', PALE, 0.38, 1),
    on(49.6, 50.6, 2.6, 4.6, 0.6, INK), ...letters(S.F, S.s(50.1), 3.9, 0.5, 'P', PALE, 0.63, 0.7), on(D.a1, V.a1, 0, 5.5, 0.08, SLATE), ...patch(S.F, range(36).map((i) => { const s = S.s(D.a1) + 0.3 + ((i * 0.618) % 1) * 7.4, y = 0.4 + ((i * 0.381) % 1) * 4.6; return [s, s + 0.16, y, y + 0.34] as const; }), '#6d6a5e', 0.11),
  ];
}
export const partsLivmore = (): RoofPart[] => [...tower(), ...podium(), ...shops(), ...lobby(), ...back()];
