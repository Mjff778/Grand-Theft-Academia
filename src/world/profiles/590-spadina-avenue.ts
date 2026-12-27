import type { BuildingProfile, RoofPart } from '../appearance/profile.ts';
import { CONCRETE, GLASS, IRON, nearOnly, range, shrub } from './kit/baldwin-north-pieces.ts';
import { bayKit, deck, pickets, stoop, stoopRails } from './kit/spadina-willcocks-bays.ts';
import { H590 as H, NO_590, TAIL_590 as T, WALL } from './kit/spadina-willcocks-plan.ts';

const BRICK = '#84452f', SEAM = '#714536', BLACK = '#2a302e', TILES = '#6a6559', LINE = '#544f45', STONE = '#8f8b80';
const h = bayKit(NO_590, H, { brick: BRICK, mortar: SEAM, frame: '#a3a198', sill: BLACK, shade: '#4a2a20', tiles: TILES, line: LINE, trim: BLACK, lintel: '#323a37', base: '#635f57', panel: '#6b3828', slats: '#363d3a' }, {
  low: [1.85, 4.0], high: [5.5, 7.5], over: [20.75, 21.6, 5.3, 7.2], attic: [23.35, 24.15, 8.85, 10.25], rail: 8.3, collar: 10.6, collarFill: '#8d918d',
}), { K } = h, { slab, hull } = K;

const entrance = (): RoofPart[] => [
  ...K.door(h.W, 20.55, 21.7, H.floor, 3.85, { frame: BLACK, leaf: '#1f2322', panes: [[0.12, 0.45, 0.46, 0.9], [0.54, 0.45, 0.88, 0.9]], light: 0.5, knob: 'r' }), slab(19.98, WALL - 0.02, 22.35, WALL + 1.0, 4.12, 4.3, BLACK), slab(20.05, WALL, 22.28, WALL + 0.92, 4.02, 4.13, '#3a423f'),
  ...[20.12, 22.1].map((a) => hull(BLACK, ...[a, a + 0.09].flatMap((v): [number, number, number][] => [[v, WALL, 4.05], [v, WALL + 0.8, 4.05], [v, WALL + 0.8, 3.93], [v, WALL, 3.2]]))), ...stoop(K, 20.3, 21.95, H.floor, 1.0, 5, STONE, '#a5a196', 0.3), ...stoopRails(K, [20.35, 21.9], H.floor, 1.0, 5, IRON, 0.3), ...K.pipe(h.W, 25.75, 0.2, 7.7, BLACK, 0.3),
  ...nearOnly([...range(9).map((i) => slab(19.53, -4.2 - i * 0.3, 19.92, -3.95 - i * 0.3, 4.6 + i * 0.2, 4.64 + i * 0.2, IRON)), slab(19.53, -7.6, 19.92, -6.6, 6.4, 6.46, IRON)]),
];
const rear = (): RoofPart[] => {
  h.behind(T.a0, T.a1, T.b, [21.3, 23.4], [[4.5, 6.2]]); h.behind(20.45, T.a1, T.end, [21.6], [[1.2, 2.4]]);
  return [...h.rear(), ...deck(K, T.a0, T.b, T.a1, H.wing!.b - 0.05, T.top, '#5f4d42', '#3f3a36'), ...deck(K, 20.45, T.end, T.a1, T.b - 0.05, T.low, '#4c4f50', '#6d6a62'), ...K.door(K.back(20.45, T.a1, T.end), 22.9, 23.8, 0.1, 2.2, { frame: '#b5b3aa', leaf: '#8b8981' }), ...h.chimney(H.a1 - 0.45), slab(22.2, -9.7, 23.2, -8.9, 9.3, 10.25, '#5a5046')];
};
const yard = (): RoofPart[] => [
  K.paving(20.4, 1.6, 21.9, 6.75, CONCRETE), slab(20.4, 0.7, 21.9, 1.7, 0, 0.04, CONCRETE), K.bed(24.5, 4.1), ...shrub(K, 24.6, 2.6, 1.55, 3.4, 5901, ['#41502c', '#53602f', '#333f26']), ...shrub(K, 23.0, 4.2, 0.6, 0.8, 5902), ...pickets(K, [[22.1, 6.1], [26.6, 6.1]], 0.85, IRON, { kerb: '#8b877c' }), ...pickets(K, [[19.7, 6.1], [20.2, 6.1]], 0.85, IRON, { kerb: '#8b877c' }),
];

export default {
  osm: NO_590.osm, name: '590 Spadina Avenue',
  style: 'blank', wall: BRICK, roof: TILES, trim: BLACK, glass: GLASS, surface: 'brick', mortar: SEAM,
  doors: [{ wall: K.ab(21.1, WALL), width: 1.05, height: 3.6, shape: 'rect' }],
  roofParts: [...h.walls(), ...h.front(), ...h.roof(), ...rear(), ...entrance(), ...yard(), ...K.joinery()],
} satisfies BuildingProfile;
