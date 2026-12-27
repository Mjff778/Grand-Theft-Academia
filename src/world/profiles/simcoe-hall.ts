import type { CrystalPoint } from '../appearance/parts/crystal.ts';
import type { BuildingProfile, LocalXZ, RoofPart } from '../appearance/profile.ts';
import { lettering } from './kit/lettering.ts';
import { nearOnly } from './kit/near-only.ts';
import { ab, ATTIC, BRIDGE, COURT, EAST, NORTH, pav, PAVILION, PIECES, RAISED, REAR, rect, ROOF, SOUTH, SOUTH_TOP, VESTIBULE, WEST, WEST_TOP, type AB } from './kit/simcoe-hall-plan.ts';
import { archOutline, circle, face, loft, ringStones, roundWindow, squareWindow, type Face } from './kit/stonework.ts';


const BRICK = '#bda87a';
const WEATHERED = '#a69978';
const SOOTY = '#7c7461';
const JOINT = '#9d906f', GROOVE = '#8d8060';
const SANDSTONE = '#c7ae86';
const STONE = '#aa9e88';
const PALE = '#b9ac94', CARVED = '#a08a68', DARK_STONE = '#6d6455', CORNICE = '#5f5649';
const METAL = '#3b3532';
const SASH = '#e9e4d8', GLASS = '#3d484f', BLIND = '#c9c8bf';
const GREEN = '#20332f';
const IRON = '#1e2022', NAVY = '#262f6b', STEPS = '#b7a68c', CONCRETE = '#a3a39d', MEMBRANE = '#c9cac5', RAIL_GREY = '#6f757a', YEW = '#333f27', YEW_TIP = '#3c492d';

type Pt = readonly [s: number, y: number];
const range = (n: number): number[] => Array.from({ length: n }, (_, i) => i);
const MIDDLE = ab(-6, 0);
const wall = (l: AB, r: AB, inside: LocalXZ = MIDDLE): Face => face(ab(...l), ab(...r), inside);
const bar = (F: Face, s0: number, s1: number, y0: number, y1: number, out: number, colour: string, from = -0.1): RoofPart => F.slab(s0, s1, from, out, y0, y1 - y0, colour);
const box = (s: number, w: number, y0: number, y1: number): Pt[] => [[s - w / 2, y0], [s + w / 2, y0], [s + w / 2, y1], [s - w / 2, y1]];
const slab = (a0: number, b0: number, a1: number, b1: number, y0: number, y1: number, colour: string): RoofPart =>
  ({ type: 'block', outline: rect(a0, b0, a1, b1).map((p) => ab(...p)), y: y0, height: y1 - y0, colour });
const lantern = (foot: readonly LocalXZ[], y0: number, head: readonly LocalXZ[], y1: number, colour: string, glass: string, bands: { from: CrystalPoint; to: CrystalPoint; width: number }[]): RoofPart =>
  ({ type: 'crystal', colour, corners: [...foot.map(([x, z]): CrystalPoint => [x, y0, z]), ...head.map(([x, z]): CrystalPoint => [x, y1, z])], glass, bands });
const hull = (foot: readonly AB[], y0: number, head: readonly AB[], y1: number, colour: string): RoofPart => loft(foot.map((p) => ab(...p)), y0, head.map((p) => ab(...p)), y1, colour);

const muntins = (F: Face, s: number, y: number, w: number, h: number, cols: number, rows: readonly number[], t: number): RoofPart[] => nearOnly([
  ...range(cols - 1).map((i) => F.solid(box(s - w / 2 + ((i + 1) * w) / cols, 0.03, y, y + h), t - 0.02, t + 0.015, SASH)),
  ...rows.map((r) => F.solid(box(s, w, y + r * h - 0.015, y + r * h + 0.015), t - 0.02, t + 0.015, SASH)),
]);
const sash = (F: Face, s: number, y: number, w: number, h: number, cols: number, rows: readonly number[], out = 0.1): RoofPart[] => [
  squareWindow(F, s, y, w, h, 1, 1, SASH, GLASS, { out, bar: 0.08 }), ...muntins(F, s, y + 0.06, w - 0.12, h - 0.12, cols, rows, out + 0.06), ...nearOnly([F.solid(box(s, w - 0.1, y + h / 2 - 0.04, y + h / 2 + 0.04), out, out + 0.09, SASH)]),
];
const frame = (F: Face, s: number, y: number, w: number, h: number, d: number, colour = STONE, o: { ears?: boolean; sill?: boolean } = {}): RoofPart[] => {
  const { ears = false, sill = true } = o;
  return [
    F.solid(box(s, w + 2 * d, y - (sill ? 0.04 : d), y + h + d), -0.05, 0.08, colour),
    ...nearOnly([
      ...[-1, 1].flatMap((k) => [F.solid(box(s + k * (w / 2 + d * 0.5), d, y, y + h + d), 0.05, 0.16, colour), F.solid(box(s + k * (w / 2 + d - 0.04), 0.09, y, y + h + d), 0.05, 0.21, colour)]),
      F.solid(box(s, w, y + h, y + h + d), 0.05, 0.16, colour), F.solid(box(s, w + 2 * d + (ears ? 0.16 : 0), y + h + d - 0.09, y + h + d), 0.05, 0.22, colour),
      sill ? F.solid(box(s, w + 2 * d + 0.12, y - 0.18, y), -0.05, 0.24, colour) : F.solid(box(s, w + 2 * d, y - d, y), 0.05, 0.18, colour),
    ]),
  ];
};

type Layer = readonly [y0: number, y1: number, out: number, colour: string];
const HEAVY: Layer[] = [[11.45, 11.62, 0.1, DARK_STONE], [11.62, 11.85, 0.2, CORNICE], [11.85, 12.05, 0.42, CORNICE], [12.05, 12.35, 0.72, CORNICE], [12.35, 12.52, 0.86, DARK_STONE], [12.52, 12.62, 0.92, METAL]];
const FRIEZE: Layer[] = [[10.05, 10.28, 0.05, STONE], [10.28, 10.52, 0.09, STONE], [10.52, 10.72, 0.14, STONE], [10.72, 11.45, 0.06, PALE]];
const LIGHT: Layer[] = [[10.35, 10.55, 0.1, STONE], [10.55, 10.8, 0.3, CORNICE], [10.8, 10.9, 0.42, METAL]];
const mould = (F: Face, layers: readonly Layer[], left: boolean, right: boolean, s0 = 0, s1 = F.length): RoofPart[] =>
  layers.map(([y0, y1, out, colour]) => bar(F, s0 - (left ? out : 0), s1 + (right ? out : 0), y0, y1, out, colour));
const cap = (F: Face, y: number, left: boolean, right: boolean, back = 0.45): RoofPart => bar(F, left ? -0.08 : 0, F.length + (right ? 0.08 : 0), y - 0.1, y + 0.05, 0.08, METAL, -back);
const quoins = (F: Face, s0: number, s1: number, y0: number, y1: number, colour: string, pitch = 0.62): RoofPart[] => {
  const n = Math.floor((y1 - y0) / pitch), p = (y1 - y0) / n;
  return nearOnly(range(n).flatMap((i) => [bar(F, s0, s1, y0 + i * p, y0 + (i + 1) * p - 0.13, 0.1, colour, -0.05), bar(F, s0 + 0.06, s1, y0 + (i + 1) * p - 0.13, y0 + (i + 1) * p, 0.055, GROOVE, -0.05)]));
};
const both = (F: Face, y0: number, y1: number, colour: string, w = 1.15): RoofPart[] => [...quoins(F, -0.1, w, y0, y1, colour), ...quoins(F, F.length - w, F.length + 0.1, y0, y1, colour)];
const plinth = (F: Face, left: boolean, right: boolean, s0 = 0, s1 = F.length): RoofPart[] => mould(F, [[0, 0.78, 0.14, DARK_STONE], [0.78, 1.02, 0.24, STONE]], left, right, s0, s1);

const hedge = (F: Face, s0: number, s1: number): RoofPart[] => {
  const n = Math.max(1, Math.round((s1 - s0) / 1.7)), w = (s1 - s0) / n;
  return range(n).map((i): RoofPart => {
    const a = s0 + i * w, b = a + w + 0.04, h = 0.86 + 0.07 * ((i * 3) % 4) / 3, t0 = 0.34, t1 = 1.3 + 0.06 * (i % 2);
    return { type: 'crystal', colour: i % 2 ? YEW : YEW_TIP, corners: [[a, b, t0, t1, 0], [a, b, t0 - 0.04, t1 + 0.06, h * 0.7], [a + 0.06, b - 0.06, t0 + 0.14, t1 - 0.16, h]].flatMap(([p, q, u, v, y]) => [F.at3(p!, u!, y!), F.at3(q!, u!, y!), F.at3(q!, v!, y!), F.at3(p!, v!, y!)]) };
  });
};

