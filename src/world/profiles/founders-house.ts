import type { BuildingProfile, RoofPart } from '../appearance/profile.ts';
import { grounds } from './kit/founders-house-ground.ts';
import { HOUSE, MID, NORTH, NORTH_DOOR, ab } from './kit/founders-house-plan.ts';
import { BRICK, GLASS, MORTAR, SASH, SASHES, SLATE } from './kit/founders-house-pieces.ts';
import { roofs } from './kit/founders-house-roofs.ts';
import { walls } from './kit/founders-house-walls.ts';

const parts: RoofPart[] = [...walls(), ...roofs(), ...grounds()];

export default {
  osm: 'w15401945',
  name: 'Founders House',
  style: 'blank', wall: BRICK, roof: SLATE, trim: SASH, glass: GLASS, surface: 'brick', mortar: MORTAR,
  doors: [{ wall: ab(HOUSE.a0, MID), width: 1.5, height: 2, shape: 'rect' }, { wall: ab(NORTH_DOOR.a, NORTH.b0), width: 0.9, height: 2, shape: 'rect' }],
  roofParts: [...parts, ...SASHES.parts()],
} satisfies BuildingProfile;
