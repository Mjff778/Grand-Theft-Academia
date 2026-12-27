import type { BuildingProfile, RoofPart } from '../appearance/profile.ts';
import { disc, GLASS, painted, range } from './kit/baldwin-north-pieces.ts';
import { chance, garageKit } from './kit/cecil-south-lane.ts';
import { G57 as G } from './kit/cecil-south-plan.ts';
import { deck } from './kit/spadina-willcocks-bays.ts';

const RENDER = '#a19a8b', EDGE = '#4a4845', IVY = ['#6d2b2a', '#823a30', '#58302a'] as const;
const g = garageKit(G, { brick: RENDER, mortar: '#8f8879', frame: EDGE, sill: false, surface: 'stucco' }), { K } = g;

const ivy = (): RoofPart[] => IVY.flatMap((c, k) => painted(g.F, range(70).map((i) => {
  const n = i * 3 + k, u = chance(n), down = n % 3 === 0, s = down ? 0.1 + u * 0.75 : 0.2 + u ** 1.3 * (g.L - 0.9), y = down ? 0.3 + chance(n + 300) * 2.5 : 3.0 - chance(n + 300) ** 2 * (s < 2.4 ? 0.75 : 0.45), r = 0.05 + chance(n + 600) * 0.07;
  return disc(s, y, r, 5);
}), c, 0.012 + k * 0.006));

export default {
  osm: G.osm, name: 'Garage behind 57 Cecil Street', style: 'blank', wall: RENDER, roof: '#5a5b5b', trim: EDGE, glass: GLASS, surface: 'stucco',
  roofParts: [...deck(K, G.a0, G.b0, G.a1, G.b1, G.top, '#5a5b5b', EDGE, 0.08), ...g.door(0.95, g.L - 1.0, 2.15, '#7d4546', '#693839', '#7d6f64', 4, 5), ...ivy(), ...g.yard('#6b6358', '#8f8778')],
} satisfies BuildingProfile;
