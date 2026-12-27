import type { CrystalPoint } from '../appearance/parts/crystal.ts';
import type { ReliefBar } from '../appearance/parts/relief-panels.ts';
import type { BuildingProfile, FacadeRule, LocalXZ, RoofPart } from '../appearance/profile.ts';
import {
  ab, BEND, BREAST, CHANNEL, DECK, E, HALL_E, HALL_S, HALL_TOP, HALL_W, HEDGES, HEDGE, HOUSE_E, HOUSE_N, HOUSE_S, HOUSE_TOP, HOUSE_W, LEAN_S, LEAN_TOP, MID, N, PARTED, PATIO, PEDESTAL, PIER, PORCH, RETURN_E, RETURN_W,
  SHED_E, SHED_N, SHED_TOP, SIDE, SIDE_CHEEK, SPINE, TAIL_S, TAIL_TOP, TAIL_W, W, wall, WING_E, WING_S, WING_TOP, type AB, type Flight,
} from './kit/faculty-club-plan.ts';
import { nearOnly } from './kit/near-only.ts';
import { archOutline, circle, loft, ringStones, type Face } from './kit/stonework.ts';


const BRICK = '#705247', MORTAR = '#a5998d', ARCH = '#7c5a4d', JOINT = '#a08d7c';
const HOUSE = '#7a4532', BUFF = '#b3a893', BUFF_DIM = '#a59b88';
const STONE = '#b8b0a0', PALE = '#cbc4b5', WORN = '#a29a8a', STEP = '#a7a196';
const CREAM = '#d1ccc0', SOFFIT = '#bab5a9', COPING = '#474c47';
const SASH = '#e2ddcf', GLASS = '#3d474d', DOOR = '#46302a', BRASS = '#a98f55', IRON = '#26282a';
const FELT = '#77736a', SLATE = '#858b87', SLATE_DIM = '#727874', LEAD = '#5d5f5e', TIN = '#a5a8a6', LIGHT = '#cfd0cb', UNIT = '#c4bfb6', DARK = '#3f4244';
const LEAF = '#4d6532', LEAF2 = '#5f7a3b', LEAF3 = '#3f5630', BLOOM = '#b8455c', TIMBER = '#4b3a30', LATTICE = '#86604a', AWNING = '#c9c8c2', PAVER = '#8d7468', RUSTIC = '#b0a488', LAWN = '#5f7040', SOIL = '#5a4c3f';

type Pt = readonly [s: number, y: number];
const range = (n: number): number[] => Array.from({ length: n }, (_, i) => i);
const box = (s: number, w: number, y0: number, y1: number): Pt[] => [[s - w / 2, y0], [s + w / 2, y0], [s + w / 2, y1], [s - w / 2, y1]];
const bar = (F: Face, s0: number, s1: number, y0: number, y1: number, out: number, colour: string, from = -0.05): RoofPart => F.solid([[s0, y0], [s1, y0], [s1, y1], [s0, y1]], from, out, colour);
const at3 = ([a, b]: AB, y: number): CrystalPoint => { const p = ab(a, b); return [p[0], y, p[1]]; };
const solid = (colour: string, corners: readonly (readonly [number, number, number])[]): RoofPart => ({ type: 'crystal', colour, corners: corners.map(([a, b, y]) => at3([a, b], y)) });
const slab = (a0: number, b0: number, a1: number, b1: number, y0: number, y1: number, colour: string): RoofPart =>
  ({ type: 'block', outline: [ab(a0, b0), ab(a1, b0), ab(a1, b1), ab(a0, b1)], y: y0, height: y1 - y0, colour });
const lines = (F: Face, s0: number, s1: number, y0: number, y1: number, t: number, dir: 'courses' | 'ribs', pitch: number, width: number, colour: string, start = 0): RoofPart =>
  ({ type: 'scoreLines', faces: [[F.at3(s0, t, y0), F.at3(s1, t, y0), F.at3(s1, t, y1), F.at3(s0, t, y1)]], dir, pitch, width, colour, start, out: 0.012 });
const course = (F: Face, s0: number, s1: number, y0: number, y1: number, depth: number, out = 0, colour = BRICK): RoofPart =>
  ({ type: 'wallCourse', path: [F.at(s0, out), F.at(s1, out)], y: y0, height: y1 - y0, depth, surface: 'brick', mortar: MORTAR, colour });

const rand = (i: number, n: number): number => { const v = Math.sin((i + 1) * 12.9898 + n * 78.233) * 43758.5453; return v - Math.floor(v); };

const FRONT = wall([E, N], [W, N], [MID, -10]), WEST = wall([W, N], [W, PARTED], [0, -17]), WEST2 = wall([W, PARTED], [W, RETURN_W], [0, -12.5]), EAST = wall([E, RETURN_E], [E, N], [5, -19]);
const C = FRONT.length / 2;
const NEAR = 2.95, ARCHED = 5.42, FAR = 7.82;
const Y = { base: 0.84, string: [4.56, 4.8], thin: [8.36, 8.54], soffit: 9.02, cornice: 9.52, sill: 9.62, coping: [10.3, 10.42] } as const;
interface Row { sill: number; h: number }
const GROUND: Row = { sill: 1.68, h: 2.06 }, FIRST: Row = { sill: 4.88, h: 2.02 }, CELLAR: Row = { sill: 0.16, h: 0.5 }, SASH_W = 1.24, SMALL_W = 1.1;
const ENTRY: Row = { sill: PORCH.floor, h: 2.86 }, ENTRY_W = 1.66, FRENCH: Row = { sill: 4.86, h: 2.12 };

