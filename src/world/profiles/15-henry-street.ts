import type { BuildingProfile, RoofPart } from '../appearance/profile.ts';
import { GLASS, shrub } from './kit/baldwin-north-pieces.ts';
import { canopy, pillar } from './kit/cecil-south-row.ts';
import { backGable, eastHouse, metalBay, terrace } from './kit/henry-east-south-pieces.ts';
import { BAY_15, NO_15, PORCH_17 as P, REAR_15 as R, ROW } from './kit/henry-east-south-plan.ts';
import { bayLights, cheek } from './kit/ross-gables.ts';

const PAINT = '#7d2f2b', SEAM = '#6c2925', WHITE = '#c9c8c3', TILES = { tiles: '#6a5a4d', line: '#594b40' }, STONE = '#918d85', WOOD = '#8b7a63', BRICK = { colour: PAINT, kind: 'painted-brick' as const, mortar: SEAM }, y = ROW.stoop, f = P.b - 0.2;
const T = eastHouse(NO_15, { brick: PAINT, mortar: SEAM, frame: WHITE, sill: STONE, surface: 'painted-brick' }, ROW.S), { K, slab } = T, F = T.face(ROW.wall), PIER = [PAINT, SEAM, '#8e8c86'] as const;

const front = (): RoofPart[] => [
  ...terrace(T, 2, { brick: BRICK, trim: WHITE, gutter: '#5a4a40', tiles: TILES, frame: WHITE, sill: STONE }, [[132.05, 132.9], [134.6, 135.45]], { ends: [false, true] }), ...metalBay(T, BAY_15, BRICK, WHITE, '#2f3031', { sill: 1.4, head: 3.2, eave: 3.72, top: 4.3 }), ...bayLights(K, BAY_15, [[1.4, 3.2]], { half: 0.42, side: 0.3, frame: WHITE, sill: false }, 0.1),
  ...T.door(F, 132.05, 133.0, y, 3.4, { frame: WHITE, leaf: '#34302e', light: 0.42, panes: [[0.18, 0.12, 0.82, 0.92]] }),
];
const porch = (): RoofPart[] => [
  slab(ROW.a[2], ROW.wall, P.a1 - 0.1, P.b, 0, y, '#8d8982'), ...canopy(K, ROW.a[2], P.a1, ROW.wall, P.b, P.y0 - 0.05, P.y1, WHITE, WHITE, '#4c4a49'), ...[132.12, 134.62].flatMap((a) => pillar(K, a, f, 1.77, P.y0 - 0.02, WHITE, PIER, 0.12, 0.45)), ...T.flight(132.35, 133.45, P.b, y, 5, 0.29, STONE), ...cheek(K, 132.2, 0.2, P.b, P.b + 1.35, 0.95, 0.3, PAINT, '#8e8c86'),
  ...K.fence([[133.6, P.b - 0.12, y], [134.4, P.b - 0.12, y]], 0.9, WHITE, { pitch: 0.13 }), ...K.boards([134.8, ROW.wall + 0.9], [134.8, P.b - 0.35], 1.7, WOOD, '#75664f'),
];
const behind = (): RoofPart[] => {
  T.lights(T.right(ROW.a[3]), [[0.6, 4.45, 6.0, 0.4], [-4.4, 4.45, 6.0, 0.4], [-0.8, 1.2, 2.8, 0.42]]); T.lights(T.right(R.a1), [[-9.6, 3.9, 5.2, 0.42], [-9.6, 1.1, 2.6, 0.42]]); T.lights(T.rearFace(R.mid), []);
  return [...backGable(T, R.a0, R.a1, ROW.back, R.mid, 5.6, 7.6, BRICK, TILES, WHITE), ...T.rear(R.a0, R.a1, R.b, R.top, BRICK, { deck: '#6f6c66', rim: '#a8a59d', from: R.mid, at: [133.6, 135.4], rows: [[1.0, 2.4]] })];
};
const yard = (): RoofPart[] => [K.paving(132.35, 7.8, 133.4, 11.9, '#97938b'), slab(134.95, 4.8, 136.8, 7.7, 0, 0.11, '#5f5240'), ...[135.2, 136.0, 136.7].flatMap((a, i) => shrub(K, a, 6.8, 0.48, 0.9 + (i % 2) * 0.12, 1501 + i)), ...shrub(K, 136.5, 5.4, 0.42, 2.2, 1505, ['#3a4d33', '#46593c', '#2f3f2b'])];
export default {
  osm: NO_15.osm, name: '15 Henry Street', style: 'blank', wall: PAINT, roof: TILES.tiles, trim: WHITE, glass: GLASS, surface: 'painted-brick', mortar: SEAM,
  doors: [{ wall: K.ab(132.52, ROW.wall), width: 0.95, height: 2.7, shape: 'rect' }], roofParts: [...front(), ...porch(), ...behind(), ...yard(), ...K.joinery()],
} satisfies BuildingProfile;
