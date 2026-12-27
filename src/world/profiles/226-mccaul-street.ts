import type { BuildingProfile, RoofPart } from '../appearance/profile.ts';
import { carved, dormer, dots } from './kit/baldwin-north-gables.ts';
import { GLASS, LINING, nearOnly, range, shrub, type P3 } from './kit/baldwin-north-pieces.ts';
import type { AB } from './kit/baldwin-north-plan.ts';
import { dustbin, houseNumber } from './kit/baldwin-south-pieces.ts';
import { spindles, type Peak } from './kit/huron-gabled.ts';
import { NO_226, P226 as H } from './kit/mccaul-west-plan.ts';
import { westHouse } from './kit/mccaul-west-pieces.ts';
import { archway, bayLights } from './kit/ross-gables.ts';

const BRICK = '#8a4231', SEAM = '#763729', WHITE = '#cfccc4', WORN = '#c2bba9', SLATE = '#3c444b', GREEN = '#66774a', BOARD = '#b3b2ad', TILES = '#8b8f8f', LINE = '#7a7e7e', DARKSIDE = '#5d4238', STONE = '#5c5b59', TIMBER = '#a87b4f', TLINE = '#8f673f', DARK = { tiles: '#7e867f', line: '#6e766f' };
const COAT = { colour: BRICK, kind: 'brick' as const, mortar: SEAM }, SIDE = { colour: DARKSIDE, kind: 'brick' as const, mortar: '#4e372f' };
const T = westHouse(NO_226, { brick: BRICK, mortar: SEAM, frame: WHITE, sill: SLATE }, H.S, [H.a0, H.a1]), { K, slab, hull, skin } = T, F = T.face(H.wall), P = H.porch, y = H.floor;

