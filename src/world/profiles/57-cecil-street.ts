import type { BuildingProfile } from '../appearance/profile.ts';
import { CONCRETE, GLASS, shrub } from './kit/baldwin-north-pieces.ts';
import { wireFence } from './kit/baldwin-south-pieces.ts';
import { pairHouse } from './kit/cecil-south-bays.ts';
import { H57 as H, NO_57 } from './kit/cecil-south-plan.ts';
import { GREEN, RED_PAIR } from './kit/cecil-south-look.ts';

const TILES = '#5a5c60', LINE = '#494b4f', DECK = '#948a7a';
const h = pairHouse(NO_57, H, { ...RED_PAIR, tiles: TILES, line: LINE, edge: GREEN }), { K, X } = h;

export default {
  osm: NO_57.osm, name: '57 Cecil Street',
  style: 'blank', wall: RED_PAIR.brick, roof: TILES, trim: RED_PAIR.trim, glass: GLASS, surface: 'brick', mortar: RED_PAIR.mortar,
  doors: [{ wall: h.doorAt, width: 1.0, height: 3.8, shape: 'rect' }],
  roofParts: [
    ...h.front(), ...h.crest(), ...h.roof(), ...h.dormer({ d0: 0, d1: 1.0, w0: 0.2, w1: 0.78, y0: 9.0, y1: 10.85, b: -1.9, face: RED_PAIR.trim, side: '#7e8080', lid: '#55575a', over: 0.28 }), ...h.rear({ shed: '#99958a', roof: '#66686a', rim: '#8f8c84', stack: [5.55, -4.3, 13.0] }),
    ...h.porch({ tiles: '#4d4f53', line: '#3e4044', brace: GREEN, floor: DECK, skirt: '#857c6d' }), ...h.door(GREEN), ...h.steps(0.78, 2.3, 5, 0.29, DECK, '#a29887'), ...h.banister(0.72, 5, 0.29, '#a59a87'), ...h.banister(2.36, 5, 0.29, '#a59a87'), ...K.fence([[X(0.03), 0.9, H.floor], [X(0.72), 0.9, H.floor]], 0.85, RED_PAIR.trim, { pitch: 0.12, width: 0.05 }), ...h.spout(0.08, 5.2),
    K.paving(20.1, 2.3, 21.7, 4.3, CONCRETE), K.bed(17.4, 4.9), ...shrub(K, 17.4, 4.8, 0.7, 0.9, 571, ['#5b6338', '#6a7244', '#484f2d']), ...wireFence(K, [[16.3, 7.5], [19.5, 7.5]], 0.95),
    ...K.joinery(),
  ],
} satisfies BuildingProfile;
