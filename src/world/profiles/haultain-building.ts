import type { CrystalPoint } from '../appearance/parts/crystal.ts';
import type { BuildingProfile, LocalXZ, RoofPart } from '../appearance/profile.ts';
import { A, ab, B, BAY, CHIMNEYS, DECK, levelEnd, levelTop, PARAPET, PORTAL, RIM, SOUTH_FLIGHT, TOWER, wall, WEST_DOOR, WEST_FLIGHT, type AB, type Flight } from './kit/haultain-plan.ts';
import { nearOnly } from './kit/near-only.ts';
import { archOutline, circle, loft, ringStones, squareWindow, type Face } from './kit/stonework.ts';

const BRICK = '#7c5349';
const ROSE = '#875f54', PINK = '#8c6559', INFILL = '#8a6358', QUOIN = '#764f46', SHADOW = '#4a302b', MORTAR = '#856a61';
const ROCK = '#4d413d', ROCKS = ['#51443f', '#5c4c46', '#4b3f3c', '#67534b'], SILL = '#6d504a';
const COPPER = '#8db3a2', DARK = '#2a322f', BROWN = '#4a3a35', LEAD = '#a9b3ae';
const FRAME = '#e2dfd5', GLASS = '#46525a', LOUVRE = '#d8d4c6', BLUE = '#1d4c8c', WOOD = '#7a5a40';
const ROOF = '#696c69', PLANT = '#dcdedb', DUCT = '#c3c8ca', STEEL = '#8e9598', BLACK = '#2c2f30', CONCRETE = '#9a958c', YELLOW = '#e0b020';

type Pt = readonly [s: number, y: number];
const range = (n: number): number[] => Array.from({ length: n }, (_, i) => i);
const box = (s: number, w: number, y0: number, y1: number): Pt[] => [[s - w / 2, y0], [s + w / 2, y0], [s + w / 2, y1], [s - w / 2, y1]];
const bar = (F: Face, s0: number, s1: number, y0: number, y1: number, out: number, colour: string, from = -0.1): RoofPart => F.solid([[s0, y0], [s1, y0], [s1, y1], [s0, y1]], from, out, colour);
const slab = (a0: number, b0: number, a1: number, b1: number, y0: number, y1: number, colour: string): RoofPart =>
  ({ type: 'block', outline: [ab(a0, b0), ab(a1, b0), ab(a1, b1), ab(a0, b1)], y: y0, height: y1 - y0, colour });
const lines = (F: Face, s0: number, s1: number, y0: number, y1: number, t: number, dir: 'courses' | 'ribs', pitch: number, width: number, colour: string, start = 0): RoofPart =>
  ({ type: 'scoreLines', faces: [[F.at3(s0, t, y0), F.at3(s1, t, y0), F.at3(s1, t, y1), F.at3(s0, t, y1)]], dir, pitch, width, colour, start, out: 0.012 });
const uprights = (F: Face, s: number, w: number, y0: number, y1: number, t: number, cols: number): RoofPart =>
  ({ type: 'scoreLines', faces: range(cols - 1).map((i) => { const u = s - w / 2 + ((i + 1) * w) / cols; return [F.at3(u - 0.1, t, y0), F.at3(u + 0.1, t, y0), F.at3(u + 0.1, t, y1), F.at3(u - 0.1, t, y1)]; }), dir: 'ribs', pitch: 1, width: 0.04, colour: FRAME, out: 0.012 });
const pipe = (p: CrystalPoint, q: CrystalPoint, r: number, colour: string, n = 8): RoofPart => {
  const d = [q[0] - p[0], q[1] - p[1], q[2] - p[2]] as const, l = Math.hypot(...d), [x, y, z] = [d[0] / l, d[1] / l, d[2] / l];
  const h = Math.hypot(x, z), u = h > 0.01 ? [z / h, 0, -x / h] as const : [1, 0, 0] as const, v = [y * u[2] - z * u[1], z * u[0] - x * u[2], x * u[1] - y * u[0]] as const;
  return { type: 'crystal', colour, corners: [p, q].flatMap((c) => range(n).map((i): CrystalPoint => { const t = (2 * Math.PI * (i + 0.5)) / n, k = r * Math.cos(t), m = r * Math.sin(t); return [c[0] + k * u[0] + m * v[0], c[1] + k * u[1] + m * v[1], c[2] + k * u[2] + m * v[2]]; })) };
};
const run = (points: readonly CrystalPoint[], r: number, colour: string, n = 8): RoofPart[] => points.slice(1).map((q, i) => pipe(points[i]!, q, r, colour, n));

const SOUTH = wall([-A, B], [A, B], [0, 0]), WEST = wall([-A, -B], [-A, B], [0, 0]), EAST = wall([A, B], [A, -B], [0, 0]), NORTH = wall([A, -B], [-A, -B], [0, 0]);
const FRONT = wall([-BAY.a, BAY.b], [BAY.a, BAY.b], [0, 0]);
const west = (n: number): number => WEST.length - n;
const bay = (s: number): number => s - (A - BAY.a);

