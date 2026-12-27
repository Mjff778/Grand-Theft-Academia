import type { BuildingProfile, RoofPart } from '../appearance/profile.ts';
import { CONCRETE, GLASS, IRON, nearOnly, range, shrub } from './kit/baldwin-north-pieces.ts';
import { dustbin, houseNumber } from './kit/baldwin-south-pieces.ts';
import { LAWN, WALK, yards } from './kit/beverley-west-pieces.ts';
import { H218 as H, NO_218 } from './kit/beverley-west-plan.ts';
import { villaKit } from './kit/beverley-west-villas.ts';
import { canted } from './kit/cecil-south-row.ts';
import { skirt } from './kit/ross-gables.ts';
import { deck } from './kit/spadina-willcocks-bays.ts';

const BRICK = '#92492a', SEAM = '#7f3e24', WHITE = '#c9c8c2', BROWN = '#453730', TILES = '#4a4848', LINE = '#3b3a3b', STONE = '#9b9384', RUBBLE = '#81796a', WOOD = '#7c6c5a', WORN = '#8c7c69', GREEN = '#35664d', RED = '#8c3a2c';
const T = villaKit(NO_218, H, { brick: BRICK, mortar: SEAM, frame: WHITE, sill: STONE, shade: '#6f3723', tiles: TILES, line: LINE, trim: BROWN, lining: '#5a4a40', carved: '#6d6253' }), { K } = T, f = H.floor, w = H.wall, face = H.front.face;

