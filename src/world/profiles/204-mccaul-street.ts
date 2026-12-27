import type { BuildingProfile, RoofPart } from '../appearance/profile.ts';
import { GLASS, LINING, nearOnly, range } from './kit/baldwin-north-pieces.ts';
import { dustbin, houseNumber } from './kit/baldwin-south-pieces.ts';
import { low } from './kit/henry-east-south-pieces.ts';
import { spindles } from './kit/huron-gabled.ts';
import { H204 as H, NO_204 } from './kit/mccaul-west-plan.ts';
import { westHouse } from './kit/mccaul-west-pieces.ts';
import { bayLights, filling, skirt } from './kit/ross-gables.ts';
import { deck } from './kit/spadina-willcocks-bays.ts';

const BRICK = '#7b4a3c', SEAM = '#683d31', WHITE = '#cdcbc5', TILES = '#4d4a48', LINE = '#403e3c', STONE = '#96908a', IRON = '#25272a', CREAM = '#bfb7a2', GREY = '#8d9196', GREEN = '#4b5d50', TIMBER = '#8f826d';
const COAT = { colour: BRICK, kind: 'brick' as const, mortar: SEAM }, SIDING = { colour: GREY, kind: 'siding' as const, mortar: '#7c8085' }, DARK = { tiles: TILES, line: LINE }, G = H.gable, P = H.porch, y = H.floor;
const T = westHouse(NO_204, { brick: BRICK, mortar: SEAM, frame: WHITE, sill: STONE }, H.S, [H.a0, H.a1]), { K, slab, skin } = T, F = T.face(H.wall), B = T.face(H.inner);
const juliet = (p: number, q: number, b: number, y0: number, y1: number): RoofPart[] => K.fence([[p, b, y0], [p, b + 0.14, y0], [q, b + 0.14, y0], [q, b, y0]], y1 - y0, IRON, { pitch: 0.11, width: 0.018, foot: 0.03, thick: 0.02, posts: false });

