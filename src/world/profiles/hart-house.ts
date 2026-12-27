import type { BuildingProfile, LocalXZ, RoofPart } from '../appearance/profile.ts';
import type { CrystalPoint } from '../appearance/parts/crystal.ts';
import { GAP, GLYPHS, SPACE, lettering, textWidth } from './kit/lettering.ts';
import { nearOnly } from './kit/near-only.ts';
import { circle, face, loft, squareWindow, type Face } from './kit/stonework.ts';
import { BAY, EAST_BAY, FRONT, HALL, LANDING, LOGGIA, NORTH, octagon, ORIELS, QUAD, rect, STACKS, STEPS, TURRETS, uv, WEST, WEST_ENTRY, type Rubble } from './kit/hart-house-plan.ts';


const STONE = '#827a6c';
const LIME = '#b8ad95';
const WEATHER = '#938b7b';
const BUFF = '#ae966c';
const SLATE = '#5d6867';
const METAL = '#99a1a1';
const COPPER = '#69a58e';
const GLASS = '#2e353a', OAK = '#4c3322', IRON = '#1d2023', VOID = '#17181a', LEAD = '#4a4e4f';
const GRANITE = '#8d8b85';
const BLUE = '#2b6cab';
const RED = '#b4402e';
const WHITE = '#e9e7e0', AWNING = '#16171a', SHED = '#b6af9f';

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
const string = (F: Face, s0: number, s1: number, y: number, h = 0.2, out = 0.16): RoofPart[] => nearOnly([bar(F, s0, s1, y, y + h, out, WEATHER)]);
const coping = (F: Face, s0: number, s1: number, y: number, t0 = -0.45): RoofPart[] => [bar(F, s0, s1, y - 0.04, y + 0.16, 0.12, WEATHER, t0)];

export const RUBBLE: Rubble[] = [];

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
const quoins = (F: Face, s: number, w: number, y0: number, y1: number, out = 0.07, colour = LIME): RoofPart[] => {
  const n = Math.max(2, Math.round((y1 - y0) / 0.48)), h = (y1 - y0) / n;
  return range(n).flatMap((i) => [-1, 1].map((d) => { const a = s + d * (w / 2 - 0.02), b = s + d * (w / 2 + (i % 2 ? 0.1 : 0.26)); return bar(F, Math.min(a, b), Math.max(a, b), y0 + i * h, y0 + (i + 1) * h - 0.02, out, colour); }));
};
const lights = (F: Face, s: number, y: number, w: number, h: number, n: number, o: { arched?: boolean; hood?: boolean; transom?: boolean } = {}): RoofPart[] => {
  const { arched = true, hood = true, transom = h > 1.8 } = o, lw = w / n, mid = y + h * 0.55;
  return [
    squareWindow(F, s, y, w, h, n, transom ? 2 : 1, LIME, GLASS, { out: 0.07, bar: 0.09 }),
    ...nearOnly([
      bar(F, s - w / 2 - 0.2, s + w / 2 + 0.2, y + h, y + h + 0.24, 0.1, LIME), bar(F, s - w / 2 - 0.16, s + w / 2 + 0.16, y - 0.18, y, 0.18, WEATHER),
      ...quoins(F, s, w, y, y + h, 0.1),
      ...range(n - 1).map((i) => { const m = s - w / 2 + (i + 1) * lw; return bar(F, m - 0.055, m + 0.055, y, y + h, 0.16, LIME); }),
      ...(transom ? [bar(F, s - w / 2, s + w / 2, mid - 0.055, mid + 0.055, 0.16, LIME)] : []),
      ...(arched ? range(n).flatMap((i) => ring(F, s - w / 2 + (i + 0.5) * lw, lw - 0.16, y + h - lw * 0.42 - 0.08, lw * 0.34, 0.07, 0, 0.15, LIME, 2)) : []),
      ...(hood ? [bar(F, s - w / 2 - 0.3, s + w / 2 + 0.3, y + h + 0.24, y + h + 0.38, 0.22, WEATHER), ...[-1, 1].map((d) => bar(F, s + d * (w / 2 + 0.26) - 0.07, s + d * (w / 2 + 0.26) + 0.07, y + h - 0.12, y + h + 0.26, 0.2, WEATHER))] : []),
    ]),
  ];
};
const pointed = (F: Face, s: number, y: number, w: number, h: number, n: number, o: { rise?: number; hood?: boolean; transoms?: readonly number[] } = {}): RoofPart[] => {
  const { rise = w * 0.55, hood = true, transoms = [] } = o, spring = y + h - rise, W2 = w + 0.5, lw = w / n;
  const top = (c: number): number => spring + rises(c - s, w, rise);
  const mull = (m: number, y0: number, wide = 0.1): RoofPart => bar(F, m - wide / 2, m + wide / 2, y0, top(m) - 0.02, 0.2, LIME);
  const light = (c: number, y1: number): RoofPart[] => ring(F, c, lw - 0.14, y1, lw * 0.4, 0.07, 0, 0.19, LIME, 2);
  return [
    { ...F.solid(gothic(s, y, w, spring, rise), -0.05, 0.07, LIME), glass: GLASS, bands: [{ from: F.at3(s, 0.07, y + 0.04), to: F.at3(s, 0.07, y + h), width: w - 0.1 }] },
    ...nearOnly([
      F.solid(gothic(s, y - 0.1, W2, spring, rise + 0.25), -0.05, 0.035, LIME), ...quoins(F, s, W2, y - 0.1, spring, 0.07),
      ...ring(F, s, w - 0.04, spring, rise, 0.15, 0, 0.26, LIME), ...[-1, 1].map((d) => bar(F, s + d * (w / 2 + 0.04) - 0.08, s + d * (w / 2 + 0.04) + 0.08, y, spring, 0.26, LIME)),
      ...(hood ? ring(F, s, W2 - 0.04, spring, rise + 0.22, 0.16, -0.05, 0.3, WEATHER) : []), bar(F, s - W2 / 2, s + W2 / 2, y - 0.28, y - 0.02, 0.24, WEATHER),
      ...range(n - 1).map((i) => mull(s - w / 2 + (i + 1) * lw, y, 0.11)),
      ...range(n).flatMap((i) => {
        const c = s - w / 2 + (i + 0.5) * lw, y1 = Math.min(spring - lw * 0.1, top(c) - lw * 0.7);
        return [...light(c, y1), ...(top(c) - y1 > lw * 0.9 ? [mull(c, y1 + lw * 0.42, 0.07)] : []), ...transoms.flatMap((t) => [bar(F, c - lw / 2, c + lw / 2, t - 0.07, t + 0.07, 0.2, LIME), ...light(c, t - lw * 0.55)])];
      }),
      ...range(Math.max(1, Math.floor((spring - y) / 0.9))).map((i) => bar(F, s - w / 2, s + w / 2, y + 0.75 + i * 0.9, y + 0.78 + i * 0.9, 0.12, LEAD)),
    ]),
  ];
};
const door = (F: Face, s: number, y: number, w: number, h: number, o: { rise?: number; glazed?: boolean; colour?: string; deep?: number } = {}): RoofPart[] => {
  const { rise = w * 0.42, glazed = false, colour = OAK, deep = 0.3 } = o, spring = y + h - rise;
  return [
    { ...F.solid(gothic(s, y, w, spring, rise), -0.05, 0.08, colour), ...(glazed ? { glass: GLASS, bands: [-1, 1].map((d) => ({ from: F.at3(s + d * w * 0.23, 0.08, y + 0.25), to: F.at3(s + d * w * 0.23, 0.08, spring), width: w * 0.34 })) } : {}) },
    ...nearOnly([
      ...ring(F, s, w, spring, rise, 0.16, -0.05, 0.16, LIME), ...ring(F, s, w + 0.32, spring, rise + 0.16, 0.14, -0.05, deep, WEATHER),
      ...[-1, 1].flatMap((d) => [bar(F, s + d * (w / 2 + 0.08) - 0.08, s + d * (w / 2 + 0.08) + 0.08, y, spring, 0.16, LIME), bar(F, s + d * (w / 2 + 0.23) - 0.07, s + d * (w / 2 + 0.23) + 0.07, y, spring, deep, WEATHER)]),
      bar(F, s - 0.02, s + 0.02, y, y + h - 0.15, 0.12, IRON), ...[-1, 1].map((d) => bar(F, s + d * 0.15 - 0.04, s + d * 0.15 + 0.04, y + 1.1, y + 1.2, 0.14, IRON)),
    ]),
  ];
};
const arcade = (F: Face, s: number, y: number, w: number, h: number): RoofPart[] => {
  const rise = w * 0.45, spring = y + h - rise;
  return [F.solid(gothic(s, y, w, spring, rise), -0.05, 0.02, VOID), ...nearOnly([...ring(F, s, w, spring, rise, 0.28, -0.05, 0.22, LIME), ...[-1, 1].map((d) => bar(F, s + d * (w / 2 + 0.14) - 0.14, s + d * (w / 2 + 0.14) + 0.14, y, spring, 0.22, LIME))])];
};
const gargoyle = (F: Face, s: number, y: number): RoofPart[] => nearOnly([bar(F, s - 0.16, s + 0.16, y, y + 0.3, 0.3, WEATHER), bar(F, s - 0.1, s + 0.1, y - 0.14, y + 0.02, 0.24, LIME)]);
const heads = (F: Face, s0: number, s1: number, y: number, gap = 2.3): RoofPart[] => { const n = Math.max(1, Math.round((s1 - s0) / gap)); return range(n).flatMap((i) => gargoyle(F, s0 + ((i + 0.5) * (s1 - s0)) / n, y)); };
const teeth = (F: Face, s0: number, s1: number, y: number, o: { h?: number; w?: number; gap?: number; thick?: number; colour?: string } = {}): RoofPart[] => {
  const { h = 0.5, w = 0.8, gap = 1.45, thick = 0.4, colour = STONE } = o, n = Math.max(1, Math.round((s1 - s0) / gap));
  return [
    bar(F, s0, s1, y - 0.06, y + 0.08, 0.1, WEATHER, -thick - 0.04),
    ...nearOnly(range(n).flatMap((i) => { const c = s0 + ((i + 0.5) * (s1 - s0)) / n; return [bar(F, c - w / 2, c + w / 2, y + 0.06, y + h, 0.02, colour, -thick), bar(F, c - w / 2 - 0.06, c + w / 2 + 0.06, y + h - 0.02, y + h + 0.14, 0.1, WEATHER, -thick - 0.06)]; })),
  ];
};
const setOff = (F: Face, s: number, w: number, y: number, t0: number, t1: number, rise = 0.45): RoofPart => ({ type: 'crystal', colour: WEATHER, corners: [s - w / 2 - 0.04, s + w / 2 + 0.04].flatMap((q) => [F.at3(q, t1 + 0.05, y - 0.06), F.at3(q, t1 + 0.05, y + 0.02), F.at3(q, t0 - 0.05, y - 0.06), F.at3(q, t0 - 0.05, y + rise)]) });
const buttress = (F: Face, s: number, w: number, stages: readonly (readonly [y: number, out: number])[]): RoofPart[] => stages.flatMap(([y, out], i) => {
  const foot = i ? stages[i - 1]![0] - 0.05 : 0;
  return [bar(F, s - w / 2, s + w / 2, foot, y, out, STONE), ...nearOnly([setOff(F, s, w, y, stages[i + 1]?.[1] ?? 0, out)])];
});
const corner = (F: Face, s: number, d: number, y0: number, y1: number, out = 0.06): RoofPart[] => {
  const n = Math.max(2, Math.round((y1 - y0) / 0.55)), h = (y1 - y0) / n;
  return nearOnly(range(n).map((i) => { const e = s + d * (i % 2 ? 0.34 : 0.62); return bar(F, Math.min(s, e), Math.max(s, e), y0 + i * h, y0 + (i + 1) * h - 0.02, out, LIME); }));
};
const TONES = ['#736c60', '#908877', '#7b7467', '#9a917f', '#6b655a'];
const speckle = (F: Face, s: number, y: number, w: number, rise: number, t: number): RoofPart[] => nearOnly(range(Math.max(0, Math.floor((rise - 0.5) / 0.4))).flatMap((i) => {
  const y0 = y + 0.12 + i * 0.4, half = (w / 2) * (1 - (y0 + 0.6 - y) / rise), n = Math.max(0, Math.floor((2 * half) / 0.8));
  return range(n).map((k) => { const mix = Math.abs(Math.sin(i * 41.3 + k * 17.9 + s) * 9631.7) % 1, c = s - half + ((k + 0.1 + 0.4 * mix) * 2 * half) / n; return bar(F, c, c + 0.3 + 0.26 * mix, y0, y0 + 0.28, t + 0.012, TONES[Math.floor(mix * 97) % TONES.length]!, t - 0.02); });
}));
const gableFront = (F: Face, s: number, y: number, w: number, rise: number, o: { t0?: number; t1?: number } = {}): RoofPart[] => {
  const { t0 = -0.45, t1 = 0.02 } = o, apex = y + rise;
  return [
    F.solid([[s - w / 2, y - 0.05], [s + w / 2, y - 0.05], [s, apex]], t0, t1, STONE),
    ...[-1, 1].map((d) => F.solid([[s + d * (w / 2 + 0.14), y - 0.08], [s + d * (w / 2 + 0.14), y + 0.2], [s, apex + 0.26], [s, apex - 0.04]], t0 - 0.05, t1 + 0.1, WEATHER)),
    ...nearOnly([-1, 1].map((d) => bar(F, s + d * (w / 2 + 0.14) - 0.2, s + d * (w / 2 + 0.14) + 0.2, y - 0.2, y + 0.2, t1 + 0.15, WEATHER, t0))),
    ...speckle(F, s, y, w, rise, t1),
  ];
};
const crossGable = (F: Face, s: number, y: number, w: number, rise: number, back: number): RoofPart[] => [
  ...gableFront(F, s, y, w, rise),
  { type: 'crystal', colour: SLATE, corners: [F.at3(s - w / 2, -0.3, y - 0.05), F.at3(s + w / 2, -0.3, y - 0.05), F.at3(s, -0.3, y + rise - 0.08), F.at3(s - w / 2, -back, y - 0.05), F.at3(s + w / 2, -back, y - 0.05), F.at3(s, -back, y + rise - 0.08)] },
];
const dormer = (F: Face, s: number, y: number, back: number, w = 1.2): RoofPart[] => {
  const c = (e: number, h: number, t: number): CrystalPoint[] => [F.at3(s - w / 2 - e, t, h), F.at3(s + w / 2 + e, t, h)];
  return [
    { type: 'crystal', colour: SLATE, corners: [...c(0, y - 0.2, -back - 0.05), ...c(0, y + 1, -back - 0.05), ...c(0, y + 1, -back - 1.4), ...c(0, y + 0.85, -back - 1.4)] },
    { ...F.solid([[s - w / 2, y], [s + w / 2, y], [s + w / 2, y + 0.92], [s - w / 2, y + 0.92]], -back - 0.25, -back, WHITE), glass: GLASS, bands: [-1, 1].map((d) => ({ from: F.at3(s + d * (w / 4), -back, y + 0.1), to: F.at3(s + d * (w / 4), -back, y + 0.82), width: w / 2 - 0.14 })) },
    { type: 'crystal', colour: METAL, corners: [...c(0.12, y + 0.94, -back + 0.12), ...c(0.12, y + 1.06, -back + 0.12), ...c(0.12, y + 1.06, -back - 1.6), ...c(0, y + 1.2, -back - 1.6)] },
  ];
};
const finial = ([x, z]: LocalXZ, y: number, h: number, r = 0.15, colour = WEATHER): RoofPart[] => [
  loft(circle([x, z], r, 6), y, circle([x, z], r * 0.65, 6), y + h * 0.68, colour),
  ...nearOnly([loft(circle([x, z], r * 0.65, 6), y + h * 0.66, circle([x, z], r * 1.6, 6), y + h * 0.82, colour), loft(circle([x, z], r * 1.6, 6), y + h * 0.82, [[x, z]], y + h, colour)]),
];
const upright = (F: Face, s: number, y: number, size: number, text: string, colour: string, t: number): RoofPart[] => {
  const parts: RoofPart[] = [], half = 0.09 * size;
  let q = y;
  for (const c of text) {
    const glyph = GLYPHS[c];
    if (!glyph) { q += SPACE * size; continue; }
    for (const [u0, v0, u1, v1] of glyph.strokes) {
      const a: [number, number] = [s + size / 2 - v0 * size, q + u0 * size], b: [number, number] = [s + size / 2 - v1 * size, q + u1 * size];
      const l = Math.hypot(b[0] - a[0], b[1] - a[1]), ds = (-(b[1] - a[1]) / l) * half, dy = ((b[0] - a[0]) / l) * half;
      parts.push(F.solid([[a[0] + ds, a[1] + dy], [b[0] + ds, b[1] + dy], [b[0] - ds, b[1] - dy], [a[0] - ds, a[1] - dy]], t, t + 0.05, colour));
    }
    q += (glyph.w + GAP) * size;
  }
  return nearOnly(parts);
};
const sign = (F: Face, s: number, y: number, size: number, text: string, colour: string, t: number): RoofPart[] => nearOnly(lettering(F, s - textWidth(text, size) / 2, y, size, text, colour, { bold: 0.18, t, deep: 0.05 }));

