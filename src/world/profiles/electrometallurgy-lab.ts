import type { CrystalPoint } from '../appearance/parts/crystal.ts';
import type { BuildingProfile, LocalXZ, RoofPart } from '../appearance/profile.ts';
import { A, ab, B, DECK, NORTH_STEPS, PIER, PIERS, SOUTH_STEPS, TOP, wall, WEST, WEST_STEPS, YARD, type AB } from './kit/electrometallurgy-plan.ts';
import { nearOnly } from './kit/near-only.ts';
import { circle, loft, squareWindow, type Face } from './kit/stonework.ts';

const BRICK = '#8b7b66', EAST_BRICK = '#7a6853', MORTAR = '#7f6f5b';
const CONCRETE = '#76695d', EAST_CONCRETE = '#87775f', PALE = '#98907f', MARK = '#6a5e53', WALLSTONE = '#8a7f74', COPING = '#968c80';
const EDGE = '#39302e', EDGE_FOOT = '#231e1d', SOOT = ['#2c2521', '#3a302a', '#4b3e33', '#332a25'], STONE = '#8d8171';
const STEEL = '#46362f', RUST = '#5c4436', IRON = '#2a2725', FRAME = '#352c29', GLASS = '#66717a', DARK_GLASS = '#33363a', TALL_GLASS = '#5d656a';
const PATCH = ['#95806a', '#9c876d', '#8c775e', '#927c62'], ORANGE = ['#96693f', '#9d7349', '#90704f'], MIXED = ['#8b694c', '#81644a', '#927253', '#765e46', '#8d6e4d', '#7e6954', '#40352d'], GREY_MORTAR = '#7f7669';
const FASCIA = '#57433a', WHITE = '#d3d0c5', COOLER = '#cdcfca', COIL = '#77756f', ZINC = '#b4babd', WOOD = ['#654a3b', '#5a4236', '#6f5343'], PAVER = '#918a80', SETT = ['#a39a8e', '#968d82', '#ada498', '#8a8278'], SAND = '#8d8070';
const ROOF = '#83878a';

type Pt = readonly [s: number, y: number];
const range = (n: number): number[] => Array.from({ length: n }, (_, i) => i);
const wild = (i: number, j = 0, k = 0): number => { const n = Math.sin(i * 127.1 + j * 311.7 + k * 74.7) * 43758.5453; return n - Math.floor(n); };
const box = (s0: number, s1: number, y0: number, y1: number): Pt[] => [[s0, y0], [s1, y0], [s1, y1], [s0, y1]];
const bar = (F: Face, s0: number, s1: number, y0: number, y1: number, out: number, colour: string, from = -0.1): RoofPart => F.solid(box(s0, s1, y0, y1), from, out, colour);
const slab = (a0: number, b0: number, a1: number, b1: number, y0: number, y1: number, colour: string): RoofPart =>
  ({ type: 'block', outline: [ab(a0, b0), ab(a1, b0), ab(a1, b1), ab(a0, b1)], y: y0, height: y1 - y0, colour });
const plate = (outline: readonly AB[], y0: number, y1: number, colour: string): RoofPart => ({ type: 'block', outline: outline.map(([a, b]) => ab(a, b)), y: y0, height: y1 - y0, colour });
const at = (a: number, b: number, y: number): CrystalPoint => { const p = ab(a, b); return [p[0], y, p[1]]; };
const lines = (F: Face, s0: number, s1: number, y0: number, y1: number, t: number, dir: 'courses' | 'ribs', pitch: number, width: number, colour: string, start = 0): RoofPart =>
  ({ type: 'scoreLines', faces: [[F.at3(s0, t, y0), F.at3(s1, t, y0), F.at3(s1, t, y1), F.at3(s0, t, y1)]], dir, pitch, width, colour, start, out: 0.012 });
const pipe = (p: CrystalPoint, q: CrystalPoint, r: number, colour: string, n = 6): RoofPart => {
  const d = [q[0] - p[0], q[1] - p[1], q[2] - p[2]] as const, l = Math.hypot(...d), [x, y, z] = [d[0] / l, d[1] / l, d[2] / l];
  const h = Math.hypot(x, z), u = h > 0.01 ? [z / h, 0, -x / h] as const : [1, 0, 0] as const, v = [y * u[2] - z * u[1], z * u[0] - x * u[2], x * u[1] - y * u[0]] as const;
  return { type: 'crystal', colour, corners: [p, q].flatMap((c) => range(n).map((i): CrystalPoint => { const t = (2 * Math.PI * (i + 0.5)) / n, k = r * Math.cos(t), m = r * Math.sin(t); return [c[0] + k * u[0] + m * v[0], c[1] + k * u[1] + m * v[1], c[2] + k * u[2] + m * v[2]]; })) };
};

const SOUTH = wall([-A, B], [A, B], [0, 0]), EAST = wall([A, B], [A, -B], [0, 0]), WESTERN = wall([-A, -B], [-A, B], [0, 0]), NORTH = wall([A, -B], [-A, -B], [0, 0]);
const S = (a: number): number => a + A, E = (b: number): number => B - b, W = (b: number): number => b + B;