const sash = (F: Face, s: number, { sill: y, h }: Row, w: number, o: { cols?: number; rows?: number; colour?: string } = {}): RoofPart[] => {
  const { cols = 4, rows = 6, colour = SASH } = o, x = w / 2, i = 0.1;
  return [
    ...nearOnly([
      ...[-1, 1].map((k) => F.solid(box(s + k * (x - i / 2), i + 0.02, y, y + h), -0.29, -0.12, colour)), F.solid(box(s, w, y + h - i, y + h), -0.29, -0.12, colour), F.solid(box(s, w, y, y + 0.09), -0.29, -0.1, colour),
      F.solid(box(s, w - 0.1, y + h / 2 - 0.04, y + h / 2 + 0.03), -0.29, -0.17, colour),
    ]),
    lines(F, s - x + i, s + x - i, y, y + h, -0.275, 'ribs', (w - 2 * i) / cols, 0.03, colour), lines(F, s - x + i, s + x - i, y, y + h, -0.272, 'courses', h / rows, 0.03, colour, y % (h / rows)),
  ];
};
const sill = (F: Face, s: number, w: number, y: number, out = 0.14): RoofPart => F.solid(box(s, w + 0.3, y - 0.17, y + 0.01), -0.28, out, STONE);
const soldiers = (F: Face, s: number, w: number, head: number): RoofPart[] => [...nearOnly([F.solid(box(s, w + 0.2, head, head + 0.24), -0.05, 0.035, ARCH)]), lines(F, s - w / 2 - 0.1, s + w / 2 + 0.1, head, head + 0.24, 0.037, 'ribs', 0.076, 0.012, JOINT)];
const flatArch = (F: Face, s: number, w: number, head: number, key: number): RoofPart[] => [
  ...nearOnly([F.solid([[s - w / 2 - 0.02, head], [s + w / 2 + 0.02, head], [s + w / 2 + 0.16, head + 0.34], [s - w / 2 - 0.16, head + 0.34]], -0.05, 0.035, ARCH)]), lines(F, s - w / 2, s + w / 2, head, head + 0.34, 0.037, 'ribs', 0.076, 0.012, JOINT),
  F.solid([[s - 0.1, head - 0.03], [s + 0.1, head - 0.03], [s + 0.15, head + key], [s - 0.15, head + key]], -0.05, 0.09, PALE),
];
const lunette = (F: Face, s: number, y: number): RoofPart[] => {
  const w = 1.36, crown = y + w / 2 + 0.34;
  return [
    F.solid([...archOutline(s, y, w, y + 0.08, w / 2, 10).slice(0, -2), [s + w / 2, y], [s - w / 2, y]], -0.05, 0.035, STONE),
    ...ringStones(F, s, w, y + 0.08, ARCH, { deep: 0.24, out: 0.07, k: 8 }),
    F.solid([[s - 0.13, crown - 0.36], [s + 0.13, crown - 0.36], [s + 0.17, Y.thin[0] + 0.02], [s - 0.17, Y.thin[0] + 0.02]], -0.05, 0.15, PALE),
    ...nearOnly([
      ...ringStones(F, s, w + 0.48, y + 0.08, JOINT, { deep: 0.025, out: 0.05, k: 10 }), ...[-1, 1].map((k) => F.solid(box(s + k * (w / 2 + 0.38), 0.24, y - 0.06, y + 0.14), -0.05, 0.05, STONE)),
      ...range(5).map((i) => { const q = (Math.PI * (i + 0.5)) / 5; return F.solid(circleOn(s - 0.42 * Math.cos(q), y + 0.5 - 0.3 * Math.sin(q), 0.09), 0.03, 0.08, PALE); }),
    ]),
  ];
};
const circleOn = (s: number, y: number, r: number, n = 6): Pt[] => range(n).map((i) => [s + r * Math.cos((2 * Math.PI * i) / n), y + r * Math.sin((2 * Math.PI * i) / n)]);
const windowBox = (F: Face, s: number): RoofPart[] => nearOnly([
  bar(F, s - 0.82, s + 0.82, 1.18, 1.44, 0.4, '#7f7768', 0.06), ...[-0.6, 0.6].map((d) => F.solid([[s + d - 0.05, 0.98], [s + d + 0.05, 0.98], [s + d + 0.05, 1.2], [s + d - 0.05, 1.2]], -0.05, 0.3, IRON)),
  ...range(6).map((i): RoofPart => { const c = s - 0.68 + i * 0.27, h = 0.16 + 0.05 * ((i * 5) % 3); return { type: 'crystal', colour: i % 3 === 1 ? LEAF2 : LEAF, corners: [F.at3(c - 0.18, 0.1, 1.4), F.at3(c + 0.18, 0.1, 1.4), F.at3(c - 0.2, 0.48, 1.34), F.at3(c + 0.2, 0.48, 1.34), F.at3(c - 0.1, 0.16, 1.44 + h), F.at3(c + 0.12, 0.38, 1.42 + h)] }; }),
  ...range(5).map((i) => F.solid(circleOn(s - 0.6 + i * 0.3, 1.52 + 0.04 * (i % 2), 0.06, 5), 0.3, 0.44, i % 2 ? BLOOM : '#d07a80')),
]);
const railing = (path: readonly AB[], y: number, h: number, pitch = 0.115): RoofPart[] => path.slice(1).flatMap((q, i) => {
  const p = path[i]!, l = Math.hypot(q[0] - p[0], q[1] - p[1]), na = (0.02 * (q[1] - p[1])) / l, nb = (-0.02 * (q[0] - p[0])) / l;
  const rail = (y0: number, y1: number): RoofPart => solid(IRON, [p, q].flatMap(([a, b]) => [-1, 1].flatMap((k) => [y0, y1].map((v) => [a + k * na, b + k * nb, v] as const))));
  const side = (u: AB, v: AB): CrystalPoint[] => [at3(u, y + 0.1), at3(v, y + 0.1), at3(v, y + h), at3(u, y + h)];
  return [rail(y + h - 0.045, y + h), ...nearOnly([rail(y + 0.08, y + 0.11), rail(y + h - 0.16, y + h - 0.135)]), { type: 'scoreLines', faces: [side(p, q), side(q, p)], dir: 'ribs', pitch, width: 0.018, out: 0.003, colour: IRON }];
});
const post = (a: number, b: number, y0: number, y1: number, colour = IRON, r = 0.025): RoofPart => slab(a - r, b - r, a + r, b + r, y0, y1, colour);
const balconette = (F: Face, s: number): RoofPart[] => {
  const a = E - s, out = 0.42, x = 0.94;
  return [
    bar(F, s - x - 0.03, s + x + 0.03, 4.8, 4.86, out + 0.04, IRON), ...railing([[a + x, N], [a + x, N - out], [a - x, N - out], [a - x, N]], 4.84, 0.78), ...nearOnly([...[-1, 1].map((k) => post(a + k * x, N - out, 4.84, 5.66)), ...rosette(F, s, 5.22, out + 0.03, 0.2)]),
  ];
};
const rosette = (F: Face, s: number, y: number, t: number, r: number): RoofPart[] => [
  ...range(8).map((i) => { const q0 = (Math.PI * i) / 4, q1 = q0 + Math.PI / 4, p = (g: number, q: number): Pt => [s + g * Math.cos(q), y + g * Math.sin(q)]; return F.solid([p(r - 0.035, q0), p(r, q0), p(r, q1), p(r - 0.035, q1)], t - 0.03, t, IRON); }),
  ...[1, -1].map((k) => F.solid([[s - 0.13 * k - 0.016, y - 0.16], [s - 0.13 * k + 0.016, y - 0.16], [s + 0.13 * k + 0.016, y + 0.16], [s + 0.13 * k - 0.016, y + 0.16]], t - 0.03, t, IRON)),
];

interface Ends { left: boolean; right: boolean }
type Layer = readonly [y0: number, y1: number, out: number, colour: string, near?: boolean];
const mould = (F: Face, layers: readonly Layer[], e: Ends): RoofPart[] => layers.flatMap(([y0, y1, out, colour, near]) => { const p = [bar(F, e.left ? -out : 0, F.length + (e.right ? out : 0), y0, y1, out, colour)]; return near ? nearOnly(p) : p; });
const STRING: Layer[] = [[Y.string[0], Y.string[1], 0.1, STONE], [Y.string[1] - 0.09, Y.string[1] - 0.01, 0.14, PALE, true]];
const THIN: Layer[] = [[Y.thin[0], Y.thin[1], 0.07, STONE]];
const CORNICE: Layer[] = [[8.92, 9.06, 0.09, SOFFIT], [9.06, 9.2, 0.14, SOFFIT], [9.2, 9.36, 0.72, CREAM], [9.36, 9.46, 0.79, CREAM], [9.46, Y.cornice, 0.84, PALE]];
const BRACKET: ReliefBar[] = [[0.24, 0, 0.22, 0.13, 0.5]];
const cornice = (F: Face, e: Ends): RoofPart[] => [
  ...mould(F, CORNICE, e), { type: 'reliefPanels', from: F.at(e.left ? -0.7 : 0.05, 0.13), to: F.at(F.length + (e.right ? 0.7 : -0.05), 0.13), y: 9.07, width: 0.7, panels: [BRACKET], colour: CREAM },
];
const base = (F: Face, e: Ends, gaps: readonly (readonly [number, number])[] = []): RoofPart[] => {
  const cuts = [e.left ? -0.06 : 0, ...gaps.flat(), F.length + (e.right ? 0.06 : 0)], top = CELLAR.sill + CELLAR.h;
  return [
    ...range(cuts.length / 2).map((i) => bar(F, cuts[2 * i]!, cuts[2 * i + 1]!, 0, Y.base, 0.06, WORN)), ...gaps.flatMap(([p, q]) => [bar(F, p, q, 0, CELLAR.sill, 0.06, WORN), bar(F, p, q, top, Y.base, 0.06, WORN)]),
    ...nearOnly([bar(F, cuts[0]!, cuts[cuts.length - 1]!, Y.base - 0.1, Y.base, 0.1, STONE)]),
  ];
};
const parapet = (F: Face, at: readonly number[], e: Ends, y0 = DECK - 0.05): RoofPart[] => {
  const w = 1.16, D = 0.34, cuts = [0, ...at.flatMap((s) => [s - w / 2, s + w / 2]), F.length];
  return [
    course(F, 0, F.length, y0, Y.sill, D), ...range(cuts.length / 2).map((i) => course(F, cuts[2 * i]!, cuts[2 * i + 1]!, Y.sill, Y.coping[0], D)),
    bar(F, e.left ? -0.05 : 0, F.length + (e.right ? 0.05 : 0), Y.coping[0], Y.coping[1], 0.05, COPING, -D - 0.05),
    ...nearOnly(at.flatMap((s) => [
      bar(F, s - w / 2, s + w / 2, Y.sill, Y.sill + 0.07, 0.02, STONE, -D), bar(F, s - w / 2, s + w / 2, Y.coping[0] - 0.07, Y.coping[0], 0.02, STONE, -D),
      ...range(7).flatMap((i) => (i === 0 || i === 6 ? [bar(F, s + (i ? 1 : -1) * (w / 2 - 0.05) - 0.05, s + (i ? 1 : -1) * (w / 2 - 0.05) + 0.05, Y.sill + 0.05, Y.coping[0] - 0.05, -0.06, CREAM, -0.28)] : baluster(F, s + ((i - 3) * w) / 6.4, Y.sill + 0.07, Y.coping[0] - 0.07)))])),
  ];
};
const baluster = (F: Face, x: number, y0: number, y1: number): RoofPart[] => {
  const h = y1 - y0, ring = (r: number, y: number): CrystalPoint[] => range(6).map((i) => F.at3(x + r * Math.cos((Math.PI * i) / 3), -0.17 + r * Math.sin((Math.PI * i) / 3), y));
  return ([[0.035, 0, 0.075, 0.3], [0.075, 0.3, 0.032, 0.82], [0.032, 0.82, 0.055, 1]] as const).map(([r0, p, r1, q]): RoofPart => ({ type: 'crystal', colour: CREAM, corners: [...ring(r0, y0 + p * h), ...ring(r1, y0 + q * h)] }));
};
const pediment = (F: Face, s: number): RoofPart[] => {
  const x = 1.02, y0 = Y.coping[0] - 0.02, rise = 0.42, D = -0.34, n = 8;
  const arc = (grow: number): Pt[] => range(n + 1).map((i) => { const u = -1 + (2 * i) / n; return [s + u * (x + grow), y0 + 0.24 + rise * (1 - u * u) + grow]; });
  const top = arc(0), cap = arc(0.09);
  return [
    F.solid([[s - x, y0], [s + x, y0], ...[...top].reverse()], D, 0.03, BRICK),
    ...range(n).map((i) => F.solid([top[i]!, top[i + 1]!, cap[i + 1]!, cap[i]!], D - 0.03, 0.09, STONE)),
    ...[-1, 1].map((k) => F.solid([[s + k * (x - 0.02), y0], [s + k * (x + 0.5), y0], [s + k * (x + 0.46), y0 + 0.17], [s + k * (x + 0.16), y0 + 0.24], [s + k * (x - 0.02), y0 + 0.36]], D, 0.06, STONE)),
    F.solid([[s - 0.86, 9.72], [s + 0.86, 9.72], [s + 0.86, 10.12], ...range(5).map((i): Pt => { const u = 0.5 - i / 4; return [s + u * 1.72, 10.12 + 0.16 * (1 - 4 * u * u)]; }), [s - 0.86, 10.12]], -0.05, 0.05, STONE),
    ...nearOnly([...range(6).map((i) => { const u0 = -1 + i / 3, u1 = u0 + 1 / 3, y = (u: number): number => 10.16 + 0.18 * (1 - u * u); return F.solid([[s + u0 * 0.9, y(u0)], [s + u1 * 0.9, y(u1)], [s + u1 * 0.95, y(u1) + 0.22], [s + u0 * 0.95, y(u0) + 0.22]], 0, 0.06, ARCH); })]),
  ];
};
const dress = (F: Face, e: Ends, at: readonly number[] = []): RoofPart[] => [...mould(F, STRING, e), ...mould(F, THIN, e), ...cornice(F, e), ...parapet(F, at, e)];
const ivy = (F: Face, patches: readonly (readonly [s0: number, s1: number, y0: number, y1: number])[]): RoofPart[] => nearOnly(patches.flatMap(([s0, s1, y0, y1], k) => range(Math.round((s1 - s0) * (y1 - y0) * 8)).map((i): RoofPart => {
  const f = (n: number): number => rand(i + 131 * k, n), r = 0.13 + 0.17 * f(3), m = Math.min(r, (s1 - s0) / 2), s = s0 + m + f(1) * (s1 - s0 - 2 * m), y = y0 + r + f(2) * (y1 - y0 - 2 * r), t = 0.03 + 0.05 * f(4);
  return { type: 'crystal', colour: [LEAF, LEAF2, LEAF3, '#465c2e'][i % 4]!, corners: [...range(5).map((j) => { const q = (Math.PI * 2 * j) / 5 + 6 * f(5), g = r * (0.7 + 0.45 * f(6 + j)); return F.at3(s + g * Math.cos(q), -0.02, y + g * Math.sin(q)); }), F.at3(s - r * 0.3, t, y + r * 0.2), F.at3(s + r * 0.35, t + 0.03, y - r * 0.25)] };
})));

