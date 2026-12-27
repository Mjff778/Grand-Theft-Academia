import type { CrystalPoint } from '../appearance/parts/crystal.ts';
import type { BuildingProfile, LocalXZ, RoofPart } from '../appearance/profile.ts';
import { ab, ATTIC, bays, bow, BOW, fleming, FRONT, GARAGE, NE, NE_TOP, NORTH, PORCHES, rect, ROTUNDA, SE, SE_TOP, SOUTH, type AB } from './kit/fleming-galbraith-plan.ts';
import { nearOnly } from './kit/near-only.ts';
import { archOutline, circle, corbels, face, loft, ringStones, squareWindow, type Face } from './kit/stonework.ts';
import { panel, type Hole } from './kit/wall-panel.ts';


const BRICK = '#ae9871', MORTAR = '#978566', ARCH = '#a28c67';
const STONE = '#b5aea2', GROOVE = '#8b857a', TRIM = '#c1b9a9';
const PILASTER = '#b3a68d';
const ROCK = ['#7f7a70', '#77726a', '#878175', '#706c65'] as const;
const WHITE = '#dcd8cd', COPING = '#e4e1d9';
const OAK = '#87542c', OAK_DARK = '#6d4122', SASH = '#e3ddcf', GLASS = '#39434b', PANEL = '#d8d2c3';
const IRON = '#26282a', STEPS = '#a9a59b', STEEL = '#6d7276', ROOFING = '#a3a49e', PLANT = '#b7b9b4';

const range = (n: number): number[] => Array.from({ length: n }, (_, i) => i);
const box = (s: number, w: number, y0: number, y1: number): [number, number][] => [[s - w / 2, y0], [s + w / 2, y0], [s + w / 2, y1], [s - w / 2, y1]];
const bar = (F: Face, s0: number, s1: number, y0: number, y1: number, out: number, colour: string, t0 = -0.1) => F.solid([[s0, y0], [s1, y0], [s1, y1], [s0, y1]], t0, out, colour);
const slab = (a0: number, b0: number, a1: number, b1: number, y0: number, y1: number, colour: string): RoofPart => ({ type: 'block', outline: rect(a0, b0, a1, b1).map((p) => ab(...p)), y: y0, height: y1 - y0, colour });
const chance = (n: number): number => { const v = Math.sin(n * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); };

const E = fleming.alongB(FRONT.a, FRONT.b0, FRONT.b1, 0);
const NORTH_END = fleming.alongA(FRONT.b0, NORTH.a1, FRONT.a, 0), SOUTH_END = fleming.alongA(FRONT.b1, SOUTH.a1, FRONT.a, 0);
const N = fleming.alongA(NORTH.b, NORTH.a0, NORTH.a1, -20), S = fleming.alongA(SOUTH.b, SOUTH.a0, SOUTH.a1, 20);
const RANGE_NE = fleming.alongB(NORTH.a1, NORTH.b, FRONT.b0, 0), RANGE_SE = fleming.alongB(SOUTH.a1, FRONT.b1, SOUTH.b, 0), RANGE_NW = fleming.alongB(NORTH.a0, NORTH.b, -28, 0), RANGE_SW = fleming.alongB(SOUTH.a0, 24, SOUTH.b, 0);
const NE_E = fleming.alongB(NE.a1, NE.b0, NE.b1, 15), NE_N = fleming.alongA(NE.b0, NE.a0, NE.a1, -30), NE_W = fleming.alongB(NE.a0, NE.b0, NORTH.b, 15);
const SE_E = fleming.alongB(SE.a1, SE.b0, SE.b1, 15), SE_S = fleming.alongA(SE.b1, SE.a0, SE.a1, 30), SE_W = fleming.alongB(SE.a0, SOUTH.b, SE.b1, 15);
interface Run { F: Face; s0: number; s1: number; lo: boolean; hi: boolean }
const run = (F: Face, s0: number, s1: number, lo: boolean, hi: boolean): Run => ({ F, s0, s1, lo, hi });

type Layer = readonly [y0: number, y1: number, out: number, colour: string];
const mould = ({ F, s0, s1, lo, hi }: Run, layers: readonly Layer[], back = -0.1): RoofPart[] =>
  layers.map(([y0, y1, out, colour]) => bar(F, s0 - (lo ? out : 0), s1 + (hi ? out : 0), y0, y1, out, colour, back));
const clear = (s0: number, s1: number, y0: number, y1: number, holes: readonly Hole[]): [number, number][] => {
  const out: [number, number][] = [];
  let s = s0;
  for (const h of holes.filter((h) => h.y0 < y1 - 0.12 && h.y1 > y0 + 0.12).sort((p, q) => p.at - q.at)) {
    if (h.at - h.width / 2 > s + 0.05) out.push([s, h.at - h.width / 2]);
    s = Math.max(s, h.at + h.width / 2);
  }
  if (s1 > s + 0.05) out.push([s, s1]);
  return out;
};
const channelled = ({ F, s0, s1, lo, hi }: Run, y0: number, y1: number, holes: readonly Hole[] = [], out = 0.17): RoofPart[] => {
  const n = Math.round((y1 - y0) / 0.56), p = (y1 - y0) / n;
  return [
    ...panel(F, s0 - (lo ? out - 0.08 : 0), s1 + (hi ? out - 0.08 : 0), y0, y1, GROOVE, [...holes], out - 0.08),
    ...range(n).flatMap((i) => clear(s0 - (lo ? out : 0), s1 + (hi ? out : 0), y0 + i * p, y0 + (i + 1) * p, holes).map(([a, b]) => bar(F, a, b, y0 + i * p + 0.035, y0 + (i + 1) * p - 0.035, out, STONE))),
  ];
};
const rock = ({ F, s0, s1, lo, hi }: Run, y1: number, holes: readonly Hole[] = [], seed = 1): RoofPart[] => {
  const out = 0.16, n = Math.round(y1 / 0.38), p = y1 / n, stones: RoofPart[] = [];
  for (const i of range(n)) for (const [a, b] of clear(s0 - (lo ? out : 0), s1 + (hi ? out : 0), i * p, (i + 1) * p, holes)) {
    let s = a, k = 0;
    while (s < b - 0.02) {
      const q = chance(seed * 31 + i * 7.3 + k * 1.7 + s), w = b - s < 1.05 ? b - s : 0.42 + 0.5 * q, t = out + 0.05 + 0.1 * chance(q * 91 + k), e = 0.05;
      const pts: CrystalPoint[] = [[s + 0.012, i * p + 0.012, out - 0.04], [s + w - 0.012, i * p + 0.012, out - 0.04], [s + w - 0.012, (i + 1) * p - 0.012, out - 0.04], [s + 0.012, (i + 1) * p - 0.012, out - 0.04],
        [s + e, i * p + e, t], [s + w - e, i * p + e, t - 0.02], [s + w - e, (i + 1) * p - e, t], [s + e, (i + 1) * p - e, t - 0.02]].map(([u, y, o]) => F.at3(u!, o!, y!));
      stones.push({ type: 'crystal', colour: ROCK[Math.floor(q * 3.99)]!, corners: pts });
      s += w; k++;
    }
  }
  return [...panel(F, s0 - (lo ? out : 0), s1 + (hi ? out : 0), 0, y1, ROCK[0], [...holes], out), ...nearOnly(stones), ...mould(run(F, s0, s1, lo, hi), [[y1, y1 + 0.16, 0.25, STONE]])];
};
const string = (r: Run, y0: number, y1: number): RoofPart[] => mould(r, [[y0, y0 + 0.16, 0.2, STONE], [y0 + 0.16, y1 - 0.16, 0.34, TRIM], [y1 - 0.16, y1, 0.24, WHITE]]);
const cornice = (r: Run, back = -0.1): RoofPart[] => [
  ...mould(r, [[15.4, 15.68, 0.08, WHITE], [15.68, 15.98, 0.13, WHITE], [15.98, 16.42, 0.06, WHITE], [16.42, 16.6, 0.2, WHITE], [16.6, 16.86, 0.28, '#c9c4b8'], [16.86, 17.14, 0.8, WHITE], [17.14, 17.4, 0.9, COPING], [17.4, 17.65, 1, COPING]], back),
  ...corbels(r.F, r.s0 + 0.35, r.s1 - 0.35, 16.6, 0.27, 0.24, 0.72, 0.74, WHITE),
];
const coping = (r: Run, back = -0.5, top = ATTIC): RoofPart[] => mould(r, [[top - 0.06, top + 0.2, 0.07, WHITE], [top + 0.2, top + 0.4, 0.17, COPING]], back);
const lowCornice = (r: Run, d = 0): RoofPart[] => mould(r, [[10.4 - d, 10.62 - d, 0.09, WHITE], [10.62 - d, 10.98 - d, 0.05, WHITE], [10.98 - d, 11.12 - d, 0.2, WHITE], [11.12 - d, 11.3 - d, 0.58, WHITE], [11.3 - d, 11.46 - d, 0.68, COPING]]);
const quoins = (F: Face, s0: number, s1: number, y0: number, y1: number): RoofPart[] => { const n = Math.round((y1 - y0) / 0.42), p = (y1 - y0) / n; return nearOnly(range(n).map((i) => bar(F, s0, s1, y0 + i * p, y0 + (i + 1) * p - 0.09, 0.07, ARCH))); };

