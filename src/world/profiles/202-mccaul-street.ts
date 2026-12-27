import type { BuildingProfile, RoofPart } from '../appearance/profile.ts';
import { GLASS, LINING, nearOnly, range, shrub } from './kit/baldwin-north-pieces.ts';
import { dustbin, houseNumber, wireFence } from './kit/baldwin-south-pieces.ts';
import { pillar } from './kit/cecil-south-row.ts';
import { low } from './kit/henry-east-south-pieces.ts';
import { H202 as H, NO_202 } from './kit/mccaul-west-plan.ts';
import { westHouse } from './kit/mccaul-west-pieces.ts';
import { bayLights, filling, skirt } from './kit/ross-gables.ts';

const BRICK = '#6b4438', SEAM = '#5a392f', WHITE = '#cbc9c2', TILES = '#4b423c', LINE = '#3e3732', STONE = '#8f897f', BLUE = '#717d86', RED = '#7d4b3c', CREAM = '#bdb39c';
const COAT = { colour: BRICK, kind: 'brick' as const, mortar: SEAM }, BOARDS = { colour: '#8f887c', kind: 'siding' as const, mortar: '#7f786d' }, DARK = { tiles: TILES, line: LINE }, G = H.gable, P = H.porch, y = H.floor;
const T = westHouse(NO_202, { brick: BRICK, mortar: SEAM, frame: WHITE, sill: STONE }, H.S, [H.a0, H.a1]), { K, slab, skin } = T, F = T.face(H.wall), B = T.face(H.face);

