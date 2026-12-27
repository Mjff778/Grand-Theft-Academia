import type { BuildingProfile, RoofPart } from '../appearance/profile.ts';
import { CONCRETE, shrub } from './kit/baldwin-north-pieces.ts';
import { greenHalf } from './kit/spadina-willcocks-gables.ts';
import { NO_572, T574 as T } from './kit/spadina-willcocks-plan.ts';

const h = greenHalf(NO_572, -1), { K } = h;
const own = (): RoofPart[] => [K.paving(-1.2, 3.1, 0.1, 7.95, CONCRETE), K.bed(-4.9, 2.05), ...shrub(K, -4.9, 2.0, 0.55, 0.6, 5721, ['#5f7a35', '#74893c', '#4a612b']), ...shrub(K, -2.6, 2.2, 0.4, 0.5, 5722, ['#5f7a35', '#74893c', '#4a612b'])];

export default {
  osm: NO_572.osm, name: '572 Spadina Avenue', ...h.look,
  doors: [{ wall: K.ab(h.X(1.52), T.front), width: 0.95, height: 3.3, shape: 'rect' }],
  roofParts: [...h.parts(), ...own(), ...h.joinery()],
} satisfies BuildingProfile;
