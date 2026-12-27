import type { BuildingProfile } from '../appearance/profile.ts';
import { GLASS, nearOnly, painted } from './kit/baldwin-north-pieces.ts';
import { LANE } from './kit/cecil-east-plan.ts';
import { garageKit } from './kit/cecil-south-lane.ts';
import { scrawl } from './kit/henry-west-scrawls.ts';
import { deck } from './kit/spadina-willcocks-bays.ts';

const BOARD = '#5d5e5c', SEAM = '#4d4e4c', EDGE = '#393b3c', G = LANE.g41, g = garageKit(G, { brick: BOARD, mortar: SEAM, frame: EDGE, sill: false, surface: 'siding' }), { K } = g;

export default {
  osm: G.osm, name: 'Garage behind 41 Cecil Street', style: 'blank', wall: BOARD, roof: '#46494b', trim: EDGE, glass: GLASS, surface: 'siding', mortar: SEAM,
  roofParts: [...deck(K, G.a0, G.b0, G.a1, G.b1, G.top, '#46494b', EDGE, 0.08), g.around(G.top - 0.32, G.top - 0.02, 0.07, EDGE), ...g.door(0.6, 4.5, 2.25, '#6e5f51', '#5d5044', EDGE, 4, 5), ...g.door(5.4, 9.4, 2.25, '#6e5f51', '#5d5044', EDGE, 4, 5), ...nearOnly(painted(g.F, [...scrawl(1.0, 3.9, 0.5, 1.7, 4, 0.08, 41), ...scrawl(5.9, 8.6, 0.6, 1.7, 5, 0.07, 44)], '#b9b8b2', 0.064)), ...g.yard('#6e5f51', EDGE)],
} satisfies BuildingProfile;
