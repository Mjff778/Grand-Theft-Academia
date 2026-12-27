import type { BuildingProfile } from '../appearance/profile.ts';
import { ab, PORCH, TOWER, DEEP } from './kit/wycliffe-college-plan.ts';
import { BRICK, FRAME, GLASS, joinery, MORTAR, ROOF, rows } from './kit/wycliffe-college-pieces.ts';
import { back } from './kit/wycliffe-college-back.ts';
import { chapel } from './kit/wycliffe-college-chapel.ts';
import { front } from './kit/wycliffe-college-front.ts';
import { ground } from './kit/wycliffe-college-ground.ts';
import { pavilion } from './kit/wycliffe-college-pavilion.ts';
import { west } from './kit/wycliffe-college-west.ts';

const parts = [...front(), ...west(), ...pavilion(), ...chapel(), ...back(), ...ground()];
export default {
  osm: 'r47346',
  name: 'Wycliffe College',
  wall: BRICK, roof: ROOF, trim: FRAME, glass: GLASS, style: 'blank', surface: 'brick', mortar: MORTAR,
  doors: [{ wall: ab(PORCH.mid, TOWER.b + DEEP), width: 1.75, height: 2.35, shape: 'rect' }],
  roofParts: [...parts, ...rows(), ...joinery()],
} satisfies BuildingProfile;