const muntins = (F: Face, s: number, y: number, w: number, h: number, cols: number, rows: readonly number[], t: number, thick = 0.03): RoofPart[] => nearOnly([
  ...range(cols - 1).map((i) => F.solid(box(s - w / 2 + ((i + 1) * w) / cols, thick, y, y + h), t - 0.02, t + 0.02, SASH)),
  ...rows.map((r) => F.solid(box(s, w, y + r * h - thick / 2, y + r * h + thick / 2), t - 0.02, t + 0.02, SASH)),
]);
const sash = (F: Face, s: number, y: number, w: number, h: number, cols: number, rows: number, out = 0.06): RoofPart[] => [
  squareWindow(F, s, y, w, h, 1, 1, SASH, GLASS, { out, bar: 0.07 }), ...muntins(F, s, y + 0.05, w - 0.1, h - 0.1, cols, range(rows - 1).map((i) => (i + 1) / rows), out + 0.06),
];
const surround = (F: Face, s: number, y: number, w: number, h: number, d: number, colour = TRIM, ears = false): RoofPart[] => [
  ...[-1, 1].map((k) => F.solid(box(s + k * (w / 2 + d / 2), d, y, y + h + d), -0.05, 0.12, colour)), F.solid(box(s, w, y + h, y + h + d), -0.05, 0.12, colour), F.solid(box(s, w + 2 * d + 0.1, y - 0.15, y), -0.05, 0.24, colour),
  ...nearOnly([
    ...[-1, 1].flatMap((k) => [F.solid(box(s + k * (w / 2 + d - 0.05), 0.1, y, y + h + d), 0.05, 0.17, colour), F.solid(box(s + k * (w / 2 + d * 0.5), 0.16, y - 0.36, y - 0.15), -0.05, 0.17, colour)]),
    F.solid(box(s, w + 2 * d + (ears ? 0.24 : 0), y + h + d - 0.11, y + h + d), 0.05, 0.19, colour), ...(ears ? [F.solid(box(s, 0.26, y + h + 0.02, y + h + d + 0.09), 0.05, 0.23, colour), F.solid(box(s, w + 2 * d + 0.24, y - 0.15, y - 0.02), 0.05, 0.2, colour)] : []),
  ]),
];
const hole = (at: number, width: number, y0: number, y1: number): Hole => ({ at, width, y0, y1 });

const arched = (F: Face, s: number, y: number, spring: number, rise: number, o: { w?: number; t?: number; lights?: number; bar?: number; sill?: boolean; glass?: string } = {}): RoofPart[] => {
  const { w = 3, t = 0, lights = 3, sill = true, glass = GLASS } = o, out = t + 0.08, cross = o.bar ?? spring - 0.12;
  return [
    { ...F.solid(archOutline(s, y, w, spring, rise, 6), t - 0.05, out, SASH), glass, bands: [{ from: F.at3(s, out, y + 0.1), to: F.at3(s, out, spring + rise), width: w - 0.18 }] },
    ...nearOnly([
      ...range(lights - 1).map((i) => { const u = s - w / 2 + ((i + 1) * w) / lights; return F.solid(box(u, 0.15, y, spring + rise * 0.86), out, out + 0.09, SASH); }), F.solid(box(s, w - 0.04, cross, cross + 0.13), out, out + 0.1, SASH),
      ...ringStones(F, s, w - 0.16, spring, SASH, { deep: 0.1, rise: rise - 0.03, out: out + 0.07, k: 6, t0: out - 0.02 }), ...[-1, 1].map((k) => F.solid(box(s + k * (w / 2 - 0.05), 0.1, y, spring), out - 0.02, out + 0.07, SASH)),
      ...ringStones(F, s, w, spring, ARCH, { deep: 0.36, rise, out: t + 0.05, k: 7, t0: t - 0.05 }),
    ]),
    ...(sill ? [bar(F, s - w / 2 - 0.12, s + w / 2 + 0.12, y - 0.16, y, t + 0.14, TRIM, t - 0.05)] : []),
  ];
};
const archDoors = (F: Face, s: number, y0: number, spring: number, rise: number, n = 3): RoofPart[] => {
  const w = 3, top = y0 + 2.25, leaf = (w - 0.3) / n, at = (i: number): number => s - w / 2 + 0.15 + (i + 0.5) * leaf;
  return [
    ...arched(F, s, top, spring, rise, { sill: false, bar: spring - 1.3 }),
    { ...bar(F, s - w / 2, s + w / 2, y0, top, 0.08, PANEL, -0.05), glass: GLASS, bands: range(n).flatMap((i) => [[0.25, 0.85], [1.05, 1.95]].map(([p, q]) => ({ from: F.at3(at(i), 0.08, y0 + p!), to: F.at3(at(i), 0.08, y0 + q!), width: leaf - 0.32 }))) },
    ...nearOnly([...range(n + 1).map((i) => bar(F, s - w / 2 + 0.1 + i * leaf, s - w / 2 + 0.2 + i * leaf, y0, top, 0.15, SASH, 0.05)), bar(F, s - w / 2, s + w / 2, top - 0.1, top + 0.06, 0.18, SASH, 0.05), ...range(n).map((i) => bar(F, at(i) + leaf / 2 - 0.14, at(i) + leaf / 2 - 0.1, y0 + 0.85, y0 + 1.2, 0.2, IRON, 0.08))]),
  ];
};
const upper = (F: Face, n: number): RoofPart[] => bays(n).flatMap((s) => [
  ...arched(F, s, 6.95, 9.3, 0.55, { t: -0.42 }), ...arched(F, s, 11.65, 13.85, 0.55, { t: -0.42 }),
]);
const pierTrim = (F: Face, edges: readonly (readonly [number, number])[]): RoofPart[] => edges.flatMap(([a, b]) => [bar(F, a - 0.06, b + 0.06, 15.02, 15.4, 0.08, TRIM, -0.42), ...nearOnly([bar(F, a - 0.1, b + 0.1, 15.24, 15.4, 0.14, TRIM, -0.42), bar(F, a - 0.05, b + 0.05, 6.15, 6.5, 0.07, TRIM, -0.42)])]);
const piersOf = (n: number, lo: number, hi: number): [number, number][] => { const c = bays(n).reverse(), g = 1.68; return [[lo, c[0]! - g], ...c.slice(1).map((s, i): [number, number] => [c[i]! + g, s - g]), [c[n - 1]! + g, hi]]; };
const lamp = (F: Face, s: number, y: number): RoofPart[] => nearOnly([bar(F, s - 0.22, s + 0.22, y, y + 0.26, 0.3, IRON, 0.02)]);

