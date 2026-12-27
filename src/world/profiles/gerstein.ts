import type { BuildingProfile, LocalXZ, RoofPart } from '../appearance/profile.ts';
import type { CrystalPoint } from '../appearance/parts/crystal.ts';
import { APSE, CHIMNEYS, CROSS_U, GABLE_V, PIECES, rect, ringOf, TOWER, TURRETS, uv, type Rubble, type Stone, type UV } from './kit/gerstein-plan.ts';
import { lettering, textWidth } from './kit/lettering.ts';
import { nearOnly } from './kit/near-only.ts';
import { archOutline, circle, corbels, face, loft, ringStones, roundWindow, squareWindow, type Face } from './kit/stonework.ts';


const OLD = '#625d55';
const LATER = '#857c6c';
const FIFTIES = '#9a8d75';
const SMOOTH = '#b3a58c';
const SPLIT = '#a1998a';
const BUFF = '#a3957a';
const PALE = '#cbc0a8';
const DARK = '#4b473f';
const SLATE = '#727470', TOWER_SLATE = '#696259', RANGE_SLATE = '#746e63';
const COPPER = '#7fa394', FLAT = '#6b6862', GUTTER = '#35332f', GLASS = '#2e363d', SASH = '#d6d3c8', IRON = '#23262a', OAK = '#2f2b29';
const ALU = '#b9bdba', BRONZE = '#302e2b', PANEL = '#7f8482', CONCRETE = '#a7a297', METAL = '#737c7b', WHITE = '#d9dcdb', HEDGE = '#3f4a2c';
const STONES: Record<Stone, string> = { old: OLD, later: LATER, fifties: FIFTIES, smooth: SMOOTH, morrison: SPLIT };
const TONES: Record<'old' | 'later', readonly string[]> = {
  old: ['#524e47', '#6f6a60', '#5a564f', '#77715f', '#4c4843', '#69645b'], later: ['#726a5c', '#958b78', '#7b7263', '#9c8f76', '#6d6558', '#8b8271'],
};

type UV3 = readonly [u: number, v: number, y: number];
const p3 = ([u, v, y]: UV3): CrystalPoint => { const [x, z] = uv(u, v); return [x, y, z]; };
const hull = (colour: string, ...pts: UV3[]): RoofPart & { type: 'crystal' } => ({ type: 'crystal', colour, corners: pts.map(p3) });
const plan = (u0: number, v0: number, u1: number, v1: number): LocalXZ[] => rect(u0, v0, u1, v1).map(([u, v]) => uv(u, v));
const box = (u0: number, v0: number, u1: number, v1: number, y0: number, y1: number, colour: string): RoofPart => ({ type: 'block', outline: plan(u0, v0, u1, v1), y: y0, height: y1 - y0, colour });
const S = (v: number): Face => face(uv(0, v), uv(100, v), uv(0, v - 10)), N = (v: number): Face => face(uv(0, v), uv(100, v), uv(0, v + 10));
const E = (u: number): Face => face(uv(u, 0), uv(u, 100), uv(u - 10, 0)), W = (u: number): Face => face(uv(u, 0), uv(u, 100), uv(u + 10, 0));
const between = (a: UV, b: UV, inside: UV): Face => face(uv(...a), uv(...b), uv(...inside));
const range = (n: number): number[] => Array.from({ length: n }, (_, i) => i);
const bar = (F: Face, s0: number, s1: number, y0: number, y1: number, out: number, colour: string, t0 = -0.1): RoofPart & { type: 'crystal' } => F.solid([[s0, y0], [s1, y0], [s1, y1], [s0, y1]], t0, out, colour);
const mix = (a: number, b: number, c = 0): number => Math.abs(Math.sin(a * 12.99 + b * 78.23 + c * 37.7) * 43758.5) % 1;
export const RUBBLE: Rubble[] = [];
const rubble = (stone: Stone, u0: number, v0: number, u1: number, v1: number, top: number, clear?: number): void => {
  RUBBLE.push({ stone, top, outline: plan(u0, v0, u1, v1), ...(clear === undefined ? {} : { lift: { at: uv((u0 + u1) / 2, (v0 + v1) / 2), clear } }) });
};

interface Arched { stone?: string; deep?: number; jamb?: number; out?: number; sill?: boolean; shafts?: boolean }
const arched = (F: Face, s: number, y: number, w: number, h: number, o: Arched = {}): RoofPart[] => {
  const { stone = BUFF, deep = 0.26, jamb = 0.18, out = 0.2, sill = true, shafts = false } = o, spring = y + h - w / 2;
  return [
    ...roundWindow(F, s, y, w, h, SASH, GLASS, { out: 0.07, bar: 0.06 }),
    ...nearOnly([
      ...ringStones(F, s, w, spring, stone, { deep, out }),
      ...[-1, 1].map((d) => bar(F, Math.min(s + d * w / 2, s + d * (w / 2 + jamb)), Math.max(s + d * w / 2, s + d * (w / 2 + jamb)), y, spring, out * 0.65, stone)),
      ...(sill ? [bar(F, s - w / 2 - jamb, s + w / 2 + jamb, y - 0.2, y, out + 0.04, DARK)] : []),
      ...(shafts ? [-1, 1].flatMap((d) => column(F, s + d * (w / 2 + deep / 2), 0.16, 0.1, y, spring + 0.08, stone)) : []),
    ]),
  ];
};
const column = (F: Face, s: number, t: number, r: number, y0: number, y1: number, colour: string): RoofPart[] => {
  const p = F.at3(s, t, 0), c: LocalXZ = [p[0], p[2]], at = (q: number, y: number, q1: number, y2: number): RoofPart => loft(circle(c, q, 6), y, circle(c, q1, 6), y2, colour);
  return [at(r, y0 + 0.12, r, y1 - 0.2), at(r * 1.5, y0, r * 1.2, y0 + 0.14), at(r * 1.05, y1 - 0.24, r * 1.8, y1)];
};
const shouldered = (F: Face, s: number, y: number, w: number, h: number, stone = BUFF): RoofPart[] => [
  squareWindow(F, s, y, w, h, 1, 2, SASH, GLASS, { out: 0.07 }),
  ...nearOnly([
    ...[-1, 1].flatMap((d) => [bar(F, Math.min(s + d * w / 2, s + d * (w / 2 + 0.2)), Math.max(s + d * w / 2, s + d * (w / 2 + 0.2)), y, y + h, 0.14, stone),
      F.solid([[s + d * w / 2, y + h], [s + d * (w / 2 - 0.15), y + h], [s + d * w / 2, y + h - 0.24]], -0.05, 0.14, stone)]),
    bar(F, s - w / 2 - 0.2, s + w / 2 + 0.2, y + h, y + h + 0.26, 0.14, stone), bar(F, s - w / 2 - 0.2, s + w / 2 + 0.2, y - 0.18, y, 0.22, stone),
  ]),
];
const plain = (F: Face, s: number, y: number, w: number, h: number, cols: number, rows: number, stone = BUFF, frame = SASH): RoofPart[] => [
  squareWindow(F, s, y, w, h, cols, rows, frame, GLASS, { out: 0.07, bar: 0.06 }),
  ...nearOnly([bar(F, s - w / 2 - 0.14, s + w / 2 + 0.14, y + h, y + h + 0.2, 0.12, stone), bar(F, s - w / 2 - 0.14, s + w / 2 + 0.14, y - 0.14, y, 0.16, stone), ...[-1, 1].map((d) => bar(F, s + d * (w / 2 + 0.07) - 0.07, s + d * (w / 2 + 0.07) + 0.07, y, y + h, 0.12, stone))]),
];
const glazed = (F: Face, s0: number, s1: number, y0: number, y1: number, out: number, frame: string, glass: string, panes: readonly (readonly [s: number, y: number, w: number, h: number])[]): RoofPart =>
  ({ ...bar(F, s0, s1, y0, y1, out, frame, -0.05), glass, bands: panes.map(([s, y, w, h]) => ({ from: F.at3(s, out, y), to: F.at3(s, out, y + h), width: w })) });
const lights = (s0: number, s1: number, n: number, rows: readonly (readonly [y: number, h: number])[], gap = 0.07): [number, number, number, number][] =>
  rows.flatMap(([y, h]) => range(n).map((i): [number, number, number, number] => [s0 + ((i + 0.5) * (s1 - s0)) / n, y, (s1 - s0) / n - gap, h]));

