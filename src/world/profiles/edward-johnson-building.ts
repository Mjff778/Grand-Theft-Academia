import type { BuildingProfile } from '../appearance/profile.ts';
import { banner, brickBox, doors, frame, gap, glass, roofs, signs, tower } from './kit/edward-johnson-building-walls.ts';
import { beds, footbridge, lawn, lawnPavilion, ramp, signsAndRacks, steps, terrace, towerFoot } from './kit/edward-johnson-building-ground.ts';
import { at, CORE, DOOR, PAVILION } from './kit/edward-johnson-building-plan.ts';
import { ALU, BRICK, FELT, GLASS, MORTAR } from './kit/edward-johnson-building-pieces.ts';

export default {
  osm: 'w12000624',
  name: 'Edward Johnson Building',
  wall: BRICK,
  roof: FELT,
  trim: ALU,
  glass: GLASS,
  style: 'blank',
  surface: 'brick',
  mortar: MORTAR,
  doors: [
    { wall: at(CORE.e, DOOR), width: 1.6, height: 1.6, shape: 'rect' }, { wall: at(-CORE.e, DOOR), width: 1.6, height: 1.6, shape: 'rect' }, { wall: at(3.78, PAVILION.s), width: 0.8, height: 1.4, shape: 'rect' },
  ],
  roofParts: [
    ...frame(), ...glass(), ...doors(), ...signs(), ...banner(), ...brickBox(), ...tower(), ...roofs(), ...gap(),
    ...steps(), ...ramp(), ...beds(), ...signsAndRacks(), ...footbridge(), ...lawnPavilion(), ...terrace(), ...lawn(), ...towerFoot(),
  ],
} satisfies BuildingProfile;