const north = (): RoofPart[] => {
  const c = bays(NORTH.n), r = run(N, NORTH.a0, NORTH.a1, true, false), g = GARAGE.a;
  return [
    ...upper(N, NORTH.n), ...pierTrim(N, piersOf(NORTH.n, NORTH.a0, NORTH.a1)), bar(N, NORTH.a0 - 0.1, NORTH.a1, 5.6, 5.85, 0.1, TRIM, -0.45), bar(N, NORTH.a0 - 0.2, NORTH.a1, 5.85, 6.15, 0.2, TRIM, -0.45),
    ...cornice(r, -0.5), ...coping(run(N, NORTH.a0, NORTH.a1, false, false), -0.95), ...mould(run(RANGE_NW, NORTH.b, -29.9, false, false), [[16.86, 17.14, 0.5, WHITE], [17.14, 17.65, 0.6, COPING], [ATTIC, ATTIC + 0.4, 0.1, COPING]]),
    ...[2, 3, 4, 5].flatMap((i) => arched(N, c[i]!, 0.05, 4.72, 0.55, { bar: 2.65, sill: false })), ...archDoors(N, c[0]!, 0.05, 4.72, 0.55), ...archDoors(N, c[6]!, 0.05, 4.72, 0.55),
    ...[-1, 1].flatMap((k) => [bar(N, g + k * 1.62 - 0.12, g + k * 1.62 + 0.12, 0, 5.25, 0, BRICK, -0.42), N.solid([[g + k * 1.5, 4.55], [g + k * 1.5, 5.25], [g + k * 0.7, 5.25], [g + k * 1.1, 4.92]], -0.42, 0, BRICK)]), N.solid([[g - 1.2, 5.08], [g + 1.2, 5.08], [g + 1.2, 5.25], [g - 1.2, 5.25]], -0.42, 0, BRICK),
    ...nearOnly(ringStones(N, g, 3, 4.6, ARCH, { deep: 0.36, rise: 0.5, out: 0.05, k: 7 })), slab(g - 1.68, NORTH.b + 0.02, g + 1.68, GARAGE.b, 5.14, 5.25, '#77705f'),
    ...(() => { const B = fleming.alongA(GARAGE.b, g - 1.6, g + 1.6, -20); return [bar(B, g - 1.35, g + 0.35, 0.05, 3.1, 0.06, PANEL), ...nearOnly(range(9).map((i) => bar(B, g - 1.35, g + 0.35, 0.35 + i * 0.32, 0.38 + i * 0.32, 0.09, '#a9a497'))), bar(B, g + 0.55, g + 1.45, 0.05, 2.15, 0.06, '#8e8a80'), ...lamp(B, g + 1, 2.6)]; })(),
    ...lamp(N, c[2]! + 2.39, 5.1), ...lamp(N, c[5]! + 2.39, 5.1),
    ...ramp(c[6]! + 0.4, c[6]! + 7.4), ...ramp(c[0]! - 6.6, c[0]! + 0.6),
  ];
};
const ramp = (s0: number, s1: number): RoofPart[] => {
  const t = 2.3, L = s1 - s0, posts = Math.round(L / 1.4);
  return [bar(N, s0, s1, 0.92, 0.98, t + 0.03, IRON, t - 0.03), ...nearOnly([bar(N, s0, s1, 0.5, 0.54, t + 0.02, IRON, t - 0.02), ...range(posts + 1).map((i) => bar(N, s0 + (i * L) / posts - 0.025, s0 + (i * L) / posts + 0.025, 0, 0.95, t + 0.025, IRON, t - 0.025))])];
};

