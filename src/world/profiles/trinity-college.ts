import type { BuildingProfile, LocalXZ, RoofPart } from '../appearance/profile.ts';
import type { CrystalPoint } from '../appearance/parts/crystal.ts';
import { APSE, LANTERNS, octagon, PASSAGE, PORCHES, rect, STAIR, TURRETS, uv, type Rubble } from './kit/trinity-plan.ts';
import { nearOnly } from './kit/near-only.ts';
import { circle, face, loft, squareWindow, type Face } from './kit/stonework.ts';


const STONE = '#6d665b';
const CHAPEL = '#938a79';
const NORTH = '#948b7e';
const LIME = '#b8ac95';
const TAN = '#8c7f68';
const PORCH = '#a5967b';
const WEATHER = '#8a8272';
const DARK = '#3d3a35';
const SLATE = '#6a7067', CHAPEL_SLATE = '#657872';
const COPPER = '#74ab97';
const PIPE = '#46615a';
const RIDGE = '#6f9486';
const GLASS = '#2e353a', LEADED = '#4d575c', LEAD = '#5b6060', OAK = '#6d492c', IRON = '#25292b', VOID = '#1f2022';
const WORN = '#7a6e5b';
const SLATE_LINE = '#50544d', JOINT = '#a5a094', GRAVEL = '#77736b', PALE = '#aaa394', CEMENT = '#9a958a', GRASS = '#5d6a41';

type UV2 = readonly [u: number, v: number];
type UV3 = readonly [u: number, v: number, y: number];
const p3 = ([u, v, y]: UV3): CrystalPoint => { const [x, z] = uv(u, v); return [x, y, z]; };
const hull = (colour: string, ...pts: UV3[]): RoofPart => ({ type: 'crystal', colour, corners: pts.map(p3) });
const plan = (pts: readonly UV2[]): LocalXZ[] => pts.map(([u, v]) => uv(u, v));
const box = (u0: number, v0: number, u1: number, v1: number, y0: number, y1: number, colour: string): RoofPart => ({ type: 'block', outline: plan(rect(u0, v0, u1, v1)), y: y0, height: y1 - y0, colour });
const range = (n: number): number[] => Array.from({ length: n }, (_, i) => i);
const S = (v: number): Face => face(uv(0, v), uv(100, v), uv(0, v - 10)), N = (v: number): Face => face(uv(0, v), uv(100, v), uv(0, v + 10));
const E = (u: number): Face => face(uv(u, 0), uv(u, 100), uv(u - 10, 0)), W = (u: number): Face => face(uv(u, 0), uv(u, 100), uv(u + 10, 0));
const flat = (F: Face, s: number, t: number): LocalXZ => { const p = F.at3(s, t, 0); return [p[0], p[2]]; };
const bar = (F: Face, s0: number, s1: number, y0: number, y1: number, out: number, colour: string, t0 = -0.1): RoofPart & { type: 'crystal' } => F.solid([[s0, y0], [s1, y0], [s1, y1], [s0, y1]], t0, out, colour);

export const RUBBLE: Rubble[] = [];
const SCOTT: LocalXZ[] = [], PALER: LocalXZ[] = [];
const rubble = (F: Face, s0: number, s1: number, top: number, t0: number, t1: number, mark?: LocalXZ[]): void => {
  const outline = ([[s0, t0], [s1, t0], [s1, t1], [s0, t1]] as const).map(([s, t]) => flat(F, s, t));
  RUBBLE.push({ top, outline }); mark?.push(flat(F, (s0 + s1) / 2, t1 - 0.05));
};

const curve = (s: number, w: number, y: number, rise: number, k = 3): [number, number][] => {
  const side = (t: number): [number, number] => [(w / 2) * (1 - t * t), 1.44 * rise * t * (1 - t) + rise * t * t];
  return [...range(k + 1).map((i) => { const [x, h] = side(i / k); return [s - x, y + h] as [number, number]; }), ...range(k).map((i) => { const [x, h] = side(1 - (i + 1) / k); return [s + x, y + h] as [number, number]; })];
};
const rises = (d: number, w: number, rise: number): number => { const t = Math.sqrt(Math.max(0, 1 - (2 * Math.abs(d)) / w)); return 1.44 * rise * t * (1 - t) + rise * t * t; };
const gothic = (s: number, y: number, w: number, spring: number, rise: number, k = 3): [number, number][] => [...curve(s, w, spring, rise, k), [s + w / 2, y], [s - w / 2, y]];
const ring = (F: Face, s: number, w: number, y: number, rise: number, deep: number, t0: number, out: number, colour: string, k = 3): RoofPart[] => {
  const a = curve(s, w, y, rise, k), b = curve(s, w + 2 * deep, y, rise + deep, k);
  return range(2 * k).map((i) => F.solid([a[i]!, a[i + 1]!, b[i + 1]!, b[i]!], t0, out, colour));
};
const coursed = (F: Face, s0: number, s1: number, y0: number, y1: number, colours: string[] = ['#575046', '#5f574a', '#8d836f', '#4e483f'], share = 0.13): RoofPart[] => {
  const a = flat(F, s0, 0), b = flat(F, s1, 0), n = flat(F, s0, 1), right = (b[0] - a[0]) * (n[1] - a[1]) - (b[1] - a[1]) * (n[0] - a[0]) > 0;
  return [{ type: 'brickRuns', faces: [{ left: right ? a : b, right: right ? b : a, y0, y1 }], share, colours, longest: 4, every: 2 }];
};
const DRY = ['#7f7562', '#867b67', '#a89d87', '#786e5c'];
const quoins = (F: Face, s: number, w: number, y0: number, y1: number, out = 0.07, colour = LIME): RoofPart[] => {
  const n = Math.max(2, Math.round((y1 - y0) / 0.46)), h = (y1 - y0) / n;
  return range(n).flatMap((i) => [-1, 1].map((d) => { const a = s + d * (w / 2 - 0.02), b = s + d * (w / 2 + (i % 2 ? 0.12 : 0.3)); return bar(F, Math.min(a, b), Math.max(a, b), y0 + i * h, y0 + (i + 1) * h - 0.02, out, colour); }));
};
const lights = (F: Face, s: number, y: number, w: number, h: number, n: number, o: { label?: boolean; plain?: boolean; colour?: string; rows?: number } = {}): RoofPart[] => {
  const rows = o.rows ?? (h > 2.4 ? 2 : 1), lime = o.colour ?? LIME;
  return [
    squareWindow(F, s, y, w, h, n, rows, lime, GLASS, { out: 0.07, bar: 0.08 }),
    ...nearOnly([
      bar(F, s - w / 2 - 0.18, s + w / 2 + 0.18, y + h, y + h + 0.22, 0.1, lime), bar(F, s - w / 2 - 0.18, s + w / 2 + 0.18, y - 0.18, y, 0.19, WEATHER),
      ...(o.plain ? [-1, 1].map((d) => bar(F, s + d * (w / 2) - 0.07, s + d * (w / 2) + 0.07, y, y + h, 0.1, lime)) : quoins(F, s, w, y, y + h, 0.1, lime)),
      ...range(n - 1).map((i) => { const m = s - w / 2 + ((i + 1) * w) / n; return bar(F, m - 0.05, m + 0.05, y, y + h, 0.15, lime); }),
      ...range(rows - 1).map((i) => { const q = y + ((i + 1) * h) / rows; return bar(F, s - w / 2, s + w / 2, q - 0.05, q + 0.05, 0.15, lime); }),
      ...(o.label ? [bar(F, s - w / 2 - 0.3, s + w / 2 + 0.3, y + h + 0.22, y + h + 0.36, 0.22, WEATHER), ...[-1, 1].map((d) => bar(F, s + d * (w / 2 + 0.24) - 0.07, s + d * (w / 2 + 0.24) + 0.07, y + h - 0.14, y + h + 0.24, 0.2, WEATHER))] : []),
    ]),
  ];
};
const pointed = (F: Face, s: number, y: number, w: number, h: number, n: number, o: { rise?: number; hood?: boolean; transom?: number; lime?: string } = {}): RoofPart[] => {
  const { rise = w * 0.55, hood = true, lime = LIME, transom } = o, spring = y + h - rise, W2 = w + 0.46, lw = w / n, yh = Math.min(spring + rise * 0.12, y + h * 0.66);
  const mull = (m: number, y0: number, wide = 0.1): RoofPart => bar(F, m - wide / 2, m + wide / 2, y0, spring + rises(m - s, w, rise) - 0.02, 0.2, lime);
  const light = (c: number, y1: number): RoofPart[] => ring(F, c, lw - 0.14, y1, lw * 0.4, 0.08, 0, 0.19, lime, 2);
  return [
    { ...F.solid(gothic(s, y, w, spring, rise), -0.05, 0.07, lime), glass: GLASS, bands: [{ from: F.at3(s, 0.07, y + 0.04), to: F.at3(s, 0.07, y + h), width: w - 0.08 }] },
    ...nearOnly([
      F.solid(gothic(s, y - 0.1, W2, spring, rise + 0.23), -0.05, 0.04, lime), ...quoins(F, s, W2, y - 0.1, spring, 0.07, lime),
      ...ring(F, s, w - 0.04, spring, rise, 0.14, 0, 0.26, lime), ...[-1, 1].map((d) => bar(F, s + d * (w / 2 + 0.04) - 0.08, s + d * (w / 2 + 0.04) + 0.08, y, spring, 0.26, lime)),
      ...(hood ? ring(F, s, W2 - 0.06, spring, rise + 0.2, 0.16, -0.05, 0.3, WEATHER) : []), bar(F, s - W2 / 2, s + W2 / 2, y - 0.26, y - 0.02, 0.25, WEATHER),
      ...range(n - 1).map((i) => mull(s - w / 2 + (i + 1) * lw, y, 0.12)),
      ...range(n).flatMap((i) => { const c = s - w / 2 + (i + 0.5) * lw, y1 = Math.min(yh, spring + rises(Math.abs(c - s) + lw * 0.4, w, rise) - lw * 0.42 - 0.1); return [...light(c, y1), ...(spring + rises(c - s, w, rise) - y1 > lw * 0.75 ? [mull(c, y1 + lw * 0.42, 0.07)] : [])]; }),
      ...(transom ? [bar(F, s - w / 2, s + w / 2, transom - 0.07, transom + 0.07, 0.2, lime), ...range(n).flatMap((i) => light(s - w / 2 + (i + 0.5) * lw, transom - lw * 0.45))] : []),
      ...range(Math.max(1, Math.floor((spring - y) / 0.9))).map((i) => bar(F, s - w / 2, s + w / 2, y + 0.8 + i * 0.9, y + 0.83 + i * 0.9, 0.13, LEAD)),
    ]),
  ];
};
const great = (F: Face, s: number, y: number, w: number, spring: number, rise: number, o: { panel?: number; n?: number } = {}): RoofPart[] => {
  const { panel, n = 4 } = o, lw = w / n, foot = panel ?? y, head = spring - 0.3, out = 0.16, top = (x: number): number => spring + rises(x - s, w, rise);
  const mull = (m: number, y0: number, y1: number, wide = 0.09): RoofPart => bar(F, m - wide / 2, m + wide / 2, y0, y1, out, LIME);
  const centres = range(n).map((i) => s - w / 2 + (i + 0.5) * lw), bars = range(n - 1).map((i) => s - w / 2 + (i + 1) * lw);
  const rib = (x0: number, a: number, x1: number, b: number): RoofPart[] => {
    const f = [1, 0.8, 0.6, 0.4].find((q) => a + (b - a) * q < top(x0 + (x1 - x0) * q) + 0.02); if (!f || a > top(x0)) return [];
    const p = x0 + (x1 - x0) * f, q = a + (b - a) * f, m = [(x0 + p) / 2 + (p - x0) * 0.12, (a + q) / 2 - (q - a) * 0.12] as const, t = 0.045;
    return [F.solid([[x0 - t, a], [x0 + t, a], [m[0] + t, m[1]], [m[0] - t, m[1]]], 0.02, out, LIME), F.solid([[m[0] - t, m[1]], [m[0] + t, m[1]], [p + t, q], [p - t, q]], 0.02, out, LIME)];
  };
  const step = lw * 0.72, stub = lw * 0.3, net = range(4).flatMap((k) => {
    const a = head + lw * 0.12 + k * (step + stub), xs = k % 2 ? centres : [s - w / 2, ...bars, s + w / 2];
    return xs.flatMap((x) => [...[-1, 1].flatMap((d) => (Math.abs(x + (d * lw) / 2 - s) < w / 2 ? rib(x, a, x + (d * lw) / 2, a + step) : [])), ...(k > 0 && a < top(x) ? [mull(x, a - stub, a + 0.04, 0.08)] : [])]);
  });
  return [
    F.solid(gothic(s, foot - 0.12, w + 0.62, spring, rise + 0.36, 4), -0.06, 0.035, LIME),
    { ...F.solid(gothic(s, y, w, spring, rise, 4), -0.05, 0.05, LIME), glass: LEADED, bands: [{ from: F.at3(s, 0.05, y + 0.02), to: F.at3(s, 0.05, spring + rise), width: w - 0.05 }] },
    ...nearOnly([
      ...ring(F, s, w, spring, rise, 0.13, 0, 0.24, LIME, 4), ...ring(F, s, w + 0.62, spring, rise + 0.36, 0.14, -0.05, 0.28, WEATHER, 4),
      ...[-1, 1].flatMap((d) => [bar(F, s + d * (w / 2 + 0.065) - 0.065, s + d * (w / 2 + 0.065) + 0.065, foot, spring, 0.24, LIME), bar(F, s + d * (w / 2 + 0.38) - 0.07, s + d * (w / 2 + 0.38) + 0.07, foot, spring, 0.12, LIME)]),
      { ...setOff(F, s, w + 0.6, foot - 0.1, 0, 0.26, 0.3), colour: LIME } as RoofPart,
      ...bars.map((m) => mull(m, foot, head + lw * 0.14, 0.11)), ...net, ...centres.flatMap((c) => ring(F, c, lw - 0.1, head - lw * 0.12, lw * 0.5, 0.06, 0.02, 0.12, LIME, 2)),
      ...range(Math.floor((head - y) / 1.15)).map((i) => bar(F, s - w / 2, s + w / 2, y + 1.1 + i * 1.15, y + 1.13 + i * 1.15, 0.08, LEAD)),
      ...(panel === undefined ? [] : [bar(F, s - w / 2, s + w / 2, foot, y, 0.06, '#aa9d85'), bar(F, s - w / 2, s + w / 2, y - 0.07, y + 0.06, out, LIME), ...centres.flatMap((c) => ring(F, c, lw - 0.12, y - 0.42, lw * 0.5, 0.07, 0.02, out, LIME, 2)), ...centres.map((c) => bar(F, c - lw / 2 + 0.05, c + lw / 2 - 0.05, foot, foot + 0.18, 0.12, LIME))]),
    ]),
  ];
};
const door = (F: Face, s: number, y: number, w: number, h: number, o: { rise?: number; lime?: string; glazed?: boolean } = {}): RoofPart[] => {
  const { rise = w * 0.28, lime = LIME, glazed } = o, spring = y + h - rise;
  return [
    { ...F.solid(gothic(s, y, w, spring, rise), -0.05, 0.08, OAK), ...(glazed ? { glass: GLASS, bands: [-1, 1].map((d) => ({ from: F.at3(s + d * w * 0.23, 0.08, y + h * 0.42), to: F.at3(s + d * w * 0.23, 0.08, spring), width: w * 0.34 })) } : {}) },
    ...nearOnly([
      ...ring(F, s, w, spring, rise, 0.22, -0.05, 0.2, lime), ...[-1, 1].map((d) => bar(F, s + d * (w / 2 + 0.11) - 0.11, s + d * (w / 2 + 0.11) + 0.11, y, spring, 0.2, lime)),
      bar(F, s - 0.015, s + 0.015, y, y + h - 0.1, 0.12, IRON), ...[-1, 1].map((d) => bar(F, s + d * 0.14 - 0.04, s + d * 0.14 + 0.04, y + h * 0.4, y + h * 0.4 + 0.08, 0.13, IRON)),
    ]),
  ];
};
const inQuad = (F: Face, s: number): boolean => { const [x, z] = flat(F, s, 0.5), [cx, cz] = uv(1, 0), [sx, sz] = uv(0, 1), u = x * cx + z * cz, v = x * sx + z * sz; return u > -23 && u < 25 && v > -34 && v < 28.5; };
const pipe = (F: Face, s: number, y: number, colour = inQuad(F, s) ? PIPE : COPPER): RoofPart[] => nearOnly([bar(F, s - 0.06, s + 0.06, 3.2, y - 0.5, 0.16, colour, 0.02), bar(F, s - 0.07, s + 0.07, 0, 3.2, 0.17, '#3b342e', 0.02), bar(F, s - 0.16, s + 0.16, y - 0.55, y - 0.1, 0.24, colour, 0.02)]);
const gutter = (F: Face, s0: number, s1: number, y: number): RoofPart[] => [bar(F, s0, s1, y - 0.14, y + 0.06, 0.2, inQuad(F, (s0 + s1) / 2) ? PIPE : COPPER)];
const string = (F: Face, s0: number, s1: number, y: number, h = 0.16): RoofPart[] => nearOnly([bar(F, s0, s1, y, y + h, 0.14, WEATHER)]);

