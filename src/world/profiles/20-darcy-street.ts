import type { BuildingProfile, RoofPart } from '../appearance/profile.ts';
import { GLASS, LINING, nearOnly, range, shrub, type P3 } from './kit/baldwin-north-pieces.ts';
import type { AB } from './kit/baldwin-north-plan.ts';
import { houseNumber } from './kit/baldwin-south-pieces.ts';
import { pent } from './kit/cecil-south-row.ts';
import { railing, wing } from './kit/darcy-mansards.ts';
import { H20 as H, NO_20 } from './kit/darcy-mccaul-plan.ts';
import { westHouse } from './kit/mccaul-west-pieces.ts';

const BRICK = '#743230', SEAM = '#632a29', BLACK = '#2a2c2f', TILES = { tiles: '#3b3f41', line: '#2c2f31' }, STONE = '#a39d90', WHITE = '#c5c4bf', TIMBER = '#a07d53', PIER = '#8e4b3a', FELT = { tiles: '#565d5f', line: '#474d4f' };
const COAT = { colour: BRICK, kind: 'painted-brick' as const, mortar: SEAM }, O = H.oriel, U = H.turret, P = H.porch, y = H.floor;
const T = westHouse(NO_20, { brick: BRICK, mortar: SEAM, frame: BLACK, sill: STONE, surface: 'painted-brick' }, H.S, [H.a0, H.a1]), { K, slab, hull, skin } = T, F = T.face(H.wall);
const pane = (l: AB, r: AB, y0: number, y1: number, edge: number): void => { const q = K.lift({ F: K.side(l, r).F, s: (x) => x }, 0.02); K.sash(q, edge, q.F.length - edge, y0, y1, { frame: BLACK, sill: false }); K.sash(q, edge + 0.05, q.F.length - edge - 0.05, y0 + 0.05, y1 - 0.05, { frame: WHITE, sill: false }); };

