import type { BuildingProfile, LocalXZ, RoofPart } from '../appearance/profile.ts';
import { grounds } from './kit/windle-house-ground.ts';
import { BRICK, CONCRETE, GLASS, MORTAR, SASHES, SHINGLE, WHITE } from './kit/windle-house-pieces.ts';
import { DOOR, KERB, WEST } from './kit/windle-house-plan.ts';
import { roofs } from './kit/windle-house-roofs.ts';
import { walls } from './kit/windle-house-walls.ts';

const parts: RoofPart[] = [...walls(), ...roofs(), ...grounds()];

export default {
  osm: 'w15401952',
  name: 'Windle House',
  style: 'blank', wall: BRICK, roof: SHINGLE, trim: WHITE, glass: GLASS, surface: 'brick', mortar: MORTAR,
  wallColours: [{ parts: KERB.slice(1).map((q, i): LocalXZ => [(q[0] + KERB[i]![0]) / 2, (q[1] + KERB[i]![1]) / 2]), colour: CONCRETE, minLength: 0.05 }],
  doors: [{ wall: WEST.ab(DOOR, 0), width: 0.8, height: 2.0, shape: 'rect' }],
  roofParts: [...parts, ...SASHES.parts()],
} satisfies BuildingProfile;
