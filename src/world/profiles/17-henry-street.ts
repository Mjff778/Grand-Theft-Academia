import type { BuildingProfile, RoofPart } from '../appearance/profile.ts';
import { GLASS, letters, shrub } from './kit/baldwin-north-pieces.ts';
import { houseNumber } from './kit/baldwin-south-pieces.ts';
import { canopy, pillar } from './kit/cecil-south-row.ts';
import { backGable, eastHouse, metalBay, terrace } from './kit/henry-east-south-pieces.ts';
import { BAY_17, NO_17, PORCH_17 as P, REAR_17 as R, ROW } from './kit/henry-east-south-plan.ts';
import { bayLights, cheek } from './kit/ross-gables.ts';

const PAINT = '#7d2f2b', SEAM = '#6c2925', WHITE = '#c9c8c3', TILES = { tiles: '#6a5a4d', line: '#594b40' }, STONE = '#918d85', BRICK = { colour: PAINT, kind: 'painted-brick' as const, mortar: SEAM }, SIDING = { colour: '#8d857a', kind: 'siding' as const, mortar: '#7b746a' }, y = ROW.stoop, G = ROW.gable;
const T = eastHouse(NO_17, { brick: PAINT, mortar: SEAM, frame: WHITE, sill: STONE, surface: 'painted-brick' }, ROW.S), { K, slab, hull } = T, F = T.face(ROW.wall), PIER = [PAINT, SEAM, '#8e8c86'] as const, f = P.b - 0.2;

const front = (): RoofPart[] => [
  ...terrace(T, 1, { brick: BRICK, trim: WHITE, gutter: '#5a4a40', tiles: TILES, frame: WHITE, sill: STONE }, [[128.05, 128.95], [130.6, 131.45]], { open: [ROW.a[1], G.a + G.half, 3.3] }), ...T.crest(G, ROW.wall, TILES, { board: WHITE, deep: 0.3, over: 0.36, fill: BRICK, ledge: false }),
  ...metalBay(T, BAY_17, BRICK, WHITE, '#7e3a30', { sill: 1.4, head: 3.2, eave: 3.72, top: 4.3 }), ...bayLights(K, BAY_17, [[1.4, 3.2]], { half: 0.5, side: 0.3, frame: WHITE, sill: false }, 0.1), ...T.door(F, 130.62, 131.55, y, 3.4, { frame: WHITE, leaf: '#8a8c8c', light: 0.42, panes: [[0.22, 0.5, 0.78, 0.9]] }),
];
const porch = (): RoofPart[] => {
  const S = K.front(100, 200, P.b), c = 131.8;
  return [
    slab(P.a0 + 0.1, ROW.wall, ROW.a[2], P.b, 0, y, '#8d8982'), ...canopy(K, P.a0, ROW.a[2], ROW.wall, P.b, P.y0 - 0.05, P.y1, WHITE, WHITE, '#4c4a49'), hull(WHITE, ...[P.b + 0.14, P.b - 0.5].flatMap((b): [number, number, number][] => [[c - 0.68, b, P.y1 + 0.05], [c + 0.68, b, P.y1 + 0.05], [c, b, 4.4]])), hull('#6a5a4d', ...[P.b + 0.18, 3.6].flatMap((b): [number, number, number][] => [[c - 0.78, b, P.y1 + 0.08], [c + 0.78, b, P.y1 + 0.08], [c, b, 4.46]])),
    hull(WHITE, ...[P.b + 0.2, P.b + 0.15].flatMap((b): [number, number, number][] => [[c - 0.62, b, P.y1 + 0.08], [c + 0.62, b, P.y1 + 0.08], [c, b, 4.36]])), ...houseNumber(S.F, 31.05, P.y0 + 0.07, 0.17, '15', '#33373a', 0.012), ...letters(S.F, 31.95, P.y0 + 0.07, 0.17, 'HENRY ST', '#33373a', 0.012, 1.3), ...pillar(K, 129.42, f, 1.77, P.y0 - 0.02, WHITE, PIER, 0.12, 0.45),
    ...T.flight(130.95, 131.85, P.b, y, 5, 0.29, STONE), ...cheek(K, 130.8, 0.2, P.b, P.b + 1.35, 0.95, 0.3, PAINT, '#8e8c86'), slab(129.65, f - 0.08, 130.75, f + 0.08, 0, 1.45, PAINT), slab(129.6, f - 0.12, 130.8, f + 0.12, 1.45, 1.55, '#8e8c86'), slab(131.83, ROW.wall, 131.93, f, y, 1.75, '#c3c1bb'), ...houseNumber(F.F, 30.3, 2.6, 0.16, '17', '#dcd9d0', 0.02),
  ];
};
const behind = (): RoofPart[] => { T.lights(T.left(R.a0), [[-9.5, 3.9, 5.2, 0.4], [-14.5, 3.8, 5.1, 0.4], [-14.5, 1.0, 2.5, 0.4]]); return [...backGable(T, R.a0, R.a1, ROW.back, R.mid, 5.6, 7.6, SIDING, TILES, WHITE), ...T.rear(R.a0, R.a1, R.b, 5.65, SIDING, { deck: '#6f6c66', rim: '#a8a59d', from: R.mid, at: [129.4, 131.3], rows: [[3.8, 5.1], [1.0, 2.5]] })]; };
const yard = (): RoofPart[] => [K.paving(130.9, 7.8, 131.8, 11.9, '#97938b'), slab(127.0, 4.8, 129.1, 7.7, 0, 0.11, '#5f5240'), ...[127.4, 128.2, 129.0].flatMap((a, i) => shrub(K, a, 6.7, 0.5, 0.95 + (i % 2) * 0.1, 1701 + i)), ...shrub(K, 127.8, 5.4, 0.45, 0.7, 1705)];
export default {
  osm: NO_17.osm, name: '17 Henry Street', style: 'blank', wall: PAINT, roof: TILES.tiles, trim: WHITE, glass: GLASS, surface: 'painted-brick', mortar: SEAM,
  doors: [{ wall: K.ab(131.08, ROW.wall), width: 0.92, height: 2.7, shape: 'rect' }], roofParts: [...front(), ...porch(), ...behind(), ...yard(), ...K.joinery()],
} satisfies BuildingProfile;