interface Row { sill: number; h: number }
const TOP: Row = { sill: 14.95, h: 2.57 }, MIDDLE: Row = { sill: 10.38, h: 2.62 }, LOWER: Row = { sill: 4.75, h: 2.65 }, WIDE = 1.27;
const sash = (F: Face, s: number, y: number, w: number, h: number, cols = 3, rows = 4, out = 0.05): RoofPart[] => [
  squareWindow(F, s, y, w, h, 1, 1, FRAME, GLASS, { out, bar: 0.1 }),
  uprights(F, s, w - 0.18, y + 0.05, y + h - 0.05, out + 0.055, cols), lines(F, s - w / 2 + 0.05, s + w / 2 - 0.05, y + 0.05, y + h - 0.05, out + 0.055, 'courses', h / rows, 0.04, FRAME, y % (h / rows)),
  ...nearOnly([...(rows > 2 ? [F.solid(box(s, w - 0.04, y + h / 2 - 0.045, y + h / 2 + 0.045), out, out + 0.1, FRAME)] : []), ...[-1, 1].map((k) => F.solid(box(s + k * (w / 2 - 0.045), 0.09, y, y + h), 0, out + 0.1, FRAME)), F.solid(box(s, w, y + h - 0.09, y + h), 0, out + 0.1, FRAME)]),
];
const flatArch = (F: Face, s: number, y: number, w: number, high = 0.56): RoofPart[] => {
  const foot = w / 2 + 0.05, head = w / 2 + 0.32, cuts = [-1, -0.56, -0.17, 0.17, 0.56, 1];
  return nearOnly(range(5).map((i) => {
    const [u, v] = [cuts[i]!, cuts[i + 1]!], key = i === 2, g = 0.012, top = y + high + (key ? 0.1 : i % 4 ? -0.05 : 0.03);
    return F.solid([[s + u * foot + g, y - (key ? 0.05 : 0)], [s + v * foot - g, y - (key ? 0.05 : 0)], [s + v * head - g, top], [s + u * head + g, top]], -0.05, key ? 0.13 : i % 4 ? 0.045 : 0.07, key ? PINK : ROSE);
  }));
};
const sill = (F: Face, s: number, y: number, w: number): RoofPart[] => nearOnly([F.solid(box(s, w + 0.34, y - 0.17, y), -0.05, 0.13, SILL)]);
const floor = (F: Face, at: readonly number[], row: Row, o: { w?: number; plain?: boolean } = {}): RoofPart[] => at.flatMap((s) => {
  const { w = WIDE, plain = false } = o;
  return [...sash(F, s, row.sill, w, row.h), ...(plain ? [] : [...flatArch(F, s, row.sill + row.h, w), ...sill(F, s, row.sill, w)])];
});
const cellar = (F: Face, s: number, w: number, glazed: boolean, y = 1.9, h = 1.18): RoofPart[] => [
  ...(glazed ? sash(F, s, y, w, h, 3, 2) : [...nearOnly([bar(F, s - w / 2, s + w / 2, y, y + h, 0.05, '#8c8a80'), ...range(7).map((i): RoofPart => ({ type: 'crystal', colour: LOUVRE, corners: [-1, 1].flatMap((k): CrystalPoint[] => [F.at3(s + k * (w / 2 - 0.05), 0.04, y + 0.17 + (i * (h - 0.1)) / 7), F.at3(s + k * (w / 2 - 0.05), 0.15, y + 0.05 + (i * (h - 0.1)) / 7), F.at3(s + k * (w / 2 - 0.05), 0.15, y + 0.09 + (i * (h - 0.1)) / 7)]) }))])]),
  ...sill(F, s, y, w - 0.1),
];
const cooler = (F: Face, s: number, y: number, w = 0.62, h = 0.42): RoofPart[] => nearOnly([F.solid(box(s, w, y, y + h), 0.05, 0.5, '#d9d8d0')]).concat(lines(F, s - w / 2 + 0.05, s + w / 2 - 0.05, y + 0.05, y + h - 0.05, 0.5, 'courses', 0.07, 0.025, '#77786f'));

const rock = (F: Face, s0: number, s1: number, y0: number, y1: number, o: { out?: number; size?: number; seed?: number } = {}): RoofPart[] => {
  const { out = 0.13, size = 0.95, seed = 0 } = o, n = Math.max(1, Math.round((s1 - s0) / size)), wild = (i: number) => (((i + seed) * 7919) % 13) / 13;
  const cuts = range(n + 1).map((i) => s0 + ((s1 - s0) * (i + (i && i < n ? (wild(i) - 0.5) * 0.5 : 0))) / n);
  return [bar(F, s0, s1, y0, y1, 0.05, ROCK, -0.05), ...nearOnly(range(n).map((i) => {
    const a = cuts[i]! + 0.012, b = cuts[i + 1]! - 0.012, h = y1 - y0, t = (k: number) => out * (0.7 + 0.5 * wild(i + k)), e = (k: number) => 0.03 + 0.06 * wild(i + k);
    return { type: 'crystal' as const, colour: ROCKS[(i * 3 + seed) % 4]!, corners: [F.at3(a, 0.03, y0), F.at3(b, 0.03, y0), F.at3(a, 0.03, y1), F.at3(b, 0.03, y1), F.at3(a, 0.07, y1), F.at3(b, 0.07, y1), F.at3(a + e(1), t(3), y0 + h * 0.3), F.at3(a + e(4), t(5) * 0.7, y0 + 0.05), F.at3(b - e(2), t(4) * 0.8, y0 + 0.04), F.at3((a + b) / 2, t(8) * 1.1, y0 + h * (0.35 + 0.3 * wild(i + 2))), F.at3(a + e(6), t(6) * 0.85, y1 - 0.05), F.at3(b - e(7), t(7), y1 - 0.07)] };
  }))];
};
const strip = (F: Face, s0: number, s1: number, y0: number, y1: number): RoofPart[] => {
  const n = Math.round((y1 - y0) / 0.47), p = (y1 - y0) / n;
  return [...nearOnly(range(n).flatMap((i) => [bar(F, s0, s1, y0 + i * p + 0.085, y0 + (i + 1) * p, 0.075, QUOIN, -0.05), bar(F, s0, s1, y0 + i * p, y0 + i * p + 0.085, 0.012, SHADOW, -0.05)])),
    { type: 'scoreLines', faces: range(n).map((i) => { const [u, v] = [y0 + i * p + 0.1, y0 + (i + 1) * p - 0.01]; return [F.at3(s0, 0.075, u), F.at3(s1, 0.075, u), F.at3(s1, 0.075, v), F.at3(s0, 0.075, v)]; }), dir: 'courses', pitch: 0.075, width: 0.012, colour: MORTAR, out: 0.006 }];
};
type Layer = readonly [y0: number, y1: number, out: number, colour: string, near?: boolean];
const mould = (F: Face, layers: readonly Layer[], s0 = 0, s1 = F.length, ends = true): RoofPart[] =>
  layers.flatMap(([y0, y1, out, colour, near]) => { const e = ends ? out : 0, p = bar(F, s0 - e, s1 + e, y0, y1, out, colour); return near ? nearOnly([p]) : [p]; });
