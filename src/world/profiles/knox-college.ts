import type { BuildingProfile, LocalXZ, RoofPart } from '../appearance/profile.ts';
import type { CrystalPoint } from '../appearance/parts/crystal.ts';
import { FOUNTAIN, PORCH_V, rect, TOWER_V, uv, type Rubble } from './kit/knox-college-plan.ts';
import { nearOnly } from './kit/near-only.ts';
import { circle, face, loft, squareWindow, type Face } from './kit/stonework.ts';


const STONE = '#77736a';
const LIME = '#b0a68f';
const WEATHER = '#8f8776';
const SLATE = '#75817a';
const COPPER = '#76a190';
const GRAVEL = '#8d8377';
const GLASS = '#2f363b', LEAD = '#4a4e4f', IRON = '#24282b', VOID = '#1d1f21', PAVING = '#928c80';
const LOUVRE = '#5d564c', BOARD = '#6f655a', OAK = '#74402a', TIMBER = '#6b3029', PAINT = '#b4bfaa';

type UV2 = readonly [u: number, v: number];
type UV3 = readonly [u: number, v: number, y: number];
const p3 = ([u, v, y]: UV3): CrystalPoint => { const [x, z] = uv(u, v); return [x, y, z]; };
const hull = (colour: string, ...pts: UV3[]): RoofPart => ({ type: 'crystal', colour, corners: pts.map(p3) });
const plan = (u0: number, v0: number, u1: number, v1: number): LocalXZ[] => rect(u0, v0, u1, v1).map(([u, v]) => uv(u, v));
const box = (u0: number, v0: number, u1: number, v1: number, y0: number, y1: number, colour: string): RoofPart => ({ type: 'block', outline: plan(u0, v0, u1, v1), y: y0, height: y1 - y0, colour });
const S = (v: number): Face => face(uv(0, v), uv(100, v), uv(0, v - 10)), N = (v: number): Face => face(uv(0, v), uv(100, v), uv(0, v + 10));
const E = (u: number): Face => face(uv(u, 0), uv(u, 100), uv(u - 10, 0)), W = (u: number): Face => face(uv(u, 0), uv(u, 100), uv(u + 10, 0));
export const RUBBLE: Rubble[] = [];
const rubble = (F: Face, s0: number, s1: number, top: number, t0: number, t1: number): void => { RUBBLE.push({ top, outline: ([[s0, t0], [s1, t0], [s1, t1], [s0, t1]] as const).map(([s, t]) => flat(F, s, t)) }); };
const flat = (F: Face, s: number, t: number): LocalXZ => { const p = F.at3(s, t, 0); return [p[0], p[2]]; };
const range = (n: number): number[] => Array.from({ length: n }, (_, i) => i);
const bar = (F: Face, s0: number, s1: number, y0: number, y1: number, out: number, colour: string, t0 = -0.1): RoofPart & { type: 'crystal' } => F.solid([[s0, y0], [s1, y0], [s1, y1], [s0, y1]], t0, out, colour);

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
const quoins = (F: Face, s: number, w: number, y0: number, y1: number, out = 0.07): RoofPart[] => {
  const n = Math.max(2, Math.round((y1 - y0) / 0.62));
  return range(n).filter((i) => i % 2 === 0).flatMap((i) => [-1, 1].map((d) => { const a = s + d * (w / 2 - 0.02), b = s + d * (w / 2 + 0.2), h = (y1 - y0) / n; return bar(F, Math.min(a, b), Math.max(a, b), y0 + i * h, y0 + (i + 1) * h, out, LIME); }));
};
const square = (F: Face, s: number, y: number, w: number, h: number, n: number, o: { label?: boolean; plain?: boolean } = {}): RoofPart[] => [
  squareWindow(F, s, y, w, h, n, 1, LIME, GLASS, { out: 0.1, bar: 0.13 }),
  ...nearOnly([
    bar(F, s - w / 2 - 0.2, s + w / 2 + 0.2, y - 0.08, y + h + 0.22, 0.05, LIME), ...(o.plain ? [] : quoins(F, s, w + 0.36, y - 0.08, y + h + 0.2)),
    bar(F, s - w / 2 - 0.1, s + w / 2 + 0.1, y - 0.2, y - 0.02, 0.2, WEATHER), bar(F, s - w / 2, s + w / 2, y + h - 0.02, y + h + 0.1, 0.2, LIME),
    ...[-1, 1].map((d) => bar(F, s + d * (w / 2 + 0.02) - 0.05, s + d * (w / 2 + 0.02) + 0.05, y, y + h, 0.2, LIME)), ...range(n - 1).map((i) => { const m = s - w / 2 + ((i + 1) * w) / n; return bar(F, m - 0.055, m + 0.055, y, y + h, 0.2, LIME); }),
    ...range(Math.max(1, Math.round(h / 0.55) - 1)).map((i, _, all) => { const q = y + ((i + 1) * h) / (all.length + 1); return bar(F, s - w / 2, s + w / 2, q - 0.012, q + 0.012, 0.165, LEAD); }),
    ...(o.label ? [bar(F, s - w / 2 - 0.34, s + w / 2 + 0.34, y + h + 0.22, y + h + 0.38, 0.26, WEATHER), ...[-1, 1].map((d) => bar(F, s + d * (w / 2 + 0.26) - 0.08, s + d * (w / 2 + 0.26) + 0.08, y + h - 0.12, y + h + 0.24, 0.24, WEATHER))] : []),
  ]),
];
interface Tracery { rise?: number; pane?: string; transom?: number; sill?: boolean; hood?: boolean; heads?: number }
const pointed = (F: Face, s: number, y: number, w: number, h: number, n: number, o: Tracery = {}): RoofPart[] => {
  const { rise = w * 0.42, pane, transom, sill = true, hood = true, heads = 0.62 } = o, spring = y + h - rise, W2 = w + 0.5, lw = w / n, yh = Math.min(spring + rise * 0.1, y + h * heads);
  const mull = (m: number, y0: number, wide = 0.1): RoofPart => bar(F, m - wide / 2, m + wide / 2, y0, spring + rises(m - s, w, rise) - 0.02, 0.24, LIME);
  const light = (c: number, y1: number): RoofPart[] => ring(F, c, lw - 0.16, y1, lw * 0.42, 0.09, 0, 0.23, LIME, 2);
  return [
    { ...F.solid(gothic(s, y, w, spring, rise), -0.05, 0.08, pane ?? LIME), ...(pane ? {} : { glass: GLASS, bands: [{ from: F.at3(s, 0.08, y + 0.04), to: F.at3(s, 0.08, y + h), width: w - 0.08 }] }) },
    ...nearOnly([
      F.solid(gothic(s, y - 0.1, W2, spring, rise + 0.25), -0.05, 0.05, LIME), ...quoins(F, s, W2, y - 0.1, spring),
      ...ring(F, s, w - 0.04, spring, rise, 0.14, 0, 0.3, LIME), ...[-1, 1].map((d) => bar(F, s + d * (w / 2 + 0.04) - 0.08, s + d * (w / 2 + 0.04) + 0.08, y, spring, 0.3, LIME)),
      ...(hood ? ring(F, s, W2 - 0.06, spring, rise + 0.22, 0.16, -0.05, 0.36, WEATHER) : []), ...(sill ? [bar(F, s - W2 / 2, s + W2 / 2, y - 0.28, y - 0.02, 0.28, WEATHER)] : []),
      ...range(n - 1).map((i) => mull(s - w / 2 + (i + 1) * lw, y, 0.12)),
      ...range(n).flatMap((i) => { const c = s - w / 2 + (i + 0.5) * lw, y1 = Math.min(yh, spring + rises(Math.abs(c - s) + lw * 0.4, w, rise) - lw * 0.42 - 0.1); return [...light(c, y1), ...(spring + rises(c - s, w, rise) - y1 > lw * 0.75 ? [mull(c, y1 + lw * 0.42, 0.08)] : [])]; }),
      ...(transom ? [bar(F, s - w / 2, s + w / 2, transom - 0.07, transom + 0.07, 0.24, LIME), ...range(n).flatMap((i) => light(s - w / 2 + (i + 0.5) * lw, transom - lw * 0.5))] : []),
      ...range(Math.max(1, Math.floor((yh - y) / 0.6))).map((i) => bar(F, s - w / 2, s + w / 2, y + 0.55 + i * 0.6, y + 0.575 + i * 0.6, 0.145, LEAD)),
    ]),
  ];
};
const slit = (F: Face, s: number, y: number, w: number, h: number, gothicHead = false): RoofPart[] => gothicHead ? pointed(F, s, y, w, h, 1, { rise: w * 0.6, hood: false }) : square(F, s, y, w, h, 1);
const door = (F: Face, s: number, y: number, w: number, h: number, colour: string, rise = w * 0.3): RoofPart[] => [
  F.solid(gothic(s, y, w, y + h - rise, rise), -0.05, 0.1, colour), box2(F, s, w + 0.5, y, 0.35),
  ...nearOnly([
    F.solid(gothic(s, y, w + 0.55, y + h - rise, rise + 0.28), -0.05, 0.05, LIME), ...ring(F, s, w, y + h - rise, rise, 0.2, 0, 0.24, LIME), ...[-1, 1].map((d) => bar(F, s + d * (w / 2 + 0.1) - 0.1, s + d * (w / 2 + 0.1) + 0.1, y, y + h - rise, 0.24, LIME)),
    ...range(Math.round(w / 0.24) - 1).map((i, _, all) => { const m = s - w / 2 + ((i + 1) * w) / (all.length + 1); return bar(F, m - 0.012, m + 0.012, y + 0.05, y + h - rise, 0.115, IRON); }),
  ]),
];
const box2 = (F: Face, s: number, w: number, y: number, out: number): RoofPart => bar(F, s - w / 2, s + w / 2, 0, Math.max(0.08, y), out, WEATHER, -0.05);

