import type { BuildingProfile } from '../appearance/profile.ts';
import { entrance } from './kit/odette-hall-entrance.ts';
import { ground } from './kit/odette-hall-ground.ts';
import { BRICK, GLASS, MORTAR, SLATE, STONE } from './kit/odette-hall-pieces.ts';
import { ab, DOOR, GABLE } from './kit/odette-hall-plan.ts';
import { roofs } from './kit/odette-hall-roofs.ts';
import { walls } from './kit/odette-hall-walls.ts';

export default {
  osm: 'w15401927',
  name: 'Odette Hall',
  style: 'blank', wall: BRICK, roof: SLATE, trim: STONE, glass: GLASS, surface: 'brick', mortar: MORTAR,
  doors: [{ wall: ab(DOOR.a, GABLE.front), width: 1.3, height: DOOR.floor + 2.5, shape: 'rect' }],
  roofParts: [...walls(), ...roofs(), ...entrance(), ...ground()],
} satisfies BuildingProfile;
