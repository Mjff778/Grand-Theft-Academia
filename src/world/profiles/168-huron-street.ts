import type { BuildingProfile, RoofPart } from '../appearance/profile.ts';
import { carved, crown, cuts } from './kit/baldwin-north-gables.ts';
import { CONCRETE, GLASS, nearOnly, shrub, WHITE, type Pt, type Side } from './kit/baldwin-north-pieces.ts';
import type { AB } from './kit/baldwin-north-plan.ts';
import { dustbin } from './kit/baldwin-south-pieces.ts';
import { canopy, canted, pillar } from './kit/cecil-south-row.ts';
import { H168 as B, NO_168, RED_PAIR as R } from './kit/huron-college-plan.ts';
import { gabledKit, type GabledKit, type Peak, type Skin } from './kit/huron-gabled.ts';

const RED = '#84372f', SEAM = '#722f28', WHITE_ = '#cbc8bf', BROWN = '#6a5548', BROWN_LINE = '#574539', BLUE = '#566775', BLUE_LINE = '#4b5a66', PALE = '#8e98a2', GREY = '#66696b', GREY_LINE = '#535658', RED_COAT: Skin = { colour: RED, kind: 'painted-brick', mortar: SEAM }, BLUE_COAT: Skin = { colour: BLUE, kind: 'painted-brick', mortar: BLUE_LINE };
const T = gabledKit(NO_168, { brick: RED, mortar: SEAM, frame: WHITE_, sill: WHITE_, shade: '#4a1f1b' }, R.S), V = gabledKit(NO_168, { brick: BLUE, mortar: BLUE_LINE, frame: WHITE_, sill: WHITE_, shade: '#2e3a46' }, B.S), { K } = T, { slab } = K, brown = { tiles: BROWN, line: BROWN_LINE }, grey = { tiles: GREY, line: GREY_LINE };

