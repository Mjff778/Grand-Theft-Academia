import type { BuildingProfile, RoofPart } from '../appearance/profile.ts';
import { CONCRETE, GLASS, nearOnly, range, shrub, WHITE } from './kit/baldwin-north-pieces.ts';
import { dustbin } from './kit/baldwin-south-pieces.ts';
import { pent } from './kit/cecil-south-row.ts';
import { H167 as H, NO_167 } from './kit/huron-college-plan.ts';
import { facade, gabledKit, type Skin } from './kit/huron-gabled.ts';
import { boulder } from './kit/spadina-crescent-pieces.ts';

const PINK = '#95584a', SEAM = '#84503f', ORANGE = '#9c5c40', JOINT = '#875039', PALE = '#cfccc4', GREEN = '#3d5a4c', TILES = '#4c5a52', LINE = '#3d4943', AWNING = '#8f4a42', SIDING: Skin = { colour: '#8b8f92', kind: 'siding', mortar: '#797d80' };
const T = gabledKit(NO_167, { brick: PINK, mortar: SEAM, frame: PALE, sill: PALE, shade: '#4d2c24' }, H.S), { K } = T, { slab, hull } = K, F = facade(T, H), roof = { tiles: TILES, line: LINE }, L: Skin = { colour: PINK, kind: 'brick', mortar: SEAM }, R: Skin = { colour: ORANGE, kind: 'brick', mortar: JOINT };