const LOW = { y: 2.55, w: 1.15, h: 2.4 } as const, HIGH = { y: 7.25, w: 1.42, h: 3.4 } as const, THIRDS = [0.25, 0.75] as const, STRING = 6;
const lowWindow = (F: Face, s: number, unit = false): RoofPart[] => [
  ...frame(F, s, LOW.y, LOW.w, LOW.h, 0.27, STONE, { ears: true }), ...sash(F, s, LOW.y, LOW.w, LOW.h, 3, THIRDS),
  ...(unit ? nearOnly([F.solid(box(s, 1.02, LOW.y + LOW.h - 0.56, LOW.y + LOW.h - 0.04), 0.1, 0.19, '#d6d3c9'), F.solid(box(s, 0.66, LOW.y + LOW.h - 0.52, LOW.y + LOW.h - 0.1), 0.1, 0.42, '#b9bab4'), F.solid(box(s, 0.56, LOW.y + LOW.h - 0.47, LOW.y + LOW.h - 0.15), 0.42, 0.44, '#7d807c')]) : []),
];
const archSurround = (F: Face, s: number, d = 0.32): RoofPart[] => {
  const { y, w, h } = HIGH, spring = y + h - w / 2, W = w + 2 * d;
  return [
    F.solid(archOutline(s, STRING + 0.16, W, spring, W / 2, 8), -0.05, 0.08, STONE),
    ...nearOnly([
      ...ringStones(F, s, w, spring, STONE, { deep: d * 0.62, out: 0.17, k: 9 }), ...ringStones(F, s, w + d * 1.24, spring, STONE, { deep: d * 0.38, out: 0.22, k: 9 }),
      ...[-1, 1].flatMap((k) => [F.solid(box(s + k * (w / 2 + d * 0.31), d * 0.62, STRING + 0.2, spring), 0.05, 0.17, STONE), F.solid(box(s + k * (w / 2 + d * 0.81), d * 0.38, STRING + 0.2, spring), 0.05, 0.22, STONE)]),
      F.solid(box(s, w + 0.1, y - 0.16, y), 0, 0.26, STONE), F.solid(box(s, w - 0.24, STRING + 0.4, y - 0.36), 0.05, 0.12, PALE), F.solid(box(s, W + 0.16, STRING + 0.04, STRING + 0.2), -0.05, 0.27, STONE),
    ]),
  ];
};
const tallArch = (F: Face, s: number): RoofPart[] => {
  const { y, w, h } = HIGH, spring = y + h - w / 2, r = w / 2 - 0.08;
  return [
    ...archSurround(F, s), ...roundWindow(F, s, y, w, h, SASH, GLASS, { out: 0.12, bar: 0.08, k: 8 }), ...muntins(F, s, y + 0.06, w - 0.14, spring - y - 0.06, 4, [0.22, 0.75], 0.18),
    ...nearOnly([
      F.solid(box(s, w - 0.12, spring - 0.02, spring + 0.02), 0.16, 0.21, SASH), ...ringStones(F, s, r, spring, SASH, { deep: 0.035, out: 0.21, k: 6, t0: 0.16 }),
      ...[1, 2, 3, 4].map((i) => { const q = (i * Math.PI) / 5, c = Math.cos(q), v = Math.sin(q), n = 0.016; return F.solid([[s + c * (r / 2) - v * n, spring + v * (r / 2) + c * n], [s + c * r - v * n, spring + v * r + c * n], [s + c * r + v * n, spring + v * r - c * n], [s + c * (r / 2) + v * n, spring + v * (r / 2) - c * n]], 0.16, 0.21, SASH); }),
    ]),
  ];
};
const blindArch = (F: Face, s: number, colour: string): RoofPart[] => { const { y, w, h } = HIGH; return [...archSurround(F, s), F.solid(archOutline(s, y, w, y + h - w / 2, w / 2, 8), -0.05, 0.1, colour)]; };
const string = (F: Face, y: number, colour = DARK_STONE, left = false, right = false): RoofPart => bar(F, left ? -0.09 : 0, F.length + (right ? 0.09 : 0), y - 0.09, y, 0.09, colour);

const north = (): RoofPart[] => {
  const { a0, a1, b0, b1 } = NORTH, corner = pav(PAVILION.half, -PAVILION.side);
  const E = wall([a1, corner[1]], [a1, b0]), N = wall([a1, b0], [a0, b0]), W = wall([a0, b0], [a0, b1]), S = wall([a0, b1], [WEST.a, b1], ab(-14.4, -30));
  const bays = range(4).map((i) => 2.5 + i * 3.45), mid = N.length / 2;
  return [
    ...plinth(E, false, true), ...bays.flatMap((s, i) => [...lowWindow(E, s, i === 1 || i === 2), ...tallArch(E, s)]), string(E, STRING, DARK_STONE, false, true), ...slit(E, 0.62),
    ...quoins(E, E.length - 1.15, E.length + 0.1, 1.1, 11.4, BRICK), ...mould(E, HEAVY, false, true), cap(E, ATTIC, false, true), ...hedge(E, 1.6, 7.4), ...hedge(E, 7.9, E.length - 0.7),
    ...plinth(N, true, true), ...[-4.3, 0, 4.3].flatMap((d, i) => [...lowWindow(N, mid + d, i === 1), ...blindArch(N, mid + d, BRICK)]), string(N, STRING, DARK_STONE, true, true), ...both(N, 1.1, 11.4, BRICK), ...mould(N, HEAVY, true, true), cap(N, ATTIC, true, true),
    ...plinth(W, true, false, 4.3), ...plinth(W, true, false, 0, 0.9), ...[3.7, 6.7, 9.7, 12.7].flatMap((s) => lowWindow(W, s)), ...[6.7, 9.7, 12.7].flatMap((s) => tallArch(W, s)), string(W, STRING, DARK_STONE, true, true),
    W.solid(box(1.65, 1, 1.5, 3.65), -0.05, 0.1, '#5b6064'), ...both(W, 1.1, 11.4, BRICK), ...mould(W, HEAVY, true, true), cap(W, ATTIC, true, true), ...mould(S, HEAVY, true, false), cap(S, ATTIC, true, false),
    ...westLanding(W),
  ];
};
const slit = (F: Face, s: number): RoofPart[] => [squareWindow(F, s, 2.5, 0.3, 1.25, 1, 1, IRON, GLASS, { out: 0.05, bar: 0.05 }), ...nearOnly([F.solid(box(s, 0.46, 2.36, 2.5), -0.05, 0.12, STONE)])];
const westLanding = (W: Face): RoofPart[] => {
  const LAND = 1.5, n = 9, t0 = 0.12, t1 = 1.75, foot = 0.95, run = 0.29;
  const t = t1 + 0.06, end = 4.1, post = (p: number, q: number, y: number): RoofPart => W.slab(p - 0.015, p + 0.015, q - 0.015, q + 0.015, y, 1, RAIL_GREY);
  const rails: RoofPart[] = [
    W.slab(foot, end + 0.025, t - 0.025, t + 0.025, LAND + 0.96, 0.06, RAIL_GREY), W.slab(end - 0.025, end + 0.025, 0.15, t, LAND + 0.96, 0.06, RAIL_GREY),
    W.solid([[foot, LAND + 0.96], [foot, LAND + 1.02], [foot - n * run, 0.98], [foot - n * run, 0.92]], t - 0.025, t + 0.025, RAIL_GREY),
    ...nearOnly([...range(12).map((i) => post(foot + 0.1 + i * 0.27, t, LAND)), ...range(6).map((i) => post(end, 0.25 + i * 0.27, LAND)), ...range(9).map((i) => post(foot - 0.14 - i * run, t, LAND - ((i + 0.5) * LAND) / n - 0.05))]),
  ];
  return [
    W.slab(foot, 4.15, t0 - 0.2, t1 + 0.1, 0, LAND, CONCRETE),
    ...range(n - 1).map((i) => W.slab(foot - (i + 1) * run, foot - i * run + 0.01, t0, t1, 0, LAND - ((i + 1) * LAND) / n, CONCRETE)),
    W.solid([[foot + 0.02, 0], [foot + 0.02, LAND + 0.06], [foot - n * run, 0.16], [foot - n * run, 0]], t1 - 0.02, t1 + 0.16, CONCRETE), ...rails,
  ];
};

