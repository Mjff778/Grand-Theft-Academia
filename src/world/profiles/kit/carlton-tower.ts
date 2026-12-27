import type { RoofPart } from '../../appearance/profile.ts';
import { bar, disc, houseKit, painted, range, stroke, type P3, type Pt, type Side } from './baldwin-north-pieces.ts';
import { band, len, sheet } from './elm-street-pieces.ts';
import { letters, panes, patch, type Box, type Light } from './shop-walls.ts';
import { flatRoof } from './yonge-isabella-pieces.ts';
import { glassDoor, shopfront } from './yonge-wellesley-pieces.ts';
import { carlton, CT, NO_CT, type AB } from './yonge-college-plan.ts';

export const CONCRETE = '#96948f', ROOF = '#7f7b73';
const JOINT = '#7f7d78', WHITE = '#b2b3b2', SHADE = '#7f7d78', BRICK = '#3f424a', DARK = '#26292d', FRAME = '#34383d', GLASS = '#4b565d', NAVY = '#323b52', GRANITE = '#33373d', STEEL = '#908c88', CANOPY = '#b4b6b6', SOFFIT = '#abb0c4', RED = '#a5242b', ORANGE = '#c0562c', LIGHT = '#d9d8d3', YELLOW = '#c9bd4c', MAUVE = '#59597a', STALL = '#918e8c';
const K = houseKit(NO_CT, { brick: CONCRETE, mortar: JOINT, frame: FRAME, sill: false, surface: 'panel' }), { hull } = K, { slab: S, wing: G, deck: D, core: C, crown: Q } = CT, FLOOR = 3.15;
const span = (X: Side, p: number, q: number): [number, number] => { const s = X.s(p), t = X.s(q); return s < t ? [s, t] : [t, s]; };
const say = (X: Side, s: number, y: number, size: number, text: string, colour: string, room: number, out: number, bold = 0.2): RoofPart[] => letters(X.F, s, y, size, text, colour, out, room, bold);
const plain = (X: Side, y0: number, y1: number, colour: string): RoofPart => band(X, -0.03, len(X) + 0.03, y0, y1, 0.04, colour, { closed: false });

