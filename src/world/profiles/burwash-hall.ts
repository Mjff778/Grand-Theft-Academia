import type { BuildingProfile } from '../appearance/profile.ts';
import { ab, ACROSS, DOORS, DOORS_L, PORCH, UPPER } from './kit/burwash-hall-plan.ts';
import { GATE_PARTS } from './kit/burwash-hall-gate.ts';
import { LOWER_PARTS } from './kit/burwash-hall-lower.ts';
import { UPPER_PARTS } from './kit/burwash-hall-upper.ts';
import { gathered, GLASS, LIME, MORTAR, SLATE, WALL } from './kit/burwash-hall-walls.ts';

export default {
  osm: 'w12873850',
  name: 'Burwash Hall',
  style: 'blank', wall: WALL, roof: SLATE, trim: LIME, glass: GLASS, surface: 'rough-stone', mortar: MORTAR,
  doors: [...Object.values(DOORS).map((b) => ab(UPPER.west, b)), ...DOORS_L.map((b) => ab(PORCH.back, b)), ab(ACROSS.door, ACROSS.b0)].map((wall) => ({ wall, width: 1, height: 2, shape: 'rect' as const })),
  roofParts: [...UPPER_PARTS, ...GATE_PARTS, ...LOWER_PARTS, ...gathered()],
} satisfies BuildingProfile;
