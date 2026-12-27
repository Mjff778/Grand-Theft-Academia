import type { BuildingProfile } from '../appearance/profile.ts';
import { GLASS } from './kit/baldwin-north-pieces.ts';
import { no11, no7, no9 } from './kit/oxford-east.ts';
import { X } from './kit/oxford-row.ts';
import { no13, no15, no17 } from './kit/oxford-west.ts';
import { lot } from './kit/baldwin-north-plan.ts';
import { NO_OXFORD } from './kit/west-edge-plan.ts';

const { ab } = lot(NO_OXFORD), door = (east: number, height = 2.1): NonNullable<BuildingProfile['doors']>[number] => ({ wall: ab(X(east), 0), width: 0.9, height, shape: 'rect' });
export default {
  osm: NO_OXFORD.osm, name: '7-17 Oxford Street',
  style: 'blank', wall: '#83594a', roof: '#55595a', trim: '#b9b5ab', glass: GLASS, surface: 'brick', mortar: '#8d7a6c',
  doors: [door(32.35), door(27.2), door(21.3), door(16.1), door(10.4), door(5.15)],
  roofParts: [...no7(), ...no9(), ...no11(), ...no13(), ...no15(), ...no17()],
} satisfies BuildingProfile;
