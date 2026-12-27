import type { BuildingProfile } from '../appearance/profile.ts';
import { GROUND } from './kit/sorbara-hall-ground.ts';
import { cornerOf, LOWWALL, NORTH, PAD, SIGN, SOUTH, type AB } from './kit/sorbara-hall-plan.ts';
import { ROOFS } from './kit/sorbara-hall-roofs.ts';
import { BRICK, MORTAR, SLATE, STONE } from './kit/sorbara-hall-stone.ts';
import { JOINERY, WALLS } from './kit/sorbara-hall-walls.ts';

const at = (...p: AB) => cornerOf(p), mid = (p: AB, q: AB) => at((p[0] + q[0]) / 2, (p[1] + q[1]) / 2);

export default {
  osm: 'w15401950',
  name: 'Sam Sorbara Hall',
  wall: BRICK,
  roof: SLATE,
  trim: STONE,
  glass: '#2f353a',
  style: 'blank',
  surface: 'brick',
  mortar: MORTAR,
  wallColours: [{ parts: [at((PAD.w + PAD.e) / 2, (PAD.n + PAD.s) / 2), mid(SIGN.s, SIGN.n), mid(LOWWALL.s, LOWWALL.n)], minLength: 0.2, colour: '#a19c90' }],
  doors: [
    { wall: at(SOUTH.e, SOUTH.ridge), width: 1, height: 2.3, shape: 'rect' },
    { wall: at(NORTH.e, NORTH.ridge), width: 1, height: 2.3, shape: 'rect' },
  ],
  roofParts: [...WALLS, ...JOINERY.parts(), ...ROOFS, ...GROUND],
} satisfies BuildingProfile;
