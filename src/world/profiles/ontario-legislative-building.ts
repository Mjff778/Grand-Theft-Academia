import type { BuildingProfile, LocalXZ, RoofPart } from '../appearance/profile.ts';
import type { CrystalPoint } from '../appearance/parts/crystal.ts';
import { AXIS, BOWS, DRUM, DRUM_TOP, EAVES, LEDGE, NORTH, PORCH, rect, round, SHAFT, SIDE, SQUARE_TOP, STACK_TOP, STACKS, TOWERS, uv, type UV } from './kit/legislature-plan.ts';
import { nearOnly } from './kit/near-only.ts';
import { archOutline, corbels, face, loft, ringStones, roundWindow, shaft, squareWindow, type Face } from './kit/stonework.ts';


const STONE = '#7f6357';
const RED = '#7f5445';
const NORTH_STONE = '#8e604f';
const DRESS = '#84685c';
const CARVED = '#795848', BOSS = '#6e5043';
const DARK = '#634b41';
const SLATE = '#595b5d';
const COPPER = '#4c6359';
const VERDIGRIS = '#6f9a88';
const GUTTER = '#3c423f';
const JOINT = '#614a40', IRON = '#2c2f31', GLASS = '#2b3137', SASH = '#40322b', GREEN_SASH = '#3f5147';
const SKY = '#6f8a94';
const DECK = '#8a6152';
const VOID = '#1b1a1a', OAK = '#5a3826', PAVING = '#86655a';

type UV3 = readonly [u: number, v: number, y: number];
const p3 = ([u, v, y]: UV3): CrystalPoint => { const [x, z] = uv(u, v); return [x, y, z]; };
const hull = (colour: string, ...pts: UV3[]): RoofPart => ({ type: 'crystal', colour, corners: pts.map(p3) });
const plan = (pts: readonly UV[]): LocalXZ[] => pts.map(([u, v]) => uv(u, v));
const at = (u0: number, v0: number, u1: number, v1: number): LocalXZ[] => plan(rect(u0, v0, u1, v1));
const box = (u0: number, v0: number, u1: number, v1: number, y0: number, y1: number, colour: string): RoofPart => ({ type: 'block', outline: at(u0, v0, u1, v1), y: y0, height: y1 - y0, colour });
const S = (v: number): Face => face(uv(0, v), uv(100, v), uv(0, v - 10)), N = (v: number): Face => face(uv(0, v), uv(100, v), uv(0, v + 10));
const E = (u: number): Face => face(uv(u, 0), uv(u, 100), uv(u - 10, 0)), W = (u: number): Face => face(uv(u, 0), uv(u, 100), uv(u + 10, 0));
const range = (n: number): number[] => Array.from({ length: n }, (_, i) => i);
const spread = (a: number, b: number, n: number): number[] => range(n).map((i) => (n === 1 ? (a + b) / 2 : a + ((b - a) * i) / (n - 1)));
const bar = (F: Face, s0: number, s1: number, y0: number, y1: number, out: number, colour: string, t0 = -0.1): RoofPart => F.solid([[s0, y0], [s1, y0], [s1, y1], [s0, y1]], t0, out, colour);
const string = (F: Face, s0: number, s1: number, y: number, h = 0.3, out = 0.24, colour = DARK): RoofPart => bar(F, s0, s1, y, y + h, out, colour);

interface Look { stone?: string; sash?: string; hood?: number; sill?: boolean; out?: number; bars?: boolean }
const sash = (F: Face, s: number, y: number, w: number, h: number, o: Look = {}): RoofPart[] => {
  const { stone = DRESS, sash: wood = SASH, sill = true, out = 0.14, bars = w > 1.5 } = o;
  return [
    squareWindow(F, s, y, w, h, 1, 1, wood, GLASS, { out, bar: 0.16 }),
    ...nearOnly([
      bar(F, s - w / 2, s + w / 2, y + h * 0.56, y + h * 0.56 + 0.09, out + 0.08, wood, out - 0.05), ...(bars ? [bar(F, s - 0.035, s + 0.035, y + h * 0.56, y + h - 0.08, out + 0.08, wood, out - 0.05)] : []),
      ...[-1, 1].map((d) => bar(F, s + d * (w / 2 + 0.11) - 0.13, s + d * (w / 2 + 0.11) + 0.13, y - 0.05, y + h, out + 0.14, stone)), bar(F, s - w / 2 - 0.34, s + w / 2 + 0.34, y + h - 0.02, y + h + 0.4, out + 0.17, stone),
      ...(sill ? [bar(F, s - w / 2 - 0.26, s + w / 2 + 0.26, y - 0.27, y, out + 0.2, DARK)] : []),
    ]),
  ];
};
const arched = (F: Face, s: number, y: number, w: number, h: number, o: Look = {}): RoofPart[] => {
  const { stone = DRESS, sash: wood = SASH, hood = 0.5, sill = true, out = 0.14, bars = w > 1.5 } = o, spring = y + h - w / 2, k = w > 1.6 ? 6 : 4;
  return [
    ...roundWindow(F, s, y, w, h, wood, GLASS, { out, k, bar: 0.1, bars, rail: h > 2 }),
    ...nearOnly([
      ...ringStones(F, s, w, spring, stone, { deep: 0.17, out: out + 0.2, k }), ...(hood ? ringStones(F, s, w + 0.34, spring, DRESS, { deep: hood, out: out + 0.03, k: k + 1 }) : []),
      ...[-1, 1].map((d) => bar(F, s + d * (w / 2 + 0.08) - 0.1, s + d * (w / 2 + 0.08) + 0.1, y - 0.05, spring, out + 0.14, stone)),
      ...(sill ? [bar(F, s - w / 2 - 0.26, s + w / 2 + 0.26, y - 0.27, y, out + 0.2, DARK)] : []),
    ]),
  ];
};
const sashes = (F: Face, list: readonly number[], y: number, w: number, h: number, o: Look = {}): RoofPart[] => list.flatMap((s) => sash(F, s, y, w, h, o));
const arches = (F: Face, list: readonly number[], y: number, w: number, h: number, o: Look = {}): RoofPart[] => list.flatMap((s) => arched(F, s, y, w, h, o));
const cellar = (F: Face, list: readonly number[], w = 1.5): RoofPart[] => list.map((s) => squareWindow(F, s, 0.35, w, 1, 1, 1, SASH, GLASS, { out: 0.26, bar: 0.14 }));
const ribs = (F: Face, list: readonly number[], y0: number, y1: number, w = 0.7, colour = DRESS): RoofPart[] => nearOnly(list.flatMap((s) => range(3).map((i) => bar(F, s + ((i - 1) * w) / 3 - w * 0.12, s + ((i - 1) * w) / 3 + w * 0.12, y0, y1, 0.24, colour))));
const carved = (F: Face, s0: number, s1: number, y0: number, y1: number, colour = CARVED, step = 0.55): RoofPart[] => {
  const n = Math.max(1, Math.round((s1 - s0) / step)), m = Math.max(1, Math.round((y1 - y0) / step)), a = (s1 - s0) / n, b = (y1 - y0) / m;
  return nearOnly([bar(F, s0, s1, y0, y1, 0.09, colour), ...range(n * m).map((i) => {
    const s = s0 + ((i % n) + 0.5) * a, y = y0 + (Math.floor(i / n) + 0.5) * b, r = Math.min(a, b) * 0.4;
    return F.solid([[s - r, y], [s, y - r], [s + r, y], [s, y + r]], 0.05, 0.16, i % 2 ? STONE : BOSS);
  })]);
};
const courses = (F: Face, s0: number, s1: number, y0: number, y1: number, h = 0.42): RoofPart[] => nearOnly(range(Math.floor((y1 - y0) / h)).flatMap((i) => { const y = y0 + i * h; return [bar(F, s0, s1, y - 0.015, y + 0.015, 0.012, JOINT), ...range(Math.floor((s1 - s0) / 0.8)).map((j) => s0 + 0.35 + ((i % 2) * 0.4 + j * 0.8)).filter((s) => s < s1).map((s) => bar(F, s - 0.015, s + 0.015, y, y + h, 0.012, JOINT))]; }));
const foot = (F: Face, s0: number, s1: number, y = 1.7): RoofPart[] => nearOnly([bar(F, s0, s1, 0, y, 0.17, STONE), bar(F, s0, s1, y, y + 0.16, 0.12, DRESS)]);
const eaves = (F: Face, s0: number, s1: number, y: number, dormers: readonly number[] = [], gap = 3.1): RoofPart[] => {
  const cuts = [s0, ...[...dormers].sort((a, b) => a - b).flatMap((s) => [s - gap / 2, s + gap / 2]), s1];
  return range(cuts.length / 2).flatMap((i) => { const a = cuts[2 * i]!, b = cuts[2 * i + 1]!; return b - a > 0.2 ? [bar(F, a, b, y - 0.45, y - 0.12, 0.3, DARK), bar(F, a, b, y - 0.14, y + 0.22, 0.48, GUTTER)] : []; });
};

const hipped = (foot: readonly UV[], y: number, head: readonly UV[], top: number, colour = SLATE): RoofPart[] => {
  const near = (p: UV): UV => [...head].sort((a, b) => Math.hypot(a[0] - p[0], a[1] - p[1]) - Math.hypot(b[0] - p[0], b[1] - p[1]))[0]!;
  return [loft(plan(foot), y, plan(head), top, colour), ...nearOnly(foot.map((p) => { const q = near(p); return hull(COPPER, ...([[p, y], [q, top]] as [UV, number][]).flatMap(([[a, b], h]): UV3[] => [[a - 0.13, b, h], [a + 0.13, b, h], [a, b - 0.13, h], [a, b + 0.13, h], [a, b, h + 0.16]])); }))];
};
const ridged = (along: 'u' | 'v', a: number, b: number, c0: number, c1: number, y: number, top: number, over = 0.45, colour = SLATE): RoofPart => {
  const m = (c0 + c1) / 2, fall = ((top - y) / ((c1 - c0) / 2)) * over, P = (e: number, c: number, h: number): UV3 => (along === 'u' ? [e, c, h] : [c, e, h]);
  return hull(colour, ...[a, b].flatMap((e) => [P(e, c0 - over, y - fall + 0.05), P(e, c1 + over, y - fall + 0.05), P(e, m, top)]));
};
const rod = (u: number, v: number, y: number, h: number, r = 0.1): RoofPart[] => [loft(plan(round(u, v, r, 5)), y - 0.2, [uv(u, v)], y + h, IRON), ...nearOnly([loft(plan(round(u, v, r * 2.4, 6)), y + h * 0.3, plan(round(u, v, r * 1.6, 6)), y + h * 0.5, IRON), loft(plan(round(u, v, r * 3, 6)), y - 0.2, plan(round(u, v, r * 1.4, 6)), y + h * 0.18, COPPER)])];
const gable = (F: Face, s0: number, s1: number, y: number, peak: number, back: number, o: { wall?: string; cope?: string; shoulders?: number; bands?: string } = {}): RoofPart[] => {
  const { wall = STONE, cope = DRESS, shoulders = 0, bands } = o, m = (s0 + s1) / 2, h = (s1 - s0) / 2, rise = (peak - y) / h;
  return [
    F.solid([[s0, y - 0.3], [s1, y - 0.3], [s1, y], [m, peak], [s0, y]], -0.7, 0.12, wall),
    F.solid([[s0, y - 0.6], [s1, y - 0.6], [m, peak - 0.6]], -back, -0.6, SLATE),
    ...[-1, 1].map((d) => F.solid([[m + d * h * 1.03, y - 0.1], [m + d * h * 1.03, y + 0.42], [m, peak + 0.42], [m, peak - 0.1]], -0.8, 0.3, cope)),
    F.solid([[m - 0.3, peak], [m + 0.3, peak], [m + 0.24, peak + 0.8], [m - 0.24, peak + 0.8]], -0.55, 0.2, cope), F.solid(range(8).map((i): [number, number] => [m + 0.45 * Math.cos((i * Math.PI) / 4), peak + 1.1 + 0.45 * Math.sin((i * Math.PI) / 4)]), -0.4, 0.05, cope),
    ...nearOnly(range(Math.max(0, Math.floor((peak - y - 0.8) / 0.42))).map((i) => { const b = y + 0.15 + i * 0.42, e = h - (b + 0.36 - y) / rise - 0.25, tone = bands && i % 6 === 4 ? bands : i % 2 ? DARK : STONE; return e > 0.3 ? bar(F, m - e, m + e, b, b + (tone === DARK ? 0.04 : 0.34), tone === DARK ? 0.125 : 0.15, tone) : null; }).filter((p): p is RoofPart => p !== null)),
    ...(shoulders ? [s0, s1].flatMap((s) => column(F.at(s, -0.1), 0.5, y - shoulders, y + 3.4, 0.55)) : []),
  ];
};
function column(c: LocalXZ, r: number, y0: number, y1: number, pitch = 0.6): RoofPart[] {
  const ring = (q: number): LocalXZ[] => range(8).map((i): LocalXZ => [c[0] + q * Math.cos((i * Math.PI) / 4), c[1] + q * Math.sin((i * Math.PI) / 4)]), n = Math.floor((y1 - y0 - 1.6) / pitch);
  return [
    loft(ring(r), y0, ring(r), y1 - 0.5, STONE), loft(ring(r), y1 - 0.5, ring(r * 0.45), y1, DRESS),
    ...nearOnly([...range(Math.max(0, n)).map((i) => loft(ring(r * 1.13), y0 + 0.3 + i * pitch, ring(r * 1.13), y0 + 0.3 + (i + 0.76) * pitch, i % 3 === 1 ? DRESS : STONE)),
      loft(ring(r * 1.2), y1 - 1.35, ring(r * 1.2), y1 - 0.6, DRESS), loft(ring(r), y0 - 0.1, ring(r * 1.3), y0 + 0.3, DRESS)]),
  ];
}
const chimney = (u: number, v: number, w: number, d: number, y0: number, y1: number): RoofPart[] => [
  box(u - w / 2, v - d / 2, u + w / 2, v + d / 2, y0, y1 - 0.4, STONE), box(u - w / 2 - 0.12, v - d / 2 - 0.12, u + w / 2 + 0.12, v + d / 2 + 0.12, y1 - 0.45, y1, DARK),
  ...nearOnly([box(u - w / 2 - 0.12, v - d / 2 - 0.12, u + w / 2 + 0.12, v + d / 2 + 0.12, y1 - 2.4, y1 - 2.05, DRESS),
    ...range(5).flatMap((i) => [-1, 1].map((k) => box(u - w / 2 + ((i + 0.5) * w) / 5 - 0.07, v + (k * d) / 2 - 0.08, u - w / 2 + ((i + 0.5) * w) / 5 + 0.07, v + (k * d) / 2 + 0.08, y1 - 2.05, y1 - 0.45, DRESS)))]),
];
const dormer = (F: Face, s: number, y: number, o: { wall?: string; w?: number; rise?: number } = {}): RoofPart[] => {
  const { wall = RED, w = 3.1, rise = 1 } = o, h = w / 2, e = y + 3.4 * rise, peak = e + 2.7;
  return [
    F.solid([[s - h, y - 0.8], [s + h, y - 0.8], [s + h, e], [s, peak], [s - h, e]], -1.2, 0.14, wall),
    F.solid([[s - h, y - 0.8], [s + h, y - 0.8], [s + h, e - 0.35], [s, peak - 0.35], [s - h, e - 0.35]], -4.2 * rise, -1.1, SLATE),
    squareWindow(F, s, y - 0.55, w * 0.62, 3.3 * rise, 1, 1, SASH, GLASS, { out: 0.24, bar: 0.14 }),
    ...[-1, 1].map((d) => F.solid([[s + d * (h + 0.1), e - 0.3], [s + d * (h + 0.1), e + 0.05], [s, peak + 0.3], [s, peak - 0.15]], -1.25, 0.32, DRESS)),
    ...nearOnly([
      bar(F, s - 0.09, s + 0.09, y - 0.55, y - 0.55 + 3.3 * rise, 0.34, wall), bar(F, s - w * 0.31, s + w * 0.31, y + 1.55 * rise, y + 1.75 * rise, 0.34, wall), ...ringStones(F, s, w * 0.62, y + 2.75 * rise, DRESS, { deep: 0.36, out: 0.3, k: 6 }),
      F.solid(archOutline(s, y + 2.75 * rise, w * 0.6, y + 2.76 * rise, w * 0.3, 6), 0.1, 0.27, wall),
      ...[-1, 1].flatMap((d) => [F.solid([[s + d * h - 0.2, y - 0.5], [s + d * h + 0.2, y - 0.5], [s + d * h + 0.2, e + 0.5], [s + d * h, e + 1.25], [s + d * h - 0.2, e + 0.5]], -0.3, 0.36, DRESS)]), F.solid([[s - 0.12, peak], [s + 0.12, peak], [s, peak + 1]], -0.2, 0.1, DRESS),
    ]),
  ];
};