const string = (F: Face, s0: number, s1: number, y: number, h = 0.18, out = 0.18, colour = DARK): RoofPart[] => nearOnly([bar(F, s0, s1, y, y + h, out, colour)]);
const eaves = (F: Face, s0: number, s1: number, y: number, gap = 0.55, stone = BUFF): RoofPart[] => [
  bar(F, s0, s1, y - 0.04, y + 0.14, 0.42, GUTTER), ...nearOnly([bar(F, s0, s1, y - 0.18, y - 0.04, 0.32, stone)]), ...corbels(F, s0 + 0.2, s1 - 0.2, y - 0.52, 0.34, 0.22, 0.28, gap, stone),
];
const downpipe = (F: Face, s: number, y: number): RoofPart[] => nearOnly([bar(F, s - 0.06, s + 0.06, 0.1, y, 0.16, GUTTER, 0.02)]);
const gableEnd = (F: Face, s0: number, s1: number, y: number, rise: number, stone: 'old' | 'later', o: { t0?: number; coping?: string; out?: number } = {}): RoofPart[] => {
  const { t0 = -0.6, coping = DARK, out = 0 } = o, c = (s0 + s1) / 2, half = (s1 - s0) / 2;
  return [
    F.solid([[s0, y - 0.05], [s1, y - 0.05], [c, y + rise]], t0, out, STONES[stone]),
    ...[-1, 1].map((d) => { const a = c + d * (half + 0.1); return F.solid([[a, y - 0.15], [a, y + 0.3], [c, y + rise + 0.42], [c, y + rise - 0.06]], t0 - 0.05, out + 0.14, coping); }),
    ...nearOnly(range(Math.floor((rise - 0.35) / 0.34)).flatMap((i) => {
      const y0 = y + i * 0.34, reach = half * (1 - (y0 + 0.4 - y) / rise), n = Math.floor(reach / 0.42);
      return range(n).map((k) => { const m = mix(i, k, s0), a = c - reach + ((k + 0.1 + 0.4 * m) * 2 * reach) / n; return bar(F, a, Math.min(a + 0.35 + 0.4 * m, c + reach), y0 + 0.02, y0 + 0.31, out + 0.012, TONES[stone][Math.floor(m * 97) % 6]!, out - 0.05); });
    })),
  ];
};
const slates = (along: 'u' | 'v', u0: number, v0: number, u1: number, v1: number, y: number, rise: number, colour = SLATE, over = 0.15): RoofPart[] => {
  const um = (u0 + u1) / 2, vm = (v0 + v1) / 2, foot = y - over * (rise / ((along === 'u' ? v1 - v0 : u1 - u0) / 2));
  const ends: UV3[] = along === 'u' ? [u0, u1].flatMap((u): UV3[] => [[u, v0 - over, foot], [u, v1 + over, foot], [u, vm, y + rise]]) : [v0, v1].flatMap((v): UV3[] => [[u0 - over, v, foot], [u1 + over, v, foot], [um, v, y + rise]]);
  const cap = (d: number, h: number): UV3[] => (along === 'u' ? [u0, u1].map((u): UV3 => [u, vm + d, h]) : [v0, v1].map((v): UV3 => [um + d, v, h]));
  return [hull(colour, ...ends), ...nearOnly([hull(DARK, ...cap(-0.14, y + rise - 0.1), ...cap(0.14, y + rise - 0.1), ...cap(0, y + rise + 0.1))])];
};
const louvre = (F: Face, s: number, y: number, w: number, h: number, colour = '#c3c0b6'): RoofPart[] => [bar(F, s - w / 2, s + w / 2, y, y + h, 0.05, '#6a6962'), ...nearOnly(range(Math.floor(h / 0.14)).map((i) => bar(F, s - w / 2, s + w / 2, y + 0.03 + i * 0.14, y + 0.11 + i * 0.14, 0.09, colour)))];

const tower = (): RoofPart[] => {
  const { u: TU, v: TV, half: H } = TOWER, c = uv(TU, TV);
  const belfry = (F: Face, m: number): RoofPart[] => [
    ...[-1.42, 1.42].flatMap((d) => {
      const a = m + d, y = 20.08;
      return [
        F.solid(archOutline(a, 16.2, 2.06, y, 1.03, 8), -0.05, 0.08, PALE), ...ringStones(F, a, 2.1, y, BUFF, { deep: 0.3, out: 0.3, k: 8 }), ...ringStones(F, a, 1.66, y, BUFF, { deep: 0.23, out: 0.18, k: 8 }),
        ...[-0.32, 0.32].flatMap((q) => roundWindow(F, a + q, 17.95, 0.32, 2.38, '#8d836d', GLASS, { out: 0.11, bar: 0.03, k: 4 })),
        { type: 'crystal' as const, colour: DARK, corners: [a - 1.05, a + 1.05].flatMap((s) => [F.at3(s, 0.02, 17.95), F.at3(s, 0.02, 16.2), F.at3(s, 0.3, 17.1), F.at3(s, 0.3, 16.2)]) },
        ...nearOnly([...column(F, a, 0.14, 0.08, 17.5, 19.9, PALE), ...[-1, 1].flatMap((e) => [...column(F, a + e * 0.72, 0.13, 0.08, 17.4, y, BUFF), ...column(F, a + e * 0.95, 0.2, 0.09, 17.1, y, BUFF)])]),
      ];
    }),
    ...nearOnly([-2.62, -0.13, 0.13, 2.62].flatMap((d) => column(F, m + d, 0.24, 0.1, 16.2, 20.08, BUFF))),
    ...string(F, m - H, m - 2.5, 20.02, 0.16, 0.12), ...string(F, m + 2.5, m + H, 20.02, 0.16, 0.12), ...string(F, m - 0.3, m + 0.3, 20.02, 0.16, 0.32),
    ...corbels(F, m - H + 0.15, m + H - 0.15, 21.98, 0.42, 0.22, 0.34, 0.45, BUFF),
  ];
  return [
    ...belfry(W(TU - H), TV), ...belfry(E(TU + H), TV), ...belfry(N(TV - H), TU), ...belfry(S(TV + H), TU),
    box(TU - H - 0.18, TV - H - 0.18, TU + H + 0.18, TV + H + 0.18, 15.98, 16.2, DARK), box(TU - H - 0.36, TV - H - 0.36, TU + H + 0.36, TV + H + 0.36, 22.4, 22.66, BUFF), box(TU - H - 0.5, TV - H - 0.5, TU + H + 0.5, TV + H + 0.5, 22.66, 22.9, GUTTER),
    loft(plan(TU - H - 0.48, TV - H - 0.48, TU + H + 0.48, TV + H + 0.48), 22.88, [c], 27.5, TOWER_SLATE),
    loft(circle(c, 0.42, 8), 27.05, circle(c, 0.1, 8), 27.95, COPPER), loft(circle(c, 0.1, 6), 27.9, circle(c, 0.13, 6), 28.6, COPPER), loft(circle(c, 0.13, 8), 28.5, circle(c, 0.24, 8), 28.75, COPPER), loft(circle(c, 0.24, 8), 28.75, circle(c, 0.12, 8), 29.02, COPPER),
  ];
};

