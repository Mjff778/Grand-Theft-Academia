import type { BuildingProfile } from '../appearance/profile.ts';
import { BLACK, DARKGLASS, louvredBox, STRAP } from './kit/goldring-centre-box.ts';
import { grounds, roofs, SEDUM } from './kit/goldring-centre-ground.ts';
import { hall } from './kit/goldring-centre-hall.ts';
import { at, BAY, DEEP } from './kit/goldring-centre-plan.ts';

export default {
  osm: 'w258167657',
  name: 'Goldring Centre for High Performance Sport',
  wall: BLACK, roof: SEDUM, trim: STRAP, glass: DARKGLASS,
  style: 'blank',
  doors: [
    { wall: at(DEEP, 0.76 * BAY), width: 2, height: 2.1, shape: 'rect' },
    { wall: at(DEEP, 19.89 * BAY), width: 1.4, height: 2.1, shape: 'rect' },
  ],
  roofParts: [...louvredBox(), ...hall(), ...roofs(), ...grounds()],
} satisfies BuildingProfile;
