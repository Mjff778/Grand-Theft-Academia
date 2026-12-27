import type { BuildingProfile, RoofPart } from '../appearance/profile.ts';
import { CONCRETE, GLASS, houseKit, IRON, nearOnly, range, type P3, type Side } from './kit/baldwin-north-pieces.ts';
import { houseNumber } from './kit/baldwin-south-pieces.ts';
import { EARTH, WALK, yards } from './kit/beverley-west-pieces.ts';
import { H216 as H, NO_216 } from './kit/beverley-west-plan.ts';
import { verge } from './kit/spadina-crescent-pieces.ts';

const BUFF = '#a28a62', SEAM = '#8e7955', SOLDIER = '#937a53', WHITE = '#cfcec9', COPING = '#3b3835', SILL = '#94897a', TILES = '#4f4f50', LINE = '#414142', FRAME = '#a29a83', RED = '#8d4b39', CREAM = '#b3a67f', DARK = '#48423a', PAINT = '#a3a196';
const K = houseKit(NO_216, { brick: BUFF, mortar: SEAM, frame: WHITE, sill: false, shade: '#7c6540' }), { slab, hull } = K, { a0, a1, step, wall: w, wall1: w1, floor: f, old: O, wing: G } = H;
const L = K.lift(K.front(a0, step, w), 0.03), R = K.lift(K.front(step, a1, w1), 0.03), sides = [K.lift(K.west(a0, O.back, w), 0.03), K.lift(K.east(a1, G.b, w1), 0.03)] as const;

