import type { BuildingProfile } from '../appearance/profile.ts';
import { GLASS } from './kit/baldwin-north-pieces.ts';
import { garageKit } from './kit/cecil-south-lane.ts';
import { G53 } from './kit/cecil-south-plan.ts';
import { deck } from './kit/spadina-willcocks-bays.ts';

const BLOCK = '#a89f90', SEAM = '#8f8778', BROWN = '#5b403b';
const g = garageKit(G53, { brick: BLOCK, mortar: SEAM, frame: BROWN, sill: false, surface: 'stone' }), { K } = g;

export default {
  osm: G53.osm, name: 'Garage behind 53 Cecil Street', style: 'blank', wall: BLOCK, roof: '#5f5f5e', trim: BROWN, glass: GLASS, surface: 'stone', mortar: SEAM,
  roofParts: [...deck(K, G53.a0, G53.b0, G53.a1, G53.b1, G53.top, '#5f5f5e', BROWN, 0.1), g.around(2.62, 3.0, 0.08, BROWN), ...g.door(0.75, g.L - 0.65, 2.15, '#40372f', '#2f2923', '#3a322b', 5, 5), ...g.yard('#6b6358', '#8f8778')],
} satisfies BuildingProfile;