const eastRange = (): RoofPart[] => {
  const F = wall([EAST.a1, EAST.b], [EAST.a0, EAST.b]), bays = range(7).map((i) => 1.95 + i * 3.45), D = bays[3]!;
  const lower = (s: number): RoofPart[] => {
    const y = 2.42, w = 1.15, h = 2.7, d = 0.28;
    return [
      ...frame(F, s, y, w, h, d), ...sash(F, s, y, w, h, 3, [0.18, 0.34, 0.67, 0.84]),
      F.solid(box(s, w + 2 * d, y + h + d - 0.02, y + h + d + 0.27), -0.05, 0.1, STONE), F.solid(box(s, w + 2 * d + 0.36, y + h + d + 0.25, y + h + d + 0.47), -0.05, 0.36, DARK_STONE),
      ...nearOnly([F.solid(box(s, w + 2 * d + 0.18, y + h + d + 0.13, y + h + d + 0.27), 0, 0.22, STONE), ...[-1, 1].map((k) => F.solid(box(s + k * (w / 2 + 0.1), 0.22, y - 0.34, y - 0.17), -0.05, 0.18, STONE))]),
    ];
  };
  const upper = (s: number): RoofPart[] => [...frame(F, s, 7.05, 1.12, 2.12, 0.27, STONE, { sill: false }), ...sash(F, s, 7.05, 1.12, 2.12, 3, THIRDS), ...blinds(F, s, 7.05, 1.12, 2.12)];
  const door = [
    F.solid(box(D, 2.6, 0, 3.22), -0.05, 0.13, STONE), F.solid(box(D, 1.7, 0.04, 2.7), -0.05, 0.17, GREEN), F.solid(box(D, 3.15, 3.22, 3.5), -0.05, 0.44, STONE),
    F.solid(box(D, 1.62, 3.5, 5.24), -0.05, 0.12, STONE), ...sash(F, D, 3.76, 0.96, 1.22, 3, [1 / 6, 1 / 3, 2 / 3, 5 / 6], 0.15), F.solid(box(D, 1.86, 5.2, 5.38), -0.05, 0.24, STONE),
    ...[-1, 1].flatMap((k) => [F.solid([[D + k * 0.8, 3.5], [D + k * 1.34, 3.5], [D + k * 1.3, 3.64], [D + k * 0.8, 3.9]], -0.05, 0.13, STONE), F.solid([[D + k * 0.8, 3.75], [D + k * 1.02, 3.75], [D + k * 0.92, 4.2], [D + k * 0.88, 4.8], [D + k * 0.8, 4.8]], -0.05, 0.13, STONE), ...nearOnly([F.solid(circle([D + k * 1.3, 3.68], 0.17, 8), 0, 0.22, STONE), F.solid(circle([D + k * 0.93, 4.82], 0.11, 8), 0, 0.2, STONE)])]),
    ...nearOnly([
      ...[-1, 1].flatMap((k) => [F.solid(box(D + k * 1.18, 0.22, 0, 3.2), 0.1, 0.27, STONE), F.solid(box(D + k * 0.92, 0.14, 0, 2.86), 0.1, 0.21, STONE)]), F.solid(box(D, 1.96, 2.72, 2.88), 0.1, 0.21, STONE), F.solid(box(D, 2.8, 3.06, 3.22), 0.1, 0.3, STONE),
      F.solid(box(D, 0.05, 0.06, 2.68), 0.16, 0.2, '#b9bbb6'), ...[-0.42, 0.42].flatMap((d) => [[0.2, 0.95], [1.12, 1.95], [2.1, 2.55]].map(([a, b]) => F.solid(box(D + d, 0.52, a!, b!), 0.16, 0.2, '#2b4540'))),
    ]),
  ];
  return [
    ...plinth(F, false, false, 0, D - 1.3), ...plinth(F, false, false, D + 1.3), ...bays.flatMap((s) => [...(s === D ? door : lower(s)), ...upper(s)]),
    ...mould(F, FRIEZE, false, false), ...mould(F, HEAVY, false, false), cap(F, ATTIC, false, false, 0.7), ...hedge(F, 1, D - 1.7), ...hedge(F, D + 1.7, F.length - 4.6),
  ];
};
const blinds = (F: Face, s: number, y: number, w: number, h: number): RoofPart[] => nearOnly(Math.round(s * 7) % 3 === 0 ? [] : [F.solid(box(s, w - 0.18, y + h * 0.54, y + h - 0.1), 0.1, 0.158, BLIND)]);

