import type { CrystalPoint } from '../appearance/parts/crystal.ts';
import type { BuildingProfile, LocalXZ, RoofPart } from '../appearance/profile.ts';
import { nearOnly } from './kit/near-only.ts';
import { ab, ANNEX, ARC, arc, DECK, FREIGHT, G, HEAD, LANDING, LEDGE, NECK, PENT, PENT_ROOF, RAMP, RIM, ROOF, ROUND, SET, STAIR, STONE, STRING, TALL, TALL_ROOF, TOWER, wall, type AB } from './kit/pratt-plan.ts';
import { circle, loft, squareWindow, type Face } from './kit/stonework.ts';

const BUFF = '#a28f7e', BUFF_JOINT = '#b7a898', BROWN = '#86694f', BROWN_JOINT = '#b3a184';
const LIME = '#c6bba8', LIME_JOINT = '#aca190', PLINTH = '#b9ab97', CONCRETE = '#a6a196', CREAM = '#cbb9a0';
const METAL = '#dcdedc', SEAM = '#c3c7c6', COPING = '#e4e4e0', WHITE = '#e6e8e6';
const TEAL = '#2b4a4a', FASCIA = '#22504d', TEAL_PANE = '#7fa39d', BRONZE = '#4a4640', GLASS = '#3f4e5a', SKY = '#2f3a46';
const COPPER = '#7b5040', RIBS = '#54453c', STEEL = '#48433d', STEEL_LINE = '#2f2b27', RUST = '#6b4636', GUARD = '#6f7d86', SILVER = '#b4b8ba', LAGGED = '#c4bfb0', LOUVRE = '#6a4c3e';
const DARK = '#2a2c2e', ROOFING = '#62676b', PENT_TOP = '#a9aba2', PAVER = '#b7a284', PLANT = '#cfd1cc', PIPE = '#a9aeb0', GRAVEL = '#a58d6f';

type Pt = readonly [s: number, y: number];
const range = (n: number): number[] => Array.from({ length: n }, (_, i) => i);
const box = (s: number, w: number, y0: number, y1: number): Pt[] => [[s - w / 2, y0], [s + w / 2, y0], [s + w / 2, y1], [s - w / 2, y1]];
const bar = (F: Face, s0: number, s1: number, y0: number, y1: number, out: number, colour: string, from = -0.1): RoofPart => F.solid([[s0, y0], [s1, y0], [s1, y1], [s0, y1]], from, out, colour);
const slab = (a0: number, b0: number, a1: number, b1: number, y0: number, y1: number, colour: string): RoofPart =>
  ({ type: 'block', outline: [ab(a0, b0), ab(a1, b0), ab(a1, b1), ab(a0, b1)], y: y0, height: y1 - y0, colour });
const p3 = (a: number, b: number, y: number): CrystalPoint => { const [x, z] = ab(a, b); return [x, y, z]; };
const lines = (F: Face, s0: number, s1: number, y0: number, y1: number, t: number, dir: 'courses' | 'ribs', pitch: number, width: number, colour: string, start = 0): RoofPart =>
  ({ type: 'scoreLines', faces: [[F.at3(s0, t, y0), F.at3(s1, t, y0), F.at3(s1, t, y1), F.at3(s0, t, y1)]], dir, pitch, width, colour, start, out: 0.012 });
const pipe = (p: CrystalPoint, q: CrystalPoint, r: number, colour: string, n = 8): RoofPart => {
  const d = [q[0] - p[0], q[1] - p[1], q[2] - p[2]] as const, l = Math.hypot(...d), [x, y, z] = [d[0] / l, d[1] / l, d[2] / l];
  const h = Math.hypot(x, z), u = h > 0.01 ? [z / h, 0, -x / h] as const : [1, 0, 0] as const, v = [y * u[2] - z * u[1], z * u[0] - x * u[2], x * u[1] - y * u[0]] as const;
  return { type: 'crystal', colour, corners: [p, q].flatMap((c) => range(n).map((i): CrystalPoint => { const t = (2 * Math.PI * (i + 0.5)) / n, k = r * Math.cos(t), m = r * Math.sin(t); return [c[0] + k * u[0] + m * v[0], c[1] + k * u[1] + m * v[1], c[2] + k * u[2] + m * v[2]]; })) };
};
const run = (points: readonly CrystalPoint[], r: number, colour: string, n = 8): RoofPart[] => points.slice(1).map((q, i) => pipe(points[i]!, q, r, colour, n));

interface Side { low: Face; up: Face; at(q: number): number; low0: number; ends: readonly [number, number] }
const side = (left: AB, right: AB, ends: readonly [number, number], inside: AB = [-10, 0]): Side => {
  const k = left[1] === right[1] ? 0 : 1, l = Math.hypot(right[0] - left[0], right[1] - left[1]), u = [(right[0] - left[0]) / l, (right[1] - left[1]) / l] as const, n = [-u[1], u[0]] as const;
  const sign = (inside[0] - left[0]) * n[0] + (inside[1] - left[1]) * n[1] > 0 ? 1 : -1;
  const shift = (p: AB, e: number): AB => [p[0] + sign * n[0] * SET + u[0] * SET * e, p[1] + sign * n[1] * SET + u[1] * SET * e];
  const up = wall(shift(left, ends[0]), shift(right, -ends[1]), inside), start = shift(left, ends[0])[k]!;
  return { low: wall(left, right, inside), up, ends, at: (q) => Math.abs(q - start), low0: SET * ends[0] };
};
const EAST_IN: AB = [10, 0], NW_ = side([G.notch[0], G.north], [G.west, G.north], [1, 1]), NOTCH_W = side([G.notch[0], G.notch[2]], [G.notch[0], G.north], [-1, 1]), NOTCH_S = side([G.notch[1], G.notch[2]], [G.notch[0], G.notch[2]], [-1, -1]), NOTCH_E = side([G.notch[1], G.street], [G.notch[1], G.notch[2]], [1, -1], EAST_IN);
const N = side([G.door[0], G.street], [G.notch[1], G.street], [1, 1], EAST_IN), DOOR_W = side([G.door[0], G.door[2]], [G.door[0], G.street], [-1, 1], EAST_IN), DOOR_S = side([G.door[1], G.door[2]], [G.door[0], G.door[2]], [-1, -1], EAST_IN), DOOR_E = side([G.door[1], G.end], [G.door[1], G.door[2]], [1, -1], [25, 0]);
const E: Side = { ...side([G.east, G.front], [G.east, G.end], [1, 1], EAST_IN), up: wall([G.east - SET, G.front - SET], [G.east - SET, ARC[0]![1]], EAST_IN) }, SE = side([NECK.a1, G.front], [G.east, G.front], [-1, 1], EAST_IN), SM = side([G.inner, G.front], [NECK.a0, G.front], [1, -1], EAST_IN), INNER = side([G.inner, G.court], [G.inner, G.front], [-1, 1], [16, 5]), COURT = side([G.back, G.court], [G.inner, G.court], [-1, -1]), BACK = side([G.back, G.seam], [G.back, G.court], [0, -1]);
const YARD = side([G.yard, G.step], [G.yard, G.south], [1, 1]), YARD_N = side([G.west, G.north], [G.west, G.step], [1, 0]);
const END = side([G.east, G.end], [G.door[1], G.end], [1, 1], [25, 0]);
const CURVE = ARC.slice(1).map((q, i) => wall(ARC[i]!, q, [10, 0]));

