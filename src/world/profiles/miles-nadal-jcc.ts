import type { BuildingProfile } from '../appearance/profile.ts';
import { BLUE, bloor, BRICK, corner, front, K, lane, MORTAR, roofs, STONE } from './kit/miles-nadal-walls.ts';
import { NO_750 } from './kit/spadina-bloor-plan.ts';

export default {
  osm: NO_750.osm, name: 'Miles Nadal JCC', style: 'blank', wall: BRICK, roof: '#a39884', trim: STONE, glass: BLUE, surface: 'brick', mortar: MORTAR,
  doors: [{ wall: K.ab(382.8, -14.05), width: 3.4, height: 2.6, shape: 'rect' }], roofParts: [...front(), ...corner(), ...bloor(), ...lane(), ...roofs(), ...K.joinery()],
} satisfies BuildingProfile;