const string = (F: Face, s0: number, s1: number, y: number, h = 0.18, out = 0.18, colour = WEATHER): RoofPart[] => nearOnly([bar(F, s0, s1, y, y + h, out, colour)]);
const foot = (F: Face, s0: number, s1: number, y: number): RoofPart[] => nearOnly([bar(F, s0, s1, y - 0.3, y - 0.12, 0.17, LIME), bar(F, s0, s1, y - 0.12, y, 0.09, LIME)]);
const setOff = (F: Face, s: number, w: number, y: number, t0: number, t1: number, rise = 0.45): RoofPart => ({ type: 'crystal', colour: WEATHER, corners: [s - w / 2 - 0.04, s + w / 2 + 0.04].flatMap((q) => [F.at3(q, t1 + 0.05, y - 0.06), F.at3(q, t1 + 0.05, y + 0.03), F.at3(q, t0 - 0.05, y - 0.06), F.at3(q, t0 - 0.05, y + rise)]) });
const TONES = ['#64615a', '#847f75', '#6c6860', '#89836f', '#5e5b55', '#7e796f', '#706c63'];
const stones = (F: Face, s: number, w: number, y0: number, y1: number, out: number): RoofPart[] => nearOnly(range(Math.floor((y1 - y0) / 0.35)).map((i) => {
  const mix = Math.abs(Math.sin(i * 12.99 + s * 78.23 + out * 37.7) * 43758.5) % 1, d = i % 2 ? 1 : -1, long = w * (0.35 + 0.4 * mix), y = y0 + i * 0.35 + 0.02;
  const a = s + d * (w / 2 + 0.012), b = a - d * long;
  return bar(F, Math.min(a, b), Math.max(a, b), y, y + 0.31, out + 0.012, TONES[Math.floor(mix * 97) % TONES.length]!, Math.max(-0.05, out - 0.3));
}));
const buttress = (F: Face, s: number, w: number, stages: readonly (readonly [y: number, out: number])[], head = false, from = 0): RoofPart[] => stages.flatMap(([y, out], i) => {
  const foot = i ? stages[i - 1]![0] : from;
  return [bar(F, s - w / 2, s + w / 2, Math.max(0, foot - 0.05), y, out, STONE), ...stones(F, s, w, foot + (i ? 0.45 : 0), y, out), ...(head && i === stages.length - 1 ? [cap(F, s, w, y, -0.4, out + 0.05)] : nearOnly([setOff(F, s, w, y, stages[i + 1]?.[1] ?? 0, out)]))];
});
const capped = (F: Face, s: number, w: number, stages: readonly (readonly [number, number])[], top: number, from = 0): RoofPart[] => buttress(F, s, w, [...stages.slice(0, -1), [top, stages.at(-1)![1]]], true, from);
const cap = (F: Face, s: number, w: number, y: number, t0: number, t1: number, rise = 0.42): RoofPart => ({ type: 'crystal', colour: WEATHER, corners: [t0, t1].flatMap((t) => [F.at3(s - w / 2 - 0.06, t, y - 0.12), F.at3(s + w / 2 + 0.06, t, y - 0.12), F.at3(s - w / 2 - 0.06, t, y), F.at3(s + w / 2 + 0.06, t, y), F.at3(s, t, y + rise)]) });
const parapet = (F: Face, s0: number, s1: number, y: number, thick = 0.5): RoofPart[] => { rubble(F, s0, s1, y, -thick, 0); return [bar(F, s0, s1, y - 0.02, y + 0.13, 0.12, WEATHER, -thick - 0.08)]; };
const crenel = (F: Face, runs: readonly (readonly [s0: number, s1: number, top: number])[], t0 = -0.65, t1 = 0): RoofPart[] => { runs.forEach(([s0, s1, top], i) => rubble(F, s0, s1, top, i ? t0 : t0 - 0.15, t1)); return []; };
const eaves = (F: Face, s0: number, s1: number, y: number, band = 1.1): RoofPart[] => [bar(F, s0, s1, y - 0.12, y + 0.08, 0.2, COPPER), ...string(F, s0, s1, y - band)];
const bosses = (F: Face, s0: number, s1: number, y: number, n: number): RoofPart[] => nearOnly([bar(F, s0, s1, y, y + 0.26, 0.2, WEATHER), ...range(n).map((i) => { const s = s0 + ((i + 0.5) * (s1 - s0)) / n; return bar(F, s - 0.16, s + 0.16, y - 0.06, y + 0.32, 0.3, LIME); })]);
const pinnacle = (u: number, v: number, r: number, y0: number, y1: number, h: number): RoofPart[] => [box(u - r, v - r, u + r, v + r, y0, y1, STONE), loft(plan(u - r - 0.08, v - r - 0.08, u + r + 0.08, v + r + 0.08), y1, [uv(u, v)], y1 + h, WEATHER)];

const gable = (along: 'u' | 'v', u0: number, v0: number, u1: number, v1: number, y: number, rise: number, ends: readonly number[] = []): RoofPart[] => {
  const um = (u0 + u1) / 2, vm = (v0 + v1) / 2, long = (u1 - u0 > v1 - v0) === (along === 'u');
  const at = (a: number, c: number, h: number): UV3 => (along === 'u' ? [a, c, h] : [c, a, h]);
  const [a0, a1, c0, c1, cm] = along === 'u' ? [u0, u1, v0, v1, vm] : [v0, v1, u0, u1, um];
  return [
    { type: 'gableRoof', outline: plan(u0, v0, u1, v1), height: rise, ridge: long ? 'long' : 'short', overhang: 0.12, gable: STONE, colour: SLATE, y },
    hull(COPPER, ...[a0 + 0.2, a1 - 0.2].flatMap((a) => [at(a, cm - 0.2, y + rise - 0.1), at(a, cm + 0.2, y + rise - 0.1), at(a, cm - 0.1, y + rise + 0.12), at(a, cm + 0.1, y + rise + 0.12)])),
    ...ends.flatMap((e) => nearOnly(range(Math.floor((rise - 0.7) / 0.35)).flatMap((i) => {
      const a = e < 0 ? a0 : a1, y0 = y + 0.15 + i * 0.35, half = ((c1 - c0) / 2) * (1 - (y0 + 0.7 - y) / rise), n = Math.floor(half / 0.6);
      return range(n).map((k) => { const mix = Math.abs(Math.sin(i * 41.3 + k * 17.9 + a) * 9631.7) % 1, c = cm - half + ((k + 0.15 + 0.6 * mix) * 2 * half) / n; return hull(TONES[Math.floor(mix * 97) % TONES.length]!, ...[-0.05, 0.012].flatMap((t) => [c, c + 0.35 + 0.3 * mix].flatMap((q) => [at(a + e * t, q, y0), at(a + e * t, q, y0 + 0.31)]))); });
    }))),
    ...ends.flatMap((e) => { const a = e < 0 ? a0 : a1, t = [a + e * 0.14, a - e * 0.45]; return [c0, c1].map((c) => hull(WEATHER, ...t.flatMap((q) => [at(q, c, y - 0.1), at(q, c, y + 0.38), at(q, cm, y + rise - 0.1), at(q, cm, y + rise + 0.42)]))); }),
  ];
};
const stack = (u: number, v: number, w: number, d: number, y1: number): RoofPart[] => { RUBBLE.push({ outline: plan(u - w / 2, v - d / 2, u + w / 2, v + d / 2), top: y1 }); return [box(u - w / 2 - 0.1, v - d / 2 - 0.1, u + w / 2 + 0.1, v + d / 2 + 0.1, y1 - 0.1, y1 + 0.16, WEATHER)]; };
const dormer = (F: Face, s: number, y: number, n = 2): RoofPart[] => {
  const w = n * 0.72 + 0.3, corners = (e: number, h: number, t: number): CrystalPoint[] => [F.at3(s - w / 2 - e, t, h), F.at3(s + w / 2 + e, t, h)];
  return [
    { type: 'crystal', colour: SLATE, corners: [...corners(0, y + 0.3, -0.75), ...corners(0, y + 1.75, -0.75), ...corners(0, y + 1.75, -3.1), ...corners(0, y + 1.6, -3.1)] },
    { ...F.solid([[s - w / 2, y + 0.55], [s + w / 2, y + 0.55], [s + w / 2, y + 1.7], [s - w / 2, y + 1.7]], -1, -0.68, TIMBER), glass: GLASS, bands: range(n).map((i) => { const c = s - w / 2 + ((i + 0.5) * w) / n; return { from: F.at3(c, -0.68, y + 0.66), to: F.at3(c, -0.68, y + 1.6), width: w / n - 0.15 }; }) },
    { type: 'crystal', colour: SLATE, corners: [...corners(0.28, y + 1.72, -0.42), ...corners(0.28, y + 1.82, -0.42), ...corners(0.28, y + 1.82, -3.2), F.at3(s, -1.5, y + 2.4), F.at3(s, -3.8, y + 2.4)] },
  ];
};
const gravel = (u0: number, v0: number, u1: number, v1: number, y: number): RoofPart => box(u0 + 0.35, v0 + 0.35, u1 - 0.35, v1 - 0.35, y - 0.1, y + 0.05, GRAVEL);

