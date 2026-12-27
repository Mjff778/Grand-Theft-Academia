import type { LocalXZ, RoofPart } from '../../appearance/profile.ts';
import type { CrystalPoint } from '../../appearance/parts/crystal.ts';
import { nearOnly } from './near-only.ts';
import { circle, face, loft, squareWindow, type Face } from './stonework.ts';
import { corner, uv, type UV } from './birge-carnegie-library-plan.ts';

export const WALL = '#68645d';
export const PALE = '#857f76';
export const MORTAR = '#8a8276';
export const LIME = '#b5ac9c';
export const WEATHER = '#968d7e';
export const SLATE = '#757b7a', SLATE_LINE = '#646a69';
export const LEAD = '#4d5350', METAL = '#7f8784', COPPER = '#7d9a8c';
export const GLASS = '#2a2f33', IRON = '#3a3a38', OAK = '#49362a', PIPE = '#46494a', BLACK = '#1c1b1b', VOID = '#1b1a19';
export const CEMENT = '#a39f95', GRANITE = '#918b80', STEEL = '#b9bcbc', WHITE = '#e3e4e1';
const TONES = ['#565149', '#7b766d', '#4b4741', '#8b8477'], PALE_TONES = ['#746e65', '#9a9489', '#6b665e', '#a49e93'];

export type UV3 = readonly [u: number, v: number, y: number];
export const p3 = ([u, v, y]: UV3): CrystalPoint => { const [x, z] = uv(u, v); return [x, y, z]; };
export const hull = (colour: string, ...pts: UV3[]): RoofPart & { type: 'crystal' } => ({ type: 'crystal', colour, corners: pts.map(p3) });
export const plan = (pts: readonly UV[]): LocalXZ[] => pts.map(([u, v]) => uv(u, v));
export const box = (u0: number, v0: number, u1: number, v1: number, y0: number, y1: number, colour: string): RoofPart =>
  ({ type: 'block', outline: plan([[u0, v0], [u1, v0], [u1, v1], [u0, v1]]), y: y0, height: y1 - y0, colour });
export const range = (n: number): number[] => Array.from({ length: n }, (_, i) => i);

export const wallFrame = (a: UV, b: UV, inside: UV, s0 = 0, off = 0): Face => {
  const p = corner(a), q = corner(b), l = Math.hypot(q[0] - p[0], q[1] - p[1]), dx = (q[0] - p[0]) / l, dz = (q[1] - p[1]) / l, i = uv(...inside);
  const out = (p[0] - i[0]) * dz - (p[1] - i[1]) * dx > 0 ? off : -off, x = p[0] + dz * out, z = p[1] - dx * out;
  return face([x - dx * s0, z - dz * s0], [x + dx * (100 - s0), z + dz * (100 - s0)], i);
};
export const alongU = (v: number, u0: number, u1: number, facing: 'n' | 's'): Face => wallFrame([u0, v], [u1, v], [(u0 + u1) / 2, v + (facing === 'n' ? 5 : -5)], u0);
export const alongV = (u: number, v0: number, v1: number, facing: 'e' | 'w'): Face => wallFrame([u, v0], [u, v1], [u + (facing === 'w' ? 5 : -5), (v0 + v1) / 2], v0);
export const flat = (F: Face, s: number, t: number): LocalXZ => { const p = F.at3(s, t, 0); return [p[0], p[2]]; };
export const bar = (F: Face, s0: number, s1: number, y0: number, y1: number, out: number, colour: string, t0 = -0.1): RoofPart & { type: 'crystal' } =>
  F.solid([[s0, y0], [s1, y0], [s1, y1], [s0, y1]], t0, out, colour);
const outward = (F: Face, run: LocalXZ[], s: number, t: number): LocalXZ[] => {
  const a = run[0]!, b = run.at(-1)!, n = flat(F, s, t + 5);
  return (b[0] - a[0]) * (n[1] - a[1]) - (b[1] - a[1]) * (n[0] - a[0]) > 0 ? run : [...run].reverse();
};
export const course = (F: Face, s0: number, s1: number, y0: number, y1: number, t = 0.03, depth = 0.05, colour = WALL): RoofPart =>
  ({ type: 'wallCourse', path: outward(F, [flat(F, s0, t), flat(F, s1, t)], (s0 + s1) / 2, t), y: y0, height: y1 - y0, depth, colour, surface: 'rough-stone', mortar: MORTAR, closed: false });