const south = (): RoofPart[] => {
  const c = bays(SOUTH.n), r = run(S, SOUTH.a0, SOUTH.a1, true, false);
  return [
    ...upper(S, SOUTH.n), ...pierTrim(S, piersOf(SOUTH.n, SOUTH.a0, SOUTH.a1)), bar(S, SOUTH.a0 - 0.1, SOUTH.a1, 5.6, 5.85, 0.1, TRIM, -0.45), bar(S, SOUTH.a0 - 0.2, SOUTH.a1, 5.85, 6.15, 0.2, TRIM, -0.45),
    ...cornice(r, -0.5), ...coping(run(S, SOUTH.a0, SOUTH.a1, false, false), -0.95),
    ...c.slice(1).flatMap((s) => arched(S, s, 2.35, 4.4, 0.55)),
    ...c.slice(6).flatMap((s) => basement(s)),
    S.solid(archOutline(c[1]!, 0, 2.9, 1.75, 0.3, 4), -0.05, 0.05, '#23262a'), ...nearOnly([...ringStones(S, c[1]!, 2.9, 1.75, ARCH, { deep: 0.34, rise: 0.3, out: 0.06, k: 7 }), bar(S, c[1]! - 1.4, c[1]! + 1.4, 1.35, 1.78, 0.1, PANEL, 0), ...[-1, 1].map((k) => bar(S, c[1]! + k * 1.42 - 0.05, c[1]! + k * 1.42 + 0.05, 0, 1.75, 0.12, STEEL, 0))]),
    ...archDoors(S, c[0]!, 0.51, 4.6, 0.6), slab(6, SOUTH.b - 0.05, 11.4, 33.4, 0, 0.51, STEPS), slab(6, 33.4, 11.4, 33.75, 0, 0.34, STEPS), slab(6, 33.75, 11.4, 34.1, 0, 0.17, STEPS), slab(5.6, SOUTH.b, 6, 34.1, 0, 0.8, '#9b968b'),
    bar(S, 5.77, 5.83, 1.62, 1.68, 1.95, IRON, 0.1), ...nearOnly([0.2, 1, 1.9].map((t) => bar(S, 5.77, 5.83, 0.8, 1.65, t + 0.03, IRON, t - 0.03))),
    ...[c[2]! + 2.39, c[4]! + 2.39, c[7]! + 2.39, c[9]! + 2.39].flatMap((s) => lamp(S, s, 5.15)),
    slab(-3.5, SOUTH.b, 1, 35, 2.1, 2.2, TRIM), slab(-17.5, SOUTH.b, -3.5, 34.2, 1.95, 2.05, TRIM), ...(() => { const D = fleming.alongB(0.9, SOUTH.b, 34.9, -2); return [bar(D, 33.2, 34.1, 0.05, 1.98, 0.06, '#c9c8c2')]; })(),
    ...range(4).flatMap((i) => [slab(-15.6 + i * 2.1, 34.35, -13.8 + i * 2.1, 35.55, 0.12, 0.95, '#2b5fc0'), slab(-15.68 + i * 2.1, 34.28, -13.72 + i * 2.1, 35.62, 0.95, 1.04, '#3a72d6')]),
  ];
};
const basement = (s: number): RoofPart[] => [
  { ...S.solid(archOutline(s, 0.02, 3, 1.22, 0.35, 4), -0.05, 0.08, SASH), glass: GLASS, bands: [{ from: S.at3(s, 0.08, 0.12), to: S.at3(s, 0.08, 1.16), width: 2.8 }] },
  ...nearOnly([S.solid(box(s, 0.2, 0.02, 1.3), 0.08, 0.17, SASH), ...ringStones(S, s, 3, 1.22, ARCH, { deep: 0.36, rise: 0.35, out: 0.05, k: 7 })]),
];

const COLUMNS = [13.1, 16.7, 20.3] as const, W = 1.42;
const PLINTH = 1.44, GROUND = 5.5, BAND = 6.15;
const half = (k: 1 | -1): RoofPart[] => {
  const end = k < 0 ? FRONT.b0 : FRONT.b1, porch = k < 0 ? PORCHES.north.b1 : PORCHES.south.b0, inner = k * 10.9;
  const span = (z: number, lo = false, hi = false): Run => (k < 0 ? run(E, z, inner, lo, hi) : run(E, inner, z, hi, lo));
  const low = COLUMNS.slice(0, 2).map((s) => k * s), cellar = low.map((s) => hole(s, 1.16, 0.36, 1.16)), ground = low.map((s) => hole(s, W + 0.1, 2.95, 5.35));
  return [
    ...rock(span(porch), PLINTH, cellar, 3 + k), ...low.flatMap((s) => sash(E, s, 0.38, 1.1, 0.76, 3, 2)), ...channelled(span(porch), PLINTH + 0.16, GROUND, ground), ...low.flatMap((s) => sash(E, s, 3, W, 2.3, 3, 4)), ...low.map((s) => bar(E, s - W / 2 - 0.12, s + W / 2 + 0.12, 2.83, 2.98, 0.24, TRIM)),
    ...string(span(end), GROUND, BAND),
    ...COLUMNS.flatMap((s) => [...sash(E, k * s, 7.55, W, 2.6, 3, 4), ...surround(E, k * s, 7.55, W, 2.6, 0.26), ...sash(E, k * s, 12.05, W, 2.3, 3, 4), ...surround(E, k * s, 12.05, W, 2.3, 0.26)]),
    ...cornice(span(end, true)), ...coping(span(end, true)),
    ...(k < 0 ? [bar(E, end - 0.06, end + 0.62, BAND, 15.4, 0.06, TRIM), bar(NORTH_END, FRONT.a - 0.62, FRONT.a + 0.06, 11, 15.4, 0.06, TRIM)] : [bar(E, end - 0.62, end + 0.06, BAND, 15.4, 0.06, TRIM), bar(SOUTH_END, FRONT.a - 0.62, FRONT.a + 0.06, 11, 15.4, 0.06, TRIM)]),
  ];
};
const returns = (): RoofPart[] => [run(NORTH_END, NORTH.a1, FRONT.a, false, true), run(SOUTH_END, SOUTH.a1, FRONT.a, false, true), run(RANGE_NE, NORTH.b, FRONT.b0, true, false), run(RANGE_SE, FRONT.b1, SOUTH.b, false, true)].flatMap((r) => [...cornice(r), ...coping(r)]);

