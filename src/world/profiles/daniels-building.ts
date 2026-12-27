import type { BuildingProfile } from '../appearance/profile.ts';
import { addition } from './kit/daniels-building-new.ts';
import { doors, ground } from './kit/daniels-building-ground.ts';
import { old } from './kit/daniels-building-old.ts';
import { BRICK, FRAME, GLASS, MORTAR, SLATE } from './kit/daniels-building-stone.ts';
import { tower } from './kit/daniels-building-tower.ts';


export default {
  osm: 'w8101762',
  name: 'Daniels Building',
  wall: BRICK,
  roof: SLATE,
  trim: FRAME,
  glass: GLASS,
  style: 'blank',
  surface: 'brick',
  mortar: MORTAR,
  doors,
  roofParts: [...old(), ...tower(), ...addition(), ...ground()],
} satisfies BuildingProfile;
