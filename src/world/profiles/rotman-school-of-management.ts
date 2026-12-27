import type { BuildingProfile } from '../appearance/profile.ts';
import { eastAndSouth } from './kit/rotman-school-of-management-court.ts';
import { northRange } from './kit/rotman-school-of-management-north.ts';
import { BRICK, FRAME, GLASS, MORTAR, ROOF } from './kit/rotman-school-of-management-pieces.ts';
import { ab, DOORS, endOf, PORCH } from './kit/rotman-school-of-management-plan.ts';
import { streetFront } from './kit/rotman-school-of-management-street.ts';

export default {
  osm: 'w12000960',
  name: 'Rotman School of Management',
  wall: BRICK, roof: ROOF, trim: FRAME, glass: GLASS,
  surface: 'brick', mortar: MORTAR, style: 'blank',
  doors: [
    { wall: ab(PORCH.doors, 11.56), width: 1.7, height: 2.3, shape: 'rect' },
    { wall: ab(endOf(-19.37) + DOORS.back, -19.37), width: 1.55, height: 2.15, shape: 'rect' }, { wall: ab(endOf(-17.47) + DOORS.back, -17.47), width: 1.55, height: 2.15, shape: 'rect' },
  ],
  roofParts: [...northRange(), ...streetFront(), ...eastAndSouth()],
} satisfies BuildingProfile;