const steps = (): RoofPart[] => Object.values(STEPS).flat().map(([u0, v0, u1, v1, top]): RoofPart => box(u0, v0, u1, v1, 0, top, GRANITE));
const rail = (a: UV3, b: UV3): RoofPart[] => {
  const q = ([u, v, y]: UV3, d: number, h: number): CrystalPoint => { const du = b[0] - a[0], dv = b[1] - a[1], l = Math.hypot(du, dv) || 1; return p3([u - (dv / l) * d, v + (du / l) * d, y + h]); };
  return nearOnly([
    { type: 'crystal', colour: IRON, corners: [a, b].flatMap((p) => [q(p, -0.03, 0.9), q(p, 0.03, 0.9), q(p, -0.03, 0.97), q(p, 0.03, 0.97)]) },
    ...[a, b].map(([u, v, y]): RoofPart => box(u - 0.03, v - 0.03, u + 0.03, v + 0.03, y, y + 0.93, IRON)),
  ]);
};
const lamp = (u: number, v: number, y: number): RoofPart[] => {
  const F = S(v + 0.19);
  return [
    box(u - 0.06, v - 0.06, u + 0.06, v + 0.06, y, y + 2.6, IRON),
    { ...F.solid([[u - 0.14, y + 2.6], [u + 0.14, y + 2.6], [u + 0.2, y + 3.15], [u - 0.2, y + 3.15]], -0.38, 0, IRON), glass: '#d8c49a', bands: [{ from: F.at3(u, 0, y + 2.66), to: F.at3(u, 0, y + 3.1), width: 0.26 }] },
    ...nearOnly([box(u - 0.14, v - 0.14, u + 0.14, v + 0.14, y, y + 0.3, IRON), hull(IRON, [u - 0.24, v - 0.24, y + 3.15], [u + 0.24, v - 0.24, y + 3.15], [u + 0.24, v + 0.24, y + 3.15], [u - 0.24, v + 0.24, y + 3.15], [u, v, y + 3.5])]),
  ];
};
const pier = (u0: number, v0: number, u1: number, v1: number, top: number): RoofPart[] => [
  box(u0, v0, u1, v1, 0, top, LIME),
  hull(WEATHER, [u0 - 0.1, v0 - 0.1, top], [u1 + 0.1, v0 - 0.1, top], [u1 + 0.1, v1 + 0.1, top], [u0 - 0.1, v1 + 0.1, top], [u0 - 0.1, v0 - 0.1, top + 0.14], [u1 + 0.1, v0 - 0.1, top + 0.14], [u1 + 0.1, v1 + 0.1, top + 0.14], [u0 - 0.1, v1 + 0.1, top + 0.14], [(u0 + u1) / 2, (v0 + v1) / 2, top + 0.5]),
];
const slopedWall = (a: UV2, b: UV2, y0: number, y1: number, thick = 0.36): RoofPart[] => {
  const du = b[0] - a[0], dv = b[1] - a[1], l = Math.hypot(du, dv), nu = (-dv / l) * (thick / 2), nv = (du / l) * (thick / 2);
  const at = (p: UV2, k: number, y: number): UV3 => [p[0] + nu * k, p[1] + nv * k, y];
  return [
    hull(STONE, at(a, -1, 0), at(a, 1, 0), at(b, -1, 0), at(b, 1, 0), at(a, -1, y0), at(a, 1, y0), at(b, -1, y1), at(b, 1, y1)),
    ...nearOnly([hull(WEATHER, at(a, -1.3, y0), at(a, 1.3, y0), at(b, -1.3, y1), at(b, 1.3, y1), at(a, -1.3, y0 + 0.12), at(a, 1.3, y0 + 0.12), at(b, -1.3, y1 + 0.12), at(b, 1.3, y1 + 0.12))]),
  ];
};
const stairworks = (): RoofPart[] => [
  ...steps(),
  ...[[-36.55, -35.65], [-30.75, -29.85]].flatMap(([u0, u1]) => pier(u0!, 37.5, u1!, 38.7, 2.3)),
  ...slopedWall([-35.85, 36], [-35.85, 37.5], 3, 1.9), ...slopedWall([-30.55, 36.4], [-30.55, 37.5], 2.9, 1.9),
  ...[-36.1, -30.3].flatMap((u) => lamp(u, 39.15, 0)),
  ...[-35.45, -30.95].flatMap((u) => rail([u, 35.5, LANDING], [u, 38.9, 0])), ...rail([-33.25, 35.5, LANDING], [-33.25, 38.9, 0]),
  ...slopedWall([-29.85, 36.6], [-25, 36.6], 3, 1),
  ...rail([-28.4, 34.55, LANDING], [-25, 34.55, 0]),
  ...slopedWall([-36.55, 36.18], [-48.7, 36.18], 3.05, 0.95),
  ...nearOnly([hull(IRON, [-36.6, 36.15, 3.72], [-36.6, 36.21, 3.72], [-48.7, 36.15, 1.62], [-48.7, 36.21, 1.62], [-36.6, 36.15, 3.8], [-36.6, 36.21, 3.8], [-48.7, 36.15, 1.7], [-48.7, 36.21, 1.7]),
    ...range(8).map((i) => { const u = -37.2 - i * 1.6, y = 3.17 - (-u - 36.55) * 0.173; return box(u - 0.03, 36.15, u + 0.03, 36.21, y, y + 0.62, IRON); })]),
  ...pier(7.3, 34.7, 8.7, 36, 0.9),
  ...[0.95, 3.85].flatMap((v) => [...slopedWall([WEST_ENTRY.u, v], [-61.7, v], 1.75, 0.55, 0.42), ...rail([-55.8, v, 1.0], [-61.6, v, -0.1])]),
];

