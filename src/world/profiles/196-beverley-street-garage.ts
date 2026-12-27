import type { BuildingProfile } from '../appearance/profile.ts';
import { GLASS, type P3 } from './kit/baldwin-north-pieces.ts';
import { GARAGE_196 as G } from './kit/beverley-south-plan.ts';
import { garageKit } from './kit/cecil-south-lane.ts';

const WALL = '#8a5546', SEAM = '#75473a', ROOF = '#6b4c42', FRAME = '#a5a29a';
const g = garageKit(G, { brick: WALL, mortar: SEAM, frame: FRAME, sill: false }), { K } = g, { a0, a1, b0, b1, top } = G;
const dome = (a: number, b: number) => [K.slab(a - 0.5, b - 0.5, a + 0.5, b + 0.5, top + 0.1, top + 0.3, '#8f9190'), K.hull('#b9c4c8', ...([[0.44, 0.3], [0.28, 0.44]] as const).flatMap(([r, y]): P3[] => [[a - r, b - r, top + y], [a + r, b - r, top + y], [a + r, b + r, top + y], [a - r, b + r, top + y]]))];

export default {
  osm: G.osm, name: 'Garage behind 196 Beverley Street', style: 'blank', wall: WALL, roof: ROOF, trim: FRAME, glass: GLASS, surface: 'brick', mortar: SEAM,
  roofParts: [
    K.slab(a0 - 0.1, b0 - 0.1, a1 + 0.1, b1 + 0.1, top - 0.02, top + 0.14, ROOF), g.around(top - 0.3, top - 0.02, 0.06, '#5d4138'), ...[-79.0, -74.2].flatMap((a) => [-36.3, -31.6].flatMap((b) => dome(a, b))),
    ...[0.6, 3.5, 6.4].flatMap((s) => g.door(s, s + 2.4, 2.3, '#8c8a82', '#74726b', '#6f6d66', 4, 1)), ...g.yard('#6b5548', FRAME),
  ],
} satisfies BuildingProfile;