const oriel = (q: readonly AB[], wood: string, trim: string, roof: string): RoofPart[] => {
  const c = (q[1]![0] + q[2]![0]) / 2, grow = (g: number): AB[] => q.map(([a, b], i): AB => [a + (i < 2 ? -g : g) * (i % 3 ? 0.5 : 1), i % 3 ? b + g : H.wall]), at = (path: readonly AB[], h: number): P3[] => path.map(([a, b]): P3 => [a, b, h]), cut = (t: number): AB[] => q.map(([a, b]): AB => [c + (a - c) * t, H.wall + (b - H.wall) * t]);
  return [
    hull(wood, ...at(q, 4.3), ...at(q, 7.42)), hull(wood, ...at(grow(0.05), 4.32), ...at(cut(0.42), 3.62)), hull(wood, ...at(grow(0.08), 4.3), ...at(grow(0.08), 4.86)), K.course(q, 4.4, 4.48, 0.11, trim), K.course(q, 4.84, 4.93, 0.12, trim), hull(wood, ...at(grow(0.1), 7.3), ...at(grow(0.26), 7.5), ...at(grow(0.26), 7.6)), hull(roof, ...at(grow(0.24), 7.6), ...at(cut(0.5), 7.95), [q[0]![0], H.wall, 7.95], [q[3]![0], H.wall, 7.95]),
    ...bayLights(K, q, [[5.06, 6.62]], { half: 0.41, side: 0.24, frame: wood, sill: wood, arch: [wood, trim] }, 0.03),
  ];
};
const boards = (G: Peak, b: number): RoofPart[] => {
  const S = K.lift(K.front(G.a - G.half, G.a + G.half, b), 0), c = S.s(G.a), m = (G.y - G.foot) / G.half;
  return [...carved(S.F, c, G, 0.06, [[0, 0.75], [G.half * 0.5, 0.62 + m * G.half * 0.5], [G.half - 0.02, 0.5 + m * G.half]], -0.03, 0.03, BOARD), ...dots(S.F, c, G.y, range(6).flatMap((i) => { const x = 0.16 + i * 0.27; return [[x, m * x + 0.36, 0.08], [x + 0.13, m * (x + 0.13) + 0.3, 0.045]] as const; }), '#8f8f8b', 0.036), slab(G.a - 0.05, b - 0.03, G.a + 0.05, b + 0.05, G.y - 0.9, G.y - 0.1, BOARD)];
};
const front = (): RoofPart[] => {
  const pair = [[H.gable226, 127.23, 127.18, SLATE], [H.gable228, 133.72, 134.09, GREEN]] as const;
  T.lights(F, [[126.75, 0.32, 0.78, 0.36], [127.75, 0.32, 0.78, 0.36], [133.6, 0.32, 0.78, 0.36], [134.7, 0.32, 0.78, 0.36]], { sill: false });
  return [
    skin([[H.a0, H.wall], [H.a1, H.wall]], 0, 7.65, COAT), K.course([[H.a0, H.wall], [H.a1, H.wall]], 0, 0.24, 0.12, STONE), ...([[H.a0, 128.25, SLATE], [132.45, H.a1, GREEN]] as const).map(([p, q, c]) => K.course([[p, H.wall], [q, H.wall]], 1.26, 1.38, 0.13, c)),
    ...oriel(H.oriel226, WHITE, SLATE, '#7b8082'), ...oriel(H.oriel228, WORN, '#a9a290', '#5d6264'),
    ...pair.flatMap(([G, , m, c]) => [...T.crest(G, H.wall, { tiles: TILES, line: LINE }, { board: BOARD, deep: 0.24, over: 0.44, fill: COAT, ledge: false }), ...boards(G, H.wall + 0.4), ...T.arched(F, G.a, 8.15, 0.58, 1.05, { ring: c, sill: c, frame: WHITE }), K.on(F, m - 1.2, m + 1.2, 3.62, 3.98, 0.07, c), K.on(F, m - 1.2, m - 0.95, 3.4, 3.64, 0.07, c), K.on(F, m + 0.95, m + 1.2, 3.4, 3.64, 0.07, c)]),
    ...T.twin(F, 126.38, 127.98, 1.52, 3.05, 0.16, WHITE, WHITE), K.on(F, 126.38, 127.98, 3.03, 3.6, 0.07, WHITE), K.on(F, 126.48, 127.88, 3.13, 3.52, 0.085, GLASS), ...[133.2, 133.8, 134.4].flatMap((p) => { K.sash(F, p, p + 0.58, 1.55, 3.45, { rail: 0, sill: WHITE }); return []; }),
    ...([[129.22, 130.08, SLATE], [130.86, 131.74, GREEN]] as const).flatMap(([p, q, c]) => { K.sash(F, p, q, 4.95, 6.62, { sill: c }); return [K.on(F, p - 0.14, q + 0.14, 6.64, 6.98, 0.07, c), K.on(F, p - 0.24, p - 0.04, 6.42, 6.78, 0.07, c), K.on(F, q + 0.04, q + 0.24, 6.42, 6.78, 0.07, c)]; }),
    ...T.door(F, 129.06, 129.94, y, 3.55, { frame: WHITE, leaf: '#2b2a2b', light: 0.55, panes: [] }), ...T.door(F, 130.72, 131.58, y, 3.0, { frame: WHITE, leaf: '#bfb59c', panes: [], knob: 'l' }), ...T.fanlight(F, 131.15, 2.62, 0.27, GLASS, 0.11), ...houseNumber(F.F, F.s(128.35), 2.85, 0.15, '226', '#e0ded6', 0.12), ...houseNumber(F.F, F.s(131.85), 2.6, 0.12, '228', '#33302c', 0.02),
    ...nearOnly(range(15).flatMap((i) => { const a = 126.35 + i * 0.118, h = 7.98 + (i % 7 === 0 ? 0.42 : i % 2 ? 0.2 : 0.28); return [slab(a - 0.012, 1.02, a + 0.012, 1.045, 7.7, h, '#7c8894'), slab(a - 0.045, 1.02, a + 0.045, 1.045, h - 0.08, h - 0.04, '#7c8894')]; })), slab(126.33, 1.02, 128.02, 1.05, 7.9, 7.93, '#7c8894'),
  ];
};
const roofs = (): RoofPart[] => {
  const g = H.gable226, h = H.gable228, D: readonly [number, number] = [130.0, 131.75], c = (D[0] + D[1]) / 2, U = T.face(-0.12, 0.02);
  return [
    ...T.slopes(H.a0, H.party + 0.3, H.wall, { tiles: TILES, line: LINE }, WHITE, WHITE, [g.a - g.half + 0.08, g.a + g.half - 0.08, H.wall]), ...T.slopes(H.party + 0.3, H.a1, H.wall, { tiles: TILES, line: LINE }, WHITE, WHITE, [h.a - h.half + 0.08, h.a + h.half - 0.08, H.wall]),
    ...dormer(K, D[0], D[1], -0.12, -3.2, 7.9, 8.95, 9.85, { side: '#a9aaa6', tiles: TILES, line: LINE, trim: BOARD, over: 0.2, face: WHITE }), ...T.twin(U, c - 0.5, c + 0.5, 8.16, 8.84, 0.12, WHITE, WHITE),
    ...([[H.a0, -1], [H.a1, 1]] as const).flatMap(([a, k]) => [skin(k < 0 ? [[a, H.back], [a, H.wall]] : [[a, H.wall], [a, H.back]], 0, 7.65, SIDE), ...T.end(a, k, H.back, H.wall, SIDE), ...T.rake(a, k, WHITE)]), skin([[H.a1, H.back], [H.a0, H.back]], 0, 7.5, SIDE), ...K.stack(125.65, -5.3, 0.45, 0.8, 9.8, 11.9, '#7a4434', '#673a2c', '#8f8b83', 2),
    ...[127.5, 134.6].flatMap((a) => [...dormer(K, a - 0.75, a + 0.75, H.back + 0.9, -8.2, 7.9, 9.4, 10.1, { side: '#a9aaa6', tiles: TILES, line: LINE, trim: WHITE, back: true, face: '#a9aaa6' })]), ...T.vents([[131.0, -8.6]]),
  ];
};
const porch = (): RoofPart[] => {
  const { a0, a1, b } = P, f = b - 0.12, beam = 3.62, e = 0.24, S = K.front(a0, a1, f + 0.03), top: P3[] = [[129.2, H.wall, 4.5], [131.5, H.wall, 4.5], [129.4, 1.05, 4.5], [131.3, 1.05, 4.5]], foot: P3[] = [[a0 - e, H.wall, 3.92], [a0 - e, b - 0.2, 3.92], [a0 + 0.35, b + e, 3.92], [a1 - 0.35, b + e, 3.92], [a1 + e, b - 0.2, 3.92], [a1 + e, H.wall, 3.92]];
  const posts: readonly AB[] = [[128.5, f], [129.62, f], [129.92, f], [131.0, f], [131.3, f], [132.2, f], [128.45, 0.65], [132.25, 0.65]], s = (a: number): number => S.s(a);
  return [
    hull(DARK.tiles, ...foot, ...top), K.slates([[foot[2]!, foot[3]!, top[3]!, top[2]!]], 0.17, DARK.line), hull(WHITE, ...foot.map(([a, v]): P3 => [a, v, 3.92]), ...foot.map(([a, v]): P3 => [a, v, 3.8])), slab(129.15, H.wall, 131.55, 1.1, 4.48, 4.54, WHITE), slab(a0, f - 0.05, a1, f + 0.05, beam, 3.82, WHITE), slab(a0, H.wall, a0 + 0.1, f, beam, 3.82, WHITE), slab(a1 - 0.1, H.wall, a1, f, beam, 3.82, WHITE), slab(a0, H.wall, a1, f, 3.74, 3.78, LINING),
    ...posts.flatMap(([a, v], i) => [slab(a - 0.065, v - 0.065, a + 0.065, v + 0.065, y, beam, WHITE), ...nearOnly([slab(a - 0.1, v - 0.1, a + 0.1, v + 0.1, 2.86, 2.94, i < 3 || i === 6 ? SLATE : '#9a9486'), slab(a - 0.1, v - 0.1, a + 0.1, v + 0.1, 3.02, 3.1, i < 3 || i === 6 ? SLATE : '#9a9486'), slab(a - 0.1, v - 0.1, a + 0.1, v + 0.1, y, y + 0.35, WHITE)])]), ...[[128.56, 129.56], [129.98, 130.94], [131.36, 132.14]].flatMap(([p, q]) => archway(S.F, s(p!), s(q!), 3.16, beam + 0.05, WHITE)),
    slab(a0, H.wall, H.party, b, 0, y, '#5a5e62'), slab(H.party, H.wall, a1, b, 0, y, '#8f8c85'), ...T.flight(128.45, 129.65, b, y, 5, 0.29, '#8f887c'), ...T.flight(131.1, 132.35, b, y, 5, 0.29, '#96938c'), ...spindles(K, 129.98, 130.95, f, y + 0.08, y + 0.95, TIMBER), slab(H.party - 0.04, H.wall, H.party + 0.04, 1.5, y, 2.1, '#b9b6ae'),
    ...[131.04, 132.41].flatMap((a) => [hull(TIMBER, ...[a - 0.03, a + 0.03].flatMap((v): P3[] => [[v, b, y + 0.85], [v, b, y + 0.95], [v, b + 1.2, 0.95], [v, b + 1.2, 1.05]])), slab(a - 0.045, b + 1.14, a + 0.045, b + 1.24, 0, 1.1, TIMBER), slab(a - 0.045, b - 0.04, a + 0.045, b + 0.05, 0, y + 1.0, TIMBER), ...nearOnly(range(7).map((i) => { const v = b + 0.15 + i * 0.15, t = (v - b) / 1.2; return slab(a - 0.015, v - 0.015, a + 0.015, v + 0.015, Math.max(0.1, y * (1 - t) + 0.05), y + 0.85 - t * (y - 0.1), TIMBER); }))]),
  ];
};
const behind = (): RoofPart[] => {
  const R = H.rear, Q = H.low, c = (R.a0 + R.a1) / 2, grey = { tiles: TILES, line: LINE }, foot = (a: number, b: number): P3 => [a, b, R.eave], e = 0.2, p0 = foot(R.a0 - e, R.b - e), p1 = foot(R.a1 + e, R.b - e), q0 = foot(R.a0 - e, H.back), q1 = foot(R.a1 + e, H.back), t0: P3 = [c, H.back, R.ridge], t1: P3 = [c, R.b + 2.6, R.ridge], under = (v: P3): P3 => [v[0], v[1], v[2] - 0.08];
  T.lights(T.rearFace(R.b), [[R.a0 + 1.4, 3.9, 5.3, 0.42], [R.a0 + 3.3, 3.9, 5.3, 0.42], [R.a1 - 3.3, 3.9, 5.3, 0.42], [R.a1 - 1.4, 3.9, 5.3, 0.42]]); T.lights(T.right(R.a1), [[-14.2, 3.9, 5.3, 0.42]]); T.lights(T.left(R.a0), [[-14.2, 3.9, 5.3, 0.42]]); T.lights(T.right(H.a1), [[-4.0, 4.6, 6.1, 0.4], [-9.5, 1.6, 3.1, 0.4]]);
  return [
    hull(TILES, p0, p1, q0, q1, t0, t1, ...[p0, p1, q0, q1].map(under)), K.slates([[p0, q0, t0, t1], [q1, p1, t1, t0], [p1, p0, t1]], 0.24, LINE), skin([[R.a1, H.back], [R.a1, R.b], [R.a0, R.b], [R.a0, H.back]], 0, R.eave - 0.05, SIDE), K.course([[R.a1, H.back], [R.a1, R.b], [R.a0, R.b], [R.a0, H.back]], R.eave - 0.2, R.eave - 0.06, 0.18, WHITE),
    ...T.shed(Q.a0, Q.a1, Q.b, R.b, Q.top + 0.05, 3.3, { colour: '#a7a296', kind: 'siding', mortar: '#969185' }, grey, WHITE), ...T.door(T.rearFace(Q.b), 129.0, 129.85, 0.05, 2.1, { frame: WHITE, leaf: '#77746c' }), ...T.door(T.rearFace(Q.b), 131.6, 132.45, 0.05, 2.1, { frame: WHITE, leaf: '#5d6a5e' }),
  ];
};
const yard = (): RoofPart[] => [
  K.paving(128.45, 3.15, 129.65, 3.58, '#928e86'), K.paving(131.1, 3.15, 132.3, 3.58, '#928e86'), slab(125.4, 0.75, 128.2, 3.5, 0, 0.13, '#3f4c31'), slab(129.8, 2.1, 130.9, 3.5, 0, 0.13, '#3f4c31'), ...[[126.0, 2.5], [127.0, 3.0], [127.6, 2.0], [130.3, 2.9]].flatMap(([a, b], i) => shrub(K, a!, b!, 0.48, 0.42, 2260 + i, ['#46562f', '#526336', '#3a4928'])), ...shrub(K, 126.5, 1.7, 0.5, 2.0, 2269, ['#77643f', '#87724a', '#665535']),
  ...K.boards([132.55, 3.52], [135.95, 3.52], 1.1, TIMBER, TLINE), ...K.boards([135.95, 3.52], [135.95, 0.6], 1.1, TIMBER, TLINE), ...K.boards([129.75, 3.52], [130.95, 3.52], 0.95, '#a08764', '#8a7352'), ...dustbin(K, 133.6, 1.3, '#26364a'), ...dustbin(K, 134.4, 1.3, '#2a2d30'),
];
export default {
  osm: NO_226.osm, name: '226-228 McCaul Street', style: 'blank', wall: BRICK, roof: TILES, trim: WHITE, glass: GLASS, surface: 'brick', mortar: SEAM,
  doors: [{ wall: K.ab(129.5, H.wall), width: 0.85, height: 2.5, shape: 'rect' }, { wall: K.ab(131.15, H.wall), width: 0.85, height: 2.0, shape: 'rect' }], roofParts: [...front(), ...roofs(), ...porch(), ...behind(), ...yard(), ...K.joinery()],
} satisfies BuildingProfile;
