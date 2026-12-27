import type { BuildingProfile, RoofPart } from '../appearance/profile.ts';
import { GLASS, nearOnly, painted, range, shrub, stroke, type P3 } from './kit/baldwin-north-pieces.ts';
import { houseNumber } from './kit/baldwin-south-pieces.ts';
import { eastHouse, low } from './kit/henry-east-south-pieces.ts';
import { H1 as H, NO_1 } from './kit/henry-east-south-plan.ts';
import { spindles } from './kit/huron-gabled.ts';
import { bayLights } from './kit/ross-gables.ts';
import { cornice, peak, verge } from './kit/spadina-crescent-pieces.ts';

const RED = '#6d4438', SEAM = '#5d3a30', SAND = '#a8957a', WHITE = '#cdcbc4', BROWN = '#5d4a3f', TILES = '#573633', LINE = '#482c29', IRON = '#26282a', STONE = '#97938a', BRICK = { colour: RED, kind: 'brick' as const, mortar: SEAM }, G = H.gable, V = H.hall, y = H.floor;
const T = eastHouse(NO_1, { brick: RED, mortar: SEAM, frame: WHITE, sill: SAND }, { front: [5.35, 6.35], ridge: [-0.6, 10.1], back: [-6.55, 6.35] }), { K, slab, skin, hull } = T, F = T.face(H.wall), D = T.face(V.b, 0.05), E = T.right(H.a1);