const DOOR_U = (BAY.u0 + BAY.u1) / 2;
const entrance = (): RoofPart[] => {
  const F = S(BAY.v), c = DOOR_U;
  return [
    ...door(F, c, LANDING, 1.9, 2.85, { rise: 0.9, colour: VOID, deep: 0.34 }),
    { ...bar(F, c - 0.6, c + 0.6, LANDING, LANDING + 1.9, 0.1, OAK), glass: GLASS, bands: [-1, 1].map((d) => ({ from: F.at3(c + d * 0.3, 0.1, LANDING + 0.3), to: F.at3(c + d * 0.3, 0.1, LANDING + 1.75), width: 0.44 })) },
    ...nearOnly([
      ...[-1, 1].map((d) => bar(F, c + d * 1.6 - 0.17, c + d * 1.6 + 0.17, LANDING, 6.15, 0.2, LIME)), bar(F, c - 1.9, c + 1.9, 5.95, 6.22, 0.3, WEATHER),
      ...range(9).filter((i) => i !== 4).map((i) => bar(F, c - 1.42 + i * 0.355 - 0.05, c - 1.42 + i * 0.355 + 0.05, 5.25, 5.95, 0.12, WEATHER)),
      bar(F, c - 0.42, c + 0.42, 5.15, 5.9, 0.2, LIME), bar(F, c - 0.24, c + 0.24, 5.28, 5.76, 0.26, WEATHER),
      ...[-1, 1].flatMap((d) => [1.18, 1.4].map((e) => bar(F, c + d * e - 0.05, c + d * e + 0.05, 3.75, 5.25, 0.12, WEATHER))),
      ...[-1, 1].flatMap((d) => gargoyle(F, c + d * 2.05, 3.5)),
    ]),
    ...pointed(F, c, 6.55, 1.9, 4.15, 3, { rise: 1.15, transoms: [8.35] }),
    ...[-1, 1].flatMap((d) => { const s = c + d * 2.6; return [bar(F, s - 0.54, s + 0.54, 4.05, 8.1, 0.16, BLUE, 0.1), ...upright(F, s, 5.15, 0.35, 'HARTHOUSE', WHITE, 0.17), ...nearOnly([bar(F, s - 0.14, s + 0.14, 4.6, 4.9, 0.18, WHITE, 0.15), bar(F, s - 0.3, s + 0.3, 4.36, 4.46, 0.18, WHITE, 0.15), bar(F, s - 0.22, s + 0.22, 4.2, 4.28, 0.18, WHITE, 0.15), bar(F, s - 0.6, s + 0.6, 8.08, 8.16, 0.24, IRON), bar(F, s - 0.6, s + 0.6, 3.99, 4.07, 0.24, IRON)])]; }),
    ...string(F, BAY.u0, BAY.u1, 11.55, 0.22), ...heads(F, BAY.u0 + 0.4, BAY.u1 - 0.4, 11.45, 2.1),
    F.solid([[c - 2.4, 13], [c + 2.4, 13], [c + 1.9, 13.55], [c, 14.35], [c - 1.9, 13.55]], -0.45, 0.02, STONE),
    ...[[-2.5, 13.02, -1.9, 13.6], [-1.9, 13.6, 0, 14.4], [0, 14.4, 1.9, 13.6], [1.9, 13.6, 2.5, 13.02]].map(([a, b, d, e]) => F.solid([[c + a!, b!], [c + d!, e!], [c + d!, e! + 0.18], [c + a!, b! + 0.18]], -0.5, 0.1, WEATHER)),
    ...coping(F, BAY.u0, c - 2.4, 13), ...coping(F, c + 2.4, BAY.u1, 13),
    ...nearOnly([bar(F, c - 0.36, c + 0.36, 12.45, 13.35, 0.14, LIME), bar(F, c - 0.22, c + 0.22, 12.6, 13.15, 0.2, WEATHER)]),
    ...corner(F, BAY.u0, 1, LANDING, 13), ...corner(F, BAY.u1, -1, 0, 13),
    ...coping(E(BAY.u1), FRONT, BAY.v, 13), ...coping(W(BAY.u0), FRONT, BAY.v, 13),
    ...string(E(BAY.u1), FRONT, BAY.v, 11.55, 0.22), ...heads(E(BAY.u1), FRONT + 0.4, BAY.v - 0.4, 11.45, 1.8),
    ...theatreBoard(),
  ];
};
const theatreBoard = (): RoofPart[] => {
  const F = face(uv(BAY.u1, 40), uv(BAY.u1, 30), uv(BAY.u1 - 5, 35)), c = 40 - 32.35;
  return [bar(F, c - 1.15, c + 1.15, 3.2, 4.85, 0.12, BLUE, 0), ...sign(F, c, 4.35, 0.3, 'HARTHOUSE', WHITE, 0.13), ...sign(F, c, 3.85, 0.26, 'THEATRE', WHITE, 0.13), ...sign(F, c, 3.4, 0.26, 'ENTRANCE', WHITE, 0.13)];
};

const oriel = ([a, b, c, d]: readonly [number, number, number, number]): RoofPart[] => {
  const V = 31.6, inside = uv((a + d) / 2, 25);
  const faces = [
    { F: face(uv(a, FRONT), uv(b, V), inside), s0: 0, s1: Math.hypot(b - a, V - FRONT), n: 1 },
    { F: face(uv(0, V), uv(100, V), uv(0, V - 10)), s0: b, s1: c, n: 3 },
    { F: face(uv(c, V), uv(d, FRONT), inside), s0: 0, s1: Math.hypot(d - c, V - FRONT), n: 1 },
  ];
  return faces.flatMap(({ F, s0, s1, n }) => {
    const m = (s0 + s1) / 2, w = s1 - s0 - (n > 1 ? 0.45 : 0.5), lw = w / n;
    return [
      ...lights(F, m, 3.75, w, 2.65, n, { hood: false }), ...lights(F, m, 8.4, w, 2.75, n, { hood: false }),
      ...nearOnly([
        bar(F, s0, s1, 2.3, 2.52, 0.2, WEATHER), bar(F, s0, s1, 3.3, 3.55, 0.14, LIME),
        bar(F, s0 + 0.08, s1 - 0.08, 6.65, 8.15, 0.05, LIME),
        ...range(n).flatMap((i) => { const x = m - w / 2 + (i + 0.5) * lw; return [bar(F, x - 0.2, x + 0.2, 6.9, 7.45, 0.15, WEATHER), ...ring(F, x, lw - 0.2, 7.65, 0.28, 0.08, 0, 0.13, WEATHER, 2)]; }),
        bar(F, s0, s1, 6.55, 6.7, 0.16, WEATHER), bar(F, s0, s1, 8.1, 8.22, 0.16, WEATHER),
      ]),
      ...string(F, s0, s1, 11.9, 0.22), ...heads(F, s0, s1, 11.8, n > 1 ? 1.3 : 2),
      ...teeth(F, s0, s1, 14.2, { h: 0.32, w: 0.55, gap: 0.95, thick: 0.3 }),
      ...corner(F, s0, 1, 3.5, 11.9, 0.05), ...corner(F, s1, -1, 3.5, 11.9, 0.05),
    ];
  });
};
const longFront = (): RoofPart[] => {
  const F = S(FRONT);
  const walls = [[BAY.u1, ORIELS[0][0]], [ORIELS[0][3], ORIELS[1][0]], [ORIELS[1][3], EAST_BAY.u0]] as const;
  return [
    ...[-26.9, -23.2, -12.3, -8.6, 2.2].flatMap((s) => [...lights(F, s, 3.4, 1.45, 2.85, 2, { arched: false }), ...lights(F, s, 8.35, 1.45, 2.85, 2)]),
    ...lights(F, 6.1, 3.4, 0.7, 2.85, 1, { arched: false }), ...lights(F, 6.1, 8.35, 0.7, 2.85, 1),
    ...[-12.3, -8.6, 2.2].flatMap((s) => lights(F, s, 0.55, 0.9, 0.95, 2, { arched: false, hood: false })),
    ...walls.flatMap(([s0, s1]) => [
      ...string(F, s0, s1, 2.3, 0.22, 0.2), ...string(F, s0, s1, 11.9, 0.22), ...heads(F, s0, s1, 11.8, 2.1),
      ...coping(F, s0, s1, 14.2),
      ...nearOnly(range(Math.floor((s1 - s0) / 3)).map((i) => bar(F, s0 + 1.6 + i * 3 - 0.06, s0 + 1.6 + i * 3 + 0.06, 12.5, 13.6, 0.04, LEAD))),
    ]),
    ...ORIELS.flatMap(oriel),
  ];
};

