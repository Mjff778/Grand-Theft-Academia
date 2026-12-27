import type { BuildingProfile, RoofPart } from '../appearance/profile.ts';
import { CONCRETE, GLASS, IRON, nearOnly, shrub, type P3 } from './kit/baldwin-north-pieces.ts';
import { dustbin } from './kit/baldwin-south-pieces.ts';
import { canted } from './kit/cecil-south-row.ts';
import { gabledKit, type Skin } from './kit/huron-gabled.ts';
import { cheek, gabledPorch } from './kit/ross-gables.ts';
import { H28 as H, NO_28 } from './kit/ross-street-plan.ts';

const BRICK = '#5f483f', SEAM = '#513c34', WHITE = '#cdcbc4', GREEN = '#3a7550', DARK = '#4a4945', TILES = '#5a5956', LINE = '#4b4a47', GREY = '#8f918f', SHADE = '#35332f', COAT: Skin = { colour: BRICK, kind: 'brick', mortar: SEAM };
const T = gabledKit(NO_28, { brick: BRICK, mortar: SEAM, frame: WHITE, sill: '#7d655a', shade: '#33231f' }, H.S), { K } = T, { slab, hull } = K, w = H.wall, F = K.lift(K.front(H.a0, H.a1, w), 0.09), tiles = { tiles: TILES, line: LINE }, f = H.floor, e = H.S.front, r = H.S.ridge;

