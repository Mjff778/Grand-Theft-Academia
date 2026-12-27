import type { BuildingProfile } from '../appearance/profile.ts';
import { ab, N, octagon, PORCH, SE, STAIR, type AB } from './kit/stewart-building-plan.ts';
import { BRICK, GLASS, joinery, MORTAR, STONE } from './kit/stewart-building-pieces.ts';
import { front, FRONT_LINE } from './kit/stewart-building-front.ts';
import { roofs } from './kit/stewart-building-roofs.ts';
import { eastGable, eastWall, rounds, southWalls, westGable, westWall } from './kit/stewart-building-sides.ts';
import { BOW_LINE, corner, cornice, drumTower, southTurret, westTurret } from './kit/stewart-building-turrets.ts';
import { annex, RED, yard } from './kit/stewart-building-yard.ts';

const south: AB[] = [5, 4, 3, 2, 1, 0].map((i) => octagon(SE.c, SE.flat)[i]!);
const line: AB[] = [[12.5, -9.9], ...[...BOW_LINE()].reverse(), [-8.68, N]];
const parts = [
  ...rounds(FRONT_LINE, BOW_LINE(), south), ...cornice(line), ...front(), ...corner(), ...drumTower(), ...westTurret(), ...southTurret(),
  ...eastGable(), ...eastWall(), ...southWalls(), ...westGable(), ...westWall(), ...roofs(), ...annex(), ...yard(),
];
export default {
  osm: 'w70948818',
  name: 'Stewart Building',
  wall: BRICK, roof: '#5a5b58', trim: STONE, glass: GLASS, style: 'blank', surface: 'brick', mortar: MORTAR,
  doors: [{ wall: ab(1.3, PORCH.back), width: 1.1, height: 2.05, shape: 'rect' }],
  wallColours: [{ parts: [ab(-12, 18), ab(0, 18), ab(-1, 13.6)], colour: RED, minLength: 0.3 }, { parts: [ab(0.4, STAIR.b1 + 0.6)], colour: '#968b77', minLength: 0.05 }],
  roofParts: [...parts, ...joinery()],
} satisfies BuildingProfile;
