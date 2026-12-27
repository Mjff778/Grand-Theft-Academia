import type { BuildingProfile } from '../appearance/profile.ts';
import { ground } from './kit/health-sciences-building-ground.ts';
import { at, DARK, FRAME, LEN, PANES, PORTAL, ROOFING, STONE, WIDE } from './kit/health-sciences-building-plan.ts';
import { roofs } from './kit/health-sciences-building-roof.ts';
import { walls } from './kit/health-sciences-building-walls.ts';

export default {
  osm: 'w23436801',
  name: 'Health Sciences Building',
  wall: STONE, roof: ROOFING, trim: FRAME, glass: PANES[0],
  style: 'blank',
  wallColours: [
    { parts: [at(1.2, 10)], minLength: 0.5, colour: DARK },
    { parts: [at(10, WIDE / 2)], minLength: 0.5, colour: '#a9ad9f' },
    { parts: [at(LEN / 2, WIDE / 2)], minLength: 0.5, colour: '#33393b' },
  ],
  doors: [{ wall: at((PORTAL.s0 + PORTAL.s1) / 2, PORTAL.deep), width: 2.4, height: 2.6, shape: 'rect' }],
  roofParts: [...walls(), ...ground(), ...roofs()],
} satisfies BuildingProfile;