const setOff = (F: Face, s: number, w: number, y: number, t0: number, t1: number, rise = 0.4): RoofPart => ({ type: 'crystal', colour: WEATHER, corners: [s - w / 2 - 0.02, s + w / 2 + 0.02].flatMap((q) => [F.at3(q, t1 + 0.03, y - 0.04), F.at3(q, t1 + 0.03, y + 0.02), F.at3(q, t0 - 0.05, y - 0.06), F.at3(q, t0 - 0.05, y + rise)]) });
const clad = (F: Face, s0: number, s1: number, y0: number, y1: number, out: number, colour: string, back = 0): RoofPart => {
  const run = [flat(F, s0, back), flat(F, s0, out + 0.02), flat(F, s1, out + 0.02), flat(F, s1, back)] as const, [, a, b] = run, n = flat(F, s0, out + 1);
  return { type: 'wallCourse', path: (b[0] - a[0]) * (n[1] - a[1]) - (b[1] - a[1]) * (n[0] - a[0]) > 0 ? [...run] : [...run].reverse(), y: y0, height: y1 - y0, depth: 0.04, colour, surface: 'rough-stone', mortar: JOINT, closed: false };
};
const buttress = (F: Face, s: number, w: number, stages: readonly (readonly [y: number, out: number])[], mark?: LocalXZ[], lime = WEATHER, colour = mark ? CHAPEL : STONE): RoofPart[] => {
  const main = stages.reduce((n, [, out], i) => (out * w > 0.56 ? i : n), -1);
  if (main >= 0) rubble(F, s - w / 2, s + w / 2, stages[main]![0], -0.12, stages[main]![1], mark);
  return stages.flatMap(([y, out], i) => {
    const foot = i ? stages[i - 1]![0] - 0.05 : 0, back = i < main ? stages[main]![1] - 0.03 : -0.1;
    return [...(i === main ? [] : [bar(F, s - w / 2, s + w / 2, foot, y, out, colour, back)]), ...nearOnly([...(i === main ? [] : [clad(F, s - w / 2 - 0.02, s + w / 2 + 0.02, Math.max(foot, 0), y, out, colour)]), { ...setOff(F, s, w, y, stages[i + 1]?.[1] ?? 0, out), colour: lime } as RoofPart])];
  });
};
const finial = ([x, z]: LocalXZ, y: number, h: number, colour = WEATHER, r = 0.15): RoofPart[] => [
  loft(circle([x, z], r, 6), y, circle([x, z], r * 0.65, 6), y + h * 0.68, colour),
  ...nearOnly([
    loft(circle([x, z], r * 1.15, 6), y + h * 0.3, circle([x, z], r * 1.15, 6), y + h * 0.36, colour),
    loft(circle([x, z], r * 0.65, 6), y + h * 0.66, circle([x, z], r * 1.7, 6), y + h * 0.82, colour),
    loft(circle([x, z], r * 1.7, 6), y + h * 0.82, [[x, z]], y + h, colour),
  ]),
];
const gableStones = (F: Face, s: number, y: number, w: number, rise: number, colour = STONE, t = 0.02): RoofPart[] => {
  const h = 0.35, n = Math.floor(rise / h), rows = range(n).map((i) => [y + i * h, (w / 2) * (1 - ((i + 1) * h) / rise)] as const).filter(([, half]) => half > 0.3);
  const run = (half: number): [LocalXZ, LocalXZ] => { const a = flat(F, s - half, t + 0.03), b = flat(F, s + half, t + 0.03), m = flat(F, s - half, t + 1); return (b[0] - a[0]) * (m[1] - a[1]) - (b[1] - a[1]) * (m[0] - a[0]) > 0 ? [a, b] : [b, a]; };
  return [
    ...rows.map(([y0, half]): RoofPart => ({ type: 'wallCourse', path: run(half), y: y0, height: h, depth: 0.05, colour, surface: 'rough-stone', mortar: JOINT, closed: false })),
    { type: 'brickRuns', faces: rows.map(([y0, half]) => { const [left, right] = run(half); return { left, right, y0, y1: y0 + h }; }), share: 0.13, colours: ['#575046', '#5f574a', '#8d836f', '#4e483f'], longest: 4, every: 2, out: 0.012 },
  ];
};
const gableFront = (F: Face, s: number, y: number, w: number, rise: number, o: { t0?: number; t1?: number; finial?: number; crockets?: boolean; colour?: string; coping?: string } = {}): RoofPart[] => {
  const { t0 = -0.45, t1 = 0.02, colour = STONE, coping = WEATHER } = o, apex = y + rise;
  return [
    F.solid([[s - w / 2, y - 0.05], [s + w / 2, y - 0.05], [s, apex]], t0, t1, colour), ...gableStones(F, s, y, w, rise, colour, t1),
    ...[-1, 1].map((d) => F.solid([[s + d * (w / 2 + 0.16), y - 0.1], [s + d * (w / 2 + 0.16), y + 0.26], [s, apex + 0.32], [s, apex - 0.04]], t0 - 0.05, t1 + 0.14, coping)),
    ...nearOnly([
      ...[-1, 1].map((d) => bar(F, s + d * (w / 2 + 0.18) - 0.22, s + d * (w / 2 + 0.18) + 0.22, y - 0.22, y + 0.22, t1 + 0.18, coping, t0)),
      ...(o.crockets ? [-1, 1].flatMap((d) => {
        const L = Math.hypot(w / 2, rise), nx = (d * rise) / L, ny = w / 2 / L, n = Math.round(L / 0.62), at = (f: number, g: number): [number, number] => [s + d * (w / 2) * (1 - f) - nx * g, y + rise * f - ny * g];
        return [
          F.solid([at(0, 0.62), at(1, 0.62), at(1, 0.5), at(0, 0.5)], -0.05, t1 + 0.09, WEATHER), F.solid([at(0, 0.02), at(1, 0.02), at(1, 0.5), at(0, 0.5)], -0.05, t1 + 0.015, TAN),
          ...range(n).map((i) => { const a = i / n, b = (i + 1) / n; return F.solid(i % 2 ? [at(a, 0.1), at(a + 0.02, 0.02), at(b, 0.42), at(b - 0.02, 0.5)] : [at(a, 0.42), at(a + 0.02, 0.5), at(b, 0.1), at(b - 0.02, 0.02)], -0.02, t1 + 0.08, WEATHER); }),
        ];
      }) : []),
    ]),
    ...(o.finial === 0 ? [] : finial(flat(F, s, (t0 + t1) / 2), apex + 0.2, o.finial ?? 1.3)),
  ];
};

const gable = (along: 'u' | 'v', u0: number, v0: number, u1: number, v1: number, y: number, rise: number, ends: readonly number[] = [], colour = SLATE): RoofPart[] => {
  const um = (u0 + u1) / 2, vm = (v0 + v1) / 2, long = (u1 - u0 > v1 - v0) === (along === 'u');
  const at = (a: number, c: number, h: number): UV3 => (along === 'u' ? [a, c, h] : [c, a, h]);
  const [a0, a1, c0, c1, cm] = along === 'u' ? [u0, u1, v0, v1, vm] : [v0, v1, u0, u1, um];
  return [
    { type: 'gableRoof', outline: plan(rect(u0, v0, u1, v1)), height: rise, ridge: long ? 'long' : 'short', overhang: 0.14, gable: STONE, colour, y },
    { type: 'scoreLines', dir: 'courses', pitch: 0.17, width: 0.03, out: 0.015, colour: SLATE_LINE, faces: [c0, c1].map((c) => { const f = [at(a0, c, y), at(a1, c, y), at(a1, cm, y + rise), at(a0, cm, y + rise)].map(p3); return (c === c1) === (along === 'u') ? f : f.reverse(); }) },
    hull(RIDGE, ...[a0 + 0.15, a1 - 0.15].flatMap((a) => [at(a, cm - 0.18, y + rise - 0.1), at(a, cm + 0.18, y + rise - 0.1), at(a, cm - 0.08, y + rise + 0.1), at(a, cm + 0.08, y + rise + 0.1)])),
    ...ends.flatMap((e) => { const a = e < 0 ? a0 : a1, t = [a + e * 0.14, a - e * 0.4]; return [c0, c1].map((c) => hull(WEATHER, ...t.flatMap((q) => [at(q, c, y - 0.1), at(q, c, y + 0.32), at(q, cm, y + rise - 0.1), at(q, cm, y + rise + 0.36)]))); }),
  ];
};
const dormer = (F: Face, s: number, y: number, back: number, w = 1.5, o: { n?: number; kind?: 'hip' | 'gable' | 'shed'; h?: number; deep?: number } = {}): RoofPart[] => {
  const { n = 2, kind = 'hip', h = 1.15, deep = 1.6 } = o, t = y + h, lw = (w - 0.2) / n;
  const c = (e: number, q: number, d: number): CrystalPoint[] => [F.at3(s - w / 2 - e, d, q), F.at3(s + w / 2 + e, d, q)];
  const roof: CrystalPoint[] = kind === 'shed'
    ? [...c(0.14, t + 0.04, -back + 0.16), ...c(0.14, t + 0.16, -back + 0.16), ...c(0.14, t + 0.62, -back - deep - 0.5), ...c(0.14, t + 0.5, -back - deep - 0.5)]
    : kind === 'gable'
      ? [...c(0.16, t - 0.02, -back + 0.12), ...c(0.16, t + 0.1, -back + 0.12), F.at3(s, -back + 0.12, t + w * 0.62), F.at3(s, -back - deep - w * 0.75, t + w * 0.62), ...c(0.16, t + 0.02, -back - deep)]
      : [...c(0.18, t + 0.04, -back + 0.14), ...c(0.18, t + 0.16, -back + 0.14), ...c(0.18, t + 0.16, -back - deep - 0.2), F.at3(s, -back - 0.6, t + 0.72), F.at3(s, -back - deep - 0.8, t + 0.72)];
  return [
    { type: 'crystal', colour: SLATE, corners: [...c(0, y - 0.25, -back - 0.05), ...c(0, t + 0.08, -back - 0.05), ...c(0, t + 0.08, -back - deep), ...c(0, t - 0.1, -back - deep)] },
    { ...F.solid([[s - w / 2, y - 0.05], [s + w / 2, y - 0.05], [s + w / 2, t + 0.05], [s - w / 2, t + 0.05]], -back - 0.3, -back, LIME), glass: GLASS, bands: range(n).map((i) => { const q = s - w / 2 + 0.1 + (i + 0.5) * lw; return { from: F.at3(q, -back, y + 0.08), to: F.at3(q, -back, t - 0.05), width: lw - 0.1 }; }) },
    ...(kind === 'gable' ? [F.solid([[s - w / 2 - 0.02, t], [s + w / 2 + 0.02, t], [s, t + w * 0.56]], -back - 0.3, -back + 0.02, LIME)] : []),
    { type: 'crystal', colour: SLATE, corners: roof },
  ];
};
const stack = (u: number, v: number, w: number, d: number, y1: number): RoofPart[] => {
  RUBBLE.push({ outline: plan(rect(u - w / 2, v - d / 2, u + w / 2, v + d / 2)), top: y1 });
  return [box(u - w / 2 - 0.1, v - d / 2 - 0.1, u + w / 2 + 0.1, v + d / 2 + 0.1, y1 - 0.1, y1 + 0.18, WEATHER), ...nearOnly([-1, 1].map((q) => box(u + (w > d ? q * w * 0.22 : 0) - 0.14, v + (w > d ? 0 : q * d * 0.22) - 0.14, u + (w > d ? q * w * 0.22 : 0) + 0.14, v + (w > d ? 0 : q * d * 0.22) + 0.14, y1 + 0.18, y1 + 0.6, DARK)))];
};
const teeth = (F: Face, s0: number, s1: number, y: number, o: { h?: number; w?: number; gap?: number; thick?: number; colour?: string } = {}): RoofPart[] => {
  const { h = 0.36, w = 0.66, gap = 1.1, thick = 0.35, colour = CHAPEL } = o, n = Math.max(1, Math.round((s1 - s0) / gap));
  return [
    bar(F, s0, s1, y - 0.06, y + 0.06, 0.08, LIME, -thick - 0.05),
    ...nearOnly(range(n).flatMap((i) => { const c = s0 + ((i + 0.5) * (s1 - s0)) / n; return [bar(F, c - w / 2, c + w / 2, y + 0.05, y + h, 0.02, colour, -thick), bar(F, c - w / 2 - 0.04, c + w / 2 + 0.04, y + h - 0.02, y + h + 0.09, 0.07, LIME, -thick - 0.05)]; })),
  ];
};

