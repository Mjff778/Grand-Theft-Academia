import type { BuildingProfile, RoofPart } from '../appearance/profile.ts';
import { lettering } from './kit/lettering.ts';
import { nearOnly } from './kit/near-only.ts';
import { bar, disc, finely, forward, piecesOn, range, type P3, type Pt } from './kit/newman-centre-pieces.ts';
import type { AB } from './kit/newman-centre-plan.ts';
import { ab, AISLE, BELL, CHANCEL, FLIGHT, LANE, NAVE, PORCH, REAR, side } from './kit/st-thomas-aquinas-church-plan.ts';
import type { Face } from './kit/stonework.ts';


const { hull, prism, slab, slates, pitched, fence } = piecesOn({ ab, side });

const STONE = '#5e5a51', JOINT = '#837d6e', FOOT = '#756f63', FOOT_JOINT = '#59544c';
const TRIM = '#918979', TRIM2 = '#7f7869';
const ROOF = '#525150', SEAM = '#646361', GUTTER = '#3d3c3b';
const GLASS = '#333b41', LEAD = '#5c6163', OAK = '#33291f', IRON = '#242424', STEP = '#a3a097', WHITE = '#dcdcd8', RED = '#a8231f', GLOBE = '#e6e1d2', BUSH = '#3b4626';

const N = NAVE, C = CHANCEL, A = AISLE, L = AISLE.low, P = PORCH, R = REAR, B = BELL;
const FRONT = side([N.a0, N.b1], [N.a1, N.b1]), AISLE_FRONT = side([A.a, A.b1], [N.a0, A.b1]), WEST = side([A.a, A.b0], [A.a, A.b1]), LOW_WEST = side([L.a, L.b], [L.a, A.b0]);
const EAST = side([N.a1, N.b1], [N.a1, N.b0]), CHANCEL_EAST = side([C.a1, N.b0], [C.a1, C.b0]), NORTH = side([C.a1, C.b0], [C.a0, C.b0]), NAVE_NORTH = side([N.a1, N.b0], [N.a0, N.b0]);
const REAR_NORTH = side([R.a1, R.b0], [R.a0, R.b0]), REAR_EAST = side([R.a1, C.b0], [R.a1, R.b0]), REAR_WEST = side([R.a0, R.b0], [R.a0, L.b]);
const PORCH_WEST = side([P.a, P.b0], [P.a, P.b1]), PORCH_SOUTH = side([P.a, P.b1], [A.a, P.b1]), PORCH_NORTH = side([A.a, P.b0], [P.a, P.b0]);

const wall = (F: Face, s0: number, s1: number, y0: number, y1: number, out = 0, o: { depth?: number; colour?: string; mortar?: string } = {}): RoofPart =>
  ({ type: 'wallCourse', path: [F.at(s0, out), F.at(s1, out)], y: y0, height: y1 - y0, depth: o.depth ?? out + 0.25, colour: o.colour ?? STONE, surface: 'rough-stone', mortar: o.mortar ?? JOINT, closed: false });
const rows = (F: Face, y0: number, y1: number, ends: (y: number) => readonly [number, number], o: { h?: number; out?: number; depth?: number } = {}): RoofPart[] => {
  const n = Math.max(1, Math.round((y1 - y0) / (o.h ?? 0.2))), h = (y1 - y0) / n;
  return range(n).flatMap((i): RoofPart[] => { const y = y0 + i * h, [s0, s1] = ends(y + h / 2); return s1 - s0 > 0.06 ? [wall(F, s0, s1, y, y + h, o.out ?? 0, { depth: o.depth ?? 0.4 })] : []; });
};
const MASSING = 0.325, COURSES = 0.175;
const beds = (F: Face, shape: readonly Pt[], start = MASSING): RoofPart => ({ type: 'scoreLines', faces: [shape.map(([s, y]) => F.at3(s, 0, y))], dir: 'courses', pitch: 0.35, start, width: 0.02, out: 0.016, colour: JOINT });
const sheet = (S: { F: Face }, y0: number, y1: number): RoofPart => beds(S.F, [[0, y0], [S.F.length, y0], [S.F.length, y1], [0, y1]]);
const foot = (F: Face, s0: number, s1: number, y: number, out = 0.13): RoofPart[] => [
  wall(F, s0, s1, 0, y, out, { colour: FOOT, mortar: FOOT_JOINT }), sloped(F, s0, s1, y, out + 0.03, y + 0.2, 0.01, TRIM, 0.07),
];
const sloped = (F: Face, s0: number, s1: number, y0: number, out0: number, y1: number, out1: number, colour = TRIM, lip = 0.08): RoofPart =>
  ({ type: 'crystal', colour, corners: [s0, s1].flatMap((s) => [F.at3(s, -0.05, y0), F.at3(s, out0, y0), F.at3(s, out0, y0 + lip), F.at3(s, out1, y1), F.at3(s, -0.05, y1)]) });
const buttress = (F: Face, s0: number, s1: number, stages: readonly (readonly [top: number, out: number, rise: number])[], base = 0.4, second?: number): RoofPart[] => {
  const pier = (y0: number, y1: number, out: number, colour = STONE, mortar = JOINT, d = 0): RoofPart => ({ type: 'wallCourse', path: [F.at(s0 - d, 0), F.at(s0 - d, out), F.at(s1 + d, out), F.at(s1 + d, 0)], y: y0, height: y1 - y0, depth: Math.min((s1 - s0) / 2, out) - 0.02, colour, surface: 'rough-stone', mortar, closed: false });
  const lift = second ?? base, o0 = stages[0]![1];
  return [
    pier(0, base, o0 + 0.24, FOOT, FOOT_JOINT, 0.14), sloped(F, s0 - 0.16, s1 + 0.16, base, o0 + 0.27, base + 0.16, o0 + 0.1, TRIM, 0.05),
    ...(second ? [pier(base, second, o0 + 0.11, FOOT, FOOT_JOINT, 0.07), sloped(F, s0 - 0.09, s1 + 0.09, second, o0 + 0.14, second + 0.16, o0, TRIM, 0.05)] : []),
    ...stages.flatMap(([top, out, rise], i): RoofPart[] => {
      const y0 = i === 0 ? lift + 0.1 : stages[i - 1]![0] + stages[i - 1]![2] * 0.2, next = stages[i + 1]?.[1] ?? 0.01;
      return [pier(y0, top, out), sloped(F, s0 - 0.03, s1 + 0.03, top, out + 0.04, top + rise, next, TRIM)];
    }),
  ];
};
const coping = (F: Face, c: number, w: number, y0: number, y1: number, deep: number, t0: number, t1: number): RoofPart[] => {
  const drop = (deep * Math.hypot(w, y1 - y0)) / w, line = (k: number, d0: number, d1: number, u: number, v: number, colour: string): RoofPart => F.solid([[c, y1 - d0], [c + k * w, y0 - d0], [c + k * w, y0 - d1], [c, y1 - d1]], u, v, colour);
  return [-1, 1].flatMap((k) => [line(k, 0, drop * 0.62, t0, t1, TRIM), line(k, drop * 0.5, drop, -0.05, t1 - 0.07, TRIM2)]);
};

