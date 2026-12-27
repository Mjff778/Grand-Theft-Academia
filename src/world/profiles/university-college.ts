import type { BuildingProfile, LocalXZ, RoofPart } from '../appearance/profile.ts';
import type { CrystalPoint } from '../appearance/parts/crystal.ts';
import { nearOnly } from './kit/near-only.ts';
import { archOutline, archTable, circle, corbels, face, loft, ringStones, roundWindow, shaft, squareWindow, type Face } from './kit/stonework.ts';
import { CHAPTER, inside, rect, TURRET, uv } from './kit/university-college-plan.ts';


const STONE = '#7f7769';
const DARK = '#5f594f';
const BUFF = '#b6a580';
const BRICK = '#c2a97c';
const SLATE = '#54565a', PURPLE = '#55484d';
const COPPER = '#7d9d8d';
const LAIDLAW = '#d3c497';
const LIFT = '#5b4456';
const IRON = '#34373a', METAL = '#565a5e', LEAD = '#9aa7ae';
const CREAM = '#d9cdae';
const SASH = '#e9e4d4', GLASS = '#2f373e', VOID = '#2f2c29', LOUVRE = '#a39d8d';
const OAK = '#7a4326';

type UV3 = readonly [u: number, v: number, y: number];
const p3 = ([u, v, y]: UV3): CrystalPoint => { const [x, z] = uv(u, v); return [x, y, z]; };
const hull = (colour: string, ...pts: UV3[]): RoofPart => ({ type: 'crystal', colour, corners: pts.map(p3) });
const plan = (u0: number, v0: number, u1: number, v1: number): LocalXZ[] => rect(u0, v0, u1, v1).map(([u, v]) => uv(u, v));
const box = (u0: number, v0: number, u1: number, v1: number, y0: number, y1: number, colour: string): RoofPart => ({ type: 'block', outline: plan(u0, v0, u1, v1), y: y0, height: y1 - y0, colour });
const S = (v: number): Face => face(uv(0, v), uv(100, v), uv(0, v - 10)), N = (v: number): Face => face(uv(0, v), uv(100, v), uv(0, v + 10));
const E = (u: number): Face => face(uv(u, 0), uv(u, 100), uv(u - 10, 0)), W = (u: number): Face => face(uv(u, 0), uv(u, 100), uv(u + 10, 0));
const range = (n: number): number[] => Array.from({ length: n }, (_, i) => i);
const spread = (a: number, b: number, n: number): number[] => range(n).map((i) => (n === 1 ? (a + b) / 2 : a + ((b - a) * i) / (n - 1)));
const bar = (F: Face, s0: number, s1: number, y0: number, y1: number, out: number, colour: string, t0 = -0.1): RoofPart => F.solid([[s0, y0], [s1, y0], [s1, y1], [s0, y1]], t0, out, colour);

interface Head { stone?: string; hood?: string | null; jamb?: number; shafts?: boolean; sill?: boolean; k?: number }
const arched = (F: Face, s: number, y: number, w: number, h: number, o: Head = {}): RoofPart[] => {
  const { stone = BUFF, hood = BUFF, jamb = 0.26, shafts = false, sill = true, k = w >= 1.3 ? 6 : 4 } = o, spring = y + h - w / 2, W2 = w + 2 * jamb;
  return [
    ...roundWindow(F, s, y, w, h, SASH, GLASS, { out: 0.15, k, bar: 0.08 }),
    ...nearOnly([
      F.solid(archOutline(s, y - 0.05, W2, spring, W2 / 2, 6), -0.05, 0.09, stone),
      ...(hood ? ringStones(F, s, W2, spring, hood, { deep: 0.2, out: 0.28, k: 6 }) : []),
      ...(sill ? [bar(F, s - W2 / 2 - 0.08, s + W2 / 2 + 0.08, y - 0.24, y - 0.02, 0.26, DARK)] : []),
    ]),
    ...(shafts ? [-1, 1].flatMap((d) => shaft(F, s + d * (w / 2 + jamb), y, spring, 0.09, 0.24, stone)) : []),
  ];
};
const group = (F: Face, at: number[], y: number, w: number, h: number): RoofPart[] => {
  const spring = y + h - w / 2, a = at[0]! - w / 2 - 0.42, b = at.at(-1)! + w / 2 + 0.42;
  return [
    bar(F, a, b, y - 0.1, spring, 0.08, BUFF), ...at.flatMap((s) => arched(F, s, y, w, h, { sill: false })),
    ...[a + 0.16, ...at.slice(1).map((s, i) => (s + at[i]!) / 2), b - 0.16].flatMap((s) => shaft(F, s, y, spring + 0.06, 0.12, 0.3, BUFF)),
  ];
};
const each = (F: Face, at: number[], y: number, w: number, h: number, o: Head = {}): RoofPart[] => at.flatMap((s) => arched(F, s, y, w, h, o));
const pair = (F: Face, s: number, y: number, w: number, h: number, stone = BUFF): RoofPart[] => [
  bar(F, s - w / 2 - 0.22, s + w / 2 + 0.22, y - 0.12, y + h + 0.28, 0.08, stone, -0.05), squareWindow(F, s, y, w, h, 2, 1, SASH, GLASS, { out: 0.14, bar: 0.2 }),
  ...nearOnly([bar(F, s - w / 2, s + w / 2, y + h * 0.5, y + h * 0.5 + 0.06, 0.2, SASH), bar(F, s - w / 2 - 0.3, s + w / 2 + 0.3, y - 0.26, y - 0.08, 0.24, DARK), bar(F, s - 0.1, s + 0.1, y, y + h, 0.22, stone)]),
];
const louvred = (F: Face, s: number, y: number, w: number, h: number, stone = BUFF): RoofPart[] => [
  F.solid(archOutline(s, y, w, y + h - w / 2, w / 2, 6), -0.05, 0.1, LOUVRE),
  ...nearOnly(range(Math.floor((h - w * 0.35) / 0.26)).map((i) => bar(F, s - w * 0.46, s + w * 0.46, y + 0.1 + i * 0.26, y + 0.2 + i * 0.26, 0.15, VOID))),
  ...nearOnly(ringStones(F, s, w, y + h - w / 2, stone, { deep: 0.3, out: 0.28 })),
];
const string = (F: Face, s0: number, s1: number, y: number, colour = BUFF, h = 0.24, out = 0.2): RoofPart => bar(F, s0, s1, y, y + h, out, colour);
const foot = (F: Face, s0: number, s1: number, y = 0.95): RoofPart[] => nearOnly([bar(F, s0, s1, 0, y, 0.16, DARK), bar(F, s0, s1, y, y + 0.12, 0.1, BUFF)]);
const eaves = (F: Face, s0: number, s1: number, y: number, gap = 0.62, colour = BUFF): RoofPart[] => [bar(F, s0, s1, y - 0.42, y, 0.28, colour), ...corbels(F, s0 + 0.2, s1 - 0.2, y - 0.86, 0.46, 0.22, 0.26, gap, colour)];
const buttress = (F: Face, s: number, w: number, y: number, out: number, colour = STONE): RoofPart[] => [
  bar(F, s - w / 2, s + w / 2, 0, y, out, colour),
  { type: 'crystal', colour: DARK, corners: [[y, out + 0.06], [y + 0.12, out + 0.06], [y, -0.05], [y + 0.9, -0.05]].flatMap(([h, t]) => [F.at3(s - w / 2 - 0.05, t!, h!), F.at3(s + w / 2 + 0.05, t!, h!)]) },
];

const courses = (a: UV3, b: UV3, c: UV3, d: UV3, bands: readonly (readonly [number, number])[], colour = PURPLE): RoofPart[] => {
  const mix = (p: UV3, q: UV3, k: number): UV3 => [p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k, p[2] + (q[2] - p[2]) * k];
  const e1 = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], e2 = [d[0] - a[0], d[1] - a[1], d[2] - a[2]];
  let n = [e1[1]! * e2[2]! - e1[2]! * e2[1]!, e1[2]! * e2[0]! - e1[0]! * e2[2]!, e1[0]! * e2[1]! - e1[1]! * e2[0]!];
  const len = Math.hypot(...n) * (n[2]! < 0 ? -1 : 1); n = n.map((x) => x / len);
  const off = (p: UV3, t: number): UV3 => [p[0] + n[0]! * t, p[1] + n[1]! * t, p[2] + n[2]! * t];
  return bands.map(([k0, k1]) => hull(colour, ...[-0.05, 0.07].flatMap((t) => [mix(a, d, k0), mix(b, c, k0), mix(b, c, k1), mix(a, d, k1)].map((p) => off(p, t)))));
};
const BANDS = [[0.08, 0.2], [0.34, 0.46], [0.58, 0.7], [0.82, 0.92]] as const;
const gable = (along: 'u' | 'v', u0: number, v0: number, u1: number, v1: number, y: number, rise: number, o: { wall?: string; overhang?: number; bands?: readonly (readonly [number, number])[] | null; colour?: string } = {}): RoofPart[] => {
  const { wall = STONE, overhang = 0.45, bands = BANDS, colour = SLATE } = o, long = (u1 - u0 > v1 - v0) === (along === 'u');
  const um = (u0 + u1) / 2, vm = (v0 + v1) / 2, t = y + rise;
  return [
    { type: 'gableRoof', outline: plan(u0, v0, u1, v1), height: rise, ridge: long ? 'long' : 'short', overhang, gable: wall, colour, y },
    ...(!bands ? [] : along === 'u'
      ? [...courses([u0, v1, y], [u1, v1, y], [u1, vm, t], [u0, vm, t], bands), ...courses([u0, v0, y], [u1, v0, y], [u1, vm, t], [u0, vm, t], bands)]
      : [...courses([u1, v0, y], [u1, v1, y], [um, v1, t], [um, v0, t], bands), ...courses([u0, v0, y], [u0, v1, y], [um, v1, t], [um, v0, t], bands)]),
  ];
};
const spike = (u: number, v: number, y: number, h: number, r = 0.05): RoofPart => loft(circle(uv(u, v), r, 4), y, [uv(u, v)], y + h, IRON);
const finial = (u: number, v: number, y: number, h: number): RoofPart[] => nearOnly([
  spike(u, v, y, h, 0.07), box(u - 0.3, v - 0.04, u + 0.3, v + 0.04, y + h * 0.6, y + h * 0.6 + 0.08, IRON), box(u - 0.04, v - 0.3, u + 0.04, v + 0.3, y + h * 0.6, y + h * 0.6 + 0.08, IRON),
  loft(circle(uv(u, v), 0.14, 6), y + h * 0.3, circle(uv(u, v), 0.14, 6), y + h * 0.3 + 0.16, IRON),
]);
const stack = (u: number, v: number, w: number, d: number, y0: number, y1: number, colour: string, cap = colour): RoofPart[] => [
  box(u - w / 2, v - d / 2, u + w / 2, v + d / 2, y0, y1, colour), box(u - w / 2 - 0.14, v - d / 2 - 0.14, u + w / 2 + 0.14, v + d / 2 + 0.14, y1 - 0.75, y1 - 0.2, cap),
  ...nearOnly([box(u - w / 2 - 0.08, v - d / 2 - 0.08, u + w / 2 + 0.08, v + d / 2 + 0.08, y0 + (y1 - y0) * 0.45, y0 + (y1 - y0) * 0.45 + 0.2, cap)]),
];

