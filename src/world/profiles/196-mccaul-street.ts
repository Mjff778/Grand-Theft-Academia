import type { BuildingProfile, RoofPart } from '../appearance/profile.ts';
import { GLASS, LINING, nearOnly, shrub } from './kit/baldwin-north-pieces.ts';
import { houseNumber } from './kit/baldwin-south-pieces.ts';
import { balusters } from './kit/cecil-south-row.ts';
import { low } from './kit/henry-east-south-pieces.ts';
import { spindles } from './kit/huron-gabled.ts';
import { H196 as H, NO_196, P198 as P } from './kit/mccaul-west-plan.ts';
import { longPorch, pickets, westHouse } from './kit/mccaul-west-pieces.ts';
import { bayLights, skirt } from './kit/ross-gables.ts';

const YELLOW = '#998b6d', JOINT = '#857860', WHITE = '#cbc9c2', BROWN = '#54463b', STONE = '#a39c8d', BEIGE = '#b3a690', TAUPE = '#8f857a', RIM = '#665a50', GREEN = '#5d7a69';
const A = { colour: YELLOW, kind: 'brick' as const, mortar: JOINT }, C = { colour: BEIGE, kind: 'stucco' as const, mortar: BEIGE }, D = { colour: TAUPE, kind: 'painted-brick' as const, mortar: '#7f756b' }, SHINGLES = { tiles: '#5b4c42', line: '#4c3f37' }, GREY = { tiles: '#565b5d', line: '#474c4e' }, DARK = { tiles: '#4a4846', line: '#3d3b3a' };
const T = westHouse(NO_196, { brick: YELLOW, mortar: JOINT, frame: WHITE, sill: STONE }, H.S, [H.a0, H.a1]), U = westHouse(NO_196, { brick: TAUPE, mortar: D.mortar, frame: WHITE, sill: WHITE, surface: 'painted-brick' }, P.S, [P.a0, P.a1]), { K, slab } = T;

