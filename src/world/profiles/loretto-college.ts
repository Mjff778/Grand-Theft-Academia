import type { BuildingProfile } from '../appearance/profile.ts';
import { DOOR, local, MID, PORCH, SIDE, WEST } from './kit/loretto-college-plan.ts';
import { entrance } from './kit/loretto-college-entrance.ts';
import { garden } from './kit/loretto-college-garden.ts';
import { BRICK, FRAME, MORTAR, PANES } from './kit/loretto-college-pieces.ts';
import { roofs } from './kit/loretto-college-roofs.ts';
import { walls } from './kit/loretto-college-walls.ts';

export default {
  osm: 'w23436644',
  name: 'Loretto College',
  style: 'blank', wall: BRICK, roof: '#a39c90', trim: FRAME, glass: PANES[0],
  surface: 'brick', mortar: MORTAR,
  doors: [
    { wall: local([MID, DOOR.back]), width: 1.7, height: 3.2, shape: 'rect' },
    { wall: local([32.45, PORCH.doors]), width: 1.7, height: 2, shape: 'rect' },
    { wall: local([WEST.back, (WEST.n + WEST.s) / 2]), width: 1.1, height: 2.5, shape: 'rect' },
    { wall: local([SIDE.w, -13]), width: 0.9, height: 2, shape: 'rect' },
  ],
  roofParts: [...walls(), ...entrance(), ...roofs(), ...garden()],
} satisfies BuildingProfile;
