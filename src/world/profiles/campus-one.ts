import type { BuildingProfile } from '../appearance/profile.ts';
import { BRICK, FRAME, K, MORTAR } from './kit/campus-one-pieces.ts';
import { C1, CAMPUS_ONE } from './kit/campus-one-plan.ts';
import { podium } from './kit/campus-one-podium.ts';
import { tower } from './kit/campus-one-tower.ts';

export default {
  osm: CAMPUS_ONE.osm,
  name: 'CampusOne',
  wall: BRICK,
  surface: 'brick',
  mortar: MORTAR,
  roof: '#8e8f8b',
  trim: FRAME,
  glass: '#4a5964',
  style: 'blank',
  doors: [
    { wall: K.ab(15.5, C1.box.doors), width: 4.2, height: 2.1, shape: 'rect' }, { wall: K.ab(25.5, C1.ne.in), width: 1.9, height: 2.1, shape: 'rect' }, { wall: K.ab(4, C1.nw.in), width: 1.9, height: 2.1, shape: 'rect' },
  ],
  roofParts: [...tower(), ...podium()],
} satisfies BuildingProfile;
