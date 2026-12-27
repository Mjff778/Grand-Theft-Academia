import type { BuildingProfile, RoofPart } from '../appearance/profile.ts';
import { bar, CONCRETE, GLASS, houseKit, nearOnly, painted, range, ringStones, shrub, stroke, type P3, type Pt, type Side } from './kit/baldwin-north-pieces.ts';
import { turned } from './kit/baldwin-north-gables.ts';
import { houseNumber } from './kit/baldwin-south-pieces.ts';
import { C58 as H, NO_58 } from './kit/cecil-north-plan.ts';
import { GAP, GLYPHS, SPACE, textWidth } from './kit/lettering.ts';
import { fan, peak, sideGable, verge } from './kit/spadina-crescent-pieces.ts';
import { deck } from './kit/spadina-willcocks-bays.ts';
import { archOutline } from './kit/stonework.ts';

const BRICK = '#a49a86', MORTAR = '#918772', RED = '#85503f', RED_SEAM = '#6f4234', BASE = '#5f463c', STONE = '#a3957c', GREEN = '#627f73', PALE = '#83998f', LEAD = '#506a60', FRAME = '#55454c', TILES = '#4c5652', LINE = '#3e4743', OAK = '#8a5830', OAK_DARK = '#6f4423', CREAM = '#c2b184', DARK = '#34322f', IRON = '#2b2e30';
const K = houseKit(NO_58, { brick: BRICK, mortar: MORTAR, frame: FRAME, sill: STONE, shade: '#6d5f47' }), { slab, on, course } = K, T = H.tower, M = H.main, B = H.bay, S = H.south;

function arched(F: Side['F'], c: number, y: number, r: number, size: number, text: string, colour: string, out: number): RoofPart[] {
  const wide = textWidth(text, size), shapes: Pt[][] = []; let u = -wide / 2;
  for (const ch of text) {
    const g = GLYPHS[ch]; if (!g) { u += SPACE * size; continue; }
    const t = (u + (g.w * size) / 2) / (r + size / 2), at = (x: number, h: number): Pt => { const du = (x - g.w / 2) * size, q = r + h * size; return [c + q * Math.sin(t) + du * Math.cos(t), y + q * Math.cos(t) - du * Math.sin(t)]; };
    for (const [u0, v0, u1, v1] of g.strokes) { const w = 0.15 * size; shapes.push(stroke([...at(u0, v0), ...at(u1, v1), w, w] as [number, number, number, number, number, number], 0)); }
    u += (g.w + GAP) * size;
  }
  return nearOnly(painted(F, shapes, colour, out));
}
const cap = (p: P3, q: P3, colour = PALE, w = 0.13): RoofPart => { const l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, da = (-(q[1] - p[1]) / l) * w, db = ((q[0] - p[0]) / l) * w; return K.hull(colour, ...[p, q].flatMap(([a, b, y]): P3[] => [[a + da, b + db, y - 0.1], [a - da, b - db, y - 0.1], [a, b, y + 0.12], [a, b, y - 0.2]])); };
const finial = (a: number, b: number, y: number, h: number): RoofPart[] => turned(K, a, b, [[y - 0.2, 0.16], [y + h * 0.3, 0.1], [y + h * 0.42, 0.18], [y + h * 0.55, 0.07], [y + h, 0.02]], PALE, 6);
const pair = (F: Side, c: number, w: number, y0: number, y1: number, transom?: number): RoofPart[] => { if (transom) { K.sash(F, c - w, c + w, y0, transom - 0.08, { rail: 0, lights: 2, sill: false }); K.sash(F, c - w, c + w, transom + 0.08, y1, { rail: 0, lights: 2, sill: false }); return [on(F, c - w - 0.06, c + w + 0.06, transom - 0.1, transom + 0.1, 0.07, STONE)]; } K.sash(F, c - w, c + w, y0, y1, { rail: 0, lights: 2 }); return []; };

