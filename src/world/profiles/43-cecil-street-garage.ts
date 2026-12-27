import type { BuildingProfile, RoofPart } from '../appearance/profile.ts';
import { GLASS, nearOnly, painted } from './kit/baldwin-north-pieces.ts';
import { LANE } from './kit/cecil-east-plan.ts';
import { garageKit } from './kit/cecil-south-lane.ts';
import { scrawl } from './kit/henry-west-scrawls.ts';
import { deck } from './kit/spadina-willcocks-bays.ts';

const BLOCK = '#8b8881', SEAM = '#75726b', BLACK = '#2a2c2e', WHITE = '#c4c2ba', G = LANE.g43, g = garageKit(G, { brick: BLOCK, mortar: SEAM, frame: WHITE, sill: false, surface: 'stone' }), { K } = g, W = K.lift(K.east(G.a1, G.b0, G.b1), 0.06), L = W.F.length;
const paint = (): RoofPart[] => [
  K.course([[G.a1, G.b1], [G.a1, G.b0]], 0, 3.1, 0.05, '#6d7a90', 'stone', '#616d82'),
  ...nearOnly([...painted(W.F, [[[0.6, 0.5], [2.8, 0.35], [3.0, 1.75], [1.9, 2.05], [0.7, 1.8]], [[3.1, 0.5], [5.6, 0.6], [6.2, 1.8], [4.6, 1.95], [3.3, 1.85]]], '#25272a', 0.004), ...painted(W.F, [[[0.7, 0.6], [2.7, 0.45], [2.9, 1.65], [1.9, 1.95], [0.8, 1.7]]], '#b3b2ad', 0.008), ...painted(W.F, [[[3.2, 0.6], [5.5, 0.7], [6.05, 1.7], [4.6, 1.85], [3.4, 1.75]]], '#8d7440', 0.008), ...painted(W.F, [...scrawl(0.9, 2.6, 0.7, 1.7, 4, 0.08, 2), ...scrawl(3.4, 5.6, 0.8, 1.6, 4, 0.08, 5), ...scrawl(1.6, 3.2, 2.25, 2.6, 5, 0.05, 8), ...scrawl(4.6, L - 0.8, 2.2, 2.65, 5, 0.05, 9)], '#25272a', 0.013)]),
  ...nearOnly(painted(g.F, [...scrawl(0.9, 3.4, 0.5, 1.8, 4, 0.06, 12), ...scrawl(6.2, 9.2, 0.5, 1.7, 4, 0.06, 14)], '#2b2d30', 0.064)),
];

export default {
  osm: G.osm, name: 'Garage behind 43 Cecil Street', style: 'blank', wall: BLOCK, roof: '#55585b', trim: BLACK, glass: GLASS, surface: 'stone', mortar: SEAM,
  roofParts: [
    ...deck(K, G.a0, G.b0, G.a1, G.b1, G.top, '#55585b', BLACK, 0.06), g.around(3.12, G.top - 0.02, 0.12, BLACK), ...g.door(0.7, 4.5, 2.3, '#7b7f86', '#696d74', WHITE, 4, 4), ...g.door(5.8, 9.7, 2.3, '#85847e', '#73726c', WHITE, 4, 4), ...paint(), ...g.yard('#5c6064', '#8b8881'),
    ...[148.2, 151.2, 154.2].flatMap((a) => [K.slab(a - 0.55, -31.4, a + 0.55, -30.0, G.top, G.top + 0.28, '#c3c2bb'), K.slab(a - 0.43, -31.28, a + 0.43, -30.12, G.top + 0.27, G.top + 0.32, '#5d6d76')]),
  ],
} satisfies BuildingProfile;