const porch = (): RoofPart[] => {
  const c = TOWER.v, H = TOWER.half, F = W(-30.3), D = W(-29.2 - 0.04), spring = 4.65, floor = 1.19, depth = 1.1;
  for (const [a, b, clear] of [[-0.95, 0.95, 6.95], [0.95, 1.6, 6.74], [-1.6, -0.95, 6.74], [1.6, 2.2, 6.3], [-2.2, -1.6, 6.3]] as const) rubble('old', -30.3, c + a, -29.2, c + b, 10.6, clear);
  const L = c - 2.98, R = c + 2.98, y0 = 10.72, m = 0.88, rise = 2.62;
  const lattice = [1, -1].flatMap((d) => range(11).flatMap((i): RoofPart[] => {
    const from = d > 0 ? L + 0.25 + i * 0.52 : R - 0.25 - i * 0.52, far = d > 0 ? R - 0.2 : L + 0.2, run = (Math.abs(far - from) * m) / (1 + m);
    if (run < 0.25) return [];
    const to = from + d * run, w = 0.065;
    return [F.solid([[from - w, y0], [from + w, y0], [to + w, y0 + run], [to - w, y0 + run]], 0, 0.1, DARK)];
  }));
  const scroll = (s: number, y: number, r: number): RoofPart[] => [1, -1].map((d) => D.solid([0, 1, 2, 3, 4, 5].map((i): [number, number] => [s + d * r * 0.5 + r * 0.5 * Math.cos((i * Math.PI) / 3), y + r * 0.5 * Math.sin((i * Math.PI) / 3)]), 0.1, 0.135, IRON));
  return [
    ...ringStones(F, c, 4, spring, BUFF, { deep: 0.7, out: 0.1, k: 12, t0: -0.4 }), ...ringStones(F, c, 3.3, spring, PALE, { deep: 0.45, out: -0.16, k: 10, t0: -0.75 }), ...ringStones(F, c, 2.66, spring, PALE, { deep: 0.42, out: -0.44, k: 10, t0: -1 }),
    F.solid(archOutline(c, 4.45, 2.8, spring, 1.4, 8), -depth - 0.02, -0.74, PALE),
    ...nearOnly([
      ...range(21).map((i) => { const q = ((i + 0.5) * Math.PI) / 21; return F.solid([[-0.05, -0.06], [0.05, -0.06], [0.05, 0.06], [-0.05, 0.06]].map(([p, r]): [number, number] => [c - (1.94 + r!) * Math.cos(q) + p! * Math.sin(q), spring + (1.94 + r!) * Math.sin(q) + p! * Math.cos(q)]), -0.2, -0.06, PALE); }),
      ...range(13).map((i) => { const q = ((i + 0.5) * Math.PI) / 13; return F.solid(range(6).map((k): [number, number] => [c - 2.5 * Math.cos(q) + 0.12 * Math.cos((k * Math.PI) / 3), spring + 2.5 * Math.sin(q) + 0.12 * Math.sin((k * Math.PI) / 3)]), 0.05, 0.17, DARK); }),
      ...ringStones(F, c, 5.36, spring, DARK, { deep: 0.13, out: 0.18, k: 12 }), ...ringStones(F, c, 2.75, spring, PALE, { deep: 0.1, out: -0.38, k: 10, t0: -0.5 }),
    ]),
    ...[-1, 1].flatMap((d) => {
      const at = (a: number, b: number, t0: number, t1: number, y1: number, y = floor): RoofPart => bar(F, Math.min(c + d * a, c + d * b), Math.max(c + d * a, c + d * b), y, y1, t1, PALE, t0);
      return [
        at(1.13, 1.5, -depth, -0.74, spring), at(1.5, 1.88, -depth, -0.44, spring), at(1.88, 2.24, -depth, -0.16, spring), at(2.6, 3.05, -0.05, 0.12, spring, 0.02),
        ...nearOnly([[1.62, -0.58], [2, -0.3], [2.4, 0.08]].flatMap(([a, t]) => column(F, c + d * a!, t!, 0.14, floor, spring - 0.12, PALE))),
        ...nearOnly([at(1.4, 1.84, -0.8, -0.38, spring + 0.06, spring - 0.14), at(1.8, 2.2, -0.5, -0.08, spring + 0.06, spring - 0.14), at(2.16, 3.09, -0.2, 0.22, spring + 0.06, spring - 0.14), bar(F, Math.min(c + d * 2.18, c + d * 3.1), Math.max(c + d * 2.18, c + d * 3.1), 0, floor, 0.24, PALE)]),
      ];
    }),
    glazed(D, c - 1.13, c + 1.13, floor, 4.5, 0.1, OAK, GLASS, [-1, 1].flatMap((d) => [-0.28, 0, 0.28].map((q): [number, number, number, number] => [c + d * 0.57 + q, 2.42, 0.25, 0.3]))),
    ...nearOnly([D.solid([[c - 1.15, 4.5], [c - 0.95, 4.5], [c - 1.15, 4.2]], 0, 0.2, PALE), D.solid([[c + 1.15, 4.5], [c + 0.95, 4.5], [c + 1.15, 4.2]], 0, 0.2, PALE), bar(D, c - 0.02, c + 0.02, floor, 4.4, 0.13, IRON),
      ...[-1, 1].flatMap((d) => [1.62, 2.1, 3.15, 3.7].flatMap((y) => [bar(D, c + d * 0.57 - 0.5, c + d * 0.57 + 0.5, y - 0.02, y + 0.02, 0.14, IRON, 0.1), ...scroll(c + d * 0.57 - 0.26, y, 0.22), ...scroll(c + d * 0.57 + 0.26, y, 0.22)]))]),
    bar(F, c - 2.8, c + 2.8, 8.1, 10.4, 0.09, PALE), ...string(F, c - H, c + H, 7.92, 0.2, 0.2), ...string(F, c - H, c + H, 10.38, 0.24, 0.24),
    ...nearOnly([-1, 1].map((d) => bar(F, c + d * 2.89 - 0.17, c + d * 2.89 + 0.17, 8.1, 10.4, 0.2, BUFF))),
    ...nearOnly(range(7).flatMap((i) => { const s = c - 2.01 + i * 0.67; return [...column(F, s, 0.18, 0.09, 8.16, 9.62, BUFF), bar(F, s - 0.18, s + 0.18, 9.6, 9.72, 0.3, DARK), ...ringStones(F, s, 1.2, 9.7, i % 2 ? BUFF : DARK, { deep: 0.1, out: i % 2 ? 0.23 : 0.18, k: 5, rise: 0.5 })]; })),
    F.solid([[L, 10.6], [R, 10.6], [c, 10.6 + rise + 0.15]], -1.2, 0.04, PALE), ...lattice,
    ...[-1, 1].map((d) => F.solid([[c + d * (H + 0.12), 10.48], [c + d * (H + 0.12), 10.86], [c, 10.6 + rise + 0.5], [c, 10.6 + rise + 0.08]], -1.2, 0.26, DARK)), ...nearOnly([bar(F, c - 0.16, c + 0.16, 13.5, 14, 0.2, DARK, -0.15), bar(F, c - 0.3, c + 0.3, 13.7, 13.86, 0.18, DARK, -0.1)]),
    ...nearOnly([bar(D, c - 0.05, c + 0.05, 5.05, 5.4, 0.66, IRON, 0.5), D.solid([[c - 0.09, 5.35], [c + 0.09, 5.35], [c + 0.2, 5.8], [c - 0.2, 5.8]], 0.4, 0.75, '#c9c6b4'), D.solid([[c - 0.25, 5.8], [c + 0.25, 5.8], [c + 0.1, 5.95], [c - 0.1, 5.95]], 0.34, 0.82, IRON), bar(D, c - 0.03, c + 0.03, 5.2, 5.26, 0.55, IRON, 0.3)]),
    box(-30.5, c - 2.24, -29.15, c + 2.24, 0, floor, '#b0a794'),
    ...range(6).map((i) => box(-30.5 - (i + 1) * 0.36, c - 1.95 - i * 0.24, -30.2, c + 1.95 + i * 0.24, 0, floor - (i + 1) * 0.17, '#b0a794')),
    ...nearOnly([-1, 1].flatMap((d) => {
      const rail = (t: number): UV3 => [-30.45 - t * 2.3, c + d * (1.5 + t * 1.1), 2.1 - t * 1.02], [a, b] = [rail(0), rail(1)];
      return [hull(IRON, ...[a, b].flatMap(([u, v, y]) => [[u, v - 0.03, y], [u, v + 0.03, y], [u, v, y + 0.06], [u, v, y - 0.04]] as UV3[])), ...range(6).map((i) => { const [u, v, y] = rail(i / 5); return box(u - 0.02, v - 0.02, u + 0.02, v + 0.02, y - 0.95, y, IRON); })];
    })),
  ];
};

const west = (): RoofPart[] => {
  const F = W(-28.2), P = W(-28.5), G = S(32.7), B = S(33.9), c = 27.2, g = -23.95;
  const chamfer = between([-27.2, 32.6], [-26, 33.9], [-24, 31]), cheek = between([-22.4, 33.9], [-21.2, 32.6], [-24, 31]);
  return [
    ...eaves(F, 20.25, 25.75, 10.76), ...eaves(F, 28.65, 30, 10.76), ...eaves(W(-27.5), 30, 32.7, 10.76),
    ...[21.42, 22.92, 24.42].flatMap((s) => arched(F, s, 7.05, 0.96, 2.2, { deep: 0.27, sill: false, jamb: 0.1 })), ...nearOnly([20.67, 22.17, 23.67, 25.17].flatMap((s) => column(F, s, 0.18, 0.13, 7.05, 8.85, BUFF))), ...string(F, 20.2, 25.8, 6.78, 0.22, 0.24),
    ...arched(F, 23.75, 1.35, 1.6, 2.95, { deep: 0.2, out: 0.14, jamb: 0.16 }), ...nearOnly(ringStones(F, 23.75, 2, 3.5, '#77726a', { deep: 0.5, out: 0.06, k: 9 })), ...downpipe(F, 25.65, 10.7),
    ...string(F, 20.2, 25.8, 1, 0.16, 0.14), ...string(F, 28.6, 30, 1, 0.16, 0.14), ...string(W(-27.5), 30, 32.6, 1, 0.16, 0.14),
    ...gableEnd(P, 25.8, 28.6, 12.1, 2.45, 'old', { t0: -2.6 }), F.solid(archOutline(c, 11, 0.7, 12.5), 0.2, 0.33, DARK), ...nearOnly([...ringStones(P, c, 0.7, 12.5, BUFF, { deep: 0.18, out: 0.14 }), ...[-1, 1].flatMap((d) => column(P, c + d * 0.45, 0.06, 0.08, 11, 12.55, BUFF)), bar(P, c - 0.65, c + 0.65, 10.8, 11, 0.14, BUFF)]),
    ...louvre(P, 26.9, 0.05, 0.9, 1.3),
    hull(RANGE_SLATE, ...[20.2, 30].flatMap((v): UV3[] => [[-28.58, v, 10.86], [-23.3, v, 14.42], [-23.3, v, 10.7]])), box(-23.4, 20.2, -15.2, 30, 14.28, 14.36, FLAT),
    ...slates('v', -27.5, 29.6, -20.4, 32.65, 10.8, 3.55, RANGE_SLATE), ...gableEnd(G, -27.5, -20.4, 10.8, 3.55, 'old'),
    ...arched(G, g, 7.5, 0.95, 2.35), ...[-1.02, 1.02].flatMap((d) => arched(G, g + d, 7.5, 0.55, 1.85, { deep: 0.2 })), ...string(G, -27.4, -20.5, 7.12, 0.2, 0.24),
    loft([uv(-27.35, 32.55), uv(-26.05, 34.05), uv(-22.35, 34.05), uv(-21.05, 32.55)], 6.58, [uv(-26.6, 32.6), uv(-21.8, 32.6)], 7.15, DARK),
    ...[-25, -23.4].flatMap((s) => arched(B, s, 2.75, 0.92, 2.7, { shafts: true })), ...shouldered(chamfer, 0.88, 2.9, 0.82, 2.4), ...shouldered(cheek, 0.88, 2.9, 0.82, 2.4),
    ...[[B, -26, -22.4], [chamfer, 0, 1.77], [cheek, 0, 1.77]].flatMap(([T, a, b]) => [...string(T as Face, a as number, b as number, 2.35, 0.16, 0.14), ...string(T as Face, a as number, b as number, 1.2, 0.16, 0.12)]), ...louvre(B, -24.2, 0.05, 1.3, 1),
  ];
};

