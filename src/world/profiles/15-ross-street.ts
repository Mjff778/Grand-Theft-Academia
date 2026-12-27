import type { BuildingProfile, RoofPart } from '../appearance/profile.ts';
import { CONCRETE, GLASS, shrub } from './kit/baldwin-north-pieces.ts';
import { dustbin } from './kit/baldwin-south-pieces.ts';
import { pillar } from './kit/cecil-south-row.ts';
import { gabledKit, type Skin } from './kit/huron-gabled.ts';
import { filling, gableFace } from './kit/ross-gables.ts';
import { H15 as H, NO_15 } from './kit/ross-street-plan.ts';
import { cutRoof } from './kit/spadina-crescent-pieces.ts';

const BRICK = '#87504a', SEAM = '#76443e', WHITE = '#cecbc4', STONE = '#a99f8d', TILES = '#5d5852', LINE = '#4e4a45', COAT: Skin = { colour: BRICK, kind: 'painted-brick', mortar: SEAM }, BOARDED: Skin = { colour: '#c1beb6', kind: 'siding', mortar: '#a8a59d' };
const T = gabledKit(NO_15, { brick: BRICK, mortar: SEAM, frame: WHITE, sill: STONE, shade: '#4a2a26', surface: 'painted-brick' }, H.S), { K } = T, { slab, hull } = K, w = H.wall, R = H.front, P = H.porch, f = H.floor, tiles = { tiles: TILES, line: LINE };

const front = (): RoofPart[] => {
  const F = K.lift(K.front(R.a0, R.a1, R.b), 0.09), L = K.lift(K.front(H.a0, R.a0, w), 0.11), g = H.gable;
  for (const [p, q] of [[-92.9, -91.95], [-91.35, -90.4]] as const) { K.sash(F, p, q, 4.65, 6.6, { lintel: STONE }); K.sash(F, p, q, 1.05, 3.1, { lintel: STONE }); }
  K.sash(gableFace(K, g, R.b), -91.75, -91.05, 8.3, 9.1, { sill: WHITE }); K.sash(L, -95.6, -94.9, 4.65, 6.4, { lintel: STONE });
  return [
    T.skin([[R.a0, w], [R.a0, R.b], [R.a1, R.b], [R.a1, w]], 0, 7.3, COAT), T.skin([[H.a0, w], [R.a0, w]], 0, 6.8, COAT), T.skin([[R.a1, w], [H.a1, w]], 0, 6.8, COAT), ...T.crest(g, R.b, tiles, { board: WHITE, deep: 0.26, over: 0.45, fill: BOARDED }), filling(K, g, R.b, 7.35, 7.55, WHITE, { out: 0.07 }),
    ...K.door(L, -95.85, -95.2, f, 2.85, { frame: WHITE, leaf: '#b7b5ad', panes: [[0.2, 0.5, 0.8, 0.92]], knob: 'r' }), ...K.door(L, -94.85, -94.2, f, 2.85, { frame: WHITE, leaf: '#7c2f29', panes: [[0.2, 0.5, 0.8, 0.92]], knob: 'l' }),
  ];
};
const porch = (): RoofPart[] => {
  const { a, half, foot, y, b } = P, e = b + 0.25, piers = [-96.4, -93.95] as const;
  return [
    slab(-96.9, w, -93.6, b, 0, f, '#8a857b'), slab(-96.85, w, -93.55, b, foot - 0.3, foot, WHITE), ...K.pitched('b', a, a - half, a + half, w, e, y, foot + 0.02, TILES, LINE, { thick: 0.09, pitch: 0.18 }), ...K.barge(a - half, a + half, foot + 0.02, [a, y], e + 0.04, WHITE, 0.18, 0.06),
    hull(BOARDED.colour, [a - half + 0.25, b, foot], [a + half - 0.25, b, foot], [a, b, y - 0.18], [a - half + 0.25, b - 0.1, foot], [a + half - 0.25, b - 0.1, foot], [a, b - 0.1, y - 0.18]),
    ...piers.flatMap((c) => [slab(c - 0.27, b - 0.42, c + 0.27, b, 0, 1.1, '#7c3a30'), slab(c - 0.31, b - 0.46, c + 0.31, b + 0.03, 1.1, 1.2, STONE), ...[-0.14, 0.14].flatMap((d) => pillar(K, c + d, b - 0.2, 1.18, foot - 0.28, WHITE, undefined, 0.09))]),
    ...K.flight(-95.95, -94.4, b, f, 2, 0.32, '#97928a', '#a39e95'), ...K.fence([[-96.8, w + 0.2, f], [-96.8, b - 0.45, f]], 0.8, WHITE, { pitch: 0.13, width: 0.035 }),
  ];
};
const behind = (): RoofPart[] => {
  const B = H.block, W = H.wing, E = K.lift(K.east(H.a1, H.back, w), 0.09), V = K.lift(K.west(H.a0, H.back, w), 0.09), flat = { deck: '#66686a', rim: WHITE } as const, e = K.lift(K.east(B.a1, B.b0, -19.8), 0.09);
  for (const S of [E, V]) T.lights(S, [[-14.0, 4.6, 6.2, 0.38], [-17.8, 4.6, 6.2, 0.38], [-15.8, 1.2, 2.9, 0.38]]); T.lights(e, [[-21.4, 7.8, 9.4, 0.45], [-24.4, 7.8, 9.4, 0.45], [-21.4, 4.5, 6.1, 0.4], [-24.4, 4.5, 6.1, 0.4]]);
  return [
    ...cutRoof(K, H.roof, TILES, LINE, '#5f605f'), T.skin([[H.a0, H.back], [H.a0, w]], 0, 6.8, COAT), T.skin([[H.a1, w], [H.a1, H.back]], 0, 6.8, COAT), ...K.stack(H.a1 - 0.45, -15.6, 0.5, 0.8, 7.4, 10.6, '#7d4a3a', '#6b3e31', '#6d6a63', 2),
    ...T.rear(B.a0, B.a1, B.b0, B.top, { colour: '#a7a49c', kind: 'stucco', mortar: '#99968e' }, { ...flat, from: -19.7, at: [-90.7], rows: [[7.9, 9.4], [4.5, 6.1], [1.2, 2.8]] }), ...T.rear(W.a0, W.a1, W.b, W.top, COAT, { ...flat, rim: '#8b8982', from: -26.5, at: [-95.1, -92.9], rows: [[4.6, 6.2], [1.2, 2.8]] }),
  ];
};
const yard = (): RoofPart[] => [K.paving(-95.9, -8.8, -94.5, -4.0, CONCRETE), ...dustbin(K, -92.8, -9.6), ...dustbin(K, -92.0, -9.6), ...shrub(K, -90.6, -9.4, 0.65, 0.9, 1501), ...shrub(K, -89.4, -9.4, 0.6, 0.7, 1502, ['#4c5f35', '#5a6e40', '#3d4f2c'])];
export default {
  osm: NO_15.osm, name: '15 Ross Street', style: 'blank', wall: BRICK, roof: TILES, trim: WHITE, glass: GLASS, surface: 'painted-brick', mortar: SEAM,
  doors: [{ wall: K.ab(-95.52, w), width: 0.65, height: 2.85, shape: 'rect' }, { wall: K.ab(-94.52, w), width: 0.65, height: 2.85, shape: 'rect' }],
  roofParts: [...front(), ...porch(), ...behind(), ...yard(), ...K.joinery()],
} satisfies BuildingProfile;