interface Bay { w: number; front: number; out: number; y0: number; y1: number; rows: readonly (readonly [y: number, h: number])[]; lights: number; colour?: string; corbel?: number; pier?: boolean; notches?: boolean }
const canted = (F: Face, c: number, b: Bay): RoofPart[] => {
  const { w, front, out, y0, y1, rows, lights, colour = STONE, corbel = 0.9 } = b;
  const at = (g: number): LocalXZ[] => [[c - w / 2 - g, -0.3], [c - w / 2 - g, 0], [c - front / 2 - g * 0.6, out + g], [c + front / 2 + g * 0.6, out + g], [c + w / 2 + g, 0], [c + w / 2 + g, -0.3]].map(([s, t]): LocalXZ => { const p = F.at3(s!, t!, 0); return [p[0], p[2]]; });
  const xz = (s: number, t: number): LocalXZ => { const p = F.at3(s, t, 0); return [p[0], p[2]]; };
  const sides = [-1, 1].map((d) => { const a = xz(c + (d * w) / 2, 0), e = xz(c + (d * front) / 2, out); return { F: face(d < 0 ? a : e, d < 0 ? e : a, xz(c, -3)), len: Math.hypot(e[0] - a[0], e[1] - a[1]) }; });
  const fore = face(xz(c - 50, out), xz(c + 50, out), xz(c, -3));
  if (colour === STONE) RUBBLE.push({ outline: at(0).slice(1, 5), top: y1, lift: { at: xz(c, out / 2), clear: y0 } });
  const band = (y: number, h: number, g: number, col = WEATHER): RoofPart[] => { const o = at(g); return nearOnly([loft(o, y, o, y + h, col)]); };
  return [
    ...(colour === STONE ? [] : [loft(at(0), y0, at(0), y1, colour)]),
    ...(b.pier ? [bar(F, c - 0.45, c + 0.45, 0, y0 - corbel + 0.1, out * 0.75, STONE), ...stones(F, c, 0.9, 0, y0 - corbel, out * 0.75)] : []),
    loft(at(-0.55).map((p, i) => (i > 0 && i < 5 ? xz(c + (i < 3 ? -1 : 1) * front * 0.22, 0.1) : p)), y0 - corbel, at(0.1), y0 + 0.02, WEATHER),
    ...rows.flatMap(([y, h]) => [...square(fore, 50, y, front - 0.3, h, lights, { plain: true }), ...sides.flatMap(({ F: G, len }) => square(G, len / 2, y, len - 0.42, h, 1, { plain: true })), ...band(y - 0.34, 0.16, 0.08), ...band(y + h + 0.26, 0.16, 0.08)]),
    ...(b.notches ? range(3).map((i) => bar(fore, 50 - front / 2 + (i * front) / 3 + (i ? 0.14 : 0), 50 - front / 2 + ((i + 1) * front) / 3 - (i < 2 ? 0.14 : 0), y1 - 0.02, y1 + 0.5, 0.02, colour, -0.35)) : [loft(at(0.1), y1, at(0.1), y1 + 0.14, WEATHER)]),
  ];
};

const tower = (): RoofPart[] => {
  const C = TOWER_V, F = W(-31.7), G = E(-20.6), u0 = -32.3, u1 = -20, v0 = -11.25, v1 = 0.55, t = 2.9;
  const turretFace = (T: Face, s: number, from: number, slits: boolean, open = 0): RoofPart[] => [
    ...[-1, 1].flatMap((d) => [
      ...buttress(T, s + d * 0.98, 0.9, from < 11 || open === d ? [[11.6, 0.44], [16.7, 0.26]] : [[16.7, 0.26]], false, open === d ? 0 : from),
      bar(T, s + d * 1 - 0.28, s + d * 1 + 0.28, 16.7, 20.3, 0.2, LIME),
      ...nearOnly([cap(T, s + d, 0.56, 20.35, -0.05, 0.24, 0.4), bar(T, s + d - 0.09, s + d + 0.09, 17.3, 20, 0.23, WEATHER)]),
    ]),
    ...pointed(T, s, 14.95, 0.55, 2.3, 1, { rise: 0.3, hood: true }), ...nearOnly([bar(T, s - 1.45, s + 1.45, 18.05, 18.25, 0.12, WEATHER)]),
    ...(slits ? [...slit(T, s, 10.95, 0.42, 1.8), ...slit(T, s, 2.6, 0.42, 1.8), ...plinth(T, s)] : []),
  ];
  const plinth = (T: Face, s: number): RoofPart[] => { rubble(T, s - 1.45, s + 1.45, 1.75, 0, 0.62); return nearOnly([setOff(T, s, 2.92, 1.75, 0.42, 0.62, 0.7)]); };
  const turretTop = (u: number, v: number): RoofPart[] => [[u, v], [u + t - 1.12, v], [u, v + t - 1.12], [u + t - 1.12, v + t - 1.12]].flatMap(([a, b]) => { RUBBLE.push({ outline: plan(a!, b!, a! + 1.12, b! + 1.12), top: 22.5 }); return nearOnly([box(a! - 0.06, b! - 0.06, a! + 1.18, b! + 1.18, 22.48, 22.62, WEATHER)]); });
  const crest = (T: Face, c: number, half: number): RoofPart[] => [
    ...crenel(T, [[c - half, c + half, 20.05], [c - 1.55, c + 1.55, 21.45], [c - half, c - 2.2, 20.8], [c + 2.2, c + half, 20.8]]),
    ...nearOnly([bar(T, c - 1.62, c + 1.62, 21.43, 21.6, 0.12, WEATHER, -0.72), ...[-1, 1].flatMap((d) => [bar(T, Math.min(c + d * 2.12, c + d * half), Math.max(c + d * 2.12, c + d * half), 20.78, 20.94, 0.12, WEATHER, -0.72), bar(T, c + d * 1.88 - 0.36, c + d * 1.88 + 0.36, 20.03, 20.16, 0.1, WEATHER, -0.85)])]),
    ...bosses(T, c - half, c + half, 18.2, 5),
  ];
  const oriel = (T: Face, y0: number, rows: Bay['rows'], corbel: number): RoofPart[] => canted(T, C, { w: 4.3, front: 2.75, out: 0.95, y0, y1: 14.7, rows, lights: 4, colour: LIME, corbel, notches: true });
  return [
    ...[[u0, v0], [u1 - t, v0], [u0, v1 - t], [u1 - t, v1 - t]].flatMap(([u, v]) => turretTop(u!, v!)),
    ...[v0 + t / 2, v1 - t / 2].flatMap((s) => [...turretFace(W(u0), s, 0, true), ...turretFace(E(u1), s, 8.6, false)]),
    ...[u0 + t / 2, u1 - t / 2].flatMap((s, i) => [...turretFace(N(v0), s, 13, false, i ? 0 : -1), ...turretFace(S(v1), s, 13, false, i ? 0 : -1)]),
    ...crest(F, C, 3), ...crest(G, C, 3), ...crest(N(-10.9), -26.15, 3.25), ...crest(S(0.2), -26.15, 3.25),
    { ...F.solid(gothic(C, 0.9, 2.45, 2.95, 0.95), -0.05, 0.08, IRON), glass: GLASS, bands: [-0.62, 0.62].map((d) => ({ from: F.at3(C + d, 0.08, 1.1), to: F.at3(C + d, 0.08, 3.8), width: 1.12 })) },
    bar(F, C - 1.6, C + 1.6, 0.6, 0.9, 0.5, WEATHER),
    ...[0, 1, 2].flatMap((i) => [...ring(F, C, 2.45 + i * 0.5, 2.95, 0.95 + i * 0.25, 0.26, -0.05, 0.16 + i * 0.13, i === 1 ? WEATHER : LIME, 4)]), ...[-1, 1].map((d) => bar(F, C + d * 1.62 - 0.4, C + d * 1.62 + 0.4, 0.7, 2.96, 0.24, LIME)),
    ...nearOnly([...range(3).map((i) => bar(F, C - 1.2 + (i + 1) * 0.6 - 0.02, C - 1.2 + (i + 1) * 0.6 + 0.02, 0.9, 3.7, 0.16, IRON)), ...range(4).map((i) => bar(F, C - 1.2, C + 1.2, 1.3 + i * 0.5, 1.33 + i * 0.5, 0.16, IRON)),
      ...[-1, 1].flatMap((d) => [bar(F, C + d * 2.5 - 0.13, C + d * 2.5 + 0.13, 2.6, 3.15, 0.34, IRON, 0.08), bar(F, C + d * 2.5 - 0.05, C + d * 2.5 + 0.05, 3.15, 3.3, 0.2, IRON)])]),
    ...oriel(F, 5.65, [[6.85, 2], [11, 1.9]], 1.05), ...oriel(G, 10.5, [[11, 1.9]], 0.9),
    ...nearOnly([F.solid([[C - 0.42, 9.62], [C + 0.42, 9.62], [C + 0.42, 10.55], [C - 0.42, 10.55]], 0.9, 1.03, WEATHER), F.solid([[C, 9.7], [C + 0.3, 9.95], [C + 0.3, 10.45], [C - 0.3, 10.45], [C - 0.3, 9.95]], 1, 1.1, LIME)]),
    ...[F, G].flatMap((T) => [...square(T, C, 15.35, 1.75, 1.65, 3, { label: true }), ...string(T, C - 3, C + 3, 13.25)]), ...string(F, C - 3, C + 3, 9),
    ...square(S(0.2), -28.2, 15.6, 1, 1.5, 2), ...square(N(-10.9), -23.9, 15.6, 1, 1.5, 2),
    gravel(-31.2, -10.4, -21.1, -0.3, 19.6),
    loft(plan(-27.4, -6.4, -25, -4), 19.6, [uv(-26.2, -5.2)], 22, COPPER),
    ...range(4).map((i) => box(-37.6 - (i + 1) * 0.34, C - 1.9, -37.5, C + 1.9, 0, 0.56 - i * 0.15, WEATHER)), ...[-1, 1].map((d) => box(-39.1, C + d * 2.35 - 0.42, -31.9, C + d * 2.35 + 0.42, 0, d < 0 ? 0.92 : 0.9, STONE)), box(-37.6, C - 1.95, -32, C + 1.95, 0.6, 0.76, WEATHER),
  ];
};
const common = (): RoofPart[] => {
  const F = E(-17), C = TOWER_V;
  return [
    ...parapet(F, -10.9, 0.2, 9.2), ...parapet(S(0.2), -20, -17, 9.2), ...foot(F, -10.9, 0.2, 1.4), ...foot(S(0.2), -20.2, -17, 1.4), gravel(-20.6, -10.9, -17, 0.2, 8.6), ...string(F, -10.9, 0.2, 8.1),
    squareWindow(F, C, 5.45, 3.7, 2.3, 5, 2, LIME, GLASS, { out: 0.12, bar: 0.13 }), ...nearOnly([bar(F, C - 2.05, C + 2.05, 5.2, 8, 0.05, LIME), bar(F, C - 2.1, C + 2.1, 7.75, 7.95, 0.26, WEATHER)]),
    ...[-1, 1].flatMap((d) => [...buttress(F, C + d * 2.75, 0.75, [[4.2, 0.7], [7.4, 0.42]]), ...buttress(F, C + d * 5.15, 0.75, [[4.2, 0.7], [7.4, 0.42]]), ...pointed(F, C + d * 3.95, 5.9, 0.6, 1.9, 1, { rise: 0.36 }), ...slit(F, C + d * 3.95, 1.75, 0.5, 1.5)]),
    ...square(S(0.2), -18.5, 1.8, 1.1, 1.6, 2), ...square(S(0.2), -18.5, 5.3, 1.1, 1.5, 2),
    { ...F.solid(gothic(C, 0.42, 2.3, 2.2, 0.75), -0.05, 0.08, IRON), glass: GLASS, bands: [-0.58, 0.58].map((d) => ({ from: F.at3(C + d, 0.08, 0.6), to: F.at3(C + d, 0.08, 2.8), width: 1.02 })) }, ...nearOnly(ring(F, C, 2.3, 2.2, 0.75, 0.25, -0.05, 0.25, LIME)),
  ];
};

