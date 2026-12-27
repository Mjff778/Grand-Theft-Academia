import type { BuildingProfile, RoofPart } from '../appearance/profile.ts';
import { GLASS, nearOnly, range } from './kit/baldwin-north-pieces.ts';
import { garageKit } from './kit/cecil-south-lane.ts';
import { SHED as G } from './kit/cecil-south-plan.ts';
import { tag } from './kit/shop-walls.ts';
import { deck } from './kit/spadina-willcocks-bays.ts';

const SALMON = '#a05f50', SEAM = '#8d5346', EDGE = '#3a3b3d', BIN = '#2f4270';
const g = garageKit(G, { brick: SALMON, mortar: SEAM, frame: '#6d6c68', sill: false, surface: 'stone' }), { K } = g, lane = K.lift(K.west(G.a0, G.b0, G.b1), 0.05), F = lane.F;

const paint = (): RoofPart[] => [K.on(lane, G.b0 + 0.1, G.b1 - 0.1, 0, 1.15, 0.005, '#8b8d92'), ...tag(F, 0.5, 0.2, 4, 1.15, '#b4b8bd', '#26282b', 1, 0.02, 0.24), ...tag(F, 0.9, 1.45, 4, 0.95, '#2f4a63', '#7fa0b0', 8, 0.02, 0.2), ...nearOnly(tag(F, 0.2, 2.1, 2, 0.4, '#2a2b2d', '', 11, 0.02, 0.1))];
const dumpster = (): RoofPart[] => {
  const a1 = G.a0 - 0.25, a0 = a1 - 1.25, p = G.b0 + 2.4, q = G.b0 + 4.3;
  return [K.hull(BIN, [a0 + 0.1, p, 0.15], [a1, p, 0.15], [a0 + 0.1, q, 0.15], [a1, q, 0.15], [a0, p, 1.05], [a1, p, 1.3], [a0, q, 1.05], [a1, q, 1.3]), K.hull('#23262c', [a0 - 0.04, p - 0.04, 1.06], [a1, p - 0.04, 1.31], [a0 - 0.04, q + 0.04, 1.06], [a1, q + 0.04, 1.31], [a0 - 0.04, p - 0.04, 1.12], [a1, p - 0.04, 1.37], [a0 - 0.04, q + 0.04, 1.12], [a1, q + 0.04, 1.37]), ...nearOnly(range(4).map((i) => K.slab(i % 2 ? a0 + 0.15 : a1 - 0.25, i < 2 ? p + 0.1 : q - 0.25, i % 2 ? a0 + 0.25 : a1 - 0.15, i < 2 ? p + 0.25 : q - 0.1, 0, 0.17, '#1a1b1c')))];
};

export default {
  osm: G.osm, name: 'Workshop on the lane behind Cecil Street', style: 'blank', wall: SALMON, roof: '#58595a', trim: EDGE, glass: GLASS, surface: 'stone', mortar: SEAM,
  roofParts: [...deck(K, G.a0, G.b0, G.a1, G.b1, G.top, '#58595a', EDGE, 0.1), g.around(2.68, 2.95, 0.12, EDGE), ...paint(), ...dumpster(), ...g.door(1.2, 4.2, 2.2, '#77756f', '#66645f', '#5b5a56', 4, 1)],
} satisfies BuildingProfile;
