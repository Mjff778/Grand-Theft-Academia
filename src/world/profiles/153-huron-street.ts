import type { BuildingProfile, RoofPart } from '../appearance/profile.ts';
import { CONCRETE, disc, GLASS, IRON, nearOnly, painted, shrub, WHITE, type P3 } from './kit/baldwin-north-pieces.ts';
import { frieze, porchPost } from './kit/baldwin-south-pieces.ts';
import { pent } from './kit/cecil-south-row.ts';
import { H155 as H, LOFT_155 as U, NO_155 } from './kit/huron-college-plan.ts';
import { facade, gabledKit, type Skin } from './kit/huron-gabled.ts';
import { verge } from './kit/spadina-crescent-pieces.ts';
import { pickets } from './kit/spadina-willcocks-bays.ts';

const RED = '#8a5044', SEAM = '#9b8a7e', TEAL = '#659294', JOINT = '#588082', WHITE_ = '#d2d0c9', BLACK = '#2a2c2f', SLATE: Skin = { colour: '#686a6d', kind: 'siding', mortar: '#535558' }, CEDAR = '#a9764a', CEDAR_LINE = '#8a5d38', TILES = '#6a6c6e', LINE = '#565859', L: Skin = { colour: RED, kind: 'brick', mortar: SEAM }, R: Skin = { colour: TEAL, kind: 'painted-brick', mortar: JOINT };
const T = gabledKit(NO_155, { brick: RED, mortar: SEAM, frame: BLACK, sill: '#b9b2a4', shade: '#3d2a26' }, H.S), { K } = T, { slab, hull } = K, F = facade(T, H), roof = { tiles: TILES, line: LINE }, dark = { tiles: '#47494c', line: '#393b3e' }, FLOOR = U.floor;

