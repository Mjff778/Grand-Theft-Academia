import type { BuildingProfile } from '../appearance/profile.ts';
import { backs } from './kit/emmanuel-college-back.ts';
import { fronts } from './kit/emmanuel-college-fronts.ts';
import { ab, BACK, LOW, MAIN, SOUTH, SOUTH_PORCH, WEST, WEST_PORCH } from './kit/emmanuel-college-plan.ts';
import { GLASS, laid, LIME, MORTAR, RUBBLE } from './kit/emmanuel-college-stone.ts';
import { finely } from './kit/newman-centre-pieces.ts';

export default {
  osm: 'w204323317',
  name: 'Emmanuel College',
  style: 'blank', wall: RUBBLE, roof: '#7a756e', trim: LIME, glass: GLASS, surface: 'rough-stone', mortar: MORTAR,
  doors: [
    { wall: ab(SOUTH_PORCH.a, SOUTH.b), width: 1.4, height: 2.6, shape: 'rect' }, { wall: ab(WEST.a, WEST_PORCH.b), width: 1.4, height: 2.6, shape: 'rect' },
    { wall: ab(MAIN.a1, BACK.door.b), width: 0.9, height: 2.6, shape: 'rect' }, { wall: ab(LOW.a1, BACK.low.b), width: 1.1, height: 2.2, shape: 'rect' },
  ],
  roofParts: [...finely([...fronts(), ...backs()]), ...laid()],
} satisfies BuildingProfile;
