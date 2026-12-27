import type { BuildingProfile } from '../appearance/profile.ts';
import { fronts } from './kit/rowell-jackman-hall-fronts.ts';
import { grounds } from './kit/rowell-jackman-hall-ground.ts';
import { BRICK, FRAME, GLASSES, GRAVEL, MORTAR, PANEL, PANES } from './kit/rowell-jackman-hall-pieces.ts';
import { ab, corner, N, SOUTH, WEST } from './kit/rowell-jackman-hall-plan.ts';
import { roofs } from './kit/rowell-jackman-hall-roof.ts';
import { walls } from './kit/rowell-jackman-hall-walls.ts';


const BUILT = [...walls(), ...fronts(), ...grounds(), ...roofs()];

export default {
  osm: 'w23436633',
  name: 'Rowell Jackman Hall',
  style: 'blank', wall: BRICK, surface: 'brick', mortar: MORTAR, roof: GRAVEL, trim: FRAME, glass: GLASSES[0],
  wallColours: [{ parts: [ab(0, -12), ab(-6.3, 0), ab(5, -12), ab(0, 20), ab(0, 0)], minLength: 0.3, colour: PANEL }],
  doors: [
    { wall: corner([0, N]), width: 1.7, height: 2.3, shape: 'rect' }, { wall: corner([0, SOUTH]), width: 1.9, height: 2, shape: 'rect' }, { wall: ab(WEST, -17.6), width: 0.95, height: 2.1, shape: 'rect' },
  ],
  roofParts: [...BUILT, { type: 'stripWindows', windows: PANES, bar: 0.06, deep: 0.12, out: 0.075, colour: FRAME }],
} satisfies BuildingProfile;