const STRING: Layer[] = [[14.69, 14.95, 0.08, SILL]], HEAD: Layer[] = [[17.7, 17.88, 0.05, ROSE, true], [17.88, 18.02, 0.09, ROSE, true]];
const CORNICE: Layer[] = [[18.2, 18.32, 0.14, DARK, true], [18.52, 18.64, 0.46, DARK], [18.64, 18.74, 0.62, DARK], [18.74, 18.85, 0.75, COPPER]];
const cornice = (F: Face, s0 = 0, s1 = F.length): RoofPart[] => {
  const n = Math.round((s1 - s0) / 0.46);
  return [...mould(F, HEAD, s0, s1, false), ...mould(F, CORNICE, s0, s1), ...mould(F, [[18.32, 18.52, 0.1, DARK]], s0, s1), ...nearOnly(range(n).map((i) => F.solid(box(s0 + ((i + 0.5) * (s1 - s0)) / n, 0.24, 18.33, 18.52), 0.05, 0.34, DARK)))];
};

const roundel = (F: Face, s: number, y: number, r: number, glazed: boolean, frame: string): RoofPart[] => {
  const ring = (q: number): Pt[] => range(14).map((i): Pt => { const t = (2 * Math.PI * (i + 0.5)) / 14; return [s + q * Math.cos(t), y + q * Math.sin(t)]; });
  const stones = nearOnly(range(14).map((i) => { const [p, q] = [ring(r), ring(r + 0.1)], j = (i + 1) % 14; return F.solid([p[i]!, p[j]!, q[j]!, q[i]!], -0.05, 0.13, frame); }));
  if (!glazed) return [...stones, ...nearOnly([F.solid(ring(r), -0.05, 0.05, '#a39c84'), F.solid(box(s, r * 1.3, y - r * 0.65, y + r * 0.65), 0, 0.09, '#8a846f')]), lines(F, s - r * 0.62, s + r * 0.62, y - r * 0.62, y + r * 0.62, 0.1, 'courses', 0.13, 0.05, frame)];
  return [{ ...F.solid(ring(r), -0.05, 0.05, frame), glass: GLASS, bands: [{ from: F.at3(s, 0.05, y - r * 0.93), to: F.at3(s, 0.05, y + r * 0.93), width: r * 1.86 }] }, ...stones,
    ...nearOnly([...[-1, 1].map((k) => F.solid(box(s + k * r * 0.31, 0.045, y - r * 0.92, y + r * 0.92), 0.05, 0.12, frame)), F.solid(box(s, r * 1.94, y - 0.025, y + 0.025), 0.05, 0.12, frame)])];
};
const stairBay = (): RoofPart[] => {
  const F = FRONT, L = F.length, s = bay, blank = s(14.23), arch = s(11.62);
  return [
    ...([[0, 0.76], [L - 0.76, L]] as const).flatMap(([p, q]) => [...strip(F, p, q, 3.85, 14.65), ...strip(F, p, q, 14.99, 17.7), ...strip(F, p, q, 19.0, 21.4)]),
    ...mould(F, [[14.69, 14.99, 0.12, SILL]], 0, 0.8, false), ...mould(F, [[14.69, 14.99, 0.12, SILL]], L - 0.8, L, false), ...cornice(F),
    ...mould(F, [[14.78, 14.99, 0.05, PINK, true]], 0.8, arch - 0.64, false), ...mould(F, [[14.78, 14.99, 0.05, PINK, true]], arch + 0.64, blank - 0.69, false), ...mould(F, [[14.78, 14.99, 0.05, PINK, true]], blank + 0.69, L - 0.8, false),
    { ...F.solid(archOutline(arch, 12.33, 1.28, 15.0), -0.05, 0.05, FRAME), glass: GLASS, bands: [{ from: F.at3(arch, 0.05, 12.42), to: F.at3(arch, 0.05, 15.58), width: 1.1 }] },
    ...ringStones(F, arch, 1.1, 15.0, FRAME, { deep: 0.09, out: 0.15 }).flatMap((p) => nearOnly([p])), uprights(F, arch, 1.1, 12.4, 15.45, 0.105, 3), lines(F, arch - 0.55, arch + 0.55, 12.4, 15.2, 0.105, 'courses', 0.5, 0.04, FRAME, 0.33),
    ...nearOnly([...ringStones(F, arch, 1.28, 15.0, PINK, { deep: 0.4, out: 0.08, k: 7 }), ...ringStones(F, blank, 1.38, 15.0, PINK, { deep: 0.4, out: 0.08, k: 7 }), ...[arch, blank].map((c) => F.solid([[c - 0.1, 15.62], [c + 0.1, 15.62], [c + 0.15, 16.2], [c - 0.15, 16.2]], -0.05, 0.14, PINK)),
      F.solid(archOutline(blank, 12.35, 1.38, 15.0), -0.05, 0.02, INFILL), ...[-1, 1].map((k) => F.solid(box(arch + k * 0.595, 0.09, 12.33, 15), 0, 0.15, FRAME)), F.solid(box(arch, 1.24, 13.72, 13.81), 0.05, 0.15, FRAME)]),
    lines(F, blank - 0.66, blank + 0.66, 12.4, 15.0, 0.02, 'courses', 0.075, 0.014, '#b08a7e'), ...sill(F, arch, 12.33, 1.28), ...sill(F, blank, 12.35, 1.38),
    ...nearOnly([bar(F, s(13.54), s(14.76), 16.3, 17.48, 0.04, '#34302f')]), lines(F, s(13.58), s(14.72), 16.32, 17.46, 0.04, 'courses', 0.13, 0.07, '#7b6e69'),
    ...sash(F, s(11.67), 10.0, 1.29, 0.76, 3, 1), ...flatArch(F, s(11.67), 10.76, 1.29), ...sill(F, s(11.67), 10.0, 1.29), ...flatArch(F, s(14.2), 10.76, 1.29), ...nearOnly([bar(F, s(13.56), s(14.84), 9.95, 10.75, 0.015, INFILL, -0.05)]),
    ...sash(F, s(11.75), 3.87, 1.32, 2.02), ...sill(F, s(11.75), 3.87, 1.32),
    ...roundel(F, s(11.72), 1.45, 0.6, true, FRAME), ...nearOnly([...range(12).map((i) => { const p = (r: number, k: number): Pt => [s(11.72) + r * Math.cos(k * Math.PI / 6), 1.45 + r * Math.sin(k * Math.PI / 6)]; return F.solid([p(0.7, i), p(0.7, i + 1), p(0.95, i + 1), p(0.95, i)], -0.05, 0.045, ROSE); }), F.solid([[s(11.6), 2.05], [s(11.84), 2.05], [s(11.9), 2.62], [s(11.54), 2.62]], -0.05, 0.12, PINK)]),
    ...rock(F, 0, L, 3.1, 3.6, { seed: 4 }), ...rock(F, 0, s(13.2), 0, 0.42, { seed: 2, out: 0.1 }),
    ...leaves(F, s(14.5), 2.0, 0.03, 2.75), ...nearOnly([bar(F, s(13.36), s(15.64), 2.75, 2.95, 0.12, ROCK, -0.05), F.solid(box(s(14.5), 0.24, 5.5, 5.75), -0.05, 0.22, '#d9d4c2')]),
    ...roundel(F, s(11.53), 20.35, 0.6, true, FRAME), ...roundel(F, s(14.07), 20.35, 0.6, false, LOUVRE),
  ];
};
function leaves(F: Face, s: number, w: number, y0: number, y1: number): RoofPart[] {
  const q = w / 4, panel = (k: number, u: number, v: number): RoofPart => F.solid(box(s + k * q, 2 * q - 0.3, u, v), 0.04, 0.085, '#2a5b9d');
  return [bar(F, s - w / 2, s + w / 2, y0, y1, 0.05, BLUE), ...nearOnly([bar(F, s - w / 2, s + w / 2, y1 - 0.1, y1, 0.11, BLUE), ...[-1, 1].flatMap((k) => [F.solid(box(s + k * (w / 2 - 0.05), 0.1, y0, y1), 0, 0.11, BLUE), panel(k, y0 + 0.2, y0 + 0.95), panel(k, y0 + 1.1, y1 - 0.25), F.solid(box(s + k * 0.09, 0.03, y0 + 0.98, y0 + 1.12), 0.05, 0.11, '#c9c8c0')]), F.solid(box(s, 0.02, y0, y1 - 0.1), 0.05, 0.055, '#123463')])];
}
const steps = (F: Face, s: number, f: Flight, colour: string): RoofPart[] => f.half.map((h, i) => bar(F, s - h, s + h, -0.1, levelTop(f, i), levelEnd(f, i), colour, i ? levelEnd(f, i - 1) - 0.06 : -0.05));
const porch = (): RoofPart[] => {
  const F = SOUTH, s = A + PORTAL.a, w = PORTAL.w, t = PORTAL.out, side = 1.55;
  return [
    ...[-1, 1].map((k) => F.solid(box(s + k * (w / 2 + side) / 2, side - w / 2, 0, 4.12), -0.05, t, PINK)), bar(F, s - side, s + side, 4.05, 4.75, t, PINK, -0.05),
    bar(F, s - side - 0.1, s + side + 0.1, 4.75, 4.92, t + 0.12, BROWN, -0.05), bar(F, s - side - 0.16, s + side + 0.16, 4.92, 5.0, t + 0.2, LEAD, -0.05),
    ...nearOnly([...range(14).map((i) => F.solid(box(s - side + 0.12 + (i * (2 * side - 0.24)) / 13, 0.11, 4.14, 4.26), t - 0.05, t + 0.07, PINK)), bar(F, s - side - 0.03, s + side + 0.03, 4.26, 4.34, t + 0.09, ROSE, -0.05),
      ...[-1, 1].flatMap((k) => [F.solid(box(s + k * (w / 2 + side) / 2, side - w / 2 + 0.08, 0, 0.55), -0.05, t + 0.06, ROCK), F.solid(box(s + k * (w / 2 + side) / 2, side - w / 2 + 0.06, 3.7, 3.82), -0.05, t + 0.05, ROSE)])]),
    squareWindow(F, s, SOUTH_FLIGHT.landing, w - 0.1, 2.35, 2, 1, WOOD, GLASS, { out: 0.06, bar: 0.17 }), squareWindow(F, s, 3.42, w - 0.1, 0.6, 1, 1, WOOD, GLASS, { out: 0.06, bar: 0.1 }), ...nearOnly([bar(F, s - w / 2, s + w / 2, SOUTH_FLIGHT.landing, SOUTH_FLIGHT.landing + 0.62, 0.1, WOOD, 0)]),
    ...steps(F, s, SOUTH_FLIGHT, CONCRETE),
  ];
};
const south = (): RoofPart[] => {
  const F = SOUTH, left = [2.42, 5.1, 7.8], right = [17.75, 20.55, 23.2], end = A - BAY.a, from = A + BAY.a;
  return [
    ...floor(F, [...left, ...right], TOP, { plain: true }), ...floor(F, [...left, ...right], MIDDLE), ...floor(F, [2.67, 7.27, ...right], LOWER),
    ...cooler(F, 17.75, 12.4), ...cooler(F, 7.8, 10.42), ...cooler(F, 2.42, 10.42),
    ...mould(F, STRING, -0.08, end, false), ...mould(F, STRING, from, F.length + 0.08, false), ...cornice(F),
    ...rock(F, 0, end, 3.1, 3.6, { seed: 1 }), ...rock(F, 0, end, 0, 0.5, { seed: 7 }), ...corner(F, 0, 1), ...rock(F, A + PORTAL.a + 1.6, F.length, 0, 0.5, { seed: 9 }),
    ...mould(F, [[4.45, 4.72, 0.07, PINK]], A + PORTAL.a + 1.72, F.length + 0.07, false),
    ...cellar(F, 2.8, 1.3, true), ...cellar(F, 7.5, 1.2, false), ...[21.15, 23.25].flatMap((s) => [...sash(F, s, 2.1, 1.0, 2.2, 2, 4), ...sill(F, s, 2.1, 1.0)]),
    ...nearOnly([F.solid(box(1.15, 0.3, 5.55, 5.85), -0.05, 0.3, '#3a3634'), F.solid(box(5.25, 0.22, 1.2, 1.75), -0.05, 0.18, '#35383a'), ...[2.0, 2.65].flatMap((s) => [F.solid(box(s, 0.5, 0.72, 1.02), -0.05, 0.04, '#8b8d88'), ...[-0.12, 0.12].map((d) => F.solid(box(s + d, 0.13, 0.8, 0.93), 0, 0.14, '#4d5a50'))])]),
    ...nearOnly([bar(F, 0, end, -0.05, 0.16, 0.34, CONCRETE)]),
  ];
};
function corner(F: Face, end: 0 | 1, flip: 0 | 1): RoofPart[] {
  return range(7).flatMap((i) => {
    const w = (i + flip) % 2 ? 0.86 : 0.55, y0 = 0.5 + i * 0.3714;
    return rock(F, end ? F.length - w : 0, end ? F.length : w, y0 + 0.01, y0 + 0.36, { size: 2, seed: i + 5 * end, out: 0.12 });
  });
}