const reading = (): RoofPart[] => {
  const { u: cu, v: cv, r } = APSE, end = 28.4, n = 12;
  const rim = (q: number): UV[] => range(n + 1).map((i): UV => { const a = Math.PI + (Math.PI * i) / n; return [cu + q * Math.cos(a), cv + q * Math.sin(a)]; });
  const wall = rim(r), eave = rim(r + 0.3), lip = rim(2.62);
  return [
    ...range(n).flatMap((i) => {
      const a = wall[i]!, b = wall[i + 1]!, F = between(a, b, [cu, cv]), len = Math.hypot(b[0] - a[0], b[1] - a[1]);
      return [...(i < 8 ? [0.3, 0.7].flatMap((q) => arched(F, len * q, 7.35, 0.56, 1.5, { deep: 0.16, jamb: 0.1, out: 0.14, sill: false })) : []), ...string(F, 0, len, 7.1, 0.16, 0.14), ...corbels(F, 0.15, len - 0.15, 9.32, 0.3, 0.2, 0.26, 0.5, BUFF),
        hull(GUTTER, ...[eave[i]!, eave[i + 1]!, wall[i]!, wall[i + 1]!].flatMap(([u, v]): UV3[] => [[u, v, 9.85], [u, v, 10.04]])),
        hull(SLATE, [...eave[i]!, 10.02], [...eave[i + 1]!, 10.02], [...lip[i]!, 15.3], [...lip[i + 1]!, 15.3], [cu, cv, 10.02])];
    }),
    hull(SLATE, ...[cv, end].flatMap((v): UV3[] => [[cu - r - 0.3, v, 10.02], [cu + r + 0.3, v, 10.02], [cu - 2.62, v, 15.3], [cu + 2.62, v, 15.3]])),
    hull(SLATE, ...[end, 33.2].flatMap((v): UV3[] => [[cu - r - 0.3, v, 10.02], [cu + r + 0.3, v, 10.02], [cu, v, 16.62]])),
    ...range(n / 2).map((i) => { const p = rim(2.62), a = p[2 * i]!, b = p[2 * i + 2]!, top: UV3 = [cu, cv, 16.85]; const mid: UV = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
      return { ...hull('#a9c0b8', [...a, 15.25], [...b, 15.25], [...a, 15.75], [...b, 15.75], [cu, cv, 15.25], top), glass: '#7f97a3', bands: [{ from: p3([mid[0] + (cu - mid[0]) * 0.1, mid[1] + (cv - mid[1]) * 0.1, 15.86]), to: p3([mid[0] + (cu - mid[0]) * 0.92, mid[1] + (cv - mid[1]) * 0.92, 16.76]), width: 1.05 }] }; }),
    { ...hull('#a9c0b8', ...[cv, end].flatMap((v): UV3[] => [[cu - 2.62, v, 15.25], [cu + 2.62, v, 15.25], [cu - 2.62, v, 15.75], [cu + 2.62, v, 15.75], [cu, v, 16.85]])), glass: '#7f97a3',
      bands: [-1, 1].flatMap((d) => range(12).map((i) => { const v = cv + ((i + 0.5) * (end - cv)) / 12; return { from: p3([cu + d * 2.5, v, 15.8]), to: p3([cu + d * 0.12, v, 16.8]), width: 1.05 }; })) },
    ...slates('u', -6, 21.9, 7.4, 33, 11, 3.6), ...eaves(S(33), -2, 7.2, 11), ...range(5).flatMap((i) => arched(S(33), 0 + i * 1.5, 8.2, 0.85, 1.95, { deep: 0.2 })), ...string(S(33), -2, 7.4, 7.85),
    hull(SLATE, [-4, 33, 6.5], [7.4, 33, 6.5], [-4, 36.85, 4.55], [7.4, 36.85, 4.55], [-4, 33, 4.55], [7.4, 33, 4.55]), ...[-2.4, -0.6, 1.2, 3].flatMap((s) => plain(S(36.6), s, 1.5, 0.95, 1.9, 1, 2)),
    ...CHIMNEYS.flatMap(([u, v]) => { const p = uv(u, v), ringAt = (q: number, y0: number, q1: number, y1: number, col: string): RoofPart => loft(circle(p, q, 12), y0, circle(p, q1, 12), y1, col);
      return [ringAt(1.2, 17.6, 1.42, 18, BUFF), ringAt(1.42, 18, 1.42, 18.75, DARK), ringAt(1.42, 18.75, 1.2, 19, DARK), ringAt(1.2, 19, 1.14, 19.9, OLD), ringAt(1.28, 19.3, 1.28, 19.5, DARK),
        ...nearOnly(ringOf(u, v, 1.15, 14).map(([a, b]) => loft(circle(uv(a, b), 0.11, 5), 13.5, circle(uv(a, b), 0.11, 5), 17.65, DARK)))]; }),
    loft(plan(-19.95, 29.9, -16.85, 33.95), 8.18, plan(-19.4, 30.4, -17.4, 32.9), 9.5, DARK),
  ];
};

const stacks = (): RoofPart[] => {
  const F = W(-16.7), G = E(-4);
  const bays = (T: Face, ss: readonly number[]): RoofPart[] => ss.flatMap((s) => [...plain(T, s, 0.35, 0.72, 1.25, 1, 2), ...plain(T, s, 2.45, 0.72, 1.75, 1, 2), ...arched(T, s, 5, 0.72, 1.75, { deep: 0.19, jamb: 0.12 })]);
  const between2 = (T: Face, ss: readonly number[]): RoofPart[] => nearOnly(ss.flatMap((s) => column(T, s, 0.2, 0.1, 0.1, 6.45, BUFF)));
  const strings = (T: Face, a: number, b: number): RoofPart[] => [...string(T, a, b, 1.95), ...string(T, a, b, 4.5), ...string(T, a, b, 7.5, 0.22, 0.22)];
  return [
    ...bays(F, [34.6, 35.75, 36.9, 38.05]), ...between2(F, [34.02, 35.17, 36.32, 37.47, 38.6]), ...bays(F, [44.15, 45.55]), ...between2(F, [43.45, 44.85]), ...bays(G, [37.6, 44.2, 45.6, 47, 48.4]),
    ...[34.75, 36.2, 37.6, 44.6, 46.1, 47.7, 49.3].flatMap((s) => arched(F, s, 8.15, 0.95, 2.15, { deep: 0.2 })), ...[35, 36.6, 45, 46.6, 48.2].flatMap((s) => arched(G, s, 8.15, 0.95, 2.15, { deep: 0.2 })),
    ...strings(F, 33.8, 51.2), ...strings(G, 36.6, 51.2), ...eaves(F, 33.2, 51.2, 11.6), ...eaves(G, 33.2, 51.2, 11.6),
    ...slates('v', -16.7, 32.9, -4, 51.6, 11.6, 5.02),
    ...TURRETS.flatMap(([u, v], k) => { const d = k ? 1 : -1, p = uv(u, v), pts = ringOf(u, v, 2.15, 12, Math.PI / 12);
      return [
        loft(circle(p, 2.3, 12), 8.2, circle(p, 2.5, 12), 8.42, GUTTER), loft(circle(p, 2.5, 12), 8.4, [p], 11, SLATE), loft(circle(p, 0.16, 6), 10.7, circle(p, 0.06, 6), 11.35, COPPER),
        ...pts.flatMap((a, i) => { const b = pts[(i + 1) % 12]!, mu = (a[0] + b[0]) / 2 - u; if (mu * d < 1.2) return [];
          const T = between(a, b, [u, v]), s = Math.hypot(b[0] - a[0], b[1] - a[1]) / 2; return [...bays(T, [s]), ...strings(T, 0, 2 * s), ...corbels(T, 0.15, 2 * s - 0.15, 7.9, 0.26, 0.16, 0.2, 0.4, BUFF)]; }),
      ]; }),
  ];
};

