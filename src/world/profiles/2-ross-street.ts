import type { BuildingProfile, RoofPart } from '../appearance/profile.ts';
import { CONCRETE, GLASS, IRON, nearOnly, range, shrub } from './kit/baldwin-north-pieces.ts';
import { dustbin, frieze, wireFence } from './kit/baldwin-south-pieces.ts';
import { canopy, pent, pillar } from './kit/cecil-south-row.ts';
import { gabledKit, spindles, type Skin } from './kit/huron-gabled.ts';
import { archway, bayLights, filling, front, gableFace, medallion, sticks } from './kit/ross-gables.ts';
import { H2 as H, NO_2 } from './kit/ross-street-plan.ts';

const RED = '#7d3a33', SEAM = '#6b302a', WHITE = '#c9c6bd', CREAM = '#b9ad94', STONE = '#9b927f', GREEN = '#565f56', GREEN_LINE = '#474f47', BROWN = '#7d6752', BROWN_LINE = '#6a5745', DARK_RED = '#5e352f', COAT: Skin = { colour: RED, kind: 'painted-brick', mortar: SEAM }, SIDING: Skin = { colour: CREAM, kind: 'siding', mortar: '#a29780' };
const T = gabledKit(NO_2, { brick: RED, mortar: SEAM, frame: WHITE, sill: CREAM, shade: '#43201c' }, H.S), { K } = T, { slab } = K, [P, Q] = H.party, w = H.wall, F = K.lift(K.front(H.a0, H.a1, w), 0.13), green = { tiles: GREEN, line: GREEN_LINE }, brown = { tiles: BROWN, line: BROWN_LINE }, [G2, G4, G6] = H.gables, y = H.floor;

