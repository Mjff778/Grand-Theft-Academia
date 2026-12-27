import type { BuildingProfile, RoofPart } from '../appearance/profile.ts';
import { CONCRETE, GLASS, houseKit, nearOnly, shrub } from './kit/baldwin-north-pieces.ts';
import { dustbin } from './kit/baldwin-south-pieces.ts';
import { canopy, canted, pillar } from './kit/cecil-south-row.ts';
import { gabledKit, spindles, type Skin } from './kit/huron-gabled.ts';
import { bayLights, front, gableFace, medallion } from './kit/ross-gables.ts';
import { H8 as H, NO_8 } from './kit/ross-street-plan.ts';

const SLATE = '#5a6066', SLATE_LINE = '#4d5359', BEIGE = '#978a78', BEIGE_LINE = '#85796a', PALE = '#aeaca2', PALE_LINE = '#9b998f', INK = '#2b2d30', WHITE = '#cbc9c1', GREY = '#5d5f61', GREY_LINE = '#4d4f51', SHINGLE = '#75695a';
const BLUE_COAT: Skin = { colour: SLATE, kind: 'painted-brick', mortar: SLATE_LINE }, BEIGE_COAT: Skin = { colour: BEIGE, kind: 'painted-brick', mortar: BEIGE_LINE }, PALE_COAT: Skin = { colour: PALE, kind: 'painted-brick', mortar: PALE_LINE };
const T = gabledKit(NO_8, { brick: SLATE, mortar: SLATE_LINE, frame: INK, sill: SLATE, shade: '#33373b' }, H.S), W = houseKit(NO_8, { brick: BEIGE, mortar: BEIGE_LINE, frame: WHITE, sill: WHITE, shade: '#5a5247' }), { K } = T, { slab } = K, [P, Q] = H.party, w = H.wall, F = K.lift(K.front(H.a0, H.a1, w), 0.13), tiles = { tiles: GREY, line: GREY_LINE }, light = { tiles: '#7a7770', line: '#6a6760' }, [G8, G10, G12] = H.gables, [f8, f10, f12] = H.floors;

