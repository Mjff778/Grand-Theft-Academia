import type { BuildingProfile, RoofPart } from '../appearance/profile.ts';
import { CONCRETE, GLASS, nearOnly, shrub } from './kit/baldwin-north-pieces.ts';
import { dustbin } from './kit/baldwin-south-pieces.ts';
import { pent } from './kit/cecil-south-row.ts';
import { gabledKit, spindles, type Skin } from './kit/huron-gabled.ts';
import { bayLights, front, gableFace, sticks } from './kit/ross-gables.ts';
import { H23 as H, NO_23 } from './kit/ross-street-plan.ts';

const BRICK = '#7b4437', SEAM = '#68392e', WHITE = '#cdcbc4', STONE = '#a69c8b', GREEN = '#4c5b50', GREEN_LINE = '#404d43', GREY = '#8b8d8b', GREY_LINE = '#797b79', COAT: Skin = { colour: BRICK, kind: 'brick', mortar: SEAM }, BOARDED: Skin = { colour: '#c0bdb5', kind: 'siding', mortar: '#a7a49c' };
const T = gabledKit(NO_23, { brick: BRICK, mortar: SEAM, frame: WHITE, sill: STONE, shade: '#42241c' }, H.S), { K } = T, { slab, hull } = K, w = H.wall, P = H.party, f = H.floor, F = K.lift(K.front(H.a0, H.a1, w), 0.13), green = { tiles: GREEN, line: GREEN_LINE }, grey = { tiles: GREY, line: GREY_LINE };