const arch = (s: number, w: number, y: number, rise: number, g = 0, k = 5): Pt[] => {
  const W = w + g, H = rise + g * 1.3, half = range(k + 1).map((i): Pt => { const q = (Math.PI * i) / (3 * k); return [W * (1 - 2 * Math.cos(q)), (H * 2 * Math.sin(q)) / Math.sqrt(3)]; });
  return [...half.map(([x, v]): Pt => [s + x, y + v]), ...half.slice(0, -1).reverse().map(([x, v]): Pt => [s - x, y + v])];
};
const archRing = (F: Face, s: number, w: number, y: number, rise: number, deep: number, t0: number, t1: number, colour: string, k = 5): RoofPart[] => {
  const p = arch(s, w, y, rise, 0, k), q = arch(s, w, y, rise, deep, k);
  return range(2 * k).map((i) => F.solid([p[i]!, p[i + 1]!, q[i + 1]!, q[i]!], t0, t1, colour));
};
const bars = (F: Face, line: readonly Pt[], d: number, t0: number, t1: number, colour: string): RoofPart[] => line.slice(1).map((q, i) => {
  const p = line[i]!, l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, u = (d * (q[1] - p[1])) / (2 * l), v = (d * (q[0] - p[0])) / (2 * l);
  return F.solid([[p[0] - u, p[1] + v], [p[0] + u, p[1] - v], [q[0] + u, q[1] - v], [q[0] - u, q[1] + v]], t0, t1, colour);
});
interface Gothic { sill: number; spring: number; rise: number; lights: number; frame?: number; hood?: boolean; heads?: number; tracery?: 'great' | 'pair' | 'net'; lattice?: boolean; stops?: number }
const gothic = (F: Face, s: number, w: number, o: Gothic): RoofPart[] => {
  const { sill, spring, rise, lights, frame = 0.2, tracery } = o, g = (2 * w) / lights, heads = o.heads ?? spring, top = spring + rise;
  const reach = (x: number): number => { const p = arch(s, w, spring, rise, 0, 8); for (let i = 0; i + 1 < p.length; i++) if (p[i + 1]![0] >= x) { const t = (x - p[i]![0]) / (p[i + 1]![0] - p[i]![0] || 1); return p[i]![1] + t * (p[i + 1]![1] - p[i]![1]); } return spring; };
  const at = range(lights).map((i) => s - w + (i + 0.5) * g), mullions = range(lights - 1).map((i) => s - w + (i + 1) * g);
  return [
    { ...F.solid([...arch(s, w, spring, rise), [s + w, sill], [s - w, sill]], -0.05, 0.012, LEAD), glass: GLASS, bands: [{ from: F.at3(s, 0.012, sill + 0.02), to: F.at3(s, 0.012, top), width: 2 * w - 0.03 }] },
    bar(F, s - w - frame, s - w, sill, spring, 0.09, TRIM), bar(F, s + w, s + w + frame, sill, spring, 0.09, TRIM), sloped(F, s - w - frame - 0.04, s + w + frame + 0.04, sill - 0.2, 0.16, sill + 0.03, 0.05, TRIM, 0.1),
    ...archRing(F, s, w, spring, rise, frame, -0.05, 0.09, TRIM),
    ...mullions.map((x) => bar(F, x - 0.055, x + 0.055, sill, tracery ? heads : reach(x), 0.105, TRIM)),
    ...nearOnly([
      ...archRing(F, s, w, spring, rise, 0.07, 0.05, 0.13, TRIM2, 4), bar(F, s - w - 0.07, s - w, sill, spring, 0.13, TRIM2), bar(F, s + w, s + w + 0.07, sill, spring, 0.13, TRIM2),
      ...at.flatMap((x) => { const y = Math.min(heads, reach(x - g / 2 + 0.06), reach(x + g / 2 - 0.06)) - 0.02; return bars(F, arch(x, g / 2 - 0.02, y - (tracery ? 0.12 : 0.3), tracery ? 0.42 : 0.3, 0, 3), 0.06, 0, 0.075, TRIM); }),
      ...(tracery === 'great' ? [
        ...[-1, 1].flatMap((k) => [...bars(F, arch(s + (k * w) / 2, w / 2 - 0.03, heads + 0.04, rise * 0.62, 0, 5), 0.09, 0, 0.1, TRIM), ...[-1, 1].flatMap((j) => bars(F, arch(s + (k * w) / 2 + j * w * 0.22, w * 0.2, heads + 0.62, 0.34, 0, 3), 0.05, 0, 0.08, TRIM)), bar(F, s + (k * w) / 2 - 0.035, s + (k * w) / 2 + 0.035, heads + 0.2, heads + rise * 0.6, 0.09, TRIM)]),
        ...bars(F, arch(s, 0.17, heads + 0.82, 0.24, 0, 3), 0.06, 0, 0.09, TRIM), bar(F, s - 0.035, s + 0.035, heads + 1.06, top - 0.05, 0.09, TRIM), ...[-1, 1].map((k) => bar(F, s + k * 0.36 - 0.03, s + k * 0.36 + 0.03, heads + 1.12, reach(s + k * 0.36), 0.09, TRIM)), ...[-1, 1].flatMap((k) => bars(F, arch(s + k * 0.18, 0.15, top - 0.62, 0.2, 0, 3), 0.05, 0, 0.08, TRIM)),
      ] : tracery === 'pair' ? [
        ...bars(F, [[s, heads], [s - w * 0.42, heads + rise * 0.55], [s, top - rise * 0.08]], 0.06, 0, 0.09, TRIM), ...bars(F, [[s, heads], [s + w * 0.42, heads + rise * 0.55], [s, top - rise * 0.08]], 0.06, 0, 0.09, TRIM), bars(F, [[s - w * 0.36, heads + rise * 0.6], [s + w * 0.36, heads + rise * 0.6]], 0.045, 0, 0.08, TRIM)[0]!,
      ] : tracery === 'net' ? range(3).flatMap((row) => {
        const y = heads + 0.32 + row * 0.62;
        return (row % 2 === 0 ? mullions : at).flatMap((x) => (Math.min(reach(x - g / 2), reach(x + g / 2)) > y ? [...bars(F, arch(x, g / 2, y, 0.4, 0, 3), 0.06, 0, 0.09, TRIM), ...[-1, 1].map((k) => bar(F, x + (k * g) / 2 - 0.03, x + (k * g) / 2 + 0.03, y - 0.26, y, 0.09, TRIM))] : []));
      }) : []),
      ...(o.hood ? [...archRing(F, s, w + frame, spring - (o.stops ?? 0), rise + frame * 1.3 + (o.stops ?? 0), 0.08, 0.05, 0.18, TRIM, 5), ...[-1, 1].map((k) => bar(F, s + k * (w + frame + 0.08) - 0.09, s + k * (w + frame + 0.08) + 0.09, spring - (o.stops ?? 0) - 0.1, spring - (o.stops ?? 0) + 0.03, 0.2, TRIM))] : []),
      ...at.flatMap((x) => range(Math.floor((heads - sill) / 0.75)).map((i) => bar(F, x - g / 2, x + g / 2, sill + (i + 1) * 0.72, sill + (i + 1) * 0.72 + 0.03, 0.04, IRON))),
      ...(o.lattice ? at.flatMap((x) => lozenges(F, x - g / 2 + 0.05, x + g / 2 - 0.05, sill, heads - 0.1)) : []),
    ]),
  ];
};
const lozenges = (F: Face, s0: number, s1: number, y0: number, y1: number): RoofPart[] => {
  const w = s1 - s0, up = w * 1.7, n = Math.floor((y1 - y0) / (up / 2)) - 1;
  return range(n).flatMap((i) => { const y = y0 + (i * up) / 2; return [bars(F, [[s0, y], [s1, y + up]], 0.02, 0.0, 0.05, '#8d9290')[0]!, bars(F, [[s1, y], [s0, y + up]], 0.02, 0.0, 0.05, '#8d9290')[0]!]; });
};
const lancets = (F: Face, at: readonly number[], w: number, sill: number, spring: number, rise: number): RoofPart[] => {
  const s0 = at[0]! - w - 0.18, s1 = at.at(-1)! + w + 0.18;
  return [
    bar(F, s0, s1, sill - 0.04, spring + rise + 0.2, 0.06, TRIM), sloped(F, s0 - 0.04, s1 + 0.04, sill - 0.2, 0.13, sill, 0.06, TRIM, 0.08),
    ...at.map((s): RoofPart => ({ ...F.solid([...arch(s, w, spring, rise, 0, 3), [s + w, sill], [s - w, sill]], 0, 0.075, LEAD), glass: GLASS, bands: [{ from: F.at3(s, 0.075, sill + 0.02), to: F.at3(s, 0.075, spring + rise), width: 2 * w - 0.03 }] })),
    ...nearOnly(at.flatMap((s) => [...archRing(F, s, w, spring, rise, 0.05, 0.05, 0.11, TRIM2, 3), bar(F, s - w - 0.04, s - w, sill, spring, 0.11, TRIM2), bar(F, s + w, s + w + 0.04, sill, spring, 0.11, TRIM2), bar(F, s - w, s + w, (sill + spring) / 2 + 0.1, (sill + spring) / 2 + 0.13, 0.09, IRON), ...lozenges(forward(F, 0.045), s - w + 0.01, s + w - 0.01, sill, spring)])),
    ...nearOnly([0, 2].flatMap((i) => { const h = (spring + rise - sill) / 4; return [bar(F, s0 - 0.12, s0, sill + i * h, sill + (i + 0.9) * h, 0.055, TRIM), bar(F, s1, s1 + 0.12, sill + i * h, sill + (i + 0.9) * h, 0.055, TRIM)]; })),
  ];
};
const quoins = (F: Face, s: number, w: number, y0: number, y1: number): RoofPart[] => nearOnly(range(Math.round((y1 - y0) / 0.62)).flatMap((i) => [-1, 1].map((k) => bar(F, s + k * (w + 0.08) - 0.08, s + k * (w + 0.08) + 0.08, y0 + i * 0.62, y0 + i * 0.62 + 0.32, 0.06, TRIM))));
const squares = (F: Face, at: readonly number[], w: number, sill: number, top: number): RoofPart[] => at.flatMap((s) => [
  bar(F, s - w - 0.13, s + w + 0.13, sill - 0.16, top + 0.17, 0.05, TRIM), { ...bar(F, s - w, s + w, sill, top, 0.065, LEAD), glass: GLASS, bands: [{ from: F.at3(s, 0.065, sill + 0.03), to: F.at3(s, 0.065, top - 0.03), width: 2 * w - 0.05 }] } as RoofPart,
  ...nearOnly([bar(F, s - w, s + w, (sill + top) / 2 - 0.02, (sill + top) / 2 + 0.02, 0.085, IRON), ...[-1, 1].map((k) => bar(F, s + k * (w + 0.18) - 0.06, s + k * (w + 0.18) + 0.06, sill + 0.3, top - 0.3, 0.045, TRIM))]),
]);