const tower = (): RoofPart[] => {
  const F = K.lift(K.front(T.a0, T.a1, T.b1), 0.03), W = K.lift(K.west(T.a0, T.b0, T.b1), 0.03), path = [[T.a0, T.b0], [T.a0, T.b1], [T.a1, T.b1], [T.a1, M.b1]] as const, c = -26.72, s = F.s(c), r = 1.26, y = 3.42, f = H.floor, a = (T.a0 + T.a1) / 2, b = (T.b0 + T.b1) / 2, o = 0.36, ring = (g: number, d: number, colour: string, out: number, k = 12): RoofPart[] => ringStones(F.F, s, 2 * (r + g), y, colour, { deep: d, out, k, t0: -0.04 });
  const leaf = (p: number, q: number): RoofPart[] => { const w = (q - p) / 2; return [on(F, p, q, f, y - 0.04, 0.07, OAK), ...nearOnly(range(2).flatMap((i) => [on(F, p + w * i + 0.09, p + w * (i + 1) - 0.07, f + 0.14, f + 0.62, 0.09, OAK_DARK), on(F, p + w * i + 0.09, p + w * (i + 1) - 0.07, f + 0.74, f + 1.12, 0.09, OAK_DARK), on(F, p + w * i + 0.09, p + w * (i + 1) - 0.07, f + 1.25, f + 1.72, 0.09, GLASS), on(F, p + w * i + 0.09, p + w * (i + 1) - 0.07, f + 1.82, f + 2.38, 0.09, GLASS)]))]; };
  return [
    course([...path], 0, 0.75, 0.05, STONE, 'rough-stone', '#8c8069'), course([...path], 4.05, 4.95, 0.045, RED, 'stone', RED_SEAM), course([...path], 3.3, 3.55, 0.05, RED, 'stone', RED_SEAM), ...[5.42, 7.85].map((v) => course([...path], v, v + 0.14, 0.07, STONE)), course([...path], 9.0, 9.1, 0.05, STONE),
    ...[-27.6, -25.86].flatMap((x) => [...K.arched(F, x, 5.62, 0.78, 1.42, { ring: '#a08c66', sill: STONE }), ...K.arched(F, x, 8.05, 0.78, 1.42, { ring: '#a08c66', sill: STONE })]), ...[-14.9, -12.9].flatMap((x) => [...K.arched(W, x, 5.62, 0.78, 1.42, { ring: '#a08c66' }), ...K.arched(W, x, 8.05, 0.78, 1.42, { ring: '#a08c66' })]),
    F.F.solid([...archOutline(s, f, 2 * r, y, r, 12)], -0.04, 0.03, OAK_DARK), F.F.solid([...archOutline(s, y + 0.06, 2 * r - 0.16, y + 0.07, r - 0.12, 12)], 0, 0.05, OAK), ...leaf(c - r + 0.07, c - 0.02), ...leaf(c + 0.02, c + r - 0.07), ...nearOnly([...range(5).map((i) => { const x = -0.72 + i * 0.36, h = Math.sqrt(r * r - x * x) - 0.2; return bar(F.F, s + x - 0.02, s + x + 0.02, y + 0.1, y + h, 0.07, OAK_DARK); }), bar(F.F, s - r + 0.25, s + r - 0.25, y + 0.55, y + 0.6, 0.07, OAK_DARK)]), ...houseNumber(F.F, s, y + 0.2, 0.26, '58', '#cfcabb', 0.075),
    ...ring(0, 0.16, RED, 0.07), ...ring(0.15, 0.5, '#59554f', 0.08), ...arched(F.F, s, y, r + 0.27, 0.27, 'CECIL COMMUNITY CENTRE', '#c9c5b8', 0.095), ...nearOnly([on(F, -28.5, -28.2, 2.6, 2.95, 0.06, '#c5c6c2'), on(F, -25.1, -24.75, 2.45, 2.7, 0.06, IRON)]),
    slab(T.a0 - o, T.b0 - o, T.a1 + o, T.b1 + o, T.top - 0.06, T.top + 0.2, GREEN), slab(T.a0 - 0.14, T.b0 - 0.14, T.a1 + 0.14, T.b1 + 0.14, T.top - 0.3, T.top - 0.05, LEAD), K.hull(LEAD, [T.a0 - o, T.b0 - o, T.top + 0.18], [T.a1 + o, T.b0 - o, T.top + 0.18], [T.a1 + o, T.b1 + o, T.top + 0.18], [T.a0 - o, T.b1 + o, T.top + 0.18], ...range(8).map((i): P3 => [a + 1.9 * Math.cos(((i + 0.5) * Math.PI) / 4), b + 1.9 * Math.sin(((i + 0.5) * Math.PI) / 4), 11.25])),
    ...turned(K, a, b, [[11.2, 1.88], [13.25, 1.78]], GREEN, 8), ...turned(K, a, b, [[13.2, 1.9], [13.42, 1.98], [13.55, 1.8]], PALE, 8), ...turned(K, a, b, [[13.5, 1.74], [13.95, 1.68], [14.4, 1.46], [14.8, 1.05], [15.05, 0.55], [15.15, 0.1]], GREEN, 16),
    ...nearOnly([...range(8).map((i) => { const t = ((i + 0.5) * Math.PI) / 4, x = a + 1.84 * Math.cos(t), z = b + 1.84 * Math.sin(t); return slab(x - 0.07, z - 0.07, x + 0.07, z + 0.07, 11.25, 13.2, PALE); }), ...range(8).flatMap((i) => { const t = (i * Math.PI) / 4, q = (r0: number, w: number, h: number): P3 => [a + r0 * Math.cos(t) - w * Math.sin(t), b + r0 * Math.sin(t) + w * Math.cos(t), h]; return [K.hull(PALE, ...[-0.42, 0.42].flatMap((w) => [q(1.6, w, 11.7), q(1.76, w, 11.7), q(1.6, w, 12.9), q(1.7, w, 12.9)])), K.hull(GREEN, ...[-0.34, 0.34].flatMap((w) => [q(1.6, w, 11.8), q(1.78, w, 11.8), q(1.6, w, 12.8), q(1.72, w, 12.8)]))]; }),
      ...range(16).flatMap((i) => { const t = (i * Math.PI) / 8, u = Math.cos(t), v = Math.sin(t), line = [[1.75, 13.55], [1.69, 13.95], [1.47, 14.4], [1.06, 14.8], [0.55, 15.06]] as const; return range(4).map((j) => K.hull(PALE, ...[line[j]!, line[j + 1]!].flatMap(([k, h]): P3[] => [[a + k * u - 0.03 * v, b + k * v + 0.03 * u, h + 0.02], [a + k * u + 0.03 * v, b + k * v - 0.03 * u, h + 0.02], [a + (k - 0.12) * u, b + (k - 0.12) * v, h - 0.06]]))); })]),
    slab(-28.35, T.b1, -25.05, T.b1 + 0.95, 0, f, CONCRETE), ...K.flight(-28.35, -25.05, T.b1 + 0.95, f, 5, 0.34, CONCRETE), ...[-28.28, -25.12].flatMap((x) => [...K.fence([[x, T.b1 + 0.1, f], [x, T.b1 + 0.95, f], [x, T.b1 + 2.3, 0.17]], 0.9, IRON, { pitch: 0.14 }), K.hull('#a8783e', ...[x - 0.05, x + 0.05].flatMap((v): P3[] => [[v, T.b1 + 0.9, f + 0.9], [v, T.b1 + 0.9, f + 1.0], [v, T.b1 + 2.35, 1.07], [v, T.b1 + 2.35, 1.17]]))]),
  ];
};
const middle = (): RoofPart[] => {
  const F = K.lift(K.front(T.a1, B.a0, M.b1), 0.08);
  return [
    ...[-23.35, -21.65, -19.9].flatMap((c) => [...pair(F, c, 0.5, 2.1, 4.45, 3.75), ...pair(F, c, 0.5, 5.8, 7.25)]), on(F, -24.4, -17.05, 4.52, 4.98, 0.03, STONE), on(F, -24.4, -17.05, 7.32, 7.5, 0.03, STONE), ...[-23.35, -21.65, -19.9].map((c) => { K.sash(F, c - 0.42, c + 0.42, 0.05, 0.6, { rail: 0, lights: 2, sill: false }); return on(F, c - 0.5, c + 0.5, 0.6, 0.72, 0.04, STONE); }),
    ...K.pipe(F, -24.2, 0.2, 7.7, GREEN), ...K.pipe(F, -17.75, 0.2, 7.7, GREEN), slab(-24.4, M.b1, B.a0, M.b1 + 0.45, 7.72, 7.88, GREEN), K.gutter(-24.4, B.a0, M.b1 + 0.44, 8.02, GREEN),
  ];
};
const gabled = (): RoofPart[] => {
  const F = K.lift(K.front(B.a0, B.a1, B.b), 0.03), c = -12.65, s = F.s(c), y = 6.68, r = 1.88, b = B.b, m = (S.y - S.foot) / S.half, back = -19.4, half = S.half, up = 12.55, w = (S.y - up) / m;
  for (const x of [-14.35, -12.65, -10.95]) K.sash(F, x - 0.36, x + 0.36, 0.05, 0.6, { rail: 0, lights: 2, sill: false });
  return [
    ...[-14.42, -12.75, -11.08].flatMap((x) => pair(F, x, 0.46, 2.1, 4.45, 3.75)), on(F, -15.2, -10.3, 4.5, 4.9, 0.03, STONE), ...fan(F, c, 6.1, 2 * r, y, r, { frame: FRAME, posts: [-0.62, 0.62], sill: RED, stained: false, deep: 0.3, ring: '#9a8660' }), ...[0.3, 0.6].flatMap((g) => ringStones(F.F, s, 2 * (r + g), y, g > 0.4 ? '#a8946c' : '#8f7c58', { deep: 0.28, out: 0.05 - g * 0.03, k: 14, t0: -0.04 })), on(F, -15.0, -10.3, 5.85, 6.1, 0.12, RED),
    ...peak(K, [B.a0, b], [B.a1, b], { at: S.a, half, foot: S.foot, y: S.y }, 9.1, BRICK, 'brick', MORTAR, 0.02), F.F.solid([[F.s(S.a) - w + 0.1, up], [F.s(S.a) + w - 0.1, up], [F.s(S.a), S.y - 0.15]], -0.05, 0.05, '#8b9080'), ...nearOnly(painted(F.F, range(5).flatMap((j) => { const v = up + 0.08 + j * 0.27, h = Math.max(0, (S.y - v - 0.45) / m), n = Math.floor(h / 0.19); return range(2 * n + 1).filter((i) => (i + j) % 2 === 0).map((i): Pt[] => { const x = F.s(S.a) + (i - n) * 0.19; return [[x - 0.09, v], [x + 0.09, v], [x + 0.09, v + 0.25], [x - 0.09, v + 0.25]]; }); }), '#626a5c', 0.055)), on(F, S.a - w - 0.05, S.a + w + 0.05, up - 0.2, up, 0.14, GREEN),
    ...([-1, 1] as const).flatMap((j) => K.slope([[S.a + j * half, b + 0.12, S.foot], [S.a, b + 0.12, S.y], [S.a, back, S.y], [S.a + j * half, -13.2, S.foot]], TILES, LINE, 0.16)), ...verge(K, S.a, half + 0.05, S.foot, S.y + 0.05, b + 0.24, b, GREEN, 0.26), cap([S.a, b + 0.1, S.y + 0.05], [S.a, back, S.y + 0.05]), ...finial(S.a, b + 0.15, S.y + 0.1, 1.0),
    ...[B.a0 + 0.02, B.a1 - 0.02].flatMap((a) => [slab(a - 0.36, b - 0.3, a + 0.36, b + 0.16, 0, 7.1, BRICK), ...turned(K, a, b + 0.02, [[6.7, 0.2], [7.3, 0.42], [9.5, 0.42]], BRICK, 10), ...turned(K, a, b + 0.02, [[7.25, 0.47], [7.42, 0.47]], RED, 10), ...turned(K, a, b + 0.02, [[9.45, 0.54], [9.72, 0.54], [9.95, 0.3]], GREEN, 10)]),
  ];
};
const corner = (): RoofPart[] => {
  const F = K.lift(K.front(B.a1, M.a1, H.end.b), 0.03), f = 0.7, block = (y0: number, y1: number, a0: number, a1: number, out = 0.14): RoofPart => course([[a0, H.end.b], [a1, H.end.b]], y0, y1, out, RED, 'rough-stone', RED_SEAM), path = [[M.a1 - 0.62, H.end.b], [M.a1, H.end.b], [M.a1, H.end.b - 0.75]] as const;
  return [
    ...pair(F, -7.55, 0.36, 5.75, 7.1), ...pair(F, -6.6, 0.36, 5.75, 7.1), on(F, -8.0, -5.1, 7.2, 7.4, 0.03, STONE), ...([[-7.8, -7.04], [-7.0, -6.24]] as const).flatMap(([p, q]) => [on(F, p, q, f, 3.5, 0.05, CREAM), ...nearOnly(range(2).flatMap((i) => [0, 1, 2, 3].map((j) => on(F, p + 0.07 + i * 0.36, p + 0.33 + i * 0.36, f + 0.16 + j * 0.66, f + 0.7 + j * 0.66, 0.07, '#ab9a70'))))]), on(F, -7.88, -6.16, 3.5, 4.0, 0.06, '#8f979b'), on(F, -7.92, -6.12, f, 3.52, 0.02, DARK),
    block(4.05, 4.75, -8.0, -5.7, 0.12), ...([[0.45, 1.0], [1.95, 2.25], [3.0, 3.5], [3.5, 4.05], [4.75, 5.35]] as const).map(([y0, y1], i) => course([...path], y0, y1, 0.12 + (i % 2) * 0.05, RED, 'rough-stone', RED_SEAM)), slab(-7.95, H.end.b, -6.1, H.end.b + 0.5, 0, f, STONE), ...K.flight(-7.95, -6.1, H.end.b + 0.5, f, 4, 0.32, '#8d8069'), ...K.pipe(F, -5.3, 0.4, 7.7, GREEN), slab(B.a1, H.end.b - 0.1, M.a1 + 0.4, H.end.b + 0.42, 7.74, 7.92, GREEN),
  ];
};
const bands = (): RoofPart[] => {
  const south = [[T.a1, M.b1], [B.a0, M.b1], [B.a0, B.b], [B.a1, B.b], [B.a1, H.end.b], [M.a1, H.end.b]] as const, all = [...south, [M.a1, M.b0]] as const;
  return [course([...all], 0, 0.8, 0.05, STONE, 'rough-stone', '#8c8069'), course([...all], 0.8, 1.25, 0.11, BASE, 'rough-stone', '#4c3830'), course([...all], 1.88, 2.04, 0.1, RED), course([[B.a0, B.b], [B.a1, B.b]], 4.95, 5.65, 0.05, RED, 'rough-stone', RED_SEAM), course([[M.a1, H.end.b], [M.a1, M.b0]], 4.95, 5.45, 0.05, RED, 'stone', RED_SEAM)];
};
const roofs = (): RoofPart[] => {
  const o = 0.42, y = 7.95, P: P3 = [H.peak.a, H.peak.b, H.peak.y], q: P3[] = [[M.a0 - o, M.b0 - o, y], [M.a1 + o, M.b0 - o, y], [M.a1 + o, M.b1 + o, y], [M.a0 - o, M.b1 + o, y]], X = H.turret, t: P3[] = [[X.a0 - 0.3, M.b0 - 0.3, X.top], [M.a1 + 0.3, M.b0 - 0.3, X.top], [M.a1 + 0.3, X.b1 + 0.3, X.top], [X.a0 - 0.3, X.b1 + 0.3, X.top]], Q: P3 = [(X.a0 + M.a1) / 2, (M.b0 + X.b1) / 2, X.y], W = H.west, E = H.east;
  return [
    K.hull(TILES, ...q, ...q.map(([a, b]): P3 => [a, b, y - 0.12]), P), K.slates(range(4).map((i) => [q[i]!, q[(i + 1) % 4]!, P]), 0.24, LINE), ...q.map((c) => cap(c, P)), ...finial(P[0], P[1], P[2], 0.9), K.hull(TILES, ...t, ...t.map(([a, b]): P3 => [a, b, X.top - 0.14]), Q), K.slates(range(4).map((i) => [t[i]!, t[(i + 1) % 4]!, Q]), 0.24, LINE), ...t.map((c) => cap(c, Q)), ...finial(Q[0], Q[1], Q[2], 0.8),
    ...sideGable(K, 1, { a: M.a1, b0: E.b - E.half, b1: E.b + E.half, eave: 7.95, ridge: E.y, in: -11 }, TILES, LINE, GREEN, '#b3a27c', '#a08f6b'), cap([M.a1 + 0.25, E.b, E.y + 0.05], [-10, E.b, E.y + 0.05]), ...sideGable(K, -1, { a: W.a, b0: W.b0, b1: W.b1, eave: 7.95, ridge: W.y, in: -20 }, TILES, LINE, GREEN, BRICK, MORTAR), cap([W.a - 0.25, (W.b0 + W.b1) / 2, W.y + 0.05], [-20, (W.b0 + W.b1) / 2, W.y + 0.05]),
    ...deck(K, W.a, W.b1, M.a0, T.b0, 5.9, '#565a5a', LEAD), ...deck(K, W.a, M.b0, M.a0, W.b0, 5.9, '#565a5a', LEAD), ...deck(K, H.wing.a0, H.wing.b0, H.wing.a1, M.b0, H.wing.top, '#5a5d5e', LEAD, 0.12),
  ];
};
const sides = (): RoofPart[] => {
  const E = K.lift(K.east(M.a1, M.b0, H.end.b), 0.03), G = K.lift(K.east(H.wing.a1, H.wing.b0, M.b0), 0.08), N = K.lift(K.back(M.a0, H.wing.a0, M.b0), 0.03), W = K.lift(K.west(H.west.a, H.west.b0, H.west.b1), 0.03), c = E.s(H.east.b), a = -29.75;
  for (const b of [-22.4, -20.4, -18.4, -28.7]) { K.sash(E, b - 0.45, b + 0.45, 2.1, 4.4); K.sash(E, b - 0.45, b + 0.45, 5.7, 7.2); } for (const x of [-23.5, -19.5, -15.5, -12.5]) { K.sash(N, x - 0.5, x + 0.5, 2.1, 4.3); K.sash(N, x - 0.5, x + 0.5, 5.6, 7.1); } for (const b of [-26, -22.6]) { K.sash(W, b - 0.5, b + 0.5, 2.1, 4.3); K.sash(W, b - 0.5, b + 0.5, 5.6, 7.1); }
  return [
    E.F.solid(archOutline(c, 7.55, 3.4, 8.0, 1.7, 10), -0.05, 0.03, '#bdb299'), ...ringStones(E.F, c, 3.42, 8.0, '#9a8660', { deep: 0.3, out: 0.06, k: 12, t0: -0.04 }), on(E, H.east.b - 2.1, H.east.b + 2.1, 7.4, 7.56, 0.09, STONE),
    K.block4(-5.6, -15.7, -4.72, -14.5, 0, 12.4, BRICK, 'brick', MORTAR), ...nearOnly([-15.35, -15.1, -14.85].map((b) => slab(-4.76, b - 0.05, -4.68, b + 0.05, 8.2, 12.0, '#97835f'))), slab(-5.72, -15.82, -4.6, -14.38, 12.3, 12.75, RED), slab(-5.62, -15.72, -4.7, -14.48, 12.75, 12.95, STONE),
    course([[H.wing.a1, M.b0], [H.wing.a1, H.wing.b0], [H.wing.a0, H.wing.b0], [H.wing.a0, M.b0]], 0, 3.95, 0.07, '#8a7356', 'brick', '#776248'), G.F.solid(archOutline(G.s(-38.7), 0.05, 1.1, 2.15, 0.25, 6), -0.05, 0.03, '#26282a'), ...nearOnly(range(6).map((i) => on(G, -39.15 + i * 0.18, -39.12 + i * 0.18, 0.1, 2.2, 0.06, '#5a5d5f'))), slab(H.wing.a1 - 0.1, H.wing.b0 - 0.12, H.wing.a1 + 0.16, M.b0, 3.95, 4.18, GREEN),
    slab(a - 0.55, -17.4, a + 0.6, -15.4, 5.3, 5.38, '#8e9290'), ...K.fence([[a + 0.55, -17.35, 5.36], [a - 0.5, -17.35, 5.36], [a - 0.5, -15.4, 5.36]], 0.95, '#8e9290', { pitch: 0.2 }), ...[-0.5, 0.5].map((d) => K.hull('#8e9290', ...[a + d - 0.03, a + d + 0.03].flatMap((x): P3[] => [[x, -15.4, 5.36], [x, -15.4, 5.12], [x, -11.9, 2.7], [x, -11.9, 2.46]]))), ...nearOnly(range(13).map((i) => slab(a - 0.5, -15.4 + i * 0.27, a + 0.5, -15.16 + i * 0.27, 5.14 - i * 0.2, 5.18 - i * 0.2, '#7f8381'))),
    ...K.fence([[a - 0.5, -15.4, 5.36], [a - 0.5, -11.9, 2.7]], 0.95, '#8e9290', { pitch: 0.24 }), ...[-17.3, -15.5, -11.95].map((b, i) => slab(a - 0.54, b - 0.04, a - 0.46, b + 0.04, 0, i < 2 ? 5.3 : 2.6, '#8e9290')),
  ];
};
const yard = (): RoofPart[] => {
  const F = K.lift(K.front(-21.5, -19.6, -6.7), 0.09), bench = (a: number, b: number): RoofPart[] => [slab(a - 0.8, b - 0.2, a + 0.8, b + 0.2, 0.4, 0.46, '#5e5348'), slab(a - 0.8, b - 0.24, a + 0.8, b - 0.19, 0.5, 0.85, '#5e5348'), ...[-0.65, 0.65].map((d) => slab(a + d - 0.04, b - 0.2, a + d + 0.04, b + 0.18, 0, 0.42, IRON))];
  return [
    K.paving(-28.4, -9.4, -25.0, -7.8, CONCRETE), K.paving(-8.0, -10.4, -6.05, -9.4, CONCRETE), slab(-21.45, -6.76, -19.65, -6.66, 0.85, 2.45, '#3e4653'), slab(-21.5, -6.78, -19.6, -6.64, 2.4, 2.95, '#2f3350'), slab(-21.5, -6.78, -21.4, -6.64, 0, 2.95, IRON), slab(-19.7, -6.78, -19.6, -6.64, 0, 2.95, IRON), slab(-21.55, -7.05, -19.55, -6.35, 0, 0.06, CONCRETE),
    ...nearOnly([...range(8).map((i) => on(F, -21.32 + (i % 4) * 0.42, -20.98 + (i % 4) * 0.42, 1.0 + Math.floor(i / 4) * 0.68, 1.56 + Math.floor(i / 4) * 0.68, 0.02, ['#b8c4c9', '#c7a06a', '#8fae7a', '#c4b7c9'][(i * 3) % 4]!)), on(F, -21.2, -20.4, 2.6, 2.68, 0.02, '#c5c6c2'), on(F, -21.2, -20.6, 2.76, 2.84, 0.02, '#c5c6c2')]),
    ...turned(K, -15.4, -9.9, [[0, 0.06], [8.4, 0.035], [8.45, 0.07], [8.55, 0.02]], '#b9bcbb', 6), K.hull('#a8322c', [-15.36, -9.92, 7.2], [-15.36, -9.88, 7.2], [-15.36, -9.92, 8.3], [-15.36, -9.88, 8.3], [-14.9, -9.86, 6.9], [-14.9, -9.9, 6.9], [-14.95, -9.86, 7.9], [-14.95, -9.9, 7.9]),
    ...bench(-18.2, -10.6), ...bench(-12.6, -10.2), ...K.fence([[-24.6, -9.0, 0.02], [-9.0, -9.0, 0.02]], 0.85, IRON, { pitch: 0.16 }), ...shrub(K, -22.8, -10.7, 0.7, 1.0, 581), ...shrub(K, -20.4, -10.7, 0.7, 0.9, 582), ...shrub(K, -9.6, -10.3, 0.6, 1.2, 583),
  ];
};

export default {
  osm: NO_58.osm, name: 'Cecil Community Centre, 58 Cecil Street', style: 'blank', wall: BRICK, roof: TILES, trim: GREEN, glass: GLASS, surface: 'brick', mortar: MORTAR,
  doors: [{ wall: K.ab(-26.72, T.b1), width: 2.3, height: 3.4, shape: 'rect' }, { wall: K.ab(-7.0, H.end.b), width: 1.5, height: 3.4, shape: 'rect' }],
  roofParts: [...tower(), ...middle(), ...gabled(), ...corner(), ...bands(), ...roofs(), ...sides(), ...yard(), ...K.joinery()],
} satisfies BuildingProfile;