const front = (): RoofPart[] => [
  skin([[H.a0, H.wall], [H.corner, H.wall], [H.corner, H.inner]], 0, 6.7, COAT), skin([[H.corner - 0.1, H.inner], [H.a1, H.inner]], 0, 6.6, COAT), K.course([[H.a0, H.wall], [H.corner, H.wall]], 0, 0.55, 0.11, STONE), ...low(K, F, 47.36, 48.52, 4.75, 6.35, { frame: WHITE, ring: '#8f5a49', sill: STONE }),
  ...T.door(F, 47.72, 48.56, 6.9, 8.72, { frame: WHITE, leaf: '#c4c3bd', panes: [[0.14, 0.1, 0.86, 0.94]] }), ...juliet(47.6, 48.68, H.wall + 0.1, 6.92, 7.92), ...T.door(B, 51.02, 51.92, 4.5, 6.22, { frame: WHITE, leaf: '#c4c3bd', panes: [[0.14, 0.35, 0.86, 0.94]] }), ...juliet(50.88, 52.05, H.inner + 0.1, 4.52, 5.42),
  skin(H.bay, 0, 3.4, COAT), K.course(H.bay, 0, 1.05, 0.1, STONE), ...bayLights(K, H.bay, [[1.35, 3.18]], { half: 0.44, side: 0.26, frame: WHITE, sill: STONE, arch: [WHITE, '#8f5a49'] }, 0.1), ...skirt(K, H.bay, H.wall, 3.55, 4.1, DARK, WHITE),
  ...T.door(B, 50.86, 51.75, y, 3.3, { frame: WHITE, leaf: '#5d4a3d', light: 0.42, panes: [[0.2, 0.5, 0.8, 0.92]] }), ...houseNumber(B.F, B.s(52.2), 2.1, 0.16, '204', '#d8d5cc', 0.02),
];
const roofs = (): RoofPart[] => {
  const [e, v] = H.S.front, [r, z] = H.S.ridge, E = H.inner + 0.35, at = (b: number): number => v + ((e - b) / (e - r)) * (z - v);
  return [
    ...K.slope([[H.corner - 0.1, E, at(E) - 0.05], [H.a1 + 0.1, E, at(E) - 0.05], [H.a1 + 0.1, r, z], [H.corner - 0.1, r, z]], TILES, LINE, 0.14), slab(H.corner, E - 0.06, H.a1 + 0.1, E, at(E) - 0.3, at(E) - 0.05, WHITE), K.gutter(H.corner, H.a1 + 0.1, E, at(E), WHITE), slab(H.corner, H.inner, H.a1 + 0.05, E - 0.04, at(E) - 0.3, at(E) - 0.18, WHITE), skin([[H.corner, H.inner], [H.a1, H.inner]], 6.5, at(E) - 0.25, COAT),
    ...K.slope([[H.a0, H.wall, at(H.wall)], [H.corner, H.wall, at(H.wall)], [H.corner, r, z], [H.a0, r, z]], TILES, LINE, 0.14), ...T.crest(G, H.wall, DARK, { board: WHITE, deep: 0.28, over: 0.38, fill: COAT, ledge: false }), ...deck(K, H.a0, H.back, H.a1, r + 0.1, H.flat, '#44474a', '#8b857d', 0.1), ...nearOnly([[47.5, -7.2], [50, -7.3], [47.6, -11.4], [50.1, -11.3]].map(([a, b]) => slab(a! - 0.13, b! - 0.13, a! + 0.13, b! + 0.13, H.flat, H.flat + 0.3, '#b9bcbb'))),
    skin([[H.a0, H.back], [H.a0, H.wall]], 0, 6.6, COAT), skin([[H.a0, H.back], [H.a0, r]], 6.6, H.flat - 0.05, SIDING), skin([[H.a1, H.inner], [H.a1, r]], 0, 6.6, COAT), skin([[H.a1, r], [H.a1, H.back]], 0, H.flat - 0.05, SIDING), skin([[H.a1, H.back], [H.a0, H.back]], 0, H.flat - 0.05, { colour: '#b9b6ad', kind: 'siding', mortar: '#a8a59c' }),
    ...([[H.a0, -1], [H.a1, 1]] as const).map(([a, k]) => K.hull(COAT.colour, ...[a + k * 0.08, a - k * 0.1].flatMap((u): [number, number, number][] => { const b = k > 0 ? H.inner : H.wall; return [[u, b, 6.55], [u, b, at(b) - 0.12], [u, r, 6.55], [u, r, z - 0.12]]; }))), ...K.stack(H.a0 + 0.6, -4.2, 0.55, 0.8, 8.5, 10.6, BRICK, SEAM, STONE, 2),
  ];
};
const porch = (): RoofPart[] => {
  const g = { a: P.a, half: P.half, foot: P.foot, y: P.y }, f = P.b - 0.1, beam = P.foot - 0.34, S = K.front(P.a - 2, P.a + 2, P.b), m = (P.y - P.foot) / P.half;
  return [
    slab(48.55, H.inner, 52.35, P.b, 0, y, GREEN), ...T.flight(50.42, 51.8, P.b, y, 3, 0.3, '#9a978f'), ...K.pitched('b', P.a, P.a - P.half, P.a + P.half, H.inner + 0.1, P.b + 0.28, P.y, P.foot, TILES, LINE, { thick: 0.1 }), ...K.barge(P.a - P.half, P.a + P.half, P.foot, [P.a, P.y], P.b + 0.32, WHITE, 0.2),
    filling(K, g, P.b - 0.05, P.foot - 0.02, P.y - 0.32, CREAM, { edge: 0.1, out: 0.05 }), ...nearOnly(range(21).map((i) => { const d = (i - 10) * 0.16, top = P.y - 0.3 - m * Math.abs(d); return top - P.foot < 0.1 ? null : K.on(S, P.a + d - 0.008, P.a + d + 0.008, P.foot, top, 0.012, '#a39b87', 0); }).filter((p): p is RoofPart => p !== null)),
    slab(48.42, P.b - 0.16, 52.42, P.b, beam, P.foot - 0.02, WHITE), ...[48.42, 52.3].map((a) => slab(a, H.inner, a + 0.12, P.b - 0.1, beam, P.foot - 0.02, WHITE)), slab(48.5, H.inner, 52.35, P.b - 0.1, P.foot - 0.12, P.foot - 0.07, LINING), ...P.cols.map((a) => slab(a - 0.08, f - 0.08, a + 0.08, f + 0.08, y, beam + 0.01, WHITE)),
    ...spindles(K, 48.8, 50.32, f, y + 0.1, y + 0.92, WHITE), slab(50.28, f - 0.06, 50.4, f + 0.06, y, y + 1.0, WHITE),
  ];
};
const behind = (): RoofPart[] => {
  T.lights(T.rearFace(H.back), [[47.0, 6.9, 8.4, 0.5], [50.6, 6.9, 8.4, 0.5], [47.0, 4.0, 5.5, 0.5], [50.6, 4.0, 5.5, 0.5], [47.2, 1.0, 2.6, 0.6]]); T.lights(T.right(H.a1), [[-3.4, 4.3, 5.8, 0.42], [-8.4, 4.3, 5.6, 0.42], [-12.6, 4.3, 5.6, 0.42], [-10.4, 6.9, 8.2, 0.42], [-7.5, 1.2, 2.6, 0.42]]);
  return T.door(T.rearFace(H.back), 50.1, 51.0, 0.1, 2.3, { frame: WHITE, leaf: '#8a8d8f' });
};
const yard = (): RoofPart[] => [K.paving(50.5, 3.2, 51.7, 3.55, '#928e86'), slab(45.25, 2.55, 50.25, 3.62, 0, 0.085, '#665a48'), ...K.boards([45.2, 3.55], [50.2, 3.55], 1.25, TIMBER, '#786c59'), ...K.boards([52.0, 3.55], [52.75, 3.55], 0.95, TIMBER, '#786c59'), ...dustbin(K, 46.0, 2.95), ...dustbin(K, 46.7, 2.95, '#2f5a3e')];
export default {
  osm: NO_204.osm, name: '204 McCaul Street', style: 'blank', wall: BRICK, roof: '#44474a', trim: WHITE, glass: GLASS, surface: 'brick', mortar: SEAM,
  doors: [{ wall: K.ab(51.3, H.inner), width: 0.85, height: 3.2, shape: 'rect' }], roofParts: [...front(), ...roofs(), ...porch(), ...behind(), ...yard(), ...K.joinery()],
} satisfies BuildingProfile;