const oct = (u: number, v: number, r: number): LocalXZ[] => plan(octagon(u, v, r));
const faces = (u: number, v: number, r: number): { F: Face; w: number; k: number }[] => range(8).map((k) => {
  const q = (k * Math.PI) / 4, c = Math.cos(q), n = Math.sin(q), a = r * Math.cos(Math.PI / 8), h = r * Math.sin(Math.PI / 8);
  return { F: face(uv(u + a * c + h * n, v + a * n - h * c), uv(u + a * c - h * n, v + a * n + h * c), uv(u, v)), w: 2 * h, k };
});
const turret = ([u, v, r, top]: readonly [number, number, number, number], o: { tall?: number; tip?: number; cap?: string; end?: string; stage?: number } = {}): RoofPart[] => {
  const { tall = 2.5, tip = 0.95, cap = DARK, end = cap, stage = 2.6 } = o, c = uv(u, v), y0 = top + 0.22;
  const band = (y: number, h: number, grow: number, colour: string): RoofPart => loft(oct(u, v, r + grow), y, oct(u, v, r + grow), y + h, colour);
  const cone: readonly (readonly [number, number])[] = cap === DARK ? [[0, 1.03], [0.34, 0.98], [0.6, 0.72], [0.82, 0.38], [1, 0.17]] : [[0, 1.02], [0.3, 0.86], [0.68, 0.52], [1, 0.24]];
  const cross = y0 + tall + tip * 0.62;
  return [
    ...(cap === DARK ? [band(top - stage, stage, 0.02, DARK)] : []),
    loft(oct(u, v, r + 0.04), top - 0.04, oct(u, v, r + 0.16), top + 0.24, cap),
    ...cone.slice(1).map(([f, q], i) => loft(oct(u, v, r * cone[i]![1]), y0 + tall * cone[i]![0], oct(u, v, r * q), y0 + tall * f, i > 1 ? end : cap)),
    loft(circle(c, 0.11, 6), y0 + tall - 0.05, circle(c, 0.09, 6), y0 + tall + tip, end),
    ...nearOnly([
      band(y0 + tall - 0.04, 0.1, 0.2 - r, end),
      ...[0, 1].map((k) => { const d = k ? [0.3, 0.09] : [0.09, 0.3]; return box(u - d[0]!, v - d[1]!, u + d[0]!, v + d[1]!, cross - 0.13, cross + 0.13, end); }),
      band(top - stage - 0.1, 0.2, 0.08, cap === DARK ? DARK : WEATHER), band(top - stage - 1.75, 0.16, 0.06, WEATHER), band(4.2, 0.2, 0.05, WEATHER), band(1.05, 0.3, 0.2, DARK), band(0, 1.08, 0.12, STONE),
      ...faces(u, v, r + (cap === DARK ? 0.02 : 0)).flatMap(({ F, w }) => [F.solid(gothic(w / 2, top - stage * 0.78, w * 0.52, top - 0.55, 0.26, 2), -0.02, 0.03, TAN), ...ring(F, w / 2, w * 0.52, top - 0.55, 0.26, 0.08, -0.02, 0.08, WEATHER, 2)]),
    ]),
  ];
};
const ribs = (u: number, v: number, steps: readonly (readonly [number, number])[], colour: string): RoofPart[] => nearOnly(steps.slice(1).flatMap(([y, r], i) => {
  const [y0, r0] = steps[i]!, a = oct(u, v, r0 + 0.04), b = oct(u, v, r + 0.04);
  return a.flatMap((p, k): RoofPart[] => {
    const q = b[k]!, m = (f: number): LocalXZ => [p[0] + (q[0] - p[0]) * f, p[1] + (q[1] - p[1]) * f], knob = (f: number): RoofPart => loft(circle(m(f), 0.1, 4), y0 + (y - y0) * f - 0.05, circle(m(f), 0.12, 4), y0 + (y - y0) * f + 0.12, colour);
    return [{ type: 'crystal', colour, corners: [...circle(p, 0.06, 4).map(([x, z]): CrystalPoint => [x, y0, z]), ...circle(q, 0.06, 4).map(([x, z]): CrystalPoint => [x, y + 0.03, z])] }, knob(0.25), knob(0.75)];
  });
}));
const pinnacle = ([x, z]: LocalXZ, y0: number, y1: number, tip: number, r: number, colour: string, shaft = colour): RoofPart[] => [
  loft(circle([x, z], r, 4, 0.5), y0, circle([x, z], r * 0.9, 4, 0.5), y1, shaft), loft(circle([x, z], r * 1.05, 4, 0.5), y1, circle([x, z], r * 0.22, 4, 0.5), tip - r * 1.6, colour),
  ...nearOnly([
    loft(circle([x, z], r * 1.3, 4, 0.5), y1 - 0.06, circle([x, z], r * 1.3, 4, 0.5), y1 + 0.08, colour),
    ...range(4).map((i) => { const f = (i + 0.7) / 4.6, y = y1 + (tip - y1 - r * 1.6) * f; return loft(circle([x, z], r * (1.35 - f), 4, 0.5), y - 0.05, circle([x, z], r * (1.5 - f), 4, 0.5), y + 0.08, colour); }),
    loft(circle([x, z], r * 0.3, 4, 0.5), tip - r * 1.7, circle([x, z], r * 0.3, 4, 0.5), tip, colour), loft(circle([x, z], r * 0.85, 4), tip - r * 1.05, circle([x, z], r * 0.85, 4), tip - r * 0.4, colour),
  ]),
];
const stem = ([x, z]: LocalXZ, y0: number, tip: number, r: number): RoofPart[] => {
  const h = tip - y0, at = (a: number, ra: number, b: number, rb: number): RoofPart => loft(circle([x, z], ra, 6), y0 + h * a, circle([x, z], rb, 6), y0 + h * b, COPPER);
  return [at(0, r * 1.5, 0.45, r * 0.7), at(0.45, r * 0.7, 0.9, r * 0.55), ...nearOnly([at(0.42, r * 1.5, 0.5, r * 1.5), at(0.6, r * 0.7, 0.74, r * 1.5), at(0.74, r * 1.5, 0.92, r * 1.3), at(0.92, r * 1.3, 1, r * 0.4)])];
};
const cupola = (u: number, v: number, r: number, y0: number, y1: number, y2: number, tip: number, open = false): RoofPart[] => {
  const H = y2 - y1, dome: readonly (readonly [number, number])[] = [[y1 + 0.1, r * 1.1], [y1 + H * 0.3, r * 1.03], [y1 + H * 0.58, r * 0.82], [y1 + H * 0.8, r * 0.52], [y2, r * 0.18]];
  return [
    loft(oct(u, v, r), y0, oct(u, v, r), y1, COPPER), loft(oct(u, v, r * 1.12), y1 - 0.1, oct(u, v, r * 1.12), y1 + 0.12, COPPER),
    ...faces(u, v, r).map(({ F, w }) => bar(F, w * 0.25, w * 0.75, y0 + 0.25, y1 - 0.24, 0.03, open ? GLASS : VOID, -0.02)),
    ...nearOnly(faces(u, v, r).flatMap(({ F, w }) => [
      ...[0.2, 0.8].map((f) => bar(F, w * f - 0.05, w * f + 0.05, y0, y1, 0.12, COPPER)),
      ...(open ? [bar(F, w / 2 - 0.035, w / 2 + 0.035, y0 + 0.2, y1 - 0.2, 0.1, COPPER), ...[0.36, 0.7].map((f) => bar(F, w * 0.2, w * 0.8, y0 + (y1 - y0) * f - 0.04, y0 + (y1 - y0) * f + 0.04, 0.09, COPPER)), ...ring(F, w / 2, w * 0.5, y1 - 0.62, 0.3, 0.09, 0, 0.12, COPPER, 2)]
        : range(Math.floor((y1 - y0 - 0.7) / 0.3)).map((i) => bar(F, w * 0.24, w * 0.76, y0 + 0.32 + i * 0.3, y0 + 0.4 + i * 0.3, 0.09, COPPER)))])),
    ...dome.slice(1).map(([y, q], i) => loft(oct(u, v, dome[i]![1]), dome[i]![0], oct(u, v, q), y, COPPER)),
    ...ribs(u, v, dome, COPPER), ...stem(uv(u, v), y2 - 0.1, tip, 0.17),
  ];
};
const stoneLantern = ([u, v, r]: readonly [number, number, number], y: number): RoofPart[] => [
  loft(oct(u, v, r + 0.02), 13, oct(u, v, r + 0.02), y, DARK),
  ...faces(u, v, r + 0.02).flatMap(({ F, w }) => [
    { ...F.solid(gothic(w / 2, 20.6, w * 0.42, 22.3, 0.45, 2), -0.02, 0.05, TAN), glass: '#7d8890', bands: [{ from: F.at3(w / 2, 0.05, 20.7), to: F.at3(w / 2, 0.05, 22.72), width: w * 0.4 }] },
    ...nearOnly([...ring(F, w / 2, w * 0.42, 22.3, 0.45, 0.1, -0.02, 0.14, TAN, 2), bar(F, w / 2 - 0.03, w / 2 + 0.03, 20.6, 22.6, 0.09, TAN), bar(F, 0, w, 20.3, 20.5, 0.14, '#57524a'), bar(F, 0, w, 23.1, 23.3, 0.14, '#57524a'), bar(F, 0, w, y - 0.25, y + 0.1, 0.16, DARK), ...[0.25, 0.5, 0.75].map((f) => bar(F, w * f - 0.05, w * f + 0.05, 23.35, y - 0.3, 0.08, '#57524a'))]),
  ]),
  ...oct(u, v, r + 0.14).flatMap((p) => [loft(circle(p, 0.3, 4, 0.5), 13.5, circle(p, 0.26, 4, 0.5), y - 1.2, DARK), ...pinnacle(p, y - 1.3, y + 1.15, y + 2.75, 0.19, DARK, '#6d624e')]),
  ...cupola(u, v, 1.58, y, y + 2.45, y + 5.35, y + 6.9),
];
const copperLantern = ([u, v, r]: readonly [number, number, number]): RoofPart[] => [
  loft(oct(u, v, r + 0.35), 12.6, oct(u, v, r), 15.1, COPPER), ...cupola(u, v, r * 0.86, 15, 19.3, 21.75, 23.1, true),
  ...oct(u, v, r * 1.12).flatMap((p) => pinnacle(p, 14, 17.6, 19.2, 0.12, COPPER)),
];

const plank = (F: Face, s: number, y: number, w: number, h: number, o: { glazed?: boolean; lime?: string; colour?: string; head?: number } = {}): RoofPart[] => {
  const { glazed, lime = LIME, colour = '#8a5a30', head = 0.35 } = o;
  return [
    { ...bar(F, s - w / 2, s + w / 2, y, y + h, 0.05, colour), ...(glazed ? { glass: GLASS, bands: [-1, 1].map((d) => ({ from: F.at3(s + d * w * 0.25, 0.05, y + h * 0.2), to: F.at3(s + d * w * 0.25, 0.05, y + h - 0.15), width: w * 0.32 })) } : {}) },
    bar(F, s - w / 2 - 0.22, s + w / 2 + 0.22, y + h, y + h + head, 0.09, lime),
    ...nearOnly([...[-1, 1].map((d) => bar(F, s + d * (w / 2 + 0.11) - 0.11, s + d * (w / 2 + 0.11) + 0.11, y, y + h, 0.12, lime)), bar(F, s - w / 2 - 0.3, s + w / 2 + 0.3, y + h + head, y + h + head + 0.12, 0.24, WEATHER), ...(glazed ? [bar(F, s - 0.02, s + 0.02, y, y + h, 0.08, IRON)] : [0.18, 0.78].map((f) => bar(F, s - w / 2 + 0.04, s + w * 0.3, y + h * f, y + h * f + 0.06, 0.07, IRON)))]),
  ];
};
const lamp = (F: Face, s: number, y: number): RoofPart[] => nearOnly([bar(F, s - 0.04, s + 0.04, y + 0.36, y + 0.5, 0.3, IRON), bar(F, s - 0.11, s + 0.11, y, y + 0.36, 0.32, IRON, 0.1), bar(F, s - 0.08, s + 0.08, y + 0.04, y + 0.3, 0.335, '#cdbf94', 0.09)]);
const flight = (u0: number, u1: number, edge: number, dir: number, n: number, riser: number, colour: string, base = 0): RoofPart[] => range(n).map((i) => { const a = edge + dir * i * 0.3, b = a + dir * 0.3; return box(u0, Math.min(a, b), u1, Math.max(a, b), 0, base + riser * (n - i), colour); });
const railing = (a: UV2, b: UV2, y0: number, y1: number, h = 0.95, gap = 0.16): RoofPart[] => {
  const L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(2, Math.round(L / gap)), du = (b[0] - a[0]) / L, dv = (b[1] - a[1]) / L, e = 0.025;
  const at = (f: number, k: number, y: number): UV3 => [a[0] + (b[0] - a[0]) * f - dv * k, a[1] + (b[1] - a[1]) * f + du * k, y0 + (y1 - y0) * f + y];
  const rail = (y: number, t: number): RoofPart => hull(IRON, ...[0, 1].flatMap((f) => [-e, e].flatMap((k) => [at(f, k, y), at(f, k, y + t)])));
  return [rail(h - 0.05, 0.05), ...nearOnly([rail(0.12, 0.04), ...range(n + 1).map((i) => { const f = i / n, k = i % 8 && i < n ? 0.008 : 0.022, q = k / L; return hull(IRON, ...[f - q, f + q].flatMap((g) => [-k, k].flatMap((j) => [at(g, j, 0), at(g, j, h - 0.02)]))); })])];
};

const DOOR_U = 8.76;
const entrance = (): RoofPart[] => {
  const F = S(40.2), G = S(40.95), c = DOOR_U, w = 2.26, spring = 2.5, rise = 0.74;
  const pts = curve(c, w, spring, rise, 4), shafts = [6.62, 10.88];
  return [
    ...([[6.62, c - w / 2], [c + w / 2, 10.88]] as const).map(([a, b]) => bar(G, a, b, 0, 8.85, 0, PORCH, -0.85)),
    ...pts.slice(1).map((p, i) => G.solid([pts[i]!, p, [p[0], 4.6], [pts[i]![0], 4.6]], -0.85, 0, PORCH)), bar(G, c - w / 2 - 0.05, c + w / 2 + 0.05, 7.4, 8.85, 0, PORCH, -0.85), bar(G, c - w / 2 - 0.05, c + w / 2 + 0.05, 4.5, 7.5, -0.2, PORCH, -0.85),
    ...lights(S(40.75), c - 0.03, 4.72, 2.3, 2.62, 4, { rows: 3, plain: true, colour: PORCH }),
    ...nearOnly([
      ...ring(G, c, w, spring, rise, 0.16, -0.3, 0.05, LIME, 4), ...ring(G, c, w + 0.32, spring, rise + 0.16, 0.14, -0.2, 0.11, PORCH, 4), ...ring(G, c, w + 0.6, spring, rise + 0.3, 0.13, -0.1, 0.18, WEATHER, 4),
      ...[-1, 1].flatMap((d) => [0, 0.16].map((k) => bar(G, c + d * (w / 2 + 0.07 + k) - 0.06, c + d * (w / 2 + 0.07 + k) + 0.06, 0.25, spring, 0.05 + k * 0.4, LIME, -0.3))),
      bar(G, 7.05, 10.45, 4.28, 4.5, 0.16, LIME), bar(G, 7.05, 10.45, 3.68, 3.8, 0.12, WEATHER), bar(G, 8.32, 9.18, 3.8, 4.26, 0.09, LIME), bar(G, 8.4, 9.1, 3.87, 4.2, 0.11, TAN),
      bar(G, 7.05, 10.45, 7.72, 7.94, 0.14, WEATHER), bar(G, 7.05, 10.45, 8.78, 8.92, 0.12, WEATHER, -0.9), bar(G, c - 1, c + 1, 8.9, 9.04, 0.12, WEATHER, -0.5), bar(G, c - 0.62, c + 0.62, 8.9, 9.24, 0.14, WEATHER, -0.4),
      bar(G, c - 0.62, c + 0.62, 8.05, 8.9, 0.07, LIME), G.solid([[c, 8.12], [c + 0.34, 8.38], [c + 0.34, 8.78], [c - 0.34, 8.78], [c - 0.34, 8.38]], 0, 0.16, PORCH),
    ]),
    ...shafts.flatMap((u): RoofPart[] => { const o = (r: number): LocalXZ[] => oct(u, 40.82, r); return [
      loft(o(0.47), 0, o(0.44), 7.8, '#8f897d'), loft(o(0.47), 7.8, o(0.47), 9.62, PORCH), loft(o(0.56), 9.62, o(0.56), 9.8, WEATHER), loft(o(0.56), 9.8, o(0.44), 9.98, WEATHER),
      ...nearOnly([loft(o(0.56), 0, o(0.52), 0.75, '#8f897d'), loft(o(0.55), 0.75, o(0.5), 0.92, WEATHER), loft(o(0.54), 7.68, o(0.54), 7.86, WEATHER), loft(o(0.5), 4.3, o(0.5), 4.46, WEATHER), ...faces(u, 40.82, 0.47).flatMap(({ F: Q, w: q }) => [Q.solid(gothic(q / 2, 8.1, q * 0.5, 9.2, 0.18, 2), -0.02, 0.012, '#6f6452')])]),
    ]; }),
    box(7.65, 38.65, 9.87, 41.15, 0, 0.15, WEATHER), box(7.65, 38.65, 9.87, 39.9, 0.15, 0.3, WEATHER),
    ...door(S(38.62), c, 0.3, 2.1, 2.85, { rise: 0.7, glazed: true, lime: PORCH }), ...[-1, 1].map((d) => box(c + d * 1.07 - 0.04, 39.2, c + d * 1.07 + 0.04, 40.3, 0.3, 2.55, OAK)),
    ...door(F, 5.62, 0.3, 0.9, 2.0, { rise: 0.32, lime: TAN }), box(4.95, 40.28, 6.1, 40.62, 0, 0.3, WEATHER), box(4.85, 40.62, 6.1, 40.95, 0, 0.15, WEATHER), ...lights(F, 11.95, 1.5, 0.62, 1.35, 1, { plain: true, colour: TAN }),
    ...front(F, 5.66, 9.5, 1.06, 1.74, 2, 2), ...front(F, c, 9.5, 1.6, 1.74, 3, 2), ...front(F, 11.8, 9.5, 1.0, 1.74, 2, 2),
    ...[7.9, 9.84].flatMap((s) => pointed(F, s, 12.65, 0.98, 1.55, 2, { rise: 0.42, lime: TAN })),
    ...string(F, 4.2, 13.2, 11.55, 0.12), ...string(F, 4.2, 6.2, 4.3), ...string(F, 11.3, 13.2, 4.3), ...plinth(F, 4.2, 4.95), ...plinth(F, 11.4, 13.2),
    ...gableFront(F, c, 12.3, 9.5, 5.95, { finial: 0, crockets: true, coping: DARK }),
    loft(circle(flat(F, c, 0.08), 0.24, 8), 16.95, circle(flat(F, c, 0.08), 0.24, 8), 18.85, DARK), loft(circle(flat(F, c, 0.08), 0.17, 8), 18.85, circle(flat(F, c, 0.08), 0.15, 8), 20.2, LIME), loft(circle(flat(F, c, 0.08), 0.22, 8), 20.2, circle(flat(F, c, 0.08), 0.06, 8), 20.75, LIME), ...finial(flat(F, c, 0.08), 20.7, 0.62, DARK, 0.09),
    ...turret(TURRETS.entryW), ...turret(TURRETS.entryE),
  ];
};
const front = (F: Face, s: number, y: number, w: number, h: number, n: number, rows = 1, colour = TAN): RoofPart[] => lights(F, s, y, w, h, n, { plain: true, colour, rows });
const plinth = (F: Face, s0: number, s1: number): RoofPart[] => nearOnly([bar(F, s0, s1, 0.88, 1.02, 0.13, '#5b5750'), bar(F, s0, s1, 0.72, 0.9, 0.08, '#6a655c')]);

