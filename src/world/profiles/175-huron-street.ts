import type { BuildingProfile, RoofPart } from '../appearance/profile.ts';
import { CONCRETE, GLASS, nearOnly, shrub, WHITE } from './kit/baldwin-north-pieces.ts';
import { pent } from './kit/cecil-south-row.ts';
import { H175 as H, NO_175 } from './kit/huron-college-plan.ts';
import { facade, gabledKit, type Skin } from './kit/huron-gabled.ts';

const RED = '#9a413b', SEAM = '#883833', CREAM = '#cdc3a9', TILES = '#8c9093', LINE = '#767a7d', FASCIA = '#8d9779', BROWN: Skin = { colour: '#75423a', kind: 'siding', mortar: '#5f342e' }, PIER = '#6e4a3c', PIER_LINE = '#8a7363', PAINT: Skin = { colour: RED, kind: 'painted-brick', mortar: SEAM };
const T = gabledKit(NO_175, { brick: RED, mortar: SEAM, frame: CREAM, sill: CREAM, shade: '#4f211e' }, H.S), { K } = T, { slab } = K, F = facade(T, H), roof = { tiles: TILES, line: LINE }, G = H.gables[0];

const front = (): RoofPart[] => {
  const W = K.lift(K.front(H.a0, H.a1, H.wall + 0.1), 0.05);
  K.sash(F, -137.1, -136.38, 4.4, 6.12); K.sash(F, -134.7, -133.52, 4.4, 6.65, { lights: 2, rail: 0.3 }); K.sash(W, -134.5, -134.13, 7.58, 8.12, { rail: 0, sill: false }); K.sash(W, -133.97, -133.6, 7.58, 8.12, { rail: 0, sill: false }); K.sash(F, -135.2, -133.0, 1.0, 3.1, { lights: 3, rail: 0.4 });
  return [
    T.skin([[H.a0, H.wall], [H.a1, H.wall]], 0, 6.6, PAINT, 0.09), T.skin([[H.a1, H.wall], [H.a1, H.S.back[0]]], 0, 6.1, BROWN), T.skin([[H.a0, H.S.back[0]], [H.a0, H.wall]], 0, 6.1, BROWN),
    K.on(F, -134.7, -133.52, 5.92, 6.02, 0.1, CREAM), K.on(F, -134.8, -133.42, 4.38, 6.75, 0.02, CREAM), K.on(F, -137.2, -136.28, 4.38, 6.22, 0.02, CREAM), K.on(F, -135.32, -132.88, 0.96, 3.25, 0.02, CREAM), K.on(W, -134.62, -133.48, 7.46, 7.56, 0.09, CREAM), K.on(W, -134.6, -133.5, 7.5, 8.2, 0.02, CREAM), ...nearOnly([slab(-134.65, H.wall + 0.1, -133.45, H.wall + 0.32, 8.2, 8.27, CREAM)]),
    ...K.door(F, -137.2, -136.3, H.floor, 2.75, { frame: CREAM, leaf: '#b98f38', panes: [[0.2, 0.5, 0.8, 0.94]], light: 0.0, knob: 'r' }),
  ];
};
const top = (): RoofPart[] => {
  const slate: Skin = { colour: '#8a5045', kind: 'siding', mortar: '#744138' }, P = { ...G, foot: 8.3, half: (G.half * (G.y - 8.3)) / (G.y - G.foot) }, m = (G.y - G.foot) / G.half;
  return [
    ...T.slopes(H.a0 - 0.14, H.a1 + 0.14, H.wall, roof, CREAM, CREAM, [G.a - G.half, G.a + G.half, H.wall + 0.1]), ...T.end(H.a0, -1, H.S.back[0], H.wall, BROWN), ...T.end(H.a1, 1, H.S.back[0], H.wall, BROWN), ...T.rake(H.a0 - 0.14, -1, CREAM), ...T.rake(H.a1 + 0.14, 1, CREAM),
    ...T.crest(G, H.wall + 0.1, roof, { board: CREAM, deep: 0.36, over: 0.36, fill: PAINT, ledge: false }), ...K.rows([G.a - 1.2, H.wall + 0.1], [G.a + 1.2, H.wall + 0.1], P.foot, G.y - 0.3, 6, (y) => { const h = (G.y - 0.16 - y) / m; return [G.a - h, G.a + h]; }, { out: 0.05, depth: 0.12, colour: slate.colour, kind: slate.kind, mortar: slate.mortar }),
    ...K.stack(-132.9, -24.4, 0.5, 0.7, 8.6, 10.8, '#8a5a45', '#77503f', '#6d6a63', 1), ...T.vents([[-136.2, -24.4], [-134.6, -24.6]]),
  ];
};
const porch = (): RoofPart[] => {
  const b = -16.15, pier = (a: number, y: number): RoofPart => K.block4(a - 0.2, b - 0.2, a + 0.2, b + 0.2, 0, y, PIER, 'brick', PIER_LINE);
  return [
    slab(H.a0 + 0.05, H.wall, H.a1 - 0.05, H.porch, 0, H.floor, '#7c7770'), pier(-137.55, 3.3), pier(-132.35, 3.3), pier(-135.75, 1.42), slab(-136.0, b - 0.25, -135.5, b + 0.25, 1.42, 1.5, '#a39e94'), slab(-137.8, b - 0.24, -137.3, b + 0.24, 3.24, 3.32, FASCIA), slab(-132.6, b - 0.24, -132.1, b + 0.24, 3.24, 3.32, FASCIA),
    slab(-135.5, b - 0.05, -132.6, b + 0.05, 0.5, 1.2, '#6b7193'), ...nearOnly([[-135.4, -134.15], [-133.95, -132.7]].map(([p, q]) => slab(p!, b + 0.04, q!, b + 0.07, 0.62, 1.08, '#7d83a4'))), slab(-135.5, b - 0.08, -132.6, b + 0.08, 1.18, 1.25, '#7d83a4'),
    ...pent(K, H.a0 - 0.25, H.a1 + 0.3, H.wall, -15.95, 3.62, 4.3, roof, FASCIA, [0.9, 0.9]), ...K.flight(-137.3, -136.0, H.porch, H.floor, 3, 0.3, CONCRETE),
  ];
};
const behind = (): RoofPart[] => {
  const E = K.lift(K.east(H.a1, H.S.back[0], H.wall), 0.09), O = K.lift(K.east(H.a1, H.rear, H.S.back[0]), 0.09), grey: Skin = { colour: '#8f8a83', kind: 'siding', mortar: '#7b766f' };
  T.lights(E, [[-26.2, 4.4, 5.9, 0.36]]); T.lights(O, [[-29.4, 3.9, 5.3, 0.32], [-31.0, 3.9, 5.3, 0.32], [-29.8, 1.0, 2.4, 0.4]]);
  return [...T.rear(H.a0, H.a1, H.rear, H.flat, BROWN, { deck: '#8f9290', rim: '#5a4a44', at: [-136.4, -133.6], rows: [[3.9, 5.3]] }), ...T.shed(-137.7, -132.1, -37.3, H.rear, 2.1, 2.7, grey, roof, WHITE)];
};
const yard = (): RoofPart[] => [
  K.paving(-137.4, -15.5, -136.0, -9.6, CONCRETE), slab(-135.7, -15.3, -132.4, -10.4, 0, 0.05, '#6d6455'), ...[-14.6, -13.4, -12.2].flatMap((b, i) => shrub(K, -138.1, b, 0.36, 2.0 - 0.25 * i, 1750 + i, ['#3b5230', '#48633a', '#2f4227'])),
  ...shrub(K, -135.0, -14.6, 0.45, 0.8, 1754, ['#8a5c55', '#4e6640', '#3c5030']), ...shrub(K, -133.8, -14.9, 0.35, 1.0, 1755), ...shrub(K, -132.7, -14.7, 0.5, 0.7, 1756, ['#6d7f3f', '#7d8f4c', '#566633']), K.bed(-133.9, -13.2),
];

export default {
  osm: NO_175.osm, name: '175 Huron Street', style: 'blank', wall: RED, roof: TILES, trim: CREAM, glass: GLASS, surface: 'painted-brick', mortar: SEAM,
  doors: [{ wall: K.ab(-136.75, H.wall), width: 0.9, height: 2.75, shape: 'rect' }],
  roofParts: [...front(), ...top(), ...porch(), ...behind(), ...yard(), ...K.joinery()],
} satisfies BuildingProfile;