const front = (): RoofPart[] => {
  const F = FRONT, plain = [C - FAR, C - NEAR, C + NEAR, C + FAR], arched = [C - ARCHED, C + ARCHED], lower = [C - ARCHED, C - NEAR, C + NEAR, C + ARCHED, C + FAR];
  return [
    ...dress(F, { left: true, right: true }, [-7.82, -5.42, -3.02, 3.02, 5.42, 7.82].map((d) => C + d)), ...pediment(F, C), ...base(F, { left: true, right: true }, lower.map((s) => [s - 0.52, s + 0.52] as const)),
    ...lower.flatMap((s) => [...sash(F, s, GROUND, SASH_W), sill(F, s, SASH_W, GROUND.sill), ...flatArch(F, s, SASH_W, GROUND.sill + GROUND.h, 0.56), ...windowBox(F, s), lines(F, s - 0.52, s + 0.52, CELLAR.sill, CELLAR.sill + CELLAR.h, -0.27, 'ribs', 0.21, 0.04, SASH), lines(F, s - 0.52, s + 0.52, CELLAR.sill, CELLAR.sill + CELLAR.h, -0.27, 'courses', 0.25, 0.04, SASH, 0.16)]),
    ...plain.flatMap((s) => [...sash(F, s, FIRST, SASH_W), ...flatArch(F, s, SASH_W, FIRST.sill + FIRST.h, 0.5), F.solid(box(s, 0.74, 8.62, 8.86), -0.05, 0.05, STONE)]),
    ...arched.flatMap((s) => [...sash(F, s, FIRST, SASH_W), ...lunette(F, s, FIRST.sill + FIRST.h), ...balconette(F, s)]),
    ...french(F, C), ...porch(F, C), ...sideDoor(F, E - SIDE.a),
    ...ivy(F, [[C + 8.5, F.length - 0.05, 0.9, 8.3], [C + 6.12, C + 7.1, 0.9, 6.9], [C + 5.9, C + 8.6, 3.95, 4.55], [C - 2.2, C - 1.95, 2, 4], [C + 1.85, C + 2.25, 1, 4.4], [C + 3.7, C + 4.7, 0.9, 3.4]]),
    ...nearOnly([F.solid(box(0.62, 0.2, 2.25, 2.5), 0, 0.05, LIGHT), F.solid(box(0.5, 0.32, 1.75, 2), 0, 0.06, '#d8d8d4')]),
  ];
};
const french = (F: Face, s: number): RoofPart[] => {
  const { sill: y, h } = FRENCH, w = 1.34;
  return [
    ...nearOnly([...[-1, 1].map((k) => F.solid(box(s + k * (w / 2 - 0.06), 0.13, y, y + h), -0.29, -0.12, SASH)), F.solid(box(s, w, y + h - 0.11, y + h), -0.29, -0.12, SASH), F.solid(box(s, w, y, y + 0.2), -0.29, -0.14, SASH), F.solid(box(s, 0.19, y, y + h), -0.29, -0.14, SASH)]),
    lines(F, s - w / 2, s + w / 2, y, y + h, -0.275, 'ribs', w / 4, 0.03, SASH), lines(F, s - w / 2, s + w / 2, y, y + h, -0.272, 'courses', h / 5, 0.03, SASH, y % (h / 5)), ...lunette(F, s, y + h - 0.04),
  ];
};
const stairs = (f: Flight): RoofPart[] => [
  slab(f.a - f.half[0]!, N - f.landing, f.a + f.half[0]!, N + 0.05, 0, f.floor, STEP),
  ...f.tops.map((top, i) => slab(f.a - f.half[i]!, N - f.landing - (i + 1) * f.run, f.a + f.half[i]!, N - f.landing - i * f.run + 0.15, 0, top, i % 2 ? STEP : '#b1aba0')),
  ...nearOnly(f.tops.map((top, i) => slab(f.a - f.half[i]! - 0.01, N - f.landing - (i + 1) * f.run - 0.03, f.a + f.half[i]! + 0.01, N - f.landing - (i + 1) * f.run + 0.06, top - 0.05, top + 0.004, '#bbb5a9'))),
];
const handrail = (a: number, f: Flight, foot: number): RoofPart[] => {
  const b0 = N - f.landing - 0.1, b1 = N - f.landing - f.tops.length * f.run + 0.12, y0 = f.floor + 0.9, y1 = foot + 0.92, r = 0.022;
  const run = (p: readonly [number, number], q: readonly [number, number], h: number): RoofPart => solid(IRON, [p, q].flatMap(([b, y]) => [-r, r].flatMap((d) => [[a + d, b, y], [a + d, b, y + h]] as const)));
  return [run([b0 + 0.3, y0], [b0, y0], 0.045), run([b0, y0], [b1, y1], 0.045), post(a, b0, f.floor - 0.2, y0 + 0.02), post(a, b1, 0.1, y1 + 0.02), ...nearOnly([run([b1, y1], [b1 - 0.2, y1 - 0.04], 0.04), run([b1 - 0.2, y1 - 0.14], [b1 - 0.17, y1 - 0.04], 0.04), run([b1 - 0.08, y1 - 0.14], [b1 - 0.2, y1 - 0.14], 0.04)])];
};
const porch = (F: Face, s: number): RoofPart[] => {
  const x = 1.37, t = 1.2, foot = PEDESTAL.top, soffit = 3.95, frieze = 4.42, top = 4.84, r = 0.2, deep = 1.44, half = 1.66;
  const disc = (u: number, r0: number, y0: number, r1: number, y1: number, colour: string, n = 12): RoofPart => { const c: LocalXZ = F.at(u, t); return loft(circle(c, r0, n), y0, circle(c, r1, n), y1, colour); };
  const plate = (u: number, h: number, y0: number, y1: number, colour: string): RoofPart => F.solid(box(u, 2 * h, y0, y1), t - h, t + h, colour);
  const column = (u: number): RoofPart[] => [
    disc(u, r, foot + 0.2, r * 0.98, foot + 1, PALE), disc(u, r * 0.98, foot + 1, r * 0.83, soffit - 0.24, PALE), plate(u, 0.27, foot, foot + 0.1, STONE), plate(u, 0.26, soffit - 0.09, soffit, STONE),
    ...nearOnly([disc(u, 0.26, foot + 0.1, 0.25, foot + 0.2, STONE), disc(u, r * 0.84, soffit - 0.4, r * 0.95, soffit - 0.36, STONE), disc(u, r * 0.84, soffit - 0.25, 0.25, soffit - 0.09, STONE)]),
  ];
  const y = ENTRY.sill, w = ENTRY_W, leaf = y + 2.12, head = y + ENTRY.h;
  return [
    ...stairs(PORCH), ...handrail(MID - PORCH.half[0]! + 0.08, PORCH, 0.18), ...handrail(MID + PORCH.half[0]! - 0.08, PORCH, 0.18),
    ...[-1, 1].flatMap((k) => [
      slab(MID + k * PEDESTAL.in, N - PEDESTAL.deep, MID + k * PEDESTAL.out, N + 0.05, 0, foot - 0.12, WORN), slab(MID + k * (PEDESTAL.in - 0.01), N - PEDESTAL.deep - 0.04, MID + k * (PEDESTAL.out + 0.04), N + 0.05, foot - 0.12, foot, STONE),
      ...nearOnly([slab(MID + k * (PEDESTAL.in - 0.005), N - PEDESTAL.deep - 0.012, MID + k * (PEDESTAL.out + 0.012), N, 0.56, 0.58, '#8c8577')]), ...column(s + k * x),
      F.solid(box(s + k * 1.42, 0.5, foot - 0.02, soffit), -0.05, 0.16, STONE), F.solid(box(s + k * 1.02, 0.4, y, soffit), -0.05, 0.05, WORN), F.solid(box(s + k * (w / 2 + 0.02), 0.06, y, head), -0.29, 0, STONE),
      ...nearOnly([F.solid(box(s + k * (w / 2 + 0.1), 0.18, y, head + 0.06), 0, 0.11, STONE), F.solid(box(s + k * 1.42, 0.58, soffit - 0.2, soffit), 0, 0.22, PALE), F.solid(box(s + k * 1.42, 0.58, foot - 0.02, foot + 0.18), 0, 0.22, PALE)]),
    ]),
    F.solid(box(s, 3.34, head, soffit + 0.05), -0.05, 0.05, STONE), F.solid(box(s, w, head - 0.03, head + 0.01), -0.29, 0, WORN),
    ...nearOnly([
      F.solid(box(s, w, y, y + 0.24), -0.29, -0.2, DOOR), F.solid(box(s, w, leaf - 0.1, leaf + 0.1), -0.29, -0.14, DOOR), F.solid(box(s, w, head - 0.1, head), -0.29, -0.14, DOOR), ...[-1, 1].flatMap((k) => [F.solid(box(s + k * (w / 2 - 0.09), 0.18, y, head), -0.29, -0.2, DOOR), F.solid(box(s + k * (w / 4 - 0.02), w / 2 - 0.12, y + 0.03, y + 0.25), -0.2, -0.17, BRASS)]),
      F.solid(box(s, 0.22, y, leaf), -0.29, -0.19, DOOR), F.solid(box(s, 0.02, y, leaf), -0.19, -0.18, '#2a1c18'), F.solid(box(s - 0.06, 0.05, y + 0.95, y + 1.25), -0.19, -0.13, BRASS),
      F.solid(box(s, 0.02, 3.6, soffit), 0.7, 0.72, IRON), F.solid([[s - 0.07, 3.3], [s + 0.07, 3.3], [s + 0.12, 3.54], [s - 0.12, 3.54]], 0.6, 0.83, '#d9cfae'), F.solid([[s - 0.14, 3.54], [s + 0.14, 3.54], [s + 0.03, 3.66], [s - 0.03, 3.66]], 0.58, 0.85, IRON),
    ]),
    lines(F, s - w / 2, s + w / 2, leaf + 0.1, head - 0.1, -0.272, 'ribs', w / 6, 0.04, DOOR), ...[-1, 1].flatMap((k) => [lines(F, s + k * w / 4 - 0.24, s + k * w / 4 + 0.24, y + 0.24, leaf - 0.1, -0.272, 'ribs', 0.24, 0.025, DOOR), lines(F, s + k * w / 4 - 0.24, s + k * w / 4 + 0.24, y + 0.24, leaf - 0.1, -0.272, 'courses', 0.36, 0.025, DOOR, y % 0.36)]),
    F.solid(box(s, 2 * half, soffit, frieze), -0.05, deep, STONE), F.solid(box(s, 2 * half + 0.1, frieze - 0.02, frieze + 0.08), -0.05, deep + 0.05, WORN), F.solid(box(s, 2 * half + 0.62, frieze + 0.14, frieze + 0.3), -0.05, deep + 0.34, STONE), F.solid(box(s, 2 * half + 0.74, frieze + 0.3, top - 0.05), -0.05, deep + 0.4, PALE), F.solid(box(s, 2 * half + 0.8, top - 0.05, top), -0.05, deep + 0.43, LEAD),
    ...nearOnly([
      F.solid(box(s, 2 * half + 0.05, soffit + 0.13, soffit + 0.16), 0, deep + 0.025, WORN), F.solid(box(s, 2.3, soffit + 0.22, frieze - 0.06), deep, deep + 0.025, PALE), F.solid(box(s, 2 * half + 0.14, frieze + 0.08, frieze + 0.15), 0, deep + 0.1, STONE),
      ...[-1, 1].flatMap((k) => range(3).map((i) => F.solid(box(s + k * (half - 0.09 - i * 0.11), 0.06, soffit + 0.18, frieze - 0.03), deep, deep + 0.04, PALE))),
    ]),
    { type: 'reliefPanels', from: F.at(s - half - 0.2, deep + 0.08), to: F.at(s + half + 0.2, deep + 0.08), y: frieze + 0.07, width: 0.46, panels: [[[0.12, 0, 0.2, 0.08, 0.2]]], colour: PALE },
    ...railing([[MID + half - 0.05, N], [MID + half - 0.05, N - deep], [MID - half + 0.05, N - deep], [MID - half + 0.05, N]], top, 0.86, 0.12), ...nearOnly([...[-1, 1].map((k) => post(MID + k * (half - 0.05), N - deep, top, top + 0.92, IRON, 0.03)), ...rosette(F, s, top + 0.45, deep + 0.03, 0.26)]),
  ];
};
const sideDoor = (F: Face, s: number): RoofPart[] => {
  const y = SIDE.floor, w = 1.08, head = 3.36, x = w / 2;
  return [
    ...stairs(SIDE),
    ...[-1, 1].flatMap((k) => [
      slab(SIDE.a + k * SIDE_CHEEK.in, N - SIDE_CHEEK.deep, SIDE.a + k * SIDE_CHEEK.out, N + 0.05, 0, SIDE_CHEEK.top, WORN), slab(SIDE.a + k * (SIDE_CHEEK.in - 0.01), N - SIDE_CHEEK.deep - 0.03, SIDE.a + k * (SIDE_CHEEK.out + 0.03), N + 0.05, SIDE_CHEEK.top, SIDE_CHEEK.top + 0.1, STONE),
      F.solid(box(s + k * (x + 0.17), 0.34, y, head + 0.02), -0.05, 0.1, STONE), F.solid(box(s + k * (x + 0.01), 0.06, y, head), -0.29, 0, PALE),
    ]),
    F.solid(box(s, w + 0.68, head, head + 0.34), -0.05, 0.1, STONE), F.solid(box(s, w + 0.9, head + 0.34, head + 0.42), -0.05, 0.24, PALE), F.solid(box(s, w + 1.04, head + 0.42, head + 0.52), -0.05, 0.36, WORN),
    ...nearOnly([
      F.solid(box(s, 0.28, head + 0.06, head + 0.26), 0.1, 0.3, IRON), F.solid(box(s, 0.22, head + 0.02, head + 0.07), 0.12, 0.28, '#e6e0cc'), ...[-1, 1].map((k) => F.solid(box(s + k * (x + 0.17), 0.4, head - 0.02, head + 0.36), 0, 0.17, STONE)),
      F.solid(box(s, w, y, y + 0.26), -0.29, -0.2, DOOR), F.solid(box(s, w, head - 0.14, head), -0.29, -0.2, DOOR), ...[-1, 1].map((k) => F.solid(box(s + k * (x - 0.07), 0.14, y, head), -0.29, -0.2, DOOR)), F.solid(box(s - 0.4, 0.05, y + 1, y + 1.2), -0.2, -0.13, BRASS),
    ]),
    lines(F, s - x, s + x, y + 0.26, head - 0.14, -0.272, 'ribs', (w - 0.28) / 3, 0.045, DOOR), lines(F, s - x, s + x, y + 0.26, head - 0.14, -0.27, 'courses', 0.318, 0.045, DOOR, (y + 0.26) % 0.318),
  ];
};
const garden = (): RoofPart[] => {
  const pier = (k: number): RoofPart[] => {
    const a = MID + k * PIER.d, h = PIER.half, y = PIER.top + 0.1, c = ab(a, PIER.b), G = wall([a + h + 0.02, PIER.b - h - 0.02], [a - h - 0.02, PIER.b - h - 0.02], [a, PIER.b]), m = G.length / 2;
    const turn = (r0: number, y0: number, r1: number, y1: number, colour = PALE): RoofPart => loft(circle(c, r0, 12), y + y0, circle(c, r1, 12), y + y1, colour);
    return [
      slab(a - h - 0.02, PIER.b - h - 0.02, a + h + 0.02, PIER.b + h + 0.02, 0, PIER.top + 0.03, RUSTIC), slab(a - h - 0.1, PIER.b - h - 0.1, a + h + 0.1, PIER.b + h + 0.1, PIER.top + 0.03, y, STONE),
      turn(0.14, 0.06, 0.3, 0.36), turn(0.3, 0.36, 0.31, 0.62), turn(0.26, 0.5, 0.04, 1.3, LEAF3),
      ...nearOnly([
        turn(0.24, 0, 0.22, 0.06), turn(0.21, 0.06, 0.13, 0.14), turn(0.31, 0.62, 0.34, 0.7), turn(0.325, 0.5, 0.325, 0.54, STONE), turn(0.24, 0.72, 0.17, 0.98, LEAF), ...[0, 1, 2, 3].map((i) => bar(G, 0, G.length, 0.28 * (i + 1) - 0.01, 0.28 * (i + 1) + 0.01, 0.012, '#857b66', -0.76)),
        ...[G, wall([a + (k > 0 ? -1 : 1) * (h + 0.02), PIER.b + (k > 0 ? -1 : 1) * (h + 0.02)], [a + (k > 0 ? -1 : 1) * (h + 0.02), PIER.b + (k > 0 ? 1 : -1) * (h + 0.02)], [a, PIER.b])].flatMap((Q) => range(8).map((i) => { const row = Math.floor(i / 2), cut = row % 2 ? 0.46 : 0.31, [u0, u1] = i % 2 ? [cut + 0.02, G.length - 0.01] : [0.01, cut]; return bar(Q, u0!, u1!, 0.28 * row + 0.02, 0.28 * row + 0.26, 0.015 + 0.012 * rand(i, 9), ['#bdae8c', '#a3967c', '#c4b491', '#9c9180', '#b2a27f'][(i * 3 + row) % 5]!, -0.02); })),
        bar(G, m - 0.3, m + 0.3, 0.6, 0.94, 0.05, BRASS), bar(G, m - 0.285, m + 0.285, 0.615, 0.925, 0.056, '#1d2320'), ...(k > 0 ? [0.8, 0.69] : [0.83, 0.75, 0.67]).map((v, i) => bar(G, m - 0.2 + 0.05 * (i % 2), m + 0.2 - 0.05 * (i % 2), v, v + 0.022, 0.062, BRASS)),
      ]),
    ];
  };
  return [
    ...pier(1), ...pier(-1),
    ...HEDGES.flatMap((h) => {
      const a0 = h[0]![0], b0 = Math.min(h[0]![1], h[2]![1]), a1 = h[1]![0], b1 = Math.max(h[0]![1], h[2]![1]), g = 0.05;
      const long = a1 - a0 > b1 - b0, n = Math.round((long ? a1 - a0 : b1 - b0) / 0.42);
      return [
        solid('#465c2e', [...rectAt(a0, b0, a1, b1, 0), ...rectAt(a0, b0, a1, b1, HEDGE.top - 0.12), ...rectAt(a0 + g, b0 + g, a1 - g, b1 - g, HEDGE.top)]),
        ...nearOnly(range(n * 9).map((i) => {
          const f = (k: number): number => rand(i, k), side = i % 3, r = 0.1 + 0.13 * f(3), u = 0.03 + 0.94 * f(1), t = 0.02 + 0.04 * f(4), y = side === 2 ? HEDGE.top : 0.12 + 0.9 * f(2), across = side === 2 ? 0.1 + 0.8 * f(2) : side;
          const a = long ? a0 + u * (a1 - a0) : a0 + across * (a1 - a0), b = long ? b0 + across * (b1 - b0) : b0 + u * (b1 - b0), ring = range(5).map((j) => { const q = (2 * Math.PI * j) / 5 + 6 * f(5), g = r * (0.7 + 0.5 * f(6 + j)); return [g * Math.cos(q), g * Math.sin(q)] as const; });
          const put = (p: number, q: number, d: number): CrystalPoint => (side === 2 ? at3([a + p, b + q], y + d) : long ? at3([a + p, b + (side ? d : -d)], y + q) : at3([a + (side ? d : -d), b + p], y + q));
          return { type: 'crystal' as const, colour: [LEAF, LEAF3, '#465c2e', '#54702f'][i % 4]!, corners: [...ring.map(([p, q]) => put(p, q, -0.03)), put(-r * 0.3, r * 0.2, t), put(r * 0.35, -r * 0.2, t)] };
        })),
      ];
    }),
    { type: 'block', outline: [ab(MID - 1, PIER.b - 0.9), ab(MID + 1, PIER.b - 0.9), ab(MID + 1, -24), ab(MID + 1.9, -22.7), ab(MID + 1.9, -22.2), ab(MID - 1.9, -22.2), ab(MID - 1.9, -22.7), ab(MID - 1, -24)], y: 0, height: 0.05, colour: '#a39c93' },
    ...([[HEDGE.west, MID - 1.9], [MID + 1.9, HEDGE.east - 0.8]] as const).flatMap(([p, q]) => [slab(p, HEDGE.b1 - 0.05, q, N - 0.9, 0, 0.025, LAWN), slab(p, N - 0.95, q, N + 0.02, 0, 0.04, SOIL)]),
    slab(MID - 1.95, HEDGE.b1 - 0.05, MID + 1.95, -22.4, 0, 0.025, LAWN), slab(W - 1.35, N - 0.9, W + 0.02, RETURN_W - 0.1, 0, 0.04, SOIL),
    ...shrubs([MID - 9, N - 0.7], [MID - 2.4, N - 0.7], 0, 0.75, 9), ...shrubs([MID + 2.4, N - 0.7], [MID + 5.9, N - 0.7], 0, 0.75, 5), ...shrubs([W - 0.7, N + 0.4], [W - 0.7, RETURN_W - 0.5], 0, 1.05, 7),
  ];
};
const rectAt = (a0: number, b0: number, a1: number, b1: number, y: number): [number, number, number][] => [[a0, b0, y], [a1, b0, y], [a1, b1, y], [a0, b1, y]];
const shrubs = (p: AB, q: AB, y: number, size: number, n: number): RoofPart[] => nearOnly(range(3 * n).map((i) => {
  const f = n > 1 ? Math.floor(i / 3) / (n - 1) : 0.5, r = size * (0.27 + 0.12 * rand(i, 1)), away = (k: number): number => size * 0.5 * (rand(i, k) - 0.5), h = r * (1.5 + 0.8 * rand(i, 4));
  const c = ab(p[0] + (q[0] - p[0]) * f + away(2), p[1] + (q[1] - p[1]) * f + away(3));
  return { type: 'crystal', colour: [LEAF, LEAF2, LEAF3, '#54702f'][(i * 7) % 4]!, corners: [[0.8, 0], [1, 0.45], [0.55, 0.9]].flatMap(([g, v]) => circle(c, r * g!, 6, i + 2 * v!).map(([x, z], k): CrystalPoint => [x, y + h * (v! + (v ? 0.14 * (rand(i, 20 + k) - 0.5) : 0)), z])) };
}));