const boards = (F: Face, s0: number, s1: number, y0: number, y1: number, t: number, colour = MARK): RoofPart => lines(F, s0, s1, y0, y1, t, 'courses', 0.19, 0.012, colour);
const concrete = (F: Face, s0: number, s1: number, y1: number, colour: string, out = 0.03, mark = MARK): RoofPart[] => [bar(F, s0, s1, -0.2, y1, out, colour), boards(F, s0 + 0.02, s1 - 0.02, 0, y1 - 0.04, out, mark)];

const bricks = (F: Face, s0: number, s1: number, y0: number, y1: number, pick: (row: number, s: number, y: number, r: number) => string | null, o: { course?: number; size?: number; out?: number; seed?: number; ends?: (row: number, y: number) => readonly [number, number] } = {}): RoofPart[] => {
  const { course = 0.0765, size = 0.235, out = 0.045, seed = 0, ends } = o, rows = Math.round((y1 - y0) / course), h = (y1 - y0) / rows;
  return nearOnly(range(rows).flatMap((j) => {
    const y = y0 + j * h, [p, q] = ends ? ends(j, y) : [s0, s1], parts: RoofPart[] = [];
    for (let i = -1, s = p - (j % 2 ? size / 2 : 0); s < q - 0.04; i++, s += size) {
      const u = Math.max(s, p) + 0.006, v = Math.min(s + size, q) - 0.006, colour = pick(j, (u + v) / 2, y, wild(i, j, seed));
      if (colour && v - u > 0.07) parts.push(F.solid(box(u, v, y + 0.006, y + h - 0.006), 0, out + 0.012 * wild(j, i, seed + 3), colour));
    }
    return parts;
  }));
};
const any = (colours: readonly string[], r: number): string => colours[Math.floor(r * 997) % colours.length]!;

const steelWindow = (a0: number, a1: number, y0: number, y1: number, rows: number, sash: readonly [number, number, number, number], glass?: string): RoofPart[] => {
  const F = SOUTH, s0 = S(a0), s1 = S(a1), w = s1 - s0, h = y1 - y0, t = 0.075, pw = w / 5, ph = h / rows, [c0, c1, r0, r1] = sash;
  const u0 = s0 + c0 * pw, u1 = s0 + (c1 + 1) * pw, v0 = y0 + r0 * ph, v1 = y0 + (r1 + 1) * ph;
  return [
    ...(glass ? [squareWindow(F, (s0 + s1) / 2, y0, w, h, 1, 1, FRAME, glass, { out: 0.02, bar: 0.05 })] : []),
    lines(F, s0 + 0.03, s1 - 0.03, y0 + 0.03, y1 - 0.03, t, 'courses', ph, 0.028, FRAME, y0 % ph),
    { type: 'scoreLines', faces: range(4).map((i) => { const u = s0 + (i + 1) * pw; return [F.at3(u - 0.05, t, y0), F.at3(u + 0.05, t, y0), F.at3(u + 0.05, t, y1), F.at3(u - 0.05, t, y1)]; }), dir: 'ribs', pitch: 1, width: 0.026, colour: FRAME, out: 0.012 },
    ...nearOnly([bar(F, s0, s1, y1 - 0.07, y1, 0.1, '#241f1c', 0), ...[v0, v1].map((v) => bar(F, u0, u1, v - 0.025, v + 0.025, 0.11, FRAME, 0)), ...[u0, u1].map((u) => bar(F, u - 0.025, u + 0.025, v0, v1, 0.11, FRAME, 0))]),
  ];
};
const sill = (a0: number, a1: number, y: number): RoofPart[] => nearOnly([bar(SOUTH, S(a0) - 0.07, S(a1) + 0.07, y - 0.13, y, 0.1, STONE)]);
const TALL = { a0: 4.77, a1: 6.36, bottom: 2.5, bars: [4.52, 6.05], top: 8.06 } as const;