const westFront = (): RoofPart[] => {
  const F = S(40.4);
  const relieving = (c: number): RoofPart[] => [
    F.solid(archOutline(c, 1.5, 5.1, 3.65, 2.55, 8), -0.05, 0.1, BUFF),
    ...each(F, [c - 1.2, c + 1.2], 1.9, 1.5, 2.8, { sill: false, jamb: 0.2 }), ...nearOnly(ringStones(F, c, 5.1, 3.65, BUFF, { deep: 0.32, out: 0.34, k: 10 })),
    ...[-2.28, 0, 2.28].flatMap((d) => shaft(F, c + d, 1.9, 3.95, 0.15, 0.32, BUFF)),
    ...nearOnly([-0.85, -0.2, 0.45].map((d) => F.solid([[c + d, 5.15], [c + d + 0.24, 5.05], [c + d + 0.72, 5.72], [c + d + 0.42, 5.8]], 0.08, 0.15, DARK))),
  ];
  return [
    ...foot(F, -21.3, 0.7), string(F, -21.3, 0.7, 9.55, DARK), ...eaves(F, -21.6, 0.7, 14.8),
    ...group(F, [-19.25, -17.28, -15.24], 9.95, 1.35, 2.7), ...group(F, [-10.96, -8.87], 9.95, 1.35, 2.7), ...group(F, [-4.5, -2.4, -0.5], 9.95, 1.3, 2.7),
    ...[-17.47, -9.98, -2.75].flatMap(relieving), ...buttress(F, -13.7, 1.1, 6.6, 0.35), ...buttress(F, -6.4, 1.1, 6.6, 0.35),
    ...archTable(F, -21, 0.4, 7.75, 0.82, BUFF, { out: 0.16 }),
    ...nearOnly([-12.2, -5.35].map((s) => bar(F, s - 0.06, s + 0.06, 0.3, 14.5, 0.22, IRON))),
  ];
};
const eastFront = (): RoofPart[] => {
  const F = S(42.6), at = [21.9, 25.4, 29.2, 33, 36.75, 40.5];
  return [
    ...foot(F, 20.1, 44), string(F, 20.1, 44.05, 9.55, DARK), string(F, 20.1, 44.05, 5.7, DARK, 0.2, 0.16), ...eaves(F, 20.1, 44.35, 14.8),
    ...each(F, at, 10, 1.3, 2.7, { shafts: true, jamb: 0.32 }), ...each(F, at, 6.6, 0.55, 1.35, { jamb: 0.2 }), ...at.flatMap((s) => pair(F, s, 1.8, 1.95, 2.8)),
    ...nearOnly(at.slice(1).flatMap((s, i) => { const m = (s + at[i]!) / 2; return [F.solid(archOutline(m, 6.6, 0.75, 7.6, 0.375, 4), -0.05, 0.08, DARK), ...ringStones(F, m, 0.75, 7.6, BUFF, { deep: 0.2, out: 0.2, k: 5 })]; })),
  ];
};
const bay = (v: number, outer: number, inner: number): RoofPart[] => {
  const F = S(v), c = outer < inner ? 3.35 : 17.5, d = Math.sign(inner - outer), back = 33;
  const lo = Math.min(outer, inner), hi = Math.max(outer, inner), slope = (s: number) => 15.4 + (2.7 * Math.abs(s - outer)) / Math.abs(inner - outer), side = d > 0 ? W(outer) : E(outer);
  const rake = (t0: number, t1: number, y0: number, y1: number, from: number, colour: string): RoofPart => ({ type: 'crystal', colour, corners: [outer - d * from, inner].flatMap((s) => [y0, y1].flatMap((y) => [F.at3(s, t0, slope(s) + y), F.at3(s, t1, slope(s) + y)])) });
  return [
    ...foot(F, lo, hi), string(F, lo, hi, 5.6, DARK), string(F, lo, hi, 9.75, DARK, 0.18, 0.14),
    hull(STONE, ...[back, v].flatMap((w): UV3[] => [[outer, w, 14.7], [inner, w, 14.7], [outer, w, 15.4], [inner, w, 18.1]])),
    { type: 'crystal', colour: SLATE, corners: [outer - d * 0.4, inner].flatMap((s) => [-(v - back), 0.2].flatMap((t) => [0.02, 0.22].map((y) => F.at3(s, t, slope(s) + y)))) },
    rake(-0.1, 0.34, -0.42, 0.06, 0.35, BUFF),
    ...nearOnly(range(6).map((i) => lo + ((i + 0.6) * (hi - lo)) / 6.3).map((s) => F.solid([[s - 0.15, slope(s) - 1.5], [s + 0.15, slope(s) - 1.5], [s + 0.17, slope(s) - 0.4], [s - 0.17, slope(s) - 0.4]], -0.05, 0.22, BUFF))),
    ...arched(F, c, 10.9, 1.1, 2, { shafts: true, jamb: 0.3 }),
    F.solid(archOutline(c, 6.9, 2.5, 8.2, 1.25, 6), -0.05, 0.08, BUFF), ...each(F, [c - 0.58, c + 0.58], 7.05, 0.72, 1.6, { hood: null, sill: false, jamb: 0.1 }), ...nearOnly(ringStones(F, c, 2.5, 8.2, BUFF, { deep: 0.22, out: 0.28 })),
    ...arched(side, v - 1.5, 10.9, 0.85, 1.8), ...arched(side, v - 1.5, 7, 0.7, 1.5), ...eaves(side, v - 3.2, v, 15.3, 0.7),
  ];
};