const south = (): RoofPart[] => {
  const F = W(-22.4), H = S(61.4), G = E(-1.1), c = GABLE_V, m = CROSS_U, foot = (T: Face, a: number, b: number): RoofPart[] => string(T, a, b, 1.25, 0.2, 0.14, LATER);
  const kneeler = (T: Face, s: number, y: number): RoofPart => bar(T, s - 0.5, s + 0.5, y - 0.35, y + 0.5, 0.2, LATER, -0.55);
  const stack3 = (T: Face, s: number, y: number, h: number, gap: number): RoofPart[] => [...[-gap, 0, gap].flatMap((d) => arched(T, s + d, y, gap * 0.64, h, { deep: gap * 0.18, out: 0.26, sill: false, jamb: 0.08 })), ...nearOnly([-1.5, -0.5, 0.5, 1.5].flatMap((q) => column(T, s + q * gap, 0.2, gap * 0.13, y, y + h - gap * 0.3, BUFF))), ...string(T, s - gap * 1.7, s + gap * 1.7, y - 0.22, 0.22, 0.26)];
  return [
    ...slates('u', -22.2, 51.2, -1.3, 61.4, 11.35, 4), ...slates('v', m - 3.45, 56.4, m + 3.45, 61.3, 12.1, 2.7),
    ...gableEnd(F, 51.2, 61.4, 11.35, 4, 'later'), ...gableEnd(G, 51.2, 61.4, 11.35, 4, 'later'), ...gableEnd(H, m - 3.45, m + 3.45, 12.1, 2.7, 'later'), ...[51.55, 61.05].flatMap((s) => [kneeler(F, s, 11.5), kneeler(G, s, 11.5)]), ...[-3.1, 3.1].map((d) => kneeler(H, m + d, 12.2)),
    ...[[F, 60.95], [G, 60.95]].flatMap(([T, s]) => gableEnd(T as Face, (s as number) - 0.55, (s as number) + 0.5, 12.05, 0.6, 'later', { t0: -0.9, out: 0.1 })), ...[-21.95, -1.55].map((u) => bar(H, u - 0.5, u + 0.5, 11.2, 12.05, 0.1, LATER, -1)),
    F.solid(range(10).map((i): [number, number] => [c + 0.36 * Math.cos((i * Math.PI) / 5), 12.1 + 0.36 * Math.sin((i * Math.PI) / 5)]), -0.05, 0.05, '#1f2022'), ...nearOnly([0, 1].flatMap((k) => range(6).map((i) => { const at = (r: number, j: number): [number, number] => { const q = Math.PI * k + (j * Math.PI) / 6; return [c + r * Math.cos(q), 12.1 + r * Math.sin(q)]; }; return F.solid([at(0.36, i), at(0.36, i + 1), at(0.62, i + 1), at(0.62, i)], -0.05, 0.14, BUFF); }))),
    ...[-2.1, 0, 2.1].flatMap((d) => shouldered(F, c + d, 7.8, 0.86, 2.15)),
    { type: 'crystal', colour: DARK, corners: [c - 3.3, c + 3.1].flatMap((s) => [F.at3(s, 0.02, 7.5), F.at3(s, 0.34, 7.02), F.at3(s, 0.34, 6.86), F.at3(s, 0.02, 6.86)]) },
    ...stack3(F, c - 0.1, 2.25, 3.65, 1.55), ...[-1.6, 1.5].flatMap((d) => plain(F, c + d, 0.15, 1.05, 0.95, 2, 2)), ...foot(F, 51.2, 61.4),
    ...[-7.35, -4.85, -1.3, 1.3, 4.85, 7.35].flatMap((d) => [...arched(H, m + d, 2.3, 1.02, 3.5, { deep: 0.3 }), ...plain(H, m + d, 0.15, 0.95, 0.95, 2, 1)]), ...[-7.3, -4.8, 4.8, 7.3].flatMap((d) => shouldered(H, m + d, 7.85, 0.95, 2.1)), ...stack3(H, m, 7.75, 3, 1.5),
    bar(H, m - 0.09, m + 0.09, 13.1, 13.9, 0.03, '#1f2022'), ...[-6.05, 6.05].flatMap((d) => downpipe(H, m + d, 11.2)), ...foot(H, -22.4, -1.1), bar(H, -21.4, m - 3.5, 11.26, 11.46, 0.34, GUTTER), bar(H, m + 3.5, -2.1, 11.26, 11.46, 0.34, GUTTER),
    ...[-2.9, -0.9].flatMap((d) => shouldered(G, c - d, 7.85, 0.95, 2.1)), ...arched(G, c + 2.7, 2.3, 1.02, 3.5, { deep: 0.3 }), bar(G, c - 0.09, c + 0.09, 13, 13.8, 0.03, '#1f2022'), ...foot(G, 55, 61.4),
    ...stairPorch(), ...well(),
  ];
};
const stairPorch = (): RoofPart[] => {
  const T = W(-21.9), D = N(48), n = 11, y = 1.9, run = 0.29, s = -19.7;
  for (const d of [-1.12, 1.12]) rubble('later', s + d - 0.17, 44.75, s + d + 0.17, 48, 0.85);
  const cheek = (a: number): RoofPart[] => [hull(LATER, ...[a - 0.17, a + 0.17].flatMap((u): UV3[] => [[u, 48.05, 0], [u, 48.05, y + 0.75], [u, 47.3, y + 0.75], [u, 44.75, 0.85], [u, 44.75, 0]])), ...nearOnly([hull(DARK, ...[a - 0.24, a + 0.24].flatMap((u): UV3[] => [[u, 47.35, y + 0.72], [u, 47.35, y + 0.9], [u, 44.7, 0.82], [u, 44.7, 1]]))]), box(a - 0.27, 44.4, a + 0.27, 44.95, 0, 1.05, LATER)];
  return [
    box(-22, 47.9, -16.7, 51.2, 5.5, 5.72, DARK), ...string(T, 48, 51.2, 2.1, 0.18, 0.14), ...arched(T, 50.1, 2.9, 0.55, 1.75, { deep: 0.2 }),
    D.solid(archOutline(s, y, 1.25, y + 1.75), -0.05, 0.08, '#4a3b2f'), ...nearOnly([...ringStones(D, s, 1.25, y + 1.75, BUFF, { deep: 0.28, out: 0.16 }), ...[-1, 1].map((d) => bar(D, s + d * 0.76 - 0.13, s + d * 0.76 + 0.13, y, y + 1.75, 0.14, BUFF)), ...range(4).map((i) => bar(D, s - 0.38 + i * 0.25, s - 0.36 + i * 0.25, y, y + 1.8, 0.1, IRON))]),
    ...range(n).map((i) => box(s - 0.95, 47.7 - i * run, s + 0.95, 48.02, 0, y - (i * y) / n, '#8f8a7f')), ...cheek(s - 1.12), ...cheek(s + 1.12),
  ];
};
const well = (): RoofPart[] => {
  const T = S(53.4), K = E(11.9), Q = S(57), R = S(55.2);
  return [
    ...slates('v', 4.9, 33, 11.9, 53.2, 5.45, 2.8), ...gableEnd(T, 4.9, 11.9, 5.45, 2.8, 'later'), ...arched(T, 8.6, 3.9, 1.25, 2.3, { deep: 0.28 }), ...shouldered(T, 8.6, 0.9, 1, 1.7),
    ...range(6).flatMap((i) => plain(K, 38.6 + i * 2.6, 1.6, 1, 2, 1, 2)), ...range(5).flatMap((i) => plain(W(4.9), 38.6 + i * 2.6, 1.6, 1, 2, 1, 2)), bar(K, 37, 53.4, 5.3, 5.46, 0.25, GUTTER),
    box(-1.2, 51.1, 1.5, 57.1, 7.78, 7.98, DARK), box(1.4, 51.2, 6.1, 55.3, 6.08, 6.26, DARK), ...shouldered(Q, 0.15, 4.4, 0.7, 1.7), ...shouldered(R, 3.7, 1.4, 0.9, 1.8), ...shouldered(R, 3.7, 3.9, 0.8, 1.2),
  ];
};

