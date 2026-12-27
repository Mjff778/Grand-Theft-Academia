import type { BuildingProfile } from '../appearance/profile.ts';
import { pavilion } from './kit/jackman-law-building-pavilion.ts';
import { LIB, local, PAVILION, PLANT, type XZ } from './kit/jackman-law-building-plan.ts';
import { PANEL, PANEL_DARK } from './kit/jackman-law-building-walls.ts';

const p = (q: XZ) => local(PAVILION, q);

export default {
  osm: 'w12000627',
  name: 'Bora Laskin Law Library',
  style: 'blank', wall: PANEL, roof: '#a3a29c', trim: '#33373b', glass: '#39434d',
  wallColours: [{ walls: [p([115.1, -304]), p([120.5, -314.2])], colour: PANEL_DARK }, { parts: [p([(PLANT[0]![0] + PLANT[2]![0]) / 2, (PLANT[0]![1] + PLANT[2]![1]) / 2])], colour: '#9b9d9a' }],
  doors: [
    { wall: p([LIB.sw[0] + 8.3, LIB.sw[1] - 2.7]), width: 1.2, height: 2.4, shape: 'rect' },
  ],
  roofParts: pavilion(),
} satisfies BuildingProfile;