const courses = (F: Face, s0: number, s1: number, y0: number, y1: number, t: number): RoofPart => lines(F, s0, s1, y0, y1, t, 'courses', 0.075, 0.013, BROWN_JOINT);
const skirt = ({ low, ends }: Side, gap = 0.95, s0 = 0, s1 = low.length): RoofPart[] => {
  const m0 = s0 === 0 ? SET * ends[0] : 0, m1 = s1 === low.length ? SET * ends[1] : 0, y0 = LEDGE - 0.02, n = Math.max(1, Math.round((s1 - s0) / gap));
  const i0 = s0 + Math.max(0.03, m0), i1 = s1 - Math.max(0.03, m1), out = 0.02;
  const on = (s: number, f: number, t: number): CrystalPoint => low.at3(s, out + t - (SET + out) * f, y0 + (HEAD - y0) * f + t * 0.5), at = (i: number): number => i0 + ((i1 - i0) * i) / n;
  const rib = (p: number, q: number): RoofPart => ({ type: 'crystal', colour: COPPER, corners: [-0.025, 0.025].flatMap((d) => [on(p + d, 0, -0.02), on(q + d, 1, -0.02), on(p + d, 0, 0.06), on(q + d, 1, 0.06)]) });
  return [
    { type: 'crystal', colour: RIBS, glass: SKY, corners: [on(s0 + 0.01, 0, 0), on(s1 - 0.01, 0, 0), on(s0 + m0, 1, 0), on(s1 - m1, 1, 0), low.at3(s0 + 0.01, -SET - 0.1, y0), low.at3(s1 - 0.01, -SET - 0.1, y0)],
      bands: range(n).map((i) => ({ from: on(at(i + 0.5), 0.06, 0), to: on(at(i + 0.5), 0.95, 0), width: (i1 - i0) / n - 0.05 })) },
    ...nearOnly([bar(low, s0 - (s0 === 0 && ends[0] > 0 ? 0.06 : 0), s1 + (s1 === low.length && ends[1] > 0 ? 0.06 : 0), y0 - 0.07, y0 + 0.03, 0.06, COPPER), ...range(n + 1).map((i) => rib(at(i), at(i))), ...(m0 > 0 ? [rib(s0 + 0.02, s0 + m0)] : []), ...(m1 > 0 ? [rib(s1 - 0.02, s1 - m1)] : [])]),
  ];
};
const upper = ({ up }: Side, joints: readonly number[] = [], s0 = 0, s1 = up.length, stone = true): RoofPart[] => [
  ...(stone ? [bar(up, s0 - 0.03, s1 + 0.03, STONE + 0.14, ROOF, 0.055, LIME), ...nearOnly([bar(up, s0 - 0.05, s1 + 0.05, STONE, STONE + 0.14, 0.08, LIME)]), lines(up, s0, s1, STONE + 0.16, ROOF, 0.055, 'courses', 0.42, 0.018, LIME_JOINT)] : []),
  courses(up, s0, s1, HEAD, STRING, 0.05), ...nearOnly([bar(up, s0, s1, HEAD - 0.06, STRING, 0.05, BROWN), bar(up, s0 - 0.03, s1 + 0.03, STRING, STRING + 0.13, 0.07, LIME), bar(up, s0, s1, HEAD - 0.02, HEAD + 0.05, 0.06, COPPER), ...joints.map((s) => bar(up, s - 0.055, s + 0.055, STRING + 0.13, STONE, 0.05, LIME))]),
];
const foot = ({ low, ends }: Side, s0 = 0, s1 = low.length, colour = PLINTH): RoofPart[] => {
  const e0 = s0 === 0 && ends[0] > 0 ? 1 : 0, e1 = s1 === low.length && ends[1] > 0 ? 1 : 0;
  return [...nearOnly([bar(low, s0 - 0.03 * e0, s1 + 0.03 * e1, 0, 0.86, 0.03, colour)]), bar(low, s0 - 0.06 * e0, s1 + 0.06 * e1, 0.86, 1.5, 0.06, LIME), ...nearOnly([bar(low, s0 - 0.09 * e0, s1 + 0.09 * e1, 1.4, 1.5, 0.09, LIME)])];
};
const slits = ({ low, at, low0 }: Side, ...places: readonly number[]): RoofPart[] => places.flatMap((q) => [-1, 0, 1].flatMap((k) => {
  const s = at(q) + low0 + k;
  return [squareWindow(low, s, 2.93, 0.4, 1.14, 1, 1, BRONZE, GLASS, { out: 0.05, bar: 0.05 }), ...nearOnly([bar(low, s - 0.22, s + 0.22, 2.42, 2.95, 0.05, LIME), bar(low, s - 0.22, s + 0.22, 4.05, 4.42, 0.04, LIME)])];
}));
const cellar = (F: Face, s0: number, s1: number, n: number): RoofPart[] => [
  squareWindow(F, (s0 + s1) / 2, 0.26, s1 - s0, 0.62, n, 1, BRONZE, GLASS, { out: 0.05, bar: 0.07 }),
  ...nearOnly([bar(F, s0 - 0.05, s1 + 0.05, 0.16, 0.27, 0.12, CONCRETE), bar(F, s0, s1, 0.82, 0.88, 0.1, RUST)]),
];