const THEATRE_U = -23.2;
const theatre = (): RoofPart[] => {
  const F = S(FRONT), H = S(33.3), c = THEATRE_U + 0.3;
  return [
    bar(F, THEATRE_U - 0.72, THEATRE_U + 0.72, 0, 2.45, 0.06, LIME), ...door(F, THEATRE_U, 0, 0.95, 2.15, { rise: 0.08, glazed: true, colour: IRON, deep: 0.12 }),
    bar(F, -22.35, -21.45, 0.1, 2.45, 0.09, RED, -0.05), ...nearOnly([bar(F, -22.4, -21.4, 2.45, 2.55, 0.12, IRON), bar(F, -22.25, -21.55, 1.5, 2.3, 0.11, WHITE)]),
    ...lights(F, -26.9, 1.55, 0.9, 0.7, 2, { arched: false, hood: false }),
    box(-29.65, FRONT, -20.9, 33.35, 2.75, 2.98, AWNING), bar(H, -29.65, -20.9, 2.55, 3.05, 0.02, AWNING, -0.12),
    H.solid([[c - 2, 2.98], [c - 1.7, 3.45], [c - 0.8, 3.82], [c + 0.8, 3.82], [c + 1.7, 3.45], [c + 2, 2.98]], -1.4, 0.04, AWNING),
    ...sign(H, c, 3.3, 0.24, 'HARTHOUSE THEATRE', WHITE, 0.05), ...sign(H, c, 3.05, 0.15, 'FOR YOU', WHITE, 0.05),
    ...[-28.4, -24.8, -21.4, -21].map((u): RoofPart => box(u - 0.045, 33.1, u + 0.045, 33.19, 0, 2.75, '#6d7174')),
  ];
};

const eastBay = (): RoofPart[] => {
  const F = S(EAST_BAY.v), c = (EAST_BAY.u0 + EAST_BAY.u1) / 2, G = S(35.55);
  return [
    ...door(F, c, 0.2, 2, 3.4, { rise: 1.2, colour: VOID, deep: 0.4 }),
    ...lights(F, c - 2.9, 1.3, 0.55, 1.2, 1, { arched: false, hood: false }),
    ...[[4.9, 0.25], [5.25, 0.5], [5.6, 0.75]].map(([y, out]) => bar(F, c - 0.8 - out!, c + 0.8 + out!, y!, y! + 0.4, out!, LIME)),
    bar(F, c - 1.55, c + 1.55, 5.95, 12.2, 0.85, LIME),
    ...lights(G, c, 6.55, 2.4, 3.55, 3, { hood: false }),
    ...[-1, 1].flatMap((d) => lights(d < 0 ? W(c - 1.55) : E(c + 1.55), 35.05, 6.55, 0.6, 3.55, 1, { hood: false })),
    ...nearOnly([
      bar(G, c - 1.7, c + 1.7, 5.95, 6.08, 0.08, WEATHER), bar(G, c - 1.7, c + 1.7, 6.38, 6.5, 0.08, WEATHER), ...range(5).flatMap((i) => ring(G, c - 1.2 + i * 0.6, 0.34, 6.18, 0.12, 0.06, -0.05, 0.05, WEATHER, 2)),
      bar(G, c - 1.7, c + 1.7, 10.2, 10.4, 0.12, WEATHER), ...range(7).map((i) => bar(G, c - 1.38 + i * 0.46 - 0.07, c - 1.38 + i * 0.46 + 0.07, 10.4, 12, 0.07, WEATHER)), bar(G, c - 1.7, c + 1.7, 12, 12.24, 0.12, WEATHER),
      ...range(7).flatMap((i) => ring(G, c - 1.38 + i * 0.46, 0.32, 11.55, 0.2, 0.06, -0.05, 0.05, WEATHER, 2)),
    ]),
    ...string(F, EAST_BAY.u0, c - 1.9, 12.1, 0.22), ...string(F, c + 1.9, EAST_BAY.u1, 12.1, 0.22),
    ...[c - 2.5, c + 2.5].flatMap((s) => gargoyle(F, s, 12.05)),
    ...gableFront(F, c, 13.5, EAST_BAY.u1 - EAST_BAY.u0 - 0.6, 1.7),
    ...nearOnly([bar(F, c - 0.36, c + 0.36, 13.45, 14.25, 0.14, LIME), bar(F, c - 0.22, c + 0.22, 13.6, 14.05, 0.2, WEATHER)]),
    ...corner(F, EAST_BAY.u0, 1, 0, 13.5), ...corner(F, EAST_BAY.u1, -1, 0, 13.5),
    ...coping(W(EAST_BAY.u0), FRONT, EAST_BAY.v, 13.5), ...coping(E(EAST_BAY.u1), FRONT, EAST_BAY.v, 13.5),
    ...[4, 9].flatMap((y) => [...lights(W(EAST_BAY.u0), 32.6, y, 0.7, 1.9, 1), ...lights(E(EAST_BAY.u1), 32.6, y, 0.7, 1.9, 1)]),
    ...lights(S(FRONT), 16.75, 3.4, 0.6, 2.85, 1, { arched: false }), ...lights(S(FRONT), 16.75, 8.35, 0.6, 2.85, 1), ...coping(S(FRONT), EAST_BAY.u1, 17.6, 12.6),
  ];
};
const loggia = (): RoofPart[] => {
  const F = S(LOGGIA), u0 = 17.6, u1 = HALL.u0;
  return [
    ...[19.45, 22.75, 26.05].flatMap((s) => [...arcade(F, s, 0, 2.3, 3.6), ...pointed(F, s, 5.4, 1.4, 2.9, 2, { rise: 0.65 })]),
    ...string(F, u0, u1, 4.4), ...coping(F, u0, u1, 9.6),
    hull(SLATE, [u0, LOGGIA + 0.2, 9.55], [u1, LOGGIA + 0.2, 9.55], [u0, 22, 9.55], [u1, 22, 9.55], [u0, 22, 12], [u1, 22, 12]),
    ...lights(E(17.6), 28.6, 4.5, 0.8, 1.8, 1),
  ];
};

const southWest = (): RoofPart[] => {
  const bays = ([[-54.7, -51], [-47.2, -43.7]] as const).flatMap(([u0, u1]) => {
    const F = S(28.1), c = (u0 + u1) / 2, w = u1 - u0 - 0.9;
    return [
      ...lights(F, c, 1.6, w, 2.4, 4, { arched: false }), ...lights(F, c, 5.5, w, 2.8, 4),
      ...teeth(F, u0, u1, 10.6, { h: 0.36, w: 0.65, gap: 1.1 }), ...string(F, u0, u1, 4.6), ...string(F, u0, u1, 9.6),
      ...corner(F, u0, 1, 0, 10.6), ...corner(F, u1, -1, 0, 10.6),
      ...[W(u0), E(u1)].flatMap((G) => [...lights(G, 27.25, 1.6, 0.6, 2.4, 1), ...lights(G, 27.25, 5.5, 0.6, 2.8, 1), ...coping(G, 26.3, 28.1, 10.6)]),
    ];
  });
  const F = S(26.4), wing = S(25.05), back = N(22.1);
  return [
    ...bays,
    ...[-49.1, -40.6].flatMap((s) => [...lights(F, s, 1.7, 1.7, 2.2, 2, { arched: false }), ...lights(F, s, 5.6, 1.7, 2.5, 2)]),
    ...string(F, -51, -47.2, 4.6), ...string(F, -43.7, -37.9, 4.6), ...coping(F, -51, -47.2, 10), ...coping(F, -43.7, -36.7, 10),
    ...lights(S(26.1), -55.5, 5.6, 0.6, 2, 1), ...coping(S(26.1), -56.8, -54.7, 10.2), ...coping(W(-56.8), 17.8, 26.1, 10.2),
    ...[20, 23.5].flatMap((s) => lights(W(-56.8), s, 5.4, 0.7, 1.9, 1)),
    ...lights(S(FRONT), -37.3, 5.6, 0.6, 2, 1),
    ...[-63.1, -60.1].flatMap((s) => pointed(wing, s, 5.2, 1.05, 2.6, 2, { rise: 0.55, hood: false })),
    ...door(wing, -59.6, 0, 1.15, 2.45, { rise: 0.45 }), ...string(wing, -65.2, -56.8, 4.3), ...coping(wing, -65.2, -56.8, 9.4),
    ...[-63.1, -60.1].flatMap((s) => pointed(back, s, 5.2, 1.05, 2.6, 2, { rise: 0.55, hood: false })), ...coping(back, -65.2, -56.8, 9.4), ...string(back, -65.2, -56.8, 4.3),
  ];
};