const bookStacks = (): RoofPart[] => {
  const n = N(22.1), s = S(36.7), e = E(41.2), bay = 5.26, mids = range(5).map((i) => 14.9 + (i + 0.5) * bay), c = 29.4;
  const wall = (F: Face, m: number): RoofPart[] => {
    const w = 3.6, lw = w / 3, rows = [0.45, 2.3, 4.15];
    return [
      glazed(F, m - w / 2 - 0.12, m + w / 2 + 0.12, 0.2, 7.75, 0.06, BUFF, GLASS, [...lights(m - w / 2, m + w / 2, 3, rows.map((y) => [y, 1.6]), 0.24)]),
      ...[-lw, 0, lw].flatMap((d) => roundWindow(F, m + d, 6, lw - 0.24, 1.6, BUFF, GLASS, { out: 0.09, bar: 0.05, rail: false })),
      ...nearOnly([...[-1.5, -0.5, 0.5, 1.5].map((q) => bar(F, m + q * lw - 0.11, m + q * lw + 0.11, 0.2, 7.2, 0.22, BUFF)), ...[...rows, 6].map((y) => bar(F, m - w / 2, m + w / 2, y - 0.25, y, 0.18, BUFF)), ...ringStones(F, m, w - 0.3, 7.1, BUFF, { deep: 0.28, out: 0.2, rise: 1.1, k: 8 }),
        ...range(3).flatMap((i) => [-0.24, 0, 0.24].map((q) => bar(F, m + (i - 1) * lw + q - 0.012, m + (i - 1) * lw + q + 0.012, 0.45, 5.75, 0.125, '#5a5f60'))), ...rows.flatMap((y) => [0.4, 0.8, 1.2].map((q) => bar(F, m - w / 2, m + w / 2, y + q - 0.012, y + q + 0.012, 0.125, '#5a5f60')))]),
      ...[-0.62, 0.62].flatMap((d) => plain(F, m + d, 9, 0.8, 1.35, 2, 1, BUFF, BUFF)),
    ];
  };
  const pier = (F: Face, at: number): RoofPart[] => [[5.6, 0.85], [9.6, 0.5]].flatMap(([y, out], i) => {
    const from = i ? 5.6 : 0; return [bar(F, at - 0.55, at + 0.55, from, y!, out!, LATER, -0.5), { type: 'crystal' as const, colour: DARK, corners: [at - 0.6, at + 0.6].flatMap((q) => [F.at3(q, out! + 0.06, y! - 0.06), F.at3(q, out! + 0.06, y! + 0.06), F.at3(q, 0, y! - 0.06), F.at3(q, 0, y! + 0.6)]) },
      ...nearOnly(range(Math.floor((y! - from - (i ? 0.7 : 0.1)) / 0.36)).map((k) => { const m = mix(k, at, i), d = k % 2 ? 1 : -1, y0 = from + (i ? 0.65 : 0.04) + k * 0.36, a = at + d * 0.562, b = a - d * (0.4 + 0.5 * m); return bar(F, Math.min(a, b), Math.max(a, b), y0, y0 + 0.32, out! + 0.012, TONES.later[Math.floor(m * 97) % 6]!, out! - 0.35); }))];
  });
  const dormer = (m: number): RoofPart[] => [...gableEnd(n, m - 1.35, m + 1.35, 12.2, 1.35, 'later', { t0: -3.2 }), bar(n, m - 1.35, m + 1.35, 11.3, 12.2, 0, LATER, -2.2), hull(SLATE, [m - 1.4, 22.3, 12.15], [m + 1.4, 22.3, 12.15], [m, 22.3, 13.5], [m - 1.4, 26, 12.15], [m + 1.4, 26, 12.15], [m, 27.5, 13.5]), bar(n, m - 0.12, m + 0.12, 12.3, 12.9, 0.03, '#1f2022')];
  rubble('later', 7.4, 25.9, 14.9, 26.4, 19.4); rubble('later', 7.4, 32.6, 14.9, 33.1, 19.4); rubble('later', 7.4, 26.4, 7.9, 32.6, 19.4); rubble('later', 14.4, 26.4, 14.9, 32.6, 19.4);
  return [
    ...slates('u', 14.9, 22.1, 41, 36.7, 11.45, 4.45), ...gableEnd(e, 22.1, 36.7, 11.45, 4.45, 'later', { t0: -0.8 }), hull(COPPER, [26.2, 34.6, 12.6], [28.4, 34.6, 12.6], [26.2, 32.6, 13.4], [28.4, 32.6, 13.4], [26.2, 34.6, 13.5], [28.4, 34.6, 13.5], [26.2, 32.6, 14.6], [28.4, 32.6, 14.6]),
    ...mids.flatMap((m) => [...wall(n, m), ...wall(s, m)]), ...range(6).flatMap((i) => { const at = 14.9 + i * bay + (i === 0 ? 0.2 : i === 5 ? -0.2 : 0); return [...pier(n, at), ...pier(s, at)]; }), ...mids.slice(1, 4).flatMap(dormer),
    bar(s, 14.9, 41.2, 11.3, 11.5, 0.3, GUTTER), ...mids.filter((_, i) => i === 0 || i === 4).map((m) => bar(n, m - 2.4, m + 2.4, 11.3, 11.5, 0.3, GUTTER)), ...[n, s].flatMap((F) => string(F, 14.9, 41.2, 8.55, 0.2, 0.18, BUFF)),
    ...[-2.6, 0, 2.6].flatMap((d) => [...plain(e, c + d, 1, 0.9, 1.8, 2, 2), ...plain(e, c + d, 4.2, 0.9, 1.8, 2, 2), ...arched(e, c + d, 7.6, 0.9, 2)]), ...arched(e, c, 11.7, 0.7, 1.6, { deep: 0.2 }), ...[22.4, 36.4].flatMap((at) => pier(e, at)),
    box(7.2, 25.7, 15.1, 33.3, 17.9, 18.15, BUFF), ...[[7.35, 25.85, 14.95, 26.45], [7.35, 32.55, 14.95, 33.15], [7.35, 25.85, 7.95, 33.15], [14.35, 25.85, 14.95, 33.15]].map(([a, b, p, q]) => box(a! - 0.06, b! - 0.06, p! + 0.06, q! + 0.06, 19.4, 19.56, DARK)),
    ...[[S(33.1), 11.15], [N(25.9), 11.15], [W(7.4), 29.5], [E(14.9), 29.5]].flatMap(([F, m]) => [...[-1.1, 1.1].flatMap((d) => arched(F as Face, (m as number) + d, 15.2, 0.6, 1.7, { deep: 0.2 })), ...corbels(F as Face, (m as number) - 3.2, (m as number) + 3.2, 17.5, 0.36, 0.22, 0.2, 0.6, BUFF)]), ...[13, 9.7, 6.5].flatMap((y) => plain(S(33.1), 13.6, y, 0.7, 1.3, 1, 2)),
    box(16.5, 16.7, 20.4, 22.1, 11.5, 11.72, DARK), ...[2.4, 5.6, 8.8].flatMap((y) => plain(N(16.8), 18.45, y, 0.8, 1.5, 1, 2)),
  ];
};

