import type { BuildingProfile, RoofPart } from '../appearance/profile.ts';
import { GLASS, IRON, nearOnly, range, shrub, WHITE, type P3 } from './kit/baldwin-north-pieces.ts';
import { coat, dustbin, GALVANIZED, houseNumber, wireFence } from './kit/baldwin-south-pieces.ts';
import { halfKit } from './kit/beverley-east-pairs.ts';
import { H237 as H, NO_237, REAR } from './kit/beverley-east-plan.ts';
import { WALK, yards } from './kit/beverley-west-pieces.ts';
import { spindles } from './kit/huron-gabled.ts';
import { deck } from './kit/spadina-willcocks-bays.ts';

const RED = '#74392e', SEAM = '#66322a', STONE = '#8d8a82', PAINT = '#c9c8c2', TILES = '#8a7358', LINE = '#735e48', FLAT = '#4a4d50';
const T = halfKit(NO_237, H, { brick: RED, mortar: SEAM, frame: PAINT, sill: STONE, surface: 'painted-brick', shade: '#4a221c', tiles: TILES, line: LINE, trim: WHITE, proud: 0.05 }), { K, F, M, O } = T, { slab } = K, f = H.porch.floor, W = REAR[237], Z = W.room;

const front = (): RoofPart[] => {
  const G = K.lift(F, 0.1), N = K.lift(M, 0.1), blind = '#8f9088';
  for (const [p, q] of [[23.75, 24.36], [25.05, 25.8]] as const) K.sash(G, p, q, 1.5, 3.54, { rail: 0.74, sill: PAINT, tint: '#3a3f43' });
  return [
    ...T.tall(F, 23.5, 24.37, 4.82, 7.05, false, { rail: 0.2, tint: blind }), ...T.tall(F, 24.87, 25.74, 4.82, 7.05, false, { rail: 0.2, tint: blind }), K.on(F, 23.3, 25.95, 7.08, 7.42, 0.05, STONE), K.on(F, 23.35, 25.9, 4.62, 4.78, 0.12, STONE), ...T.tall(M, 26.9, 27.74, 4.7, 6.77, STONE, { rail: 0.2, tint: blind, high: 0.36 }),
    ...K.arched(F, 24.6, 8.0, 0.8, 1.55, { ring: '#64302a', sill: PAINT }), ...[[6.45, 6.55], [6.85, 6.95]].map(([y0, y1]) => K.course([[23, -2.2], [26.25, -2.2], [26.25, -2.9], [28.45, -2.9]], y0!, y1!, 0.035, '#5f2e27')), K.course([[23, -2.2], [26.25, -2.2]], 7.62, 7.74, 0.04, '#5f2e27'),
    coat(K, [23, -2.2], [26.25, -2.2], 0, 4.3, PAINT, '#b3b2ac'), coat(K, [26.25, -2.9], [28.45, -2.9], 0, 4.3, PAINT, '#b3b2ac'), coat(K, [26.25, -2.2], [26.25, -2.9], 0, 4.3, PAINT, '#b3b2ac'), ...K.door(N, 26.75, 27.65, f, 3.41, { frame: PAINT, leaf: '#a9aaa6', panes: [[0.2, 0.46, 0.8, 0.9]], light: 0.55, knob: 'l' }), ...houseNumber(N.F, N.s(28.05), 2.2, 0.15, '237', '#3a3c3e', 0.02),
    ...K.pipe(F, 23.12, 0.2, 7.5, PAINT, 0.3), ...K.pipe(M, 26.42, 4.4, 7.4, PAINT, 0.3),
  ];
};
const porch = (): RoofPart[] => [
  ...T.porch({ trim: WHITE, column: WHITE, pier: PAINT, joint: '#a7a69f', kind: 'painted-brick', cap: '#b3b2ab', roof: '#6d6a65', floor: '#8f8c85', skirt: '#4f4d49', party: PAINT }),
  ...spindles(K, 23.4, 26.44, 0.38, f + 0.08, 1.62, PAINT), ...nearOnly(spindles(K, 23.4, 26.44, 0.6, 0.04, f - 0.1, PAINT)), ...K.flight(27.0, 28.38, 0.6, f, 4, 0.33, '#9b978d'), ...K.fence([[26.96, 0.6, f], [26.96, 1.65, 0.16]], 0.92, WHITE, { pitch: 0.13, width: 0.035, thick: 0.03, rail: 0.07 }),
];
const rest = (): RoofPart[] => {
  T.plain([-6.4, -10], [[2.0, 3.7], [5.0, 6.7]], [25.8]); const E = K.lift(K.back(W.a0, W.a1, W.b), 0.03), R = K.lift(K.back(Z.a0, Z.a1, Z.b), 0.03), S = K.lift(K.west(W.a0, W.b, H.back), 0.03);
  for (const a of [24.6, 27.1]) K.sash(E, a - 0.45, a + 0.45, 4.6, 6.2); for (const a of [24.5, 26.0]) K.sash(R, a - 0.5, a + 0.5, 1.1, 2.3, { sill: false }); for (const b of [-14.2, -17.4]) { K.sash(S, b - 0.4, b + 0.4, 4.6, 6.2); K.sash(S, b - 0.4, b + 0.4, 1.4, 3.1); }
  const x = 22.35, up = (b: number, y: number, to: number, high: number): RoofPart[] => [...range(9).map((i) => slab(x, b + ((to - b) * i) / 9, 22.98, b + ((to - b) * (i + 1)) / 9 + 0.02, y + ((high - y) * (i + 1)) / 9 - 0.05, y + ((high - y) * (i + 1)) / 9, IRON)), ...K.fence([[x, b, y], [x, to, high]], 0.95, IRON, { pitch: 0.16 })];
  return [
    ...deck(K, W.a0, W.b, W.a1, H.back, W.y, FLAT, '#6d6c68', 0.12), slab(24.0, -15.6, 28.1, -12.7, W.y + 0.02, W.y + 0.14, '#a9a69c'), ...K.fence([[24.0, -12.7, W.y + 0.12], [24.0, -15.6, W.y + 0.12], [28.1, -15.6, W.y + 0.12]], 0.95, WHITE, { pitch: 0.15, width: 0.04, rail: 0.07 }),
    K.course([[Z.a0, W.b], [Z.a0, Z.b], [Z.a1, Z.b], [Z.a1, W.b]].reverse() as [number, number][], 0, Z.y, 0.03, PAINT, 'siding', '#aeada7'), slab(Z.a0 - 0.15, Z.b - 0.15, Z.a1 + 0.15, W.b, Z.y - 0.02, Z.y + 0.12, '#5c5a57'), ...K.stack(23.5, -11.9, 0.5, 0.7, 8.6, 11.9, RED, SEAM, '#5f2e27', 1),
    ...nearOnly([...up(-13.2, 0, -10.3, 2.1), ...up(-10.3, 2.1, -7.6, 4.3)]), slab(x, -7.6, 22.98, -6.2, 4.24, 4.32, IRON), ...K.fence([[x, -7.6, 4.3], [x, -6.2, 4.3], [22.98, -6.2, 4.3]], 0.95, IRON, { pitch: 0.16 }), ...[-7.55, -6.25].map((b) => slab(x, b - 0.03, x + 0.06, b + 0.03, 0, 4.24, IRON)), ...K.door(O, -7.4, -6.6 + 0.02, 4.3, 6.3, { frame: PAINT, leaf: '#8c8b86' }),
    slab(22.35, 1.95, 26.85, 2.12, 0, 0.2, '#6e665a'), ...wireFence(K, [[22.4, -0.3], [22.4, 2.0], [26.82, 2.0], [26.82, 0.95]], 1.1, '#3f5a4c'), ...([[23.7, 1.3, 0.34, 0.95], [25.3, 1.35, 0.42, 0.9]] as const).flatMap(([a, b, r, y], i) => shrub(K, a, b, r, y, 2370 + i)), ...dustbin(K, 22.7, -0.2, '#26364a'),
    ...nearOnly([K.hull(GALVANIZED, ...range(6).flatMap((i): P3[] => [[26.6 + 0.03 * Math.cos(i), -4.5 + 0.03 * Math.sin(i), 9.8], [26.6 + 0.03 * Math.cos(i), -4.5 + 0.03 * Math.sin(i), 10.7]]))]),
  ];
};
export default {
  osm: NO_237.osm, name: '237 Beverley Street', style: 'blank', wall: RED, roof: TILES, trim: PAINT, glass: GLASS, surface: 'painted-brick', mortar: SEAM,
  doors: [{ wall: K.ab(27.2, H.inner), width: 0.9, height: 2.1, shape: 'rect' }], roofParts: [...T.roof(), ...front(), ...porch(), ...rest(), ...yards(K, NO_237, [WALK, '#77705f']), ...K.joinery()],
} satisfies BuildingProfile;
