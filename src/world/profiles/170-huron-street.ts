import type { BuildingProfile, RoofPart } from '../appearance/profile.ts';
import { CONCRETE, GLASS, nearOnly, painted, range, shrub, type P3, type Pt } from './kit/baldwin-north-pieces.ts';
import { dustbin, wireFence } from './kit/baldwin-south-pieces.ts';
import { spandrel } from './kit/cecil-north-bays.ts';
import { pent } from './kit/cecil-south-row.ts';
import { H170 as H, NO_170 } from './kit/huron-college-plan.ts';
import { gabledKit, spindles, type Skin } from './kit/huron-gabled.ts';
import { peak, verge } from './kit/spadina-crescent-pieces.ts';

const YELLOW = '#bba97c', SEAM = '#a9986e', BROWN = '#4a3c33', PALE = '#cdcac0', TILES = '#85888a', LINE = '#6f7274', COAT: Skin = { colour: YELLOW, kind: 'painted-brick', mortar: SEAM }, SIDE: Skin = { colour: '#8a5a48', kind: 'brick', mortar: '#7a6d60' };
const T = gabledKit(NO_170, { brick: YELLOW, mortar: SEAM, frame: BROWN, sill: BROWN, shade: '#4f452f' }, H.S), { K } = T, { slab, hull } = K, F = K.lift(K.front(H.a0, H.a1, H.wall), 0.09), roof = { tiles: TILES, line: LINE }, back = H.S.back[0] + 0.25;

