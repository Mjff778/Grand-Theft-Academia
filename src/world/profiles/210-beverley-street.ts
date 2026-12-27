import type { BuildingProfile, RoofPart } from '../appearance/profile.ts';
import { bar, CONCRETE, GLASS, houseKit, IRON, nearOnly, range, ringStones, shrub, type P3 } from './kit/baldwin-north-pieces.ts';
import { dustbin, houseNumber } from './kit/baldwin-south-pieces.ts';
import { WALK, yards } from './kit/beverley-west-pieces.ts';
import { H210 as H, NO_210 } from './kit/beverley-west-plan.ts';
import { canted } from './kit/cecil-south-row.ts';
import { archway } from './kit/ross-gables.ts';
import { fan, peak, verge } from './kit/spadina-crescent-pieces.ts';

const RED = '#a14c3b', SEAM = '#8f4234', BROWN = '#3f332c', TILES = '#6a4a40', LINE = '#593d35', SAND = '#7a675b', JOINT = '#675549', VOUSSOIR = '#857063', MIX = '#77705c', SCALE = '#a84c3a', BUFF = '#a08f74', CAP = '#8d5f52', STEP = '#94857f', WORN = '#a2938c', WHITE = '#c6c5bf';
const K = houseKit(NO_210, { brick: RED, mortar: SEAM, frame: BROWN, sill: false, surface: 'painted-brick', shade: '#5f2d24' }), { slab, hull } = K, W = H.way, w = H.wall, c = H.c, X = H.cross;
const F = K.lift(K.front(H.a0, H.a1, w), 0.1), foot = 9.0, l = 19.05, r = 29.75, tip = 3.45, m = (H.ridge - foot) / (c - l);