const front = (): RoofPart[] => {
  const ring = (g: number, h: number): P3[] => [[O.a - O.half - g, H.wall, h], [O.a - O.flat - g * 0.5, H.wall + O.out + g, h], [O.a + O.flat + g * 0.5, H.wall + O.out + g, h], [O.a + O.half + g, H.wall, h]], q = ring(0, 0).map(([a, b]): AB => [a, b]);
  for (const i of [0, 1, 2]) pane(q[i]!, q[i + 1]!, 4.95, 6.5, i === 1 ? 0.12 : 0.14);
  K.sash(F, -35.5, -34.65, 5.0, 5.75, { sill: STONE });
  return [
    skin([[H.a0, H.back], [H.a0, H.wall], [H.a1, H.wall], [H.a1, H.back], [H.a0, H.back]], 0, 6.95, COAT), K.course([[H.a0, H.wall], [H.a1, H.wall]], 0, 0.7, 0.12, '#8b857b', 'rough-stone'),
    hull(BLACK, ...ring(0.05, 4.62), ...ring(0.05, O.y1)), hull(BLACK, ...ring(0.13, 4.78), ...ring(0.13, 4.88)), hull(BLACK, ...ring(0.05, 4.62), [O.a - 0.8, H.wall, O.y0], [O.a + 0.8, H.wall, O.y0], [O.a - 0.4, H.wall + 0.35, O.y0], [O.a + 0.4, H.wall + 0.35, O.y0]), hull(BLACK, ...ring(0.22, 6.72), ...ring(0.3, 6.98)),
    ...T.door(F, -34.75, -33.85, y, 3.05, { frame: BLACK, leaf: '#b39a5c', light: 0.42, panes: [[0.14, 0.36, 0.86, 0.92]], knob: 'l' }), ...houseNumber(F.F, F.s(-33.45), 2.72, 0.18, '20', '#2b2c2d', 0.03), K.on(F, -33.7, -33.2, 2.62, 2.98, 0.02, '#b39a4a'),
  ];
};
const turret = (): RoofPart[] => {
  const at = (r: number, h: number): P3[] => range(8).map((i) => { const t = (i + 0.5) * 0.7854; return [U.a + r * Math.cos(t), U.b + r * Math.sin(t), h]; }), r = U.r / Math.cos(0.3927), side = at(r, 0);
  for (const i of [0, 1, 2, 7, 3]) { const p = side[i]!, q = side[(i + 1) % 8]!; pane([q[0], q[1]], [p[0], p[1]], 8.2, 9.3, 0.14); }
  const roof = at(r + 0.28, U.y1 + 0.02), top: P3 = [U.a, U.b, U.y];
  return [hull(BLACK, ...at(r, U.y0), ...at(r, U.y1)), hull(BLACK, ...at(r + 0.1, 7.85), ...at(r + 0.1, 8.02)), hull(BLACK, ...at(r + 0.25, U.y1 - 0.12), ...at(r + 0.3, U.y1 + 0.02)), hull(TILES.tiles, ...roof, top), K.slates(range(8).map((i) => [roof[i]!, roof[(i + 1) % 8]!, top]), 0.17, TILES.line)];
};
const roofs = (): RoofPart[] => {
  const A = H.attic, R = H.rear, V = { colour: '#8d9290', kind: 'siding' as const, mortar: '#7b807e' }, B = T.rearFace(A.b);
  K.sash(B, -35.0, -34.0, 7.6, 8.7, { sill: false, frame: WHITE }); K.sash(T.rearFace(R.b), -35.0, -33.8, 3.6, 4.9, { sill: false, frame: WHITE }); K.sash(T.rearFace(R.b), -35.0, -33.8, 1.0, 2.5, { sill: false, frame: WHITE });
  return [
    ...T.slopes(H.a0 - 0.1, H.a1 + 0.1, H.wall, TILES, BLACK, BLACK), ...T.end(H.a0, -1, H.back, H.wall, COAT), ...T.end(H.a1, 1, H.back, H.wall, COAT), ...T.rake(H.a0 - 0.1, -1, BLACK), ...T.rake(H.a1 + 0.1, 1, BLACK), ...K.pipe(F, -35.85, 3.9, 6.8, BLACK, 0.3), ...K.pipe(F, -31.3, 3.9, 6.8, BLACK, 0.3),
    ...T.rear(A.a0, A.a1, A.b, A.top, V, { deck: '#a7adab', rim: '#6a6e6d', from: H.back }), skin([[A.a0, H.back + 0.2], [A.a1, H.back + 0.2]], 7, A.top - 0.05, V), ...wing(T, R, A.b + 0.1, { colour: '#6f3a34', kind: 'brick', mortar: '#86574e' }, FELT, WHITE),
  ];
};
const porch = (): RoofPart[] => {
  const G = P.gable, f = P.b, low = 3.3, S = K.front(G.a - G.half, G.a + G.half, f), e = f + 0.3, m = (G.y - G.foot) / G.half;
  return [
    ...pent(K, G.a + G.half - 0.25, P.a1 + 0.15, H.wall, f, low, 3.95, TILES, BLACK), ...K.pitched('b', G.a, G.a - G.half, G.a + G.half, H.wall, e, G.y, G.foot, TILES.tiles, TILES.line, { thick: 0.1 }), ...K.barge(G.a - G.half, G.a + G.half, G.foot, [G.a, G.y], e + 0.04, BLACK, 0.2), hull('#34373a', ...[f - 0.08, f + 0.02].flatMap((v): P3[] => [[G.a - G.half + 0.12, v, G.foot - 0.02], [G.a + G.half - 0.12, v, G.foot - 0.02], [G.a, v, G.y - 0.12]])),
    ...nearOnly(range(6).map((i) => { const v = G.foot + 0.1 + i * 0.15, x = (G.y - 0.14 - v) / m; return K.on(S, G.a - x, G.a + x, v, v + 0.02, 0.035, '#4a4e51'); })), slab(P.a0 + 0.05, f - 0.14, P.a1, f, 3.1, 3.3, BLACK), slab(P.a0 + 0.05, H.wall, P.a0 + 0.19, f, 3.1, 3.3, BLACK), slab(P.a1 - 0.14, H.wall, P.a1, f, 3.1, 3.3, BLACK), slab(P.a0 + 0.1, H.wall, P.a1 - 0.05, f - 0.1, 3.18, 3.23, LINING),
    ...[[-35.8, 0.6], [-33.95, 0.5], [-31.35, 0.5]].flatMap(([a, w]) => [K.block4(a! - w! / 2, f - 0.55, a! + w! / 2, f - 0.05, 0, 1.76, PIER, 'brick', '#a07a68'), slab(a! - w! / 2 - 0.05, f - 0.6, a! + w! / 2 + 0.05, f, 1.76, 1.86, '#9a948a'), slab(a! - 0.09, f - 0.38, a! + 0.09, f - 0.2, 1.86, 3.12, BLACK)]),
    slab(P.a0 + 0.3, H.wall, P.a1 - 0.1, f - 0.1, 0, y, '#8f7a5e'), ...railing(K, [-33.68, f - 0.25], [-31.62, f - 0.25], y, 0.9, TIMBER), K.on(K.front(P.a0, P.a1, f - 0.12), -33.7, -31.6, 0.05, y, 0.03, TIMBER), ...nearOnly(range(13).map((i) => K.on(K.front(P.a0, P.a1, f - 0.12), -33.6 + i * 0.16, -33.59 + i * 0.16, 0.06, y - 0.02, 0.035, '#7f6140'))),
    ...T.flight(-35.48, -34.22, f - 0.1, y, 5, 0.29, '#93774f', '#a88b62'), ...([-35.55, -34.18] as const).flatMap((a) => [slab(a - 0.04, f + 0.98, a + 0.04, f + 1.06, 0, 1.0, TIMBER), hull(TIMBER, ...[a - 0.035, a + 0.035].flatMap((v): P3[] => [[v, f, 1.75], [v, f, 1.85], [v, f + 1.06, 0.95], [v, f + 1.06, 1.05]])), ...nearOnly(range(6).map((i) => { const u = (i + 0.5) / 6; return slab(a - 0.02, f + u * 1.0 - 0.035, a + 0.02, f + u * 1.0 + 0.035, 0.75 - 0.7 * u, 1.78 - 0.8 * u, TIMBER); }))]),
  ];
};
const yard = (): RoofPart[] => [slab(-33.75, f0, -31.1, 1.88, 0, 0.1, '#7c8f3e'), K.paving(-35.45, -1.1, -34.3, 1.8, '#918d84', 0.12), ...[-33.3, -32.55, -31.8].flatMap((a, i) => shrub(K, a, -2.05, 0.3, 0.5, 201 + i, ['#5a5a32', '#6a6438', '#4a4c2b']))], f0 = -2.4;
export default {
  osm: NO_20.osm, name: "20 D'Arcy Street", style: 'blank', wall: BRICK, roof: TILES.tiles, trim: BLACK, glass: GLASS, surface: 'painted-brick', mortar: SEAM,
  doors: [{ wall: K.ab(-34.3, H.wall), width: 0.9, height: 3.0, shape: 'rect' }], roofParts: [...front(), ...turret(), ...roofs(), ...porch(), ...yard(), ...K.joinery()],
} satisfies BuildingProfile;