const two = (): RoofPart[] => {
  const b = H.bay[1]![1] - 0.02, M = gableFace(K, G2, b);
  K.sash(F, 56.62, 57.5, 3.95, 5.5, { lights: 2, rail: 0 });
  return [
    ...front(T, H.a0, P, w, H.bay, 6.0, 6.6, COAT), ...bayLights(K, H.bay, [[0.7, 2.6], [4.1, 5.85]], { half: 0.48, side: 0.24, frame: WHITE }), ...T.crest(G2, b, green, { board: WHITE, deep: 0.2, over: 0.4, fill: COAT, ledge: false }),
    ...sticks(K, G2, b, [[0, 8.45, 0, 9.6, 0.09], [0.02, 8.5, 0.32, 9.0, 0.08], [0, 8.5, 0.66, 8.5, 0.1], [0.8, 6.45, 0.8, 7.9, 0.1], [0.8, 7.2, 1.42, 7.2, 0.08], [0.82, 6.62, 1.25, 7.15, 0.07], [0.82, 7.2, 1.12, 7.62, 0.07]], WHITE), ...medallion(M, G2.a, 7.15, 0.24, WHITE, '#a9a69d'),
    ...K.door(F, 56.55, 57.42, y, 2.85, { frame: WHITE, leaf: '#aa9d79', panes: [[0.18, 0.42, 0.44, 0.92], [0.56, 0.42, 0.82, 0.92]], light: 0.5, knob: 'r' }),
    ...pent(K, 52.95, P + 0.02, w, -9.9, 3.2, 3.75, green, WHITE, [0.7, 0]), slab(53.0, w, P, -9.9, 0, y, '#8c8577'), ...[53.42, 57.52].flatMap((a) => pillar(K, a, -10.12, 0.95, 2.9, WHITE, ['#8f8674', '#7c7463', '#a19883', 'rough-stone'], 0.12, 0.42)),
    slab(53.65, -10.16, 56.05, -10.1, 0.24, 0.9, WHITE), slab(53.6, -10.2, 56.1, -10.06, 0.86, 0.95, WHITE), slab(56.04, -10.22, 56.16, -10.04, y, 1.05, WHITE), ...nearOnly(range(6).map((i) => K.on(K.front(53.6, 56.1, -10.1), 53.88 + i * 0.4, 53.96 + i * 0.4, 0.34, 0.78, 0.008, '#6d6a63'))),
  ];
};
const four = (): RoofPart[] => {
  const S = K.front(P, Q, -10.24), s = (a: number): number => S.s(a), posts = [P + 0.12, 60.12, Q - 0.1];
  K.sash(F, 58.42, 59.8, 4.2, 6.0, { frame: '#4a2b27', lights: 2 }); K.sash(F, 61.02, 61.85, 4.6, 5.65, { frame: '#5e302b' }); K.sash(F, 58.3, 59.85, 0.6, 2.75, { lights: 1, rail: 0.68 });
  return [
    T.skin([[P, w], [Q, w]], 0, 6.15, COAT), ...T.crest(G4, w, brown, { board: DARK_RED, deep: 0.16, over: 0.3, fill: COAT, ledge: false }), slab(57.75, w - 0.05, 60.5, w + 0.2, 6.18, 6.62, CREAM), ...nearOnly(range(11).map((i) => slab(57.83 + i * 0.245, w + 0.2, 57.95 + i * 0.245, w + 0.27, 6.24, 6.42, CREAM))), slab(57.7, w, 60.55, w + 0.28, 6.56, 6.66, CREAM),
    ...K.door(F, 61.05, 61.95, y, 2.78, { frame: WHITE, leaf: '#b3b1aa', panes: [[0.14, 0.3, 0.86, 0.93]], light: 0.38, knob: 'l' }), slab(P, w, Q, -10.15, 0, y, '#77746e'), slab(P - 0.02, w, Q + 0.02, -10.05, 3.12, 3.3, '#5a5653'), slab(P, -10.34, Q, -10.14, 2.76, 3.14, WHITE),
    ...posts.map((a) => slab(a - 0.07, -10.32, a + 0.07, -10.18, y, 2.8, WHITE)), ...posts.slice(1).flatMap((q, i) => archway(S.F, s(posts[i]! + 0.07), s(q - 0.07), 1.75, 2.8, WHITE)), ...frieze(K.lift(S, 0.12), P + 0.05, Q - 0.05, 2.8, 3.12, WHITE, { pitch: 0.1, bracket: 0.12 }), ...spindles(K, P + 0.2, 60.05, -10.25, y + 0.1, 0.95, WHITE),
  ];
};
const six = (): RoofPart[] => {
  const b = -10.25;
  K.sash(F, 62.45, 63.75, 4.25, 5.65, { lights: 2, rail: 0 }); K.sash(F, 64.75, 66.25, 4.4, 5.8, { lights: 2, rail: 0 }); K.sash(F, 64.35, 65.05, 0.65, 2.75, { rail: 0 }); K.sash(F, 65.75, 66.8, 0.65, 2.75, { frame: '#a9a69e' }); K.sash(gableFace(K, G6, w), 65.08, 65.6, 7.05, 7.9);
  return [
    T.skin([[Q, w], [H.a1, w]], 0, 6.15, COAT), T.skin([[H.a1, w], [H.a1, H.back]], 0, 6.0, COAT), ...T.crest(G6, w, brown, { board: CREAM, deep: 0.24, over: 0.34, fill: SIDING }), filling(K, G6, w, 6.4, 6.62, CREAM, { out: 0.07 }),
    ...K.door(F, 62.72, 63.58, y, 2.35, { frame: '#56504a', leaf: '#4a2e28', panes: [[0.2, 0.55, 0.8, 0.92]], knob: 'r' }), ...canopy(K, Q + 0.05, 68.3, w, b, 2.95, 3.35, WHITE, '#8f8b84', '#55524f'), slab(Q, w, 68.2, b, 0, y, '#85817a'),
    ...[62.47, 64.42, 67.95].flatMap((a) => pillar(K, a, b - 0.2, 0.95, 2.97, WHITE, ['#7b4b3e', '#6a4035', '#8b877e', 'brick'], 0.13, 0.42)), ...spindles(K, 64.68, 67.7, b - 0.12, y + 0.12, 0.92, WHITE),
  ];
};
const roof = (): RoofPart[] => {
  const W = K.lift(K.west(H.a0, -36.9, w), 0.09), back = H.S.back[0] + 0.3, grey = { deck: '#66686a', rim: '#8b8780' } as const;
  T.lights(W, [[-14.6, 4.1, 5.7, 0.4], [-17.6, 4.1, 5.7, 0.4], [-21.4, 4.1, 5.7, 0.4], [-15.6, 1.0, 2.6, 0.4], [-20.2, 1.0, 2.6, 0.4], [-26.6, 3.9, 5.4, 0.4], [-31.2, 3.9, 5.4, 0.4], [-34.6, 3.9, 5.4, 0.4], [-28.4, 1.0, 2.5, 0.4], [-33.4, 1.0, 2.5, 0.4]], { sill: STONE });
  return [
    T.skin([[52.45, -36.9], [52.45, w]], 0, 6.05, COAT), ...T.end(H.a0, -1, back, w, COAT), ...T.end(H.a1, 1, back, w, COAT), ...T.rake(H.a0 - 0.15, -1, WHITE), ...T.rake(H.a1 + 0.12, 1, CREAM),
    ...T.slopes(H.a0 - 0.15, P, w, green, CREAM, '#a9a69e', [H.a0 - 0.15, G2.a + G2.half, w + 0.1]), ...T.slopes(P, Q, w, brown, CREAM, '#8c3b33', [P, 60.62, w - 0.05]), ...T.slopes(Q, H.a1 + 0.12, w, brown, CREAM, CREAM, [G6.a - G6.half, G6.a + G6.half, w - 0.05]),
    ...K.stack(58.05, -16.2, 0.5, 0.75, 8.6, 10.5, '#7d4a3a', '#6b3e31', '#6d6a63', 1), ...K.stack(H.a0 + 0.35, -20.6, 0.45, 0.7, 7.6, 9.9, '#8a5140', '#744334', '#6d6a63', 1),
    ...T.rear(52.45, 57.0, -36.9, 6.2, COAT, { deck: GREEN, rim: '#8b8780', from: -23.9, at: [53.7, 55.7], rows: [[3.7, 5.2], [0.9, 2.4]], left: false }), ...T.rear(57.5, 62.2, -32.7, 6.1, { colour: '#8b7f6b', kind: 'siding', mortar: '#776c5a' }, { ...grey, from: -23.9, at: [58.8, 60.9], rows: [[3.8, 5.3]] }), ...T.rear(57.95, 61.8, -44.2, 3.1, { colour: '#6f5a48', kind: 'siding', mortar: '#5e4c3d' }, { deck: '#7a6250', rim: '#6a5545', from: -32.5, at: [59.0, 60.8], rows: [[1.1, 2.3]] }),
    ...T.rear(62.4, 66.1, -28.1, 6.0, COAT, { ...grey, from: -23.9, at: [63.3, 65.2], rows: [[3.8, 5.2]] }), ...T.rear(62.45, 67.4, -32.3, 3.4, { colour: '#8c8272', kind: 'siding', mortar: '#786f61' }, { ...grey, from: -28.0, at: [63.6, 66.2], rows: [[1.0, 2.4]] }), ...T.vents([[60.0, -20.4], [64.2, -20.2], [55.2, -20.6]]),
  ];
};
const yard = (): RoofPart[] => [
  K.paving(56.2, -10.0, 57.5, -6.3, '#8f8577'), K.paving(60.9, -10.3, 63.3, -6.4, CONCRETE), ...K.fence([[54.1, -6.15, 0], [56.15, -6.15, 0]], 1.05, IRON, { pitch: 0.16 }), ...K.fence([[57.65, -9.8, 0], [57.65, -6.15, 0]], 1.05, WHITE, { pitch: 0.16 }), ...[54.1, 56.15].map((a) => slab(a - 0.05, -6.2, a + 0.05, -6.1, 0, 1.3, IRON)),
  ...wireFence(K, [[60.75, -9.9], [60.75, -6.5]], 1.0), ...wireFence(K, [[64.5, -9.7], [64.5, -7.4]], 1.0), ...dustbin(K, 58.5, -9.4, '#2d3032'), ...dustbin(K, 67.6, -9.4, '#2a5a86'), ...shrub(K, 54.2, -9.1, 0.45, 1.0, 201, ['#3a4f2f', '#476038', '#2f4127']), ...shrub(K, 55.6, -9.0, 0.45, 0.9, 202, ['#3a4f2f', '#476038', '#2f4127']), ...shrub(K, 54.8, -7.4, 0.8, 1.5, 203, ['#6a2f2c', '#7c3a33', '#562624']),
];
export default {
  osm: NO_2.osm, name: '2 to 6 Ross Street', style: 'blank', wall: RED, roof: BROWN, trim: WHITE, glass: GLASS, surface: 'painted-brick', mortar: SEAM,
  doors: [{ wall: K.ab(56.98, w), width: 0.87, height: 2.85, shape: 'rect' }, { wall: K.ab(61.5, w), width: 0.9, height: 2.78, shape: 'rect' }, { wall: K.ab(63.15, w), width: 0.86, height: 2.35, shape: 'rect' }],
  roofParts: [...two(), ...four(), ...six(), ...roof(), ...yard(), ...K.joinery()],
} satisfies BuildingProfile;
