import type { BuildingProfile, LocalXZ } from '../appearance/profile.ts';
import { ab, ANNEX, BAY, HOUSE, STAIR, TOWER, WING, type AB } from './kit/innis-college-plan.ts';
import { BRICK, MORTAR } from './kit/innis-college-parts.ts';
import { COLLEGE } from './kit/innis-college-1976.ts';
import { HOUSEBRICK, OLDHOUSE } from './kit/innis-college-house.ts';
import { RENEWAL, WINGBRICK } from './kit/innis-college-2026.ts';

const at = (...pts: AB[]): LocalXZ[] => pts.map(([a, b]) => ab(a, b));

export default {
  osm: 'w22372215',
  name: 'Innis College',
  wall: BRICK,
  roof: '#8a867e',
  trim: '#d9dad4',
  glass: '#36424a',
  style: 'blank',
  surface: 'brick',
  mortar: MORTAR,
  wallColours: [
    { parts: at([-20, 10], [(TOWER.a0 + TOWER.a1) / 2, 17], [-16.5, (BAY.back + BAY.b) / 2], [-25.4, 17], [-20, 18]), minLength: 0.3, colour: HOUSEBRICK },
    { parts: at([-24, -20], [-15, -31.5]), minLength: 0.3, colour: WINGBRICK },
    { parts: at([-24, (WING.s + HOUSE.n) / 2]), minLength: 0.3, colour: '#3c4043' }, { parts: at([(ANNEX.w + 10) / 2, -20]), minLength: 0.3, colour: BRICK },
    { parts: at([23, 3], [22, -10]), minLength: 0.3, colour: '#a8a49a' }, { parts: at([(STAIR.a0 + STAIR.a1) / 2, 19.2]), minLength: 0.3, colour: '#9d978b' },
  ],
  roofParts: [...COLLEGE, ...OLDHOUSE, ...RENEWAL],
} satisfies BuildingProfile;

