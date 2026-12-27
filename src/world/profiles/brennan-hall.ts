import type { BuildingProfile } from '../appearance/profile.ts';
import { garden } from './kit/brennan-hall-garden.ts';
import { gothic } from './kit/brennan-hall-gothic.ts';
import { modern } from './kit/brennan-hall-modern.ts';
import { ARM, BAND, BAY, DOOR, EAST, exact, TOWER, turn } from './kit/brennan-hall-plan.ts';
import { roofs } from './kit/brennan-hall-roofs.ts';
import { CONCRETE, FRAME, GLASS, JOINT, Masonry, ROOFING, WALL } from './kit/brennan-hall-stone.ts';

const stone = new Masonry();
const drawn = [...gothic(stone), ...roofs(stone), ...modern(stone), ...garden()];
export default {
  osm: 'w15401954',
  name: 'Brennan Hall',
  wall: WALL, surface: 'stone', mortar: JOINT,
  roof: ROOFING, trim: FRAME, glass: GLASS, style: 'blank',
  wallColours: [{ parts: [turn(-16, -8), turn(-16, -20), turn(-25, -12), turn(-5.6, -21), turn(5, -26), turn(-10, 4), turn(-4, -18.87), [-15, 4], [-15, 10]].map(([u, v]) => exact(u!, v!)), minLength: 0.3, colour: CONCRETE }],
  doors: [
    { wall: exact(DOOR.u, BAY.f), width: 1.5, height: 2.1, shape: 'rect' }, { wall: exact(TOWER.e, EAST.v), width: 1.9, height: 2.1, shape: 'rect' },
    { wall: exact(...turn(ARM.notch - 1, BAND.glass)), width: 1.7, height: 2, shape: 'rect' }, { wall: exact(...turn(-21.35, BAND.glass)), width: 1.9, height: 2, shape: 'rect' },
  ].map((d) => ({ ...d, shape: 'rect' as const })),
  roofParts: [...drawn, ...stone.parts()],
} satisfies BuildingProfile;