const FLOORS = [6.63, 10.8] as const, TALLNESS = 1.97, WIDE = 14.65;
const pair = (F: Face, s: number, y: number, w = 1, gap = 0.48): RoofPart[] => [
  ...[-1, 1].map((k) => squareWindow(F, s + (k * (w + gap)) / 2, y, w, TALLNESS, 1, 1, TEAL, GLASS, { out: 0.03, bar: 0.13 })),
  bar(F, s - gap / 2, s + gap / 2, y, y + TALLNESS, 0.05, LIME),
  ...nearOnly([
    bar(F, s - w - gap / 2 - 0.16, s + w + gap / 2 + 0.16, y + TALLNESS, y + TALLNESS + 0.3, 0.05, LIME), bar(F, s - w - gap / 2 - 0.1, s + w + gap / 2 + 0.1, y - 0.14, y, 0.11, LIME),
    ...[-1, 1].flatMap((k) => [-1, 1].map((m) => { const c = s + (k * (w + gap)) / 2 + m * (w / 2 - 0.035); return bar(F, c - 0.035, c + 0.035, y, y + TALLNESS, 0.1, TEAL); })),
    ...[-1, 1].map((k) => bar(F, s + (k * (w + gap)) / 2 - w / 2, s + (k * (w + gap)) / 2 + w / 2, y + TALLNESS - 0.07, y + TALLNESS, 0.1, TEAL)),
  ]),
];
const wide = (F: Face, s: number, w = 3.3, n = 5, solid: readonly number[] = [], y = WIDE, h = 1.97): RoofPart[] => {
  const p = w / n;
  return [
    squareWindow(F, s, y, w, h, n, 1, TEAL, GLASS, { out: 0.05, bar: 0.1 }), ...nearOnly(range(n + 1).map((i) => { const u = s - w / 2 + i * p, d = i === 0 ? 0.035 : i === n ? -0.035 : 0; return bar(F, u + d - 0.035, u + d + 0.035, y, y + h, 0.13, TEAL); })),
    ...nearOnly([bar(F, s - w / 2, s + w / 2, y + h - 0.08, y + h, 0.13, TEAL), bar(F, s - w / 2 - 0.08, s + w / 2 + 0.08, y - 0.13, y, 0.15, LIME), ...solid.map((i) => bar(F, s - w / 2 + i * p + 0.04, s - w / 2 + (i + 1) * p - 0.04, y + 0.05, y + h - 0.05, 0.115, TEAL_PANE))]),
  ];
};
const bays = (S: Side, places: readonly number[], n = 5, solid: readonly number[] = []): RoofPart[] => places.flatMap((q) => [...FLOORS.flatMap((y) => pair(S.up, S.at(q), y)), ...wide(S.up, S.at(q), 3.3, n, solid)]);
const lamp = (F: Face, s: number, y = 5.35): RoofPart[] => nearOnly([F.solid([[s - 0.26, y - 0.1], [s + 0.26, y - 0.1], [s + 0.26, y + 0.16], [s - 0.26, y + 0.16]], 0, 0.36, BRONZE), bar(F, s - 0.2, s + 0.2, y - 0.13, y - 0.1, 0.32, '#d8d4c4', 0.06)]);
const LANE_BAYS = [-7.9, -17.4, -22.1] as const, STREET_BAYS = [1.45, 6.15, 10.85, 15.55] as const, EAST_BAYS = [9.8, 4.65, -0.4] as const;

const west = (): RoofPart[] => {
  const S = NW_;
  return [
    ...foot(S), ...skirt(S), ...slits(S, -7.9, -12.6, -17.4, -22.1), ...upper(S, [-10.2, -19.85].map(S.at)), ...bays(S, LANE_BAYS), ...wide(S.up, S.at(-12.6)), ...lamp(S.up, S.at(-15.3)),
    ...foot(NOTCH_W), ...skirt(NOTCH_W), ...upper(NOTCH_W), ...bays(NOTCH_W, [-11.4]), ...cellar(NOTCH_W.low, 1.1, 4.1, 3), ...cellar(NOTCH_W.low, 4.5, 7.4, 3),
    ...nearOnly([bar(NOTCH_W.low, 3.4, 3.7, 1.7, 2.3, 0.2, PLANT), bar(NOTCH_W.low, 3.5, 3.58, 0, 1.7, 0.1, DARK)]),
    ...foot(NOTCH_S), ...skirt(NOTCH_S), ...upper(NOTCH_S), ...bays(NOTCH_S, [-2.9]), bar(NOTCH_S.low, 0.35, 3.45, 1.55, 4.2, 0.05, STEEL_LINE), lines(NOTCH_S.low, 0.4, 3.4, 1.6, 4.15, 0.05, 'courses', 0.17, 0.09, LOUVRE),
    ...foot(NOTCH_E), ...skirt(NOTCH_E), ...upper(NOTCH_E),
  ];
};
const street = (): RoofPart[] => {
  const S = N, F = DOOR_S.low, m = F.length / 2, U = DOOR_S.up, y1 = 3.15;
  return [
    ...foot(S), ...skirt(S), ...slits(S, ...STREET_BAYS), ...upper(S, [3.8, 8.5, 13.2].map(S.at)), ...bays(S, STREET_BAYS),
    ...foot(DOOR_W), ...skirt(DOOR_W), ...upper(DOOR_W), ...foot(DOOR_E), ...skirt(DOOR_E), ...upper(DOOR_E), ...foot(END), ...skirt(END, 0.95),
    bar(F, 0, F.length, y1, LEDGE - 0.05, 0.02, LIME), bar(F, 0, 0.6, 0, y1, 0.02, LIME), bar(F, F.length - 0.6, F.length, 0, y1, 0.02, LIME), ...skirt(DOOR_S),
    squareWindow(F, m, 0.04, 3.1, y1, 4, 1, TEAL, GLASS, { out: 0.08, bar: 0.12 }),
    ...nearOnly([...[-0.78, 0.78].flatMap((d) => [bar(F, m + d - 0.72, m + d + 0.72, 2.32, 2.46, 0.13, TEAL), bar(F, m + d * 0.5 - 0.37, m + d * 0.5 + 0.37, 0.04, 0.34, 0.13, DARK), bar(F, m + d * 0.5 - 0.37, m + d * 0.5 + 0.37, 1.0, 1.08, 0.17, SILVER)]), bar(F, m - 0.05, m + 0.05, 0.04, 2.32, 0.13, DARK), ...[-0.78, 0.78].map((d) => bar(F, m + d - 0.05, m + d + 0.05, 0.04, y1, 0.13, TEAL))]),
    ...upper(DOOR_S), bar(U, 0, U.length, STRING + 0.13, STONE, 0.05, LIME), ...FLOORS.flatMap((y) => wide(U, U.length / 2, 2.5, 3, [], y)), ...wide(U, U.length / 2, 2.5, 3),
  ];
};

