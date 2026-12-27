import type { BuildingProfile, RoofPart } from '../appearance/profile.ts';
import { bar, disc, houseKit, nearOnly, painted, range, stroke, type P3 } from './kit/baldwin-north-pieces.ts';
import { houseNumber } from './kit/baldwin-south-pieces.ts';
import { H119, SO_119 } from './kit/baldwin-south-plan.ts';

const STONE = '#b3b2aa', MORTAR = '#8b8a83', WHITE = '#d0cfc9', EDGE = '#a9a8a1', BLACK = '#1f2123', METAL = '#373c42', RIB = '#23272b', GLASS = '#33404a', RENDER = '#9b9a94', DOOR = '#202225';
const K = houseKit(SO_119, { brick: STONE, mortar: MORTAR, frame: BLACK, sill: false, surface: 'stone', shade: BLACK }), { hull, slab, sash, on, front, back, west, east } = K, { a0, a1, b0, b1, top, floor, stoop } = H119, wall = front(a0, a1, b1);

const face = (): RoofPart[] => {
  const pane = (p: number, q: number, y0: number, y1: number): RoofPart => { sash(wall, p, q, y0, y1, { rail: 0, lights: 2, tint: GLASS }); return on(wall, p - 0.12, q + 0.12, y0 - 0.13, y0, 0.08, '#bdbcb3'); };
  sash(wall, 25.0, 26.58, 3.44, 3.9, { rail: 0, lights: 2, tint: GLASS }); sash(wall, 25.0, 26.58, 1.86, 3.38, { rail: 0, lights: 2, tint: GLASS });
  return [
    pane(25.15, 26.35, 8.15, 9.92), pane(27.96, 29.28, 8.15, 9.93), pane(27.98, 29.28, 5.22, 7.02), pane(25.12, 26.31, 11.02, 12.5), pane(28.05, 29.3, 11.02, 12.55), on(wall, 24.88, 26.7, 1.7, 1.85, 0.1, '#bdbcb3'), K.course([[a0, b1], [a1, b1]], 0, 0.6, 0.04, '#a5a39a', 'stone', MORTAR),
    ...nearOnly([on(wall, 24.22, 24.5, 1.9, 2.5, 0.16, '#8f9496'), on(wall, 24.32, 24.38, 2.5, 7.4, 0.06, '#8f9496'), on(wall, 24.36, 24.46, 3.9, 4.05, 0.14, BLACK)]),
  ];
};
const box = (): RoofPart[] => {
  const p = 24.6, q = 27.0, b = 3.74, S = front(p, q, b), ring = (d: number, y: number): P3[] => [[p - d, b1, y], [q + d, b1, y], [q + d, b + d, y], [p - d, b + d, y]], head: P3[] = [[25.0, b1, 7.98], [26.6, b1, 7.98]];
  sash(S, 24.94, 26.62, 5.19, 6.98, { rail: 0, lights: 2, tint: GLASS });
  return [
    slab(p, b1, q, b, 4.24, 7.1, WHITE), slab(p - 0.05, b1, q + 0.05, b + 0.05, 4.18, 4.3, EDGE), on(S, p - 0.03, q + 0.03, 5.02, 5.17, 0.06, WHITE), slab(p - 0.02, b1, q + 0.02, b + 0.02, 4.14, 4.2, BLACK), hull(BLACK, ...ring(0.06, 7.06), ...ring(0.2, 7.26), ...ring(0.2, 7.46)), hull(METAL, ...ring(0.18, 7.44), ...head),
    ...nearOnly(range(6).map((i) => { const u = i / 5; return hull(RIB, ...[-0.015, 0.015].flatMap((d): P3[] => [[p - 0.18 + u * (q - p + 0.36) + d, b + 0.18, 7.45], [25.0 + u * 1.6 + d, b1 + 0.02, 7.98], [p - 0.18 + u * (q - p + 0.36) + d, b + 0.18, 7.5], [25.0 + u * 1.6 + d, b1 + 0.02, 8.03]])); })),
  ];
};
const portico = (): RoofPart[] => {
  const p = 26.98, q = 29.72, b = 4.5, S = front(p, q, b), col = (a: number, v: number): RoofPart[] => {
    const h = 0.24, at = (r: number, y0: number, y1: number, c = WHITE): RoofPart => slab(a - r, v - r, a + r, v + r, y0, y1, c);
    return [at(h, floor, 3.2), at(h + 0.06, floor, floor + 0.22), at(h + 0.05, 3.18, 3.28), at(h + 0.02, 3.28, 3.66), at(h + 0.08, 3.62, 3.76), ...nearOnly([bar(S.F, S.s(a) - 0.15, S.s(a) + 0.15, 1.78, 3.08, v + h - b + 0.012, EDGE, v + h - b - 0.05), bar(S.F, S.s(a) - 0.13, S.s(a) + 0.13, 1.8, 3.06, v + h - b + 0.02, WHITE, v + h - b - 0.05)])];
  };
  const F = S.F, c = S.s(28.45), ink = painted(F, [[-0.27, 0.0], [-0.21, 0.16], [-0.13, 0.02], [-0.06, 0.05], [0.0, 0.0], [0.07, 0.14], [0.13, 0.02], [0.19, 0.0], [0.25, 0.04], [0.4, 0.12], [0.47, 0.02]].map(([x, h], i) => stroke([c + x! - 0.02, 4.06, c + x! + 0.03, 4.12 + h! * 0.5, 0.03, 0.025 + (i % 2) * 0.01])), BLACK, 0.03);
  return [
    slab(p, b1, q, b, 3.76, 4.42, WHITE), slab(p - 0.07, b1, q + 0.07, b + 0.07, 4.36, 4.48, WHITE), slab(p - 0.16, b1, q + 0.16, b + 0.16, 4.48, 4.68, WHITE), slab(p - 0.18, b1, q + 0.18, b + 0.18, 4.68, 4.73, BLACK), ...nearOnly([on(S, p + 0.2, q - 0.2, 3.92, 4.3, 0.012, EDGE, 0), on(S, p + 0.24, q - 0.24, 3.95, 4.27, 0.02, WHITE, 0), slab(p + 0.1, b1, q - 0.1, b - 0.5, 3.72, 3.77, '#8d6a4c'), ...ink, ...houseNumber(F, c - 0.5, 4.05, 0.13, '119', BLACK, 0.03)]),
    ...col(27.3, b - 0.26), ...col(29.42, b - 0.26), slab(27.06, b1, 27.3, b1 + 0.08, floor, 3.76, WHITE), slab(29.46, b1, 29.7, b1 + 0.08, floor, 3.76, WHITE), on(wall, 28.06, 29.24, floor, 3.68, 0.05, BLACK), on(wall, 28.14, 29.0, floor + 0.04, 3.6, 0.08, DOOR), ...nearOnly([on(wall, 28.86, 28.9, 2.0, 3.0, 0.14, '#4a4d50', 0.1), on(wall, 28.14, 29.0, floor, floor + 0.05, 0.12, '#6d7071'), ...[28.36, 28.57, 28.78].map((a) => on(wall, a - 0.006, a + 0.006, floor + 0.08, 3.56, 0.085, '#0f1011')), on(wall, 29.26, 29.36, 2.7, 3.35, 0.1, EDGE)]),
    slab(26.9, b1 - 0.05, 29.8, stoop, 0, floor, '#aeaca3'), ...K.flight(27.2, 29.52, stoop, floor, 8, 0.28, '#aeaca3', '#c1bfb6'), ...[27.12, 29.6].flatMap((a) => [...nearOnly([slab(a - 0.025, stoop - 0.1, a + 0.025, stoop - 0.05, floor, floor + 0.92, BLACK), slab(a - 0.025, 6.5, a + 0.025, 6.55, 0, 1.0, BLACK)]), hull(BLACK, ...[-0.03, 0.03].flatMap((d): P3[] => [[a + d, stoop - 0.1, floor + 0.9], [a + d, 6.55, 0.95], [a + d, stoop - 0.1, floor + 0.96], [a + d, 6.55, 1.01]]))]), ...nearOnly([slab(25.6, 3.9, 27.0, 3.95, 1.55, 1.6, BLACK), slab(25.6, 3.9, 25.65, 3.95, 0, 1.6, BLACK)]),
  ];
};
const mansard = (): RoofPart[] => {
  const e = 4.32, piece = (p: number, q: number): RoofPart[] => { const prof = [[b1, 10.68], [e - 0.06, 10.86], [e, 10.94], [e, 11.02], [3.3, 13.12], [b1, 13.12]] as const; return [hull(METAL, ...[p, q].flatMap((a) => prof.map(([b, y]): P3 => [a, b, y]))), K.slates([[[p, e, 11.02], [q, e, 11.02], [q, 3.3, 13.12], [p, 3.3, 13.12]]], 0.26, RIB, { width: 0.045, out: 0.02 })]; };
  const lid = (p: number, q: number): RoofPart => hull(METAL, ...[p, q].flatMap((a): P3[] => [[a, b1 - 0.1, 13.2], [a, b1 - 0.1, 12.96], [a, 4.28, 12.72], [a, 4.28, 12.96]]));
  return [...piece(a0 - 0.08, 24.92), ...piece(26.5, 27.76), ...piece(29.46, a1 + 0.06), lid(24.72, 26.7), lid(27.56, 29.66)];
};
const rest = (): RoofPart[] => {
  const E = east(a1, b0, b1), W = west(a0, b0, b1), N = back(a0, a1, b0);
  for (const y of [2.0, 5.2, 8.2, 11.1]) { sash(N, 25.0, 26.4, y, y + 1.6, { rail: 0, lights: 2, tint: GLASS }); sash(N, 27.7, 29.1, y, y + 1.6, { rail: 0, lights: 2, tint: GLASS }); } for (const y of [8.4, 11.2]) { sash(E, -9.4, -8.6, y, y + 1.2, { rail: 0, tint: GLASS }); sash(W, -9.4, -8.6, y, y + 1.2, { rail: 0, tint: GLASS }); }
  return [
    K.course([[a0, b0], [a0, b1 - 0.35]], 0, top - 0.2, 0.025, RENDER), K.course([[a1, b1 - 0.35], [a1, b0], [a0, b0]], 0, top - 0.2, 0.025, RENDER), K.course([[a1, b1 - 0.02], [a1, b0], [a0, b0], [a0, b1 - 0.02]], top - 0.2, top + 0.12, 0.06, BLACK, undefined, undefined, { depth: 0.24 }), slab(a0 + 0.1, b0 + 0.1, a1 - 0.1, b1, top - 0.02, top + 0.04, '#4a4c4e'),
    slab(26.2, -9.6, 27.9, -7.2, top, top + 0.9, '#8f918f'), ...nearOnly([slab(25.2, -14.2, 26.3, -13.2, top, top + 0.8, '#b7bab8'), ...range(8).flatMap((i) => [E, W].map((S) => on(S, -19 + i * 2.7, -18.98 + i * 2.7, 0.3, top - 0.25, 0.032, '#7f7e79', 0)))]), ...K.door(N, 26.7, 27.6, 0.02, 2.2, { frame: BLACK, leaf: DOOR }),
  ];
};
const yard = (): RoofPart[] => {
  const run = (p: readonly [number, number], q: readonly [number, number], n: number): RoofPart[] => {
    const l = Math.hypot(q[0] - p[0], q[1] - p[1]), at = (t: number): readonly [number, number] => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t], u = [(q[0] - p[0]) / l, (q[1] - p[1]) / l] as const;
    const plank = (t: number, w: number, y0: number, y1: number, d = 0.02): RoofPart => { const [a, b] = at(t); return hull(BLACK, ...[y0, y1].flatMap((y) => [-1, 1].flatMap((j) => [-1, 1].map((k): P3 => [a + u[0] * j * w - u[1] * k * d, b + u[1] * j * w + u[0] * k * d, y])))); };
    return [plank(0.5, l / 2, 1.4, 1.47, 0.045), plank(0.5, l / 2, 0.14, 0.2, 0.03), plank(0, 0.075, 0, 1.56, 0.075), plank(1, 0.075, 0, 1.56, 0.075), ...nearOnly(range(n).map((i) => { const z = (i * 7) % 5, w = z === 2 ? 0.05 : 0.018; return plank((i + 0.6) / n, w, z === 1 ? 0.75 : 0.14, z === 3 ? 0.72 : z === 4 ? 1.0 : 1.4); }))];
  };
  return [K.paving(27.2, 6.6, 29.6, 9.3, '#a7a59c'), ...run([24.4, 9.3], [27.0, 9.3], 26), ...run([29.75, 9.3], [29.75, 6.2], 28), ...nearOnly([slab(29.2, 9.2, 29.62, 9.36, 1.15, 1.4, '#c9cac6')]), hull('#6b6350', ...disc(25.5, 5.4, 0.9, 7).map(([a, b]): P3 => [a, b, 0]), [25.4, 5.3, 0.14], [25.7, 5.6, 0.12])];
};

export default {
  osm: SO_119.osm, name: '119 Baldwin Street',
  style: 'blank', wall: STONE, roof: '#4a4c4e', trim: WHITE, glass: GLASS, surface: 'stone', mortar: MORTAR,
  doors: [{ wall: K.ab(28.6, b1), width: 0.8, height: 3.6, shape: 'rect' }],
  roofParts: [...face(), ...box(), ...portico(), ...mansard(), ...rest(), ...yard(), ...K.joinery()],
} satisfies BuildingProfile;
