import type { BuildingProfile, RoofPart } from '../appearance/profile.ts';
import { CONCRETE, shrub } from './kit/baldwin-north-pieces.ts';
import { dustbin } from './kit/baldwin-south-pieces.ts';
import { flightOfPair, greenHalf } from './kit/spadina-willcocks-gables.ts';
import { NO_574, T574 as T } from './kit/spadina-willcocks-plan.ts';

const h = greenHalf(NO_574, 1), { K } = h;
const own = (): RoofPart[] => [
  ...K.pipe(K.front(-0.5, 0.5, T.front + 0.55), T.party, 7.9, 10.1, '#a9a79e'), ...K.pipe(K.front(-0.5, 0.5, T.front), T.party, T.floor, 7.5, '#a9a79e'), K.paving(0.2, 3.1, 1.3, 7.95, CONCRETE), K.bed(5.4, 2.05), ...shrub(K, 5.4, 2.0, 0.6, 0.9, 5741), ...[4.95, 5.6].flatMap((a) => dustbin(K, a, 0.4, '#26324a')),
];

export default {
  osm: NO_574.osm, name: '574 Spadina Avenue', ...h.look,
  doors: [{ wall: K.ab(h.X(1.52), T.front), width: 0.95, height: 3.3, shape: 'rect' }],
  roofParts: [...h.parts(), ...flightOfPair(h), ...own(), ...h.joinery()],
} satisfies BuildingProfile;
