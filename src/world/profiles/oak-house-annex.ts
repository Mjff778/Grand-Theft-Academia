import type { BuildingProfile, RoofPart } from '../appearance/profile.ts';
import { bar, houseKit, nearOnly, range, shrub, type Side } from './kit/baldwin-north-pieces.ts';
import type { AB } from './kit/baldwin-north-plan.ts';
import { BRICK, BRONZE, CREAM, MORTAR, PANE } from './kit/oak-house-tower.ts';
import { panes, type Light } from './kit/shop-walls.ts';
import { ANNEX as X, NO_54 } from './kit/spadina-bloor-plan.ts';

const K = houseKit(NO_54, { brick: BRICK, mortar: MORTAR, frame: BRONZE, sill: false }), { slab, on } = K, STEEL = '#8d8f8e', GROUND = '#6d4a45', LOW = 4.0, MID = 6.75;
const S = K.west(X.a0, X.b0, X.b1), N = K.east(X.a1, X.b0, X.b1), W = K.back(X.a0, X.a1, X.b0), E = K.front(X.a0, X.a1, X.b1);
const panel = (F: Side, p: number, q: number): RoofPart[] => {
  const s0 = Math.min(F.s(p), F.s(q)), s1 = Math.max(F.s(p), F.s(q)), n = Math.max(1, Math.round((s1 - s0) / 1.3));
  return [{ type: 'wallCourse', path: [F.F.at(s0, 0.14), F.F.at(s1, 0.14)], y: LOW + 0.14, height: X.top + 0.25 - LOW - 0.14, depth: 0.2, colour: BRICK, surface: 'brick', mortar: MORTAR }, bar(F.F, s0, s1, LOW - 0.1, LOW + 0.14, 0.2, CREAM), bar(F.F, s0, s1, MID, MID + 0.12, 0.165, CREAM), ...nearOnly(range(n - 1).map((i) => { const s = s0 + ((i + 1) * (s1 - s0)) / n; return bar(F.F, s - 0.02, s + 0.02, LOW + 0.14, X.top + 0.2, 0.155, '#a5948a'); }))];
};
const blades = (F: Side, c: number, wide = true): RoofPart[] => {
  const s = F.s(c), rows: Light[] = [-0.7, 0.7].flatMap((d): Light[] => [[s + d, 0.95, LOW + 0.35, MID - 0.15], [s + d, 0.95, MID + 0.3, X.top - 0.45]]);
  return [bar(F.F, s - 1.35, s + 1.35, LOW, X.top + 0.2, 0.03, '#4d4744'), panes(F.F, rows, BRONZE, PANE, [1], 0.06), ...[-1.4, 0, 1.4].map((d) => bar(F.F, s + d - 0.14, s + d + 0.14, LOW - 0.1, X.top + 0.25, 0.45, CREAM)), ...(wide ? [panes(F.F, [[s, 2.6, 0.9, 3.5]], BRONZE, PANE, [1, 1, 1, 1], 0.05)] : [])];
};
const ends = (): RoofPart[] => [
  ...[S, N].flatMap((F) => [...panel(F, X.b0, -55.6), ...blades(F, -54.1), ...panel(F, -52.6, -49.2), ...panel(F, -47.3, -46.2), ...blades(F, -44.7), ...panel(F, -43.2, X.b1)]),
  panes(S.F, [[S.s(-48.25), 1.7, 3.6, 6.7]], BRONZE, PANE, [1, 1], 0.05), on(S, -49.2, -47.3, 3.2, 3.45, 0.7, STEEL), ...K.door(S, -48.9, -47.7, 0.05, 2.7, { frame: BRONZE, leaf: '#44505a', panes: [[0.08, 0.05, 0.92, 0.95]] }),
  ...K.pipe(N, -48.2, 0.2, X.top, '#7c7d7b'), ...nearOnly(range(20).map((i) => on(N, -48.0, -47.5, 2.6 + i * 0.36, 2.64 + i * 0.36, 0.3, '#7c7d7b', 0.26))), ...nearOnly([on(N, -48.05, -48.0, 2.5, X.top + 0.9, 0.3, '#7c7d7b', 0.02), on(N, -47.5, -47.45, 2.5, X.top + 0.9, 0.3, '#7c7d7b', 0.02)]),
];
const lane = (): RoofPart[] => [
  ...X.bays.flatMap(([a0, a1], i) => {
    const F = K.back(a0, a1, X.b0 - X.out), w = a1 - a0, ys = [[LOW + 0.3, MID - 0.1], [MID + 0.25, 9.8]] as const;
    return [
      bar(F.F, 0.12, w - 0.12, LOW + 0.05, 10.1, 0.02, '#3d4347'), panes(F.F, ys.map(([y0, y1]): Light => [w / 2, w - 0.3, y0, y1]), STEEL, PANE, [1, 1, 1], 0.04), ...[0.08, w - 0.08].map((s) => bar(F.F, s - 0.12, s + 0.12, LOW - 0.05, 10.4, 0.35, STEEL)), ...[[LOW - 0.05, LOW + 0.2], [MID - 0.05, MID + 0.2], [10.1, 10.4]].map(([y0, y1]) => bar(F.F, 0, w, y0!, y1!, 0.35, STEEL)),
      ...nearOnly(ys.flatMap(([y0]) => [bar(F.F, 0.2, w - 0.2, y0 + 0.95, y0 + 1.0, 0.33, '#5f6365', 0.29), ...range(16).map((j) => bar(F.F, 0.3 + j * ((w - 0.6) / 15) - 0.01, 0.3 + j * ((w - 0.6) / 15) + 0.01, y0, y0 + 0.95, 0.32, '#5f6365', 0.3))])),
      panes(W.F, [[W.s((a0 + a1) / 2) + 0.55, 2.0, 0.1, 3.7]], BRONZE, '#8fa39d', [1, 1], 0.05), ...K.door(W, a1 - 0.95, a1 - 0.05, 0.05, 3.7, { frame: BRONZE, leaf: '#5d706c', light: 1.2, panes: [[0.12, 0.06, 0.88, 0.95]] }),
      ...(i ? panel(W, X.bays[i - 1]![1] + 0.15, a0 - 1.6) : panel(W, X.a0, a0 - 0.1)), ...(i ? [panes(W.F, [[W.s(a0 - 0.85), 1.0, 0.2, 3.7], [W.s(a0 - 0.85), 1.0, LOW + 0.3, 8.6]], BRONZE, PANE, [1], 0.05)] : []),
    ];
  }), ...panel(W, X.bays[2][1] + 0.15, X.a1),
];
const rest = (): RoofPart[] => {
  const round: AB[] = [[X.a0, X.b0], [X.a0, X.b1], [X.a1, X.b1], [X.a1, X.b0], [X.a0, X.b0]];
  return [
    ...panel(E, X.a0, X.a1), panes(E.F, [184, 188, 192, 196, 200].flatMap((a): Light[] => [[E.s(a), 1.1, 1, 3.4], [E.s(a), 1.1, LOW + 0.6, MID - 0.2], [E.s(a), 1.1, MID + 0.4, 9.2]]), BRONZE, PANE, [1], 0.17),
    K.course(round, X.top - 0.05, X.top + 0.32, 0.18, '#bdb8ad', undefined, undefined, { depth: 0.45 }), slab(X.a0 + 0.3, X.b0 + 0.3, X.a1 - 0.3, X.b1 - 0.3, X.top - 0.02, X.top + 0.04, '#cfcdc6'), ...nearOnly([[186, -50], [195, -47]].map(([a, b]) => slab(a! - 1, b! - 0.8, a! + 1, b! + 0.8, X.top, X.top + 1.1, '#a9aaa6'))),
    ...([[187.6, 190.9], [194.6, 197.8]] as const).flatMap(([p, q], i) => [slab(p, X.b0 - 1.2, q - 1.6, X.b0, 0, 0.32, '#a8a59c'), ...shrub(K, (p + q - 1.6) / 2, X.b0 - 0.55, 0.45, 0.8, i + 3)]),
    slab(X.a0 - 1.3, -55.8, X.a0, -50.2, 0, 0.32, '#a8a59c'), ...[-54.6, -53, -51.4].flatMap((b, i) => shrub(K, X.a0 - 0.65, b, 0.5, 0.85, i + 7)),
  ];
};
export default {
  osm: NO_54.osm, name: 'Oak House Annex', style: 'blank', wall: GROUND, roof: '#c9c7c0', trim: CREAM, glass: PANE, surface: 'brick', mortar: '#8d6d60',
  doors: [{ wall: K.ab(X.a0, -48.3), width: 1.1, height: 2.7, shape: 'rect' }], roofParts: [...ends(), ...lane(), ...rest(), ...K.joinery()],
} satisfies BuildingProfile;