const cross = (F: Face, s: number, t: number, y: number, h: number, flowers = false): RoofPart[] => {
  const d = h * 0.065, c = y + h * 0.68, r = h * 0.3, one = (x0: number, x1: number, y0: number, y1: number): RoofPart => F.solid([[x0, y0], [x1, y0], [x1, y1], [x0, y1]], t - d, t + d, TRIM);
  return [
    one(s - d, s + d, y, y + h), one(s - r, s + r, c - d, c + d), F.solid([[s - d * 2.4, y - 0.05], [s + d * 2.4, y - 0.05], [s + d, y + h * 0.2], [s - d, y + h * 0.2]], t - d * 1.6, t + d * 1.6, TRIM),
    ...(flowers ? nearOnly([[0, 1], [1, 0], [-1, 0], [0, -0.75]].flatMap(([i, j]) => [[1, 0], [0.72, 0.36], [0.72, -0.36]].map(([u, v]) => F.solid(disc(s + r * (i! * u! + j! * v!), c + r * (j! * u! + i! * v!), d * 1.25, 6), t - d * 1.05, t + d * 1.05, TRIM)))) : nearOnly([one(s - d * 1.7, s + d * 1.7, c - d * 1.7, c + d * 1.7)])),
  ];
};

const front = (): RoofPart[] => {
  const { F, s } = FRONT, c = s(N.ridge), slope = (13.15 - 7.37) / 4.25, half = (y: number): number => (13.0 - y) / slope;
  const GREAT = { sill: 4.45, spring: 7.15, rise: 2.13 };
  const piers = [[0.95, 1.55], [5.19, 5.79]] as const;
  const niche = (s0: number, s1: number): RoofPart[] => {
    const m = (s0 + s1) / 2, w = (s1 - s0) / 2;
    return [
      bar(F, s0, s1, 5.45, 7.35, 0.24, TRIM), sloped(F, s0 - 0.04, s1 + 0.04, 5.2, 0.34, 5.47, 0.26, TRIM, 0.1), F.solid([[s0 - 0.05, 7.3], [s1 + 0.05, 7.3], [m, 8.02]], -0.05, 0.3, TRIM),
      ...nearOnly([F.solid([...arch(m, w * 0.6, 7.0, 0.42, 0, 3), [m + w * 0.6, 5.6], [m - w * 0.6, 5.6]], 0.2, 0.245, '#6d675b'), ...archRing(F, m, w * 0.6, 7.0, 0.42, 0.07, 0.2, 0.31, TRIM, 3), bar(F, m - 0.05, m + 0.05, 7.95, 8.2, 0.2, TRIM, 0.06)]),
    ];
  };
  return [
    ...rows(F, N.eave - 0.1, 12.9, (y) => { const w = Math.min(half(y), 4.04); return [c - w, c + w]; }), beds(F, [[0, 0.9], [F.length, 0.9], [F.length, 6.7], [0, 6.7]]), beds(F, [[0, 6.7], [F.length, 6.7], [F.length, 7.1], [c, 12.7], [0, 7.1]], COURSES),
    ...coping(F, c, 4.25, 7.37, 13.15, 0.3, -0.5, 0.14),
    ...[-1, 1].flatMap((k) => [bar(F, c + k * 4.2 - 0.26, c + k * 4.2 + 0.26, 6.98, 7.42, 0.18, TRIM, -0.5), bar(F, c + k * 4.12 - 0.14, c + k * 4.12 + 0.14, 6.6, 6.99, 0.1, TRIM, -0.4)]),
    F.solid([[c - 0.36, 12.62], [c + 0.36, 12.62], [c + 0.2, 13.2], [c - 0.2, 13.2]], -0.35, 0.2, TRIM), ...cross(F, c, -0.06, 13.15, 1.24, true),
    ...range(12).map((i) => { const p = (r: number, j: number): Pt => [c + r * Math.cos((Math.PI * j) / 6), 11.08 + r * Math.sin((Math.PI * j) / 6)]; return F.solid([p(0.4, i), p(0.58, i), p(0.58, i + 1), p(0.4, i + 1)], -0.05, 0.12, TRIM); }), F.solid(disc(c, 11.08, 0.41, 12), -0.05, 0.02, '#6b665b'),
    ...nearOnly([F.solid([[c - 0.19, 11.22], [c + 0.19, 11.22], [c + 0.19, 10.98], [c, 10.8], [c - 0.19, 10.98]], 0, 0.1, TRIM), bar(F, c - 0.21, c + 0.21, 11.24, 11.33, 0.1, TRIM, 0), ...[-0.09, 0.09].map((x) => F.solid(disc(c + x, 11.08, 0.05, 5), 0.09, 0.13, TRIM2))]),
    ...gothic(F, c - 0.03, 1.245, { ...GREAT, lights: 4, frame: 0.3, tracery: 'great', heads: 7.42, hood: true, lattice: true }), ...quoins(F, c - 0.03, 1.545, 4.6, 7.1),
    bar(F, s(1.55), s(5.19), 4.0, 4.12, 0.12, TRIM), bar(F, s(1.55), s(5.19), 1.58, 1.7, 0.1, TRIM),
    ...lancets(F, [2.745, 3.295, 3.875].map(s), 0.15, 1.92, 3.0, 0.34), ...lancets(F, [s(0.53)], 0.15, 1.92, 3.0, 0.36), ...lancets(F, [s(6.13)], 0.16, 1.92, 3.0, 0.36),
    ...[[-0.4, 0.1], [6.5, 7.05]].flatMap(([p, q]) => buttress(F, s(p!), s(q!), [[4.08, 0.52, 0.58]], 0.32, 0.83)),
    ...piers.flatMap(([p, q]) => [...buttress(F, s(p), s(q), [[4.1, 0.52, 0.56]], 0.32, 0.83), wall(F, s(p), s(q), 4.4, 5.3, 0.2), ...niche(s(p) + 0.02, s(q) - 0.02)]),
    ...[[0.1, 0.95], [1.55, 5.19], [5.79, 6.5]].flatMap(([p, q]) => foot(F, s(p!), s(q!), 0.78)), wall(F, s(1.55), s(5.19), 0, 0.3, 0.26, { colour: FOOT, mortar: FOOT_JOINT }),
  ];
};

