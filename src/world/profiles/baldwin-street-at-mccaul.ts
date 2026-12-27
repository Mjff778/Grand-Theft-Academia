import type { BuildingProfile, RoofPart } from '../appearance/profile.ts';
import { CORNER, TOWN as T } from './kit/baldwin-henry-plan.ts';
import { archOutline, ringStones } from './kit/stonework.ts';
import { bar, houseKit, nearOnly, painted, range, shrub, type P3, type Pt, type Side } from './kit/baldwin-north-pieces.ts';
import { dustbin } from './kit/baldwin-south-pieces.ts';
import { coat, panes, type Light } from './kit/shop-walls.ts';

const BRICK = '#7a4537', SEAM = '#916658', SLATE = '#40454b', LINE = '#31363c', WHITE = '#c3c3bd', CREAM = '#b7b3a6', STONE = '#a0988a', FIELD = '#8f8b80', GLASS = '#39424a', IRON = '#26282a';
const K = houseKit(CORNER, { brick: BRICK, mortar: SEAM, frame: WHITE, sill: STONE }), { slab, hull, slates } = K;
const E = T.eave, TOP = 11.3, SLOPE = { b0: 4.95, b1: 2.5 }, EAST = { out: 0.35, back: 1.0 }, G = { half: 2.35, y: 11.9, foot: 7.6, tip: 5.95 }, R = T.row;
const unitAt = (i: number): number => R.first - R.unit * (i + 0.5);

const dressed = (S: Side, p: number, q: number, y0: number, y1: number, head = 0.24): RoofPart[] => { const u = Math.min(S.s(p), S.s(q)), v = Math.max(S.s(p), S.s(q)); return [bar(S.F, u - 0.12, v + 0.12, y1, y1 + head, 0.05, STONE), bar(S.F, u - 0.1, v + 0.1, y0 - 0.14, y0, 0.09, STONE)]; };
const light = (S: Side, c: number, w: number, y0: number, y1: number, lights = 1, rail = 0): RoofPart[] => { K.sash(S, c - w / 2, c + w / 2, y0, y1, { rail, lights, sill: false }); return dressed(S, c - w / 2, c + w / 2, y0, y1); };

