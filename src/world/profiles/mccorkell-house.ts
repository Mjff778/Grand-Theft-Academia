import type { BuildingProfile } from '../appearance/profile.ts';
import { grounds } from './kit/mccorkell-house-ground.ts';
import { ab, BACK, GABLE, NW, PADS, SOUTH, WPORCH } from './kit/mccorkell-house-plan.ts';
import { BRICK, FRAME, GLASS, MORTAR, SASHES, SLATE } from './kit/mccorkell-house-pieces.ts';
import { porch } from './kit/mccorkell-house-porch.ts';
import { roofs } from './kit/mccorkell-house-roofs.ts';
import { walls } from './kit/mccorkell-house-walls.ts';
import { west } from './kit/mccorkell-house-west.ts';

const parts = [...walls(), ...porch(), ...west(), ...roofs(), ...grounds()];

export default {
  osm: 'w15401943',
  name: 'McCorkell House',
  style: 'blank', wall: BRICK, roof: SLATE, trim: FRAME, glass: GLASS, surface: 'brick', mortar: MORTAR,
  wallColours: [{ parts: PADS.map(([a, b]) => ab(a, b)), colour: '#8f8c84', minLength: 0.05 }],
  doors: [{ wall: ab(GABLE.wall, 4.92), width: 0.95, height: 2.1, shape: 'rect' }, { wall: ab(NW.a0, BACK.b), width: 1, height: 2.1, shape: 'rect' }, { wall: ab(SOUTH.a0, WPORCH.door), width: 1, height: 2.1, shape: 'rect' }],
  roofParts: [...parts, ...SASHES.parts()],
} satisfies BuildingProfile;
