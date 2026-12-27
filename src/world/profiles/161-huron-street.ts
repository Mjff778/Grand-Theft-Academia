import type { BuildingProfile, RoofPart } from '../appearance/profile.ts';
import { CONCRETE, GLASS, IRON, nearOnly, painted, shrub, WHITE } from './kit/baldwin-north-pieces.ts';
import { dustbin } from './kit/baldwin-south-pieces.ts';
import { pillar } from './kit/cecil-south-row.ts';
import { H163 as H, NO_163, ROOM_163 as ROOM } from './kit/huron-college-plan.ts';
import { facade, gabledKit, type Skin } from './kit/huron-gabled.ts';

const TAN = '#a3917a', PALE = '#beb39c', CREAM = '#cfcabb', BROWN = '#4a3d36', TILES = '#6d6058', LINE = '#594e47', GREY = '#77787a', GREY_LINE = '#636466', CEDAR = '#a5784c', WEATHERED = '#8c857b', L: Skin = { colour: TAN, kind: 'stucco', mortar: TAN }, R: Skin = { colour: PALE, kind: 'painted-brick', mortar: '#ada28c' };
const T = gabledKit(NO_163, { brick: PALE, mortar: '#ada28c', frame: CREAM, sill: CREAM, shade: '#5a5044' }, H.S), { K } = T, { slab } = K, F = facade(T, H), left = { tiles: TILES, line: LINE }, right = { tiles: GREY, line: GREY_LINE };
const EDGE = -15.35, DECK = 4.42;

