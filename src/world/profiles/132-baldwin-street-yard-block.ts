import type { BuildingProfile, RoofPart } from '../appearance/profile.ts';
import { houseKit, nearOnly, WHITE } from './kit/baldwin-north-pieces.ts';
import { YARD, YARD_BLOCK } from './kit/baldwin-north-plan.ts';

const PAINT = '#a39c8f', K = houseKit(YARD_BLOCK, { brick: PAINT, mortar: '#8d877b', frame: WHITE, sill: '#8d877b', surface: 'painted-brick' }), { a0, a1, b0, b1, top } = YARD;
export default {
  osm: YARD_BLOCK.osm, name: 'Yard block, 132 Baldwin Street',
  style: 'blank', wall: PAINT, roof: '#4d4a47', trim: WHITE, glass: '#2b3138', surface: 'painted-brick', mortar: '#8d877b',
  roofParts: ((): RoofPart[] => {
    const E = K.east(a1, b0, b1), F = K.front(a0, a1, b1);
    K.sash(E, -24.6, -23.8, 4.7, 6.1); K.sash(E, -24.6, -23.8, 1.2, 2.6); K.sash(F, -40.4, -39.4, 4.7, 6.1); K.sash(F, -38.4, -37.4, 4.7, 6.1);
    return [K.course([[a0, b1], [a1, b1], [a1, b0], [a0, b0]], top - 0.2, top + 0.08, 0.06, '#5b5650'), ...nearOnly([K.slab(-39.4, -24.2, -38.6, -23.4, top, top + 0.55, '#9a9c99')]), ...K.joinery()];
  })(),
} satisfies BuildingProfile;