const tower = (u: number, v: number, from: number): RoofPart[] => {
  const ring = (r: number): LocalXZ[] => plan(round(u, v, r / Math.cos(Math.PI / 8), 8, Math.PI / 8));
  const dome = [[3.85, DRUM_TOP + 0.9], [3.8, DRUM_TOP + 1.9], [3.35, DRUM_TOP + 3.2], [2.5, DRUM_TOP + 4.2], [1.4, DRUM_TOP + 4.85], [0.75, DRUM_TOP + 5.05]] as const, faces = [S(v + DRUM), N(v - DRUM)], sides = [E(u + DRUM), W(u - DRUM)];
  return [
    ...[-1, 1].flatMap((a) => [-1, 1].flatMap((b) => column(uv(u + a * (SHAFT - 0.35), v + b * (SHAFT - 0.35)), 0.62, b > 0 || from > 20 ? from : 20, 35.4))),
    loft(ring(DRUM + 0.14), 33.3, ring(DRUM + 0.14), 33.6, DARK), loft(ring(DRUM + 0.1), 36.4, ring(DRUM + 0.18), 36.7, DARK), loft(ring(DRUM + 0.1), DRUM_TOP - 0.2, ring(DRUM + 0.45), DRUM_TOP + 0.15, GUTTER), loft(ring(DRUM + 0.42), DRUM_TOP + 0.15, ring(DRUM + 0.36), DRUM_TOP + 0.9, GUTTER),
    ...dome.slice(1).map(([r, y], i) => loft(ring(dome[i]![0]), dome[i]![1], ring(r), y, COPPER)),
    loft(plan(round(u, v, 0.8, 10)), DRUM_TOP + 5, plan(round(u, v, 0.72, 10)), DRUM_TOP + 6, GUTTER), loft(plan(round(u, v, 0.8, 10)), DRUM_TOP + 6, plan(round(u, v, 0.4, 10)), DRUM_TOP + 6.65, COPPER),
    ...faces.flatMap((F) => sash(F, u, 33.75, 1.05, 2.5, { bars: false })), ...sides.flatMap((F) => sash(F, v, 33.75, 1.05, 2.5, { bars: false })),
    ...nearOnly([
      ...range(24).flatMap((i) => { const q = ((i + 0.5) * Math.PI) / 12, m = Math.PI / 4, k = Math.cos((((q % m) + m) % m) > m / 2 ? m - (q % m) : q % m), p = (r: number, y: number): UV3 => [u + ((r + 0.05) / k) * Math.cos(q), v + ((r + 0.05) / k) * Math.sin(q), y];
        return dome.slice(1, 4).map(([r, y], j) => { const a = p(dome[j]![0], dome[j]![1]), b = p(r, y), e = 0.035; return hull('#435b53', [a[0] - e, a[1] - e, a[2]], [a[0] + e, a[1] + e, a[2]], [a[0] + e, a[1] - e, a[2] + 0.02], [b[0] - e, b[1] - e, b[2]], [b[0] + e, b[1] + e, b[2]], [b[0] + e, b[1] - e, b[2] + 0.02]); }); }),
      ...[S(v + DRUM - 0.6), N(v - DRUM + 0.6)].flatMap((F) => [-1, 1].map((d) => F.solid([[u + d * 1.9, 34], [u + d * 2.9, 35.2], [u + d * 2.9, 33.2], [u + d * 1.9, 33.2]], -0.4, 0.2, DRESS))),
    ]),
  ];
};
const towerFace = (F: Face, c: number, rose: boolean, front: boolean): RoofPart[] => {
  const a = c - 2.75, b = c + 2.75;
  return [
    F.solid([[c - 3.4, LEDGE], [c + 3.4, LEDGE], [b, 16.9], [a, 16.9]], -0.1, 0.42, STONE), string(F, a, b, 23.9), string(F, a, b, SQUARE_TOP - 0.25),
    ...[-1.45, 0, 1.45].flatMap((d) => arched(F, c + d, 17.5, 0.72, 4.4, { hood: 0.42, sill: false })), ...(rose ? [] : [-1.35, 0, 1.35].map((d) => squareWindow(F, c + d, 15.5, 0.55, 1, 1, 1, SASH, GLASS, { out: 0.44, bar: 0.1 }))),
    ...(rose ? roseWindow(F, c, 27, 1.95) : [
      F.solid(archOutline(c, 25.2, 2.6, 27.3, 1.3, 8), -0.05, 0.12, VOID), ...nearOnly([...ringStones(F, c, 2.6, 27.3, DRESS, { deep: 0.85, out: 0.26, k: 9 }), bar(F, a, c - 1.3, 26.9, 27.2, 0.26, DARK), bar(F, c + 1.3, b, 26.9, 27.2, 0.26, DARK)]),
      ...(front ? [bar(F, c - 3.9, c + 3.9, 23.6, 24.1, 1.05, DARK), F.solid([[c - 3.6, 24.1], [c - 2.6, 24.1], [c - 2.6, 25.1], [c - 3.6, 25.1]], 0.6, 0.95, STONE), F.solid([[c + 2.6, 24.1], [c + 3.6, 24.1], [c + 3.6, 25.1], [c + 2.6, 25.1]], 0.6, 0.95, STONE), bar(F, c - 0.6, c + 0.6, 24.1, 25.1, 0.95, STONE, 0.6),
        bar(F, c - 3.7, c + 3.7, 25, 25.25, 1, DRESS, 0.55), ...nearOnly(spread(c - 2.3, c - 0.8, 6).concat(spread(c + 0.8, c + 2.3, 6)).map((s) => bar(F, s - 0.05, s + 0.05, 24.1, 25, 0.82, IRON, 0.72)))] : []),
    ]),
    ...carved(F, a, b, 29.4, SQUARE_TOP - 0.3),
  ];
};
function roseWindow(F: Face, s: number, y: number, r: number): RoofPart[] {
  const p = (q: number, e: number): [number, number] => [s + e * Math.cos(q), y + e * Math.sin(q)], q12 = (i: number) => (i * Math.PI) / 8;
  return [
    { ...F.solid(range(16).map((i) => p(q12(i + 0.5), r)), 0, 0.14, SASH), glass: GLASS, bands: [{ from: F.at3(s, 0.14, y - r * 0.94), to: F.at3(s, 0.14, y + r * 0.94), width: r * 1.7 }] },
    ...nearOnly([
      ...range(16).map((i) => F.solid([p(q12(i - 0.5), r * 0.94), p(q12(i + 0.5), r * 0.94), p(q12(i + 0.5), r * 1.2), p(q12(i - 0.5), r * 1.2)], 0, 0.36, DRESS)),
      ...range(8).map((i) => { const a = q12(2 * i), n = a + Math.PI / 2, e = 0.09; return F.solid([[0.2, -1], [0.95, -1], [0.95, 1], [0.2, 1]].map(([k, j]): [number, number] => { const [g, f] = p(a, k! * r); return [g + j! * e * Math.cos(n), f + j! * e * Math.sin(n)]; }), 0.1, 0.26, DRESS); }),
      ...range(16).map((i) => F.solid([p(q12(i - 0.35), r * 0.96), p(q12(i + 0.35), r * 0.96), p(q12(i), r * 0.8)], 0.1, 0.24, DRESS)), F.solid(range(8).map((i) => p(q12(2 * i), r * 0.24)), 0.1, 0.3, DARK),
      ...[[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => F.solid([[s + a! * r * 1.36, y + b! * r * 1.36], [s + a! * r * 0.98, y + b! * r * 1.36], [s + a! * r * 1.36, y + b! * r * 0.98]], 0, 0.2, DARK)),
    ]),
  ];
}
const towers = (): RoofPart[] => {
  const { frontWest: fw, frontEast: fe, rearWest: rw, rearEast: re } = TOWERS;
  return [
    ...tower(fw[0], fw[1], LEDGE), ...tower(fe[0], fe[1], LEDGE), ...tower(rw[0], rw[1], 24), ...tower(re[0], re[1], 24),
    ...towerFace(S(fw[1] + SHAFT), fw[0], true, true), ...towerFace(S(fe[1] + SHAFT), fe[0], false, true), ...towerFace(W(fw[0] - SHAFT), fw[1], true, false), ...towerFace(E(fe[0] + SHAFT), fe[1], false, false),
    ...([[S(54.5), fw[0]], [S(54.5), fe[0]], [W(-18.9), 50.2], [E(17.6), 50.2]] as [Face, number][]).flatMap(([F, c]) => [
      ...foot(F, c - 4.1, c + 4.1, 1.6), string(F, c - 4.25, c + 4.25, LEDGE - 0.35, 0.4, 0.3),
      ...[-1.15, 1.15].flatMap((d) => [...arched(F, c + d, 10, 0.95, 3.1, { sill: false }), ...sash(F, c + d, 2.6, 0.95, 4, { bars: false }), ...carved(F, c + d - 0.45, c + d + 0.45, 7.4, 9.5)]),
    ]),
  ];
};
const GREAT: UV[] = rect(-18, 25.2, 16.4, 52), GREAT_TOP: UV[] = rect(-4.65, 36.6, 3.35, 39.4);
const greatRoof = (): RoofPart[] => [
  ...hipped(GREAT, EAVES.central, GREAT_TOP, 53.1), box(-18.05, 27, -17.5, 47, EAVES.central - 1, EAVES.central + 0.1, GUTTER), box(15.9, 27, 16.45, 47, EAVES.central - 1, EAVES.central + 0.1, GUTTER),
  ...GREAT_TOP.flatMap(([u, v]) => rod(u, v, 53, 2.1, 0.22)), ...nearOnly([[-4.65, 39.4, 3.35, 39.45], [-4.65, 36.55, 3.35, 36.6]].map(([a, b, c, d]) => box(a!, b! - 0.05, c!, d! + 0.05, 53, 53.35, IRON))),
];

const centre = (): RoofPart[] => {
  const F = S(PORCH.v0), a = -11.2, b = 9.9, G = S(PORCH.v1), at3 = [-7.55, AXIS, 6.25], R = 2.15;
  const dormerW = 4;
  return [
    ...at3.flatMap((c) => [
      squareWindow(F, c, 12, 4.3, 6.5, 1, 1, SASH, GLASS, { out: 0.12, bar: 0.18 }), { ...F.solid(archOutline(c, 19.4, 4.3, 19.45, R, 8), -0.05, 0.12, SASH), glass: '#b9bfae', bands: [{ from: F.at3(c, 0.12, 19.5), to: F.at3(c, 0.12, 19.4 + R), width: 4.1 }] },
      ...nearOnly([
        bar(F, c - 0.07, c + 0.07, 12, 18.5, 0.22, SASH), bar(F, c - R, c + R, 15.3, 15.45, 0.22, SASH), bar(F, c - R - 0.15, c + R + 0.15, 18.5, 19.4, 0.3, DRESS),
        ...ringStones(F, c, 1.7, 19.45, SASH, { deep: 0.09, out: 0.22, k: 6, t0: 0.05 }), ...[1, 2, 3, 4, 5, 6].map((i) => { const q = (i * Math.PI) / 7, p = (r: number, d: number): [number, number] => [c + r * Math.cos(q) - d * Math.sin(q), 19.45 + r * Math.sin(q) + d * Math.cos(q)]; return F.solid([p(0.85, -0.04), p(R, -0.04), p(R, 0.04), p(0.85, 0.04)], 0.05, 0.22, SASH); }),
        ...ringStones(F, c, 4.3, 19.45, DARK, { deep: 0.28, out: 0.5, k: 10 }), ...ringStones(F, c, 4.86, 19.45, DRESS, { deep: 0.95, out: 0.3, k: 12 }), ...ringStones(F, c, 6.76, 19.45, DARK, { deep: 0.2, out: 0.46, k: 12 }),
      ]),
    ]),
    ...[-4.1, 2.8].flatMap((s) => [-0.75, 0, 0.75].flatMap((d) => shaft(F, s + d, 12, 18.7, 0.27, 0.55, DRESS))), ...[-10.35, 9.05].flatMap((s) => shaft(F, s, 12, 18.7, 0.27, 0.55, DRESS)),
    ...nearOnly([[-5.3, -2.95], [1.65, 3.95], [-11.1, -9.75], [8.45, 9.8]].map(([p, q]) => bar(F, p!, q!, 18.75, 19.45, 0.62, DRESS))),
    ...carved(F, a, b, 23.95, 28.6, CARVED, 0.62), string(F, a, b, 23.6, 0.35, 0.3), ...[-9.05, -4.9, 3.55, 7.7].flatMap((s) => porthole(F, s, 26.2, 1.1)), ...nearOnly(disc(F, AXIS, 26.2, 1.35, DARK, DRESS)),
    bar(F, a, b, 28.6, 29.4, 0.35, STONE), bar(F, a, b, 29.4, 30.2, 0.75, DARK), bar(F, a, b, 31.9, EAVES.central + 0.1, 0.5, GUTTER),
    F.solid([[AXIS - dormerW, 30.2], [AXIS + dormerW, 30.2], [AXIS + dormerW, 34.7], [AXIS - dormerW, 34.7]], -3.5, 0.45, STONE), F.solid([[AXIS - 3.6, 34.6], [AXIS + 3.6, 34.6], [AXIS + 3.6, 36], [AXIS - 3.6, 36]], -4.5, 0.3, STONE),
    F.solid([[AXIS - 3.5, 35.9], [AXIS + 3.5, 35.9], [AXIS, 39.2]], -8, 0.1, SLATE), F.solid([[AXIS - 3.4, 35.9], [AXIS + 3.4, 35.9], [AXIS, 39.2]], -0.5, 0.32, STONE), ...[-1, 1].map((d) => F.solid([[AXIS + d * 3.8, 35.8], [AXIS + d * 3.8, 36.2], [AXIS, 39.75], [AXIS, 39.15]], -0.7, 0.6, DARK)),
    bar(F, AXIS - 4.15, AXIS + 4.15, 34.5, 34.8, 0.65, DARK), ...[-1.75, 0, 1.75].flatMap((d) => sash(F, AXIS + d, 31.4, 1.1, 2.1, { out: 0.55, bars: false, sill: false })), ...[-0.88, 0.88].flatMap((d) => nearOnly([bar(F, AXIS + d - 0.13, AXIS + d + 0.13, 31.3, 33.6, 0.72, DRESS)])),
    ...nearOnly([bar(F, AXIS - 3.4, AXIS + 3.4, 34.95, 35.75, 0.42, DRESS), ...spread(AXIS - 3, AXIS + 3, 9).map((s) => F.solid([[s - 0.26, 35.35], [s, 35.1], [s + 0.26, 35.35], [s, 35.6]], 0.3, 0.52, DARK)), bar(F, AXIS - 3.75, AXIS + 3.75, 31, 31.3, 0.62, DARK)]),
    ...[-1, 1].flatMap((d) => [F.solid([[AXIS + d * 3.85 - 0.42, 34.8], [AXIS + d * 3.85 + 0.42, 34.8], [AXIS + d * 3.85 + 0.3, 36.6], [AXIS + d * 3.85 - 0.3, 36.6]], -0.5, 0.4, DRESS), ...nearOnly([F.solid([[AXIS + d * 3.8 - 0.3, 36.5], [AXIS + d * 3.8 + 0.3, 36.5], [AXIS + d * 3.8 + 0.2, 37.3], [AXIS + d * 3.8 - 0.2, 37.3]], -0.3, 0.35, DARK), bar(F, AXIS + d * 4.3 - 0.04, AXIS + d * 4.3 + 0.04, 34.8, 38.6, 0.3, IRON, 0.22)])]),
    bar(G, -11.9, 10.6, PORCH.top - 0.65, PORCH.top, 0.42, DARK), ...carved(G, -11.3, 10, 9.1, 9.9, CARVED, 0.5), ...[-11.5, 10.2].flatMap((s) => nearOnly([G.solid(range(8).map((i): [number, number] => [s + 0.65 * Math.cos((i * Math.PI) / 4), 9.9 + 0.65 * Math.sin((i * Math.PI) / 4)]), 0, 0.62, DRESS), G.solid(range(6).map((i): [number, number] => [s + 0.33 * Math.cos((i * Math.PI) / 3), 9.8 + 0.33 * Math.sin((i * Math.PI) / 3)]), 0.4, 0.82, DARK)])),
    ...[[-11.4, -10.2], [-5.1, -3.1], [1.8, 3.8], [8.9, 10.1]].map(([p, q]) => bar(G, p!, q!, PORCH.top, PORCH.top + 1.45, 0.05, STONE, -0.75)), bar(G, -11.4, 10.1, PORCH.top + 1.15, PORCH.top + 1.4, 0.02, DRESS, -0.6), bar(G, -11.4, 10.1, PORCH.top, PORCH.top + 0.2, 0.02, DRESS, -0.6),
    ...nearOnly([[-10, -5.3], [-2.9, 1.6], [4, 8.7]].flatMap(([p, q]) => spread(p!, q!, 13).map((s) => bar(G, s - 0.09, s + 0.09, PORCH.top + 0.2, PORCH.top + 1.15, -0.15, DRESS, -0.42)))),
    ...flags(),
  ];
};
function porthole(F: Face, s: number, y: number, r: number): RoofPart[] {
  const ring = range(12).map((i): [number, number] => [s + r * Math.cos(((i + 0.5) * Math.PI) / 6), y + r * Math.sin(((i + 0.5) * Math.PI) / 6)]);
  return [{ ...F.solid(ring, 0, 0.2, SASH), glass: GLASS, bands: [{ from: F.at3(s, 0.2, y - r * 0.94), to: F.at3(s, 0.2, y + r * 0.94), width: r * 1.8 }] }, ...nearOnly([bar(F, s - 0.05, s + 0.05, y - r, y + r, 0.3, SASH, 0.1), bar(F, s - r, s + r, y - 0.05, y + 0.05, 0.3, SASH, 0.1)]), ...nearOnly(disc(F, s, y, r, null, DRESS))];
}
function disc(F: Face, s: number, y: number, r: number, field: string | null, ring: string): RoofPart[] {
  const p = (q: number, e: number): [number, number] => [s + e * Math.cos((q * Math.PI) / 6), y + e * Math.sin((q * Math.PI) / 6)];
  return [...(field ? [F.solid(range(12).map((i) => p(i + 0.5, r)), 0, 0.2, field), F.solid([[s - r * 0.35, y + r * 0.4], [s - r * 0.35, y - r * 0.1], [s, y - r * 0.5], [s + r * 0.35, y - r * 0.1], [s + r * 0.35, y + r * 0.4]], 0.1, 0.3, ring)] : []), ...range(12).map((i) => F.solid([p(i - 0.5, r * 0.97), p(i + 0.5, r * 0.97), p(i + 0.5, r * 1.28), p(i - 0.5, r * 1.28)], 0, 0.42, ring))];
}
function flags(): RoofPart[] {
  const G = S(PORCH.v1);
  const kinds: readonly (readonly [string, string, string])[] = [['#c8322d', '#e9e6df', '#c8322d'], ['#b32a2a', '#b32a2a', '#b32a2a'], ['#2f7a45', '#e7c33b', '#c8322d'], ['#e9e6df', '#e9e6df', '#2f8a4c']];
  return nearOnly([-4.1, 2.8].flatMap((c) => kinds.flatMap((k, i) => {
    const s = c - 1.1 + i * 0.75, d = i < 2 ? -1 : 1, foot = PORCH.top + 1.35, tip = foot + 3.1, t = 0.35 + (i % 2) * 0.35;
    return [{ type: 'crystal' as const, colour: DRESS, corners: [G.at3(s, -0.4, foot), G.at3(s + 0.07, -0.4, foot), G.at3(s, -0.33, foot), G.at3(s + d * 0.5, t, tip), G.at3(s + d * 0.5 + 0.07, t, tip), G.at3(s + d * 0.5, t + 0.07, tip)] },
      ...k.map((colour, j) => { const a = s + d * 0.5 + j * 0.42, b = a + 0.43, y = tip - 0.1 - j * 0.24, w = [0.02, 0.14, -0.05, 0.08]; return { type: 'crystal' as const, colour, corners: [G.at3(a, t + w[j]!, y), G.at3(b, t + w[j + 1]!, y - 0.24), G.at3(a, t + w[j]!, y - 0.95), G.at3(b, t + w[j + 1]!, y - 1.2), G.at3(a, t + w[j]! + 0.04, y), G.at3(b, t + w[j + 1]! + 0.04, y - 0.24), G.at3(a, t + w[j]! + 0.04, y - 0.95), G.at3(b, t + w[j + 1]! + 0.04, y - 1.2)] }; })];
  })));
}

const archWall = (F: Face, s: number, a: number, spring: number, top: number, t0: number, t1: number, k = 8, colour = STONE): RoofPart[] =>
  range(k).map((i) => { const q0 = Math.PI - (i * Math.PI) / k, q1 = Math.PI - ((i + 1) * Math.PI) / k, p = (q: number): [number, number] => [s + a * Math.cos(q), spring + a * Math.sin(q)]; return F.solid([p(q0), p(q1), [p(q1)[0], top + 0.05], [p(q0)[0], top + 0.05]], t0, t1, colour); });
const cluster = (s0: number, s1: number, n: number): RoofPart[] => {
  const v = 55.75, r = 0.36, at = spread(s0 + 0.45, s1 - 0.45, n), G = S(PORCH.v1);
  return [
    box(s0 - 0.12, 54.6, s1 + 0.12, 56.5, 0, 2.25, STONE), ...at.map((u) => loft(plan(round(u, v + 0.35, r, 8)), 2.2, plan(round(u, v + 0.35, r * 0.95, 8)), 4.1, DRESS)), box(s0 - 0.1, 54.62, s1 + 0.1, 56.45, 4, PORCH.spring, DRESS), box(s0 - (n < 3 && s0 < AXIS ? 0.1 : 0.02), 54.62, s1 + (n < 3 && s0 > AXIS ? 0.1 : 0.02), PORCH.v1 - 0.01, PORCH.spring, PORCH.under + 0.04, STONE), ...courses(G, s0, s1, PORCH.spring + 0.1, PORCH.under),
    ...nearOnly([...at.map((u) => loft(plan(round(u, v + 0.35, r * 1.35, 8)), 2.2, plan(round(u, v + 0.35, r * 1.05, 8)), 2.5, DRESS)), box(s0 - 0.18, 54.55, s1 + 0.18, 56.56, 2.1, 2.28, DARK), bar(G, s0 - 0.16, s1 + 0.16, 4.35, 4.6, 0.24, DARK), ...carved(G, s0, s1, 4.02, 4.36, DARK, 0.3)]),
  ];
};
const porch = (): RoofPart[] => {
  const F = S(PORCH.v0), G = S(PORCH.v1), [w, m, e] = PORCH.arches, risers = 4;
  return [
    ...PORCH.arches.flatMap(([s, a]) => [...archWall(G, s, a, PORCH.spring, PORCH.under, -1.65, 0), ...nearOnly([...ringStones(G, s, a * 2, PORCH.spring, DARK, { deep: 0.25, out: 0.16, k: 10 }), ...ringStones(G, s, a * 2 + 0.5, PORCH.spring, DRESS, { deep: a > 2 ? 1.15 : 0.95, out: 0.1, k: a > 2 ? 15 : 11 }), ...ringStones(G, s, a * 2 + (a > 2 ? 2.8 : 2.4), PORCH.spring, DARK, { deep: 0.18, out: 0.24, k: 12 })])]),
    ...cluster(w[0] - w[1] - 1.5, w[0] - w[1], 2), ...cluster(w[0] + w[1], m[0] - m[1], 3), ...cluster(m[0] + m[1], e[0] - e[1], 3), ...cluster(e[0] + e[1], e[0] + e[1] + 1.5, 2),
    box(-10.95, PORCH.v0 - 0.05, 9.65, 54.8, PORCH.under - 0.12, PORCH.under + 0.02, OAK),
    F.solid(archOutline(AXIS, PORCH.floor, 4.6, 4.3, 2.3, 8), -0.05, 0.1, OAK), ...[-1.45, 0, 1.45].flatMap((d) => sash(F, AXIS + d, PORCH.floor + 0.1, 1.15, 2.9, { out: 0.22, bars: false, sill: false, stone: OAK, sash: OAK })), ...[-1.45, 0, 1.45].flatMap((d) => arched(F, AXIS + d, 4.6, 1.05, d === 0 ? 1.7 : 1.25, { out: 0.2, hood: 0, sill: false, stone: OAK, sash: OAK, bars: false })),
    ...[w, e].flatMap(([s]) => arched(F, s, 2.4, 2.5, 3.6, { hood: 0 })),
    ...[62.5, 62.05, 61.6].map((v, i) => box(-13.05 + i * 0.4, 54.55, 12.25 - i * 0.4, v, 0, (PORCH.landing + 0.02) * (i + 1) / 3, PAVING)),
    ...range(risers).map((i) => box(-10.85, PORCH.v0 + 0.05, 9.55, 55.9 - i * 0.34, 0, PORCH.landing + 0.02 + ((i + 1) * (PORCH.floor - PORCH.landing - 0.02)) / risers, i === risers - 1 ? '#735850' : PAVING)),
    ...nearOnly([62.5, 62.05, 61.6].map((v, i) => { const y = (PORCH.landing + 0.02) * (i + 1) / 3; return box(-13.07 + i * 0.4, v - 0.06, 12.27 - i * 0.4, v + 0.02, y - 0.05, y + 0.01, DRESS); })),
    ...[-12.2, 10.9].flatMap((u) => [box(u - 0.55, 57, u + 0.55, 58.1, 0, 1.5, STONE), box(u - 0.65, 56.9, u + 0.65, 58.2, 1.45, 1.7, DRESS), loft(plan(round(u, 57.55, 0.13, 6)), 1.7, plan(round(u, 57.55, 0.08, 6)), 5.2, IRON), ...nearOnly([loft(plan(round(u, 57.55, 0.32, 6)), 1.7, plan(round(u, 57.55, 0.14, 6)), 2.5, IRON),
      ...[[0, 0, 5.3], [0.75, 0, 4.75], [-0.75, 0, 4.75], [0, 0.75, 4.75], [0, -0.75, 4.75]].flatMap(([a, b, y]) => [loft(plan(round(u + a!, 57.55 + b!, 0.13, 6)), y!, plan(round(u + a!, 57.55 + b!, 0.2, 6)), y! + 0.45, '#cfcabb'), loft(plan(round(u + a!, 57.55 + b!, 0.23, 6)), y! + 0.45, [uv(u + a!, 57.55 + b!)], y! + 0.78, IRON)]),
      box(u - 0.78, 57.52, u + 0.78, 57.58, 4.55, 4.66, IRON), box(u - 0.03, 56.77, u + 0.03, 58.33, 4.55, 4.66, IRON)])]),
    ...[-2.6, 1.3].map((u) => hull(IRON, [u, 54.8, 2.1], [u + 0.06, 54.8, 2.1], [u, 57.6, 1.4], [u + 0.06, 57.6, 1.4], [u, 54.8, 2.17], [u, 57.6, 1.47])),
  ];
};

const blockSide = (F: Face): RoofPart[] => {
  const a = 28, b = 46, pairs = [33.6, 40.9];
  return [
    ...foot(F, 30, b), string(F, a, b, LEDGE - 0.4, 0.4, 0.3), string(F, 28, b, 29.4, 0.55, 0.5), string(F, 28, b, 23.6, 0.3, 0.26),
    ...pairs.flatMap((c) => [-1.15, 1.15].flatMap((d) => [...sash(F, c + d, 2.8, 1.5, 4.5), ...arched(F, c + d, 9.8, 1.4, 3.1), ...arched(F, c + d, 16.6, 1.45, 4.9, { hood: 0.6 }), ...carved(F, c + d - 0.75, c + d + 0.75, 15.2, 16.4)])),
    ...pairs.flatMap((c) => [-2.2, 0, 2.2].flatMap((d) => shaft(F, c + d, 16.5, 20.8, 0.22, 0.4, DRESS))),
    ...carved(F, 34, 42.4, 24.2, 28.2, CARVED, 0.62), ...[36.2, 40.2].flatMap((s) => porthole(F, s, 26.2, 1.05)),
  ];
};

const westRange = (): RoofPart[] => {
  const F = S(30.2), C = N(2.3), bays = [-40.5, -34.7, -28.6, -22.8], a = -44.4, b = -18.9;
  return [
    ...foot(F, a, b), string(F, a, b, 14.6), string(F, a, b, 19.5, 0.35), ...eaves(F, a, b, EAVES.westRange, bays),
    ...bays.flatMap((s) => [...sash(F, s, 3.1, 2.7, 4.4), ...arched(F, s, 9.6, 2.75, 3.75, { hood: 0.7 }), ...sashes(F, [s - 1.2, s + 1.2], 15.7, 1.2, 2.9, { bars: false }), ...dormer(F, s, 21.2)]), ...ribs(F, bays, 15.5, 18.8), ...carvedPanels(F, bays, 2.4, 7.95, 9.2),
    hull(SLATE, ...[-47, -17.4].flatMap((u): UV3[] => [[u, 30.25, 21.5], [u, 2.25, 21.5], [u, 22.6, 31.9], [u, 12.3, 31.9]])),
    hull(SKY, ...[-44.6, -20.8].flatMap((u): UV3[] => [[u, 21.9, 31.85], [u, 13, 31.85], [u, 21.9, 32.05], [u, 13, 32.05], [u, 17.4, 32.75]])), ...nearOnly(spread(-44.6, -20.8, 21).map((u) => hull(COPPER, ...[u - 0.06, u + 0.06].flatMap((e): UV3[] => [[e, 21.95, 32], [e, 12.95, 32], [e, 17.4, 32.85], [e, 17.4, 32.6]])))),
    ...nearOnly([box(-45, 21.9, -20.4, 22.3, 31.7, 32.15, COPPER), box(-45, 12.6, -20.4, 13, 31.7, 32.15, COPPER)]), box(-50.6, 4.6, -46.4, 9.8, 28, 34.2, STONE), box(-50.8, 4.4, -46.2, 10, 33.8, 34.3, DARK),
    ...eaves(C, -44.5, -18.6, EAVES.westRange, [-38, -31, -24], 2.6), string(C, -44.5, -18.6, 8.2), string(C, -44.5, -18.6, 19.5), ...[-40, -33.6, -27.2, -21.5].flatMap((s) => [2.9, 9.4, 15.4].flatMap((y) => sashes(C, [s - 1.1, s + 1.1], y, 1.35, y < 15 ? 3.6 : 2.9, { bars: false }))), ...[-38, -31, -24].flatMap((s) => dormer(C, s, 21.2, { rise: 0.85, w: 2.6 })),
    ...corner(-20.6, 30.2),
  ];
};
function carvedPanels(F: Face, list: readonly number[], w: number, y0: number, y1: number): RoofPart[] { return nearOnly(list.map((s) => bar(F, s - w / 2, s + w / 2, y0, y1, 0.12, DRESS))); }
function corner(u: number, v: number): RoofPart[] {
  const p = (r: number): LocalXZ[] => plan([[u - r, v - 0.2], [u + r, v - 0.2], [u + r, v + r * 0.35], [u + r * 0.45, v + r], [u - r * 0.45, v + r], [u - r, v + r * 0.35]]);
  return [loft(p(1.5), 2.2, p(1.5), 6.9, STONE), loft(p(0.6), 1.2, p(1.5), 2.2, STONE), loft(p(1.7), 6.8, [uv(u, v)], 8.6, SLATE), sash(S(v + 1.5), u, 3.4, 1, 2.6, { bars: false, sill: false })[0]!, ...nearOnly([loft(p(1.62), 6.55, p(1.7), 6.85, DARK), loft(p(1.58), 2.2, p(1.58), 2.5, DARK)])];
}

const eastRange = (): RoofPart[] => {
  const F = S(29.6), a = 17.6, b = 40.3, peak: UV = [28.4, 16.4], ring = (k: number): UV[] => { const m = (p: number, q: number) => p + (q - p) * k; return rect(m(15.2, peak[0]), m(2.2, peak[1]), m(41.6, peak[0]), m(30.2, peak[1])); };
  const y = (k: number) => EAVES.eastRange + 0.1 + 13.9 * k, C = N(2.5), hall = N(0.5);
  return [
    ...foot(F, a, b), string(F, a, b, 14.6), string(F, a, b, 19.4, 0.3), ...eaves(F, a, b, EAVES.eastRange),
    ...arches(F, [25.5, 30.8], 9.4, 2.7, 3.55, { hood: 0.7 }), ...arches(F, [20.7, 35.6, 38.3], 9.4, 1.65, 3.5), ...sashes(F, [25.5, 30.8], 2.85, 2.7, 4.6), ...sashes(F, [21.2, 35.6, 38.3], 2.85, 1.65, 4.6), ...carvedPanels(F, [25.5, 30.8], 2.4, 7.9, 9.1),
    ...sashes(F, [18.5, 20.8, 24.1, 26.75, 29.4, 32.1, 35.7, 38.2], 15.7, 1.4, 2.7, { bars: false }), ...ribs(F, [19.65, 25.4, 28.1, 30.75, 36.95], 15.5, 18.7), ...cellar(F, [21, 25.5, 30.8, 35.6, 38.3]),
    ...hipped(ring(0), y(0), ring(0.4), y(0.4)), loft(plan(ring(0.4)), y(0.4), plan(ring(0.66)), y(0.66), SKY), loft(plan(ring(0.655)), y(0.66), [uv(...peak)], y(1), SLATE), ...rod(peak[0], peak[1], y(1), 1.6, 0.16),
    ...nearOnly([0.4, 0.66].flatMap((k) => { const [p, q] = [ring(k), ring(k + 0.012)]; return [loft(plan(p.map(([u, v]): UV => [u + Math.sign(u - peak[0]) * 0.12, v + Math.sign(v - peak[1]) * 0.12])), y(k) - 0.08, plan(q), y(k) + 0.14, COPPER)]; })),
    ...nearOnly(range(4).flatMap((side) => spread(0.06, 0.94, 11).map((t) => { const e = (k: number): UV => { const r = ring(k), p = r[side]!, q = r[(side + 1) % 4]!; return [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]; }, p = e(0.4), q = e(0.66); return hull(COPPER, ...([[p, y(0.4)], [q, y(0.66)]] as [UV, number][]).flatMap(([[u, v], h]): UV3[] => [[u - 0.06, v, h], [u + 0.06, v, h], [u, v - 0.06, h], [u, v + 0.06, h], [u, v, h + 0.12]])); }))),
    hull(VERDIGRIS, ...[6, 22].flatMap((v): UV3[] => [[15.8, v, 20.4], [22.5, v, 20.4], [15.8, v + (v < 10 ? 3 : -2), 25.6], [21, v + (v < 10 ? 3 : -2), 25.6]])), hull(VERDIGRIS, ...[5.5, 21].flatMap((v): UV3[] => [[34, v, 20.4], [47, v, 20.4], [36.5, v + (v < 10 ? 5 : -5), 26], [46, v + (v < 10 ? 5 : -5), 26]])),
    ...eaves(C, 16.6, 37.1, EAVES.eastRange), string(C, 16.6, 37.1, 14.6), ...[19.4, 23.6, 27.8, 32, 35].flatMap((s) => [...sash(C, s, 2.9, 1.6, 4.3), ...arched(C, s, 9.4, 1.6, 3.5), ...sash(C, s, 15.7, 1.6, 2.7)]),
    ...eaves(hall, 37.1, 43.2, EAVES.eastRange), ...sashes(hall, [38.8, 41.5], 4.8, 1, 4, { bars: false }), ...arches(hall, [38.8, 41.5], 11.4, 1, 5.4, { bars: false }), ...hipped(rect(36.8, 0.1, 43.6, 6), EAVES.eastRange + 0.1, [[40.2, 4], [40.2, 6]], 25, VERDIGRIS),
  ];
};

const westPavilion = (): RoofPart[] => {
  const F = S(42.7), O = W(-61.3), I = E(-44.4), y = EAVES.westPavilion, m = -53.05, bays = [-55.35, -50.8];
  const bay = (G: Face, list: readonly number[], w: number): RoofPart[] => {
    const a = list[0]! - w / 2 - 0.55, b = list.at(-1)! + w / 2 + 0.55;
    return [
      ...nearOnly([bar(G, a, b, 8.9, 24.3, 0.1, RED), bar(G, a, b, 13.7, 15, 0.2, DRESS)]), ...sashes(G, list, 9.1, w, 4.3, { stone: RED }), ...nearOnly(list.map((s) => bar(G, s - w / 2, s + w / 2, 11.9, 12.2, 0.34, RED))),
      ...arches(G, list, 15.2, w, 3, { stone: RED, hood: 0.32 }), ...sashes(G, list, 21, w, 2.35, { stone: RED, bars: false }), ...[a + 0.2, b - 0.2, ...list.slice(1).map((s, i) => (s + list[i]!) / 2)].flatMap((s) => shaft(G, s, 9, 17.8, 0.16, 0.36, RED)),
    ];
  };
  const wall = (G: Face, a: number, b: number): RoofPart[] => [...foot(G, a, b), string(G, a, b, 8.2, 0.35, 0.3), string(G, a, b, 19.8), string(G, a, b, 24.9, 0.35, 0.32), ...eaves(G, a, b, y, G === F ? [m] : [], 9.8)];
  return [
    ...wall(F, -61.3, -44.4), ...wall(O, 20.5, 42.7), ...wall(I, 30.2, 42.7), ...wall(N(20.5), -61.3, -58),
    ...sashes(F, [-55, -50.9], 2.75, 1.85, 4.7), ...bays.flatMap((c) => bay(F, [c - 0.72, c + 0.72], 1.15)), ...nearOnly(bays.flatMap((c) => ringStones(F, c, 3, 17.4, DRESS, { deep: 0.6, out: 0.3, k: 11 }))),
    ...arches(F, [-55.9, -54.4], 25.6, 0.85, 2.2, { hood: 0.36 }), ...arches(F, [m], 25.6, 1.1, 2.6, { hood: 0.36 }), ...arches(F, [-51.7, -50.2], 25.6, 0.85, 2.2, { hood: 0.36 }), ...[-56.65, -55.15, -53.75, -52.35, -50.95, -49.45].flatMap((s) => shaft(F, s, 25.5, 27.2, 0.13, 0.34, RED)),
    ...column(uv(-58.05, 42.85), 0.52, 0, 32, 0.62), ...column(uv(-48.05, 42.85), 0.52, 0, 32, 0.62), ...gable(F, -57.7, -48.4, y + 0.1, 36, 7.5, { cope: RED, bands: RED }),
    bar(F, -57.4, -48.8, 1.55, 2, 1.25, DRESS), ...corbels(F, -57, -49.2, 0.95, 0.62, 0.42, 0.95, 1.1, STONE), bar(F, -57.4, -48.8, 2.95, 3.03, 1.2, IRON, 1.12), ...nearOnly([...spread(-57.35, -48.85, 24).map((s) => bar(F, s - 0.02, s + 0.02, 2, 3, 1.18, IRON, 1.14)), bar(F, -57.4, -48.8, 2.2, 2.26, 1.19, IRON, 1.13)]),
    ...sashes(O, [24.4, 29.4, 34.9, 38], 2.75, 1.9, 4.7), ...cellar(O, [24.4, 29.4, 34.9, 38], 1.6), ...bay(O, [23.3, 25.1], 1.3), ...bay(O, [28.4, 30.2], 1.3), ...bay(O, [34.2, 36.2, 38.2], 1.3), ...sashes(O, [23.3, 25.1, 28.4, 30.2, 34.2, 36.2, 38.2], 25.7, 1, 1.5, { bars: false }),
    ...[33.4, 38.8].flatMap((c) => [...sashes(I, [c - 0.85, c + 0.85], 2.8, 1, 4.5, { bars: false }), ...arches(I, [c - 0.85, c + 0.85], 15.2, 0.95, 3), ...sashes(I, [c - 0.85, c + 0.85], 9.1, 0.95, 4.2, { bars: false }), ...sashes(I, [c - 0.85, c + 0.85], 21, 0.95, 2.3, { bars: false })]),
    ...hipped(rect(-61.8, 20, -43.9, 42.75), y + 0.15, [[-52.85, 28.4], [-52.85, 35.2]], 40.1), ...rod(-52.85, 28.4, 40, 1.8, 0.15), ...rod(-52.85, 35.2, 40, 1.8, 0.15),
  ];
};
const eastPavilion = (): RoofPart[] => {
  const F = S(43.2), O = E(62.9), L = S(36.5), I = W(46.8), K = W(40.3), y = EAVES.eastPavilion, m = 54.4, c = 32.2;
  const wall = (G: Face, a: number, b: number): RoofPart[] => [...foot(G, a, b), string(G, a, b, 8.6, 0.35, 0.3), string(G, a, b, 19.5, 0.35, 0.28), ...eaves(G, a, b, y, G === F ? [m] : G === O ? [c] : [], G === O ? 8 : 9.6)];
  const trio = (G: Face, s: number, d: number): RoofPart[] => [...arches(G, [s - d, s, s + d], 20.6, 1.7, 5.7, { hood: 0.65 }), ...nearOnly([bar(G, s - d - 1, s + d + 1, 24.1, 24.5, 0.32, DRESS)]), ...[-1.5, -0.5, 0.5, 1.5].flatMap((k) => shaft(G, s + k * d, 20.6, 24.2, 0.18, 0.38, DRESS))];
  return [
    ...wall(F, 46.8, 62.9), ...wall(O, 20, 43.2), ...wall(L, 40.3, 46.8), ...wall(I, 36.5, 43.2), ...wall(K, 29.6, 36.5),
    ...[51.85, 57.1].flatMap((s) => [...sash(F, s, 2.8, 2.3, 4.6), ...sash(F, s, 9.6, 2.3, 3.4), ...arched(F, s, 15.2, 2.2, 3.1, { hood: 0.6 }), ...carved(F, s - 1.05, s + 1.05, 13.4, 14.8)]), ...trio(F, m, 2.7),
    ...column(uv(49.3, 43.3), 0.52, 0, 29.4, 0.62), ...column(uv(59.5, 43.3), 0.52, 0, 29.4, 0.62), ...gable(F, 49.7, 59.1, y + 0.2, 35.7, 7.5),
    bar(F, 49.9, 59, 8.75, 8.95, 0.9, DARK), bar(F, 49.9, 59, 9.85, 9.93, 0.85, IRON, 0.77), ...nearOnly(spread(49.95, 58.95, 26).map((s) => bar(F, s - 0.02, s + 0.02, 8.9, 9.9, 0.83, IRON, 0.79))),
    ...[[39.4, 2.3], [30, 2.1], [24.4, 2]].flatMap(([s, w]) => [...sash(O, s!, 2.8, w!, 4.6), ...sash(O, s!, 9.6, w!, 3.4), ...arched(O, s!, 15.2, w!, 3.1, { hood: 0.6 })]), ...[4, 9.8, 15.4].flatMap((h) => sash(O, 34.4, h, 0.95, 3, { bars: false })), ...cellar(O, [39.4, 30, 24.4], 1.7),
    ...trio(O, c, 2.3), ...sashes(O, [21.8, 24.1, 38.9, 41.1], 20.9, 1.2, 3.1, { bars: false }), ...column(O.at(c - 4.1, 0.1), 0.45, 17.6, 29, 0.6), ...column(O.at(c + 4.1, 0.1), 0.45, 17.6, 29, 0.6), ...gable(O, c - 3.8, c + 3.8, y + 0.2, 33.6, 6.5),
    ...[42.6, 44.7].flatMap((s) => [...sash(L, s, 2.85, 0.9, 4.6, { bars: false }), ...arched(L, s, 9.5, 0.9, 3.5), ...arched(L, s, 15.6, 0.9, 2.9), ...sash(L, s, 20.7, 0.95, 3.4, { bars: false })]), ...[32.6].flatMap((s) => [...sash(K, s, 2.85, 1.4, 4.6), ...arched(K, s, 9.5, 1.4, 3.4), ...sash(K, s, 20.8, 1.3, 3.2)]),
    ...[39.9].flatMap((s) => [...sash(I, s, 2.85, 1.7, 4.6), ...sash(I, s, 9.6, 1.7, 3.4), ...arched(I, s, 15.2, 1.7, 3.1), ...sash(I, s, 20.8, 1.7, 3.4)]),
    ...hipped(rect(46.3, 19.5, 62.95, 43.25), y + 0.15, [[54.85, 27], [54.85, 36.4]], 38.6), ...rod(54.85, 27, 38.5, 1.7, 0.15), ...rod(54.85, 36.4, 38.5, 1.7, 0.15), ...hipped(rect(39.8, 19.5, 49, 37), y, [[44.4, 25], [44.4, 32.6], [49, 32.6], [49, 25]], 30),
    ...chimney(45, 31.4, 2, 1.3, 28, 34.6), ...chimney(59.7, 36, 1.4, 2.1, 30, 39.4),
  ];
};

interface Wing { d: -1 | 1; wall: number; link: number; court: number; end: number; mid: number; v0: number; v1: number; eave: number; peak: number; ridge: number }
const WEST: Wing = { d: -1, wall: -65.5, link: -62.8, court: -44.6, end: -65.7, mid: -53.7, v0: 2.4, v1: 20.5, eave: EAVES.westWing, peak: 32.2, ridge: 32 };
const EAST: Wing = { d: 1, wall: SIDE.east.wall, link: 62.8, court: 43.2, end: 64.9, mid: 53, v0: 2.7, v1: 20, eave: EAVES.eastWing, peak: 30, ridge: 29.6 };
const wing = (w: Wing): RoofPart[] => {
  const O = w.d < 0 ? W(w.wall) : E(w.wall), L = w.d < 0 ? W(w.link) : E(w.link), C = w.d < 0 ? E(w.court) : W(w.court), c = (w.v0 + w.v1) / 2, west = w.d < 0, dy = w.eave - EAVES.westWing;
  const stone: Look = west ? { stone: RED } : {}, bays = west ? [-11.1, -7.3, -3.4, 0.4] : [-10.6, -7.4, -1.4, 0.9];
  return [
    ...foot(O, w.v0, w.v1), string(O, w.v0, w.v1, 8.2, 0.35, 0.3), ...gable(O, w.v0, w.v1, w.eave, w.peak, 14), ...arched(O, c, 22 + dy, 2, 4.8, { hood: 0.7 }), ...nearOnly([bar(O, c - 1, c + 1, 25.1 + dy, 25.45 + dy, 0.36, STONE)]), ...carved(O, c - 1.1, c + 1.1, 18.9 + dy, 21.2 + dy), ...sash(O, c, 15.2, 2, 3),
    ...[-1, 1].flatMap((d) => [...sashes(O, [c + d * 4.1 - 0.62, c + d * 4.1 + 0.62], 21.7 + dy, 0.85, 2, { ...stone, bars: false }), ...arched(O, c + d * 4.6, 15.1, 1.9, 3.3, { hood: 0.65 }), ...sash(O, c + d * 5, 10.6, 1.4, 2.8)]), ...sash(O, c, 10.6, 1.9, 3.3), ...sashes(O, [w.v0 + 1.7, w.v0 + 3.4], 2.8, 1, 4.3, { bars: false }), ...cellar(O, [w.v0 + 2.5]),
    ridged('u', w.wall - w.d * 0.5, w.mid, w.v0, w.v1, w.eave, w.peak), ridged('u', w.mid, w.court, w.v0, w.v1, w.eave, w.peak - 0.1),
    ...foot(L, -13, w.v0), string(L, -13, w.v0, 8.2, 0.35, 0.3), string(L, -13, w.v0, 19.6 + dy, 0.35), string(L, -13, w.v0, 13.9, 0.2, 0.16), ...eaves(L, -13, w.v0, w.eave - 0.1, west ? bays : [-10.6, -7.2, -3.6], 2.7),
    ...bays.flatMap((s, i) => [...sash(L, s, 2.8, 1.75, 4.4), ...(west || i < 2 ? sash(L, s, 9.2, 1.75, 3.7) : arched(L, s, 9.2, 1.75, 3.8)), ...sash(L, s, 15, 1.75, 3.3, stone)]), ...cellar(L, bays), ...(west ? [] : [2.9, 9.2, 15].flatMap((y) => sash(L, -4.6, y, 0.95, 3.5, { bars: false }))),
    ...(west ? ribs(L, [-9.2, -5.35, -1.5], 9, 19.2, 0.9, RED) : []), ...(west ? bays : [-10.6, -7.2, -3.6]).flatMap((s) => dormer(L, s, w.eave - 0.2, { wall: west ? RED : STONE, w: 2.7, rise: 0.92 })),
    ridged('v', -14, w.v0 + 6, Math.min(w.link, w.court), Math.max(w.link, w.court), w.eave - 0.1, w.ridge, 0.04),
    ...foot(C, -13, 2.4), string(C, -13, 2.4, 8.2), string(C, -13, 2.4, 19.6 + dy), ...eaves(C, -13, 2.4, w.eave - 0.1, west ? [-11, -7.2, -3.4, 0.4] : [], 2.7), ...[-10.8, -7, -3.2, 0.6].flatMap((s) => [...sash(C, s, 2.8, 1.6, 4.4), ...sash(C, s, 9.2, 1.6, 3.7), ...sash(C, s, 15, 1.6, 3.3)]),
    ...(west ? [-11, -7.2, -3.4, 0.4].flatMap((s) => dormer(C, s, w.eave - 0.2, { w: 2.7, rise: 0.92 })) : [hull(SKY, ...[-12, 2].flatMap((v): UV3[] => [[45, v, 22.7], [47.8, v, 25.7], [45, v, 23.3], [47.8, v, 26.3]])), box(56.6, -7, 61.4, -1.6, 24, 29.6, GUTTER), hull(SKY, ...[-7.2, -1.4].flatMap((v): UV3[] => [[56.4, v, 29.5], [61.6, v, 29.5], [58, v, 30.4], [60, v, 30.4]]))]),
    ...(west ? chimney(-53.6, -4.6, 1.2, 1.9, 29, 35.4) : [...chimney(56.4, -9.4, 1.9, 1.2, 25, 33.4), ...chimney(44.8, 7, 1.2, 1.9, 24, 29)]),
  ];
};
const westEnd = (): RoofPart[] => {
  const O = W(-65.7), K = N(-35.3), P = N(-31.8), C = E(-41.6), T = S(-13), y = EAVES.ends, c = -22.4;
  return [
    ...[[O, -31.8, -13], [K, -57.5, -41.6], [C, -35.3, -13], [T, -65.7, -62.8]].flatMap(([F, a, b]) => [...foot(F as Face, a as number, b as number), string(F as Face, a as number, b as number, 8.2, 0.35, 0.3)]), ...[[-31.8, -27.7], [-17.1, -13]].flatMap(([a, b]) => [string(O, a!, b!, 21.2, 0.4, 0.45), ...eaves(O, a!, b!, y)]), ...eaves(C, -18, -13, y), ...eaves(P, -65.7, -57.5, y), string(P, -65.7, -57.5, 21.2, 0.4, 0.4),
    ...[-29.6, -15.6].flatMap((s) => [2.8, 9.2].flatMap((h) => [...sashes(O, [s - 0.95, s + 0.95], h, 1.45, h < 5 ? 4.4 : 3.7)])), ...sash(O, -29.6, 15.4, 1.4, 3), ...sash(O, -15.6, 15.4, 1.4, 3), ...[2.9, 9.4, 15.4].flatMap((h) => sash(O, -25, h, 1.15, 3.2, { bars: false })), ...[4.6, 9.3, 14].flatMap((h) => sash(O, -21.6, h, 0.85, 3.4, { bars: false })), ...cellar(O, [-29.6, -25, -21.6, -15.6]),
    ...arches(O, [-24.7, -23.3, -21.5, -20.1], 21.2, 0.75, 2.2, { hood: 0.4 }), ...sashes(O, [-23.05, -21.75], 26.4, 0.75, 1, { bars: false, sill: false }), ...gable(O, -27.6, -17.2, y + 0.9, 31.6, 11, { shoulders: 3 }), bar(O, -27.6, -17.2, y - 0.4, y + 0.9, 0.12, STONE, -0.8),
    ...northGable(K, -49.5, 7.95, 31.6, -1), ...chimney(-49.5, -34.4, 3, 1.3, 26, 35.8), ...chimney(-61.6, -30.6, 1.3, 2.4, y, 34.4), ...lowPorch(-65.4, -57.5, -35.3, -1),
    ...bow(BOWS.west, 1, y - 0.1), ...sashes(C, [-32.4, -15.2], 2.8, 1.5, 4.4), ...sashes(C, [-32.4, -15.2], 9.2, 1.5, 3.7), ...sashes(C, [-32.4, -15.2], 15.2, 1.5, 3.2),
    ...hipped(rect(-65.75, -32.2, -41.2, -12.6), y + 0.1, [[-56, -22.4], [-45, -22.4]], 33), ridged('v', -34.9, -22, -57.5, -41.6, y, 31.8),
  ];
};
const eastEnd = (): RoofPart[] => {
  const O = E(64.9), K = N(-35.5), P = N(-31.8), C = W(40.6), T = S(-13), y = EAVES.ends, c = -22.6, H = (k: number): UV[] => { const m = (p: number, q: number) => p + (q - p) * k; return rect(m(43, 52), m(-32.2, -23.4), m(64.95, 56), m(-12.6, -21.8)); };
  return [
    ...[[O, -31.8, -13], [K, 40.6, 56.5], [C, -35.5, -13], [T, 62.8, 64.9]].flatMap(([F, a, b]) => [...foot(F as Face, a as number, b as number), string(F as Face, a as number, b as number, 8.2, 0.35, 0.3)]), ...eaves(O, -31.8, -13, y, [c], 6.8), ...eaves(C, -18, -13, y), ...eaves(P, 56.5, 64.9, y),
    ...[-28.4, c, -16.6].flatMap((s) => [...sash(O, s, 2.8, 2, 4.4), ...sash(O, s, 9.2, 1.9, 3.7), ...arched(O, s, 15, 1.8, 3.3, { hood: 0.6 })]), ...sashes(O, [-28.6, -16.4], 20.3, 1.3, 1.7), ...cellar(O, [-28.4, c, -16.6]),
    bar(O, c - 3.4, c + 3.4, y - 3.9, y + 1.6, 0.14, STONE, -1.2), ...sashes(O, [c - 1.6, c, c + 1.6], 19.7, 1.05, 1.6, { out: 0.26, bars: false }), ...arches(O, [c - 1.6, c, c + 1.6], 21.9, 1.05, 1.7, { out: 0.26, hood: 0.3 }), ...gable(O, c - 3.4, c + 3.4, y + 1.6, 29, 6), ...porthole(O, c, 26.5, 0.4),
    ...northGable(K, 48.5, 7.95, 31.6, 1), ...lowPorch(56.5, 64.6, -35.5, 1), ...chimney(44.6, -26.4, 3, 1.4, 26, 33.8),
    ...bow(BOWS.east, -1, y - 0.1), ...sashes(C, [-32.4, -15.2], 2.8, 1.5, 4.4), ...sashes(C, [-32.4, -15.2], 9.2, 1.5, 3.7), ...sashes(C, [-32.4, -15.2], 15.2, 1.5, 3.2),
    ...hipped(H(0), y + 0.1, H(0.62), 31.2), loft(plan(H(0.62)), 31.2, plan(H(1)), 34, SKY), hull(SLATE, [40.2, -31, y], [40.2, -12.6, y], [46, -31, y], [46, -12.6, y], [47, -22.4, 31.4], [53, -22.4, 31.4], [53, -31, y], [53, -12.6, y]), ridged('v', -35.1, -22, 40.6, 56.5, y, 31.8),
    ...nearOnly(range(4).flatMap((i) => spread(0.1, 0.9, 7).map((t) => { const e = (k: number): UV => { const r = H(k), p = r[i]!, q = r[(i + 1) % 4]!; return [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]; }; return hull(COPPER, ...([[e(0.62), 31.2], [e(1), 34]] as [UV, number][]).flatMap(([[u, v], h]): UV3[] => [[u - 0.05, v, h], [u + 0.05, v, h], [u, v - 0.05, h], [u, v + 0.05, h], [u, v, h + 0.1]])); }))),
  ];
};
function northGable(F: Face, m: number, half: number, peak: number, d: 1 | -1): RoofPart[] {
  const grid = spread(m - d * 4.9, m + d * 0.5, 4), y = EAVES.ends;
  return [
    ...gable(F, m - half, m + half, y, peak, 12), ...[2.9, 9.3, 15.3].flatMap((h, i) => [...grid.flatMap((s) => [squareWindow(F, s, h, 1, 1.6, 1, 1, SASH, GLASS, { out: 0.14, bar: 0.12 }), squareWindow(F, s, h + 1.95, 1, 1.4, 1, 1, SASH, GLASS, { out: 0.14, bar: 0.12 })]), ...sash(F, m + d * 5.2, h, 1.7, i === 0 ? 4.4 : 3.6)]),
    ...nearOnly([2.9, 9.3, 15.3].flatMap((h) => [Math.min(...grid) - 0.85, Math.max(...grid) + 0.85].map((s) => bar(F, s - 0.15, s + 0.15, h - 0.2, h + 3.6, 0.28, DRESS)).concat([bar(F, Math.min(...grid) - 1, Math.max(...grid) + 1, h - 0.4, h - 0.1, 0.3, DARK), bar(F, Math.min(...grid) - 1, Math.max(...grid) + 1, h + 3.4, h + 3.75, 0.28, DRESS), bar(F, Math.min(...grid) - 0.7, Math.max(...grid) + 0.7, h + 1.62, h + 1.93, 0.26, DRESS)]))),
    ...sash(F, m + d * 4.6, 20.8, 1.1, 1.8, { bars: false }), ...arches(F, spread(m - 2.6, m + 2.6, 4), 22.4, 0.8, 2, { hood: 0.36 }), ...sash(F, m, 27, 0.9, 1, { bars: false, sill: false }),
  ];
}
function lowPorch(u0: number, u1: number, v: number, d: 1 | -1): RoofPart[] {
  const F = N(v), m = (u0 + u1) / 2, O = d > 0 ? E(u1) : W(u0);
  return [
    ...hipped([[u0 - 0.3, v - 0.3], [u1 + 0.3, v - 0.3], [u1 + 0.3, -31.8], [u0 - 0.3, -31.8]], 6.6, [[u0 + 2.4, -31.8], [u1 - 2.4, -31.8]], 9.3), bar(F, u0, u1, 5.7, 6.65, 0.3, DRESS), F.solid([[m - 1.5, 0], [m + 1.5, 0], [m + 1.5, 4.6], [m - 1.5, 4.6]], -0.05, 0.12, VOID),
    ...nearOnly([...[-1.9, 1.9, -3.4, 3.4].map((s) => bar(F, m + s - 0.3, m + s + 0.3, 1.1, 5.6, 0.34, DRESS)), bar(F, u0, u1, 0, 1.1, 0.2, STONE), bar(F, m - 0.95, m + 0.95, 0, 3.4, 0.2, OAK)]), ...sash(O, -33.6, 2, 1.3, 2.9),
  ];
}
function bow([u, v, r]: readonly [number, number, number], d: 1 | -1, y: number, cone = true): RoofPart[] {
  const wall = r * Math.cos(Math.PI / 20) + 0.03, arc = (e: number): UV[] => round(u, v, e, 20, Math.PI / 20).filter(([a]) => (a - u) * d > -0.4);
  const tan = (q: number, e = wall): Face => { const a = (q * Math.PI) / 10 + (d > 0 ? 0 : Math.PI), m: UV = [u + e * Math.cos(a), v + e * Math.sin(a)]; return face(uv(...m), uv(m[0] - Math.sin(a) * 10, m[1] + Math.cos(a) * 10), uv(u, v)); };
  return [
    ...[-3, 0, 3].flatMap((q) => [2.8, 9.2, 15.2].flatMap((h) => sash(tan(q), 0, h, 1.15, h < 5 ? 4.2 : 3.5, { bars: false }))),
    ...[8.2, 20.2].map((h) => loft(plan(arc(r + 0.22)), h, plan(arc(r + 0.22)), h + 0.35, DARK)), loft(plan(arc(r + 0.2)), y - 0.5, plan(arc(r + 0.45)), y + 0.15, GUTTER), ...(cone ? [loft(plan(round(u, v, r + 0.5, 20, Math.PI / 20)), y + 0.15, [uv(u, v)], y + 8.2, SLATE)] : []),
  ];
}
const sidePorch = (w: Wing): RoofPart[] => {
  const { front } = w.d < 0 ? SIDE.west : SIDE.east, d = w.d, F = d < 0 ? W(front) : E(front), B = d < 0 ? W(w.wall) : E(w.wall), a = SIDE.v - SIDE.half, b = SIDE.v + SIDE.half, ends = [N(a), S(b)], mid = front - d * (2.4 + (Math.abs(front - w.wall) - 5.3) / 2), half = (Math.abs(front - w.wall) - 5.3) / 2;
  const [u0, u1] = [Math.min(w.wall, front - d * 1.4), Math.max(w.wall, front - d * 1.4)], risers = 8, tread = 0.29;
  const stones = (G: Face, s: number, r: number, spring: number): RoofPart[] => nearOnly([...ringStones(G, s, r * 2, spring, DARK, { deep: 0.22, out: 0.16, k: 10 }), ...ringStones(G, s, r * 2 + 0.44, spring, STONE, { deep: 0.95, out: 0.12, k: 13 })]);
  return [
    ...archWall(F, SIDE.v, 3, 3.6, SIDE.under, -1.45, 0.02, 10), ...stones(F, SIDE.v, 3, 3.6), bar(F, SIDE.v - 3, SIDE.v + 3, 0, SIDE.floor + 0.25, 0.05, STONE, -1.4), bar(F, SIDE.v - 3, SIDE.v + 3, SIDE.floor + 1.2, SIDE.floor + 1.27, -0.6, IRON, -0.68), ...nearOnly(spread(SIDE.v - 2.9, SIDE.v + 2.9, 26).map((s) => bar(F, s - 0.02, s + 0.02, SIDE.floor + 0.2, SIDE.floor + 1.25, -0.62, IRON, -0.66))),
    ...ends.flatMap((G) => [...archWall(G, mid, half, 4.6, SIDE.under, -1.35, 0.02), ...stones(G, mid, half, 4.6), ...nearOnly([-1, 1].map((k) => bar(G, mid + k * (half + 0.45) - 0.45, mid + k * (half + 0.45) + 0.45, 4.25, 4.65, 0.2, DRESS)))]),
    ...[[F, a - 0.3, b + 0.3], [ends[0], Math.min(w.wall, front), Math.max(w.wall, front)], [ends[1], Math.min(w.wall, front), Math.max(w.wall, front)]].flatMap(([G, p, q]) => [bar(G as Face, p as number, q as number, SIDE.top - 0.55, SIDE.top, 0.42, DARK), bar(G as Face, p as number, q as number, SIDE.top + 0.95, SIDE.top + 1.2, 0.05, DRESS, -0.4), bar(G as Face, p as number, q as number, SIDE.top, SIDE.top + 0.18, 0.05, DRESS, -0.4), ...nearOnly(spread((p as number) + 0.5, (q as number) - 0.5, 20).map((s) => bar(G as Face, s - 0.09, s + 0.09, SIDE.top + 0.15, SIDE.top + 1, -0.06, DRESS, -0.3)))]),
    ...[a, b].flatMap((v) => [...column(uv(front, v), 0.95, 0, SIDE.top + 1.9, 0.72)]),
    box(u0, a + 1.3, u1, b - 1.3, SIDE.under - 0.12, SIDE.under + 0.02, OAK), hull(SLATE, ...([[w.wall, a + 0.6, SIDE.top], [w.wall, b - 0.6, SIDE.top], [front - d * 0.8, a + 0.6, SIDE.top], [front - d * 0.8, b - 0.6, SIDE.top], [w.wall, a + 2.6, SIDE.top + 1.5], [w.wall, b - 2.6, SIDE.top + 1.5]] as UV3[])),
    box(mid - half + 0.05, SIDE.v - SIDE.half - 0.16, mid + half - 0.05, SIDE.v + SIDE.half + 0.16, -0.3, 0.02, PAVING),
    ...range(risers).map((i) => { const e = SIDE.half - 0.15 - i * tread; return box(mid - half + 0.05, SIDE.v - e, mid + half - 0.05, SIDE.v + e, 0, ((i + 1) * SIDE.floor) / risers, i % 2 ? PAVING : '#7d5d52'); }),
    box(u0 + (d < 0 ? 0 : 0.02), SIDE.v - 3.6, u1, SIDE.v + 3.6, 0, SIDE.floor, PAVING),
    B.solid(archOutline(SIDE.v, SIDE.floor, 2.7, 4.2, 1.35, 8), -0.05, 0.12, OAK), ...arched(B, SIDE.v, 4.1, 2.3, 1.25, { hood: 0.6, sill: false, out: 0.2 }), ...nearOnly([bar(B, SIDE.v - 0.04, SIDE.v + 0.04, SIDE.floor, 4, 0.2, VOID), ...[-0.65, 0.65].map((k) => bar(B, SIDE.v + k - 0.4, SIDE.v + k + 0.4, SIDE.floor + 1.1, 3.8, 0.17, VOID))]), ...sashes(B, [SIDE.v - 3.4, SIDE.v + 3.4], 2.9, 0.95, 2.8, { bars: false }),
  ];
};

const back = (): RoofPart[] => {
  const n = N(-1.35), m = N(2.9), side = [W(-18.4), E(-8.1), W(6.6), E(16.6)];
  return [
    ...hipped(rect(-18.8, -1.7, -7.7, 9.4), 25.1, [[-13.4, 3.4], [-13.4, 4.4]], 33), ...rod(-13.4, 3.9, 33, 1.2), ...hipped(rect(6.2, -1.8, 17, 17.4), 25.1, [[11.6, 3.6], [11.6, 12.6]], 33), hull(SKY, [11.2, 3.6, 32.9], [12, 3.6, 32.9], [11.2, 12.6, 32.9], [12, 12.6, 32.9], [11.6, 3.6, 33.3], [11.6, 12.6, 33.3]),
    ...[-13.25, 11.6].flatMap((c) => [...eaves(n, c - 5.1, c + 5.1, 25), string(n, c - 5.1, c + 5.1, 20.2), ...foot(n, c - 5.1, c + 5.1), ...arches(n, spread(c - 3, c + 3, 4), 21, 1, 2.6, { hood: 0.34 }), ...[-2.6, 0, 2.6].flatMap((d) => [...sash(n, c + d, 3, 0.9, 4.8, { bars: false }), ...sash(n, c + d, 9.6, 0.9, 8.6, { bars: false })])]), ...side.flatMap((F) => eaves(F, -1.3, 9, 25)),
    hull(VERDIGRIS, [-18.4, 2.6, 22], [16.6, 2.6, 22], [-18.4, 27, 22], [16.6, 27, 22], [-18.4, 20, 27.8], [16.6, 20, 27.8], [-17, 26.8, 34], [15.4, 26.8, 34]), ...nearOnly(spread(-7.2, 5.6, 16).map((u) => hull(COPPER, ...[u - 0.05, u + 0.05].flatMap((e): UV3[] => [[e, 2.7, 22.1], [e, 20, 27.9], [e, 20, 27.7], [e, 2.7, 21.9]])))),
    ...eaves(m, -5.4, 4.3, 22), ...arches(m, [-2.9, 1.5], 16.2, 2.2, 4.2, { hood: 0.5 }),
    ...STACKS.flatMap(([u, v]) => { const g = (r: number) => plan(round(u, v, r, 14)); return [loft(g(1.5), 33.6, g(1.62), 34.6, DRESS), loft(g(1.75), STACK_TOP - 1.4, g(1.8), STACK_TOP - 0.5, DRESS), loft(g(1.55), STACK_TOP - 0.5, g(1.05), STACK_TOP + 0.7, DARK), ...nearOnly([...range(14).map((i) => { const q = (i * Math.PI) / 7; return loft(plan(round(u + 1.55 * Math.cos(q), v + 1.55 * Math.sin(q), 0.14, 5)), 34.6, plan(round(u + 1.6 * Math.cos(q), v + 1.6 * Math.sin(q), 0.14, 5)), 37.2, DRESS); }), loft(g(1.72), 37.2, g(1.72), 37.6, DARK), ...range(9).map((i) => loft(g(1.52), 26 + i * 0.8, g(1.52), 26.08 + i * 0.8, DARK))])]; }),
    hull(VERDIGRIS, ...[-23.3, -4.3].flatMap((v): UV3[] => [[-5.1, v, 17.2], [3.6, v, 17.2], [-3.7, v, 19.4], [2.2, v, 19.4]])), box(-3.6, -23.2, 2.1, -4.4, 19.35, 19.5, DECK), box(-4.9, -4.2, 3.4, 2.8, 14.9, 15.2, DECK),
    ...[W(-4.8), E(3.3)].flatMap((F) => [...eaves(F, -23.3, -4.3, 17.3), ...[-20.4, -16.4, -12.4, -8.4].flatMap((s) => [...sash(F, s, 2.8, 1.4, 3.4), ...sash(F, s, 8, 1.4, 3), ...sash(F, s, 12.6, 1.4, 3)])]),
  ];
};

const northWing = (): RoofPart[] => {
  const g: Look = { sash: GREEN_SASH, stone: '#946553' }, y = EAVES.north, F = N(NORTH.front), M = N(NORTH.back), base = 0.6;
  const column4 = (G: Face, s: number, w: number, tall = 1): RoofPart[] => [
    ...sash(G, s, base + 0.7, w, 2.55, { ...g, bars: true }), ...sash(G, s, base + 5.2, w, 2.4, { ...g, bars: true }), ...sash(G, s, base + 9.6, w, 2.9, { ...g, bars: true }), ...sash(G, s, base + 14, w, 2.5 * tall, { ...g, bars: true, sill: false }),
    ...nearOnly([...ringStones(G, s, w + 0.3, base + 17, g.stone!, { deep: 0.5, out: 0.22, k: 7 }), G.solid(archOutline(s, base + 16.9, w, base + 17, w / 2, 5), 0, 0.12, '#7d4e3d')]), ...carved(G, s - w / 2, s + w / 2, base + 12.8, base + 13.8, '#7d4e3d', 0.4), ...[-1, 1].flatMap((d) => shaft(G, s + d * (w / 2 + 0.28), base + 9.6, base + 17, 0.12, 0.3, g.stone!)),
  ];
  const strings = (G: Face, a: number, b: number): RoofPart[] => [...nearOnly([bar(G, a, b, 0, 1.1, 0.2, NORTH_STONE)]), string(G, a, b, base + 3.9, 0.35, 0.26, '#7d4e3d'), string(G, a, b, base + 8.9, 0.22, 0.2, '#7d4e3d'), bar(G, a, b, y - 0.95, y - 0.5, 0.3, '#7d4e3d'), bar(G, a, b, y - 0.55, y - 0.1, 0.55, '#7d4e3d'), ...corbels(G, a + 0.1, b - 0.1, y - 1.25, 0.32, 0.16, 0.25, 0.36, g.stone!)];
  const rail = (u0: number, v0: number, u1: number, v1: number): RoofPart[] => [box(u0, v0, u1, v1, y, y + 0.25, NORTH_STONE), box(u0 - 0.04, v0 - 0.04, u1 + 0.04, v1 + 0.04, y + 1, y + 1.22, g.stone!), ...nearOnly(((): RoofPart[] => { const along = u1 - u0 > v1 - v0, n = Math.round((along ? u1 - u0 : v1 - v0) / 0.42), m = along ? (v0 + v1) / 2 : (u0 + u1) / 2; return spread(along ? u0 + 0.2 : v0 + 0.2, along ? u1 - 0.2 : v1 - 0.2, n).map((s, i) => { const w = i % 11 < 3 ? 0.21 : 0.1; return along ? box(s - w, m - 0.13, s + w, m + 0.13, y + 0.2, y + 1.05, NORTH_STONE) : box(m - 0.13, s - w, m + 0.13, s + w, y + 0.2, y + 1.05, NORTH_STONE); }); })())];
  const attic = (G: Face, c: number, h: number): RoofPart[] => [
    G.solid([[c - h, y - 0.1], [c + h, y - 0.1], [c + h, y + 1.2], [c, y + 2.6], [c - h, y + 1.2]], -0.6, 0.12, NORTH_STONE), ...[-1, 1].flatMap((d) => [G.solid([[c + d * h, y - 0.1], [c + d * (h - 1.1), y - 0.1], [c + d * (h - 1.1), y + 1.95], [c + d * h, y + 1.95]], -0.7, 0.22, NORTH_STONE), G.solid([[c + d * (h - 1), y + 1.2], [c + d * (h - 1), y + 1.55], [c, y + 2.95], [c, y + 2.5]], -0.68, 0.3, g.stone!)]), bar(G, c - 0.8, c + 0.8, y + 2.3, y + 3.5, 0.26, NORTH_STONE, -0.7),
    ...nearOnly([...[-3, -2, -1, 0, 1, 2, 3].flatMap((i) => { const w = 0.62, k = 1.1 - Math.abs(i) * 0.26; return [G.solid(archOutline(c + i * 1.02, y + 0.25, w, y + 0.45 + k * 0.7, w / 2, 4), 0, 0.17, '#7d4e3d'), ...ringStones(G, c + i * 1.02, w, y + 0.45 + k * 0.7, g.stone!, { deep: 0.18, out: 0.26, k: 4 })]; }), bar(G, c - 0.9, c + 0.9, y + 3.2, y + 3.6, 0.36, g.stone!, -0.75), ...[-1, 1].map((d) => bar(G, c + d * (h - 0.55) - 0.62, c + d * (h - 0.55) + 0.62, y + 1.75, y + 2.1, 0.32, g.stone!, -0.75))]),
  ];
  const c = NORTH.axis, side = (G: Face, u: number, at: readonly number[]): RoofPart[] => at.flatMap((s) => column4(G, s, 1.2));
  const bows = [[BOWS.northWest, -1], [BOWS.northEast, 1]] as const;
  return [
    ...[-15, -12.4, -9.8, 7.8, 10.4, 13].flatMap((s) => column4(F, s, 1.15)), ...strings(F, -17.3, -7.5), ...strings(F, 5.6, 15.2), ...strings(M, -19.8, -17.3), ...strings(M, 15.2, 16.8), ...strings(E(-7.5), NORTH.front, NORTH.back), ...strings(W(5.6), NORTH.front, NORTH.back),
    ...[c - 3.55, c, c + 3.55].flatMap((s) => [...sash(M, s, base + 9, 2.3, 2.8, { ...g, sill: false }), ...sash(M, s, base + 13.7, 2.3, 2.6, { ...g, sill: false }), ...nearOnly([...ringStones(M, s, 2.5, base + 17, g.stone!, { deep: 0.9, out: 0.24, k: 11 }), ...ringStones(M, s, 4.3, base + 17, '#7d4e3d', { deep: 0.16, out: 0.34, k: 11 }), M.solid(archOutline(s, base + 16.7, 2.4, base + 17, 1.2, 7), 0, 0.12, '#7d4e3d')]), ...carved(M, s - 1.1, s + 1.1, base + 12.1, base + 13.4, '#7d4e3d', 0.42)]),
    ...[-5.4, -1.78, 1.78, 5.4].flatMap((d) => [-0.32, 0.32].flatMap((e) => shaft(M, c + d + e, base + 8.9, base + 17, 0.24, 0.42, g.stone!))), ...sashes(M, [c - 4.9, c + 4.9], 6.6 + base, 1.2, 1.4, g), string(M, -7.5, 5.6, base + 8.5, 0.3, 0.3, '#7d4e3d'), bar(M, -7.5, 5.6, y - 0.55, y - 0.1, 0.5, '#7d4e3d'), ...attic(M, c, 6.5),
    ...porchNorth(g),
    ...([[W(-20.7), -55.4, -52], [W(-19.8), -67, -57], [W(-21.5), -52, -38], [W(-20.7), -38, -32.5], [W(-17.9), -32.5, -23.3], [E(16.8), -67, -57], [E(17.4), -57, -51], [E(18.1), -51, -38.7], [E(17.4), -38.7, -32.7], [E(14.8), -32.7, -23.3]] as [Face, number, number][]).flatMap(([G, a, b]) => strings(G, a, b)),
    ...side(W(-19.8), 0, [-64.9, -62, -59.1]), ...side(W(-20.7), 0, [-54.6, -35.2]), ...side(W(-17.9), 0, [-30, -26.4]), ...side(E(16.8), 0, [-64.9, -62, -59.1]), ...side(E(17.4), 0, [-54, -35.7]), ...side(E(14.8), 0, [-30, -26.4]),
    ...bows.flatMap(([[u, v, r], d]) => {
      const wall = r * Math.cos(Math.PI / 20) + 0.03, tan = (q: number): Face => { const a = (q * Math.PI) / 10 + (d > 0 ? 0 : Math.PI), m: UV = [u + wall * Math.cos(a), v + wall * Math.sin(a)]; return face(uv(...m), uv(m[0] - Math.sin(a) * 10, m[1] + Math.cos(a) * 10), uv(u, v)); }, arc = (e: number): UV[] => round(u, v, e, 20, Math.PI / 20).filter(([a]) => (a - u) * d > -0.3);
      return [...[-3, 0, 3].flatMap((q) => { const G = tan(q); return [base + 0.7, base + 5.2, base + 9.6, base + 14].flatMap((h, i) => sash(G, 0, h, 1.15, i % 3 ? 2.4 : 2.3, { ...g, bars: false })).concat(nearOnly([...ringStones(G, 0, 1.2, base + 16.7, g.stone!, { deep: 0.4, out: 0.2, k: 6 })])); }),
        loft(plan(arc(r + 0.2)), base + 3.9, plan(arc(r + 0.2)), base + 4.2, '#7d4e3d'), loft(plan(arc(r + 0.05)), 18, plan(arc(r + 0.45)), 18.7, '#7d4e3d'), loft(plan(arc(r + 0.3)), 18.7, plan(arc(r + 0.3)), 18.85, DECK), ...attic(d < 0 ? W(-21.5) : E(18.1), v, 5.6)];
    }),
    ...strings(S(-23.3), -17.9, -4.8), ...strings(S(-23.3), 3.3, 14.8), ...[-15.6, -11.5, -7.4, 5.9, 9, 12.1].flatMap((s) => column4(S(-23.3), s, 1.15)),
    box(-17.6, -66.8, 14.6, -23.7, y, y + 0.12, DECK), box(-21.2, -57, -17.6, -32.7, y, y + 0.12, DECK), box(14.6, -57, 17.4, -32.9, y, y + 0.12, DECK),
    ...rail(-17.3, NORTH.front, -7.5, NORTH.front + 0.35), ...rail(5.6, NORTH.front, 15.2, NORTH.front + 0.35), ...rail(-19.8, -67, -19.45, -57), ...rail(-20.7, -57, -20.35, -50.4), ...rail(-20.7, -39, -20.35, -32.5), ...rail(-17.9, -32.5, -17.55, -23.3), ...rail(16.45, -67, 16.8, -57), ...rail(17.05, -57, 17.4, -50.5), ...rail(17.05, -39, 17.4, -32.7), ...rail(14.45, -32.7, 14.8, -23.3), ...rail(-17.9, -23.65, -4.8, -23.3), ...rail(3.3, -23.65, 14.8, -23.3),
    hull(VERDIGRIS, ...[-59.5, -27.5].flatMap((v): UV3[] => [[-6.6, v, y], [4.6, v, y], [-5.2, v + (v < -40 ? 1.4 : 0), y + 3.2], [3.2, v + (v < -40 ? 1.4 : 0), y + 3.2]])), box(-4.4, -55, 2.4, -34.5, y + 3.15, y + 3.3, GUTTER), box(-3.6, -33.4, 1.6, -28, y + 3.1, y + 3.9, '#b9bcb8'), ...nearOnly([-32, -29.4].map((v) => loft(plan(round(-1, v, 1.1, 10)), y + 3.9, plan(round(-1, v, 1.1, 10)), y + 4, '#4b5054'))),
    ...nearOnly(spread(-57, -28.5, 28).flatMap((v) => [-1, 1].map((d) => hull('#5f8878', ...[v - 0.05, v + 0.05].flatMap((e): UV3[] => [[-1 + d * 5.65, e, y], [-1 + d * 4.25, e, y + 3.26], [-1 + d * 5.5, e, y], [-1 + d * 4.1, e, y + 3.26]]))))),
    hull(SKY, ...[-64.8, -61].flatMap((v): UV3[] => [[-4, v, y + 0.4], [2, v, y + 0.4], [-1, v, y + 2.2]])), hull(SKY, ...[-27, -24.2].flatMap((v): UV3[] => [[3.4, v, y + 0.4], [9.4, v, y + 0.4], [4.4, v, y + 2.6], [8.4, v, y + 2.6]])), box(9.6, -33, 12.4, -30.2, y, y + 1.8, DECK),
  ];
};
function porchNorth(g: Look): RoofPart[] {
  const c = NORTH.axis, F = N(-69.4), t = NORTH.terrace, top = NORTH.porchTop, stone = g.stone!, dark = '#7d4e3d', steps = 5;
  return [
    F.solid(archOutline(c, t, 3.6, t + 1.9, 1.8, 10), -0.05, 0.12, VOID), F.solid(archOutline(c, t, 2.5, t + 2, 1.25, 8), -0.05, 0.2, OAK), ...sashes(F, [c - 0.58, c + 0.58], t + 0.9, 0.7, 1.5, { out: 0.26, bars: false, sill: false, sash: OAK, stone: OAK }),
    ...[-4.9, 4.9].flatMap((d) => [...arched(F, c + d, t + 0.35, 1.1, 1.75, { ...g, hood: 0.5 }), ...nearOnly(ringStones(F, c + d, 2.4, t + 1.55, dark, { deep: 0.16, out: 0.3, k: 7 }))]),
    ...nearOnly([...ringStones(F, c, 3.6, t + 1.9, dark, { deep: 0.4, out: 0.34, k: 11 }), ...ringStones(F, c, 4.4, t + 1.9, stone, { deep: 1.1, out: 0.24, k: 13 }), ...ringStones(F, c, 6.6, t + 1.9, dark, { deep: 0.22, out: 0.44, k: 13 }), ...[-1, 1].flatMap((d) => [bar(F, c + d * 2.9 - 1, c + d * 2.9 + 1, t + 1.55, t + 1.95, 0.4, dark), F.solid([[c + d * 2.9 - 0.12, t + 2.6], [c + d * 2.9 + 0.12, t + 2.6], [c + d * 2.9 + 0.2, t + 3.4], [c + d * 2.9 - 0.2, t + 3.4]], 0.2, 0.6, IRON)]),
      F.solid([[c - 1, 5.3], [c + 1, 5.3], [c + 1.2, 6.6], [c, 7.3], [c - 1.2, 6.6]], 0, 0.6, dark), ...[-1, 1].map((d) => F.solid([[c + d * 1.1, 5.2], [c + d * 2.6, 5.6], [c + d * 2, 6.5], [c + d * 1.2, 6.8]], 0, 0.5, stone))]),
    bar(F, -7.4, 5.5, top - 0.35, top, 0.3, dark), ...[[-7.4, -4.2], [2.3, 5.5]].flatMap(([a, b]) => [bar(F, a!, b!, top + 0.85, top + 1.1, 0.1, stone, -0.35), ...nearOnly(spread(a! + 0.2, b! - 0.2, 9).map((s) => bar(F, s - 0.12, s + 0.12, top, top + 0.9, 0.02, NORTH_STONE, -0.26)))]), ...[-1, 1].map((d) => bar(F, c + d * 2.7 - 0.55, c + d * 2.7 + 0.55, top - 0.4, top + 2.9, 0.35, NORTH_STONE, -1.4)), bar(F, c - 2.6, c + 2.6, top + 1.9, top + 2.4, 0.2, stone, -1.4), ...sashes(N(NORTH.back), [c - 1.2, c + 1.2], 6.7, 1, 1.4, g),
    box(-7.35, -72.35, 5.45, -69.3, 0, t, PAVING), ...range(steps).map((i) => box(c - 4.6, -72.3 - (steps - i) * 0.34, c + 4.6, -72, 0, ((i + 1) * t) / (steps + 1), i % 2 ? PAVING : '#7d5d52')),
    ...[-1, 1].flatMap((d) => [box(Math.min(c + d * 4.65, c + d * 5.8), -74.3, Math.max(c + d * 4.65, c + d * 5.8), -71.6, 0, t + 0.35, NORTH_STONE), ...nearOnly([box(Math.min(c + d * 4.6, c + d * 5.85), -74.35, Math.max(c + d * 4.6, c + d * 5.85), -71.6, t + 0.3, t + 0.5, stone)]),
      hull(NORTH_STONE, [c + d * 5.8, -72.6, 0], [c + d * 5.8, -72.3, 0], [c + d * 16.6, -71.4, 0], [c + d * 16.6, -71.1, 0], [c + d * 5.8, -72.6, t + 0.25], [c + d * 5.8, -72.3, t + 0.25], [c + d * 16.6, -71.4, 0.35], [c + d * 16.6, -71.1, 0.35]), hull(IRON, [c + d * 2, -72, t + 0.9], [c + d * 2.06, -72, t + 0.9], [c + d * 2, -74, 0.95], [c + d * 2.06, -74, 0.95], [c + d * 2, -72, t + 0.97], [c + d * 2, -74, 1.02])]),
  ];
}

const visitors = (): RoofPart[] => {
  const G = S(36.6), a = -44, b = -24.5;
  return [
    { ...G.solid([[a + 0.1, 0.95], [b, 0.95], [b, 2.7], [a + 0.1, 2.7]], -0.2, 0.02, IRON), glass: GLASS, bands: spread(a + 1.1, b - 1, 10).map((s) => ({ from: G.at3(s, 0.02, 1), to: G.at3(s, 0.02, 2.65), width: 1.75 })) },
    { ...E(b).solid([[30.4, 0], [36.5, 0], [36.5, 2.7], [30.4, 2.7]], -0.2, 0.05, IRON), glass: GLASS, bands: [31.5, 33.4, 35.4].map((s) => ({ from: E(b).at3(s, 0.05, 0.1), to: E(b).at3(s, 0.05, 2.6), width: 1.6 })) },
    hull('#3b3f42', [a - 0.1, 30, 3.35], [-19.2, 30, 3.35], [a - 0.1, 38, 2.95], [-19.2, 38, 2.95], [a - 0.1, 30, 3.55], [-19.2, 30, 3.55], [a - 0.1, 38, 3.1], [-19.2, 38, 3.1]), hull('#8f6238', [a, 30.1, 3.25], [-19.4, 30.1, 3.25], [a, 37.8, 2.85], [-19.4, 37.8, 2.85], [a, 30.1, 3.36], [-19.4, 30.1, 3.36], [a, 37.8, 2.96], [-19.4, 37.8, 2.96]),
    ...nearOnly([...spread(31, 37.4, 14).map((v) => hull('#6f4a2a', [a, v - 0.05, 3.2 - ((v - 30.1) / 7.7) * 0.4], [-19.4, v - 0.05, 3.2 - ((v - 30.1) / 7.7) * 0.4], [a, v + 0.05, 3.2 - ((v - 30.1) / 7.7) * 0.4], [-19.4, v + 0.05, 3.2 - ((v - 30.1) / 7.7) * 0.4], [a, v, 3.32 - ((v - 30.1) / 7.7) * 0.4], [-19.4, v, 3.32 - ((v - 30.1) / 7.7) * 0.4]))]), loft(plan(round(-20.2, 36.6, 0.13, 8)), 0, plan(round(-20.2, 36.6, 0.13, 8)), 3, DRESS),
  ];
};

export default {
  osm: 'w15089986',
  name: 'Ontario Legislative Building',
  wall: STONE,
  roof: SLATE,
  trim: DRESS,
  glass: GLASS,
  style: 'blank',
  surface: 'rough-stone',
  mortar: '#614a40',
  wallColours: [{ parts: [uv(-10, -45), uv(-26, -44.7), uv(23, -44.8), uv(-1, -68.2)], colour: NORTH_STONE, minLength: 0.5 }],
  roofParts: [
    ...towers(), ...greatRoof(), ...centre(), ...porch(), ...blockSide(W(-17.6)), ...blockSide(E(16)), ...westRange(), ...eastRange(), ...westPavilion(), ...eastPavilion(),
    ...wing(WEST), ...wing(EAST), ...westEnd(), ...eastEnd(), ...sidePorch(WEST), ...sidePorch(EAST), ...back(), ...northWing(), ...visitors(),
  ],
} satisfies BuildingProfile;
