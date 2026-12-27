import type { BuildingProfile, RoofPart } from '../appearance/profile.ts';
import { CONCRETE, GLASS, shrub, WHITE } from './kit/baldwin-north-pieces.ts';
import { dustbin, wireFence } from './kit/baldwin-south-pieces.ts';
import { pent, pillar } from './kit/cecil-south-row.ts';
import { H171 as H, NO_171 } from './kit/huron-college-plan.ts';
import { facade, gabledKit, spindles, type Skin } from './kit/huron-gabled.ts';

const RED = '#8c3f3b', SEAM = '#7c3632', CREAM = '#c9c2ae', TILES = '#55585b', LINE = '#434649', PINK: Skin = { colour: '#94605c', kind: 'painted-brick', mortar: '#855450' }, PAINT: Skin = { colour: RED, kind: 'painted-brick', mortar: SEAM };
const T = gabledKit(NO_171, { brick: RED, mortar: SEAM, frame: CREAM, sill: CREAM, shade: '#4a2422' }, H.S), { K } = T, { slab } = K, F = facade(T, H), roof = { tiles: TILES, line: LINE };

const front = (): RoofPart[] => {
  for (const [p, q] of [[-119.45, -118.75], [-117.42, -116.72], [-115.65, -114.95], [-113.92, -113.22], [-112.05, -111.35], [-110.15, -109.45]] as const) K.sash(F, p, q, 4.85, 6.6);
  K.sash(F, -119.2, -117.3, 1.5, 3.25, { lights: 2 }); K.sash(F, -111.3, -109.4, 1.5, 3.25, { lights: 2 });
  return [
    T.skin([[H.a0, H.wall], [H.a1, H.wall]], 0, 7.3, PAINT), T.skin([[H.a1, H.wall], [H.a1, H.S.back[0]]], 0, 7.05, PAINT), T.skin([[H.a0, H.S.back[0]], [H.a0, H.wall]], 0, 7.05, PAINT),
    ...K.door(F, -115.35, -114.4, H.floor, 3.15, { frame: CREAM, leaf: '#5b2a27', panes: [[0.18, 0.45, 0.82, 0.92]], light: 0.4, knob: 'r' }), ...K.door(F, -113.4, -112.45, H.floor, 3.15, { frame: CREAM, leaf: '#6f6a60', panes: [[0.18, 0.45, 0.82, 0.92]], light: 0.4, knob: 'l' }),
  ];
};
const top = (): RoofPart[] => [
  ...T.slopes(H.a0 - 0.12, H.party, H.wall, roof, CREAM, CREAM), ...T.slopes(H.party, H.a1 + 0.12, H.wall, roof, CREAM, CREAM), ...T.end(H.a0, -1, H.S.back[0], H.wall, PAINT), ...T.end(H.a1, 1, H.S.back[0], H.wall, PAINT), ...T.rake(H.a0 - 0.12, -1, CREAM), ...T.rake(H.a1 + 0.12, 1, CREAM),
  ...H.gables.flatMap((g) => T.crest(g, H.wall + 0.1, roof, { board: CREAM, deep: 0.3, fill: { colour: '#9a5f4a', kind: 'siding', mortar: '#7d4c3b' } })),
  ...K.stack(-118.6, -24.6, 0.5, 0.9, 9.4, 11.5, '#8a5a45', '#77503f', '#6d6a63', 1), ...K.stack(-113.2, -24.8, 0.5, 0.9, 9.4, 11.4, '#8a5a45', '#77503f', '#6d6a63', 2), ...T.vents([[-119.6, -24.4], [-117.4, -24.6], [-115.6, -24.4], [-111.0, -24.6], [-109.0, -24.4]]),
];
const porch = (): RoofPart[] => {
  const b = -15.85, posts = [-120.0, -116.0, -112.05, -107.95] as const, pier = [RED, SEAM, '#b9b2a2', 'painted-brick'] as const;
  return [
    slab(H.a0 + 0.05, H.wall - 0.02, H.a1 - 0.05, H.porch, H.floor - 0.12, H.floor, '#7d7a72'), slab(H.a0 + 0.15, H.wall, H.a1 - 0.15, H.porch - 0.1, 0, H.floor - 0.1, '#5a4a45'), ...posts.flatMap((a) => pillar(K, a, b, 1.7, 3.85, CREAM, pier, 0.15, 0.5)),
    ...pent(K, H.a0 - 0.1, H.a1 + 0.1, H.wall, H.porch, 4.2, 4.68, roof, CREAM, [0.9, 0.9]), ...([[-119.72, -116.28], [-111.77, -108.23]] as const).flatMap(([p, q]) => spindles(K, p, q, b, 0.85, 1.6, WHITE)), ...K.flight(-115.4, -112.6, H.porch, H.floor, 4, 0.28, '#8d8a82'),
    slab(-107.85, -17.3, -107.75, -16.2, 1.7, 3.3, '#a9a49a'),
  ];
};
const behind = (): RoofPart[] => {
  const W = K.lift(K.west(H.a0, H.S.back[0], H.wall), 0.09), E = K.lift(K.east(H.a1, H.S.back[0], H.wall), 0.09), frame = '#c4c1ba', grey = { colour: '#8f8c88', kind: 'siding', mortar: '#7d7a76' } as const;
  T.lights(E, [[-22.6, 8.0, 9.3, 0.35], [-20.4, 5.0, 6.3, 0.35], [-26.0, 4.9, 6.3, 0.4], [-25.0, 1.4, 2.9, 0.4]]); T.lights(W, [[-22.6, 8.0, 9.3, 0.35], [-21.0, 4.9, 6.3, 0.4], [-26.4, 4.9, 6.3, 0.4]]);
  return [
    ...T.rear(H.a0, H.a1, H.rear, H.flat, PINK, { deck: '#5b5f63', rim: '#8d8b87', at: [-119.3, -116.6, -114.9, -112.9, -110.9, -108.6], rows: [[4.4, 5.9]], frame }),
    ...T.shed(-117.6, -115.6, -35.3, H.rear, 2.3, 2.9, grey, roof, WHITE), ...T.shed(-112.0, -108.4, -36.3, H.rear, 2.7, 3.4, grey, roof, WHITE),
  ];
};
const yard = (): RoofPart[] => [
  K.paving(-115.3, -14.6, -112.6, -9.5, CONCRETE), ...wireFence(K, [[-120.4, -14.6], [-120.4, -9.35], [-115.5, -9.35]], 1.05), ...wireFence(K, [[-112.4, -9.35], [-107.5, -9.35]], 1.05), ...dustbin(K, -112.1, -11.4), ...dustbin(K, -111.4, -11.4), ...dustbin(K, -110.7, -11.4, '#3f6b3a'),
  ...shrub(K, -119.2, -14.6, 0.6, 1.2, 1691), ...shrub(K, -108.6, -14.4, 0.6, 1.0, 1692), K.bed(-119.4, -10.0), K.bed(-108.1, -10.0),
];

export default {
  osm: NO_171.osm, name: '169 and 171 Huron Street', style: 'blank', wall: RED, roof: TILES, trim: CREAM, glass: GLASS, surface: 'painted-brick', mortar: SEAM,
  doors: [{ wall: K.ab(-114.88, H.wall), width: 0.95, height: 3.15, shape: 'rect' }, { wall: K.ab(-112.92, H.wall), width: 0.95, height: 3.15, shape: 'rect' }],
  roofParts: [...front(), ...top(), ...porch(), ...behind(), ...yard(), ...K.joinery()],
} satisfies BuildingProfile;
