import type { BuildingProfile, RoofPart } from '../appearance/profile.ts';
import { GLASS, nearOnly, range, shrub, WHITE } from './kit/baldwin-north-pieces.ts';
import { houseNumber, wireFence } from './kit/baldwin-south-pieces.ts';
import { halfKit } from './kit/beverley-east-pairs.ts';
import { H233 as H, NO_233, REAR } from './kit/beverley-east-plan.ts';
import { LAWN, WALK, yards } from './kit/beverley-west-pieces.ts';
import { deck } from './kit/spadina-willcocks-bays.ts';

const RED = '#7d3b2b', SEAM = '#6e3329', BRICK = '#5f3d32', JOINT = '#4f342c', STONE = '#a5a49e', CAP = '#7d8681', TILES = '#4f6356', LINE = '#415247', FLAT = '#46484a', GREEN = '#54705c', PANEL = '#cbcac4';
const T = halfKit(NO_233, H, { brick: RED, mortar: SEAM, frame: WHITE, sill: STONE, surface: 'painted-brick', shade: '#4b201a', tiles: TILES, line: LINE, trim: WHITE, proud: 0.07, flank: { colour: BRICK, kind: 'brick', mortar: JOINT } }), { K, F, M } = T, { slab } = K, f = H.porch.floor, W = REAR[233];

