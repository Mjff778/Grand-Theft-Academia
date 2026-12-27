import type { BuildingProfile } from '../appearance/profile.ts';
import { crystalParts, ENTRANCE } from './kit/royal-ontario-museum-crystal.ts';
import { eastDoors, eastFacades, eastParts, DRESS, GLASS, JOINT, STONE } from './kit/royal-ontario-museum-east.ts';
import { groundParts } from './kit/royal-ontario-museum-ground.ts';
import { uv } from './kit/royal-ontario-museum-plan.ts';
import { southParts } from './kit/royal-ontario-museum-south.ts';
import { westParts } from './kit/royal-ontario-museum-west.ts';


export default {
  osm: 'w4942687',
  name: 'Royal Ontario Museum',
  wall: STONE,
  roof: '#a5a69f',
  trim: DRESS,
  glass: GLASS,
  style: 'blank',
  surface: 'rough-stone',
  mortar: JOINT,
  facades: eastFacades,
  doors: [
    ...eastDoors().map((wall) => ({ wall, width: 1.2, height: 1.2, shape: 'rect' as const })),
    { wall: uv((ENTRANCE.left[0] + ENTRANCE.right[0]) / 2 - 0.1, (ENTRANCE.left[1] + ENTRANCE.right[1]) / 2 + 1.1), width: 1.6, height: 1.8, shape: 'rect' },
  ],
  wallColours: [{ parts: [uv(0, -58)], colour: '#3a4346' }],
  roofParts: [...eastParts(), ...westParts(), ...southParts(), ...crystalParts(), ...groundParts()],
} satisfies BuildingProfile;