const westFace = (): RoofPart[] => {
  const F = W(WEST), C = W(-49);
  const column = (s: number, w: number, n: number, floors: readonly (readonly [number, number])[] = [[2.1, 2.1], [6.4, 2.4]]): RoofPart[] => floors.flatMap(([y, h]) => lights(F, s, y, w, h, n, { arched: y > 3 }));
  const basement = (s: number): RoofPart[] => lights(F, s, 0.45, 0.9, 0.9, 2, { arched: false, hood: false });
  return [
    ...crossGable(F, -23, 10.8, 5.8, 3.1, 6), ...crossGable(F, -14.6, 10.8, 5.8, 3.1, 6),
    ...[-23, -14.6].flatMap((s) => [...lights(F, s, 10.95, 1.7, 1.25, 3, { arched: true, hood: true }), ...string(F, s - 3, s + 3, 9.7, 0.16)]),
    ...column(-24.6, 1.15, 2), ...column(-21.3, 1.6, 3), ...column(-16.3, 1.9, 4), ...column(-12.6, 1.15, 2, [[6.4, 2.4]]),
    ...door(F, -12.4, 0.4, 1.6, 3.1, { rise: 0.85, deep: 0.45 }),
    ...[-7.4, -3.4, 8, 11.6, 15.3].flatMap((s) => column(s, 1.3, 2)),
    ...[-24.6, -21.3, -16.3, -7.4, -3.4, 8, 11.6, 15.3].flatMap(basement),
    ...coping(F, -28.5, -26, 12), ...coping(F, -20, -17.6, 12), ...coping(F, -11.6, WEST_ENTRY.v0, 12), ...coping(F, WEST_ENTRY.v1, 17.9, 12),
    ...string(F, -28.5, WEST_ENTRY.v0, 5.1), ...string(F, WEST_ENTRY.v1, 17.9, 5.1),
    ...buttress(F, -28.1, 0.8, [[5, 0.7], [9, 0.45]]), ...buttress(F, -9.6, 0.7, [[4.5, 0.6], [8.4, 0.35]]),
    bar(F, -24.2, -17.4, 4.65, 5.85, 0.24, RED, 0.18), ...sign(F, -20.8, 4.97, 0.55, 'ART MUSEUM', WHITE, 0.25),
    bar(F, -14.9, -13.5, 2.0, 2.45, 0.12, RED, 0), ...sign(F, -14.2, 2.12, 0.16, 'ART MUSEUM', WHITE, 0.13),
    ...[1.4, 4.6, 7.7].flatMap((y) => [-32.6, -29.9].flatMap((s) => (y < 2 && s < -31 ? [] : lights(C, s, y, 0.9, 1.4, 2, { arched: false })))),
    ...door(C, -32.4, 0, 1.2, 2.6, { rise: 0.55 }), ...coping(C, -34.4, -28.3, 10.6),
    ...lights(W(-56.8), 19, 1.7, 0.9, 1.8, 1),
    ...ivy(),
  ];
};
const ivy = (): RoofPart[] => {
  const LEAF = ['#415c2b', '#4d6a31', '#38512a', '#567336'];
  const patch = (F: Face, s0: number, s1: number, y0: number, y1: number, t: number, seed: number, clear: readonly (readonly [number, number, number, number])[] = []): RoofPart[] => {
    const out: RoofPart[] = [];
    const hash = (a: number, b: number): number => { const x = Math.sin(a * 127.1 + b * 311.7 + seed * 74.7) * 43758.5453; return x - Math.floor(x); };
    const du = 0.42, dy = 0.36;
    for (let i = 0; i < Math.floor((s1 - s0) / du); i++) for (let j = 0; j < Math.floor((y1 - y0) / dy); j++) {
      const s = s0 + (i + 0.5 + (hash(i, j) - 0.5) * 0.6) * du, y = y0 + (j + 0.5 + (hash(j, i) - 0.5) * 0.6) * dy;
      const edge = Math.min((s - s0) / 1.2, (s1 - s) / 1.2, (y1 - y) / 2, 1);
      if (hash(i + 7, j + 3) > 0.35 + 0.65 * edge || clear.some(([a, b, c, d]) => s > a - 0.2 && s < b + 0.2 && y > c - 0.2 && y < d + 0.2)) continue;
      const r = 0.24 + hash(i + 11, j) * 0.14;
      out.push(F.solid([[s - r, y - r * 0.2], [s - r * 0.3, y - r * 0.85], [s + r, y - r * 0.15], [s + r * 0.4, y + r * 0.85], [s - r * 0.5, y + r * 0.6]], t - 0.02, t + 0.03 + hash(i, j + 5) * 0.07, LEAF[Math.floor(hash(i + 2, j + 9) * LEAF.length)]!));
    }
    return nearOnly(out);
  };
  const holes = (cols: readonly (readonly [s: number, w: number])[]): [number, number, number, number][] => cols.flatMap(([s, w]) => ([[2.1, 4.2], [6.4, 8.8]] as const).map(([a, b]): [number, number, number, number] => [s - w / 2, s + w / 2, a, b]));
  return [
    ...patch(W(WEST), -27.6, -17.4, 0.6, 10.4, 0.04, 1, [...holes([[-24.6, 1.15], [-21.3, 1.6]]), [-24.2, -17.4, 4.6, 5.9]]),
    ...patch(W(WEST), 5.6, 17.7, 0.4, 11.4, 0.04, 2, holes([[8, 1.3], [11.6, 1.3], [15.3, 1.3]])),
    ...patch(S(25.05), -65, -57, 0.3, 4.2, 0.05, 3, [[-60.4, -58.8, 0, 2.6]]),
    ...patch(S(26.4), -51, -47.3, 0.3, 9.6, 0.05, 4, [[-50.2, -48, 1.6, 4], [-50.2, -48, 5.5, 8.2]]),
    ...patch(S(26.1), -56.7, -54.8, 0.3, 9.8, 0.05, 5),
    ...patch(S(28.1), -54.6, -53.4, 0.3, 8, 0.05, 6), ...patch(S(28.1), -44.9, -43.8, 0.3, 9, 0.05, 7),
    ...patch(S(26.4), -43.5, -37.9, 0.2, 5, 0.05, 8, [[-41.6, -39.6, 1.6, 4]]),
  ];
};
const westEntrance = (): RoofPart[] => {
  const F = W(WEST_ENTRY.u), c = (WEST_ENTRY.v0 + WEST_ENTRY.v1) / 2, G = W(WEST_ENTRY.u - 0.55);
  return [
    ...door(F, c, 0.9, 2.9, 3.5, { rise: 1.75, colour: VOID, deep: 0.45 }),
    ...ring(F, c, 3.5, 2.65, 1.95, 0.2, -0.05, 0.3, LIME),
    { ...bar(F, c - 0.9, c + 0.9, 0.9, 3.0, 0.1, '#8c9194'), glass: GLASS, bands: [-1, 1].map((d) => ({ from: F.at3(c + d * 0.45, 0.1, 1.0), to: F.at3(c + d * 0.45, 0.1, 2.85), width: 0.75 })) },
    ...[[4.55, 0.2], [4.9, 0.32], [5.25, 0.45], [5.6, 0.55]].map(([y, out]) => bar(F, c - 0.5 - out! * 1.7, c + 0.5 + out! * 1.7, y!, y! + 0.4, out!, LIME)),
    bar(F, c - 1.45, c + 1.45, 6.0, 10.2, 0.55, LIME), ...lights(G, c, 6.75, 2.15, 2.65, 3, { hood: false }),
    ...nearOnly([bar(G, c - 1.55, c + 1.55, 6.0, 6.18, 0.08, WEATHER), bar(G, c - 1.55, c + 1.55, 10.1, 10.3, 0.1, WEATHER), bar(G, c - 0.9, c + 0.9, 9.6, 10, 0.02, STONE)]),
    ...[0.35, 4.45].flatMap((s) => lights(F, s, 6.75, 0.5, 2.65, 1, { hood: false })),
    ...string(F, WEST_ENTRY.v0, WEST_ENTRY.v1, 10.55, 0.2),
    ...nearOnly(range(12).map((i) => bar(F, WEST_ENTRY.v0 + 0.3 + i * 0.49, WEST_ENTRY.v0 + 0.52 + i * 0.49, 11, 12.1, 0.08, LIME))),
    ...string(F, WEST_ENTRY.v0, WEST_ENTRY.v1, 12.3, 0.16, 0.2),
    ...teeth(F, WEST_ENTRY.v0, WEST_ENTRY.v1, 12.6, { h: 0.6, w: 0.75, gap: 1.5 }), bar(F, c - 0.55, c + 0.55, 12.6, 13.6, 0.05, LIME, -0.3),
    ...buttress(F, WEST_ENTRY.v0 + 0.4, 0.8, [[3.8, 0.55], [8, 0.2]]), ...buttress(F, WEST_ENTRY.v1 - 0.4, 0.8, [[3.8, 0.55], [8, 0.2]]),
    ...coping(N(WEST_ENTRY.v0), WEST_ENTRY.u, WEST, 12.6), ...coping(S(WEST_ENTRY.v1), WEST_ENTRY.u, WEST, 12.6),
    bar(F, 4.35, 5.65, 1.9, 3.2, 0.68, WHITE, 0.57), ...['HARTHOUSE', 'WEST', 'ENTRANCE'].flatMap((word, i) => sign(F, 5, 2.8 - i * 0.35, 0.15, word, IRON, 0.69)),
  ];
};

const northFace = (): RoofPart[] => {
  const F = N(NORTH - 0.05), B = N(-28.1), P = N(-34.4), K = N(-33.4), X = E(29), D = N(-27.15);
  const floors = (G: Face, s: number, w: number, n: number, rows: readonly (readonly [number, number])[] = [[1.3, 1.9], [4.8, 2], [8.2, 2.2]]): RoofPart[] => rows.flatMap(([y, h]) => lights(G, s, y, w, h, n, { arched: false }));
  return [
    ...[-40.4, -34, -30.4, -26.8, -23.2, -19.6, -16, -4.8, -1.2, 2.4, 6, 9.6, 13.2, 16.8, 20.4].flatMap((s) => floors(F, s, 1.2, 2)),
    ...floors(B, -10.45, 2.6, 4), ...coping(B, -13.1, -7.8, 12.6), ...coping(F, -36.6, -13.1, 12.6), ...coping(F, -7.8, QUAD.u1, 12.6), ...string(F, -36.6, QUAD.u1, 4),
    ...[-28.6, -18, -3, 11.5].flatMap((s) => buttress(F, s, 0.7, [[4, 0.6], [8, 0.4]])),
    ...floors(P, -46, 1.4, 2, [[1.3, 1.9], [4.8, 2], [8, 1.7]]), ...gableFront(P, -46.05, 10.6, 5.7, 2.6), ...coping(P, -49, -43.1, 10.6),
    ...[-32.3, -30.4].flatMap((s) => lights(X, s, 7.6, 0.6, 1.1, 1, { arched: false, hood: false })), ...door(X, -31.3, 0, 1.2, 2.5, { rise: 0.5 }),
    ...coping(X, -33.4, -27.3, 12), ...coping(K, QUAD.u1, 29, 12), ...coping(W(QUAD.u1), -33.4, -27.6, 12), ...lights(K, 25.9, 7, 1, 1.5, 2), ...lights(K, 25.9, 3, 1, 1.5, 2),
    ...[31.5, 35.2, 38.9, 42.6, 46.3, 50].flatMap((s) => floors(D, s, 1.3, 2, [[1.2, 1.7], [4.4, 1.7]])), ...coping(D, 28.9, 53.5, 8.2),
  ];
};