const shoulder = (F: Face, s0: number, s1: number, pin: number, wins: RoofPart[]): RoofPart[] => {
  const m = (s0 + s1) / 2;
  return [
    ...wins, bar(F, s0, s1, 12.42, 12.62, 0.1, DARK, -0.5), bar(F, m - 0.75, m + 0.75, 12.6, 12.85, 0, STONE, -0.4), F.solid([[m - 0.8, 12.83], [m + 0.8, 12.83], [m + 0.42, 13.12], [m - 0.42, 13.12]], -0.48, 0.09, DARK),
    ...string(F, s0, s1, 11.55), ...string(F, s0, s1, 4.3), ...plinth(F, s0, s1),
    ...buttress(F, pin, 0.95, [[4.3, 0.95], [8.7, 0.7], [12.1, 0.45]]), ...pinnacle(flat(F, pin, 0.12), 12.1, 14, 17.05, 0.4, DARK),
  ];
};
const gablet = (F: Face, s: number, w: number, y0: number, y: number, rise: number, tip: number, colour: string, crest = false): RoofPart[] => {
  rubble(F, s - w / 2, s + w / 2, y, -0.5, 0.02);
  return [
    ...gableFront(F, s, y, w, rise, { t0: -0.45, t1: 0.03, finial: 0 }), loft(circle(flat(F, s, -0.2), 0.16, 6), y + rise + 0.1, circle(flat(F, s, -0.2), 0.1, 6), tip - 0.5, colour), ...finial(flat(F, s, -0.2), tip - 0.75, 0.75, colour, 0.09),
    ...(crest ? nearOnly([bar(F, s - 0.26, s + 0.26, y + 0.35, y + 0.95, 0.14, LIME)]) : []), ...nearOnly([bar(F, s - w / 2, s + w / 2, y0, y0 + 0.12, 0.1, WEATHER)]),
  ];
};
const canted = (F: Face, c: number, b: { w: number; front: number; out: number; top: number; n: number; rows: readonly (readonly [y: number, h: number, rows: number])[]; clear?: number; lime?: string; mark?: LocalXZ[]; sides?: boolean }): RoofPart[] => {
  const { w, front: f, out, top, rows, clear, lime = TAN, sides = true } = b, xz = (s: number, t: number): LocalXZ => flat(F, s, t);
  const ringAt = (g: number, k = 1): LocalXZ[] => [xz(c - (w / 2 + g) * k, -0.1), xz(c - (f / 2 + g * 0.6) * k, (out + g) * k), xz(c + (f / 2 + g * 0.6) * k, (out + g) * k), xz(c + (w / 2 + g) * k, -0.1)];
  RUBBLE.push({ outline: [xz(c - w / 2, -0.113), xz(c - f / 2, out), xz(c + f / 2, out), xz(c + w / 2, -0.113)], top, ...(clear ? { lift: { at: xz(c, out / 2), clear } } : {}) });
  b.mark?.push(xz(c, out - 0.1));
  const cants = sides ? [-1, 1].map((d) => { const a = xz(c + (d * w) / 2, 0), e = xz(c + (d * f) / 2, out); return { F: face(d < 0 ? a : e, d < 0 ? e : a, xz(c, -3)), len: Math.hypot(e[0] - a[0], e[1] - a[1]) }; }) : [];
  const fore = face(xz(c - 50, out), xz(c + 50, out), xz(c, -3)), band = (y: number, h: number, g: number, colour = WEATHER): RoofPart => loft(ringAt(g), y, ringAt(g), y + h, colour);
  return [
    ...rows.flatMap(([y, h, r]) => [...lights(fore, 50, y, f - 0.3, h, b.n, { plain: true, colour: lime, rows: r }), ...cants.flatMap(({ F: G, len }) => (len > 0.75 ? lights(G, len / 2, y, len - 0.34, h, 1, { plain: true, colour: lime, rows: r }) : []))]),
    ...nearOnly(rows.flatMap(([y, h]) => [band(y - 0.36, 0.13, 0.06), band(y + h + 0.24, 0.13, 0.06)])), band(top - 0.05, 0.16, 0.1),
    ...(clear ? [loft(ringAt(0, 0.35), clear - 0.95, ringAt(0.04), clear, WEATHER), band(clear, 0.16, 0.06)] : []),
  ];
};
const pavilion = (c: number, half: number, v: number, turrets: readonly (readonly [number, number, number, number])[], parts: RoofPart[]): RoofPart[] => {
  const F = S(v);
  return [
    ...parts, ...string(F, c - half, c + half, 11.05, 0.12), ...string(F, c - half, c + half, 4.3), ...plinth(F, c - half, c + half),
    ...gableFront(F, c, 12.35, half * 2 + 0.1, 2.95, { finial: 0, crockets: true }), ...gable('v', c - half, 30.6, c + half, v - 0.3, 12.35, 2.75),
    loft(circle(flat(F, c, 0.05), 0.2, 8), 14.5, circle(flat(F, c, 0.05), 0.2, 8), 15.85, WEATHER), loft(circle(flat(F, c, 0.05), 0.15, 8), 15.85, circle(flat(F, c, 0.05), 0.13, 8), 17.8, LIME), ...finial(flat(F, c, 0.05), 17.7, 0.95, LIME, 0.12),
    ...turrets.flatMap((t) => turret(t, { tall: 1.95, tip: 0.42, cap: PALE, stage: 2.4 })),
  ];
};
const pavilionW = (): RoofPart[] => {
  const F = S(37.8), G = S(39), c = -17.95;
  rubble(F, -19.75, -15.85, 10.05, -0.1, 1.2);
  return pavilion(c, 3.5, 37.8, [TURRETS.pavilionWW, TURRETS.pavilionWE], [
    ...front(F, -17.8, 11.7, 1.6, 1.02, 3), ...front(G, -17.8, 5.45, 3.3, 3.65, 5, 3), ...front(G, -17.8, 1.6, 3.2, 2.3, 5, 2),
    bar(G, -19.85, -15.75, 9.98, 10.16, 0.1, WEATHER, -1.25), bar(G, -18.7, -16.9, 10.1, 10.6, 0, STONE, -0.35), bar(G, -18.75, -16.85, 10.58, 10.72, 0.1, WEATHER, -0.45),
    ...nearOnly([bar(G, -18.2, -17.4, 9.45, 10.45, 0.1, LIME), bar(G, -19.75, -15.85, 9.35, 9.47, 0.1, WEATHER), bar(G, -19.75, -15.85, 4.3, 4.46, 0.12, WEATHER), ...[-19.45, -16.15].map((s) => bar(G, s - 0.22, s + 0.22, 10.1, 10.4, 0, STONE, -0.35))]), ...plinth(G, -19.75, -15.85),
  ]);
};
const pavilionE = (): RoofPart[] => {
  const F = S(38.1), c = 35.62;
  return pavilion(c, 3.45, 38.1, [TURRETS.pavilionEW, TURRETS.pavilionEE], [
    ...front(F, 35.42, 11.7, 1.65, 1.1, 3), ...front(F, 35.42, 8.5, 1.55, 1.3, 3), ...front(F, 33.7, 8.5, 0.56, 1.3, 1), ...front(F, 37.1, 8.5, 0.56, 1.3, 1),
    ...canted(F, 35.5, { w: 3.7, front: 2.2, out: 0.95, top: 7.55, n: 3, rows: [[5.2, 1.75, 2], [1.6, 2.2, 2]] }), ...teeth(S(39.05), 34.45, 36.55, 7.6, { gap: 0.72, w: 0.42, h: 0.3, colour: STONE }),
    ...eastPorch(),
  ]);
};
const eastPorch = (): RoofPart[] => {
  const F = S(40.2), c = 40.9, w = 1.6, pts = curve(c, w, 1.95, 0.55, 3);
  return [
    ...pts.slice(1).map((p, i) => F.solid([pts[i]!, p, [p[0], 2.95], [pts[i]![0], 2.95]], -0.45, 0.02, TAN)),
    ...nearOnly([...ring(F, c, w, 1.95, 0.55, 0.18, -0.1, 0.1, LIME), ...ring(F, c, w + 0.36, 1.95, 0.73, 0.14, -0.05, 0.18, WEATHER), ...[-1, 1].map((d) => bar(F, c + d * (w / 2 + 0.09) - 0.09, c + d * (w / 2 + 0.09) + 0.09, 0, 1.95, 0.1, LIME)), F.solid([[c, 2.95], [c + 0.25, 3.12], [c + 0.25, 3.5], [c - 0.25, 3.5], [c - 0.25, 3.12]], 0, 0.12, LIME)]),
    ...plank(S(38.62), c, 0.15, 1.3, 2.15, { colour: OAK, lime: TAN, head: 0.25 }), box(40.12, 38.65, 41.68, 40.5, 0, 0.15, WEATHER),
    ...lights(E(42.3), 38.3, 1.3, 1.15, 1.25, 2, { plain: true, colour: TAN }), ...teeth(F, 39.2, 42.3, 3.72, { gap: 0.95, w: 0.55, h: 0.3, colour: STONE }), ...teeth(E(42.3), 36.4, 40.2, 3.72, { gap: 0.95, w: 0.55, h: 0.3, colour: STONE }), box(39.2, 36.5, 41.9, 39.8, 3.7, 3.74, GRAVEL),
    ...buttress(F, 42.02, 0.5, [[2.7, 0.5]]), ...buttress(E(42.3), 39.9, 0.5, [[2.7, 0.5]]),
  ];
};
const frontRanges = (): RoofPart[] => {
  const west = S(36.6), east = S(37), end = S(36.4), G = E(52.5);
  const shoulders = ([[50.18, 35.75, 52.32, 36.8, 12.2], [51.4, 34.9, 52.32, 35.8, 12.9], [50.18, 24.3, 52.32, 25.4, 12.2], [51.4, 25.35, 52.32, 26.4, 12.9]] as const);
  shoulders.forEach(([u0, v0, u1, v1, top]) => RUBBLE.push({ outline: plan(rect(u0, v0, u1, v1)), top }));
  return [
    ...front(west, -12.35, 6.1, 1.1, 2.9, 2, 2), ...front(west, -3.45, 6.1, 1.1, 2.9, 2, 2), ...front(west, -12.3, 1.3, 2.1, 2.4, 4, 2), ...front(west, -7.5, 1.2, 2.75, 2.35, 4, 2), ...front(west, -3.3, 1.3, 1.5, 2.4, 3, 2),
    ...canted(west, -7.6, { w: 3, front: 1.75, out: 0.72, top: 9.25, n: 2, rows: [[5.4, 3.6, 3]], clear: 5.0 }), loft([[-9.15, -0.1], [-8.5, 0.78], [-6.7, 0.78], [-6.05, -0.1]].map(([s, t]) => flat(west, s!, t!)), 9.35, [[-8.6, -0.1], [-6.6, -0.1]].map(([s, t]) => flat(west, s!, t!)), 10.05, WEATHER),
    ...gablet(west, -7.55, 3.9, 10.2, 11.55, 1.95, 14.8, LIME, true), ...gable('v', -9.4, 31.8, -5.7, 36.2, 11.5, 1.75),
    ...gutter(west, -14, -9.6, 10.3), ...gutter(west, -5.5, -1.8, 10.3), ...pipe(west, -10.4, 10.3), ...pipe(west, -5.1, 10.3), ...string(west, -14, -1.8, 4.3), ...plinth(west, -14, -1.8), ...corbels(west, -14, -1.8, 10.0),
    ...gutter(west, -25.7, -22, 10.3), ...front(west, -23.8, 6.1, 1.1, 2.4, 2, 2), ...front(west, -23.8, 1.5, 1.2, 2.2, 2, 2),
    ...[20.0, 20.9, 21.8].flatMap((s) => front(east, s, 8.35, 0.48, 1.05, 1)), ...front(east, 20.75, 5.4, 1.55, 1.6, 3), ...front(east, 20.55, 1.5, 2.1, 2.25, 4, 2),
    ...canted(east, 24.95, { w: 3.7, front: 2.2, out: 0.95, top: 10.75, n: 3, rows: [[8.6, 1.3, 1], [5.35, 1.55, 1], [1.6, 2.2, 2]] }), ...gablet(east, 24.87, 3.6, 10.2, 11.85, 1.6, 14.6, DARK), ...gable('v', 23.2, 32.2, 26.5, 36.6, 11.8, 1.45),
    ...front(east, 29.3, 8.4, 1.2, 1.1, 2), ...front(east, 29.3, 5.4, 1.2, 1.6, 2), ...front(east, 29.35, 1.6, 1.5, 2.1, 3, 2),
    ...gutter(east, 19, 23, 10.3), ...gutter(east, 26.8, 31.6, 10.3), ...pipe(east, 22.85, 10.3), ...pipe(east, 27.3, 10.3), ...string(east, 19, 31.6, 4.3), ...plinth(east, 19, 31.6), ...corbels(east, 19, 31.6, 10.0),
    ...[21.45, 29.45].flatMap((s) => dormer(east, s, 11.75, 1.95, 1.65, { n: 3, h: 1.05 })),
    ...front(end, 43.3, 8.6, 1, 0.95, 2), ...front(end, 43.3, 5.6, 1, 1.1, 2), ...front(end, 45.75, 7.1, 0.9, 1.2, 2), ...front(end, 45.75, 3.5, 0.9, 2.1, 2, 2), ...front(end, 48.1, 8.4, 1.2, 1.1, 2), ...front(end, 48.1, 5.3, 1.2, 1.6, 2), ...front(end, 48.1, 1.6, 1.5, 2.1, 3, 2),
    ...gutter(end, 39.6, 49.3, 10.3), ...pipe(end, 44.55, 10.3), ...string(end, 42.4, 49.3, 4.3), ...plinth(end, 42.4, 49.3), ...corbels(end, 39.8, 49.3, 10.0), ...dormer(end, 46.85, 11.75, 1.95, 1.4, { n: 3, h: 1.05 }),
    ...buttress(end, 49.75, 0.85, [[4.3, 0.75], [8.7, 0.55], [11.9, 0.32]]), ...pinnacle(flat(end, 49.75, -0.05), 11.6, 13.4, 16, 0.34, DARK),
    ...shoulders.map(([u0, v0, u1, v1, top]) => box(u0 - 0.08, v0 - 0.08, u1 + 0.08, v1 + 0.08, top - 0.02, top + 0.14, DARK)),
    ...[29.05, 32.35].flatMap((s) => [...front(G, s, 5.2, 1.5, 4, 3, 3), ...front(G, s, 1.6, 1.4, 2, 3, 2)]), ...front(G, 30.7, 12.1, 1.5, 1, 3), ...string(G, 27.4, 34, 4.3), ...string(G, 27.4, 34, 11.1, 0.12), ...plinth(G, 27.4, 34),
    ...gableFront(G, 30.7, 11.55, 7.2, 3.8, { finial: 0, crockets: true }), loft(circle(flat(G, 30.7, 0.05), 0.19, 8), 14.7, circle(flat(G, 30.7, 0.05), 0.13, 8), 17.9, LIME), ...finial(flat(G, 30.7, 0.05), 17.8, 0.95, LIME, 0.12),
    ...[TURRETS.endN, TURRETS.endS].flatMap((t) => turret(t, { tall: 1.95, tip: 0.42, cap: PALE, stage: 2.4 })),
  ];
};
const corbels = (F: Face, s0: number, s1: number, y: number): RoofPart[] => nearOnly(range(Math.round((s1 - s0) / 0.62)).map((i) => bar(F, s0 + 0.25 + i * 0.62, s0 + 0.43 + i * 0.62, y - 0.12, y + 0.12, 0.13, WEATHER)));
const frontRoofs = (): RoofPart[] => [
  ...gable('u', -25.9, 24.5, 52.2, 36.6, 10.3, 4.5), ...gable('v', 3.95, 22.7, 13.45, 39.9, 12.3, 5.5),
  ...stoneLantern(LANTERNS.centre, 24.4), ...copperLantern(LANTERNS.west), ...copperLantern(LANTERNS.east),
  ...stack(18.35, 34.2, 1.5, 1, 16.7), ...stack(2.3, 36.2, 1.1, 1, 15.6), ...stack(28.9, 29.6, 1.7, 0.9, 16.1), ...stack(-25.2, 31.6, 1, 1.7, 17.6), ...stack(41.6, 29.4, 1.6, 0.9, 16.6), ...roundStack(31.35, 34.3, 0.62, 17.1), ...roundStack(32.55, 33.9, 0.62, 17.1),
];
const roundStack = (u: number, v: number, r: number, top: number): RoofPart[] => { RUBBLE.push({ outline: oct(u, v, r), top }); return [loft(oct(u, v, r + 0.1), top - 0.5, oct(u, v, r + 0.12), top + 0.05, WEATHER), ...nearOnly([loft(oct(u, v, r * 0.5), top, oct(u, v, r * 0.45), top + 0.35, DARK)])]; };