const east = (): RoofPart[] => {
  const S = E, low = (b: number): number => G.front - b, R = CURVE;
  const face = (d: number, r: number, y: number): CrystalPoint => { const [a, b] = arc(d, r); return p3(a, b, y); };
  const light = (d0: number, d1: number, y: number, h: number): RoofPart => ({
    type: 'crystal', colour: TEAL, glass: GLASS, corners: [y, y + h].flatMap((v) => [face(d0, 3.9, v), face(d1, 3.9, v), face(d0, 4.09, v), face(d1, 4.09, v)]),
    bands: [{ from: face((d0 + d1) / 2, 4.09 * Math.cos(((d1 - d0) * Math.PI) / 360), y + 0.07), to: face((d0 + d1) / 2, 4.09 * Math.cos(((d1 - d0) * Math.PI) / 360), y + h - 0.07), width: 0.72 }],
  });
  const ring = (d0: number, d1: number, y0: number, y1: number, r: number, colour: string, n: number): RoofPart[] => range(n).map((i) => { const u = d0 + ((d1 - d0) * i) / n, v = d0 + ((d1 - d0) * (i + 1)) / n; return { type: 'crystal', colour, corners: [y0, y1].flatMap((y) => [face(u, 3.85, y), face(v, 3.85, y), face(u, r, y), face(v, r, y)]) }; });
  return [
    ...foot(S), ...skirt(S), ...slits(S, ...EAST_BAYS), ...bays(S, EAST_BAYS, 4), ...upper(S, [7.25, 2.15, -2.95].map(S.at)),
    ...([[11.6, 7.45, 5], [6.95, 1.95, 6], [1.55, -2.75, 5], [-3.15, -5.3, 3]] as const).flatMap(([b0, b1, n]) => cellar(S.low, low(b0), low(b1), n)),
    ...R.flatMap((C): RoofPart[] => { const L = C.length; return [bar(C, 0, L, HEAD - 0.06, STRING, 0.05, BROWN), bar(C, 0, L, STONE + 0.1, ROOF, 0.055, LIME), courses(C, 0, L, HEAD, STRING, 0.05), lines(C, 0, L, STONE + 0.16, ROOF, 0.055, 'courses', 0.42, 0.018, LIME_JOINT)]; }),
    ...nearOnly([...ring(0, 90, STRING, STRING + 0.13, 4.13, LIME, 9), ...ring(0, 90, STONE, STONE + 0.14, 4.14, LIME, 9)]), ...upper(END, [], END.at(ROUND.a)),
    { type: 'crystal', colour: ROOFING, corners: [LEDGE - 0.05, HEAD - 0.07].flatMap((y) => [p3(G.east - SET, -3, y), p3(G.east - SET, G.end + SET, y), p3(G.door[1] + SET, G.end + SET, y), p3(G.door[1] + SET, -5, y)]) },
    ...[[WIDE, 1.97], [FLOORS[1], TALLNESS], [FLOORS[0], TALLNESS]].flatMap(([y, h]) => [...range(6).map((i) => light(8 + i * 12, 20 + i * 12, y!, h!)), ...nearOnly([...ring(6, 82, y! - 0.14, y!, 4.13, LIME, 6), ...(y === WIDE ? [] : ring(6, 82, y! + h!, y! + h! + 0.3, 4.05, LIME, 6))])]),
  ];
};