const quadWest = (): RoofPart[] => {
  const F = E(QUAD.u0), T = -32.6, G = E(QUAD.u0 + 0.55);
  return [
    ...[8.4, 5.9, -2.3, -4.7, -7.1].flatMap((s) => lights(F, s, 1.9, 1.25, 2.2, 2)),
    ...door(F, 1.9, 1, 2.8, 3.8, { rise: 1.7, glazed: true, colour: '#3c4246' }),
    ...[5.9, -2.3, -7.1].flatMap((s) => lights(F, s, 6.35, 1.1, 2.15, 2)), ...[3.4, 0.25].flatMap((s) => lights(F, s, 6.35, 0.5, 2.15, 1)),
    ...[8.2, 1.8, -4.8].flatMap((s) => [
      ...[[4.9, 0.18], [5.15, 0.32], [5.4, 0.45]].map(([y, out]) => bar(F, s - 0.65 - out!, s + 0.65 + out!, y!, y! + 0.28, out!, LIME)),
      bar(F, s - 1.15, s + 1.15, 5.65, 9.3, 0.55, LIME), ...lights(G, s, 6.45, 1.75, 2.05, 3, { hood: false }),
      ...nearOnly([bar(G, s - 1.2, s + 1.2, 5.65, 5.8, 0.08, WEATHER), bar(G, s - 0.8, s + 0.8, 8.75, 9.1, 0.05, STONE)]),
      bar(F, s - 1.2, s + 1.2, 9.3, 9.45, 0.66, COPPER),
    ]),
    ...[8.2, 1.7, -4.7].flatMap((s) => [...crossGable(F, s, 11, 4.6, 2.6, 6), ...lights(F, s, 10.4, 1.05, 1.3, 2)]),
    ...[10.9, 4.95, -1.5, -7.4].flatMap((s) => dormer(F, s, 11.3, 0.7, 1.15)),
    bar(F, -8.5, 9.6, 10.86, 11.05, 0.2, COPPER), ...string(F, -8.5, 9.6, 4.75, 0.18),
    ...([[-8.5, 0.6], [3.2, 9.6]] as const).flatMap(([v0, v1]) => [box(T - 0.15, v0, T + 0.25, v1, 1, 1.35, STONE), box(T - 0.2, v0, T + 0.3, v1, 1.35, 1.48, WEATHER)]),
    ...range(5).map((i) => box(T + i * 0.32, 0.8, T + (i + 1) * 0.32, 3, 0, 1 - i * 0.2, WEATHER)),
    bar(E(-34.4), 10.4, 12.5, 1, 9.6, 0.015, LIME), bar(face(uv(-35.2, 9.6), uv(-34.4, 10.4), uv(-36, 11)), 0, 1.13, 1, 9.6, 0.015, LIME),
    ...pointed(E(-34.4), 11.4, 2.3, 1.7, 6.6, 3, { rise: 0.9, transoms: [4.4, 6.4] }),
    ...coping(E(-34.4), 10.4, 12.5, 9.6), ...coping(N(9.6), -36.6, -35.2, 9.6), ...coping(face(uv(-35.2, 9.6), uv(-34.4, 10.4), uv(-36, 11)), 0, 1.13, 9.6),
    ...lights(face(uv(-35.2, 9.6), uv(-34.4, 10.4), uv(-36, 11)), 0.57, 2.4, 0.5, 5.6, 1, { hood: false }),
  ];
};
const quadNorth = (): RoofPart[] => {
  const F = S(QUAD.v0), G = S(-8.2);
  const BAYS = [-31.8, -26.9, -22, -17.1, -4.9, 0.1, 5.2, 10.3, 15.4, 20.3], BUTTRESSES = [-29.35, -24.45, -19.55, -7.4, -2.4, 2.65, 7.75, 12.85, 17.85];
  const segmental = (s: number): RoofPart[] => [
    ...lights(F, s, 3.8, 2.3, 1.55, 4, { arched: false, hood: false }),
    ...nearOnly([F.solid([[s - 1.45, 5.55], [s - 0.75, 5.95], [s, 6.05], [s + 0.75, 5.95], [s + 1.45, 5.55], [s + 1.45, 5.75], [s - 1.45, 5.75]], 0, 0.2, WEATHER)]),
  ];
  const lancet = (s: number): RoofPart[] => [
    squareWindow(F, s, 7.6, 0.46, 3, 1, 2, LIME, GLASS, { out: 0.06, bar: 0.07 }),
    ...nearOnly([...quoins(F, s, 0.46, 7.5, 10.7, 0.1), bar(F, s - 0.38, s + 0.38, 10.6, 10.84, 0.14, LIME), bar(F, s - 0.38, s + 0.38, 7.36, 7.6, 0.18, WEATHER)]),
  ];
  const c = -11.8;
  return [
    ...BAYS.flatMap((s) => [...segmental(s), ...lancet(s - 0.8), ...lancet(s + 0.8)]),
    ...BUTTRESSES.flatMap((s) => buttress(F, s, 0.85, [[6.2, 0.85], [10.3, 0.45]])),
    ...string(F, -34.4, -14.3, 11.1, 0.2), ...string(F, -9.3, QUAD.u1, 11.1, 0.2), ...coping(F, -34.4, -14.3, 12.6), ...coping(F, -9.3, QUAD.u1, 12.6),
    ...[0.1, 5.2, 10.3, 15.4, 20.3].flatMap((s): RoofPart[] => [{ type: 'crystal', colour: LEAD, corners: [s - 1.7, s + 1.7].flatMap((u) => [p3([u, -8.5, 0]), p3([u, -7.3, 0]), p3([u, -8.5, 1]), p3([u, -7.3, 0.2])]), glass: GLASS, bands: [-1, 0, 1].map((k) => ({ from: p3([s + k * 1.1, -8.45, 1]), to: p3([s + k * 1.1, -7.35, 0.22]), width: 0.9 })) }]),
    ...nearOnly([box(-34, -6.95, -13.4, -6.9, 0.95, 1.02, IRON), box(-9.9, -6.95, 22.6, -6.9, 0.95, 1.02, IRON), ...range(62).flatMap((i) => { const u = -34 + i * 0.93; return u > -13.3 && u < -10 ? [] : [box(u - 0.025, -6.95, u + 0.025, -6.9, 0, 1, IRON)]; })]),
    ...pointed(G, c, 6.3, 1.25, 4, 2, { rise: 0.75, transoms: [8.2] }),
    bar(G, c - 0.95, c + 1.45, 0.9, 3.5, 0.08, LIME), ...door(G, c + 0.3, 0.9, 1.15, 2.2, { rise: 0.35, deep: 0.14 }),
    ...range(4).map((i) => box(-12.6, -8.2 + i * 0.32, -10.4, -8.2 + (i + 1) * 0.32, 0, 0.9 - i * 0.22, WEATHER)),
    ...string(G, -14.3, -9.3, 11.1, 0.2),
    G.solid([[-14.3, 13], [-9.9, 13], [-10.6, 13.6], [c, 14.1], [-13, 13.6]], -0.45, 0.02, STONE),
    ...[[-14.4, 13.02, -13, 13.62], [-13, 13.62, c, 14.14], [c, 14.14, -10.6, 13.62], [-10.6, 13.62, -9.8, 13.02]].map(([a, b, d, e]) => G.solid([[a!, b!], [d!, e!], [d!, e! + 0.16], [a!, b! + 0.16]], -0.5, 0.1, WEATHER)),
    ...nearOnly([bar(G, c - 0.4, c + 0.4, 11.7, 12.75, 0.14, LIME), bar(G, c - 0.25, c + 0.25, 11.9, 12.55, 0.2, WEATHER)]),
    ...corner(G, -14.3, 1, 0, 12.8), ...corner(G, -9.3, -1, 0, 13),
    bar(G, -9.85, -9.05, 0, 13.6, 0.25, LIME), bar(G, -14.6, -13.95, 0, 12.8, 0.15, LIME),
    bar(G, -10, -8.95, 13.6, 14, 0.35, WEATHER, -0.6), bar(G, -14.7, -13.85, 12.8, 13.05, 0.25, WEATHER, -0.6),
    ...squareWindowPair(S(-8), -35.5), bar(S(-8), -36.6, -34.4, 13.4, 13.65, 0.14, WEATHER, -0.9), ...corner(S(-8), -34.4, -1, 0, 13.4),
    ...vent(3, -18.2, 15.9, 1.1), ...vent(-12, -18.2, 15.9, 0.6), ...vent(18, -18.2, 15.9, 0.6),
  ];
};
const squareWindowPair = (F: Face, s: number): RoofPart[] => [...lights(F, s, 7.6, 0.8, 2.8, 1), ...lights(F, s, 3.8, 0.8, 1.55, 1, { arched: false })];
const vent = (u: number, v: number, y: number, r: number): RoofPart[] => [
  loft(plan(octagon(u, v, r * 0.7)), y - 0.4, plan(octagon(u, v, r * 0.7)), y + r * 1.1, COPPER),
  loft(plan(octagon(u, v, r)), y + r * 1.1, [uv(u, v)], y + r * 2, COPPER),
  ...finial(uv(u, v), y + r * 1.9, r * 0.8, 0.06, COPPER),
];
const quadSouth = (): RoofPart[] => {
  const F = N(QUAD.v1), GABLES = [6.6, -3.7, -13.9, -24.2];
  const UPPER = range(15).map((i) => 17.6 - i * 3.4);
  const oriels = [-2.6, -12.6], byOriel = (s: number): boolean => oriels.some((o) => Math.abs(o - s) < 1.7);
  return [
    ...UPPER.flatMap((s) => lights(F, s, 10.2, 1.45, 1.35, 2, { arched: false, hood: false })),
    ...UPPER.filter((s) => !byOriel(s)).flatMap((s) => lights(F, s, 7.35, 1.45, 1.65, 2, { arched: false })),
    ...[17.6, 15.3, 13, 10.6, 8.2, 5.9, 3.7, 1.5].flatMap((s) => pointed(F, s, 3.2, 1.2, 2.5, 2, { rise: 0.6 })),
    ...[-1.9, -5.3, -8.7, -12.1, -15.5, -18.9, -22.3, -25.7, -29.1, -32.5].flatMap((s) => lights(F, s, 2.75, 1.45, 2.1, 2, { arched: false })),
    ...[17.6, 14.2, 10.8, 7.4, 4, 0.6, -2.8, -6.2, -9.6, -13, -16.4, -19.8, -23.2, -26.6, -30].flatMap((s) => lights(F, s, 1.2, 0.95, 0.9, 2, { arched: false, hood: false })),
    ...oriels.flatMap((s) => {
      const G = N(QUAD.v1 - 0.7);
      return [
        ...[[5.0, 0.22], [5.3, 0.42], [5.6, 0.6]].map(([y, out]) => bar(F, s - 0.55 - out!, s + 0.55 + out!, y!, y! + 0.32, out!, LIME)),
        bar(F, s - 1.2, s + 1.2, 5.9, 10.05, 0.7, LIME), ...lights(G, s, 7.3, 1.85, 1.9, 2, { arched: false, hood: false }),
        ...nearOnly([bar(G, s - 1.25, s + 1.25, 5.9, 6.05, 0.08, WEATHER), bar(G, s - 0.5, s + 0.5, 6.3, 6.95, 0.07, WEATHER), bar(G, s - 1.25, s + 1.25, 9.35, 9.5, 0.08, WEATHER)]),
        bar(F, s - 1.28, s + 1.28, 10.05, 10.3, 0.82, COPPER),
      ];
    }),
    ...GABLES.flatMap((s) => [...crossGable(F, s, 12.6, 5.6, 2.9, 7), ...lights(F, s, 13, 0.4, 1.0, 1, { arched: false, hood: false })]),
    bar(F, -34.4, 19.4, 12.45, 12.65, 0.2, COPPER), ...string(F, -34.4, 19.4, 11.7, 0.14, 0.12),
    ...nearOnly([box(-32, 11.25, 19, 11.3, 0.95, 1.02, IRON), ...range(55).map((i) => box(-32 + i * 0.94 - 0.025, 11.25, -32 + i * 0.94 + 0.025, 11.3, 0, 1, IRON))]),
    ...pointed(N(11.4), 20.8, 1.8, 1.5, 7, 3, { rise: 0.8, transoms: [3.9, 6.1] }), ...coping(N(11.4), 19.9, 21.7, 9.6),
    ...coping(F, 19.4, QUAD.u1, 11),
  ];
};
const quadEast = (): RoofPart[] => {
  const F = W(QUAD.u1);
  return [
    ...[-6.6, -3.2, 0.2, 3.6, 7, 10.4].flatMap((s) => pointed(F, s, 6.3, 1.3, 2.7, 2, { rise: 0.65 })),
    ...[-5.9, -2, 1.9, 5.8, 9.6].flatMap((s) => arcade(F, s, 1.1, 2.6, 3.1)),
    ...[-5.9, -2, 1.9, 5.8, 9.6].flatMap((s) => lights(F, s, 1.2, 2.2, 1.9, 3, { arched: false, hood: false })),
    ...string(F, -8.5, 12.5, 5.3), ...coping(F, -8.5, 12.5, 11),
    box(20.8, -5, 21.2, 9, 0, 1, STONE), box(20.75, -5, 21.25, 9, 1, 1.12, WEATHER),
  ];
};

