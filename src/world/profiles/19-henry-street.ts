import type { BuildingProfile, RoofPart } from '../appearance/profile.ts';
import { GLASS, shrub } from './kit/baldwin-north-pieces.ts';
import { houseNumber } from './kit/baldwin-south-pieces.ts';
import { pent, pillar } from './kit/cecil-south-row.ts';
import { backGable, eastHouse, terrace } from './kit/henry-east-south-pieces.ts';
import { BAY_19, NO_19, PORCH_19 as P, REAR_19 as R, ROW } from './kit/henry-east-south-plan.ts';
import { spindles } from './kit/huron-gabled.ts';
import { bayLights } from './kit/ross-gables.ts';

const PAINT = '#8a3f31', SEAM = '#78372b', WHITE = '#cbc9c3', TILES = { tiles: '#6a5a4d', line: '#594b40' }, PIER = '#6b4a3c', STONE = '#918d85', BRICK = { colour: PAINT, kind: 'painted-brick' as const, mortar: SEAM }, BOARDS = { colour: '#c3c1ba', kind: 'siding' as const, mortar: '#aeaca5' };
const T = eastHouse(NO_19, { brick: PAINT, mortar: SEAM, frame: WHITE, sill: STONE, surface: 'painted-brick' }, ROW.S), { K, slab, skin } = T, F = T.face(ROW.wall), y = ROW.floor;

const front = (): RoofPart[] => [
  ...terrace(T, 0, { brick: BRICK, trim: WHITE, gutter: '#5a4a40', tiles: TILES, frame: WHITE, sill: STONE }, [[121.8, 122.7], [124.2, 125.3]], { ends: [true, false] }), skin(BAY_19, 0, 3.4, BRICK), ...bayLights(K, BAY_19, [[1.25, 3.15]], { half: 0.5, side: 0.3, frame: WHITE, sill: STONE }, 0.1),
  ...T.door(F, 121.7, 122.68, y, 3.35, { frame: WHITE, leaf: '#7a4b35', light: 0.5, panes: [[0.2, 0.45, 0.8, 0.9]] }), slab(P.a0 + 0.05, ROW.wall, P.a1 - 0.2, P.b, 0, y, '#8c8880'), ...T.flight(121.95, 123.15, P.b, y, 3, 0.32, STONE), ...pent(K, P.a0 - 0.1, P.a1, ROW.wall, P.b, 3.5, 4.3, TILES, WHITE, [1.0, 0.9]),
  ...[121.7, 126.25].flatMap((a) => pillar(K, a, P.b - 0.22, 1.58, 3.2, WHITE, [PIER, '#5b3f33', '#a5a199'], 0.13, 0.42)), ...pillar(K, 123.45, P.b - 0.22, 1.58, 3.2, WHITE, [PIER, '#5b3f33', '#a5a199'], 0.13, 0.42), ...spindles(K, 123.7, 126.0, P.b - 0.2, y + 0.1, y + 0.85, WHITE), ...houseNumber(F.F, 22.95, 2.3, 0.15, '19', '#dedbd2', 0.02),
];
const behind = (): RoofPart[] => {
  T.lights(T.left(ROW.a[0]), [[0.8, 4.45, 6.0, 0.4], [-4.5, 4.45, 6.0, 0.4], [-4.0, 1.2, 2.8, 0.42]]); T.lights(T.left(R.a0), [[-9.5, 3.9, 5.3, 0.4], [-14.4, 3.9, 5.3, 0.4], [-9.5, 1.1, 2.6, 0.4]]);
  return [...backGable(T, R.a0, R.a1, ROW.back, R.mid, 5.9, 7.7, BRICK, TILES, WHITE), ...T.rear(R.a0, R.a1, R.b, 5.95, BOARDS, { deck: '#77736b', rim: '#b9b7b0', from: R.mid, at: [122.7, 124.6], rows: [[3.9, 5.3], [1.0, 2.5]] })];
};
const yard = (): RoofPart[] => [slab(116.35, -1.7, 121.1, 11.9, 0, 0.13, '#867c6e'), slab(121.1, -2.0, 121.28, 9.0, 0, 0.22, '#6b5a47'), K.paving(121.95, 7.3, 123.1, 11.9, '#97938b'), slab(123.4, 6.75, 126.5, 8.0, 0, 0.11, '#5f5240'), ...[124.0, 125.0, 126.0].flatMap((a, i) => shrub(K, a, 7.2, 0.5, 0.7 + (i % 2) * 0.12, 1901 + i))];
export default {
  osm: NO_19.osm, name: '19 Henry Street', style: 'blank', wall: PAINT, roof: TILES.tiles, trim: WHITE, glass: GLASS, surface: 'painted-brick', mortar: SEAM,
  doors: [{ wall: K.ab(122.2, ROW.wall), width: 0.95, height: 2.8, shape: 'rect' }], roofParts: [...front(), ...behind(), ...yard(), ...K.joinery()],
} satisfies BuildingProfile;
