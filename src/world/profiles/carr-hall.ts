import type { BuildingProfile } from '../appearance/profile.ts';
import { ground } from './kit/carr-hall-ground.ts';
import { Dressing, GLASS, JOINT, TRIM, WALL } from './kit/carr-hall-stone.ts';
import { DOORS, facades, walls } from './kit/carr-hall-walls.ts';

const stone = new Dressing();
const drawn = walls(stone);
export default {
  osm: 'w8810864',
  name: 'Carr Hall',
  wall: WALL, surface: 'stone', mortar: JOINT,
  roof: '#9b9a92', trim: TRIM, glass: GLASS, style: 'blank',
  facades,
  doors: [{ ...DOORS.main, shape: 'rect' }, { ...DOORS.east, shape: 'rect' }, { ...DOORS.north, shape: 'rect' }],
  roofParts: [...drawn, ...ground(), ...stone.parts()],
} satisfies BuildingProfile;