const front = (): RoofPart[] => {
  K.sash(F, 107.8, 109.35, 1.5, 3.25, { lights: 3, frame: PALE, sill: PALE, rail: 0.3 }); K.sash(F, 114.45, 115.9, 1.45, 3.3, { lights: 3, rail: 0.62 });
  return [
    T.skin([[H.a0, H.wall], [H.a1, H.wall]], 0, 6.5, COAT), T.skin([[H.a1, H.wall], [H.a1, H.back]], 0, 6.4, SIDE), T.skin([[H.a0, H.back], [H.a0, H.wall]], 0, 6.4, SIDE), ...[108.02, 109.05, 110.83, 112.4, 114.22, 115.35].flatMap((a) => T.pane(F, a - 0.3, a + 0.3, 4.55, 6.0, { fill: BROWN, ring: BROWN, rise: 0.12, deep: 0.08, plate: BROWN })),
    ...K.door(F, 110.45, 111.35, H.floor, 3.3, { frame: BROWN, leaf: '#8a7a5c', panes: [[0.2, 0.5, 0.8, 0.92]], light: 0.45, knob: 'r' }), ...K.door(F, 112.2, 113.1, H.floor, 3.3, { frame: BROWN, leaf: '#6a5b47', panes: [[0.2, 0.2, 0.8, 0.92]], light: 0.45, knob: 'l' }), ...[107.0, 109.95, 113.45, 116.95].flatMap((a) => K.pipe(F, a, 4.6, 6.3, BROWN)),
  ];
};
const tracery = (g: { a: number; y: number; foot: number }): RoofPart[] => {
  const G = K.lift(K.front(g.a - 1.5, g.a + 1.5, H.wall + 0.1), 0.05), s = G.s(g.a), bough = (y: number, w: number): Pt[][] => [-1, 1].map((k) => [[s, y], [s + k * w * 0.5, y + 0.2], [s + k * w, y + 0.12], [s + k * w * 0.5, y + 0.12]]);
  return nearOnly(painted(G.F, [[[s - 0.03, g.foot + 0.1], [s + 0.03, g.foot + 0.1], [s + 0.03, g.y - 0.7], [s - 0.03, g.y - 0.7]], ...bough(g.foot + 0.2, 1.0), ...bough(g.foot + 0.65, 0.75), ...bough(g.foot + 1.1, 0.52), ...bough(g.foot + 1.5, 0.32)], '#b5a88c', 0.04));
};
const top = (): RoofPart[] => {
  const W = H.wing, c = (W.a0 + W.a1) / 2;
  return [
    ...T.slopes(H.a0, H.party, H.wall, roof, BROWN, BROWN), ...T.slopes(H.party, H.a1 + 0.14, H.wall, roof, BROWN, BROWN), ...T.end(H.a0, -1, back, H.wall, SIDE), ...T.end(H.a1, 1, back, H.wall, SIDE), ...T.rake(H.a1 + 0.14, 1, BROWN), ...H.gables.flatMap((g) => [...T.crest(g, H.wall + 0.1, roof, { board: BROWN, deep: 0.1, over: 0.2, fill: { colour: '#5d4b3b', kind: 'siding', mortar: '#4d3e31' } }), ...tracery(g)]),
    ...K.stack(H.a1 - 0.45, -15.6, 0.7, 0.9, 8.6, 11.0, '#8a5a48', '#77503f', '#9c988e', 2), ...K.stack(H.party, -16.0, 0.5, 0.8, 8.8, 10.6, '#8a5a48', '#77503f', '#9c988e', 1),
    ...K.pitched('b', c, W.a0 - 0.25, W.a1 + 0.25, W.b - 0.25, -18.6, W.ridge, W.eave, TILES, LINE, { thick: 0.14 }), ...peak(K, [W.a1, W.b], [W.a0, W.b], { at: c, half: (W.a1 - W.a0) / 2 + 0.25, foot: W.eave, y: W.ridge }, W.eave - 0.05, '#7d5042', 'brick', '#6f6358', 0.03),
  ];
};
const porch = (): RoofPart[] => {
  const { a0, a1, b } = H.porch, floor = H.floor, c = 111.88, half = 2.35, e = b + 0.32, foot = 3.72, y = 4.95, M = K.front(109.9, 113.85, b - 0.05);
  const post = (a: number): RoofPart[] => [hull(PALE, ...([[0.17, 1.55], [0.11, 3.3]] as const).flatMap(([r, v]) => [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([i, j]): P3 => [a + r * i!, b - 0.2 + r * j!, v]))), slab(a - 0.2, b - 0.4, a + 0.2, b, floor, 1.55, PALE), slab(a - 0.17, b - 0.37, a + 0.17, b - 0.03, 3.26, 3.38, BROWN)];
  return [
    slab(a0, H.wall, a1, b, floor - 0.12, floor, '#6f7a66'), slab(a0 + 0.05, H.wall, a1 - 0.05, b - 0.06, 0, floor - 0.1, BROWN), ...pent(K, a0 - 0.3, a1 + 0.3, H.wall, b, 3.62, 4.45, roof, BROWN, [0.9, 0.9]), ...[a0 + 0.35, 110.15, 111.88, 113.6, a1 - 0.35].flatMap(post), slab(a0 + 0.1, b - 0.3, a1 - 0.1, b - 0.1, 3.36, 3.5, PALE),
    ...([-1, 1] as const).flatMap((k) => K.slope([[c + k * half, e, foot], [c, e, y], [c, H.wall + 0.3, y], [c + k * half, H.wall + 0.3, foot]], TILES, LINE, 0.1)), ...verge(K, c, half + 0.03, foot, y, e + 0.05, b - 0.1, BROWN, 0.18, '#5a4a3f'), ...peak(K, [c - half, b - 0.02], [c + half, b - 0.02], { at: c, half, foot, y }, foot - 0.02, '#4a4038', 'siding', '#3c332c', 0.02),
    ...spandrel(M, 110.35, 113.4, 3.12, 3.56, [109.95, 113.8], PALE, PALE, { rise: 0.3, t0: -0.14 }), ...([[a0 + 0.58, 109.93], [113.82, a1 - 0.58]] as const).flatMap(([p, q]) => spindles(K, p, q, b - 0.2, 0.88, 1.55, PALE)),
    ...K.flight(110.4, 111.7, b, floor, 4, 0.29, '#8a8780'), ...K.flight(112.05, 113.35, b, floor, 4, 0.29, '#8a8780'), slab(111.72, b - 0.05, 112.03, b + 0.85, 0, 0.55, '#8a5244'), ...nearOnly(range(2).map((i) => slab(108.0 + i * 6.8, b - 0.5, 108.6 + i * 6.8, b - 0.32, floor, floor + 0.05, '#5a5c58'))),
  ];
};
const behind = (): RoofPart[] => {
  const E = K.lift(K.east(H.a1, H.back, H.wall), 0.09), W = H.wing, B = K.lift(K.back(W.a0, W.a1, W.b), 0.09), S = K.lift(K.east(W.a1, W.b, H.back), 0.09), brick: Skin = { colour: '#7d5042', kind: 'brick', mortar: '#6f6358' };
  T.lights(E, [[-12.0, 4.5, 6.0, 0.4], [-17.4, 4.5, 6.0, 0.4], [-13.4, 1.4, 2.9, 0.4], [-15.4, 7.4, 8.4, 0.35]], { frame: PALE, sill: PALE }); T.lights(S, [[-23.4, 3.2, 4.6, 0.38], [-26.4, 3.2, 4.6, 0.38], [-25.0, 0.9, 2.4, 0.4]], { frame: PALE, sill: PALE }); for (const a of [110.4, 113.8]) for (const y of [0.9, 3.2]) K.sash(B, a - 0.42, a + 0.42, y, y + 1.5, { frame: PALE, sill: PALE });
  return [T.skin([[W.a1, H.back], [W.a1, W.b], [W.a0, W.b], [W.a0, H.back]], 0, W.eave - 0.05, brick), ...T.rear(H.a0, 108.6, -29.55, 3.0, brick, { deck: '#6a6d6e', rim: '#8f8c86', from: H.back })];
};
const yard = (): RoofPart[] => [
  K.paving(110.4, -6.0, 113.1, -4.1, CONCRETE), ...wireFence(K, [[106.9, -6.4], [106.9, -4.1], [110.2, -4.1]], 1.0), ...wireFence(K, [[113.3, -4.1], [116.2, -4.1]], 1.0), ...dustbin(K, 109.6, -5.7), ...dustbin(K, 114.6, -5.8), ...shrub(K, 116.8, -8.2, 0.6, 1.5, 1701), ...shrub(K, 107.8, -6.0, 0.4, 0.6, 1702),
];

export default {
  osm: NO_170.osm, name: '170 and 172 Huron Street', style: 'blank', wall: YELLOW, roof: TILES, trim: BROWN, glass: GLASS, surface: 'painted-brick', mortar: SEAM,
  doors: [{ wall: K.ab(110.9, H.wall), width: 0.9, height: 3.3, shape: 'rect' }, { wall: K.ab(112.65, H.wall), width: 0.9, height: 3.3, shape: 'rect' }],
  roofParts: [...front(), ...top(), ...porch(), ...behind(), ...yard(), ...K.joinery()],
} satisfies BuildingProfile;
