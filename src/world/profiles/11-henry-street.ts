import type { BuildingProfile, RoofPart } from '../appearance/profile.ts';
import { GLASS, nearOnly, range } from './kit/baldwin-north-pieces.ts';
import { houseNumber } from './kit/baldwin-south-pieces.ts';
import { pent } from './kit/cecil-south-row.ts';
import { eastHouse, low } from './kit/henry-east-south-pieces.ts';
import { H11 as H, NO_11 } from './kit/henry-east-south-plan.ts';

const RED = '#9a4c33', SEAM = '#85422d', BUFF = '#b3a07c', WHITE = '#c8c8c4', GREY = '#5f6265', TILES = { tiles: '#4b4d51', line: '#3e4044' }, STONE = '#96928a', BRICK = { colour: RED, kind: 'brick' as const, mortar: SEAM }, SIDING = { colour: '#6f2f2b', kind: 'siding' as const, mortar: '#5e2825' };
const T = eastHouse(NO_11, { brick: RED, mortar: SEAM, frame: WHITE, sill: BUFF }, H.S), { K, slab, skin } = T, F = T.face(H.wall), B = T.face(H.face), P = H.porch, y = H.floor, [l, r] = H.bay, f = P.b - 0.2;

const front = (): RoofPart[] => [
  skin([[H.a0, H.wall], [H.a1, H.wall]], 0, 6.25, BRICK), skin([[l, H.wall], [l, H.face], [r, H.face], [r, H.wall]], 0, 5.85, BRICK), ...T.slopes(H.a0 - 0.2, H.a1, H.wall, TILES, WHITE, '#a5a6a4', [H.gable.a - H.gable.half, H.gable.a + H.gable.half, 4.5]), ...T.crest(H.gable, H.face, TILES, { board: WHITE, deep: 0.3, over: 0.36, fill: BRICK, ledge: false }),
  K.course([[l, H.face], [r, H.face]], 5.86, 6.12, 0.11, BUFF), ...low(K, B, 149.2, 149.98, 4.0, 5.6, { frame: WHITE, ring: BUFF, sill: BUFF }), ...low(K, B, 150.2, 150.98, 4.0, 5.6, { frame: WHITE, ring: BUFF, sill: BUFF }), ...low(K, F, 147.05, 147.9, 4.1, 5.6, { frame: WHITE, ring: BUFF, sill: BUFF }), ...low(K, K.lift(B, 0.06), 149.82, 150.28, 6.9, 7.6, { frame: WHITE, ring: BUFF, sill: BUFF }),
  ...T.twin(B, 149.55, 151.05, 0.8, 2.72, 0.12, WHITE, BUFF), ...T.door(F, 147.12, 148.05, y, 2.45, { frame: WHITE, leaf: '#3a3431', panes: [[0.24, 0.45, 0.76, 0.9]] }), ...T.end(H.a0, -1, 1.2, H.wall, SIDING), ...T.end(H.a1, 1, 1.2, H.wall, BRICK), ...T.rake(H.a0 - 0.2, -1, WHITE), skin([[H.a0, 1.2], [H.a0, H.wall]], 0, 6.25, SIDING),
];
const porch = (): RoofPart[] => {
  const slats = (a: number): RoofPart[] => nearOnly(range(9).map((i) => slab(a - 0.03, H.wall + 0.5, a + 0.03, f - 0.15, 0.3 + i * 0.27, 0.48 + i * 0.27, '#8c7a62')));
  return [
    K.paving(P.a0 + 0.2, H.wall + 0.2, P.a1 - 0.1, P.b + 0.1, '#7f7b75', y), ...pent(K, P.a0, P.a1, H.wall, P.b - 0.05, 3.12, 3.72, { tiles: '#3b3d40', line: '#303235' }, GREY, [0.9, 0.9]), ...[146.65, 151.45].flatMap((a) => [slab(a - 0.12, f - 0.12, a + 0.12, f + 0.12, 0, 2.9, GREY), slab(a - 0.2, f - 0.2, a + 0.2, f + 0.2, 0, 0.95, GREY), slab(a - 0.23, f - 0.23, a + 0.23, f + 0.23, 0.95, 1.02, '#6d7073')]),
    ...slats(146.5), ...slats(151.65), slab(146.44, H.wall + 0.45, 146.56, H.wall + 0.55, 0, 2.8, '#7a6952'), slab(151.59, H.wall + 0.6, 151.71, H.wall + 0.7, 0, 2.8, '#7a6952'), ...nearOnly([slab(149.4, 5.45, 150.9, 5.85, 0.38, 0.46, '#5d6760'), slab(149.45, 5.5, 149.55, 5.8, 0.05, 0.4, '#4e5751'), slab(150.75, 5.5, 150.85, 5.8, 0.05, 0.4, '#4e5751'), slab(149.4, 5.4, 150.9, 5.46, 0.46, 0.9, '#5d6760')]), ...houseNumber(K.front(100, 200, f + 0.12).F, 46.65, 1.75, 0.17, '11', '#dddad3', 0.012),
  ];
};
const behind = (): RoofPart[] => {
  T.lights(T.left(H.a0), [[2.8, 4.1, 5.6, 0.38], [-3.0, 6.9, 8.2, 0.42], [-8.0, 6.9, 8.2, 0.42], [-3.0, 4.0, 5.4, 0.42], [-8.0, 1.2, 2.6, 0.42]]); T.lights(T.right(H.a1), [[-1.4, 6.9, 8.2, 0.42], [-8.5, 6.9, 8.2, 0.42], [-10.5, 4.0, 5.4, 0.42]]);
  return [
    ...T.rear(H.a0, H.a1, H.back, H.flat, SIDING, { deck: '#6b6b6c', rim: '#c4c4c0', from: 1.2, at: [147.9, 150.7], rows: [[6.6, 8.4], [3.6, 5.4]], wide: 0.55, frame: WHITE }), ...[6.55, 3.55].flatMap((v) => [147.9, 150.7].flatMap((a) => K.fence([[a - 0.7, H.back - 0.2, v], [a + 0.7, H.back - 0.2, v]], 0.95, '#c4c4c0'))),
    ...T.shed(H.a0 + 0.1, 151.3, H.low.b, H.back, 2.75, H.low.high, SIDING, TILES, WHITE), ...K.stack(H.a1 - 0.1, 2.4, 0.5, 0.7, 6.0, 9.6, '#a4603f', '#8f5335', '#6d6a63', 1),
  ];
};
const yard = (): RoofPart[] => [
  K.paving(147.0, 7.4, 148.1, 11.9, '#8f8b84'), slab(148.35, 8.75, 151.7, 9.35, 0, 0.72, '#6f7276'), slab(148.3, 8.7, 151.75, 9.4, 0.72, 0.78, '#5f6266'), ...nearOnly([148.9, 150.0, 151.2].flatMap((a, i) => range(7).map((j) => { const t = j * 0.9 + i, h = 1.9 + ((j * 5 + i * 3) % 7) * 0.17, d = 0.16 + (j % 3) * 0.12, u = a + d * Math.cos(t), v = 9.05 + d * 0.7 * Math.sin(t); return K.hull('#54493f', [a - 0.02, 9.03, 0.76], [a + 0.02, 9.03, 0.76], [a, 9.07, 0.76], [u - 0.01, v, h], [u + 0.01, v, h], [u, v + 0.015, h]); }))),
  ...K.fence([[152.0, 5.6, 0], [152.0, 8.6, 0]], 1.5, '#8a6242', { pitch: 0.16, width: 0.05 }),
];
export default {
  osm: NO_11.osm, name: '11 Henry Street', style: 'blank', wall: RED, roof: TILES.tiles, trim: WHITE, glass: GLASS, surface: 'brick', mortar: SEAM,
  doors: [{ wall: K.ab(147.58, H.wall), width: 0.95, height: 2.4, shape: 'rect' }], roofParts: [...front(), ...porch(), ...behind(), ...yard(), ...K.joinery()],
} satisfies BuildingProfile;