const BAYS = [-13.1, -16.55, -20, -23.45, -26.9];
const dining = (): RoofPart[] => {
  const F = W(-31.3), Q = E(-21.2), K = E(-17.2), nw = W(-32.2), north = N(-32.8);
  return [
    ...foot(F, -28.7, -11.2, 1.4 + 0.75), ...eaves(F, -28.7, -11.2, 12.4, 0.95), ...eaves(Q, -30.1, -11.2, 12.4, 0.95),
    ...BAYS.flatMap((s) => [
      ...pointed(F, s, 6.55, 2.2, 4.6, 4, { rise: 1.05 }), ...square(F, s, 3.1, 1.5, 1.35, 2), ...square(F, s, 0.2, 1.5, 1.55, 2, { plain: true }),
      ...nearOnly([setOff(F, s, 2.65, 4.85, 0, 0.3, 0.55)]),
    ]),
    ...BAYS.slice(1).flatMap((s, i) => capped(F, (s + BAYS[i]!) / 2, 0.7, [[4.9, 0.72], [10.4, 0.45], [11, 0.3]], 12.55)),
    ...BAYS.flatMap((s) => pointed(Q, s, 8.2, 2.2, 2.95, 4, { rise: 0.95, pane: BOARD, sill: false })), ...BAYS.slice(1).flatMap((s, i) => capped(Q, (s + BAYS[i]!) / 2, 0.7, [[12.5, 0.4]], 12.5, 7.7)),
    ...gable('v', -31.3, -32.8, -21.2, -10.9, 12.4, 4, [-1]), ...slit(north, -28, 3.1, 0.5, 1.9), ...slit(north, -24.6, 3.1, 0.5, 1.9), ...foot(north, -28.6, -21.2, 2.15),
    ...parapet(nw, -33.1, -28.7, 14.3), ...parapet(N(-33.1), -32.2, -28.6, 14.3), hull(COPPER, [-32, -32.9, 14.2], [-32, -28.9, 14.2], [-28.7, -32.9, 14.2], [-28.7, -28.9, 14.2], [-29.3, -32.6, 14.75], [-29.3, -29.2, 14.75], [-28.7, -32.6, 14.75], [-28.7, -29.2, 14.75]),
    ...square(nw, -30.9, 7.6, 1.25, 3.2, 2), ...nearOnly([bar(nw, -31.5, -30.3, 9.35, 9.5, 0.22, LIME), ...[-31.21, -30.59].flatMap((c) => [...ring(nw, c, 0.46, 10.45, 0.2, 0.08, 0, 0.22, LIME, 2), ...ring(nw, c, 0.46, 8.95, 0.2, 0.08, 0, 0.22, LIME, 2)])]),
    nw.solid(gothic(-30.9, 0, 2.7, 2.35, 1), -0.05, 0.06, VOID), ...nearOnly([...ring(nw, -30.9, 2.7, 2.35, 1, 0.42, -0.05, 0.3, LIME, 4), ...range(10).map((i) => { const s = -32.13 + i * 0.274; return bar(nw, s - 0.02, s + 0.02, 0.05, 2.35, 0.13, IRON); }), bar(nw, -32.25, -29.55, 1.1, 1.2, 0.14, IRON), bar(nw, -32.25, -29.55, 2.25, 2.35, 0.14, IRON)]),
    ...[-32.75, -29.05].flatMap((s) => buttress(nw, s, 0.7, [[1.7, 0.7], [8.4, 0.5], [12.2, 0.3]])), ...buttress(N(-33.1), -31.85, 0.7, [[1.7, 0.6], [8.4, 0.42], [12.2, 0.28]]), ...string(nw, -33.1, -28.7, 13.2),
    hull(COPPER, [-23.8, -33.1, 13.85], [-20.8, -33.1, 13.85], [-23.8, -30.1, 13.85], [-20.8, -30.1, 13.85], [-23.8, -32.8, 14.5], [-23.8, -30.4, 14.5], [-23, -32.8, 14.5], [-23, -30.4, 14.5]),
    ...buttress(N(-33.1), -21.3, 0.8, [[1.7, 0.6], [8.4, 0.42], [12.2, 0.28]]), ...buttress(E(-20.8), -32.6, 0.8, [[1.7, 0.6], [8.4, 0.42], [12.2, 0.28]]),
    ...parapet(K, -28.8, -10.9, 8.4), ...parapet(N(-28.8), -21.2, -17.2, 8.4), gravel(-21.2, -28.8, -17.2, -10.9, 7.8), ...foot(K, -28.8, -11, 1.35), ...string(K, -28.8, -11, 7.35),
    ...BAYS.flatMap((s) => [...square(K, s, 5.2, 2, 1.45, 3, { label: true }), ...square(K, s, 1.9, 1.3, 1.6, 2), ...square(K, s, 0.15, 1.1, 0.55, 2, { plain: true })]), ...BAYS.slice(1).flatMap((s, i) => buttress(K, (s + BAYS[i]!) / 2, 0.7, [[4, 0.6], [6.4, 0.36]])),
    ...door(N(-28.8), -19.4, 0.15, 1.1, 2.3, OAK), ...square(N(-28.8), -19.4, 5.2, 1.1, 1.45, 2),
  ];
};

