import type { BuildingProfile, RoofPart } from '../appearance/profile.ts';
import { GLASS, LINING, nearOnly } from './kit/baldwin-north-pieces.ts';
import { dormer } from './kit/baldwin-north-gables.ts';
import { low } from './kit/henry-east-south-pieces.ts';
import { H224 as H, NO_224 } from './kit/mccaul-west-plan.ts';
import { longPorch, westHouse } from './kit/mccaul-west-pieces.ts';
import { deck } from './kit/spadina-willcocks-bays.ts';

const BRICK = '#6d4035', SEAM = '#5c352c', WHITE = '#cecbc3', STUCCO = '#b39a7c', PALE = '#b7a896', TILES = '#5a4a3e', LINE = '#4b3d33', IRON = '#26272a', CAP = '#9a968e', TIMBER = '#8a5c3c';
const COAT = { colour: BRICK, kind: 'brick' as const, mortar: SEAM }, PLASTER = { colour: STUCCO, kind: 'stucco' as const, mortar: STUCCO }, BACK = { colour: '#94593e', kind: 'brick' as const, mortar: '#804c35' }, P = H.porch, y = H.floor;
const T = westHouse(NO_224, { brick: BRICK, mortar: SEAM, frame: WHITE, sill: WHITE }, H.S, [H.a0, H.a1]), { K, slab, skin } = T, F = T.face(H.wall);
const juliet = (p: number, q: number, b: number, y0: number, y1: number): RoofPart[] => K.fence([[p, b, y0], [p, b + 0.14, y0], [q, b + 0.14, y0], [q, b, y0]], y1 - y0, IRON, { pitch: 0.11, width: 0.018, foot: 0.03, thick: 0.02, posts: false });

