import type { BuildingProfile } from '../appearance/profile.ts';
import { GLASS, nearOnly, painted } from './kit/baldwin-north-pieces.ts';
import { garageKit } from './kit/cecil-south-lane.ts';
import { G66 as G } from './kit/henry-west-plan.ts';
import { scrawl } from './kit/henry-west-scrawls.ts';
import { deck } from './kit/spadina-willcocks-bays.ts';

const BRICK = '#7d6350', SEAM = '#6e5545', PALE = '#a7a59e', CREAM = '#b3aa92';
const g = garageKit(G, { brick: BRICK, mortar: SEAM, frame: PALE, sill: false }), { K, F, L } = g, S = { F, s: (x: number) => x };

export default {
  osm: G.osm, name: 'Garage behind 66 Henry Street', style: 'blank', wall: BRICK, roof: '#6d6a66', trim: PALE, glass: GLASS, surface: 'brick', mortar: SEAM,
  roofParts: [
    ...deck(K, G.a0, G.b0, G.a1, G.b1, G.top, '#6d6a66', PALE, 0.12), g.around(2.4, 3.0, 0.09, PALE), ...nearOnly([[0.6, 1.3], [2.4, 1.9], [4.6, 1.1]].map(([s, w]) => K.on(S, s!, s! + w!, 2.42, 2.52, 0.1, '#855a43'))),
    ...g.door(0.35, 2.85, 2.1, CREAM, '#968d77', PALE, 4, 4), ...nearOnly(painted(F, scrawl(0.6, 2.7, 0.6, 1.8, 4, 0.075, 7), '#4c4e4d', 0.09)), K.on(S, 3.45, L - 0.35, 0.02, 2.2, 0.03, '#23211f'), K.on(S, 3.4, L - 0.3, 2.2, 2.32, 0.07, PALE), ...g.yard('#6b6358', PALE),
  ],
} satisfies BuildingProfile;