const ROWS = [[1.95, 1.65], [5.25, 1.6], [8.55, 1.5]] as const;
const column = (F: Face, s: number, n: number, cellar = true, floors: readonly number[] = [0, 1, 2]): RoofPart[] => [...floors.flatMap((i) => square(F, s, ROWS[i]![0], n * 0.62 + 0.13, ROWS[i]![1], n)), ...(cellar ? square(F, s, 0.15, n * 0.5 + 0.1, 0.55, n, { plain: true }) : [])];
const residence = (F: Face, c: number, o: Partial<Bay> = {}): RoofPart[] => [
  ...canted(F, c, { w: 3, front: 1.75, out: 0.75, y0: 4.6, y1: 11.9, rows: [ROWS[1], ROWS[2]], lights: 2, corbel: 0.75, pier: true, ...o }),
  ...[-1, 1].flatMap((d) => [...pointed(F, c + d * 0.98, 1.95, 0.55, 1.55, 1, { rise: 0.32, hood: false }), ...square(F, c + d * 0.98, 0.15, 0.5, 0.5, 1, { plain: true })]),
];
const pipe = (F: Face, s: number, y: number): RoofPart[] => nearOnly([bar(F, s - 0.06, s + 0.06, 0.1, y, 0.16, IRON, 0.04)]);
const residences = (): RoofPart[] => {
  const street = W(-31.3), quad = E(-20.4), gabled = W(-33.1), lane = S(32.8), north = N(21.6), end = S(34), fN = N(21.4), fS = S(33.2);
  return [
    ...foot(street, 0.6, 22.2, 1.55), ...eaves(street, 0.6, 22.2, 12), ...column(street, 2.3, 2), ...slit(street, 0.95, 5.2, 0.4, 1.7), ...residence(street, 6.8), ...column(street, 11, 3), ...column(street, 14.4, 2), ...residence(street, 17.9), ...column(street, 21, 2),
    ...square(street, 1.9, 11.05, 1.1, 0.6, 2, { plain: true }), ...pipe(street, 12.9, 12), ...[6.6, 12.2, 17.9].flatMap((s) => dormer(street, s, 12.1)),
    ...foot(gabled, 22.2, 31.9, 1.55), ...string(gabled, 22.2, 31.9, 10.9), ...canted(gabled, 27.2, { w: 3.6, front: 2.4, out: 0.8, y0: 4.55, y1: 11.1, rows: [ROWS[1], [8.55, 1.6]], lights: 3, colour: LIME, corbel: 0.85, pier: true, notches: true }),
    ...column(gabled, 23.7, 2), ...column(gabled, 30.6, 2), ...pointed(gabled, 26.05, 1.95, 0.6, 1.6, 1, { rise: 0.35 }), ...pointed(gabled, 28.35, 1.95, 0.6, 1.6, 1, { rise: 0.35 }), ...square(gabled, 27.05, 12.6, 1.4, 1.35, 2, { label: true }),
    ...gable('u', -33.1, 22.2, -25.9, 31.9, 12, 3.6, [-1]), ...foot(S(31.9), -33.1, -31.3, 1.55), ...slit(N(22.2), -32.2, 5.25, 0.5, 1.6),
    ...foot(end, -31.3, -20.4, 1.55), ...string(end, -31.3, -20.4, 11.2), ...[-28.9, -25.85, -22.7].flatMap((s) => column(end, s, 2)), ...square(end, -25.85, 12.5, 1.3, 1.3, 2, { label: true }), ...eaves(W(-31.3), 31.9, 34, 12), ...eaves(E(-20.4), 32.8, 34, 12),
    ...gable('v', -31.3, 0.2, -20.4, 34, 12, 3.6, [1]),
    ...foot(quad, 0.4, 21.6, 1.5), ...eaves(quad, 0.4, 21.6, 12), ...column(quad, 2.4, 2), ...residence(quad, 5.5), ...column(quad, 9, 2), ...door(quad, 12, 0.15, 1.15, 2.4, PAINT), ...square(quad, 12, 3.6, 1.2, 1.5, 2), ...square(quad, 12, 6.9, 1.2, 1.5, 2), ...column(quad, 15, 2), ...residence(quad, 18.3), ...dormer(quad, 5.5, 12.1), ...dormer(quad, 16.8, 12.1),
    ...foot(north, -20.4, 10.4, 1.5), ...eaves(north, -20.4, -8.2, 11.9), ...eaves(north, -2.2, 17, 11.9),
    ...column(north, -18.4, 2), ...column(north, -10.6, 2), ...residence(north, -14.4), ...column(north, 9.1, 2), ...square(north, 11.9, 8.55, 1.35, 1.5, 2), ...pointed(north, 14.6, 8.6, 1.2, 1.35, 2, { rise: 0.35 }), ...residence(north, 5.4),
    ...door(north, 2.2, 0.15, 1.1, 2.4, PAINT), ...square(north, 2.2, 3.7, 1.2, 1.5, 2), ...square(north, 2.2, 7, 1.2, 1.5, 2), ...square(north, 2.2, 10.2, 1.2, 0.75, 2, { plain: true }), ...column(north, -0.7, 2), ...pipe(north, 7.4, 11.9),
    ...dormer(north, -14.4, 12), ...dormer(north, 5.4, 12, 3), ...dormer(north, 10.6, 12),
    ...foot(fN, -8.2, -2.2, 1.5), ...canted(fN, -5.2, { w: 3.4, front: 2, out: 0.8, y0: 4.6, y1: 13.9, rows: [ROWS[1], ROWS[2], [11.6, 1.3]], lights: 2, corbel: 0.75, pier: true, notches: true }), ...[-6.25, -4.15].flatMap((s) => pointed(fN, s, 1.95, 0.55, 1.55, 1, { rise: 0.32, hood: false })),
    ...parapet(fN, -8.2, -2.2, 14.4), ...parapet(fS, -8.2, -2.2, 14.4), ...parapet(W(-8.2), 21.4, 33.2, 14.4), ...parapet(E(-2.2), 21.4, 33.2, 14.4), gravel(-8.2, 21.4, -2.2, 33.2, 13.9), ...string(fN, -8.2, -2.2, 10.9), ...string(fS, -8.2, -2.2, 10.9),
    ...foot(lane, -20.4, 17, 1.55), ...eaves(lane, -20.4, -8.2, 11.9), ...eaves(lane, -2.2, 17, 11.9), ...[-18.8, -12.9, -10.2, -0.6, 2.9, 5].flatMap((s) => column(lane, s, 2)), ...residence(lane, -15.9), ...pipe(lane, 1.2, 11.9), ...pipe(lane, 6.5, 11.9),
    ...foot(fS, -8.2, -2.2, 1.55), ...canted(fS, -5.2, { w: 3.4, front: 2, out: 0.8, y0: 4.6, y1: 13.9, rows: [ROWS[1], ROWS[2], [11.6, 1.3]], lights: 2, corbel: 0.75, pier: true, notches: true }), ...[-6.25, -4.15].flatMap((s) => pointed(fS, s, 1.95, 0.55, 1.55, 1, { rise: 0.32, hood: false })),
    bar(lane, 7.6, 11.3, 0, 6.9, 0.75, LIME), bar(lane, 7.5, 11.4, 6.9, 7.1, 0.88, WEATHER), ...[7.6, 10.35].map((s) => bar(lane, s, s + 0.95, 7.05, 7.55, 0.75, LIME, 0.35)),
    ...[[1.9, 1.7], [4.4, 1.9]].map(([y, h]) => squareWindow(S(33.55), 9.45, y!, 3, h!, 4, 1, LIME, GLASS, { out: 0.1, bar: 0.14 })), ...[8.3, 12.6, 15].flatMap((s) => square(lane, s, 8.55, 1.35, 1.5, 2)), ...square(lane, 13.6, 1.95, 1.35, 1.65, 2), ...square(lane, 13.6, 5.25, 1.35, 1.6, 2),
    ...dormer(lane, -14.4, 12), ...dormer(lane, 4, 12), ...dormer(lane, 11.4, 12, 3),
    ...gable('u', -26.5, 21.6, 18, 32.8, 11.9, 3),
    ...stack(-3, 28.6, 1.1, 1.9, 17.8), ...stack(6.8, 28.6, 1, 1.5, 17), ...stack(-24.6, 27.4, 1.1, 1.5, 17.4), ...stack(-24.6, 9.2, 1, 1.4, 17),
  ];
};