const RETURN_BAY = 1.41, HALL_WALL = wall([HALL_W, RETURN_W], [HALL_W, HALL_S], [0, 0]);
const HALLS = [[RETURN_W, -0.3, 3, 3.1], [-0.3, HALL_S, 5, 2.9]] as const;
const TALL: Row = { sill: 1.3, h: 2.4 }, UPPER: Row = { sill: 5.05, h: 1.7 };
const ends = (): RoofPart[] => {
  const x = WEST2.length, breast = PARTED - BREAST;
  return [
    ...dress(WEST, { left: false, right: false }), ...dress(WEST2, { left: false, right: true }), ...base(WEST, { left: false, right: false }), ...base(WEST2, { left: false, right: true }), ...dress(EAST, { left: true, right: false }), ...base(EAST, { left: true, right: false }),
    ...[RETURN_BAY, WEST.length - RETURN_BAY].flatMap((s) => [...sash(WEST, s, GROUND, SMALL_W), sill(WEST, s, SMALL_W, GROUND.sill), ...flatArch(WEST, s, SMALL_W, GROUND.sill + GROUND.h, 0.34), ...sash(WEST, s, FIRST, SMALL_W), ...flatArch(WEST, s, SMALL_W, FIRST.sill + FIRST.h, 0.34)]),
    course(WEST2, -breast, x, Y.base, Y.soffit - 0.1, 0.2, 0.09), course(wall([W, BREAST + 0.28], [W, RETURN_W + 0.02], [0, -12]), 0, RETURN_W - BREAST - 0.26, DECK - 0.1, 12, 0.95, 0.06),
    slab(W - 0.14, BREAST + 0.2, W + 0.98, RETURN_W + 0.1, 11.9, 12.12, WORN), slab(W + 0.14, BREAST + 0.55, W + 0.68, RETURN_W - 0.3, 12.1, 12.42, '#a35a40'), slab(W + 0.04, BREAST + 0.45, W + 0.78, RETURN_W - 0.2, 12.42, 12.5, IRON),
    ...nearOnly([slab(W - 0.18, RETURN_W + 0.02, W - 0.08, RETURN_W + 0.12, 0.2, 9.1, CREAM)]),
  ];
};
const westSide = (): RoofPart[] => {
  const F = HALL_WALL, step = -0.3 - RETURN_W;
  return [
    ...HALLS.flatMap(([p, q, n, d]) => { const F = wall([HALL_W, p], [HALL_W, q], [0, (p + q) / 2]); return range(n).flatMap((i) => { const s = F.length / 2 + (i - (n - 1) / 2) * d; return [...sash(F, s, TALL, 1.24, { rows: 8 }), sill(F, s, 1.24, TALL.sill, 0.1), ...soldiers(F, s, 1.24, TALL.sill + TALL.h), ...sash(F, s, UPPER, 0.95, { cols: 3, rows: 4 }), ...soldiers(F, s, 0.95, UPPER.sill + UPPER.h), ...nearOnly([sill(F, s, 0.95, UPPER.sill, 0.08)])]; }); }),
    course(F, 0, step, DECK - 0.02, 9.1, 0.3), bar(F, 0, step + 0.05, 9.1, 9.18, 0.05, COPING, -0.36), course(F, step, F.length, HALL_TOP - 0.02, 8.32, 0.3), bar(F, step, F.length + 0.06, 8.32, 8.4, 0.05, COPING, -0.36),
    ...terrace(),
  ];
};
const terrace = (): RoofPart[] => {
  const { a: out, b0, b1, top } = PATIO, bays = 6, from = 0.9, pitch = (b1 - 0.4 - from) / bays, high = 3.98, low = 2.95, inner = HALL_W - 0.12, edge = out + 0.25;
  const y = (a: number): number => low + ((high - low) * (a - edge)) / (inner - edge), beam = (b: number): RoofPart => solid(TIMBER, [[edge, b - 0.06, low], [edge, b + 0.06, low], [inner, b - 0.06, high], [inner, b + 0.06, high], [edge, b - 0.06, low + 0.18], [edge, b + 0.06, low + 0.18], [inner, b - 0.06, high + 0.18], [inner, b + 0.06, high + 0.18]]);
  const table = (a: number, b: number, i: number): RoofPart[] => {
    const c = ab(a, b), chair = (d: number, e: number): RoofPart[] => [slab(a + d - 0.22, b + e - 0.22, a + d + 0.22, b + e + 0.22, top + 0.4, top + 0.46, DARK), slab(a + d - 0.22, b + e + (e > 0 ? 0.17 : -0.22), a + d + 0.22, b + e + (e > 0 ? 0.22 : -0.17), top, top + 0.85, DARK)];
    return [slab(a - 0.5, b - 0.38, a + 0.5, b + 0.38, top + 0.7, top + 0.75, i % 2 ? '#b8ab98' : '#a89d8c'), post(a, b, top, top + 0.7, DARK, 0.06), ...chair(-0.02, -0.72), ...chair(0.02, 0.72), ...(i === 0 ? [post(a, b, top + 0.7, top + 2.45, TIMBER, 0.025), loft(circle(c, 1.25, 8), top + 2.1, circle(c, 0.05, 8), top + 2.55, '#d9d5c9')] : [])];
  };
  return [
    slab(out + 0.04, b0 + 0.04, HALL_W + 0.02, b1 - 0.04, 0, top, PAVER),
    ...range(bays + 1).flatMap((i) => { const b = from + i * pitch; return [beam(b), slab(edge - 0.07, b - 0.07, edge + 0.07, b + 0.07, 0, low + 0.05, TIMBER)]; }), slab(edge - 0.08, from, edge + 0.08, b1 - 0.4, low - 0.05, low + 0.16, TIMBER), slab(inner - 0.02, from, HALL_W + 0.02, b1 - 0.4, high - 0.02, high + 0.2, TIMBER),
    ...range(bays).map((i) => { const p = from + i * pitch + 0.1, q = p + pitch - 0.2, g = 0.24; return solid(i % 3 === 1 ? '#bdc3c4' : AWNING, [edge, inner].flatMap((a) => [[a, p, y(a) + g], [a, q, y(a) + g], [a, p, y(a) + g + 0.05], [a, q, y(a) + g + 0.05]] as const)); }),
    slab(out, b0, out + 0.18, b1, 0, 0.72, WORN), ...shrubs([out + 0.55, 0.4], [out + 0.55, b1 - 1.2], 0.2, 0.95, 11), slab(out, b1 - 0.16, HALL_W - 1.3, b1, 0, 0.95, WORN), slab(HALL_W - 1.2, b1 - 0.14, HALL_W - 0.05, b1 - 0.06, 0.05, 1.15, DARK),
    slab(out, b0, HALL_W - 1.5, b0 + 0.06, 0.1, 1.85, LATTICE), ...[out + 0.06, -11, -9.2, HALL_W - 1.45, HALL_W - 0.1].map((a) => slab(a - 0.05, b0 - 0.03, a + 0.05, b0 + 0.09, 0, 1.95, '#7c4b33')), slab(HALL_W - 1.4, b0, HALL_W - 0.14, b0 + 0.05, 0.12, 1.75, '#8a5338'),
    lines(wall([HALL_W - 1.5, b0 - 0.005], [out, b0 - 0.005], [-10, 5]), 0.05, 4.9, 1.1, 1.8, 0.004, 'ribs', 0.14, 0.07, '#6b4632'), lines(wall([HALL_W - 1.5, b0 - 0.005], [out, b0 - 0.005], [-10, 5]), 0.05, 4.9, 0.12, 1.1, 0.004, 'ribs', 0.3, 0.02, '#6b4632'),
    ...shrubs([HALL_W - 0.6, 0], [HALL_W - 0.6, 13.6], top, 0.9, 11), ...nearOnly([[-9.2, 0.2], [-11, 3.6], [-9, 5.4], [-11.2, 7.6], [-9.1, 9.6], [-11, 12], [-9.2, 14]].flatMap(([a, b], i) => table(a!, b!, i))),
  ];
};

