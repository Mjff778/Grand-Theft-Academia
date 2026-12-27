import type { BuildingProfile } from '../appearance/profile.ts';
import { GLASS, nearOnly } from './kit/baldwin-north-pieces.ts';
import { houseNumber } from './kit/baldwin-south-pieces.ts';
import { M33, NO_33 } from './kit/henry-east-plan.ts';
import { boards } from './kit/henry-east-boards.ts';
import { dentilBand, latticePorch, SLATE } from './kit/henry-east-lattice.ts';
import { buffHouse, RED, RED_SEAM } from './kit/henry-west-buff.ts';
import { flank, rear, soil, stepsBack } from './kit/henry-west-ground.ts';

const BLACK = '#2a2c2e', GREY = '#777d80', WHITE = '#c4c3be';
const h = buffHouse(NO_33, M33, { frame: BLACK, sill: GREY, trim: GREY, tiles: '#6f7a70', line: '#5f695f', gutter: '#2f2d2c', shelf: '#3a3532', shelfTop: '#46433f', post: SLATE, spindle: WHITE, floor: SLATE, step: '#81868a', worn: '#979b9d' }), { K, X } = h, B = M33.blocks;
rear(h.T, B[0]!.b, M33.end, [[1.2, 4.1, 5.7], [3.1, 4.1, 5.7]]); rear(h.T, B[1]!.b, M33.end, [[1.2, 1.0, 2.6, 1.2], [3.2, 1.1, 2.6]]); flank(h.T, M33.end, [[1.4, 4.55, 6.1], [-1.6, 1.2, 2.9]]); flank(h.T, 4.3, [[-6.4, 4.1, 5.6], [-9.6, 1.2, 2.8]], 0.1);
const COAT = { colour: '#7a4840', kind: 'siding' as const, mortar: '#6b3e37' };

export default {
  osm: NO_33.osm, name: '33 Henry Street', style: 'blank', wall: RED, roof: '#6f7a70', trim: GREY, glass: GLASS, surface: 'brick', mortar: RED_SEAM,
  doors: [{ wall: h.doorAt(0.95), width: 1.0, height: 2.8, shape: 'rect' }],
  roofParts: [
    ...h.front(), ...h.roof({ deep: 0.3 }), ...boards(h, { board: WHITE, cut: '#77716c', post: GREY }), ...dentilBand(h), ...h.shelf(), ...latticePorch(h, { posts: [0, 1.72], steps: [0.05, 2.1], back: true }), ...h.door(0.42, 1.48, BLACK, { frame: '#1f2123' }),
    ...nearOnly([[0.68, 0.74, 1.4], [0.68, 1.5, 2.36]].map(([d, y0, y1]) => K.on(h.entry, X(d!), X(d! + 0.54), y0!, y1!, 0.09, '#393b3d'))), ...houseNumber(h.entry.F, h.entry.s(X(1.98)), 1.78, 0.15, '33', '#26282a', 0.09), K.on(h.entry, X(1.86), X(2.1), 1.7, 1.99, 0.07, WHITE),
    h.H('#8d8a82', [2.8, 5.45, 0], [2.8, 6.4, 0], [5.4, 5.45, 0], [5.4, 6.4, 0], [2.8, 5.45, 0.5], [2.8, 6.4, 0.5]), ...K.fence([[X(1.95), 6.45, 0.54], [X(2.85), 6.45, 0.5], [X(5.4), 6.45, 0.1]], 0.95, BLACK, { pitch: 0.9, width: 0.05, thick: 0.05 }),
    ...stepsBack(h.T, B, -3.5, [{ deck: '#5b5f63', rim: '#a3a29c', coat: COAT }, { deck: '#6d6f70', rim: '#a3a29c', coat: COAT }]), ...K.stack(X(5.2), 0.9, 0.5, 0.6, 9.0, 11.2, '#84503f', '#714334', '#6b463a', 1), ...K.pipe(h.entry, X(5.6), 0.2, 6.85, '#2f2d2c', 0.3), K.paving(X(0.05), 6.6, X(1.75), 11.85, '#a08c76'), soil(h.T, 2.0, 6.55, 5.3, 7.35), ...K.joinery(),
  ],
} satisfies BuildingProfile;