const face = (): RoofPart[] => {
  K.sash(F, 135.85, 136.6, 5.1, 6.95); K.sash(F, 137.3, 138.05, 5.1, 6.95); K.sash(F, 136.9, 138.0, 0.35, 1.0, { rail: 0, lights: 2 }); K.sash(F, 130.2, 131.3, 0.35, 1.0, { rail: 0, lights: 2 }); K.sash(F, 140.9, 142.0, 0.35, 1.0, { rail: 0, lights: 2 });
  const door = (p: number, q: number, leaf: string, knob: 'l' | 'r'): RoofPart[] => K.door(F, p, q, f, 3.85, { frame: WHITE, leaf, panes: [[0.2, 0.55, 0.8, 0.92]], light: 0.55, knob });
  return [
    T.skin([[H.a0, w], [H.a1, w]], 0, 7.35, COAT), T.skin([[H.a0, H.back], [H.a0, w]], 0, 7.35, COAT), T.skin([[H.a1, w], [H.a1, H.back]], 0, 7.35, COAT), ...nearOnly([K.course([[H.a0, w], [H.a1, w]], 1.15, 1.3, 0.13, '#77594e')]),
    ...K.arched(F, 130.85, 1.75, 1.12, 2.1, { ring: '#7b594d', sill: '#8a7a6c' }), ...K.arched(F, 137.6, 1.75, 1.12, 2.1, { ring: '#7b594d', frame: GREEN, sill: '#8a7a6c' }), ...K.arched(F, 141.5, 1.75, 1.12, 2.1, { ring: '#7b594d', sill: '#8a7a6c' }),
    ...door(133.05, 133.95, GREEN, 'l'), ...door(134.75, 135.65, GREEN, 'r'), ...door(143.65, 144.55, '#4a4d4e', 'r'),
    ...H.oriels.flatMap((o, i) => {
      const { near, mid, far } = canted(K, o, 0.05), c = (o[1]![0] + o[2]![0]) / 2, foot = i ? '#7c807d' : GREEN, close: [number, number][] = [[o[3]![0], w - 0.05], [o[0]![0], w - 0.05]];
      for (const m of [c - 0.42, c + 0.42]) K.sash(mid, m - 0.36, m + 0.36, 5.45, 6.95, { sill: false }); for (const S of [near, far]) K.sash(S, S.F.length / 2 - 0.27, S.F.length / 2 + 0.27, 5.45, 6.95, { sill: false });
      return [K.prism([...o, ...close], 5.2, 7.3, WHITE), hull(foot, ...[...o, ...close].map(([a, b]): P3 => [a, b, 5.22]), [o[1]![0], w, 4.75], [o[2]![0], w, 4.75]), K.course(o, 5.12, 5.3, 0.12, foot), K.course(o, 7.1, 7.32, 0.12, foot)];
    }),
  ];
};
const dormer = (a0: number, a1: number, trim: string, gablet: boolean): RoofPart[] => {
  const b = -13.55, y0 = 8.55, y1 = 9.95, back = r[0] - 0.6, o = 0.62, c = (a0 + a1) / 2, eave: P3[] = [[a0 - o, b + 0.85, y1], [a1 + o, b + 0.85, y1], [a1 + o, back, y1], [a0 - o, back, y1]], top: P3[] = [[a0 + 0.7, b - 0.7, y1 + 0.72], [a1 - 0.7, b - 0.7, y1 + 0.72]];
  return [
    slab(a0, back, a1, b, y0 - 0.9, y1 + 0.02, DARK), hull(TILES, ...eave, ...top, [a0 + 0.7, back, y1 + 0.72], [a1 - 0.7, back, y1 + 0.72]), K.slates([[eave[0]!, eave[1]!, top[1]!, top[0]!]], 0.2, LINE), slab(a0 - o - 0.03, b + 0.8, a1 + o + 0.03, b + 0.9, y1 - 0.12, y1 + 0.05, trim), slab(a0 - o - 0.03, back, a0 - o + 0.05, b + 0.85, y1 - 0.12, y1 + 0.05, trim), slab(a1 + o - 0.05, back, a1 + o + 0.03, b + 0.85, y1 - 0.12, y1 + 0.05, trim), slab(a0 - o, b, a1 + o, b + 0.8, y1 - 0.1, y1 - 0.02, WHITE),
    ...(gablet ? [...K.pitched('b', c, c - 1.0, c + 1.0, b - 1.6, b + 0.95, 10.8, y1 + 0.04, TILES, LINE, { thick: 0.08 }), ...K.barge(c - 1.0, c + 1.0, y1 + 0.04, [c, 10.8], b + 0.99, WHITE, 0.14, 0.05), hull(SHADE, [c - 0.85, b + 0.8, y1], [c + 0.85, b + 0.8, y1], [c, b + 0.8, 10.65], [c - 0.85, b, y1], [c + 0.85, b, y1], [c, b, 10.65])] : []),
  ];
};
const roof = (): RoofPart[] => {
  const D = (a0: number, a1: number) => K.lift(K.front(a0, a1, -13.55), 0.03), a0 = H.a0 - 0.2, a1 = H.a1 + 0.25, R = H.roof, back = H.S.back, slope: P3[][] = [[[a0, ...e], [a1, ...e], [a1, ...r], [a0, ...r]], [[a0, ...back], [a1, ...back], [a1, R.b, R.y], [a0, R.b, R.y]]];
  const [M, N, O] = [D(130.3, 133.0), D(135.35, 138.35), D(141.1, 143.8)] as const; K.sash(M, 130.85, 132.45, 8.65, 9.8, { lights: 2 }); K.sash(O, 141.65, 143.25, 8.65, 9.8, { lights: 2 }); K.sash(N, 135.55, 136.25, 8.55, 9.8, { frame: GREEN }); K.sash(N, 137.45, 138.15, 8.55, 9.8, { frame: GREEN });
  return [
    hull(TILES, [a0, ...e], [a1, ...e], [a1, ...r], [a0, ...r], [a1, R.b, R.y], [a0, R.b, R.y], [a0, ...back], [a1, ...back], [a0, e[0], e[1] - 0.12], [a1, e[0], e[1] - 0.12], [a0, back[0], back[1] - 0.12], [a1, back[0], back[1] - 0.12]), K.slates(slope, 0.22, LINE), slab(a0 + 0.1, R.b, a1 - 0.1, r[0], R.y, R.y + 0.05, '#6a6b6b'),
    ...[H.a0, H.a1].map((a, i) => { const k = i ? 1 : -1; return hull(BRICK, ...[a + k * 0.26, a - k * 0.1].flatMap((v): P3[] => [[v, w, 7.3], [v, w, 8.3], [v, r[0] - 0.1, R.y - 0.15], [v, R.b + 0.1, R.y - 0.15], [v, H.back, 8.4], [v, H.back, 7.3]])); }),
    slab(a0, w, a1, e[0] - 0.02, e[1] - 0.22, e[1] - 0.12, WHITE), slab(a0, e[0] - 0.08, 134.3, e[0] + 0.02, e[1] - 0.24, e[1] + 0.02, WHITE), slab(134.3, e[0] - 0.08, 139.9, e[0] + 0.02, e[1] - 0.24, e[1] + 0.02, GREEN), slab(139.9, e[0] - 0.08, a1, e[0] + 0.02, e[1] - 0.24, e[1] + 0.02, GREEN),
    ...dormer(130.3, 133.0, WHITE, false), ...dormer(135.35, 138.35, GREEN, true), ...dormer(141.1, 143.8, GREEN, false), ...K.door(N, 136.45, 137.25, 7.7, 9.75, { frame: WHITE, leaf: '#b5b3ac', panes: [[0.15, 0.4, 0.85, 0.93]] }),
    slab(135.15, -13.6, 138.2, -11.95, 7.45, 7.62, GREEN), ...K.fence([[135.2, -13.3, 7.62], [135.2, -12.0, 7.62], [138.15, -12.0, 7.62], [138.15, -13.3, 7.62]], 0.9, WHITE, { pitch: 0.14, width: 0.07 }), slab(135.12, -12.06, 138.23, -11.93, 8.46, 8.55, GREEN), slab(135.12, -12.04, 138.23, -11.95, 7.62, 7.74, GREEN),
    ...K.stack(139.8, -18.6, 0.6, 1.1, 10.4, 12.0, '#6d4a3d', '#5c3d32', '#6d6a63', 2), ...K.stack(H.a0 + 0.35, -18.0, 0.5, 0.9, 10.3, 12.0, '#6d4a3d', '#5c3d32', '#6d6a63', 2), ...K.stack(H.a1 - 0.35, -20.0, 0.55, 1.0, 10.3, 12.2, '#8f8a7e', '#7d786d', '#6d6a63', 2),
    ...T.rear(129.4, 138.3, -29.5, 7.6, COAT, { deck: '#6a6b6b', rim: '#8b8982', from: -24.3, at: [130.8, 133.0, 135.0, 137.0], rows: [[5.0, 6.6], [1.9, 3.6]] }), ...T.rear(140.3, 144.8, -29.6, 8.1, COAT, { deck: '#6a6b6b', rim: '#8b8982', from: -24.3, at: [141.6, 143.6], rows: [[5.4, 7.0], [2.0, 3.7]] }),
  ];
};
const porches = (): RoofPart[] => {
  const [P, Q] = H.porches, ink = '#474a4c', n = 6, tread = 0.29, low = (b: number): number => b + tread * (n - 1) + 0.1;
  return [
    ...gabledPorch(K, P, w, f + 0.42, WHITE, tiles, { r: 0.075 }), ...gabledPorch(K, Q, w, f + 0.42, WHITE, tiles, { r: 0.075 }), slab(132.55, w, 136.05, P.b, 0, f, '#5d5752'), slab(143.2, w, 145.2, Q.b, 0, f, '#7d7f7e'),
    ...P.cols.flatMap((a) => [slab(a - 0.15, w + 0.02, a + 0.15, P.b + 0.02, 0, f + 0.42, GREEN), ...cheek(K, a, 0.3, P.b, low(P.b), f + 0.42, 0.55, BRICK, GREEN)]), ...K.flight(132.92, 134.13, P.b, f, n, tread, ink, '#55585a'), ...K.flight(134.47, 135.68, P.b, f, n, tread, ink, '#55585a'),
    ...Q.cols.flatMap((a) => [slab(a - 0.13, w + 0.02, a + 0.13, Q.b + 0.02, 0, f + 0.42, GREY), ...cheek(K, a, 0.26, Q.b, low(Q.b), f + 0.42, 0.55, BRICK, GREY)]), ...K.flight(143.55, 144.85, Q.b, f, n, tread, '#878a8a', '#979a9a'),
  ];
};
const yard = (): RoofPart[] => [
  K.paving(134.5, -9.1, 135.7, -6.3, CONCRETE), K.paving(143.6, -9.3, 144.8, -6.3, CONCRETE), ...K.fence([[137.6, -9.4, 0], [142.4, -9.4, 0]], 0.95, IRON, { pitch: 0.13 }), ...dustbin(K, 137.0, -10.6), ...dustbin(K, 137.8, -10.6), ...dustbin(K, 142.3, -10.8), ...shrub(K, 131.2, -11.7, 0.8, 1.3, 2801, ['#4c5f35', '#5a6e40', '#3d4f2c']), ...shrub(K, 139.9, -11.6, 0.7, 1.0, 2802),
];
export default {
  osm: NO_28.osm, name: '28 to 32 Ross Street', style: 'blank', wall: BRICK, roof: TILES, trim: WHITE, glass: GLASS, surface: 'brick', mortar: SEAM,
  doors: [{ wall: K.ab(133.5, w), width: 0.9, height: 3.85, shape: 'rect' }, { wall: K.ab(135.2, w), width: 0.9, height: 3.85, shape: 'rect' }, { wall: K.ab(144.1, w), width: 0.9, height: 3.85, shape: 'rect' }],
  roofParts: [...face(), ...roof(), ...porches(), ...yard(), ...K.joinery()],
} satisfies BuildingProfile;
