import type { BuildingProfile, RoofPart } from '../appearance/profile.ts';
import { grounds } from './kit/phelan-house-ground.ts';
import { ab, BLOCK, HEDGE, PORCH, REAR, SIGN } from './kit/phelan-house-plan.ts';
import { BRICK, GLASS, MORTAR, ROOF, SASH, SASHES, SIDING } from './kit/phelan-house-pieces.ts';
import { roofs } from './kit/phelan-house-roofs.ts';
import { walls } from './kit/phelan-house-walls.ts';

const parts: RoofPart[] = [...walls(), ...roofs(), ...grounds()];

export default {
  osm: 'w15401948',
  name: 'Phelan House',
  style: 'blank', wall: BRICK, roof: ROOF, trim: SASH, glass: GLASS, surface: 'brick', mortar: MORTAR,
  wallColours: [
    { parts: [ab((BLOCK.a1 + REAR.a1) / 2, 11.5)], colour: SIDING, minLength: 0.5 },
    { parts: [ab((HEDGE.a0 + HEDGE.a1) / 2, HEDGE.b), ab(SIGN.a, SIGN.b)], colour: '#5b4f41', minLength: 0.05 },
  ],
  doors: [{ wall: ab(PORCH.a1, 1.3), width: 0.9, height: 2.5, shape: 'rect' }, { wall: ab(REAR.a1, 10.95), width: 0.7, height: 2.6, shape: 'rect' }],
  roofParts: [...parts, ...SASHES.parts()],
} satisfies BuildingProfile;
