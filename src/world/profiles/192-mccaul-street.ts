import type { BuildingProfile, RoofPart } from '../appearance/profile.ts';
import { GLASS, nearOnly, shrub } from './kit/baldwin-north-pieces.ts';
import { dustbin, wireFence } from './kit/baldwin-south-pieces.ts';
import { bayEaves } from './kit/cecil-south-row.ts';
import { low } from './kit/henry-east-south-pieces.ts';
import { spindles } from './kit/huron-gabled.ts';
import { NO_192, P192 as H } from './kit/mccaul-west-plan.ts';
import { flaking, longPorch, pickets, westHouse } from './kit/mccaul-west-pieces.ts';
import { bayLights } from './kit/ross-gables.ts';

const PAINT = '#b5b0a6', SEAM = '#a09a90', BRICK = '#6b3a30', WHITE = '#c9c7c0', BROWN = '#4d3a30', TILES = '#5a625c', LINE = '#4b524d', PIER = '#9a4a34', STONE = '#8f8a80', EDGE = '#4c6a58', TIMBER = '#5c4638', GREEN = '#2f5a41';
const COAT = { colour: PAINT, kind: 'painted-brick' as const, mortar: SEAM }, SIDING = { colour: '#bdb59f', kind: 'siding' as const, mortar: '#aaa28d' }, BARE = { colour: '#7b5a4c', kind: 'brick' as const, mortar: '#68493d' }, SLATE = { tiles: TILES, line: LINE };
const T = westHouse(NO_192, { brick: PAINT, mortar: SEAM, frame: WHITE, sill: WHITE, surface: 'painted-brick' }, H.S, [H.a0, H.a1]), { K, slab, skin } = T, F = T.face(H.wall), P = H.porch, y = H.floor;