const PITCH = 2.15;
const samuel = (F: Face, s0: number, n: number): RoofPart[] => {
  const s1 = s0 + n * PITCH;
  return [
    bar(F, s0 - 0.36, s1 + 0.36, 0.5, 7.05, 0.1, SMOOTH), bar(F, s0 - 0.44, s1 + 0.44, 7.05, 7.17, 0.32, COPPER), ...nearOnly([bar(F, s0 - 0.42, s1 + 0.42, 0.36, 0.52, 0.24, SMOOTH), ...[s0 - 0.24, s1 + 0.24].map((s) => bar(F, s - 0.12, s + 0.12, 0.5, 7.05, 0.26, SMOOTH)), ...range(n + 1).map((i) => bar(F, s0 + i * PITCH - 0.16, s0 + i * PITCH + 0.16, 0.5, 7.05, 0.24, SMOOTH))]),
    ...range(n).flatMap((i) => { const m = s0 + (i + 0.5) * PITCH; return [
      glazed(F, m - 0.92, m + 0.92, 2.88, 6.75, 0.13, ALU, GLASS, lights(m - 0.9, m + 0.9, 3, [[2.93, 1.58], [4.57, 0.46], [5.09, 1.6]], 0.06)),
      glazed(F, m - 0.9, m + 0.9, 0.66, 1.95, 0.12, SMOOTH, GLASS, [-0.46, 0.46].flatMap((d): [number, number, number, number][] => [[m + d, 0.74, 0.7, 0.42], [m + d, 1.21, 0.7, 0.68]])),
    ]; }),
  ];
};
const coping = (F: Face, s0: number, s1: number, y: number, over = 0.3): RoofPart => bar(F, s0 - over, s1 + over, y, y + 0.16, over, COPPER, -0.45);
const sigmund = (): RoofPart[] => {
  const F = W(-28.8), n = N(-50.4), P = W(-28.95), L = W(-22.9), c = -12.93, k = W(-2.9), r = W(2.7);
  const banner = (s: number): RoofPart[] => {
    const text = ['GERSTEIN', 'SCIENCE', 'INFORMATION', 'CENTRE'], y0 = 3.2, y1 = 7.35;
    return nearOnly([
      bar(P, s - 0.65, s + 0.65, y0, y1, 0.14, '#3f83b8', 0.09), bar(P, s - 0.65, s + 0.65, y0, y0 + 0.24, 0.15, '#d7dad9', 0.09), bar(P, s - 0.65, s + 0.65, y0 + 0.24, y0 + 0.55, 0.15, '#4b8fc2', 0.09),
      P.solid([[s - 0.65, y0 + 0.55], [s + 0.65, y0 + 0.55], [s + 0.65, y0 + 1.45], [s + 0.3, y0 + 1.6], [s, y0 + 1.3], [s - 0.65, y0 + 1.65]], 0.09, 0.15, '#1d2b3d'), P.solid([[s - 0.65, y0 + 1.1], [s, y0 + 1.1], [s - 0.65, y0 + 1.75]], 0.09, 0.151, '#1d2b3d'),
      P.solid(range(10).map((i): [number, number] => [s + 0.36 * Math.cos((i * Math.PI) / 5), y0 + 3.15 + 0.4 * Math.sin((i * Math.PI) / 5)]), 0.13, 0.155, '#b9d9ea'), P.solid([[s - 0.3, y0 + 2.9], [s + 0.3, y0 + 2.9], [s + 0.1, y0 + 2.45], [s - 0.1, y0 + 2.45]], 0.13, 0.155, '#b9d9ea'), bar(P, s - 0.12, s + 0.12, y0 + 2.05, y0 + 2.25, 0.155, '#c9dde6', 0.13),
      ...text.flatMap((t, i) => lettering(P, s - textWidth(t, 0.13) / 2, y0 + 1.42 - i * 0.22, 0.13, t, '#e6eaec', { t: 0.11, deep: 0.055, bold: 0.22 })), ...[y0 - 0.06, y1].map((y) => bar(P, s - 0.7, s + 0.7, y, y + 0.06, 0.2, IRON, 0)),
    ]);
  };
  const name = 'THE SIGMUND SAMUEL LIBRARY', stair = CONCRETE;
  rubble('smooth', -31.5, -17.4, -28.9, -7.4, 0.68); rubble('smooth', -33, -19.1, -29.2, -17.4, 0.74); rubble('smooth', -33, -9, -31.5, -7.3, 0.74);
  return [
    ...samuel(F, -46.2, 13), ...samuel(n, -26, 18),
    coping(F, -50.4, -17.4, 8.2), coping(n, -28.8, 16.3, 8.2), coping(E(16.3), -50.4, -46.5, 8.2), box(-28.4, -50, 15.9, -7.6, 8.14, 8.26, FLAT),
    { type: 'crystal', colour: '#3b74aa', corners: [-24.4, -22.4].flatMap((s) => [F.at3(s, 0.12, 2.75), F.at3(s, 0.6, 2.68), F.at3(s, 0.95, 2.35), F.at3(s, 1, 1.98), F.at3(s, 0.12, 1.98)]) },
    coping(P, -17.8, -7.4, 9.9), coping(N(-17.8), -28.95, -19.6, 9.9), coping(S(-7.4), -28.95, -19.6, 9.9), coping(E(-19.6), -17.8, -7.4, 9.9), box(-28.6, -17.4, -20, -7.8, 9.84, 9.96, FLAT), box(-25.4, -13.6, -23.9, -12.1, 9.9, 10.5, '#b7b5ad'),
    ...[-2.18, 2.18].map((d) => bar(P, c + d - 0.3, c + d + 0.3, 0.75, 8.35, 0.4, SMOOTH)), bar(P, c - 2.48, c + 2.48, 7.85, 8.35, 0.4, SMOOTH), bar(P, c - 2.62, c + 2.62, 8.35, 8.55, 0.62, COPPER), ...nearOnly([bar(P, c - 2.5, c + 2.5, 8.2, 8.35, 0.5, SMOOTH)]),
    glazed(P, c - 1.9, c + 1.9, 0.85, 7.85, 0.06, BRONZE, GLASS, [...lights(c - 1.86, c + 1.86, 4, [[3.74, 1.98], [5.82, 1.96]], 0.1), ...lights(c - 1.86, c + 1.86, 4, [[1.05, 2.18]], 0.24)]),
    ...nearOnly([bar(P, c - 1.9, c + 1.9, 3.36, 3.68, 0.14, BRONZE), ...lettering(P, c - textWidth(name, 0.16) / 2, 3.44, 0.16, name, '#8d8674', { t: 0.1, deep: 0.06, bold: 0.18 }), ...[-0.93, 0, 0.93].map((d) => bar(P, c + d - 0.045, c + d + 0.045, 0.9, 7.8, 0.14, BRONZE)), bar(P, c - 1.9, c + 1.9, 5.72, 5.82, 0.12, BRONZE), ...[-0.12, 0.12, -1.05, 1.05].map((d) => bar(P, c + d - 0.02, c + d + 0.02, 1.5, 2.4, 0.2, '#8a7a55', 0.14))]),
    ...banner(-16.12), ...banner(-9.52), ...string(P, -17.8, -16.6, 8.2, 0.16, 0.24, COPPER), ...string(P, -8.7, -7.4, 8.2, 0.16, 0.24, COPPER),
    box(-31.6, -17.5, -28.9, -7.3, 0, 0.75, stair), box(-29.5, c - 2.5, -28.9, c + 2.5, 0, 0.87, stair), ...range(4).map((i) => box(-31.6 - (i + 1) * 0.36, -17.2, -31.4, -9, 0, 0.75 - (i + 1) * 0.15, stair)),
    ...[[-19.2, -17.2], [-9, -7.2]].flatMap(([a, b]) => [box(-33.1, a!, a! < -15 ? -29.1 : -31.4, b!, 0, 0.82, stair), box(-32.7, a! + 0.35, -29.6, b! - 0.3, 0.7, 1.75, HEDGE)]),
    ...nearOnly([-14.7, -11.9].flatMap((v) => [hull('#5b3a2c', ...[[-31.5, 1.68], [-33.05, 0.98]].flatMap(([u, y]): UV3[] => [[u!, v - 0.03, y!], [u!, v + 0.03, y!], [u!, v, y! + 0.05]])), box(-31.55, v - 0.02, -31.5, v + 0.02, 0.7, 1.7, IRON), box(-33.05, v - 0.02, -33, v + 0.02, 0, 1, IRON)])),
    glazed(L, -7.3, 14.05, 0.7, 5.75, 0.08, PANEL, GLASS, lights(-7.2, 13.95, 16, [[0.95, 1.35], [3.08, 0.42], [3.62, 2.02]], 0.12)), ...nearOnly([...range(17).map((i) => bar(L, -7.2 + i * 1.322 - 0.04, -7.2 + i * 1.322 + 0.04, 0.7, 5.75, 0.16, ALU)), ...[2.36, 3, 3.54, 5.68].map((y) => bar(L, -7.3, 14.05, y - 0.03, y + 0.04, 0.14, ALU))]),
    bar(L, 12.7, 13.75, 0.1, 2.35, 0.17, '#dcdad2', 0.05), bar(L, -7.4, 14.1, 6.25, 6.42, 0.28, BRONZE, -0.4), box(-22.4, -7.2, -3, 14.3, 6.24, 6.34, FLAT),
    ...range(15).flatMap((i) => plain(k, -33.9 + i * 2.38, 8.75, 1.9, 1.15, 2, 1, SMOOTH, ALU)), ...range(4).flatMap((i) => plain(N(-35.5), -1.5 + i * 2.1, 8.75, 1.5, 1.15, 2, 1, SMOOTH, ALU)), ...range(5).flatMap((i) => plain(r, -14.4 + i * 2.05, 11.25, 1.6, 1.35, 2, 1, SMOOTH, ALU)), ...range(9).flatMap((i) => plain(E(8.8), -24.5 + i * 2.5, 11.25, 1.7, 1.35, 2, 1, SMOOTH, ALU)),
    coping(k, -35.5, 21.9, 10.5, 0.2), coping(N(-35.5), -2.9, 16.6, 10.5, 0.2), coping(E(16.6), 2.8, 16.8, 10.5, 0.2), box(-2.5, -35.1, 16.2, 21.6, 10.44, 10.56, FLAT),
    coping(r, -26.7, -1.8, 13.2), coping(E(8.8), -26.7, -1.8, 13.2), coping(N(-26.7), 2.7, 8.8, 13.2), coping(S(-1.8), 2.7, 8.8, 13.2), box(3.1, -26.3, 8.4, -2.2, 13.14, 13.26, FLAT), box(4.6, 11.6, 9, 15, 10.5, 11.7, '#b5b2a9'),
    ...[1.1, 4.3, 7.5].flatMap((y) => range(3).flatMap((i) => plain(E(16.6), 10.4 + i * 2.35, y, 1.9, 1.9, 3, 2, SMOOTH, ALU))),
  ];
};