const PITCH = (6.3 - 4.19) / 4.2, aisleRoof = (a: number): number => 4.19 + (a + 5.04) * PITCH, lowRoof = (a: number): number => 3.52 + (a + 4.86) * ((5.62 - 3.52) / 4.66);
const aisle = (): RoofPart[] => {
  const { F, s } = AISLE_FRONT, W = WEST, LW = LOW_WEST, n = side([N.a0, A.b0], [A.a, A.b0]);
  const three = (X: typeof WEST, b: number): RoofPart[] => [...gothic(X.F, X.s(b), 0.78, { sill: 1.75, spring: 2.85, rise: 0.6, lights: 3, frame: 0.17, heads: 2.92, hood: true, stops: 0.05 }), ...quoins(X.F, X.s(b), 0.95, 1.85, 2.9)];
  return [
    ...rows(F, A.eave - 0.1, 6.2, (y) => [s((y - 4.14) / PITCH - 5.04), F.length]), beds(F, [[0, 0.6], [F.length, 0.6], [F.length, 4.2], [0, 4.2]]), beds(F, [[0.1, 4.2], [F.length, 4.2], [F.length, 6.15]], COURSES), ...foot(F, 0, s(-0.4), 0.34),
    ...gothic(F, s(-2.455), 0.5, { sill: 2.15, spring: 3.52, rise: 1.0, lights: 2, frame: 0.17, tracery: 'pair', heads: 3.72, hood: true, stops: 0.0, lattice: true }), ...quoins(F, s(-2.455), 0.67, 2.3, 3.5),
    ...rows(n.F, L.eave - 0.1, 6.15, (y) => [0, n.s(Math.max(A.a, (y - 4.14) / PITCH - 5.04))]),
    ...foot(W.F, 0, W.s(P.b0), 0.34), ...foot(W.F, W.s(P.b1), W.s(15.4), 0.34), sheet(W, 0.6, 4.15),
    ...three(W, 13.44), ...three(W, 0.96), ...three(W, -3.3),
    ...[[15.55, 16.19], [-6.45, -5.8]].flatMap(([p, q]) => buttress(W.F, W.s(p!), W.s(q!), [[1.75, 0.9, 0.42], [2.95, 0.5, 0.68]], 0.34)),
    ...foot(LW.F, 0, LW.F.length, 0.3), sheet(LW, 0.5, 3.5), ...squares(LW.F, [LW.s(-8.8), LW.s(-8.1)], 0.22, 0.95, 2.4),
    ...leanTo([[-5.04, A.b0 - 0.12], [-0.8, A.b0 - 0.12], [-0.8, A.b1 + 0.14], [-5.04, A.b1 + 0.14]], aisleRoof), ...leanTo([[-4.86, C.b0 - 0.1], [-0.15, C.b0 - 0.1], [-0.15, A.b0], [-4.86, A.b0]], lowRoof),
    prism([[-5.16, A.b0 - 0.12], [-5.02, A.b0 - 0.12], [-5.02, A.b1 + 0.14], [-5.16, A.b1 + 0.14]], 4.02, 4.2, GUTTER), prism([[-4.98, C.b0 - 0.1], [-4.84, C.b0 - 0.1], [-4.84, A.b0 - 0.12], [-4.98, A.b0 - 0.12]], 3.34, 3.52, GUTTER),
    ...pipe([-4.86, 12.15], 4.05), ...pipe([-4.86, 3.1], 4.05), ...pipe([-4.68, -7], 3.36),
  ];
};
const leanTo = (q: readonly AB[], y: (a: number) => number): RoofPart[] => { const top = q.map(([a, b]): P3 => [a, b, y(a)]); return [hull(ROOF, ...top, ...top.map(([a, b, v]): P3 => [a, b, v - 0.2])), slates([top], 0.42, SEAM, { dir: 'ribs', width: 0.045, out: 0.03 })]; };
const pipe = ([a, b]: AB, y1: number): RoofPart[] => nearOnly([prism([[a - 0.05, b - 0.05], [a + 0.05, b - 0.05], [a + 0.05, b + 0.05], [a - 0.05, b + 0.05]], 0.1, y1, GUTTER)]);

