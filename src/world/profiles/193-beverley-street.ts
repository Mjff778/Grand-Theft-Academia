import type { BuildingProfile, RoofPart } from '../appearance/profile.ts';
import { crown, dormer, gable, turned } from './kit/baldwin-north-gables.ts';
import { bar, disc, GLASS, houseKit, LINING, nearOnly, painted, range, shrub, type P3, type Pt } from './kit/baldwin-north-pieces.ts';
import { BOARD_WHITE as WHITE, framed, HEDGE, PANES, pediment, railings, stair } from './kit/beverley-cecil-baldwin-pieces.ts';
import { C193 as C, NO_193 } from './kit/beverley-cecil-baldwin-plan.ts';
import { yards } from './kit/beverley-west-pieces.ts';
import { balusters, canted } from './kit/cecil-south-row.ts';
import { verge } from './kit/spadina-crescent-pieces.ts';
import { deck } from './kit/spadina-willcocks-bays.ts';

const BRICK = '#744a35', SEAM = '#5f3d2c', TILES = '#6a675a', LINE = '#55534a', STONE = '#978f7c', FRAME = '#c2c1b9', PAINT = '#565e66', CLAY = '#8a4f36';
const K = houseKit(NO_193, { brick: BRICK, mortar: SEAM, frame: FRAME, sill: STONE, shade: '#462c1f' }), { slab, hull } = K, G = C.gable, P = C.porch, f = P.floor, Y = C.balcony, F = K.lift(K.front(C.a0, C.a1, C.wall), 0.09), front = [C.wall + 0.45, C.eave] as const;

