import type { BuildingProfile, RoofPart } from '../appearance/profile.ts';
import { grounds } from './kit/annesley-hall-ground.ts';
import { ab, DOOR, FENCES, MAIN, PLANTER, SE } from './kit/annesley-hall-plan.ts';
import { BRICK, CONCRETE, GLASS, MORTAR, SASH, SASHES, SLATE } from './kit/annesley-hall-pieces.ts';
import { roofs } from './kit/annesley-hall-roofs.ts';
import { walls } from './kit/annesley-hall-walls.ts';

const parts: RoofPart[] = [...walls(), ...roofs(), ...grounds()];

export default {
  osm: 'w23436623',
  name: 'Annesley Hall',
  style: 'blank', wall: BRICK, roof: SLATE, trim: SASH, glass: GLASS, surface: 'brick', mortar: MORTAR,
  wallColours: [{ parts: [...FENCES.map(([p, q]) => ab((p[0] + q[0]) / 2, (p[1] + q[1]) / 2)), ab((PLANTER.a0 + SE.a0) / 2, 27), ab(4, (PLANTER.b1 + SE.b1) / 2)], colour: CONCRETE, minLength: 0.05 }],
  doors: [{ wall: ab(MAIN.a0, DOOR.b), width: 1.5, height: 2.0, shape: 'rect' }],
  roofParts: [...parts, ...SASHES.parts()],
} satisfies BuildingProfile;
