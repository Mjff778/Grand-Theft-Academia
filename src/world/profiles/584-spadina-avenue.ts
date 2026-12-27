import type { BuildingProfile, RoofPart } from '../appearance/profile.ts';
import { CONCRETE, GLASS, nearOnly, range, shrub, type P3 } from './kit/baldwin-north-pieces.ts';
import { dustbin } from './kit/baldwin-south-pieces.ts';
import { bayKit, deck, pickets } from './kit/spadina-willcocks-bays.ts';
import { pairPorch } from './kit/spadina-willcocks-porch.ts';
import { FLAT_584 as T, H584 as H, NO_584, WALL } from './kit/spadina-willcocks-plan.ts';

const OLIVE = '#74705f', SEAM = '#666253', CREAM = '#c9c4b2', WHITE = '#d3d1c8', TILES = '#4d5052', LINE = '#3d4042';
const h = bayKit(NO_584, H, { brick: OLIVE, mortar: SEAM, frame: WHITE, sill: CREAM, surface: 'painted-brick', shade: '#4b483e', tiles: TILES, line: LINE, trim: CREAM, lintel: CREAM, base: '#625e52', panel: '#6a6656', soffit: '#77735f' }, {
  low: [2.05, 4.3], high: [5.55, 7.6, 7.1], over: [0.45, 1.25, 5.45, 7.35, 6.85], attic: [3.55, 4.35, 8.95, 10.15], rail: 8.75, collar: 10.35, collarFill: '#807c69',
}), { K } = h, { slab } = K;

const entrance = (): RoofPart[] => [
  ...pairPorch(h, 0.06, 2.35, H.floor, { paint: CREAM, step: '#4d463d', worn: '#5d564b', tiles: '#6d6857', line: '#58533f', rail: '#8b7a5c', hip: 1 }), ...K.door(h.W, 0.35, 1.45, H.floor, 3.75, { frame: WHITE, leaf: '#cfcdc5', panes: [[0.42, 0.45, 0.88, 0.9], [0.05, 0.45, 0.26, 0.9]], light: 0.35, knob: 'l' }), ...K.pipe(h.W, 2.15, 5.0, 8.0, WHITE, 0.3), ...K.pipe(h.W, 5.85, 0.2, 8.0, WHITE, 0.3),
];
const rear = (): RoofPart[] => {
  const l: P3[] = [[-0.02, T.b, T.low + 0.75], [6.1, T.b, T.low + 0.75], [6.1, T.end - 0.2, T.low - 0.02], [-0.02, T.end - 0.2, T.low - 0.02]];
  h.behind(0, 6.05, T.b, [1.4, 4.3], [[4.9, 6.6]]); h.behind(0, 6.05, T.end, [4.2], [[1.6, 2.7]]);
  return [
    K.course([[6.05, T.step], [0, T.step]], H.eave - 0.2, H.roof.back[1] - 0.14, 0.02, '#bdb9ab', 'siding', '#a5a193'), ...deck(K, 0, T.b, 6.05, T.step - 0.05, T.top, '#5a4c44', '#4a4038'), ...K.slope(l, TILES, LINE, 0.14), K.course([[6.05, T.b], [6.05, T.end], [0, T.end], [0, T.b]], 0.1, T.low - 0.02, 0.02, CREAM, 'siding', '#aaa594'),
    ...K.door(K.back(0, 6.05, T.end), 1.2, 2.1, 0.1, 2.2, { frame: WHITE, leaf: '#b9b7ae' }), slab(0.9, -18.4, 1.5, -17.8, T.top, T.top + 0.25, '#8d9497'), slab(3.9, -18.9, 4.5, -18.3, T.top, T.top + 0.25, '#8d9497'),
    ...K.fence([[0.3, -13.8, T.top + 0.1], [2.3, -13.8, T.top + 0.1], [2.3, -15.6, T.top + 0.1], [0.3, -15.6, T.top + 0.1]], 1.0, '#9a835f'), ...h.chimney(0.35, 13.2, 2, -7.6),
  ];
};
const yard = (): RoofPart[] => [
  K.paving(0.35, 2.0, 2.2, 6.75, CONCRETE), slab(0.2, 1.3, 2.3, 2.1, 0, 0.04, CONCRETE), K.bed(4.5, 4.1), ...shrub(K, 5.3, 3.9, 0.7, 1.5, 5841, ['#5c6b34', '#6b7a3e', '#48562a']), ...dustbin(K, 2.85, 0.6, '#2f5a3c'), ...range(4).flatMap((i) => dustbin(K, 3.5 + i * 0.66, 0.5, i % 3 === 2 ? '#2b2d2f' : '#26324a')),
  ...pickets(K, [[2.55, 3.2], [2.55, 6.1], [6.3, 6.1]], 0.85, '#4b3d36', { pitch: 0.16 }), ...nearOnly([slab(3.0, 5.0, 5.6, 5.06, 0.4, 0.44, '#7b2c28')]),
];

export default {
  osm: NO_584.osm, name: '584 Spadina Avenue',
  style: 'blank', wall: OLIVE, roof: TILES, trim: CREAM, glass: GLASS, surface: 'painted-brick', mortar: SEAM,
  doors: [{ wall: K.ab(1.0, WALL), width: 0.9, height: 3.3, shape: 'rect' }],
  roofParts: [...h.walls(), ...h.front(), ...h.roof(), ...rear(), ...entrance(), ...yard(), ...K.joinery()],
} satisfies BuildingProfile;
