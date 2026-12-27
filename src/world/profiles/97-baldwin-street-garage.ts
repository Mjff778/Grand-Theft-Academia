import type { BuildingProfile } from '../appearance/profile.ts';
import { GLASS, nearOnly, painted } from './kit/baldwin-north-pieces.ts';
import { garageKit } from './kit/cecil-south-lane.ts';
import { scrawl } from './kit/henry-west-scrawls.ts';
import { LANE_WEST as G } from './kit/huron-beverley-darcy-plan.ts';
import { deck } from './kit/spadina-willcocks-bays.ts';

const BLOCK = '#a3a29c', SEAM = '#85847e', BROWN = '#4b3830', WHITE = '#c3c2bb', LINES = '#a9a8a1', g = garageKit(G, { brick: BLOCK, mortar: SEAM, frame: WHITE, sill: false, surface: 'stone' }), { K, F, L } = g;

export default {
  osm: G.osm, name: 'Garage behind 97 Baldwin Street', style: 'blank', wall: BLOCK, roof: '#3f4042', trim: BROWN, glass: GLASS, surface: 'stone', mortar: SEAM,
  roofParts: [
    ...deck(K, G.a0, G.b0, G.a1, G.b1, G.top, '#3f4042', BROWN, 0.06), g.around(G.top - 0.1, G.top + 0.02, 0.2, BROWN), K.slab(G.a0 - 0.02, G.b0 - 0.42, G.a1 + 0.02, G.b0, G.top - 0.28, G.top - 0.1, '#c0bfb8'), K.gutter(G.a0 - 0.05, G.a1 + 0.05, G.b0 - 0.42, G.top - 0.08, BROWN, -1),
    ...g.door(0.45, 3.15, 2.45, WHITE, LINES, '#8b8a84', 5, 4), ...g.door(3.65, L - 0.45, 2.45, WHITE, LINES, '#8b8a84', 5, 4), ...nearOnly([...painted(F, [...scrawl(0.8, 2.8, 0.6, 1.9, 4, 0.06, 71), ...scrawl(4.0, 5.9, 0.5, 1.8, 3, 0.07, 77)], '#2a2b2c', 0.066), ...painted(F, scrawl(1.0, 2.6, 0.3, 0.9, 3, 0.05, 79), '#8a5a8c', 0.068)]),
    ...K.pipe(g.lane, G.a0 + 0.2, 0.1, G.top - 0.4, BROWN), ...g.yard('#7a766d', '#8b8a84'),
  ],
} satisfies BuildingProfile;
