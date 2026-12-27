import type { BuildingProfile } from '../appearance/profile.ts';
import { column, pier } from './kit/baldwin-north-end.ts';
import { GLASS, type P3, shrub } from './kit/baldwin-north-pieces.ts';
import { dustbin } from './kit/baldwin-south-pieces.ts';
import { canopy } from './kit/cecil-south-row.ts';
import { henryHouse, type HenryLook } from './kit/henry-west-bays.ts';
import { firstCrest, firstDormer } from './kit/henry-west-first.ts';
import { H76 as H, NO_76, WING_76 as W } from './kit/henry-west-plan.ts';

const PAINT = '#a7a29d', SEAM = '#97918c', WOOD = '#c3c1b9', GREEN = '#3f6a50', PALE = '#aaa79c', FLOOR = '#7f7a70', RED = '#5b3c33', STACK = '#86604f';
const look: HenryLook = { brick: PAINT, mortar: SEAM, relief: '#99938e', kind: 'painted-brick', trim: WOOD, gutter: GREEN, tiles: '#55575a', line: '#45474a', frame: WOOD, sill: '#a19c95', base: '#8e8984' };
const h = henryHouse(NO_76, H, look), { K, X, H: hull, slab, S } = h, c = h.c, deep = 2.85;
const high = [5.12, 7.28, 6.86] as const, low = [1.5, 3.68, 3.26] as const, trim = { frame: WOOD };

const porch = () => [
  ...canopy(K, X(0.02), X(3.15), H.wall, 6.85, 3.98, 4.28, WOOD, GREEN, '#6d706d'), ...[0.42, 2.75].flatMap((d) => [...pier(h.T, d, 6.62, 0.44, 1.9, STACK, '#765443', '#a19c95'), ...column(h.T, d, 6.62, 1.9, 4.0, 0.16, '#b9b5aa')]),
  ...h.steps(0.75, 2.4, deep, 5, 0.28, FLOOR, '#8e897e'), slab(0.12, H.wall, 0.8, H.wall + deep, 0, H.floor, FLOOR), slab(2.35, H.wall, 3.0, H.wall + deep, 0, H.floor, FLOOR), ...[0.7, 2.46].flatMap((d) => h.banister(d, deep, 5, 0.28, PALE, { pitch: 0.13, width: 0.045, from: H.wall + deep - 0.1 })),
  ...K.fence([[X(3.0), 6.5, 0.3], [X(5.6), 6.5, 0.3]], 1.0, '#8d8b84', { pitch: 0.09, width: 0.05 }),
];
const back = () => {
  const y = W.ridge, e = W.eave, m = (y - e) / W.end, P = W.porch;
  h.rear(W.b, [[1.1, 4.6, 6.2], [3.0, 4.6, 6.2], [1.2, 7.2, 8.3, 0.7], [1.0, 1.4, 2.4]]); h.side(W.end, [[-10.6, 4.6, 6.3], [-7.2, 4.6, 6.3], [-9, 1.6, 3.2]]); h.side(H.end, [[-1.5, 4.9, 6.6], [1.6, 1.6, 3.4]]);
  return [
    ...h.slopeOf([[0, W.b - 0.2, y], [0, -2.0, y], [W.end + 0.22, -3.9, e - 0.22 * m], [W.end + 0.22, W.b - 0.2, e - 0.22 * m]], look.tiles, look.line), hull('#b0aca4', ...[W.b + 0.02, W.b + 0.25].flatMap((b): P3[] => [[0, b, e - 0.15], [W.end, b, e - 0.15], [W.end, b, e - 0.05], [0, b, y - 0.12]])),
    h.coat(0, W.b, W.end, -4.2, 0, e - 0.1, '#b0aca4', 'stucco', '#a5a199'), K.gutter(X(W.end + 0.2) - 0.02, X(W.end + 0.2) + 0.02, W.b, e, GREEN),
    ...h.slopeOf([[P.d0, P.b - 0.15, P.top], [P.d1, P.b - 0.15, P.top], [P.d1, W.b, P.top + 0.75], [P.d0, W.b, P.top + 0.75]], '#5e7b76', '#526d69', 0.08), ...[P.d0 + 0.1, (P.d0 + P.d1) / 2, P.d1 - 0.1].map((d) => slab(d - 0.05, P.b, d + 0.05, P.b + 0.1, 0, P.top, WOOD)), slab(P.d0, P.b + 0.02, P.d1, P.b + 0.1, P.top - 0.18, P.top - 0.02, WOOD), slab(P.d0, P.b, P.d1, W.b, 0, 0.16, '#9a968c'),
    ...K.door(K.lift(h.backOf(0, W.end, W.b), 0.09), X(2.2), X(3.1), 0.16, 2.25, { frame: WOOD, leaf: '#6d6e6a' }),
  ];
};

export default {
  osm: NO_76.osm, name: '76 Henry Street', style: 'blank', wall: PAINT, roof: look.tiles, trim: WOOD, glass: GLASS, surface: 'painted-brick', mortar: SEAM,
  doors: [{ wall: h.doorAt(1.0), width: 1.1, height: 3.9, shape: 'rect' }],
  roofParts: [
    ...h.walls([[4.2, 4.28], [4.55, 4.62], [7.6, 7.68]]), ...h.pane(h.mid, X(c - 0.44), X(c + 0.44), high, trim), ...h.pane(h.mid, X(c - 0.44), X(c + 0.44), low, { stained: true }), ...[h.near, h.far].flatMap((F) => [...h.slant(F, 0.6, high), ...h.slant(F, 0.6, low, { stained: true })]), ...h.pane(h.entry, X(0.45), X(1.27), [5.12, 7.1, 6.75]), ...h.bricks(h.mid, X(c - 0.6), X(c + 0.6), 4.68, 4.95),
    ...h.roof({ deep: 0.34 }), ...K.barge(X(c) - H.gable.half - 0.06, X(c) + H.gable.half + 0.06, H.gable.foot + 0.06, [X(c), H.gable.y + 0.08], h.edge + 0.07, GREEN, 0.11), ...firstCrest(h, WOOD, '#7d7b76'), ...h.pane(h.attic, X(c - 0.42), X(c + 0.42), [8.45, 9.98]),
    ...firstDormer(h, { face: WOOD, side: '#8b8984', trim: WOOD, edge: GREEN, frame: '#4b4a48', tiles: look.tiles, line: look.line }), ...K.stack(X(H.end - 0.3), -0.6, 0.6, 0.95, 9.6, 12.2, STACK, '#765443', '#7d6a60', 2),
    ...h.door(0.45, 1.6, 3.7, RED, { frame: '#6a4a3e', panes: [[0.2, 0.45, 0.8, 0.9]], light: 0.5 }), ...porch(), ...back(), ...K.pipe(h.entry, X(1.75), 0.3, 7.9, GREEN, 0.2),
    K.paving(X(0.85), 6.6, X(2.3), 11.85, '#8f8b83'), ...shrub(K, X(0.1), 8.4, 0.75, 0.9, 761), ...shrub(K, X(0.0), 9.8, 0.7, 0.8, 762), ...[4.2, 4.9].flatMap((d) => dustbin(K, X(d), 7.3, '#26282a')),
    ...K.joinery(),
  ],
} satisfies BuildingProfile;