const cornerBlock = (F: Face, s: number, w: number, y: number, from: number): RoofPart[] => [
  ...[-1, 1].flatMap((d) => { const c = s + d * (w / 2 - 0.45); return [...buttress(F, c, 0.9, from < 5 ? [[9.2, 0.36], [y, 0.18]] : [[y, 0.18]], true, from), cap(F, c, 0.9, y, -0.7, 0.22, 0.5)]; }),
  ...nearOnly([bar(F, s - 0.55, s + 0.55, Math.max(from + 0.4, 8.9), y - 0.75, 0.05, LIME), bar(F, s - 0.55, s + 0.55, Math.max(from + 0.2, 8.7), Math.max(from + 0.4, 8.9) + 0.05, 0.18, WEATHER), ...ring(F, s, 0.72, y - 2.1, 0.32, 0.12, 0, 0.13, WEATHER, 2),
    ...range(4).map((i) => { const a = (i * Math.PI) / 2, x = s + 0.2 * Math.cos(a), q = y - 1.25 + 0.2 * Math.sin(a); return F.solid([[x - 0.12, q], [x, q - 0.12], [x + 0.12, q], [x, q + 0.12]], 0, 0.12, WEATHER); })]),
];
const NAVE = [9.75, 14.25, 18.7];
const chapel = (): RoofPart[] => {
  const F = E(28.5), T = E(29.7), Q = W(17), end = S(34.2), C = 25.15;
  const louvred = (B: Face, s: number): RoofPart[] => [
    B.solid(gothic(s, 17.4, 1.15, 20.3, 0.85), -0.05, 0.1, LOUVRE),
    ...nearOnly([...range(10).map((i) => bar(B, s - 0.56, s + 0.56, 17.5 + i * 0.31, 17.64 + i * 0.31, 0.17, VOID)), bar(B, s - 0.05, s + 0.05, 17.4, 20.9, 0.22, LIME), ...ring(B, s, 1.15, 20.3, 0.85, 0.2, -0.05, 0.3, LIME), ...ring(B, s - 0.29, 0.44, 19.95, 0.25, 0.08, 0, 0.21, LIME, 2), ...ring(B, s + 0.29, 0.44, 19.95, 0.25, 0.08, 0, 0.21, LIME, 2)]),
  ];
  const belfryFace = (B: Face, s: number): RoofPart[] => [
    bar(B, s - 2.05, s + 2.05, 16.9, 21.65, 0.05, LIME), setOff(B, s, 4.1, 16.9, 0.02, 0.2, 0.35), ...louvred(B, s - 0.95), ...louvred(B, s + 0.95), ...nearOnly([bar(B, s - 0.1, s + 0.1, 17.2, 21.4, 0.3, LIME), bar(B, s - 2.1, s + 2.1, 21.6, 21.8, 0.24, WEATHER), bar(B, s - 4.2, s + 4.2, 22.3, 22.5, 0.2, WEATHER)]),
    ...[-1, 1].flatMap((d) => [...buttress(B, s + d * 3.78, 1.15, [[17.6, 0.38], [22.3, 0.2]], false, 13)]),
    ...crenel(B, [[s - 3.2, s + 3.2, 23.1], [s - 1.2, s + 1.2, 23.7], [s - 3.2, s - 1.9, 23.45], [s + 1.9, s + 3.2, 23.45]]),
    ...nearOnly([bar(B, s - 1.27, s + 1.27, 23.68, 23.84, 0.12, WEATHER, -0.72), ...[-1, 1].map((d) => bar(B, s + d * 2.55 - 0.7, s + d * 2.55 + 0.7, 23.43, 23.58, 0.12, WEATHER, -0.72))]),
  ];
  const [u0, v0, u1, v1] = [18.6, 21.9, 27.6, 30.7];
  return [
    ...foot(F, 8.1, 34.2, 1.45), ...foot(T, 21, 29.3, 1.45), ...string(F, 8.1, 21, 3.5), ...string(T, 21, 29.3, 3.5), ...eaves(F, 8.1, 21, 12.4, 1), ...eaves(F, 29.3, 34.2, 12.4, 1),
    ...NAVE.flatMap((s) => [...pointed(F, s, 6.5, 2.7, 4.8, 4, { rise: 1.35 }), ...pointed(F, s, 0.12, 2.3, 1.25, 4, { rise: 0.45, sill: false, heads: 0.5 })]), ...[12, 16.45].flatMap((s) => capped(F, s, 0.85, [[3.5, 0.85], [6.6, 0.62], [11.4, 0.4]], 12.75)),
    ...pointed(T, C, 5.9, 3.9, 5.9, 5, { rise: 1.95 }), ...[21.75, 28.55].flatMap((s) => buttress(T, s, 1.3, [[3.5, 0.7], [11.3, 0.45]])),
    ...[-1, 1].map((d) => hull(STONE, ...[28.3, 29.72].flatMap((u): UV3[] => [[u, C, 13.1], [u, C + d * 2.9, 13.1], [u, C, 15.5], [u, C + d * 2.9, 13.3]]))), ...[-1, 1].map((d) => hull(WEATHER, ...[27.6, 29.85].flatMap((u): UV3[] => [[u, C, 15.35], [u, C, 15.75], [u, C + d * 3, 13.15], [u, C + d * 3, 13.5]]))), ...[-1, 1].map((d) => box(28, C + d * 3.55 - 0.65, 29.85, C + d * 3.55 + 0.65, 13.15, 13.45, WEATHER)),
    ...square(F, 31.6, 9.2, 0.6, 1.35, 1), ...nearOnly(ring(F, 31.6, 0.42, 10.15, 0.25, 0.1, 0, 0.23, LIME, 2)), ...buttress(F, 33.75, 0.85, [[3.5, 0.7], [9.5, 0.45], [12, 0.3]]), ...nearOnly([bar(F, 30.05, 30.17, 0.2, 12.4, 0.2, COPPER, 0.05)]),
    ...foot(end, 17, 19.6, 1.45), ...foot(end, 26.4, 28.5, 1.45), ...pointed(end, 22.9, 5.1, 5.6, 6.6, 6, { rise: 2.7 }),
    { ...end.solid(gothic(22.9, 0.1, 5, 1.7, 1.5), -0.05, 0.08, IRON), glass: GLASS, bands: [-1.75, 0, 1.75].map((d) => ({ from: end.at3(22.9 + d, 0.08, 0.35), to: end.at3(22.9 + d, 0.08, 3.1), width: 1.62 })) },
    bar(end, 20.3, 25.5, 0, 0.12, 0.5, WEATHER), ...ring(end, 22.9, 5, 1.7, 1.5, 0.5, -0.05, 0.3, LIME, 4), ...[-1, 1].map((d) => bar(end, 22.9 + d * 2.72 - 0.24, 22.9 + d * 2.72 + 0.24, 0, 1.72, 0.3, LIME)),
    ...nearOnly([end.solid([[21.85, 2.2], [23.95, 2.2], [23.95, 2.92], [22.9, 3.08], [21.85, 2.92]], 0.1, 0.18, '#6d6a57'), ...range(3).map((i) => bar(end, 22.15 + (i === 1 ? -0.1 : 0.1), 23.65 + (i === 1 ? 0.1 : -0.1), 2.33 + i * 0.2, 2.41 + i * 0.2, 0.2, '#c9b98c')),
      ...[-0.9, 0, 0.9].map((d) => bar(end, 22.9 + d - 0.03, 22.9 + d + 0.03, 0.1, 2.2, 0.17, IRON)), ...range(4).map((i) => bar(end, 20.45, 25.35, 0.55 + i * 0.45, 0.58 + i * 0.45, 0.155, IRON))]),
    ...[17.7, 28].flatMap((s) => buttress(end, s, 0.95, [[2, 0.8], [8.6, 0.5], [12, 0.3]])),
    ...NAVE.flatMap((s) => pointed(Q, s, 7.5, 2.7, 3.8, 4, { rise: 1.35, sill: false, heads: 0.45 })), ...[12, 16.45, 20.95].flatMap((s) => capped(Q, s, 0.85, [[12.75, 0.42]], 12.75, 7)), ...eaves(Q, 8.1, 21.6, 12.4, 1),
    ...pointed(N(4.8), 22.75, 8.6, 2.9, 4.6, 4, { rise: 1.45 }),
    ...cornerBlock(E(29.2), 6.3, 3.6, 14.4, 0), ...cornerBlock(N(4.5), 27.55, 3.3, 14.4, 8.9), ...cornerBlock(W(16.4), 6.3, 3.6, 14.4, 7.1), ...cornerBlock(N(4.5), 18, 3.2, 14.4, 8.4),
    ...gable('v', 17, 4.8, 28.5, 34.2, 12.4, 4, [-1, 1]),
    ...belfryFace(E(u1), 26.3), ...belfryFace(W(u0), 26.3), ...belfryFace(N(v0), 23.1), ...belfryFace(S(v1), 23.1),
    ...[[u0, v0], [u1 - 1.3, v0], [u0, v1 - 1.3], [u1 - 1.3, v1 - 1.3]].flatMap(([u, v]) => { RUBBLE.push({ outline: plan(u!, v!, u! + 1.3, v! + 1.3), top: 24.4 }); return [box(u! - 0.07, v! - 0.07, u! + 1.37, v! + 1.37, 24.38, 24.54, WEATHER)]; }), gravel(u0, v0, u1, v1, 22.4),
    ...nearOnly([bar(N(v0), 25.6, 25.75, 15, 22.4, 0.3, COPPER, 0.05)]),
  ];
};

const SHELVES = [-21.4, -26.1, -30.9, -35.7, -40.4];
const library = (): RoofPart[] => {
  const F = E(28.5), Q = W(17), north = N(-47.4), M = W(7.3), k = E(29.2);
  const tiered = (G: Face, s: number, y: number, w: number, h: number, n: number): RoofPart[] => [squareWindow(G, s, y, w, h, n, 2, LIME, GLASS, { out: 0.1, bar: 0.13 }),
    ...nearOnly([bar(G, s - w / 2 - 0.3, s + w / 2 + 0.3, y - 0.12, y + h + 0.3, 0.05, LIME), ...quoins(G, s, w + 0.55, y - 0.1, y + h), bar(G, s - w / 2 - 0.3, s + w / 2 + 0.3, y - 0.3, y - 0.05, 0.28, WEATHER), bar(G, s - w / 2 - 0.4, s + w / 2 + 0.4, y + h + 0.24, y + h + 0.4, 0.3, WEATHER),
      ...range(n + 1).map((i) => bar(G, s - w / 2 + (i * w) / n - 0.06, s - w / 2 + (i * w) / n + 0.06, y, y + h, 0.24, LIME)), bar(G, s - w / 2, s + w / 2, y + h / 2 - 0.08, y + h / 2 + 0.08, 0.24, LIME),
      ...range(n).flatMap((i) => [h / 2, h].flatMap((q) => ring(G, s - w / 2 + ((i + 0.5) * w) / n, w / n - 0.2, y + q - 0.42, 0.26, 0.09, 0, 0.22, LIME, 2)))])];
  return [
    ...foot(F, -42.7, -19.3, 1.5), ...parapet(F, -42.7, -19.3, 12.4), ...SHELVES.flatMap((s) => bosses(F, s - 1.95, s + 1.95, 10.4, 5)),
    ...SHELVES.flatMap((s) => [...square(F, s, 1.65, 3.1, 2.95, 4, { label: true }), ...(s === SHELVES[2] ? [] : tiered(F, s, 5.75, 2.95, 4, 4))]),
    ...SHELVES.slice(1).flatMap((s, i) => capped(F, (s + SHELVES[i]!) / 2, 0.8, [[1.5, 1.1], [6.7, 0.92], [10.6, 0.6]], 12.6)),
    ...canted(F, SHELVES[2]!, { w: 3.7, front: 2.6, out: 1, y0: 5.55, y1: 10.75, rows: [[5.95, 1.9], [8.15, 1.9]], lights: 3, colour: LIME, corbel: 0.65, notches: true }),
    ...foot(k, -19.3, -15.7, 1.5), ...cornerBlock(k, -17.5, 3.6, 14.4, 0), ...cornerBlock(S(-15.7), 27.55, 3.3, 14.4, 8.9), ...cornerBlock(W(16.4), -17.5, 3.6, 14.4, 8.4), ...cornerBlock(S(-15.7), 18, 3.2, 14.4, 8.4),
    ...foot(k, -47.7, -42.7, 1.5), ...pointed(k, -45.2, 5.75, 1.6, 4, 2, { rise: 0.95 }), ...square(k, -45.2, 1.65, 1.6, 2.95, 2, { label: true }), ...bosses(k, -46.4, -44, 10.4, 3), ...parapet(k, -47.7, -42.7, 14.3),
    ...[-47.15, -43.25].flatMap((s) => buttress(k, s, 0.95, [[1.5, 0.7], [10.2, 0.45], [14.4, 0.2]], true)), ...buttress(N(-47.7), 28.6, 1, [[1.5, 0.7], [10.2, 0.45], [13.4, 0.2]]),
    ...gable('v', 17, -47.4, 28.5, -15.8, 12.2, 4.2, [-1, 1]),
    ...pointed(north, 22.6, 4.9, 5.2, 6.7, 6, { rise: 2.5, transom: 7.6 }), ...[20.2, 25].flatMap((s) => square(north, s, 1.65, 1.9, 1.9, 3)), ...foot(north, 7.3, 25.9, 1.5),
    ...pointed(S(-15.8), 22.75, 8.5, 2.9, 4.6, 4, { rise: 1.45 }),
    ...[-21.4, -26.1, -30.6].flatMap((s) => square(Q, s, 9.1, 2.6, 1.8, 4)), ...[-23.7, -28.5].flatMap((s) => capped(Q, s, 0.8, [[12.5, 0.42]], 12.5, 8.3)), ...eaves(Q, -33.1, -19.3, 12.2, 0.9),
    ...[-35.4, -40.3, -45.1].flatMap((s) => [...pointed(M, s, 5.7, 3.2, 5.6, 4, { rise: 0.95, transom: 8.2 }), ...square(M, s, 1.65, 3.1, 2.8, 4, { label: true })]), ...[-33.55, -37.85, -42.7, -47].flatMap((s) => capped(M, s, 0.85, [[1.5, 0.95], [6, 0.75], [10.4, 0.45]], 13)),
    ...foot(M, -47.4, -33.1, 1.5), ...[M].flatMap((G) => parapet(G, -47.4, -33.1, 12.95)), ...parapet(N(-47.4), 7.3, 17, 12.95), ...parapet(S(-33.1), 7.3, 17, 12.95), gravel(7.3, -47.4, 17.2, -33.1, 12.3),
    ...pointed(north, 11.8, 5.7, 2.4, 5.2, 3, { rise: 0.85 }), ...square(north, 11.8, 1.65, 2.3, 2.2, 3), ...buttress(north, 7.8, 0.95, [[1.5, 0.8], [6, 0.6], [10.4, 0.4]]), ...buttress(north, 16.6, 0.95, [[1.5, 0.8], [6, 0.6], [11, 0.4]]), ...slit(S(-33.1), 8.9, 5.9, 0.6, 2),
  ];
};

