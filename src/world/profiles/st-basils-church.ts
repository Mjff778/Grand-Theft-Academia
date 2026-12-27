import type { BuildingProfile } from '../appearance/profile.ts';
import { finely } from './kit/newman-centre-pieces.ts';
import { beds, garage } from './kit/st-basils-church-ground.ts';
import { ab, BAY, BLOCK, PORCH, SIDE, WEST } from './kit/st-basils-church-plan.ts';
import { corner, eastAisle, northGable, rangeEnd, roof, sidePorch, westAisle } from './kit/st-basils-church-sides.ts';
import { southFront, westBay } from './kit/st-basils-church-south.ts';
import { BRICK, GLASS, MORTAR, SLATE, STONE } from './kit/st-basils-church-stone.ts';
import { porch, tower } from './kit/st-basils-church-tower.ts';

export default {
  osm: 'w15401924',
  name: "St. Basil's Church",
  style: 'blank', wall: BRICK, roof: SLATE, trim: STONE, glass: GLASS, surface: 'brick', mortar: MORTAR,
  doors: [
    { wall: ab(PORCH.door, PORCH.b), width: 1.6, height: 3, shape: 'rect' }, { wall: ab(BAY.w, WEST.b), width: 1.2, height: 3, shape: 'rect' },
    { wall: ab(SIDE.w, SIDE.c), width: 0.9, height: 2.1, shape: 'rect' }, { wall: ab(5.9, BLOCK.n), width: 0.9, height: 2.4, shape: 'rect' },
  ],
  roofParts: finely([...southFront(), ...westBay(), ...tower(), ...porch(), ...roof(), ...westAisle(), ...eastAisle(), ...northGable(), ...rangeEnd(), ...corner(), ...sidePorch(), ...garage(), ...beds()]),
} satisfies BuildingProfile;