const front = (): RoofPart[] => [
  skin([[H.a0, H.wall], [H.a1, H.wall]], 0, 6.7, COAT), ...[H.bay192, H.bay194].flatMap((q) => [skin(q, 0, 6.45, COAT), ...bayLights(K, q, [[4.35, 5.92], [1.12, 2.95]], { half: 0.41, side: 0.27, frame: WHITE, sill: WHITE, arch: [WHITE, SEAM] }, 0.1), ...bayEaves(K, q, 6.62, H.wall, 6.95, WHITE, TILES, 0.2)]),
  ...low(K, F, 14.65, 15.46, 4.35, 5.95, { frame: WHITE, ring: SEAM, sill: WHITE }), ...low(K, F, 16.49, 17.25, 4.35, 5.95, { frame: WHITE, ring: SEAM, sill: WHITE }), ...([[10.05, 11.0, 3.9, 6.4, 8], [13.75, 18.1, 6.15, 6.6, 9], [13.8, 14.5, 3.9, 6.0, 4], [15.6, 16.35, 3.9, 6.1, 7], [17.35, 18.15, 3.9, 6.1, 9], [20.85, 21.5, 0.3, 6.4, 12]] as const).flatMap(([p, q, u, v, n], i) => flaking(F, p, q, u, v, n, i + 1, BRICK)),
  ...[H.bay192, H.bay194].flatMap((q, i) => { const S = K.lift(K.front(q[1]![0], q[2]![0], q[1]![1]), 0.1); return [...flaking(S, q[1]![0] + 0.02, q[2]![0] - 0.02, 6.02, 6.38, 5, 20 + i, BRICK), ...flaking(S, q[1]![0] + 0.02, q[2]![0] - 0.02, 3.8, 4.2, 5, 30 + i, BRICK), ...flaking(S, q[1]![0] + 0.02, q[1]![0] + 0.27, 4.3, 5.9, 4, 40 + i, BRICK)]; }),
  ...T.door(F, 14.54, 15.56, y, 3.12, { frame: WHITE, leaf: '#33302e', light: 0.36, panes: [[0.18, 0.42, 0.82, 0.9]] }), ...T.door(F, 16.55, 17.45, y, 3.0, { frame: WHITE, leaf: GREEN, light: 0.34, panes: [[0.2, 0.5, 0.8, 0.9]], knob: 'l' }), K.on(F, 14.02, 14.38, 1.7, 3.24, 0.03, '#8d8375'), K.on(F, 14.06, 14.34, 1.74, 3.2, 0.036, '#c3bcae'),
];
const roofs = (): RoofPart[] => {
  const attic = (a: number): RoofPart[] => T.arched(F, a, 7.2, 0.56, 1.05, { ring: SEAM, sill: WHITE, frame: WHITE });
  return [
    ...T.slopes(H.a0 - 0.12, H.a1, H.wall, SLATE, BROWN, '#6a6a64', [14.1, 17.75, H.wall]), slab(14.1, H.wall - 0.05, 17.75, H.wall + 0.32, 6.42, 6.56, WHITE), slab(14.1, H.wall + 0.3, 17.75, H.wall + 0.36, 6.4, 6.72, BROWN), K.gutter(14.1, 17.75, H.wall + 0.36, 6.76, '#8d8f8a'),
    ...K.slope([[14.1, H.S.front[0], H.S.front[1]], [17.75, H.S.front[0], H.S.front[1]], [17.75, H.wall - 0.02, 6.92], [14.1, H.wall - 0.02, 6.92]], TILES, LINE, 0.12),
    ...[H.gable192, H.gable194].flatMap((G) => [...T.crest(G, H.wall, SLATE, { board: BROWN, deep: 0.26, over: 0.36, fill: COAT, ledge: false }), ...attic(G.a), K.on(K.lift(F, 0.32), G.a - 0.05, G.a + 0.05, G.y - 0.9, G.y - 0.2, 0.06, WHITE), ...flaking(F, G.a - 1.2, G.a + 1.2, 6.98, 7.5, 5, Math.round(G.a), BRICK)]),
    skin([[H.a0, H.back], [H.a0, H.wall]], 0, 6.65, SIDING), ...T.end(H.a0, -1, H.back, H.wall, SIDING), ...T.rake(H.a0 - 0.12, -1, WHITE), skin([[H.a1, H.wall], [H.a1, H.back]], 0, 6.65, BARE), skin([[H.a1, H.back], [H.a0, H.back]], 0, 6.5, BARE), ...T.end(H.a1, 1, H.back, H.wall, BARE), ...K.stack(20.6, -6.0, 0.55, 0.75, 8.8, 10.3, BRICK, '#5a3028', STONE, 1),
  ];
};
const porch = (): RoofPart[] => {
  const f = P.b - 0.14, dark = { tiles: '#4d5450', line: '#404642' };
  return [
    slab(P.a0 + 0.05, H.wall, P.m, P.b, 0, y, '#7c7870'), slab(P.m, H.wall, P.a1 - 0.05, P.b, 0, y, '#857f74'), ...T.flight(13.98, 15.45, P.b, y, 3, 0.3, '#8f8c85'), ...T.flight(16.2, 17.6, P.b, y, 3, 0.3, '#857d70'),
    ...longPorch(K, P.a0 - 0.1, P.m, H.wall, P.b, 3.62, 4.2, dark, WHITE, [[10.65, 1.4], [13.76, 1.4], [15.7, 1.4]], { hip: [0.7, 0], column: WHITE, pier: [PIER, '#84402d', '#a09b92'], wide: 0.46 }), ...longPorch(K, P.m, P.a1 + 0.1, H.wall, P.b, 3.52, 4.1, dark, WHITE, [], { hip: [0, 0.7] }), ...[[P.a0 - 0.12, P.m, 3.62, EDGE], [P.m, P.a1 + 0.12, 3.52, '#5d4a3c']].map(([p, q, h, c]) => slab(p as number, P.b + 0.22, q as number, P.b + 0.29, (h as number) - 0.05, (h as number) + 0.02, c as string)),
    ...[16.08, 18.83, 20.15].flatMap((a) => [slab(a - 0.07, f - 0.07, a + 0.07, f + 0.07, y, 3.25, TIMBER), slab(a - 0.24, f - 0.05, a + 0.24, f + 0.05, 3.02, 3.14, TIMBER)]), ...spindles(K, 17.7, 18.75, f, y + 0.1, y + 0.95, '#77756e'), ...spindles(K, 18.9, 20.08, f, y + 0.1, y + 0.95, '#77756e'), slab(10.95, f - 0.03, 13.5, f + 0.03, y + 0.05, y + 0.72, '#9d9588'), slab(10.95, f - 0.05, 13.5, f + 0.05, y + 0.7, y + 0.78, '#837b6f'),
  ];
};
const behind = (): RoofPart[] => {
  const R = H.rear192, Q = H.low192, U = H.rear194, V = H.low194, W = { deck: '#5d625e', rim: '#8b8780' }, rows = [[3.9, 5.3]] as const;
  T.lights(T.left(H.a0), [[-2.6, 4.4, 5.8, 0.42], [-7.4, 4.4, 5.8, 0.42]]); T.lights(T.rearFace(H.back), [[20.4, 4.3, 5.8, 0.42], [20.4, 1.2, 2.8, 0.42]]); T.lights(T.left(R.a0), [[-13.2, 3.9, 5.3, 0.42]]); T.lights(T.right(U.a1), [[-12.6, 3.7, 5.1, 0.42], [-15.0, 1.1, 2.5, 0.42]]);
  return [
    ...T.shed(R.a0, R.a1, R.b, H.back, R.top + 0.05, 7.1, SIDING, { tiles: '#6b4a3c', line: '#5a3d32' }, BROWN), ...T.shed(Q.a0, Q.a1, Q.b, R.b, Q.top + 0.05, 3.3, SIDING, { tiles: '#7c857c', line: '#6c746c' }, WHITE),
    ...T.rear(U.a0, U.a1, U.b, U.top, BARE, { ...W, from: H.back, at: [17.2], rows }), ...T.rear(V.a0, V.a1, V.b, V.top, BARE, { ...W, from: U.b, at: [16.2, 18.2], rows: [[1.0, 2.5]] }), ...T.vents([[12.6, -8.0], [17.9, -7.9]]),
  ];
};
const yard = (): RoofPart[] => [
  K.paving(14.1, 2.3, 17.4, 3.55, '#938f87'), ...wireFence(K, [[9.85, 0.2], [9.85, 3.55], [13.85, 3.55]], 1.1, '#5e7a6a'), ...pickets(K, [17.75, 3.55], [21.5, 3.55], 0.85, '#a29c90'), ...pickets(K, [21.5, 3.55], [21.5, 0.4], 0.85, '#a29c90'), ...dustbin(K, 12.2, 2.9), ...dustbin(K, 12.95, 2.9, '#2f4f3c'), ...dustbin(K, 18.4, 2.9, '#2f5a3e'), ...dustbin(K, 19.1, 2.9),
  slab(9.95, 2.1, 13.8, 3.5, 0, 0.06, '#665a48'), slab(17.85, 2.1, 21.4, 3.5, 0, 0.06, '#665a48'), ...shrub(K, 20.9, 2.7, 0.55, 1.5, 1941, ['#5b5a3a', '#6a6744', '#4c4a32']), ...nearOnly([slab(14.7, -0.25, 15.4, 0.2, y, y + 0.03, '#3d5a48')]),
];
export default {
  osm: NO_192.osm, name: '192-194 McCaul Street', style: 'blank', wall: PAINT, roof: TILES, trim: WHITE, glass: GLASS, surface: 'painted-brick', mortar: SEAM,
  doors: [{ wall: K.ab(15.05, H.wall), width: 1.0, height: 3.1, shape: 'rect' }, { wall: K.ab(17.0, H.wall), width: 0.9, height: 3.0, shape: 'rect' }],
  roofParts: [...front(), ...roofs(), ...porch(), ...behind(), ...yard(), ...K.joinery()],
} satisfies BuildingProfile;