function crate(X: Side, s0: number, s1: number, n: number, y0: number, floors: number, out: number = CT.fin): RoofPart[] {
  const w = (s1 - s0) / n, y1 = y0 + floors * FLOOR;
  return [
    ...range(n).map((i) => sheet(X, s0 + i * w + 0.14, s0 + (i + 1) * w - 0.14, y0, y1, { w: (w - 0.4) / 4 - 0.09, h: 1.45, every: (w - 0.4) / 4, floor: FLOOR, sill: 1.15, start: (w - 0.4) / 8 + 0.06 }, BRICK)),
    ...range(n + 1).map((i) => bar(X.F, s0 + i * w - 0.14, s0 + i * w + 0.14, y0, y1 + 0.2, out, WHITE, 0)), ...range(floors + 1).map((k) => bar(X.F, s0, s1, y0 + k * FLOOR - 0.36, y0 + k * FLOOR, out - 0.06, CONCRETE, 0)),
  ];
}
function tower(): RoofPart[] {
  const y0 = CT.podium, base = 14.9, n = 14, W = K.west(S.a0, S.b0, S.b1), SW = K.front(S.a0, CT.bend, S.b1), R = K.west(CT.bend, S.b1, CT.south[0]), F = K.side([CT.bend, CT.south[0]], [G.a1, CT.south[1]]), E = K.east(G.a1, G.b0, CT.south[1]), I = K.east(S.a1, S.b0, G.b0), Z = K.back(S.a1, G.a1, G.b0), N = K.back(S.a0, S.a1, S.b0), l = len(F), e = base + n * FLOOR;
  const small = (X: Side, every: number, w: number): RoofPart => sheet(X, 0, len(X), y0, S.top - 1.2, { w, h: 1.45, every, floor: FLOOR, sill: 1.55 }, CONCRETE);
  return [
    ...crate(W, 0.5, 44.6, 8, base, n), ...crate(F, 0.3, l - 2.6, 5, base, n), ...[SW, R].map((X) => plain(X, y0, S.top + 0.4, WHITE)), band(F, l - 2.45, l, y0, S.top + 0.4, 0.3, WHITE), small(E, 3.4, 1.5), small(Z, 4.2, 1.7),
    ...range(4).map((i) => { const w = len(I) / 4; return sheet(I, i * w + 0.2, (i + 1) * w - 0.2, y0, S.top - 1.2, { w: (w - 0.5) / 3 - 0.1, h: 1.6, every: (w - 0.5) / 3, floor: FLOOR, sill: 1.6 }, BRICK); }), ...range(5).map((i) => { const s = Math.min(len(I) - 0.2, Math.max(0.2, (i * len(I)) / 4)); return bar(I.F, s - 0.2, s + 0.2, y0, S.top, 0.3, CONCRETE); }),
    plain(N, D.top, S.top + 0.4, WHITE), sheet(N, 4.2, 17.6, D.top + 0.4, S.top - 1.2, { w: 1.3, h: 1.45, every: 1.6, floor: FLOOR, sill: 1.15 }, BRICK), plain(K.west(D.a0, D.b0, S.b0), y0, D.top + 0.4, WHITE), plain(K.east(D.a1, D.b0, S.b0), y0, D.top + 0.4, WHITE),
    ...[W, F, E, I, Z, N, SW, R].map((X) => bar(X.F, 0, len(X), e + 0.3 > S.top - 1.1 ? e : S.top - 1.1, S.top + 0.5, 0.2, WHITE)), ...flatRoof(K, [C.a0, C.b0, C.a1, C.b1], C.top, ROOF, SHADE), ...flatRoof(K, [Q.a0, C.b0, Q.a1, Q.b1], Q.top, ROOF, SHADE),
    ...[K.west(C.a0, C.b0, C.b1), K.front(C.a0, C.a1, C.b1), K.east(C.a1, C.b0, C.b1)].map((X) => sheet(X, 0, len(X), S.top, C.top, { w: 1.1, h: 0.9, every: 5.2, floor: C.top - S.top, sill: 4.6 }, SHADE)),
  ];
}
function hexagons(X: Side, s0: number, n: number, y0: number, skip: (s: number, y: number) => boolean): RoofPart[] {
  const every = 1.85, odd = [0, 1.2, 2.4, 3.6, 4.8, 6.0], even = [0.6, 3.0, 5.4], w = 0.45, out = 0.02;
  const slots = range(n).flatMap((i) => (i % 2 ? even : odd).map((y): Pt => [s0 + i * every, y0 + y])).filter(([s, y]) => !skip(s, y));
  const lines = range(n - 1).flatMap((i) => range(3).flatMap((k): Pt[][] => {
    const o = i % 2 ? 1 : 0, a = s0 + i * every + w, b = s0 + (i + 1) * every - w, lo = y0 + k * 2.4, mid = lo + 0.6;
    return [lo, lo + 1.2].filter((y) => !skip((a + b) / 2, y)).map((y) => stroke([a, o ? mid : y, b, o ? y : mid, 0.035, 0.035]));
  }));
  return [...patch(X.F, slots.map(([s, y]): Box => [s - w, s + w, y - 0.13, y + 0.13]), DARK, out + 0.004), ...painted(X.F, lines, JOINT, out)];
}
const boards = (X: Side, s0: number, s1: number, y0: number, y1: number, rows: readonly (readonly [text: string, colour: string])[]): RoofPart[] => {
  const h = (y1 - y0) / (rows.length + 1);
  return [bar(X.F, s0, s1, y0, y1, 0.3, '#b9bcbe'), ...patch(X.F, range(rows.length).map((i): Box => [s0, s1, y0 + (i + 1) * h - 0.03, y0 + (i + 1) * h + 0.03]), GRANITE, 0.31), ...rows.flatMap(([t, c], i) => say(X, (s0 + s1) / 2, y1 - (i + 1) * h + h * 0.32, h * 0.34, t, c, s1 - s0 - 0.5, 0.312))];
};
const poster = (X: Side, s0: number, s1: number, y0: number, y1: number, left: readonly [string, string], right: readonly [string, string]): RoofPart[] => {
  const m = (s0 + s1) / 2, w = m - s0, h = y1 - y0;
  return [bar(X.F, s0 - 0.08, s1 + 0.08, y0 - 0.08, y1, 0.2, STEEL), ...patch(X.F, [[s0, m, y0, y1]], MAUVE, 0.21), ...patch(X.F, [[m, s1, y0, y1]], YELLOW, 0.21), ...painted(X.F, [disc(s0 + w * 0.55, y0 + h * 0.66, h * 0.26, 12), [[s0 + w * 0.2, y0 + h * 0.36], [s0 + w * 0.92, y0 + h * 0.36], [s0 + w * 0.74, y0 + h * 0.56], [s0 + w * 0.36, y0 + h * 0.56]]], '#8d7f92', 0.222), ...left.flatMap((t, i) => say(X, s0 + w / 2, y0 + h * (0.2 - i * 0.15), h * 0.115, t, YELLOW, w - 0.6, 0.224, 0.24)), ...right.flatMap((t, i) => say(X, m + w / 2, y0 + h * (0.62 - i * 0.2), h * 0.14, t, MAUVE, w - 0.8, 0.224, 0.24))];
};