const south = (): RoofPart[] => {
  const F = SOUTH, door = { a0: -5.57, a1: -3.54, y0: 1.36, y1: 4.12 }, m = (door.a0 + door.a1) / 2;
  return [
    ...concrete(F, 0, S(PIERS[0].a0), 1.3, CONCRETE), ...concrete(F, S(PIERS[0].a1), S(PIERS[1].a0), 1.3, CONCRETE), ...concrete(F, S(PIERS[1].a1), 16, 1.28, CONCRETE),
    ...steelWindow(-5.93, -4.36, 6.14, 8.05, 4, [1, 3, 1, 2], GLASS), ...sill(-5.93, -4.36, 6.14), ...steelWindow(-0.84, 0.73, 6.16, 8.06, 4, [1, 3, 1, 2], GLASS), ...sill(-0.84, 0.73, 6.16),
    ...steelWindow(-0.87, 0.73, 2.49, 4.48, 4, [1, 3, 1, 2], DARK_GLASS), ...sill(-0.87, 0.73, 2.49),
    squareWindow(F, S((TALL.a0 + TALL.a1) / 2), TALL.bottom, TALL.a1 - TALL.a0, TALL.top - TALL.bottom, 1, 1, FRAME, TALL_GLASS, { out: 0.02, bar: 0.05 }),
    ...steelWindow(TALL.a0, TALL.a1, TALL.bars[1] + 0.06, TALL.top, 4, [3, 4, 0, 2]), ...steelWindow(TALL.a0, TALL.a1, TALL.bars[0] + 0.06, TALL.bars[1] - 0.06, 3, [3, 4, 0, 2]),
    ...steelWindow(TALL.a0, TALL.a1, TALL.bottom, TALL.bars[0] - 0.06, 4, [1, 3, 1, 2]), ...sill(TALL.a0, TALL.a1, TALL.bottom), ...TALL.bars.map((y) => bar(F, S(TALL.a0), S(TALL.a1), y - 0.07, y + 0.07, 0.09, RUST)),
    bar(F, S(door.a0), S(door.a1), door.y0, door.y1, 0.03, STEEL), bar(F, S(door.a0) - 0.04, S(-3.32), 1.13, door.y0, 0.13, '#4f3d38'),
    bar(F, S(door.a0), S(door.a1), door.y1, 4.44, 0.05, '#3a2d29'),
    ...nearOnly([
      bar(F, S(door.a0), S(door.a1), door.y1 - 0.02, door.y1 + 0.03, 0.16, RUST, 0), bar(F, S(door.a0), S(door.a1), 4.4, 4.45, 0.12, RUST, 0), bar(F, S(m) - 0.03, S(m) + 0.03, door.y0, door.y1, 0.05, '#2e2421', 0),
      ...[door.a0, door.a1 - 0.06].map((a) => bar(F, S(a), S(a) + 0.06, door.y0, 4.44, 0.06, '#2e2421', 0)), bar(F, S(door.a0), S(door.a1), door.y0, door.y0 + 0.035, 0.07, '#8f8a84', 0),
      ...[3.45, 2.2].map((y) => bar(F, S(door.a0) + 0.08, S(door.a1) - 0.08, y, y + 0.03, 0.045, '#3a2d28', 0)), ...[[-4.95, 3.72], [-4.85, 3.4]].map(([a, y]) => bar(F, S(a!), S(a!) + 0.09, y!, y! + 0.12, 0.04, '#83766c', 0)),
      ...[-6.95, -6.2, -4.67, -3.78].map((a) => bar(F, S(a) - 0.05, S(a) + 0.05, 4.6, 4.7, 0.07, IRON)), ...[-7.45, -6.7, -5.95].map((a) => bar(F, S(a) - 0.025, S(a) + 0.025, 2.25, 2.3, 0.012, IRON)),
      ...range(9).map((i) => bar(F, S(-7.98) + i * 0.27, S(-7.98) + (i + 1) * 0.27, 2.57 + 0.03 * wild(i), 2.63 + 0.04 * wild(i, 2), 0.02, any(SOOT, wild(i, 5)))),
      bar(F, S(1.07), S(1.33), 0.46, 0.58, 0.036, '#1d1a18'),
    ]),
    slab(-4.67, B - 0.05, -4.43, B + 2.7, 3.8, 3.84, '#4b3a30'), slab(-4.59, B - 0.05, -4.51, B + 2.68, 3.83, 4.07, RUST), slab(-4.67, B - 0.05, -4.43, B + 2.7, 4.06, 4.1, '#4b3a30'), ...nearOnly([slab(-4.67, B + 2.69, -4.43, B + 2.75, 3.8, 4.1, '#9a7c58')]),
    ...nearOnly([
      { type: 'crystal', colour: '#4b4a49', corners: [-4.74, -4.28].flatMap((a) => [F.at3(S(a), 0.12, 5.98), F.at3(S(a), 0.2, 6.12), F.at3(S(a), 0.5, 5.94), F.at3(S(a), 0.44, 5.7), F.at3(S(a), 0.2, 5.72)]) },
      { type: 'crystal', colour: '#a29c90', corners: [-4.7, -4.32].flatMap((a) => [F.at3(S(a), 0.22, 5.7), F.at3(S(a), 0.42, 5.68), F.at3(S(a), 0.42, 5.72), F.at3(S(a), 0.22, 5.74)]) },
      bar(F, S(-4.36), S(-4.3), 5.74, 5.8, 0.4, IRON, 0),
    ]),
    ...PIERS.flatMap(({ a0, a1 }, k) => {
      const P = wall([a0, B + PIER.out], [a1, B + PIER.out], [0, 0]), w = P.length;
      return [
        bar(P, -0.03, w + 0.03, -0.2, 1.3, 0.03, CONCRETE, -0.3), boards(P, 0, w, 0, 1.26, 0.03),
        { type: 'crystal' as const, colour: STONE, corners: [-0.04, w + 0.04].flatMap((s) => [P.at3(s, 0.05, 8.86), P.at3(s, 0.05, 8.92), P.at3(s, -0.3, 8.86), P.at3(s, -0.3, 9.06)]) },
        ...bricks(P, 0, w, 8.22, 8.84, (row, _, __, r) => (r < 0.12 + row * 0.14 ? any(['#4a4544', '#544d4a', '#5f5753', '#413c3b'], r) : null), { out: 0.012, seed: k }),
      ];
    }),
    ...bricks(F, 0.1, 15.9, 1.4, 8.9, (_, s, y, r) => {
      const a = s - A, open = (a > -6 && a < -3.4 && (y < 4.5 || y > 5.95)) || (a > -0.95 && a < 0.85 && (y < 4.55 || y > 6.0)) || (a > 4.7 && a < 6.45) || PIERS.some((p) => a > p.a0 - 0.1 && a < p.a1 + 0.1);
      if (open) return null;
      const washed = a > -1.8 && a < 2 && y > 4.9 && y < 6 ? 0.16 : 0;
      return r < 0.045 ? any(['#786a59', '#7d6f5f', '#74665a'], r) : r < 0.085 ? any(['#978876', '#93836f'], r) : r < 0.085 + washed ? any(['#9f9484', '#978b79'], r) : null;
    }, { course: 0.075, size: 0.225, out: 0.012 }),
  ];
};
const strip = (): RoofPart[] => {
  const outer: AB[] = [[-2.95, B], [-2.95, 4.5], [-2.7, 5.05], [-1.9, 5.36], [6.5, 5.32], [7.35, 4.85], [7.85, 4.3], [8.05, B]], inner: AB[] = [[-2.78, B], [-2.78, 4.46], [-2.58, 4.92], [-1.86, 5.18], [6.45, 5.14], [7.2, 4.72], [7.67, 4.22], [7.85, B]];
  const inside = (a: number, b: number): boolean => a > -2.7 && b < 5.12 && a + (b - B) * 0.9 < 7.6 && !(a < -2.2 && b > 4.75) && !PIERS.some((p) => a > p.a0 - 0.12 && a < p.a1 + 0.12 && b < B + 0.42);
  return [
    ...outer.slice(1).map((q, i) => plate([outer[i]!, q, inner[i + 1]!, inner[i]!], -0.2, 0.02, COPING)), plate(inner, -0.2, 0.0, SAND),
    ...nearOnly(range(39).flatMap((i) => range(7).flatMap((j) => {
      const a = -2.62 + i * 0.265 + (j % 2) * 0.13, b = B + 0.16 + j * 0.185, r = wild(i, j, 9), bare = Math.hypot((a - 1.2) / 1.5, (b - 4.65) / 0.62) < 0.75 + 0.4 * r;
      return inside(a, b) && !bare ? [slab(a - 0.115, b - 0.078, a + 0.115, b + 0.078, -0.05, 0.018 + 0.014 * r, any(SETT, r))] : [];
    }))),
    ...nearOnly([loft([[1.17, 4.22], [1.53, 4.22], [1.53, 4.58], [1.17, 4.58]].map(([a, b]) => ab(a!, b!)), 0, [[1.23, 4.28], [1.47, 4.28], [1.47, 4.52], [1.23, 4.52]].map(([a, b]) => ab(a!, b!)), 0.36, '#a69d90'), pipe(at(1.35, 4.4, 0.3), at(1.35, 4.4, 2.2), 0.025, '#8b8d8c', 4),
      slab(1.17, 4.43, 1.53, 4.46, 1.45, 2.2, '#e6e4de'), slab(1.2, 4.46, 1.5, 4.475, 1.95, 2.12, '#b9bab8'), slab(1.2, 4.46, 1.5, 4.475, 1.72, 1.9, '#7d7f7e'), ...[1.21, 1.37].map((a) => slab(a, 4.46, a + 0.12, 4.475, 1.52, 1.64, '#b4473a'))]),
  ];
};

