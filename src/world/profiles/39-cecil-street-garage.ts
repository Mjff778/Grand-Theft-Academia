import type { BuildingProfile } from '../appearance/profile.ts';
import { GLASS, nearOnly, painted } from './kit/baldwin-north-pieces.ts';
import { LANE } from './kit/cecil-east-plan.ts';
import { garageKit } from './kit/cecil-south-lane.ts';
import { scrawl } from './kit/henry-west-scrawls.ts';
import { deck } from './kit/spadina-willcocks-bays.ts';

const BOARD = '#8f979d', SEAM = '#7f878d', EDGE = '#6c7377', G = LANE.g39, g = garageKit(G, { brick: BOARD, mortar: SEAM, frame: EDGE, sill: false, surface: 'siding' }), { K } = g;

export default {
  osm: G.osm, name: 'Garage behind 39 Cecil Street', style: 'blank', wall: BOARD, roof: '#66696b', trim: EDGE, glass: GLASS, surface: 'siding', mortar: SEAM,
  roofParts: [
    ...deck(K, G.a0, G.b0, G.a1, G.b1, G.top, '#66696b', EDGE, 0.08), ...g.door(0.6, 4.4, 2.1, '#a2a7a8', '#8f9495', '#b9bab5', 4, 4), ...g.door(5.2, 9.1, 2.1, '#99a0a4', '#868d91', '#b9bab5', 4, 4),
    ...nearOnly([...painted(g.F, [[[0.9, 0.4], [4.0, 0.5], [4.2, 1.5], [2.4, 1.85], [0.8, 1.5]]], '#5e7f8f', 0.062), ...painted(g.F, [...scrawl(1.0, 4.0, 0.5, 1.6, 5, 0.09, 51), ...scrawl(5.5, 8.7, 0.5, 1.7, 5, 0.09, 53)], '#26282a', 0.068)]), ...g.yard('#6f6a61', EDGE),
  ],
} satisfies BuildingProfile;
