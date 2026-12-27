import type { BuildingProfile, RoofPart } from '../appearance/profile.ts';
import { GLASS, nearOnly, shrub } from './kit/baldwin-north-pieces.ts';
import { houseNumber } from './kit/baldwin-south-pieces.ts';
import { pairKit } from './kit/beverley-west-pairs.ts';
import { LAWN, yards } from './kit/beverley-west-pieces.ts';
import { H228 as H, NO_228 } from './kit/beverley-west-plan.ts';
import { canted } from './kit/cecil-south-row.ts';
import { bayLights, doubleDoor } from './kit/ross-gables.ts';

const BRICK = '#8a4a30', SEAM = '#78402b', TAUPE = '#6e6555', TILES = '#5f4c43', LINE = '#4f3f38', STONE = '#7d7466';
const T = pairKit(NO_228, H, { brick: BRICK, mortar: SEAM, frame: TAUPE, sill: STONE, shade: '#4a2a21', tiles: TILES, line: LINE, flat: '#6b5148', trim: '#5e5546', lining: '#7a705f', deep: 0.28 }), { K } = T;

const front = (): RoofPart[] => {
  const side = canted(K, H.bay).near;
  K.sash(T.F, 94.5, 95.45, 4.95, 7.15, { rail: 0 });
  return [
    ...bayLights(K, H.bay, [[1.75, 3.8], [4.85, 7.2]], { half: 0.5, side: 0.27, frame: TAUPE, arch: [TAUPE, '#70392b'] }, 0.02), ...K.arched(T.M, H.c, 8.5, 0.82, 1.6, { ring: '#70392b' }), ...T.roof(), ...T.middle(93.0, 95.1, -2.35, 8.6, 10.2, 11.55, { side: '#665c4d', face: TAUPE }), ...T.brackets([[1.3, 7.5, 8.75, H.bay[1]![1], -0.45], [1.95, 7.2, 8.3, -1.7, -0.5]], '#5e5546'),
    ...doubleDoor(K, T.F, 94.25, 95.65, H.floor, 3.5, 0.5, '#8a5a32', '#96622f'), ...nearOnly([...houseNumber(side.F, 0.4, 2.75, 0.2, '228', '#2e2825', 0.03), K.on(side, 0.1, 0.22, 3.1, 3.4, 0.14, '#2b2a29')]), ...K.pipe(T.F, 93.98, 0.1, 8.1, '#55493e', 0.3),
    K.course(T.whole, 0, 0.75, 0.05, '#776d60', 'rough-stone', '#665d52'), ...nearOnly([K.course(T.whole, 4.2, 4.32, 0.05, '#7a4131')]),
  ];
};
const yard = (): RoofPart[] => [K.slab(95.6, H.wall, 97.3, 1.0, 0, H.floor, '#85796a'), ...K.fence([[95.62, 0.96, H.floor], [97.26, 0.96, H.floor], [97.26, -0.9, H.floor]], 0.9, '#7c7261', { pitch: 0.14, width: 0.045 }), ...shrub(K, 99.6, -0.2, 0.5, 0.9, 2281)];
export default {
  osm: NO_228.osm, name: '228 Beverley Street', style: 'blank', wall: BRICK, roof: '#6b5148', trim: TAUPE, glass: GLASS, surface: 'brick', mortar: SEAM,
  doors: [{ wall: K.ab(94.95, H.wall), width: 1.3, height: 3.5, shape: 'rect' }],
  roofParts: [...front(), ...yard(), ...T.rear(93.85, 100.4, -20.3, 8.2, { rim: '#b9b6ae', rows: [[4.8, 6.6], [1.6, 3.4]], side: [-5.2, -9.8] }), ...K.stack(100.0, -8.4, 0.5, 0.9, 8.2, 11.9, BRICK, SEAM, '#6a5f54', 2), ...yards(K, NO_228, [LAWN]), ...K.joinery()],
} satisfies BuildingProfile;