const east = (): RoofPart[] => {
  const F = EAST, foot = 1.2, patch = [E(2.05), E(-0.45)] as const, door = [E(-2.25), E(-3.21)] as const;
  return [
    ...concrete(F, 0, E(3.5), 1.22, '#7a6856'), ...concrete(F, E(2.66), E(2.24), foot, '#7f6d5b'), ...concrete(F, E(2.08), E(-B), foot, EAST_CONCRETE, 0.03, '#7c6d56'), ...nearOnly([bar(F, E(2.24), E(2.08), -0.1, foot, 0.012, '#5a4a37'), bar(F, E(2.24), E(2.08), 0.93, foot, 0.028, EAST_CONCRETE)]),
    bar(F, 0, E(2.1), foot, 2.0, 0.02, GREY_MORTAR), bar(F, E(3.5), E(2.66), -0.2, foot, 0.02, GREY_MORTAR), bar(F, patch[0], patch[1], foot, 2.6, 0.02, GREY_MORTAR),
    ...bricks(F, E(3.5), E(2.66), 0, foot, (_, __, ___, r) => any(MIXED, r)), ...bricks(F, 0, E(2.1), foot, 1.88, (_, s, __, r) => (s < 0.35 ? any(['#9c866a', '#a59176', '#8f795d'], r) : any(MIXED, r)), { seed: 1 }),
    ...bricks(F, 0, E(2.1), 1.88, 2.0, (_, __, ___, r) => any(['#86745e', '#978366', '#7b6a54'], r), { course: 0.12, size: 0.32, out: 0.055, seed: 2 }),
    ...bricks(F, patch[0], patch[1], foot, 2.6, (row, _, y, r) => (y > 2.45 ? (r < 0.7 ? any(ORANGE, r) : '#8a5f38') : row > 10 && r < 0.22 ? any(ORANGE, r) : any(PATCH, r)), { seed: 3, size: 0.21 }),
    bar(F, 0.02, E(1.95), 2.12, 2.22, 0.045, SOOT[0]!), ...nearOnly(range(10).map((i) => bar(F, 0.03 + i * 0.185, 0.2 + i * 0.185, 2.09 + 0.03 * wild(i, 1), 2.21 + 0.05 * wild(i, 2), 0.055 + 0.03 * wild(i, 3), any(SOOT.slice(0, 2), wild(i, 4))))),
    ...bricks(F, 0.02, E(-2.1), 2.24, 3.4, (_, s, y, r) => {
      const left = s < E(2.05), dark = left ? 1.05 - (y - 2.24) * 1.5 : y < 2.62 ? (s > patch[1] ? 0.65 : 0) : 0.95 - (y - 2.62) * 1.3 - Math.max(0, s - patch[1]) * 0.35;
      return r < dark ? any(SOOT, r * 7) : r > 0.94 ? any(['#806d56', '#8a775e'], r) : null;
    }, { course: 0.075, size: 0.225, out: 0.014, seed: 4 }),
    ...nearOnly([[-1.05, 6.88, 7.8], [-1.4, 7.8, 8.24], [-1.85, 8.24, 8.52]].map(([b, y0, y1]) => bar(F, E(0.52), E(b!), y0!, y1!, 0.012, '#8b7963'))),
    ...bricks(F, 0, 1, 6.88, 8.52, (_, __, ___, r) => any(['#98836b', '#9f8a72', '#928067'], r), { out: 0.016, seed: 5, size: 0.21, ends: (row, y) => [E(0.52), E(y > 8.2 ? -1.9 : y > 7.75 ? -1.45 - 0.25 * ((row % 3) / 2) : -1.12 - 0.1 * (row % 2))] }),
    ...bricks(F, 0.1, 7.6, 3.4, 9.0, (_, s, y, r) => (y > 6.8 && y < 8.6 && s > E(0.6) && s < E(-2) ? null : r < 0.09 ? any(['#5f4f3e', '#655441', '#5b4c3d'], r) : r < 0.15 ? any(['#7f6c55', '#85725a'], r) : null), { course: 0.075, size: 0.225, out: 0.012, seed: 6 }),
    bar(F, ...door, foot, 3.47, 0.02, '#2f2520'), ...nearOnly([bar(F, door[0] + 0.05, door[1] - 0.05, foot + 0.05, 3.42, 0.05, '#4d3b2f', 0), bar(F, door[0] + 0.06, door[1] - 0.06, foot, foot + 0.045, 0.07, '#a9a59d', 0), ...[door[0], door[1] - 0.05].map((s) => bar(F, s, s + 0.05, foot, 3.47, 0.07, '#3a2e27', 0)), bar(F, door[0], door[1], 3.42, 3.47, 0.07, '#3a2e27', 0),
      bar(F, E(-2.62), E(-2.82), 2.72, 2.98, 0.06, '#c9c6bd', 0), bar(F, E(-2.36), E(-2.62), 2.36, 2.5, 0.06, '#b8392e', 0), bar(F, E(-2.36), E(-2.62), 2.12, 2.35, 0.06, '#dcd8d0', 0), bar(F, E(-3.06), E(-3.1), 2.1, 2.36, 0.1, '#a9a59d', 0),
      bar(F, E(-3.28), E(-3.4), 3.62, 3.78, 0.16, '#a3282a', 0), bar(F, E(-3.23), E(-3.28), 3.64, 3.76, 0.1, '#55534f', 0), pipe(F.at3(E(-3.3), 0.05, 3.78), F.at3(E(-3.3), 0.05, 6.45), 0.014, IRON, 4), pipe(F.at3(E(-3.3), 0.05, 6.45), F.at3(E(-3.78), 0.05, 5.75), 0.012, IRON, 4), bar(F, E(-1.35), E(-1.41), 5.0, 5.08, 0.03, IRON, 0)]),
  ];
};