export const clad = (F: Face, s0: number, s1: number, y0: number, y1: number, out: number, back = 0): RoofPart => {
  const run = [flat(F, s0, back), flat(F, s0, out + 0.02), flat(F, s1, out + 0.02), flat(F, s1, back)], a = run[1]!, b = run[2]!, n = flat(F, (s0 + s1) / 2, out + 5);
  return { type: 'wallCourse', path: (b[0] - a[0]) * (n[1] - a[1]) - (b[1] - a[1]) * (n[0] - a[0]) > 0 ? run : run.reverse(), y: y0, height: y1 - y0, depth: 0.04, colour: WALL, surface: 'rough-stone', mortar: MORTAR, closed: false };
};
export const stones = (F: Face, s0: number, s1: number, y0: number, y1: number, skip: readonly (readonly [number, number, number, number])[] = [], pale = false, t = 0.01): RoofPart[] => [
  { type: 'scoreLines', dir: 'courses', pitch: 0.35, start: 0.18, width: 0.018, out: 0.02, colour: pale ? '#a09a8e' : MORTAR, faces: [upright(F, s0, s1, y0, y1, t)] },
  (([a, b]) => ({ type: 'brickRuns', faces: [{ left: [a![0], a![2]], right: [b![0], b![2]], y0, y1 }], share: 0.1, longest: 4, every: 2, out: 0.024, colours: pale ? ['#746e65', '#9a9489', '#a49e93'] : ['#55514b', '#7d766a', '#4b4843', '#8a8171', '#5f5a55'] }) as RoofPart)(upright(F, s0, s1, y0, y1, t)),
  ...nearOnly(range(Math.floor((y1 - y0) / 0.5)).flatMap((r) => range(Math.floor((s1 - s0) / 1.1)).flatMap((c) => {
    const rnd = (k: number): number => Math.abs(Math.sin((r + 1) * 12.99 + (c + 1) * 78.23 + k * 37.7 + s0 * 3.1 + y0) * 43758.5) % 1;
    if (rnd(1) > 0.4) return [];
    const w = 0.22 + 0.34 * rnd(2), h = 0.08 + 0.1 * rnd(3), s = s0 + (c + rnd(4) * 0.6) * 1.1 + 0.05, y = y0 + r * 0.5 + rnd(5) * 0.35;
    if (s + w > s1 || skip.some(([a, b, p, q]) => s + w > a && s < b && y + h > p && y < q)) return [];
    return [bar(F, s, s + w, y, y + h, 0.03, (pale ? PALE_TONES : TONES)[Math.floor(rnd(6) * TONES.length)]!, -0.03)];
  }))),
];
export const upright = (F: Face, s0: number, s1: number, y0: number, y1: number, t: number): CrystalPoint[] => {
  const p = [F.at3(s0, t, y0), F.at3(s1, t, y0), F.at3(s1, t, y1), F.at3(s0, t, y1)], n = F.at3(s0, t + 1, y0), a = p[0]!, b = p[1]!;
  return (b[0] - a[0]) * (n[2] - a[2]) - (b[2] - a[2]) * (n[0] - a[0]) > 0 ? p : [p[1]!, p[0]!, p[3]!, p[2]!];
};