const neck = (F: Face, y0: number): RoofPart[] => {
  const m = F.length / 2, w = F.length - 0.5;
  return [
    bar(F, 0, F.length, y0, ROOF, 0.055, LIME), bar(F, 0, F.length, 17.5, ROOF, 0.1, FASCIA), lines(F, 0, F.length, STRING, 17.5, 0.055, 'courses', 0.42, 0.018, LIME_JOINT),
    ...[...FLOORS, WIDE].flatMap((y) => wide(F, m, w, 3, [], y)),
  ];
};
const south = (): RoofPart[] => {
  const E_NECK = wall([NECK.a1, TOWER.b0], [NECK.a1, G.front - SET], [19, 14]), W_NECK = wall([NECK.a0, G.front - SET], [NECK.a0, TOWER.b0], [19, 14]), m = E_NECK.length - (14 - G.front + SET);
  const T = [wall([TOWER.a0, TOWER.b1], [TOWER.a1, TOWER.b1], [19, 17]), wall([TOWER.a1, TOWER.b1], [TOWER.a1, TOWER.b0], [19, 17]), wall([TOWER.a0, TOWER.b0], [TOWER.a0, TOWER.b1], [19, 17])];
  return [
    ...foot(COURT), ...skirt(COURT), ...upper(COURT, [COURT.at(5)]), ...bays(COURT, [1.9, 8.1], 5, [2]), ...slits(COURT, 2.2, 6.9), ...nearOnly([bar(COURT.low, COURT.at(4.55) - 0.6, COURT.at(4.55), 2.45, 3.5, 0.06, LIME)]),
    ...foot(INNER), ...skirt(INNER), ...upper(INNER), ...bays(INNER, [10.1], 5),
    ...foot(SM), ...skirt(SM), ...upper(SM), ...bays(SM, [14.8], 5, [2]), ...slits(SM, 14.8),
    ...foot(SE), ...skirt(SE), ...upper(SE), ...bays(SE, [23.9], 5, [2]), ...slits(SE, 24.6), ...lamp(SE.up, SE.at(22)),
    ...foot(BACK), ...skirt(BACK), ...upper(BACK), ...[...FLOORS, WIDE].flatMap((y) => wide(BACK.up, 2.3, 1.2, 1, [], y)),
    ...neck(E_NECK, 3.9), ...neck(W_NECK, 0),
    ...T.map((F) => bar(F, -0.03, F.length + 0.03, 0, 0.5, 0.03, PLINTH)),
    bar(E_NECK, 0, E_NECK.length, DECK, 3.95, 0.02, LIME), squareWindow(E_NECK, m, DECK + 0.03, 1.9, 2.75, 2, 1, TEAL, GLASS, { out: 0.07, bar: 0.14 }),
    ...nearOnly([bar(E_NECK, m - 0.95, m + 0.95, DECK + 2.12, DECK + 2.24, 0.12, TEAL), bar(E_NECK, m - 0.06, m + 0.06, DECK + 0.03, DECK + 2.12, 0.12, TEAL), ...[-0.48, 0.48].flatMap((d) => [bar(E_NECK, m + d - 0.4, m + d + 0.4, DECK + 0.03, DECK + 0.3, 0.12, TEAL), bar(E_NECK, m + d - 0.36, m + d + 0.36, DECK + 1, DECK + 1.06, 0.16, SILVER)])]),
    ...nearOnly([bar(T[0]!, 0.35, 1.45, DECK + 1.0, DECK + 1.9, 0.06, '#2f6ea0'), ...range(3).map((i) => bar(T[0]!, 0.45, 1.3 - i * 0.18, DECK + 1.68 - i * 0.2, DECK + 1.76 - i * 0.2, 0.07, WHITE))]),
  ];
};
const rail = (points: readonly (readonly [number, number, number])[]): RoofPart[] => points.slice(1).flatMap((q, i) => {
  const p = points[i]!, l = Math.hypot(q[0] - p[0], q[1] - p[1]), n = Math.max(1, Math.round(l / 1.6)), mix = (f: number, y: number): CrystalPoint => p3(p[0] + (q[0] - p[0]) * f, p[1] + (q[1] - p[1]) * f, p[2] + (q[2] - p[2]) * f + y);
  return [
    pipe(mix(0, 1.05), mix(1, 1.05), 0.03, WHITE, 4),
    ...nearOnly([...range(n + (i === points.length - 2 ? 1 : 0)).map((j) => pipe(mix(j / n, -0.1), mix(j / n, 1.05), 0.03, WHITE, 5)), pipe(mix(0, 0.88), mix(1, 0.88), 0.02, WHITE, 4), pipe(mix(0, 0.12), mix(1, 0.12), 0.02, WHITE, 4), ]),
    { type: 'scoreLines', faces: [[mix(0, 0.12), mix(1, 0.12), mix(1, 0.88), mix(0, 0.88)], [mix(1, 0.12), mix(0, 0.12), mix(0, 0.88), mix(1, 0.88)]], dir: 'ribs', pitch: 0.15, width: 0.022, colour: WHITE, out: 0.005 },
  ];
});
const entrance = (): RoofPart[] => {
  const L = LANDING, R = RAMP, D = DECK, T = RAMP.turn, k = 0.09;
  const slope = (q: readonly AB[], y: readonly number[]): RoofPart => ({ type: 'crystal', colour: CONCRETE, corners: q.flatMap(([a, b], i) => [p3(a, b, 0), p3(a, b, y[i]!)]) });
  return [
    slab(NECK.a1 - 0.05, G.front - 0.05, L.a1, TOWER.b0 + 0.05, 0, D, CONCRETE), slab(TOWER.a1 - 0.05, TOWER.b0, L.a1, L.b1, 0, D, CONCRETE), slab(L.a0, TOWER.b1 - 0.05, TOWER.a1, L.b1, 0, D, CONCRETE),
    ...range(STAIR.n - 1).map((i) => slab(L.a0 - (i + 1) * STAIR.run, TOWER.b1 + 0.04, L.a0 - i * STAIR.run + 0.02, L.b1, 0, (D * (STAIR.n - 1 - i)) / STAIR.n, CONCRETE)),
    slope([[R.a0, R.b0], [R.a1, R.b0], [R.a1, L.b0], [R.a0, L.b0]], [0.01, 0.01, T, T]), slab(R.a0, L.b0 - 0.01, R.a1, L.b1, 0, T, CONCRETE), slope([[R.a0, L.b0], [L.a1, L.b0], [L.a1, L.b1], [R.a0, L.b1]], [T, D, D, T]),
    ...rail([[R.a1 - k, R.b0 + 0.2, 0.02], [R.a1 - k, L.b0, T], [R.a1 - k, L.b1 - k, T], [R.a0, L.b1 - k, T], [L.a1, L.b1 - k, D], [L.a0 + 0.1, L.b1 - k, D]]), ...rail([[R.a0 + k, R.b0 + 0.2, 0.02], [R.a0 + k, L.b0 + k, T], [L.a1 - k, L.b0 + k, D], [L.a1 - k, G.front + 0.1, D]]),
    ...rail([[L.a0 + 0.1, L.b1 - k, D], [L.a0 - STAIR.n * STAIR.run + 0.3, L.b1 - k, 0.1]]),
  ];
};