const north = (): RoofPart[] => concrete(NORTH, 0, 16, 1.25, CONCRETE);
const west = (): RoofPart[] => {
  const F = WESTERN, end = W(B);
  return [
    ...concrete(F, W(WEST.b1) - 0.1, end, 2.55, PALE, 0.03, '#857c6b'), ...concrete(F, 0, W(WEST.b0), 1.25, CONCRETE),
    bar(F, W(2.16), W(2.87), 2.55, 3.52, 0.03, '#24282a'), ...nearOnly([...[W(2.16), W(2.81)].map((s) => bar(F, s, s + 0.06, 2.55, 3.52, 0.07, FRAME, 0)), bar(F, W(2.16), W(2.87), 3.46, 3.52, 0.07, FRAME, 0), bar(F, W(2.1), W(2.93), 2.47, 2.55, 0.1, STONE)]), lines(F, W(2.22), W(2.81), 2.6, 3.44, 0.04, 'courses', 0.12, 0.05, '#33393b'),
    ...nearOnly([bar(F, W(3.02), W(3.38), 2.98, 3.52, 0.05, '#c9ccc7', 0), bar(F, W(3.4), W(3.76), 2.98, 3.5, 0.05, '#d3d4ce', 0), ...range(4).map((i) => bar(F, W(3.07), W(3.33), 3.06 + i * 0.1, 3.1 + i * 0.1, 0.058, '#8d918e', 0)), bar(F, W(3.05), W(3.4), 1.4, 1.52, 0.045, '#cfd0ca', 0),
      pipe(F.at3(0.05, 0.05, 5.68), F.at3(W(1.65), 0.05, 5.7), 0.03, IRON, 4), pipe(F.at3(W(1.65), 0.05, 5.7), F.at3(W(1.68), 0.05, 2.85), 0.025, IRON, 4)]),
    ...flue(),
  ];
};
const flue = (): RoofPart[] => {
  const c = ab(-A - 0.62, -2), r = 0.23, y0 = 8, y1 = 12.4;
  return [
    loft(circle(c, r, 10), y0, circle(c, r, 10), y1 - 0.45, ZINC), loft(circle(c, r + 0.02, 10), y1 - 0.45, circle(c, r * 0.72, 10), y1, ZINC), pipe(at(-A - 0.62, -2, 8.45), at(-A + 0.05, -2, 8.45), 0.17, '#a4aaad', 8),
    ...nearOnly([...[8.9, 9.8, 10.7, 11.5].map((y) => loft(circle(c, r + 0.025, 10), y, circle(c, r + 0.025, 10), y + 0.06, '#8f979b')), loft(circle(c, r + 0.12, 10), y0 - 0.1, circle(c, r + 0.12, 10), y0, '#5d4a3f'), loft(circle(c, 0.1, 8), y0 - 0.28, circle(c, r, 8), y0 - 0.1, '#5f5a55'),
      ...[-1.8, -2.2].map((b) => pipe(at(-A - 0.8, b, y0 - 0.12), at(-A + 0.02, b, y0 - 0.55), 0.025, IRON, 4)), pipe(at(-A + 0.02, -2, 10.4), at(-A - 0.4, -2, 10.4), 0.02, STEEL, 4)]),
  ];
};
const lowBlock = (): RoofPart[] => {
  const { a0, a1, b0, b1, top } = WEST, F = wall([a0, b0], [a0, b1], [-A, 0]), D = wall([a0, b1], [a1, b1], [-A, 0]), N = wall([a1, b0], [a0, b0], [-A, 0]), under = top - 0.2;
  const ring = (y0: number, y1: number, out: number, colour: string): RoofPart[] => [slab(a0 - out, b0 - out, a0 + 0.2, b1 + out, y0, y1, colour), slab(a0 + 0.2, b1 - 0.2, a1, b1 + out, y0, y1, colour), slab(a0 + 0.2, b0 - out, a1, b0 + 0.2, y0, y1, colour)];
  const cooler = { a0: -10.05, a1: -8.55, b0: -1.2, b1: 1.5, y0: 3.2, y1: 4.05 }, C = wall([cooler.a0, cooler.b0], [cooler.a0, cooler.b1], [-A, 0]), G = wall([cooler.a0, cooler.b1], [cooler.a1, cooler.b1], [-9, 0]);
  return [
    bar(F, 0, F.length, -0.2, under, 0.03, WHITE), ...nearOnly([bar(F, F.length - 1.85, F.length - 0.02, -0.1, under, 0.036, '#b3ada0')]), ...concrete(D, 0, D.length, under, '#7b6e60', 0.03, '#716558'), ...concrete(N, 0, N.length, under, '#8b8274'),
    ...nearOnly([...[5.55, 5.7, 5.95, 6.2, 4.4, 2.1].map((s, i) => bar(D, s, s + 0.1 + 0.08 * wild(i), under - 0.5 - 1.1 * wild(i, 1), under, 0.036, i < 4 ? '#76604f' : '#73635a')), bar(D, 4.35, 4.6, 1.7, 2.1, 0.037, '#665850')]),
    ...ring(top - 0.22, top - 0.06, 0.07, '#3b2b27'), ...ring(top - 0.06, top + 0.12, 0.13, FASCIA), ...nearOnly([slab(a1 - 0.25, b1 - 0.05, a1 + 0.02, b1 + 0.25, 2.36, 2.56, '#8d6f55')]),
    ...nearOnly([bar(F, 4.1, 4.5, 1.75, 2.1, 0.2, '#d8d6cf', 0), pipe(F.at3(4.35, 0.07, 0), F.at3(4.35, 0.07, 1.75), 0.02, '#9b978d', 4), pipe(F.at3(3.75, 0.07, 0), F.at3(3.75, 0.07, 2.4), 0.03, '#4c4a45', 4), bar(F, 3.68, 3.82, 2.0, 2.2, 0.12, '#cfccc4', 0)]),
    slab(cooler.a0, cooler.b0, cooler.a1, cooler.b1, cooler.y0, cooler.y1, COOLER), ...nearOnly([
      slab(cooler.a0 + 0.08, cooler.b0 + 0.08, cooler.a1 - 0.08, cooler.b1 - 0.08, cooler.y0 - 0.12, cooler.y0, IRON), bar(G, 0.05, G.length - 0.05, cooler.y0 + 0.05, cooler.y1 - 0.05, 0.02, COIL, 0), bar(C, 0, C.length, cooler.y0 + 0.25, cooler.y0 + 0.28, 0.015, '#9ba09c', 0), bar(C, C.length - 0.05, C.length, cooler.y0, cooler.y1, 0.03, STEEL, 0), bar(C, 0, 0.05, cooler.y0, cooler.y1, 0.03, STEEL, 0),
      ...[cooler.a0 + 0.06, cooler.a1 - 0.06].flatMap((a) => [cooler.b0 + 0.06, 0.15, cooler.b1 - 0.06].map((b) => slab(a - 0.04, b - 0.04, a + 0.04, b + 0.04, top, cooler.y0, '#8f9696'))),
      ...[-0.5, 0.8].flatMap((b) => { const c = ab(-9.3, b); return [loft(circle(c, 0.42, 12), cooler.y1, circle(c, 0.4, 12), cooler.y1 + 0.12, '#a9aca7'), loft(circle(c, 0.34, 12), cooler.y1 + 0.12, circle(c, 0.34, 12), cooler.y1 + 0.13, IRON)]; }),
      pipe(at(-10, -1.4, 2.8), at(-10, -1.4, 3.7), 0.025, '#9c4a34', 4), pipe(at(-10, -1.4, 3.7), at(-10, -1.1, 3.7), 0.025, '#9c4a34', 4),
    ]), lines(G, 0.08, G.length - 0.08, cooler.y0 + 0.08, cooler.y1 - 0.08, 0.02, 'courses', 0.07, 0.02, '#55534f'),
  ];
};

