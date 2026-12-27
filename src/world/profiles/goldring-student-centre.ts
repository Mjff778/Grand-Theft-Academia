import type { BuildingProfile } from '../appearance/profile.ts';
import { foldedHall } from './kit/goldring-student-centre-folds.ts';
import { local } from './kit/goldring-student-centre-plan.ts';
import { entranceHall, stoneBlock, terraceBox, terraces } from './kit/goldring-student-centre-stone.ts';
import { BRICK, CREAM, entranceWing, longRange, MORTAR, roofs, streetFront } from './kit/goldring-student-centre-wymilwood.ts';


export default {
  osm: 'w23436616',
  name: 'Goldring Student Centre',
  style: 'blank', wall: BRICK, roof: '#8d8c86', trim: CREAM, glass: '#46524f',
  surface: 'brick', mortar: MORTAR,
  wallColours: [
    { parts: [local([26, 5])], minLength: 0.1, colour: '#4a4f4c' },
    { parts: [local([15, 3]), local([12.5, 6]), local([17, 7.8]), local([17, -2]), local([0, -1])], minLength: 0.1, colour: '#565b57' },
  ],
  roofParts: [...stoneBlock(), ...entranceHall(), ...terraceBox(), ...terraces(), ...longRange(), ...roofs(), ...entranceWing(), ...streetFront(), ...foldedHall()],
} satisfies BuildingProfile;
