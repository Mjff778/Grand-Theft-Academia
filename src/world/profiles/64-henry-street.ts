import type { BuildingProfile } from '../appearance/profile.ts';
import { pier, stub } from './kit/baldwin-north-end.ts';
import { GLASS, nearOnly, range } from './kit/baldwin-north-pieces.ts';
import { henryHouse } from './kit/henry-west-bays.ts';
import { FLAT_64 as W, H64 as H, NO_64 } from './kit/henry-west-plan.ts';
import { THIRD, THIRD_BRICK as BRICK, THIRD_SEAM as SEAM, thirdBay, thirdCrest } from './kit/henry-west-third.ts';

const GREY = '#98938d', WHITE = '#c3c4c2', TIMBER = '#b0935c', OLD = '#8c7a68', BROWN = '#5d4a3f';
const h = henryHouse(NO_64, H, { ...THIRD, trim: GREY, lining: '#8f8c89', gutter: WHITE, frame: '#aaa6a0' }), { K, X, slab } = h;

const pergola = () => {
  const b = 6.35, y = 3.42;
  return [
    ...[0.12, 3.2].flatMap((d) => [...pier(h.T, d, b, 0.46, 1.36, BRICK, SEAM, THIRD.sill), ...stub(h.T, d, b, 1.36, y, 0.14, WHITE)]), slab(-0.1, b - 0.09, 3.6, b + 0.09, y, y + 0.2, TIMBER), slab(-0.02, H.wall, 0.12, b + 0.35, y + 0.18, y + 0.34, TIMBER),
    ...range(7).map((i) => { const d = 0.45 + i * 0.5, b0 = d > 2.4 ? H.face + 0.05 : H.wall; return h.H(TIMBER, ...[d - 0.03, d + 0.03].flatMap((v) => [[v, b0, y + 0.2], [v, b0, y + 0.36], [v, b + 0.55, y + 0.36], [v, b + 0.4, y + 0.2]] as const)); }),
  ];
};
const back = () => {
  for (const d of [1.0, 2.2, 3.4]) h.rear(H.back, [[d, 7.5, 9.0, 0.75]]); h.rear(W.deck.b, [[1.2, 4.3, 5.8], [3.2, 4.3, 5.8], [1.2, 1.3, 2.9]]); h.side(H.end, [[-2.2, 7.4, 8.8, 0.7], [-2.2, 4.4, 6.0, 0.7]]); h.side(W.end, [[-6.8, 7.4, 8.8], [-8.4, 4.4, 6.0], [-10.6, 1.4, 3.0]]);
  const y = W.deck.top, q = W.deck.b;
  return [
    ...h.flat(0, W.step, H.end, 0.7, W.top, '#53565b', '#a9a9a6', 0.1), ...h.flat(0, H.back, W.end, W.step, W.top, '#53565b', '#a9a9a6'), ...h.flat(0, q, W.end, H.back, y, '#93795f', '#8d8174', 0.06),
    ...K.fence([[X(0.1), H.back, y], [X(0.1), q + 0.08, y], [X(W.end - 0.1), q + 0.08, y], [X(W.end - 0.1), H.back, y]], 1.0, '#8f7255', { pitch: 0.13, width: 0.05 }), ...K.door(K.lift(h.backOf(0, H.end, q), 0.03), X(2.7), X(3.6), 0.1, 2.2, { frame: WHITE, leaf: BROWN }),
    slab(1.6, -2.2, 2.5, -1.0, W.top, W.top + 0.25, '#c8cac9'),
  ];
};
const store = () => { const a0 = X(5.6), a1 = X(3.6), b0 = 6.45, b1 = 7.45, S = K.front(a0, a1, b1); return [K.slab(a0, b0, a1, b1, 0, 1.3, OLD), K.slab(a0 - 0.05, b0 - 0.05, a1 + 0.05, b1 + 0.08, 1.3, 1.38, '#9a8874'), ...nearOnly(range(6).map((i) => K.on(S, a0, a1, 0.2 + i * 0.19, 0.215 + i * 0.19, 0.035, '#66584b')))]; };

export default {
  osm: NO_64.osm, name: '64 Henry Street', style: 'blank', wall: BRICK, roof: THIRD.tiles, trim: GREY, glass: GLASS, surface: 'brick', mortar: SEAM,
  doors: [{ wall: h.doorAt(1.35), width: 1.1, height: 3.0, shape: 'rect' }],
  roofParts: [
    ...thirdBay(h), ...h.roof({ deep: 0.42, flat: true }), ...thirdCrest(h, GREY, '#5f5650', false), ...h.pane(h.attic, X(h.c - 0.4), X(h.c + 0.4), [7.6, 8.82], { ring: false }), ...pergola(), ...back(), ...store(),
    ...h.door(0.9, 1.8, 3.05, BROWN, { frame: '#a19b91', panes: [[0.2, 0.55, 0.8, 0.92]], light: 0.55 }), ...([[0.66, 0.9], [1.8, 2.02]] as const).flatMap(([p, q]) => [K.on(h.entry, X(p), X(q), H.floor, 3.05, 0.05, '#a19b91'), K.on(h.entry, X(p + 0.06), X(q - 0.06), 1.4, 2.4, 0.06, GLASS)]),
    ...h.steps(0.55, 2.25, 0.9, 4, 0.42, '#9b8c78', '#ab9c87'), K.paving(X(0.6), 6.4, X(2.2), 10.6, '#8b8987', 0.11), ...K.joinery(),
  ],
} satisfies BuildingProfile;
