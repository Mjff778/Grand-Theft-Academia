import type { BuildingProfile } from '../appearance/profile.ts';
import { CONCRETE, GLASS, shrub } from './kit/baldwin-north-pieces.ts';
import { GALVANIZED, wireFence } from './kit/baldwin-south-pieces.ts';
import { pairHouse } from './kit/cecil-south-bays.ts';
import { H53 as H, NO_53 } from './kit/cecil-south-plan.ts';
import { GREEN, PIER, PIER_SEAM, RED_PAIR } from './kit/cecil-south-look.ts';

const h = pairHouse(NO_53, H, { ...RED_PAIR, tiles: '#4c6154', line: '#3d5045', edge: GREEN }), { K, X, slab } = h;

export default {
  osm: NO_53.osm, name: '53 Cecil Street',
  style: 'blank', wall: RED_PAIR.brick, roof: '#4c6154', trim: RED_PAIR.trim, glass: GLASS, surface: 'brick', mortar: RED_PAIR.mortar,
  doors: [{ wall: h.doorAt, width: 1.0, height: 3.8, shape: 'rect' }],
  roofParts: [
    ...h.front(), ...h.crest(), ...h.roof(), ...h.dormer({ d0: 0, d1: 1.0, w0: 0.2, w1: 0.78, y0: 9.0, y1: 10.85, b: -1.9, face: RED_PAIR.trim, side: '#8d8f8e', lid: GREEN, over: 0.28 }), ...h.rear({ shed: '#a5a6a2', roof: '#6d6f70', rim: '#b3b4b0' }),
    ...h.porch({ tiles: '#50655a', line: '#42554b', brace: GREEN, floor: '#8b8982', pier: [PIER, PIER_SEAM, 2.1], skirt: '#7d7b74' }), ...h.door(GREEN), ...h.steps(0.97, 2.27, 5, 0.29, CONCRETE), ...h.banister(0.9, 5, 0.29, GREEN), ...h.banister(2.33, 5, 0.29, GREEN), ...K.fence([[X(0.03), 0.9, H.floor], [X(0.9), 0.9, H.floor]], 0.9, GREEN, { pitch: 0.3 }), ...h.spout(0.08, 5.2),
    K.paving(7.4, 2.3, 8.8, 7.55, CONCRETE), K.bed(4.1, 5.1), ...shrub(K, 4.1, 5.0, 1.0, 1.5, 531, ['#4a5232', '#59613c', '#3b4228']), ...wireFence(K, [[2.6, 7.55], [7.35, 7.55]], 0.95), ...wireFence(K, [[2.6, 7.55], [2.6, 0.5]], 0.95, GALVANIZED), slab(3.4, -0.6, 4.6, 0, 0, 0.02, CONCRETE),
    ...K.joinery(),
  ],
} satisfies BuildingProfile;