const pedimented = (s: number, w: number, y0: number, big: boolean): RoofPart[] => {
  const F = WEST, W2 = w / 2, head = 3.2, eaves = 3.74, apex = big ? 4.5 : 4.3, half = W2 + (big ? 0.72 : 0.6), out = big ? 0.72 : 0.6;
  const rake = (k: number, t0: number, t1: number, d: number, e: number, colour: string): RoofPart => F.solid([[s + k * (half + e), eaves], [s, apex + e * 0.4], [s, apex + d + e * 0.4], [s + k * (half + e), eaves + d]], t0, t1, colour);
  return [
    ...leaves(F, s, w, y0, head), bar(F, s - W2 - 0.4, s + W2 + 0.4, head, eaves, 0.2, PINK, -0.05),
    F.solid([[s - half, eaves], [s + half, eaves], [s, apex]], -0.05, out - 0.22, ROCK), ...[-1, 1].map((k) => rake(k, -0.05, out, 0.14, 0.06, '#4c4442')), bar(F, s - half - 0.05, s + half + 0.05, eaves - 0.1, eaves + 0.02, out - 0.04, '#4c4442', -0.05),
    ...nearOnly([
      ...[-1, 1].flatMap((k) => [
        F.solid(box(s + k * (W2 + 0.16), 0.32, y0 - 0.45, head), -0.05, 0.12, ROCK),
        ...range(4).map((i) => F.solid(box(s + k * (W2 + 0.2), 0.46, y0 + 0.05 + i * 0.66, y0 + 0.4 + i * 0.66), -0.05, 0.22, i % 2 ? '#6f574f' : '#624d46')),
        { type: 'crystal' as const, colour: PINK, corners: [-0.13, 0.13].flatMap((d): CrystalPoint[] => { const u = s + k * (W2 + 0.22) + d; return [F.at3(u, 0, 2.95), F.at3(u, 0.14, 2.95), F.at3(u, 0.44, 3.35), F.at3(u, 0.46, eaves - 0.1), F.at3(u, 0, eaves - 0.1)]; }) },
        rake(k, 0, out + 0.06, 0.07, 0.12, '#3d3837'),
      ]),
      bar(F, s - W2 - 0.1, s + W2 + 0.1, head + 0.12, head + 0.2, 0.24, ROSE, 0), bar(F, s - W2 - 0.1, s + W2 + 0.1, head + 0.34, head + 0.4, 0.27, ROSE, 0),
    ]),
  ];
};
const westWall = (): RoofPart[] => {
  const F = WEST, L = F.length, door = west(B - WEST_DOOR.b), stair = west(24.7), pairs = [6.17, 8.0, 10.76, 12.7, 15.35, 17.2, 19.84, 21.7, 27.76, 29.53].map(west), first = west(2.5), W2 = 0.55, c = west(2.65);
  const duct = (n: number, y0: number, r: number, end: AB, colour: string, t = 0.3): RoofPart[] => {
    const s = west(n), q = ab(...end), p: CrystalPoint[] = [F.at3(s, t, y0), F.at3(s, t, 17.75), F.at3(s, 0.8 + r, 18.35), F.at3(s, 0.8 + r, 20.05), F.at3(s, 0.45, 20.35), [q[0], 20.35, q[1]], [q[0], DECK, q[1]]];
    return [...run(p, r, colour, r > 0.15 ? 10 : 7), ...nearOnly(range(Math.floor((17.5 - y0) / 2.4)).map((i) => F.solid(box(s, 2 * r + 0.16, y0 + 1.2 + i * 2.4, y0 + 1.3 + i * 2.4), -0.05, t + r + 0.03, STEEL)))];
  };
  return [
    ...floor(F, [first, ...pairs, stair], TOP, { plain: true }), ...floor(F, [first, ...pairs], MIDDLE), ...floor(F, pairs, LOWER),
    ...([[0.2, 1.02], [4.35, 5.17], [22.72, 23.45], [25.9, 26.62]] as const).flatMap(([n0, n1]) => [...strip(F, west(n1), west(n0), 3.7, 14.65), ...strip(F, west(n1), west(n0), 14.99, 17.7)]),
    ...mould(F, STRING, -0.08, L + 0.08, false), ...cornice(F),
    ...sash(F, stair, 11.95, WIDE, 1.0, 3, 2), ...flatArch(F, stair, 12.95, WIDE), ...sill(F, stair, 11.95, WIDE), ...sash(F, stair, 8.25, WIDE, 2.35), ...flatArch(F, stair, 10.6, WIDE), ...sill(F, stair, 8.25, WIDE), ...sash(F, stair, 4.75, 1.1, 1.8),
    ...sash(F, c, LOWER.sill, 2 * W2, LOWER.h), bar(F, c - 1.18, c + 1.18, 8.16, 8.24, 0.36, SILL, -0.05), bar(F, c - 1.24, c + 1.24, 8.24, 8.33, 0.42, COPPER, -0.05),
    ...nearOnly([
      ...[-1, 1].flatMap((k) => [F.solid(box(c + k * (W2 + 0.17), 0.34, LOWER.sill - 0.1, 7.4), -0.05, 0.1, PINK), ...range(5).map((i) => F.solid(box(c + k * (W2 + 0.25), 0.5, 4.95 + i * 0.52, 5.24 + i * 0.52), -0.05, 0.17, i % 2 ? PINK : ROSE))]),
      F.solid([[c - 0.62, 7.4], [c + 0.62, 7.4], [c + 0.98, 8.0], [c - 0.98, 8.0]], -0.05, 0.1, PINK), F.solid([[c - 0.14, 7.36], [c + 0.14, 7.36], [c + 0.2, 8.06], [c - 0.2, 8.06]], -0.05, 0.2, ROSE), bar(F, c - 1.05, c + 1.05, 8.0, 8.16, 0.16, PINK, -0.05), bar(F, c - 0.9, c + 0.9, 4.5, 4.67, 0.16, SILL, -0.05),
    ]),
    ...rock(F, 0, door - 2.0, 3.1, 3.6, { seed: 3 }), ...rock(F, door + 1.9, L, 3.1, 3.6, { seed: 8 }), ...corner(F, 1, 0),
    ...rock(F, 0, stair - 1.5, 0, 0.42, { seed: 5, out: 0.1 }), ...rock(F, stair + 1.3, door - 1.75, 0, 0.42, { seed: 6, out: 0.1 }), ...rock(F, door + 1.65, L, 0, 0.5, { seed: 2 }),
    ...pedimented(door, 1.75, WEST_FLIGHT.landing, true), ...steps(F, door, WEST_FLIGHT, CONCRETE), ...pedimented(stair, 1.3, 0.12, false), ...nearOnly([bar(F, stair - 0.95, stair + 0.95, -0.05, 0.13, 0.5, CONCRETE)]),
    ...([[6.65, true], [8.1, false], [9.7, false], [11.2, true], [12.7, false], [15.4, true], [17.0, false], [19.9, true], [21.5, true], [27.8, true], [29.5, true]] as const).flatMap(([n, glazed]) => cellar(F, west(n), 1.1, glazed)), ...cooler(F, west(6.4), 1.92, 0.55, 0.5),
    ...cooler(F, west(6.17), 6.9), ...cooler(F, west(10.76), 6.85), ...cooler(F, west(19.84), 6.9), ...cooler(F, west(15.35), 12.35), ...cooler(F, west(21.7), 12.4),
    ...duct(14.0, 3.35, 0.21, [-10.6, 1.9], DUCT), pipe(F.at3(west(14.0), 0.3, 3.42), F.at3(west(11.9), 0.3, 3.42), 0.21, DUCT, 10), ...duct(11.6, 12.9, 0.12, [-11, 4.1], STEEL), ...duct(16.0, 11.9, 0.12, [-11, -0.35], STEEL),
    ...nearOnly([F.solid(box(west(11.7), 0.62, 12.35, 12.95), -0.05, 0.6, DUCT), F.solid(box(west(16.0), 0.62, 11.3, 11.95), -0.05, 0.6, DUCT)]),
    F.solid(box(west(9.45), 1.15, 4.1, 5.15), 0.12, 0.78, '#d6d5cc'), ...nearOnly([F.solid(box(west(9.45), 1.2, 4.0, 4.1), 0, 0.82, STEEL), ...[-0.5, 0.5].map((d): RoofPart => ({ type: 'crystal', colour: STEEL, corners: [-0.03, 0.03].flatMap((e): CrystalPoint[] => [F.at3(west(9.45) + d + e, 0, 3.3), F.at3(west(9.45) + d + e, 0, 3.4), F.at3(west(9.45) + d + e, 0.8, 4.0), F.at3(west(9.45) + d + e, 0.72, 4.0)]) }))]), lines(F, west(9.45) - 0.5, west(9.45) + 0.5, 4.2, 5.05, 0.78, 'courses', 0.09, 0.035, '#83857d'),
    ...nearOnly([F.solid(box(west(1.14), 0.36, 2.05, 2.85), 0, 0.09, '#e4e3dd'), F.solid(box(west(1.14), 0.32, 1.35, 1.95), 0, 0.09, '#dcdbd4'), F.solid(box(west(0.62), 0.5, 1.2, 1.52), 0, 0.17, '#b3292b'), F.solid(box(west(5.1), 0.24, 1.35, 1.95), -0.05, 0.03, '#dcdbd4')]),
    lines(F, west(1.14) - 0.13, west(1.14) + 0.13, 2.12, 2.78, 0.09, 'courses', 0.09, 0.035, '#55585a'), lines(F, west(1.14) - 0.12, west(1.14) + 0.12, 1.4, 1.9, 0.09, 'courses', 0.09, 0.03, '#55585a'),
    ...nearOnly([...run([F.at3(door - 1.0, 0.42, 0.45), F.at3(door - 1.0, 0.42, 1.4), F.at3(door - 1.0, 1.25, 1.0), F.at3(door - 1.0, 1.25, 0)], 0.028, BLUE, 6)]),
    ...[5.6, 6.35, 11.9, 12.6].map((n) => { const p = F.at3(west(n), 0.95, 0); return loft(circle([p[0], p[2]], 0.09, 8), 0, circle([p[0], p[2]], 0.09, 8), 1.1, YELLOW); }),
  ];
};