const front = (): RoofPart[] => {
  const top = 6.8, at = { at: G.a, half: G.half, foot: G.foot, y: G.y }, bars = (p: number, q: number, y0: number, y1: number): RoofPart[] => nearOnly(range(6).map((i) => { const a = p + ((i + 0.5) * (q - p)) / 6; return K.on(T.face(H.bay[1]![1]), a - 0.012, a + 0.012, y0, y1, 0.16, IRON, 0.13); }));
  return [
    skin([[H.a0, H.wall], [H.a1, H.wall]], 0, 6.42, BRICK), skin(H.bay, 0, 6.35, BRICK), ...peak(K, [H.a0, H.wall], [H.a1, H.wall], at, 6.4, BROWN, 'siding', '#4f3f35', 0.06), ...verge(K, G.a, G.half + 0.02, G.foot, G.y, H.wall + 0.42, H.wall, '#6b5548', 0.28), K.course([[H.a0, H.wall], [H.a1, H.wall]], 6.34, 6.5, 0.12, '#6b5548'),
    ...low(K, K.lift(F, 0.04), 180.88, 181.66, 7.35, 8.5, { frame: WHITE, ring: false, sill: WHITE, rise: 0.1 }), ...low(K, F, 179.18, 180.08, 4.35, 5.8, { frame: WHITE, ring: SAND, sill: SAND }), ...bayLights(K, H.bay, [[4.45, 5.85], [1.17, 2.73]], { half: 0.55, side: 0.34, at: 182.98, frame: WHITE, sill: SAND, stone: SAND }, 0.1), ...bars(182.35, 183.6, 1.1, 2.8), K.course(H.bay, 0, 0.5, 0.11, STONE), K.course(H.bay, 3.4, 3.55, 0.1, SAND),
    ...cornice(K, H.bay, 6.3, top, 0.3, '#6b5548'), K.prism(H.bay.map(([a, b]) => [a, b] as const), top - 0.06, top + 0.02, '#6a6765'), ...K.fence(H.bay.map(([a, b]) => [a, b + 0.08, top] as const), 0.6, WHITE, { pitch: 0.12, width: 0.035, thick: 0.035 }),
  ];
};
const porch = (): RoofPart[] => [
  K.course([[V.a0, H.wall], [V.a0, V.b], [V.a1, V.b], [V.a1, H.wall]], 0, V.top, 0.05, WHITE, 'siding', '#b7b5ae'), K.course([[V.a0, H.wall], [V.a0, V.b], [V.a1, V.b], [V.a1, H.wall]], 0, 0.75, 0.08, STONE), hull(TILES, ...([[177.0, H.wall], [182.0, H.wall], [177.0, V.b + 0.35], [182.0, V.b + 0.35]] as const).map(([a, b]): P3 => [a, b, V.top + 0.08]), [177.0, H.wall, 4.0], [182.0, H.wall, 4.0], [177.0, V.b + 0.35, V.top + 0.2], [182.0, V.b + 0.35, V.top + 0.2]), slab(177.02, H.wall, 181.98, V.b + 0.3, V.top - 0.04, V.top + 0.1, WHITE),
  ...K.door(D, 178.55, 179.7, y, 2.95, { frame: WHITE, leaf: '#c3c0b8' }), ...nearOnly([hull('#c79a3a', ...range(7).flatMap((i): P3[] => [[179.12 + 0.32 * Math.cos((i * Math.PI) / 6), V.b + 0.12, 2.48 + 0.24 * Math.sin((i * Math.PI) / 6)], [179.12 + 0.32 * Math.cos((i * Math.PI) / 6), V.b + 0.15, 2.48 + 0.24 * Math.sin((i * Math.PI) / 6)]])), K.on(D, 179.85, 180.0, 1.55, 1.85, 0.1, IRON)]), ...T.twin(D, 180.12, 181.06, 1.75, 3.0, 0.07, WHITE, WHITE),
  ...T.flight(178.45, 179.8, V.b, y, 5, 0.28, STONE), ...[178.4, 179.85].flatMap((a) => K.fence([[a, V.b + 0.05, y], [a, V.b + 1.15, 0.15]], 0.88, IRON)), ...houseNumber(D.F, 78.2, 2.25, 0.2, '1', '#2d3032', 0.02),
];
const behind = (): RoofPart[] => {
  const R = H.rear, ridge: P3[] = [[G.a, H.wall + 0.4, G.y], [G.a, H.back - 0.28, G.y]], slope = (k: 1 | -1): RoofPart[] => K.slope([[G.a + k * G.half, H.wall + 0.4, G.foot], ridge[0]!, ridge[1]!, [G.a + k * G.half, H.back - 0.28, G.foot]], TILES, LINE, 0.15), at = { at: G.a, half: G.half, foot: G.foot, y: G.y }, m = (G.y - G.foot) / G.half, sky = (b: number): RoofPart[] => { const p = (a: number, v: number, t: number): P3 => [a, v, G.y - m * (a - G.a) + t], q = (g: number, t: number): P3[] => [p(182.6 + g, b + g, t), p(183.6 - g, b + g, t), p(183.6 - g, b + 0.8 - g, t), p(182.6 + g, b + 0.8 - g, t)]; return [hull('#3c3f43', ...q(0, 0.1), ...q(0, -0.05)), hull(GLASS, ...q(0.07, 0.12), ...q(0.07, 0))]; };
  T.lights(E, [[3.2, 4.4, 5.9, 0.42], [-1.0, 4.4, 5.9, 0.42], [-4.6, 4.4, 5.9, 0.42], [-1.0, 1.4, 2.9, 0.42], [-4.6, 1.4, 2.9, 0.42]], { sill: SAND }); T.lights(T.left(H.a0), [[1.0, 4.4, 5.9, 0.4], [-3.6, 4.4, 5.9, 0.4]]); K.sash(T.rearFace(H.back), 180.8, 181.7, 7.2, 8.5);
  return [
    ...slope(1), ...slope(-1), ...peak(K, [H.a1, H.back], [H.a0, H.back], at, 6.4, BROWN, 'siding', '#4f3f35', 0.06), ...K.barge(G.a - G.half, G.a + G.half, G.foot, [G.a, G.y], H.back - 0.26, '#6b5548', 0.24), skin([[H.a1, H.wall], [H.a1, H.back]], 0, 6.42, BRICK), skin([[H.a0, H.back], [H.a0, H.wall]], 0, 6.42, BRICK), K.gutter(G.a + G.half - 0.02, G.a + G.half + 0.02, H.wall, G.foot, '#4a3b34'),
    ...sky(1.6), ...sky(-2.2), ...K.stack(H.a1 + 0.15, 2.7, 0.5, 0.75, 0, 8.3, RED, SEAM, '#6d6a63', 0), ...nearOnly([hull('#9a9c9c', ...range(6).flatMap((i): P3[] => [8.2, 9.2].map((h): P3 => [H.a1 + 0.15 + 0.09 * Math.cos(i * 1.047), 2.7 + 0.09 * Math.sin(i * 1.047), h])))]),
    ...T.rear(R.a0, R.a1, R.b, R.top, BRICK, { deck: '#6f6b67', rim: '#8a8378', from: H.back, at: [179.5, 183.1], rows: [[4.0, 5.4]] }), ...K.slope([[R.a0 + 0.2, R.b - 0.75, 2.35], [R.a1 - 0.2, R.b - 0.75, 2.35], [R.a1 - 0.2, R.b, 2.8], [R.a0 + 0.2, R.b, 2.8]], '#8d8e8c', '#7a7b79', 0.06), ...[R.a0 + 0.3, 181.4, R.a1 - 0.3].map((a) => slab(a - 0.05, R.b - 0.7, a + 0.05, R.b - 0.6, 0, 2.35, '#7c6a55')), ...K.door(T.rearFace(R.b), 181.0, 181.85, 0.03, 2.1, { frame: WHITE, leaf: '#7f7b72' }),
    ...nearOnly([...([[2.0, 0.2, 0.5, 2.1], [-3.2, -6.0, 0.2, 1.3]] as const).map(([p, q, u, v]) => K.on(T.right(H.a1, 0.08), q, p, u, v, 0.012, '#aaa79f')), ...painted(T.right(H.a1, 0.08).F, [[18.4, 0.9, 18.9, 1.6], [18.9, 1.6, 19.2, 0.8], [19.2, 0.8, 19.6, 1.5], [23.6, 0.5, 24.2, 1.0], [24.2, 1.0, 24.5, 0.4], [24.5, 0.4, 25.2, 0.95]].map((l) => stroke([l[0]!, l[1]!, l[2]!, l[3]!, 0.06, 0.05])), '#2f3f5c', 0.02)]),
  ];
};
const yard = (): RoofPart[] => [
  K.paving(178.5, 8.5, 179.75, 11.9, '#97938b'), slab(180.1, 7.4, 184.9, 9.0, 0, 0.11, '#5f5240'), ...K.fence([[177.5, 11.7, 0], [178.4, 11.7, 0]], 1.15, IRON), ...K.fence([[179.85, 11.7, 0], [185.1, 11.7, 0], [185.1, 5.3, 0]], 1.15, IRON), ...[4.2, 1.0, -2.0, -5.0].map((b) => slab(185.42, b - 0.07, 185.56, b + 0.07, 0, 1.0, '#b99a35')), ...shrub(K, 181.0, 8.2, 0.5, 0.8, 101), ...shrub(K, 183.0, 8.2, 0.55, 0.95, 102), ...shrub(K, 184.2, 8.0, 0.45, 0.7, 103),
];
export default {
  osm: NO_1.osm, name: '1 Henry Street', style: 'blank', wall: RED, roof: TILES, trim: WHITE, glass: GLASS, surface: 'brick', mortar: SEAM,
  doors: [{ wall: K.ab(179.12, V.b), width: 1.1, height: 2.05, shape: 'rect' }], roofParts: [...front(), ...porch(), ...behind(), ...yard(), ...K.joinery()],
} satisfies BuildingProfile;
