import type { BuildingProfile } from '../appearance/profile.ts';
import { disc, GLASS, nearOnly, range, stroke, type Pt } from './kit/baldwin-north-pieces.ts';
import { flank, rear, stepsBack } from './kit/henry-west-ground.ts';
import { COAT, DEEP_RED, outerHouse, SEAM, WHITE } from './kit/henry-west-outer.ts';
import { BLOCKS_50 as B, H50 as H, NO_50 } from './kit/henry-west-south-plan.ts';

const h = outerHouse(NO_50, H), { K, X, q, wall, hung, u, rake } = h;
rear(h.T, B[0]!.b, H.end, [[1.3, 7.2, 8.7], [3.4, 7.2, 8.7]]); rear(h.T, B[1]!.b, H.end, [[1.2, 4.0, 5.5], [3.3, 4.0, 5.5], [3.6, 1.1, 2.6]]); flank(h.T, H.end, [[1.4, 4.55, 6.1], [-1.6, 1.2, 2.9]]); flank(h.T, 4.6, [[-5.0, 4.0, 5.5], [-9.6, 1.2, 2.8]], 0.1);
const lace = () => {
  const both = [-1, 1], curl = (x: number, y: number, r: number, t0: number, turns: number): Pt[][] => range(7).map((i) => { const a = t0 + (i / 7) * turns * 6.283, b = t0 + ((i + 1) / 7) * turns * 6.283, p = r * (1 - i / 9), v = r * (1 - (i + 1) / 9); return stroke([x + p * Math.cos(a), y + p * Math.sin(a), x + v * Math.cos(b), y + v * Math.sin(b), 0.055, 0.05]); });
  const put = (p: readonly Pt[], j: number) => hung.F.solid(p.map(([x, y]): Pt => [u(j, x), y]), -0.02, 0.02, WHITE);
  return [
    ...h.cut([[0, 9.92], [0.05, 9.92], [0.05, 8.92], [0, 8.86]], WHITE), ...both.flatMap((j) => [put(stroke([0.05, 9.22, 0.44, 8.98, 0.07, 0.06]), j)]),
    ...nearOnly(both.flatMap((j) => [...curl(0.2, 9.38, 0.13, 1.6, -0.9), ...curl(0.36, 9.1, 0.12, 2.4, -0.85), ...curl(0.16, 9.02, 0.1, 3.4, 0.85), ...curl(0.14, 9.68, 0.11, 1.2, 0.8)].map((p) => put(p, j)))),
    ...range(9).flatMap((i) => { const x = 0.62 + i * 0.13; return x > 1.7 ? [] : both.map((j) => hung.F.solid(disc(u(j, x), rake(x) - 0.42, 0.095, 7), -0.02, 0.02, WHITE)); }),
  ];
};
const [n0, n1] = [q.near.F.length / 2 - 0.23, q.near.F.length / 2 + 0.23], [f0, f1] = [q.far.F.length / 2 - 0.23, q.far.F.length / 2 + 0.23];

export default {
  osm: NO_50.osm, name: '50 Henry Street', style: 'blank', wall: DEEP_RED, roof: '#6d7073', trim: WHITE, glass: GLASS, surface: 'painted-brick', mortar: SEAM,
  doors: [{ wall: h.doorAt(0.9), width: 0.95, height: 2.8, shape: 'rect' }],
  roofParts: [
    ...h.front({ stained: true }), ...h.roof({ attic: 1.86, deep: 0.3 }), ...lace(), K.slab(X(h.c) - 0.03, h.edge - 0.03, X(h.c) + 0.03, h.edge + 0.03, 10.2, 11.0, WHITE), K.hull(WHITE, [X(h.c) - 0.06, h.edge, 10.95], [X(h.c) + 0.06, h.edge, 10.95], [X(h.c), h.edge - 0.06, 10.95], [X(h.c), h.edge + 0.06, 10.95], [X(h.c), h.edge, 11.35]),
    ...h.brim(), ...h.porch({ posts: [0, 1.72], step: '#96776a', worn: '#a68a7d' }), ...h.door(0.45, 1.38, 3.0, '#633a22', { frame: WHITE, light: 0.35, panes: [[0.16, 0.1, 0.32, 0.9], [0.68, 0.1, 0.84, 0.9]] }),
    ...([[0.32, 0.52], [1.36, 1.56], [2.44, 2.65], [3.36, 3.58], [3.66, 3.88], [4.6, 4.81]] as const).flatMap(([p, r]) => h.shutter(wall, X(p), X(r), 4.4, 6.65)), ...h.shutter(q.mid, X(2.96), X(3.17), 1.1, 3.4), ...h.shutter(q.mid, X(4.13), X(4.34), 1.1, 3.4), ...h.shutter(q.near, n0 - 0.24, n0 - 0.03, 1.1, 3.4), ...h.shutter(q.near, n1 + 0.03, n1 + 0.24, 1.1, 3.4), ...h.shutter(q.far, f0 - 0.24, f0 - 0.03, 1.1, 3.4), ...h.shutter(q.far, f1 + 0.03, f1 + 0.24, 1.1, 3.4),
    ...h.flat(0, h.h.back, H.end, 0.6, 9.6, '#5f6366', '#8f8e8a'), ...stepsBack(h.T, B, h.h.back, [{ deck: '#5f6366', rim: '#8f8e8a', coat: COAT }, { deck: '#6b7278', rim: '#9a9995', coat: COAT }, { deck: '#6b6d6e', rim: '#8f8c86', coat: COAT }]), ...K.stack(X(5.3), -0.6, 0.6, 0.8, 9.0, 11.6, '#94624f', '#7f5444', '#7a5546', 1), K.slab(X(1.05) - 0.03, 1.3, X(1.05) + 0.03, 1.36, 9.4, 10.7, '#2c2d2f'),
    K.paving(X(2.0), 7.0, X(5.6), 11.85, '#9a9791'), ...K.boards(...(([a, b]) => [[a, 3.6], [b, 3.6]] as const)(h.span(5.8, 7.0)), 1.7, '#a07c55', '#8a6946'), ...K.pipe(wall, X(1.95), 4.3, 6.8, '#b1b0ac', 0.3), ...K.pipe(wall, X(5.6), 0.2, 6.8, '#b1b0ac', 0.3), ...K.joinery(),
  ],
} satisfies BuildingProfile;
