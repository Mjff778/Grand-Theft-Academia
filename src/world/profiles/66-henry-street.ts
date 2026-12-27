import type { BuildingProfile } from '../appearance/profile.ts';
import { GLASS, nearOnly, type P3, shrub } from './kit/baldwin-north-pieces.ts';
import { frieze, houseNumber } from './kit/baldwin-south-pieces.ts';
import { henryHouse } from './kit/henry-west-bays.ts';
import { FLAT_66 as W, H66 as H, NO_66 } from './kit/henry-west-plan.ts';
import { THIRD, THIRD_BRICK as BRICK, THIRD_SEAM as SEAM, thirdBay, thirdCrest } from './kit/henry-west-third.ts';

const WHITE = '#c3c4c2', YELLOW = '#c2a52c', CLAD = '#c1c4c0', PINE = '#a57c4e';
const h = henryHouse(NO_66, H, { ...THIRD, trim: WHITE, gutter: WHITE, frame: WHITE }), { K, X, slab } = h;

const canopy = () => [
  slab(0.12, H.wall, 1.66, 5.15, 3.42, 3.54, WHITE), ...h.T.slopeOf([[0.04, 5.25, 3.54], [1.74, 5.25, 3.54], [1.5, H.wall, 4.0], [0.28, H.wall, 4.0]], THIRD.tiles, THIRD.line, 0.1), ...frieze(h.frontOf(0.15, 1.64, 5.08), X(0.15), X(1.64), 3.1, 3.42, WHITE, { pitch: 0.12, bracket: 0.2 }),
  ...[0.17, 1.61].map((d) => h.H(WHITE, ...[d - 0.04, d + 0.04].flatMap((v): P3[] => [[v, H.wall, 2.5], [v, H.wall, 3.42], [v, 5.05, 3.42], [v, 5.05, 3.3], [v, H.wall + 0.12, 2.5]]))),
];
const back = () => {
  for (const d of [1.3, 2.05, 2.8, 3.55]) h.rear(H.back, [[d, 7.5, 8.9, 0.62]]); h.rear(H.back, [[1.2, 4.4, 6.0], [3.4, 4.4, 6.0], [3.4, 1.2, 2.9, 1.2]]); h.side(H.end, [[-2.4, 7.4, 8.8, 0.7], [-2.4, 4.4, 6.0, 0.7]]); h.side(W.end, [[-7.0, 7.4, 8.8], [-9.6, 4.4, 6.0], [-6.4, 4.4, 6.0], [-8, 1.3, 2.9]], 0.09);
  return [
    ...h.flat(0, W.step, H.end, 0.7, W.top, '#77746f', '#c4c5c2', 0.1), ...h.flat(0, H.back, W.end, W.step, W.top, '#77746f', '#c4c5c2'), h.coat(0, H.back, W.end, W.step, 6.9, W.top - 0.1, CLAD, 'stucco', '#b5b8b4'),
    ...h.flat(W.shed.d0, W.shed.b, W.shed.d1, H.back, W.shed.top, '#8b8d8c', '#c4c5c2', 0.06), h.coat(W.shed.d0, W.shed.b, W.shed.d1, H.back, 0, W.shed.top - 0.1, '#a9aca8', 'siding', '#999c98'), slab(2.0, -9.2, 2.9, -8.3, W.top, W.top + 0.35, '#9da0a1'), slab(0.8, -4.0, 1.4, -3.2, W.top, W.top + 0.7, '#8d9091'), slab(3.0, -2.2, 3.9, -1.0, W.top, W.top + 0.25, '#c8cac9'),
    ...K.door(K.lift(h.backOf(0, H.end, H.back), 0.03), X(2.25), X(2.85), 0.1, 2.2, { frame: WHITE, leaf: '#6d5a4e' }),
  ];
};

export default {
  osm: NO_66.osm, name: '66 Henry Street', style: 'blank', wall: BRICK, roof: THIRD.tiles, trim: WHITE, glass: GLASS, surface: 'brick', mortar: SEAM,
  doors: [{ wall: h.doorAt(0.9), width: 0.95, height: 3.0, shape: 'rect' }],
  roofParts: [
    ...thirdBay(h, { stained: true }), ...h.roof({ deep: 0.3, flat: true }), ...thirdCrest(h, WHITE, '#7a746d', true), ...h.pane(h.attic, X(h.c - 0.46), X(h.c + 0.46), [7.66, 8.78], { ring: false }), ...canopy(), ...back(),
    ...h.door(0.42, 1.38, 3.05, YELLOW, { frame: WHITE, panes: [[0.2, 0.12, 0.8, 0.9]], light: 0.55 }), ...houseNumber(h.entry.F, h.entry.s(X(0.9)), 2.66, 0.18, '66', '#c9c3b2', 0.08), ...nearOnly([K.on(h.entry, X(1.58), X(1.72), 2.2, 2.5, 0.12, '#33363a')]),
    ...K.stack(X(H.end - 0.32), -0.4, 0.55, 0.8, 9.6, 11.3, BRICK, SEAM, '#6d574b', 1),
    ...h.steps(0.2, 1.7, 0.7, 4, 0.36, '#918e8a', '#a09d98'), ...K.pipe(h.entry, X(0.06), 0.3, 6.75, WHITE, 0.2), K.paving(X(0.3), 5.7, X(1.6), 11.85, '#8b8987'), slab(-0.9, 8.2, 0.12, 9.9, 0, 1.25, PINE), h.H('#b58a59', [-0.98, 8.1, 1.25], [0.2, 8.1, 1.25], [-0.98, 10.0, 1.25], [0.2, 10.0, 1.25], [-0.98, 8.1, 1.5], [0.2, 8.1, 1.5]),
    ...shrub(K, X(2.7), 6.6, 0.55, 0.5, 661, ['#5b5f3c', '#6a6d45', '#484d30']), ...shrub(K, X(3.9), 6.8, 0.7, 0.45, 662), ...shrub(K, X(2.5), 8.6, 0.5, 0.5, 663), ...K.joinery(),
  ],
} satisfies BuildingProfile;
