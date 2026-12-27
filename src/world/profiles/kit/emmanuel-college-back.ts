import type { RoofPart } from '../../appearance/profile.ts';
import { bedsAlong, block4, fence, hull, prism, setOffs, slab, stage, steppedCoping, wallAt } from './emmanuel-college-fronts.ts';
import { ab, BACK, BAY, bayAt, CAP, CLASP, CORNERS, DECK, EAST, LOW, MAIN, side, THICK, TOP, WEST, WING, type AB } from './emmanuel-college-plan.ts';
import { beds, coping, COPPER, glazing, IRON, LIME, LIME2, lines, MORTAR, OAK, OAK2, PIPE, RUBBLE, SETOFF, sloped, spout, STEP, wall, WEATHER } from './emmanuel-college-stone.ts';
import { nearOnly } from './near-only.ts';
import { bar, forward, range } from './newman-centre-pieces.ts';
import type { Face } from './stonework.ts';

const pipe = (F: Face, s: number, y: number, colour: string): RoofPart[] => [bar(F, s - 0.06, s + 0.06, 0.1, y, 0.16, colour, 0.02), ...nearOnly([bar(F, s - 0.14, s + 0.14, y - 0.35, y, 0.24, colour), ...[2.5, 5, 7.5, 10].filter((v) => v < y - 0.6).map((v) => bar(F, s - 0.09, s + 0.09, v, v + 0.07, 0.18, colour))])];