const quadSouth = (): RoofPart[] => {
  const worn = (F: Face, s: number, y: number, w: number, h: number, n: number, rows = 1): RoofPart[] => front(F, s, y, w, h, n, rows, WORN);
  const F = N(22.5), R = N(24.5), L = N(23.5), G = N(21.35), B = N(23.4), c = DOOR_U - 0.25;
  RUBBLE.push({ outline: plan(rect(6.6, 21.4, 10.42, 22.62)), top: 11.2, lift: { at: uv(8.5, 22), clear: 4.35 } });
  const H = N(21.4), arch = curve(c, 2.05, 1.95, 1.0, 4);
  return [
    ...[5.5, 11.45].flatMap((s) => [...worn(F, s, 9.07, 1.15, 1.58, 2), ...worn(F, s, 5.4, 1.12, 2.15, 2, 2), ...worn(F, s, 1.1, 1.08, 2.25, 2, 2)]), ...[7.55, 9.5].flatMap((s) => worn(F, s, 12.6, 1.05, 1.36, 2)),
    ...worn(H, c, 9.25, 3.2, 1.45, 5), ...worn(H, c, 5.4, 3.3, 2.35, 5, 2), bar(H, 6.5, 10.52, 11.15, 11.45, 0.12, COPPER, -1.2),
    ...nearOnly([bar(H, 6.6, 10.42, 11.45, 11.58, 0.06, WEATHER, -0.3), bar(H, 6.6, 10.42, 12.15, 12.32, 0.06, WEATHER, -0.3), ...range(12).map((i) => bar(H, 6.72 + i * 0.32, 6.86 + i * 0.32, 11.56, 12.17, -0.05, WEATHER, -0.2)), ...[-1, 1].flatMap((d) => [bar(H, c + d * 0.95 - 0.09, c + d * 0.95 + 0.09, 5.35, 10.75, 0.13, TAN)])]),
    ...[6.72, 10.3].map((u) => box(u - 0.12, 21.35, u + 0.12, 22.5, 11.45, 12.3, WEATHER)),
    ...gableFront(F, 8.55, 12.3, 9.3, 5.5, { finial: 1.5 }), ...[3.95, 12.95].flatMap((s) => [bar(F, s - 0.42, s + 0.42, 12.1, 13.5, 0.1, STONE, -0.5), bar(F, s - 0.5, s + 0.5, 13.45, 13.65, 0.18, DARK, -0.6), ...pinnacle(flat(F, s, -0.2), 13.6, 14.2, 15.85, 0.24, DARK)]),
    ...[6.95, 10.07].map((s) => bar(G, s - 0.42, s + 0.42, 0, 3.55, 0, PORCH, -1.15)), ...arch.slice(1).map((p, i) => G.solid([arch[i]!, p, [p[0], 3.6], [arch[i]![0], 3.6]], -1.15, 0, PORCH)), bar(G, 6.53, 10.49, 3.55, 4.2, 0.02, PORCH, -1.15), bar(G, 6.45, 10.57, 4.18, 4.4, 0.16, COPPER, -1.2),
    ...nearOnly([...ring(G, c, 2.05, 1.95, 1.0, 0.2, -0.3, 0.07, LIME, 4), ...[6.85, 10.17].flatMap((s) => [loft(circle(flat(G, s, 0.08), 0.2, 8), 0.4, circle(flat(G, s, 0.08), 0.17, 8), 3.2, LIME), loft(circle(flat(G, s, 0.08), 0.28, 8), 0, circle(flat(G, s, 0.08), 0.22, 8), 0.42, LIME), loft(circle(flat(G, s, 0.08), 0.18, 8), 3.18, circle(flat(G, s, 0.08), 0.3, 8), 3.5, LIME)]),
      H.solid([[c - 0.5, 5.2], [c + 0.5, 5.2], [c + 0.5, 4.75], [c, 4.42], [c - 0.5, 4.75]], 0, 0.16, '#8d9486'), bar(H, c - 1.05, c - 0.5, 4.42, 4.72, 0.1, LIME), bar(H, c + 0.5, c + 1.05, 4.42, 4.72, 0.1, LIME), ...ring(H, c, 0.9, 5.05, 0.25, 0.1, 0, 0.18, LIME, 2)]),
    ...door(N(22.35), c, 0.15, 2.05, 2.75, { rise: 0.95, glazed: true, lime: PORCH }), box(c - 1.0, 21.05, c + 1.0, 22.35, 0, 0.15, WEATHER),
    bar(F, 3.9, 6.4, 4.18, 4.36, 0.2, COPPER), bar(F, 10.6, 13.5, 4.18, 4.36, 0.2, COPPER),
    ...[22.85, 19.15, 15.8].flatMap((s) => lights(L, s, 1.15, 1.1, 1.75, 2, { plain: true, colour: WORN, rows: 2 })), bar(L, 13.5, 24.6, 3.68, 3.86, 0.2, COPPER, -1.05),
    ...worn(R, 23.0, 8.5, 0.95, 1.3, 2), ...worn(R, 21.05, 8.55, 0.5, 1.2, 1), ...worn(R, 19.0, 8.5, 1, 1.3, 2), ...worn(R, 17.2, 8.55, 0.5, 1.2, 1), ...worn(R, 15.2, 8.5, 1, 1.3, 2),
    ...worn(R, 23.3, 5.1, 0.6, 1.5, 1), ...worn(R, 21.0, 5.1, 1.05, 1.5, 2), ...worn(R, 18.4, 5.1, 1.05, 1.5, 2), ...worn(R, 15.4, 5.1, 1, 1.5, 2), ...pipe(R, 22.3, 10.3), ...pipe(R, 16.3, 10.3), ...gutter(R, 13.6, 23.5, 10.3),
    ...[21.7, 17.4].flatMap((s) => dormer(R, s, 11.6, 1.75, 1.5, { h: 1 })),
    ...[0.6, -3.7, -13.2, -16.75].flatMap((s, i) => worn(R, s, 5.35, i > 2 ? 1.5 : 1.95, 3.5, i > 2 ? 2 : 3, 3)), ...worn(R, -8.75, 5.3, 2.7, 3.75, 4, 3), ...[0.75, -3.7, -12.95, -16.6].flatMap((s) => arched(R, s, 0.95, 1.85, 2.2, 3)), ...arched(B, -8.8, 0.95, 1.9, 2.2, 3),
    ...gablet(R, -8.85, 3.8, 10.2, 11.95, 1.45, 14.2, WEATHER), ...gable('v', -10.6, 25, -7.1, 29, 11.9, 1.3),
    bar(B, -11.65, -5.95, 4.32, 4.56, 0.16, COPPER, -1.2), ...nearOnly([bar(B, -11.5, -6.1, 5.2, 5.36, 0, WEATHER, -0.22), ...range(17).map((i) => bar(B, -11.35 + i * 0.31, -11.21 + i * 0.31, 4.55, 5.22, -0.04, WEATHER, -0.18))]), ...[-11.4, -6.2].flatMap((s) => [bar(B, s - 0.2, s + 0.2, 4.5, 5.5, 0.04, WEATHER, -0.36), ...pinnacle(flat(B, s, -0.16), 5.5, 5.8, 6.7, 0.16, WEATHER)]),
    ...pipe(R, -5.4, 10.3), ...pipe(R, 2.6, 10.3), ...pipe(R, -11.9, 10.3), ...gutter(R, -19.7, -10.9, 10.3), ...gutter(R, -6.8, 3.6, 10.3), ...corbels(R, -19.7, 3.6, 10.0), ...string(R, -19.7, -11.5, 4.2), ...string(R, -6.1, 3.6, 4.2), ...[-1.5, -14.9].flatMap((s) => buttress(R, s, 0.55, [[2.4, 0.42]])),
    ...lights(W(23.6), 23.8, 10.4, 0.5, 1.3, 1, { plain: true, colour: WORN }), ...gableFront(W(23.6), 23.8, 12.55, 1.85, 0.65, { finial: 0, t0: -1.75 }),
    ...[38, 41.5, 45, 48.3].flatMap((s) => [...worn(R, s, 8.5, 1.1, 1.3, 2), ...worn(R, s, 5.2, 1.1, 1.6, 2), ...worn(R, s, 1.5, 1.1, 1.9, 2)]), ...[43, 46.8].flatMap((s) => dormer(R, s, 11.6, 1.75, 1.7, { h: 1, kind: 'shed' })), ...gutter(R, 37, 49.7, 10.3),
  ];
};
const arched = (F: Face, s: number, y: number, w: number, h: number, n: number): RoofPart[] => {
  const spring = y + h - 0.32, lw = w / n;
  return [
    { ...F.solid(gothic(s, y, w, spring, 0.32), -0.05, 0.07, TAN), glass: GLASS, bands: range(n).map((i) => ({ from: F.at3(s - w / 2 + (i + 0.5) * lw, 0.07, y + 0.05), to: F.at3(s - w / 2 + (i + 0.5) * lw, 0.07, y + h - 0.12), width: lw - 0.12 })) },
    ...nearOnly([...ring(F, s, w, spring, 0.32, 0.2, -0.02, 0.12, TAN), ...[-1, 1].map((d) => bar(F, s + d * (w / 2 + 0.08) - 0.08, s + d * (w / 2 + 0.08) + 0.08, y, spring, 0.12, TAN)), bar(F, s - w / 2 - 0.16, s + w / 2 + 0.16, y - 0.16, y, 0.18, WEATHER), bar(F, s - w / 2, s + w / 2, y + h * 0.56, y + h * 0.56 + 0.09, 0.14, TAN), ...range(n - 1).map((i) => bar(F, s - w / 2 + (i + 1) * lw - 0.045, s - w / 2 + (i + 1) * lw + 0.045, y, spring + 0.24, 0.14, TAN))]),
  ];
};

const col = (F: Face, s: number, n: number, rows: readonly (readonly [number, number])[], w = n * 0.42 + 0.35): RoofPart[] => rows.flatMap(([y, h]) => lights(F, s, y, w, h, n));
const SOUTH = [[6.2, 1.35], [3.1, 1.36]] as const, NORTH3 = [[6.9, 1.25], [4.15, 1.2], [1.4, 1.27]] as const;
const stoneDormer = (F: Face, s: number, w: number, eave: number, y: number, h: number, shoulder: number, rise: number, n = 2, mark?: LocalXZ[]): RoofPart[] => {
  rubble(F, s - w / 2, s + w / 2, shoulder, -1.6, 0.05, mark);
  return [...lights(F, s, y, n * 0.42 + 0.3, h, n), ...gableFront(F, s, shoulder, w, rise, { t0: -0.4, t1: 0.05, finial: 0.7 }), loft([[s - w / 2, -0.3], [s + w / 2, -0.3], [s + w / 2, -1.8], [s - w / 2, -1.8]].map(([a, t]) => flat(F, a!, t!)), shoulder - 0.03, [flat(F, s, -0.3), flat(F, s, -1.8 - rise)], shoulder + rise, SLATE), ...nearOnly([bar(F, s - w / 2, s + w / 2, eave - 0.04, eave + 0.1, 0.12, WEATHER)])];
};
const eastRange = (): RoofPart[] => {
  const F = W(24.6), G = E(36.9), H = E(34.6), J = E(35.7);
  return [
    ...gable('v', 24.6, -8, 36.9, 16.8, 9.2, 4.8), ...gable('v', 24.6, -34, 34.6, -15.4, 9.6, 4.4), ...gable('v', 24.6, 16.8, 35.7, 28, 9.6, 4.8),
    ...col(F, -6.2, 2, [[7.3, 1.3], [4.6, 1.27]]), ...plank(F, -6.2, 0.15, 1.08, 2.0), box(22.95, -6.95, 24.5, -5.45, 0, 0.15, WEATHER), ...nearOnly([bar(F, -6.55, -5.85, 2.75, 3.3, 0.1, LIME)]), ...lamp(F, -5.05, 1.9),
    ...[-2.1, 5.1, 12.3, 15].flatMap((s) => col(F, s, 2, SOUTH)), ...[1.6, 8.8].flatMap((s) => [...col(F, s, 3, SOUTH), ...stoneDormer(F, s, 2.35, 9.2, 9.15, 1.15, 10.75, 1.25)]), ...[-2.1, 5.1, 12.3].flatMap((s) => dormer(F, s, 9.75, 0.5, 1.45, { h: 1.1 })),
    ...[-2.1, 1.6, 5.1, 8.8, 12.3].flatMap((s) => lights(F, s, 0.72, 1.3, 0.46, 3, { plain: true })), ...[-4.4, 3.4, 10.6, 16.2].flatMap((s) => pipe(F, s, 9.2)), ...gutter(F, -7.9, 16.6, 9.2), ...string(F, -5.3, 16.6, 1.5, 0.14),
    ...[18.3, 21.4].flatMap((s) => col(F, s, 2, [[7.0, 1.4], [3.9, 1.5], [1.2, 1.5]])), ...col(F, 20, 1, [[7.1, 1.2], [4, 1.3]]), ...[18.6, 21.4].flatMap((s) => dormer(F, s, 10.2, 0.55, 1.45, { h: 1.1 })), ...gutter(F, 17, 22.8, 9.6), ...pipe(F, 19.3, 9.6),
    ...[24.6, 36.9].map((u) => hull(WEATHER, [u, 16.55, 9.1], [u, 17.05, 9.1], [u, 16.55, 10], [u, 17.05, 10], [30.75, 16.55, 14.2], [30.75, 17.05, 14.2], [30.75, 16.55, 14.75], [30.75, 17.05, 14.75])), ...roundStack(29.5, 16.4, 0.86, 16.7), ...stack(33.2, 17.4, 1.5, 0.9, 16.1),
    ...col(F, -17, 3, NORTH3), ...col(F, -20, 2, NORTH3), ...col(F, -27, 2, NORTH3), ...col(F, -29.9, 3, NORTH3), ...[-17, -20.1, -27, -29.9].flatMap((s) => dormer(F, s, 10.1, 0.5, 1.45, { h: 1.1 })), ...pipe(F, -21.3, 9.6), ...pipe(F, -18.5, 9.6), ...gutter(F, -31.2, -15.6, 9.6), ...string(F, -31.2, -15.6, 2.95),
    ...canted(F, -23.5, { w: 2.9, front: 1.8, out: 0.75, top: 10.1, n: 2, rows: [[7.0, 1.4, 1], [4.25, 1.4, 1]], clear: 3.8, lime: LIME }), ...teeth(W(23.85), -24.3, -22.7, 10.15, { gap: 0.8, w: 0.45, h: 0.3, colour: STONE }),
    ...plank(F, -23.5, 0.9, 1.15, 2.05, { head: 0.3 }), ...lamp(F, -22.3, 2.2),
    box(22.7, -26.2, 24.5, -21.6, 0, 0.9, '#8c867a'), ...flight(22.8, 24.4, -21.6, 1, 5, 0.15, WEATHER), ...nearOnly([box(22.62, -26.2, 22.84, -21.6, 1.68, 1.84, WEATHER), ...range(14).map((i) => box(22.66, -26.05 + i * 0.33, 22.8, -25.91 + i * 0.33, 0.9, 1.7, WEATHER)), box(22.6, -21.75, 22.9, -21.45, 0, 1.95, WEATHER), box(22.6, -26.35, 22.9, -26.05, 0, 1.95, WEATHER)]), ...railing([22.76, -21.45], [22.76, -20.05], 0.9, 0.1),
    ...[-5.4, -1.8, 1.8, 5.4, 9, 12.5].flatMap((s) => [...col(G, s, 2, [[6.3, 1.4], [3.4, 1.4], [0.9, 1.2]]), ...dormer(G, s, 9.7, 0.45, 1.5, { h: 1.15, kind: 'gable' })]), ...col(G, 15.4, 2, [[6.3, 1.4], [3.4, 1.4]]), ...gutter(G, -7.8, 16.6, 9.2), ...[-3.6, 7.2].flatMap((s) => pipe(G, s, 9.2)), ...string(G, -7.8, 16.6, 2.75),
    ...[-17.2, -19.9, -28.9].flatMap((s) => [...col(H, s, 2, NORTH3), ...dormer(H, s, 10.1, 0.5, 1.45, { h: 1.1, kind: 'gable' })]), ...[-24.6, -22.4].flatMap((s) => col(H, s, 3, NORTH3, 1.5)), ...stoneDormer(H, -23.5, 5, 9.6, 9.7, 1.25, 10.3, 3, 4), ...gutter(H, -31.6, -26.2, 9.6), ...gutter(H, -20.9, -15.7, 9.6), ...pipe(H, -21, 9.6),
    ...[19, 22].flatMap((s) => col(J, s, 2, [[7, 1.4], [3.9, 1.5], [1.2, 1.5]])), ...gutter(J, 17, 24.4, 9.6), ...stack(29.3, -31.6, 1.7, 1, 16.2),
  ];
};
const ensign = (): RoofPart[] => {
  const fold = [0, 0.1, -0.05, 0.08, 0], at = (k: number, y: number, out: number): UV3 => [28.6 + fold[k]! + out, -11.64 + k * 0.48, y - k * 0.05];
  const cloth = (k: number, y0: number, y1: number, out: number, colour: string): RoofPart => hull(colour, ...[k, k + 1].flatMap((q) => [y0, y1].flatMap((y) => [-out, out].map((t) => at(q, y, t)))));
  return nearOnly([cloth(0, 20.35, 21.3, 0.012, '#b3242c'), cloth(1, 20.35, 21.3, 0.012, '#e6e4df'), cloth(2, 20.35, 21.3, 0.012, '#e6e4df'), cloth(3, 20.35, 21.3, 0.012, '#b3242c'),
    hull('#b3242c', ...[-0.03, 0.03].flatMap((t): UV3[] => [at(2, 21.2, t), at(2, 20.6, t), [28.6 + 0.02 + t, -11.64 + 0.7, 20.84], [28.6 + 0.01 + t, -11.64 + 1.22, 20.8]]))]);
};
const tower = (): RoofPart[] => {
  const F = W(23.3), G = E(34.7), P = PASSAGE, c = (P.v0 + P.v1) / 2, m = -11.75, w = P.v1 - P.v0;
  const arch = (K: Face, x: number, wide: number): RoofPart[] => { const pts = curve(x, wide, 2.1, 0.92, 4); return pts.slice(1).map((p, i) => K.solid([pts[i]!, p, [p[0], 3.2], [pts[i]![0], 3.2]], -0.7, 0.07, LIME)); };
  return [
    ...[F, G].flatMap((K) => [
      ...arch(K, c, w - 0.16), ...[-1, 1].map((d) => bar(K, c + d * (w / 2 + 0.13) - 0.21, c + d * (w / 2 + 0.13) + 0.21, 0, 3.32, 0.08, LIME, -0.7)), bar(K, c - w / 2 - 0.34, c + w / 2 + 0.34, 3.15, 3.45, 0.1, LIME), ...nearOnly([bar(K, c - w / 2 - 0.42, c + w / 2 + 0.42, 3.45, 3.58, 0.2, WEATHER)]),
    ]),
    ...nearOnly([bar(F, m - 0.6, m + 0.6, 3.6, 4.4, 0.1, LIME), F.solid([[m, 3.68], [m + 0.3, 3.9], [m + 0.3, 4.3], [m - 0.3, 4.3], [m - 0.3, 3.9]], 0.05, 0.18, WEATHER)]),
    ...[-13.05, -10.45].flatMap((s) => col(F, s, 2, [[5.78, 1.18]])), ...lights(F, m, 8.4, 3.05, 1.78, 5, { rows: 2 }), ...[-12.85, -10.75].flatMap((s) => col(F, s, 2, [[11.8, 1.4]])),
    ...string(F, -14.6, -8.9, 7.2), ...[-15.05, -8.45].flatMap((s) => buttress(F, s, 0.9, [[3.8, 0.75], [9.1, 0.45]])),
    ...[-13.3, -10.2].flatMap((s) => col(G, s, 2, [[12.6, 1.3], [9.7, 1.4], [6.7, 1.3], [4.2, 1.3]])), ...string(G, -15.5, -8, 11.4),
    ...[F, G].flatMap((K) => [bar(K, -15.6, -7.9, 14.85, 15.05, 0.14, COPPER), ...teeth(K, -15.5, -8, 15.62, { gap: 1.05, w: 0.6, h: 0.62, colour: STONE })]), ...[N(-15.5), S(-8)].flatMap((K) => [bar(K, 23.3, 34.7, 14.85, 15.05, 0.14, COPPER), ...teeth(K, 23.3, 34.7, 15.62, { gap: 1.05, w: 0.6, h: 0.62, colour: STONE })]),
    box(23.7, -15.1, 34.3, -8.4, 15.58, 15.66, GRAVEL), box(27, -13, 30.4, -10.4, 15.6, 16.1, COPPER), ...stack(27.2, -14.9, 2, 0.8, 17.4), loft(circle(uv(28.6, -11.7), 0.06, 6), 16, circle(uv(28.6, -11.7), 0.03, 6), 21.5, PALE), ...ensign(),
  ];
};

