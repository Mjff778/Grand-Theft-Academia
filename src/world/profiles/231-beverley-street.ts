import type { BuildingProfile, RoofPart } from '../appearance/profile.ts';
import { GLASS, IRON, nearOnly, range, shrub, WHITE, type P3 } from './kit/baldwin-north-pieces.ts';
import { houseNumber } from './kit/baldwin-south-pieces.ts';
import { halfKit } from './kit/beverley-east-pairs.ts';
import { BAY_231, H231 as H, NO_231, REAR } from './kit/beverley-east-plan.ts';
import { EARTH, WALK, yards } from './kit/beverley-west-pieces.ts';
import { canted } from './kit/cecil-south-row.ts';
import { spindles } from './kit/huron-gabled.ts';
import { deck } from './kit/spadina-willcocks-bays.ts';

const RED = '#7d3b2b', SEAM = '#6e3329', BRICK = '#5f3d32', JOINT = '#4f342c', STONE = '#a5a49e', CAP = '#7d8681', TILES = '#5b4a42', LINE = '#4b3d37', FLAT = '#6b6d6e', TIMBER = '#7b5136', PICKET = '#80513a';
const T = halfKit(NO_231, H, { brick: RED, mortar: SEAM, frame: WHITE, sill: STONE, surface: 'painted-brick', shade: '#4b201a', tiles: TILES, line: LINE, trim: WHITE, proud: 0.07, flank: { colour: BRICK, kind: 'brick', mortar: JOINT } }), { K, F, M } = T, { slab, hull } = K, f = H.porch.floor, W = REAR[231];

