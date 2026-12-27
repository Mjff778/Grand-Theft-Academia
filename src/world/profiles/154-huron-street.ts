import type { BuildingProfile, RoofPart } from '../appearance/profile.ts';
import { carved, crown } from './kit/baldwin-north-gables.ts';
import { CONCRETE, GLASS, nearOnly, painted, shrub, WHITE, type Pt, type Side } from './kit/baldwin-north-pieces.ts';
import { dustbin, porchPost, wireFence } from './kit/baldwin-south-pieces.ts';
import { canted, pent } from './kit/cecil-south-row.ts';
import { H154 as H, NO_154 } from './kit/huron-college-plan.ts';
import { gabledKit, type Skin } from './kit/huron-gabled.ts';

const GREEN = '#66726d', SEAM = '#59645f', WHITE_ = '#cfcdc6', TILES = '#6f7670', LINE = '#5c625d', COAT: Skin = { colour: GREEN, kind: 'painted-brick', mortar: SEAM }, REAR: Skin = { colour: '#6a5a4e', kind: 'siding', mortar: '#574a40' };
const T = gabledKit(NO_154, { brick: GREEN, mortar: SEAM, frame: WHITE_, sill: WHITE_, shade: '#39413d' }, H.S), { K } = T, { slab } = K, roof = { tiles: TILES, line: LINE }, G = H.gable, face = H.bay[1]![1] - 0.02;

