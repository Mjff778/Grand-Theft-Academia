import type { BuildingProfile, RoofPart } from '../appearance/profile.ts';
import { gable } from './kit/baldwin-north-gables.ts';
import { bar, GLASS, houseKit, LINING, nearOnly, painted, range, shrub, type P3, type Pt } from './kit/baldwin-north-pieces.ts';
import { frieze, porchPost } from './kit/baldwin-south-pieces.ts';
import { BOARD_WHITE as WHITE, framed, HEDGE, PANES, railings, stair } from './kit/beverley-cecil-baldwin-pieces.ts';
import { C189 as C, NO_189 } from './kit/beverley-cecil-baldwin-plan.ts';
import { yards } from './kit/beverley-west-pieces.ts';
import { balusters, canted } from './kit/cecil-south-row.ts';
import { verge } from './kit/spadina-crescent-pieces.ts';
import { deck } from './kit/spadina-willcocks-bays.ts';

const ROCK = '#5f564f', SEAM = '#4f443b', PALE = '#8f8270', SMOOTH = '#645a52', TILES = '#67645b', LINE = '#54524a', FRAME = '#bdbcb3', PAINT = '#596066', BRICK = '#71442f', DARK = '#2f2a28';
const K = houseKit(NO_189, { brick: ROCK, mortar: SEAM, frame: FRAME, sill: SMOOTH, shade: '#38302a', surface: 'rough-stone' }), { slab, hull } = K, G = C.gable, F = K.lift(K.front(C.a0, C.a1, C.wall), 0.11), V = K.lift(K.front(C.bay.a0, C.bay.a1, C.face), 0.1);