const turretTop = ([u, v, r]: readonly [number, number, number]): RoofPart[] => {
  const oct = (k: number): LocalXZ[] => plan(octagon(u, v, r * k));
  const faces = range(8).map((i) => {
    const q = (i * Math.PI) / 4, c = Math.cos(q), n = Math.sin(q), a = r * Math.cos(Math.PI / 8), h = r * Math.sin(Math.PI / 8);
    return { F: face(uv(u + a * c + h * n, v + a * n - h * c), uv(u + a * c - h * n, v + a * n + h * c), uv(u, v)), w: 2 * h };
  });
  return [
    loft(oct(1.14), 16.9, oct(1.14), 17.2, WEATHER), loft(oct(0.95), 17.15, oct(0.95), 18.4, STONE),
    loft(oct(1.12), 18.4, oct(1.12), 18.6, WEATHER), loft(oct(1), 18.6, oct(0.45), 19.3, WEATHER), ...finial(uv(u, v), 19.2, 0.5, 0.12),
    ...nearOnly(faces.flatMap(({ F, w }) => [F.solid(gothic(w / 2, 17.35, w * 0.42, 18, 0.22, 2), -0.05, -0.0, VOID), bar(F, 0, w, 14.0, 14.18, 0.1, WEATHER), bar(F, 0, w, 12.6, 12.8, 0.1, WEATHER)])),
  ];
};
const greatHall = (): RoofPart[] => {
  const F = E(HALL.u1), Q = W(HALL.u0), G = S(HALL.v1), H = N(HALL.v0);
  const bays = range(8).map((i) => 25.3 - i * 4.41);
  return [
    ...bays.flatMap((s) => pointed(F, s, 4.6, 2.5, 6.4, 3, { rise: 1.6, transoms: [7.6] })),
    ...string(F, HALL.v0, HALL.v1, 4.35, 0.2), ...string(F, HALL.v0, HALL.v1, 13.35, 0.14, 0.12),
    ...nearOnly(bays.slice(1).flatMap((s) => [bar(F, s + 2.2 - 0.3, s + 2.2 + 0.3, 13.6, 13.75, 0.34, IRON), bar(F, s + 2.2 - 0.07, s + 2.2 + 0.07, 13.1, 13.6, 0.18, IRON)])),
    ...teeth(F, HALL.v0, HALL.v1, 14, { h: 0.55, w: 0.85, gap: 1.55 }), ...corner(F, HALL.v0, 1, 4.6, 14), ...corner(F, HALL.v1, -1, 4.6, 14),
    ...teeth(Q, HALL.v0, HALL.v1, 14, { h: 0.55, w: 0.85, gap: 1.55 }), ...string(Q, HALL.v0, HALL.v1, 13.35, 0.14, 0.12),
    ...pointed(G, 35, 4.8, 5.4, 8.2, 5, { rise: 2.7, transoms: [7.3, 9.5] }),
    G.solid([[29.9, 14], [40.1, 14], [37.6, 14.9], [35, 15.9], [32.4, 14.9]], -0.45, 0.02, STONE),
    ...[[29.9, 14.02, 32.4, 14.92], [32.4, 14.92, 35, 15.94], [35, 15.94, 37.6, 14.92], [37.6, 14.92, 40.1, 14.02]].map(([a, b, d, e]) => G.solid([[a!, b!], [d!, e!], [d!, e! + 0.2], [a!, b! + 0.2]], -0.5, 0.12, WEATHER)),
    ...finial(flat(G, 35, -0.2), 15.9, 1, 0.16), ...speckle(G, 35, 14, 9.8, 1.9, 0.02),
    ...string(G, HALL.u0, HALL.u1, 4.35, 0.2), ...[31.5, 35, 38.5].flatMap((s) => lights(G, s, 1.3, 1.1, 1.6, 2, { arched: false })),
    ...TURRETS.flatMap(turretTop),
    H.solid([[28.2, 14], [41.8, 14], [39.6, 15.1], [30.4, 15.1]], -0.45, 0.02, STONE),
    H.solid([[32.4, 15.05], [37.6, 15.05], [36.4, 16.3], [33.6, 16.3]], -0.45, 0.02, STONE),
    ...coping(H, HALL.u0, 30.4, 14), ...coping(H, 39.6, HALL.u1, 14), ...coping(H, 30.4, 32.4, 15.1), ...coping(H, 37.6, 39.6, 15.1),
    ...[31.6, 38.4].flatMap((s) => pointed(H, s, 10.4, 0.8, 2.8, 2, { rise: 0.5, hood: false })),
    ...corner(H, HALL.u0, 1, 9, 14), ...corner(H, HALL.u1, -1, 7.4, 14),
    box(35.25, -9.65, 36.95, -8.25, 19.8, 20.1, WEATHER), ...nearOnly([box(35.3, -9.6, 36.9, -8.3, 16.3, 16.5, WEATHER), box(35.75, -9.2, 36.45, -8.7, 20.1, 20.6, BUFF)]),
    { type: 'gableRoof', outline: plan(rect(HALL.u0 + 0.55, HALL.v0 + 0.3, HALL.u1 - 0.55, HALL.v1 - 0.45)), height: 1.25, ridge: 'long', gable: STONE, colour: METAL, y: 14 },
    hull(COPPER, [34.7, HALL.v0 + 0.3, 15.15], [35.3, HALL.v0 + 0.3, 15.15], [34.85, HALL.v0 + 0.3, 15.36], [35.15, HALL.v0 + 0.3, 15.36], [34.7, HALL.v1 - 0.45, 15.15], [35.3, HALL.v1 - 0.45, 15.15], [34.85, HALL.v1 - 0.45, 15.36], [35.15, HALL.v1 - 0.45, 15.36]),
  ];
};