const porch = (): RoofPart[] => {
  const F = E(26.5), P = E(27.6), H = E(25), C = PORCH_V, y = 0.5;
  return [
    { ...F.solid(gothic(C, 3.5, 3.35, 4.45, 1.75), -0.05, 0.05, LIME), glass: GLASS, bands: [-1.33, -0.75, 0, 0.75, 1.33].map((d) => ({ from: F.at3(C + d, 0.05, 3.6), to: F.at3(C + d, 0.05, 6.1), width: Math.abs(d) > 1 ? 0.42 : 0.62 })) },
    ...[0, 1].flatMap((i) => ring(F, C, 3.35 + i * 0.5, 4.45, 1.75 + i * 0.2, 0.28, -0.05, 0.3 + i * 0.22, i ? WEATHER : LIME, 4)), ...[-1, 1].map((d) => bar(F, C + d * 1.9 - 0.24, C + d * 1.9 + 0.24, y, 4.47, 0.42, LIME)),
    ...nearOnly([-1.05, -0.37, 0.37, 1.05].map((d) => bar(F, C + d - 0.05, C + d + 0.05, 3.5, 4.45 + rises(d, 3.35, 1.75), 0.24, LIME))), ...nearOnly([-0.71, 0, 0.71].flatMap((d) => ring(F, C + d, 0.56, d ? 4.55 : 4.75, 0.24, 0.08, 0, 0.22, LIME, 2))),
    bar(F, C - 1.68, C + 1.68, y, 3.5, 0.2, LIME), F.solid(gothic(C, y + 0.12, 1.85, y + 1.85, 0.5), 0.1, 0.26, OAK), ...ring(F, C, 1.85, y + 1.85, 0.5, 0.12, 0.1, 0.4, LIME, 3), ...[-1.55, -1.07, 1.07, 1.55].flatMap((d) => nearOnly([bar(F, C + d - 0.12, C + d + 0.12, y, 3.65, 0.46, LIME), F.solid([[C + d - 0.15, 3.65], [C + d + 0.15, 3.65], [C + d, 3.95]], 0.05, 0.5, WEATHER)])),
    ...nearOnly([bar(F, C - 0.95, C + 0.95, 3.02, 3.42, 0.28, '#a99f88'), ...range(11).filter((i) => i !== 4).map((i) => bar(F, C - 0.8 + i * 0.152, C - 0.71 + i * 0.152, 3.12, 3.33, 0.31, '#5f5847')), bar(F, C - 0.012, C + 0.012, y + 0.12, y + 2.4, 0.28, IRON), ...range(7).map((i) => bar(F, C - 0.8 + i * 0.265, C - 0.785 + i * 0.265, y + 0.2, y + 1.85, 0.275, IRON)), bar(F, C - 0.9, C + 0.9, y + 1.0, y + 1.14, 0.29, '#5a3020'),
      ...[-1.31, 1.31].flatMap((d) => [bar(F, C + d - 0.09, C + d + 0.09, y + 1.75, y + 2.15, 0.4, IRON, 0.2)])]),
    ...bosses(F, C - 2.3, C + 2.3, 6.75, 5), ...parapet(F, C - 2.3, C + 2.3, 8.3), bar(F, C - 1.4, C + 1.4, 7.25, 8.75, 0.16, LIME, -0.4), bar(F, C - 1.5, C + 1.5, 8.75, 8.92, 0.28, WEATHER, -0.45),
    ...nearOnly([bar(F, C - 1.1, C + 1.1, 7.45, 8.5, 0.2, WEATHER), F.solid([[C, 7.55], [C + 0.32, 7.8], [C + 0.32, 8.4], [C - 0.32, 8.4], [C - 0.32, 7.8]], 0.18, 0.3, LIME), ...[-0.72, 0.72].map((d) => F.solid([[C + d, 7.7], [C + d + 0.22, 7.9], [C + d + 0.22, 8.35], [C + d - 0.22, 8.35], [C + d - 0.22, 7.9]], 0.18, 0.27, LIME))]),
    ...[C - 3.45, C + 3.45].flatMap((s) => [...foot(P, s - 1.15, s + 1.15, 1.65), ...nearOnly([bar(P, s - 0.36, s + 0.36, 6.55, 8.55, 0.06, LIME), bar(P, s - 0.45, s + 0.45, 6.35, 6.55, 0.18, WEATHER), ...ring(P, s, 0.5, 7.6, 0.25, 0.1, 0, 0.13, WEATHER, 2), ...range(4).map((i) => { const a = (i * Math.PI) / 2, x = s + 0.15 * Math.cos(a), q = 8.2 + 0.15 * Math.sin(a); return P.solid([[x - 0.1, q], [x, q - 0.1], [x + 0.1, q], [x, q + 0.1]], 0.02, 0.13, WEATHER); }),
      ...[-1, 1].map((d) => bar(P, s + d * 1.02 - 0.13, s + d * 1.02 + 0.13, 1.6, 6.9, 0.14, STONE)), ...string(P, s - 1.15, s + 1.15, 8.75, 0.12, 0.1).flatMap(() => [])]),
      ...[-1, 1].flatMap((d) => [...pinnacle(26.95, s + d * 0.73, 0.42, 8.6, 8.95, 0.5), ...pinnacle(25.6, s + d * 0.73, 0.42, 8.6, 8.95, 0.5)])]),
    ...range(4).map((i) => box(26.5, C - 2.3 - (i ? 0.9 : 0), 28.6 + i * 0.36, C + 2.3 + (i ? 0.9 : 0), 0, 0.5 - i * 0.125, WEATHER)),
    ...[-1, 1].map((d) => hull(STONE, ...[C + d * 3.2, C + d * 3.75].flatMap((v): UV3[] => [[27.6, v, 0], [27.6, v, 1.15], [28.3, v, 1.15], [29.9, v, 0.45], [30.4, v, 0.45], [30.4, v, 0]]))),
    ...[C - 6.15, C + 6.15].flatMap((s) => pointed(H, s, 1.7, 2.5, 4.5, 4, { rise: 1.2 })), ...foot(H, -13.6, -10.3, 1.5), ...foot(H, -1.1, 2.4, 1.5), ...parapet(H, -15.7, -10.3, 8.6), ...parapet(H, -1.1, 4.8, 8.6),
    ...[[-14.7, 1], [3.6, -1]].flatMap(([s, d]) => [...foot(E(27.8), s! - 1.1, s! + 1.1, 1.5), hull(WEATHER, [24.9, s! - 1.12, 9.35], [27.9, s! - 1.12, 9.35], [24.9, s! + 1.12, 9.35], [27.9, s! + 1.12, 9.35], [24.9, s! - d! * 1.12, 10.5], [27.9, s! - d! * 1.12, 10.5])]),
    gravel(10.4, -15.8, 25.2, 4.8, 8.2),
  ];
};

