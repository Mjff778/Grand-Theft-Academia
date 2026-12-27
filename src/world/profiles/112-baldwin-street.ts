import type { BuildingProfile } from '../appearance/profile.ts';
import { NO_112, TWINS } from './kit/baldwin-north-plan.ts';
import { BRICK, MORTAR, TILES, twinHouse } from './kit/baldwin-north-twins.ts';
import { GLASS, WHITE } from './kit/baldwin-north-pieces.ts';

const T = twinHouse(NO_112, -1, 5.2), { K } = T;

export default {
  osm: NO_112.osm, name: '112 Baldwin Street',
  style: 'blank', wall: BRICK, roof: TILES, trim: WHITE, glass: GLASS, surface: 'brick', mortar: MORTAR,
  doors: [{ wall: K.ab(T.X(0.89), TWINS.front), width: 0.9, height: 3.9, shape: 'rect' }],
  roofParts: [...T.parts(), ...T.shrub(3.0, 4.6, 0.8, 1.2, 71), ...T.shrub(4.6, 4.5, 0.75, 1.3, 72), ...T.shrub(3.8, 5.5, 0.6, 0.8, 73), ...K.joinery()],
} satisfies BuildingProfile;
