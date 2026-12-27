import type { BuildingProfile } from '../appearance/profile.ts';
import { GLASS, houseKit, nearOnly, range } from './kit/baldwin-north-pieces.ts';
import { houseNumber } from './kit/baldwin-south-pieces.ts';
import { H33H as H, NO_33H } from './kit/henry-east-plan.ts';

const BRICK = '#864a3c', SEAM = '#733e32', RENDER = '#8d857a', WHITE = '#bcbbb5', TIMBER = '#54483d', TILES = '#55575b';
const K = houseKit(NO_33H, { brick: BRICK, mortar: SEAM, frame: WHITE, sill: '#8f867a' }), { a0, a1, b0, b1, step, eave, ridge, low } = H, c = (a0 + a1) / 2;
const front = K.lift(K.front(a0, a1, b1), 0.06), back = K.lift(K.back(a0, a1, b0), 0.06), attic = K.lift(K.back(a0, a1, step), 0.03), south = K.lift(K.east(a1, b0, b1), 0.01);
K.sash(front, a0 + 2.55, a0 + 3.25, 1.1, 2.6); K.sash(front, a0 + 0.6, a0 + 1.4, 4.0, 5.5); K.sash(front, a0 + 2.3, a0 + 3.1, 4.0, 5.5); K.sash(front, c - 0.4, c + 0.4, 7.0, 8.2);
K.sash(back, a0 + 0.65, a0 + 1.65, 3.95, 5.55, { lights: 2 }); K.sash(back, a0 + 0.6, a0 + 1.9, 0.5, 2.5, { lights: 2, rail: 0 }); K.sash(back, a0 + 2.4, a0 + 3.1, 1.0, 2.4); K.sash(attic, a0 + 2.3, a0 + 3.1, 7.2, 8.3); for (const b of [-9.6, -13.2, -18.6]) K.sash(south, b - 0.4, b + 0.4, 4.0, 5.5);

export default {
  osm: NO_33H.osm, name: '33 1/2 Henry Street', style: 'blank', wall: RENDER, roof: TILES, trim: WHITE, glass: GLASS, surface: 'stucco', mortar: '#7e766b',
  doors: [{ wall: K.ab(53.75, b1), width: 0.95, height: 2.3, shape: 'rect' }],
  roofParts: [
    K.course([[a0, b1], [a1, b1]], 0, eave - 0.05, 0.06, BRICK, 'brick', SEAM), K.course([[a1, b0], [a0, b0]], 0, low - 0.05, 0.06, BRICK, 'brick', SEAM), K.course([[a1, b0], [a0, b0]], 2.75, 3.5, 0.09, '#9a8d7c', 'rough-stone', '#857969'), K.course([[a1, step], [a0, step]], low, eave - 0.05, 0.03, '#a8a59c', 'siding', '#98958c'),
    ...K.pitched('b', c, a0 - 0.16, a1 + 0.16, step - 0.2, b1 + 0.22, ridge, eave + 0.02, TILES, '#47494d', { thick: 0.12 }), ...([[b1, -1, BRICK], [step, 1, '#a8a59c']] as const).map(([b, k, colour]) => K.hull(colour, ...[b, b + k * 0.15].flatMap((v) => [[a0, v, eave - 0.05], [a1, v, eave - 0.05], [c, v, ridge - 0.12]] as const))),
    ...K.arched(back, a0 + 2.75, 3.95, 0.62, 1.65, { ring: '#6f3b30', frame: WHITE }), ...K.door(front, 53.28, 54.22, 0.12, 2.45, { frame: WHITE, leaf: '#3c4a4f', light: 0.35 }), K.slab(53.05, b1, 54.45, b1 + 0.75, 0, 0.12, '#918d85'), K.slab(53.1, b1, 54.4, b1 + 0.7, 2.6, 2.7, TIMBER), ...houseNumber(front.F, front.s(54.55), 1.75, 0.13, '33', '#26282a', 0.03), ...K.door(attic, a0 + 0.7, a0 + 1.6, low + 0.05, low + 2.05, { frame: WHITE, leaf: '#a9a8a2', panes: [[0.1, 0.1, 0.9, 0.92]] }),
    K.slab(a0 + 0.05, b0 + 0.05, a1 - 0.05, step - 0.02, low - 0.02, low + 0.06, '#7f6d58'), ...K.fence([[a0 + 0.08, step - 0.1, low + 0.05], [a0 + 0.08, b0 + 0.08, low + 0.05], [a1 - 0.08, b0 + 0.08, low + 0.05], [a1 - 0.08, step - 0.1, low + 0.05]], 1.05, TIMBER, { pitch: 0.13, width: 0.045, thick: 0.05 }),
    ...[a0 + 0.3, a1 - 0.3].flatMap((a) => [...[b0 + 1.2, b0 + 4.2].map((b) => K.slab(a - 0.06, b - 0.06, a + 0.06, b + 0.06, low, low + 2.25, TIMBER)), K.slab(a - 0.05, b0 + 0.9, a + 0.05, b0 + 4.5, low + 2.25, low + 2.4, TIMBER)]), ...nearOnly(range(8).map((i) => K.slab(a0 + 0.05, b0 + 1.0 + i * 0.47, a1 - 0.05, b0 + 1.06 + i * 0.47, low + 2.4, low + 2.5, TIMBER))),
    ...K.stack(a0 + 0.4, -10.2, 0.5, 0.6, 8.6, 10.7, '#84503f', '#714334', '#6b463a', 1), ...K.joinery(),
  ],
} satisfies BuildingProfile;