const yard = (): RoofPart[] => {
  const S = YARD, P = S.low, U = S.up, H = YARD_N, on = (b: number): number => b - G.step, { b0, b1, sill } = FREIGHT, d0 = on(b0), d1 = on(b1), m = (d0 + d1) / 2, W = 1.08;
  const duct = (b: number, t: number, y0: number, y1: number, r: number, colour: string): RoofPart[] => run([p3(G.yard + SET - t + 0.35, b, y0 - 0.15), p3(G.yard + SET - t, b, y0 + 0.25), p3(G.yard + SET - t, b, y1)], r, colour);
  return [
    ...foot(H), ...skirt(H, 0.8), ...upper(H), ...FLOORS.flatMap((y) => pair(H.up, H.at(-11.3), y)), ...wide(H.up, H.at(-12), 3.3, 4), ...lamp(H.up, H.at(-8.6)),
    ...foot(S, 0, d0, CREAM), ...foot(S, d1, P.length, CREAM), bar(P, d0, d1, 0, 0.5, 0.03, CREAM, -SET), ...skirt(S, 1.45, 0, d0), ...skirt(S, 1.45, d1), ...upper(S, [on(3.4) - SET]),
    ...FLOORS.flatMap((y) => [0.6, 6.8].flatMap((b) => pair(U, S.at(b), y))), ...pair(U, S.at(7.1), WIDE, 0.85, 0.4),
    ...cellar(P, on(-1.9), on(3.1), 6), ...cellar(P, on(3.65), on(5.1), 2), ...nearOnly([P.solid([[-0.1, 0], [P.length + 0.1, 0], [P.length + 0.1, 0.12], [-0.1, 0.12]], 0, 0.22, CONCRETE)]),
    bar(U, S.at(b0), S.at(b1), 0.5, LEDGE, 0.03, STEEL_LINE), ...[-1, 1].flatMap((k) => ([[sill + 0.03, 2.55], [2.6, LEDGE - 0.12]] as const).map(([y0, y1]) => bar(U, S.at((b0 + b1) / 2) + (k > 0 ? 0.02 : -W - 0.02), S.at((b0 + b1) / 2) + (k > 0 ? W + 0.02 : -0.02), y0, y1, 0.07, STEEL))),
    bar(P, d0 - 0.05, d1 + 0.05, sill - 0.36, sill, 0.16, CONCRETE, -SET), bar(P, d0 - 0.06, d1 + 0.06, LEDGE - 0.12, HEAD, 0.02, RUST, -SET - 0.05),
    ...nearOnly([
      ...range(5).map((i) => pipe(P.at3(d0 + 0.12 + (i * (d1 - d0 - 0.24)) / 4, 0.14, sill - 0.16), P.at3(d0 + 0.12 + (i * (d1 - d0 - 0.24)) / 4, 0.24, sill - 0.16), 0.04, DARK, 6)), ...[d0 - 0.1, d1 + 0.1].map((s) => bar(P, s - 0.09, s + 0.09, sill, 2.25, 0.05, GUARD)),
      ...[-1, 1].flatMap((k) => { const s = S.at((b0 + b1) / 2) + k * 0.2; return [bar(U, s - 0.08, s + 0.08, 1.95, 2.18, 0.1, STEEL_LINE), bar(U, s - 0.035, s + 0.035, 2.0, 2.12, 0.12, SILVER)]; }),
    ]),
    ...[[0.0, 0.03], [0.21, 0.24]].map(([a, b]) => bar(P, m - 0.42, m - 0.18, 4.75 + a!, 4.75 + b!, 1.35, RUST)), bar(P, m - 0.33, m - 0.27, 4.77, 4.97, 1.35, RUST), ...lamp(U, S.at(7.9), 5.45),
    ...nearOnly([bar(P, on(9.1), on(9.6), 2.5, 3.2, 0.03, '#e8e9ea'), bar(P, on(9.17), on(9.53), 1.95, 2.48, 0.03, '#e8e9ea'), bar(P, on(9.17), on(9.53), 1.95, 2.08, 0.035, DARK)]), lines(P, on(9.16), on(9.54), 2.56, 3.14, 0.03, 'courses', 0.085, 0.03, '#5b6066'), lines(P, on(9.2), on(9.5), 2.12, 2.42, 0.03, 'courses', 0.06, 0.02, '#5b6066'),
    ...duct(-2.35, 0.42, LEDGE + 0.05, 20.6, 0.29, SILVER), ...duct(9.75, 0.34, LEDGE + 0.35, 19.1, 0.2, SILVER), ...run([p3(-25.44, 9.75, 19), p3(-24.6, 9.75, 19.35), p3(-22.5, 9.4, 19.1), p3(-20.1, 9.2, 19.1)], 0.2, SILVER),
    ...run([p3(-24.45, -7.3, LEDGE + 0.1), p3(-24.75, -7.3, LEDGE + 0.55), p3(-24.75, -7.3, 18.7), p3(-23.4, -7.2, 19)], 0.21, LAGGED),
    ...nearOnly([...[-1.88, -1.72].flatMap((b) => run([p3(-25.2, b, HEAD), p3(-25.2, b, 18.6), p3(-23.4, b, 18.6)], 0.05, SILVER, 6)), ...[7.4, 10.4, 13.6, 16.8].flatMap((y) => [slab(-25.88, -2.7, -25.05, -1.62, y, y + 0.07, PIPE), slab(-25.7, 9.5, -25.05, 10, y, y + 0.05, PIPE)]), slab(-25.8, -2.8, -24.4, -1.9, 18.5, 18.6, PIPE), slab(-25.8, -2.8, -25.74, -1.9, 18.5, 19.4, PIPE)]),
    ...[...SOUTH_END()],
  ];
};
const SOUTH_END = (): RoofPart[] => {
  const F = wall([G.yard, G.south], [G.bay, G.south], [-23, 0]), B = wall([G.bay, G.south], [G.bay, G.seam], [-15, 5]);
  return [bar(F, 0, F.length, 0, 0.86, 0.03, CREAM), bar(F, 0, F.length, 0.86, 1.5, 0.06, LIME), bar(F, SET, F.length, STONE, ROOF, 0.055, LIME), bar(F, 0, F.length, LEDGE - 0.05, LEDGE + 0.06, 0.05, COPPER), bar(B, 0, B.length, 0, 1.6, 0.03, '#d3d2cc'), bar(B, 0, B.length, 1.6, 17.4, 0.03, STEEL_LINE), lines(B, 0.02, B.length - 0.02, 1.65, 17.35, 0.03, 'courses', 0.2, 0.11, LOUVRE)];
};
const bridge = (): RoofPart[] => {
  const { a0, a1, b0, b1, clear, sill, head, top } = ANNEX, w = G.west + SET, S = wall([a0, b1], [a1, b1], [-27, -9]), M = wall([a1, b0], [a0, b0], [-27, -9]), L = S.length;
  return [
    slab(a1 - 0.05, b0, w, b1, clear, top - 0.1, '#cbc9c3'), slab(a0, b0 - 0.05, w, b1 + 0.05, clear - 0.04, clear + 0.06, '#8d8b87'),
    ...[S, M].flatMap((F) => [bar(F, 0, L, clear, sill - 0.05, 0.03, '#cbc9c3'), bar(F, 0, L, sill - 0.05, sill + 0.02, 0.09, COPING), bar(F, 0, L, head, top + 0.12, 0.06, '#d8d6d0'), squareWindow(F, L / 2, sill, L, head - sill, 7, 1, '#2f5548', '#3b4048', { out: 0.05, bar: 0.09 }), ...nearOnly(range(8).map((i) => bar(F, Math.min(L - 0.07, (i * L) / 7), Math.min(L, (i * L) / 7 + 0.07), sill, head, 0.13, '#2f5548')))]),
    slab(a0 + 0.02, b0 + 0.2, w, b1 - 0.2, top - 0.12, top - 0.04, GRAVEL),
  ];
};