const back = (): RoofPart[] => {
  const S = wall([HALL_W, HALL_S], [HALL_E, HALL_S], [0, 5]), L = wall([HALL_W, LEAN_S], [HALL_E, LEAN_S], [0, 15]), K = wall([HALL_E, WING_S], [WING_E, WING_S], [8, 10]), EK = wall([WING_E, SHED_N], [WING_E, TAIL_S], [8, 3]), EH = wall([HALL_E, HALL_S], [HALL_E, -4.4], [0, 5]);
  const G = wall([WING_E, WING_S - 0.1], [SHED_E, WING_S - 0.1], [14, 10]), H = wall([SHED_E, WING_S - 0.1], [SHED_E, SHED_N], [14, 10]), J = wall([SHED_E, SHED_N], [WING_E, SHED_N], [14, 10]);
  const cap = (F: Face, y0: number, y1: number, e: Ends = { left: true, right: true }): RoofPart[] => [bar(F, 0, F.length, y0 - 0.02, y1, 0.01, BUFF_DIM, -0.28), bar(F, e.left ? -0.07 : 0, F.length + (e.right ? 0.07 : 0), y1, y1 + 0.16, 0.07, COPING, -0.34)];
  return [
    ...cap(S, HALL_TOP, 8.24), ...cap(EH, HALL_TOP, 8.24, { left: true, right: false }), ...cap(K, WING_TOP, 5.5, { left: false, right: true }), ...cap(EK, WING_TOP, 5.5, { left: true, right: false }), ...cap(G, SHED_TOP, 4.66), ...cap(H, SHED_TOP, 4.66), ...cap(J, SHED_TOP, 4.66),
    { type: 'crystal', colour: '#9d9e97', corners: [L.at3(-0.1, 0.16, 3.94), L.at3(L.length + 0.02, 0.16, 3.94), L.at3(-0.1, 0.16, 4.06), L.at3(L.length + 0.02, 0.16, 4.06), L.at3(-0.1, -1.52, 4.3), L.at3(L.length + 0.02, -1.52, 4.3), L.at3(-0.1, -1.52, 3.9), L.at3(L.length + 0.02, -1.52, 3.9)] }, bar(L, -0.04, L.length, 3.76, 3.95, 0.1, DARK),
    ...[6.05, 8.35].flatMap((s) => [bar(L, s - 1, s + 1, 0, 2.35, 0.03, DARK), lines(L, s - 0.98, s + 0.98, 0.02, 2.3, 0.032, 'courses', 0.15, 0.03, '#2b2e30')]), ...nearOnly([...[5, 7.2, 9.4].map((s) => bar(L, s - 0.05, s + 0.05, 0, 2.45, 0.07, BUFF_DIM)), bar(L, 5, 9.4, 2.35, 2.45, 0.08, BUFF_DIM), L.solid(circleOn(5.6, 3.05, 0.17, 8), 0, 0.22, IRON),
      bar(S, 0.7, 0.8, 4.3, 8, 0.1, DARK), bar(L, 0.4, 0.5, 0, 3.8, 0.1, DARK), bar(S, S.length - 0.6, S.length - 0.5, 4.3, 8, 0.1, BUFF_DIM)]),
    bar(L, 0.3, 4.4, 0, 0.62, 1.55, WORN, 1.3), ...[0, 1].flatMap((i) => [slab(HALL_E - 0.95, LEAN_S + 0.5 + i * 0.95, HALL_E - 0.1, LEAN_S + 1.3 + i * 0.95, 0.05, 1.05, '#33557f'), slab(HALL_E - 1, LEAN_S + 0.46 + i * 0.95, HALL_E - 0.06, LEAN_S + 1.34 + i * 0.95, 1.05, 1.13, '#274468')]),
    bar(K, 1.2, 4, 0, 2.6, 0.03, DARK), lines(K, 1.25, 3.95, 0.02, 2.55, 0.032, 'courses', 0.17, 0.03, '#2b2e30'), bar(K, 0.5, K.length - 0.3, 2.95, 3.1, 1.1, LEAD), bar(K, 5.2, 6.1, 0.1, 2.2, 0.04, '#6d6f6c'), bar(H, 3.1, 4.1, 0, 2.15, 0.04, '#6d6f6c'), bar(H, 5.4, 8.2, 0, 2.5, 0.03, '#7a7c78'), lines(H, 5.45, 8.15, 0.02, 2.45, 0.032, 'courses', 0.2, 0.03, '#5c5e5b'),
    ...nearOnly([bar(EK, 1.1, 1.2, 0, 5.2, 0.1, DARK), bar(H, 0.6, 0.7, 0, 4.5, 0.1, DARK)]),
    slab(HALL_E - 0.03, 4.7, HALL_E + 0.42, 5.4, WING_TOP, 9.35, BUFF), slab(HALL_E - 0.08, 4.62, HALL_E + 0.47, 5.48, 9.35, 9.47, WORN), slab(HALL_E + 0.05, 4.85, HALL_E + 0.33, 5.25, 9.45, 9.85, IRON),
  ];
};

