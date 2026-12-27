import type { BuildingProfile, RoofPart } from '../appearance/profile.ts';
import { CONCRETE, GLASS, range, shrub } from './kit/baldwin-north-pieces.ts';
import { dustbin, houseNumber } from './kit/baldwin-south-pieces.ts';
import { bayKit, deck } from './kit/spadina-willcocks-bays.ts';
import { pairPorch } from './kit/spadina-willcocks-porch.ts';
import { FLAT_582 as T, H582 as H, NO_582, WALL } from './kit/spadina-willcocks-plan.ts';

const BRICK = '#8c4832', SEAM = '#784836', STONE = '#93866c', WHITE = '#cfcdc5', BLACK = '#33302d', TILES = '#4d5052', LINE = '#3d4042', BLUE = '#77838a';
const h = bayKit(NO_582, H, { brick: BRICK, mortar: SEAM, frame: WHITE, sill: STONE, shade: '#4a2a20', tiles: TILES, line: LINE, trim: BLACK, lintel: STONE, base: '#6d6257', panel: '#743d2c', slats: '#4a4540' }, {
  low: [2.05, 4.3, 3.8], high: [5.55, 7.6, 7.1], over: [-1.35, -0.5, 5.45, 7.35], attic: [-4.25, -3.45, 8.95, 10.15], rail: 8.75, collar: 10.35, collarFill: '#55483f',
}), { K } = h, { slab } = K;

const entrance = (): RoofPart[] => [
  ...pairPorch(h, -2.15, -0.02, H.floor, { paint: BLUE, step: '#66717a', worn: '#7a858c', tiles: '#3d3f41', line: '#2f3133', rail: '#69757e', hip: -1 }), ...K.door(h.W, -1.2, -0.3, H.floor, 3.3, { frame: BLUE, leaf: WHITE, panes: [[0.12, 0.68, 0.3, 0.94], [0.41, 0.68, 0.59, 0.94], [0.7, 0.68, 0.88, 0.94]], knob: 'l' }), K.on(h.W, -1.75, -1.24, H.floor, 3.25, 0.06, WHITE), K.on(h.W, -1.6, -1.36, 1.95, 2.02, 0.09, BLACK), K.on(h.W, -1.75, -0.3, 3.3, 3.62, 0.05, '#8c5a3a'),
  ...houseNumber(K.front(-2, 0, WALL + 0.06).F, 1.22, 3.36, 0.2, '582', '#d8d6cd', 0.02), ...K.pipe(h.W, -2.05, 4.9, 8.0, '#3b2f2a', 0.3),
];
const rear = (): RoofPart[] => {
  h.behind(-5.95, 0, T.b, [-4.7, -1.4], [[1.5, 3.2], [4.8, 6.5]]);
  return [K.course([[0, T.step], [-5.95, T.step]], H.eave - 0.2, H.roof.back[1] - 0.14, 0.02, '#bdb9ab', 'siding', '#a5a193'), ...deck(K, -5.95, T.b, 0, T.step - 0.05, T.top, '#5c6063', '#4c3a33'), ...h.chimney(-5.5, 13.2), ...K.door(K.back(-5.95, 0, T.b), -3.5, -2.6, 0.1, 2.2, { frame: WHITE, leaf: '#b5b3aa' })];
};
const yard = (): RoofPart[] => [
  K.paving(-2.0, 2.0, 0.3, 6.75, CONCRETE), slab(-2.1, 1.3, 0.2, 2.1, 0, 0.04, CONCRETE), K.bed(-4.3, 4.1), ...shrub(K, -4.4, 4.0, 0.5, 0.9, 5821), ...dustbin(K, -2.75, 0.55, '#2f5a3c'), ...dustbin(K, -3.55, 0.55, '#26324a'), ...dustbin(K, -4.3, 0.55, '#2b2d2f'),
  ...[-5.9, -4.1, -2.4].map((a) => slab(a - 0.07, 6.0, a + 0.07, 6.14, 0, 0.95, '#8d867a')), ...range(2).map((i) => slab(-5.95, 6.03, -2.35, 6.11, 0.35 + i * 0.38, 0.45 + i * 0.38, '#989184')),
];

export default {
  osm: NO_582.osm, name: '582 Spadina Avenue',
  style: 'blank', wall: BRICK, roof: TILES, trim: STONE, glass: GLASS, surface: 'brick', mortar: SEAM,
  doors: [{ wall: K.ab(-0.75, WALL), width: 0.9, height: 3.1, shape: 'rect' }],
  roofParts: [...h.walls(), ...h.front(), ...h.roof(), ...rear(), ...entrance(), ...yard(), ...K.joinery()],
} satisfies BuildingProfile;