const C = 10.5;
const towerHead = (F: Face, c: number): RoofPart[] => {
  const a = c - 2.95, b = c + 2.95;
  return [
    string(F, a, b, 19.75), string(F, c - 4.75, c + 4.75, 22.2, DARK, 0.2, 0.14),
    ...range(5).flatMap((i) => { const s = c + (i - 2) * 0.84; return [F.solid(archOutline(s, 20.25, 0.46, 21.1, 0.23, 4), -0.05, 0.1, VOID), ...nearOnly(ringStones(F, s, 0.46, 21.1, BUFF, { deep: 0.17, out: 0.24, k: 4 }))]; }),
    ...range(6).flatMap((i) => shaft(F, c + (i - 2.5) * 0.84, 20.2, 21.15, 0.09, 0.26, BUFF)),
    bar(F, a, b, 22.75, 25.2, 0.07, BUFF, -0.05), ...[-1.8, 0, 1.8].flatMap((d) => louvred(F, c + d, 22.95, 1.2, 2.85)), ...[-2.65, -0.9, 0.9, 2.65].flatMap((d) => shaft(F, c + d, 22.95, 25.25, 0.12, 0.3, BUFF)),
    bar(F, a, b, 26.3, 27.8, 0.09, BUFF, -0.05), ...nearOnly(range(3).flatMap((r) => range(11).map((i) => { const s = a + 0.3 + i * 0.52 + (r % 2) * 0.2; return F.solid([[s, 26.45 + r * 0.45], [s + 0.16, 26.6 + r * 0.45], [s, 26.75 + r * 0.45], [s - 0.16, 26.6 + r * 0.45]], 0.05, 0.16, '#93856a'); }))),
    ...archTable(F, a, b, 27.95, 0.66, BUFF, { out: 0.22 }),
    ...corbels(F, c - 4.5, c + 4.5, 28.85, 0.9, 0.34, 0.4, 0.72, BUFF),
  ];
};
const tower = (): RoofPart[] => {
  const F = S(45.4), u0 = 5.75, u1 = 15.25, v0 = 36, v1 = 45.4, o = 0.38, th = 0.6;
  const corner = (u: number, v: number): RoofPart[] => {
    const a = u < C ? u0 - o : u1 + o - 2.1, b = v < 41 ? v0 - o : v1 + o - 2.1;
    return [box(a - 0.02, b - 0.02, a + 2.12, b + 2.12, 29.7, 32.5, BUFF), loft(plan(a - 0.08, b - 0.08, a + 2.18, b + 2.18), 32.5, plan(a + 0.35, b + 0.35, a + 1.75, b + 1.75), 33.2, DARK)];
  };
  return [
    string(F, 7.3, 13.7, 9.75, DARK), ...corbels(F, 7.5, 13.5, 9.35, 0.4, 0.2, 0.22, 0.6, DARK), ...foot(F, 5.75, 15.25),
    F.solid(archOutline(C, 10.7, 5.7, 14.9, 2.85, 10), -0.05, 0.1, BUFF), bar(F, C - 3, C + 3, 10.5, 10.8, 0.34, DARK),
    ...each(F, [C - 1.12, C + 1.12], 11.7, 1.3, 3.2, { sill: false, jamb: 0.18, k: 6 }), bar(F, C - 2.1, C + 2.1, 11.4, 11.68, 0.28, BUFF),
    ...nearOnly([
      ...ringStones(F, C, 5.7, 14.9, BUFF, { deep: 0.34, out: 0.42, k: 12 }), ...ringStones(F, C, 5, 14.9, '#a99874', { deep: 0.24, out: 0.26, k: 12 }),
      ...range(4).flatMap((r) => range(6 - r).map((i) => { const s = C + (i - (5 - r) / 2) * 0.52, y = 15.65 + r * 0.42; return F.solid([[s - 0.22, y], [s, y - 0.18], [s + 0.22, y], [s, y + 0.18]], 0.06, 0.17, '#a69672'); })),
    ]),
    ...[-2.35, -1.95, 0, 1.95, 2.35].flatMap((d) => shaft(F, C + d, 11.7, 14.9, 0.13, d === 0 ? 0.34 : 0.3, BUFF)),
    ...[[S(v1), C], [N(v0), C], [E(u1), 40.7], [W(u0), 40.7]].flatMap(([G, c]) => towerHead(G as Face, c as number)),
    ...[[5.45, 7.3], [13.7, 15.55]].flatMap(([a, b]) => [hull(DARK, [a! - 0.08, 43.4, 21], [b! + 0.08, 43.4, 21], [a! - 0.08, 45.78, 21], [b! + 0.08, 45.78, 21], [a! + 0.3, 43.4, 21.7], [b! - 0.02, 43.4, 21.7], [a! + 0.3, 45.4, 21.7], [b! - 0.3, 45.4, 21.7]),
      ...nearOnly([bar(S(45.7), a! - 0.06, b! + 0.06, 9.8, 10, 0.1, DARK), bar(S(45.7), a! - 0.06, b! + 0.06, 12.9, 13.1, 0.1, DARK)])]),
    box(u0 - o, v1 + o - th, u1 + o, v1 + o, 29.7, 31.9, STONE), box(u0 - o, v0 - o, u1 + o, v0 - o + th, 29.7, 31.9, STONE), box(u0 - o, v0, u0 - o + th, v1, 29.7, 31.9, STONE), box(u1 + o - th, v0, u1 + o, v1, 29.7, 31.9, STONE),
    ...nearOnly([box(u0 - o - 0.06, v1 + o - th - 0.05, u1 + o + 0.06, v1 + o + 0.06, 31.75, 31.95, DARK), box(u0 - o - 0.06, v0 - o - 0.06, u1 + o + 0.06, v0 - o + th + 0.05, 31.75, 31.95, DARK), box(u0 - o - 0.06, v0, u0 - o + th, v1, 31.75, 31.95, DARK), box(u1 + o - th, v0, u1 + o + 0.06, v1, 31.75, 31.95, DARK)]),
    ...nearOnly(([[S(v1), C], [N(v0), C], [E(u1), 40.7], [W(u0), 40.7]] as [Face, number][]).flatMap(([F, c]) => [...[30.25, 30.8, 31.35].map((y) => bar(F, c - 3, c + 3, y, y + 0.05, o + 0.03, DARK, o - 0.1)), ...range(3).flatMap((r) => range(5).map((i) => { const s = c - 2.4 + i * 1.15 + (r % 2) * 0.5, y = 29.75 + r * 0.55; return bar(F, s, s + 0.05, y, y + 0.5, o + 0.03, DARK, o - 0.1); }))])),
    ...[[u0, v0], [u0, v1], [u1, v1], [u1, v0]].flatMap(([u, v]) => corner(u!, v!)),
    { type: 'turret', at: [uv(15.5, 36.6)], radius: 1.55, height: 21, cap: 5.9, y: 13.6, colour: STONE, capColour: DARK }, ...finial(15.5, 36.6, 40.3, 1.6),
  ];
};
const portal = (): RoofPart[] => {
  const F = S(46.7), floor = 0.5, spring = 3.95, orders = [2.5, 3.1, 3.7, 4.3];
  return [
    F.solid([[C - 3.3, 0], [C + 3.3, 0], [C + 3.3, 6], [C, 8.9], [C - 3.3, 6]], -1.4, 0.1, BUFF),
    ...[-1, 1].map((d) => ({ type: 'crystal' as const, colour: LEAD, corners: [-1.5, 0.3].flatMap((t) => [F.at3(C + d * 3.5, t, 5.82), F.at3(C + d * 3.5, t, 6.02), F.at3(C, t, 8.88), F.at3(C, t, 9.1)]) })),
    ...[5.5, 13.6].flatMap((a) => [
      box(a, 45.3, a + 1.9, 47.4, 0, 6.9, BUFF), box(a - 0.1, 45.3, a + 2, 47.5, 6.75, 7.1, BUFF), loft(plan(a - 0.15, 45.3, a + 2.05, 47.55), 7.1, [uv(a + 0.95, 46.4)], 8.2, LEAD),
      ...nearOnly([box(a - 0.08, 45.3, a + 1.98, 47.48, 0, 1, BUFF), box(a - 0.06, 45.3, a + 1.96, 47.46, 3.1, 3.3, BUFF), S(47.4).solid(archOutline(a + 0.95, 3.9, 0.9, 5.7, 0.45, 4), -0.02, 0.07, '#a69672'), S(47.4).solid([[a + 0.7, 1.9], [a + 1.2, 1.9], [a + 1.2, 2.5], [a + 0.7, 2.5]], 0, 0.07, '#8a5a44')]),
    ]),
    F.solid(archOutline(C, floor, 2.6, spring, 1.3, 8), 0, 0.16, '#a99874'), F.solid(archOutline(C, floor, 2, 2.75, 0.7, 6), 0, 0.22, OAK),
    ...nearOnly([
      ...range(4).map((i) => bar(F, C - 0.86 + i * 0.46, C - 0.5 + i * 0.46, floor + 0.2, 2.6, 0.27, '#8d5332')), bar(F, C - 0.03, C + 0.03, floor, 3.4, 0.29, VOID),
      ...orders.flatMap((w, i) => ringStones(F, C, w, spring, i % 2 ? '#aa9975' : BUFF, { deep: 0.32, out: 0.26 + i * 0.17, k: 10 })),
      F.solid(archOutline(C, 4.25, 1.3, 4.3, 0.55, 6), 0.1, 0.24, '#988863'),
      ...range(5).flatMap((r) => range(9 - 2 * r).map((i) => { const s = C + (i - (8 - 2 * r) / 2) * 0.56, y = 6.5 + r * 0.42; return F.solid([[s - 0.23, y], [s, y - 0.18], [s + 0.23, y], [s, y + 0.18]], 0.05, 0.17, '#a69672'); })),
      ...[0, 1, 2].map((i) => F.slab(C - 3.1, C + 3.1, 0, 2 - i * 0.45, 0, 0.17 * (i + 1), '#a59c8b')),
    ]),
    ...orders.flatMap((w, i) => [-1, 1].flatMap((d) => shaft(F, C + d * (w / 2 + 0.16), floor, spring, 0.12, 0.26 + i * 0.17, BUFF))),
  ];
};

