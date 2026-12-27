import type { BuildingProfile, RoofPart } from '../appearance/profile.ts';
import { CONCRETE, GLASS, IRON, nearOnly, shrub } from './kit/baldwin-north-pieces.ts';
import { houseNumber } from './kit/baldwin-south-pieces.ts';
import { crown } from './kit/baldwin-north-gables.ts';
import { EARTH, LAWN, yards } from './kit/beverley-west-pieces.ts';
import { H220 as H, NO_220 } from './kit/beverley-west-plan.ts';
import { villaKit } from './kit/beverley-west-villas.ts';
import { bayLights } from './kit/ross-gables.ts';
import { deck } from './kit/spadina-willcocks-bays.ts';

const BRICK = '#874531', SEAM = '#743a2d', WHITE = '#cbcac5', TILES = '#46484c', LINE = '#383a3e', WOOD = '#5a4438', WORN = '#6b5446';
const T = villaKit(NO_220, H, { brick: BRICK, mortar: SEAM, frame: WHITE, sill: WHITE, shade: '#64301f', tiles: TILES, line: LINE, trim: WHITE, lining: '#adaea9', carved: '#8f8b82' }), { K } = T, f = H.floor, w = H.wall, face = H.front.face, g = H.front.a;

const front = (): RoofPart[] => {
  for (const a of [66.17, 67.03]) K.sash(T.M, a - 0.33, a + 0.33, 7.75, 8.85, { sill: false });
  K.sash(T.M, 65.35, 65.98, 4.45, 6.3, { sill: false }); K.sash(T.M, 66.1, 67.1, 4.45, 6.3, { sill: false }); K.sash(T.M, 67.22, 67.85, 4.45, 6.3, { sill: false }); K.sash(T.F, 68.95, 69.9, 4.4, 6.4, { lintel: WHITE });
  return [
    ...T.roof(), ...T.gable(0.24), K.on(T.M, 65.6, 67.6, 8.9, 9.13, 0.05, WHITE), K.on(T.M, 65.3, 67.9, 7.58, 7.73, 0.12, WHITE), K.on(T.M, 65.25, 67.95, 4.38, 6.34, 0.015, WHITE), K.on(T.M, 65.2, 68.0, 4.26, 4.42, 0.14, WHITE), ...crown(T.M, 65.25, 67.95, 6.33, 0.3, WHITE, '#6a3224', { deep: 0.24 }), ...nearOnly([K.on(T.M, g - 0.1, g + 0.1, 6.55, 7.0, 0.08, WHITE)]),
    ...bayLights(K, H.bay, [[0.95, 2.98]], { half: 0.47, side: 0.23, frame: WHITE }, 0.02), K.course(H.bay, 3.02, 3.3, 0.05, WHITE), K.course(H.bay, 3.58, 3.78, 0.16, WHITE), K.prism([[65.0, -0.55], [65.62, 0.12], [67.43, 0.12], [68.05, -0.55]], 3.7, 3.82, '#5a5c5e'), ...K.fence([[65.02, face, 3.82], [65.6, 0.12, 3.82], [67.45, 0.12, 3.82], [68.08, face, 3.82]], 0.8, IRON, { pitch: 0.12 }), K.course(H.bay, 0, 0.45, 0.07, '#8b8374', 'rough-stone', '#787063'),
    ...K.door(T.F, 69.3, 70.35, f, 3.05, { frame: WHITE, leaf: '#8c979b', panes: [[0.24, 0.42, 0.76, 0.92]], light: 0.62, knob: 'r' }), K.on(T.F, 69.05, 70.6, 3.1, 3.38, 0.05, WHITE), ...houseNumber(T.F.F, T.F.s(69.82), 2.65, 0.2, '220', '#4d5a66', 0.08), ...nearOnly([K.on(T.F, 70.7, 70.84, 2.1, 2.45, 0.14, '#33363a')]), ...K.pipe(T.F, 71.0, 0.1, 7.9, WHITE, 0.25), ...K.pipe(T.S, -1.2, 0.1, 7.8, WHITE), K.course([[H.a0, w], [H.bay[0]![0], w]], 0, 0.45, 0.06, '#8b8374', 'rough-stone', '#787063'), K.course([[68.5, w], [H.a1, w]], 0, 0.45, 0.06, '#8b8374', 'rough-stone', '#787063'),
  ];
};
const yard = (): RoofPart[] => [...T.stoop(69.15, 70.6, 0.7, 5, 0.3, WOOD, WORN, WOOD), K.paving(69.3, 2.3, 70.5, 6.3, CONCRETE), ...shrub(K, 64.0, 0.2, 0.5, 0.9, 2201), ...shrub(K, 65.4, 0.9, 0.45, 0.7, 2202, ['#5a7038', '#6b8245', '#475a2e']), ...shrub(K, 67.4, 0.9, 0.5, 0.8, 2203, ['#5a7038', '#6b8245', '#475a2e'])];
const behind = (): RoofPart[] => {
  for (const b of [-3.2, -8.4]) { K.sash(T.S, b - 0.36, b + 0.36, 4.9, 6.6); K.sash(T.N, b - 0.36, b + 0.36, 4.9, 6.6); } K.sash(T.N, -13.9, -13.1, 4.9, 6.6); K.sash(T.R, -14.4, -13.6, 5.0, 6.7); for (const a of [63.2, 65.4]) for (const y of [5.0, 1.5]) K.sash(T.B, a - 0.45, a + 0.45, y, y + 1.7); K.sash(K.lift(K.back(66.8, 70.5, -21.8), 0.03), 68.2, 69.1, 1.6, 3.2);
  return [...T.dormers([64.2, 68.2], '#4e5053', WHITE), ...deck(K, 66.8, -21.8, 70.5, H.back, 5.6, '#56585b', '#8d8a82', 0.1), ...K.stack(63.7, -6.9, 0.7, 0.95, 9.0, 13.7, '#7d4536', '#6b392c', '#7d4536', 2)];
};
export default {
  osm: NO_220.osm, name: '220 Beverley Street', style: 'blank', wall: BRICK, roof: '#56585b', trim: WHITE, glass: GLASS, surface: 'brick', mortar: SEAM,
  doors: [{ wall: K.ab(69.82, w), width: 1.0, height: 3.05, shape: 'rect' }], roofParts: [...front(), ...yard(), ...behind(), ...yards(K, NO_220, [LAWN, false, EARTH]), ...K.joinery()],
} satisfies BuildingProfile;
