import type { BuildingProfile } from '../appearance/profile.ts';
import { GLASS, IRON, type P3, shrub } from './kit/baldwin-north-pieces.ts';
import { frieze } from './kit/baldwin-south-pieces.ts';
import { henryHouse } from './kit/henry-west-bays.ts';
import { H70 as H, NO_70, WING_70 as W } from './kit/henry-west-plan.ts';
import { SECOND, SECOND_BRICK as BRICK, SECOND_SEAM as SEAM, secondBay } from './kit/henry-west-second.ts';
import { dormer } from './kit/baldwin-north-gables.ts';
import { pickets } from './kit/spadina-willcocks-bays.ts';

const PALE = '#b7b3ab', TAN = '#a57a55', SPRUCE = '#3a4542', CLAD = '#bcbdb9';
const h = henryHouse(NO_70, H, { ...SECOND, trim: PALE, gutter: PALE, frame: PALE }), { K, X, slab } = h;

const crest = () => [0.35, 0.72, 1.09, 1.46].flatMap((x) => { const y = h.rake(x) - 0.36, r = 0.17; return [...h.cut([[x - 0.2, y + 0.36], [x + 0.18, y - 0.28], [x + 0.06, y - 0.42], [x - 0.12, y - 0.34], [x - 0.24, y - 0.05]], PALE, -0.05, 0.02), ...h.holes([[x - 0.03, y - 0.12, r * 0.38]], '#6d6259', 0.03)]; });
const canopy = () => [
  slab(0.12, H.wall, 1.72, 5.85, 3.52, 3.62, PALE), ...h.T.slopeOf([[0.05, 5.95, 3.62], [1.78, 5.95, 3.62], [1.78, H.wall, 3.86], [0.05, H.wall, 3.86]], SECOND.tiles, SECOND.line, 0.08), ...frieze(h.frontOf(0.15, 1.7, 5.78), X(0.15), X(1.7), 3.2, 3.52, PALE, { pitch: 0.11, bracket: 0.24 }),
  ...[0.17, 1.66].map((d) => h.H(PALE, ...[d - 0.04, d + 0.04].flatMap((v): P3[] => [[v, H.wall, 2.7], [v, H.wall, 3.5], [v, 5.7, 3.5], [v, 5.7, 3.38], [v, H.wall + 0.12, 2.7]]))),
];
const back = () => {
  h.rear(W.b, [[1.4, 4.2, 5.7, 1.0], [2.9, 4.2, 5.7, 1.0], [5.2, 4.2, 5.7, 1.0], [5.4, 1.2, 2.8]]); h.side(W.end, [[-8, 4.2, 5.6]], 0.09); h.side(H.end, [[-0.6, 4.4, 6.0, 0.7], [-0.4, 1.4, 3.0, 0.7]]); const D = K.lift(h.backOf(1.0, 3.6, -6.0), 0.03);
  for (const d of [1.75, 2.75]) K.sash(D, X(d - 0.4), X(d + 0.4), 7.1, 8.5, { frame: '#cfd0cc' });
  return [
    ...h.flat(0, W.b, W.end, H.back, W.top, '#b0b1ab', '#c0c1bc'), h.coat(0, W.b, W.end, H.back, 0, W.top - 0.1, CLAD, 'siding', '#a9aaa6'), ...h.flat(W.shed.d0, W.shed.b, W.shed.d1, W.b, W.shed.top, '#5a5d60', '#6f7274', 0.05),
    ...dormer(K, ...h.span(1.05, 3.45), -6.0, -1.5, 6.4, 8.7, 10.0, { side: '#8f9190', face: '#b9bab6', tiles: SECOND.tiles, line: SECOND.line, trim: '#c0c1bc', back: true }), ...h.light('front', 0.7, 1.6, 8.0, 9.0),
  ];
};

export default {
  osm: NO_70.osm, name: '70 Henry Street', style: 'blank', wall: BRICK, roof: SECOND.tiles, trim: PALE, glass: GLASS, surface: 'brick', mortar: SEAM,
  doors: [{ wall: h.doorAt(0.75), width: 0.9, height: 3.0, shape: 'rect' }],
  roofParts: [
    ...secondBay(h, PALE), ...h.roof({ deep: 0.36 }), ...crest(), ...h.pane(h.entry, X(0.44), X(1.28), [3.95, 6.35, 5.85], { rail: 0, lights: 2 }), ...canopy(), ...h.door(0.28, 1.2, 3.1, SPRUCE, { frame: PALE, panes: [], light: 0.55 }), ...back(),
    K.slab(X(H.end) - 0.1, 1.5, X(H.end) + 0.62, 2.7, 0, 9.6, TAN), h.H(TAN, [H.end - 0.1, 1.5, 9.55], [H.end - 0.1, 2.7, 9.55], [H.end + 0.62, 1.5, 9.55], [H.end + 0.62, 2.7, 9.55], [H.end - 0.05, 1.7, 10.1], [H.end - 0.05, 2.5, 10.1], [H.end + 0.45, 1.7, 10.1], [H.end + 0.45, 2.5, 10.1]), slab(H.end + 0.08, 1.98, H.end + 0.34, 2.24, 10.05, 10.75, '#8f9294'), slab(H.end + 0.03, 1.93, H.end + 0.39, 2.29, 10.75, 10.82, '#7d8082'),
    ...h.steps(0.2, 1.4, 0.5, 2, 0.32, '#8f8a81', '#9c978d'), ...K.pipe(h.entry, X(0.08), 0.3, 6.7, PALE, 0.2),
    K.paving(X(0.25), 5.6, X(1.3), 11.85, '#8d6f61'), ...pickets(K, [[X(1.5), 11.65], [X(5.6), 11.65]], 0.9, IRON), ...pickets(K, [[X(1.5), 11.65], [X(1.5), 8.0]], 0.9, IRON), ...[1.95, 2.7, 3.45, 4.2, 4.95].flatMap((d, i) => shrub(K, X(d), 11.0, 0.55, 0.95, 701 + i)), ...shrub(K, X(2.1), 9.7, 0.5, 0.9, 708), ...shrub(K, X(2.1), 8.5, 0.5, 0.9, 709), ...shrub(K, X(3.6), 6.7, 0.6, 0.8, 710), ...shrub(K, X(4.8), 6.8, 0.6, 0.7, 711),
    ...K.joinery(),
  ],
} satisfies BuildingProfile;