const ball = (F: Face, s: number, y: number, t: number, r: number): RoofPart => ({ type: 'crystal', colour: GLOBE, corners: [[-0.88, 0.45], [0, 1], [0.88, 0.45]].flatMap(([v, g]) => range(8).map((i) => F.at3(s + r * g! * Math.cos((Math.PI * i) / 4), t + r * g! * Math.sin((Math.PI * i) / 4), y + r * v!))) });
const porch = (): RoofPart[] => {
  const { F, s } = PORCH_WEST, S = PORCH_SOUTH, c = s(P.mid), { r, spring, rise } = P.arch, y0 = P.floor, slope = (5.1 - 2.4) / 2.28;
  const lamp = (x: number): RoofPart[] => nearOnly([bar(F, x - 0.02, x + 0.02, 2.02, 2.08, 0.3, IRON), ball(F, x, 2.32, 0.29, 0.17), bar(F, x - 0.04, x + 0.04, 1.86, 2.18, 0.05, IRON), bar(F, x - 0.05, x + 0.05, 2.06, 2.2, 0.34, IRON, 0.24)]);
  return [
    ...rows(F, P.eave, 4.85, (y) => { const w = Math.min((4.95 - y) / slope, 2.3); return [c - w, c + w]; }), beds(F, [[0, 0.5], [F.length, 0.5], [F.length, 2.35], [0, 2.35]]), beds(F, [[0.1, 2.35], [F.length - 0.1, 2.35], [c, 4.75]], COURSES), sheet(S, 0.5, 2.2), sheet(PORCH_NORTH, 0.5, 2.2),
    ...coping(F, c, 2.3, 2.4, 5.1, 0.24, -0.35, 0.12), ...[-1, 1].flatMap((k) => [bar(F, c + k * 2.24 - 0.2, c + k * 2.24 + 0.2, 2.12, 2.45, 0.16, TRIM, -0.35), F.solid([[c + k * 2.2 - 0.1, 2.44], [c + k * 2.2 + 0.1, 2.44], [c + k * 2.2, 2.85]], -0.2, 0.05, TRIM)]),
    F.solid([[c - 0.2, 4.85], [c + 0.2, 4.85], [c + 0.09, 5.3], [c - 0.09, 5.3]], -0.25, 0.12, TRIM), ...cross(F, c, -0.06, 5.2, 0.86, true),
    ...range(10).map((i) => { const p = (g: number, j: number): Pt => [c + g * Math.cos((Math.PI * j) / 5), 4.1 + g * Math.sin((Math.PI * j) / 5)]; return F.solid([p(0.13, i), p(0.25, i), p(0.25, i + 1), p(0.13, i + 1)], -0.05, 0.07, TRIM); }), F.solid(disc(c, 4.1, 0.14, 8), -0.05, 0.012, '#2c2c2c'),
    F.solid([...arch(c, r, spring, rise), [c + r, y0], [c - r, y0]], -0.05, 0.06, OAK),
    ...[[0, 0.15, 0.09], [0.14, 0.29, 0.17], [0.28, 0.44, 0.12]].flatMap(([g0, g1, out], i): RoofPart[] => { const colour = i === 1 ? TRIM2 : TRIM; return [...archRing(F, c, r + g0!, spring, rise + g0! * 1.3, g1! - g0!, -0.05, out!, colour, 6), ...[-1, 1].map((k) => bar(F, c + k * (r + (g0! + g1!) / 2) - (g1! - g0!) / 2, c + k * (r + (g0! + g1!) / 2) + (g1! - g0!) / 2, y0, spring, out!, colour))]; }),
    ...nearOnly([bar(F, c - 0.015, c + 0.015, y0, spring + rise - 0.05, 0.07, '#171310'), ...range(9).filter((i) => i !== 4).map((i) => { const x = c - 0.68 + i * 0.17; return bar(F, x - 0.007, x + 0.007, y0, spring + 0.5, 0.066, '#1d1712'); }), ...[0.75, 1.55, 2.3].flatMap((y) => [-1, 1].map((k) => bar(F, c + k * 0.45 - 0.35, c + k * 0.45 + 0.35, y, y + 0.055, 0.08, IRON))), ...[-1, 1].map((k) => F.solid(disc(c + k * 0.1, 1.3, 0.055, 6), 0.05, 0.11, '#8b7a4b')), ...[-1, 1].map((k) => bar(F, c + k * (r + 0.22) - 0.23, c + k * (r + 0.22) + 0.23, spring - 0.06, spring + 0.06, 0.2, TRIM))]),
    ...lamp(c - 1.48), ...lamp(c + 1.48), ...foot(F, 0, c - r - 0.44, 0.34, 0.1), ...foot(F, c + r + 0.44, F.length, 0.34, 0.1), ...foot(S.F, 0, S.F.length, 0.34, 0.1), ...foot(PORCH_NORTH.F, 0, PORCH_NORTH.F.length, 0.34, 0.1),
    ...[S, PORCH_NORTH].flatMap((X) => { const x = X.s(-6.7); return [bar(X.F, x - 0.42, x + 0.42, 1.05, 1.72, 0.05, TRIM), { ...bar(X.F, x - 0.24, x + 0.24, 1.18, 1.6, 0.065, LEAD), glass: GLASS, bands: [{ from: X.F.at3(x, 0.065, 1.2), to: X.F.at3(x, 0.065, 1.58), width: 0.44 }] } as RoofPart, ...nearOnly([bar(X.F, x - 0.03, x + 0.03, 1.18, 1.6, 0.09, TRIM)])]; }),
    ...nearOnly([bar(F, c + 1.72, c + 2.12, 1.0, 1.65, 0.06, '#1f2a3a')]),
    ...pitched('a', P.mid, P.mid - 2.36, P.mid + 2.36, P.a - 0.02, -3.75, 4.85, 2.06, ROOF, SEAM, { thick: 0.18, pitch: 0.42, ribs: true }), ...[-1, 1].map((k) => prism([[P.a + 0.35, P.mid + k * 2.36 - 0.06], [A.a - 0.05, P.mid + k * 2.36 - 0.06], [A.a - 0.05, P.mid + k * 2.36 + 0.06], [P.a + 0.35, P.mid + k * 2.36 + 0.06]], 1.9, 2.05, GUTTER)),
    slab(P.a - P.steps.out + P.steps.tread, P.b0 + 0.2, P.a + 0.03, P.b1 - 0.2, 0, P.floor, STEP), slab(P.a - P.steps.out, P.b0 + 0.2, P.a - P.steps.out + P.steps.tread + 0.02, P.b1 - 0.2, 0, P.steps.low, STEP),
    ...nearOnly([0, 1].map((i) => { const a = P.a - P.steps.out + i * P.steps.tread; return slab(a, P.b0 + 0.2, a + 0.07, P.b1 - 0.2, (i ? P.floor : P.steps.low) - 0.02, (i ? P.floor : P.steps.low) + 0.004, '#c9a53a'); })),
    prism(disc(P.a - 0.45, P.b1 - 0.55, 0.26, 8), P.floor, P.floor + 0.45, '#3f3a36'), prism(disc(P.a - 0.45, P.b1 - 0.55, 0.3, 8), P.floor + 0.42, P.floor + 0.72, BUSH),
  ];
};