const eastWall = (): RoofPart[] => {
  const F = EAST, L = F.length, pairs = [6.8, 11.2, 15.6, 20.0, 24.4], at = [2.5, ...pairs.flatMap((s) => [s - 0.92, s + 0.92]), 28.75];
  return [
    ...floor(F, at, TOP, { plain: true }), ...floor(F, at, MIDDLE), ...floor(F, at, LOWER), ...mould(F, STRING, -0.08, L + 0.08, false), ...cornice(F),
    ...rock(F, 0, L, 3.1, 3.6, { seed: 11 }), ...rock(F, 0, L, 0, 0.5, { seed: 12, out: 0.1 }), ...pairs.flatMap((s, i) => [-0.92, 0.92].flatMap((d) => cellar(F, s + d, 1.1, i % 2 === 0))),
    ...[[2.5, 12.4], [7.72, 12.4], [12.12, 12.35], [19.08, 12.4], [12.12, 6.85], [14.68, 6.9], [20.92, 6.9]].flatMap(([s, y]) => cooler(F, s!, y!)),
  ];
};
const northWall = (): RoofPart[] => {
  const F = NORTH, L = F.length, at = [3.05, 5.0, 8.7, 12.8, 16.9, 20.6, 22.55];
  return [
    ...floor(F, at, TOP, { plain: true }), ...floor(F, at, MIDDLE), ...floor(F, at, { sill: 5.95, h: 1.45 }), ...mould(F, STRING, -0.08, L + 0.08, false), ...cornice(F),
    ...[5.0, 12.8, 16.9].flatMap((s) => cooler(F, s, 6.95)),
    ...run([F.at3(9.1, 0.3, 7.7), F.at3(9.2, 0.3, 7.35), F.at3(10.7, 0.3, 7.35), F.at3(10.75, 0.3, 17.75), F.at3(10.75, 1.0, 18.35), F.at3(10.75, 1.0, 20.05), F.at3(10.75, 0.6, 20.3), F.at3(10.75, -3.6, 20.3), F.at3(10.75, -3.9, DECK)], 0.18, DUCT, 9),
    ...range(4).flatMap((i) => run([F.at3(18.1 + i * 0.32, 0.18, 5.6), F.at3(18.1 + i * 0.32, 0.18, 17.8), F.at3(18.1 + i * 0.32, 0.9, 18.3), F.at3(18.1 + i * 0.32, 0.9, 19.95), F.at3(18.1 + i * 0.32, -1.3, 19.95), F.at3(18.1 + i * 0.32, -1.4, DECK)], 0.075, '#a08478', 6)),
    ...nearOnly(range(5).map((i) => bar(F, 17.9, 19.3, 6.6 + i * 2.4, 6.7 + i * 2.4, 0.29, STEEL, -0.05))),
  ];
};