const front = (): RoofPart[] => {
  const M = K.lift(K.front(ROOM.a0, ROOM.a1, ROOM.b), 0.09);
  K.sash(M, -88.8, -86.5, 1.62, 3.42, { rail: 0, lights: 3 });
  return [
    T.skin([[H.a0, H.wall], [H.party, H.wall]], 0, 7.15, L), T.skin([[H.party, H.wall], [H.a1, H.wall]], 0, 7.15, R), T.skin([[H.a0, H.S.back[0]], [H.a0, H.wall]], 0, 6.85, L), T.skin([[H.a1, H.wall], [H.a1, H.S.back[0]]], 0, 6.85, R),
    T.skin([[ROOM.a0, H.wall], [ROOM.a0, ROOM.b], [ROOM.a1, ROOM.b], [ROOM.a1, H.wall]], 0, 4.05, L, 0.05), K.on(M, -88.92, -86.38, 1.52, 3.54, 0.01, CREAM), K.on(M, -89.4, -86.1, 0.72, 0.84, 0.06, CREAM),
    ...[-88.5, -86.45, -84.4].flatMap((a) => T.pane(F, a - 0.42, a + 0.42, 4.95, 6.5, { fill: TAN, rise: 0.12 })), ...[-82.55, -80.4, -78.3].flatMap((a) => T.pane(F, a - 0.42, a + 0.42, 4.95, 6.45, { fill: BROWN, rise: 0.22, frame: a === -80.4 ? CREAM : BROWN })),
    ...T.pane(F, -79.95, -78.6, 1.6, 3.3, { fill: BROWN, rise: 0.05, frame: BROWN }),
    ...K.door(F, -85.1, -84.1, H.floor, 3.2, { frame: CREAM, leaf: '#c4c0b6', panes: [[0.2, 0.75, 0.8, 0.92]], light: 0.4, knob: 'l' }), ...K.door(F, -82.75, -81.8, H.floor, 3.2, { frame: BROWN, leaf: '#6a5f55', panes: [[0.2, 0.5, 0.8, 0.92]], light: 0.4, knob: 'l' }),
  ];
};
const top = (): RoofPart[] => {
  const [g, h] = H.gables, G = K.lift(K.front(g.a - 1.6, g.a + 1.6, H.wall + 0.1), 0.05), s = G.s(g.a);
  return [
    ...T.slopes(H.a0 - 0.12, H.party, H.wall, left, CREAM, CREAM), ...T.slopes(H.party, H.a1 + 0.12, H.wall, right, CREAM, CREAM), ...T.end(H.a0, -1, H.S.back[0], H.wall, L), ...T.end(H.a1, 1, H.S.back[0], H.wall, R), ...T.rake(H.a0 - 0.12, -1, CREAM), ...T.rake(H.a1 + 0.12, 1, CREAM),
    ...T.crest(g, H.wall + 0.1, left, { board: CREAM, deep: 0.22, fill: L }), ...T.crest(h, H.wall + 0.1, right, { board: CREAM, deep: 0.26, fill: { colour: '#b5ab95', kind: 'fishscale', mortar: '#9c937f' } }),
    ...painted(G.F, [[[s - 0.82, 7.8], [s + 0.82, 7.8], [s, 9.25]]], CREAM, 0.03), ...painted(G.F, [[[s - 0.62, 7.9], [s + 0.62, 7.9], [s, 9.0]]], '#5d6a70', 0.045), ...nearOnly([K.on(G, g.a - 0.8, g.a + 0.8, 7.7, 7.8, 0.07, CREAM)]),
    ...K.stack(H.party, -24.6, 0.6, 0.9, 9.2, 11.3, '#8a5a45', '#77503f', '#6d6a63', 2), ...T.vents([[-88.9, -24.6], [-86.8, -24.6], [-80.6, -24.6], [-78.4, -24.6]]),
  ];
};
const porch = (): RoofPart[] => {
  const b = -15.75, brick = [PALE, '#ada28c', '#a65a4c', 'painted-brick'] as const, p1 = H.a1 - 0.05, S = K.front(-80.6, -77.0, b + 0.06), s0 = S.s(-80.6);
  const rail = (p: number, q: number, colour: string): RoofPart[] => [...K.fence([[p, EDGE - 0.12, DECK], [q, EDGE - 0.12, DECK]], 1.05, colour, { pitch: 0.2, width: 0.1, thick: 0.04, rail: 0.09 }), ...[p, (p + q) / 2, q].map((a) => slab(a - 0.05, EDGE - 0.18, a + 0.05, EDGE - 0.08, DECK - 0.05, DECK + 1.1, colour))];
  return [
    slab(H.a0 - 0.05, H.wall, H.a1 + 0.45, EDGE, 4.05, DECK - 0.03, CREAM), slab(H.a0 - 0.1, H.wall, H.a1 + 0.5, EDGE + 0.06, DECK - 0.05, DECK, '#7e7a73'), ...rail(-90.2, -83.45, CEDAR), ...rail(-83.35, -76.1, WEATHERED), ...K.fence([[-90.2, EDGE - 0.15, DECK], [-90.2, H.wall + 0.15, DECK]], 1.05, CEDAR, { pitch: 0.2, width: 0.1 }), ...K.fence([[-76.1, EDGE - 0.15, DECK], [-76.1, H.wall + 0.15, DECK]], 1.05, WEATHERED, { pitch: 0.2, width: 0.1 }),
    ...pillar(K, -89.75, b + 0.12, 1.75, 4.08, CREAM, [TAN, '#93826d', '#a99a84', 'stucco'], 0.13, 0.42), ...pillar(K, -85.55, b, 1.95, 4.08, CREAM, [TAN, '#93826d', '#a99a84', 'stucco'], 0.13, 0.42), ...[-83.2, -80.95, -76.75].flatMap((a) => pillar(K, a, b, 1.95, 4.08, CREAM, brick, 0.14, 0.46)),
    slab(-85.7, H.wall, p1, H.porch, H.floor - 0.12, H.floor, '#7f7c78'), slab(-85.65, H.wall, p1, H.porch - 0.1, 0, H.floor - 0.1, '#6d655c'),
    slab(-80.7, b - 0.04, -77.0, b + 0.04, 0.95, 1.7, CREAM), ...painted(S.F, [[[s0 + 0.75, 1.0], [s0 + 2.75, 1.0], [s0 + 1.75, 1.55]]], '#8c3a35', 0.03), slab(-80.7, b - 0.07, -77.0, b + 0.07, 1.68, 1.76, '#a65a4c'), slab(-80.6, b - 0.02, -77.0, b + 0.02, 0.12, 0.6, '#4b3f39'), ...painted(K.front(ROOM.a0, ROOM.a1, ROOM.b + 0.06).F, [[[0.5, 0.12], [3.9, 0.12], [3.9, 0.62], [0.5, 0.62]]], '#cbc8c0', 0.01),
    ...K.flight(-85.3, -83.5, H.porch, H.floor, 4, 0.29, '#97928a'), ...K.flight(-83.0, -81.2, H.porch, H.floor, 4, 0.29, '#8c8982'), ...K.fence([[-83.25, H.porch, H.floor], [-83.25, -14.5, 0.2]], 0.95, '#8c8378', { pitch: 0.3, width: 0.05 }), ...K.fence([[-81.1, H.porch, H.floor], [-81.1, -14.4, 0.2], [-81.1, -9.6, 0.05]], 0.95, IRON, { pitch: 0.13 }),
  ];
};
const behind = (): RoofPart[] => {
  const E = K.lift(K.east(H.a1, H.S.back[0], H.wall), 0.09), W = K.lift(K.west(H.a0, H.S.back[0], H.wall), 0.09), white: Skin = { colour: '#bdbab2', kind: 'siding', mortar: '#a8a59d' };
  T.lights(E, [[-23.4, 8.0, 9.1, 0.32], [-21.0, 4.7, 6.2, 0.4], [-26.4, 4.7, 6.2, 0.4], [-25.0, 1.4, 2.9, 0.4]]); T.lights(W, [[-21.2, 4.7, 6.2, 0.4], [-26.2, 4.7, 6.2, 0.4], [-20.0, 1.3, 2.6, 0.4]]);
  return [
    ...T.rear(H.a0, H.party, H.rear, H.flat, white, { deck: '#8c5a4e', rim: '#a9a6a0', at: [-88.8, -86.8, -84.8], rows: [[4.3, 5.8]], right: false }), ...T.rear(H.party, H.a1, H.rear, H.flat, white, { deck: '#8c5a4e', rim: '#a9a6a0', at: [-81.6, -78.4], rows: [[4.3, 5.8]], left: false }),
    ...T.shed(-83.1, -79.2, -37.5, H.rear, 3.1, 3.9, white, right, WHITE), ...T.shed(-89.6, -84.4, -36.0, H.rear, 2.7, 3.5, white, right, WHITE),
  ];
};
const yard = (): RoofPart[] => [
  K.paving(-85.4, -14.0, -83.2, -9.5, CONCRETE), K.paving(-82.9, -14.0, -81.2, -9.5, '#b0aca2'), ...K.fence([[-80.9, -9.4, 0.02], [-76.5, -9.4, 0.02], [-76.5, -13.5, 0.02]], 1.0, IRON, { pitch: 0.13 }), K.bed(-77.4, -10.1, '#4a4f35'),
  ...[-88.8, -87.4, -86.2].flatMap((a, i) => shrub(K, a, -14.3, 0.55, 0.5, 1610 + i, ['#4b6038', '#5b7044', '#3c4d2d'])), ...shrub(K, -79.4, -13.6, 0.6, 0.45, 1614, ['#40573a', '#4d6645', '#33462f']), ...shrub(K, -78.0, -12.6, 0.6, 0.45, 1615, ['#40573a', '#4d6645', '#33462f']), ...dustbin(K, -75.9, -17.0),
];

export default {
  osm: NO_163.osm, name: '161 and 163 Huron Street', style: 'blank', wall: PALE, roof: GREY, trim: CREAM, glass: GLASS, surface: 'painted-brick', mortar: '#ada28c',
  doors: [{ wall: K.ab(-84.6, H.wall), width: 1.0, height: 3.2, shape: 'rect' }, { wall: K.ab(-82.28, H.wall), width: 0.95, height: 3.2, shape: 'rect' }],
  roofParts: [...front(), ...top(), ...porch(), ...behind(), ...yard(), ...K.joinery()],
} satisfies BuildingProfile;