export const curve = (s: number, w: number, y: number, rise: number, k = 4): [number, number][] => {
  const side = (t: number): [number, number] => [(w / 2) * (1 - t * t), 1.44 * rise * t * (1 - t) + rise * t * t];
  return [...range(k + 1).map((i): [number, number] => { const [x, h] = side(i / k); return [s - x, y + h]; }), ...range(k).map((i): [number, number] => { const [x, h] = side(1 - (i + 1) / k); return [s + x, y + h]; })];
};
export const rises = (d: number, w: number, rise: number): number => { const t = Math.sqrt(Math.max(0, 1 - (2 * Math.abs(d)) / w)); return 1.44 * rise * t * (1 - t) + rise * t * t; };
export const gothic = (s: number, y: number, w: number, spring: number, rise: number, k = 4): [number, number][] => [...curve(s, w, spring, rise, k), [s + w / 2, y], [s - w / 2, y]];
export const ring = (F: Face, s: number, w: number, y: number, rise: number, deep: number, t0: number, out: number, colour: string, k = 4): RoofPart[] => {
  const a = curve(s, w, y, rise, k), b = curve(s, w + 2 * deep, y, rise + deep, k);
  return range(2 * k).map((i) => F.solid([a[i]!, a[i + 1]!, b[i + 1]!, b[i]!], t0, out, colour));
};
const quoins = (F: Face, s: number, w: number, y0: number, y1: number, long = 0.3, short = 0.14, out = 0.05): RoofPart[] => {
  const n = Math.max(2, Math.round((y1 - y0) / 0.42)), h = (y1 - y0) / n;
  return range(n).flatMap((i) => [-1, 1].map((d) => { const a = s + d * (w / 2 - 0.02), b = s + d * (w / 2 + (i % 2 ? short : long)); return bar(F, Math.min(a, b), Math.max(a, b), y0 + i * h, y0 + (i + 1) * h, out, LIME); }));
};
const leads = (F: Face, s0: number, s1: number, y0: number, y1: number, t: number, across = 0.27, up = 0.4): RoofPart[] => {
  const faces = [upright(F, s0, s1, y0, y1, t)];
  return [{ type: 'scoreLines', faces, dir: 'ribs', pitch: across, width: 0.022, out: 0.012, colour: IRON }, { type: 'scoreLines', faces, dir: 'courses', pitch: up, width: 0.022, out: 0.012, colour: IRON }];
};