const yard = (): RoofPart[] => {
  const [x0, z0] = YARD.bend, [x1, z1] = YARD.end, FACE = wall([A, z0], YARD.bend, [10, -5]), SLANT = wall(YARD.bend, YARD.end, [13, -8]), top = DECK + 0.03;
  const treads = [SOUTH_STEPS, NORTH_STEPS, WEST_STEPS].flatMap((f) => f.map(({ outline, top: t }) => plate(outline, t < 0.1 ? -0.2 : t - 0.18, t, t < 0.1 ? CONCRETE : WALLSTONE)));
  const pave: AB[] = [[YARD.west + 0.1, -B - 0.05], [YARD.west + 0.1, YARD.annex[1]], [YARD.annex[0], YARD.annex[1]], [YARD.annex[0], YARD.north + 0.1], [YARD.east - 0.05, YARD.north + 0.1], [YARD.east - 0.05, z1 - 0.1], [x1 + 0.05, z1 - 0.1], [x0 + 0.05, z0 - 0.25], [A + 0.05, z0 - 0.25], [A + 0.05, -B - 0.05]];
  const deck: AB[] = [[A - 0.05, -0.95], [10.62, z0 + 0.12], [10.55, z0 - 0.2], [A - 0.05, z0 - 0.2]], posts: AB[] = [[8.1, -1.15], [9.4, -2.45], [10.75, z0 - 0.1], [x0 - 0.02, z0 - 0.12], ...[0.24, 0.48, 0.72, 0.965].map((t): AB => [x0 + (x1 - x0) * t - 0.1, z0 + (z1 - z0) * t - 0.08])];
  const rail = (y: number, r: number): RoofPart[] => posts.slice(1).map((q, i) => pipe(at(...posts[i]!, y), at(...q, y), r, IRON, 5));
  const tag = (i: number, w: number): RoofPart[] => { const [a, b] = posts[i]!, P = wall([a - w / 2, b + 0.06], [a + w / 2, b + 0.06], [a, b - 1]); return [bar(P, 0, w, 1.42, 1.98, 0.02, '#e4e2dc', 0), bar(P, 0.02, w - 0.02, 1.62, 1.75, 0.026, '#33343a', 0), bar(P, 0.09, w - 0.09, 1.82, 1.93, 0.026, '#4b4c52', 0)]; };
  return [
    plate(pave, 0.8, DECK, PAVER), ...treads,
    ...concrete(FACE, 0, FACE.length, 0.93, WALLSTONE), ...concrete(SLANT, 0, SLANT.length, 0.93, WALLSTONE), bar(FACE, 0, FACE.length, 0.9, 0.95, 0.04, COPING, -0.3), bar(SLANT, 0, SLANT.length, 0.9, 0.95, 0.04, COPING, -0.3),
    ...nearOnly([
      ...range(15).map((i) => slab(4.4 + i * 0.6, -6.2, 4.42 + i * 0.6, -B - 0.08, DECK - 0.02, DECK + 0.004, '#746c63')), ...[-5.6, -5.0, -4.4].map((b) => slab(YARD.west + 0.2, b, 12.1, b + 0.02, DECK - 0.02, DECK + 0.004, '#746c63')),
      ...range(9).map((i) => slab(13.4 + i * 0.6, -10.05, 13.42 + i * 0.6, Math.max(-9.75, z0 - ((13.4 + i * 0.6 - x0) * (z0 - z1)) / (x1 - x0) - 0.4), DECK - 0.02, DECK + 0.004, '#746c63')), ...[-9.4, -8.8, -8.2, -7.6, -7.0].map((b) => slab(13.1, b, Math.min(18.9, x0 + ((z0 - b) * (x1 - x0)) / (z0 - z1) - 0.4), b + 0.02, DECK - 0.02, DECK + 0.004, '#746c63')),
      ...[[2.75, 0.34, 0.085], [3.35, 0.2, 0.05]].flatMap(([s, y, r]) => [F8(FACE, s!, y!, r! + 0.03, 0.045, '#9a9188'), F8(FACE, s!, y!, r!, 0.052, '#1f1c1a')]), bar(SLANT, 4.3, 4.32, 0, 0.93, 0.036, '#4e463f'), bar(FACE, 2.2, 2.8, 0.05, 0.3, 0.034, '#958b80'),
    ]),
    plate(deck, 0.8, 0.93, IRON), ...nearOnly([...boardsOf(deck), slab(8.12, -1.85, 8.3, -1.65, -0.1, 0.8, '#1f1d1c'), slab(8.12, -1.78, 8.28, -1.72, 0.93, 1.45, IRON), slab(8.03, -1.95, 8.07, -1.55, 0.95, 1.46, '#8b8d86')]),
    ...rail(top + 0.98, 0.028), ...rail(top + 0.5, 0.022), ...nearOnly([...posts.map((p) => pipe(at(...p, 0.85), at(...p, top + 1.0), 0.026, IRON, 6)), ...tag(0, 0.3), ...tag(3, 0.3), ...tag(5, 0.3)]),
  ];
};
const F8 = (F: Face, s: number, y: number, r: number, out: number, colour: string): RoofPart => F.solid(range(8).map((i): Pt => [s + r * Math.cos((i * Math.PI) / 4), y + r * Math.sin((i * Math.PI) / 4)]), 0, out, colour);
const boardsOf = (deck: readonly AB[]): RoofPart[] => {
  const [p, q] = [deck[0]!, deck[1]!], back = deck[3]![1], n = 15;
  return range(n).map((i) => { const u = i / n, v = (i + 0.9) / n, f = (t: number): AB => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]; return plate([[f(u)[0], back], f(u), f(v), [f(v)[0], back]], 0.92, 0.965, WOOD[i % 3]!); }).slice(0, n - 1);
};