const FLOOR = 0.99, CAPITAL = 9.6, HALF = PAVILION.half;
const P = wall(pav(-HALF, 0), pav(HALF, 0), ab(...pav(0, -5))), M = HALF, WIDE = 2 * HALF;
const wrap = (y0: number, y1: number, out: number, colour: string): RoofPart => P.slab(-out, WIDE + out, -PAVILION.side + 0.02, out, y0, y1 - y0, colour);
const over = (y0: number, y1: number, out: number, colour: string, back = -PAVILION.side + 0.02): RoofPart[] => [P.slab(-out, 2.4 + out - 0.26, back, out, y0, y1 - y0, colour), P.slab(WIDE - 2.4 - out + 0.26, WIDE + out, back, out, y0, y1 - y0, colour)];
const pilaster = (s0: number, s1: number, back = -0.1): RoofPart[] => {
  const t = 0.27, c = (s0 + s1) / 2, w = s1 - s0, at = (g: number, o: number, y0: number, y1: number, colour: string) => P.slab(s0 - g, s1 + g, back, o, y0, y1 - y0, colour);
  return [
    at(0, t, 1.3, CAPITAL + 0.1, SANDSTONE), at(0.1, t + 0.12, FLOOR - 0.02, 1.2, SANDSTONE), at(0.02, t + 0.06, CAPITAL + 0.05, CAPITAL + 0.55, CARVED), at(0.12, t + 0.16, CAPITAL + 0.53, CAPITAL + 0.66, METAL),
    ...nearOnly([
      at(0.05, t + 0.07, 1.18, 1.32, SANDSTONE), at(0.03, t + 0.04, CAPITAL - 0.02, CAPITAL + 0.06, SANDSTONE),
      ...[-1, 1].flatMap((k) => [P.solid(circle([c + k * (w / 2 - 0.05), CAPITAL + 0.26], 0.25, 10), t - 0.05, t + 0.2, CARVED), P.solid(circle([c + k * (w / 2 - 0.05), CAPITAL + 0.26], 0.13, 8), t + 0.2, t + 0.26, SANDSTONE)]),
      ...range(4).map((i) => P.solid(circle([c + (i - 1.5) * 0.15, CAPITAL + 0.24], 0.07, 6), t, t + 0.16, CARVED)), P.solid(circle([c, CAPITAL + 0.45], 0.1, 6), t, t + 0.2, CARVED),
      ...[2.35, 4.4, 5.9, 7.6].map((y, i) => at(0.004, t + 0.006, y, y + [0.75, 0.5, 0.9, 0.55][i]!, ['#c2a87f', '#cbb48d', '#c3a980', '#ccb58e'][i]!)),
    ]),
  ];
};
const serliana = (): RoofPart[] => {
  const y = 7.15, w = 1.55, spring = 10.12, W = 0.88, D = 2.05;
  return [
    bar(P, 2.35, WIDE - 2.35, 7.02, 10.3, 0.07, SANDSTONE), bar(P, 2.35, WIDE - 2.35, 6.86, 7.04, 0.2, STONE), ...[[1, 1.4], [WIDE - 1.4, WIDE - 1]].map(([a, b]) => bar(P, a!, b!, 6.9, 7.08, 0.12, STONE)),
    ...[-1, 1].flatMap((k) => [...sash(P, M + k * D, y - 0.05, W, 2.95, 3, [1 / 6, 1 / 3, 2 / 3, 5 / 6], 0.11)]),
    ...roundWindow(P, M, y, w, spring + w / 2 - y, SASH, GLASS, { out: 0.12, bar: 0.09, k: 10 }), ...muntins(P, M, y + 0.06, w - 0.16, spring - y - 0.06, 4, [0.17, 0.33, 0.66, 0.83], 0.18),
    ...ringStones(P, M, w + 0.04, spring, STONE, { deep: 0.36, out: 0.26, k: 10 }), ...[-1, 1].map((k) => P.solid(box(M + k * (w / 2 + 0.2), 0.36, 7.04, spring), -0.05, 0.22, SANDSTONE)),
    P.solid([[M - 0.13, spring + w / 2 - 0.06], [M + 0.13, spring + w / 2 - 0.06], [M + 0.2, 11.5], [M - 0.2, 11.5]], 0, 0.38, STONE),
    ...nearOnly([
      ...ringStones(P, M, w + 0.6, spring, STONE, { deep: 0.08, out: 0.31, k: 10 }), P.solid(box(M, w - 0.14, spring - 0.02, spring + 0.02), 0.16, 0.21, SASH), ...ringStones(P, M, 0.7, spring, SASH, { deep: 0.035, out: 0.21, k: 6, t0: 0.16 }),
      ...[1, 2, 3, 4].map((i) => { const q = (i * Math.PI) / 5, c = Math.cos(q), v = Math.sin(q), n = 0.016; return P.solid([[M + c * 0.35 - v * n, spring + v * 0.35 + c * n], [M + c * 0.7 - v * n, spring + v * 0.7 + c * n], [M + c * 0.7 + v * n, spring + v * 0.7 - c * n], [M + c * 0.35 + v * n, spring + v * 0.35 - c * n]], 0.16, 0.21, SASH); }),
      ...[-1, 1].flatMap((k) => [P.solid(box(M + k * (D - W / 2 - 0.1), 0.13, 7.04, 10.25), 0, 0.18, SANDSTONE), P.solid(box(M + k * (D + W / 2 + 0.1), 0.13, 7.04, 10.25), 0, 0.18, SANDSTONE), P.solid(box(M + k * (w / 2 + 0.32), 0.14, 7.04, spring), 0.1, 0.27, SANDSTONE)]),
    ]),
  ];
};
const dentils = (s0: number, s1: number, y0: number, y1: number, t0: number, t1: number, gap = 0.2, colour = PALE): RoofPart[] => {
  const n = Math.round((s1 - s0) / gap);
  return nearOnly(range(n).map((i) => P.solid(box(s0 + ((i + 0.5) * (s1 - s0)) / n, gap * 0.55, y0, y1), t0, t1, colour)));
};
const entablature = (): RoofPart[] => {
  const gap = [2.4, M - 1.2, M + 1.2, WIDE - 2.4] as const;
  return [
    bar(P, gap[0], gap[1], 10.25, 10.82, 0.16, STONE), bar(P, gap[2], gap[3], 10.25, 10.82, 0.16, STONE), wrap(10.8, 11.52, 0.08, PALE), ...over(10.25, 10.82, 0.36, STONE), ...over(10.8, 11.52, 0.3, PALE),
    wrap(11.52, 11.76, 0.18, STONE), ...over(11.52, 11.76, 0.4, STONE), wrap(11.76, 12.02, 0.5, SANDSTONE), ...over(11.76, 12.02, 0.62, SANDSTONE), wrap(12.02, 12.2, 0.56, SANDSTONE), ...over(12.02, 12.2, 0.7, SANDSTONE),
    ...nearOnly([
      ...[[10.42, 0.4], [10.6, 0.44], [10.72, 0.5]].flatMap(([y, o]) => [...over(y!, y! + 0.05, o!, STONE, -0.1), bar(P, gap[0], gap[1], y!, y! + 0.05, o! - 0.2, STONE), bar(P, gap[2], gap[3], y!, y! + 0.05, o! - 0.2, STONE)]),
      ...[0.5, 1.87, WIDE - 1.87, WIDE - 0.5].map((s) => P.solid(circle([s, 11.16], 0.28, 12), 0.25, 0.335, '#b0a38b')),
    ]),
    ...dentils(2.75, WIDE - 2.75, 11.54, 11.74, 0.16, 0.34), ...dentils(-0.36, 2.5, 11.54, 11.74, 0.38, 0.55), ...dentils(WIDE - 2.5, WIDE + 0.36, 11.54, 11.74, 0.38, 0.55),
  ];
};
const pediment = (): RoofPart[] => {
  const E = HALF + 0.68, foot = 12.2, apex = 14.75, slope = (apex - foot - 0.42) / E, y = (d: number) => apex - Math.abs(d) * slope;
  const rake = (k: number, t0: number, t1: number, top: number, bottom: number, colour: string, from = 0): RoofPart => P.solid([[M + k * from, y(from) - top], [M + k * E, y(E) - top], [M + k * E, Math.max(foot - 0.05, y(E) - bottom)], [M + k * (E - 0.35), Math.max(foot - 0.05, y(E - 0.35) - bottom)], [M + k * from, y(from) - bottom]], t0, t1, colour);
  const arms = (pts: Pt[], t1: number, colour = CARVED, t0 = 0.05): RoofPart => P.solid(pts.map(([s, v]): Pt => [M + s, foot + v]), t0, t1, colour);
  const leaf = (s: number, v: number, r: number, t: number): RoofPart => P.solid(circle([M + s, foot + v], r, 7), 0.1, t, CARVED);
  return [
    P.solid([[M - E + 0.3, foot - 0.05], [M + E - 0.3, foot - 0.05], [M, apex - 0.4]], -2.6, 0.1, SANDSTONE),
    ...[-1, 1].flatMap((k) => [rake(k, -2.6, 0.62, 0, 0.42, SANDSTONE), rake(k, 0, 0.36, 0.4, 0.62, STONE), rake(k, -2.6, 0.68, -0.05, 0.02, METAL)]),
    ...nearOnly([-1, 1].flatMap((k) => range(21).map((i) => { const d = 0.35 + i * 0.215, v = y(d) - 0.62; return P.solid([[M + k * d, v - 0.02], [M + k * (d + 0.12), v - 0.02 - 0.12 * slope], [M + k * (d + 0.12), v - 0.2 - 0.12 * slope], [M + k * d, v - 0.2]], 0.08, 0.25, PALE); }))),
    arms([[-0.42, 0.35], [0, 0.1], [0.42, 0.35], [0.5, 1.15], [0.3, 1.45], [-0.3, 1.45], [-0.5, 1.15]], 0.24), arms([[-1.25, 0.08], [1.25, 0.08], [0.7, 0.42], [-0.7, 0.42]], 0.2),
    ...nearOnly([
      arms([[-0.3, 0.42], [0, 0.24], [0.3, 0.42], [0.34, 1.12], [0.2, 1.3], [-0.2, 1.3], [-0.34, 1.12]], 0.32, SANDSTONE), arms([[-0.2, 0.98], [0.2, 0.98], [0.24, 1.18], [-0.24, 1.18]], 0.38), ...[-0.14, 0.14].map((d) => arms([[d - 0.11, 0.72], [d + 0.11, 0.72], [d + 0.11, 0.88], [d - 0.11, 0.88]], 0.37)), arms([[-0.16, 0.42], [0.16, 0.42], [0.12, 0.58], [-0.1, 0.58]], 0.37),
      arms([[-0.05, 1.42], [0.05, 1.42], [0.05, 1.62], [-0.05, 1.62]], 0.3), ...[[0, 1.86, 0.17], [-0.17, 1.72, 0.14], [0.17, 1.72, 0.14], [0, 1.68, 0.14]].map(([s, v, r]) => leaf(s!, v!, r!, 0.34)),
      ...[-1, 1].flatMap((k) => [leaf(k * 0.6, 1.28, 0.16, 0.34), leaf(k * 0.6, 0.6, 0.14, 0.32), leaf(k * 0.55, 0.95, 0.12, 0.3), leaf(k * 0.78, 0.36, 0.15, 0.32), leaf(k * 1, 0.24, 0.14, 0.3), leaf(k * 1.2, 0.16, 0.12, 0.27), leaf(k * 0.5, 0.22, 0.13, 0.32)]),
    ]),
  ];
};
const doorCase = (): RoofPart[] => {
  const spring = 3.98, w = 2.02, top = 5.5, OUT = 0.7, K = 1.62;
  const column = (k: number): RoofPart[] => {
    const c = P.at3(M + k * K, OUT, 0), at: LocalXZ = [c[0], c[2]], ring = (r: number): LocalXZ[] => circle(at, r, 12), sq = (r: number, y0: number, y1: number, colour: string) => P.slab(M + k * K - r, M + k * K + r, OUT - r, OUT + r, y0, y1 - y0, colour);
    return [
      sq(0.36, FLOOR - 0.02, 1.18, STONE), loft(ring(0.27), 1.16, ring(0.23), 4.25, SANDSTONE), loft(ring(0.23), 4.22, circle(at, 0.36, 8), 4.72, PALE), sq(0.33, 4.7, 4.8, PALE), sq(0.3, 4.78, top + 0.05, STONE),
      bar(P, M + k * K - 0.27, M + k * K + 0.27, FLOOR, top, 0.24, STONE), P.slab(M + k * K - 0.27, M + k * K + 0.27, 0, OUT, 4.8, top - 4.75, STONE),
      ...nearOnly([
        loft(ring(0.33), 1.16, ring(0.33), 1.26, SANDSTONE), loft(ring(0.29), 1.26, ring(0.29), 1.36, SANDSTONE), loft(ring(0.25), 4.18, ring(0.25), 4.24, PALE),
        ...range(8).flatMap((i) => [[0.27, 4.26, 4.44, 0.33, 0], [0.31, 4.42, 4.62, 0.38, 0.5]].map(([r0, y0, y1, r1, turn]) => { const q = ((i + turn!) * Math.PI) / 4, u: LocalXZ = [Math.cos(q), Math.sin(q)], p = (r: number, t: number): LocalXZ => [at[0] + u[0] * r - u[1] * t, at[1] + u[1] * r + u[0] * t]; return loft([p(r0! - 0.08, 0.07), p(r0! - 0.08, -0.07), p(r0!, 0.07), p(r0!, -0.07)], y0!, [p(r1! - 0.06, 0.05), p(r1! - 0.06, -0.05), p(r1!, 0.05), p(r1!, -0.05)], y1!, CARVED); })),
        ...range(3).map((i) => sq(0.34 + i * 0.03, 4.82 + i * 0.07, 4.89 + i * 0.07, STONE)), P.solid(circle([M + k * K, 5.26], 0.14, 8), OUT + 0.28, OUT + 0.33, CARVED),
      ]),
      P.slab(M + k * K - 0.46, M + k * K + 0.62 - (k < 0 ? 0.16 : 0), 0, OUT + 0.44, top + 0.02, 0.17, STONE), P.slab(M + k * K - (k < 0 ? 0.74 : 0.5), M + k * K + (k < 0 ? 0.5 : 0.74), 0, OUT + 0.62, top + 0.18, 0.22, SANDSTONE),
      ...nearOnly(range(5).map((i) => P.solid(box(M + k * K - 0.42 + i * 0.21, 0.11, top + 0.05, top + 0.18), OUT + 0.42, OUT + 0.54, PALE))),
    ];
  };
  const HOOD = 3.6, base = top + 0.4, rise = 0.68;
  return [
    bar(P, M - 2.2, M + 2.2, FLOOR, top, 0.1, STONE), P.solid(archOutline(M, FLOOR, w + 0.16, spring, w / 2 + 0.08, 10), -0.05, 0.14, SASH),
    P.solid(box(M, w - 0.06, FLOOR + 0.01, 3.86), -0.05, 0.18, GREEN), { ...P.solid(archOutline(M, 4.02, w - 0.12, 4.03, w / 2 - 0.1, 10), -0.05, 0.17, SASH), glass: '#55514a', bands: [{ from: P.at3(M, 0.17, 4.05), to: P.at3(M, 0.17, 5), width: w - 0.18 }] },
    ...ringStones(P, M, w + 0.16, spring, STONE, { deep: 0.42, out: 0.3, k: 10 }), ...[-1, 1].map((k) => P.solid(box(M + k * (w / 2 + 0.29), 0.42, FLOOR, spring), -0.05, 0.3, STONE)),
    P.solid([[M - 0.12, spring + w / 2], [M + 0.12, spring + w / 2], [M + 0.18, top + 0.02], [M - 0.18, top + 0.02]], 0, 0.46, STONE),
    bar(P, M - 1.3, M + 1.3, top, top + 0.2, 0.36, STONE), bar(P, M - 1.3, M + 1.3, top + 0.2, base, 0.52, SANDSTONE), ...[-1, 1].flatMap(column),
    P.solid(archOutline(M, base - 0.02, HOOD, base, rise, 10), -0.05, 0.14, PALE), ...ringStones(P, M, HOOD, base, SANDSTONE, { deep: 0.17, out: OUT + 0.5, k: 10, rise, t0: -0.05 }), ...ringStones(P, M, HOOD + 0.32, base, SANDSTONE, { deep: 0.17, out: OUT + 0.64, k: 10, rise: rise + 0.16, t0: -0.05 }), ...ringStones(P, M, HOOD + 0.64, base, METAL, { deep: 0.05, out: OUT + 0.68, k: 10, rise: rise + 0.32, t0: -0.05 }),
    ...nearOnly([
      ...ringStones(P, M, w + 0.86, spring, STONE, { deep: 0.07, out: 0.35, k: 10 }), P.solid(circle([M, base + 0.32], 0.24, 12), 0.1, 0.2, STONE),
      ...range(12).map((i) => P.solid(box(M - 1.1 + i * 0.2, 0.11, top + 0.06, top + 0.19), 0.34, 0.46, PALE)),
      ...range(17).map((i) => { const q = (Math.PI * (i + 1.4)) / 18.8, a = HOOD / 2 - 0.05, v = rise - 0.05, s = M - a * Math.cos(q), y = base + v * Math.sin(q); return P.solid(box(s, 0.12, y - 0.06, y + 0.12), OUT + 0.2, OUT + 0.44, PALE); }),
      P.solid(archOutline(M, 4.03, 0.42, 4.05, 0.21, 6), 0.2, 0.25, SASH),
      ...range(6).map((i) => { const q = ((i + 1) * Math.PI) / 7, c = Math.cos(q), v = Math.sin(q), n = 0.017, r = w / 2 - 0.1; return P.solid([[M + c * 0.2 - v * n, 4.05 + v * 0.2 + c * n], [M + c * r - v * n, 4.05 + v * r + c * n], [M + c * r + v * n, 4.05 + v * r - c * n], [M + c * 0.2 + v * n, 4.05 + v * 0.2 - c * n]], 0.2, 0.25, SASH); }),
      ...range(7).flatMap((i) => range(4).map((j) => { const r = (k: number) => 0.9 - 0.2 * Math.sin((k * Math.PI) / 4), g = (k: number, o: number): Pt => { const q = ((i + k / 4) * Math.PI) / 7; return [M + (r(k) + o) * Math.cos(q), 4.05 + (r(k) + o) * Math.sin(q)]; }; return P.solid([g(j, 0), g(j + 1, 0), g(j + 1, 0.03), g(j, 0.03)], 0.2, 0.24, SASH); })),
      P.solid(box(M, 0.04, FLOOR, 3.86), 0.17, 0.2, '#101a18'),
      ...[-1, 1].flatMap((k) => [[1.2, 1.98], [2.2, 3.18], [3.34, 3.7]].flatMap(([a, b]) => [P.solid(box(M + k * 0.49, 0.72, a!, b!), 0.17, 0.2, '#16241f'), P.solid(box(M + k * 0.49, 0.56, a! + 0.08, b! - 0.08), 0.17, 0.215, '#29423c')])),
      ...[-1, 1].flatMap((k) => [P.solid(circle([M + k * 0.49, 2.82], 0.12, 8), 0.2, 0.27, '#17181a'), P.solid(circle([M + k * 0.13, 2.09], 0.045, 6), 0.18, 0.27, '#a98f4a')]),
    ]),
  ];
};
const steps = (): RoofPart[] => {
  const R = 0.165, tread = (half: number, t: number, k: number): RoofPart => P.slab(M - half, M + half, 0.02, t, 0, k * R, STEPS), LAMP = 3.95, SIDE = 3.12;
  const lamp = (k: number): RoofPart[] => {
    const s = M + k * LAMP, t = 1.35, q = P.at3(s, t, 0), c: LocalXZ = [q[0], q[2]], sq = (r: number) => circle(c, r, 6), y = 1.05;
    return [
      loft(sq(0.26), y, sq(0.2), y + 0.22, IRON), loft(sq(0.13), y + 0.2, sq(0.06), y + 0.75, IRON), loft(sq(0.06), y + 0.7, sq(0.05), y + 2.75, IRON),
      lantern(sq(0.13), y + 2.75, sq(0.21), y + 3.25, IRON, '#d9cfa9', range(6).map((i) => { const m = (r: number, v: number): CrystalPoint => { const a = sq(r)[i]!, b = sq(r)[(i + 1) % 6]!; return [(a[0] + b[0]) / 2, v, (a[1] + b[1]) / 2]; }; return { from: m(0.135, y + 2.79), to: m(0.205, y + 3.21), width: 0.17 }; })),
      loft(sq(0.25), y + 3.24, sq(0.08), y + 3.46, IRON), ...nearOnly([loft(sq(0.03), y + 3.44, sq(0.03), y + 3.62, IRON), P.solid(box(s, 0.9, y + 2.32, y + 2.35), t - 0.02, t + 0.02, IRON)]),
      P.solid(box(s, 0.72, y + 1.05, y + 2.3), t + 0.06, t + 0.1, NAVY), ...nearOnly([
        P.solid([[s - 0.09, y + 1.96], [s, y + 1.86], [s + 0.09, y + 1.96], [s + 0.09, y + 2.12], [s - 0.09, y + 2.12]], t + 0.1, t + 0.12, '#dfe2ee'), P.solid(circle([s, y + 2.18], 0.05, 6), t + 0.1, t + 0.12, '#dfe2ee'), P.solid(box(s, 0.52, y + 1.62, y + 1.72), t + 0.1, t + 0.115, '#d5d9ea'), P.solid(box(s, 0.36, y + 1.22, y + 1.27), t + 0.1, t + 0.115, '#aab1d2'),
      ]),
    ];
  };
  const planter = (k: number): RoofPart[] => {
    const s = M + k * 4.62, blooms = ['#b98a2c', '#8f3d4e', '#c7a03a', '#6a5a2c'];
    return [P.slab(s - 0.42, s + 0.42, 0.55, 1.35, 1.04, 0.3, '#7b7466'), P.solid(archOutline(s, 1.33, 0.8, 1.36, 0.3, 6), 0.6, 1.3, '#4f5a33'),
      ...nearOnly(range(16).map((i) => { const u = (i * 0.618) % 1, v = (i * 0.414) % 1, x = s - 0.36 + 0.72 * u, t = 0.62 + 0.7 * v, h = 1.36 + 0.3 * Math.sin(Math.PI * u); return P.solid(circle([x, h], 0.09, 5), t - 0.07, t + 0.08, blooms[i % 4]!); }))];
  };
  const rail: RoofPart[] = [
    ...nearOnly([[2.1, 4 * R], [3.15, R]].map(([t, y]) => P.solid(box(M + 0.05, 0.05, y!, y! + 0.95), t! - 0.025, t! + 0.025, IRON))),
    { type: 'crystal', colour: IRON, corners: [-0.025, 0.025].flatMap((d) => [[1.9, 4 * R + 0.92], [2.1, 4 * R + 0.92], [3.3, R + 0.9]].flatMap(([t, y]) => [P.at3(M + 0.05 + d, t!, y!), P.at3(M + 0.05 + d, t!, y! + 0.05)])) },
  ];
  return [
    tread(2.05, 1.16, 6), tread(2.3, 1.48, 5), tread(SIDE, 2.3, 4), tread(SIDE + 0.3, 2.64, 3), tread(SIDE + 0.62, 2.98, 2), tread(SIDE + 0.95, 3.32, 1),
    ...[-1, 1].flatMap((k) => [P.slab(M + (k < 0 ? -5.12 : SIDE), M + (k < 0 ? -SIDE : 5.12), 0.3, 2.0, 0, 1.05, DARK_STONE), ...lamp(k), ...planter(k)]), ...rail,
  ];
};
const sign = (): RoofPart[] => {
  const s = -0.35, t = 2.1, y = 0.35;
  return [
    P.solid(box(s, 1.3, y, y + 1.75), t, t + 0.12, NAVY), ...[-0.72, 0.72].map((d) => P.solid(box(s + d, 0.1, 0, y + 1.65), t - 0.02, t + 0.14, '#4d555e')),
    ...nearOnly([
      ...lettering(P, s - 0.52, y + 1.36, 0.22, '2', '#eef0f6', { t: t + 0.1, deep: 0.05, bold: 0.18 }), P.solid([[s - 0.3, y + 1.54], [s - 0.16, y + 1.54], [s - 0.16, y + 1.58], [s - 0.3, y + 1.58]], t + 0.1, t + 0.15, '#eef0f6'), P.solid([[s - 0.2, y + 1.56], [s - 0.16, y + 1.56], [s - 0.24, y + 1.36], [s - 0.28, y + 1.36]], t + 0.1, t + 0.15, '#eef0f6'),
      ...lettering(P, s - 0.52, y + 0.92, 0.19, 'SIMCOE', '#eef0f6', { t: t + 0.1, deep: 0.05, bold: 0.13 }), ...lettering(P, s - 0.52, y + 0.63, 0.19, 'HALL', '#eef0f6', { t: t + 0.1, deep: 0.05, bold: 0.13 }),
      ...[0.46, 0.37].map((v) => P.solid(box(s - 0.16, 0.72, y + v, y + v + 0.035), t + 0.1, t + 0.135, '#aeb6da')), P.solid(box(s + 0.36, 0.22, y + 1.34, y + 1.58), t + 0.1, t + 0.135, '#c9cfe6'),
    ]),
  ];
};
const flag = (): RoofPart[] => {
  const c = ab(...pav(0, -1.9)), sq = (r: number) => circle(c, r, 8), fold = [0, 0.12, -0.04, 0.1], step = 0.62;
  const cloth = (y0: number, y1: number, colour: string): RoofPart[] => range(3).map((i) => ({
    type: 'crystal' as const, colour,
    corners: [i, i + 1].flatMap((j) => [y0, y1].flatMap((y) => [-0.012, 0.012].map((d): CrystalPoint => { const q = ab(...pav(0.06 + j * step, -1.9 + fold[j]! + d)); return [q[0], y - j * 0.09, q[1]]; }))),
  }));
  return [
    loft(sq(0.075), 14.2, sq(0.045), 22.4, '#c3c7ca'), loft(sq(0.3), 16.05, sq(0.07), 16.6, '#5d6266'), loft(sq(0.1), 22.35, sq(0.08), 22.52, '#c8a95a'), ...cloth(21.55, 22.15, '#27408f'), ...cloth(20.95, 21.55, '#e4e6ea'),
  ];
};
const pavilion = (): RoofPart[] => {
  const right = wall(pav(HALF, 0), pav(HALF, -PAVILION.side), ab(...pav(0, -2)));
  return [
    P.slab(-0.42, 1.5, -PAVILION.side + 0.02, 0.42, 0, FLOOR, DARK_STONE), P.slab(WIDE - 1.5, WIDE + 0.42, -PAVILION.side + 0.02, 0.42, 0, FLOOR, DARK_STONE), bar(P, 1.4, WIDE - 1.4, 0, FLOOR, 0.36, DARK_STONE),
    ...pilaster(0, 1.02, -1), ...pilaster(1.38, 2.38), ...pilaster(WIDE - 2.38, WIDE - 1.38), ...pilaster(WIDE - 1.02, WIDE, -1),
    ...[-0.27, WIDE].map((s) => P.slab(s, s + 0.27, -2.5, -1.45, FLOOR, CAPITAL + 0.6 - FLOOR, SANDSTONE)), ...slit(right, 2.95),
    ...serliana(), ...entablature(), ...pediment(), ...doorCase(), ...steps(), ...sign(), ...flag(),
  ];
};