const PANE = 0.13;
export const pointed = (F: Face, s: number, y: number, w: number, h: number, n: number, o: { rise?: number; quoined?: boolean; stops?: boolean; lead?: boolean } = {}): RoofPart[] => {
  const { rise = w * 0.68, quoined = true, stops = true, lead = true } = o, spring = y + h - rise, lw = w / n, heads = spring - 0.06, m = 0.05;
  const top = (c: number): number => spring + rises(c - s, w, rise);
  const mull = (c: number, y0: number, y1: number, r = m): RoofPart => bar(F, c - r, c + r, y0, y1, 0.21, LIME, 0);
  const branch = (c: number, d: number): RoofPart[] => {
    const k = 4, span = w, pts = range(k + 1).map((i): [number, number] => { const t = (i / k) * 0.86; return [c + d * (span / 2) * t * t, spring + 1.44 * rise * t * (1 - t) + rise * t * t]; }).filter(([a, b]) => b < top(a) + 0.02);
    return pts.slice(1).map((p, i) => { const q = pts[i]!; return F.solid([[q[0] - m, q[1]], [q[0] + m, q[1]], [p[0] + m, p[1]], [p[0] - m, p[1]]], 0, 0.2, LIME); });
  };
  return [
    F.solid(gothic(s, y - 0.12, w + 0.55, spring, rise + 0.28, 3), -0.05, 0.035, LIME),
    { ...F.solid(gothic(s, y, w, spring, rise), -0.05, 0.08, LIME), glass: GLASS, bands: [{ from: F.at3(s, 0.08, y + 0.03), to: F.at3(s, 0.08, y + h), width: w - 0.06 }] },
    ...nearOnly([
      ...ring(F, s, w - 0.03, spring, rise, 0.12, 0, 0.2, LIME), ...[-1, 1].map((d) => bar(F, s + d * (w / 2 + 0.045) - 0.06, s + d * (w / 2 + 0.045) + 0.06, y, spring, 0.2, LIME)),
      ...ring(F, s, w + 0.2, spring, rise + 0.1, 0.17, -0.05, 0.09, LIME), ...ring(F, s, w + 0.52, spring, rise + 0.27, 0.12, -0.05, 0.19, WEATHER),
      ...(quoined ? quoins(F, s, w + 0.18, y - 0.04, spring, 0.36, 0.18, 0.06) : [-1, 1].map((d) => bar(F, s + d * (w / 2 + 0.2) - 0.11, s + d * (w / 2 + 0.2) + 0.11, y - 0.04, spring, 0.07, LIME))),
      ...(stops ? [-1, 1].map((d) => F.solid([[s + d * (w / 2 + 0.32) - 0.12, spring + 0.04], [s + d * (w / 2 + 0.32) + 0.12, spring + 0.04], [s + d * (w / 2 + 0.32), spring - 0.22]], -0.05, 0.24, WEATHER)) : []),
      F.solid([[s - w / 2 - 0.28, y - 0.27], [s + w / 2 + 0.28, y - 0.27], [s + w / 2 + 0.28, y - 0.02], [s - w / 2 - 0.28, y - 0.02]], -0.05, 0.17, WEATHER),
      ...range(n - 1).flatMap((i) => { const c = s - w / 2 + (i + 1) * lw; return [mull(c, y, spring), ...branch(c, 1), ...branch(c, -1)]; }),
      ...range(n).flatMap((i) => {
        const c = s - w / 2 + (i + 0.5) * lw, a = heads - lw * 0.42;
        return [...ring(F, c, lw - 0.22, a, lw * 0.42, 0.09, 0, 0.19, LIME, 2), ...[-1, 1].map((d) => F.solid([[c + d * lw * 0.45, a - 0.1], [c + d * lw * 0.24, a + 0.03], [c + d * lw * 0.45, a + 0.14]], 0, 0.18, LIME)),
          ...(top(c) - heads > 0.5 ? [mull(c, heads + 0.03, top(c) - 0.02, 0.035)] : [])];
      }),
    ]),
    ...(lead ? leads(F, s - w / 2 + 0.05, s + w / 2 - 0.05, y + 0.02, heads - lw * 0.3, PANE) : []),
  ];
};
export const lights = (F: Face, s: number, y: number, w: number, h: number, n: number, o: { hood?: boolean; quoined?: boolean } = {}): RoofPart[] => {
  const { hood = true, quoined = true } = o, lw = w / n;
  return [
    bar(F, s - w / 2 - 0.2, s + w / 2 + 0.2, y - 0.16, y + h + 0.18, 0.035, LIME),
    squareWindow(F, s, y, w, h, n, 1, LIME, GLASS, { out: 0.06, bar: 0.07 }),
    ...nearOnly([
      bar(F, s - w / 2 - 0.16, s + w / 2 + 0.16, y + h, y + h + 0.17, 0.08, LIME), bar(F, s - w / 2 - 0.2, s + w / 2 + 0.2, y - 0.17, y, 0.14, WEATHER),
      ...(quoined ? quoins(F, s, w, y, y + h, 0.3, 0.13) : [-1, 1].map((d) => bar(F, s + d * (w / 2 + 0.09) - 0.1, s + d * (w / 2 + 0.09) + 0.1, y, y + h, 0.08, LIME))),
      ...range(n + 1).map((i) => { const m = s - w / 2 + i * lw; return bar(F, m - 0.05, m + 0.05, y, y + h, 0.17, LIME); }), bar(F, s - w / 2, s + w / 2, y + h - 0.06, y + h, 0.17, LIME),
      ...(hood ? [bar(F, s - w / 2 - 0.3, s + w / 2 + 0.3, y + h + 0.17, y + h + 0.29, 0.18, WEATHER), ...[-1, 1].map((d) => bar(F, s + d * (w / 2 + 0.24) - 0.06, s + d * (w / 2 + 0.24) + 0.06, y + h - 0.14, y + h + 0.2, 0.17, WEATHER))] : []),
    ]),
    ...(h > 0.9 ? leads(F, s - w / 2 + 0.05, s + w / 2 - 0.05, y + 0.02, y + h - 0.04, 0.11, 0.26, 0.36) : []),
  ];
};
export const slit = (F: Face, s: number, y: number, w: number, h: number, head = false): RoofPart[] => [
  { ...F.solid(head ? gothic(s, y, w, y + h - w * 0.6, w * 0.6, 2) : [[s - w / 2, y], [s + w / 2, y], [s + w / 2, y + h], [s - w / 2, y + h]], -0.05, 0.05, LIME), glass: GLASS, bands: [{ from: F.at3(s, 0.05, y + 0.04), to: F.at3(s, 0.05, y + h - 0.03), width: w - 0.08 }] },
  ...nearOnly([...quoins(F, s, w, y, y + h, 0.2, 0.1), bar(F, s - w / 2 - 0.13, s + w / 2 + 0.13, y - 0.13, y, 0.12, WEATHER), ...(head ? ring(F, s, w, y + h - w * 0.6, w * 0.6, 0.13, -0.05, 0.1, LIME, 2) : [bar(F, s - w / 2 - 0.1, s + w / 2 + 0.1, y + h, y + h + 0.14, 0.08, LIME)])]),
];