const deg = (q: number): number => (q * Math.PI) / 180;
const at3 = (q: number, r: number, y: number): CrystalPoint => { const [x, z] = ab(...bow(q, r)); return [x, y, z]; };
const disc = (r: number, y0: number, y1: number, colour: string): RoofPart => ({ type: 'block', outline: [[ROTUNDA.a - 0.4, -r] as AB, ...BOW.map((q) => bow(q, r)), [ROTUNDA.a - 0.4, r] as AB].map((p) => ab(...p)), y: y0, height: y1 - y0, colour });
const arc = (q0: number, q1: number, r0: number, r1: number, y0: number, y1: number, colour: string): RoofPart => ({ type: 'crystal', colour, corners: range(Math.round((q1 - q0) / 10) + 1).flatMap((i) => [r0, r1].flatMap((r) => [y0, y1].map((y) => at3(q0 + i * 10, r, y)))) });
const flat = (q: number, r: number): Face => {
  const d = r * Math.cos(deg(5)), o = ab(...bow(q, d)), t: LocalXZ = ab(-Math.sin(deg(q)), Math.cos(deg(q)));
  return face(o, [o[0] + t[0] * 100, o[1] + t[1] * 100], ab(ROTUNDA.a - 5, 0));
};
const column = (q: number): RoofPart[] => {
  const c = ab(...bow(q, ROTUNDA.columns)), ring = (r: number): LocalXZ[] => circle(c, r, 12, deg(16.5 + 15)), F = flat(q, ROTUNDA.columns), sq = (w: number, y0: number, y1: number, colour = TRIM) => F.solid(box(0, w, y0, y1), -w / 2, w / 2, colour);
  return [
    sq(1.12, BAND, 6.5), loft(ring(0.55), 6.5, ring(0.49), 6.78, TRIM), loft(ring(0.45), 6.78, ring(0.39), 14.95, TRIM), sq(1.02, 15.2, 15.42), sq(0.86, 14.92, 15.2),
    ...nearOnly([
      loft(ring(0.56), 6.56, ring(0.56), 6.68, TRIM), loft(ring(0.45), 14.72, ring(0.47), 14.82, TRIM),
      ...[-1, 1].map((k): RoofPart => ({ type: 'crystal', colour: TRIM, corners: range(10).flatMap((i) => [-0.5, 0.5].map((t) => F.at3(k * 0.44 + 0.2 * Math.cos((i * Math.PI) / 5), t, 14.98 + 0.2 * Math.sin((i * Math.PI) / 5)))) })),
      ...[-1, 1].map((k): RoofPart => ({ type: 'crystal', colour: GROOVE, corners: range(6).flatMap((i) => [0.4, 0.53].map((t) => F.at3(k * 0.44 + 0.08 * Math.cos((i * Math.PI) / 3), t, 14.98 + 0.08 * Math.sin((i * Math.PI) / 3)))) })),
    ]),
  ];
};
const tall = (q: number): RoofPart[] => {
  const F = flat(q, ROTUNDA.r), w = 1.66, y = 9.55, h = 3.75, back = -0.3;
  return [
    bar(F, -1.2, 1.2, 9.3, 14.05, 0.1, TRIM, back), squareWindow(F, 0, y, w, h, 1, 1, SASH, GLASS, { out: 0.13, bar: 0.08 }), bar(F, -1.32, 1.32, 9.28, 9.5, 0.34, TRIM, back), bar(F, -0.68, 0.68, 8.3, 9.28, 0.18, TRIM, back), ...[-1, 1].map((k) => bar(F, k * 1.02 - 0.14, k * 1.02 + 0.14, 8.95, 9.28, 0.26, TRIM, back)),
    bar(F, -1.3, 1.3, 14.05, 14.3, 0.36, TRIM, back), bar(F, -1.45, 1.45, 14.3, 14.5, 0.52, TRIM, back), bar(F, -1.2, 1.2, 14.5, 14.85, 0.2, TRIM, back),
    ...nearOnly([
      bar(F, -0.08, 0.08, y, y + 2.6, 0.27, SASH, 0.1), bar(F, -w / 2, w / 2, y + 2.55, y + 2.72, 0.29, SASH, 0.1), ...[-1, 1].flatMap((k) => [bar(F, k * 0.99 - 0.16, k * 0.99 + 0.16, 9.5, 13.7, 0.2, TRIM, 0), bar(F, k * 1.1 - 0.05, k * 1.1 + 0.05, 9.5, 13.7, 0.25, TRIM, 0)]), bar(F, -1.16, 1.16, 13.34, 13.66, 0.2, TRIM, 0),
      ...range(12).map((i) => bar(F, -1.21 + i * 0.22, -1.1 + i * 0.22, 13.9, 14.05, 0.28, TRIM, 0)),
    ]),
    ...muntins(F, -0.42, y + 0.06, 0.66, 2.5, 2, [0.25, 0.5, 0.75], 0.2), ...muntins(F, 0.42, y + 0.06, 0.66, 2.5, 2, [0.25, 0.5, 0.75], 0.2), ...muntins(F, 0, y + 2.75, w - 0.16, 0.95, 5, [0.33, 0.67], 0.2),
    ...sash(F, 0, 6.85, 0.62, 0.72, 2, 2), ...nearOnly(surround(F, 0, 6.85, 0.62, 0.72, 0.14, PILASTER)),
  ];
};
const lowDoor = (q: number): RoofPart[] => {
  const F = flat(q, ROTUNDA.ground), w = 1.96, h = 2.85, back = -0.4;
  return [
    ...[-1, 1].map((k) => bar(F, k * (w / 2 + 0.21) - 0.21, k * (w / 2 + 0.21) + 0.21, 0, 3.5, 0.3, TRIM, back)), bar(F, -w / 2, w / 2, h, 3.5, 0.3, TRIM, back), bar(F, -w / 2 - 0.62, w / 2 + 0.62, 3.5, 3.68, 0.55, TRIM, back), bar(F, -w / 2 - 0.72, w / 2 + 0.72, 3.68, 3.84, 0.68, WHITE, back),
    bar(F, -w / 2, w / 2, 0.05, h, 0.06, OAK, back),
    ...nearOnly([
      bar(F, -0.03, 0.03, 0.05, h, 0.09, OAK_DARK, 0), ...[-1, 1].flatMap((k) => [...[[0.2, 0.75], [0.9, 1.65], [1.8, 2.65]].map(([p, r]) => bar(F, k * 0.48 - 0.34, k * 0.48 + 0.34, p!, r!, 0.1, OAK_DARK, 0)), ...[[0.27, 0.68], [0.97, 1.58], [1.87, 2.58]].map(([p, r]) => bar(F, k * 0.48 - 0.27, k * 0.48 + 0.27, p!, r!, 0.13, OAK, 0)), bar(F, k * (w / 2 + 0.36) - 0.12, k * (w / 2 + 0.36) + 0.12, 2.95, 3.5, 0.48, TRIM, 0)]),
      bar(F, -w / 2 - 0.3, w / 2 + 0.3, 0, 0.12, 0.4, STONE, 0),
    ]),
  ];
};
const rotunda = (): RoofPart[] => {
  const g = ROTUNDA.ground, r = ROTUNDA.r, top = 3.7, n = Math.round((GROUND - top) / 0.56), p = (GROUND - top) / n, m = Math.round((top - PLINTH - 0.16) / 0.56), u = (top - PLINTH - 0.16) / m;
  const runs: [number, number][] = [[-90, -65], [-55, -35], [-25, -5], [5, 25], [35, 55], [65, 90]];
  const piece = (q0: number, q1: number, r1: number, y0: number, y1: number, colour: string): RoofPart => arc(Math.max(q0, -85), Math.min(q1, 85), r - 1.5, r1, y0, y1, colour);
  const small = [-60, 60].map((q) => flat(q, g));
  return [
    disc(g - 0.12, 0, GROUND, GROOVE), ...[-80, -70, -60, -50, -40, -20, -10, 10, 20, 40, 50, 60, 70, 80].flatMap((q) => rock(run(flat(q, g), -1.03, 1.03, false, false), PLINTH, [], 50 + q)),
    ...range(m).flatMap((i) => runs.map(([a, b]) => piece(a, b, g, PLINTH + 0.16 + i * u + 0.035, PLINTH + 0.16 + (i + 1) * u - 0.035, STONE))), ...range(n).map((i) => disc(g, top + i * p + 0.035, top + (i + 1) * p - 0.035, STONE)),
    ...small.flatMap((F) => [bar(F, -1.03, 1.03, PLINTH + 0.16, top, -0.02, STONE, -0.4), ...sash(F, 0, 2.05, 0.95, 1.25, 3, 3), ...surround(F, 0, 2.05, 0.95, 1.25, 0.24)]),
    ...[0, -30, 30].flatMap(lowDoor),
    disc(g + 0.08, GROUND, GROUND + 0.18, STONE), disc(g + 0.24, GROUND + 0.18, GROUND + 0.42, TRIM), disc(g + 0.05, GROUND + 0.42, BAND, WHITE),
    ...[11.6, 20, 40, 48.4, 70, 78.4].flatMap((q) => [...column(q), ...column(-q)]), ...[0, -30, 30, -60, 60].flatMap(tall),
    disc(11.5, 15.4, 15.68, WHITE), disc(11.56, 15.68, 15.98, WHITE), disc(11.48, 15.98, 16.42, WHITE), disc(11.62, 16.42, 16.6, WHITE), disc(11.7, 16.6, 16.86, '#c9c4b8'), disc(12.2, 16.86, 17.14, WHITE), disc(12.3, 17.14, 17.4, COPING), disc(12.4, 17.4, 17.65, COPING),
    ...nearOnly(range(37).map((i) => -86.4 + i * 4.8).filter((q) => Math.abs(q) < 88).map((q): RoofPart => { const F = flat(q, 11.6); return bar(F, -0.12, 0.12, 16.6, 16.86, 0.5, WHITE, -0.1); })),
    disc(ROTUNDA.attic + 0.07, ATTIC - 0.06, ATTIC + 0.2, WHITE), disc(ROTUNDA.attic + 0.17, ATTIC + 0.2, ATTIC + 0.4, COPING), disc(ROTUNDA.attic - 0.35, ATTIC + 0.36, ATTIC + 0.42, ROOFING),
  ];
};