const flatArch = (F: Face, s: number, w: number, y: number, colour: string): RoofPart[] => nearOnly([F.solid([[s - w / 2, y], [s + w / 2, y], [s + w / 2 + 0.16, y + 0.34], [s - w / 2 - 0.16, y + 0.34]], -0.05, 0.065, colour)]);
const brickArch = (F: Face, s: number, kind: 'sash' | 'small' | 'blind'): RoofPart[] => {
  const w = 1.3, y = 7.35, spring = 10, brick = '#726a57';
  return [
    ...ringStones(F, s, w, spring, brick, { deep: 0.26, out: 0.12, k: 8 }), F.solid(archOutline(s, y, w, spring, w / 2, 8), -0.05, 0.06, '#6c6452'), F.solid(box(s, w + 0.3, y - 0.18, y), -0.05, 0.2, STONE),
    ...(kind === 'sash' ? sash(F, s, y, w - 0.1, 2.55, 3, THIRDS, 0.07) : kind === 'small' ? sash(F, s + 0.1, y + 0.7, 0.5, 1.4, 1, [], 0.07) : []), ...nearOnly(kind === 'sash' ? [] : [F.solid(box(s, w, spring - 0.14, spring), -0.05, 0.08, STONE)]),
  ];
};
const rearSign = (F: Face): RoofPart[] => {
  const s = F.length - 2.4, t = 1.2, line = (y: number, w: number, h: number): RoofPart => F.solid(box(s, w, y, y + h), t + 0.05, t + 0.09, '#39404c');
  return [F.solid(box(s, 0.98, 0.38, 1.86), t - 0.03, t + 0.06, '#aeb1b6'), ...[-0.54, 0.54].map((d) => F.solid(box(s + d, 0.07, 0, 1.78), t - 0.05, t + 0.08, '#33435a')), ...nearOnly([line(1.62, 0.5, 0.07), line(1.2, 0.46, 0.07), line(1.1, 0.4, 0.035), line(0.5, 0.42, 0.045), F.solid(box(s, 0.98, 0.6, 0.62), t + 0.05, t + 0.08, '#7a7f88')])];
};
const south = (): RoofPart[] => {
  const { a0, a1, b0, b1 } = SOUTH, S = wall([a0, b1], [a1, b1], ab(-6, 27)), W = wall([a0, b0], [a0, b1], ab(-6, 27)), E = wall([a1, b1], [a1, COURT.b], ab(-6, 27)), N = wall([WEST.a, b0], [a0, b0], ab(-14.3, 27));
  const pair = (F: Face, s: number): RoofPart[] => [
    ...[-0.88, 0.88].flatMap((d) => [...sash(F, s + d, 2.5, 1.2, 2.55, 3, THIRDS, 0.07), ...flatArch(F, s + d, 1.2, 5.05, '#736b58'), squareWindow(F, s + d, 0.12, 1.15, 0.72, 1, 1, IRON, '#23282b', { out: 0.05, bar: 0.05 }), ...nearOnly(range(6).map((i) => F.solid(box(s + d - 0.5 + i * 0.2, 0.025, 0.14, 0.82), 0.1, 0.15, IRON)))]),
    F.solid(box(s, 3.3, 2.24, 2.5), -0.05, 0.2, STONE),
  ];
  const dress = (F: Face, left: boolean, right: boolean): RoofPart[] => [...mould(F, [[0.92, 1.28, 0.1, DARK_STONE]], left, right), ...mould(F, [[6.22, 6.42, 0.1, DARK_STONE]], left, right), ...mould(F, HEAVY, left, right)];
  const c = S.length / 2, wc = W.length / 2;
  return [
    ...dress(S, true, true), ...both(S, 1.35, 11.4, '#766e5b', 1.3), ...[-4.7, 0, 4.7].flatMap((d) => pair(S, c + d)),
    ...(['sash', 'sash', 'sash', 'sash', 'blind', 'small'] as const).flatMap((kind, i) => brickArch(S, c + (Math.floor(i / 2) - 1) * 4.7 + (i % 2 ? 0.88 : -0.88), kind)),
    ...dress(W, true, true), ...both(W, 1.35, 11.4, '#766e5b', 1.3), ...[-4.9, 0, 4.9].flatMap((d) => [...pair(W, wc + d), ...brickArch(W, wc + d - 0.88, 'sash'), ...brickArch(W, wc + d + 0.88, 'sash')]),
    ...dress(E, true, false), ...quoins(E, -0.1, 1.3, 1.35, 11.4, '#766e5b'), ...[2.15, 3.85].flatMap((s) => [...sash(E, s, 2.5, 1.15, 2.55, 3, THIRDS, 0.07), ...flatArch(E, s, 1.15, 5.05, '#736b58')]), E.solid(box(3, 3.2, 2.24, 2.5), -0.05, 0.2, STONE),
    ...rearSign(S), ...brickArch(E, 1.95, 'sash'), ...brickArch(E, 4.35, 'blind'), ...brickArch(E, 6.9, 'sash'), ...mould(N, HEAVY, false, true),
  ];
};
const westRange = (): RoofPart[] => {
  const F = wall([WEST.a, WEST.b0], [WEST.a, WEST.b1]);
  return [
    ...mould(F, [[0.92, 1.2, 0.08, DARK_STONE], [6.25, 6.4, 0.08, DARK_STONE]], false, false), ...mould(F, LIGHT, false, false), cap(F, WEST_TOP, false, false, 0.6),
    ...range(15).flatMap((i) => {
      const s = F.length / 2 + (i - 7) * 2.6;
      return [
        ...sash(F, s, 7.35, 1.1, 2.05, 3, THIRDS, 0.07), ...flatArch(F, s, 1.1, 9.4, '#978b6c'), F.solid(box(s, 1.36, 7.17, 7.35), -0.05, 0.17, STONE), ...sash(F, s, 2.5, 1.1, 2.4, 3, THIRDS, 0.07), ...flatArch(F, s, 1.1, 4.9, '#978b6c'), F.solid(box(s, 1.36, 2.32, 2.5), -0.05, 0.17, STONE),
        squareWindow(F, s, 0.14, 1.1, 0.68, 1, 1, IRON, '#23282b', { out: 0.05, bar: 0.05 }), ...(i % 4 === 1 ? nearOnly([F.solid(box(s, 0.64, 4.38, 4.78), 0.1, 0.42, '#b9bab4')]) : []),
      ];
    }),
  ];
};

