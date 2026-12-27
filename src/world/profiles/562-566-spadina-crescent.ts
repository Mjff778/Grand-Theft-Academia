import type { BuildingProfile, RoofPart } from '../appearance/profile.ts';
import { GLASS, houseKit, nearOnly, range, type P3 } from './kit/baldwin-north-pieces.ts';
import type { AB } from './kit/baldwin-north-plan.ts';
import { dustbin } from './kit/baldwin-south-pieces.ts';
import { boulder, railing } from './kit/spadina-crescent-pieces.ts';
import { BAYS_564, H564 as H, NO_564 } from './kit/spadina-crescent-plan.ts';

const BRICK = '#84503d', SEAM = '#85705f', STUCCO = '#5f544c', SLATE = '#6d6a68', LINE = '#55524f', METAL = '#4d3b33', DECK = '#5a463c', WOOD = '#8f6d43', PALE = '#a78252', FRAME = '#51555a', DARK = '#1d1e20', STONE = '#98928a', PAVE = '#9b968d';
const K = houseKit(NO_564, { brick: BRICK, mortar: SEAM, frame: FRAME, sill: STONE, shade: '#4b2f27' }), { hull, slab } = K, F = K.front(H.a0, H.a1, H.b1), P = H.porch;

const front = (): RoofPart[] => {
  const key = (c: number, y: number): RoofPart => K.on(F, c - 0.09, c + 0.09, y, y + 0.27, 0.05, '#a99f8d');
  for (const [a, b, n] of [[-4.45, -3.6, 1], [-2.2, -1.35, 1], [-0.4, 1.4, 2], [2.5, 3.4, 1]] as const) K.sash(F, a, b, 4.55, 6.42, { rail: n > 1 ? 0 : 0.5, lights: n });
  K.sash(F, 0.05, 1.6, 1.95, 3.35, { rail: 0, lights: 2 });
  return [
    ...[-4.02, -1.78, 0.5, 2.95].map((c) => key(c, 6.47)), ...([[-4.85, -3.3], [-2.35, -0.85], [2.0, 3.3]] as const).flatMap(([a, b]) => [...K.door(F, a, (a + b) / 2, H.floor, 3.35, { frame: DARK, leaf: '#26282a', panes: [[0.24, 0.42, 0.8, 0.92]], knob: 'r' }), ...K.door(F, (a + b) / 2, b, H.floor, 3.35, { frame: DARK, leaf: '#26282a', panes: [[0.2, 0.42, 0.76, 0.92]], knob: 'l' })]),
    ...BAYS_564.flatMap((q): RoofPart[] => {
      const path = q as AB[], [l, m, r] = [K.side(q[0]!, q[1]!), K.side(q[1]!, q[2]!), K.side(q[2]!, q[3]!)], free = (S: typeof l): typeof l => ({ F: S.F, s: (x) => x }), w = m!.F.length;
      for (const [y0, y1] of [[2.05, 3.5], [5.05, 6.5]] as const) { for (const S of [free(l!), free(r!)]) K.sash(S, S.F.length / 2 - 0.3, S.F.length / 2 + 0.3, y0, y1, { rail: 0, sill: false }); for (const c of [w * 0.27, w * 0.73]) K.sash(free(m!), c - 0.27, c + 0.27, y0, y1, { rail: 0, sill: false }); }
      return [K.course(path, 1.86, 7.2, 0.03, STUCCO, 'stucco'), K.course(path, 1.74, 1.88, 0.12, STONE), K.course(path, 4.92, 5.0, 0.07, '#54493f')];
    }),
    ...K.pipe(F, -5.15, 0.3, 7.0, METAL, 0.2), K.course([[H.a0, H.b1], [H.a1, H.b1]], 7.0, 7.16, 0.25, WOOD), slab(H.a0 - 0.1, H.b1 - 0.4, H.a1 + 0.1, H.b1 + 0.5, 7.14, 7.3, WOOD),
  ];
};
const roofs = (): RoofPart[] => {
  const e = H.b1 + 0.62, i = H.set + 0.08, S = K.front(H.a0, H.a1, H.set), skirt: P3[] = [[H.a0 - 0.15, e, 7.32], [H.a1 + 0.15, e, 7.32], [H.a1 + 0.15, i, 8.4], [H.a0 - 0.15, i, 8.4]], n = 12, up = 10.05, flat = (a0: number, b0: number, a1: number, b1: number): RoofPart => slab(a0, b0, a1, b1, H.top - 0.1, up, METAL);
  for (const j of range(n)) { const a = -7.15 + (j * 14.0) / n; K.sash(S, a, a + 0.72, 8.82, 9.35, { rail: 0, sill: false, frame: '#3d302a' }); }
  return [
    hull(SLATE, ...skirt, ...skirt.map(([a, b, y]): P3 => [a, b, y - 0.14]), [H.a0 - 0.15, i, 7.2], [H.a1 + 0.15, i, 7.2]), K.slates([skirt], 0.16, LINE, { width: 0.03 }), K.gutter(H.a0 - 0.2, H.a1 + 0.2, e, 7.33, '#3f3a37'),
    K.course([[H.a0, H.set], [H.a1, H.set]], 7.3, H.top, 0.02, METAL, 'siding', '#3a2c26'), flat(H.a0 - 0.45, H.well.b - 0.1, H.a1 + 0.35, H.set + 0.75), flat(-7.35, H.back - 0.15, H.well.a0 + 0.05, H.well.b), flat(H.well.a1 - 0.05, H.back - 0.15, H.a1 + 0.15, H.well.b),
    slab(H.a0 - 0.35, H.well.b, H.a1 + 0.25, H.set + 0.65, up - 0.02, up + 0.04, DECK), slab(-7.25, H.back - 0.05, H.well.a0 - 0.05, H.well.b + 0.1, up - 0.02, up + 0.04, DECK), slab(H.well.a1 + 0.05, H.back - 0.05, H.a1 + 0.05, H.well.b + 0.1, up - 0.02, up + 0.04, DECK),
    slab(H.a0 - 0.47, H.set + 0.7, H.a1 + 0.37, H.set + 0.78, 9.72, 10.09, '#3f3029'), ...nearOnly([-2.6, 4.7].map((a) => slab(a - 0.07, H.back + 0.3, a + 0.07, H.set, up + 0.02, up + 0.09, '#3f322c'))), ...([[4.7, -20.6, 0.5], [5.0, -16.9, 0.95]] as const).flatMap(([a, b, r]) => [slab(a - r, b - r, a + r, b + r, up, up + 0.25, '#8d9298'), slab(a - r + 0.08, b - r + 0.08, a + r - 0.08, b + r - 0.08, up + 0.2, up + 0.29, '#b8c2c9')]),
    ...nearOnly(([[-3.5, -21.5], [-1.5, -21.5], [-6.5, -16.4], [-3.5, -14], [-1.6, -14], [-6.5, -12], [-3.5, -6.8], [-1.6, -6.8], [5.6, -6], [5.5, -14]] as const).map(([a, b]) => slab(a - 0.11, b - 0.11, a + 0.11, b + 0.11, up, up + 0.42, '#a4a5a3'))),
  ];
};
const porch = (): RoofPart[] => {
  const d = P.b, y = P.top, posts = [-5.75, -5.35, -3.22, -2.86, -0.6, -0.26, 2.0, 2.34, 4.2, 4.62], at = [[-5.05, -3.55], [-1.98, -0.62], [2.38, 3.9]] as const, n = 7, u = H.floor / n, rails: (readonly [number, number])[] = [[-5.72, -5.1], [-3.5, -2.03], [-0.57, 2.33], [3.95, 4.62]];
  return [
    slab(P.a0, H.b1 - 0.05, P.a1, d, H.floor - 0.22, H.floor, WOOD), slab(P.a0 + 0.1, H.b1, P.a1 - 0.1, d - 0.12, 0, H.floor - 0.2, '#4e3f2c'), ...nearOnly(range(26).map((i) => slab(P.a0 + 0.02 + i * 0.415, d - 0.13, P.a0 + 0.39 + i * 0.415, d - 0.07, 0.03, H.floor - 0.2, '#7d5f3a'))),
    slab(P.a0 - 0.35, H.b1 - 0.05, P.a1 + 0.3, d + 0.35, y + 0.12, y + 0.32, '#3d352c'), slab(P.a0 - 0.05, d - 0.18, P.a1 + 0.05, d + 0.02, y - 0.2, y + 0.13, WOOD), ...[P.a0, P.a1 - 0.16].map((a) => slab(a, H.b1, a + 0.16, d, y - 0.2, y + 0.13, WOOD)), ...nearOnly([slab(P.a0 - 0.3, H.b1, P.a1 + 0.25, d + 0.3, y + 0.1, y + 0.13, '#8b93a8')]),
    ...posts.map((a) => slab(a - 0.075, d - 0.17, a + 0.075, d - 0.02, H.floor, y - 0.18, WOOD)), ...rails.flatMap(([a, b]) => railing(K, [[a, d - 0.1, H.floor], [b, d - 0.1, H.floor]], 0.95, PALE)),
    ...railing(K, [[P.a0 + 0.05, H.b1 + 0.1, y + 0.3], [P.a0 + 0.05, d + 0.1, y + 0.3], [P.a1 - 0.05, d + 0.1, y + 0.3], [P.a1 - 0.05, H.b1 + 0.1, y + 0.3]], 1.05, PALE), ...[-5.9, -5.3, -3.05, -2.7, -0.6, -0.25, 2.0, 2.35, 4.75].map((a) => slab(a - 0.07, d + 0.02, a + 0.07, d + 0.17, y + 0.2, y + 1.45, WOOD)),
    ...at.flatMap(([a, b]): RoofPart[] => [
      ...range(n - 1).map((i) => slab(a, d - 0.08, b, d + 0.29 * (i + 1), 0, H.floor - u * (i + 1), i % 2 ? '#7e613c' : '#86673f')),
      ...[a - 0.05, b + 0.05].flatMap((v): RoofPart[] => [hull(WOOD, ...[v - 0.045, v + 0.045].flatMap((t): P3[] => [[t, d, H.floor + 0.95], [t, d + 1.95, 0.98], [t, d, H.floor + 0.84], [t, d + 1.95, 0.86]])), hull('#7a5c37', ...[v - 0.03, v + 0.03].flatMap((t): P3[] => [[t, d, H.floor + 0.84], [t, d + 1.95, 0.86], [t, d, H.floor - 0.25], [t, d + 1.95, 0.02], [t, d, H.floor]])), slab(v - 0.07, d + 1.88, v + 0.07, d + 2.02, 0, 1.12, WOOD)]),
    ]),
  ];
};
const yard = (): RoofPart[] => {
  const beds = [[-2.6, 6.6], [0.9, 6.6]] as const;
  return [
    K.paving(-5.9, 5.75, 5.6, 7.3, PAVE, 0.12), slab(-6.0, 3.0, 5.0, 5.8, 0, 0.05, PAVE), ...nearOnly([-4.95, -3.65, -2.0, -0.6, 2.35, 3.9].map((a) => slab(a - 0.012, 5.2, a + 0.012, 7.36, 0.1, 0.13, '#6f6a62'))), ...beds.map(([a, b]) => hull('#4d3b2e', ...range(9).flatMap((i): P3[] => { const t = i * 0.698; return [[a + 1.0 * Math.cos(t), b + 0.72 * Math.sin(t), 0.1], [a + 0.6 * Math.cos(t), b + 0.42 * Math.sin(t), 0.2]]; }))),
    ...([[-3.25, '#26282b'], [-2.6, '#26282b'], [-0.25, '#2f5a35'], [0.4, '#26364a'], [1.05, '#26364a'], [1.7, '#26282b'], [4.4, '#2f5a35'], [-5.45, '#2f5a35']] as const).flatMap(([a, c]) => dustbin(K, a, 3.72, c)), ...[-7.3, -6.75].flatMap((a) => dustbin(K, a, 2.65, '#26364a')), ...[5.6, 6.2, 6.75].flatMap((a) => dustbin(K, a, 2.75, '#26364a')),
    boulder(K, 6.1, 6.4, 0.5, 0.62, '#8c7a70'), boulder(K, -6.4, 6.6, 0.62, 0.72, '#8c7a70'), slab(5.55, 3.6, 5.9, 6.0, 0, 0.55, '#857560'), slab(5.52, 3.57, 5.93, 6.03, 0.55, 0.62, '#97886f'),
  ];
};
const rest = (): RoofPart[] => {
  const E = K.east(H.a1, H.back, H.set), W = K.west(-7.2, H.back, -7), q = { rail: 0.5, sill: STONE };
  for (const y of [1.6, 4.5, 7.4]) for (const b of [-20.5, -16.5, -12.5, -8.5, -4.5]) { K.sash(E, b - 0.45, b + 0.45, y, y + 1.4, q); if (b < -7.5) K.sash(W, b - 0.45, b + 0.45, y, y + 1.4, q); }
  const parts: RoofPart[] = [];
  for (const [a0, a1] of [[-7.2, H.well.a0], [H.well.a1, H.a1]] as const) {
    const B = K.back(a0, a1, H.back), c = (a0 + a1) / 2;
    for (const y of [0.35, 3.3, 6.2]) { parts.push(...K.door(B, c - 0.45, c + 0.45, y, y + 2.1, { frame: FRAME, leaf: '#3c3e41', panes: [[0.2, 0.45, 0.8, 0.92]] })); for (const v of [a0 + 0.9, a1 - 0.9]) K.sash(B, v - 0.5, v + 0.5, y + 0.8, y + 2.1, q); if (y > 1) parts.push(slab(c - 1.5, H.back - 1.7, c + 1.5, H.back, y - 0.15, y - 0.03, '#3a3c3d'), ...railing(K, [[c - 1.45, H.back, y - 0.03], [c - 1.45, H.back - 1.65, y - 0.03], [c + 1.45, H.back - 1.65, y - 0.03], [c + 1.45, H.back, y - 0.03]], 1.05, '#3a3c3d', { width: 0.022, thick: 0.025 }), ...[c - 1.42, c + 1.42].map((v) => slab(v - 0.05, H.back - 1.68, v + 0.05, H.back - 1.58, 0, y - 0.1, '#3a3c3d'))); }
  }
  return [...parts, K.paving(-6.2, H.back - 2.6, 1.0, H.back - 0.1, PAVE, 0.32), K.paving(3.6, H.back - 2.6, 6.6, H.back - 0.1, PAVE, 0.32)];
};

export default {
  osm: NO_564.osm, name: '562-566 Spadina Crescent',
  style: 'blank', wall: BRICK, roof: DECK, trim: STONE, glass: GLASS, surface: 'brick', mortar: SEAM,
  doors: [-4.08, -1.6, 2.65].map((a) => ({ wall: K.ab(a, H.b1), width: 0.9, height: 3.1, shape: 'rect' as const })),
  roofParts: [...front(), ...roofs(), ...porch(), ...yard(), ...rest(), ...K.joinery()],
} satisfies BuildingProfile;