function bay(H: GabledKit, path: readonly AB[], half: number, low: readonly [number, number], high: readonly [number, number], net: string): RoofPart[] {
  const { near, mid, far } = canted(H.K, path, 0.09), c = (path[1]![0] + path[2]![0]) / 2, side = (F: Side, y0: number, y1: number): RoofPart[] => { const m = F.F.length / 2; return hood(F, m - 0.24, m + 0.24, y0, y1); };
  const hood = (F: Side, p: number, q: number, y0: number, y1: number): RoofPart[] => { H.K.sash(F, p, q, y0, y1); return crown(F, p - 0.05, q + 0.05, y1, 0.13, WHITE_, WHITE_, { deep: 0.2, out: 0.07 }); };
  return [low, high].flatMap(([y0, y1]) => [...hood(mid, c - half, c + half, y0, y1), ...side(near, y0, y1), ...side(far, y0, y1)]).concat(nearOnly([K.on(mid, c - half, c + half, high[0] - 0.42, high[0] - 0.18, 0.02, net)]));
}
function attic(H: GabledKit, g: Peak, b: number, y0: number, y1: number, net: string): RoofPart[] {
  const F = H.K.lift(H.K.front(g.a - 2.1, g.a + 2.1, b), 0.05), c = F.s(g.a), k = g.half / 1.85, t = (g.y - g.foot) / 3.0, edge: readonly Pt[] = ([[0, 0.72], [0.3, 0.92], [0.62, 1.42], [0.85, 2.0], [1.0, 2.72], [1.3, 2.98], [1.72, 3.12]] as const).map(([x, d]) => [x * k, d * t]);
  return [
    ...carved(F.F, c, g, 0.2, edge, 0.28, 0.36, WHITE_), ...cuts(F.F, c, g.y, [[1.12 * k, 2.2 * t, 1.12 * k, 2.6 * t, 0.05, 0.05], [1.28 * k, 2.42 * t, 1.28 * k, 2.75 * t, 0.05, 0.05], [1.44 * k, 2.66 * t, 1.44 * k, 2.9 * t, 0.05, 0.05]], net, 0.375),
    ...H.K.arched(F, g.a, y0, 0.5, y1 - y0, { ring: WHITE_, sill: WHITE_, frame: WHITE_, out: 0.06 }),
  ];
}
const pair = (): RoofPart[] => {
  const [L, M] = R.bays as readonly [readonly AB[], readonly AB[]], F = K.lift(K.front(R.a0, R.a1, R.wall), 0.09), w = R.wall, back = R.S.back[0] + 0.25;
  return [
    T.skin([[R.a0, w], ...L, ...M, [R.a1, w]], 0, 6.65, RED_COAT), T.skin(L, 6.6, 6.94, RED_COAT), T.skin(M, 6.6, 6.94, RED_COAT), T.skin([[R.a0, R.back], [R.a0, w]], 0, 6.5, RED_COAT), ...bay(T, L, 0.5, [1.15, 3.1], [4.5, 6.25], '#6a2b25'), ...bay(T, M, 0.52, [1.15, 3.1], [4.5, 6.25], '#6a2b25'),
    ...([[91.75, 92.5], [93.65, 94.4]] as const).flatMap(([p, q]) => { K.sash(F, p, q, 4.5, 6.25); return crown(F, p - 0.05, q + 0.05, 6.25, 0.13, WHITE_, WHITE_, { deep: 0.18, out: 0.07 }); }),
    ...K.door(F, 92.2, 93.1, R.floor, 2.95, { frame: WHITE_, leaf: '#3e332d', panes: [[0.18, 0.2, 0.82, 0.92]], light: 0.35, knob: 'r' }), ...K.door(F, 93.95, 94.9, R.floor, 2.8, { frame: WHITE_, leaf: '#b9b6ae', panes: [[0.25, 0.78, 0.75, 0.9]], knob: 'l' }), slab(93.44, w, 93.56, R.porch.b + 0.1, R.floor, 3.05, '#5e4a3e'),
    ...T.slopes(R.a0 - 0.15, R.party, w, brown, WHITE_, '#5a4a40', [87.75, 91.45, w + 0.1]), ...T.slopes(R.party, R.a1, w, brown, WHITE_, '#5a4a40', [94.95, 98.95, w + 0.1]), ...T.end(R.a0, -1, back, w, RED_COAT), ...T.end(R.a1, 1, back, w, RED_COAT), ...T.rake(R.a0 - 0.15, -1, WHITE_),
    ...R.gables.flatMap((g, i) => { const b = [L, M][i]![1]![1] - 0.02; return [...T.crest(g, b, brown, { board: WHITE_, deep: 0.24, over: 0.4, fill: RED_COAT, ledge: false }), ...attic(T, g, b, 7.5, 8.35, '#6a2b25')]; }),
    ...K.stack(88.35, -14.2, 0.45, 0.7, 7.9, 10.2, '#7d4a3a', '#6b3e31', '#6d6a63', 1), ...K.stack(R.a1 - 0.35, -15.2, 0.5, 0.8, 8.6, 10.9, '#7d4a3a', '#6b3e31', '#6d6a63', 1),
  ];
};
const pairPorch = (): RoofPart[] => {
  const { a0, a1, b } = R.porch, w = R.wall;
  return [
    ...canopy(K, a0, a1, w, b, 2.98, 3.3, WHITE_, '#3d3b3a', '#4a4b4c'), slab(a0, w, a1, b, 0, R.floor, '#8d8880'), ...[a0 + 0.1, 92.1, 94.95, 96.7, a1 - 0.1].map((a) => slab(a - 0.08, b - 0.18, a + 0.08, b - 0.02, R.floor, 3.0, WHITE_)), ...K.flight(92.25, 94.85, b, R.floor, 3, 0.3, '#98948a'),
    ...K.fence([[a0 + 0.15, b - 0.1, R.floor], [92.0, b - 0.1, R.floor]], 0.85, WHITE_, { pitch: 0.13 }), ...K.fence([[95.05, b - 0.1, R.floor], [a1 - 0.15, b - 0.1, R.floor]], 0.85, WHITE_, { pitch: 0.13 }), slab(97.0, b - 0.14, a1 - 0.18, b - 0.06, R.floor, R.floor + 0.8, '#c3c0b8'),
  ];
};
const blue = (): RoofPart[] => {
  const w = B.wall, Q = V.K, F = Q.lift(Q.front(B.a0, B.a1, w), 0.09), E = Q.lift(Q.east(B.a1, -24.3, w), 0.09), g = B.gable, b = B.bay[1]![1] - 0.02, back = B.S.back[0] + 0.25, floor = B.floor;
  Q.sash(F, 104.75, 105.5, 4.9, 6.6); V.lights(E, [[-12.6, 4.9, 6.5, 0.4], [-18.4, 4.9, 6.5, 0.4], [-13.2, 1.6, 3.2, 0.4], [-15.8, 8.4, 9.6, 0.35]]);
  return [
    V.skin([[B.a0, w], ...B.bay, [B.a1, w]], 0, 7.4, BLUE_COAT), V.skin([[B.a1, w], [B.a1, -24.35]], 0, 6.9, BLUE_COAT), V.skin([[B.a0, -24.35], [B.a0, w]], 6.5, 6.9, BLUE_COAT), ...bay(V, B.bay, 0.45, [1.55, 3.3], [4.9, 6.5], '#465768'), ...crown(F, 104.7, 105.55, 6.6, 0.1, WHITE_, WHITE_, { deep: 0.16, out: 0.07 }),
    slab(104.35, w, 105.8, w + 0.13, floor, 3.4, WHITE_), ...K.door(F, 104.65, 105.5, floor, 3.3, { frame: WHITE_, leaf: '#b9bab7', panes: [[0.2, 0.5, 0.8, 0.94]], light: 0.45, knob: 'l', out: 0.08 }), ...nearOnly([[104.42, 104.62], [105.53, 105.73]].map(([p, q]) => K.on(F, p!, q!, floor + 0.7, 2.8, 0.07, GLASS))),
    ...V.slopes(B.a0, B.a1 + 0.12, w, grey, WHITE_, '#3f5a4c', [g.a - g.half, g.a + g.half, w + 0.1]), ...V.end(B.a0, -1, back, w, BLUE_COAT), ...V.end(B.a1, 1, back, w, BLUE_COAT), ...V.rake(B.a1 + 0.12, 1, WHITE_), ...V.crest(g, b, grey, { board: PALE, deep: 0.24, over: 0.4, fill: BLUE_COAT, ledge: false }), ...attic(V, g, b, 8.0, 8.85, '#3f4e5d'),
    ...Q.stack(B.a0 + 0.35, -16.4, 0.5, 0.8, 9.6, 11.7, '#7d4a3a', '#6b3e31', '#6d6a63', 2), ...V.skylight(104.4, 105.3, -19.6, -18.4),
  ];
};
const bluePorch = (): RoofPart[] => {
  const { a0, a1, b, y } = B.porch, floor = B.floor, pier = [BLUE, BLUE_LINE, PALE, 'painted-brick'] as const;
  return [
    ...canopy(K, a0, a1, B.wall, b, 3.35, y, PALE, WHITE_, '#4a4d50'), slab(a0, B.wall, a1, b, 0, floor, '#7d8288'), ...[a0 + 0.27, 103.75, a1 - 0.27].flatMap((a) => pillar(K, a, b - 0.24, 1.62, 3.37, PALE, pier, 0.16, 0.5)), ...K.flight(104.15, 105.95, b, floor, 5, 0.28, '#96938b'),
    ...K.fence([[a0 + 0.5, b - 0.1, floor], [103.5, b - 0.1, floor]], 0.8, WHITE_, { pitch: 0.13 }), ...K.fence([[104.05, b, floor], [104.05, b + 1.1, 0.2]], 0.9, '#6d5a48', { pitch: 0.3, width: 0.04 }), ...[101.4, 102.6].flatMap((a) => K.fence([[a, b + 0.05, 0.1], [a, b + 1.45, 0.1]], 1.0, WHITE_, { pitch: 0.12, width: 0.03 })), slab(101.45, b, 102.55, b + 1.4, 0, 0.11, '#4c4f52'), slab(101.55, b - 0.05, 102.45, b + 0.02, 0.1, 0.88, '#46586a'),
  ];
};
const behind = (): RoofPart[] => {
  const W = K.lift(K.west(R.a0, R.back, R.wall), 0.09); T.lights(W, [[-12.4, 4.5, 6.1, 0.4], [-17.0, 4.5, 6.1, 0.4], [-14.0, 1.3, 2.8, 0.4]]);
  return [
    ...T.rear(88.9, 93.6, -30.2, 5.6, RED_COAT, { deck: '#5b5e61', rim: '#8a8782', from: -20.1, at: [90.2, 92.2], rows: [[3.4, 4.9], [1.1, 2.6]], right: false }), ...T.rear(93.6, 98.0, -29.05, 5.6, RED_COAT, { deck: '#5b5e61', rim: '#8a8782', from: -20.1, at: [94.8, 96.8], rows: [[3.4, 4.9], [1.1, 2.6]] }),
    ...V.rear(100.05, B.a1, -30.35, 5.2, BLUE_COAT, { deck: '#5b5e61', rim: '#8a8782', from: -24.35, at: [101.6, 104.4], rows: [[3.2, 4.6], [1.0, 2.4]] }),
  ];
};
const yard = (): RoofPart[] => [
  K.paving(92.3, -6.8, 94.9, -4.4, CONCRETE), K.paving(104.0, -5.9, 106.1, -4.4, CONCRETE), ...K.boards([95.1, -4.15], [100.2, -4.15], 1.25, '#a08e74', '#847560'), ...K.boards([95.05, -7.0], [95.05, -4.2], 1.1, '#8e8371', '#756b5c'), ...dustbin(K, 100.9, -5.1), ...dustbin(K, 98.0, -5.2), ...dustbin(K, 97.3, -5.2), ...dustbin(K, 96.6, -5.2, '#3f6b3a'),
  ...shrub(K, 89.4, -7.3, 0.9, 1.4, 1681), ...shrub(K, 91.2, -6.4, 0.7, 1.0, 1682, ['#4c5f35', '#5a6e40', '#3d4f2c']), ...shrub(K, 90.2, -5.4, 0.6, 0.5, 1683, ['#40573a', '#4d6645', '#33462f']),
];

export default {
  osm: NO_168.osm, name: '164 to 168 Huron Street', style: 'blank', wall: BLUE, roof: GREY, trim: WHITE, glass: GLASS, surface: 'painted-brick', mortar: BLUE_LINE,
  doors: [{ wall: K.ab(92.65, R.wall), width: 0.9, height: 2.95, shape: 'rect' }, { wall: K.ab(94.42, R.wall), width: 0.95, height: 2.8, shape: 'rect' }, { wall: K.ab(105.08, B.wall), width: 0.95, height: 3.3, shape: 'rect' }],
  roofParts: [...pair(), ...pairPorch(), ...blue(), ...bluePorch(), ...behind(), ...yard(), ...K.joinery(), ...V.K.joinery()],
} satisfies BuildingProfile;
