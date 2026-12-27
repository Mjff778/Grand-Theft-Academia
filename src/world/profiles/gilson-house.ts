import type { BuildingProfile } from '../appearance/profile.ts';
import { grounds } from './kit/gilson-house-ground.ts';
import { ab, DOOR, HEDGES, HOUSE, WEST_DOOR } from './kit/gilson-house-plan.ts';
import { BOARD, BRICK, GLASS, MORTAR, SASH, SASHES, SLATE } from './kit/gilson-house-pieces.ts';
import { roofs } from './kit/gilson-house-roofs.ts';
import { walls } from './kit/gilson-house-walls.ts';

const parts = [...walls(), ...roofs(), ...grounds()];

export default {
  osm: 'w1208837134',
  name: 'Gilson House',
  style: 'blank', wall: BRICK, roof: SLATE, trim: SASH, glass: GLASS, surface: 'brick', mortar: MORTAR,
  wallColours: [{ parts: [ab(7.5, 2), ...HEDGES.map((h) => ab((h.a0 + h.a1) / 2, (h.b0 + h.b1) / 2))], colour: BOARD, minLength: 0.05 }],
  doors: [{ wall: ab(DOOR.wall, (DOOR.b0 + DOOR.b1) / 2), width: 0.95, height: 2, shape: 'rect' }, { wall: ab(HOUSE.back, (WEST_DOOR.b0 + WEST_DOOR.b1) / 2), width: 1, height: 2, shape: 'rect' }],
  roofParts: [...parts, ...SASHES.parts()],
} satisfies BuildingProfile;
