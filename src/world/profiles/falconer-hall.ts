import type { BuildingProfile } from '../appearance/profile.ts';
import { ab, BACK_PAD, FENCES, HEDGES, PORCH, SIGNS, TREADS, WING, type AB } from './kit/falconer-hall-plan.ts';
import { BRICK, CONCRETE, DARK, FRONT, GLASS, MORTAR, SASH, SASHES, SLATE, STONE } from './kit/falconer-hall-pieces.ts';
import { grounds } from './kit/falconer-hall-ground.ts';
import { roofs } from './kit/falconer-hall-roofs.ts';
import { FRONT_FACES, STONE_FACES, walls } from './kit/falconer-hall-walls.ts';

const parts = [...walls(), ...roofs(), ...grounds()], middle = ([p, q]: readonly [AB, AB]): AB => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];

export default {
  osm: 'w12000657',
  name: 'Falconer Hall',
  style: 'blank', wall: BRICK, roof: SLATE, trim: SASH, glass: GLASS, surface: 'brick', mortar: MORTAR,
  wallColours: [
    { walls: STONE_FACES.map((p) => ab(...p)), minLength: 0.4, colour: STONE }, { walls: FRONT_FACES.map((p) => ab(...p)), minLength: 0.4, colour: FRONT.tone.stone },
    { parts: [...FENCES.map((f) => ab(...middle(f))), ab(-17.55, -6.3), ab(-17.55, 7.15)], colour: '#66733f', minLength: 0.05 },
    { parts: TREADS.map((t) => ab(t.a - 0.2, PORCH.b)), colour: '#a9a49a', minLength: 0.05 },
    { parts: [ab(-13.8, -13.95), ...HEDGES.map((h) => ab(...middle([h.from, h.to]))), ...SIGNS.map((s) => ab(...s.at))], colour: CONCRETE, minLength: 0.05 },
  ],
  doors: [
    { wall: ab(PORCH.door, PORCH.b), width: 0.95, height: 2.0, shape: 'rect' }, { wall: ab(WING.a0, (BACK_PAD.b0 + BACK_PAD.b1) / 2), width: 0.9, height: 2.0, shape: 'rect' }, { wall: ab(10.6, 13.9), width: 1.2, height: 2.4, shape: 'rect' },
  ],
  roofParts: [...parts, ...SASHES.parts(), ...FRONT.parts(), ...DARK.parts()],
} satisfies BuildingProfile;
