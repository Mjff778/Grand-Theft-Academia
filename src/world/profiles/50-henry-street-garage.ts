import type { BuildingProfile } from '../appearance/profile.ts';
import { bar, GLASS, nearOnly, painted, range } from './kit/baldwin-north-pieces.ts';
import { houseNumber } from './kit/baldwin-south-pieces.ts';
import { garageKit } from './kit/cecil-south-lane.ts';
import { G50 as G } from './kit/henry-west-south-plan.ts';
import { scrawl } from './kit/henry-west-scrawls.ts';
import { deck } from './kit/spadina-willcocks-bays.ts';

const WHITE = '#b9bbb8', BLUE = '#52666f', BARS = '#7a8386', PANE = '#c3c7c6';
const g = garageKit(G, { brick: WHITE, mortar: '#a5a7a4', frame: BLUE, sill: false, surface: 'painted-brick' }), { K, F, L } = g, m = G.a1 - G.step;

export default {
  osm: G.osm, name: 'Garage behind 50 Henry Street', style: 'blank', wall: WHITE, roof: '#8d8f8f', trim: BLUE, glass: GLASS, surface: 'painted-brick', mortar: '#a5a7a4',
  roofParts: [
    ...deck(K, G.a0, G.b0, G.a1, G.b1, G.top, '#8d8f8f', BLUE, 0.12), g.around(G.top - 0.16, G.top + 0.1, 0.1, BLUE),
    ...g.door(0.45, 3.45, 2.75, PANE, BARS, '#5d6568', 6, 5), ...nearOnly([...range(5).map((i) => bar(F, 0.45, 3.45, (2.75 * (i + 1)) / 6 - 0.03, (2.75 * (i + 1)) / 6 + 0.03, 0.06, BARS)), ...range(4).map((i) => bar(F, 0.45 + (i + 1) * 0.6 - 0.025, 0.45 + (i + 1) * 0.6 + 0.025, 0.04, 2.73, 0.06, BARS)), ...painted(F, scrawl(0.6, 1.9, 0.3, 1.9, 3, 0.09, 101), '#94474a', 0.075), ...painted(F, scrawl(2.0, 3.4, 0.4, 1.9, 5, 0.035, 113), '#3b3f42', 0.075)]),
    ...K.pipe(g.lane, G.a1 - m + 0.25, 0.2, G.top - 0.1, BLUE), ...g.door(m + 0.75, L - 0.7, 1.95, '#c0c1bc', '#a6a7a2', WHITE, 4, 1), bar(F, m + 0.55, L - 0.5, 2.18, 2.34, 0.06, '#7d5747'), ...houseNumber(F, (m + 0.75 + L - 0.7) / 2, 1.7, 0.16, '50', '#3a3c3e', 0.075),
    ...nearOnly([...painted(F, scrawl(m + 1.0, L - 0.95, 0.4, 1.5, 3, 0.2, 127), '#c08d6d', 0.075), ...painted(F, scrawl(m + 0.95, L - 0.9, 0.35, 1.55, 4, 0.04, 131), '#34383b', 0.08), ...painted(F, scrawl(L - 0.45, L - 0.12, 0.4, 1.8, 2, 0.04, 137), '#8f4e5c', 0.035)]), ...g.yard('#6b6358', WHITE),
  ],
} satisfies BuildingProfile;