const FLOOR = 1.2, RISERS = 7;
const porch = (p: { a0: number; a1: number; b0: number; b1: number }, o: { rusticated?: readonly Run[] } = {}): RoofPart[] => {
  const F = fleming.alongB(p.a1, p.b0, p.b1, p.a0), m = (p.b0 + p.b1) / 2, w = 1.9, spring = 4.2, rise = 0.62, R = run(F, p.b0, p.b1, true, true), tread = 0.31, land = 0.62, out = 0.12;
  const block = (d: number, y0: number, y1: number, colour: string): RoofPart => slab(p.a0 - 0.02, p.b0 - d, p.a1 + d, p.b1 + d, y0, y1, colour);
  const steps = range(RISERS - 1).map((i) => slab(p.a1 + land + tread * i, m - 1.35, p.a1 + land + tread * (i + 1), m + 1.35, 0, (FLOOR / RISERS) * (RISERS - 1 - i), i % 2 ? '#b0aca2' : STEPS));
  return [
    block(0.1, 0, 6.12, STONE), ...[[p.b0 - 0.16, m - w / 2 - 0.38, 0.16, 0, PLINTH, ROCK[0]!], [m + w / 2 + 0.38, p.b1 + 0.16, 0.16, 0, PLINTH, ROCK[0]!], [p.b0 - 0.2, m - w / 2 - 0.38, 0.2, PLINTH, PLINTH + 0.18, STONE], [m + w / 2 + 0.38, p.b1 + 0.2, 0.2, PLINTH, PLINTH + 0.18, STONE]].map(([b0, b1, d, y0, y1, colour]) => slab(p.a0 - 0.02, b0 as number, p.a1 + (d as number), b1 as number, y0 as number, y1 as number, colour as string)), block(0.18, 6.12, 6.3, TRIM), block(0.36, 6.3, 6.5, TRIM), block(0.46, 6.5, 6.68, TRIM), slab(p.a0, p.b0 + 0.05, p.a1 - 0.05, p.b1 - 0.05, 6.68, 7.04, STONE),
    { ...F.solid(archOutline(m, FLOOR, w, spring, rise, 6), 0, out, OAK), glass: GLASS, bands: [{ from: F.at3(m, out, 3.5), to: F.at3(m, out, spring + rise), width: w - 0.18 }, ...[-1, 1].map((k) => ({ from: F.at3(m + k * 0.46, out, 2.05), to: F.at3(m + k * 0.46, out, 3.15), width: 0.56 }))] },
    ...[-1, 1].map((k) => bar(F, m + k * (w / 2 + 0.19) - 0.19, m + k * (w / 2 + 0.19) + 0.19, FLOOR, spring, 0.24, TRIM)), ...ringStones(F, m, w, spring, TRIM, { deep: 0.38, rise, out: 0.24, k: 7 }),
    ...nearOnly([
      F.solid([[m - 0.16, spring + rise - 0.06], [m + 0.16, spring + rise - 0.06], [m + 0.26, 5.75], [m - 0.26, 5.75]], 0, 0.42, TRIM), ...[-1, 1].flatMap((k) => [bar(F, m + k * 1.62 - 0.16, m + k * 1.62 + 0.16, FLOOR, 5.3, 0.2, PILASTER, 0), bar(F, m + k * 1.62 - 0.22, m + k * 1.62 + 0.22, 5.3, 6.12, 0.36, TRIM, 0), bar(F, m + k * 1.62 - 0.22, m + k * 1.62 + 0.22, FLOOR, 1.75, 0.27, PILASTER, 0)]),
      bar(F, m - w / 2, m + w / 2, 3.32, 3.48, 0.24, OAK, 0.05), bar(F, m - 0.04, m + 0.04, FLOOR, 3.35, 0.21, OAK_DARK, 0.05), ...[-1, 1].flatMap((k) => [bar(F, m + k * 0.46 - 0.3, m + k * 0.46 + 0.3, 1.38, 1.9, 0.16, OAK_DARK, 0.05), bar(F, m + k * 0.12 - 0.02, m + k * 0.12 + 0.02, 2.1, 2.5, 0.26, '#b9a05a', 0.1)]),
      bar(F, p.b0 + 0.4, p.b1 - 0.4, 5.86, 5.98, 0.2, TRIM, 0),
    ]),
    ...(o.rusticated ?? []).flatMap((r) => [...rock(r, PLINTH, [], r.s0), ...channelled(r, PLINTH + 0.18, 6.1, [], 0.2)]), ...quoinCourses(F, R),
    slab(p.a1 - 0.05, m - 1.35, p.a1 + land, m + 1.35, 0, FLOOR, '#b0aca2'), ...steps,
    ...[-1, 1].flatMap((k) => { const s = m + k * 1.62; return [cheek(F, s, 0.52, [[0, 0], [2.35, 0], [2.35, 0.72], [0.75, 1.5], [0, 1.5]], ROCK[1]), cheek(F, s, 0.52, [[2.3, 0], [2.86, 0], [2.86, 0.72], [2.3, 0.72]], ROCK[1]), cheek(F, s, 0.62, [[0, 1.5], [0.77, 1.5], [0.79, 1.62], [0, 1.62]], TRIM), cheek(F, s, 0.62, [[0.75, 1.5], [2.35, 0.72], [2.38, 0.84], [0.79, 1.62]], TRIM), cheek(F, s, 0.62, [[2.33, 0.72], [2.92, 0.72], [2.92, 0.84], [2.36, 0.84]], TRIM)]; }),
  ];
};
const cheek = (F: Face, s: number, w: number, pts: readonly (readonly [t: number, y: number])[], colour: string): RoofPart => ({ type: 'crystal', colour, corners: [s - w / 2, s + w / 2].flatMap((u) => pts.map(([t, y]) => F.at3(u, t, y))) });
const quoinCourses = (F: Face, r: Run): RoofPart[] => nearOnly(range(8).flatMap((i) => [[r.s0 - 0.16, r.s0 + 0.24], [r.s1 - 0.24, r.s1 + 0.16]].map(([a, b]) => bar(F, a!, b!, 1.66 + i * 0.555, 2.14 + i * 0.555, 0.16, STONE, 0))));

