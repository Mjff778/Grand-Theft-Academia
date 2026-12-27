import type { BuildingProfile } from '../appearance/profile.ts';
import { bar, GLASS, nearOnly, painted, range } from './kit/baldwin-north-pieces.ts';
import { garageKit } from './kit/cecil-south-lane.ts';
import { G56 as G } from './kit/henry-west-south-plan.ts';
import { scrawl } from './kit/henry-west-scrawls.ts';
import { deck } from './kit/spadina-willcocks-bays.ts';

const CONC = '#98978c', PLANK = '#96968c', DOOR = '#a3a59b', SEAM = '#85877e';
const g = garageKit(G, { brick: CONC, mortar: '#87867c', frame: CONC, sill: false, surface: 'stucco' }), { K, F, L } = g, m = L / 2;

export default {
  osm: G.osm, name: 'Garage behind 56 Henry Street', style: 'blank', wall: CONC, roof: '#6c645d', trim: PLANK, glass: GLASS, surface: 'stucco', mortar: '#87867c',
  roofParts: [
    ...deck(K, G.a0, G.b0, G.a1, G.b1, G.top, '#6c645d', PLANK, 0.14), ...([[0.3, m - 0.2], [m + 0.2, L - 0.3]] as const).flatMap(([p, q], i) => [
      ...g.door(p, q, 2.15, DOOR, SEAM, CONC, 5, 1), bar(F, p, q, 2.28, 2.72, 0.02, PLANK), ...nearOnly([...range(14).map((j) => { const s = p + ((j + 0.5) * (q - p)) / 14; return bar(F, s - 0.007, s + 0.007, 2.3, 2.7, 0.026, '#7f8076'); }), ...painted(F, scrawl(p + 0.1, q - 0.5, 0.3, 1.9, 4, 0.2, 71 + i * 9), '#33343a', 0.09), ...painted(F, scrawl(p + 0.3, q - 0.2, 0.5, 1.9, 5, 0.04, 83 + i * 5), i ? '#a9b0be' : '#8a4a4a', 0.095)]),
    ]), g.around(2.72, 3.02, 0.08, '#a3a196'), ...[0.12, m, L - 0.12].map((s) => bar(F, s - 0.14, s + 0.14, 0, 2.75, 0.09, CONC)), ...g.yard('#6b6358', PLANK),
  ],
} satisfies BuildingProfile;