const front = (): RoofPart[] => [
  skin([[H.a0, H.wall], [H.a1, H.wall]], 0, 6.6, COAT), ...[[119.32, 120.28], [121.35, 122.28]].flatMap(([p, q]) => [...low(K, F, p!, q!, 4.3, 6.02, { frame: WHITE, ring: WHITE, sill: WHITE, rise: 0.2 }), ...low(K, F, p! + 0.05, q! + 0.02, 1.35, 2.9, { frame: WHITE, ring: WHITE, sill: WHITE, rise: 0.16 })]),
  ...T.door(F, 123.33, 124.27, 4.2, 6.02, { frame: WHITE, leaf: '#c9c7c0', panes: [[0.16, 0.46, 0.84, 0.94]] }), ...low(K, F, 123.36, 124.24, 5.98, 6.04, { frame: WHITE, ring: WHITE, sill: false, rise: 0.2 }), ...juliet(123.15, 124.45, H.wall + 0.1, 4.22, 5.2),
  K.on(F, 122.98, 124.35, y, 3.05, 0.03, '#c3bfb4'), ...T.door(F, 123.4, 124.2, y, 2.75, { frame: WHITE, leaf: '#b1a58c', knob: 'l' }), ...T.fanlight(F, 123.8, 2.3, 0.26, GLASS, 0.1), ...nearOnly([K.on(F, 123.12, 123.2, 2.35, 2.6, 0.1, '#e0c58a')]),
];
const roofs = (): RoofPart[] => [
  ...T.slopes(H.a0 - 0.08, H.a1 + 0.08, H.wall, { tiles: TILES, line: LINE }, WHITE, WHITE).slice(0, -1), ...deck(K, H.a0, H.back, H.a1, H.S.ridge[0] + 0.05, H.flat, '#45484b', '#8f8a81', 0.12),
  ...H.dormers.flatMap(([p, q]) => { const c = (p + q) / 2; return [...dormer(K, p, q, 1.05, -2.6, 7.3, 10.2, 11.0, { side: '#bdb08d', tiles: TILES, line: LINE, trim: WHITE, over: 0.22, face: PALE }), ...T.door(T.face(1.05, 0.02), c - 0.48, c + 0.48, 7.62, 9.55, { frame: WHITE, leaf: '#cac8c2', panes: [[0.16, 0.42, 0.84, 0.94]] }), ...juliet(c - 0.68, c + 0.68, 1.08, 7.62, 8.62)]; }),
  skin([[H.a0, H.back], [H.a0, H.wall]], 0, 6.5, PLASTER), skin([[H.a0, H.back], [H.a0, H.S.ridge[0]]], 6.5, H.flat - 0.05, PLASTER), skin([[H.a1, H.wall], [H.a1, H.back]], 0, 6.5, COAT), skin([[H.a1, H.S.ridge[0]], [H.a1, H.back]], 6.5, H.flat - 0.05, COAT), skin([[H.a1, H.back], [H.a0, H.back]], 0, H.flat - 0.05, BACK),
  ...([[H.a0, -1, STUCCO], [H.a1, 1, BRICK]] as const).flatMap(([a, k, c]) => [K.hull(c, ...[a + k * 0.08, a - k * 0.1].flatMap((u): [number, number, number][] => [[u, H.wall, 6.45], [u, H.S.ridge[0], 6.45], [u, H.S.ridge[0], 9.35], [u, H.wall, 6.75]])), K.hull(WHITE, ...[a + k * 0.09, a + k * 0.14].flatMap((u): [number, number, number][] => [[u, 2.35, 6.7], [u, -2, 9.52], [u, 2.35, 6.5], [u, -2, 9.3]]))]),
  slab(122.4, -7.6, 123.4, -6.4, H.flat, H.flat + 0.45, '#8d9091'), slab(119.2, -9.6, 120.3, -8.7, H.flat, H.flat + 0.7, '#b4b6b4'),
];
const porch = (): RoofPart[] => {
  const f = P.b - 0.16, [p, q] = H.cut, pier = (a: number, h: number, w: number): RoofPart[] => [skin([[a - w / 2, f - 0.24], [a - w / 2, f + 0.15], [a + w / 2, f + 0.15], [a + w / 2, f - 0.24]], 0, h - 0.1, COAT, 0.01), slab(a - w / 2, f - 0.24, a + w / 2, f + 0.15, 0, h - 0.1, BRICK), slab(a - w / 2 - 0.05, f - 0.29, a + w / 2 + 0.05, f + 0.19, h - 0.12, h, CAP), slab(a - 0.13, f - 0.13, a + 0.13, f + 0.13, h, P.low - 0.3, WHITE)];
  return [
    ...longPorch(K, P.a0, P.a1, H.wall, P.b, P.low, P.high + 0.28, { tiles: '#4a4644', line: '#3d3a38' }, WHITE, []), slab(117.8, H.wall, 125.05, P.b - 0.1, P.low - 0.12, P.low - 0.08, LINING), slab(117.8, H.wall, p, P.b, 0, y, '#86827a'), slab(q, H.wall, 125.05, P.b, 0, y, '#86827a'), slab(p, H.wall, q, H.edge, 0, y, '#8f8c84'), ...T.flight(p, q, H.edge, y, 3, 0.3, '#99958c'),
    ...pier(118.35, 2.15, 0.7), ...pier(122.65, 1.45, 0.7), ...pier(124.6, 2.1, 0.7), ...K.boards([118.72, f - 0.05], [122.28, f - 0.05], 1.5, TIMBER, '#744c31'),
  ];
};
const behind = (): RoofPart[] => {
  const S = H.stair, B = T.rearFace(H.back); T.lights(B, [[119.2, 7.0, 8.4, 0.45], [121.4, 7.0, 8.4, 0.45], [119.2, 4.2, 5.6, 0.45], [121.4, 4.2, 5.6, 0.45], [122.9, 1.2, 2.6, 0.5]]); T.lights(T.left(H.a0), [[-0.6, 7.6, 8.4, 0.36], [-5.4, 4.3, 5.6, 0.4], [-1.6, 1.5, 2.5, 0.36], [-9.4, 4.3, 5.6, 0.4]]);
  return [
    ...T.shed(S.a0, S.a1, S.b, H.back, S.top + 0.05, 3.5, BACK, { tiles: '#8b8f90', line: '#7a7e7f' }, WHITE), ...T.door(B, 123.9, 124.7, 6.9, 8.9, { frame: WHITE, leaf: '#8a8d8f' }), ...T.door(B, 123.9, 124.7, 3.9, 5.9, { frame: WHITE, leaf: '#8a8d8f' }), ...T.door(B, 123.9, 124.7, 0.1, 2.1, { frame: WHITE, leaf: '#8a8d8f' }),
    ...[3.85, 6.85].flatMap((h) => [slab(122.4, H.back - 1.3, 125.0, H.back, h - 0.1, h, '#5d6063'), ...K.fence([[122.45, H.back - 0.1, h], [122.45, H.back - 1.25, h], [124.95, H.back - 1.25, h], [124.95, H.back - 0.1, h]], 1.0, IRON, { pitch: 0.16, width: 0.02 })]), ...[122.5, 124.9].map((a) => slab(a - 0.05, H.back - 1.27, a + 0.05, H.back - 1.17, 0, 9.2, IRON)), slab(122.3, H.back - 1.45, 125.05, H.back, 9.15, 9.22, '#7d8c94'),
  ];
};
export default {
  osm: NO_224.osm, name: '224 McCaul Street', style: 'blank', wall: BRICK, roof: '#45484b', trim: WHITE, glass: GLASS, surface: 'brick', mortar: SEAM,
  doors: [{ wall: K.ab(123.8, H.wall), width: 0.85, height: 2.7, shape: 'rect' }], roofParts: [...front(), ...roofs(), ...porch(), ...behind(), ...K.joinery()],
} satisfies BuildingProfile;