const blind = (r: Run, piers: readonly number[], lights: readonly number[], slots: readonly number[], q: { lo?: boolean; hi?: boolean } = {}): RoofPart[] => {
  const { F } = r, holes = slots.map((s) => hole(s, 0.96, 2.95, 4.9)), cellar = slots.map((s) => hole(s, 1.4, 0.3, 1.14));
  return [
    ...rock(r, PLINTH, cellar, r.s0), ...slots.flatMap((s) => [...sash(F, s, 0.32, 1.34, 0.8, 3, 2), ...sash(F, s, 3, 0.86, 1.85, 2, 4), bar(F, s - 0.55, s + 0.55, 2.83, 2.98, 0.24, TRIM)]), ...channelled(r, PLINTH + 0.16, 4.96, holes), ...string(r, 4.96, 5.5),
    ...piers.flatMap((s) => [bar(F, s - 0.38, s + 0.38, 5.5, 10.4, 0.17, PILASTER), ...nearOnly([bar(F, s - 0.52, s + 0.52, 5.5, 5.72, 0.3, PILASTER), bar(F, s - 0.46, s + 0.46, 5.72, 5.86, 0.24, PILASTER), bar(F, s - 0.44, s + 0.44, 9.98, 10.1, 0.23, PILASTER), bar(F, s - 0.52, s + 0.52, 10.2, 10.4, 0.32, PILASTER)])]),
    ...lights.flatMap((s) => [...sash(F, s, 9.02, 0.86, 0.66, 3, 2), ...surround(F, s, 9.02, 0.86, 0.66, 0.2, PILASTER, true)]), ...lowCornice(r), ...coping(r, -0.45, NE_TOP),
    ...(q.lo ? quoins(F, r.s0 - 0.07, r.s0 + 0.85, 5.5, 10.4) : []), ...(q.hi ? quoins(F, r.s1 - 0.85, r.s1 + 0.07, 5.5, 10.4) : []),
  ];
};
const northWing = (): RoofPart[] => [
  ...blind(run(NE_E, NE.b0, NE.b1, true, false), [-25.45, -27.6, -29.75, -31.9], [-24.4, -26.5, -28.7, -30.85, -33.1], [-26.1, -28.4, -30.7], { lo: true }),
  ...blind(run(NE_N, NE.a0, NE.a1, true, true), [13.3, 15.95, 18.65, 21.3], [12.2, 14.65, 17.3, 19.95, 22.6], [], { lo: true, hi: true }),
  ...blind(run(NE_W, NE.b0, NORTH.b, true, false), [], [], [], { lo: true }),
  ...porch(PORCHES.corner, { rusticated: [run(fleming.alongA(PORCHES.corner.b0, PORCHES.corner.a0, PORCHES.corner.a1, -35), PORCHES.corner.a0, PORCHES.corner.a1, true, true), run(fleming.alongB(PORCHES.corner.a0, PORCHES.corner.b0, NE.b0, 22), PORCHES.corner.b0, NE.b0, true, false)] }),
];

const twoStorey = (r: Run, at: readonly number[], skip: number | null, w = 1.36, q: { lo?: boolean; hi?: boolean } = {}): RoofPart[] => {
  const { F } = r;
  return [
    ...rock(r, PLINTH, at.map((s) => hole(s, w - 0.1, 0.3, 1.2)), r.s1), ...channelled(r, PLINTH + 0.16, 4.86, at.map((s) => hole(s, w + 0.06, 2.55, 4.66))), ...string(r, 4.86, 5.4),
    ...at.flatMap((s) => [...sash(F, s, 0.32, w - 0.16, 0.86, 3, 2), ...sash(F, s, 2.6, w, 2, 3, 4), bar(F, s - w / 2 - 0.12, s + w / 2 + 0.12, 2.42, 2.58, 0.24, TRIM), ...(s === skip ? [] : [...sash(F, s, 6.55, w, 2.3, 3, 4), ...surround(F, s, 6.55, w, 2.3, 0.24)])]),
    ...lowCornice(r, 1), ...coping(r, -0.45, SE_TOP), ...(q.lo ? quoins(F, r.s0 - 0.07, r.s0 + 0.85, 5.4, 9.4) : []), ...(q.hi ? quoins(F, r.s1 - 0.85, r.s1 + 0.07, 5.4, 9.4) : []),
  ];
};
const venetian = (F: Face, s: number): RoofPart[] => {
  const spring = 8.15, w = 1.5;
  return [
    bar(F, s - 1.75, s + 1.75, 6.05, 6.35, 0.24, TRIM), bar(F, s - 1.75, s + 1.75, 8.1, 8.4, 0.14, TRIM), F.solid(archOutline(s, 6.35, w + 0.5, spring, w / 2 + 0.25, 6), -0.05, 0.1, TRIM),
    { ...F.solid(archOutline(s, 6.38, w, spring, w / 2, 6), -0.05, 0.16, SASH), glass: GLASS, bands: [{ from: F.at3(s, 0.16, 6.46), to: F.at3(s, 0.16, spring + w / 2), width: w - 0.14 }] }, ...[-1, 1].flatMap((k) => sash(F, s + k * 1.33, 6.38, 0.52, 1.72, 1, 3)),
    ...[-1, 1].flatMap((k) => [0.93, 1.72].map((d) => bar(F, s + k * d - 0.1, s + k * d + 0.1, 6.35, 8.12, 0.3, TRIM))), ...nearOnly([...ringStones(F, s, w, spring, TRIM, { deep: 0.22, out: 0.24, k: 7 }), F.solid([[s - 0.12, 8.86], [s + 0.12, 8.86], [s + 0.2, 9.35], [s - 0.2, 9.35]], 0, 0.36, TRIM)]), ...muntins(F, s, 6.44, w - 0.14, 1.7, 3, [0.25, 0.5, 0.75], 0.22),
    F.solid(archOutline(s, 9.35, 3.9, 9.5, 1.25, 8), -0.1, 0.55, WHITE), ...ringStones(F, s, 3.9, 9.5, COPING, { deep: 0.2, rise: 1.25, out: 0.78, k: 8 }), bar(F, s - 2.1, s + 2.1, 9.3, 9.5, 0.7, WHITE), F.solid(archOutline(s, 9.55, 3.2, 9.6, 0.85, 8), 0.5, 0.58, PILASTER),
  ];
};
const southWing = (): RoofPart[] => [
  ...twoStorey(run(SE_E, SE.b0, SE.b1, false, true), [25.5, 30, 34.5], 30, 1.4, { hi: true }), ...venetian(SE_E, 30), ...twoStorey(run(SE_S, SE.a0, SE.a1, true, true), [13.9, 17.9, 21.9], null, 1.4, { lo: true, hi: true }),
  ...twoStorey(run(SE_W, SOUTH.b, SE.b1, false, true), [33.35, 35.35], null, 1, { hi: true }), ...porch(PORCHES.north), ...porch(PORCHES.south),
];

