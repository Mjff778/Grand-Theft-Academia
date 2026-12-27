import type { BuildingProfile } from '../appearance/profile.ts';
import { GLASS, nearOnly, painted } from './kit/baldwin-north-pieces.ts';
import { LANE } from './kit/cecil-east-plan.ts';
import { garageKit } from './kit/cecil-south-lane.ts';
import { scrawl } from './kit/henry-west-scrawls.ts';
import { deck } from './kit/spadina-willcocks-bays.ts';

const BOARD = '#8a9298', SEAM = '#7a8288', EDGE = '#3b3e41', G = LANE.g37, g = garageKit(G, { brick: BOARD, mortar: SEAM, frame: EDGE, sill: false, surface: 'siding' }), { K } = g;

export default {
  osm: G.osm, name: 'Garage behind 37 Cecil Street', style: 'blank', wall: BOARD, roof: '#434649', trim: EDGE, glass: GLASS, surface: 'siding', mortar: SEAM,
  roofParts: [
    ...deck(K, G.a0, G.b0, G.a1, G.b1, G.top, '#434649', EDGE, 0.1), g.around(G.top - 0.36, G.top - 0.02, 0.08, EDGE), ...g.door(0.6, 4.0, 2.3, '#a0a4a4', '#8d9191', '#b4b5b0', 4, 4), ...g.door(4.7, 8.1, 2.3, '#a0a4a4', '#8d9191', '#b4b5b0', 4, 4),
    ...nearOnly([...painted(g.F, [[[4.9, 0.4], [7.9, 0.4], [8.0, 1.7], [6.4, 2.0], [4.8, 1.6]]], '#7d4a55', 0.062), ...painted(g.F, [...scrawl(0.9, 3.7, 0.5, 1.8, 5, 0.09, 61), ...scrawl(5.0, 7.8, 0.6, 1.8, 4, 0.1, 64)], '#26282a', 0.068)]), ...g.yard('#6f6a61', EDGE),
  ],
} satisfies BuildingProfile;