const eight = (): RoofPart[] => {
  const q = H.bays[0]!, b = q[1]![1] - 0.02, pier = [PALE, PALE_LINE, '#bdbab0', 'painted-brick'] as const;
  K.sash(F, 73.15, 73.95, 4.6, 6.25); K.sash(gableFace(K, G8, b), 70.95, 71.85, 7.45, 9.0, { sill: false });
  return [
    ...front(T, H.a0, P, w, q, 6.55, 6.9, BLUE_COAT), T.skin([[H.a0, H.back], [H.a0, w]], 0, 5.9, BLUE_COAT), ...bayLights(K, q, [[4.7, 6.5]], { half: 0.58, side: 0.36, frame: INK }), ...bayLights(K, q, [[1.5, 3.4]], { half: 0.78, side: 0, frame: INK, rail: 0 }), ...T.crest(G8, b, tiles, { board: INK, deep: 0.34, over: 0.42, fill: BLUE_COAT, ledge: SLATE }),
    ...K.door(F, 73.15, 74.0, f8, 3.2, { frame: INK, leaf: '#33363a', panes: [[0.15, 0.4, 0.85, 0.93]], light: 0.4, knob: 'l' }), ...canopy(K, 69.6, 74.1, w, -10.2, 3.15, 3.55, SLATE, INK, '#47494c'), slab(69.6, w, 74.1, -10.2, 0, f8, '#7f8386'),
    ...[69.95, 73.72].flatMap((a) => pillar(K, a, -10.45, 1.75, 3.17, INK, pier, 0.11, 0.42)), ...spindles(K, 70.2, 71.85, -10.35, f8 + 0.1, f8 + 0.85, WHITE), slab(71.83, -10.42, 71.93, -10.28, f8, f8 + 0.95, WHITE), ...K.flight(71.98, 73.45, -10.2, f8, 4, 0.28, '#7f8386', '#8d9093'),
  ];
};
const ten = (): RoofPart[] => {
  const o = H.oriel, F10 = W.lift(F, 0), S = canted(W, o, 0.05), boxed = (y0: number, y1: number, sill: number): RoofPart[] => { W.sash(S.mid, 75.05, 76.05, sill, y1 - 0.2, { rail: 0, sill: false }); for (const c of [S.near, S.far]) { const m = c.F.length / 2; W.sash(c, m - 0.24, m + 0.24, sill, y1 - 0.2, { rail: 0, sill: false }); } return [K.prism([...o, [76.6, w - 0.05], [74.5, w - 0.05]], y0, y1, WHITE), K.course(o, y1 - 0.14, y1, 0.12, WHITE), K.course(o, y0, y0 + 0.14, 0.1, WHITE)]; };
  W.sash(F10, 77.42, 78.25, 4.65, 6.2);
  return [
    T.skin([[P, w], [Q, w]], 0, 6.55, BEIGE_COAT), T.skin([[P, w], [G10.a + G10.half, w]], 6.5, 6.95, BEIGE_COAT), ...T.crest(G10, w, light, { board: WHITE, deep: 0.2, over: 0.34, fill: BEIGE_COAT, ledge: false }), ...medallion(gableFace(K, G10, w), G10.a, 7.8, 0.21, WHITE, '#aaa79e'), ...boxed(1.05, 3.75, 1.35), ...boxed(4.45, 6.8, 4.75), T.skin(o, 3.7, 4.5, { colour: SHINGLE, kind: 'shingle', mortar: '#64594b' }, 0.05), nearOnly([W.on(F10, 77.3, 78.38, 6.26, 6.55, 0.05, WHITE)])[0]!,
    ...K.door(F, 77.42, 78.35, f10, 3.55, { frame: WHITE, leaf: INK, light: 0.45, knob: 'l' }), slab(76.68, w, 77.36, w + 0.12, f10, 3.55, '#a79a86'), ...nearOnly([76.85, 77.02, 77.19].map((a) => K.on(F, a - 0.008, a + 0.008, f10, 3.5, 0.035, '#8c806e'))),
    ...canopy(K, 76.4, 81.0, w, -10.75, 3.6, 4.05, WHITE, '#a5a29a', '#67655f'), slab(76.4, w, Q, -10.75, 0, f10, '#5e4a40'), ...[76.55, 78.5].map((a) => slab(a - 0.08, -10.92, a + 0.08, -10.77, f10, 3.62, WHITE)), ...K.flight(76.45, 78.55, -10.75, f10, 3, 0.32, '#aaa89f', '#6a564a'), ...nearOnly([W.on(F, 75.15, 75.95, 0.2, 0.55, 0.03, INK)]),
  ];
};
const twelve = (): RoofPart[] => {
  const q = H.bays[1]!, b = q[1]![1] - 0.02, R = H.room, S = W.lift(W.front(R.a0, R.a1, R.b), 0.09), M = W.lift(W.front(80.8, 82.45, -11.5), 0.09), { far } = canted(W, q, 0.09);
  W.sash(F, 78.95, 79.65, 4.6, 6.05); W.sash(S, 79.05, 80.6, 1.7, 2.55, { lights: 2, rail: 0 }); W.sash(S, 79.05, 80.6, 2.6, 3.2, { lights: 1, rail: 0, sill: false }); W.sash(M, 82.0, 82.38, 1.35, 3.2); W.sash(far, far.F.length / 2 - 0.25, far.F.length / 2 + 0.25, 1.35, 3.2);
  return [
    ...front(T, Q, H.a1, w, q, 6.55, 6.8, PALE_COAT), T.skin([[H.a1, w], [H.a1, H.back]], 0, 5.8, PALE_COAT), T.skin([[R.a0, w], [R.a0, R.b], [R.a1, R.b], [R.a1, w]], 0, R.top, PALE_COAT), slab(R.a0 - 0.05, w, R.a1 + 0.05, R.b + 0.12, R.top, R.top + 0.22, WHITE),
    ...bayLights(W, q, [[4.45, 6.2]], { half: 0.42, side: 0.25, frame: WHITE }), ...T.crest(G12, b, light, { board: WHITE, deep: 0.22, over: 0.4, fill: { colour: PALE, kind: 'siding', mortar: '#94928a' }, ledge: false }), K.course(q, 3.65, 3.85, 0.16, WHITE),
    ...K.door(M, 80.98, 81.78, f12, 2.75, { frame: WHITE, leaf: '#b5b3ab', panes: [[0.2, 0.55, 0.8, 0.92]], knob: 'l', out: 0.03 }), slab(80.95, -11.5, 82.0, -10.4, 0, f12, '#9a978e'), ...K.flight(80.95, 82.0, -10.4, f12, 3, 0.3, '#9a978e'),
  ];
};
const roof = (): RoofPart[] => {
  const back = H.S.back[0] + 0.3, flat = { deck: '#8d8f8e', rim: '#a3a19b' } as const, E = W.lift(W.east(H.a1, H.back, w), 0.09);
  for (const [b, y0] of [[-15.4, 4.3], [-20.2, 4.3], [-17.6, 1.2]] as const) W.sash(E, b - 0.38, b + 0.38, y0, y0 + 1.5);
  return [
    ...T.slopes(H.a0 - 0.12, P, w, tiles, SLATE, INK, [H.a0 - 0.12, G8.a + G8.half, w + 0.1]), ...T.slopes(P, Q, w, tiles, WHITE, WHITE, [P, G10.a + G10.half, w - 0.05]), ...T.slopes(Q, H.a1 + 0.12, w, tiles, WHITE, WHITE, [G12.a - G12.half, G12.a + G12.half, w + 0.1]), ...T.end(H.a0, -1, back, w, BLUE_COAT), ...T.end(H.a1, 1, back, w, PALE_COAT), ...T.rake(H.a0 - 0.12, -1, INK), ...T.rake(H.a1 + 0.12, 1, WHITE),
    ...T.skylight(76.6, 77.5, -21.6, -20.3), ...K.stack(74.05, -15.4, 0.55, 0.7, 8.2, 10.3, '#6d4a3d', '#5c3d32', '#6d6a63', 2), ...T.vents([[80.4, -20.8], [72.4, -20.6]]),
    ...T.rear(69.5, 73.75, -31.0, 6.7, { colour: '#8d8f8e', kind: 'siding', mortar: '#7a7c7b' }, { ...flat, from: -23.9, at: [70.6, 72.6], rows: [[4.2, 5.7], [1.1, 2.6]] }), ...T.rear(73.7, 82.0, -28.4, 5.5, { colour: '#8c8272', kind: 'siding', mortar: '#786f61' }, { ...flat, from: -23.9, at: [75.2, 77.0, 81.3], rows: [[3.4, 4.8], [0.9, 2.4]] }), ...T.rear(78.0, 80.7, -31.1, 4.4, PALE_COAT, { ...flat, from: -28.3, at: [79.3], rows: [[1.0, 2.4]] }),
  ];
};
const yard = (): RoofPart[] => [
  K.paving(71.9, -9.4, 73.4, -8.4, CONCRETE), K.paving(77.0, -10.1, 78.2, -8.2, '#98948b'), K.paving(80.95, -9.9, 82.1, -9.6, '#98948b'), ...dustbin(K, 74.6, -9.6, '#2d3032'), ...dustbin(K, 75.3, -9.6, '#2d3032'), ...dustbin(K, 83.4, -10.4),
  ...shrub(K, 70.4, -9.2, 0.6, 0.7, 801), ...shrub(K, 76.2, -8.5, 0.55, 0.8, 802, ['#4c5f35', '#5a6e40', '#3d4f2c']), ...shrub(K, 79.4, -9.9, 0.7, 0.8, 803),
];

export default {
  osm: NO_8.osm, name: '8 to 12 Ross Street', style: 'blank', wall: BEIGE, roof: GREY, trim: WHITE, glass: GLASS, surface: 'painted-brick', mortar: BEIGE_LINE,
  doors: [{ wall: K.ab(73.58, w), width: 0.85, height: 3.2, shape: 'rect' }, { wall: K.ab(77.88, w), width: 0.93, height: 3.55, shape: 'rect' }, { wall: K.ab(81.38, -11.5), width: 0.8, height: 2.75, shape: 'rect' }],
  roofParts: [...eight(), ...ten(), ...twelve(), ...roof(), ...yard(), ...K.joinery(), ...W.joinery()],
} satisfies BuildingProfile;