const pavilion = (c: number, v0: number, v1: number, out: 1 | -1): RoofPart[] => {
  const ring = (k: number, grow = 0): LocalXZ[] => { const a = (p: number, q: number) => p + (q - p) * k; return plan(c - a(3.85, 2.3) - grow, v0 + a(0.65, 3) - grow, c + a(3.85, 2.3) + grow, v1 - a(0.65, 3) + grow); };
  const y = (k: number) => 16.5 + 5.6 * k, side = out === 1 ? E(c + 4.65) : W(c - 4.65), vm = (v0 + v1) / 2 - 0.6, F = S(v1);
  const at = (k: number): number => -(0.65 + (3 - 0.65) * k);
  const lucarne = (s: number, k: number, w: number): RoofPart[] => {
    const t = at(k), h = w * 1.25, b = y(k);
    return [
      { type: 'crystal', colour: PURPLE, corners: [F.at3(s - w / 2, t + 0.5, b), F.at3(s + w / 2, t + 0.5, b), F.at3(s, t + 0.5, b + h), F.at3(s - w / 2, t - 0.4, b), F.at3(s + w / 2, t - 0.4, b), F.at3(s, t - 1.4, b + h)] },
      ...nearOnly([...[-1, 1].map((d) => F.solid([[s + d * (w / 2 + 0.1), b - 0.05], [s + d * (w / 2 - 0.12), b - 0.05], [s, b + h - 0.2], [s, b + h + 0.16]], t + 0.4, t + 0.66, BUFF)), F.solid([[s - w * 0.2, b + 0.08], [s + w * 0.2, b + 0.08], [s, b + h * 0.5]], t + 0.45, t + 0.56, VOID)]),
    ];
  };
  const top = y(1), [a0, a1, b0, b1] = [c - 2.3, c + 2.3, v0 + 3, v1 - 3];
  return [
    loft(plan(c - 4.5, v0 - 0.1, c + 4.5, v1 + 0.1), 15.5, plan(c - 4.2, v0 + 0.25, c + 4.2, v1 - 0.25), 16, PURPLE), loft(plan(c - 4.85, v0 - 0.5, c + 4.85, v1 + 0.5), 14.78, ring(0), 16.5, SLATE), loft(ring(0), 16.5, ring(1), top, SLATE),
    ...[[0.02, 0.13], [0.3, 0.42], [0.58, 0.7], [0.86, 0.95]].map(([p, q]) => loft(ring(p!, 0.05), y(p!), ring(q!, 0.05), y(q!), PURPLE)),
    box(a0 - 0.15, b0 - 0.15, a1 + 0.15, b1 + 0.15, top - 0.05, top + 0.2, COPPER),
    ...lucarne(c - 1.6, 0.04, 1.5), ...lucarne(c + 1.6, 0.04, 1.5), ...lucarne(c, 0.52, 1.35),
    ...nearOnly([
      ...[[a0, b0, a1, b0], [a0, b1, a1, b1], [a0, b0, a0, b1], [a1, b0, a1, b1]].flatMap(([p, q, r, s]) => [0.35, 0.9].map((h) => box(p! - 0.03, q! - 0.03, r! + 0.03, s! + 0.03, top + h, top + h + 0.06, IRON))),
      ...spread(a0, a1, 9).flatMap((u) => [spike(u, b0, top + 0.1, 1.3, 0.07), spike(u, b1, top + 0.1, 1.3, 0.07)]), ...spread(b0, b1, 12).slice(1, -1).flatMap((v) => [spike(a0, v, top + 0.1, 1.3, 0.07), spike(a1, v, top + 0.1, 1.3, 0.07)]),
    ]),
    ...[a0, a1].flatMap((u) => [b0, b1].flatMap((v) => finial(u, v, top + 0.1, 2.5))),
    side.solid([[vm - 2.4, 14.6], [vm + 2.4, 14.6], [vm + 2.4, 16.2], [vm, 19.4], [vm - 2.4, 16.2]], -2.4, 0.05, STONE),
    ...[-1, 1].map((d) => ({ type: 'crystal' as const, colour: COPPER, corners: [-2.6, 0.25].flatMap((t) => [side.at3(vm + d * 2.65, t, 15.95), side.at3(vm + d * 2.65, t, 16.15), side.at3(vm, t, 19.36), side.at3(vm, t, 19.6)]) })),
    ...rose(side, vm, 16.4, 0.95, BUFF), ...[-1, 1].flatMap((d) => stack(c + out * 4.2, vm + d * 3.5, 1.1, 1.5, 14, 22.2, STONE, DARK)),
  ];
};
function rose(F: Face, s: number, y: number, r: number, stone: string): RoofPart[] {
  const at = (q: number, e: number): [number, number] => [s + e * Math.cos(q), y + e * Math.sin(q)], ring = (e: number) => range(12).map((i) => at(((i + 0.5) * Math.PI) / 6, e));
  return [
    { ...F.solid(ring(r), 0, 0.16, stone), glass: GLASS, bands: [{ from: F.at3(s, 0.16, y - r * 0.9), to: F.at3(s, 0.16, y + r * 0.9), width: r * 1.5 }] },
    ...nearOnly([...range(12).map((i) => { const a = ((i - 0.5) * Math.PI) / 6, b = ((i + 0.5) * Math.PI) / 6; return F.solid([at(a, r * 0.92), at(b, r * 0.92), at(b, r * 1.28), at(a, r * 1.28)], 0, 0.34, stone); }),
      ...range(4).map((i) => { const a = (i * Math.PI) / 4, n = a + Math.PI / 2, e = 0.05; return F.solid([[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([k, j]): [number, number] => [s + k! * r * 0.9 * Math.cos(a) + j! * e * Math.cos(n), y + k! * r * 0.9 * Math.sin(a) + j! * e * Math.sin(n)]), 0.14, 0.22, stone); })]),
  ];
}
const frontRoofs = (): RoofPart[] => [
  ...gable('u', -16, 27.9, 5.05, 40.4, 14.8, 4.4, { overhang: 0.5, wall: BRICK }), ...gable('u', 17.3, 26.9, 38.5, 42.6, 14.8, 4.6, { overhang: 0.5, wall: BRICK }),
  ...nearOnly([...spread(-12, 0.8, 11).map((u) => spike(u, 34.15, 19.15, 0.8, 0.06)), ...spread(20.5, 35, 12).map((u) => spike(u, 34.75, 19.35, 0.8, 0.06)), box(-13, 34.1, 1.2, 34.2, 19.2, 19.32, IRON), box(20, 34.7, 36, 34.8, 19.4, 19.52, IRON)]),
  ...pavilion(-17.2, 27.9, 40.4, -1), ...pavilion(39.4, 26.9, 42.6, 1),
  ...stack(2, 36.6, 1.15, 1.5, 15.5, 21, STONE, DARK), ...stack(19.2, 37.2, 1.15, 1.5, 15.5, 21, STONE, DARK),
  ...gable('v', 5.05, 21.8, 17.3, 36, 14.8, 4.8, { wall: BRICK, bands: null }),
];

const southWest = (): RoofPart[] => {
  const G = S(44.3), L = S(43.1), T = { s: S(47.6), n: N(43.6), e: E(-34.4), w: W(-38.2) }, K = S(46.2);
  const spire = uv(-36.3, 45.6), CU = -30.95;
  return [
    ...gable('v', -35.5, 32.8, -26.4, 44.3, 9.6, 4.6), ...foot(G, -34.4, -26.4), string(G, -34.4, -26.4, 5.6, DARK), ...group(G, [CU - 0.95, CU + 0.95], 6.4, 1.1, 2.7), ...[-32.6, -29.2].flatMap((s) => pair(G, s, 1.7, 1.7, 2.6)),
    G.solid([[-35.9, 9.35], [-35.9, 9.75], [CU, 14.4], [CU, 13.95]], -0.1, 0.36, BUFF), G.solid([[-26, 9.35], [-26, 9.75], [CU, 14.4], [CU, 13.95]], -0.1, 0.36, BUFF), ...rose(G, CU, 11.2, 0.55, BUFF),
    ...stack(-26.2, 38.5, 1, 1.4, 9.6, 14.2, STONE, DARK),
    ...gable('u', -28.5, 32.8, -21.3, 43.1, 8.7, 3.6), ...foot(L, -26.4, -21.3), ...eaves(L, -26.4, -21.3, 8.7), string(L, -26.4, -21.3, 5.5, DARK), ...pair(L, -23.6, 1.7, 1.8, 2.7), ...each(L, [-24.2, -23.05], 6, 0.65, 1.5),
    ...gablet(L, -23.6, 8.7, 1.7, 1.5),
    ...Object.entries(T).flatMap(([k, F]) => {
      const c = k === 's' || k === 'n' ? -36.3 : 45.6, a = c - 1.95, b = c + 1.95;
      return [
        ...foot(F, a, b), string(F, a, b, 4.6, DARK, 0.2, 0.14), string(F, a, b, 11.7, DARK, 0.2, 0.16), ...louvred(F, c, 12.6, 1, 2.6), ...arched(F, c, 6.3, 0.6, 1.6), ...eaves(F, a - 0.2, b + 0.2, 16.6, 0.5),
        ...(k === 's' ? [F.solid(archOutline(c, 0.3, 1.2, 2.2, 0.6, 6), -0.05, 0.12, OAK), ...nearOnly(ringStones(F, c, 1.2, 2.2, BUFF, { deep: 0.36, out: 0.28 }))] : []),
      ];
    }),
    loft(plan(-38.6, 43.2, -34, 48), 16.6, circle(spire, 1.75, 8, Math.PI / 8 - 0.297), 18.4, SLATE), loft(circle(spire, 1.75, 8, Math.PI / 8 - 0.297), 18.4, [spire], 22.8, SLATE), ...finial(-36.3, 45.6, 22.6, 1.8),
    bar(K, -44.1, -38.2, 1, 3.3, 0.1, BUFF, -0.05), ...range(6).flatMap((i) => { const s = -43.4 + i * 0.94; return [K.solid(archOutline(s, 1.15, 0.66, 2.5, 0.33, 4), 0, 0.14, VOID), ...nearOnly(ringStones(K, s, 0.66, 2.5, BUFF, { deep: 0.15, out: 0.26, k: 4 }))]; }),
    ...range(7).flatMap((i) => shaft(K, -43.87 + i * 0.94, 1.15, 2.55, 0.1, 0.32, BUFF)), bar(K, -44.4, -38.2, 3.35, 3.7, 0.34, DARK),
    ...gable('u', -45.5, 40.5, -37.8, 46.2, 3.7, 3.1, { bands: null }),
    ...[-42.9, -41.05, -39.2].flatMap((s) => [
      { type: 'crystal' as const, colour: CREAM, corners: [[-0.5, 4.7], [0.5, 4.7], [0.5, 5.5], [0, 6.2], [-0.5, 5.5]].flatMap(([d, y]) => [K.at3(s + d!, -1.1, y!), K.at3(s + d!, -2.6, y!)]) },
      ...[-1, 1].map((d) => ({ type: 'crystal' as const, colour: SLATE, corners: [-0.95, -2.8].flatMap((t) => [K.at3(s + d * 0.68, t, 5.25), K.at3(s + d * 0.68, t, 5.4), K.at3(s, t, 6.2), K.at3(s, t, 6.38)]) })),
      { ...K.solid([[s - 0.3, 4.75], [s + 0.3, 4.75], [s + 0.3, 5.5], [s - 0.3, 5.5]], -1.15, -1.02, SASH), glass: GLASS, bands: [{ from: K.at3(s, -1.02, 4.8), to: K.at3(s, -1.02, 5.46), width: 0.48 }] },
    ]),
    { type: 'gableRoof', outline: plan(-52.7, 29.4, -35.5, 40.5), height: 1.8, shape: 'hipped', overhang: 0.35, colour: SLATE, y: 7 }, ...stack(-40.2, 39.2, 1.2, 0.9, 7, 10.6, STONE, DARK),
    ...nearOnly([-0.3, 0.3].map((d) => loft(circle(uv(-40.2 + d, 39.2), 0.17, 6), 10.5, circle(uv(-40.2 + d, 39.2), 0.14, 6), 11.5, '#c06f45'))),
    loft(circle(uv(-44.3, 42.2), 0.75, 10), 0, circle(uv(-44.3, 42.2), 0.68, 10), 12.2, STONE), loft(circle(uv(-44.3, 42.2), 0.92, 10), 12.2, circle(uv(-44.3, 42.2), 0.92, 10), 12.6, DARK), loft(circle(uv(-44.3, 42.2), 0.6, 10), 12.6, circle(uv(-44.3, 42.2), 0.45, 10), 13.9, STONE),
    ...each(W(-52.7), [32.5, 36], 2.2, 1, 2.3), ...each(N(29.4), [-49.5, -45.5, -41.5], 2.2, 1, 2.3),
  ];
};
function gablet(F: Face, s: number, y: number, w: number, h: number, wall = STONE): RoofPart[] {
  return [
    F.solid([[s - w / 2, y - 0.1], [s + w / 2, y - 0.1], [s, y + h]], -1.6, 0.12, wall),
    ...[-1, 1].map((d) => ({ type: 'crystal' as const, colour: SLATE, corners: [-1.9, 0.3].flatMap((t) => [F.at3(s + d * (w / 2 + 0.14), t, y - 0.12), F.at3(s + d * (w / 2 + 0.14), t, y + 0.06), F.at3(s, t, y + h), F.at3(s, t, y + h + 0.18)]) })),
    ...nearOnly([F.solid(archOutline(s, y + 0.2, w * 0.28, y + 0.55, w * 0.14, 4), 0.1, 0.18, VOID)]),
  ];
}
const chapterHouse = (): RoofPart[] => {
  const { u, v, r } = CHAPTER, c = uv(u, v);
  const tan = (deg: number, e: number): Face => { const a = (deg * Math.PI) / 180, m: [number, number] = [u + e * Math.cos(a), v + e * Math.sin(a)]; return face(uv(m[0], m[1]), uv(m[0] - Math.sin(a) * 10, m[1] + Math.cos(a) * 10), c); };
  const bays = [45, 90, 135, 180, 225], wall = r * Math.cos(Math.PI / CHAPTER.sides) + 0.02, round = (e: number, y0: number, f: number, y1: number, colour: string) => loft(circle(c, e, 32), y0, circle(c, f, 32), y1, colour);
  return [
    ...bays.flatMap((b) => [-11.8, 0, 11.8].flatMap((d) => { const F = tan(b + d, wall); return [...arched(F, 0, 4.55, 0.98, 2.1, { jamb: 0.2, sill: false }), bar(F, -0.9, 0.9, 4.1, 4.4, 0.3, DARK)]; })),
    ...bays.flatMap((b) => [-6, 6].flatMap((d) => shaft(tan(b + d, wall), 0, 4.5, 6.2, 0.12, 0.3, BUFF))),
    ...[22.5, 67.5, 112.5, 157.5, 202.5].flatMap((b) => buttress(tan(b, wall), 0, 1.4, 4.2, 0.75)),
    ...nearOnly([...range(44).map((i) => tan(-20 + i * 6.1, wall)).map((F) => F.solid([[-0.14, 7.45], [0.14, 7.45], [0.14, 7.95], [-0.14, 7.95]], -0.1, 0.36, BUFF)), ...range(15).map((i) => bar(tan(-18 + i * 18, wall), -1.36, 1.36, 0, 0.9, 0.2, DARK))]),
    round(r + 0.25, 7.95, r + 0.45, 8.4, BUFF),
    bar(tan(214, wall), -0.75, 0.75, 0, 2.9, 0.12, DARK), bar(tan(214, wall), -0.55, 0.55, 0.1, 2.6, 0.2, OAK),
    round(r + 0.55, 8.4, 4.75, 12.4, SLATE),
    ...[90, 180].flatMap((b) => {
      const F = tan(b, r - 1.2);
      return [
        F.solid([[-2.05, 8.4], [2.05, 8.4], [2.05, 9.9], [0, 12.5], [-2.05, 9.9]], -3, 0.9, STONE),
        ...[-1, 1].map((d) => ({ type: 'crystal' as const, colour: SLATE, corners: [-3.2, 1.15].flatMap((t) => [F.at3(d * 2.35, t, 9.5), F.at3(d * 2.35, t, 9.75), F.at3(0, t, 12.5), F.at3(0, t, 12.75)]) })),
        ...[-1.05, 0, 1.05].flatMap((s) => arched(tan(b, r - 0.3), s, 8.75, 0.62, s === 0 ? 2.5 : 1.75, { jamb: 0.14, sill: false })), ...[-1.55, -0.52, 0.52, 1.55].flatMap((s) => shaft(tan(b, r - 0.3), s, 8.75, 10.15, 0.1, 0.3, BUFF)),
        bar(tan(b, r - 0.3), -2.05, 2.05, 8.4, 8.7, 0.3, BUFF),
      ];
    }),
    round(4.8, 12.2, 4.72, 12.55, METAL), round(4.55, 12.4, 4.55, 14.3, CREAM),
    ...range(8).flatMap((i) => [-9.5, 0, 9.5].flatMap((d) => roundWindow(tan(22.5 + i * 45 + d, 4.53), 0, 12.75, 0.46, 1.25, CREAM, GLASS, { out: 0.12, k: 4, rail: false, bar: 0.05 }))),
    ...nearOnly(range(32).map((i) => bar(tan(i * 11.25, 4.5), -0.08, 0.08, 14.05, 14.4, 0.85, CREAM))),
    loft(circle(c, 5.55, 32), 14.3, circle(c, 5.6, 32), 14.5, CREAM), loft(circle(c, 5.65, 32), 14.5, [c], 17.9, SLATE), ...finial(u, v, 17.7, 2),
  ];
};

const westRange = (): RoofPart[] => {
  const Q = E(-26.2), at = range(14).map((i) => -24.6 + i * 3.17), porchAt = 9.5, ARCH: Head = { stone: DARK, hood: BRICK, jamb: 0.28 };
  const outN = [-25.3, -22.1, -18.9], outS = range(10).map((i) => -13.2 + i * 3.2);
  const dormer = (F: Face, s: number, wall: string): RoofPart[] => [
    F.solid([[s - 0.85, 7.9], [s + 0.85, 7.9], [s + 0.85, 9.9], [s + 0.45, 10.6], [s - 0.45, 10.6], [s - 0.85, 9.9]], -2.4, 0.1, wall),
    squareWindow(F, s, 8.1, 0.9, 1.75, 2, 2, SASH, GLASS, { out: 0.2, bar: 0.07 }),
    ...[-1, 1].map((d) => ({ type: 'crystal' as const, colour: SLATE, corners: [-3, 0.42].flatMap((t) => [F.at3(s + d * 1.08, t, 9.75), F.at3(s + d * 1.08, t, 9.95), F.at3(s + d * 0.42, t, 10.68), F.at3(s + d * 0.5, t, 10.86), F.at3(s, t, 10.68), F.at3(s, t, 10.86)]) })),
    ...nearOnly([bar(F, s - 0.75, s - 0.48, 7.85, 9.95, 0.26, DARK), bar(F, s + 0.48, s + 0.75, 7.85, 9.95, 0.26, DARK), bar(F, s - 0.75, s + 0.75, 9.85, 10.15, 0.3, DARK), bar(F, s - 0.85, s + 0.85, 7.75, 7.98, 0.32, DARK)]),
  ];
  const roofEnd = -26.2 + 2.95, posts = range(27).map((i) => -26.1 + i * 1.62).filter((v) => Math.abs(v - porchAt) > 1.2);
  const C0 = E(roofEnd - 0.35);
  return [
    ...gable('v', -38.2, -27.1, -26.2, 17.6, 8.7, 3.5, { bands: null, wall: BRICK }), ...gable('v', -39.9, -27.1, -29, -15.3, 8.7, 3.4, { bands: null }),
    ...at.flatMap((s) => [...arched(Q, s, 4.75, 1.05, 1.85, ARCH), ...dormer(Q, s, BRICK)]), ...each(Q, at.filter((s) => Math.abs(s - porchAt) > 1.6), 1.3, 1, 1.8, ARCH),
    ...eaves(Q, -27.1, 17.6, 8.7, 0.9, BRICK), ...nearOnly(at.filter((_, i) => i % 3 === 1).map((s) => bar(Q, s + 1.5, s + 1.66, 4.2, 8.4, 0.24, IRON))),
    ...[[W(-39.9), outN], [W(-38.2), outS]].flatMap(([F, l]) => (l as number[]).flatMap((s) => [...arched(F as Face, s, 4.9, 1.05, 1.9), ...arched(F as Face, s, 1.3, 1.05, 2.1), ...dormer(F as Face, s, STONE)])),
    ...foot(W(-38.2), -15.3, 17.6), ...foot(W(-39.9), -27.1, -15.3),
    ...[-21, -9.5, 2, 13].flatMap((v) => stack(-31.6, v, 1.3, 1.9, 10.5, 15.2, BRICK, '#a9936a')),
    box(-23.85, -26.9, -23.45, porchAt - 1.3, 0, 1.05, BRICK), box(-23.85, porchAt + 1.3, -23.45, 17.4, 0, 1.05, BRICK), ...nearOnly([box(-23.95, -26.9, -23.35, porchAt - 1.3, 1.02, 1.18, CREAM), box(-23.95, porchAt + 1.3, -23.35, 17.4, 1.02, 1.18, CREAM), box(-23.93, -26.9, -23.37, porchAt - 1.3, 0, 0.45, DARK), box(-23.93, porchAt + 1.3, -23.37, 17.4, 0, 0.45, DARK)]),
    hull(METAL, [-26.3, -27.1, 4.35], [-26.3, 17.5, 4.35], [-26.3, -27.1, 3.5], [-26.3, 17.5, 3.5], [roofEnd, -27.1, 3.42], [roofEnd, 17.5, 3.42], [roofEnd, -27.1, 3.55], [roofEnd, 17.5, 3.55]),
    ...nearOnly([
      box(-23.77, -26.9, -23.53, 17.4, 3.15, 3.42, CREAM), ...range(45).map((i) => hull('#494d51', ...[-27 + i, -26.95 + i].flatMap((v): UV3[] => [[-26.2, v, 4.4], [roofEnd, v, 3.6], [-26.2, v, 4.3], [roofEnd, v, 3.5]]))),
      ...posts.flatMap((v) => { const c = uv(-23.65, v); return [loft(circle(c, 0.13, 6), 1.15, circle(c, 0.11, 6), 2.35, CREAM), box(-23.85, v - 0.19, -23.45, v + 0.19, 2.32, 2.55, CREAM), box(-23.83, v - 0.18, -23.47, v + 0.18, 1.1, 1.32, CREAM),
        ...[-1, 1].map((d) => C0.solid([[v + d * 0.02, 2.5], [v + d * 0.16, 2.5], [v + d * 0.62, 3.2], [v + d * 0.44, 3.2]], -0.18, 0, CREAM))]; }),
    ]),
    { type: 'crystal', colour: CREAM, corners: [[porchAt - 2.2, 3.3], [porchAt + 2.2, 3.3], [porchAt, 4.75]].flatMap(([s, y]) => [C0.at3(s!, -2, y!), C0.at3(s!, 0.22, y!)]) },
    ...[-1, 1].map((d) => ({ type: 'crystal' as const, colour: METAL, corners: [-2.6, 0.34].flatMap((t) => [C0.at3(porchAt + d * 2.5, t, 3.18), C0.at3(porchAt + d * 2.5, t, 3.32), C0.at3(porchAt, t, 4.78), C0.at3(porchAt, t, 4.95)]) })),
    ...[-1.7, -1.35, 1.35, 1.7].map((d) => { const c = uv(roofEnd - 0.1, porchAt + d); return loft(circle(c, 0.13, 6), 0, circle(c, 0.12, 6), 3.35, CREAM); }),
    Q.solid(archOutline(porchAt, 0, 2.2, 1.8, 1.1, 6), -0.05, 0.12, VOID), ...nearOnly(ringStones(Q, porchAt, 2.2, 1.8, BUFF, { deep: 0.3, out: 0.26 })),
  ];
};
const northWestEnd = (): RoofPart[] => {
  const cu = -25.2, cv = -29.45, faces: [Face, number][] = [[S(-27.3), cu], [N(-31.6), cu], [E(-23.3), cv], [W(-27.1), cv]], g = E(-23.3);
  return [
    ...gable('u', -43.1, -41.7, -23.3, -27.1, 8.6, 5.6, { bands: null, wall: BRICK }), { type: 'gableRoof', outline: plan(-48.6, -41.7, -43.1, -28.4), height: 1.6, shape: 'hipped', overhang: 0.3, colour: SLATE, y: 7.4 },
    ...faces.flatMap(([F, c]) => [
      bar(F, c - 2, c + 2, 0, 5, 0.06, DARK, -0.05), string(F, c - 2, c + 2, 12.85, DARK, 0.35, 0.28), ...[-0.65, 0.65].flatMap((d) => [F.solid(archOutline(c + d, 13.4, 0.8, 14.7, 0.4, 4), -0.05, 0.1, VOID), ...nearOnly(ringStones(F, c + d, 0.8, 14.7, BUFF, { deep: 0.18, out: 0.22, k: 4 }))]),
      bar(F, c - 2.05, c + 2.05, 15.6, 16, 0.25, BUFF), ...rose2(F, c, 10.9),
    ]),
    loft(plan(-27.5, -32, -22.9, -26.9), 16, plan(-26.4, -30, -24, -28.9), 20.6, SLATE),
    ...each(g, [-39.6, -36.6, -33.6], 2, 1.1, 3.4, { stone: DARK, hood: BRICK }), ...each(g, [-38.2, -35.2], 7.4, 1, 2.2, { stone: DARK, hood: BRICK }),
    ...each(N(-41.7), spread(-41, -25.5, 6), 1.6, 1.1, 2.4), ...each(N(-41.7), spread(-41, -25.5, 6), 5.3, 1, 2.1), ...each(S(-27.1), [-41.5], 4.8, 1, 2), ...each(S(-28.4), [-47, -44.6], 4.2, 1, 2), ...each(S(-28.4), [-47, -44.6], 1.2, 1, 2),
    { type: 'wingRoof', outline: [[-78.1, -28.6], [-61, -33.5], [-57.3, -17], [-75.2, -12.2]], shape: 'hipped', height: 3.8, y: 5.2, colour: SLATE }, ...houseWindows(),
  ];
};
function rose2(F: Face, s: number, y: number): RoofPart[] {
  const at = (q: number, e: number): [number, number] => [s + e * Math.cos(q), y + e * Math.sin(q)];
  return [F.solid(range(12).map((i) => at((i * Math.PI) / 6, 0.8)), -0.05, 0.1, '#d9d6cc'), ...nearOnly(range(12).map((i) => F.solid([at((i * Math.PI) / 6, 0.76), at(((i + 1) * Math.PI) / 6, 0.76), at(((i + 1) * Math.PI) / 6, 1.02), at((i * Math.PI) / 6, 1.02)], -0.05, 0.24, BUFF)))];
}
function houseWindows(): RoofPart[] {
  const c: LocalXZ = [-67, -22], walls: [LocalXZ, LocalXZ][] = [[[-78.1, -28.6], [-60.1, -33.8]], [[-75.2, -12.2], [-56.3, -17.2]], [[-78.3, -24], [-75.2, -12.2]]];
  return walls.flatMap(([a, b]) => { const F = face(a, b, c), n = Math.round(F.length / 3.6); return range(n).flatMap((i) => { const s = ((i + 0.5) * F.length) / n; return [squareWindow(F, s, 0.9, 1, 1.5, 1, 2, SASH, GLASS), squareWindow(F, s, 3.3, 1, 1.3, 1, 2, SASH, GLASS)]; }); });
}

const quadSouth = (): RoofPart[] => {
  const ARCH: Head = { stone: BRICK, hood: BUFF, jamb: 0.2 }, w = N(27.9), e = N(26.9), G = N(21.8), c = 11.2;
  const side = (F: Face, a: number, b: number, up: number[], mid: number[], low: number[]): RoofPart[] => [
    ...nearOnly([bar(F, a, b, 0, 1.3, 0.14, DARK), bar(F, a, b, 5.1, 5.32, 0.18, DARK), bar(F, a, b, 9.2, 9.42, 0.2, DARK)]), ...eaves(F, a, b, 14.8, 0.8, BRICK),
    ...each(F, up, 9.9, 1.25, 3, ARCH), ...each(F, mid, 5.9, 0.8, 1.9, ARCH), ...each(F, low, 1.9, 0.9, 2.2, ARCH),
  ];
  const L = N(22.1), p = W(1.4), q = E(5.05), T = N(22.5);
  return [
    ...side(w, -21.3, 0.7, [-19.5, -17.6, -13.6, -11.7, -7.7, -5.8, -2.2, -0.4], [-19, -15.5, -12, -8.5, -5, -1.5], [-18, -11, -4.5]), ...side(e, 17.3, 37.2, spread(19.2, 35.4, 8), spread(19.2, 35.4, 7), spread(22.4, 34.8, 4)),
    ...nearOnly([bar(G, 5.05, 17.3, 0, 1.3, 0.14, DARK), bar(G, 5.05, 17.3, 8.35, 8.6, 0.2, DARK)]), ...rose(G, c, 14.6, 0.95, DARK), ...nearOnly(ringStones(G, c, 2.9, 14.6, BUFF, { deep: 0.3, out: 0.34, k: 8 })),
    ...[-1.45, 1.45].flatMap((d) => shaft(G, c + d, 12.9, 14.6, 0.13, 0.3, BUFF)), ...nearOnly([bar(G, c - 1.8, c + 1.8, 12.6, 12.9, 0.3, DARK)]),
    ...each(G, [c - 2.1, c, c + 2.1], 9, 0.85, 2.2, { stone: BUFF, shafts: true }), G.solid(archOutline(c - 0.2, 2.6, 3.1, 5.2, 1.55, 8), -0.05, 0.08, BUFF), ...each(G, [c - 0.95, c + 0.55], 2.8, 0.85, 2.6, { hood: null, sill: false, jamb: 0.14 }), ...nearOnly(ringStones(G, c - 0.2, 3.1, 5.2, DARK, { deep: 0.28, out: 0.3, k: 8 })),
    ...[-1, 1].map((d) => G.solid([[c + d * 6.35, 14.5], [c + d * 6.35, 14.95], [c, 20], [c, 19.55]], -0.1, 0.4, BUFF)),
    G.solid(archOutline(15.4, 0.6, 2.4, 3.4, 1.2, 8), -0.05, 0.14, BUFF), G.solid(archOutline(15.4, 0.6, 1.2, 2.7, 0.6, 6), 0, 0.24, OAK), ...nearOnly([...ringStones(G, 15.4, 1.9, 3.3, BUFF, { deep: 0.36, out: 0.36, k: 8 }), G.slab(14.2, 16.6, 0, 1.5, 0, 0.3, DARK), G.slab(14.2, 16.6, 0, 1, 0.3, 0.3, DARK)]),
    box(16.1, 21.6, 17.5, 23.4, 14, 17.8, BRICK), loft(plan(15.95, 21.45, 17.65, 23.55), 17.8, [uv(16.8, 22.5)], 19.3, SLATE), box(17.3, 24.2, 19.8, 27, 0, 4, BRICK), hull(SLATE, [17.3, 23.9, 5.4], [17.3, 27, 5.4], [20.1, 23.9, 3.95], [20.1, 27, 3.95], [17.3, 23.9, 3.9], [17.3, 27, 3.9]), ...arched(N(24.2), 18.5, 1.5, 0.6, 1.2, { stone: BUFF }),
    ...each(L, [1.9, 2.9, 3.9], 2.3, 0.6, 1.7, { stone: BUFF, hood: BUFF, jamb: 0.14, sill: false }), ...nearOnly(([[T, 1.36, 5.05], [p, 22.46, 27.9], [q, 22.46, 27.9]] as [Face, number, number][]).flatMap(([F, a, b]) => range(13).map((i) => bar(F, a, b, 5.6 + i * 0.84, 5.66 + i * 0.84, 0.13, '#4a3747')))),
    ...nearOnly([...range(7).map((i) => bar(T, 1.7 + i * 0.5, 1.74 + i * 0.5, 5.3, 16.4, 0.11, '#4a3747')), ...range(10).map((i) => bar(p, 22.9 + i * 0.5, 22.94 + i * 0.5, 5.3, 16.4, 0.11, '#4a3747'))]), hull(METAL, [0.5, 21.9, 5.2], [5.05, 21.9, 5.2], [0.5, 27.9, 5.2], [5.05, 27.9, 5.2], [1.3, 22.4, 5.75], [5.05, 22.4, 5.75], [1.3, 27.9, 5.75], [5.05, 27.9, 5.75]),
    box(1.34, 22.44, 5.11, 27.95, 5.2, 16.5, LIFT), box(1.26, 22.36, 5.16, 27.95, 16.45, 16.7, '#4a3747'),
  ];
};

const eastSide = (): RoofPart[] => {
  const A = E(51.95), R = E(53.8), G = E(54.6), T = E(53.9), Q1 = W(34.5), Q2 = W(34.9), QB: Head = { stone: DARK, hood: BRICK, jamb: 0.22 };
  const faces: [Face, number][] = [[T, -2.15], [W(47), -2.15], [N(-5.5), 50.45], [S(1.2), 50.45]];
  const SE = S(44.7), SEE = E(56.1), TU = uv(TURRET.u, TURRET.v);
  return [
    ...gable('v', 40.8, -33.5, 51.95, -5.9, 12.2, 4.2), ...gable('v', 37.2, -5.9, 53.8, 19.5, 11.2, 3.7), ...gable('u', 37.2, 19.5, 54.6, 26.9, 11.6, 4.4), ...gable('v', 44.05, 26.9, 56.1, 44.7, 11, 3.8),
    hull(COPPER, [44.2, -5.5, 14.4], [46.8, -5.5, 14.4], [44.2, 19, 14.4], [46.8, 19, 14.4], [45.5, -5.5, 15.1], [45.5, 19, 15.1]),
    ...foot(A, -33.5, -11), string(A, -33.5, -5.9, 6.5, DARK), ...eaves(A, -33.5, -5.5, 12.2, 0.7), ...buttress(A, -32.9, 1.2, 9.6, 0.6), ...buttress(A, -23.4, 1.1, 8.6, 0.6),
    ...group(A, [-30.6, -28.2, -25.8], 7.2, 1.4, 3.5), ...group(A, [-30.6, -28.2, -25.8], 2.1, 1.4, 3.1), ...each(A, [-20.6, -16.8, -13], 7.2, 1.15, 2.9, { shafts: true }), ...each(A, [-20.6, -13], 2.2, 1.1, 2.9, { shafts: true }), ...each(A, [-17.35, -16.25], 2.2, 0.7, 2.6, { jamb: 0.14 }),
    ...nearOnly([-30.6, -25.8, -18.6].map((s) => A.solid([[s - 0.6, 0.35], [s + 0.6, 0.35], [s + 0.4, 0.85], [s - 0.4, 0.85]], 0.1, 0.22, VOID))),
    ...each(N(-33.5), [43.6, 46.4, 49.2], 7.2, 1.1, 2.8), ...each(N(-33.5), [43.6, 46.4, 49.2], 2.2, 1.1, 2.6),
    loft([[51.6, -11.5], [53, -11.5], [54.6, -9.9], [54.6, -7.5], [53, -5.9], [51.6, -5.9]].map(([u, v]) => uv(u!, v!)), 5.4, [uv(51.9, -8.7)], 8.6, SLATE), ...arched(E(54.3), -8.7, 2, 0.9, 2.1), ...nearOnly([bar(E(54.3), -9.8, -7.6, 4.95, 5.4, 0.2, BUFF)]),
    ...faces.flatMap(([F, c]) => [string(F, c - 3.35, c + 3.35, 18.2, DARK), bar(F, c - 2.2, c + 2.2, 19, 21.6, 0.07, BUFF, -0.05), ...[-1.35, 0, 1.35].flatMap((d) => louvred(F, c + d, 19.2, 0.9, 2.8)), ...[-2.03, -0.68, 0.68, 2.03].flatMap((d) => shaft(F, c + d, 19.2, 21.6, 0.1, 0.28, BUFF)), ...eaves(F, c - 3.6, c + 3.6, 23.8, 0.62), ...arched(F, c, 14.3, 0.7, 1.9)]),
    ...arched(T, -2.15, 8.6, 1.1, 2.8, { shafts: true }), ...foot(T, -5.5, 1.2), loft(plan(46.5, -6, 54.4, 1.7), 23.8, plan(47.4, -5.1, 53.5, 0.8), 25, SLATE), loft(plan(47.4, -5.1, 53.5, 0.8), 25, [uv(50.45, -2.15)], 32.2, SLATE), ...finial(50.45, -2.15, 32, 2),
    T.solid([[-4.2, 0], [-0.1, 0], [-0.1, 5.6], [-4.2, 5.6]], -0.05, 0.4, BUFF), bar(T, -4.45, 0.15, 5.5, 5.95, 0.75, DARK), T.solid(archOutline(-2.15, 0.6, 1.7, 2.9, 0.85, 6), 0.3, 0.5, OAK), ...nearOnly([...[0, 1].flatMap((i) => ringStones(T, -2.15, 1.7 + i * 0.7, 2.9, i ? BUFF : '#a99874', { deep: 0.34, out: 0.58 + i * 0.16, k: 8 })), T.slab(-4, -0.3, 0.4, 1.9, 0, 0.3, STONE), T.slab(-4, -0.3, 0.4, 1.3, 0.3, 0.3, STONE)]),
    ...foot(R, 1.2, 19.5), string(R, 1.2, 19.5, 5.6, DARK), ...eaves(R, 1.2, 19.5, 11.2, 0.7), ...group(R, [4.2, 5.9], 6.4, 1.1, 2.7), ...each(R, [9.3, 13.1, 16.9], 6.4, 1.15, 2.7, { shafts: true }), ...each(R, [4.2, 5.9, 9.3, 13.1, 16.9], 2, 1, 2.4),
    ...stack(53.3, 2.3, 1.3, 1.7, 10.5, 17, STONE, DARK), ...foot(G, 19.5, 26.9), string(G, 19.5, 26.9, 5.6, DARK), ...group(G, [21.5, 23.2, 24.9], 7.2, 1, 3), ...group(G, [22.2, 24.2], 2, 1.1, 2.5), G.solid([[19.1, 11.35], [19.1, 11.75], [23.2, 16.35], [23.2, 15.9]], -0.1, 0.36, BUFF), G.solid([[27.3, 11.35], [27.3, 11.75], [23.2, 16.35], [23.2, 15.9]], -0.1, 0.36, BUFF),
    ...range(8).flatMap((i) => {
      const q = (i * 45 * Math.PI) / 180, e = TURRET.r * Math.cos(Math.PI / 8), m: [number, number] = [TURRET.u + e * Math.cos(q), TURRET.v + e * Math.sin(q)];
      const F = face(uv(m[0], m[1]), uv(m[0] - Math.sin(q), m[1] + Math.cos(q)), TU), out = i <= 2 || i === 7;
      return [...eaves(F, -1.4, 1.4, 16, 0.6), string(F, -1.35, 1.35, 13, DARK), ...[-0.72, 0, 0.72].flatMap((d) => roundWindow(F, d, 13.5, 0.5, 1.4, BUFF, GLASS, { out: 0.14, k: 4, rail: false })), ...(out ? [...arched(F, 0, 8.6, 0.75, 1.5), ...foot(F, -1.35, 1.35), string(F, -1.35, 1.35, 5.6, DARK)] : []), ...(i === 0 ? [F.solid(archOutline(0, 0.2, 1.2, 2.2, 0.6, 6), -0.05, 0.14, OAK), ...nearOnly(ringStones(F, 0, 1.2, 2.2, BUFF, { deep: 0.28, out: 0.28 }))] : [])];
    }),
    loft(circle(TU, 4.35, 8, Math.PI / 8 - 0.297), 16, circle(TU, 3.4, 8, Math.PI / 8 - 0.297), 17.3, SLATE), loft(circle(TU, 3.4, 8, Math.PI / 8 - 0.297), 17.3, [TU], 23.4, SLATE), ...finial(TURRET.u, TURRET.v, 23.2, 2),
    ...foot(SE, 44.05, 56.1), string(SE, 44.05, 56.1, 6.6, DARK), ...arched(SE, 50.1, 7.6, 1.8, 4.2, { shafts: true, k: 6 }), ...each(SE, [46.6, 53.6], 7.6, 1, 2.4), ...[46.8, 50.1, 53.4].flatMap((s) => pair(SE, s, 1.9, 1.8, 2.7)), SE.solid([[43.6, 10.75], [43.6, 11.15], [50.08, 15.2], [50.08, 14.75]], -0.1, 0.36, BUFF), SE.solid([[56.55, 10.75], [56.55, 11.15], [50.08, 15.2], [50.08, 14.75]], -0.1, 0.36, BUFF),
    ...foot(SEE, 34.5, 44.7), string(SEE, 34.5, 44.7, 5.6, DARK), ...eaves(SEE, 34.5, 44.7, 11, 0.7), ...each(SEE, [36.6, 39.6, 42.6], 6.5, 1.15, 2.6, { shafts: true }), ...each(SEE, [36.6, 39.6, 42.6], 2, 1.05, 2.4),
    ...gable('u', 34.5, -20.6, 46.2, -13.4, 12.4, 3.6, { wall: BRICK, bands: null }), ...gable('u', 35.5, -5.9, 43, 0.2, 11.2, 3, { wall: BRICK, bands: null }), ...gable('u', 34.9, 3.8, 45, 14.2, 11.2, 3.7, { wall: BRICK, bands: null }), ...stack(36.6, -20.9, 1.2, 1.6, 12, 17.2, BRICK, '#a9936a'), ...stack(44.8, -2.6, 1, 1.2, 13.4, 16.8, BRICK, '#a9936a'), ...stack(44.4, 18, 1, 2, 13, 17, BRICK, '#a9936a'),
    ...[[Q1, spread(-17.6, -7.4, 5), 12.4], [Q2, [5.4, 7.7, 10.3, 12.6], 11.2], [W(37.2), [16, 18.4, 21, 23.6], 11.2], [W(35.5), [-4.2, -1.8, 0.6], 11.2]].flatMap(([F, l]) => [...each(F as Face, l as number[], 7.3, 1.1, 2.7, QB), ...each(F as Face, l as number[], 2.2, 1, 2.7, QB)]),
    ...nearOnly(([[Q1, -19.4, -5.9], [Q2, 3.8, 14.2], [W(37.2), 14.2, 26.9]] as [Face, number, number][]).flatMap(([F, a, b]) => [bar(F, a, b, 0, 1.3, 0.14, DARK), bar(F, a, b, 6.2, 6.42, 0.18, DARK)])),
  ];
};

const laidlaw = (): RoofPart[] => {
  const Q = S(-19.4), B = N(-41.6), at = range(15).map((i) => -17.3 + i * 3.5), TRIM = '#b9aa86';
  const back = range(15).map((i) => -17 + i * 3.3), e = W(-19.4);
  return [
    ...at.flatMap((s) => [
      Q.solid(archOutline(s, 0.1, 2.4, 3.4, 1.2, 8), -0.05, 0.12, '#443d31'), ...nearOnly([...ringStones(Q, s, 2.4, 3.4, TRIM, { deep: 0.38, out: 0.3, k: 8 }), ...[-1, 1].map((d) => bar(Q, s + d * 1.4 - 0.2, s + d * 1.4 + 0.2, 0, 3.4, 0.3, TRIM))]),
      ...[5.9, 9.4].flatMap((y) => [squareWindow(Q, s, y, 1.1, 1.75, 1, 1, '#d8ccaa', GLASS, { out: 0.12, bar: 0.1 }), ...nearOnly([bar(Q, s - 0.85, s - 0.55, y - 0.1, y + 1.6, 0.2, TRIM), bar(Q, s + 0.55, s + 0.85, y - 0.1, y + 1.6, 0.2, TRIM), Q.solid([[s - 0.85, y + 1.55], [s + 0.85, y + 1.55], [s + 0.5, y + 2.05], [s - 0.5, y + 2.05]], -0.05, 0.22, TRIM), bar(Q, s - 0.9, s + 0.9, y - 0.3, y - 0.08, 0.26, TRIM)])]),
    ]),
    bar(Q, -19.8, 34.5, 12.45, 13.6, 0.4, TRIM, -0.2), ...corbels(Q, -19.2, 34.3, 11.95, 0.5, 0.26, 0.34, 0.9, TRIM), box(-19.8, -30, -19.3, -19.2, 12.5, 13.6, TRIM), box(-19.4, -19.5, 34.5, -19.1, 13.55, 13.72, IRON),
    { type: 'gableRoof', outline: plan(-19.4, -41.6, 31.5, -30), height: 5.1, ridge: 'long', overhang: 0.4, gable: LAIDLAW, colour: SLATE, y: 11.85 }, box(31.4, -41.7, 39, -30.9, 10.75, 11.2, TRIM),
    ...each(B, back, 6.6, 1.5, 3.6, { stone: TRIM, hood: null }), ...back.flatMap((s) => [squareWindow(B, s, 2.7, 1, 1.2, 1, 1, '#d8ccaa', GLASS), squareWindow(B, s, 0.3, 0.9, 0.5, 1, 1, '#d8ccaa', GLASS)]), bar(B, -19.4, 31.5, 11.3, 11.8, 0.22, TRIM), bar(B, -19.4, 38.9, 5.4, 5.65, 0.16, TRIM),
    ...each(e, [-38.5, -35.5, -32.5], 6.6, 1.1, 2.8, { stone: TRIM, hood: null }), ...each(E(38.9), [-39, -36.2, -33.4], 5, 1.1, 2.6, { stone: TRIM, hood: null }),
    box(-17, -30, -7.5, -27.2, 13, 15.2, '#a9a699'), box(3, -30, 9.4, -25.6, 13, 15, '#8d9092'), box(20, -30, 30, -27, 13, 14.6, '#a9a699'), ...nearOnly([box(-5.2, -29.4, -3.4, -26.4, 13, 14.4, '#b4b6b6'), box(0, -29.4, 1.6, -26.8, 13, 14.4, '#b4b6b6')]),
  ];
};

export default {
  osm: 'w8032167',
  name: 'University College',
  style: 'blank', wall: STONE, roof: SLATE, trim: BUFF, glass: GLASS,
  surface: 'rough-stone', mortar: '#9d9482',
  wallColours: [
    { parts: [inside('laidlawNorth'), inside('laidlawQuad'), inside('laidlawEast')], colour: LAIDLAW }, { parts: [inside('clockTower')], colour: BRICK },
    { walls: [uv(-26.2, -5), uv(-10, 27.9), uv(28, 26.9), uv(5.05, 21.9), uv(11, 21.8), uv(17.3, 24), uv(37.2, 17), uv(37.2, 23), uv(34.9, 9), uv(36, 14.2), uv(35.2, 3.8), uv(35.5, -2), uv(34.5, -12), uv(-24.6, 22.8), uv(-23.3, -37), uv(0.7, 25), uv(2.9, 22.1), uv(1.05, 27.9), uv(5.05, 22.3)], colour: BRICK },
    { parts: [inside('lift')], colour: LIFT },
    { walls: [uv(-30, -41.7), uv(-43.1, -35)], colour: STONE },
  ],
  roofParts: [
    ...westFront(), ...eastFront(), ...bay(43.65, 0.7, 5.75), ...bay(44.6, 20.1, 15.25), ...tower(), ...portal(), ...frontRoofs(),
    ...southWest(), ...chapterHouse(), ...westRange(), ...northWestEnd(), ...quadSouth(), ...eastSide(), ...laidlaw(),
    { type: 'gableRoof', outline: plan(-35.5, 17.6, -24.6, 32.8), height: 3.4, ridge: 'long', overhang: 0.4, gable: STONE, colour: SLATE, y: 9.4 },
    ...each(E(-24.6), [20, 23, 26], 5.6, 1.05, 2.1, { stone: DARK, hood: BRICK }), ...each(E(-24.6), [20, 23, 26], 1.6, 1.05, 2.2, { stone: DARK, hood: BRICK }), ...each(W(-35.5), [20, 23, 26], 5.4, 1.05, 2.1), ...each(W(-35.5), [20, 23, 26], 1.6, 1.05, 2.2),
  ],
} satisfies BuildingProfile;