const brackets = (a: number): RoofPart[] => nearOnly([-0.11, 0.11].map((d) => hull(WHITE_, ...[a + d - 0.045, a + d + 0.045].flatMap((x): P3[] => [[x, H.wall + 0.08, 6.5], [x, H.wall + 0.17, 6.55], [x, H.wall + 0.18, 6.8], [x, H.wall + 0.36, 7.0], [x, H.wall + 0.36, 7.08], [x, H.wall + 0.08, 7.08]]))));
const front = (): RoofPart[] => {
  for (const [p, q] of [[-58.7, -57.85], [-56.65, -55.8], [-54.65, -53.85]] as const) K.sash(F, p, q, 5.2, 6.95);
  K.sash(F, -58.35, -56.65, 1.7, 3.95, { lights: 2, rail: 0.36 });
  return [
    T.skin([[H.a0, H.wall], [H.party, H.wall]], 0, 7.25, L), T.skin([[H.party, H.wall], [H.a1, H.wall]], 0, 7.25, R), T.skin([[-59.4, H.rear], [H.a0, H.rear], [H.a0, H.wall]], 0, 7.05, SLATE), T.skin([[H.a1, H.wall], [H.a1, H.S.back[0]]], 0, 7.15, R),
    ...[-52.45, -50.45, -48.35].flatMap((a) => T.pane(F, a - 0.4, a + 0.4, 4.6, 6.4, { fill: WHITE_, ring: WHITE_, rise: 0.26, deep: 0.08, frame: WHITE_, sill: WHITE_, plate: WHITE_ })), ...T.pane(F, -50.15, -48.65, 1.25, 2.85, { fill: '#6d5a4c', ring: WHITE_, rise: 0.42, deep: 0.1, frame: WHITE_, sill: WHITE_ }),
    ...[-52.75, -51.45, -49.4, -46.75].flatMap(brackets), ...K.pipe(F, H.party - 0.05, 0.3, 7.0, BLACK),
    ...K.door(F, -54.75, -53.8, FLOOR, 3.75, { frame: BLACK, leaf: '#1f2123', light: 0.25, knob: 'l' }), slab(-55.1, H.wall, -54.75, H.wall + 0.13, FLOOR, 3.75, BLACK), ...nearOnly([K.on(F, -55.03, -54.82, FLOOR + 0.15, 3.6, 0.06, '#7d878a')]), ...K.door(F, -52.65, -51.55, H.floor, 2.95, { frame: '#5e2a25', leaf: '#7c342d', panes: [[0.08, 0.42, 0.44, 0.92], [0.56, 0.42, 0.92, 0.92]], light: 0.3 }),
  ];
};
const top = (): RoofPart[] => {
  const g = H.gables[1], G = K.lift(K.front(g.a - 1.7, g.a + 1.7, H.wall + 0.1), 0.05), s = G.s(g.a), c = (H.a0 + U.a1) / 2, half = (U.a1 - H.a0) / 2 + 0.22, W = K.lift(K.front(U.a0, U.a1, U.b), 0.1), [e, ey] = H.S.front, front = U.b + 0.32;
  K.sash(W, -57.05, -55.65, 8.55, 9.85, { lights: 2, rail: 0, sill: BLACK });
  return [
    ...T.slopes(H.party, H.a1 + 0.12, H.wall, roof, WHITE_, WHITE_), ...T.end(H.a1, 1, H.S.back[0], H.wall, R), ...T.end(H.party, -1, H.S.back[0], H.wall, SLATE), ...T.rake(H.a1 + 0.12, 1, WHITE_),
    ...K.slope([[H.a0 - 0.12, e, ey], [H.party, e, ey], [H.party, U.b - 0.05, ey + 0.55], [H.a0 - 0.12, U.b - 0.05, ey + 0.55]], dark.tiles, dark.line, 0.14), slab(H.a0 - 0.12, H.wall - 0.05, H.party, e - 0.04, ey - 0.3, ey - 0.16, BLACK), K.gutter(H.a0 - 0.12, H.party, e, ey + 0.02, BLACK),
    T.skin([[U.a1, U.back], [H.a0, U.back], [H.a0, U.b], [U.a1, U.b], [U.a1, U.back]], 6.95, U.eave, SLATE), hull(SLATE.colour, ...[U.b + 0.06, U.back].flatMap((b): P3[] => [[H.a0, b, U.eave - 0.05], [U.a1, b, U.eave - 0.05], [c, b, U.y - 0.12]])),
    ...([-1, 1] as const).flatMap((k) => K.slope([[c + k * half, front, U.eave - 0.08], [c, front, U.y], [c, U.back - 0.1, U.y], [c + k * half, U.back - 0.1, U.eave - 0.08]], dark.tiles, dark.line, 0.12)), ...verge(K, c, half + 0.02, U.eave - 0.08, U.y, front + 0.05, U.b, BLACK, 0.14, '#4a4c50'),
    ...T.crest(g, H.wall + 0.1, roof, { board: WHITE_, deep: 0.3, fill: { colour: '#5d9d9a', kind: 'fishscale', mortar: '#4c8583' } }), ...nearOnly(painted(G.F, [disc(s, 9.55, 0.13, 8), disc(s - 0.1, 9.38, 0.09, 8), disc(s + 0.1, 9.38, 0.09, 8)], BLACK, 0.33)), K.on(G, g.a - 0.32, g.a + 0.32, 8.05, 8.95, 0.05, WHITE_), K.on(G, g.a - 0.22, g.a + 0.22, 8.15, 8.85, 0.07, '#a9b0b0'),
    ...K.stack(-52.4, -26.6, 0.55, 0.9, 9.5, 11.6, '#8a5a45', '#77503f', '#6d6a63', 2), ...T.skylight(-49.6, -48.6, -28.6, -27.4),
  ];
};
const porches = (): RoofPart[] => {
  const b = -16.95, S = K.front(-52.95, -50.75, -16.75), p0 = -56.35, p1 = H.party - 0.35, floor = FLOOR;
  return [
    ...K.slope([[p0, b + 0.3, 4.02], [p1, b + 0.3, 4.02], [p1, H.wall, 4.42], [p0, H.wall, 4.42]], dark.tiles, dark.line, 0.08), slab(p0, H.wall, p1, b + 0.28, 3.84, 3.97, BLACK), ...[-55.75, -53.62].map((a) => slab(a - 0.09, b - 0.08, a + 0.09, b + 0.1, floor, 3.86, CEDAR)),
    slab(-56.2, H.wall, -53.4, b + 0.15, 0, floor, '#a9a69e'), ...K.flight(-55.15, -53.75, b + 0.15, floor, 6, 0.28, '#b0ada5'), ...K.fence([[-56.1, H.wall + 0.15, floor], [-56.1, b + 0.05, floor], [-55.3, b + 0.05, floor]], 0.95, IRON, { pitch: 0.12 }), ...[-55.2, -53.68].flatMap((a) => K.fence([[a, b + 0.1, floor], [a, b + 1.5, 0.22]], 0.95, IRON, { pitch: 0.4 })), slab(-53.62, b + 0.1, -53.44, b + 1.6, 0, 0.75, '#a9a69e'),
    slab(-53.05, H.wall, -50.55, H.porch, 0, H.floor, '#8f8c84'), slab(-52.9, H.porch - 0.02, -51.2, H.porch + 0.3, 0, H.floor / 2, CONCRETE), ...pent(K, -53.0, -50.65, H.wall, -16.75, 3.2, 4.15, roof, WHITE_, [0, 0.5]), ...[-52.85, -50.85].flatMap((a) => porchPost(K, a, -16.83, H.floor, 1.2, 2.95, WHITE_)), ...frieze(S, -52.8, -50.9, 2.6, 2.9, WHITE_, { bracket: 0.24 }), ...K.fence([[-50.85, -16.9, H.floor], [-50.85, H.wall + 0.12, H.floor]], 0.8, WHITE_, { pitch: 0.13, width: 0.05 }),
  ];
};
const behind = (): RoofPart[] => {
  const E = K.lift(K.east(H.a1, H.S.back[0], H.wall), 0.09), W = K.lift(K.west(H.a0, U.back, U.b), 0.1), B = K.lift(K.back(U.a0, U.a1, U.back), 0.1), O = K.lift(K.east(-45.2, -33.8, -28.2), 0.09);
  T.lights(E, [[-21.6, 4.7, 6.4, 0.4], [-25.4, 4.7, 6.4, 0.4], [-22.6, 1.3, 3.0, 0.42]], { frame: WHITE_, sill: WHITE_ }); T.lights(W, [[-21.2, 1.8, 3.4, 0.4], [-21.2, 4.8, 6.4, 0.4], [-21.2, 8.2, 9.4, 0.4], [-27.4, 4.8, 6.4, 0.4], [-27.4, 8.2, 9.4, 0.4]]); T.lights(O, [[-31.0, 3.6, 5.6, 0.7]], { frame: WHITE_, sill: WHITE_ });
  for (const a of [-57.8, -55.0]) K.sash(B, a - 0.55, a + 0.55, 8.2, 9.7);
  return [
    ...T.rear(H.party, H.a1, H.rear, H.flat, R, { deck: '#6a6d6e', rim: '#9da09c', at: [-51.2, -48.2], rows: [[4.4, 6.0], [1.2, 2.7]], frame: WHITE_, left: false }), T.skin([[-45.2, -28.2], [-45.2, -33.8], [-46.4, -33.8]], 0, 6.85, R), slab(-46.7, -33.9, -45.1, -28.1, 6.86, 7.0, WHITE_),
    ...T.rear(-59.4, -53.1, -36.2, 7.6, SLATE, { deck: '#8b8578', rim: BLACK, from: U.back, at: [-57.8, -54.8], rows: [[4.4, 6.4], [1.2, 3.2]], wide: 0.6 }), ...K.fence([[-59.3, -33.9, 7.66], [-59.3, -36.1, 7.66], [-53.2, -36.1, 7.66], [-53.2, -33.9, 7.66]], 1.0, IRON, { pitch: 0.13 }), ...T.shed(-52.4, -48.9, -36.3, H.rear, 2.6, 3.3, R, roof, WHITE),
  ];
};
const yard = (): RoofPart[] => [
  K.paving(-55.2, -15.2, -51.6, -9.5, CONCRETE), ...K.boards([-59.4, -9.4], [-55.45, -9.4], 1.35, CEDAR, CEDAR_LINE), ...K.boards([-55.4, -9.4], [-55.4, -14.4], 1.35, CEDAR, CEDAR_LINE), ...K.boards([-59.45, -17.5], [-59.45, -9.4], 1.35, CEDAR, CEDAR_LINE), K.bed(-58.35, -10.0), K.bed(-48.0, -10.0),
  ...pickets(K, [[-51.3, -9.4], [-46.4, -9.4]], 1.1, '#8f7a63', { pitch: 0.16, width: 0.09 }), ...[-50.6, -49.3, -48.0].flatMap((a, i) => shrub(K, a, -10.5, 0.75, 1.5, 1530 + i, ['#40583a', '#4f6a44', '#33472e'])), ...shrub(K, -49.0, -15.6, 0.8, 2.0, 1534, ['#4b5a38', '#5d6b41', '#3c4a2d']), ...shrub(K, -57.6, -16.6, 0.4, 0.6, 1535),
];

export default {
  osm: NO_155.osm, name: '153 and 155 Huron Street', style: 'blank', wall: RED, roof: TILES, trim: WHITE_, glass: GLASS, surface: 'brick', mortar: SEAM,
  doors: [{ wall: K.ab(-54.28, H.wall), width: 0.95, height: 3.75, shape: 'rect' }, { wall: K.ab(-52.1, H.wall), width: 1.1, height: 2.95, shape: 'rect' }],
  roofParts: [...front(), ...top(), ...porches(), ...behind(), ...yard(), ...K.joinery()],
} satisfies BuildingProfile;