const roof = (): RoofPart[] => {
  const { a1, b0, b1 } = C.crest, y = C.top, w = C.a0 - 0.25, e = C.a1 + 0.35, r = C.back - 0.3, m = (y - C.eave) / (front[0] - b0), at = (h: number): number => front[0] - (h - C.eave) / m, back = (h: number): number => r + ((h - C.eave) / (y - C.eave)) * (b1 - r);
  return [
    ...K.slope([[w, front[0], C.eave], [G.a - 1.9, front[0], C.eave], [G.a - 1.9, b0, y], [w, b0, y]], TILES, LINE, 0.16), ...K.slope([[G.a - 1.9, C.wall - 0.1, C.eave + 0.45], [e, C.wall - 0.1, C.eave + 0.45], [a1, b0, y], [G.a - 1.9, b0, y]], TILES, LINE, 0.16), ...K.slope([[e, front[0], C.eave], [a1, b0, y], [a1, b1, y], [e, r, C.eave]], TILES, LINE, 0.16), ...K.slope([[w, r, C.eave], [e, r, C.eave], [a1, b1, y], [w, b1, y]], TILES, LINE, 0.16),
    slab(w, b1 - 0.05, a1 + 0.05, b0 + 0.05, y - 0.12, y + 0.05, '#6b5648'), slab(222.4, -13.6, 223.4, -12.6, y, y + 0.35, '#8b8f92'),
    hull(BRICK, ...[C.a0 + 0.02, C.a0 + 0.2].flatMap((a): P3[] => [[a, C.wall, 7.45], [a, C.back, 7.45], [a, C.wall, 7.9], [a, b0, y - 0.2], [a, b1, y - 0.2], [a, C.back, 7.8]])), ...K.rows([C.a0, C.back], [C.a0, C.wall], 7.45, y - 0.2, 12, (h) => [Math.max(C.back, back(h + 0.18)), Math.min(C.wall, at(h + 0.18))], { out: 0.02 }),
    hull(WHITE, [w - 0.05, front[0], C.eave + 0.02], [w - 0.05, b0, y + 0.02], [w, front[0], C.eave + 0.02], [w, b0, y + 0.02], [w - 0.05, front[0], C.eave - 0.2], [w - 0.05, b0, y - 0.2], [w, front[0], C.eave - 0.2], [w, b0, y - 0.2]), hull(WHITE, [w - 0.05, r, C.eave + 0.02], [w - 0.05, b1, y + 0.02], [w, r, C.eave + 0.02], [w, b1, y + 0.02], [w - 0.05, r, C.eave - 0.2], [w - 0.05, b1, y - 0.2], [w, r, C.eave - 0.2], [w, b1, y - 0.2]),
    slab(w, C.wall - 0.05, Y.a0, front[0] - 0.04, C.eave - 0.32, C.eave - 0.2, WHITE), slab(w, front[0] - 0.06, Y.a0, front[0] + 0.01, C.eave - 0.3, C.eave - 0.02, WHITE), K.gutter(w, Y.a0, front[0], C.eave + 0.02, '#b7b3a4'), slab(C.a1, C.back, e, front[0], C.eave - 0.26, C.eave - 0.08, WHITE),
    ...dormer(K, 218.2, 219.4, -7.35, -9.6, 8.7, 9.75, 10.45, { side: '#55534b', tiles: TILES, line: LINE, trim: WHITE, over: 0.2 }), framed(K, K.front(218.2, 219.4, -7.35), 218.42, 219.18, 9.0, 9.65, WHITE, 1, 0.5),
    ...K.stack(221.2, -14.6, 0.7, 0.9, 10.6, 12.8, '#6c4532', SEAM, '#857c6c', 2),
  ];
};
const head = (): RoofPart[] => {
  const main = { front: [front[0], C.eave] as const, ridge: [C.crest.b0, C.top] as const, back: [C.back, C.eave] as const }, tip = Y.b + 0.05, V = K.lift(K.front(G.a - 2.5, G.a + 2.5, tip - 0.05), 0), s = V.s(G.a), m = (G.y - G.foot) / G.half, hood = 1.2, hy = G.y - m * hood, ring = C.oriel, { near, mid, far } = canted(K, ring, 0.09), c = 223.7;
  K.sash(K.lift(F, 0.02), 223.16, 224.02, 8.5, 9.9, { rail: 0.55, sill: false }); for (const W of [near, far]) K.sash(W, 0.24, 0.94, 4.82, 6.85, { sill: false, rail: 0.5 });
  return [
    ...gable(K, G, C.wall, 7.5, [C.a1 - 5.1, C.a1], main, TILES, LINE, tip - C.wall), ...verge(K, G.a, G.half + 0.03, G.foot, G.y + 0.02, tip + 0.06, C.wall, WHITE, 0.42, LINING),
    ...[-1, 1].flatMap((j) => K.slope([[G.a + j * hood, tip + 0.5, hy], [G.a, tip + 0.5, G.y], [G.a, tip - 0.1, G.y], [G.a + j * hood, tip - 0.1, hy]], TILES, LINE, 0.1)), ...verge(K, G.a, hood + 0.03, hy, G.y + 0.03, tip + 0.56, tip, WHITE, 0.46, LINING), V.F.solid([[s - 0.85, hy - 0.05], [s + 0.85, hy - 0.05], [s, G.y - 0.35]], 0.05, 0.12, WHITE), ...nearOnly(painted(V.F, [[[s - 0.42, hy + 0.12], [s + 0.42, hy + 0.12], ...range(7).map((i): Pt => [s + 0.42 * Math.cos((i * Math.PI) / 6), hy + 0.14 + 0.42 * Math.sin((i * Math.PI) / 6)])]], '#3a2a22', 0.13)),
    slab(G.a - 0.86, tip - 0.12, G.a + 0.86, tip + 0.08, hy - 0.14, hy + 0.04, WHITE), ...[-0.7, 0.7].flatMap((d) => turned(K, G.a + d, tip - 0.05, [[8.4, 0.08], [8.62, 0.09], [8.7, 0.055], [9.0, 0.085], [hy - 0.35, 0.06], [hy - 0.24, 0.09], [hy - 0.12, 0.08]], WHITE, 7)),
    slab(Y.a0, C.wall, Y.a1, Y.b + 0.08, Y.y - 0.12, Y.y, '#a9a89f'), slab(Y.a0 + 0.06, C.wall, Y.a1 - 0.06, Y.b, Y.y - 0.42, Y.y - 0.1, WHITE), ...balusters(K, Y.a0 + 0.12, Y.a1 - 0.12, Y.b, Y.y + 0.04, Y.y + 0.66, WHITE, WHITE), ...[Y.a0 + 0.12, Y.a1 - 0.12].flatMap((a) => [slab(a - 0.07, Y.b - 0.07, a + 0.07, Y.b + 0.07, Y.y, Y.y + 0.78, WHITE), slab(a - 0.04, C.wall, a + 0.04, Y.b - 0.05, Y.y + 0.56, Y.y + 0.64, WHITE)]),
    ...nearOnly([221.78, 222.02, 225.4, 226.2].flatMap((a) => [slab(a - 0.07, C.wall, a + 0.07, C.wall + 0.62, 7.12, 7.36, WHITE), slab(a - 0.065, C.wall, a + 0.065, C.wall + 0.34, 6.72, 7.14, WHITE), slab(a - 0.06, C.wall, a + 0.06, C.wall + 0.16, 6.45, 6.74, WHITE)])),
    hull(WHITE, ...[4.02, 7.4].flatMap((y) => [...ring, [225.25, -6.5] as const, [222.15, -6.5] as const].map(([a, b]): P3 => [a, b, y]))), K.course(ring, 4.6, 4.74, 0.07, WHITE), K.course(ring, 7.0, 7.1, 0.05, '#b4b3ac'), ...K.arched(mid, c, 4.82, 0.92, 2.1, { frame: '#b4b3ac', ring: WHITE, sill: WHITE }), bar(mid.F, mid.s(c) - 0.45, mid.s(c) + 0.45, 6.42, 6.5, 0.09, '#b4b3ac', 0),
  ];
};
const wall = (): RoofPart[] => {
  K.sash(F, 217.35, 219.1, 4.85, 6.7, { lights: 2, rail: 0.55 }); K.sash(F, 223.35, 225.2, 1.32, 3.05, { lights: 3, rail: 0.72, sill: false }); K.sash(F, 217.6, 219.4, 1.3, 3.05, { lights: 2, rail: 0.7 }); K.sash(F, 223.6, 224.7, 0.12, 0.5, { rail: 0, sill: false });
  return [
    ...crown(F, 217.35, 219.1, 6.7, 0.12, FRAME, '#7d523c', { deep: 0.24, shade: '#462c1f' }), ...crown(F, 217.6, 219.4, 3.05, 0.12, FRAME, '#7d523c', { deep: 0.24, shade: '#462c1f' }), ...([[6.3, 6.36], [4.42, 4.5], [3.9, 3.96]] as const).map(([p, q]) => K.course([[C.a0, C.wall], [C.a1, C.wall]], p, q, 0.03, '#63402f')), K.course([[C.a0, C.wall], [C.a1, C.wall]], 0, 0.6, 0.05, '#837a69', 'rough-stone'),
    slab(223.25, C.wall, 225.3, C.wall + 0.14, 1.2, 1.32, CLAY), ...nearOnly(range(9).map((i) => F.F.solid([...range(6).map((j): Pt => { const t = Math.PI + (j * Math.PI) / 5; return [F.s(223.36) + 0.1 + i * 0.215 + 0.1 * Math.cos(t), 1.18 + 0.13 * Math.sin(t)]; })], -0.03, 0.03, CLAY))),
    ...K.door(F, 220.4, 221.32, f, 2.92, { frame: FRAME, leaf: '#a9b0b4', panes: [[0.16, 0.42, 0.84, 0.94]], knob: 'l' }), ...K.door(F, 221.85, 222.62, f, 2.92, { frame: FRAME, leaf: '#8b9093', panes: [[0.16, 0.42, 0.84, 0.94]] }), ...K.pipe(F, 216.35, 0.1, 7.2, WHITE, 0.4), ...K.pipe(F, 223.12, 0.1, 3.3, WHITE), ...K.pipe(F, 226.45, 0.1, 7.2, WHITE, 0.4),
  ];
};
const porch = (): RoofPart[] => {
  const S = K.front(P.a0, P.a1, P.b), col = (a: number): RoofPart[] => [K.block4(a - 0.24, P.b - 0.5, a + 0.24, P.b - 0.02, 0, f - 0.02, '#74442f', 'brick', '#8a6a5b'), slab(a - 0.24, P.b - 0.5, a + 0.24, P.b - 0.02, f - 0.02, f + 0.12, WHITE), ...turned(K, a, P.b - 0.26, [[f + 0.1, 0.19], [f + 0.8, 0.175], [2.86, 0.14]], WHITE, 12), slab(a - 0.24, P.b - 0.5, a + 0.24, P.b - 0.02, 2.93, 3.02, WHITE), ...nearOnly([-1, 1].flatMap((j) => [S.F.solid(disc(S.s(a) + j * 0.18, 2.88, 0.1, 8), -0.44, -0.06, WHITE)]))];
  return [
    ...pediment(K, P.a0 - 0.3, P.a1 + 0.4, C.wall, P.b, { beam: 3.0, foot: 3.4, peak: 4.85 }, { tiles: '#54534e', line: '#444340', board: WHITE, face: '#b8b8b1' }), ...nearOnly(range(6).map((i) => slab(220.75 + i * 0.29, P.b - 0.02, 220.78 + i * 0.29, P.b + 0.015, 3.5, 4.4 - Math.abs(i - 2.5) * 0.14, '#a2a29b'))),
    slab(P.a0, C.wall, P.a1, P.b, 0, f - 0.08, '#4c5359'), slab(P.a0 - 0.03, C.wall, P.a1 + 0.03, P.b + 0.03, f - 0.09, f, '#676f74'), ...col(219.75), ...col(223.15), ...stair(K, 220.55, 221.85, P.b, f, 5, 0.3, { step: '#6a7175', worn: '#8a9092', rail: PAINT }),
    ...([[219.99, 220.5], [221.9, 222.9]] as const).flatMap(([p, q]) => K.fence([[p, P.b - 0.12, f], [q, P.b - 0.12, f]], 0.9, PAINT, { pitch: 0.13, width: 0.04, thick: 0.03, rail: 0.07 })), ...K.fence([[P.a1 - 0.05, P.b - 0.5, f], [P.a1 - 0.05, C.wall + 0.1, f]], 0.9, PAINT, { pitch: 0.13, width: 0.04, thick: 0.03, rail: 0.07 }),
  ];
};
const rest = (): RoofPart[] => {
  const N = K.lift(K.west(C.a0, C.north.b1, C.wall), 0.12), E = K.lift(K.east(C.a1, C.south.b1, C.wall), 0.12), W = K.lift(K.front(C.a1, C.south.a, C.south.b1), 0.09), B = K.lift(K.back(C.north.a, 227.2, C.end), 0.09), S = C.south;
  K.sash(K.lift(K.west(C.a0 - 0.42, -9.3, -8.1), 0.08), -9.1, -8.3, 4.5, 6.0, { sill: false }); K.sash(N, -11.9, -11.1, 4.3, 6.1); K.sash(N, -9.0, -8.2, 1.2, 2.9); K.sash(E, -11.4, -10.5, 1.3, 3.0); K.sash(E, -9.4, -8.6, 4.5, 6.2); K.sash(W, 227.5, 228.4, 4.45, 6.3, { sill: false }); for (const a of [216.6, 219.6, 222.6, 225.6]) for (const y of [1.2, 4.4]) K.sash(B, a - 0.45, a + 0.45, y, y + 1.6);
  return [
    slab(C.a0 - 0.42, -9.3, C.a0, -8.1, 4.0, 6.25, WHITE), slab(C.a0 - 0.5, -9.38, C.a0, -8.02, 6.2, 6.34, WHITE), ...K.arched(N, -7.55, 6.15, 0.6, 1.35), K.course([[C.a0, C.north.b1], [C.a0, C.wall]], 0, 0.6, 0.03, '#837a69', 'rough-stone'),
    ...deck(K, C.north.a, C.end, 227.2, C.back, C.rear, '#a3a29b', '#77736b', 0.12), ...deck(K, C.north.a, C.north.b0, C.a0, C.north.b1, 7.5, TILES, WHITE, 0.08), ...K.slope([[S.a + 0.25, S.b0 - 0.2, S.y], [C.a1 - 0.1, S.b0 - 0.2, 8.9], [C.a1 - 0.1, S.b1 + 0.3, 8.9], [S.a + 0.25, S.b1 + 0.3, S.y]], TILES, LINE, 0.14), hull(BRICK, ...[S.b1 - 0.02, S.b1 - 0.2].flatMap((b): P3[] => [[C.a1, b, S.y - 0.1], [S.a, b, S.y - 0.1], [C.a1, b, 8.7]])),
    slab(C.a1, S.b1, S.a, -12.1, 4.1, 4.3, '#7a6e66'), ...K.fence([[C.a1 + 0.1, -12.16, 4.3], [S.a - 0.05, -12.16, 4.3], [S.a - 0.05, S.b1 + 0.05, 4.3]], 0.95, '#8f8f80', { pitch: 0.14, width: 0.04, thick: 0.03, rail: 0.07 }), slab(S.a - 0.17, -12.27, S.a - 0.03, -12.13, 0, 4.1, WHITE), ...K.door(W, 227.5, 228.4, 0.16, 2.3, { frame: WHITE, leaf: '#33507a', panes: PANES.top }), slab(C.a1 + 0.3, S.b1, S.a, S.b1 + 1.0, 0, 0.16, '#8f8b82'),
    ...railings(K, 217.7, 220.5, -0.25, 2366), ...railings(K, 222.4, 225.2, -0.25, 0), ...shrub(K, 216.7, -4.7, 0.6, 2.3, 2360, ['#5f6b3e', '#76824e', '#4a5531']), ...shrub(K, 218.0, -4.5, 0.55, 1.4, 2361, ['#5f6b3e', '#76824e', '#4a5531']), ...range(3).flatMap((i) => shrub(K, 224.3 + i * 0.8, -4.9, 0.42, 0.75, 2362 + i, HEDGE)),
  ];
};
export default {
  osm: NO_193.osm, name: '193 Beverley Street', style: 'blank', wall: BRICK, roof: TILES, trim: WHITE, glass: GLASS, surface: 'brick', mortar: SEAM, doors: [{ wall: K.ab(220.86, C.wall), width: 0.95, height: 2.9, shape: 'rect' }],
  roofParts: [...roof(), ...head(), ...wall(), ...porch(), ...rest(), ...yards(K, NO_193, ['#5b5140', '#8f8b82', '#7f786a']), ...K.joinery()],
} satisfies BuildingProfile;