const toothed = (F: Face, y: number, left: boolean, right: boolean, colour: string): RoofPart[] => {
  const n = Math.round(F.length / 0.62);
  return [cap(F, y, left, right, 0.4), ...nearOnly([bar(F, 0, F.length, y - 0.34, y - 0.2, 0.09, colour), ...range(n).map((i) => F.solid(box(((i + 0.5) * F.length) / n, 0.34, y - 0.46, y - 0.34), -0.05, 0.08, colour))])];
};
const court = (): RoofPart[] => {
  const L = wall([COURT.a0, COURT.b], [COURT.a1, COURT.b]), V = wall([VESTIBULE.a0, VESTIBULE.b], [VESTIBULE.a1, VESTIBULE.b], ab(3, 28)), side = wall([VESTIBULE.a1, VESTIBULE.b], [VESTIBULE.a1, COURT.b], ab(3, 28)), D = 0.88, SILL = 0.96, UP = 1.65, brick = '#978b6c';
  return [
    ...toothed(L, 11, false, false, brick), ...nearOnly([bar(L, 0, L.length, 6.45, 6.62, 0.06, brick)]), ...sash(L, 0.95, 7.3, 0.85, 2.4, 2, THIRDS, 0.07), L.solid(box(0.95, 1.1, 7.12, 7.3), -0.05, 0.16, STONE), ...ringStones(L, 3.7, 1.15, 9.05, brick, { deep: 0.22, out: 0.08, k: 6 }), L.solid(archOutline(3.7, 7.3, 1.15, 9.05, 0.57, 6), -0.05, 0.06, '#a5986f'), ...sash(L, 3.7, 7.3, 1.05, 1.6, 2, [], 0.07),
    ...toothed(V, 4.9, true, true, brick), ...toothed(side, 4.9, false, false, brick), ...ringStones(V, D, 1.12, 3, brick, { deep: 0.24, out: 0.08, k: 7 }), V.solid(archOutline(D, SILL, 1.12, 3, 0.56, 8), -0.05, 0.08, SASH), V.solid(box(D, 0.94, SILL, 2.94), -0.05, 0.12, '#1b2224'),
    { ...V.solid(archOutline(D, 3.02, 0.96, 3.03, 0.46, 8), -0.05, 0.1, SASH), glass: GLASS, bands: [{ from: V.at3(D, 0.1, 3.04), to: V.at3(D, 0.1, 3.48), width: 0.9 }] },
    ...nearOnly([...[-0.24, 0.24].flatMap((d) => [[1.1, 1.7], [1.85, 2.4], [2.52, 2.84]].map(([a, b]) => V.solid(box(D + d, 0.34, a!, b!), 0.11, 0.15, '#2b3436'))), V.solid(box(D, 0.2, 3.95, 4.4), 0.1, 0.32, IRON), V.solid(box(D, 0.24, 4.4, 4.48), 0.06, 0.36, IRON)]), ...sash(side, 1.9, 2.4, 0.7, 1.5, 2, THIRDS, 0.07),
    ...range(6).map((i) => slab(COURT.a0 + 0.02, VESTIBULE.b + 0.01, VESTIBULE.a1 - 0.05, VESTIBULE.b + 0.72 + (5 - i) * 0.3, 0, ((i + 1) * SILL) / 6, CONCRETE)),
    L.solid(box(2.35, 0.95, UP, UP + 2.15), -0.05, 0.1, '#33493f'), { ...L.solid(box(2.35, 0.7, UP + 1.3, UP + 1.95), 0, 0.12, '#33493f'), glass: GLASS, bands: [{ from: L.at3(2.35, 0.12, UP + 1.34), to: L.at3(2.35, 0.12, UP + 1.9), width: 0.6 }] },
    ...range(10).map((i) => slab(VESTIBULE.a1 + 0.02, COURT.b + 0.01, 5.2, COURT.b + 1.1 + (9 - i) * 0.3, 0, ((i + 1) * UP) / 10, CONCRETE)),
    { type: 'crystal', colour: IRON, corners: [[COURT.b + 1, UP + 0.9], [COURT.b + 3.9, 0.95]].flatMap(([b, y]) => [5.24, 5.3].flatMap((a): CrystalPoint[] => { const p = ab(a, b!); return [[p[0], y!, p[1]], [p[0], y! + 0.06, p[1]]]; })) }, ...nearOnly([...range(5).map((i) => slab(5.25, COURT.b + 1.1 + i * 0.68, 5.29, COURT.b + 1.14 + i * 0.68, 0, UP + 0.86 - i * 0.37, IRON))]),
  ];
};
const eastBlock = (): RoofPart[] => {
  const { a0, a1, b0, b1 } = REAR, inside = ab(15, 28), S = wall([a0, b1], [a1, b1], inside), W = wall([a0, COURT.b], [a0, b1], inside), E = wall([a1, b1], [a1, b0 + 0.1], inside), bays = [3.15, 7.15, 10.75, 14.45] as const, brick = '#978b6c';
  const sill = (F: Face, s: number, y: number, w: number): RoofPart => F.solid(box(s, w + 0.24, y - 0.17, y), -0.05, 0.16, STONE), D = bays[2];
  const louvre = (F: Face, s: number, y: number, w: number, h: number, colour: string): RoofPart[] => [F.solid(box(s, w, y, y + h), -0.05, 0.05, '#23262b'), ...nearOnly(range(Math.round(h / 0.16)).map((i) => F.solid(box(s, w - 0.06, y + 0.04 + i * 0.16, y + 0.12 + i * 0.16), 0.03, 0.09, colour)))];
  return [
    ...[[S, true, true], [W, false, true], [E, true, false]].flatMap(([F, l, r]) => { const G = F as Face; return [...toothed(G, 11.3, l as boolean, r as boolean, brick), ...mould(G, [[2.6, 2.86, 0.09, brick], [0.42, 0.56, 0.08, STONE]], l as boolean, r as boolean)]; }),
    ...both(S, 0.6, 10.7, brick, 1.05), ...quoins(W, W.length - 0.9, W.length + 0.1, 0.6, 10.7, brick), ...quoins(E, -0.1, 0.9, 0.6, 10.7, brick),
    ...[0, 1, 3].flatMap((i) => { const s = bays[i]!; return [...sash(S, s, 3.95, 1.05, 2.05, 3, THIRDS, 0.07), sill(S, s, 3.95, 1.05), ...sash(S, s, 0.72, 1.12, 1.62, 3, THIRDS, 0.07), sill(S, s, 0.72, 1.12), ...flatArch(S, s, 1.12, 2.3, brick), ...(i === 1 ? louvre(S, s, 7.3, 1.05, 2.05, '#5e5c78') : sash(S, s, 7.3, 1.05, 2.05, 3, THIRDS, 0.07)), sill(S, s, 7.3, 1.05), ...nearOnly([S.solid([[s - 0.09, 9.4], [s + 0.09, 9.4], [s + 0.14, 9.75], [s - 0.14, 9.75]], -0.05, 0.08, STONE)])]; }),
    ...sash(S, D, 4.95, 1, 4.4, 3, [1 / 9, 2 / 9, 3 / 9, 4 / 9, 5 / 9, 6 / 9, 7 / 9, 8 / 9], 0.07), sill(S, D, 4.95, 1), S.solid(box(D, 2.5, 0.1, 3.12), -0.05, 0.14, STONE), S.solid(box(D, 1.66, 0.12, 2.78), -0.05, 0.17, SASH), S.solid(box(D, 1.56, 0.14, 2.28), -0.05, 0.2, '#1b2224'),
    { ...S.solid(box(D, 1.56, 2.34, 2.74), 0, 0.19, SASH), glass: GLASS, bands: [{ from: S.at3(D - 0.74, 0.19, 2.54), to: S.at3(D + 0.74, 0.19, 2.54), width: 0.32 }] }, S.solid(box(D, 2.95, 3.12, 3.38), -0.05, 0.5, DARK_STONE), S.slab(D - 1.2, D + 1.2, 0.02, 0.85, 0, 0.14, CONCRETE),
    ...nearOnly([...[-1, 1].map((k) => S.solid(box(D + k * 1, 0.24, 0.14, 3.1), 0.1, 0.3, STONE)), S.solid(box(D, 0.04, 0.14, 2.28), 0.19, 0.23, '#0c0f10'), ...[-0.39, 0.39].flatMap((d) => [[0.3, 0.95], [1.1, 1.65], [1.8, 2.15]].map(([a, b]) => S.solid(box(D + d, 0.52, a!, b!), 0.19, 0.23, '#2b3436'))), ...[-0.4, 0, 0.4].flatMap((d) => [-1, 1].map((k) => S.solid([[D + d - k * 0.2, 2.38], [D + d - k * 0.2 + 0.03, 2.38], [D + d + k * 0.2 + 0.03, 2.7], [D + d + k * 0.2, 2.7]], 0.23, 0.26, SASH))), S.solid(box(D, 0.22, 3.75, 4.2), 0.55, 0.77, '#8d8f88'), S.solid(box(D, 0.05, 4.2, 4.26), 0, 0.72, IRON), S.solid(box(D, 1.6, 4.02, 4.06), 0.05, 0.1, IRON)]),
    ...louvre(W, 2.5, 7.1, 1.3, 2.2, '#3f6a4d'), W.solid(archOutline(2.3, 0.05, 0.95, 1.75, 0.25, 6), -0.05, 0.08, '#1b2224'), ...nearOnly(ringStones(W, 2.3, 0.95, 1.75, brick, { deep: 0.22, out: 0.07, k: 5, rise: 0.25 })), ...sash(E, 3, 7.3, 1.05, 2.05, 3, THIRDS, 0.07), ...sash(E, 3, 3.95, 1.05, 2.05, 3, THIRDS, 0.07),
  ];
};