const front = (): RoofPart[] => [
  skin([[H.a0, H.wall], [H.step + 0.2, H.wall]], 0, 7.0, COAT), skin([[H.step, H.wall], [H.step, H.face], [H.a1, H.face]], 0, 7.0, COAT), K.course([[H.step, H.face], [H.a1, H.face]], 0, 0.5, 0.11, STONE), ...low(K, F, 38.66, 39.66, 4.75, 6.45, { frame: WHITE, ring: RED, sill: STONE }),
  ...[41.52, 42.6].flatMap((a) => T.arched(B, a, 4.7, 0.6, 2.2, { ring: RED, sill: STONE, frame: WHITE })), ...T.arched(B, 42.13, 7.75, 0.46, 0.98, { ring: RED, sill: STONE, frame: WHITE }), K.on(B, 41.15, 42.95, 4.5, 4.58, 0.09, STONE),
  skin(H.bay, 0, 3.4, COAT), K.course(H.bay, 0, 0.7, 0.1, STONE), ...bayLights(K, H.bay, [[1.38, 3.18]], { half: 0.54, side: 0.26, frame: WHITE, sill: STONE, arch: [WHITE, RED] }, 0.1), ...skirt(K, H.bay, H.face, 3.55, 4.15, DARK, WHITE),
  ...T.door(F, 38.5, 39.6, y, 3.35, { frame: WHITE, leaf: '#6f5a48', light: 0.42, panes: [[0.18, 0.45, 0.82, 0.92]] }), ...houseNumber(F.F, F.s(39.95), 2.2, 0.16, '202', '#d8d5cc', 0.02),
];
const roofs = (): RoofPart[] => [
  ...T.slopes(H.a0, H.a1, H.wall, DARK, '#5b4c42', '#6d6a64', [G.a - G.half, H.a1, H.face]), ...T.crest(G, H.face, DARK, { board: '#54463c', deep: 0.26, over: 0.36, fill: COAT, ledge: false }), slab(H.a1 - 0.18, H.back, H.a1 + 0.02, H.face, 6.75, 6.95, '#5b4c42'),
  skin([[H.a0, H.back], [H.a0, H.wall]], 0, 6.9, COAT), ...T.end(H.a0, -1, H.back, H.wall, COAT), ...T.rake(H.a0, -1, '#5b4c42'), skin([[H.a1, H.face], [H.a1, H.back]], 0, 6.9, COAT), ...T.end(H.a1, 1, H.back, H.wall, COAT), ...T.rake(H.a1, 1, '#5b4c42'), skin([[H.a1, H.back], [H.a0, H.back]], 0, 6.8, COAT), ...K.stack(43.6, -4.2, 0.55, 0.8, 8.9, 10.9, BRICK, SEAM, STONE, 2),
];
const porch = (): RoofPart[] => {
  const g = { a: P.a, half: P.half, foot: P.foot, y: P.y }, f = P.b - 0.12, [c0, c1] = P.cols as readonly [number, number], beam = P.foot - 0.42, L = K.front(H.a0, H.a1, f + 0.02);
  return [
    slab(38.05, H.wall, 41.55, P.b, 0, y, BLUE), ...T.flight(38.72, 39.95, P.b, y, 3, 0.3, BLUE, '#87929a'), ...K.pitched('b', P.a, P.a - P.half, P.a + P.half, H.wall, P.b + 0.3, P.y, P.foot, TILES, LINE, { thick: 0.1 }), ...K.barge(P.a - P.half, P.a + P.half, P.foot, [P.a, P.y], P.b + 0.34, '#54463c', 0.2),
    filling(K, g, P.b - 0.05, P.foot - 0.02, P.y - 0.32, '#5a4a3f', { edge: 0.12, out: 0.05 }), filling(K, g, P.b - 0.05, P.foot + 0.16, P.y - 0.5, CREAM, { edge: 0.36, out: 0.08 }), slab(38.0, P.b - 0.18, 41.78, P.b, beam, P.foot - 0.02, WHITE), ...[38.0, 41.64].map((a) => slab(a, H.wall, a + 0.14, P.b - 0.1, beam, P.foot - 0.02, WHITE)), slab(38.1, H.wall, 41.68, P.b - 0.12, P.foot - 0.12, P.foot - 0.07, LINING),
    ...[c0, c1].flatMap((a) => pillar(K, a, f, 1.62, beam + 0.01, WHITE, [RED, '#6b3f32', STONE], 0.1, 0.44)), slab(40.05, f - 0.03, 41.15, f + 0.03, y + 0.86, y + 0.94, WHITE), slab(40.0, f - 0.05, 40.1, f + 0.05, y, y + 0.98, WHITE), slab(40.1, f - 0.045, 41.15, f - 0.02, y + 0.05, y + 0.88, '#6f6b64'),
    ...nearOnly(range(9).flatMap((i) => ([1, -1] as const).map((k) => { const s = L.s(40.12) + i * 0.115, t = s + k * 0.4, lo = L.s(40.1), hi = L.s(41.15), u = Math.max(lo, Math.min(hi, t)), h = 0.8 * Math.abs((u - s) / 0.4); return L.F.solid([[s - 0.018, y + 0.06], [s + 0.018, y + 0.06], [u + 0.018, y + 0.06 + h], [u - 0.018, y + 0.06 + h]], -0.012, 0.012, WHITE); }))),
    K.on(K.lift(L, 0.02), 38.2, 41.5, 0.05, 0.35, 0.01, '#5f6a72'),
  ];
};
const behind = (): RoofPart[] => {
  const R = H.rear, Q = H.low; T.lights(T.right(H.a1), [[-7.6, 4.2, 5.8, 0.42], [-7.6, 1.1, 2.7, 0.42]]); T.lights(T.rearFace(H.back), [[43.0, 4.2, 5.8, 0.42], [43.0, 1.0, 2.6, 0.45]]); T.lights(T.right(R.a1), [[-13.5, 3.8, 5.2, 0.42]]);
  return [...T.rear(R.a0, R.a1, R.b, R.top, BOARDS, { deck: '#5f6365', rim: '#8b857b', from: H.back, at: [39.7], rows: [[3.8, 5.2]] }), ...T.shed(Q.a0, Q.a1, Q.b, R.b, Q.top + 0.05, 3.3, BOARDS, { tiles: '#5c5f5c', line: '#4f524f' }, WHITE), ...T.vents([[41.6, -7.0], [43.0, -7.1]])];
};
const yard = (): RoofPart[] => [K.paving(38.8, 3.2, 39.9, 3.55, '#928e86'), slab(40.15, 2.65, 44.65, 3.62, 0, 0.085, '#55633d'), ...wireFence(K, [[38.05, 3.55], [38.6, 3.55]], 1.05), ...wireFence(K, [[40.1, 3.55], [44.7, 3.55], [44.7, 0.2]], 1.05), ...dustbin(K, 43.9, 2.7), ...dustbin(K, 43.2, 2.7, '#2f5a3e'), ...shrub(K, 41.6, 3.0, 0.4, 0.55, 2021)];
export default {
  osm: NO_202.osm, name: '202 McCaul Street', style: 'blank', wall: BRICK, roof: TILES, trim: WHITE, glass: GLASS, surface: 'brick', mortar: SEAM,
  doors: [{ wall: K.ab(39.05, H.wall), width: 1.0, height: 3.3, shape: 'rect' }], roofParts: [...front(), ...roofs(), ...porch(), ...behind(), ...yard(), ...K.joinery()],
} satisfies BuildingProfile;