const FLOORS3 = [[5.92, 1.42], [2.96, 1.43]] as const;
const BAYS = range(6).map((i) => -13.35 + i * 3.62);
const northRange = (): RoofPart[] => {
  const s1 = S(-31.9), n1 = N(-43.6), s2 = S(-32.2), sm = S(-31.5), nm = N(-43.3), end = E(39.9), west = W(-40.5);
  return [
    ...gable('u', 10.7, -43.6, 39.9, -31.9, 8.8, 4.7, [-1, 1]), ...gable('u', -40.5, -43.6, -18.8, -32.2, 8.9, 4.6, [-1, 1]), ...gable('u', -15.5, -43.3, 7.3, -31.5, 9.8, 6.1, [-1, 1]),
    ...gable('u', 7.1, -42.6, 10.9, -32.8, 10.75, 2.4), ...gable('u', -19, -42.6, -15.3, -33.2, 10.75, 2.4),
    ...[12.94, 15.67, 18.35, 21.05, 37.2].flatMap((s) => col(s1, s, 2, FLOORS3)), ...[12.94, 15.67, 18.35, 21.05].flatMap((s) => lights(s1, s, 1.15, 1.1, 0.5, 2, { plain: true })), ...[12.94, 18.35, 21.05, 23.6, 37].flatMap((s) => dormer(s1, s, 9.0, 0.25, 1.35, { h: 1.2 })), ...stoneDormer(s1, 15.67, 2.36, 8.8, 8.9, 1.1, 10.55, 1.2),
    ...gutter(s1, 10.9, 24.4, 8.8), ...gutter(s1, 34.8, 39.7, 8.8), ...pipe(s1, 11.55, 8.8, '#5a4f4a'), ...pipe(s1, 19.7, 8.8, '#5a4f4a'), ...string(s1, 10.9, 24.4, 1.75, 0.12),
    ...[13.2, 16, 18.7, 28.9, 31.7, 34.5, 37.4].flatMap((s) => col(n1, s, 2, FLOORS3)), ...[13.2, 16, 18.7, 28.9, 31.7, 34.5].flatMap((s) => dormer(n1, s, 9.0, 0.25, 1.75, { h: 1.2, kind: 'shed', deep: 1.3 })), ...[22.4, 24.8].flatMap((s) => col(n1, s, 3, FLOORS3)), ...stoneDormer(n1, 23.6, 5.4, 8.8, 9.0, 1.3, 9.3, 3.2, 4), ...gutter(n1, 10.9, 20.8, 8.8), ...gutter(n1, 26.4, 39.7, 8.8), ...pipe(n1, 20.5, 8.8), ...pipe(n1, 30.3, 8.8),
    ...[-41, -37.75, -34.5].flatMap((s) => col(end, s, 2, [[9.1, 1.25], ...FLOORS3])), ...col(end, -37.75, 1, [[11.4, 1]]),
    ...[-37.6, -34.6].flatMap((s) => col(s2, s, 2, [[5.92, 1.42]])), ...[-37.7, -34.5, -31.9].flatMap((s) => dormer(s2, s, 9.1, 0.25, 1.35, { h: 1.2 })), ...gutter(s2, -40.3, -31.5, 8.9), ...gutter(s2, -20.2, -19, 8.9),
    ...[-38, -35, -31.7, -28.4, -25.2, -21.5].flatMap((s) => [...col(n1, s, 2, FLOORS3), ...dormer(n1, s, 9.1, 0.25, s < -22 ? 1.75 : 2.4, { h: 1.2, n: s < -22 ? 2 : 3, kind: 'shed', deep: 1.3 })]), ...gutter(n1, -40.3, -19, 8.9), ...pipe(n1, -33.3, 8.9), ...pipe(n1, -23.4, 8.9),
    ...[-41.2, -37.95, -34.7].flatMap((s) => col(west, s, 2, [[8.5, 1.35], [5.6, 1.35]])), ...col(west, -37.95, 1, [[11.4, 0.95]]), ...lights(west, -34.4, 0.6, 1.1, 0.7, 2),
    ...canted(west, -38.6, { w: 4.2, front: 3.1, out: 0.8, top: 3.95, n: 4, rows: [[1.6, 2, 2]], lime: LIME }), loft([[-40.8, -0.1], [-40.3, 0.92], [-36.9, 0.92], [-36.4, -0.1]].map(([s, t]) => flat(west, s!, t!)), 4.05, [[-39.9, -0.1], [-37.3, -0.1]].map(([s, t]) => flat(west, s!, t!)), 4.95, COPPER),
    ...[sm, nm].flatMap((F) => [
      ...BAYS.flatMap((s) => [
        ...canted(F, s, { w: 3.1, front: 1.95, out: 0.85, top: 10.95, n: 2, rows: [], clear: 0, mark: PALER, sides: false }),
        ...[[9.04, 1.38], [5.95, 1.36], [2.95, 1.42]].flatMap(([y, h]) => { const K = face(flat(F, s - 50, 0.85), flat(F, s + 50, 0.85), flat(F, s, -3)); return [...lights(K, 50, y!, 1.2, h!, 2, { plain: true })]; }),
        F.solid([[s - 0.98, 10.9], [s + 0.98, 10.9], [s + 0.42, 11.85], [s - 0.42, 11.85]], 0.4, 0.87, NORTH), ...[-1, 1].map((d) => F.solid([[s + d * 1.04, 10.9], [s + d * 1.04, 11.04], [s + d * 0.44, 11.98], [s + d * 0.44, 11.8]], 0.36, 0.92, LIME)), F.solid([[s - 0.46, 11.82], [s + 0.46, 11.82], [s + 0.46, 11.97], [s - 0.46, 11.97]], 0.36, 0.92, LIME),
        loft([[s - 1.5, 0.35], [s + 1.5, 0.35], [s + 1.5, -1.2], [s - 1.5, -1.2]].map(([a, t]) => flat(F, a!, t!)), 10.95, [flat(F, s, 0.35), flat(F, s, -2.2)], 12.15, SLATE),
      ]),
      ...range(5).flatMap((i) => { const s = BAYS[i]! + 1.81; return [F.solid([[s - 0.62, 13.05], [s + 0.62, 13.05], [s, 14.0]], -4.6, -3.2, LIME), F.solid([[s - 0.4, 13.14], [s + 0.4, 13.14], [s, 13.78]], -3.3, -3.17, VOID)]; }),
      ...pipe(F, 6.55, 9.8, '#5a4f4a'), ...pipe(F, -15.3, 9.8, '#5a4f4a'), ...nearOnly([bar(F, -15.4, 7.2, 1.62, 1.8, 0.08, LIME)]),
    ]),
    ...stem(uv(-4.1, -37.4), 15.8, 17.3, 0.14),
    ...glazedStair(9, -33, 3.3), ...glazedStair(-17.15, -33.4, 3.2),
  ];
};
const glazedStair = (c: number, v: number, w: number): RoofPart[] => {
  const F = S(v), M = N(-42.4), sill = 1.8;
  return [
    squareWindow(F, c, 4.5, w, 5.86, 5, 4, LIME, '#5f6d76', { out: 0.12, bar: 0.11 }), ...nearOnly([...range(6).map((i) => bar(F, c - w / 2 + (i * w) / 5 - 0.05, c - w / 2 + (i * w) / 5 + 0.05, 4.4, 10.4, 0.34, LIME)), ...range(5).map((i) => bar(F, c - w / 2, c + w / 2, 4.5 + i * 1.465 - 0.05, 4.5 + i * 1.465 + 0.05, 0.26, LIME))]), bar(F, c - w / 2, c + w / 2, 10.36, 10.75, 0.3, LIME), bar(F, c - w / 2, c + w / 2, 4.22, 4.5, 0.42, LIME),
    bar(F, c - w / 2, c + w / 2, sill, 4.22, 0.02, '#4b4a47'), { ...bar(F, c - 0.86, c + 0.86, sill, 4.05, 0.08, '#4a3222'), glass: '#59635f', bands: [-1, 1].map((d) => ({ from: F.at3(c + d * 0.42, 0.08, sill + 0.3), to: F.at3(c + d * 0.42, 0.08, 3.9), width: 0.5 })) }, ...nearOnly([bar(F, c - 0.02, c + 0.02, sill, 4.0, 0.12, IRON), ...[-1, 1].flatMap((d) => [bar(F, c + d * 0.95 - 0.06, c + d * 0.95 + 0.06, sill, 4.22, 0.3, LIME), bar(F, c + d * (w / 2 - 0.08) - 0.08, c + d * (w / 2 - 0.08) + 0.08, sill, 4.22, 0.36, LIME)]),
      loft(circle(flat(F, c - 0.1, 0.5), 0.17, 6), 4.5, circle(flat(F, c - 0.1, 0.5), 0.13, 6), 5.15, IRON), loft(circle(flat(F, c - 0.1, 0.5), 0.12, 6), 5.13, circle(flat(F, c - 0.1, 0.5), 0.07, 6), 5.42, IRON)]),
    squareWindow(M, c, 3.0, w, 7.4, 5, 5, LIME, '#5f6d76', { out: 0.12, bar: 0.11 }), bar(M, c - w / 2, c + w / 2, 10.36, 10.75, 0.3, LIME), ...plank(M, c, 0.1, 1.7, 2.3, { glazed: true, colour: '#4a3222', head: 0.3 }),
  ];
};
const terrace = (): RoofPart[] => {
  const beds = [[-13.9, 5.6], [12.2, 22.3]] as const, walks = [[5.6, 12.2, 9, 3.3, -33], [-18.7, -13.9, -17.15, 3.2, -33.4]] as const;
  for (const [a, b] of beds) RUBBLE.push({ outline: plan(rect(a, -32.6, b, -28)), top: 0.88 });
  for (const [a, b] of walks) RUBBLE.push({ outline: plan(rect(a, -32.6, b, -28)), top: 0.86 });
  return [
    ...beds.flatMap(([a, b]) => [box(a + 0.02, -31.35, b - 0.02, -28.3, 0.86, 0.92, GRASS), box(a, -28.34, b, -27.92, 0.84, 0.98, LIME), box(a, -26.3, b, -26, 0, 0.3, '#8c867a')]),
    ...walks.flatMap(([a, b, c, w, v]) => [
      box(a + 0.02, -31.7, b - 0.02, -28, 0.84, 0.9, CEMENT), box(c - w / 2 + 0.05, v + 0.05, c + w / 2 - 0.05, v + 0.95, 0.85, 1.8, CEMENT), ...flight(c - w / 2 + 0.05, c + w / 2 - 0.05, v + 0.95, 1, 5, 0.15, CEMENT, 0.9),
      ...flight(a + 0.35, b - 0.35, -28, 1, 5, 0.15, CEMENT), ...[a + 0.02, b - 0.38].flatMap((u) => [hull('#8c867a', ...[u, u + 0.36].flatMap((q): UV3[] => [[q, -28.2, 0], [q, -26.35, 0], [q, -28.2, 0.95], [q, -26.35, 0.42]])), hull(LIME, ...[u - 0.04, u + 0.4].flatMap((q): UV3[] => [[q, -28.2, 0.95], [q, -26.3, 0.42], [q, -28.2, 1.07], [q, -26.3, 0.54]]))]),
    ]),
    ...[-31.2, -28.25].map((v) => box(-14.4, v - 0.24, -13.92, v + 0.24, 0.85, 1.95, LIME)), box(-14.32, -31, -14, -28.4, 1.68, 1.84, LIME), ...nearOnly(range(9).map((i) => box(-14.24, -30.8 + i * 0.27, -14.08, -30.64 + i * 0.27, 0.88, 1.7, LIME))),
  ];
};