const roofs = (): RoofPart[] => {
  const T = TALL_ROOF, R = ROOF, P = PENT_ROOF;
  const cooler = (a0: number, b0: number, a1: number, b1: number, h: number, n: number, k: number): RoofPart[] => [
    slab(a0, b0, a1, b1, T + 0.35, T + h, PLANT), slab(a0 + 0.3, b0 + 0.3, a1 - 0.3, b1 - 0.3, T, T + 0.36, DARK),
    ...nearOnly(range(n * k).map((i): RoofPart => { const c = ab(a0 + ((i % n) + 0.5) * ((a1 - a0) / n), b0 + (Math.floor(i / n) + 0.5) * ((b1 - b0) / k)), r = Math.min((a1 - a0) / n, (b1 - b0) / k) * 0.4, ring = circle(c, r, 8); return loft(ring, T + h - 0.05, ring, T + h + 0.06, DARK); })),
  ];
  const vent = ([a, b]: AB, y: number): RoofPart => { const c = ab(a, b); return loft(circle(c, 0.14, 6), y, circle(c, 0.14, 6), y + 0.55, SILVER); };
  const tall: LocalXZ = ab(-12, 0), pent: LocalXZ = ab(3, -3), low: LocalXZ[] = [ab(-22, 0), ab(15, 0), ab(19, 17)];
  return [
    { type: 'wallCladding', parts: [tall], from: R + 0.02, depth: 0.05, colour: METAL }, { type: 'wallCladding', parts: [pent], from: R, depth: 0.04, colour: METAL },
    { type: 'parapet', parts: [tall, pent, ...low], height: RIM, depth: 0.35, colour: COPING },
    ...TALL_WALLS().map((F) => lines(F, 0.02, F.length - 0.02, R + 0.1, T - 0.02, 0.05, 'ribs', 0.3, 0.02, SEAM)),
    bar(SEAM_WALL, 0, SEAM_WALL.length, STONE, R, 0.055, LIME),
    ...nearOnly([-7.1, -11].flatMap((a) => [bar(NW_.up, NW_.at(a) - 0.33, NW_.at(a) + 0.33, 20.55, 21.05, 0.08, '#8b9092')])),
    slab(PENT.a0 + 0.35, PENT.b0 + 0.35, PENT.a1 - 0.35, PENT.b1 - 0.35, P, P + 0.05, PENT_TOP), ...nearOnly([[2.3, -6.2], [2.3, -0.2]].map(([a, b]) => slab(a! - 0.4, b! - 0.4, a! + 0.4, b! + 0.4, P, P + 0.35, '#74787a'))),
    ...nearOnly([pipe(p3(1.4, -7.6, P), p3(1.4, -7.6, P + 0.9), 0.05, PIPE, 6), loft(circle(ab(1.4, -7.6), 0.55, 8), P + 0.95, circle(ab(1.55, -7.75), 0.1, 8), P + 0.75, WHITE)]),
    ...cooler(-15.8, -12.7, -12.4, -9.7, 2.6, 3, 2), ...cooler(-10.7, -8.4, -7.5, -5.9, 2.5, 3, 2), ...cooler(-13.2, 4.7, -10.7, 9.2, 1.9, 2, 4), ...cooler(-10.15, 4.7, -7.6, 9.2, 1.9, 2, 4),
    slab(-18, -6.7, -15.5, -2.6, T, T + 1.7, PLANT), slab(-17.5, 3.9, -15, 6.3, T, T + 1.5, PLANT), slab(-4.8, -5.8, -3.5, -4.4, T, T + 0.9, PLANT), ...[-11.3, -2.5, -0.1].map((b) => slab(-10.3, b - 0.35, -7.7, b + 0.35, T, T + 0.7, PLANT)),
    ...nearOnly([slab(-19.6, -1.8, -0.8, -1.1, T, T + 0.06, PAVER), slab(-11.4, -13.6, -10.7, -1.8, T, T + 0.06, PAVER), slab(-5.7, -1.1, -5, 5, T, T + 0.06, PAVER), slab(-16.6, -9.6, -11.4, -9, T, T + 0.06, PAVER)]),
    ...nearOnly([...run([p3(-12, 4.7, T + 0.9), p3(-12, 3.3, T + 0.9), p3(-7.4, 3.3, T + 0.9), p3(-7.4, 0.2, T + 0.5)], 0.12, PIPE, 6), ...run([p3(-9, 4.7, T + 0.6), p3(-9, 3.8, T + 0.6), p3(-13, 3.8, T + 0.6)], 0.1, PIPE, 6)]),
    ...nearOnly([[-18.8, -12.6], [-16.9, -12.4], [-18.6, -8.7], [-17, 0.4], [-13.2, -12], [-3, -3.3], [-3.6, 1.2], [-3, 3], [-18.9, 7.2], [-14.6, 2.6]].map((p) => vent(p as unknown as AB, T))),
    ...nearOnly(run([p3(-22.4, -9.5, R + 0.8), p3(-22.4, 3, R + 0.8), p3(-21, 3, R + 0.8), p3(-21, 3, R + 2.6), p3(-20, 3, R + 2.6)], 0.17, SILVER, 6)), slab(-23.6, -5.5, -21.3, -3.6, R, R + 1.1, PIPE),
    ...nearOnly([...run([p3(-23.3, -9, R + 0.5), p3(-23.3, -6.6, R + 0.5), p3(-20.6, -6.6, R + 0.5)], 0.12, PIPE, 6), ...run([p3(-23.6, 1.2, R + 0.4), p3(-20.2, 1.2, R + 0.4)], 0.08, PIPE, 6), slab(-24, 6.5, -20.4, 6.6, R + 0.5, R + 0.6, PIPE), pipe(p3(-20.4, -7.5, R + 0.2), p3(-20.4, -3.5, T - 0.4), 0.06, PIPE, 6), pipe(p3(-20.4, -3.5, R + 0.2), p3(-20.4, -7.5, T - 0.4), 0.06, PIPE, 6), slab(-20.12, -12.6, -19.9, -11.6, R, R + 2.1, '#a8adad')]),
    ...nearOnly(run([p3(5.8, -8.3, R + 0.75), p3(9.6, -8.3, R + 0.75), p3(9.6, -5, R + 0.75)], 0.16, SILVER, 6)), slab(6.6, -7.7, 8.6, -4.6, R, R + 1.1, PLANT), slab(8.2, -3.9, 9.5, -2.7, R, R + 1, PLANT), slab(9.9, -3.9, 11.1, -2.7, R, R + 1, PLANT),
    slab(18.3, 6.1, 19.2, 7, R, R + 0.7, PLANT), slab(18.6, 7, 18.9, 12.2, R + 0.25, R + 0.5, SILVER), ...nearOnly(run([p3(0.4, G.street + 0.5, R + 0.62), p3(6.8, G.street + 0.5, R + 0.62)], 0.11, SILVER, 6)),
    ...nearOnly([[7.2, -0.6], [9, -0.6], [9.7, -0.6], [11.7, -0.6], [13.3, -0.6], [14.8, -0.6], [16.4, -0.6], [18, -0.9], [21.5, -3], [23.6, 0.6], [22, 1.6], [9, 4.6], [7.7, 6.9], [13.2, 5.4], [18.9, 14.3], [18.9, 16.4]].map((p) => vent(p as unknown as AB, R))),
  ];
};
const SEAM_WALL = wall([TALL.west, G.seam], [G.back - SET, G.seam], [-12, 0]);
const TALL_WALLS = (): Face[] => {
  const c: AB[] = [[TALL.west, G.north + SET], [G.notch[0] - SET, G.north + SET], [G.notch[0] - SET, G.notch[2] + SET], [TALL.east, G.notch[2] + SET]], IN: AB = [-12, 0];
  return [wall(c[1]!, c[0]!, IN), wall(c[2]!, c[1]!, IN), wall(c[3]!, c[2]!, IN), wall([TALL.west, G.north + SET], [TALL.west, G.seam], IN), wall([G.back - SET, G.court - SET], [TALL.east, G.court - SET], IN), wall([TALL.east, G.court - SET], [TALL.east, PENT.b1], IN)];
};

const on = (...ps: AB[]): LocalXZ[] => ps.map(([a, b]) => ab(a, b));
export default {
  osm: 'w15401964',
  name: 'D. L. Pratt Building',
  style: 'blank', wall: BUFF, roof: ROOFING, trim: TEAL, glass: GLASS, surface: 'brick', mortar: BUFF_JOINT,
  wallColours: [
    { parts: on([-24.53, -8], [-25.26, 0], [-25.2, 9.5], [0, 7.98]), colour: BROWN, minLength: 0.1 },
    { parts: on([22, 14], [-27, -9], ...range(STAIR.n - 1).map((i): AB => [LANDING.a0 - (i + 0.3) * STAIR.run, 20.4]), ...range(5).map((i): AB => [27, 15.9 + i * 0.85]), [27, 20.4], [25, 20.4], [24, 20.4], [23.3, 20.4]), colour: CONCRETE, minLength: 0.1 },
    { parts: on([-10, 0], [10, 0], [-22, 0], [19, 17.5]), colour: BUFF, minLength: 0.1 },
  ],
  roofParts: [...west(), ...street(), ...east(), ...south(), ...entrance(), ...yard(), ...bridge(), ...roofs()],
} satisfies BuildingProfile;
