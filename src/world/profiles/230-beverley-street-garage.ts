import type { BuildingProfile } from '../appearance/profile.ts';
import { GLASS } from './kit/baldwin-north-pieces.ts';
import { GARAGE_230 as G } from './kit/beverley-west-plan.ts';
import { garageKit } from './kit/cecil-south-lane.ts';

const WALL = '#6b5047', SEAM = '#5d453d', DARK = '#434446', FRAME = '#9d9a93';
const g = garageKit(G, { brick: WALL, mortar: SEAM, frame: FRAME, sill: false }), { K } = g, { a0, a1, b0, b1, top } = G;

export default {
  osm: G.osm, name: 'Garage behind 230 Beverley Street', style: 'blank', wall: WALL, roof: DARK, trim: FRAME, glass: GLASS, surface: 'brick', mortar: SEAM,
  roofParts: [K.slab(a0 - 0.12, b0 - 0.15, a1 + 0.12, b1 + 0.12, top - 0.02, top + 0.16, DARK), ...[0.5, 3.6, 6.7].flatMap((s) => g.door(s, s + 2.45, 2.15, '#a5a39b', '#86847c', '#8e8c84', 5, 1)), ...g.yard('#6b6358', FRAME)],
} satisfies BuildingProfile;