const HOUSE_WALL = wall([HOUSE_E, HOUSE_S], [HOUSE_E, RETURN_E], [6, -12]), TAIL_WALL = wall([HOUSE_E - 0.15, TAIL_S], [HOUSE_E - 0.15, HOUSE_S], [6, -3]), GABLE = wall([TAIL_W, TAIL_S], [HOUSE_E - 0.15, TAIL_S], [8, -3]);
const OLD = '#8d8272', EAVE = 7.98, TAIL_EAVE = 7.38, OLD_LOW: Row = { sill: 1.7, h: 1.85 }, OLD_UP: Row = { sill: 4.95, h: 1.75 };
const house = (): RoofPart[] => {
  const ridge = 7.75, r0 = -14.3, r1 = -9.7, high = 11.6, out = 0.42, tail = 8.62, tailHigh = 10.35;
  const eaves = (F: Face, y: number, s0: number, s1: number): RoofPart[] => [bar(F, s0, s1, y - 0.16, y + 0.02, out, '#4a3a33'), ...nearOnly([bar(F, s0, s1, y - 0.06, y + 0.08, out + 0.1, '#5a5048', out - 0.02)])];
  const chimney = (a: number, b: number, da: number, db: number, y0: number, y1: number): RoofPart[] => [slab(a - da, b - db, a + da, b + db, y0, y1, HOUSE), slab(a - da - 0.07, b - db - 0.07, a + da + 0.07, b + db + 0.07, y1 - 0.02, y1 + 0.16, WORN), ...nearOnly([slab(a - da - 0.04, b - db - 0.04, a + da + 0.04, b + db + 0.04, y1 - 0.42, y1 - 0.32, '#6e3b2d'), post(a, b, y1 + 0.1, y1 + 0.5, '#a35a40', 0.13)])];
  const old = (F: Face, s: number, r: Row, w: number): RoofPart[] => [...sash(F, s, r, w, { cols: 2, rows: 2, colour: OLD }), ...nearOnly([sill(F, s, w, r.sill, 0.1), F.solid([[s - w / 2 - 0.12, r.sill + r.h], [s + w / 2 + 0.12, r.sill + r.h], [s + w / 2 + 0.12, r.sill + r.h + 0.2], [s, r.sill + r.h + 0.36], [s - w / 2 - 0.12, r.sill + r.h + 0.2]], -0.05, 0.04, '#8a4d3b')])];
  const e = HOUSE_WALL.length / 2, t = TAIL_WALL.length / 2;
  return [
    solid(SLATE, [...rectAt(HOUSE_W, HOUSE_N, HOUSE_E + out, HOUSE_S + 0.3, EAVE - 0.04), [ridge, r0, high], [ridge, r1, high]]),
    solid(SLATE, [[HOUSE_W, -11.4, EAVE], [HOUSE_W, HOUSE_S + 0.1, EAVE], [HOUSE_W, -8.6, 10.9], [ridge, -11.4, EAVE], [ridge, HOUSE_S + 0.1, EAVE], [ridge, -8.6, 10.9]]), solid(HOUSE, [[HOUSE_W - 0.03, -11.2, CHANNEL], [HOUSE_W - 0.03, -6, CHANNEL], [HOUSE_W - 0.03, -8.6, 10.7], [HOUSE_W + 0.2, -11.2, CHANNEL], [HOUSE_W + 0.2, -6, CHANNEL], [HOUSE_W + 0.2, -8.6, 10.7]]),
    solid(HOUSE, [...[4.3, 6].flatMap((a) => [[a, -14.6, 8.5], [a, -13, 8.5], [a, -14.6, 9.5], [a, -13, 9.5], [a, -13.8, 10.25]] as const)]), solid(SLATE_DIM, [...[4.1, 6.6].flatMap((a) => [[a, -14.85, 9.42], [a, -12.75, 9.42], [a, -13.8, 10.42], [a, -13.8, 10.3]] as const)]),
    solid(SLATE, [[TAIL_W - 0.3, HOUSE_S - 0.6, TAIL_EAVE - 0.05], [HOUSE_E - 0.15 + out, HOUSE_S - 0.6, TAIL_EAVE - 0.05], [TAIL_W - 0.3, TAIL_S + 0.18, TAIL_EAVE - 0.05], [HOUSE_E - 0.15 + out, TAIL_S + 0.18, TAIL_EAVE - 0.05], [tail, -8.4, tailHigh], [tail, TAIL_S + 0.18, tailHigh]]),
    GABLE.solid([[0, TAIL_TOP - 0.02], [GABLE.length, TAIL_TOP - 0.02], [tail - TAIL_W, tailHigh - 0.35]], -0.1, 0.19, HOUSE), ...nearOnly([-1, 1].map((k) => { const m = tail - TAIL_W, x = k < 0 ? -0.3 : GABLE.length + out; return GABLE.solid([[m, tailHigh - 0.3], [m, tailHigh - 0.08], [x, TAIL_EAVE - 0.02], [x, TAIL_EAVE - 0.24]], 0.1, 0.25, LEAD); })),
    ...nearOnly([slab(ridge - 0.09, r0, ridge + 0.09, r1, high - 0.05, high + 0.05, SLATE_DIM), slab(tail - 0.08, -7.4, tail + 0.08, TAIL_S + 0.18, tailHigh - 0.05, tailHigh + 0.04, SLATE_DIM), post(6.6, -1.6, 8.6, 9.7, IRON, 0.07), post(8.3, -0.6, 9.6, 10.75, LEAD, 0.06), slab(7, -2.6, 7.5, -2, 9.05, 9.35, IRON)]),
    ...chimney(6.7, -16.9, 0.62, 0.48, 8.5, 11.95), ...chimney(HOUSE_W + 0.05, -8.1, 0.32, 0.5, CHANNEL, 12.1),
    ...eaves(HOUSE_WALL, EAVE, -0.05, HOUSE_WALL.length - 0.02), ...eaves(TAIL_WALL, TAIL_EAVE, -0.15, TAIL_WALL.length),
    ...[-3.4, 0, 3.4].flatMap((d) => [...old(HOUSE_WALL, e + d, OLD_LOW, 0.95), ...old(HOUSE_WALL, e + d, OLD_UP, 0.95)]), ...[-1.4, 1.4].flatMap((d) => [...old(TAIL_WALL, t + d, OLD_LOW, 0.9), ...old(TAIL_WALL, t + d, OLD_UP, 0.9)]),
    ...nearOnly([...[1.7, 7.1, HOUSE_WALL.length - 0.25].map((s) => bar(HOUSE_WALL, s - 0.05, s + 0.05, 0.1, EAVE - 0.1, 0.1, '#3a302b')), HOUSE_WALL.solid(box(e + 3.4, 0.62, OLD_UP.sill + 0.12, OLD_UP.sill + 0.52), -0.2, 0.38, '#c9c7be'), bar(TAIL_WALL, 2.95, 3.05, 0.1, 7.2, 0.1, '#3a302b')]),
    GABLE.solid(box(tail - TAIL_W, 0.72, 7.9, 9.2), 0.15, 0.24, '#c4bfb2'), GABLE.solid(box(4.9, 0.95, 5.75, 6.75), -0.05, 0.12, '#c4bfb2'),
    { type: 'scoreLines', faces: [[GABLE.at3(0.1, 0.19, TAIL_TOP), GABLE.at3(GABLE.length - 0.1, 0.19, TAIL_TOP), GABLE.at3(tail - TAIL_W, 0.19, tailHigh - 0.4)]], dir: 'courses', pitch: 0.076, width: 0.012, out: 0.004, colour: '#a08573' }, ...nearOnly([GABLE.solid(box(tail - TAIL_W, 0.9, 7.78, 7.9), 0.15, 0.28, WORN), GABLE.solid(box(4.9, 1.1, 5.62, 5.76), -0.05, 0.16, WORN)]),
  ];
};

