import type { BuildingProfile, RoofPart } from '../appearance/profile.ts';
import { CONCRETE, GLASS, IRON, nearOnly, range, shrub } from './kit/baldwin-north-pieces.ts';
import { dustbin } from './kit/baldwin-south-pieces.ts';
import { canopy, pillar } from './kit/cecil-south-row.ts';
import { gabledKit, spindles, type Skin } from './kit/huron-gabled.ts';
import { bayLights, front, gableFace, medallion, sticks } from './kit/ross-gables.ts';
import { H14 as H, H16 as R, NO_14 } from './kit/ross-street-plan.ts';

const GREY = '#6c6d6c', PLASTER_LINE = '#626362', INK = '#292b2e', SLATE = '#3f4346', SLATE_LINE = '#34373a', STONE = '#868786', STONE_LINE = '#747574', BEIGE = '#a09788', BEIGE_LINE = '#8d8577', WHITE = '#cdcbc4', TIMBER = '#856244', TILES = '#5b5d5f', LINE = '#4b4d4f';
const PLASTER: Skin = { colour: GREY, kind: 'stucco', mortar: PLASTER_LINE }, FACING: Skin = { colour: STONE, kind: 'rough-stone', mortar: STONE_LINE }, BRICK: Skin = { colour: BEIGE, kind: 'painted-brick', mortar: BEIGE_LINE }, BOARDED: Skin = { colour: '#bdbbb4', kind: 'siding', mortar: '#a3a19a' };
const T = gabledKit(NO_14, { brick: GREY, mortar: PLASTER_LINE, frame: INK, sill: INK, shade: '#3a3b3b', surface: 'stucco' }, { front: [-13.4, H.eave], back: [-23.0, 7], ridge: [-17.2, 10.85] }), V = gabledKit(NO_14, { brick: STONE, mortar: STONE_LINE, frame: WHITE, sill: '#a5a49e', shade: '#4b4c4b' }, R.S), { K } = T, { slab, hull } = K, w = H.wall, black = { tiles: SLATE, line: SLATE_LINE }, grey = { tiles: TILES, line: LINE };

