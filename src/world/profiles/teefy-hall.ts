import type { BuildingProfile } from '../appearance/profile.ts';
import { COURT_PARTS } from './kit/teefy-hall-court.ts';
import { FENCE_PARTS } from './kit/teefy-hall-fence.ts';
import { ab, DOORS, NORTH, RANGE, SOUTH } from './kit/teefy-hall-plan.ts';
import { QUAD_PARTS } from './kit/teefy-hall-quad.ts';
import { ROOF_PARTS } from './kit/teefy-hall-roofs.ts';
import { SLYPE_PARTS } from './kit/teefy-hall-slype.ts';
import { gathered, GLASS, MORTAR, SLATE, SMOOTH, WALL } from './kit/teefy-hall-walls.ts';
import { WING_PARTS } from './kit/teefy-hall-wings.ts';

const D = { fisher: ab(RANGE.east, DOORS.fisher), more: ab(RANGE.east, DOORS.more), institute: ab(DOORS.institute, NORTH.b1), south: ab(DOORS.south, SOUTH.b1), end: ab(DOORS.end, RANGE.b1) };
export default {
  osm: 'w23434831',
  name: 'Teefy Hall',
  style: 'blank', wall: WALL, roof: SLATE, trim: SMOOTH, glass: GLASS, surface: 'rough-stone', mortar: MORTAR,
  doors: Object.values(D).map((wall) => ({ wall, width: 0.9, height: 2, shape: 'rect' as const })),
  roofParts: [...ROOF_PARTS, ...QUAD_PARTS, ...SLYPE_PARTS, ...COURT_PARTS, ...WING_PARTS, ...FENCE_PARTS, ...gathered()],
} satisfies BuildingProfile;
