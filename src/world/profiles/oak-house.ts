import type { BuildingProfile } from '../appearance/profile.ts';
import { base } from './kit/oak-house-podium.ts';
import { shop } from './kit/oak-house-shop.ts';
import { BRICK, CREAM, K, MORTAR, PANE, tower } from './kit/oak-house-tower.ts';
import { NO_700, OAK } from './kit/spadina-bloor-plan.ts';

export default {
  osm: NO_700.osm, name: 'Oak House', style: 'blank', wall: BRICK, roof: '#b9b6ad', trim: CREAM, glass: PANE, surface: 'brick', mortar: MORTAR,
  doors: [{ wall: K.ab(191.4, OAK.core.b1), width: 2.4, height: 2.6, shape: 'rect' }],
  roofParts: [...tower(), ...base(), ...shop(), ...K.joinery()],
} satisfies BuildingProfile;
