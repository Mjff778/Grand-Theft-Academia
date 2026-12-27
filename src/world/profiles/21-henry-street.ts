import type { BuildingProfile, RoofPart } from '../appearance/profile.ts';
import { GLASS, nearOnly, shrub } from './kit/baldwin-north-pieces.ts';
import { houseNumber } from './kit/baldwin-south-pieces.ts';
import { canopy } from './kit/cecil-south-row.ts';
import { eastHouse, low } from './kit/henry-east-south-pieces.ts';
import { H21 as H, NO_21 } from './kit/henry-east-south-plan.ts';
import { spindles } from './kit/huron-gabled.ts';
import { bayLights, filling, sticks } from './kit/ross-gables.ts';

const BRICK = '#58433a', SEAM = '#4a3831', GREEN = '#61685f', DEEP = '#4d534c', WHITE = '#c9c7c0', TILES = '#4c4b4e', LINE = '#3e3d40', STONE = '#8f8a80';
const COAT = { colour: BRICK, kind: 'brick' as const, mortar: SEAM }, BOARDS = { colour: '#a9a69d', kind: 'siding' as const, mortar: '#96938a' }, SLATE = { tiles: TILES, line: LINE }, G = H.gable, BAY = 2.25;
const T = eastHouse(NO_21, { brick: BRICK, mortar: SEAM, frame: WHITE, sill: STONE }, H.S), { K, slab, hull, skin } = T, F = T.face(H.wall), P = H.porch, W = H.wing;