const offices = (): RoofPart[] => {
  const F = W(10.4), C = PORCH_V + 0.3, stage = [[0.75, 1.05], [3.6, 0.72], [5.7, 0.45]] as const;
  const bay = (s: number): RoofPart[] => [...pointed(F, s, 1.25, 2.4, 2.95, 4, { rise: 0.9, heads: 0.6 }), ...square(F, s, 4.95, 1.95, 1.4, 3, { label: true })];
  return [
    ...foot(F, 1.3, 21.6, 1.05), ...foot(F, -33.1, -12.2, 1.05), ...string(F, 1.3, 21.6, 6.75), ...string(F, -33.1, -12.2, 7.6),
    ...[5.55, 9.95, 14.5].flatMap(bay), ...[-30.8, -26.1, -21.2, -16.4].flatMap(bay), ...[3.3, 7.75, 12.2, 16.9].flatMap((s) => buttress(F, s, 0.8, stage)), ...[-14.05, -18.6, -23.8, -28.4].flatMap((s) => buttress(F, s, 0.8, stage)),
    ...pointed(F, 19.2, 1.25, 2.4, 2.95, 4, { rise: 0.9 }), bar(F, 18.75, 19.65, 0.15, 2.7, 0.26, PAINT), bar(F, 18.55, 19.85, 0, 0.15, 0.6, WEATHER), ...square(F, 19.2, 4.95, 1.95, 1.4, 3, { label: true }), ...buttress(F, 21.2, 0.7, stage),
    ...parapet(F, 1.3, 21.6, 7.85), ...parapet(F, -33.1, -12.2, 8.8), gravel(10.4, 4.8, 17.2, 21.8, 7.1), gravel(10.4, -33.2, 17.2, -15.8, 8.4),
    ...crenel(F, [[C - 6.7, C + 6.6, 9], [C - 1.5, C + 1.5, 9.7], [C - 3.65, C - 2.45, 9.35], [C + 2.45, C + 3.65, 9.35]], -0.4, 0.3),
    ...nearOnly([bar(F, C - 1.57, C + 1.57, 9.7, 9.84, 0.4, WEATHER, -0.45), ...[-1, 1].flatMap((d) => [bar(F, C + d * 3.05 - 0.65, C + d * 3.05 + 0.65, 9.35, 9.48, 0.4, WEATHER, -0.45), bar(F, C + d * 5.25 - 1.3, C + d * 5.25 + 1.3, 9, 9.12, 0.4, WEATHER, -0.45)])]),
    ...pointed(W(10.1), C, 5.05, 3.2, 3.1, 6, { rise: 1.6, sill: false, heads: 0.45 }),
    ...[-1, 1].flatMap((d) => [...[4.1, 6.25].flatMap((q) => capped(W(10.1), C + d * q, 0.75, [[0.9, 0.75], [4.4, 0.6], [6.8, 0.42]], 9.6)), ...pointed(W(10.1), C + d * 5.2, 5.2, 0.55, 1.6, 1, { rise: 0.3, hood: false }), ...slit(W(10.1), C + d * 5.2, 1.7, 0.5, 1.4, true)]),
    { ...W(10.1).solid(gothic(C, 0.42, 2.6, 2.2, 0.85), -0.05, 0.08, IRON), glass: GLASS, bands: [-0.66, 0.66].map((d) => ({ from: W(10.1).at3(C + d, 0.08, 0.6), to: W(10.1).at3(C + d, 0.08, 2.9), width: 1.18 })) }, ...nearOnly(ring(W(10.1), C, 2.6, 2.2, 0.85, 0.25, -0.05, 0.25, LIME)),
  ];
};

const cloister = (): RoofPart[] => {
  const piers = [-13.45, -10.05, -6.65, -3.25, 0.15, 3.55, 6.95], u0 = -17, u1 = 10.1, floor = 0.42, spring = 2.95, rise = 0.95, top = 4.15, coping = 4.85;
  const over = (F: Face, s0: number, s1: number, w: number): RoofPart[] => {
    const c = (s0 + s1) / 2, pts = curve(c, w, spring, rise, 2);
    return [...pts.slice(1).map((p, i) => F.solid([pts[i]!, p, [p[0], top], [pts[i]![0], top]], -0.5, 0, STONE)), bar(F, s0, c - w / 2, floor, top, 0, STONE, -0.5), bar(F, c + w / 2, s1, floor, top, 0, STONE, -0.5), ...nearOnly([...ring(F, c, w, spring, rise, 0.24, -0.55, 0.1, LIME, 3), ...[-1, 1].map((d) => bar(F, c + d * (w / 2 + 0.11) - 0.13, c + d * (w / 2 + 0.11) + 0.13, floor, spring, 0.08, LIME, -0.55))])];
  };
  const side = (F: Face): RoofPart[] => [
    bar(F, u0, u1, top - 0.02, coping, 0, STONE, -0.45), bar(F, u0, u1, coping, coping + 0.14, 0.12, WEATHER, -0.55), ...string(F, u0, u1, top + 0.05),
    ...piers.flatMap((s) => [...buttress(F, s, 0.8, [[0.9, 0.62], [2.6, 0.5], [3.75, 0.32]])]),
    ...piers.slice(1).flatMap((s, i) => {
      const c = (s + piers[i]!) / 2, w = 2.36, lw = w / 4;
      return [
        ...over(F, piers[i]!, s, w), bar(F, c - w / 2, c + w / 2, floor - 0.42, 1.3, 0, STONE, -0.5), bar(F, c - w / 2, c + w / 2, 1.3, 1.42, 0.12, WEATHER, -0.58),
        ...[-1, 0, 1].map((d) => bar(F, c + d * lw - 0.06, c + d * lw + 0.06, 1.4, spring + rises(d * lw, w, rise), -0.16, LIME, -0.36)),
        ...nearOnly(range(4).flatMap((j) => { const m = c - w / 2 + (j + 0.5) * lw; return [...ring(F, m, lw - 0.12, spring - 0.1, 0.24, 0.08, -0.33, -0.19, LIME, 2), bar(F, m - 0.04, m + 0.04, spring + 0.18, spring + rises(m - c, w, rise), -0.2, LIME, -0.32)]; })),
      ];
    }),
    ...over(F, u0, piers[0]!, 2), ...over(F, piers.at(-1)!, u1, 2.3), ...[-15.2, 8.5].map((s) => bar(F, s - 1.2, s + 1.2, 0, 0.21, 0.42, WEATHER, -0.2)),
  ];
  const south = S(-2.9), north = N(-7.9), vm = -5.4;
  const rib = (a: UV2, b: UV2, w: number, drop: number, k = 4): RoofPart[] => {
    const len = Math.hypot(b[0] - a[0], b[1] - a[1]), n: UV2 = [(-(b[1] - a[1]) * w) / 2 / len, ((b[0] - a[0]) * w) / 2 / len];
    const q = range(2 * k + 1).map((i): UV3 => { const f = i / (2 * k); return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, spring - 0.1 + rises((f - 0.5) * 2, 2, 4.02 - spring)]; });
    return nearOnly(q.slice(1).map((p, i) => hull(LIME, ...[q[i]!, p].flatMap(([u, v, y]) => [-1, 1].flatMap((d): UV3[] => [[u + d * n[0], v + d * n[1], y - drop], [u + d * n[0], v + d * n[1], y + 0.12]])))));
  };
  const ends = [u0, ...piers, u1];
  return [
    ...side(south), ...side(north), box(u0 - 0.01, -7.9, 10.1, -2.9, 0.3, 0.44, PAVING), box(u0, -7.6, u1, -3.2, top - 0.05, top + 0.2, '#8f8674'), gravel(u0 - 0.35, -7.8, u1 + 0.35, -3, top + 0.2),
    ...piers.flatMap((u) => rib([u, -7.4], [u, -3.4], 0.4, 0.22)), ...ends.slice(1).flatMap((u, i) => [...rib([ends[i]!, -7.4], [u, -3.4], 0.14, 0.1), ...rib([ends[i]!, -3.4], [u, -7.4], 0.14, 0.1)]),
    ...nearOnly(ends.slice(1).map((u, i) => box((u + ends[i]!) / 2 - 0.16, vm - 0.16, (u + ends[i]!) / 2 + 0.16, vm + 0.16, 3.72, 3.95, LIME))),
  ];
};

const fountain = (): RoofPart[] => {
  const kerb = (r: number): LocalXZ[] => range(12).map((i) => uv(FOUNTAIN.u + r * Math.cos((i * Math.PI) / 6), FOUNTAIN.v + r * Math.sin((i * Math.PI) / 6)));
  const c = uv(FOUNTAIN.u, FOUNTAIN.v), C = '#a9a598', tier = (r0: number, y0: number, r1: number, y1: number, col = C): RoofPart => loft(circle(c, r0, 8), y0, circle(c, r1, 8), y1, col);
  return [
    loft(kerb(2.08), 0, kerb(2.04), 0.24, C), loft(kerb(1.75), 0.2, kerb(1.5), 0.34, '#4d5b3a'), tier(0.42, 0.2, 0.3, 0.5), tier(0.2, 0.5, 0.2, 1), tier(0.3, 0.95, 0.72, 1.15), tier(0.74, 1.15, 0.72, 1.25), tier(0.14, 1.2, 0.14, 1.55), tier(0.2, 1.5, 0.46, 1.66), tier(0.46, 1.66, 0.45, 1.73), tier(0.1, 1.7, 0.1, 1.98), tier(0.12, 1.95, 0.26, 2.12),
    ...nearOnly(range(16).map((i) => { const q = (i * Math.PI) / 8, r = i % 2 ? 1.4 : 1.05, [x, z] = [c[0] + r * Math.cos(q), c[1] + r * Math.sin(q)]; return loft(circle([x, z], 0.17, 5), 0.3, circle([x, z], 0.1, 5), 0.52, i % 3 ? '#c9c3b4' : '#a4415a'); })),
  ];
};

export default {
  osm: 'r2032',
  name: 'Knox College',
  style: 'blank', wall: STONE, roof: SLATE, trim: LIME, glass: GLASS,
  surface: 'rough-stone', mortar: '#a39d8c',
  roofParts: [...tower(), ...common(), ...dining(), ...residences(), ...chapel(), ...library(), ...porch(), ...offices(), ...cloister(), ...fountain()],
} satisfies BuildingProfile;
