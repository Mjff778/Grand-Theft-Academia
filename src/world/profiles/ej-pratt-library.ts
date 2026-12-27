import type { BuildingProfile } from '../appearance/profile.ts';
import { PEBBLED, STONE } from './kit/ej-pratt-library-pieces.ts';
import { at, FALL } from './kit/ej-pratt-library-plan.ts';
import { grounds } from './kit/ej-pratt-library-ground.ts';
import { ceilings, entrance, roof, stone, storeys } from './kit/ej-pratt-library-walls.ts';

export default {
  osm: 'w8111900',
  name: 'E. J. Pratt Library',
  wall: STONE,
  roof: '#a39d90',
  trim: '#2b2a28',
  glass: '#3b4a4c',
  style: 'blank',
  wallColours: [
    { parts: [at(0, 0)], colour: PEBBLED },
    { parts: [at(15.1, -17)], walls: [at(15.1, FALL.v0)], minLength: 0.5, colour: '#3f342c' },
  ],
  roofParts: [...entrance(), ...stone(), ...storeys(), ...ceilings(), ...roof(), ...grounds()],
} satisfies BuildingProfile;