const roof = (): RoofPart[] => {
  const ring = (y0: number, y1: number, out: number, colour: string): RoofPart[] => { const i = 0.22; return [slab(-A - out, B - i, A + out, B + out, y0, y1, colour), slab(-A - out, -B - out, A + out, i - B, y0, y1, colour), slab(-A - out, i - B, i - A, B - i, y0, y1, colour), slab(A - i, i - B, A + out, B - i, y0, y1, colour)]; };
  const vent = (a: number, b: number, r: number, h: number): RoofPart => { const c = ab(a, b); return loft(circle(c, r, 8), 9.2, circle(c, r, 8), 9.2 + h, '#6b6e70'); };
  return [
    slab(0.1 - A, 0.1 - B, A - 0.1, B - 0.1, 9.0, 9.24, ROOF), ...ring(9.06, 9.17, 0.07, EDGE_FOOT), ...ring(9.17, 9.42, 0.17, EDGE),
    ...nearOnly([vent(3.6, -1.4, 0.13, 0.4), vent(4.2, 2.4, 0.12, 0.5), pipe(at(4.2, 2.4, 9.65), at(4.55, 1.9, 9.75), 0.1, '#a7abad', 6), vent(-3.4, 0.5, 0.1, 0.25), vent(-7.3, 1.9, 0.1, 0.2), slab(-5.15, -3.5, -5.0, -1.2, 9.24, 9.34, '#54585a'), slab(-7.6, -2.45, -5.15, -2.3, 9.24, 9.34, '#54585a'),
      slab(3.75, B + 0.02, 4.0, B + 0.3, 9.36, 9.46, '#d9dad8'), ...range(5).map((i) => slab(-7.7 + i * 3.1, 0.35 - B, -7.67 + i * 3.1, B - 0.35, 9.23, 9.247, '#777b7e'))]),
  ];
};

const on = (...points: AB[]): LocalXZ[] => points.map(([a, b]) => ab(a, b));

export default {
  osm: 'w804457478',
  name: 'Electrometallurgy Lab',
  style: 'blank', wall: BRICK, roof: ROOF, trim: FRAME, glass: GLASS,
  surface: 'brick', mortar: MORTAR,
  wallColours: [
    { walls: on([A, 0]), colour: EAST_BRICK },
    { parts: on([6, -5], [18, -9.8], ...[SOUTH_STEPS, NORTH_STEPS, WEST_STEPS].flatMap((f) => f.slice(1).map(({ outline }): AB => [(outline[0]![0] + outline[2]![0]) / 2, (outline[0]![1] + outline[2]![1]) / 2]))), colour: WALLSTONE, minLength: 0.1 },
    { parts: on([-12, 0]), colour: CONCRETE, minLength: 0.1 },
  ],
  roofParts: [...south(), ...strip(), ...east(), ...north(), ...west(), ...lowBlock(), ...yard(), ...roof()],
} satisfies BuildingProfile;
