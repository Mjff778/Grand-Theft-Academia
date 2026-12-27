import type { BuildingProfile } from '../appearance/profile.ts';
import { bar, GLASS, nearOnly, painted, type P3 } from './kit/baldwin-north-pieces.ts';
import { garageKit } from './kit/cecil-south-lane.ts';
import { G48 as G } from './kit/henry-west-south-plan.ts';
import { scrawl } from './kit/henry-west-scrawls.ts';

const WHITE = '#b1b1aa', ROOF = '#5b5c60', LINE = '#4a4b4f';
const g = garageKit(G, { brick: WHITE, mortar: '#9c9c95', frame: WHITE, sill: false, surface: 'siding' }), { K, F, L } = g, { a0, a1, b0, b1, top } = G, high = 3.05;

export default {
  osm: G.osm, name: 'Garage behind 48 Henry Street', style: 'blank', wall: WHITE, roof: ROOF, trim: WHITE, glass: GLASS, surface: 'siding', mortar: '#9c9c95',
  roofParts: [
    ...K.slope([[a0 - 0.2, b0 - 0.3, top], [a1 + 0.05, b0 - 0.3, top], [a1 + 0.05, b1 + 0.2, high], [a0 - 0.2, b1 + 0.2, high]], ROOF, LINE, 0.12), K.hull(WHITE, ...[a0, a1].flatMap((a): P3[] => [[a, b0, top - 0.1], [a, b1, top - 0.1], [a, b1, high - 0.14]])), bar(F, 0, L, 2.06, 2.36, 0.08, '#3e3733'), K.gutter(a0 - 0.2, a1 + 0.05, b0 - 0.3, top, '#35302d', -1),
    ...g.door(0.9, 3.25, 2.0, '#b8b9b3', '#8f908a', '#9d9c95', 6, 1), ...g.door(4.3, 6.9, 2.0, '#b8b9b3', '#8f908a', '#9d9c95', 6, 1),
    ...nearOnly([...painted(F, scrawl(1.0, 3.1, 0.3, 1.8, 5, 0.045, 141), '#35373b', 0.09), ...painted(F, scrawl(3.4, 4.1, 0.5, 1.8, 2, 0.05, 149), '#a34a41', 0.035), ...painted(F, scrawl(4.4, 6.8, 0.3, 1.8, 4, 0.24, 151), '#6b558c', 0.09), ...painted(F, scrawl(4.4, 6.85, 0.3, 1.8, 5, 0.04, 157), '#2c2a35', 0.095)]), ...g.yard('#6b6358', WHITE),
  ],
} satisfies BuildingProfile;