const morrison = (): RoofPart[] => {
  const F = E(25.3), n = N(-57), smoke = '#28323a';
  rubble('morrison', 18.9, -57, 24.3, -53, 12.01, 2.65);
  const hung = (T: Face, s: number, w: number, y0: number, floors: number, out: number, cols = 3): RoofPart[] => {
    const h = 3.15, y1 = y0 + floors * h, cheek = (d: number): Face => { const a = T.at3(s + d * w / 2, 0, 0), b = T.at3(s + d * w / 2, out, 0), i = T.at3(s, out / 2, 0); return face([a[0], a[2]], [b[0], b[2]], [i[0], i[2]]); };
    return [
      glazed(T, s - w / 2, s + w / 2, y0 - 0.35, y1 + 0.1, out, '#3a4348', smoke, [...lights(s - w / 2, s + w / 2, cols, range(floors).map((i) => [y0 + i * h + 0.1, 2.35]), 0.06)]),
      ...[-1, 1].map((d) => glazed(cheek(d), 0.02, out - 0.02, y0 - 0.3, y1, 0.02, '#3a4348', smoke, range(floors).map((i): [number, number, number, number] => [out / 2, y0 + i * h + 0.1, out - 0.2, 2.35]))),
      ...range(floors + 1).map((i) => bar(T, s - w / 2 - 0.08, s + w / 2 + 0.08, y0 + i * h - 0.05, y0 + i * h + 0.08, out + 0.1, WHITE)), ...nearOnly(range(floors).map((i) => bar(T, s - w / 2 + 0.03, s + w / 2 - 0.03, y0 + i * h + 2.5, y0 + (i + 1) * h - 0.08, out + 0.04, '#59666c', out - 0.05))),
    ];
  };
  const profile: readonly (readonly [u: number, y: number])[] = [[16.6, 11.9], [16.6, 14.9], [17.6, 15.6], [19.2, 15.75], [21, 15.45], [22.6, 14.75], [23.9, 13.6], [24.8, 12.2], [24.9, 11.9]];
  const bays = [-44.4, -38.3, -32.2, -26.1, -20.4], oct = PIECES.octagon.outline, mid: UV = [30.3, -10.9];
  return [
    glazed(n, 18.8, 24.4, 3.1, 12.5, 0.55, WHITE, '#59676b', lights(18.95, 24.25, 4, [[3.3, 3.05], [6.5, 1.8], [8.45, 2.75], [11.35, 1]], 0.07)), ...nearOnly([6.35, 8.3, 11.2].map((y) => bar(n, 18.8, 24.4, y, y + 0.13, 0.62, WHITE))), bar(n, 18.7, 24.5, 2.98, 3.16, 0.66, WHITE), box(19.6, -56.7, 23.6, -48, 11.9, 13.4, '#8f9492'), glazed(N(-56.7), 19.6, 23.6, 11.9, 13.4, 0.06, WHITE, '#59676b', lights(19.7, 23.5, 4, [[12.1, 1.15]])),
    box(18.85, -56.95, 24.35, -52.9, 2.58, 2.78, '#3c3f41'), box(18.95, -53.9, 24.25, -52.9, 0, 0.95, CONCRETE), glazed(N(-53), 19.8, 23.4, 1.15, 2.2, 0.08, ALU, GLASS, lights(19.9, 23.3, 4, [[1.25, 0.85]])), box(17.8, -57.1, 25.4, -47.8, 11.96, 12.12, '#4a4d4c'), ...hung(F, -52.6, 3.6, 0.7, 3, 0.45, 2),
    ...[...bays, -1.4].flatMap((s) => [...hung(F, s, 4.3, 0.7, 3, 0.85), glazed(F, s - 2.15, s + 2.15, 10.25, 11.85, 0.05, WHITE, smoke, lights(s - 2.1, s + 2.1, 3, [[10.35, 1.4]]))]),
    ...[-47.3, -41.35, -35.25, -29.15, -23.1, -18.1, -4.2, 2.2].map((s) => bar(F, s - 0.55, s + 0.55, 11.8, 12.35, 0.02, '#4a4d4c', -1)),
    hull(METAL, ...[-47.9, 2.5].flatMap((v) => profile.map(([u, y]): UV3 => [u, v, y]))), hull(SPLIT, ...[2.5, 2.8].flatMap((v) => profile.map(([u, y]): UV3 => [u, v, y - 0.02]))),
    ...nearOnly(range(20).flatMap((i) => { const v = -46.6 + i * 2.55; return profile.slice(1, 8).flatMap(([u, y], j, all) => (j ? [hull('#656e6d', [all[j - 1]![0], v - 0.03, all[j - 1]![1] + 0.04], [all[j - 1]![0], v + 0.03, all[j - 1]![1] + 0.04], [u, v - 0.03, y + 0.04], [u, v + 0.03, y + 0.04], [all[j - 1]![0], v, all[j - 1]![1] - 0.05], [u, v, y - 0.05])] : [])); })),
    { ...hull('#c7ccca', ...[-35.4, 2.3].flatMap((v): UV3[] => [[14.4, v, 10.5], [14.4, v, 11.1], [16.65, v, 14.9], [16.65, v, 10.5]])), glass: '#566771', bands: range(24).map((i) => { const v = -34.6 + i * 1.57; return { from: p3([14.5, v, 11.27]), to: p3([16.56, v, 14.75]), width: 1.35 }; }) },
    glazed(S(2.8), 19.4, 23.2, 5.3, 11.6, 0.06, WHITE, smoke, lights(19.5, 23.1, 2, [[5.45, 1.85], [7.5, 1.85], [9.55, 1.85]])), box(18, 2.8, 25.4, 8.9, 4.56, 4.74, '#4a4d4c'), ...hung(F, 5.8, 3.6, 0.7, 1, 0.5),
    ...oct.flatMap((a, i) => { const b = oct[(i + 1) % oct.length]!, len = Math.hypot(b[0] - a[0], b[1] - a[1]); if (a[0] < 25.5 && b[0] < 25.5) return []; const T = between(a, b, mid), w = Math.min(3.4, len - 1.3); return [...hung(T, len / 2, w, 0.7, 3, 0.3, w > 2.5 ? 3 : 2), bar(T, 0, len, 11.35, 11.52, 0.08, '#4a4d4c', -0.4)]; }),
    ...[[0, -1], [1, 0], [0, 1], [-1, 0]].flatMap(([a, b]) => { const at = (r: number, w: number, y: number): UV3[] => [-w, w].map((q): UV3 => [mid[0] + a! * r + b! * q, mid[1] + b! * r + a! * q, y]); return [hull(METAL, ...at(4.1, 1.9, 11.3), ...at(3.3, 1.9, 11.3), ...at(2, 1.1, 15.3), ...at(1.5, 1.1, 15.3)), hull('#5c6564', ...at(3.25, 1.7, 11.3), ...at(1.45, 1, 15.1), ...at(2.9, 1.7, 11.3))]; }),
    box(28.9, -12.3, 31.7, -9.5, 11.4, 13.1, '#9da2a0'),
  ];
};

const ivy = (): RoofPart[] => {
  const green = ['#46532a', '#525f2c', '#5f6c31', '#6b7434', '#3f4b27', '#57602d', '#737239'], turned = ['#6a6433', '#5c5530', '#776a38', '#4f4a2b', '#66603a'], out: RoofPart[] = [];
  const spread = (T: Face, t: number, s0: number, s1: number, y0: number, y1: number, cover: (s: number, y: number) => number): void => {
    range(Math.floor((y1 - y0) / 0.21)).forEach((i) => range(Math.floor((s1 - s0) / 0.23)).forEach((j) => {
      const m = mix(i, j, s0), q = mix(j, i, y0), s = Math.min(s1, s0 + (j + 0.3 + 0.7 * m) * 0.23), y = y0 + (i + q) * 0.21;
      if (mix(j, i, s0 + y1) > cover(s, y)) return;
      const r = 0.2 + 0.14 * q, turn = m * 6.3, hue = y > 9 + 5 * m ? turned : green;
      out.push({ type: 'crystal', colour: hue[Math.floor(q * 997) % hue.length]!, corners: [...range(3).map((k) => T.at3(s + r * Math.cos(turn + (k * 2 * Math.PI) / 3), t, y + r * Math.sin(turn + (k * 2 * Math.PI) / 3))), T.at3(s, t + 0.045 + 0.05 * m, y - 0.04)] });
    }));
  };
  const c = TOWER.v, clear = (s: number, y: number): boolean => (y < 4.65 ? Math.abs(s - c) > 2.42 : Math.hypot(s - c, y - 4.65) > 2.72 - 0.5 * Math.max(0, s - c - 1.4));
  spread(W(-30.3), 0.2, c - 0.6, c + 3.08, 0.9, 13, (s, y) => (!clear(s, y) || y > 10.6 + (c + 3.4 - s) * 0.92 ? 0 : 1.15 * Math.min(1, (s - c + 0.7) / 2.1) * (y > 8 && y < 10.5 ? 0.75 : 1)));
  spread(S(TOWER.v + TOWER.half), 0.07, -30.35, -28.3, 0.9, 10.6, () => 0.95);
  spread(W(-29.2), 0.07, c - 2.8, c + 3.05, 11.4, 15.9, (s, y) => (y < 10.9 + (3.3 - Math.abs(s - c)) * 0.92 ? 0 : 0.95 - 0.09 * (y - 11) - 0.17 * Math.max(0, c + 1 - s)));
  spread(S(TOWER.v + TOWER.half), 0.07, -29.2, -24.5, 11.6, 15.6, (s, y) => (y < 11 + (s + 29) * 0.72 ? 0 : 0.9 - 0.16 * (s + 29.2)));
  spread(W(-28.2), 0.07, 20.3, 25.75, 0.95, 6.7, (s, y) => (Math.abs(s - 23.75) < 1.02 && y < 3.5 || Math.hypot(s - 23.75, y - 3.5) < 1.15 ? 0 : 0.97 - 0.5 * Math.max(0, y - 6) - 0.45 * Math.max(0, 1.7 - y)));
  spread(W(-28.5), 0.04, 25.8, 28.55, 1.5, 8.5, (s, y) => 1 - 0.13 * (y - 1.5) - 0.2 * (s - 25.8));
  const mat = (T: Face, t: number, pts: [number, number][], colour = '#4a562c'): RoofPart => T.solid(pts, -0.05, t, colour), side = S(TOWER.v + TOWER.half);
  return [
    mat(W(-28.2), 0.085, [[20.3, 1.5], [22.5, 1.3], [22.5, 6.1], [21.6, 6.4], [20.3, 6.5]]), mat(W(-28.2), 0.085, [[22.5, 5], [25, 5], [25, 6], [22.5, 6.2]]), mat(W(-28.2), 0.085, [[25, 1.5], [25.55, 1.7], [25.55, 5.7], [25, 6]]),
    mat(W(-30.3), 0.21, [[c + 2.55, 1.1], [c + 3.02, 1], [c + 3.02, 4.6], [c + 2.55, 4.6]]), mat(W(-30.3), 0.12, [[c + 2.78, 4.65], [c + 3.02, 4.65], [c + 3.02, 10.3], [c + 2, 10.3], [c + 1.7, 8.3], [c + 2.32, 6.5]]),
    mat(side, 0.085, [[-30.25, 1], [-28.3, 1.2], [-28.3, 9.8], [-30.25, 10.2]]), mat(side, 0.085, [[-29.1, 11.7], [-29.1, 14.6], [-27.7, 14.2], [-27.1, 12.9]], '#5c5a30'), mat(W(-29.2), 0.085, [[c + 1.5, 13], [c + 3, 11.6], [c + 3, 14.6], [c + 1.2, 14.3]], '#5c5a30'),
    ...nearOnly(out),
  ];
};

const roofParts = [...tower(), ...porch(), ...west(), ...reading(), ...stacks(), ...south(), ...bookStacks(), ...sigmund(), ...morrison(), ...ivy()];

export default {
  osm: 'r14756874',
  name: 'Gerstein Science Information Centre',
  style: 'blank', wall: OLD, roof: FLAT, trim: BUFF, glass: GLASS,
  surface: 'rough-stone', mortar: '#938c7d',
  wallColours: (['later', 'fifties', 'smooth', 'morrison'] as const).map((stone) => ({
    colour: STONES[stone],
    parts: [...Object.values(PIECES).filter((p) => p.stone === stone).map((p) => uv(...p.at)), ...RUBBLE.filter((r) => r.stone === stone).map((r): LocalXZ => [r.outline.reduce((s, p) => s + p[0], 0) / r.outline.length, r.outline.reduce((s, p) => s + p[1], 0) / r.outline.length])],
    minLength: 0.1,
  })),
  roofParts,
} satisfies BuildingProfile;