const baldwin = (): RoofPart[] => {
  const F1 = K.front(...T.fronts[0]!, T.front), F2 = K.front(...T.fronts[1]!, T.front), F3 = K.front(...T.fronts[2]!, T.front), W = K.front(T.a0, T.a1, T.recess), F = F3.F, at = F3.s, DOOR = 1.1;
  const plain = (S: Side, c: number): RoofPart[] => [...light(S, c, 1.7, 5.45, 7.0, 3), ...light(S, c, 1.7, 2.2, 4.2, 3), bar(S.F, S.s(c) - 0.85, S.s(c) + 0.85, 3.68, 3.75, 0.09, WHITE), ...light(S, c, 1.65, 0.42, 0.95, 3)];
  const stoop = (a0: number, a1: number, leaf: string, step: string): RoofPart[] => {
    const c = (a0 + a1) / 2; return [
      ...K.door(W, c - 0.46, c + 0.46, DOOR, 3.35, { frame: STONE, leaf, light: 0, panes: leaf === '#24272a' ? [] : [[0.3, 0.62, 0.7, 0.86]], knob: 'r' }), ...light(W, c, 0.62, 5.5, 6.9, 1, 0.5), slab(a0 + 0.05, T.recess, a1 - 0.05, T.front + 0.35, 0, DOOR, step), ...K.flight(a0 + 0.12, a1 - 0.12, T.front + 0.35, DOOR, 6, 0.28, step, '#8d877c'),
      ...[a0 + 0.12, a1 - 0.12].flatMap((a) => [hull(IRON, ...[-0.025, 0.025].flatMap((t): P3[] => [[a + t, T.front + 0.3, DOOR + 0.88], [a + t, T.front + 1.75, 0.95], [a + t, T.front + 0.3, DOOR + 0.93], [a + t, T.front + 1.75, 1.0]])), slab(a - 0.025, T.front + 1.7, a + 0.025, T.front + 1.75, 0, 1.0, IRON), slab(a - 0.025, T.front + 0.3, a + 0.025, T.front + 0.35, DOOR, DOOR + 0.92, IRON)]),
    ];
  };
  const o0 = 461.55, o1 = 464.95, ob = T.front, od = 0.62, plan = [[o0, ob], [o0 + 0.55, ob + od], [o1 - 0.55, ob + od], [o1, ob]] as const, oriel = plan.map(([a, b]): P3 => [a, b, 4.62]), O = K.front(o0 + 0.55, o1 - 0.55, ob + od), OL = K.side([o0, ob], [o0 + 0.55, ob + od]), OR = K.side([o1 - 0.55, ob + od], [o1, ob]), AWN = '#6b2a33';
  return [
    ...plain(F1, 452.83), ...plain(F2, 457.88), ...stoop(454.6, 456.3, '#24272a', '#86827a'), ...stoop(459.7, 461.2, '#7a4c30', '#7a5548'),
    ...coat(F, [0, F.length, 0, 4.55], [[at(463.05), at(464.35), 2.45, 4.12], [at(461.28), at(462.22), 0, 2.25]], FIELD, '#a39f93', 'rough-stone', 0.1), ...light(F3, 463.7, 1.25, 2.5, 4.05, 2), bar(F, at(462.95), at(464.45), 4.05, 4.3, 0.14, STONE), bar(F, at(462.95), at(464.45), 2.34, 2.5, 0.17, STONE), ...K.door(F3, 461.32, 462.18, 0.1, 2.2, { frame: STONE, leaf: '#7a4c30', light: 0 }), bar(F, at(461.1), at(461.3), 0, 2.3, 0.16, STONE), bar(F, at(462.2), at(462.4), 0, 2.3, 0.16, STONE),
    hull(AWN, ...([[460.95, 5.55, 2.2], [462.6, 5.55, 2.2], [461.3, 4.75, 3.25], [462.25, 4.75, 3.25], [460.95, 4.65, 2.2], [462.6, 4.65, 2.2], [461.3, 4.65, 3.25], [462.25, 4.65, 3.25]] as P3[])), hull(WHITE, ...oriel, ...oriel.map(([a, b]): P3 => [a, b, 7.75]), [o0, ob - 0.2, 4.62], [o1, ob - 0.2, 4.62], [o0, ob - 0.2, 7.75], [o1, ob - 0.2, 7.75]),
    panes(O.F, [[O.F.length / 2, 1.8, 5.8, 7.1]], '#d0d0ca', GLASS, [1, 1, 1], 0.05), panes(OL.F, [[OL.F.length / 2, 0.55, 5.8, 7.1]], '#d0d0ca', GLASS, [1], 0.05), panes(OR.F, [[OR.F.length / 2, 0.55, 5.8, 7.1]], '#d0d0ca', GLASS, [1], 0.05),
    ...[454.45, 456.45, 459.55, 461.35].map((a) => slab(a - 0.05, T.front, a + 0.05, T.front + 0.11, a > 461 ? 4.6 : 0.3, 7.5, WHITE)),
  ];
};
const gables = (): RoofPart[] => T.peaks.flatMap((p, i) => {
  const wide = i === 2 ? 1.72 : 1.55, edge = i === 2 ? T.front + 0.66 : T.front - 0.04, B = K.front(p - 1.6, p + 1.6, SLOPE.b1);
  const side = (j: 1 | -1, d: number, b0: number, b1: number): P3[] => [[p, b0, G.y - d], [p, b1, G.y - d], [p + j * G.half, b1, G.foot - d], [p + j * G.half, b0, G.foot - d]];
  return [
    ...([-1, 1] as const).flatMap((j) => { const top = side(j, 0, G.tip, SLOPE.b1 - 0.8); return [hull(SLATE, ...top, ...side(j, 0.1, G.tip, SLOPE.b1 - 0.8)), slates([side(j, -0.005, G.tip, SLOPE.b1 - 0.8)], 0.34, LINE), hull('#a3a19a', ...side(j, 0.105, G.tip - 0.05, SLOPE.b1), ...side(j, 0.2, G.tip - 0.05, SLOPE.b1)), hull(WHITE, ...[G.tip, G.tip + 0.07].flatMap((b): P3[] => [[p, b, G.y + 0.03], [p + j * (G.half + 0.04), b, G.foot + 0.0], [p, b, G.y - 0.36], [p + j * (G.half - 0.12), b, G.foot - 0.16]]))]; }),
    slab(p - 0.045, G.tip + 0.02, p + 0.045, G.tip + 0.11, G.y - 0.6, G.y + 0.3, WHITE),
    B.F.solid([[B.s(p) - 2.05, 7.75], [B.s(p) + 2.05, 7.75], [B.s(p), G.y - 0.35]], -0.3, 0.03, CREAM), panes(B.F, [[B.s(p + 0.1), 0.85, 7.95, 9.9]], WHITE, GLASS, [1], 0.09), slab(p - 2.02, SLOPE.b1, p + 2.02, edge, 7.7, 7.92, i === 2 ? WHITE : '#4c3a33'), ...K.fence([[p - wide, edge - 0.07, 7.92], [p + wide, edge - 0.07, 7.92]], 0.92, WHITE, { pitch: 0.13, width: 0.035, thick: 0.03, rail: 0.06 }),
    ...(i === 2 ? [-1.05, 0.75].map((d) => slab(p + d - 0.04, edge - 0.12, p + d + 0.04, edge - 0.04, 7.92, 10.0, WHITE)) : []),
  ];
});
const roofs = (): RoofPart[] => {
  const parts: RoofPart[] = [], rows: P3[][] = [], half = (y: number): number => ((G.y - y) / (G.y - G.foot)) * G.half, [p1, p2, p3] = T.peaks as unknown as [number, number, number], aTop = T.a1 - EAST.back, aLow = T.a1 + EAST.out, lo = half(E) - 0.1, hi = half(TOP) - 0.1;
  const front = (l0: number, l1: number, h0: number, h1: number): void => { const quad: P3[] = [[l0, SLOPE.b0, E], [l1, SLOPE.b0, E], [h1, SLOPE.b1, TOP], [h0, SLOPE.b1, TOP]]; parts.push(hull(SLATE, ...quad, [l0, SLOPE.b1, E], [l1, SLOPE.b1, E], [h0, SLOPE.b1 - 0.1, TOP], [h1, SLOPE.b1 - 0.1, TOP])); rows.push(quad.map(([a, b, y]): P3 => [a, b + 0.01, y + 0.01])); };
  front(T.a0, T.a0 + 0.05, T.a0, p1 - hi); front(p1 + lo, p2 - lo, p1 + hi, p2 - hi); front(p2 + lo, p3 - lo, p2 + hi, p3 - hi); front(p3 + lo, aLow, p3 + hi, aTop);
  const steep = (b0: number, b1: number, a1: number, t0 = b0, t1 = b1): void => { const quad: P3[] = [[a1 + EAST.out, b1, E], [a1 + EAST.out, b0, E], [a1 - EAST.back, t0, TOP], [a1 - EAST.back, t1, TOP]]; parts.push(hull(SLATE, ...quad, [a1 - EAST.back, b0, E], [a1 - EAST.back, b1, E])); rows.push(quad.map(([a, b, y]): P3 => [a + 0.01, b, y + 0.01])); };
  steep(T.back, SLOPE.b0, T.a1, T.back, SLOPE.b1);
  range(6).forEach((i) => { const c = unitAt(i), e1 = R.first - R.unit * i, e0 = e1 - R.unit; steep(c + 1.1, e1, R.a1); steep(i === 5 ? R.b0 : e0, c - 1.1, R.a1); });
  const west: P3[] = [[R.a0 - 0.15, R.b0, 8.3], [R.a0 - 0.15, T.back, 8.3], [455, T.back, 11.7], [455, R.b0, 11.7]], lift = ([a, b, y]: P3): P3 => [a - 0.01, b, y + 0.012];
  parts.push(hull(SLATE, ...west, [455, R.b0, 8.0], [455, T.back, 8.0], [R.a0 - 0.02, R.b0, 8.0], [R.a0 - 0.02, T.back, 8.0]));
  const pane = (b: number, u: number, g: number, t: number): P3[] => [[u, b - 0.28 - g], [u, b + 0.28 + g], [u + 0.16, b + 0.28 + g], [u + 0.16, b - 0.28 - g]].map(([v, q], k): P3 => { const w = v! + (k < 2 ? -g : g) / 4; return [R.a0 - 0.15 + 2.55 * w, q!, 8.3 + 3.4 * w + t]; });
  const box = (a0: number, b0: number, a1: number, b1: number, y: number, c: string): RoofPart[] => [slab(a0, b0, a1, b1, TOP - 0.4, y, c), slab(a0 - 0.12, b0 - 0.12, a1 + 0.12, b1 + 0.12, y, y + 0.14, '#4b5055')], rim = (a0: number, b0: number, a1: number, b1: number): RoofPart => slab(a0, b0, a1, b1, TOP - 0.1, TOP + 0.32, '#a9a9a3');
  return [
    ...parts, slates(rows.filter((q) => q[1]![0] - q[0]![0] > 0.2 || q[0]![0] === q[1]![0]), 0.34, LINE), slates([west.map(lift)], 0.34, LINE), ...range(11).flatMap((i) => { const b = -8.3 - i * 1.95, u = i % 3 === 1 ? 0.62 : 0.4; return [hull('#a5a8a7', ...pane(b, u, 0.07, 0.1), ...pane(b, u, 0.07, -0.05)), hull(GLASS, ...pane(b, u, 0, 0.12), ...pane(b, u, 0, 0))]; }),
    slab(T.a0 + 0.01, T.back, aTop, SLOPE.b1 - 0.1, E - 0.05, TOP - 0.1, SLATE), slab(455, R.b0 + 0.01, R.a1 - EAST.back, T.back, E - 0.05, TOP - 0.1, SLATE),
    slab(T.a0 + 0.2, T.back + 0.2, 455.9, SLOPE.b1 - 0.3, TOP - 0.1, TOP, '#8f6338'), slab(456.1, T.back + 0.2, 461.2, SLOPE.b1 - 0.3, TOP - 0.1, TOP - 0.02, '#8b8a85'), slab(461.4, T.back + 0.2, aTop - 0.2, SLOPE.b1 - 0.3, TOP - 0.1, TOP, '#5c6064'), slab(455.2, R.b0 + 0.2, R.a1 - 1.2, T.back - 0.2, TOP - 0.1, TOP - 0.02, '#908e88'),
    rim(T.a0 - 0.03, SLOPE.b1 - 0.3, aTop, SLOPE.b1 - 0.05), rim(aTop - 0.22, T.back, aTop + 0.02, SLOPE.b1 - 0.05), rim(T.a0 - 0.12, T.back, T.a0 + 0.2, SLOPE.b1 - 0.05), rim(T.a0, T.back - 0.05, aTop, T.back + 0.2), rim(455.9, T.back, 456.1, SLOPE.b1 - 0.1), rim(461.2, T.back, 461.4, SLOPE.b1 - 0.1), rim(R.a1 - 1.22, R.b0, R.a1 - 0.98, T.back), rim(455, R.b0, 455.22, T.back), rim(455, R.b0 - 0.1, R.a1 - 1, R.b0 + 0.2), ...range(5).map((i) => rim(455.1, R.first - R.unit * (i + 1) - 0.1, R.a1 - 1.1, R.first - R.unit * (i + 1) + 0.1)),
    ...box(454.3, T.back + 0.4, 457.6, T.back + 3.0, 13.3, WHITE), ...box(459.8, T.back + 0.4, 462.8, T.back + 3.2, 13.3, WHITE), ...box(456.4, -12.3, 463.4, -10.2, 13.6, WHITE), ...box(456.4, -21.4, 463.4, -18.8, 13.1, WHITE), ...box(456.4, -28.7, 463.4, -26.9, 12.8, WHITE), ...box(457.2, -15.9, 461.2, -14.1, 12.7, '#8d9296'),
    ...coat(K.west(T.a0, T.back, SLOPE.b1 + 0.1).F, [0, SLOPE.b1 + 0.1 - T.back, E - 0.05, TOP], [], CREAM, '#a09c90', 'siding', 0.09), ...coat(K.back(R.a0, R.a1 - EAST.back, R.b0).F, [0, R.a1 - EAST.back - 455, E - 0.05, TOP + 0.25], [], CREAM, '#a09c90', 'siding', 0.09), ...K.back(R.a0, R.a1, R.b0).F.length > 0 ? [hull(CREAM, [R.a1 + EAST.out, R.b0 - 0.04, E], [R.a1 - EAST.back, R.b0 - 0.04, TOP], [R.a1 - EAST.back - 0.1, R.b0 - 0.04, E], [R.a1 + EAST.out, R.b0 + 0.04, E], [R.a1 - EAST.back, R.b0 + 0.04, TOP], [R.a1 - EAST.back - 0.1, R.b0 + 0.04, E]), hull(CREAM, [R.a0 - 0.15, R.b0 - 0.05, 8.25], [455.05, R.b0 - 0.05, 11.65], [455.05, R.b0 - 0.05, 7.95], [R.a0 - 0.1, R.b0 - 0.05, 7.95], [R.a0 - 0.15, R.b0 + 0.05, 8.25], [455.05, R.b0 + 0.05, 11.65], [455.05, R.b0 + 0.05, 7.95], [R.a0 - 0.1, R.b0 + 0.05, 7.95])] : [],
  ];
};
const cornice = (a: number, b0: number, b1: number): RoofPart[] => { const F = K.east(a, b0, b1).F, L = F.length, n = Math.round(L / 0.3); return [F.slab(0, L, 0, 0.12, 7.45, 0.2, WHITE), F.slab(-0.05, L + 0.05, 0, 0.42, 7.78, 0.25, WHITE), ...nearOnly(range(n).map((i) => F.slab((i + 0.3) * (L / n), (i + 0.7) * (L / n), 0, 0.28, 7.62, 0.16, WHITE)))]; };
const mccaul = (): RoofPart[] => {
  const C = K.east(T.a1, T.back, T.front), M = K.east(R.a1 + 0.06, R.b0, T.back), DOORS = [-8.2, -11.9, -17.4, -21.2, -22.9, -28.6], parts: RoofPart[] = [];
  for (const b of [2.5, -0.2, -2.9, -5.4]) {
    parts.push(...light(C, b, 0.75, 2.6, 4.7, 1, 0.5), ...light(C, b, 0.75, 5.5, 7.1, 1, 0.5), ...light(C, b, 0.8, 0.7, 1.35, 2));
    const a = T.a1 - 0.02, D = K.east(a, b - 0.5, b + 0.5), back = T.a1 - 1.1; parts.push(hull(SLATE, ...[a - 0.02, back].flatMap((q): P3[] => [[q, b - 0.45, 8.6], [q, b + 0.45, 8.6], [q, b - 0.45, 10.15], [q, b + 0.45, 10.15]])), D.F.slab(0.04, 0.96, -0.06, 0.02, 8.75, 1.4, WHITE), panes(D.F, [[0.5, 0.6, 8.9, 9.45], [0.5, 0.6, 9.5, 10.05]], WHITE, GLASS, [1], 0.05), hull(WHITE, [a + 0.03, b - 0.52, 10.1], [a + 0.03, b + 0.52, 10.1], [a + 0.03, b, 10.62], [a - 0.05, b - 0.52, 10.1], [a - 0.05, b + 0.52, 10.1], [a - 0.05, b, 10.62]), ...([-1, 1] as const).map((j) => hull(SLATE, ...[a + 0.16, back].flatMap((q): P3[] => [[q, b, 10.78], [q, b + j * 0.68, 10.1], [q, b, 10.64], [q, b + j * 0.68, 9.99]]))));
  }
  parts.push(...cornice(T.a1, T.back, T.front), ...cornice(R.a1, R.b0, T.back), bar(C.F, 0, C.F.length, 1.8, 1.98, 0.06, STONE), ...nearOnly(range(12).map((i) => bar(C.F, 0, i % 2 ? 0.34 : 0.5, 0.05 + i * 0.6, 0.6 + i * 0.6, 0.05, FIELD))));
  range(6).forEach((i) => {
    const c = unitAt(i), a = R.a1 - EAST.back, S = K.east(a, c - 1.1, c + 1.1), lip = R.a1 + 0.12, post = (b: number): RoofPart => slab(lip - 0.1, b - 0.05, lip, b + 0.05, E, 9.75, WHITE);
    for (const b of [c - 0.9, c + 0.9]) { parts.push(...light(M, b, 0.75, 2.75, 4.35, 1, 0.5), ...light(M, b, 0.75, 5.4, 6.95, 1, 0.5)); if (DOORS.every((d) => Math.abs(d - b) > 1.05)) parts.push(...light(M, b, 0.75, 0.45, 1.25, 1, 0.5)); }
    parts.push(slab(a, c - 1.1, lip, c + 1.1, E - 0.05, E + 0.05, '#8d8d88'), S.F.slab(0, 2.2, -0.05, 0.03, E, 1.9, CREAM), panes(S.F, [[1.1, 0.8, E + 0.08, 9.7]], WHITE, GLASS, [1], 0.06), post(c - 1.0), post(c + 1.0), ...K.fence([[lip - 0.05, c + 1.05, E + 0.03], [lip - 0.05, c - 1.05, E + 0.03]], 0.88, WHITE, { pitch: 0.13, width: 0.035, thick: 0.03, rail: 0.06 }), ...[c - 1.1, c + 1.1].map((b) => hull(CREAM, ...[b - 0.04, b + 0.04].flatMap((q): P3[] => [[a, q, E], [R.a1 + 0.3, q, E], [a, q, 10.0], [R.a1 - 0.35, q, 9.75]]))),
      hull(WHITE, ...[lip, lip - 0.12].flatMap((q): P3[] => [[q, c - 1.25, 9.72], [q, c + 1.25, 9.72], [q, c, 10.92]])), slab(a - 0.4, c - 1.2, lip - 0.1, c + 1.2, 9.7, 9.76, WHITE), ...([-1, 1] as const).map((j) => hull(SLATE, ...[lip + 0.18, a - 0.9].flatMap((q): P3[] => [[q, c, 11.1], [q, c + j * 1.45, 9.74], [q, c, 10.94], [q, c + j * 1.45, 9.62]]))), ...nearOnly(painted(K.east(lip, c - 1.25, c + 1.25).F, range(3).flatMap((r) => range(5 - r * 2).map((k): Pt[] => { const s = 1.25 + (k - (4 - r * 2) / 2) * 0.36, y = 9.88 + r * 0.27; return [[s - 0.15, y + 0.16], [s, y], [s + 0.15, y + 0.16], [s + 0.12, y + 0.18], [s, y + 0.05], [s - 0.12, y + 0.18]]; })), '#96968f', 0.012)));
  });
  for (const b of DOORS) { const s = M.s(b), F = M.F; parts.push(F.solid(archOutline(s, 0.1, 0.92, 2.0, 0.46, 6), -0.05, 0.05, b < -22 ? '#5a3626' : '#23272b'), ...ringStones(F, s, 0.92, 2.0, STONE, { deep: 0.26, out: 0.11, k: 7 }), ...[-0.72, 0.46].map((u) => F.slab(s + u, s + u + 0.26, 0, 0.11, 0, 2.0, STONE)), F.slab(s - 0.72, s + 0.72, 0, 0.5, 0, 0.12, '#8f8b82'), ...nearOnly([bar(F, s - 0.02, s + 0.02, 1.1, 1.25, 0.1, '#b3a878')])); }
  for (const b of [-6.75, -10.4, -14.55, -19.6, -25.3, -29.35]) parts.push(M.F.slab(M.s(b) - 0.05, M.s(b) + 0.05, 0, 0.12, 0.3, 7.2, WHITE));
  return parts;
};
const ends = (): RoofPart[] => {
  const N = K.back(R.a0, R.a1, R.b0), W = K.west(T.a0, T.back, T.front), V = K.west(R.a0, R.b0, T.back), n = N.F, s = N.s(456.6), L = V.F.length, holes: Light[] = range(6).flatMap((i) => [[V.s(unitAt(i)) - 0.8, 0.8, 5.0, 6.3], [V.s(unitAt(i)) + 0.8, 0.8, 5.0, 6.3]] as Light[]);
  return [
    ...light(N, 464.1, 0.75, 2.8, 4.5, 1, 0.5), ...light(N, 462.1, 0.75, 2.8, 4.5, 1, 0.5), bar(n, 0, s, 0, 0.3, 0.08, STONE), ...coat(n, [s, n.length, 2.2, E], [], CREAM, '#a09c90', 'siding', 0.08), bar(n, s + 0.15, n.length - 0.05, 0, 2.2, 0.05, '#23262a'), ...[s + 0.1, n.length - 0.1].map((u) => bar(n, u - 0.08, u + 0.08, 0, 2.25, 0.1, WHITE)),
    ...coat(V.F, [0, L, 2.5, 8.05], [], CREAM, '#a09c90', 'siding', 0.08), panes(V.F, holes, WHITE, GLASS, [1], 0.12), ...range(6).flatMap((i) => { const c = V.s(unitAt(i)); return [bar(V.F, c - 1.45, c + 1.45, 0.02, 2.3, 0.07, '#30343a'), ...nearOnly(range(3).map((k) => bar(V.F, c - 1.45, c + 1.45, 0.55 + k * 0.55, 0.59 + k * 0.55, 0.085, '#4a4f55')))]; }),
    ...light(W, 1.5, 0.75, 5.4, 6.9, 1, 0.5), ...light(W, -3.5, 0.75, 5.4, 6.9, 1, 0.5),
  ];
};
const yard = (): RoofPart[] => [
  slab(T.a0 - 0.05, T.front, 467.6, 9.2, 0, 0.13, '#86695c'), ...K.fence([[463.2, 9.25, 0.05], [467.7, 9.25, 0.05], [467.7, 0.5, 0.05]], 0.95, IRON, { pitch: 0.15 }), ...K.fence([[467.4, R.first - 9.5, 0.02], [467.4, R.first - 18.5, 0.02]], 0.85, IRON, { pitch: 0.15 }), ...[[463.0, '#2f4a38'], [463.75, '#30353c'], [464.5, '#33476b']].flatMap(([a, c]) => dustbin(K, a as number, 5.25, c as string)), ...shrub(K, 453.0, 5.3, 0.35, 0.6, 4), ...shrub(K, 458.6, 5.3, 0.35, 0.55, 6),
];

export default {
  osm: CORNER.osm, name: '1 Baldwin Street',
  style: 'blank', wall: BRICK, roof: SLATE, trim: WHITE, glass: GLASS, surface: 'brick', mortar: SEAM,
  doors: [{ wall: K.ab(455.45, T.recess), width: 0.9, height: 3.3, shape: 'rect' }, { wall: K.ab(460.45, T.recess), width: 0.9, height: 3.3, shape: 'rect' }, { wall: K.ab(461.75, T.front), width: 0.9, height: 2.2, shape: 'rect' }, ...[-8.2, -11.9, -17.4, -21.2, -22.9, -28.6].map((b) => ({ wall: K.ab(R.a1, b), width: 0.9, height: 2.4, shape: 'rect' as const }))],
  roofParts: [...baldwin(), ...gables(), ...roofs(), ...mccaul(), ...ends(), ...yard(), ...K.joinery()],
} satisfies BuildingProfile;