const yellow = (): RoofPart[] => {
  const F = T.face(H.wall), R = H.rear, S = H.side, y = H.floor, G = H.gable, sash = (p: number, q: number): RoofPart[] => low(K, F, p, q, 4.3, 6.05, { frame: WHITE, ring: '#8f774f', sill: STONE });
  T.lights(T.rearFace(R.b), [[24.0, 3.8, 5.2, 0.45], [24.0, 1.0, 2.5, 0.45]]); T.lights(T.left(H.a0), [[-8.0, 4.3, 5.8, 0.4]]); T.lights(T.left(R.a0), [[-14, 3.8, 5.2, 0.4], [-18, 3.8, 5.2, 0.4], [-16, 1.0, 2.5, 0.45]]); T.lights(T.rearFace(S.b), [[27.1, 3.5, 4.8, 0.42]]);
  return [
    T.skin([[H.a0, H.wall], [H.a1, H.wall]], 0, 6.55, A), T.skin([[H.a0, H.back], [H.a0, H.wall]], 0, 6.5, A), T.skin([[H.a1, H.back], [H.a0, H.back]], 0, 6.4, A), ...T.end(H.a0, -1, H.back, H.wall, A), ...T.rake(H.a0, -1, BROWN), K.course([[H.a0, H.wall], [H.a1, H.wall]], 0, 0.35, 0.11, STONE), ...nearOnly([K.course([[H.a0, H.wall], [H.a1, H.wall]], 4.1, 4.2, 0.1, '#8f774f')]),
    ...sash(22.7, 23.6), ...sash(25.05, 26.06), ...sash(27.4, 28.25), T.skin(H.bay, 0, 3.25, A), K.course(H.bay, 0, 0.6, 0.1, STONE), ...bayLights(K, H.bay, [[1.1, 2.9]], { half: 0.53, side: 0.24, frame: WHITE, sill: STONE, arch: [WHITE, '#8f774f'] }, 0.1), ...skirt(K, H.bay, H.wall, 3.45, 4.0, DARK, WHITE),
    ...T.slopes(H.a0, H.a1, H.wall, SHINGLES, BROWN, '#7a7a74', [G.a - G.half, G.a + G.half, H.wall]), ...T.crest(G, H.wall, SHINGLES, { board: BROWN, deep: 0.24, over: 0.35, fill: A, ledge: false }), ...T.arched(F, G.a, 7.15, 0.6, 1.1, { ring: '#8f774f', sill: STONE, frame: WHITE }), ...K.stack(28.2, -6.0, 0.5, 0.75, 9.0, 10.6, '#8b6d4a', '#76593a', STONE, 1),
    K.on(F, 27.25, 28.35, y, 3.1, 0.04, WHITE), ...T.door(F, 27.38, 28.22, y, 2.4, { frame: WHITE, leaf: BEIGE, panes: [[0.2, 0.6, 0.45, 0.88], [0.55, 0.6, 0.8, 0.88]] }), ...T.fanlight(F, 27.8, 2.5, 0.42, GLASS, 0.06), ...low(K, F, 27.35, 28.25, 2.95, 3.05, { frame: WHITE, ring: '#8f774f', sill: false, rise: 0.22 }), slab(27.1, H.wall, 28.45, H.wall + 0.75, 0, y, '#8b877e'), slab(27.1, H.wall + 0.7, 28.45, H.wall + 1.05, 0, 0.18, '#97938a'), ...houseNumber(F.F, F.s(26.72), 2.0, 0.16, '196', '#2f2d2a', 0.02),
    ...T.lean(R.a0, R.a1, R.b, H.back, R.top, R.top + 0.5, 1, { colour: '#b7b3a8', kind: 'siding', mortar: '#a5a196' }, { tiles: '#a9aca9', line: '#999c99' }, WHITE), ...T.rear(S.a0, S.a1, S.b, S.top, A, { deck: '#5b5450', rim: '#7d766d', from: H.back, left: false }),
  ];
};
const pair = (): RoofPart[] => {
  const F = U.face(P.face), B = U.face(P.wall), m = P.party, wide = (p: number, q: number, y0: number, y1: number, frame: string, sill: string, n: number): void => K.sash(F, p, q, y0, y1, { frame, sill, lights: n, rail: 0.68 });
  wide(30.75, 32.33, 4.95, 6.95, BROWN, BROWN, 2); wide(31.08, 32.08, 8.35, 9.2, BROWN, BROWN, 1); wide(30.55, 32.3, 1.7, 3.6, BROWN, BROWN, 2); wide(34.08, 35.8, 4.95, 6.9, WHITE, WHITE, 2); wide(34.42, 35.5, 8.35, 9.25, WHITE, WHITE, 1); wide(34.1, 35.85, 1.65, 3.55, WHITE, WHITE, 2);
  K.sash(B, 29.08, 29.75, 4.95, 6.95, { frame: BROWN, sill: BROWN }); K.sash(B, 36.72, 37.45, 4.95, 6.95, { frame: WHITE, sill: WHITE });
  return [
    U.skin([[P.a0, P.wall], [P.left + 0.2, P.wall]], 0, 8.2, C), U.skin([[P.left, P.wall], [P.left, P.face], [m, P.face]], 0, 8.35, C), U.skin([[m, P.face], [P.right, P.face], [P.right, P.wall]], 0, 8.35, D), U.skin([[P.right - 0.2, P.wall], [P.a1, P.wall]], 0, 8.2, D),
    ...([[P.a0, P.back, P.wall, -1, C], [P.a1, P.back, P.wall, 1, D]] as const).flatMap(([a, b0, b1, k, s]) => [U.skin(k < 0 ? [[a, b0], [a, b1]] : [[a, b1], [a, b0]], 0, 8.1, s), ...U.end(a, k, b0, b1, s), ...U.rake(a, k, WHITE)]), U.skin([[m, P.back], [P.a0, P.back]], 0, 7.5, C), U.skin([[P.a1, P.back], [m, P.back]], 0, 7.5, D),
    ...U.slopes(P.a0, P.a1, P.wall, GREY, WHITE, '#a5a6a2', [29.92, 36.64, P.face]), ...[P.gable198, P.gable200].flatMap((G, i) => U.crest(G, P.face, GREY, { board: WHITE, deep: 0.2, over: 0.5, fill: i ? D : C, ledge: false })), slab(m - 0.1, P.face - 0.1, m + 0.1, P.face + 0.45, 8.2, 8.34, WHITE),
    ...low(K, F, 34.05, 35.83, 6.9, 7.0, { frame: TAUPE, ring: RIM, sill: false, rise: 0.36 }), K.course([[m, P.face], [P.right, P.face]], 4.55, 4.68, 0.1, RIM), K.course([[P.left, P.face], [m, P.face]], 7.05, 7.3, 0.1, '#c4b9a4'),
    ...U.door(B, 28.88, 29.68, P.floor, 3.15, { frame: WHITE, leaf: '#8a857b', panes: [[0.2, 0.55, 0.8, 0.9]] }), ...U.door(B, 36.58, 37.45, P.floor, 3.55, { frame: WHITE, leaf: '#a9a69d', light: 0.45, panes: [[0.15, 0.4, 0.85, 0.92]], knob: 'l' }), ...U.skylight(35.4, 36.2, -9.2, -8.2),
  ];
};
const porch = (): RoofPart[] => {
  const Q = P.porch, f = Q.b - 0.12, y = P.floor, pier = ['#9a8f80', '#8a8072', '#b1aca1'] as const;
  return [
    slab(Q.a0 + 0.1, P.wall, P.party, Q.b, 0, y, '#8f8a80'), slab(P.party, P.wall, Q.a1 - 0.1, Q.b, 0, y, '#7b756c'), ...longPorch(K, Q.a0, Q.a1, P.wall, Q.b, 3.92, 4.62, DARK, WHITE, [[28.95, 1.8], [30.6, 1.8], [33.13, 1.8], [35.95, 1.8], [37.5, 1.8]], { hip: [0.6, 0.6], pier }), slab(P.party, Q.b - 0.02, Q.a1 - 0.2, Q.b + 0.03, 3.6, 3.76, GREEN),
    ...U.flight(29.24, 30.32, Q.b, y, 4, 0.29, '#a9a79f'), ...U.flight(36.24, 37.22, Q.b, y, 4, 0.29, '#8d7a64', '#a08c73'), ...balusters(K, 30.85, 32.9, f, y + 0.08, y + 0.98, WHITE, WHITE), ...spindles(K, 33.36, 35.72, f, y + 0.08, y + 0.98, '#8a7a67'), slab(Q.a0 + 0.12, P.wall, Q.a0 + 0.18, f, y, 3.62, '#b4b4af'),
    ...[29.2, 30.36].map((a) => K.hull(WHITE, ...[a - 0.03, a + 0.03].flatMap((v): [number, number, number][] => [[v, Q.b, y + 0.86], [v, Q.b, y + 0.94], [v, Q.b + 0.9, 0.95], [v, Q.b + 0.9, 1.03]]))), slab(29.17, Q.b + 0.84, 29.24, Q.b + 0.91, 0, 1.03, WHITE), slab(30.33, Q.b + 0.84, 30.4, Q.b + 0.91, 0, 1.03, WHITE), slab(29.0, P.wall, 37.7, Q.b, 3.78, 3.82, LINING),
  ];
};
const behind = (): RoofPart[] => {
  const R = P.rear198, Q = P.rear200, S = P.low200, W = { deck: '#6a6260', rim: '#8b857b', at: [30.1], rows: [[3.9, 5.4], [1.0, 2.6]] as const }, c = 32.55;
  U.lights(U.rearFace(P.back), [[32.4, 5.0, 6.5, 0.42]]); K.sash(U.rearFace(P.back - 0.1), c - 0.4, c + 0.4, 7.7, 8.9, { sill: false });
  return [
    ...U.rear(R.a0, R.a1, R.b, R.top, C, { ...W, from: P.back }), ...U.rear(Q.a0, Q.a1, Q.b, Q.top, D, { deck: '#6b7073', rim: '#8b857b', from: P.back, at: [35.2], rows: [[4.0, 5.5]] }), ...U.shed(S.a0, S.a1, S.b, Q.b, S.top + 0.05, 3.2, D, GREY, WHITE),
    ...K.pitched('b', c, c - 1.6, c + 1.6, P.back - 0.3, -8.6, 10.0, 7.55, GREY.tiles, GREY.line, { thick: 0.12 }), K.hull(BEIGE, ...[P.back - 0.1, P.back + 0.3].flatMap((b): [number, number, number][] => [[c - 1.4, b, 7.4], [c + 1.4, b, 7.4], [c, b, 9.8]])), ...K.barge(c - 1.6, c + 1.6, 7.55, [c, 10.0], P.back - 0.27, WHITE, 0.18), ...K.stack(33.2, -6.1, 0.55, 0.8, 10.6, 12.3, '#7f5a48', '#6b493a', STONE, 2),
  ];
};
const yard = (): RoofPart[] => [
  K.paving(27.0, 0.9, 28.3, 3.55, '#928e86'), K.paving(29.3, 3.1, 30.2, 3.55, '#928e86'), K.paving(36.4, 3.1, 37.2, 3.55, '#928e86'), slab(21.65, 0.75, 26.88, 3.62, 0, 0.085, '#665a48'), slab(30.45, 2.4, 36.1, 3.62, 0, 0.085, '#665a48'), ...pickets(K, [21.6, 3.55], [26.9, 3.55], 0.85, '#a29c90'), ...pickets(K, [30.45, 3.55], [33.4, 3.55], 0.95, '#aaa9a2'), slab(34.0, 2.75, 34.95, 3.1, 0.15, 0.95, '#c4c4bd'), ...nearOnly([slab(34.1, 3.1, 34.62, 3.115, 0.28, 0.82, '#55585a')]), ...shrub(K, 22.4, 2.4, 0.5, 1.0, 1961), ...shrub(K, 31.6, 3.0, 0.4, 0.6, 1981), ...shrub(K, 34.6, 3.0, 0.45, 0.7, 2001),
];
export default {
  osm: NO_196.osm, name: '196-200 McCaul Street', style: 'blank', wall: YELLOW, roof: '#565b5d', trim: WHITE, glass: GLASS, surface: 'brick', mortar: JOINT,
  doors: [{ wall: K.ab(27.8, H.wall), width: 0.9, height: 2.4, shape: 'rect' }, { wall: K.ab(29.28, P.wall), width: 0.85, height: 3.1, shape: 'rect' }, { wall: K.ab(37.0, P.wall), width: 0.85, height: 3.5, shape: 'rect' }],
  roofParts: [...yellow(), ...pair(), ...porch(), ...behind(), ...yard(), ...T.joinery(), ...U.joinery()],
} satisfies BuildingProfile;