const roofs = (): RoofPart[] => {
  const R = ATTIC, seams = (a0: number, b0: number, a1: number, b1: number, y: number, n: number): RoofPart[] => nearOnly(range(n).map((i) => { const a = a0 + ((i + 0.5) * (a1 - a0)) / n; return slab(a - 0.04, b0, a + 0.04, b1, y, y + 0.05, '#8f918c'); }));
  const unit = (a: number, b: number, w: number, d: number, h: number, colour = PLANT, y = R): RoofPart => slab(a - w / 2, b - d / 2, a + w / 2, b + d / 2, y, y + h, colour);
  return [
    slab(-22.6, -30.2, 10.6, -22.8, R, R + 0.06, '#aeb0ab'), ...seams(-22.6, -30.2, 10.6, -22.8, R + 0.05, 30), slab(-18.15, -15.15, -0.45, 13.75, 23.9, 24.1, '#a8aaa6'), ...seams(-18, -15, -0.6, 13.6, 24.08, 24), slab(-18.75, 14.95, -2.45, 25.95, 23.5, 23.7, '#e2e3df'), slab(-34.65, 20.85, -24.05, 28.95, 23.5, 23.7, '#e2e3df'),
    ...[[-13, -7], [-7, -2], [-12, 6], [-4, 9]].map(([a, b]) => unit(a!, b!, 1.2, 1.2, 0.35, '#8a8d8b', 24.1)),
    loft([[15.4, -14], [19, -14], [19, 21], [15.4, 21]].map(([a, b]) => ab(a!, b!)), R, [[16, -13.6], [18.4, -13.6], [18.4, 20.6], [16, 20.6]].map(([a, b]) => ab(a!, b!)), R + 0.95, '#8b9690'),
    ...[[9.5, 5], [9.5, 11]].flatMap(([a, b]) => [unit(a!, b!, 2.4, 5, 1.7), ...range(4).map((i) => slab(a! - 0.75, b! - 2.1 + i * 1.15, a! + 0.75, b! - 1.3 + i * 1.15, R + 1.7, R + 1.82, '#3b3f41'))]), ...range(6).map((i) => unit(4.3 + (i % 2) * 2.2, 3.5 + Math.floor(i / 2) * 2.1, 1.7, 1.5, 1.1, '#9db7d3')),
    slab(2.2, -18.5, 2.9, 14, R + 0.5, R + 1.1, PLANT), slab(12.3, -18.6, 13, 16, R + 0.5, R + 1.1, PLANT), slab(2.2, -18.6, 13, -17.9, R + 0.5, R + 1.1, PLANT), ...[[6, -14], [8.8, -13], [6.2, -9], [9, -7.5], [5, -4]].map(([a, b], i) => unit(a!, b!, 1.6, 1.3, 1 + 0.2 * (i % 3), i % 2 ? PLANT : '#8d9294')),
    ...[[24, -4.5], [25.8, -4.3], [24, 1.5], [26, 3], [27.6, 1.8], [25, 5.4]].map(([a, b], i) => unit(a!, b!, 1.5, 1.3, 1 + 0.15 * (i % 2), i % 2 ? '#d3d4cf' : PLANT)), slab(0, 23.4, 7.4, 29, R + 2.4, R + 2.6, STEEL), ...[[0.4, 23.8], [7, 23.8], [0.4, 28.6], [7, 28.6]].map(([a, b]) => slab(a! - 0.1, b! - 0.1, a! + 0.1, b! + 0.1, R, R + 2.4, STEEL)), unit(2.2, 26, 2.6, 2.6, 1.9, PLANT, R + 2.6), unit(5.4, 26, 2.2, 2.8, 1.5, '#cfd0cb', R + 2.6),
    ...nearOnly([slab(-23, -24.4, 11.5, -24.1, R + 1.1, R + 1.4, '#9b5d4b'), slab(-23, -24, 11.5, -23.7, R + 1.1, R + 1.4, '#c8c9c4'), ...range(8).map((i) => slab(-22 + i * 4.6, -24.4, -21.9 + i * 4.6, -23.7, R, R + 1.1, STEEL))]),
    slab(-41.5, -11.6, -20, 9.6, R, R + 0.08, '#b7b1a5'), ...range(7).map((i) => slab(-38.6 + i * 1.5, -8.2, -37.7 + i * 1.5, 0.4, R + 0.08, R + 0.5, '#5b4a37')), ...range(4).map((i) => slab(-38 + i * 0.4, 2.6 + i * 1.5, -27.4, 3.3 + i * 1.5, R + 0.08, R + 0.5, '#5b4a37')),
    ...nearOnly(range(7).flatMap((i) => range(6).map((k) => slab(-38.5 + i * 1.5, -7.9 + k * 1.4, -37.8 + i * 1.5, -6.9 + k * 1.4, R + 0.5, R + 0.62 + 0.2 * chance(i * 9 + k), i % 2 ? '#59683a' : '#6b7340')))),
    ...[[14, -33, NE_TOP], [20, -25, NE_TOP], [15, 27, SE_TOP], [21, 33, SE_TOP]].map(([a, b, y]) => unit(a!, b!, 0.9, 0.9, 0.5, STEEL, y!)), ...[[-22, 18], [-22, 24], [-38, 24], [-38, 19], [-39, 14]].map(([a, b], i) => unit(a!, b!, 1.8, 1.4, 1.1 + 0.2 * (i % 2))), slab(-40.8, 12, -24, 12.6, R + 0.4, R + 1, PLANT),
  ];
};

const door = (a: number, b: number, width: number, height: number): { wall: LocalXZ; width: number; height: number; shape: 'rect' } => ({ wall: ab(a, b), width, height, shape: 'rect' });

export default {
  osm: 'w13403180',
  name: 'Sandford Fleming Building',
  style: 'blank', wall: BRICK, roof: ROOFING, trim: WHITE, glass: GLASS,
  surface: 'brick', mortar: MORTAR,
  wallColours: [
    { parts: [ab(-9, 0)], colour: '#b4b6b1', minLength: 0.1 }, { parts: [ab(-10, 20), ab(-29, 25)], colour: '#d9dad5', minLength: 0.1 },
  ],
  doors: [
    ...[PORCHES.corner, PORCHES.north, PORCHES.south].map((p) => door(p.a1, (p.b0 + p.b1) / 2, 1.6, 2.2)), ...[0, -30, 30].map((q) => door(...bow(q, ROTUNDA.r), 1.7, 2.7)),
    door(bays(7)[0]!, NORTH.b, 2.6, 2.2), door(bays(7)[6]!, NORTH.b, 2.6, 2.2), door(bays(11)[0]!, SOUTH.b, 2.6, 2.6),
  ],
  roofParts: [...north(), ...south(), ...half(-1), ...half(1), ...returns(), ...rotunda(), ...northWing(), ...southWing(), ...roofs()],
} satisfies BuildingProfile;