const front = (): RoofPart[] => [
  T.skin([[H.a0, H.wall], [H.party, H.wall]], 0, 6.78, L), T.skin([[H.party, H.wall], [H.a1, H.wall]], 0, 6.78, R), T.skin([[H.a0, H.S.back[0]], [H.a0, H.wall]], 0, 6.5, L), T.skin([[H.a1, H.wall], [H.a1, H.S.back[0]]], 0, 6.5, SIDING),
  ...[-104.05, -101.95, -99.8].flatMap((a) => T.pane(F, a - 0.42, a + 0.42, 4.1, 5.95, { fill: PALE, ring: '#a8685a', rise: 0.24, deep: 0.2 })), ...[-97.0, -95.15, -93.2].flatMap((a) => T.pane(F, a - 0.42, a + 0.42, 4.1, 5.95, { fill: '#4c4a46', ring: '#c08a5e', rise: 0.24, deep: 0.2, frame: '#5a574f', sill: PALE })),
  ...nearOnly(range(16).map((i) => K.on(F, -98.1 + i * 0.39, -97.93 + i * 0.39, 6.42, 6.6, 0.035, '#c08a5e'))), K.on(F, H.party, H.a1, 6.6, 6.68, 0.03, '#b57c55'),
  ...T.pane(F, -103.85, -101.95, 0.95, 2.45, { fill: PINK, rise: 0.05, lights: 2 }), ...T.pane(F, -95.9, -94.3, 1.0, 2.6, { fill: GREEN, rise: 0.05, frame: '#3f4a44', sill: GREEN }),
  ...K.door(F, -100.25, -99.3, H.floor, 2.55, { frame: PALE, leaf: '#4a3a30', panes: [[0.18, 0.12, 0.82, 0.92]], light: 0.35, knob: 'r' }), ...K.door(F, -98.05, -97.1, H.floor, 2.65, { frame: GREEN, leaf: '#4e3329', panes: [[0.2, 0.45, 0.8, 0.9]], light: 0.4, knob: 'l' }),
];
const top = (): RoofPart[] => [
  ...T.slopes(H.a0 - 0.12, H.a1 + 0.12, H.wall, roof, PALE, PALE), ...T.end(H.a0, -1, H.S.back[0], H.wall, L), ...T.end(H.a1, 1, H.S.back[0], H.wall, SIDING), ...T.rake(H.a0 - 0.12, -1, PALE), ...T.rake(H.a1 + 0.12, 1, PALE),
  ...T.crest(H.gables[0], H.wall + 0.1, roof, { board: PALE, deep: 0.24, fill: { colour: '#c3c3bd', kind: 'siding', mortar: '#a5a6a1' } }), ...T.crest(H.gables[1], H.wall + 0.1, roof, { board: PALE, deep: 0.24, fill: { colour: '#66806f', kind: 'fishscale', mortar: '#54695c' } }),
  ...K.stack(-98.35, -24.6, 0.6, 0.9, 8.8, 10.6, '#8a5a45', '#77503f', '#6d6a63', 2), ...T.vents([[-103.6, -24.6], [-101.2, -24.6], [-95.6, -24.4], [-93.4, -24.6]]),
];
const porches = (): RoofPart[] => {
  const a0 = -104.7, a1 = H.party - 0.45, b0 = H.wall, b1 = -16.15, y1 = 3.5, y0 = 2.95, n = 28, w = (a1 - a0) / n, floor = H.floor;
  return [
    ...range(n).map((i) => { const p = a0 + w * i, red = [0, 1, 3, 13, 14, 16, 25, 27].includes(i); return hull(red ? AWNING : PALE, ...[p, p + w].flatMap((a) => [[a, b0, y1], [a, b1, y0], [a, b0, y1 - 0.05], [a, b1, y0 - 0.05]] as const)); }), slab(a0, b1 - 0.02, a1, b1 + 0.02, y0 - 0.17, y0 + 0.01, PALE), ...nearOnly(range(n).filter((i) => i % 2 === 0).map((i) => slab(a0 + w * i, b1 - 0.03, a0 + w * (i + 1), b1 + 0.03, y0 - 0.24, y0 - 0.15, PALE))),
    slab(a0, b1 - 0.1, a0 + 0.07, b1 - 0.03, floor, y0, PALE), slab(H.a0 + 0.05, b0, H.a1 - 0.05, H.porch, 0, floor, '#a29e94'),
    ...pent(K, H.party - 0.45, H.a1 - 0.05, b0, -16.25, 3.05, 3.62, roof, GREEN, [0, 0.7]), slab(H.party - 0.42, -16.35, H.party - 0.28, -16.2, floor, 2.9, PALE), ...[-95.7, -92.1].map((a) => slab(a - 0.09, -16.4, a + 0.09, -16.22, floor, 2.85, '#7d8a86')),
    ...K.fence([[-95.7, -16.3, floor], [-92.1, -16.3, floor], [-92.1, b0 + 0.1, floor]], 0.95, '#7f8b90', { pitch: 0.13, width: 0.03 }),
  ];
};
const behind = (): RoofPart[] => {
  const E = K.lift(K.east(H.a1, H.S.back[0], H.wall), 0.09), W = K.lift(K.west(H.a0, H.S.back[0], H.wall), 0.09), white: Skin = { colour: '#b9b7b0', kind: 'painted-brick', mortar: '#a6a49d' }, wood: Skin = { colour: '#8d7a63', kind: 'siding', mortar: '#7a6955' };
  T.lights(E, [[-21.2, 4.4, 5.8, 0.4], [-26.4, 4.4, 5.8, 0.4], [-24.8, 1.1, 2.5, 0.4]]); T.lights(W, [[-23.2, 7.4, 8.5, 0.3], [-21.0, 4.3, 5.8, 0.38], [-26.2, 4.3, 5.8, 0.38]]);
  return [
    ...T.rear(H.a0, H.party, H.rear, H.flat, white, { deck: '#a9aaa6', rim: WHITE, at: [-103.6, -100.2], rows: [[3.7, 5.1]], right: false }), ...T.rear(H.party, H.a1, H.rear, H.flat, SIDING, { deck: '#6a6d6e', rim: '#8f9190', at: [-97.2], rows: [[4.9, 5.8]], left: false }),
    ...T.shed(-103.4, -96.6, -37.1, H.rear, 2.6, 3.3, white, { tiles: '#7f8486', line: '#6b7072' }, WHITE), ...T.shed(-96.6, -91.7, -38.2, H.rear, 4.1, 4.9, wood, { tiles: '#5d6062', line: '#4c4f51' }, WHITE),
  ];
};
const yard = (): RoofPart[] => [
  K.paving(-100.5, -15.0, -98.6, -9.5, CONCRETE), ...K.fence([[-104.8, -15.4, 0.02], [-104.8, -9.4, 0.02], [-100.8, -9.4, 0.02], [-100.8, -13.4, 0.02]], 1.0, '#2c2f31', { pitch: 0.13 }), K.bed(-104.0, -10.1, '#4d4636'), K.bed(-92.6, -10.1, '#4d4636'),
  ...shrub(K, -103.8, -14.6, 0.55, 0.8, 1651), ...shrub(K, -102.2, -14.2, 0.6, 0.7, 1652, ['#4c5f35', '#5a6e40', '#3d4f2c']), ...shrub(K, -94.6, -14.6, 0.7, 1.2, 1653), boulder(K, -93.4, -13.9, 0.62, 0.75, '#9b978d'), ...dustbin(K, -104.2, -16.7), ...dustbin(K, -101.6, -12.2), ...shrub(K, -97.4, -13.6, 0.5, 0.6, 1654),
];

export default {
  osm: NO_167.osm, name: '165 and 167 Huron Street', style: 'blank', wall: PINK, roof: TILES, trim: PALE, glass: GLASS, surface: 'brick', mortar: SEAM,
  doors: [{ wall: K.ab(-99.78, H.wall), width: 0.95, height: 2.55, shape: 'rect' }, { wall: K.ab(-97.58, H.wall), width: 0.95, height: 2.65, shape: 'rect' }],
  roofParts: [...front(), ...top(), ...porches(), ...behind(), ...yard(), ...K.joinery()],
} satisfies BuildingProfile;