const roofs = (): RoofPart[] => {
  const k = (13.15 - 7.37) / 4.25, nw = NAVE_NORTH, cn = NORTH, c = nw.s(N.ridge), d = cn.s(C.ridge);
  const run = (w: number, top: number): number => top - k * w;
  const main = (d0: number, d1: number, top: number, west: number, east: number): RoofPart[] => pitched('b', N.ridge, N.ridge - west, N.ridge + east, d0, d1, top, run(west, top), ROOF, SEAM, { yFoot1: run(east, top), thick: 0.22, pitch: 0.42, ribs: true });
  return [
    ...main(N.b0 + 0.2, N.b1 - 0.3, N.top, 4.3, 4.4), ...main(C.b0 + 0.2, N.b0, C.top, 3.75, 3.82),
    prism([[7.66, N.b0], [7.8, N.b0], [7.8, N.b1 - 0.35], [7.66, N.b1 - 0.35]], run(4.4, N.top) - 0.2, run(4.4, N.top) - 0.02, GUTTER), prism([[7.08, C.b0], [7.22, C.b0], [7.22, N.b0], [7.08, N.b0]], run(3.82, C.top) - 0.2, run(3.82, C.top) - 0.02, GUTTER), prism([[-0.98, N.b0], [-0.7, N.b0], [-0.7, N.b1 - 0.4], [-0.98, N.b1 - 0.4]], 6.2, 6.5, GUTTER),
    ...rows(nw.F, C.eave, 12.3, (y) => { const w = Math.min((12.42 - y) / k, 4.04); return [c - w, c + w]; }), ...coping(nw.F, c, 4.3, 6.75, 12.6, 0.2, -0.3, 0.1), ...cross(nw.F, c, -0.1, 12.5, 0.95),
    ...rows(cn.F, C.eave - 0.1, 11.5, (y) => { const w = Math.min((11.6 - y) / k, 3.51); return [d - w, d + w]; }), beds(cn.F, [[0, 4.4], [cn.F.length, 4.4], [cn.F.length, 6.4], [0, 6.4]]), beds(cn.F, [[0, 6.4], [cn.F.length, 6.4], [cn.F.length, 6.7], [d, 11.3], [0, 6.7]], COURSES), ...coping(cn.F, d, 3.78, 6.62, 11.77, 0.2, -0.3, 0.1), ...cross(cn.F, d, -0.1, 11.68, 0.95),
    ...[-1, 1].map((j) => bar(cn.F, d + j * 3.62 - 0.2, d + j * 3.62 + 0.2, 6.25, 6.66, 0.14, TRIM, -0.3)),
    ...gothic(cn.F, d, 1.32, { sill: 5.1, spring: 7.25, rise: 1.75, lights: 4, frame: 0.24, tracery: 'net', heads: 6.95, hood: true }), ...quoins(cn.F, d, 1.56, 5.2, 7.3),
  ];
};