const front = (): RoofPart[] => [
  skin([[H.a0, H.wall], [H.a1, H.wall]], 0, 6.7, COAT), skin(H.bay, 0, 6.95, COAT), K.course(H.bay, 0, 0.42, 0.11, STONE), K.course(H.bay, 3.28, 3.42, 0.13, GREEN),
  ...bayLights(K, H.bay, [[4.3, 6.0], [0.9, 2.9]], { half: 0.47, side: 0.36, frame: WHITE, sill: STONE, arch: [WHITE, WHITE] }, 0.1), ...low(K, F, 109.75, 110.45, 4.3, 6.0, { frame: WHITE, ring: WHITE, sill: STONE }),
  ...T.door(F, 109.75, 110.7, H.floor, 2.8, { frame: WHITE, leaf: '#b8b5ac', light: 0.36, panes: [[0.2, 0.5, 0.8, 0.9]] }), K.on(F, 109.05, 109.2, 0.4, 6.6, 0.03, GREEN),
];
const roofs = (): RoofPart[] => {
  const n = H.a0 - 0.32, [e, y] = H.S.front, [r, z] = H.S.ridge, b = H.S.back[0], hip = 111.3;
  return [
    ...T.crest(G, BAY, SLATE, { board: GREEN, deep: 0.3, over: 0.42, fill: { colour: '#6f6c64', kind: 'fishscale', mortar: '#5f5c55' }, ledge: GREEN }), filling(K, G, BAY, 8.35, 9.45, '#8c8778', { edge: 0.34, out: 0.06 }),
    ...sticks(K, G, BAY, [[0, 8.3, 0, 9.75, 0.12], [0, 8.33, 1.3, 8.33, 0.14], [0, 8.75, 0.55, 9.05, 0.07], [0.5, 8.35, 0.5, 9.1, 0.07], [0.95, 8.35, 0.95, 8.65, 0.07]], '#a8a598', 0.06, 0.09),
    ...K.pitched('b', G.a, G.a - G.half, G.a + G.half, b, r + 0.1, z, G.foot, TILES, LINE, { thick: 0.13 }), hull(BRICK, ...[H.back - 0.02, H.back + 0.2].flatMap((v): [number, number, number][] => [[H.a0 + 2, v, 6.6], [H.a1, v, 6.6], [G.a, v, z - 0.2]])),
    hull(TILES, [n, e, y], [n, b, y], [G.a, e, y], [G.a, b, y], [hip, r, z], [G.a, r, z], [n, e, y - 0.14], [n, b, y - 0.14], [G.a, e, y - 0.14], [G.a, b, y - 0.14]), K.slates([[[n, e, y], [G.a - G.half, e, y], [G.a, r, z], [hip, r, z]], [[n, b, y], [n, e, y], [hip, r, z]], [[G.a, b, y], [n, b, y], [hip, r, z], [G.a, r, z]]], 0.2, LINE), slab(n, e - 0.05, G.a - G.half + 0.1, e + 0.01, y - 0.24, y, GREEN), K.gutter(n, G.a - G.half, e, y + 0.02, DEEP),
    hull(TILES, ...([[W.a - 0.3, W.b0 - 0.3], [W.a - 0.3, W.b1 + 0.3], [111, W.b0 - 0.3], [111, W.b1 + 0.3]] as const).flatMap(([a, v]): [number, number, number][] => [[a, v, 6.8], [a, v, 6.66]]), [109.6, (W.b0 + W.b1) / 2, W.ridge], [111.5, (W.b0 + W.b1) / 2, W.ridge]),
    skin([[H.a0, W.b0], [W.a, W.b0], [W.a, W.b1], [H.a0, W.b1]], 0, 6.7, COAT), skin([[H.a0, W.b1], [H.a0, H.wall]], 0, 6.7, COAT), skin([[H.a0, H.back], [H.a0, W.b0]], 0, 6.7, COAT), skin([[H.a1, H.wall], [H.a1, H.back]], 0, 6.8, COAT), ...K.stack(H.a1 - 0.42, -1.4, 0.55, 0.8, 7.0, 10.4, BRICK, SEAM, '#6d6a63'),
  ];
};
const porch = (): RoofPart[] => [
  slab(P.a0 + 0.1, H.wall, P.a1 - 0.1, P.b - 0.05, 0, H.floor, '#7d7f78'), ...T.flight(109.4, 111.0, P.b - 0.05, H.floor, 3, 0.32, '#8f8d86'), ...canopy(K, P.a0, P.a1, H.wall, P.b, 3.45, P.y, GREEN, DEEP, '#55565a'), ...[108.55, 111.15, 112.5].flatMap((a) => [slab(a - 0.09, P.b - 0.24, a + 0.09, P.b - 0.06, H.floor, 3.47, GREEN), slab(a - 0.13, P.b - 0.28, a + 0.13, P.b - 0.02, 3.2, 3.3, GREEN)]),
  ...spindles(K, 111.25, 112.4, P.b - 0.15, H.floor + 0.12, H.floor + 0.95, WHITE), ...spindles(K, 108.65, 109.3, P.b - 0.15, H.floor + 0.12, H.floor + 0.95, WHITE), ...houseNumber(K.front(100, 200, P.b - 0.06).F, 11.15, 2.0, 0.15, '21', '#e0ded8', 0.02),
];
const behind = (): RoofPart[] => {
  const R = H.rear, L = T.left(H.a0), E = T.right(H.a1); T.lights(E, [[-0.3, 4.3, 5.9, 0.42], [-5.5, 4.3, 5.9, 0.42], [-0.3, 1.0, 2.7, 0.42], [-6.5, 1.2, 2.7, 0.42]]); T.lights(L, [[0.2, 1.2, 2.8, 0.38]]); T.lights(T.left(W.a), [[-4.3, 4.3, 5.9, 0.42], [-4.3, 1.1, 2.7, 0.42]]);
  for (const S of [T.right(R.a1), T.left(R.a0)]) T.lights(S, [[-12.2, 4.0, 5.4, 0.42], [-16.0, 4.0, 5.4, 0.42], [-14.0, 1.0, 2.5, 0.42]]);
  return [...T.rear(R.a0, R.a1, R.b, R.top, BOARDS, { deck: '#6a6966', rim: '#a5a29a', from: H.back, at: [110.6, 113.2], rows: [[4.0, 5.4]] }), ...T.rear(R.a0, R.a1, H.shed.b, H.shed.top, COAT, { deck: '#6a6966', rim: '#a5a29a', from: R.b, at: [110.5, 113.2], rows: [[1.0, 2.5]] })];
};
const yard = (): RoofPart[] => [K.paving(109.6, 5.0, 110.8, 11.9, '#96928a'), slab(112.0, 3.2, 115.5, 4.7, 0, 0.11, '#6a5b48'), ...shrub(K, 113.4, 3.6, 0.55, 0.9, 2101), ...shrub(K, 114.8, 3.4, 0.45, 0.7, 2102), slab(116.0, 0.6, 116.2, 6.0, 0, 0.2, '#6b5a47'), ...nearOnly([hull('#6d5138', ...[0, 1, 2, 3, 4, 5].flatMap((i): [number, number, number][] => [[112.3 + 0.28 * Math.cos(i * 1.047), 4.2 + 0.28 * Math.sin(i * 1.047), 0.08], [112.3 + 0.32 * Math.cos(i * 1.047), 4.2 + 0.32 * Math.sin(i * 1.047), 0.55]]))]), ...shrub(K, 112.3, 4.2, 0.3, 0.85, 2103)];
export default {
  osm: NO_21.osm, name: '21 Henry Street', style: 'blank', wall: BRICK, roof: TILES, trim: GREEN, glass: GLASS, surface: 'brick', mortar: SEAM,
  doors: [{ wall: K.ab(110.22, H.wall), width: 0.95, height: 2.75, shape: 'rect' }],
  roofParts: [...front(), ...roofs(), ...porch(), ...behind(), ...yard(), ...K.joinery()],
} satisfies BuildingProfile;
