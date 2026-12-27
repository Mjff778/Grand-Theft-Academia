import type { BuildingProfile, RoofPart } from '../appearance/profile.ts';
import { CONCRETE, GLASS, IRON, nearOnly, shrub } from './kit/baldwin-north-pieces.ts';
import { pairKit } from './kit/beverley-west-pairs.ts';
import { EARTH, LAWN, yards } from './kit/beverley-west-pieces.ts';
import { H224 as H, NO_224 } from './kit/beverley-west-plan.ts';
import { bayLights } from './kit/ross-gables.ts';
import { pickets } from './kit/spadina-willcocks-bays.ts';

const BRICK = '#8b492c', SEAM = '#793f27', WHITE = '#cbcac5', TILES = '#4b4d51', LINE = '#3d3f43', STONE = '#8f8676', RING = '#6f3828';
const T = pairKit(NO_224, H, { brick: BRICK, mortar: SEAM, frame: WHITE, sill: STONE, shade: '#4a2a21', tiles: TILES, line: LINE, flat: '#585b5c', trim: WHITE, lining: '#b4b5b0', deep: 0.42 }), { K } = T, f = H.floor, c = H.c;

const front = (): RoofPart[] => {
  K.sash(T.M, c - 0.48, c + 0.48, 7.75, 9.3); K.sash(T.F, 78.95, 79.95, 4.7, 6.75);
  return [
    ...bayLights(K, H.bay, [[4.75, 6.75]], { half: 0.5, side: 0.33, frame: WHITE, arch: [WHITE, RING] }, 0.02), ...bayLights(K, H.bay, [[1.35, 3.45]], { half: 0.5, side: 0.33, frame: WHITE, stone: STONE }, 0.02), ...nearOnly([K.on(T.M, c - 0.42, c + 0.42, 6.3, 6.68, 0.075, '#5a5348'), K.on(T.M, c - 0.5, c + 0.5, 6.18, 6.28, 0.12, WHITE)]),
    ...T.roof(), ...T.boardsIn(9.75, WHITE, 0.4), ...T.rays(9.85, 0.85, '#a7a7a2', 0.4), ...T.brackets([[1.05, 8.6, 9.65, -0.55, 0.25], [1.5, 7.2, 8.7, -0.75, 0.3], [1.95, 6.9, 8.3, -1.2, 0.3], [2.3, 6.6, 7.9, -1.7, 0.3]], WHITE), ...T.middle(77.7, 79.45, -2.15, 8.55, 9.95, 11.35, { side: '#5a5d60', face: WHITE }),
    K.course(T.whole, 7.05, 7.15, 0.045, RING), ...K.door(T.F, 79.0, 80.1, f, 3.45, { frame: WHITE, leaf: '#b9b8b2', panes: [[0.2, 0.4, 0.8, 0.92]], light: 0.6, knob: 'l' }), ...K.pipe(T.F, 78.72, 0.1, 7.9, WHITE, 0.25), ...K.pipe(T.O, -2.55, 0.1, 7.5, WHITE), K.course(T.whole, 0, 0.6, 0.05, '#7d756a', 'rough-stone', '#6c655b'),
  ];
};
const yard = (): RoofPart[] => [...T.stoop(78.85, 80.25, 0.1, 6, 0.3, '#8d877b', '#9c968a', IRON), K.paving(79.05, 1.6, 80.35, 6.0, CONCRETE), ...pickets(K, [[81.2, 1.75], [84.8, 1.75], [84.8, -0.5]], 1.05, IRON), ...shrub(K, 82.0, 0.9, 0.55, 1.0, 2241, ['#6e4a3a', '#7c5a3c', '#54402c']), ...shrub(K, 83.6, 0.8, 0.6, 1.2, 2242)];
export default {
  osm: NO_224.osm, name: '224 Beverley Street', style: 'blank', wall: BRICK, roof: '#585b5c', trim: WHITE, glass: GLASS, surface: 'brick', mortar: SEAM,
  doors: [{ wall: K.ab(79.55, H.wall), width: 1.0, height: 3.4, shape: 'rect' }],
  roofParts: [...front(), ...yard(), ...T.rear(78.6, 84.95, -17.9, 7.4, { rim: '#8a8780', rows: [[4.5, 6.2], [1.3, 3.0]], side: [-5.0, -9.4] }), ...K.stack(84.5, -3.6, 0.55, 0.8, 7.8, 11.0, BRICK, SEAM, '#7b4431', 1), ...yards(K, NO_224, [LAWN, false, EARTH]), ...K.joinery()],
} satisfies BuildingProfile;
