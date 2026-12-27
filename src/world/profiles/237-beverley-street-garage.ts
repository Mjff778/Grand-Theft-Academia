import type { BuildingProfile } from '../appearance/profile.ts';
import { GLASS, nearOnly, painted, range, type P3 } from './kit/baldwin-north-pieces.ts';
import { G237 as G } from './kit/beverley-east-plan.ts';
import { garageKit } from './kit/cecil-south-lane.ts';
import { scrawl } from './kit/henry-west-scrawls.ts';

const BLOCK = '#8f8b80', SEAM = '#7b776d', PAINT = '#bdbbb1', RED = '#74282a', LINE = '#612124', DARK = '#434649', WORN = '#8d8779';
const g = garageKit(G, { brick: BLOCK, mortar: SEAM, frame: PAINT, sill: false, surface: 'stone' }), { K, F } = g, { a0, a1, b0, b1, top } = G;
const DOORS = [[0.55, 2.65], [3.2, 5.45]] as const;
export default {
  osm: G.osm, name: 'Garage behind 237 Beverley Street', style: 'blank', wall: BLOCK, roof: DARK, trim: PAINT, glass: GLASS, surface: 'stone', mortar: SEAM,
  roofParts: [
    K.hull(DARK, ...[0, 0.1].flatMap((t): P3[] => [[a0 - 0.1, b0 - 0.22, top + 0.16 - t], [a1 + 0.1, b0 - 0.22, top + 0.16 - t], [a1 + 0.1, b1 + 0.1, top + 0.1 - t], [a0 - 0.1, b1 + 0.1, top + 0.1 - t]])), K.slab(a0 + 0.35, b0 - 0.2, a1 - 0.1, b0 + 0.05, 2.36, top + 0.05, PAINT), K.slab(a0 + 0.35, b0 - 0.24, a1 - 0.1, b0, top - 0.06, top + 0.06, PAINT),
    ...DOORS.flatMap(([s0, s1]) => g.door(s0, s1, 2.32, RED, LINE, PAINT, 12, 1)), ...DOORS.flatMap(([s0, s1]) => [s0 - 0.14, s1].map((s) => K.slab(a1 - s - 0.14, b0 - 0.12, a1 - s, b0 + 0.02, 0, 2.38, PAINT))),
    ...nearOnly([...painted(F, scrawl(0.75, 2.5, 0.35, 1.85, 5, 0.2, 7), '#a9a5a8', 0.066), ...painted(F, scrawl(0.75, 2.5, 0.35, 1.85, 5, 0.05, 7), '#2a2627', 0.072), ...painted(F, scrawl(3.4, 5.2, 0.5, 1.8, 3, 0.26, 29), '#77767a', 0.066), ...painted(F, scrawl(3.4, 5.2, 0.5, 1.8, 3, 0.05, 29), '#3a3839', 0.072), ...painted(F, scrawl(0.8, 2.3, 1.95, 2.2, 4, 0.03, 53), '#b9b6b4', 0.066), ...painted(F, scrawl(5.75, 6.3, 0.6, 1.7, 2, 0.04, 71), '#4d6a52', 0.02),
      ...range(7).map((i) => K.slab(a0 + 0.6 + i * 0.83, b0 - 0.205, a0 + 0.8 + i * 0.83 + (i % 3) * 0.12, b0 - 0.19, 2.4 + (i % 2) * 0.12, 2.45 + (i % 2) * 0.12, WORN))]),
    ...g.yard('#6b6358', PAINT),
  ],
} satisfies BuildingProfile;