const gable = (): RoofPart[] => {
  const { F, s } = side([WING.a1, WING.b1], [WING.a1, WING.b0]), g1 = s(WING.g1), g0 = s(WING.g0), mid = (g0 + g1) / 2, y0 = WING.gable - CAP, y1 = WING.peak - CAP, n = 5, h = (y1 - y0) / n;
  const rake = (k: number): RoofPart => F.solid([[mid, y1 - 0.06], [mid + (k * (g0 - g1)) / 2 + k * 0.08, y0 - 0.06], [mid + (k * (g0 - g1)) / 2 + k * 0.08, y0 + 0.12], [mid, y1 + 0.13]], -THICK - 0.06, 0.1, LIME2);
  return [
    beds(F, 0.17, TOP - CAP), ...range(n).map((i) => { const w = ((g0 - g1) / 2) * (1 - i / n); return wall(F, mid - w, mid + w, y0 + i * h, y0 + (i + 1) * h, 0, THICK); }), rake(-1), rake(1), ...bedsAlong([[WING.a1, WING.g1], [WING.a1, WING.g0]], TOP - CAP, y0),
    coping(F, -0.1, g1 + 0.02, TOP - CAP), coping(F, g0 - 0.02, F.length + 0.1, TOP - CAP),
    ...setOffs(F, 0, s(CORNERS.se.b), 'left', 1), ...setOffs(F, s(CORNERS.ne.b), F.length, 'right', 1),
    sloped(F, -0.3, F.length + 0.3, 0.55, 0.3, 0.95, 0, SETOFF, 0.08), wall(F, -0.28, F.length + 0.28, 0, 0.58, 0.27, 0.4), beds(forward(F, 0.27), 0.17, 0.58, -0.28, F.length + 0.28),
  ];
};
const wingNorth = (): RoofPart[] => {
  const { F, s } = side([WING.a1, WING.b0], [MAIN.a1, WING.b0]), G = glazing(), B = BAY, path = bayAt(0), out = bayAt;
  for (const a of [17.4, 14, 10.6]) G.gothic(F, s(a), 0.73, { sill: 8.76, spring: 10.5, rise: 1.5, lights: 3, heads: 10.45, frame: 0.3, kind: 'three' });
  const front = wallAt([B.a1, B.b], [B.a0, B.b]).F, east = wallAt([20, WING.b0], [B.a1, B.b]).F, west = wallAt([B.a0, B.b], [14.75, WING.b0]).F, L = front.length;
  const tiers = [3.98, 5.33] as const, glass = (f: Face, m: number, w: number, n: number): void => G.add(f, m, w, 2.42, 6.72, { lights: n, transoms: tiers, jamb: 0.02, quoins: false });
  glass(front, L / 2, L - 0.72, 5); for (const f of [east, west]) glass(f, f.length / 2 + (f === east ? 0.1 : -0.1), f.length - 1.15, 2);
  return [
    ...G.all(), beds(F, 0.17, TOP - CAP, 0, s(LOW.a1)), beds(F, LOW.top + 0.15, TOP - CAP, s(LOW.a1)), coping(F, -0.1, F.length, TOP - CAP), ...setOffs(F, 0, 0.9, 'left', 1), ...bedsAlong([[WING.a1 + CLASP[1][1], CORNERS.ne.b], [WING.a1 + CLASP[1][1], WING.b0 - CLASP[1][1]], [WING.a1 - 0.9, WING.b0 - CLASP[1][1]]], 1, CLASP[1][0]), ...stage([[WING.a1 + 0.14, CORNERS.ne.b], [WING.a1 + 0.14, WING.b0 - 0.14], [WING.a1 - 0.9, WING.b0 - 0.14]], 10.55, 12.95, 0.2), ...[15.7, 12.3].flatMap((a) => spout(F, s(a), TOP)),
    prism(path, 1.9, 7.1, LIME), hull(WEATHER, ...out(0.32).flatMap(([a, b]) => [[a, b, 1.35], [a, b, 1.5]] as const), ...out(0.04).map(([a, b]) => [a, b, 2.36] as const)),
    { type: 'wallCourse', path: out(0.27).map(([a, b]) => ab(a, b)), y: 0, height: 1.4, depth: 0.4, colour: RUBBLE, surface: 'rough-stone', mortar: MORTAR, closed: false },
    { type: 'wallCourse', path: out(0.02).map(([a, b]) => ab(a, b)), y: 7.2, height: 0.65, depth: 0.4, colour: RUBBLE, surface: 'rough-stone', mortar: MORTAR, closed: false },
    ...bedsAlong(out(0.27), 0.1, 1.35, true), ...bedsAlong(out(0.02), 7.22, 7.82, true), prism(out(0.1), 7.0, 7.22, LIME2), prism(out(0.14), 7.82, 8.02, COPPER), hull('#76907f', ...out(0.05).map(([a, b]) => [a, b, 8.0] as const), [18.6, WING.b0, 8.45], [16.2, WING.b0, 8.45], [18.6, WING.b0, 8.0], [16.2, WING.b0, 8.0]),
    ...nearOnly([front, east, west].flatMap((f) => [0.18, f.length - 0.18].map((x) => bar(f, x - 0.07, x + 0.07, 2.4, 7.0, 0.05, LIME2)))),
    bar(F, s(20.36), s(20.24), 0.1, 8.05, 0.42, COPPER, 0.25), bar(F, s(20.45), s(20.05), 7.75, 8.02, 0.44, COPPER, 0.1),
    ...fence([[14.3, 12.9, 0], [14.3, 10.7, 0], [12.7, 10.7, 0], [12.7, 12.9, 0]], 1.05, IRON),
  ];
};
const doorway = (F: Face, s: number, half: number, y0: number, y1: number, leaves: 1 | 2): RoofPart[] => [
  bar(F, s - half, s + half, y0, y1, 0.05, OAK), bar(F, s - half - 0.22, s - half, y0, y1 + 0.22, 0.12, LIME), bar(F, s + half, s + half + 0.22, y0, y1 + 0.22, 0.12, LIME), bar(F, s - half - 0.22, s + half + 0.22, y1, y1 + 0.22, 0.12, LIME),
  ...nearOnly([bar(F, s - half - 0.3, s + half + 0.3, y1 + 0.2, y1 + 0.3, 0.17, WEATHER), ...(leaves === 2 ? [bar(F, s - 0.015, s + 0.015, y0, y1, 0.065, '#24120c')] : []),
    ...range(leaves).flatMap((i) => { const w = (2 * half) / leaves, c = s - half + (i + 0.5) * w; return [bar(F, c - w * 0.32, c + w * 0.32, y0 + 0.25, y0 + 0.95, 0.07, OAK2), bar(F, c - w * 0.32, c + w * 0.32, y0 + 1.15, y1 - 0.25, 0.07, leaves === 2 ? '#39424a' : OAK2)]; }), bar(F, s + 0.08, s + 0.12, y0 + 0.95, y0 + 1.2, 0.12, IRON)]),
];
const lowBlock = (): RoofPart[] => {
  const E = side([LOW.a1, WING.b0 + 0.2], [LOW.a1, LOW.b0]), N = side([LOW.a1, LOW.b0], [MAIN.a1, LOW.b0]), G = glazing(), d = BACK.low, m = E.s(d.b);
  G.add(E.F, m, 0.95, 6.72, 8.85, { lights: 2, transoms: [7.95] }); G.add(E.F, m, 1.45, 3.88, 5.4, { lights: 3 });
  G.add(N.F, N.s(7.25), 0.42, 0.75, 2.4, { lights: 1 }); G.add(N.F, N.s(7), 0.9, 4.9, 6.4, { lights: 2 });
  const l = LOW, edge = (r: number, y0: number, y1: number, c: string): RoofPart => slab(MAIN.a1 - 0.1, l.b0 - r, l.a1 + r, WING.b0 + 0.05, y0, y1, c);
  return [
    ...G.all(), beds(E.F, 0.17, l.top - 0.3, 0.22), beds(N.F, 0.17, l.top - 0.3), edge(0.1, l.top - 0.3, l.top - 0.02, COPPER), edge(0.16, l.top - 0.04, l.top + 0.06, '#6c867a'), edge(-0.25, l.top, l.top + 0.12, '#6d5a55'),
    ...doorway(E.F, m, 0.62, d.floor, 2.45, 2), slab(l.a1 - 0.02, d.b - 0.8, l.a1 + 0.35, d.b + 0.8, 0, d.floor, STEP), ...nearOnly([bar(E.F, m - 0.16, m + 0.16, 2.95, 3.25, 0.32, '#26282a', 0.02)]),
  ];
};
const mainEast = (): RoofPart[] => {
  const { F, s } = side([MAIN.a1, LOW.b0], [MAIN.a1, EAST.b + EAST.half]), G = glazing(), D = BACK.door, H = side([MAIN.a1, WING.b0], [MAIN.a1, LOW.b0]);
  for (const [y0, y1] of [[1.35, 2.8], [4.62, 6.1], [8.05, 9.5], [11.15, 12.6]] as const) G.add(F, s(-0.3), 1.05, y0, y1, { lights: 2 });
  G.add(F, s(3.5), 1.8, 8.05, 9.5, { lights: 4 }); G.add(F, s(7.4), 0.95, 8.05, 9.5, { lights: 2 }); G.add(F, s(3.5), 1.8, 11.15, 12.6, { lights: 4 }); G.add(F, s(7.4), 1, 11.15, 12.6, { lights: 2 }); G.add(H.F, H.s(10.9), 1, 11.15, 12.6, { lights: 2 });
  G.add(F, s(2.05), 0.45, 4.6, 6.15, { lights: 1 }); G.add(F, s(5.15), 0.5, 1.35, 2.95, { lights: 1 }); G.add(F, s(3.25), 0.95, 1.35, 2.95, { lights: 2 }); G.add(F, s(7.4), 0.95, 4.6, 6.1, { lights: 2 });
  const c = s(3.75), O = (y0: number, y1: number, w: number, out: number, colour: string): RoofPart => bar(F, c - w, c + w, y0, y1, out, colour), K = wallAt([MAIN.a1 + 0.6, 4.7], [MAIN.a1 + 0.6, 2.8]).F;
  G.pane(K, 0.95, 1.5, 4.75, 6.1, 4); G.heads(K, 0.95, 1.5, 6.1, 4);
  return [
    ...G.all(), beds(F, 0.17, TOP - CAP), beds(H.F, LOW.top + 0.1, TOP - CAP), coping(F, 0, F.length, TOP - CAP), coping(H.F, 0.35, H.F.length, TOP - CAP), ...[1.7, 5.6].flatMap((b) => spout(F, s(b), TOP)),
    O(4.1, 4.7, 0.95, 0.6, LIME), O(4.68, 6.3, 0.93, 0.58, LIME2), O(6.28, 6.75, 0.95, 0.6, LIME), O(6.73, 6.88, 1.02, 0.67, WEATHER), O(3.85, 4.12, 0.85, 0.42, LIME2), O(3.62, 3.87, 0.7, 0.24, LIME2),
    ...pipe(F, s(6.3), 13.3, PIPE),
    ...doorway(F, s(D.b), 0.52, D.floor, 3.0, 1), slab(MAIN.a1 - 0.02, D.b - D.half, D.edge, D.b + D.half, 0, D.floor, STEP), ...[1, 2, 3].map((i) => slab(MAIN.a1 - 0.02, D.b - D.half - i * 0.12, D.edge + i * D.tread, D.b + D.half + i * 0.12, 0, D.floor * (1 - i / 4), STEP)),
    ...fence([[MAIN.a1 + 0.1, D.b - D.half - 0.45, 0], [D.edge + 0.75, D.b - D.half - 0.45, 0], [D.edge + 0.75, -2.4, 0]], 1.0, IRON),
  ];
};
const tower = (): RoofPart[] => {
  const E = EAST, { F, s } = side([E.a, E.b + E.half], [E.a, E.b - E.half]), N = side([E.a, E.b - E.half], [MAIN.a1, E.b - E.half]), S = side([MAIN.a1, E.b + E.half], [E.a, E.b + E.half]), G = glazing();
  for (const b of [-3.5, -4.95, -6.4, -7.9]) { G.add(F, s(b), 0.6, 0.5, 1.62, { lights: 1, quoins: false, jamb: 0.14, heads: false }); }
  for (const [b, w, n] of [[-3.82, 0.86, 2], [-5.86, 1.93, 4], [-7.93, 0.87, 2]] as const) { G.add(F, s(b), w, 3, 5.13, { lights: n, transoms: [4.1], quoins: false, jamb: 0.12 }); G.add(F, s(b), w, 6.57, 9.66, { lights: n, transoms: [7.65, 8.7], quoins: false, jamb: 0.12 }); }
  for (const b of [-3.7, -6, -7.95]) G.add(F, s(b), 0.3, 11.5, 12.55, { lights: 1, heads: false });
  for (const X of [N, S]) { const m = X.s(6.95); G.add(X.F, m, 0.9, 6.57, 9.66, { lights: 2, transoms: [7.65, 8.7] }); G.add(X.F, m, 0.9, 3, 5.13, { lights: 2, transoms: [4.1] }); G.add(X.F, m, 0.3, 11.5, 12.55, { lights: 1, heads: false }); }
  return [
    ...[[2.78, 5.32], [6.35, 9.85]].map(([y0, y1]) => bar(F, s(-3.2), s(-8.55), y0!, y1!, 0.07, LIME2)), ...G.all(), beds(F, 0.4, E.steps[0][1] - CAP), beds(N.F, 0.4, TOP - CAP), beds(S.F, 0.4, TOP - CAP),
    ...steppedCoping(F, E.half, E.steps), coping(N.F, 0, N.F.length + 0.9, TOP - CAP), coping(S.F, -0.9, S.F.length, TOP - CAP),
    ...doorway(N.F, N.s(6.5), 0.45, 0.06, 2.2, 1),
  ];
};
const libraryBack = (): RoofPart[] => {
  const { F, s } = side([MAIN.a1, EAST.b - EAST.half], [MAIN.a1, MAIN.b0]), G = glazing();
  for (const [b5, b4] of [[-26.08, -26.05], [-21.21, -21.17], [-16.38, -16.24], [-11.63, -11.42]] as const) {
    for (const [y0, y1] of [[8.12, 9.7], [11.15, 12.73]] as const) G.add(F, s(b5), 2.6, y0, y1, { lights: 5 });
    for (const [y0, y1] of [[1.01, 2.55], [4.6, 6.12]] as const) G.add(F, s(b4), 2, y0, y1, { lights: 4 });
  }
  return [
    ...G.all(), beds(F, 0.4, TOP - CAP), coping(F, 0, F.length + 0.02, TOP - CAP), ...[-23.7, -18.8, -14].flatMap((b) => spout(F, s(b), TOP)), ...pipe(F, s(-9.75), 13.4, PIPE),
  ];
};
const DUCT = '#c9cccb';
const roofs = (): RoofPart[] => {
  const y = DECK, low = (a0: number, b0: number, a1: number, b1: number): RoofPart => slab(a0, b0, a1, b1, y, y + 0.42, '#a39d92');
  const duct = (path: readonly AB[], w: number, h: number): RoofPart[] => path.slice(1).map((q, i) => { const p = path[i]!, l = Math.hypot(q[0] - p[0], q[1] - p[1]), u = (w * (q[1] - p[1])) / (2 * l), v = (w * (q[0] - p[0])) / (2 * l); return prism([[p[0] - u, p[1] + v], [p[0] + u, p[1] - v], [q[0] + u, q[1] - v], [q[0] - u, q[1] + v]], y + 0.35, y + 0.35 + h, DUCT); });
  const unit = (a0: number, b0: number, a1: number, b1: number, h: number): RoofPart[] => [slab(a0, b0, a1, b1, y, y + h, '#d3d5d3'), ...[[[a0, b0], [a0, b1]], [[a1, b1], [a1, b0]], [[a0, b1], [a1, b1]], [[a1, b0], [a0, b0]]].map(([l, r]) => { const F = wallAt(l as unknown as AB, r as unknown as AB).F; return lines(F, [[0.05, y + 0.3], [F.length - 0.05, y + 0.3], [F.length - 0.05, y + h - 0.15], [0.05, y + h - 0.15]], 0, 'ribs', 0.62, 0.03, '#9da1a0'); })];
  const stack = (a0: number, b0: number, a1: number, b1: number, top: number): RoofPart[] => [block4(a0, b0, a1, b1, y, top - 0.3, RUBBLE, 'rough-stone', MORTAR), slab(a0 - 0.07, b0 - 0.07, a1 + 0.07, b1 + 0.07, top - 0.32, top - 0.12, LIME2), slab(a0 + 0.06, b0 + 0.06, a1 - 0.06, b1 - 0.06, top - 0.14, top, WEATHER)];
  return [
    low(0.9, -2.7, 1.32, 22.7), low(WEST.a + 0.5, -2.85, 0.9, -2.45), low(-8.7, -9.55, -4.6, -9.15), low(1.3, 12.85, 5.3, 13.25),
    ...stack(-6.9, -9.45, -4.6, -8.2, 16.1), ...stack(-7.65, 5.4, -6.75, 6.3, 16.25),
    ...duct([[4.4, -9.4], [0, -9.4]], 0.7, 0.6), ...duct([[0, -9.7], [0, 5.4]], 0.7, 0.6), ...duct([[0, 1.5], [-4.8, 1.5]], 0.6, 0.55), ...duct([[-4.8, 1.2], [-4.8, 5.6]], 0.6, 0.55), ...duct([[0, 5.2], [-1.5, 7.9]], 1, 0.75), ...duct([[-1.5, 7.7], [-1.5, 9.3]], 1.3, 0.9), ...unit(-2.3, 9.2, -0.7, 14.5, 1.6),
    slab(3.05, 9.1, 3.95, 10, y, y + 0.85, '#c2a57c'), hull('#6f9a8d', ...[[2.3, 14.4], [4.1, 14.4], [4.1, 16], [2.3, 16]].flatMap(([a, b]) => [[a!, b!, y], [a!, b!, y + 0.4]] as const), [3.2, 14.9, y + 0.85], [3.2, 15.5, y + 0.85]),
    ...duct([[4.1, 15.2], [7.4, 17.7]], 0.8, 0.7), ...unit(7.4, 17.2, 12.7, 18.3, 1.5), ...duct([[12.6, 17.6], [13.2, 15.9]], 0.8, 0.7), ...duct([[13, 15.8], [20, 15.8]], 0.7, 0.6),
    prism(range(8).map((i): AB => [5.8 + 0.35 * Math.cos((i * Math.PI) / 4), 21.5 + 0.35 * Math.sin((i * Math.PI) / 4)]), y, y + 0.7, '#4a4d4c'),
  ];
};
export const backs = (): RoofPart[] => [...gable(), ...wingNorth(), ...lowBlock(), ...mainEast(), ...tower(), ...libraryBack(), ...roofs()];
