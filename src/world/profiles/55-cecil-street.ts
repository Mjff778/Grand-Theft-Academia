import type { BuildingProfile } from '../appearance/profile.ts';
import { CONCRETE, GLASS, shrub } from './kit/baldwin-north-pieces.ts';
import { dustbin, wireFence } from './kit/baldwin-south-pieces.ts';
import { pairHouse } from './kit/cecil-south-bays.ts';
import { H55 as H, NO_55 } from './kit/cecil-south-plan.ts';
import { GREEN, PIER, PIER_SEAM, RED_PAIR } from './kit/cecil-south-look.ts';

const TILES = '#55625a', LINE = '#454f49', BOX = '#988d7c';
const h = pairHouse(NO_55, H, { ...RED_PAIR, tiles: TILES, line: LINE, edge: GREEN }), { K, X, slab } = h;

export default {
  osm: NO_55.osm, name: '55 Cecil Street',
  style: 'blank', wall: RED_PAIR.brick, roof: TILES, trim: RED_PAIR.trim, glass: GLASS, surface: 'brick', mortar: RED_PAIR.mortar,
  doors: [{ wall: h.doorAt, width: 1.0, height: 3.8, shape: 'rect' }],
  roofParts: [
    ...h.front(), ...h.crest(), ...h.roof(), ...h.dormer({ d0: 0, d1: 1.0, w0: 0.2, w1: 0.78, y0: 9.0, y1: 10.85, b: -1.9, face: RED_PAIR.trim, side: '#8d8f8e', lid: GREEN, over: 0.28 }), ...h.rear({ shed: '#8f8b80', roof: '#6d6f70', rim: '#9d9a90' }),
    ...h.porch({ tiles: '#475c50', line: '#3a4b42', brace: GREEN, floor: '#8b8982', pier: [PIER, PIER_SEAM, 2.1], skirt: '#7d7b74' }), ...h.door(GREEN), ...h.steps(0.78, 2.27, 5, 0.29, CONCRETE), ...h.banister(0.71, 5, 0.29, GREEN), ...h.banister(2.33, 5, 0.29, GREEN), ...K.fence([[X(0.03), 0.9, H.floor], [X(0.71), 0.9, H.floor]], 0.9, GREEN, { pitch: 0.3 }), slab(-0.04, -1.05, 0.04, 0.85, H.floor, H.floor + 1.0, GREEN),
    K.paving(10.5, 2.3, 12.1, 7.55, CONCRETE), slab(-0.85, 2.6, 0.5, 3.6, 0, 1.15, BOX), slab(-0.92, 2.54, 0.57, 3.68, 1.15, 1.22, '#857a6a'), K.bed(15.1, 5.1), ...shrub(K, 15.1, 5.0, 0.7, 0.9, 551), ...dustbin(K, 14.6, 1.4, '#2b2f31'), ...wireFence(K, [[12.15, 7.55], [16.0, 7.55]], 0.95), ...wireFence(K, [[8.85, 7.55], [10.45, 7.55]], 0.95), ...wireFence(K, [[16.0, 7.55], [16.0, 0.6]], 0.95),
    ...K.joinery(),
  ],
} satisfies BuildingProfile;
