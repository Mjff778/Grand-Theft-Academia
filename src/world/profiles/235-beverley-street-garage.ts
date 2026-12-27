import type { BuildingProfile } from '../appearance/profile.ts';
import { GLASS } from './kit/baldwin-north-pieces.ts';
import { G235 as G } from './kit/beverley-east-plan.ts';
import { garageKit } from './kit/cecil-south-lane.ts';

const WALL = '#8b8a84', SEAM = '#7a7973', PALE = '#a5abaa', FRAME = '#6f716f';
const g = garageKit(G, { brick: WALL, mortar: SEAM, frame: FRAME, sill: false, surface: 'stone' }), { K } = g, { a0, a1, b0, b1, top } = G;
export default {
  osm: G.osm, name: 'Garage behind 235 Beverley Street', style: 'blank', wall: WALL, roof: PALE, trim: FRAME, glass: GLASS, surface: 'stone', mortar: SEAM,
  roofParts: [K.slab(a0, b0 - 0.12, a1 + 0.02, b1 + 0.08, top - 0.02, top + 0.12, PALE), g.around(top - 0.2, top - 0.02, 0.06, FRAME), ...[31.6, 34.9].map((a) => K.slab(a - 0.35, -32.6, a + 0.35, -31.5, top + 0.1, top + 0.24, '#4a4d4c')), ...[0.55, 4.05].flatMap((s) => g.door(s, s + 3.0, 2.2, '#92938f', '#7d7e7a', FRAME, 5, 1)), ...g.yard('#6b6358', FRAME)],
} satisfies BuildingProfile;