const front = (): RoofPart[] => {
  const { near, mid, far } = canted(K, H.bay, 0.03), panes = [55.86, 56.575, 57.29];
  K.sash(T.M, 55.93, 57.33, 8.08, 9.18, { lights: 2, rail: 0 }); K.sash(T.M, 55.62, 57.62, 4.5, 6.45, { lights: 3, rail: 0, sill: false }); K.sash(T.M, 55.62, 57.62, 6.45, 6.88, { rail: 0, sill: false }); K.sash(T.F, 59.1, 60.12, 4.75, 6.45, { lights: 2, rail: 0 }); K.sash(T.F, 59.1, 60.12, 6.45, 6.85, { rail: 0, sill: false });
  for (const a of panes) K.sash(mid, a - 0.3, a + 0.3, 1.85, 3.08, { rail: 0, sill: false, tint: '#6d7c7c' });
  for (const S of [near, far]) K.sash(S, S.F.length / 2 - 0.24, S.F.length / 2 + 0.24, 1.85, 3.08, { sill: false });
  K.sash(mid, 55.95, 57.15, 0.12, 0.95, { lights: 2, rail: 0, sill: false });
  return [
    ...T.roof(), ...T.gable(0.26), K.on(T.M, 55.75, 57.5, 9.24, 9.5, 0.05, STONE), K.on(T.M, 55.4, 57.95, 6.94, 7.22, 0.05, STONE), K.on(T.F, 58.95, 60.27, 6.9, 7.2, 0.05, STONE),
    ...K.fence([[55.45, face + 0.05, 4.45], [55.45, face + 0.32, 4.45], [57.8, face + 0.32, 4.45], [57.8, face + 0.05, 4.45]], 0.95, IRON, { pitch: 0.11, foot: 0.04 }), K.slab(55.4, face - 0.02, 57.85, face + 0.36, 4.36, 4.46, STONE),
    K.course(H.bay, 1.72, 3.36, 0.02, BROWN), K.course(H.bay, 0, 1.7, 0.1, RUBBLE, 'rough-stone', '#6d6558'), K.course(H.bay, 1.68, 1.76, 0.14, '#8c8474'), ...skirt(K, H.bay, face, 3.42, 4.36, { tiles: '#7a4e34', line: '#94604a' }, '#33302c'),
    ...nearOnly(['2', '1', '8'].flatMap((d, i) => houseNumber(mid.F, mid.s(panes[i]!) - 0.08, 1.98, 0.32, d, '#8a7440', 0.045, 0.2))),
    ...K.door(T.F, 59.25, 60.12, f, 2.9, { frame: BROWN, leaf: '#3a2621', panes: [[0.25, 0.15, 0.75, 0.42], [0.25, 0.55, 0.75, 0.9]], knob: 'l' }), ...[59.05, 60.32].map((a) => K.on(T.F, a - 0.13, a + 0.13, f, 3.1, 0.12, '#a79d8a')), K.on(T.F, 58.9, 60.45, 3.1, 3.3, 0.14, '#5d5042'),
    ...K.pitched('b', 59.7, 58.35, 61.05, w, 0.6, 4.05, 3.45, TILES, LINE, { thick: 0.09, pitch: 0.17 }), K.hull('#4b3d35', ...[0.5, 0.4].flatMap((b): [number, number, number][] => [[58.6, b, 3.44], [60.8, b, 3.44], [59.7, b, 3.94]])), K.slab(58.45, 0.36, 60.95, 0.56, 3.3, 3.46, BROWN), ...[58.5, 60.9].map((a) => K.slab(a - 0.05, w, a + 0.05, 0.5, 3.3, 3.45, BROWN)), ...K.barge(58.35, 61.05, 3.45, [59.7, 4.05], 0.64, '#8f8c85', 0.12),
    ...K.pipe(T.F, 60.95, 0.1, 7.9, '#4a4440', 0.25), ...K.pipe(T.S, -1.3, 0.1, 7.8, '#3a3634'),
  ];
};
const yard = (): RoofPart[] => [
  K.slab(57.98, w, 58.92, 0.5, f - 0.14, f, WOOD), K.slab(58.1, w, 58.85, -0.4, 0, f - 0.14, '#6b6255'), ...K.fence([[58.28, 0.46, f], [58.88, 0.46, f]], 0.9, WOOD, { pitch: 0.14, width: 0.06, thick: 0.03 }), ...T.stoop(58.9, 60.3, 0.6, 5, 0.3, WOOD, WORN, '#5b4334'), K.paving(58.95, 2.2, 60.25, 6.5, '#93877c'),
  ...K.fence([[53.98, w + 0.3, 0.05], [53.98, 2.7, 0.05], [57.85, 2.7, 0.05], [57.85, 0.9, 0.05]], 1.05, GREEN, { pitch: 0.13, thick: 0.03 }), K.slab(53.9, 2.6, 57.95, 2.8, 0, 0.14, CONCRETE), ...dustbin(K, 61.7, 0.1), ...dustbin(K, 61.7, -0.9),
];
const behind = (): RoofPart[] => {
  K.sash(T.B, 53.4, 54.4, 5.0, 6.7); K.sash(T.B, 58.9, 59.9, 5.0, 6.7); const E = K.lift(K.back(54.6, 60.2, -23.7), 0.03); K.sash(E, 58.0, 59.3, 1.0, 2.3, { lights: 2, rail: 0 });
  for (const b of [-3.2, -7.8]) { K.sash(T.S, b - 0.36, b + 0.36, 4.9, 6.6); K.sash(T.N, b - 0.36, b + 0.36, 4.9, 6.6); } K.sash(T.R, -14.4, -13.6, 5.0, 6.7); K.sash(T.R, -14.4, -13.6, 1.5, 3.2); K.sash(T.N, -13.9, -13.1, 4.9, 6.6);
  return [
    K.course([[H.a1, H.back], [H.rear, H.back]], 0, 7.95, 0.01, RED, 'painted-brick', '#7d3327'), ...K.door(T.B, 56.2, 57.05, 4.3, 6.5, { frame: WHITE, leaf: '#b7b5ae', panes: [[0.2, 0.5, 0.8, 0.92]] }), ...T.dormers([54.6, 58.6], '#4e4c4c', WHITE), ...deck(K, 54.6, -23.7, 60.2, H.back, 3.45, '#4a4b4d', '#8d8a82', 0.1), ...K.door(E, 55.4, 56.3, 0.05, 2.15, { frame: WHITE, leaf: '#6d5b4c' }),
    K.slab(55.9, -19.6, 57.4, H.back, 4.12, 4.26, '#4a4745'), ...K.fence([[55.95, H.back, 4.26], [55.95, -19.55, 4.26], [57.35, -19.55, 4.26], [57.35, H.back, 4.26]], 0.95, IRON, { pitch: 0.13 }), ...range(2).map((i) => K.slab(56.0 + i * 1.25, -19.5, 56.08 + i * 1.25, -19.42, 3.5, 4.14, IRON)), ...K.stack(54.35, -7.0, 0.55, 0.8, 9.0, 13.3, '#8c4a35', '#7a3f2c', '#8c4a35', 1), ...shrub(K, 54.5, 0.2, 0.35, 0.5, 2181),
  ];
};
export default {
  osm: NO_218.osm, name: '218 Beverley Street', style: 'blank', wall: BRICK, roof: '#4a4b4d', trim: BROWN, glass: GLASS, surface: 'brick', mortar: SEAM,
  doors: [{ wall: K.ab(59.68, w), width: 0.95, height: 2.9, shape: 'rect' }], roofParts: [...front(), ...yard(), ...behind(), ...yards(K, NO_218, [LAWN, false, WALK]), ...K.joinery()],
} satisfies BuildingProfile;