const seen = (ra: number, rb: number): AB => [(ra + 13.35) * 1.045, (rb + 6.65) * 0.99];
const unit = (ra0: number, rb0: number, ra1: number, rb1: number, y0: number, y1: number, colour: string): RoofPart => slab(...seen(ra0, rb0), ...seen(ra1, rb1), y0, y1, colour);
const above = (ra: number, rb: number, y: number): CrystalPoint => { const p = ab(...seen(ra, rb)); return [p[0], y, p[1]]; };
const roofs = (): RoofPart[] => {
  const over = 0.06, cope = (a0: number, b0: number, a1: number, b1: number): RoofPart => slab(a0, b0, a1, b1, PARAPET, PARAPET + 0.14, BROWN);
  const fans = (ra0: number, rb0: number, ra1: number, rb1: number): RoofPart[] => {
    const [a0, b0] = seen(ra0, rb0), [a1, b1] = seen(ra1, rb1);
    return [slab(a0, b0, a1, b1, DECK + 0.35, 19.6, '#c9cecd'), ...nearOnly([slab(a0 + 0.1, b0 + 0.1, a1 - 0.1, b1 - 0.1, DECK, DECK + 0.35, BLACK), ...[0.3, 0.7].flatMap((u) => [0.3, 0.7].map((v) => { const c = ab(a0 + u * (a1 - a0), b0 + v * (b1 - b0)); return loft(circle(c, 0.36, 10), 19.58, circle(c, 0.34, 10), 19.7, BLACK); }))])];
  };
  const T = TOWER.top, a = BAY.a, b = BAY.b, w = TOWER.a, capped = (a0: number, b0: number, a1: number, b1: number): RoofPart => slab(a0, b0, a1, b1, 21.42, T + 0.18, COPPER);
  const rear = wall([w, TOWER.b], [-w, TOWER.b], [0, 12]);
  return [
    cope(-A - over, -B - over, RIM + over - A, B + over), cope(A - RIM - over, -B - over, A + over, B + over), cope(RIM - A, -B - over, A - RIM, RIM + over - B), cope(RIM - A, B - RIM - over, -w - 0.3, B + over), cope(w + 0.3, B - RIM - over, A - RIM, B + over),
    capped(-a - 0.15, TOWER.pier - 0.1, a + 0.15, b + 0.15), capped(-w - 0.12, TOWER.b - 0.12, 0.45 - w, TOWER.pier), capped(w - 0.45, TOWER.b - 0.12, w + 0.12, TOWER.pier), capped(0.4 - w, TOWER.b - 0.12, w - 0.4, TOWER.b + 0.45),
    ...([[-a, TOWER.pier - 0.12, a, b], [-w, TOWER.b, 0.47 - w, TOWER.pier - 0.12], [w - 0.47, TOWER.b, w, TOWER.pier - 0.12], [0.47 - w, TOWER.b, w - 0.47, TOWER.b + 0.47]] as const).map(([a0, b0, a1, b1]) => slab(a0, b0, a1, b1, T + 0.16, T + 0.21, BROWN)),
    bar(rear, 3.6, 4.6, DECK + 0.05, 19.85, 0.06, LOUVRE), ...nearOnly([bar(rear, 1.0, 2.4, 18.6, 19.6, 0.06, '#8d9291'), bar(rear, 3.4, 4.8, DECK, DECK + 0.08, 0.5, CONCRETE)]),
    ...CHIMNEYS.flatMap(({ a0, b0, a1, b1, top, flues }, i) => [
      slab(a0 - 0.09, b0 - 0.09, a1 + 0.09, b1 + 0.09, top, top + 0.16, i ? '#8c6b5f' : CONCRETE), ...(i ? [] : [slab(a0 - 0.08, b0 - 0.08, a1 + 0.08, b1 + 0.08, top - 0.62, top - 0.42, COPPER)]),
      ...nearOnly([...(i ? [slab(a0 - 0.05, b0 - 0.05, a1 + 0.05, b1 + 0.05, top - 0.35, top - 0.2, QUOIN)] : []), ...range(flues).map((k) => { const u = (k + 0.5) / flues, wide = a1 - a0 > b1 - b0, x = wide ? a0 + u * (a1 - a0) : (a0 + a1) / 2, z = wide ? (b0 + b1) / 2 : b0 + u * (b1 - b0); return slab(x - 0.2, z - 0.2, x + 0.2, z + 0.2, top + 0.1, top + 0.18, BLACK); })]),
    ]),
    unit(-19.8, -6.8, -18.2, -0.8, DECK + 0.3, 20.0, PLANT), unit(-19.6, -7.4, -15.6, -6.4, 18.5, 19.5, DUCT), unit(-17.6, -4.6, -16.1, -2, 18.2, 19.4, PLANT), ...run([above(-17, -6.4, 18.8), above(-17, 0.3, 18.8), above(-14, 0.4, 18.8), above(-14, 0.4, DECK)], 0.32, DUCT, 10),
    unit(-12.7, -12.4, -7, -10.8, DECK + 0.3, 20.0, PLANT), unit(-16, -12, -12.7, -10.9, 18.1, 19.3, DUCT), unit(-11.4, -14.4, -7.6, -12.9, 18.2, 19.4, PLANT), ...run([above(-7.6, -13.6, 18.8), above(-4.8, -13.5, 18.8), above(-4.8, -13.5, DECK)], 0.28, DUCT, 10), ...run([above(-11.4, -13.6, 18.8), above(-13.4, -12.7, 18.8), above(-16, -12.7, 18.8), above(-16, -12.7, DECK)], 0.3, DUCT, 10),
    unit(-22, -10.7, -20.6, -7, DECK + 0.25, 19.3, PLANT), unit(-6.7, -10.5, -5.1, -6.8, DECK + 0.25, 19.3, PLANT), ...fans(-22.7, -3.7, -20.7, -0.7), ...fans(-11.5, -7.8, -8.4, -5.9),
    unit(-7.6, -20.4, -5.4, -17.8, DECK + 0.3, 20.2, '#c3c9c7'), ...run([above(-4.6, -18.5, 18.6), above(-3, -18.3, 18.6), above(-3, -18.3, DECK)], 0.2, DUCT),
    ...nearOnly([unit(-19.7, -6.7, -18.3, -0.9, DECK, DECK + 0.3, BLACK), unit(-12.6, -12.3, -7.1, -10.9, DECK, DECK + 0.3, BLACK), unit(-7.5, -20.3, -5.5, -17.9, DECK, DECK + 0.3, BLACK), unit(-7.4, -20, -6.7, -18.6, 20.18, 20.26, BLACK)]),
    unit(-14.4, -9.4, -12.1, -6.3, DECK, 18.15, '#5a5450'), unit(-14.2, -9.2, -12.3, -6.5, 18.14, 18.28, '#3b444a'),
    ...nearOnly([
      ...[-19.4, -17.9, -15.8].flatMap((ra) => [...run([above(ra, -12.2, DECK), above(ra, -12.2, 19.2), above(ra, -15.9, 19.2), above(ra, -15.9, DECK)], 0.07, STEEL, 6)]), ...[-12.3, -14, -15.8].map((rb) => pipe(above(-19.5, rb, 19.2), above(-15.7, rb, 19.2), 0.06, STEEL, 6)),
      ...[-15, -14, -12.6].map((ra) => pipe(above(ra, -5.2, 18.5), above(ra, 0, 18.5), 0.08, STEEL, 6)), ...[-5.2, -2.6, -1.8].map((rb) => pipe(above(-15.2, rb, 18.45), above(-12.4, rb, 18.45), 0.06, STEEL, 6)), ...[[-15, -5.2], [-12.6, -5.2], [-15, 0], [-14, 0]].map(([ra, rb]) => pipe(above(ra!, rb!, DECK), above(ra!, rb!, 18.5), 0.05, STEEL, 6)),
      ...[[-22.7, -6.3], [-20.4, -9.2], [-16.2, -9.3], [-10.5, -9.2], [-10.6, -4.6], [-7.7, -6], [-22.6, 1], [-17, 2], [-20.7, 3.6], [-19.2, 3.6], [-20.7, 7.2], [-19.2, 7.2], [-6.4, 6.5], [-4.9, -12.5], [-12.2, -17.7], [-8, -17.6], [-13.2, -19.7]].map(([ra, rb]) => { const c = ab(...seen(ra!, rb!)); return loft(circle(c, 0.17, 8), DECK, circle(c, 0.2, 8), DECK + 0.6, PLANT); }),
      unit(-12.4, -0.1, -10.7, 0.7, DECK, DECK + 0.5, '#4a6f8f'),
    ]),
  ];
};

const on = (...points: AB[]): LocalXZ[] => points.map(([a, b]) => ab(a, b));

export default {
  osm: 'w23433306',
  name: 'Haultain Building',
  style: 'blank', wall: BRICK, roof: ROOF, trim: FRAME, glass: GLASS,
  surface: 'brick', mortar: MORTAR,
  wallColours: [{ parts: on(...range(3).map((i): AB => [-A - levelEnd(WEST_FLIGHT, i) + 0.2, WEST_DOOR.b]), ...range(6).map((i): AB => [PORTAL.a, B + levelEnd(SOUTH_FLIGHT, i) - 0.18])), colour: CONCRETE, minLength: 0.1 }],
  roofParts: [...south(), ...stairBay(), ...porch(), ...westWall(), ...eastWall(), ...northWall(), ...roofs()],
} satisfies BuildingProfile;
