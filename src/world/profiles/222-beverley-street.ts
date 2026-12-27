import type { BuildingProfile, RoofPart } from '../appearance/profile.ts';
import { CONCRETE, GLASS, IRON, nearOnly, shrub } from './kit/baldwin-north-pieces.ts';
import { pairKit } from './kit/beverley-west-pairs.ts';
import { EARTH, LAWN, yards } from './kit/beverley-west-pieces.ts';
import { H222 as H, NO_222 } from './kit/beverley-west-plan.ts';
import { spindles } from './kit/huron-gabled.ts';
import { bayLights } from './kit/ross-gables.ts';

const YELLOW = '#b3a266', SEAM = '#a39359', CREAM = '#c9c6b8', WHITE = '#cdccc6', TILES = '#46544a', LINE = '#39463d', DARK = '#3a3733';
const T = pairKit(NO_222, H, { brick: YELLOW, mortar: SEAM, surface: 'painted-brick', frame: DARK, sill: CREAM, shade: '#7a6e46', tiles: TILES, line: LINE, flat: '#585b5c', trim: CREAM, lining: '#b9b8ae', deep: 0.42 }), { K } = T, f = H.floor, c = H.c;

const front = (): RoofPart[] => {
  K.sash(T.M, c - 0.5, c + 0.5, 7.9, 9.35); K.sash(T.F, 77.35, 78.25, 4.15, 6.3, { frame: WHITE });
  return [
    ...bayLights(K, H.bay, [[4.65, 6.7]], { half: 0.48, side: 0.34, frame: DARK, arch: [CREAM, '#a8985e'] }, 0.02), ...bayLights(K, H.bay, [[1.05, 3.25]], { half: 0.48, side: 0.34, frame: DARK, stone: CREAM }, 0.02), ...T.roof(), ...T.boardsIn(9.75, CREAM, 0.4), ...T.rays(9.85, 0.85, '#a9a698', 0.4), ...T.brackets([[1.05, 8.6, 9.65, -0.55, 0.25], [1.5, 7.2, 8.7, -0.75, 0.3], [1.95, 6.9, 8.3, -1.2, 0.3], [2.35, 6.6, 7.9, -1.7, 0.3]], CREAM),
    K.on(T.F, 77.25, 78.35, 6.3, 6.95, 0.05, CREAM), K.course(T.whole, 7.05, 7.15, 0.045, '#a8985e'), ...K.door(T.F, 77.3, 78.25, f, 3.3, { frame: WHITE, leaf: '#4b4038', panes: [[0.2, 0.45, 0.8, 0.92]], light: 0.45, knob: 'r' }), ...K.pipe(T.F, 77.0, 0.1, 7.9, '#4a443c', 0.25), K.course(T.whole, 0, 0.6, 0.05, '#8f8868', 'rough-stone', '#7f7859'),
  ];
};
const porch = (): RoofPart[] => [
  K.slab(76.55, H.wall, 78.58, 0.15, 3.85, 4.03, '#4a4844'), K.slab(76.55, H.wall, 78.58, 0.05, 3.55, 3.87, DARK), K.slab(76.5, -0.05, 78.6, 0.1, 3.42, 3.62, WHITE), K.slab(75.75, -0.6, 76.6, 0.15, 3.85, 4.03, '#4a4844'), ...spindles(K, 75.75, 78.55, 0.08, 4.1, 5.1, WHITE), ...K.fence([[78.53, 0.05, 4.05], [78.53, H.wall + 0.05, 4.05]], 1.05, WHITE, { pitch: 0.15, width: 0.06, thick: 0.03 }), ...spindles(K, 76.85, 78.4, 0.0, 3.1, 3.42, WHITE),
  ...[76.78, 78.45].map((a) => K.slab(a - 0.07, -0.08, a + 0.07, 0.07, f, 3.45, WHITE)), ...T.stoop(76.95, 78.45, 0.3, 6, 0.3, '#8d877b', '#9c968a', IRON), K.paving(76.95, 1.8, 78.15, 6.0, CONCRETE),
];
const yard = (): RoofPart[] => [...shrub(K, 73.3, 1.0, 0.95, 2.3, 2221, ['#42552f', '#506338', '#36482a']), ...shrub(K, 75.2, 1.15, 0.9, 1.9, 2222, ['#42552f', '#506338', '#36482a']), ...shrub(K, 74.3, 0.5, 0.7, 2.6, 2223), ...nearOnly([K.on(T.F, 78.35, 78.5, 2.1, 2.3, 0.04, '#2f2d2a')])];
export default {
  osm: NO_222.osm, name: '222 Beverley Street', style: 'blank', wall: YELLOW, roof: '#585b5c', trim: CREAM, glass: GLASS, surface: 'painted-brick', mortar: SEAM,
  doors: [{ wall: K.ab(77.78, H.wall), width: 0.95, height: 3.3, shape: 'rect' }],
  roofParts: [...front(), ...porch(), ...yard(), ...T.rear(72.1, 78.6, -17.8, 7.4, { rim: '#8c8872', rows: [[4.5, 6.2], [1.3, 3.0]], side: [-5.0, -9.4] }), ...yards(K, NO_222, [LAWN, false, EARTH]), ...K.joinery()],
} satisfies BuildingProfile;