const annex = (): RoofPart[] => {
  const S27 = S(27.1), P = E(52.95), M = E(54.1), K = E(55.25), R = E(53.1);
  return [
    ...[43.8, 46.4, 49, 51.6].flatMap((s) => lights(S27, s, 1.7, 1, 1.35, 2, { arched: false })), ...coping(S27, HALL.u1, 52.9, 5.6),
    ...door(P, 24.3, 0, 1.9, 4.4, { rise: 1.3, deep: 0.4 }), ...coping(P, 21, 27.1, 6), bar(P, 22.6, 26, 6, 6.7, 0, STONE, -0.45), ...coping(P, 22.6, 26, 6.7),
    ...gargoyle(P, 24.3, 5.0), ...corner(P, 21, 1, 0, 6), ...corner(P, 27.1, -1, 0, 6),
    M.solid([[4.5, 7], [13.7, 7], [12.8, 7.9]], -0.55, 0.02, STONE), K.solid([[13.7, 7], [17.6, 7], [13.7, 7.8]], -0.6, 0.02, STONE),
    ...[[4.5, 7.02, 12.8, 7.92], [12.8, 7.92, 17.6, 7.02]].map(([a, b, d, e]) => M.solid([[a!, b!], [d!, e!], [d!, e! + 0.18], [a!, b! + 0.18]], -0.6, 0.1, WEATHER)),
    ...corner(M, 4.5, 1, 0, 7), ...corner(K, 17.6, -1, 0, 7), ...coping(K, 17.1, 18.2, 8),
    ...door(M, 2.6, 0, 1.25, 3.9, { rise: 0.8, deep: 0.25 }), ...[-0.9, -4].flatMap((s) => lights(R, s, 2.5, 1.1, 1.2, 2, { arched: false })),
    ...coping(R, -10.9, 0.9, 5.6), ...coping(E(52.9), 17.6, 21, 5.6),
    box(44.5, 14.8, 48.8, 18.4, 4.6, 6.3, SHED), box(44.4, 14.7, 48.9, 18.5, 6.3, 6.45, LEAD), box(45.6, -0.3, 49.8, 3.4, 4.6, 6.5, SHED), box(45.5, -0.4, 49.9, 3.5, 6.5, 6.65, LEAD),
    box(49.5, 6.5, 52, 10.5, 4.6, 5.9, LEAD), hull(SLATE, [41.9, -6.6, 4.6], [44.2, -6.6, 4.6], [41.9, -3, 4.6], [44.2, -3, 4.6], [42.3, -5.9, 6.5], [42.3, -3.7, 6.5], [43.6, -5.9, 5.8], [43.6, -3.7, 5.8]),
    ...nearOnly([box(49.2, 2, 50.8, 4.5, 4.6, 5.6, METAL), box(44, 9.5, 46, 11.5, 4.6, 5.3, METAL)]),
  ];
};
const northEast = (): RoofPart[] => {
  const E57 = E(57.05);
  const u0 = 29, u1 = 53.4, v0 = -24.6, vm = -18.1, v1 = -11.6, y = 7.4, top = 9.1;
  return [
    { type: 'crystal', colour: METAL, corners: [p3([u0, v0, y - 0.05]), p3([u1, v0, y - 0.05]), p3([u0, v1, y - 0.05]), p3([u1, v1, y - 0.05]), p3([u0, vm, top]), p3([u1, vm, top])], glass: '#3c4a50', bands: range(22).flatMap((i) => { const u = u0 + 0.75 + i * 1.09; return [{ from: p3([u, vm - 0.2, top - 0.05]), to: p3([u, v0 + 1.4, y + 0.33]), width: 0.9 }, { from: p3([u, vm + 0.2, top - 0.05]), to: p3([u, v1 - 1.4, y + 0.33]), width: 0.9 }]; }) },
    hull(COPPER, [u0, vm - 0.14, top - 0.05], [u1, vm - 0.14, top - 0.05], [u0, vm + 0.14, top - 0.05], [u1, vm + 0.14, top - 0.05], [u0, vm, top + 0.14], [u1, vm, top + 0.14]),
    ...nearOnly([31, 37, 43, 49].flatMap((u) => [box(u - 0.25, -26, u + 0.25, -25.5, 7.4, 7.9, METAL), box(u + 2.7, -10.6, u + 3.2, -10.1, 7.4, 7.9, METAL)])),
    bar(E57, -23.15, -12.4, 7.7, 8.85, 0.05, LIME), ...teeth(E57, -23.1, -12.4, 8.8, { h: 0.85, w: 1.15, gap: 2.1, thick: 0.6, colour: LIME }), ...string(E57, -23.1, -12.4, 7.6),
    ...[-20.6, -17.8, -15].flatMap((s) => lights(E57, s, 3.6, 0.7, 1.1, 1, { arched: false })), ...lights(E(55.85), -24, 3.6, 0.6, 1.1, 1, { arched: false }),
    ...lights(E(55.65), -11.6, 3.6, 0.6, 1.1, 1, { arched: false }), ...corner(E57, -23.2, 1, 0, 8.8), ...corner(E57, -12.4, -1, 0, 8.8),
    ...teeth(N(-27.1), 45, 53.5, 8.2, { h: 0.7, w: 1, gap: 2 }),
  ];
};

const gable = (along: 'u' | 'v', u0: number, v0: number, u1: number, v1: number, y: number, rise: number, ends: readonly number[] = []): RoofPart[] => {
  const um = (u0 + u1) / 2, vm = (v0 + v1) / 2, long = (u1 - u0 > v1 - v0) === (along === 'u');
  const at = (a: number, c: number, h: number): UV3 => (along === 'u' ? [a, c, h] : [c, a, h]);
  const [a0, a1, c0, c1, cm] = along === 'u' ? [u0, u1, v0, v1, vm] : [v0, v1, u0, u1, um];
  return [
    { type: 'gableRoof', outline: plan(rect(u0, v0, u1, v1)), height: rise, ridge: long ? 'long' : 'short', overhang: 0.14, gable: STONE, colour: SLATE, y },
    hull(LEAD, ...[a0 + 0.15, a1 - 0.15].flatMap((a) => [at(a, cm - 0.18, y + rise - 0.1), at(a, cm + 0.18, y + rise - 0.1), at(a, cm - 0.08, y + rise + 0.1), at(a, cm + 0.08, y + rise + 0.1)])),
    ...ends.flatMap((e) => { const a = e < 0 ? a0 : a1, t = [a + e * 0.14, a - e * 0.4]; return [c0, c1].map((c) => hull(WEATHER, ...t.flatMap((q) => [at(q, c, y - 0.1), at(q, c, y + 0.32), at(q, cm, y + rise - 0.1), at(q, cm, y + rise + 0.36)]))); }),
  ];
};
const roofs = (): RoofPart[] => [
  ...gable('u', -45.4, -27.2, 22.75, -8.9, 11.2, 4.8, [1]),
  ...gable('v', -53.8, -28.2, QUAD.u0, 19, 11, 3.2, [-1]),
  ...gable('u', -37.6, QUAD.v1 + 0.1, 19, 30.05, 12.6, 6.7, [-1, 1]),
  ...gable('u', -54.6, 18, -37.4, 26.2, 9.95, 3.9, [-1]),
  ...gable('v', -48.95, -34.35, -43.15, -26, 10.6, 2.6, [-1]),
  ...pointed(E(19), 21.5, 14.6, 0.7, 1.4, 1, { rise: 0.4, hood: false }),
  hull(SLATE, [19, 16.5, 12.6], [19, 26.5, 12.6], [21.8, 16.5, 11], [21.8, 26.5, 11], [19, 21.5, 14.2], [19.3, 21.5, 14.2]),
  ...vent(-12, 21.3, 19.2, 0.55), ...vent(1, 21.3, 19.2, 0.45),
  ...[-10.6, -26.4].flatMap((v) => nearOnly([box(22.95, v - 0.07, 23.09, v + 0.07, 11, 20.5, METAL), ...[19.3, 20.3].map((y) => box(22.98, v - 1.7, 23.06, v + 1.7, y, y + 0.07, METAL)), ...[-1.6, 0, 1.6].flatMap((d) => [19.3, 20.3].map((y) => box(22.5, v + d - 0.035, 23.5, v + d + 0.035, y, y + 0.07, METAL)))])),
];
const cluster = ([u, v, base, top]: readonly [number, number, number, number]): RoofPart[] => {
  RUBBLE.push({ outline: plan(rect(u - 1.45, v - 0.6, u + 1.45, v + 0.6)), top: base });
  return [
    box(u - 1.55, v - 0.7, u + 1.55, v + 0.7, base - 0.1, base + 0.18, WEATHER),
    ...[-1.05, -0.35, 0.35, 1.05].flatMap((d): RoofPart[] => [
      { type: 'crystal', colour: BUFF, corners: [base + 0.1, top].flatMap((y) => [p3([u + d - 0.27, v - 0.3, y]), p3([u + d + 0.27, v - 0.3, y]), p3([u + d + 0.27, v + 0.3, y]), p3([u + d - 0.27, v + 0.3, y])]) },
      ...nearOnly([box(u + d - 0.33, v - 0.36, u + d + 0.33, v + 0.36, top - 0.1, top + 0.14, WEATHER), box(u + d - 0.32, v - 0.35, u + d + 0.32, v + 0.35, base + 0.1, base + 0.42, WEATHER)]),
    ]),
  ];
};
const stack = (u: number, v: number, w: number, d: number, top: number): RoofPart[] => {
  RUBBLE.push({ outline: plan(rect(u - w / 2, v - d / 2, u + w / 2, v + d / 2)), top });
  return [box(u - w / 2 - 0.1, v - d / 2 - 0.1, u + w / 2 + 0.1, v + d / 2 + 0.1, top - 0.1, top + 0.18, WEATHER), ...nearOnly([-1, 1].map((q) => box(u - 0.16, v + q * d * 0.2 - 0.16, u + 0.16, v + q * d * 0.2 + 0.16, top + 0.18, top + 0.6, BUFF)))];
};
const chimneys = (): RoofPart[] => [
  ...STACKS.flatMap(cluster),
  ...stack(-49.4, -9.9, 1, 1.5, 16.4), ...stack(-49.4, 14.2, 1, 1.5, 16.6), ...stack(-57.6, 20.6, 0.9, 0.9, 13.6),
];

export default {
  osm: 'r1989',
  name: 'Hart House',
  style: 'blank', wall: STONE, roof: SLATE, trim: LIME, glass: GLASS,
  surface: 'rough-stone', mortar: '#a39c8e',
  doors: [
    { wall: uv(DOOR_U, BAY.v), width: 1.8, height: 2.6, shape: 'rect' },
    { wall: uv(WEST_ENTRY.u, 2.4), width: 1.8, height: 2.6, shape: 'rect' },
    { wall: uv((EAST_BAY.u0 + EAST_BAY.u1) / 2, EAST_BAY.v), width: 1.7, height: 2.6, shape: 'rect' },
    { wall: uv(WEST, -12.4), width: 1.4, height: 2.6, shape: 'rect' },
    { wall: uv(THEATRE_U, FRONT), width: 1.1, height: 2.2, shape: 'rect' },
  ],
  roofParts: [
    ...roofs(), ...chimneys(), ...stairworks(), ...entrance(), ...longFront(), ...theatre(), ...eastBay(), ...loggia(), ...southWest(),
    ...westFace(), ...westEntrance(), ...northFace(), ...quadWest(), ...quadNorth(), ...quadSouth(), ...quadEast(),
    ...greatHall(), ...annex(), ...northEast(),
    { type: 'equestrianStatue', at: [165.6, -59.1], facing: 341, platform: 9, across: 7.45,
      plaza: [
        [158, -57.6], [158.2, -63.7], [159.8, -66.8], [161.7, -68.4], [163.1, -68.9], [165.7, -68.9], [168.4, -67.9], [171.3, -65.9], [173.6, -63.2],
        [176.2, -61.1], [178.9, -59.8], [183.85, -57.5], [186.1, -55.1], [187, -52.5], [187.2, -49.7], [186.35, -46.5], [185.15, -44.2], [183.1, -42.8],
        [177.6, -41], [174.1, -40.75], [171.45, -40.6], [168.4, -41.2], [164.7, -42.2], [162.4, -44.2], [160.1, -47.8], [159, -51.45],
      ],
      colour: '#96989a', pedestal: '#aaa48f', beds: '#5f6b3a', paving: '#9b9a98', bronze: '#544f47' },
  ],
} satisfies BuildingProfile;