const front = (): RoofPart[] => [
  ...[[38.9, 39.9], [40.35, 41.3]].flatMap(([p, q]) => T.tall(F, p!, q!, 4.65, 6.9, STONE)), ...T.tall(M, 43.05, 44.0, 4.65, 6.9, STONE), ...K.arched(F, 39.9, 8.12, 0.86, 1.72, { ring: SEAM, sill: STONE }), ...nearOnly([slab(38.98, -3.1, 39.62, -2.72, 4.66, 5.1, '#b5b4ae')]),
  ...T.fretwork(2.25, 0.98, WHITE, '#5a2a22', '#94928b'), ...T.tall(F, 40.6, 41.5, 1.1, 3.3, CAP), ...K.door(M, 43.0, 43.95, f, 3.3, { frame: '#8f8b82', leaf: '#4d3a30', panes: [[0.2, 0.42, 0.8, 0.92]], light: 0.45 }), ...houseNumber(M.F, M.s(44.2), 2.2, 0.13, '233', '#d3d1c8', 0.02),
  ...K.pipe(F, 38.35, 4.4, 7.7, WHITE, 0.3), ...K.pipe(M, 42.2, 4.5, 7.7, WHITE, 0.3),
];
const porch = (): RoofPart[] => {
  const a0 = 38.42, a1 = 42.62, V = K.front(a0, a1, -0.62), S = K.west(38.32, -3.05, -0.78), pane = (Z: typeof V, posts: readonly number[], p: number, q: number): RoofPart[] => [K.on(Z, p, q, 1.4, 3.52, 0, '#39433f', -0.06), ...posts.map((a) => K.on(Z, a - 0.03, a + 0.03, 1.4, 3.52, 0.035, GREEN, -0.03)), ...[1.43, 2.4, 2.95, 3.49].map((y) => K.on(Z, p, q, y - 0.03, y + 0.03, 0.03, GREEN, -0.03))];
  return [
    ...T.porch({ trim: WHITE, column: WHITE, pier: RED, joint: SEAM, kind: 'painted-brick', cap: CAP, roof: '#55585a', floor: '#6e453b', skirt: '#5b6e60', party: PANEL }),
    K.on(V, a0, a1, 0.55, 1.42, 0.05, PANEL, -0.08), K.on(S, -3.05, -0.78, 0.55, 1.42, 0.04, PANEL, -0.06), ...pane(V, [39.35, 39.9, 40.95, 41.55, 42.1], a0, a1), ...pane(S, [-2.3, -1.55], -3.05, -0.78), K.on(V, 39.92, 40.98, 1.36, 3.02, 0.06, WHITE), ...[[1.45, 2.14], [2.22, 2.94]].map(([y0, y1]) => K.on(V, 40.0, 40.9, y0!, y1!, 0.075, GLASS)),
    ...K.flight(43.05, 44.4, -0.32, f, 4, 0.33, '#8b8f91', '#a5a8a8'), ...K.fence([[43.0, -0.34, f], [43.0, 0.7, 0.14]], 0.9, GREEN, { pitch: 0.14 }),
  ];
};
const rest = (): RoofPart[] => {
  T.plain([-6.2, -10.2], [[1.9, 3.6], [5.0, 6.7]]); const E = K.lift(K.back(W.a0, W.a1, W.b), 0.1), N = K.lift(K.west(W.a0, W.b, H.back), 0.1), c = 40.6, y = 11.9;
  for (const [y0, y1] of [[1.6, 3.3], [4.8, 6.4]] as const) { for (const a of [40.8, 43.0]) K.sash(E, a - 0.45, a + 0.45, y0, y1); for (const b of [-15.4, -18.8]) K.sash(N, b - 0.42, b + 0.42, y0, y1); }
  return [
    ...K.pitched('b', c, 38.0, 43.2, -13.5, H.slopes.ridge[0], y, 8.3, TILES, LINE, { thick: 0.14, pitch: 0.2 }), K.hull('#573930', ...[-12.95, -13.15].flatMap((b): [number, number, number][] => [[38.25, b, 8.05], [42.95, b, 8.05], [c, b, y - 0.35]])),
    K.course([[W.a1, W.b], [W.a0, W.b], [W.a0, H.back]], 0, W.y - 0.05, 0.07, BRICK, 'brick', JOINT), K.course([[44.5, H.back], [38.2, H.back]], 0, H.rear - 0.02, 0.07, BRICK, 'brick', JOINT), ...deck(K, W.a0, W.b, W.a1, -13.2, W.y, FLAT, '#5c5a57', 0.12), ...K.stack(38.6, -7.2, 0.6, 0.8, 8.6, 13.0, '#7a5142', SEAM, '#6a6660', 2),
    ...wireFence(K, [[37.65, -0.4], [37.65, 1.85], [42.72, 1.85], [42.72, 0.9]], 0.95, '#3f6a4e'), slab(37.6, 1.76, 42.75, 1.9, 0, 0.16, '#8f8a7e'), ...([[38.1, 1.2, 0.38, 0.65], [39.4, 0.5, 0.3, 0.5], [42.2, 1.2, 0.26, 0.6], [38.2, 0.2, 0.32, 0.55]] as const).flatMap(([a, b, r, h], i) => shrub(K, a, b, r, h, 2330 + i, ['#4f6b34', '#637f42', '#3c5230'])),
    ...nearOnly(range(6).map((i) => { const a = 39.9 + i * 0.36, b = 0.5 + (i % 2) * 0.3; return K.hull(i % 2 ? '#8a5641' : '#33363a', [a - 0.1, b - 0.1, 0.1], [a + 0.1, b - 0.1, 0.1], [a + 0.1, b + 0.1, 0.1], [a - 0.1, b + 0.1, 0.1], [a - 0.14, b - 0.14, 0.36], [a + 0.14, b - 0.14, 0.36], [a + 0.14, b + 0.14, 0.36], [a - 0.14, b + 0.14, 0.36]); })),
  ];
};
export default {
  osm: NO_233.osm, name: '233 Beverley Street', style: 'blank', wall: RED, roof: TILES, trim: WHITE, glass: GLASS, surface: 'painted-brick', mortar: SEAM,
  doors: [{ wall: K.ab(43.5, H.inner), width: 0.95, height: 2.1, shape: 'rect' }], roofParts: [...T.roof(), ...front(), ...porch(), ...rest(), ...yards(K, NO_233, [WALK]), K.paving(37.7, -3.0, 42.67, 1.82, LAWN, 0.11), ...K.joinery()],
} satisfies BuildingProfile;