const fronts = (): RoofPart[] => [
  ...H.gables.flatMap((g, i) => {
    const q = H.bays[i]!, b = q[1]![1] - 0.02; K.sash(gableFace(K, g, b), g.a - 0.24, g.a + 0.24, 7.45, 8.6);
    return [...front(T, i ? P : H.a0, i ? H.a1 : P, w, q, 6.4, 6.65, COAT), ...bayLights(K, q, [[1.1, 3.0], [4.3, 6.15]], { half: 0.36, side: 0.26, frame: WHITE, stone: STONE }), ...T.crest(g, b, i ? grey : green, { board: WHITE, deep: 0.24, over: 0.45, fill: BOARDED }), ...sticks(K, g, b, [[0, 8.85, 0.72, 8.85, 0.1], [0.55, 6.85, 0.55, 8.85, 0.08]], WHITE)];
  }),
  ...[-122.35, 2 * P + 122.35].flatMap((a, i) => { K.sash(F, a - 0.36, a + 0.36, 4.3, 6.1, { lintel: STONE }); return K.door(F, a - 0.45, a + 0.45, f, 2.95, { frame: WHITE, leaf: i ? '#6a4b3a' : '#8a8c8b', panes: [[0.2, 0.62, 0.8, 0.92]], light: 0.45, knob: i ? 'l' : 'r' }); }),
];
const porch = (): RoofPart[] => {
  const { a0, a1, b } = H.porch;
  return [
    ...pent(K, a0, P, w, b, 3.3, 4.0, green, WHITE, [0.5, 0]), ...pent(K, P, a1, w, b, 3.3, 4.0, green, WHITE, [0, 0.5]), slab(a0 + 0.1, w, a1 - 0.1, b, 0, f, '#8a857b'), ...[a0 + 0.2, P, a1 - 0.2].map((a) => slab(a - 0.07, b - 0.2, a + 0.07, b - 0.06, f, 3.2, WHITE)),
    ...spindles(K, -121.75, P - 0.1, b - 0.13, f + 0.1, f + 0.88, WHITE), ...spindles(K, P + 0.1, 2 * P + 121.75, b - 0.13, f + 0.1, f + 0.88, WHITE), ...[[-123.6, -121.85], [2 * P + 121.85, 2 * P + 123.6]].flatMap(([p, q]) => K.flight(p!, q!, b, f, 2, 0.32, '#979289', '#a29d94')),
  ];
};
const roof = (): RoofPart[] => {
  const back = H.S.back[0] + 0.3, W = H.wing, m = (W.a0 + W.a1) / 2, [g, h] = H.gables, N = K.lift(K.back(W.a0, W.a1, W.b), 0.09), end = (b: number): [number, number, number][] => [[W.a0, b, W.eave - 0.05], [W.a1, b, W.eave - 0.05], [m, b, W.ridge - 0.16]];
  T.lights(K.lift(K.west(H.a0, H.back, w), 0.09), [[-14.2, 4.3, 5.9, 0.38], [-18.0, 4.3, 5.9, 0.38], [-16.0, 1.2, 2.8, 0.38]]); T.lights(K.lift(K.east(H.a1, H.back, w), 0.09), [[-14.2, 4.3, 5.9, 0.38], [-18.0, 4.3, 5.9, 0.38], [-16.0, 1.2, 2.8, 0.38]]);
  for (const a of [-124.6, -122.2, -119.2, -117.0]) K.sash(N, a - 0.45, a + 0.45, 4.3, 5.9); for (const a of [-118.8, -116.8]) K.sash(N, a - 0.45, a + 0.45, 1.2, 2.8); K.sash(N, m - 0.35, m + 0.35, 7.2, 8.2);
  const L = K.lift(K.back(-125.7, -120.5, -31.5), 0.11); K.sash(L, -125.0, -124.0, 1.1, 2.4);
  return [
    ...K.door(L, -122.6, -121.7, 0.1, 2.2, { frame: WHITE, leaf: '#6b6d6c', panes: [[0.2, 0.5, 0.8, 0.92]] }),
    ...T.slopes(H.a0 - 0.14, P, w, green, WHITE, WHITE, [H.a0 - 0.14, g.a + g.half, w + 0.1]), ...T.slopes(P, H.a1 + 0.14, w, grey, WHITE, WHITE, [h.a - h.half, H.a1 + 0.14, w + 0.1]), ...T.end(H.a0, -1, back, w, COAT), ...T.end(H.a1, 1, back, w, COAT), ...T.rake(H.a0 - 0.14, -1, WHITE), ...T.rake(H.a1 + 0.14, 1, WHITE), T.skin([[H.a0, H.back], [H.a0, w]], 0, 6.4, COAT), T.skin([[H.a1, w], [H.a1, H.back]], 0, 6.4, COAT),
    ...K.stack(H.a0 + 0.4, -17.0, 0.5, 0.8, 8.6, 11.1, '#7d4a3a', '#6b3e31', '#6d6a63', 2), ...K.stack(H.a1 - 0.4, -17.0, 0.5, 0.8, 8.6, 11.1, '#7d4a3a', '#6b3e31', '#6d6a63', 2),
    T.skin([[W.a1, H.back], [W.a1, W.b], [W.a0, W.b], [W.a0, H.back]], 0, W.eave - 0.05, COAT), hull(BRICK, ...end(W.b), ...end(W.b + 0.3)), ...K.pitched('b', m, W.a0 - 0.3, W.a1 + 0.3, W.b - 0.25, -19.6, W.ridge, W.eave, '#5f615f', '#505250', { thick: 0.12 }), ...T.vents([[-121.6, -19.0], [-118.4, -19.2]]),
    ...T.shed(-125.7, -120.5, -31.5, -28.3, 3.0, 3.9, { colour: '#8c8272', kind: 'siding', mortar: '#786f61' }, grey, WHITE), ...nearOnly([slab(P - 0.05, W.b - 0.12, P + 0.05, W.b, 0.2, W.eave - 0.2, '#8b8982')]),
  ];
};
const yard = (): RoofPart[] => [K.paving(-123.5, -8.8, -122.2, -4.2, CONCRETE), K.paving(-119.2, -8.8, -117.9, -4.2, CONCRETE), ...shrub(K, -125.2, -8.9, 0.7, 1.1, 2301), ...shrub(K, -116.2, -8.9, 0.7, 1.0, 2302, ['#4c5f35', '#5a6e40', '#3d4f2c']), ...dustbin(K, -121.2, -8.9), ...dustbin(K, -120.2, -8.9)];
export default {
  osm: NO_23.osm, name: '23 and 25 Ross Street', style: 'blank', wall: BRICK, roof: GREEN, trim: WHITE, glass: GLASS, surface: 'brick', mortar: SEAM,
  doors: [{ wall: K.ab(-122.35, w), width: 0.9, height: 2.95, shape: 'rect' }, { wall: K.ab(2 * P + 122.35, w), width: 0.9, height: 2.95, shape: 'rect' }],
  roofParts: [...fronts(), ...porch(), ...roof(), ...yard(), ...K.joinery()],
} satisfies BuildingProfile;