export const setOff = (F: Face, s: number, w: number, y: number, t0: number, t1: number, rise = 0.45, colour = WEATHER): RoofPart & { type: 'crystal' } =>
  ({ type: 'crystal', colour, corners: [s - w / 2 - 0.03, s + w / 2 + 0.03].flatMap((q) => [F.at3(q, t1 + 0.05, y - 0.06), F.at3(q, t1 + 0.05, y + 0.03), F.at3(q, t0 - 0.05, y - 0.06), F.at3(q, t0 - 0.05, y + rise)]) });
export const buttress = (F: Face, s: number, w: number, stages: readonly (readonly [y: number, out: number])[]): RoofPart[] => stages.flatMap(([y, out], i) => {
  const foot = i ? stages[i - 1]![0] - 0.05 : 0;
  return [bar(F, s - w / 2, s + w / 2, foot, y, out, WALL), clad(F, s - w / 2 - 0.02, s + w / 2 + 0.02, foot, y, out), ...stones(F, s - w / 2, s + w / 2, Math.max(foot, 0.1), y - 0.05, [], false, out + 0.02), setOff(F, s, w, y, stages[i + 1]?.[1] ?? 0, out, 0.3 + (out - (stages[i + 1]?.[1] ?? 0)) * 0.9)];
});
export const coping = (F: Face, s0: number, s1: number, y: number, t0 = -0.5): RoofPart[] => [bar(F, s0, s1, y - 0.02, y + 0.13, 0.08, WEATHER, t0)];
export const gable = (F: Face, s: number, y: number, w: number, rise: number, shoulder: number, o: { t0?: number; free?: readonly [half: number, y0: number, y1: number] } = {}): RoofPart[] => {
  const { t0 = -0.45, free } = o, h = 0.25, n = Math.floor(rise / h), slope = Math.hypot(1, (2 * rise) / w) * 0.19;
  return [
    F.solid([[s - w / 2, y - 0.05], [s + w / 2, y - 0.05], [s, y + rise]], t0, 0, WALL),
    ...range(n).flatMap((i): RoofPart[] => {
      const half = (w / 2) * (1 - ((i + 0.75) * h) / rise), y0 = y + i * h;
      if (half < 0.2) return [];
      return free && y0 + h > free[1] && y0 < free[2] ? [course(F, s - half, s - free[0], y0, y0 + h), course(F, s + free[0], s + half, y0, y0 + h)] : [course(F, s - half, s + half, y0, y0 + h)];
    }),
    ...[-1, 1].map((d) => F.solid([[s + d * (w / 2 + 0.05), y - 0.02], [s + d * (w / 2 + 0.05), y + slope], [s, y + rise + slope], [s, y + rise - 0.06]], t0 - 0.05, 0.13, WEATHER)),
    ...[-1, 1].map((d) => { const a = s + d * (w / 2 - 0.1), b = s + d * shoulder; return bar(F, Math.min(a, b), Math.max(a, b), y - 0.05, y + 0.17, 0.12, WEATHER, t0 - 0.05); }),
  ];
};

export const slates = (...faces: (readonly [UV3, UV3, UV3, UV3])[]): RoofPart => ({ type: 'scoreLines', dir: 'courses', pitch: 0.16, width: 0.03, out: 0.015, colour: SLATE_LINE, faces: faces.map((f) => f.map(p3)) });
export const ridge = (a: UV3, b: UV3): RoofPart => { const w = Math.abs(a[0] - b[0]) > Math.abs(a[1] - b[1]) ? [0, 0.13] : [0.13, 0]; return hull(LEAD, ...[a, b].flatMap(([u, v, y]): UV3[] => [[u - w[0]!, v - w[1]!, y - 0.08], [u + w[0]!, v + w[1]!, y - 0.08], [u, v, y + 0.08]])); };
export const pipe = (F: Face, s: number, y0: number, y1: number): RoofPart[] => nearOnly([bar(F, s - 0.055, s + 0.055, y0, y1, 0.17, PIPE, 0.05), bar(F, s - 0.13, s + 0.13, y1 - 0.05, y1 + 0.28, 0.26, PIPE, 0), ...range(3).map((i) => { const y = y0 + ((i + 0.6) * (y1 - y0)) / 3; return bar(F, s - 0.1, s + 0.1, y, y + 0.05, 0.19, PIPE, 0); })]);
export { circle, loft, nearOnly };