const bridge = (): RoofPart[] => {
  const { a0, a1, b0, b1, floor, top } = BRIDGE, inside = ab(-18, -36.7);
  return [
    slab(a0, b0 - 0.08, a1, b1 + 0.08, floor - 0.12, floor + 0.5, '#2f3336'), slab(a0, b0 - 0.08, a1, b1 + 0.08, top - 0.22, top + 0.06, '#4a5054'),
    ...[wall([a1, b0], [a0, b0], inside), wall([a0, b1], [a1, b1], inside)].map((F) => squareWindow(F, F.length / 2, floor + 0.5, F.length, top - floor - 0.72, 6, 1, '#3a4044', '#7d929c', { out: 0.06, bar: 0.05 })),
  ];
};

const skylight = (a: number, b: number, w: number, d: number, y = ROOF, turn = 0): RoofPart[] => {
  const q = (k: number): AB[] => rect(-w * k, -d * k, w * k, d * k).map(([p, r]): AB => [a + p * Math.cos(turn) - r * Math.sin(turn), b + p * Math.sin(turn) + r * Math.cos(turn)]), foot = q(1).map((p) => ab(...p)), head = q(0.12).map((p) => ab(...p)), rise = 0.55 * Math.min(w, d);
  const mid = (ring: readonly LocalXZ[], i: number, v: number): CrystalPoint => { const p = ring[i]!, r = ring[(i + 1) % 4]!; return [(p[0] + r[0]) / 2, v, (p[1] + r[1]) / 2]; };
  return [hull(q(1.12), y - 0.02, q(1.12), y + 0.4, '#dadcd8'), lantern(foot, y + 0.4, head, y + 0.4 + rise, '#3d5753', '#6f8c8b', range(4).map((i) => ({ from: mid(foot, i, y + 0.4), to: mid(head, i, y + 0.4 + rise), width: 2 * (i % 2 ? d : w) - 0.16 })))];
};
const roofs = (): RoofPart[] => {
  const [e0, e1, n, s, eave, ridge] = [4.1, 16.1, -4.5, 21.5, 12.85, 16.05] as const, r = (e0 + e1) / 2, at = (a: number, b: number, y: number): CrystalPoint => { const p = ab(a, b); return [p[0], y, p[1]]; };
  const slope = (k: number, d: number, b: number, up = 0): CrystalPoint => at(r + k * d, b, ridge - (d * (ridge - eave)) / (e1 - r) + up);
  const hall: RoofPart[] = [
    { type: 'crystal', colour: '#cfd5d5', corners: [n, s].flatMap((b) => [at(e0, b, eave), at(e1, b, eave), at(r, b, ridge), at(e0, b, eave - 0.2), at(e1, b, eave - 0.2)]), glass: '#6d8794', bands: [-1, 1].flatMap((k) => [3.9, 8.8, 13.7].flatMap((b) => [-0.85, 0.85].map((d) => ({ from: slope(k, 0.5, b + d), to: slope(k, 2.7, b + d), width: 1.5 })))) },
    ...nearOnly([-1, 1].flatMap((k) => range(42).map((i): RoofPart => { const b = n + 0.35 + i * 0.62, glazed = [3.9, 8.8, 13.7].some((c) => Math.abs(b - c) < 1.75), d0 = glazed ? 2.8 : 0.1; return { type: 'crystal', colour: '#dfe3e2', corners: [-0.03, 0.03].flatMap((o) => [slope(k, d0, b + o, -0.02), slope(k, d0, b + o, 0.06), slope(k, 5.95, b + o, -0.02), slope(k, 5.95, b + o, 0.06)]) }; }))),
  ];
  const O = pav(0, -5.4), ring = (rad: number): LocalXZ[] => circle(ab(...O), rad, 8, Math.PI / 8 + (28.5 * Math.PI) / 180);
  const octagon: RoofPart[] = [
    loft(ring(2.95), RAISED - 0.05, ring(2.95), RAISED + 0.35, '#e2e4e0'),
    lantern(ring(2.75), RAISED + 0.35, ring(0.5), RAISED + 1.1, '#e6e8e4', '#8fa3a6', range(8).map((i) => { const m = (o: LocalXZ[], v: number): CrystalPoint => { const p = o[i]!, q = o[(i + 1) % 8]!; return [(p[0] + q[0]) / 2, v, (p[1] + q[1]) / 2]; }; return { from: m(ring(2.7), RAISED + 0.37), to: m(ring(0.55), RAISED + 1.08), width: 1.9 }; })),
    loft(ring(0.55), RAISED + 1.05, ring(0.4), RAISED + 1.25, '#e2e4e0'),
  ];
  const edge = (p: AB, q: AB): RoofPart => cap(wall(p, q, ab(...O)), RAISED, true, true, 0.35), R = PIECES.raised.outline;
  return [
    ...hall, ...octagon, ...range(4).map((i) => edge(R[i]!, R[(i + 1) % 4]!)),
    slab(NORTH.a0 + 0.4, NORTH.b0 + 0.4, NORTH.a1 - 0.4, NORTH.b1 + 0.2, ATTIC - 0.05, ATTIC + 0.02, '#a09c90'), slab(-10.1, -36, -9.1, -23, ATTIC, ATTIC + 0.75, '#b5b3aa'), ...[-35.8, -33.9, -32, -30.3, -28.6].map((b) => slab(-9.1, b, -6, b + 0.55, ATTIC, ATTIC + 0.65, '#b5b3aa')),
    ...skylight(-3.4, -14.8, 0.62, 3), ...skylight(1.2, -11.4, 0.75, 0.75, ROOF, Math.PI / 4), ...skylight(6.7, -10, 0.95, 0.75), ...skylight(-2.7, -8.7, 0.8, 1), ...skylight(2.4, -7.2, 1, 0.75), ...skylight(1.2, -3.4, 0.9, 1.1), ...skylight(12.5, -10, 1.3, 1.35), ...skylight(26, -9.6, 1.2, 0.85), ...skylight(1.6, 11.3, 0.95, 1.1), ...skylight(0.7, 16.3, 1.45, 1.25),
    ...skylight(-2.2, 27.5, 1.3, 1, SOUTH_TOP), ...[[1.2, 2], [1, 6.5]].map(([a, b]) => slab(a! - 1.1, b! - 1.1, a! + 1.1, b! + 1.1, ROOF, ROOF + 0.3, '#b7bab6')),
    slab(-0.6, 19, 2, 24.8, ROOF, 14.4, '#c9cac4'), slab(7.2, -6.6, 13.8, -5.5, ROOF, ROOF + 0.9, '#43484a'), ...[[-8, -12, 0.7], [-7.5, 4, 0.6], [-4.5, 13, 0.8], [-9, 20, 0.6], [15.5, -9, 0.7], [17.5, -11.5, 0.5], [18, 10, 0.7], [11, 24, 0.8], [19, 22.5, 0.7]].map(([a, b, h]) => slab(a!, b!, a! + 1.1, b! + 0.8, ROOF, ROOF + h!, '#a9aca8')), slab(9.5, 27, 12, 28.6, 11.3, 12.5, '#a9aca8'), slab(15, 27.5, 16.5, 28.8, 11.3, 12.2, '#b9bbb6'),
  ];
};

const at = (...pieces: (keyof typeof PIECES)[]): LocalXZ[] => pieces.map((p) => { const [a, b] = PIECES[p].at; return ab(a, b); });

export default {
  osm: 'w10336055',
  name: 'Simcoe Hall',
  style: 'blank', wall: BRICK, roof: MEMBRANE, trim: SASH, glass: GLASS,
  surface: 'brick', mortar: JOINT,
  wallColours: [
    { parts: at('westAttic', 'roofs', 'rear', 'court', 'vestibule'), colour: WEATHERED, minLength: 0.1 },
    { parts: at('south'), colour: SOOTY, minLength: 0.1 },
    { parts: at('bridge'), colour: '#3a4044', minLength: 0.1 }, { parts: at('landing'), colour: STEPS, minLength: 0.1 }, { parts: at('hall'), colour: '#c3c7c5', minLength: 0.1 },
  ],
  roofParts: [...pavilion(), ...north(), ...eastRange(), ...westRange(), ...south(), ...court(), ...eastBlock(), ...bridge(), ...roofs()],
} satisfies BuildingProfile;