const bellcote = (): RoofPart[] => {
  const south = side([B.a0, B.b1], [B.a1, B.b1]), north = side([B.a1, B.b0], [B.a0, B.b0]), { a0, a1, sill, spring } = B.open, w = (a1 - a0) / 2, m = (a0 + a1) / 2, top = spring + 1.0, deep = (B.b1 - B.b0) / 2;
  const half = (y: number): number => { if (y <= spring) return w; for (let g = 0; g <= 20; g++) { const q = (Math.PI * g) / 60; if (1.0 * ((2 * Math.sin(q)) / Math.sqrt(3)) >= y - spring) return w * (2 * Math.cos(q) - 1); } return 0; };
  const ring4 = (p: number, q: number, y0: number, y1: number): RoofPart => ({ type: 'wallCourse', path: ([[p, B.b0], [p, B.b1], [q, B.b1], [q, B.b0], [p, B.b0]] as AB[]).map(([a, b]) => ab(a, b)), y: y0, height: y1 - y0, depth: Math.min((q - p) / 2, deep) - 0.03, colour: STONE, surface: 'rough-stone', mortar: JOINT });
  const lines = (S: typeof south): RoofPart[] => { const x = S.s(m), F = S.F; return [
    ...archRing(F, x, w, spring, 1.0, 0.2, -0.3, 0.06, TRIM, 4), ...[-1, 1].map((k) => bar(F, x + k * (w + 0.09) - 0.1, x + k * (w + 0.09) + 0.1, sill, spring, 0.05, TRIM, -0.3)), sloped(F, x - w - 0.26, x + w + 0.26, sill - 0.16, 0.18, sill + 0.06, 0, TRIM, 0.08), ...nearOnly(archRing(F, x, w + 0.2, spring - 0.05, 1.3, 0.08, -0.05, 0.13, TRIM2, 4)),
  ]; };
  return [
    ring4(B.a0, a0, sill, spring), ring4(a1, B.a1, sill, spring), ...range(5).flatMap((i) => { const y = spring + i * 0.2, h = half(y + 0.1); return [ring4(B.a0, m - h, y, y + 0.2), ring4(m + h, B.a1, y, y + 0.2)]; }), ring4(B.a0, B.a1, top, B.top - 0.18),
    prism([[B.a0 - 0.08, B.b0 - 0.08], [B.stack.a0, B.b0 - 0.08], [B.stack.a0, B.b1 + 0.08], [B.a0 - 0.08, B.b1 + 0.08]], B.top - 0.2, B.top, TRIM), prism([[B.a0 + 0.1, B.b0 + 0.2], [B.stack.a0, B.b0 + 0.2], [B.stack.a0, B.b1 - 0.2], [B.a0 + 0.1, B.b1 - 0.2]], B.top - 0.02, B.top + 0.14, TRIM2), prism([[B.stack.a1 - 0.1, B.b0 - 0.05], [B.a1 + 0.06, B.b0 - 0.05], [B.a1 + 0.06, B.b1 + 0.05], [B.stack.a1 - 0.1, B.b1 + 0.05]], B.top - 0.2, B.top - 0.02, TRIM),
    ...lines(south), ...lines(north), ...[south, north].map((S) => beds(S.F, [[0, 5.8], [S.F.length, 5.8], [S.F.length, 7.4], [0, 7.4]])),
    ...((): RoofPart[] => { const { a0: p, a1: q, top: y } = B.stack, r = (d: number): AB[] => [[p - d, B.b0 + 0.25 - d], [q + d, B.b0 + 0.25 - d], [q + d, B.b1 - 0.02 + d], [p - d, B.b1 - 0.02 + d]]; return [
      { type: 'wallCourse', path: ([r(0)[0]!, r(0)[3]!, r(0)[2]!, r(0)[1]!, r(0)[0]!]).map(([a, b]) => ab(a, b)), y: B.top - 0.2, height: y - B.top + 0.1, depth: 0.6, colour: STONE, surface: 'rough-stone', mortar: JOINT }, prism(r(0.07), y - 0.62, y - 0.5, TRIM), prism(r(0.09), y - 0.14, y, TRIM), ...nearOnly([-0.35, 0.35].map((k) => prism(disc((p + q) / 2 + k, (B.b0 + B.b1) / 2 + 0.1, 0.13, 8), y - 0.02, y + 0.22, '#6e4a3a'))),
    ]; })(),
  ];
};