const strachan = (): RoofPart[] => {
  const F = E(-17.5), G = E(-14.6), Q = W(-32.5), K = E(-17), M = E(-20.4), R = W(-31.4);
  const cant = [[[-15.8, -22.2], [-14.6, -21]], [[-14.6, -19], [-15.8, -17.8]]].map(([a, b]) => ({ F: face(uv(a![0]!, a![1]!), uv(b![0]!, b![1]!), uv(-17.5, -20)), w: 1.7 }));
  return [
    ...gable('v', -32.5, -22.4, -17.5, 8, 10.1, 6.2, [-1, 1]), ...gable('v', -31.4, -33.6, -20.4, -22.4, 9.3, 4.2), ...gable('u', -25, -28.2, -17, -22.4, 8.4, 3.4, [1]),
    ...[-13.8, -9.2, -4.6, 0, 4.6].flatMap((s) => lights(F, s, 3.5, 2.4, 4.9, 4, { rows: 4, plain: true, colour: LIME })), ...[-16.1, -11.5, -6.9, -2.3, 2.3, 7].flatMap((s) => buttress(F, s, 0.65, [[4.6, 0.85], [8.2, 0.5]])), ...[-13.8, -9.2, -4.6, 0, 4.6].flatMap((s) => lights(F, s, 0.8, 1.7, 0.9, 3, { plain: true })),
    ...string(F, -17.8, 7.8, 2.9), ...gutter(F, -17.8, 7.8, 10.1), ...pipe(F, -15.7, 10.1), ...pipe(F, 2.75, 10.1), bar(F, -17.8, 7.8, 9.6, 9.8, 0.1, WEATHER),
    ...lights(G, -20, 2.4, 1.85, 6.1, 4, { rows: 6, plain: true }), ...cant.flatMap(({ F: C, w }) => lights(C, w / 2, 2.4, 1.45, 6.1, 3, { rows: 6, plain: true })), ...[S(-17.8), N(-22.2)].flatMap((C) => lights(C, -16.65, 2.4, 1.3, 6.1, 2, { rows: 6, plain: true })),
    loft(plan([[-17.6, -22.3], [-15.75, -22.3], [-14.5, -21.05], [-14.5, -18.95], [-15.75, -17.7], [-17.6, -17.7]]), 8.95, plan([[-17.6, -22.3], [-15.75, -22.3], [-14.5, -21.05], [-14.5, -18.95], [-15.75, -17.7], [-17.6, -17.7]]), 9.35, LIME),
    ...[-15.8, -12, -3.4, 0.9].flatMap((s) => dormer(Q, s, 11.0, 1.1, 1.75, { n: 3, h: 1.05 })), ...gutter(Q, -22.2, 7.8, 10.1), ...stack(-31, -7.4, 1.2, 2.3, 17.2), ...stack(-24.9, -22.7, 1.5, 0.9, 18),
    loft(oct(-25, -7, 0.95), 15.2, oct(-25, -7, 0.85), 16.9, '#8fa89b'), loft(oct(-25, -7, 0.72), 16.9, oct(-25, -7, 0.72), 18.4, '#b9c6bf'), ...faces(-25, -7, 0.72).map(({ F: C, w }) => ({ ...C.solid([[w * 0.2, 17.1], [w * 0.8, 17.1], [w * 0.8, 18.2], [w * 0.2, 18.2]], -0.02, 0.02, '#b9c6bf'), glass: VOID, bands: [{ from: C.at3(w / 2, 0.02, 17.15), to: C.at3(w / 2, 0.02, 18.15), width: w * 0.5 }] })), loft(oct(-25, -7, 0.9), 18.35, oct(-25, -7, 0.9), 18.55, '#b9c6bf'), loft(oct(-25, -7, 0.85), 18.55, oct(-25, -7, 0.4), 19.5, '#b9c6bf'), loft(oct(-25, -7, 0.4), 19.5, [uv(-25, -7)], 20.4, '#b9c6bf'),
    ...[-26.7, -23.9].flatMap((s) => col(K, s, 2, [[5.6, 1.4], [2.7, 1.4]])), ...col(K, -25.3, 2, [[8.3, 1.3]]), ...[-31, -29.4].flatMap((s) => col(M, s, 1, [[6, 1.4], [3, 1.4]])), ...[-31, -28, -25].flatMap((s) => dormer(R, s, 9.7, 0.5, 1.4)), ...[-29.5, -26.8].flatMap((s) => col(R, s, 2, [[6.2, 1.35]])), ...gutter(R, -32.2, -22.6, 9.3),
  ];
};
const balustrade = (): RoofPart[] => {
  const v0 = -24.4, v1 = 1.8, u = -10.4;
  RUBBLE.push({ outline: plan(rect(u - 0.2, v0, u + 0.2, v1)), top: 0.28 });
  return [box(u - 0.23, v0, u + 0.23, v1, 0.27, 0.32, LIME), box(u - 0.17, v0, u + 0.17, v1, 0.84, 1, LIME), ...range(6).map((i) => box(u - 0.24, v0 + (i * (v1 - v0)) / 5 - 0.24, u + 0.24, v0 + (i * (v1 - v0)) / 5 + 0.24, 0, 1.12, LIME)), ...nearOnly(range(78).map((i) => box(u - 0.08, v0 + 0.25 + i * 0.33, u + 0.08, v0 + 0.41 + i * 0.33, 0.3, 0.86, LIME)))];
};
const kitchens = (): RoofPart[] => {
  const F = W(-40.8), G = W(-40.5), H = W(-40), D = S(-17.2);
  return [
    ...range(6).flatMap((i) => { const s = -23.7 + i * 3.18; return [...lights(F, s, 5.95, 1.0, 1.35, 2, { rows: 2 }), ...(s < -21 ? [] : lights(F, s, 2.75, 1.15, 2, 3, { rows: 4 })), ...(s < -18 ? [] : lights(F, s, 0.15, 1.15, 0.75, 2))]; }),
    ...[F, G].flatMap((K, i) => [bar(K, i ? -6 : -25.5, i ? 5.3 : -6, i ? 7.42 : 8.12, i ? 7.62 : 8.32, 0.08, WEATHER, -0.4)]), bar(N(-25.5), -40.8, -32, 8.12, 8.32, 0.08, WEATHER, -0.4), box(-40.4, -25.1, -32.5, -6.1, 8.18, 8.22, GRAVEL), box(-40.1, -6, -32.5, 5, 7.48, 7.52, GRAVEL),
    box(-34.9, -10.4, -33.2, -8.2, 8.2, 9.7, PALE), box(-38.6, -19.6, -35.6, -16.8, 8.2, 9.2, '#a7a9a6'), box(-37.4, -14, -36, -12.6, 8.2, 8.9, COPPER), box(-37.8, -22.8, -36.6, -21.6, 8.2, 8.7, PALE),
    ...[-3.4, 2.5].flatMap((s) => [...lights(G, s, 3.5, 3.1, 2.7, 4, { rows: 3 }), ...lights(G, s, 0.75, 2.6, 1.45, 3, { plain: true })]), ...buttress(G, -0.45, 0.7, [[2.6, 0.8], [6.3, 0.5]]), ...pipe(G, -5.6, 7.5), ...lights(S(5.3), -37.2, 3.4, 1.8, 2.2, 3, { rows: 2 }),
    ...lights(H, -28.6, 1.7, 2.7, 2.1, 5, { rows: 3 }), bar(H, -32.2, -25.5, 5.1, 5.32, 0.1, COPPER, -0.4), box(-39.6, -32.1, -31.5, -25.6, 5.18, 5.22, GRAVEL),
    box(-51.2, -17.6, -49.5, -17.2, 0, 4.1, CEMENT), box(-45.35, -20.7, -44.75, -17.2, 0, 4.1, '#4b4845'), box(-42.75, -20.7, -42.55, -17.2, 0, 4.1, '#4b4845'), box(-52, -20.7, -42.55, -17.2, 4.1, 4.72, CEMENT),
    box(-52.12, -26.3, -42.5, -17.08, 4.72, 5.2, '#86a08e'), box(-51.8, -26, -42.8, -17.4, 5.16, 5.24, GRAVEL), bar(S(-20.6), -51.2, -42.75, 0, 4.1, 0.04, '#55524c'), box(-44.75, -20.6, -42.75, -17.0, 0, 1.15, '#7d7a72'), box(-44.8, -17.05, -42.6, -16.92, 0.95, 1.17, '#c9b944'),
    box(-48.9, -19.7, -45.9, -17.9, 0.12, 1.55, '#8cbf3f'), box(-48.95, -19.75, -45.85, -17.85, 1.5, 1.62, '#79a836'), ...nearOnly([...[-50, -47.4].map((u) => box(u, -20.1, u + 1.3, -19.95, 3.95, 4.05, '#f0e6c8')), box(-44.4, -20.0, -43.2, -19.85, 3.95, 4.05, '#f0e6c8'), ...[-44.6, -43.2].map((u) => bar(D, u, u + 0.42, 0.55, 0.92, 0.32, IRON))]),
    bar(D, -51.9, -51.3, 1.6, 2.1, 0.03, PALE), bar(W(-42.6), -20.6, -17.2, 5.25, 5.42, 0.08, WEATHER, -0.4),
  ];
};

const link = (): RoofPart[] => {
  const F = W(-34.3), L = W(-36), Q = E(-17.6), M = E(-19.8), K = E(-20.5), J = E(-19.3), P = W(-34.4);
  RUBBLE.push({ outline: plan(rect(-36.95, 21.7, -34.2, 24.85)), top: 0.42 });
  return [
    ...gable('v', -34.4, 6, -20.5, 17.5, 9.6, 5.2), ...gable('u', -30.5, 17, -17.6, 21.7, 13.9, 3.6, [1]), ...gable('v', -34.3, 17, -28.4, 25.2, 15.2, 2.7, [1]), ...gable('v', -28.5, 21.5, -19.8, 26, 10.3, 3.1), ...gable('u', -26, 9.2, -19.3, 13.6, 9.6, 2.7, [1]),
    hull(SLATE, [-36.15, 24.95, 11.15], [-36.15, 28.3, 11.15], [-33.4, 24.95, 11.15], [-33.4, 28.3, 11.15], [-33.4, 24.95, 14.8], [-33.4, 28.3, 14.8]),
    ...front(F, 22.4, 13.75, 1.1, 1.1, 2), ...front(F, 22.4, 10.5, 1.1, 1.5, 2), ...lights(F, 22.4, 6.05, 1.25, 2.6, 2, { rows: 4, plain: true, colour: TAN }), ...front(F, 18.1, 6, 2.5, 2.65, 3, 2), ...front(F, 18.1, 1.5, 2.5, 1.7, 3), ...front(F, 18.6, 10.5, 1.6, 1.4, 3),
    ...plank(F, 22.42, 0.42, 1.12, 2.05, { lime: TAN, head: 0.2 }), ...lights(F, 22.42, 2.72, 1.0, 0.42, 3, { plain: true, colour: TAN }), bar(F, 21.8, 23.1, 3.25, 4.05, 0.06, LIME), ...nearOnly([bar(F, 21.65, 23.25, 4.05, 4.2, 0.14, WEATHER)]), ...[21.45, 23.4].flatMap((s) => lamp(F, s, 2.35)), ...buttress(F, 20.1, 0.75, [[4.4, 0.75], [9, 0.45]]), ...pipe(F, 21.1, 15.2), ...gutter(F, 17.1, 24.9, 15.2),
    box(-36.93, 21.72, -34.35, 24.83, 0.4, 0.45, CEMENT), box(-37.25, 21.75, -36.95, 23.7, 0, 0.3, CEMENT), box(-37.55, 21.75, -37.25, 23.7, 0, 0.15, CEMENT),
    hull(CEMENT, [-36.95, 23.75, 0], [-36.95, 24.85, 0], [-36.95, 23.75, 0.45], [-36.95, 24.85, 0.45], [-39.7, 25.79, 0], [-39.2, 26.8, 0], [-39.7, 25.79, 0.03], [-39.2, 26.8, 0.03]),
    ...railing([-36.95, 24.8], [-39.25, 26.65], 0.43, 0.05), ...railing([-37, 23.8], [-39.7, 25.75], 0.43, 0.05), ...railing([-34.6, 24.78], [-36.95, 24.8], 0.45, 0.45), ...railing([-34.6, 21.75], [-36.9, 21.75], 0.45, 0.45),
    ...lights(L, 26.15, 5.66, 1.05, 1.0, 2, {}), ...pointed(L, 26.18, 2.0, 1.0, 1.62, 2, { rise: 0.3, hood: false }), ...plank(L, 26.18, 0.05, 0.9, 1.75, { head: 0.15 }), ...pipe(L, 25.15, 11.2), bar(L, 24.95, 28.2, 11.05, 11.25, 0.16, COPPER),
    ...front(Q, 19.4, 14.4, 1.3, 1.2, 2), ...front(Q, 19.4, 11.2, 1.7, 1.5, 3, 2), ...front(Q, 19.4, 7.9, 1.9, 2.1, 3, 2), ...[18.35, 20.6].flatMap((s) => front(Q, s, 4.5, 1.0, 1.7, 2)), ...front(Q, 18.4, 1.2, 1.0, 1.6, 2), ...plank(Q, 20.75, 0.15, 1.05, 2.1, { lime: PORCH, colour: '#6b3a26' }), box(-17.5, 20, -16.9, 21.5, 0, 0.15, WEATHER), ...lamp(Q, 19.7, 2),
    ...front(M, 23.1, 4.9, 1.9, 1.9, 4, 2), ...front(M, 23.1, 8, 1.5, 1.1, 2), ...dormer(M, 23, 11, 0.8, 1.9, { n: 3, h: 1.1 }), ...front(M, 23.1, 1.2, 1.4, 1.6, 2),
    ...[10.2, 12.6].flatMap((s) => col(J, s, 2, [[6.2, 1.4], [3.2, 1.4], [0.9, 1.1]])), ...col(J, 11.4, 2, [[9.1, 1.1]]), ...col(K, 15.3, 2, [[6.2, 1.4], [3.2, 1.4]]), ...gutter(K, 13.7, 16.9, 9.6), ...front(P, 12.5, 3.2, 1.6, 2, 3), ...front(P, 15, 3.2, 1.6, 2, 3), ...front(P, 13.8, 6.6, 1.6, 1.4, 3), ...gutter(P, 8, 16.9, 9.6),
    ...stack(-24.1, 16.6, 1.1, 0.9, 18.2),
  ];
};