const roof = (): RoofPart[] => {
  const gable = 2.95, up = (a: number): number => H.ridge - 0.2 - m * Math.abs(a - c);
  return [
    ...K.pitched('b', c, l, r, X.b, tip, H.ridge, foot, TILES, LINE, { thick: 0.16, pitch: 0.2 }), ...verge(K, c, c - l + 0.03, foot, H.ridge, tip + 0.06, gable, BROWN, 0.5, '#4c3e35'),
    hull(SCALE, ...[gable - 0.02, 2.2].flatMap((b): P3[] => [[19.95, b, 9.4], [28.85, b, 9.4], [19.95, b, up(19.95)], [28.85, b, up(28.85)], [c, b, up(c)]])), ...peak(K, [19.95, gable], [28.85, gable], { at: c, half: c - l, foot, y: H.ridge }, 9.55, SCALE, 'fishscale', '#8c3f30', 0.01),
    ...K.pitched('a', X.b, X.r, X.f, H.a0 - 0.3, H.a1 + 0.3, X.y, X.foot, TILES, LINE, { thick: 0.14, pitch: 0.2 }), ...[H.a0, H.a1].map((a) => { const k = a < c ? 1 : -1; return hull(RED, ...[a, a + k * 0.25].flatMap((v): P3[] => [[v, X.f - 0.25, 9.4], [v, X.b, X.y - 0.15], [v, H.mid, 9.4], [v, H.mid, 10.0]])); }),
    ...([[H.a0 - 0.3, -1], [H.a1 + 0.3, 1]] as const).map(([a, k]) => hull(BROWN, ...[a, a + k * 0.05].flatMap((v): P3[] => [[v, X.f, X.foot], [v, X.b, X.y + 0.02], [v, X.r, X.foot], [v, X.f, X.foot - 0.22], [v, X.r, X.foot - 0.22]]))),
    slab(H.a0 - 0.08, H.back - 0.08, H.a1 + 0.08, X.r + 0.4, H.wing, H.wing + 0.14, '#6b4a42'), ...[[H.a0, 1], [H.a1, -1]].flatMap(([a, k]) => [K.gutter(Math.min(a!, a! - k! * 0.8), Math.max(a!, a! - k! * 0.8), 2.6, 9.0, BROWN)]),
  ];
};
const base = (): RoofPart[] => {
  const S = F.F, D = K.lift(K.front(W.a0, W.a1, W.b), 0.03), ring = (at: number, r0: number, deep: number) => ringStones(S, F.s(at), r0 * 2, 3.0, VOUSSOIR, { deep, out: 0.06, k: 11, t0: -0.02, rise: r0 });
  const coat = (a0: number, a1: number, y0: number, y1: number, out: number, colour = SAND) => K.block4(a0, w - 0.2, a1, w + out, y0, y1, colour, 'rough-stone', JOINT);
  K.sash(F, 24.85, 25.7, 0.12, 0.8, { lights: 2, rail: 0 });
  return [
    coat(H.a0 - 0.06, W.a0, 0, 4.72, 0.09), coat(W.a1, H.a1 + 0.06, 0, 4.72, 0.09), coat(W.a0, W.a1, W.clear, 4.72, 0.09), K.course([[H.a0, -3], [H.a0, w]], 0, 4.72, 0.09, SAND, 'rough-stone', JOINT), K.course([[H.a1, w], [H.a1, -3]], 0, 4.72, 0.09, SAND, 'rough-stone', JOINT),
    ...archway(K.lift(K.front(W.a0, W.a1, w), 0.09).F, 0, W.a1 - W.a0, 3.0, W.clear + 0.02, SAND, -0.45, 0), K.course([[H.a0 - 0.05, w], [H.a1 + 0.05, w]], 4.68, 4.82, 0.16, '#8a7466'), ...nearOnly([K.course([[W.a1, w], [H.a1 + 0.05, w]], 0.95, 1.22, 0.14, '#86705f', 'stone', JOINT)]),
    ...nearOnly([...ring(H.arches[0], 0.85, 0.5), ...ring(H.arches[1], 0.98, 0.55), ...ring(H.arches[2], 0.62, 0.45)]), ...fan(F, H.arches[1], 1.65, 1.9, 3.0, 0.92, { frame: BROWN, sill: '#8a7466' }), ...fan(F, H.arches[2], 2.98, 1.2, 3.08, 0.58, { frame: BROWN, posts: [0], sill: '#8a7466' }),
    ...nearOnly([-0.62, 0.62].map((d) => K.on(F, H.arches[2] + d - 0.025, H.arches[2] + d + 0.025, 1.25, 2.85, 0.01, JOINT))), K.on(F, 22.9, 23.42, 4.05, 4.28, 0.07, '#c9c8c0', 0), ...houseNumber(S, F.s(23.16), 4.1, 0.14, '210', '#2f2e2c', 0.085),
    slab(W.a0, W.b, W.a1, w + 0.1, 0, H.floor, STEP), slab(W.a0, W.b, W.a0 + 0.06, w, H.floor, W.clear, '#5f4f46'), slab(W.a1 - 0.06, W.b, W.a1, w, H.floor, W.clear, '#5f4f46'), slab(W.a0, W.b - 0.04, W.a1, W.b + 0.02, H.floor, W.clear, '#6d3a30'), slab(W.a0, W.b, W.a1, w, W.clear - 0.04, W.clear, '#8a857c'),
    ...K.door(D, 21.0, 22.0, H.floor, 3.6, { frame: '#54443a', leaf: '#4a2f26', panes: [[0.2, 0.42, 0.8, 0.92]], light: 0.5, knob: 'r' }),
  ];
};
const upper = (): RoofPart[] => {
  const G = K.lift(K.front(H.a0, H.a1, 2.95), 0.03);
  for (const a of [23.15, 24.4, 25.65]) K.sash(G, a - 0.6, a + 0.6, 9.75, 10.95, { rail: 0, sill: false });
  return [
    ...H.oriels.flatMap((o): RoofPart[] => {
      const bay = [[o - 1.15, w], [o - 0.68, 3.28], [o + 0.68, 3.28], [o + 1.15, w]] as const, { near, mid, far } = canted(K, bay, 0.03); K.sash(mid, o - 0.55, o + 0.55, 5.8, 7.6, { sill: false, lights: 1 }); for (const S of [near, far]) K.sash(S, S.F.length / 2 - 0.26, S.F.length / 2 + 0.26, 5.8, 7.6, { sill: false });
      return [K.prism([...bay, [o + 1.15, w - 0.1], [o - 1.15, w - 0.1]], 5.45, 8.22, BROWN), K.course(bay, 5.4, 5.6, 0.07, '#4a3c33'), hull(BROWN, ...bay.map(([a, b]): P3 => [a, b, 5.46]), [o - 0.65, w, 5.0], [o + 0.65, w, 5.0], [o, w + 0.3, 5.05]), hull(BROWN, [o - 0.14, w, 5.05], [o + 0.14, w, 5.05], [o - 0.14, w + 0.25, 5.05], [o + 0.14, w + 0.25, 5.05], [o - 0.12, w, 4.72], [o + 0.12, w, 4.72]), ...nearOnly([K.course(bay, 7.75, 7.85, 0.05, '#52433a')])];
    }),
    K.block4(19.75, 2.4, 29.05, 3.05, 8.22, 9.56, MIX, 'rough-stone', '#5f5847'), slab(19.7, 2.4, 29.1, 3.1, 8.16, 8.26, BROWN), slab(19.7, 2.4, 29.1, 3.12, 9.54, 9.64, BROWN), ...[20.05, 21.35, 24.7, 27.95, 28.75].map((a) => hull(BROWN, ...[a - 0.1, a + 0.1].flatMap((p): P3[] => [[p, w, 8.18], [p, 3.04, 8.18], [p, w, 7.55], [p, 2.86, 7.9]]))),
    K.on(G, 22.4, 26.4, 9.62, 11.1, 0.02, BROWN), K.slab(22.1, 2.9, 26.7, 3.3, 11.18, 11.36, BROWN), ...nearOnly([K.on(G, 22.35, 26.45, 11.05, 11.2, 0.1, '#4a3c33')]),
  ];
};
const stair = (): RoofPart[] => {
  const y = (i: number): number => H.floor * (1 - i / 9), pier = (a0: number, b0: number, a1: number, b1: number, h: number): RoofPart[] => [K.block4(a0, b0, a1, b1, 0, h, BUFF, 'rough-stone', '#857659'), slab(a0 - 0.05, b0 - 0.05, a1 + 0.05, b1 + 0.05, h, h + 0.1, CAP)];
  const pot = (a: number, b: number, h: number, colour: string): RoofPart[] => nearOnly([slab(a - 0.17, b - 0.17, a + 0.17, b + 0.17, h, h + 0.3, colour), ...shrub(K, a, b, 0.22, 0.45, Math.round(a * 9), ['#4c6a35', '#5b7a3d', '#3e582c'])]);
  return [
    ...range(9).flatMap((i): RoofPart[] => { const a1 = i < 4 ? 22.25 : 23.95, a0 = i < 6 ? 20.72 : 20.1, b = 3.35 + 0.42 * i; return [slab(a0, w + 0.09, a1, b, 0, y(i) - 0.05, STEP), slab(a0, i ? b - 0.45 : w + 0.09, a1, b + 0.03, y(i) - 0.05, y(i), i % 2 ? WORN : CAP)]; }),
    ...pier(20.1, w + 0.1, 20.7, 3.75, 2.55), ...pier(20.1, 3.8, 20.7, 4.75, 1.9), ...pier(20.1, 4.8, 20.7, 5.4, 1.2), ...pier(22.27, w + 0.1, 22.85, 3.4, 2.5), ...pier(22.9, w + 0.1, 24.35, 3.6, 1.65), ...pier(22.27, 3.45, 22.75, 4.2, 1.45), ...pier(24.0, 3.65, 24.6, 5.1, 1.1),
    ...K.fence([[20.78, 3.3, H.floor], [20.78, 5.2, y(4.5)]], 0.9, IRON, { pitch: 0.95 }), ...pot(23.2, 3.2, 1.75, '#7e4432'), ...pot(24.0, 3.2, 1.75, '#2f4a3b'), ...pot(24.3, 4.5, 1.2, '#2f4a3b'),
  ];
};
const sides = (): RoofPart[] => {
  const N = K.lift(K.east(H.a1, H.back, w), 0.03), S = K.lift(K.west(H.a0, H.back, w), 0.03), B = K.lift(K.back(H.a0, H.a1, H.back), 0.03);
  for (const q of [N, S]) for (const b of [-5.4, -11.8, -15.2, -18.6]) for (const y of [1.6, 5.6]) K.sash(q, b - 0.42, b + 0.42, y, y + 1.6, { frame: WHITE });
  for (const a of [21.6, 24.4, 27.2]) { K.sash(B, a - 0.5, a + 0.5, 4.6, 6.2, { frame: WHITE }); K.sash(B, a - 0.5, a + 0.5, 7.7, 9.2, { frame: WHITE }); }
  return [
    ...K.pipe(N, -1.2, 1.4, 6.6, '#9a9c9b', 0.14), slab(20.55, -22.98, 25.25, H.back, 2.86, 3.0, '#4b4c4e'), ...K.door(B, 26.2, 27.1, 0.05, 2.15, { frame: WHITE, leaf: '#6b5547' }), ...K.stack(28.2, -9.0, 0.6, 0.6, 10.0, 13.4, '#8a4434', '#763a2d', '#8a4434', 1), slab(22.6, -15.6, 24.0, -14.4, H.wing + 0.1, H.wing + 0.9, '#8f9190'), ...dustbin(K, 29.5, 1.9), ...dustbin(K, 29.5, 0.9, '#5c5a55'),
    ...nearOnly([bar(F.F, F.s(28.9) - 0.05, F.s(28.9) + 0.03, 4.8, 8.2, 0.02, '#8b8d8c')]), K.paving(20.1, 6.7, 24.6, 6.85, CONCRETE),
  ];
};
export default {
  osm: NO_210.osm, name: '210 Beverley Street', style: 'blank', wall: RED, roof: '#6b4a42', trim: BROWN, glass: GLASS, surface: 'painted-brick', mortar: SEAM,
  doors: [{ wall: K.ab(21.5, W.b), width: 1.0, height: 3.6, shape: 'rect' }], roofParts: [...roof(), ...base(), ...upper(), ...stair(), ...sides(), ...yards(K, NO_210, [false, WALK]), ...K.joinery()],
} satisfies BuildingProfile;