const lane = (): RoofPart[] => {
  const { F, s } = EAST, E = CHANCEL_EAST, d = s(LANE.door), f = FLIGHT, rise = f.floor / f.n, edge = f.b1 + (f.n - 1) * f.tread;
  return [
    sheet(EAST, 0.85, 6.6), sheet(E, 0.85, 6.4),
    ...LANE.windows.flatMap((b) => [...gothic(F, s(b), 0.46, { sill: 2.35, spring: 4.35, rise: 0.95, lights: 2, frame: 0.17, tracery: 'pair', heads: 4.5, hood: true }), ...quoins(F, s(b), 0.63, 2.5, 4.3)]),
    ...LANE.buttresses.flatMap((b) => buttress(F, s(b) - 0.3, s(b) + 0.3, [[3.6, LANE.out, 0.35], [5.5, 0.25, 0.4]], 0.5)), ...foot(F, 0, s(f.b1) - 0.1, 0.5), ...foot(F, s(f.b0) + 0.1, F.length, 0.5),
    F.solid([...arch(d, 0.55, 2.35, 0.95), [d + 0.55, f.floor], [d - 0.55, f.floor]], -0.05, 0.02, OAK), ...[[0, 0.12, 0.08], [0.11, 0.26, 0.14]].flatMap(([g0, g1, out], i) => [...archRing(F, d, 0.55 + g0!, 2.35, 0.95 + g0! * 1.3, g1! - g0!, -0.05, out!, i ? TRIM : TRIM2), ...[-1, 1].map((k) => bar(F, d + k * (0.55 + (g0! + g1!) / 2) - (g1! - g0!) / 2, d + k * (0.55 + (g0! + g1!) / 2) + (g1! - g0!) / 2, f.floor, 2.35, out!, i ? TRIM : TRIM2))]),
    ...nearOnly([bar(F, d - 0.012, d + 0.012, f.floor, 3.2, 0.03, '#171310'), ...[1.0, 2.1].map((y) => bar(F, d - 0.5, d + 0.5, y, y + 0.05, 0.035, IRON)), F.solid(disc(d + 0.1, 1.65, 0.05, 6), 0.02, 0.07, '#8b7a4b')]),
    slab(N.a1 - 0.02, f.b0, f.a1, f.b1, 0, f.floor, STEP), ...range(f.n - 1).map((i) => slab(N.a1 - 0.02, f.b1 + i * f.tread, f.a1, f.b1 + (i + 1) * f.tread, 0, f.floor - (i + 1) * rise, STEP)),
    ...fence([[N.a1 + 0.05, f.b0 + 0.05, f.floor], [f.a1 - 0.05, f.b0 + 0.05, f.floor], [f.a1 - 0.05, f.b1, f.floor], [f.a1 - 0.05, edge - 0.05, rise]], 0.95, IRON, { posts: true }),
    bar(F, s(15.95), s(14.75), 1.15, 1.95, 0.14, WHITE), ...nearOnly([bar(F, s(15.88), s(15.62), 1.5, 1.86, 0.15, RED), bar(F, s(15.54), s(14.95), 1.74, 1.79, 0.148, RED), bar(F, s(15.54), s(15.1), 1.63, 1.68, 0.148, RED), bar(F, s(15.56), s(14.85), 1.52, 1.535, 0.15, RED), ...[1.4, 1.32, 1.24].map((y) => bar(F, s(15.86), s(15.1), y, y + 0.03, 0.148, '#4a4a4a'))]),
    ...foot(E.F, 0, E.F.length, 0.5), ...gothic(E.F, E.s(-10.6), 0.46, { sill: 2.6, spring: 4.2, rise: 0.9, lights: 2, frame: 0.17, tracery: 'pair', heads: 4.35, hood: true }), ...buttress(E.F, E.s(-14.2), E.s(-14.8), [[4.6, 0.32, 0.5]], 0.5),
    ...pipe([7.42, 4.2], 6.3), ...pipe([6.9, -7.2], 6.2), ...[-9.2, -10.4, -11.6].flatMap((b) => [prism([[7.0, b - 0.38], [7.76, b - 0.38], [7.76, b + 0.38], [7.0, b + 0.38]], 0.1, 0.95, '#6d7072'), prism([[7.06, b - 0.32], [7.7, b - 0.32], [7.7, b + 0.32], [7.06, b + 0.32]], 0.93, 0.98, '#3e4142'), ...nearOnly([{ type: 'scoreLines', faces: [side([7.76, b + 0.38], [7.76, b - 0.38])].map(({ F: X }) => [X.at3(0, 0, 0.15), X.at3(0.76, 0, 0.15), X.at3(0.76, 0, 0.9), X.at3(0, 0, 0.9)]), dir: 'courses', pitch: 0.07, width: 0.03, out: 0.006, colour: '#45484a' } as RoofPart])]),
  ];
};
const sacristy = (): RoofPart[] => {
  const E = REAR_EAST, X = REAR_NORTH, W = REAR_WEST, y = (b: number): number => R.eave + 0.05 + ((b - (R.b0 - 0.3)) * (R.top - R.eave)) / (C.b0 - R.b0 + 0.3);
  const roof = ([[R.a0 - 0.15, R.b0 - 0.3], [R.a1 - 0.25, R.b0 - 0.3], [R.a1 - 0.25, C.b0 + 0.02], [R.a0 - 0.15, C.b0 + 0.02]] as AB[]).map(([a, b]): P3 => [a, b, y(b)]), n = E.F.length;
  const rake = (s: number): number => 4.62 - (s * (4.62 - 3.5)) / n;
  return [
    hull(ROOF, ...roof, ...roof.map(([a, b, v]): P3 => [a, b, v - 0.18])), slates([roof], 0.42, SEAM, { dir: 'ribs', width: 0.045, out: 0.03 }), prism([[R.a0 - 0.15, R.b0 - 0.44], [R.a1 - 0.25, R.b0 - 0.44], [R.a1 - 0.25, R.b0 - 0.3], [R.a0 - 0.15, R.b0 - 0.3]], R.eave - 0.12, R.eave + 0.05, GUTTER),
    ...rows(E.F, R.eave - 0.1, 4.5, (v) => [0, Math.min(n, ((4.55 - v) * n) / (4.62 - 3.5))], { depth: 0.3 }), E.F.solid([[0, rake(0)], [n + 0.08, rake(n + 0.08)], [n + 0.08, rake(n + 0.08) - 0.16], [0, rake(0) - 0.16]], -0.35, 0.08, TRIM2), bar(E.F, n - 0.75, n + 0.2, 2.86, 3.32, 0.06, TRIM, -0.35),
    sheet(E, 0.4, 3.1), sheet(X, 0.4, 3.1), sheet(W, 0.4, 3.1), ...foot(E.F, 0, n, 0.2, 0.06), ...foot(X.F, 0, X.F.length, 0.2, 0.06), ...foot(W.F, 0, W.F.length, 0.2, 0.06),
    ...squares(E.F, [E.s(-15.75), E.s(-16.55)], 0.22, 1.15, 2.5), ...squares(X.F, [X.s(4), X.s(3.3)], 0.22, 1.15, 2.45), ...squares(X.F, [X.s(-0.9), X.s(-1.55), X.s(-2.2)], 0.2, 1.15, 2.45), ...squares(W.F, [W.s(-16.3), W.s(-13)], 0.24, 1.1, 2.4),
    ...pipe([R.a1 - 0.18, R.b0 - 0.12], 3.15), ...nearOnly([bar(X.F, X.s(2.6), X.s(1.9), 0.18, 0.62, 0.03, '#2a2a2a'), bar(X.F, X.s(2.7), X.s(1.8), 0.6, 0.74, 0.08, TRIM), bar(X.F, X.s(6.35), X.s(6.15), 2.35, 2.5, 0.22, WHITE)]),
  ];
};

const garden = (): RoofPart[] => {
  const S = side([-7.35, 14.7], [-5.75, 15.35]), F = S.F, l = F.length;
  const bush = (a: number, b: number, r: number, h: number): RoofPart => hull(BUSH, ...range(8).flatMap((i): P3[] => { const q = (Math.PI * (2 * i + 1)) / 8, c = Math.cos(q), s = Math.sin(q); return [[a + r * 0.6 * c, b + r * 0.6 * s, 0], [a + r * c, b + r * 0.95 * s, h * 0.55], [a + r * 0.82 * c, b + r * 0.8 * s, h]]; }));
  return [
    ...[[-4.0, 17.05, 0.42, 0.85], [-3.0, 17.1, 0.55, 1.2], [-1.75, 17.1, 0.55, 1.25], [0.5, 17.95, 0.42, 1.2], [2.35, 17.95, 0.6, 1.2], [3.8, 17.95, 0.72, 1.2], [6.12, 17.95, 0.4, 1.1]].map(([a, b, r, h]) => bush(a!, b!, r!, h!)),
    bar(F, 0.08, l - 0.08, 0.75, 1.7, 0.03, WHITE, -0.03), ...[0.05, l - 0.05].map((x) => bar(F, x - 0.05, x + 0.05, 0, 1.8, 0.05, WHITE)),
    ...nearOnly([bar(F, 0.18, 0.55, 1.18, 1.58, 0.036, RED), ...lettering(F, 0.62, 1.42, 0.13, 'ST THOMAS', RED, { t: 0.03, deep: 0.04, bold: 0.28 }), ...lettering(F, 0.62, 1.2, 0.13, 'AQUINAS', RED, { t: 0.03, deep: 0.04, bold: 0.28 }), bar(F, 0.18, l - 0.18, 0.92, 0.97, 0.036, '#8a8a88'), bar(F, 0.18, l - 0.4, 1.04, 1.08, 0.036, '#8a8a88')]),
  ];
};

export default {
  osm: 'w28516661',
  name: 'St. Thomas Aquinas Church',
  style: 'blank', wall: STONE, roof: ROOF, trim: TRIM, glass: GLASS, surface: 'rough-stone', mortar: JOINT,
  doors: [{ wall: ab(PORCH.a, PORCH.mid), width: 1.2, height: 2, shape: 'rect' }],
  roofParts: finely([...front(), ...aisle(), ...porch(), ...roofs(), ...bellcote(), ...lane(), ...sacristy(), ...garden()]),
} satisfies BuildingProfile;