const roofs = (): RoofPart[] => {
  const y = DECK, k = WING_TOP, fan = (a: number, b: number, top: number, r = 0.33): RoofPart => loft(circle(ab(a, b), r, 10), top, circle(ab(a, b), r, 10), top + 0.03, DARK), rise = (i: number): number => (i === 0 || i === BEND.length - 1 ? 0 : 0.02);
  return [
    slab(SPINE - 0.42, RETURN_E, SPINE + 0.02, -3.9, y - 0.4, y + 0.22, LEAD), slab(HOUSE_W + 0.1, -18.02, E - 0.35, RETURN_E + 0.02, HOUSE_TOP, y + 0.06, LEAD),
    ...BEND.slice(1).flatMap((q, i) => { const p = BEND[i]!, l = Math.hypot(q[0] - p[0], q[1] - p[1]), na = (-(q[1] - p[1]) * 0.16) / l, nb = ((q[0] - p[0]) * 0.16) / l; return [
      solid(LEAD, [p, q].flatMap(([a, b]) => [[a + na, b + nb, HALL_TOP], [a - na, b - nb, HALL_TOP], [a + na, b + nb, y + 0.2 + rise(i)], [a - na, b - nb, y + 0.2 + rise(i)]] as const)),
      ...nearOnly([solid('#6b6c68', [p, q].flatMap(([a, b]) => [[a + 5 * na, b + 5 * nb, HALL_TOP + 0.35], [a + 5.6 * na, b + 5.6 * nb, HALL_TOP + 0.35], [a + 5 * na, b + 5 * nb, HALL_TOP + 0.44], [a + 5.6 * na, b + 5.6 * nb, HALL_TOP + 0.44]] as const)), ...[0.25, 0.75].map((f) => { const a = p[0] + (q[0] - p[0]) * f, b = p[1] + (q[1] - p[1]) * f; return solid('#6b6c68', [[a, b, HALL_TOP + 0.36], [a + 0.05, b, HALL_TOP + 0.36], [a, b, HALL_TOP + 0.42], [a + 5.4 * na, b + 5.4 * nb, HALL_TOP + 0.36], [a + 5.4 * na + 0.05, b + 5.4 * nb, HALL_TOP + 0.36], [a + 5.4 * na, b + 5.4 * nb, HALL_TOP + 0.42]]); })]),
    ]; }),
    slab(-4.3, -11.6, -3, -10, y - 0.02, y + 0.85, '#7d756a'), slab(-4.4, -11.7, -2.9, -9.9, y + 0.85, y + 0.93, '#8a8378'),
    ...nearOnly([[-6, -17.3], [-5.2, -16.1], [-3.5, -16.3], [-2.1, -16.2], [-0.6, -16.2]].flatMap(([a, b]) => [slab(a! - 0.3, b! - 0.3, a! + 0.3, b! + 0.3, y - 0.02, y + 0.3, TIN), slab(a! - 0.36, b! - 0.36, a! + 0.36, b! + 0.36, y + 0.3, y + 0.38, '#dcdcd6')])),
    post(MID, N + 0.75, y - 0.05, 14.6, LIGHT, 0.04), ...flag(MID, N + 0.75, 13.4),
    slab(7.7, 1.9, 9.6, 3.4, k - 0.02, k + 0.75, '#8a7f70'), slab(7.2, 4.6, 8.1, 5.6, k, k + 0.95, LIGHT), slab(8.6, 4.5, 9.6, 5.5, k, k + 0.95, LIGHT), slab(9.2, 7.6, 10.9, 10.9, k + 0.3, k + 1.75, UNIT), slab(9.35, 7.75, 10.75, 10.75, k, k + 0.32, DARK), fan(10.05, 8.6, k + 1.75, 0.5), fan(10.05, 9.9, k + 1.75, 0.5),
    slab(10.1, 5, 11.4, 6.3, k, k + 1.5, '#5b5f60'), slab(10.95, 7.2, 11.7, 9, k, k + 1.2, '#b4a894'), slab(7.6, 8.7, 8.7, 9.9, k, k + 1.15, '#9fb0ae'), slab(7.8, 10.4, 8.9, 11.5, k, k + 0.85, '#8d5f48'), slab(7.9, 13.2, 8.6, 13.9, k, k + 1.6, TIN), slab(7.3, 11.4, 7.8, 15.2, k + 0.35, k + 0.75, TIN),
    ...nearOnly([
      fan(8.15, 9.3, k + 1.15), fan(7.65, 5.1, k + 0.95), fan(9.1, 5, k + 0.95), ...range(6).map((i): RoofPart => { const c = ab(10.2 + (i % 3) * 0.62, 13.1 + Math.floor(i / 3) * 1.15); return loft(circle(c, 0.25, 8), k, circle(c, 0.25, 8), k + 0.5, DARK); }),
      ...[6, 7.9].flatMap((b) => [post(5.3, b, k, k + 1.9, DARK, 0.04), post(7.2, b, k, k + 1.9, DARK, 0.04), slab(5.26, b - 0.04, 7.24, b + 0.04, k + 1.82, k + 1.9, DARK)]), ...[5.3, 7.2].map((a) => slab(a - 0.04, 6, a + 0.04, 7.9, k + 1.82, k + 1.9, DARK)), post(8.3, 12.4, k, k + 2.2, TIN, 0.12), post(9.5, 14.6, k, k + 1.4, LEAD, 0.09), post(6.2, 13.5, k, k + 1.1, LEAD, 0.08),
    ]),
    slab(12.5, 10.7, 14.2, 14.9, SHED_TOP - 0.02, SHED_TOP + 0.06, '#5f6160'), slab(13.6, 8, 14.5, 9.2, SHED_TOP, SHED_TOP + 0.75, '#8ba0b2'), slab(13.8, 9.2, 14.3, 10.5, SHED_TOP + 0.1, SHED_TOP + 0.5, LIGHT), slab(15, 11.2, 15.7, 12.3, SHED_TOP, SHED_TOP + 0.4, DARK),
  ];
};
const flag = (a: number, b: number, y: number): RoofPart[] => {
  const panel = (p: number, q: number, colour: string): RoofPart => solid(colour, [[a - p, b - 0.04 + 0.12 * p, y], [a - q, b - 0.04 + 0.12 * q, y - 0.05], [a - p, b + 0.03 + 0.12 * p, y], [a - q, b + 0.03 + 0.12 * q, y - 0.05], [a - p, b - 0.04 + 0.12 * p, y + 0.92], [a - q, b - 0.04 + 0.12 * q, y + 0.86], [a - p, b + 0.03 + 0.12 * p, y + 0.92], [a - q, b + 0.03 + 0.12 * q, y + 0.86]]);
  return [panel(0.05, 0.47, '#b3222b'), panel(0.47, 1.33, '#e4e2de'), panel(1.33, 1.75, '#b3222b'), ...nearOnly([solid('#b3222b', [0.66, 1.14].flatMap((p) => [[a - p, b - 0.06 + 0.12 * p, y + 0.45], [a - p, b + 0.05 + 0.12 * p, y + 0.45]] as const).concat([0.2, 0.68].flatMap((v) => [[a - 0.9, b - 0.06 + 0.108, y + v], [a - 0.9, b + 0.05 + 0.108, y + v]] as const)))])];
};