function yonge(): RoofPart[] {
  const X = K.west(CT.front, CT.north, carlton(CT.front)), F = X.F, s = (b: number): number => X.s(b), l = len(X), top = 5.6, posts = [78.9, 82.1, 87.9, 93.4, 98.8, 104, 109.6];
  const shop = (p: number, q: number, y0: number, n: number): RoofPart[] => shopfront(F, s(p), s(q), [y0, 3.05], n, { frame: FRAME, glass: GLASS, stall: STALL, out: 0.02 });
  return [
    ...hexagons(X, s(85.3), 26, 6.65, (u, y) => (u > s(112.3) && y > 6) || (u < s(84.8))), bar(F, 0, l, CT.podium - 0.1, CT.podium + 0.35, 0.08, CONCRETE), ...patch(F, [81.9, 100.2].map((b): Box => [s(b), s(b) + 0.03, top, CT.podium]), JOINT, 0.02),
    panes(F, [[s(78.75), 1.5, 5.75, 7.7], [s(81.05), 1.5, 5.75, 7.7], [s(83.75), 0.85, 6.4, 7.75]] as Light[], FRAME, GLASS, [1], 0.0), bar(F, 0, s(113), 4.35, top, 0.1, NAVY), ...posts.map((b) => bar(F, s(b) - 0.25, s(b) + 0.25, 0, top, 0.14, GRANITE)),
    bar(F, 0, s(82.4), 3.1, 4.4, 0.32, ORANGE), ...say(X, s(80.4), 3.42, 0.62, 'PIZZA TWICE', LIGHT, 3.5, 0.33, 0.24), bar(F, s(82.4), s(110.6), 3.1, 4.4, 0.3, RED), ...say(X, s(97.3), 3.42, 0.62, 'SHOPPERS DRUG CART', LIGHT, 9.3, 0.31, 0.24), ...painted(F, [disc(s(103.1), 3.75, 0.6, 12)], '#5f8fb4', 0.32), ...say(X, s(107.1), 3.5, 0.42, 'OPEN PAST MIDNIGHT', LIGHT, 5.4, 0.31), ...patch(F, [[s(89.1), s(91.9), 3.35, 4.1]], '#8a1c24', 0.31), ...patch(F, [[s(89.3), s(91.7), 3.48, 3.98]], '#2c3f7d', 0.32), ...say(X, s(90.5), 3.6, 0.24, 'CANADIAN POSE', LIGHT, 2.1, 0.33),
    ...shop(78.6, 81.0, 0.55, 2), ...glassDoor(F, s(81.5), 0.85, 2.5, '#8b8f92', GLASS, 0.05), bar(F, s(78.35), s(82.4), 0, 0.3, 0.09, GRANITE), ...shop(82.4, 85.7, 0.45, 2), ...glassDoor(F, s(86.7), 1.4, 2.7, '#8b8f92', GLASS, 0.06), ...shop(88.2, 93.1, 0.7, 4), ...shop(93.7, 96.0, 0.7, 2), ...[96.95, 98.0].flatMap((b) => glassDoor(F, s(b), 1.02, 2.5, '#a9acad', GLASS, 0.06)), ...patch(F, [[s(96.4), s(98.5), 2.6, 3.05]], '#7d2024', 0.04), ...shop(99.1, 103.7, 0.7, 4), ...shop(104.3, 109.3, 0.7, 4),
    ...patch(F, [[s(95.3), s(95.95), 1.8, 2.6]], RED, 0.09), ...patch(F, [[s(94.0), s(95.1), 0.8, 1.9]], '#8fa9b5', 0.09), ...patch(F, [[s(99.4), s(103.4), 1.75, 1.95]], RED, 0.09),
    ...steel(X, s(109.85), l, [[s(113.7), s(115.1), 0.45, 2.6], [s(116.2), s(120.8), 0.6, 2.6], [s(121.8), s(123.4), 0.02, 2.7], [s(127.9), s(129.4), 0.02, 2.6]]), panes(F, [[s(114.4), 1.4, 0.45, 2.6], [s(118.5), 4.6, 0.6, 2.6]] as Light[], FRAME, '#5f6a6b', [1, 1], 0.03), ...patch(F, [[s(121.8), s(123.4), 0.02, 2.7]], '#1b1e20', 0.06), ...glassDoor(F, s(128.65), 1.4, 2.6, '#a9acad', GLASS, 0.07),
    ...painted(F, [disc(s(111.4), 2.15, 0.85, 14)], RED, 0.11), ...say(X, s(111.4), 2.35, 0.26, 'FOOD YOU', LIGHT, 1.3, 0.12), ...say(X, s(111.4), 1.9, 0.26, 'CAN AFFORD', LIGHT, 1.35, 0.12), ...say(X, s(125.9), 2.85, 0.42, 'SHOPPERS DRUG CART', RED, 3.7, 0.1, 0.24),
    ...strip(X, s(113.2), l), ...poster(X, s(113.2), s(127.3), 7.6, 13.6, ['ONE MORE', 'ALL NIGHTER'], ['SLEEP', 'IS A LOAN']), ...boards(X, s(127.8), l - 0.35, 7.6, 14.0, TENANTS),
  ];
}
const TENANTS = [['PIZZA TWICE', ORANGE], ['SHOPPERS DRUG CART', RED], ['CANADIAN POSE', '#2c3f7d'], ['BULK YARN', RED]] as const;
const steel = (X: Side, s0: number, s1: number, holes: readonly Box[]): RoofPart[] => {
  const n = Math.max(1, Math.round((s1 - s0) / 1.55)), clear = (s: number, y: number): boolean => !holes.some(([a, b, , y1]) => s > a - 0.05 && s < b + 0.05 && y < y1);
  return [...patch(X.F, [[s0, s1, 0, 3.75]], STEEL, 0.02), ...patch(X.F, range(n + 1).flatMap((i): Box[] => { const s = s0 + (i * (s1 - s0)) / n; return [[s - 0.015, s + 0.015, clear(s, 1) ? 0 : 2.72, 3.7]]; }), '#6a6d70', 0.026), ...patch(X.F, [0.95, 1.9].flatMap((y) => { const cuts = holes.filter((h) => h[3] > y).sort((p, q) => p[0] - q[0]), at = [s0, ...cuts.flatMap((h) => [h[0], h[1]]), s1]; return range(at.length / 2).map((i): Box => [at[2 * i]!, at[2 * i + 1]!, y - 0.015, y + 0.015]); }).filter(([a, b]) => b - a > 0.1), '#6a6d70', 0.026), ...patch(X.F, [[s0, s1, 2.76, 2.79]], '#6a6d70', 0.026)];
};
const strip = (X: Side, s0: number, s1: number): RoofPart[] => { const n = Math.max(1, Math.round((s1 - s0) / 5.4)), w = (s1 - s0) / n; return [bar(X.F, s0, s1, 4.9, 6.45, 0.05, GRANITE), panes(X.F, range(n).map((i): Light => [s0 + (i + 0.5) * w, w - 0.55, 5.1, 6.35]), FRAME, '#425a74', [1, 1.6, 1], 0.03), ...patch(X.F, range(n).flatMap((i) => [5.45, 5.9].map((y): Box => [s0 + i * w + 0.32, s0 + (i + 1) * w - 0.32, y - 0.02, y + 0.02])), FRAME, 0.12)]; };