const front = (): RoofPart[] => {
  const { near, mid, far } = canted(K, BAY_231, 0.05), bow = (y: number, out: number): P3[] => range(7).map((i) => { const t = (i * Math.PI) / 6; return [48.23 - 0.68 * Math.cos(t) * (0.9 + out * 0.1), -3.05 + 0.12 + 0.42 * Math.sin(t) * out, y]; });
  const line = (y: number, out: number): RoofPart[] => { const q = bow(y, out); return q.slice(1).map((p, i) => hull(IRON, ...[q[i]!, p].flatMap(([a, b, v]): P3[] => [[a, b - 0.015, v], [a, b + 0.015, v], [a, b, v + 0.04]]))); };
  return [
    ...T.tall(M, 45.3, 46.3, 4.65, 6.9, STONE, { rail: 0.4 }), ...K.door(F, 47.75, 48.72, 4.55, 6.9, { frame: WHITE, leaf: '#c4c3bd', panes: [[0.14, 0.5, 0.86, 0.94]], light: 0.4 }), K.on(F, 47.62, 48.85, 6.93, 7.34, 0.05, STONE), ...T.tall(F, 49.3, 50.3, 4.65, 6.9, STONE, { rail: 0.4 }), ...K.arched(F, 48.95, 8.26, 0.92, 1.72, { ring: SEAM, sill: STONE }), ...T.fretwork(2.35, 1.0, WHITE, '#5a2a22', '#94928b'),
    ...nearOnly([...line(4.62, 0.75), ...line(5.55, 0.8), ...bow(4.62, 0.75).flatMap((p, i, all) => (i ? [0, 0.5] : [1]).map((u) => { const r = all[i - 1] ?? p, a = r[0] + (p[0] - r[0]) * u, b = r[1] + (p[1] - r[1]) * u, w = 0.012; return hull(IRON, ...([[4.62, 0], [4.95, 0.13], [5.55, 0]] as const).flatMap(([y, d]): P3[] => [[a - w, b + d, y], [a + w, b + d, y], [a, b + d + w * 2, y]])); }))]), ...K.fence([[49.25, -2.92, 4.5], [50.35, -2.92, 4.5]], 0.55, IRON, { pitch: 0.13 }),
    ...K.door(M, 45.2, 46.35, f, 3.08, { frame: WHITE, leaf: '#5b5a4e', panes: [[0.22, 0.4, 0.78, 0.92]], light: 0.55, knob: 'l' }), ...houseNumber(M.F, M.s(46.62), 2.0, 0.14, '231', '#d5d2c6', 0.02), ...nearOnly([K.on(M, 46.5, 46.75, 1.62, 1.85, 0.12, '#25272a')]),
    ...(K.sash(mid, 48.5, 49.45, 0.95, 3.3), K.sash(near, 0.26, 0.88, 0.95, 3.3), K.sash(far, 0.3, 0.94, 0.95, 3.3), K.sash(F, 50.68, 50.98, 1.2, 3.0, { sill: false }), []), K.course(BAY_231, 3.35, 3.62, 0.07, CAP), K.course(BAY_231, 3.62, 3.78, 0.12, WHITE), K.course(BAY_231, 0, 0.72, 0.05, '#8f8a80'),
    ...K.pipe(M, 46.9, 4.5, 7.7, WHITE, 0.3), ...K.pipe(F, 50.98, 4.5, 7.7, WHITE, 0.3),
  ];
};
const stairRail = (a: number, b0: number, b1: number): RoofPart[] => [...K.fence([[a, b0, f], [a, b1, 0.14]], 0.9, TIMBER, { pitch: 0.14, width: 0.045, thick: 0.035, rail: 0.08 }), ...nearOnly([slab(a - 0.05, b1 - 0.05, a + 0.05, b1 + 0.05, 0, 1.12, TIMBER), hull(TIMBER, ...[1.12, 1.18, 1.26, 1.3].flatMap((y, i) => range(6).map((j): P3 => [a + [0.03, 0.065, 0.055, 0.02][i]! * Math.cos(j * 1.047), b1 + [0.03, 0.065, 0.055, 0.02][i]! * Math.sin(j * 1.047), y])))])];
const porch = (): RoofPart[] => [
  ...T.porch({ trim: WHITE, column: WHITE, pier: RED, joint: SEAM, kind: 'painted-brick', cap: CAP, roof: '#4d4b49', floor: '#99958b', skirt: '#807c73', party: '#cbcac4' }), ...T.pediment(44.5, 1.55, 4.18, 5.25, { tiles: TILES, line: LINE, face: '#c5c4bd', seam: '#a3a29b', trim: WHITE }),
  ...spindles(K, 46.98, 50.58, -0.6, f + 0.05, 1.5, TIMBER), ...K.flight(45.05, 46.45, -0.32, f, 4, 0.34, '#a5a196'), ...stairRail(44.95, -0.3, 0.8), ...stairRail(46.55, -0.3, 0.8),
];
const rest = (): RoofPart[] => {
  T.plain([-6.4, -10.4], [[1.9, 3.6], [5.0, 6.7]]); const E = K.lift(K.back(W.a0, W.a1, W.b), 0.1), S = K.lift(K.east(W.a1, W.b, H.back), 0.1), C = [-10.9, -12.2] as const, up = (b: number): number => H.slopes.ridge[1] - ((b - H.slopes.ridge[0]) / (H.slopes.back[0] - H.slopes.ridge[0])) * (H.slopes.ridge[1] - H.slopes.back[1]);
  for (const a of [46.4, 48.4]) K.sash(E, a - 0.45, a + 0.45, 4.8, 6.4); for (const b of [-15.0, -18.4]) for (const [y0, y1] of [[1.6, 3.3], [4.8, 6.4]] as const) K.sash(S, b - 0.42, b + 0.42, y0, y1);
  const c = 51.0, ch = 14.0;
  return [
    ...(['#2d3438'].flatMap((g) => [45.9, 47.2].map((a) => hull(g, ...[C[0] + 0.6, C[1] + 0.6].flatMap((b): P3[] => [[a, b, up(b) + 0.06], [a + 0.7, b, up(b) + 0.06], [a, b, up(b) - 0.05], [a + 0.7, b, up(b) - 0.05]]))))),
    K.course([[W.a1, H.back], [W.a1, W.end], [W.a0, W.end]], 0, W.low + 0.02, 0.07, BRICK, 'brick', JOINT), K.course([[W.a1, H.back], [W.a1, W.b], [W.a0, W.b]], W.low, W.y - 0.05, 0.07, BRICK, 'brick', JOINT), K.course([[51.1, H.back], [44.5, H.back]], 0, H.rear - 0.02, 0.07, BRICK, 'brick', JOINT),
    ...deck(K, W.a0, W.b, W.a1, H.back, W.y, FLAT, '#a19f99', 0.14), ...deck(K, W.a0, W.end, W.a1, W.b, W.low, '#7e766a', '#6b6459', 0.1), slab(45.4, -16.2, 49.5, -13.0, W.y + 0.03, W.y + 0.16, '#8d8272'), ...K.fence([[45.4, -13.0, W.y + 0.14], [45.4, -16.2, W.y + 0.14], [49.5, -16.2, W.y + 0.14], [49.5, -13.0, W.y + 0.14]], 0.95, '#8a7f6e', { pitch: 0.15, width: 0.04, rail: 0.07 }),
    K.block4(c - 0.3, -9.2, c + 0.3, -8.4, 7.8, ch - 1.4, '#7f7a70', 'brick', '#6e695f'), slab(c - 0.34, -9.24, c + 0.34, -8.36, ch - 1.4, ch - 1.22, '#6d685e'), hull('#8c5a42', ...[ch - 1.24, ch - 0.2].flatMap((y) => range(8).map((i): P3 => [c + 0.14 * Math.cos(i * 0.785), -8.8 + 0.14 * Math.sin(i * 0.785), y]))),
    ...nearOnly(range(32).map((i) => { const a = 46.98 + i * 0.145; return hull(PICKET, [a, 1.78, 0.08], [a + 0.1, 1.78, 0.08], [a, 1.81, 0.08], [a + 0.1, 1.81, 0.08], [a, 1.78, 0.66], [a + 0.1, 1.78, 0.66], [a, 1.81, 0.66], [a + 0.1, 1.81, 0.66], [a + 0.05, 1.78, 0.76], [a + 0.05, 1.81, 0.76]); })), ...[0.2, 0.55].map((y) => slab(46.95, 1.72, 51.65, 1.78, y, y + 0.07, PICKET)), ...K.fence([[46.95, 1.75, 0.05], [46.95, 0.95, 0.05]], 0.72, PICKET, { pitch: 0.15, width: 0.09 }), ...[46.95, 49.3, 51.65].map((a) => slab(a - 0.05, 1.7, a + 0.05, 1.8, 0, 0.9, PICKET)),
    ...shrub(K, 48.2, 0.9, 0.5, 1.15, 2310, ['#6b3229', '#7d4033', '#54281f']), ...shrub(K, 50.4, 0.9, 0.45, 0.8, 2311), ...shrub(K, 49.3, 1.2, 0.32, 0.5, 2312, ['#5d7a3c', '#6f8c4a', '#48602f']),
  ];
};
export default {
  osm: NO_231.osm, name: '231 Beverley Street', style: 'blank', wall: RED, roof: TILES, trim: WHITE, glass: GLASS, surface: 'painted-brick', mortar: SEAM,
  doors: [{ wall: K.ab(45.75, H.inner), width: 1.05, height: 2.1, shape: 'rect' }], roofParts: [...T.roof(), ...front(), ...porch(), ...rest(), ...yards(K, NO_231, [WALK, EARTH]), ...K.joinery()],
} satisfies BuildingProfile;