const unit = (S: Side, p: number, q: number, y0: number, y1: number): RoofPart[] => { K.sash(S, p, q, y0, y0 + 0.68, { lights: 2, rail: 0 }); K.sash(S, p, q, y0 + 0.66, y1, { rail: 0 }); return nearOnly([K.on(S, p - 0.1, q + 0.1, y1 + 0.02, y1 + 0.24, 0.015, SOLDIER)]); };
const front = (): RoofPart[] => {
  const parapet = (x0: number, y0: number, x1: number, y1: number, top: number): RoofPart[] => [slab(x0, y0, x1, y1, top - 0.45, top - 0.1, BUFF), slab(x0 - 0.04, y0 - 0.04, x1 + 0.04, y1 + 0.04, top - 0.1, top, COPING)], t = H.tower, s = H.top;
  return [
    ...[[43.75, 44.9], [45.5, 46.6], [47.9, 49.0], [49.55, 50.65]].flatMap(([p, q]) => [...unit(R, p!, q!, 5.25, 7.15), ...unit(R, p!, q!, 1.92, 3.7)]), ...unit(L, 41.1, 42.3, 5.3, 7.2), K.on(L, 40.95, 42.45, 5.14, 5.28, 0.09, SILL), K.on(R, step + 0.05, 50.95, 5.09, 5.23, 0.09, SILL), K.on(R, step + 0.05, 50.95, 1.76, 1.9, 0.09, SILL),
    ...parapet(a0, w - 0.25, step, w, t), ...parapet(a0, -9.2, a0 + 0.25, w - 0.27, t), ...parapet(step - 0.25, -4.5, step, w - 0.27, t), ...parapet(step + 0.02, w1 - 0.25, a1, w1, s), ...parapet(a1 - 0.25, H.front, a1, w1 - 0.27, s), K.course([[a0, w], [step, w]], t - 0.75, t - 0.12, 0.012, BUFF, 'brick', SEAM), K.course([[step, w1], [a1, w1]], s - 0.75, s - 0.12, 0.012, BUFF, 'brick', SEAM),
    ...nearOnly([...([[43.6, 47.2, 0.1, 1.5], [44.4, 46.3, 1.4, 1.72], [47.0, 49.3, 0.25, 1.62], [49.2, 50.9, 0.1, 1.2], [47.9, 50.2, 1.1, 1.72]] as const).map(([p, q, y0, y1], i) => K.on(R, p, q, y0, y1, 0.012 + i * 0.002, PAINT))]),
    K.on(L, 40.65, 43.0, f, 3.92, 0.14, FRAME), K.on(L, 40.98, 42.72, f + 0.02, 3.6, 0.15, '#8b8875'), ...(K.sash(K.lift(L, 0.14), 41.02, 41.83, f + 0.06, 3.05, { frame: '#99968a', rail: 0 }), K.sash(K.lift(L, 0.14), 41.87, 42.68, f + 0.06, 3.05, { frame: '#99968a', rail: 0 }), K.sash(K.lift(L, 0.14), 41.02, 42.68, 3.1, 3.56, { frame: '#99968a', rail: 0 }), []), ...nearOnly([41.74, 41.96].map((a) => K.on(L, a - 0.025, a + 0.025, 1.9, 2.4, 0.26, '#c4c3bd'))), ...houseNumber(L.F, L.s(43.18), 2.35, 0.14, '216', '#3a362e', 0.015), ...nearOnly([40.45, 43.2].map((a) => K.on(L, a - 0.06, a + 0.06, 2.9, 3.2, 0.16, IRON))),
  ];
};
const entry = (): RoofPart[] => [
  slab(40.35, w, 43.25, 3.1, 0, f, CONCRETE), ...K.flight(40.35, 43.25, 3.1, f, 7, 0.3, CONCRETE, '#a5a096'), ...[40.4, 43.2].flatMap((a) => K.fence([[a, w + 0.05, f], [a, 3.1, f], [a, 4.9, f / 7]], 0.9, IRON, { pitch: 0.14 })), K.paving(40.4, 4.95, 43.0, 6.9, CONCRETE),
  K.block4(43.5, 4.2, 47.2, 4.5, 0, 0.3, '#9b9a95', 'rough-stone', '#84837e'), K.block4(47.2, 4.2, 51.3, 4.5, 0, 0.42, '#9b9a95', 'rough-stone', '#84837e'), slab(51.0, 1.95, 51.3, 4.2, 0, 0.42, '#92918c'), K.paving(43.5, w1 + 0.1, 51.0, 4.2, '#5b5140'),
  ...range(9).map((i) => { const a = 43.95 + i * 0.83, h = 1.5 + 0.25 * Math.sin(i * 2.3), b = 2.75; return hull(i % 2 ? '#41592f' : '#4a6335', ...range(5).flatMap((j): P3[] => { const u = j * 1.2566 + i; return [[a + 0.13 * Math.cos(u), b + 0.13 * Math.sin(u), 0.08], [a + 0.21 * Math.cos(u), b + 0.21 * Math.sin(u), 0.5], [a + 0.12 * Math.cos(u), b + 0.12 * Math.sin(u), h * 0.75]]; }), [a, b, h]); }),
];
const old = (): RoofPart[] => {
  const half = O.a1 - O.c + 0.3, l = O.c - half, C = { a: 45.7, half: 1.75, foot: 9.0, y: 11.35, b: -0.7 }, V = K.front(C.a - 1.3, C.a + 1.3, C.b - 0.4);
  const P = K.lift(K.front(O.a0, O.a1, O.b1), 0.05);
  return [
    ...K.pitched('b', O.c, l, O.a1 + 0.3, O.cross, O.b1 + 0.4, O.ridge, O.eave, TILES, LINE, { thick: 0.14, pitch: 0.2 }), hull(RED, ...[O.b1 - 0.02, O.b1 - 0.4].flatMap((b): P3[] => [[O.a0, b, 8.3], [O.a1, b, 8.3], [O.c, b, O.ridge - 0.25]])), ...verge(K, O.c, half + 0.03, O.eave, O.ridge, O.b1 + 0.45, O.b1, '#8d9088', 0.26, '#6a6c66'),
    ...nearOnly([K.on(P, O.c - 0.05, O.c + 0.05, 10.2, O.ridge - 0.3, 0.04, '#7a9a94'), ...([-1, 1] as const).map((k) => P.F.solid([[P.s(O.c), 10.3], [P.s(O.c) + k * 0.1, 10.3], [P.s(O.c) + k * 0.75, 11.3], [P.s(O.c) + k * 0.68, 11.36]], 0, 0.04, '#7a9a94'))]),
    ...K.pitched('b', C.a, C.a - C.half, C.a + C.half, O.b1 - 1.2, C.b, C.y, C.foot, TILES, LINE, { thick: 0.12, pitch: 0.2 }), V.F.solid([[0.05, C.foot + 0.45], [2.55, C.foot + 0.45], [1.3, C.y - 0.25]], -0.1, 0, CREAM), ...verge(K, C.a, C.half + 0.03, C.foot, C.y, C.b + 0.05, C.b - 0.4, DARK, 0.3, CREAM), slab(C.a - 1.4, O.b1, C.a + 1.4, C.b - 0.42, 8.4, C.foot + 0.5, CREAM), ...nearOnly(range(9).map((i) => slab(C.a - 1.3 + i * 0.31, C.b - 0.42, C.a - 1.24 + i * 0.31, C.b - 0.36, 8.7, 9.45, CREAM))), slab(C.a - 1.45, C.b - 0.46, C.a + 1.45, C.b - 0.32, 9.42, 9.52, DARK),
    ...K.pitched('a', O.cross, O.back - 0.3, O.cross * 2 - O.back + 0.3, 40.0, O.a1 + 0.3, O.ridge, O.eave, TILES, LINE, { thick: 0.14, pitch: 0.2 }), ...([[40.1, 1], [O.a1, -1]] as const).map(([a, k]) => hull(RED, ...[a, a + k * 0.25].flatMap((v): P3[] => [[v, O.back, 8.3], [v, 2 * O.cross - O.back, 8.3], [v, O.cross, O.ridge - 0.2]]))),
    ...K.stack(50.6, -2.2, 0.6, 0.8, 8.3, 10.6, '#9a4a36', '#833f2e', '#9a4a36', 1),
  ];
};
const behind = (): RoofPart[] => {
  const B = K.lift(K.back(G.a0, G.a1, G.b), 0.03), y = G.top;
  for (const S of sides) for (const b of [-1.2, -6.6, -11.8, -15.6]) for (const v of [2.0, 5.3]) K.sash(S, b - 0.45, b + 0.45, v, v + 1.6); for (const b of [-19.6, -22.6]) for (const v of [2.0, 5.3]) K.sash(sides[1], b - 0.45, b + 0.45, v, v + 1.6);
  for (const a of [44.2, 46.7, 49.4]) for (const v of [2.0, 5.2]) K.sash(B, a - 0.55, a + 0.55, v, v + 1.5);
  return [
    slab(G.a0 - 0.06, G.b - 0.06, G.a1 + 0.06, O.back + 0.1, y, y + 0.14, '#7b776d'), slab(G.a0 + 0.4, G.b + 0.4, G.a1 - 0.4, O.back - 0.4, y + 0.1, y + 0.2, '#6e6252'), ...K.fence([[G.a0 + 0.2, O.back - 0.3, y + 0.14], [G.a0 + 0.2, G.b + 0.2, y + 0.14], [G.a1 - 0.2, G.b + 0.2, y + 0.14], [G.a1 - 0.2, O.back - 0.3, y + 0.14]], 1.05, '#6b6050', { pitch: 0.18, width: 0.05 }),
    ...[3.2, 6.3].flatMap((v) => [slab(47.6, G.b - 1.3, 50.6, G.b, v, v + 0.08, IRON), ...K.fence([[47.65, G.b - 0.05, v + 0.08], [47.65, G.b - 1.25, v + 0.08], [50.55, G.b - 1.25, v + 0.08], [50.55, G.b - 0.05, v + 0.08]], 1.0, IRON, { pitch: 0.16 })]), ...[47.65, 50.55].map((a) => slab(a - 0.05, G.b - 1.3, a + 0.05, G.b - 1.2, 0, 7.3, IRON)), hull('#33343a', [47.8, G.b - 1.15, 3.25], [47.8, G.b - 0.35, 3.25], [50.2, G.b - 1.15, 6.3], [50.2, G.b - 0.35, 6.3], [47.8, G.b - 1.15, 3.1], [50.2, G.b - 1.15, 6.15], [47.8, G.b - 0.35, 3.1], [50.2, G.b - 0.35, 6.15]),
    ...K.door(B, 45.2, 46.1, 0.05, 2.15, { frame: WHITE, leaf: '#5c554a' }), slab(47.2, -21.2, 48.6, -20.0, y + 0.1, y + 0.95, '#90918d'),
  ];
};
export default {
  osm: NO_216.osm, name: '216 Beverley Street', style: 'blank', wall: BUFF, roof: '#6c6962', trim: WHITE, glass: GLASS, surface: 'brick', mortar: SEAM,
  doors: [{ wall: K.ab(41.85, w), width: 1.7, height: 3.55, shape: 'rect' }], roofParts: [...front(), ...entry(), ...old(), ...behind(), ...yards(K, NO_216, [WALK, EARTH, false]), ...K.joinery()],
} satisfies BuildingProfile;
