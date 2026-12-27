import type { BuildingProfile } from '../appearance/profile.ts';
import { exact, PORCH } from './kit/elmsley-hall-plan.ts';
import { Masonry, JOINT, WALL } from './kit/elmsley-hall-stone.ts';
import { ground } from './kit/elmsley-hall-ground.ts';
import { porch, walls } from './kit/elmsley-hall-walls.ts';

const stone = new Masonry();
const drawn = walls(stone);
export default {
  osm: 'w23435125',
  name: 'Elmsley Hall',
  wall: WALL, surface: 'stone', mortar: JOINT,
  roof: '#8d877c', trim: '#dcdcd7', glass: '#2b3036', style: 'blank',
  doors: [{ wall: exact(PORCH.door, PORCH.back), width: 1.8, height: 2.1, shape: 'rect' }],
  roofParts: [...drawn, ...porch(), ...ground(), ...stone.parts()],
} satisfies BuildingProfile;