const front = (): RoofPart[] => {
  const { near, mid, far } = canted(K, H.bay, 0.09), F = K.lift(K.front(H.a0, H.a1, H.wall), 0.09), hood = (S: Side, p: number, q: number, y0: number, y1: number): RoofPart[] => { K.sash(S, p, q, y0, y1); return crown(S, p - 0.05, q + 0.05, y1, 0.14, WHITE_, WHITE_, { deep: 0.2, out: 0.07 }); };
  const n = near.F.length / 2, f = far.F.length / 2;
  return [
    T.skin([[H.a0, H.wall], ...H.bay, [H.a1, H.wall]], 0, 7.85, COAT), T.skin([[H.a1, H.wall], [H.a1, H.back]], 0, 7.0, REAR), T.skin([[H.a0, H.back], [H.a0, H.wall]], 0, 7.0, COAT),
    ...([[1.85, 3.75], [5.1, 6.85]] as const).flatMap(([y0, y1]) => [...hood(mid, 44.0, 44.8, y0, y1), ...hood(near, n - 0.24, n + 0.24, y0, y1), ...hood(far, f - 0.24, f + 0.24, y0, y1)]), ...hood(F, 41.25, 42.0, 5.0, 6.55),
    ...K.door(F, 41.2, 42.15, H.floor, 3.0, { frame: WHITE_, leaf: '#4d5a55', panes: [[0.18, 0.42, 0.82, 0.92]], light: 0.35, knob: 'r' }), ...nearOnly([K.on(mid, 44.05, 44.8, 0.15, 0.85, 0.02, WHITE_), K.on(mid, 44.12, 44.73, 0.22, 0.78, 0.035, GLASS), K.on(mid, 44.4, 44.45, 0.22, 0.78, 0.045, WHITE_)]),
  ];
};
const top = (): RoofPart[] => {
  const F = K.lift(K.front(G.a - 2.1, G.a + 2.1, face), 0.05), c = F.s(G.a), edge: readonly Pt[] = [[0, 0.62], [0.55, 1.2], [0.7, 1.75], [0.74, 2.45], [1.45, 2.62], [1.86, 2.72]], back = H.S.back[0] + 0.25, B = K.lift(K.back(40.6, 44.9, -26.4), 0.09), W = K.lift(K.west(H.a0, H.back, H.wall), 0.09);
  T.lights(W, [[-12.6, 4.8, 6.3, 0.38], [-15.2, 1.6, 3.0, 0.38]]); for (const a of [41.8, 43.7]) for (const y of [1.0, 3.7]) K.sash(B, a - 0.4, a + 0.4, y, y + 1.4);
  return [
    ...T.slopes(H.a0 - 0.15, H.a1 + 0.15, H.wall, roof, WHITE_, WHITE_, [G.a - G.half, G.a + G.half, H.wall + 0.1]), ...T.end(H.a0, -1, back, H.wall, COAT), ...T.end(H.a1, 1, back, H.wall, REAR), ...T.rake(H.a0 - 0.15, -1, WHITE_), ...T.rake(H.a1 + 0.15, 1, WHITE_),
    ...T.crest(G, face, roof, { board: WHITE_, deep: 0.26, over: 0.4, fill: COAT, ledge: false }), ...carved(F.F, c, G, 0.2, edge, 0.2, 0.28, '#c3c1ba'), ...painted(F.F, [[[c - 0.32, 8.0], [c + 0.32, 8.0], [c + 0.32, 9.0], [c - 0.32, 9.0]]], WHITE_, 0.05), ...painted(F.F, [[[c - 0.22, 8.1], [c + 0.22, 8.1], [c + 0.22, 8.9], [c - 0.22, 8.9]]], GLASS, 0.07),
    ...T.rear(40.6, 44.9, -26.4, 6.0, REAR, { deck: '#6b6e6c', rim: '#8d8f8b', from: H.back - 0.3 }), ...T.vents([[43.0, -14.6]]),
  ];
};
const porch = (): RoofPart[] => {
  const { a0, a1, b } = H.porch, F = K.front(a0, a1, b - 0.06), heart = (s: number, y: number): Pt[] => [[s, y - 0.1], [s + 0.09, y + 0.02], [s + 0.05, y + 0.08], [s, y + 0.04], [s - 0.05, y + 0.08], [s - 0.09, y + 0.02]];
  return [
    slab(a0 + 0.05, H.wall, a1 - 0.05, b, 0, H.floor, '#7f837d'), ...pent(K, a0 - 0.2, a1 + 0.1, H.wall, b + 0.1, 3.45, 4.0, roof, WHITE_, [0.5, 0]), ...[a0 + 0.15, 42.02].flatMap((a) => porchPost(K, a, b - 0.12, H.floor, 1.65, 3.3, WHITE_)), porchPost(K, a1 - 0.12, H.wall + 0.2, H.floor, 1.65, 3.3, WHITE_)[0]!,
    slab(a0 + 0.2, b - 0.14, 41.98, b - 0.08, H.floor + 0.12, 1.55, WHITE_), slab(a0 + 0.15, b - 0.16, 42.02, b - 0.06, 1.55, 1.62, WHITE_), ...nearOnly(painted(F.F, [0.55, 0.85, 1.15, 1.45].map((s) => heart(s, 1.18)), '#3f4844', 0.01)),
    ...K.flight(42.1, 43.0, b, H.floor, 3, 0.28, '#8f918c'), ...K.fence([[42.06, b, H.floor], [42.06, b + 0.8, 0.25]], 0.9, WHITE_, { pitch: 0.4, width: 0.05 }),
  ];
};
const yard = (): RoofPart[] => [
  K.paving(42.0, -6.4, 43.1, -4.3, CONCRETE), ...wireFence(K, [[40.7, -4.25], [42.0, -4.25]], 1.05), ...wireFence(K, [[43.2, -4.25], [46.4, -4.25]], 1.05), ...wireFence(K, [[46.4, -4.25], [46.4, -7.8]], 1.05), ...dustbin(K, 41.2, -5.5), ...dustbin(K, 41.2, -4.9, '#3f6b3a'), ...shrub(K, 45.4, -5.9, 0.6, 0.8, 1541),
];

export default {
  osm: NO_154.osm, name: '154 Huron Street', style: 'blank', wall: GREEN, roof: TILES, trim: WHITE, glass: GLASS, surface: 'painted-brick', mortar: SEAM,
  doors: [{ wall: K.ab(41.68, H.wall), width: 0.95, height: 3.0, shape: 'rect' }],
  roofParts: [...front(), ...top(), ...porch(), ...yard(), ...K.joinery()],
} satisfies BuildingProfile;