const fourteen = (): RoofPart[] => {
  const F = K.lift(K.front(H.a0, H.a1, w), 0.13), g = H.gable, b = H.bay[1]![1] - 0.02, M = gableFace(K, g, b, 0.05), top = H.top, face = [[H.a0 - 0.1, -13.35, H.eave], [H.a1, -13.35, H.eave], [H.a1, -14.15, top], [H.a0 - 0.1, -14.15, top]] as const, D = K.lift(K.front(89.0, 90.3, -13.3), 0.03);
  for (const [p, q, y0, y1] of [[86.0, 86.62, 7.95, 8.6], [86.7, 87.2, 7.95, 8.6], [87.28, 87.9, 7.95, 8.6], [86.7, 87.2, 8.75, 9.55]] as const) K.sash(M, p, q, y0, y1, { rail: 0, sill: false });
  K.sash(D, 89.14, 90.12, 7.5, 9.1, { lights: 2, sill: false });
  return [
    ...front(T, H.a0, H.a1, w, H.bay, 6.95, 7.6, PLASTER), T.skin([[H.a0, H.back], [H.a0, w]], 0, 7.1, { colour: '#8a5a46', kind: 'brick', mortar: '#76492f' }), T.skin([[H.a0, H.back], [H.a0, -14.3]], 7.05, 9.9, { colour: '#8a5a46', kind: 'brick', mortar: '#76492f' }), ...bayLights(K, H.bay, [[1.3, 3.5], [4.85, 6.95]], { half: 0.48, side: 0.26, frame: INK }), ...T.crest(g, b, black, { board: INK, deep: 0.26, over: 0.42, fill: { colour: SLATE, kind: 'shingle', mortar: SLATE_LINE }, ledge: INK }),
    ...sticks(K, g, b, [[0, 8.68, 0.72, 8.68, 0.1], [0.3, 7.85, 0.3, 9.7, 0.09], [0, 7.88, 1.4, 7.88, 0.1]], INK, 0.12, 0.06), ...nearOnly(range(8).map((i) => slab(85.5 + i * 0.4, b, 85.6 + i * 0.4, b + 0.3, 7.5, 7.68, '#8f8b80'))),
    hull(SLATE, ...face, ...face.map(([a, v, y]) => [a, v - 0.5, y] as const)), K.slates([face], 0.24, SLATE_LINE), slab(H.a0 - 0.15, H.back, H.a1, -13.95, top, top + 0.1, INK), slab(H.a0 + 0.1, H.back + 0.1, H.a1 - 0.1, -14.3, top + 0.08, top + 0.13, '#626466'), slab(H.a0 - 0.1, w, H.a1, -13.3, H.eave - 0.2, H.eave + 0.03, INK), slab(88.95, -14.2, 90.35, -13.3, 7.3, 9.25, SLATE), slab(88.85, -14.3, 90.45, -13.2, 9.25, 9.36, INK),
    ...K.door(F, 89.15, 90.1, 4.3, 6.6, { frame: '#5d5f5e', leaf: '#3c3e40', panes: [[0.12, 0.12, 0.88, 0.95]], knob: 'l' }), ...K.door(F, 89.3, 90.25, H.floor, 3.55, { frame: INK, leaf: '#7f2f29', panes: [[0.2, 0.5, 0.8, 0.92]], light: 0.45, knob: 'l' }),
  ];
};
const porch14 = (): RoofPart[] => {
  const { a0, a1, b } = H.porch, f = H.floor;
  return [
    ...canopy(K, a0, a1 - 0.05, w, b, 3.65, 4.12, '#5f6060', INK, '#4c4e50'), slab(a0, w, a1, b, 0, f, '#74736e'), ...[a0 + 0.2, 88.95, a1 - 0.25].flatMap((a) => pillar(K, a, b - 0.22, f, 3.67, '#5b5c5c', undefined, 0.14)), ...K.fence([[a0 + 0.1, w + 0.1, 4.2], [a0 + 0.1, b + 0.05, 4.2], [a1 - 0.1, b + 0.05, 4.2], [a1 - 0.1, w + 0.1, 4.2]], 0.95, IRON, { pitch: 0.14 }),
    ...K.fence([[a0 + 0.35, b - 0.12, f], [88.75, b - 0.12, f]], 0.9, IRON, { pitch: 0.12 }), ...K.flight(89.15, 90.3, b, f, 4, 0.3, '#8d8a83'), ...nearOnly([K.on(K.front(a0, a1, b), 86.3, 87.7, 0.12, 0.6, 0.02, INK)]),
  ];
};
const sixteen = (): RoofPart[] => {
  const Q = V.K, F = Q.lift(Q.front(R.a0, R.a1, w), 0.13), [g, k] = R.gables, m = R.bay[1]![1] - 0.02, { a0, a1, b } = R.porch, f = R.floor, post = [a0 + 0.1, 94.45, 96.12, 98.35, a1 - 0.12];
  Q.sash(F, 91.85, 93.35, 4.95, 7.0, { lights: 2 }); Q.sash(F, 94.6, 95.45, 4.85, 6.6); Q.sash(F, 91.65, 93.3, 1.35, 3.4, { lights: 2 }); Q.sash(gableFace(Q, k, m), 98.62, 99.25, 8.35, 9.3, { sill: WHITE });
  return [
    V.skin([[R.a0, w], [R.party, w]], 0, 6.88, FACING), V.skin([[R.a0, w], [g.a + g.half, w]], 6.85, 7.65, FACING), ...V.crest(g, w, grey, { board: WHITE, deep: 0.3, over: 0.36, fill: FACING, ledge: false }), ...medallion(gableFace(Q, g, w), g.a, 8.45, 0.23, WHITE, '#a5a39b'), ...front(V, R.party, R.a1, w, R.bay, 6.85, 7.1, BRICK), ...V.crest(k, m, grey, { board: WHITE, deep: 0.22, over: 0.4, fill: BOARDED }),
    ...bayLights(Q, R.bay, [[4.75, 6.6]], { half: 0.36, side: 0.24, frame: WHITE, stone: '#b3b1a9' }), ...bayLights(Q, R.bay, [[4.75, 6.6]], { half: 0.28, side: 0, at: 97.75, frame: WHITE, stone: '#b3b1a9' }), ...bayLights(Q, R.bay, [[4.75, 6.6]], { half: 0.28, side: 0, at: 100.2, frame: WHITE, stone: '#b3b1a9' }), ...[98.7, 100.2].flatMap((at) => bayLights(Q, R.bay, [[1.4, 3.35]], { half: 0.42, side: 0, at, frame: WHITE })),
    ...Q.door(F, 94.75, 95.65, f, 3.15, { frame: WHITE, leaf: '#4d4b49', panes: [[0.2, 0.5, 0.8, 0.92]], light: 0.5, knob: 'r' }), ...Q.door(Q.lift(Q.front(97.0, 100.95, -13.0), 0.09), 97.05, 97.95, f, 3.15, { frame: WHITE, leaf: '#a9a7a0', panes: [[0.2, 0.2, 0.8, 0.92]], light: 0.5, knob: 'l' }),
    ...canopy(K, a0 + 0.02, a1, w, b, 3.4, 3.85, WHITE, '#8f8d87', '#5a5c5e'), slab(a0, w, a1, b, 0, f, '#7a6a59'), ...post.map((a) => slab(a - 0.08, b - 0.2, a + 0.08, b - 0.04, f, 3.42, TIMBER)), ...spindles(K, post[0]! + 0.1, post[1]! - 0.1, b - 0.12, f + 0.1, f + 0.9, WHITE), ...spindles(K, post[3]! + 0.1, post[4]! - 0.1, b - 0.12, f + 0.1, f + 0.9, '#7c5a40'), ...K.flight(94.65, 98.2, b, f, 3, 0.32, TIMBER, '#957253'),
  ];
};
const roof = (): RoofPart[] => {
  const back = R.S.back[0] + 0.3, [g] = R.gables, flat = { deck: '#66686a', rim: '#8b8982' } as const, Q = V.K, E = Q.lift(Q.east(R.a1, R.back, w), 0.09), side: Skin = { colour: '#86776a', kind: 'siding', mortar: '#74665a' };
  V.lights(E, [[-16.4, 4.4, 5.9, 0.38], [-20.6, 4.4, 5.9, 0.38], [-18.4, 1.1, 2.7, 0.38]]);
  return [
    ...V.slopes(R.a0, R.a1 + 0.14, w, grey, WHITE, WHITE, [R.a0, g.a + g.half, w - 0.05]), ...V.end(R.a1, 1, back, w, BRICK), ...V.rake(R.a1 + 0.14, 1, WHITE), V.skin([[R.a1, w], [R.a1, R.back]], 0, 6.3, BRICK), ...V.vents([[93.6, -21.0], [97.4, -20.6], [100.2, -21.4]]), ...V.skylight(94.2, 95.0, -22.0, -20.6),
    ...T.rear(87.5, 91.3, -31.8, 7.8, { colour: '#a19f98', kind: 'stucco', mortar: '#94928b' }, { deck: '#7d7468', rim: '#6e6559', from: -22.2, at: [88.6, 90.3], rows: [[5.4, 7.0], [2.9, 4.4], [0.6, 2.1]] }), ...K.fence([[87.6, -22.4, 7.85], [87.6, -31.7, 7.85], [91.2, -31.7, 7.85], [91.2, -23.8, 7.85]], 1.0, '#6b5b4a', { pitch: 0.16, width: 0.05 }), ...T.rear(84.7, 87.6, -23.6, 7.0, { colour: '#8a5a46', kind: 'brick', mortar: '#76492f' }, { ...flat, from: -22.2, at: [86.0], rows: [[4.6, 6.0], [1.2, 2.7]] }),
    slab(86.1, -28.1, 87.5, -23.7, 4.1, 4.24, '#8a7a66'), ...K.fence([[86.15, -23.7, 4.24], [86.15, -28.05, 4.24], [87.45, -28.05, 4.24]], 1.0, '#6b5b4a', { pitch: 0.16, width: 0.05 }),
    ...V.rear(91.4, 101.4, -28.2, 6.1, side, { ...flat, from: -23.9, at: [92.6, 94.6, 98.0, 100.2], rows: [[3.8, 5.3]] }), ...V.rear(91.55, 95.35, -31.7, 3.0, side, { ...flat, from: -28.1, at: [92.6, 94.3], rows: [[1.0, 2.3]] }), ...V.rear(95.5, 99.3, -33.4, 3.1, side, { ...flat, from: -28.1, at: [96.6, 98.3], rows: [[1.0, 2.3]] }),
  ];
};
const yard = (): RoofPart[] => [
  K.paving(94.9, -9.9, 96.1, -6.4, CONCRETE), K.paving(89.0, -10.3, 90.4, -9.4, '#8a857b'), ...K.fence([[96.35, -6.2, 0], [98.5, -6.2, 0]], 1.0, WHITE, { pitch: 0.12, width: 0.04 }), ...K.fence([[92.7, -6.2, 0], [94.7, -6.2, 0]], 1.0, WHITE, { pitch: 0.12, width: 0.04 }), ...dustbin(K, 100.6, -10.4), ...dustbin(K, 99.8, -10.4),
  ...shrub(K, 86.0, -10.2, 0.75, 0.9, 1401), ...shrub(K, 87.6, -10.1, 0.75, 0.85, 1402), ...shrub(K, 91.8, -10.1, 0.7, 0.9, 1403),
];
export default {
  osm: NO_14.osm, name: '14 to 18 Ross Street', style: 'blank', wall: GREY, roof: SLATE, trim: WHITE, glass: GLASS, surface: 'stucco', mortar: PLASTER_LINE,
  doors: [{ wall: K.ab(89.78, w), width: 0.95, height: 3.55, shape: 'rect' }, { wall: K.ab(95.2, w), width: 0.9, height: 3.15, shape: 'rect' }, { wall: K.ab(97.5, -13.0), width: 0.9, height: 3.15, shape: 'rect' }],
  roofParts: [...fourteen(), ...porch14(), ...sixteen(), ...roof(), ...yard(), ...K.joinery(), ...V.K.joinery()],
} satisfies BuildingProfile;