const corner = (p: UV2, a: UV2, b: UV2): Face => { const n = [a[0] + b[0], a[1] + b[1]] as const, L = Math.hypot(n[0], n[1]), [x, y] = [n[0] / L, n[1] / L]; return face(uv(p[0] - y * 50, p[1] + x * 50), uv(p[0] + y * 50, p[1] - x * 50), uv(p[0] - 5 * x, p[1] - 5 * y)); };
const chapel = (): RoofPart[] => {
  const east = E(-25.9), west = W(-36.1), south = S(66.9), bay = E(-23.7), porch = E(-22.7), arm = W(-40.9), low = W(-41), c = 51.2;
  const cant = (a: UV2, b: UV2): { F: Face; w: number; n: UV2 } => { const w = Math.hypot(b[0] - a[0], b[1] - a[1]), n: UV2 = [(b[1] - a[1]) / w, -(b[0] - a[0]) / w], q: UV2 = n[1] < 0 ? [-n[0], -n[1]] : n; return { F: face(uv(...a), uv(...b), uv(-31, 58)), w, n: q }; };
  const A = [cant(...APSE.east), cant(...APSE.west)] as const, walls: readonly (readonly [Face, number, number])[] = [[east, 36.7, 48.3], [east, 54, 62.9], [west, 29.9, 48.3], [west, 53.9, 62.9], [south, -33.4, -28.3], [A[0].F, 0, A[0].w], [A[1].F, 0, A[1].w], [bay, 48.3, 54], [S(54), -25.9, -23.7], [N(48.3), -25.9, -23.7]];
  const side = [[3.45, 1.0], [10.7, 0.62]] as const;
  const clasp = (p: UV2, a: UV2, b: UV2): RoofPart[] => {
    const K = corner(p, a, b);
    rubble(K, 49.59, 50.41, 10.9, -0.6, 0.62, SCOTT);
    return [bar(K, 49.51, 50.49, 0, 1.1, 0.8, CHAPEL, -0.3), { ...setOff(K, 50, 0.82, 10.9, 0, 0.62, 0.7), colour: LIME } as RoofPart, ...nearOnly([{ ...setOff(K, 50, 0.98, 1.08, 0.62, 0.8, 0.2), colour: LIME } as RoofPart, bar(K, 49.57, 50.43, 5.5, 5.64, 0.67, LIME)]),
      ...[-1, 1].flatMap((d) => { const p = flat(K, 50 + d * 0.52, 0.32); return [loft(circle(p, 0.115, 6), 1.2, circle(p, 0.105, 6), 10.5, LIME), ...nearOnly([loft(circle(p, 0.17, 6), 1.0, circle(p, 0.115, 6), 1.4, LIME), loft(circle(p, 0.17, 6), 10.4, circle(p, 0.04, 6), 11.5, LIME)])]; })];
  };
  return [
    ...gable('v', -36.0, 26.3, -26, 61.3, 12.7, 5.2, [-1], CHAPEL_SLATE), hull(CHAPEL_SLATE, [-36, 61.2, 12.7], [-26, 61.2, 12.7], [-26.1, 62.8, 12.7], [-28.4, 66.7, 12.7], [-33.3, 66.7, 12.7], [-35.9, 62.8, 12.7], [-31, 61.2, 17.9]),
    ...[[-23.65, -27.2], [-40.95, -34.8]].map(([a, r]) => hull(CHAPEL_SLATE, [a!, 48.2, 13.15], [a!, 54.1, 13.15], [-31, 48.2, 13.15], [-31, 54.1, 13.15], [r!, c, 16.9], [-31, c, 16.9])), ...[[bay, 48.2, 54.1], [arm, 48.2, 54]].map(([F, a, b]) => bar(F as Face, a as number, b as number, 12.98, 13.2, 0.14, COPPER, -0.4)), hull(COPPER, [-23.7, c - 0.08, 13.3], [-23.7, c + 0.08, 13.3], [-27.2, c - 0.08, 17], [-27.2, c + 0.08, 17], [-27.2, c - 0.08, 16.8], [-27.2, c + 0.08, 16.8]),
    ...walls.flatMap(([F, a, b]) => [...teeth(F, a, b, 12.6), ...nearOnly([bar(F, a, b, 0.72, 0.9, 0.17, LIME), bar(F, a, b, 1.06, 1.22, 0.13, LIME), bar(F, a, b, 0, 0.74, 0.1, CHAPEL), bar(F, a, b, 11.95, 12.13, 0.14, LIME)])]),
    ...great(south, -30.62, 3.28, 2.56, 8.75, 2.35, { panel: 1.62 }), ...A.flatMap(({ F, w }) => great(F, w / 2, 3.28, 2.56, 8.75, 2.35, { panel: 1.62 })),
    ...clasp([-28.3, 66.9], [0, 1], A[0].n), ...clasp([-33.4, 66.9], [0, 1], A[1].n), ...clasp([-25.9, 62.9], [1, 0], A[0].n), ...clasp([-36.1, 62.9], [-1, 0], A[1].n),
    ...[61.0 - 0.4, 56.2, 46.1, 41.7].flatMap((s) => great(east, s, 4.05, 2.6, 8.8, 1.95)), ...[58.45, 43.9, 39.4].flatMap((s) => buttress(east, s, 0.95, side, SCOTT, '#a29884')),
    ...[32.3, 36.85, 41.35, 45.95, 56.05, 60.25].flatMap((s) => great(west, s, 4.04, 2.75, 8.85, 1.95)), ...[34.6, 39.1, 43.65, 58.15].flatMap((s) => buttress(west, s, 0.95, side, SCOTT, '#a29884')), ...[[east, 36.7, 48.3], [east, 54, 62.4], [west, 29.9, 48.3], [west, 54, 62.4]].flatMap(([F, a, b]) => nearOnly([bar(F as Face, a as number, b as number, 3.72, 3.88, 0.15, LIME)])),
    ...great(bay, c, 5.1, 2.2, 9.0, 1.75), ...[48.75, 53.55].flatMap((s) => buttress(bay, s, 0.92, side, SCOTT, '#a29884')), ...string(bay, 48.3, 54, 4.6),
    ...door(porch, c, 0.15, 1.7, 2.95, { rise: 0.95 }), ...nearOnly([...ring(porch, c, 2.1, 2.15, 1.15, 0.14, -0.05, 0.28, WEATHER)]), ...teeth(porch, 49.4, 53, 3.92, { gap: 0.9, w: 0.5 }), ...[S(53), N(49.4)].flatMap((F) => teeth(F, -23.7, -22.7, 3.92, { gap: 0.9, w: 0.5 })), box(-22.75, 50.1, -22.0, 52.3, 0, 0.15, WEATHER), ...[49.75, 52.65].flatMap((s) => lamp(porch, s, 2)),
    ...great(arm, 51.1, 5.0, 2.4, 9.0, 1.85), ...teeth(arm, 48.3, 53.9, 12.6), ...[N(48.3), S(53.9)].flatMap((F) => teeth(F, -40.9, -36.1, 12.6)), ...[48.8, 53.4].flatMap((s) => buttress(arm, s, 0.95, side, SCOTT, '#a29884')), ...nearOnly([bar(arm, 48.3, 53.9, 11.95, 12.13, 0.14, LIME)]),
    ...[55.87, 60.3].flatMap((s) => [...lights(low, s, 1.62, 1.85, 1.45, 3, { plain: true }), ...range(3).flatMap((i) => ring(low, s - 0.617 + i * 0.617, 0.5, 2.62, 0.3, 0.08, 0.02, 0.16, LIME, 2)), ...nearOnly([bar(low, s - 1.2, s + 1.2, 3.2, 3.42, 0.2, LIME), ...[-1, 1].map((d) => bar(low, s + d * 1.1 - 0.1, s + d * 1.1 + 0.1, 1.5, 3.25, 0.18, LIME)), bar(low, s - 1.3, s + 1.3, 1.24, 1.5, 0.2, LIME)])]), ...[57.95, 62.35].flatMap((s) => buttress(low, s, 0.7, [[2.0, 0.6], [3.5, 0.4]], SCOTT, '#a29884')), ...[low, S(62.6)].flatMap((F, i) => { const [a, b] = i ? [-41, -35.6] : [53.9, 62.6]; return [bar(F, a!, b!, 4.42, 4.62, 0.12, LIME, -0.45), ...nearOnly([bar(F, a!, b!, 3.98, 4.12, 0.12, LIME), bar(F, a!, b!, 0.9, 1.04, 0.12, LIME), bar(F, a!, b!, 0.5, 0.64, 0.16, LIME)])]; }), box(-40.6, 54, -36.2, 62.2, 4.47, 4.53, GRAVEL),
    ...lights(N(43.9), -38.75, 1.1, 3.5, 1.35, 5, { plain: true }), ...range(5).flatMap((i) => ring(N(43.9), -40.15 + i * 0.7, 0.56, 2.1, 0.24, 0.08, 0.02, 0.16, LIME, 2)), bar(arm, 43.9, 48.3, 3.02, 3.2, 0.1, LIME, -0.4), bar(N(43.9), -40.9, -36.1, 3.02, 3.2, 0.1, LIME, -0.4), box(-40.5, 44.2, -36.2, 48.3, 3.08, 3.13, GRAVEL),
    ...faces(...STAIR.slice(0, 3) as unknown as [number, number, number]).filter(({ k }) => k === 4).flatMap(({ F, w }) => [2.2, 4.05, 6.0, 7.95].flatMap((y) => lights(F, w / 2, y, 0.26, 0.72, 1, { plain: true }))), ...nearOnly([loft(oct(STAIR[0], STAIR[1], 1.12), 3.1, oct(STAIR[0], STAIR[1], 1.06), 3.35, LIME), loft(oct(STAIR[0], STAIR[1], 1.3), 0, oct(STAIR[0], STAIR[1], 1.2), 0.9, CHAPEL), loft(oct(STAIR[0], STAIR[1], 1.22), 0.88, oct(STAIR[0], STAIR[1], 1.1), 1.05, LIME)]),
    loft(oct(STAIR[0], STAIR[1], 1.16), 12.95, oct(STAIR[0], STAIR[1], 1.16), 13.25, LIME), loft(oct(STAIR[0], STAIR[1], 1.12), 13.25, oct(STAIR[0], STAIR[1], 0.55), 14.1, COPPER), loft(oct(STAIR[0], STAIR[1], 0.55), 14.1, [uv(STAIR[0], STAIR[1])], 14.75, COPPER),
  ];
};

const garden = (): RoofPart[] => {
  const wall = (u0: number, u1: number, v: number, h: number, t = 0.42): RoofPart[] => { RUBBLE.push({ outline: plan(rect(u0, v - t / 2, u1, v + t / 2)), top: h }); SCOTT.push(uv((u0 + u1) / 2, v)); return [box(u0 - 0.04, v - t / 2 - 0.06, u1 + 0.04, v + t / 2 + 0.06, h - 0.01, h + 0.13, LIME)]; };
  for (const u of [4.9, 11.55]) RUBBLE.push({ outline: plan(rect(u - 0.12, 55.2, u + 0.12, 65.4)), top: 0.12 });
  const pier = (u: number, v: number): RoofPart[] => [loft(oct(u, v, 0.62), 0, oct(u, v, 0.55), 0.95, '#6a645b'), loft(oct(u, v, 0.68), 0.95, oct(u, v, 0.68), 1.1, DARK), loft(oct(u, v, 0.6), 1.1, oct(u, v, 0.34), 1.42, DARK)];
  return [
    ...wall(-24.6, -21, 65.55, 0.82), ...wall(-18.4, 4.6, 65.7, 0.82), ...wall(11.2, 19.6, 65.95, 0.82), ...wall(23.2, 50.6, 66.3, 0.82), ...railing([19.65, 66.0], [23.15, 66.1], 0, 0, 0.9),
    ...wall(-12.6, 4.6, 54.6, 0.42, 0.36), ...wall(12.2, 38, 54.6, 0.42, 0.36), ...pier(5.35, 54.6), ...pier(11.45, 54.6), ...railing([4.9, 65.5], [4.9, 55.3], 0.1, 0.1, 0.75), ...railing([11.55, 65.7], [11.55, 55.3], 0.1, 0.1, 0.75),
  ];
};

const rubbleTones = (): RoofPart[] => [
  ...gableStones(E(39.9), -37.75, 8.8, 11.6, 4.7), ...gableStones(W(-40.5), -37.9, 8.9, 11.3, 4.6), ...gableStones(E(-17.6), 19.35, 13.9, 4.6, 3.6), ...gableStones(E(-19.3), 11.4, 9.6, 4.3, 2.7), ...gableStones(E(-17), -25.3, 8.4, 5.7, 3.4), ...gableStones(W(23.6), 23.8, 12.6, 1.8, 0.65),
  ...([[S(36.6), -25.8, -22, 10], [S(36.6), -14, -1.8, 10], [S(38.1), -1.6, 2.6, 12.3], [S(40.2), 4.2, 5, 12.2], [S(40.2), 11.4, 13.2, 12.2], [S(40.2), 5, 11.4, 12.2, 3.5], [S(38.1), 14.8, 18, 12.3], [S(37), 19, 31.5, 10], [S(37.8), -20.8, -15.1, 12.2], [S(39), -19.7, -15.9, 9.9], [S(38.1), 32.8, 38.5, 12.4], [S(36.4), 42.4, 49.3, 10], [E(52.5), 27.6, 33.8, 11.4],
    [N(24.5), 13.5, 23.5, 10], [N(24.5), -19.7, 3.8, 10], [N(22.5), 4, 13.4, 12.2], [N(23.4), -11.4, -6.2, 4.2], [E(-17.6), 17.2, 21.6, 13.7], [E(-19.8), 21.7, 24.5, 10], [W(24.6), -7.6, 16.6, 9], [W(24.6), 17, 22.8, 9.4], [W(24.6), -31, -15.8, 9.4], [W(23.3), -11, -8.1, 14.7], [W(23.3), -15.4, -11, 14.7, 5.3],
    [E(36.9), -7.6, 16.6, 9], [E(34.6), -31, -15.8, 9.4], [E(34.7), -11, -8.1, 14.7], [E(34.7), -15.4, -11, 14.7, 5.3], [S(-31.9), 10.9, 24.4, 8.6], [E(-17.5), -17.6, 7.8, 9.5], [W(-40.8), -25.4, -6, 8], [W(-40.5), -6, 5.2, 7.3], [W(-34.3), 17.1, 24.9, 15], [W(-40.5), -43.4, -32.4, 8.8]] as const).flatMap(([F, a, b, y, foot = 0.05]) => coursed(F, a, b, foot, y)),
  ...([[E(-25.9), 36.8, 48.2, 11.9], [E(-25.9), 54.1, 62.8, 11.9], [E(-23.7), 48.4, 53.9, 11.9], [S(66.9), -33.3, -28.4, 11.9], [face(uv(...APSE.east[0]), uv(...APSE.east[1]), uv(-31, 58)), 0.1, 4.5, 11.9], [face(uv(...APSE.west[0]), uv(...APSE.west[1]), uv(-31, 58)), 0.1, 4.6, 11.9], [W(-36.1), 30, 48.2, 11.9], [W(-36.1), 54, 62.8, 11.9], [W(-40.9), 48.4, 53.8, 11.9], [W(-41), 54, 62.5, 4.3], [S(62.6), -40.9, -35.7, 4.3]] as const).flatMap(([F, a, b, y]) => coursed(F, a, b, 0.05, y, DRY)),
  ...[S(-31.5), N(-43.3)].flatMap((F) => coursed(F, -15.4, 7.2, 0.05, 9.7, ['#80776b', '#a69d90', '#877e72'], 0.1)),
];

const PARTS: RoofPart[] = [
  ...entrance(), ...shoulder(S(38.1), -1.7, 3.0, -1.1, [...front(S(38.1), 1.33, 5.4, 1.35, 3.6, 3, 3), ...front(S(38.1), 1.37, 1.65, 2.0, 2.05, 4, 2)]),
  ...shoulder(S(38.1), 14.3, 18.9, 18.42, [...front(S(38.1), 16.25, 9.4, 1.5, 1.7, 3, 2), ...front(S(38.1), 16.25, 5.4, 1.5, 1.9, 3, 2), ...front(S(38.1), 16.25, 1.65, 1.9, 2.05, 4, 2)]),
  ...rubbleTones(), ...frontRanges(), ...pavilionW(), ...pavilionE(), ...frontRoofs(), ...quadSouth(), ...eastRange(), ...tower(), ...northRange(), ...terrace(), ...strachan(), ...balustrade(), ...kitchens(), ...link(), ...chapel(), ...garden(),
];

export default {
  osm: 'r2687',
  name: 'Trinity College',
  style: 'blank', wall: STONE, roof: SLATE, trim: LIME, glass: GLASS,
  surface: 'rough-stone', mortar: JOINT,
  doors: [{ wall: uv(DOOR_U, PORCHES[0]!.v0), width: 1.8, height: 2.8, shape: 'rect' }],
  wallColours: [
    { parts: [uv(-31, 40), uv(-24.8, 51), uv(-23.2, 51.2), uv(-39, 51), uv(-38, 58), uv(-38.5, 46), uv(STAIR[0], STAIR[1]), uv(-35.2, 26.5), uv(-41.7, -19), ...SCOTT], minLength: 0.2, colour: CHAPEL },
    { parts: [uv(-4, -37), ...PALER], minLength: 0.2, colour: NORTH }, { parts: [uv(-50, -24), uv(-51.6, -19)], colour: CEMENT }, { parts: [uv(8.7, 30.8)], minLength: 0.2, colour: DARK },
  ],
  roofParts: PARTS,
} satisfies BuildingProfile;