const wedge = (q: readonly (readonly [wall: AB, edge: AB])[]): RoofPart[] => q.slice(1).flatMap((r, i): RoofPart[] => {
  const p = q[i]!, under = (y: number): P3[] => [[...p[0], 3.7 + y], [...r[0], 3.7 + y], [...p[1], 4.6 + y], [...r[1], 4.6 + y]];
  return [hull(SOFFIT, ...under(0), ...under(0.08)), hull(CANOPY, [...p[0], 3.85], [...r[0], 3.85], [...p[1], 4.68], [...r[1], 4.68], [...p[0], 5.0], [...r[0], 5.0], [...p[1], 4.98], [...r[1], 4.98])];
});
function street(): RoofPart[] {
  const w0: AB = [CT.front, carlton(CT.front)], w1: AB = [CT.east, carlton(CT.east)], X = K.side(w0, w1), F = X.F, l = len(X), u = [(w1[0] - w0[0]) / l, (w1[1] - w0[1]) / l] as const, at = (s: number, t: number): AB => [w0[0] + u[0] * s - u[1] * t, w0[1] + u[1] * s + u[0] * t], glass = '#55615f', deep = 2.8;
  const shop = (s0: number, s1: number, n: number, foot = 0.5): RoofPart[] => shopfront(F, s0, s1, [foot, 2.75], n, { frame: FRAME, glass, out: 0.03 }), far: AB = [CT.front - deep, carlton(CT.front - deep) + deep / u[0]], k = 2.95 / Math.hypot(far[0] - w0[0], far[1] - w0[1]), corner: AB = [w0[0] + (far[0] - w0[0]) * k, w0[1] + (far[1] - w0[1]) * k];
  return [
    ...hexagons(X, 20.2, 10, 7.4, (s) => s > 38), bar(F, 0, l, CT.podium - 0.1, CT.podium + 0.35, 0.08, CONCRETE), ...patch(F, [[38.2, 38.23, 5.6, CT.podium]], JOINT, 0.02), ...boards(X, 0.35, 4.2, 7.6, 14.0, TENANTS), ...poster(X, 4.9, 18.6, 7.6, 13.9, ['WIRED', 'ALL THE TIME'], ['SLEEP', 'IS A LOAN']),
    ...wedge([[[CT.front, 110], [CT.front - 0.3, 110]], [[CT.front, 112.5], [CT.front - deep, 112.5]], [[CT.front, 122], [CT.front - deep, 122]], [w0, corner], [at(8, 0), at(8, deep)], [at(15.7, 0), at(15.7, deep)]]), ...wedge([[at(24.9, 0), at(24.9, deep)], [at(33, 0), at(33, deep)], [at(l, 0), at(l, deep)]]),
    ...strip(X, 0.3, 15.8), ...strip(X, 24.9, 38), bar(F, 15.9, 24.8, 0, 7.4, 0.06, GRANITE), ...patch(F, [[16.4, 21.9, 0.02, 7.0]], '#2a2f33', 0.07), panes(F, [[19.15, 5.3, 3.3, 6.8]] as Light[], '#a7a9a8', '#6f7a74', [1, 1.4, 1], 0.05), bar(F, 16.4, 21.9, 2.45, 3.0, 0.3, '#a9acac'), ...[17.3, 21.0].flatMap((s) => glassDoor(F, s, 1.2, 2.4, '#a9acac', GLASS, 0.08)), F.solid([[18.2, 0.02], [20.1, 0.02], [20.1, 2.45], [18.2, 2.45]], 0.05, 0.42, '#59656a'), ...patch(F, [18.2, 19.13, 20.05].map((s): Box => [s, s + 0.06, 0.02, 2.45]), '#b4b7b7', 0.43),
    F.solid([[15.6, 7.15], [25.0, 7.15], [25.0, 7.55], [15.6, 7.55]], 0, 1.9, CANOPY), F.solid([[15.6, 7.05], [25.0, 7.05], [25.0, 7.16], [15.6, 7.16]], 0, 1.85, SOFFIT),
    ...steel(X, 0, 15.8, [[0.3, 1.9, 0, 3.0], [2.3, 4.5, 0.5, 2.75], [7.5, 9.5, 0.5, 2.75], [11, 13, 0.5, 2.75]]), bar(F, 0.0, 1.9, 0, 3.5, 0.08, RED), ...say(X, 0.98, 2.95, 0.22, 'SHOPPERS', LIGHT, 1.5, 0.09), ...say(X, 0.98, 2.6, 0.22, 'DRUG CART', LIGHT, 1.5, 0.09), ...shop(2.3, 4.5, 2), ...shop(7.5, 9.5, 2), ...shop(11, 13, 2), ...say(X, 6.1, 3.08, 0.42, 'SHOPPERS DRUG CART', RED, 4.2, 0.1, 0.24), ...patch(F, [[2.5, 3.3, 0.7, 2.5], [7.75, 9.25, 0.65, 2.6], [11.25, 12.75, 0.65, 2.6]], '#9a8b77', 0.14),
    ...patch(F, [[24.9, l, 0, 3.75]], '#a8a59e', 0.02), ...shop(26.2, 30.4, 3), ...shop(30.9, 35.2, 3), ...shop(35.6, 40.3, 4, 0.05), ...[37.35, 38.55].flatMap((s) => glassDoor(F, s, 1.15, 2.35, '#b4b7b7', glass, 0.09)), ...[28.6, 36.2].flatMap((s) => say(X, s, 2.98, 0.6, 'BULK YARN', RED, 5.6, 0.1, 0.26)), bar(F, 24.9, 26.0, 0, 3.7, 0.08, GRANITE), ...patch(F, range(6).map((i): Box => [26.5 + i * 1.45, 27.3 + i * 1.45, 0.65, 1.35]), '#8b6a3c', 0.15),
    hull('#6f7f99', ...[8.2, 14.6].flatMap((y): P3[] => [[-1.55, w0[1] - 0.1, y], [-0.45, w0[1] - 0.1, y], [-0.45, w0[1] + 0.12, y], [-1.55, w0[1] + 0.12, y]])), ...[...'CARLTON'].flatMap((c, i) => { const N = K.back(-1.55, -0.45, w0[1] - 0.1), M = K.front(-1.55, -0.45, w0[1] + 0.12); return [N, M].flatMap((V) => letters(V.F, 0.55, 13.7 - i * 0.84, 0.56, c, LIGHT, 0.012, 0.8, 0.2)); }),
  ];
}
function wood(): RoofPart[] {
  const A = K.back(CT.front, D.a0, CT.north), B = K.back(D.a0, D.a1, D.b0), X = K.back(D.a1, CT.east, CT.north), E = K.east(CT.east, CT.north, carlton(CT.east)), cols = [6.15, 11.7, 17.2, 22.95], decks = [5.5, 7.9, 10.2] as const, L = len(B);
  const open = (Z: Side, p: number, q: number, rail = true): RoofPart[] => { const [s0, s1] = span(Z, p, q); return [...patch(Z.F, decks.map((y): Box => [s0, s1, y, y + 1.6]), DARK, 0.02), ...(rail ? patch(Z.F, decks.map((y): Box => [s0, s1, y + 0.42, y + 0.46]), '#7e8283', 0.03) : []), ...patch(Z.F, decks.map((y, i): Box => { const s = s0 + (s1 - s0) * (0.25 + 0.22 * i); return [s, s + 1.1, y + 1.3, y + 1.36]; }), '#cfc9a8', 0.03)]; };
  const glassy = (p: number, q: number, y: number): RoofPart => { const [s0, s1] = span(B, p, q); return panes(B.F, [[(s0 + s1) / 2, s1 - s0, y, y + 1.55]], FRAME, '#3d5878', [1, 1.6, 1], 0.04); };
  return [
    bar(A.F, 0, len(A), CT.podium - 0.1, CT.podium + 0.35, 0.08, CONCRETE), ...patch(A.F, [0.9, 2.1, 3.4, 4.7].map((s): Box => [s, s + 0.03, 5.6, CT.podium]), JOINT, 0.02), bar(A.F, 0, len(A), 3.0, 5.0, 0.1, NAVY), ...painted(A.F, [disc(A.s(2.65), 4.2, 1, 14).map(([s, y]): Pt => [A.s(2.65) + (s - A.s(2.65)) * 2.5, 4.2 + (y - 4.2) * 0.72])], RED, 0.112), ...painted(A.F, [disc(A.s(2.65), 4.75, 1, 12).map(([s, y]): Pt => [A.s(2.65) + (s - A.s(2.65)) * 1.5, 4.75 + (y - 4.75) * 0.42])], '#6f9a3a', 0.12), ...say(A, A.s(2.65), 3.85, 0.62, 'PIZZA TWICE', LIGHT, 4.2, 0.13, 0.26), ...say(A, A.s(2.65), 4.66, 0.3, 'HOT AND LATE', LIGHT, 2.2, 0.13),
    ...shopfront(A.F, A.s(4.4), A.s(0.4), [0.75, 2.95], 3, { frame: FRAME, glass: GLASS, stall: GRANITE, out: 0.02 }), bar(A.F, 0, A.s(4.4), 0, 3.0, 0.06, GRANITE), bar(A.F, A.s(0.4), len(A), 0, 3.0, 0.06, GRANITE), bar(A.F, A.s(3.7), A.s(0.6), 8.4, 11.0, 0.2, RED), ...patch(A.F, [[A.s(3.7), A.s(0.6), 8.4, 8.95]], '#2c3f7d', 0.21), ...say(A, A.s(2.15), 9.75, 0.42, 'SHOPPERS', LIGHT, 2.7, 0.22, 0.24), ...say(A, A.s(1.75), 9.25, 0.3, 'DRUG CART', LIGHT, 1.8, 0.22), ...say(A, A.s(2.15), 8.55, 0.24, 'OPEN PAST MIDNIGHT', LIGHT, 2.7, 0.22),
    ...cols.map((a) => bar(B.F, B.s(a) - 0.3, B.s(a) + 0.3, 0, 12.4, 0.6, CONCRETE, 0)), ...[[4.7, 5.5], [7.1, 7.9], [9.5, 10.2], [11.8, 12.4]].map(([y0, y1]) => bar(B.F, 0, L, y0!, y1!, 0.5, CONCRETE, 0)), ...open(B, 17.5, 22.6), ...open(B, 6.5, 11.4), ...patch(B.F, decks.map((y): Box => [...span(B, 12.0, 16.9), y, y + 1.6]), DARK, 0.02),
    ...patch(B.F, [[...span(B, 6.5, 11.4), 5.5, 7.1]], CONCRETE, 0.035), panes(B.F, [[B.s(10.4), 1.4, 5.0, 6.95], [B.s(7.5), 1.4, 5.0, 6.95]], FRAME, '#8d9893', [1], 0.05), glassy(13.2, 15.7, 10.2), ...[5.5, 7.9].flatMap((y) => [glassy(12.05, 16.85, y)]), glassy(17.6, 20.0, 5.5), ...crate(B, B.s(22.95), B.s(6.15), 3, 12.4, 9), bar(B.F, 0, L, D.top - 0.9, D.top + 0.4, 0.3, WHITE),
    bar(B.F, 0, L, 3.2, 4.72, 0.42, NAVY, 0), bar(B.F, 0, L, 0, 0.9, 0.4, GRANITE, 0), bar(B.F, 0, L, 0.9, 3.2, 0.36, '#80867b', 0), ...patch(B.F, range(22).map((i): Box => { const s = 0.25 + (i * (L - 0.5)) / 22; return [s, s + 0.03, 0.9, 3.2]; }), '#62685f', 0.37), ...patch(B.F, range(6).map((i): Box => [0, L, 1.25 + i * 0.33, 1.28 + i * 0.33]), '#62685f', 0.37), ...[[19.8, 21.1], [17.7, 19]].map(([p, q]) => bar(B.F, ...span(B, p!, q!), 1.0, 2.1, 0.42, '#454b50')),
    bar(B.F, ...span(B, 13.2, 15.2), 0, 2.95, 0.42, NAVY, 0), ...glassDoor(B.F, B.s(14.2), 1.1, 2.4, '#8b8f92', DARK, 0.44), bar(B.F, ...span(B, 13.1, 15.3), 2.5, 3.1, 0.55, '#8f9698'), ...say(B, B.s(14.2), 2.7, 0.22, 'WOOD', DARK, 1.2, 0.56), bar(B.F, ...span(B, 6.55, 11.3), 0.7, 2.75, 0.44, '#c7bfae'), ...painted(B.F, [disc(B.s(9.4), 1.7, 1, 16).map(([s, y]): Pt => [B.s(9.4) + (s - B.s(9.4)) * 1.7, y * 0.92 + 0.1])], '#b9793f', 0.45), ...painted(B.F, [disc(B.s(9.4), 1.7, 0.86, 16).map(([s, y]): Pt => [B.s(9.4) + (s - B.s(9.4)) * 1.7, y * 0.92 + 0.1])], '#a8442a', 0.46), ...painted(B.F, range(7).map((i) => disc(B.s(9.4) + 0.95 * Math.cos(i * 2.4) * (0.4 + (i % 3) * 0.3), 1.66 + 0.5 * Math.sin(i * 2.4), 0.15, 7)), '#d8b98a', 0.47), bar(B.F, ...span(B, 6.45, 11.45), 2.75, 3.75, 0.52, ORANGE), ...say(B, B.s(8.95), 3.0, 0.52, 'EAT IT TWICE', LIGHT, 4.3, 0.53, 0.24),
    ...[[31.9, 37.7], [24, 31.2]].flatMap(([p, q]) => open(X, p!, q!)), bar(X.F, 0, len(X), CT.podium - 0.1, CT.podium + 0.35, 0.08, CONCRETE), ...patch(X.F, [4.75, 12.6].map((y): Box => [0, len(X), y, y + 0.05]), JOINT, 0.02), bar(X.F, ...span(X, 24, 30.2), 0.02, 4.0, 0.08, '#85898b'), ...patch(X.F, range(12).map((i): Box => [...span(X, 24.05, 30.15), 0.35 + i * 0.3, 0.38 + i * 0.3]), '#6a6e70', 0.09), ...patch(X.F, [[...span(X, 32.2, 37), 0.02, 2.3]], DARK, 0.02), ...patch(X.F, [[...span(X, 32.2, 37), 2.3, 2.75]], '#b7b3a8', 0.02), ...painted(X.F, [disc(X.s(31.4), 4.6, 0.42, 12)], DARK, 0.06), ...say(X, X.s(31.4), 4.42, 0.4, 'P', LIGHT, 0.4, 0.07),
    ...[[80, 86], [86.8, 92.8], [93.6, 99.6], [100.4, 106.4]].flatMap(([p, q]) => open(E, p!, q!, false)), bar(E.F, 0, len(E), CT.podium - 0.1, CT.podium + 0.35, 0.08, CONCRETE), sheet(E, 0.5, len(E) - 39, 5, CT.podium - 0.6, { w: 1.4, h: 1.4, every: 3.6, floor: 3, sill: 0.9 }, CONCRETE),
  ];
}
export const partsCarlton = (): RoofPart[] => [...tower(), ...yonge(), ...street(), ...wood()];
