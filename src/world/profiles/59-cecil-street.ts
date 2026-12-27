import type { BuildingProfile } from '../appearance/profile.ts';
import { CONCRETE, GLASS, range, shrub } from './kit/baldwin-north-pieces.ts';
import { wing } from './kit/baldwin-north-end.ts';
import { pairHouse } from './kit/cecil-south-bays.ts';
import { H59 as H, NO_59 } from './kit/cecil-south-plan.ts';
import { GREEN, RED_PAIR } from './kit/cecil-south-look.ts';

const TILES = '#5e5f62', LINE = '#4c4d50', HEDGE: [string, string, string] = ['#4b4a35', '#5a5840', '#3d3d2b'];
const h = pairHouse(NO_59, H, { ...RED_PAIR, tiles: TILES, line: LINE, edge: GREEN }), { K, X } = h;

export default {
  osm: NO_59.osm, name: '59 Cecil Street',
  style: 'blank', wall: RED_PAIR.brick, roof: TILES, trim: RED_PAIR.trim, glass: GLASS, surface: 'brick', mortar: RED_PAIR.mortar,
  doors: [{ wall: h.doorAt, width: 1.0, height: 3.8, shape: 'rect' }],
  roofParts: [
    ...h.front(), ...h.crest(), ...h.roof(), ...h.dormer({ d0: 0, d1: 1.0, w0: 0.2, w1: 0.78, y0: 9.0, y1: 10.85, b: -1.9, face: RED_PAIR.trim, side: '#7e8080', lid: '#55575a', over: 0.28 }), ...h.rear({ shed: '#a19c90', roof: '#66686a', rim: '#8f8c84', stack: [5.5, -4.3, 13.0] }),
    ...h.porch({ tiles: '#4d4f53', line: '#3e4044', brace: GREEN, floor: '#8b8982', skirt: '#7d7b74' }), ...h.door(GREEN), ...h.steps(0.85, 2.3, 5, 0.29, '#a5a095'), ...h.banister(0.78, 5, 0.29, RED_PAIR.trim), ...h.banister(2.36, 5, 0.29, GREEN), ...wing(h.T, 0, H.wall + 0.03, 0.82, H.floor, H.floor + 2.1, H.floor + 1.45, RED_PAIR.trim), ...K.fence([[X(0.03), 0.9, H.floor], [X(0.78), 0.9, H.floor]], 0.85, RED_PAIR.trim, { pitch: 0.12, width: 0.05 }),
    K.paving(23.2, 2.3, 24.8, 4.3, CONCRETE),
    K.slab(26.5, 3.0, 26.62, 3.12, 0, 0.9, '#5d5246'), ...shrub(K, 26.55, 3.05, 0.85, 2.3, 591, ['#52592f', '#616838', '#424826']), ...range(5).flatMap((i) => shrub(K, 24.4 + i * 0.85, 5.1, 0.62, 0.95, 592 + i, HEDGE)),
    ...K.joinery(),
  ],
} satisfies BuildingProfile;
