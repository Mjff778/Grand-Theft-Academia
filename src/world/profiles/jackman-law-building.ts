import type { BuildingProfile } from '../appearance/profile.ts';
import { base } from './kit/jackman-law-building-base.ts';
import { box } from './kit/jackman-law-building-fins.ts';
import { grounds } from './kit/jackman-law-building-ground.ts';
import { CRESCENT, fore, LANDING, local, west, type XZ } from './kit/jackman-law-building-plan.ts';
import { roof } from './kit/jackman-law-building-roof.ts';
import { MORTAR, PANEL, STONE } from './kit/jackman-law-building-walls.ts';

const p = (q: XZ) => local(CRESCENT, q);

export default {
  osm: 'w676618964',
  name: 'Jackman Law Building',
  style: 'blank', wall: STONE, roof: '#a3a29c', trim: '#33373b', glass: '#39434d',
  surface: 'rough-stone', mortar: MORTAR,
  wallColours: [
    { parts: [p(west(45, 2)), p([134, -343]), p([134, -347]), p([150, -345.6]), p(west(33, 1.5))], minLength: 0.1, colour: PANEL },
  ],
  doors: [
    { wall: p(fore(LANDING.door, 0.6)), width: 1.8, height: 2.4, shape: 'rect' },
    { wall: p(west(31.3, 1.7)), width: 1.8, height: 2.4, shape: 'rect' },
    { wall: p([129.4, -345.4]), width: 1.9, height: 2.4, shape: 'rect' },
  ],
  roofParts: [...box(), ...base(), ...roof(), ...grounds()],
} satisfies BuildingProfile;