const roof = (): RoofPart[] => {
  const w = C.a0 - 0.45, e = C.a1 + 0.45, f = C.wall + 0.5, r = C.back - 0.4, y = C.eave, R = C.ridge, m = (R.y - y) / (e - R.a), t = 10.9, h = (R.y - t) / m, X = C.cross, s = (X.y - y) / X.half;
  return [
    ...K.slope([[w, f, y], [e, f, y], [R.a + h, R.b0, t], [R.a - h, R.b0, t]], TILES, LINE, 0.16), ...K.slope([[w, r, y], [w, f, y], [R.a - h, R.b0, t], [R.a, R.b0, R.y], [R.a, R.b1, R.y]], TILES, LINE, 0.16), ...K.slope([[e, f, y], [e, r, y], [R.a, R.b1, R.y], [R.a, R.b0, R.y], [R.a + h, R.b0, t]], TILES, LINE, 0.16), ...K.slope([[w, r, y], [e, r, y], [R.a, R.b1, R.y]], TILES, LINE, 0.16),
    hull('#4c4a44', ...[R.b0 - 0.05, R.b0 - 0.25].flatMap((b): P3[] => [[R.a - h + 0.1, b, t], [R.a + h - 0.1, b, t], [R.a, b, R.y - 0.1]])), ...K.slope([[R.a - h - 0.1, R.b0 + 0.4, t - 0.08], [R.a, R.b0 + 0.4, R.y + 0.02], [R.a, R.b0 - 0.4, R.y + 0.02], [R.a - h - 0.1, R.b0 - 0.4, t - 0.08]], TILES, LINE, 0.1), ...K.slope([[R.a + h + 0.1, R.b0 + 0.4, t - 0.08], [R.a, R.b0 + 0.4, R.y + 0.02], [R.a, R.b0 - 0.4, R.y + 0.02], [R.a + h + 0.1, R.b0 - 0.4, t - 0.08]], TILES, LINE, 0.1),
    ...K.barge(R.a - h - 0.1, R.a + h + 0.1, t - 0.08, [R.a, R.y + 0.02], R.b0 + 0.45, WHITE, 0.22), framed(K, K.front(R.a - 1, R.a + 1, R.b0 - 0.03), R.a - 0.6, R.a + 0.6, 11.0, 11.9, '#d0cfca', 1, 0, 0.06),
    ...([[w, -1], [e, 1]] as const).flatMap(([a, k]): RoofPart[] => {
      const o = a + k * 0.75, inner = R.a + (k * (R.y - X.y)) / m;
      return [...K.slope([[o, X.b + X.half, y], [o, X.b, X.y], [inner, X.b, X.y], [a - k * 0.2, X.b + X.half, y]], TILES, LINE, 0.14), ...K.slope([[o, X.b - X.half, y], [o, X.b, X.y], [inner, X.b, X.y], [a - k * 0.2, X.b - X.half, y]], TILES, LINE, 0.14), hull('#565049', ...[a + k * 0.1, a - k * 0.15].flatMap((v): P3[] => [[v, X.b - X.half + 0.2, y - 0.1], [v, X.b + X.half - 0.2, y - 0.1], [v, X.b, X.y - 0.15]])),
        ...[1, -1].map((j) => hull(WHITE, ...[o, o + k * 0.06].flatMap((v): P3[] => [[v, X.b + j * X.half, y], [v, X.b, X.y + 0.02], [v, X.b + j * X.half, y - 0.24], [v, X.b, X.y - 0.26]]))), framed(K, k > 0 ? K.east(a + 0.1, X.b - 1, X.b + 1) : K.west(a - 0.1, X.b - 1, X.b + 1), X.b - 0.6, X.b + 0.6, 9.2, 10.6, WHITE, 2, 0.5), ...nearOnly([-1, 1].map((j) => hull(WHITE, ...[X.b + j * 2.2 - 0.06, X.b + j * 2.2 + 0.06].flatMap((b): P3[] => [[a + k * 0.1, b, s * (X.half - 2.2) + y - 0.3], [o, b, s * (X.half - 2.2) + y - 0.25], [a + k * 0.1, b, s * (X.half - 2.2) + y - 1.0]]))))];
    }),
    slab(w, C.wall - 0.05, e, f - 0.03, y - 0.28, y - 0.16, '#77706a'), slab(w, f - 0.05, e, f + 0.01, y - 0.2, y, '#5c5148'), K.gutter(C.bay.a1 + 0.3, e, f, y + 0.02, '#8d8876'), ...nearOnly(range(13).map((i) => slab(246.95 + i * 0.47, C.wall, 247.03 + i * 0.47, f - 0.02, y - 0.38, y - 0.27, WHITE))), slab(w, r, C.a0, f, y - 0.24, y - 0.12, '#5c5148'), slab(C.a1, r, e, f, y - 0.24, y - 0.12, '#5c5148'), slab(w, r, e, C.back, y - 0.24, y - 0.12, '#5c5148'),
    ...K.stack(250.2, -17.4, 0.7, 0.9, 10.6, 13.8, BRICK, '#8a6a5b', '#7b6f61', 2),
  ];
};
const head = (): RoofPart[] => {
  const tip = C.face + 0.95, main = { front: [C.wall + 0.5, C.eave] as const, ridge: [C.ridge.b0, 10.9] as const, back: [C.back, C.eave] as const }, m = (G.y - G.foot) / G.half, L = K.lift(K.front(C.bay.a0, C.bay.a1, C.face + 0.12), 0), s = L.s(G.a), up = (x: number): number => G.y - 0.35 - m * Math.abs(x), ring = C.oriel, { near, mid, far } = canted(K, ring, 0.09), y0 = 7.92, cut = (x: number, y: number): boolean => Math.abs(x) < 0.86 && (y < 9.15 || Math.hypot(x, y - 9.15) < 0.86);
  for (const W of [near, far]) K.sash(W, 0.14, 0.76, 5.25, 7.0, { sill: false, rail: 0.45 });
  return [
    ...gable(K, G, C.face, 8.2, [C.bay.a0, C.bay.a1], main, TILES, LINE, tip - C.face), ...verge(K, G.a, G.half + 0.03, G.foot, G.y + 0.02, tip + 0.06, C.face, WHITE, 0.36, LINING), K.course([[C.bay.a0, C.face], [C.bay.a1, C.face]], 4.3, 8.25, 0.02, ROCK, 'rough-stone', SEAM),
    L.F.solid([[s - 1.2, y0], [s + 1.2, y0], [s + 1.2, up(1.2)], [s, up(0)], [s - 1.2, up(1.2)]], -0.1, 0, WHITE), ...painted(L.F, [[[s - 0.84, y0], [s + 0.84, y0], [s + 0.84, 9.15], ...range(9).map((i): Pt => [s + 0.84 * Math.cos((i * Math.PI) / 8), 9.15 + 0.84 * Math.sin((i * Math.PI) / 8)]), [s - 0.84, 9.15]]], DARK, 0.012), ...nearOnly(painted(L.F, range(10 * 22).flatMap((i): Pt[][] => { const x = -1.12 + (i % 10) * 0.235 + 0.04, y = y0 + 0.75 + Math.floor(i / 10) * 0.14; return cut(x, y) || cut(x + 0.09, y) || y + 0.1 > up(Math.max(Math.abs(x), Math.abs(x + 0.09))) - 0.08 ? [] : [[[s + x - 0.04, y], [s + x + 0.06, y], [s + x + 0.06, y + 0.09], [s + x - 0.04, y + 0.09]]]; }), '#7c7a72', 0.012)),
    ...nearOnly([K.on(L, G.a - 0.3, G.a + 0.45, y0 + 0.1, 9.5, 0.03, FRAME, 0), K.on(L, G.a - 0.2, G.a + 0.35, 8.4, 9.4, 0.04, GLASS, 0)]),
    slab(243.45, C.face, 245.95, C.face + 0.86, 7.64, y0, WHITE), slab(243.35, C.face, 246.05, C.face + 0.94, 7.8, y0 - 0.02, '#a9a89f'), ...balusters(K, 243.55, 245.85, C.face + 0.8, y0, y0 + 0.66, WHITE, WHITE), ...[243.5, 245.9].map((a) => slab(a - 0.04, C.face + 0.12, a + 0.04, C.face + 0.84, y0 + 0.58, y0 + 0.66, WHITE)),
    hull(WHITE, ...[4.4, 7.66].flatMap((y) => [...ring, [245.85, -5.4] as const, [243.55, -5.4] as const].map(([a, b]): P3 => [a, b, y]))), K.course(ring, 5.0, 5.14, 0.07, WHITE), K.course(ring, 4.4, 4.5, 0.05, '#aeada5'), ...K.arched(mid, G.a, 5.25, 0.94, 1.95, { frame: '#b4b3ac', ring: WHITE, sill: WHITE }), ...nearOnly([bar(mid.F, 0.14, mid.F.length - 0.14, 4.58, 4.92, 0.02, '#b9b8b1', 0)]),
  ];
};
const front = (): RoofPart[] => {
  const two = { lights: 2, rail: 0.26 }, sill = (S: typeof F, p: number, q: number, y: number): RoofPart => K.on(S, p - 0.18, q + 0.18, y - 0.2, y - 0.02, 0.06, SMOOTH, -0.12);
  K.sash(V, 243.42, 245.62, 1.82, 3.95, { lights: 2, rail: 0.24, sill: false }); K.sash(F, 248.65, 250.95, 1.82, 3.95, { ...two, sill: false }); K.sash(F, 248.75, 251.05, 5.35, 7.3, { lights: 2, rail: 0.34, sill: false }); K.sash(V, 243.45, 245.4, 0.18, 0.82, { lights: 2, rail: 0, sill: false }); K.sash(F, 248.55, 250.55, 0.18, 0.82, { lights: 2, rail: 0, sill: false });
  const chequer = (p: number, q: number): RoofPart[] => { const n = Math.round((q - p) / 0.21); return painted(K.front(C.a0, C.a1, C.wall).F, range(n * 4).filter((i) => ((i % n) + Math.floor(i / n)) % 2 === 0).map((i): Pt[] => { const s = p - C.a0 + ((i % n) * (q - p)) / n, y = 5.98 + Math.floor(i / n) * 0.21; return [[s, y], [s + (q - p) / n, y], [s + (q - p) / n, y + 0.2], [s, y + 0.2]]; }), PALE, 0.02); };
  return [
    sill(V, 243.42, 245.62, 1.82), sill(F, 248.65, 250.95, 1.82), sill(F, 248.75, 251.05, 5.35), K.on(F, 248.3, 251.3, 4.02, 4.38, 0.03, SMOOTH, -0.13), K.on(V, 243.1, 245.95, 4.02, 4.3, 0.03, SMOOTH, -0.13), ...chequer(246.75, 248.5), ...chequer(251.25, 252.7), ...nearOnly([K.on(V, 243.5, 245.54, 3.42, 3.5, 0.08, FRAME, 0)]),
    K.course([[C.bay.a1, C.wall], [C.a1, C.wall]], 1.05, 1.32, 0.06, SMOOTH), K.course([[C.bay.a0, C.face], [C.bay.a1, C.face]], 1.05, 1.32, 0.06, SMOOTH),
  ];
};
const veranda = (k: 1 | -1): RoofPart[] => {
  const q = k > 0 ? C.south : C.north, w = k > 0 ? C.a1 : C.a0, o = q.a, [l, r] = k > 0 ? [w, o] : [o, w], S = K.front(l, r, q.b1 - 0.06), E = k > 0 ? K.east(o - 0.06, q.b0, q.b1) : K.west(o + 0.06, q.b0, q.b1), U = C.upper, f = C.floor, posts = [q.b1 - 0.1, (q.b0 + q.b1) / 2, q.b0 + 0.1], top = 7.35, D = K.lift(K.front(l, r, q.b0), 0.02), p = (w + o) / 2;
  const lath = (T: typeof S, u: number, v: number): RoofPart[] => { const L = Math.abs(T.s(v) - T.s(u)), n = Math.floor(L / 0.2), s0 = Math.min(T.s(u), T.s(v)); return [K.on(T, u, v, top, top + 0.42, 0.02, WHITE, -0.02), ...nearOnly(painted(T.F, range(n * 2).map((i): Pt[] => { const s = s0 + 0.1 + (i % n) * 0.2 + (i >= n ? 0.1 : 0), y = top + 0.13 + (i >= n ? 0.16 : 0); return [[s - 0.06, y], [s, y - 0.06], [s + 0.06, y], [s, y + 0.06]]; }).filter((c) => c[2]![0] < s0 + L), '#5f5c56', 0.026))]; };
  return [
    slab(l, q.b0, r, q.b1, f - 0.14, f, PAINT), slab(l, q.b1 - 0.1, r, q.b1, 0, f - 0.12, '#4a4541'), slab(Math.min(o, o - k * 0.08), q.b0, Math.max(o, o - k * 0.08), q.b1, 0, f - 0.12, '#4a4541'), slab(l, q.b0, r, q.b1, U - 0.12, U, '#7b7f80'), slab(l, q.b0, r, q.b1, U - 0.17, U - 0.12, LINING), slab(l, q.b1 - 0.14, r, q.b1, U - 0.42, U - 0.1, WHITE), slab(Math.min(o, o - k * 0.12), q.b0, Math.max(o, o - k * 0.12), q.b1, U - 0.42, U - 0.1, WHITE),
    ...[[f, U - 0.42], [U, top]].flatMap(([y0, y1]) => posts.flatMap((b) => porchPost(K, o - k * 0.12, b, y0!, y0! + 0.95, y1!, WHITE, 0.07))), slab(k > 0 ? w : w - 0.1, q.b1 - 0.17, k > 0 ? w + 0.1 : w, q.b1 - 0.03, f, top, WHITE),
    ...[[U - 0.62, U - 0.42], [top - 0.2, top]].flatMap(([y0, y1]) => [...frieze(S, l + 0.08, r - 0.1, y0!, y1!, WHITE, { bracket: 0.42, pitch: 0.12 }), ...posts.slice(1).flatMap((b, i) => frieze(E, posts[i]! - 0.06, b + 0.06, y0!, y1!, WHITE, { bracket: 0.36, pitch: 0.12 }))]),
    ...K.fence([[w, q.b1 - 0.08, U], [o - k * 0.1, q.b1 - 0.08, U], [o - k * 0.1, q.b0, U]], 0.92, WHITE, { pitch: 0.14, width: 0.05, thick: 0.03, rail: 0.08 }), ...K.fence([[o - k * 0.1, q.b1 - 0.1, f], [o - k * 0.1, q.b0, f]], 0.9, PAINT, { pitch: 0.14, width: 0.04, thick: 0.03, rail: 0.07 }), ...lath(S, l, r), ...lath(E, q.b0, q.b1),
    ...K.slope([[o + k * 0.25, q.b0 - 0.1, top + 0.42], [o + k * 0.25, q.b1 + 0.3, top + 0.42], [w, q.b1 + 0.3, 8.25], [w, q.b0 - 0.1, 8.25]], TILES, LINE, 0.1), hull(WHITE, ...[q.b1 + 0.24, q.b1 + 0.3].flatMap((b): P3[] => [[o + k * 0.27, b, top + 0.43], [w, b, 8.26], [o + k * 0.27, b, top + 0.27], [w, b, 8.1]])),
    ...stair(K, l + (k > 0 ? 0.35 : 0.12), r - (k > 0 ? 0.35 : 0.12), q.b1, f, 8, 0.26, { step: '#6d7274', worn: '#8e9496', rail: PAINT }), ...K.door(D, p - 0.46, p + 0.46, f, f + 2.15, { frame: WHITE, leaf: '#4a3a30', panes: PANES.long }), ...K.door(D, p - 0.42, p + 0.42, U, U + 2.05, { frame: WHITE, leaf: '#6b6a62', panes: PANES.long }),
  ];
};
const rest = (): RoofPart[] => {
  const B = K.lift(K.back(C.a0, C.a1, C.back), 0.11), N = K.lift(K.west(C.a0, C.back, -13.2), 0.13), Z = K.lift(K.back(C.a0, 246.7, C.end), 0.11), E = K.lift(K.east(C.south.a, C.back, C.south.b0), 0.13);
  for (const a of [248.6, 251.4]) for (const y of [1.6, 5.2]) K.sash(B, a - 0.5, a + 0.5, y, y + 1.7); for (const b of [-15.4, -19.0]) for (const y of [1.6, 5.2]) { K.sash(N, b - 0.45, b + 0.45, y, y + 1.7); K.sash(E, b - 0.45, b + 0.45, y, y + 1.7); } for (const y of [1.6, 5.0]) K.sash(Z, 243.6, 245.4, y, y + 1.6, { lights: 2 });
  return [
    ...deck(K, C.a0, C.end, 246.7, C.back, C.rear, '#a48b72', '#7a6a58', 0.1), slab(C.a1, C.south.b0 - 0.25, C.south.a, C.south.b0, 0, 8.2, ROCK),
    ...railings(K, 249.3, 252.1, -0.55, 0), ...railings(K, 253.7, 256.2, -0.55, 0), ...shrub(K, 243.2, -4.1, 0.45, 0.75, 2380, HEDGE), ...shrub(K, 244.4, -4.0, 0.42, 0.65, 2381, HEDGE), ...shrub(K, 249.4, -4.4, 0.42, 0.6, 2382, HEDGE), ...shrub(K, 250.8, -4.3, 0.45, 0.7, 2383, HEDGE),
  ];
};
export default {
  osm: NO_189.osm, name: '189 Beverley Street', style: 'blank', wall: ROCK, roof: TILES, trim: WHITE, glass: GLASS, surface: 'rough-stone', mortar: SEAM, doors: [{ wall: K.ab(254.1, C.south.b0), width: 0.95, height: 2.1, shape: 'rect' }],
  roofParts: [...roof(), ...head(), ...front(), ...veranda(-1), ...veranda(1), ...rest(), ...yards(K, NO_189, ['#8f8b82', '#8f8b82', '#96928a']), ...K.joinery()],
} satisfies BuildingProfile;
