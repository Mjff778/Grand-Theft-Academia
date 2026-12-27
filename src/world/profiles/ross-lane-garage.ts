import type { BuildingProfile } from '../appearance/profile.ts';
import { GLASS } from './kit/baldwin-north-pieces.ts';
import { garageKit } from './kit/cecil-south-lane.ts';
import { GARAGE as G } from './kit/ross-street-plan.ts';

const WALL = '#8b8478', SEAM = '#797367', DARK = '#3b3c3e', FRAME = '#a9a69e';
const g = garageKit(G, { brick: WALL, mortar: SEAM, frame: FRAME, sill: false, surface: 'painted-brick' }), { K } = g, { a0, a1, b0, b1, top } = G;

export default {
  osm: G.osm, name: 'Garage behind 25 Ross Street', style: 'blank', wall: WALL, roof: DARK, trim: FRAME, glass: GLASS, surface: 'painted-brick', mortar: SEAM,
  roofParts: [K.slab(a0 - 0.12, b0 - 0.15, a1 + 0.12, b1 + 0.12, top - 0.02, top + 0.16, DARK), ...g.door(0.55, 2.95, 2.1, '#a5a39b', '#86847c', '#8e8c84', 5, 1), ...g.door(3.45, 5.85, 2.1, '#a5a39b', '#86847c', '#8e8c84', 5, 1), ...g.yard('#6b6358', FRAME)],
} satisfies BuildingProfile;