const holes = (at: AB, inside: AB, length: number, r: Row, w: number, n: number, spacing: number): FacadeRule =>
  ({ walls: [ab(...at)], parts: [ab(...inside)], window: { shape: 'rect', width: w, height: r.h, spacing, margin: Math.max(0, (length - w - (n - 0.5) * spacing) / 2) }, firstSill: r.sill, floorHeight: 20, rows: 1, add: true });
const onFront = (r: Row, w: number, d: number): FacadeRule => holes([MID, N], [MID, -19], FRONT.length, r, w, d ? 2 : 1, d ? 2 * d : 12);
const pair = (at: AB, inside: AB, F: Face, r: Row, w: number, d: number): FacadeRule => holes(at, inside, F.length, r, w, 2, 2 * d);

export default {
  osm: 'w20319809',
  name: 'Faculty Club',
  style: 'blank', wall: BRICK, roof: FELT, trim: SASH, glass: GLASS, surface: 'brick', mortar: MORTAR,
  wallColours: [
    { walls: [ab(0, HALL_S), ab(HALL_E, 5)], parts: [ab(0, 5)], colour: BUFF }, { parts: [ab(0, 15.5), ab(8, 10)], minLength: 0.1, colour: BUFF }, { parts: [ab(14, 12)], colour: BUFF_DIM },
    { walls: [ab(HOUSE_E, -12)], parts: [ab(8, -12)], colour: HOUSE }, { walls: [ab(HOUSE_E - 0.15, -3)], parts: [ab(8, -3)], colour: HOUSE }, { walls: [ab(8, TAIL_S)], parts: [ab(8, -3)], colour: HOUSE }, { walls: [ab(TAIL_W, -2)], parts: [ab(8, -3)], colour: HOUSE },
  ],
  facades: [
    ...[NEAR, ARCHED, FAR].flatMap((d) => [onFront(GROUND, SASH_W, d), onFront(FIRST, SASH_W, d), onFront(CELLAR, 1.04, d)]), onFront(FRENCH, 1.34, 0),
    ...[GROUND, FIRST].map((r) => pair([W, -17], [-5, -17], WEST, r, SMALL_W, WEST.length / 2 - RETURN_BAY)),
    ...HALLS.flatMap(([p, q, n, d]) => [holes([HALL_W, (p + q) / 2], [-5, (p + q) / 2], q - p, TALL, 1.24, n, d), holes([HALL_W, (p + q) / 2], [-5, (p + q) / 2], q - p, UPPER, 0.95, n, d)]),
    ...[OLD_LOW, OLD_UP].flatMap((r) => [holes([HOUSE_E, -12], [8, -12], HOUSE_WALL.length, r, 0.95, 3, 3.4), pair([HOUSE_E - 0.15, -3], [8, -3], TAIL_WALL, r, 0.9, 1.4)]),
  ],
  doors: [{ wall: ab(MID, N), width: ENTRY_W, height: ENTRY.sill + ENTRY.h, shape: 'rect' }, { wall: ab(SIDE.a, N), width: 1.08, height: 3.36, shape: 'rect' }],
  roofParts: [...front(), ...garden(), ...ends(), ...westSide(), ...back(), ...house(), ...roofs()],
} satisfies BuildingProfile;
