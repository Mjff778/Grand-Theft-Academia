import type { CrystalPoint } from '../appearance/parts/crystal.ts';
import type { StripWindow } from '../appearance/parts/strip-windows.ts';
import type { BuildingProfile, RoofPart } from '../appearance/profile.ts';
import type { WallSurface } from '../wall-surface.ts';
import {
  ab, BLOCK, CORNER, E, exact, FLIGHT, HOUSE, JOINT, LANDING, LOFT_BACK, LOFT_N, LOFT_TOP, N, PARAPET, PIER, PORCH, RAMP, rect, RISERS, S, SKIN, TOWER, TREAD, W, WEST_BACK, WEST_TOP, WEST_TOWER, type AB,
} from './kit/bancroft-building-plan.ts';
import { nearOnly } from './kit/near-only.ts';


const BRICK = '#7f4e41', MORTAR = '#9c8d81', RUDDY = '#7c4335', BUFF = '#896856', PINK = '#9c8f8c', PINK_JOINT = '#827673', LIME = '#c4bdb1', STONE = '#cbc6bb', BROWNSTONE = '#7b6357', BROWN_JOINT = '#93806f', TILE = '#6e3a2d', SLATE = '#51545a';
const WHITE = '#dcd8ce', SILVER = '#b9bcba', BRONZE = '#3a322d', BLACK = '#26282a', COPING = '#d9d8d3', CAP = '#4a4744', METAL = '#bcc3c7', STEEL = '#b4babd', LATTICE = '#878e92', TOWER_METAL = '#4b5257', COPPER = '#6f7a6c', LOUVRE = '#5c6063';
const GRAVEL = '#8d877c', ROOF = '#9a9f9f', DUCT = '#c3c8c9', CONCRETE = '#aaa79e';
const GREEN = '#6f8f86', TEAL = '#4a605b', DARK = '#2f3a3d', SKY = '#46525a', SHEET = '#8b8c84';
const BLINDS = [TEAL, GREEN, TEAL, DARK, GREEN] as const;

type Range = readonly [number, number];
type Hole = readonly [u0: number, u1: number, y0: number, y1: number];
const range = (k: number): number[] => Array.from({ length: k }, (_, i) => i);
const on3 = ([a, b]: AB, y: number): CrystalPoint => { const [x, z] = exact(a, b); return [x, y, z]; };
const prism = (at: readonly AB[], y0: number, y1: number, colour: string): RoofPart => ({ type: 'block', outline: at.map(([a, b]) => ab(a, b)), y: y0, height: y1 - y0, colour });
const slab = (a0: number, b0: number, a1: number, b1: number, y0: number, y1: number, colour: string): RoofPart => prism(rect(Math.min(a0, a1), Math.min(b0, b1), Math.max(a0, a1), Math.max(b0, b1)), y0, y1, colour);
interface Look { surface?: WallSurface; mortar?: string; closed?: boolean }
const LAID: Look = { surface: 'brick', mortar: MORTAR }, ASHLAR: Look = { surface: 'stone', mortar: PINK_JOINT }, ROUGH: Look = { surface: 'rough-stone', mortar: BROWN_JOINT };
const course = (path: readonly AB[], y0: number, y1: number, depth: number, colour: string, look: Look = {}): RoofPart => ({ type: 'wallCourse', path: path.map(([a, b]) => ab(a, b)), y: y0, height: y1 - y0, depth, colour, ...look });
const hull = (corners: CrystalPoint[], colour: string): RoofPart & { type: 'crystal' } => ({ type: 'crystal', colour, corners });
const loft = (foot: readonly AB[], y0: number, head: readonly AB[], y1: number, colour: string): RoofPart => hull([...foot.map((p) => on3(p, y0)), ...head.map((p) => on3(p, y1))], colour);
const circle = (a: number, b: number, r: number, k = 10): AB[] => range(k).map((i): AB => { const q = (2 * Math.PI * (i + 0.5)) / k; return [a + r * Math.cos(q), b + r * Math.sin(q)]; });
const post = (a: number, b: number, r: number, y0: number, y1: number, colour: string, k = 10): RoofPart => loft(circle(a, b, r, k), y0, circle(a, b, r, k), y1, colour);
const pipe = (p: CrystalPoint, q: CrystalPoint, r: number, colour: string, k = 5): RoofPart => {
  const d = [q[0] - p[0], q[1] - p[1], q[2] - p[2]] as const, l = Math.hypot(...d), [x, y, z] = [d[0] / l, d[1] / l, d[2] / l], h = Math.hypot(x, z);
  const u = h > 0.01 ? [z / h, 0, -x / h] as const : [1, 0, 0] as const, v = [y * u[2] - z * u[1], z * u[0] - x * u[2], x * u[1] - y * u[0]] as const;
  return hull([p, q].flatMap((m) => range(k).map((i): CrystalPoint => { const t = (2 * Math.PI * (i + 0.5)) / k, g = r * Math.cos(t), f = r * Math.sin(t); return [m[0] + g * u[0] + f * v[0], m[1] + g * u[1] + f * v[1], m[2] + g * u[2] + f * v[2]]; })), colour);
};
const run = (points: readonly CrystalPoint[], r: number, colour: string): RoofPart[] => points.slice(1).map((q, i) => pipe(points[i]!, q, r, colour));

interface Side { at(u: number, t: number): AB; dir: 1 | -1 }
const south = (b: number): Side => ({ at: (u, t) => [u, b + t], dir: 1 }), north = (b: number): Side => ({ at: (u, t) => [u, b - t], dir: -1 });
const east = (a: number): Side => ({ at: (u, t) => [a + t, u], dir: -1 }), west = (a: number): Side => ({ at: (u, t) => [a - t, u], dir: 1 });
const ends = (F: Side, u0: number, u1: number, t: number): [AB, AB] => (F.dir > 0 ? [F.at(u0, t), F.at(u1, t)] : [F.at(u1, t), F.at(u0, t)]);
const solid = (F: Side, pts: readonly Range[], t0: number, t1: number, colour: string): RoofPart & { type: 'crystal' } => hull([t0, t1].flatMap((t) => pts.map(([u, y]) => on3(F.at(u, t), y))), colour);
const bar = (F: Side, u0: number, u1: number, y0: number, y1: number, out: number, colour: string, from = -0.1): RoofPart & { type: 'crystal' } => solid(F, [[u0, y0], [u1, y0], [u1, y1], [u0, y1]], from, out, colour);
const ROUNDING = 0.05;
function skin(F: Side, u0: number, u1: number, y0: number, y1: number, deep: number, colour: string, look: Look, holes: readonly Hole[] = []): RoofPart[] {
  const out: RoofPart[] = [], put = (p: number, q: number, v0: number, v1: number): void => { if (q - p > 0.02 && v1 - v0 > 0.02) out.push(course(ends(F, p, q, 0), v0, v1, deep, colour, look)); };
  let at = u0;
  for (const p of [...new Set(holes.map((h) => h[0]))].sort((x, y) => x - y)) {
    const column = holes.filter((h) => h[0] === p).sort((x, y) => x[2] - y[2]), q = column[0]![1];
    put(at, p, y0, y1);
    let v = y0;
    for (const h of column) { put(p, q, v, h[2]); v = h[3]; }
    put(p, q, v, y1);
    at = q;
  }
  put(at, u1, y0, y1);
  return out;
}
const band = (F: Side, u0: number, u1: number, y0: number, y1: number, out: number, colour: string): RoofPart => course(ends(F, u0, u1, out), y0, y1, Math.max(0.15, out + 0.1), colour);
const pane = (F: Side, u0: number, u1: number, y0: number, y1: number, t: number, glass: string, lights?: readonly number[]): StripWindow => { const [left, right] = ends(F, u0, u1, t); return { left: ab(...left), right: ab(...right), y: y0, height: y1 - y0, glass, ...(lights ? { lights: F.dir > 0 ? lights : [...lights].reverse() } : {}) }; };
const strip = (windows: StripWindow[], colour: string, o: { bar?: number; deep?: number } = {}): RoofPart => ({ type: 'stripWindows', windows, colour, glass: DARK, ...o });
function overArch(F: Side, u0: number, u1: number, spring: number, rise: number, top: number, t0: number, t1: number, colour: string, k = 6): RoofPart[] {
  const at = (i: number): Range => { const q = (Math.PI * i) / k; return [(u0 + u1) / 2 - ((u1 - u0) / 2) * Math.cos(q), spring + rise * Math.sin(q)]; };
  return range(k).map((i) => { const p = at(i), q = at(i + 1); return solid(F, [p, q, [q[0], top], [p[0], top]], t0, t1, colour); });
}
function ring(F: Side, u0: number, u1: number, spring: number, rise: number, deep: number, out: number, colours: readonly string[], k = 7): RoofPart[] {
  const c = (u0 + u1) / 2, r = (u1 - u0) / 2, p = (g: number, i: number): Range => { const q = (Math.PI * i) / k; return [c - (r + g) * Math.cos(q), spring + (rise + g) * Math.sin(q)]; };
  return range(k).map((i) => solid(F, [p(0, i), p(0, i + 1), p(deep, i + 1), p(deep, i)], -0.03, out, colours[i % colours.length]!));
}

const FRONT = south(S), COLUMN = (i: number): number => -24.48 + 2.94 * i, SPLIT = 14.2, STRINGS = [10.1, 9.45] as const;
const BIG: readonly Range[] = [[-25.6, -21.1], [-7.68, -2.85]], SMALL = [-18.95, -12.7, -9.78] as const, RECESS: Range = [-17.2, -14.75];
const UPPER = [[10.1, 12.05], [6.4, 8.35]] as const, BEHIND_BOX = [2, 3, 4];

function porthole(F: Side, u: number, glass: string): RoofPart[] {
  const y = 14.15, r = 0.68, k = 12, disc = (g: number): Range[] => range(k).map((i): Range => { const q = (2 * Math.PI * (i + 0.5)) / k; return [u + g * Math.cos(q), y + g * Math.sin(q)]; });
  const [from, to] = [on3(F.at(u, 0.06), y - r), on3(F.at(u, 0.06), y + r)];
  return [
    band(F, u - 1.075, u + 1.075, 13.2, SPLIT, 0.025, LIME), { ...solid(F, disc(r - 0.05), -0.02, 0.06, SILVER), glass, bands: [{ from, to, width: 2 * r }] },
    ...nearOnly([solid(F, disc(r), -0.02, 0.05, SILVER), bar(F, u - 0.02, u + 0.02, y - r + 0.08, y + r - 0.08, 0.13, SILVER)]),
  ];
}
function westFront(): RoofPart[] {
  const out: RoofPart[] = [], windows: StripWindow[] = [], deep: StripWindow[] = [], fine: RoofPart[] = [];
  const upper = range(8).flatMap((i) => UPPER.filter((_, k) => k === 0 || !BEHIND_BOX.includes(i)).map(([y0, y1]): Hole => [COLUMN(i) - 0.575, COLUMN(i) + 0.575, y0, y1]));
  out.push(
    ...skin(FRONT, W + CORNER, JOINT, 0, 5.03, WEST_BACK, PINK, ASHLAR, [...BIG.map(([p, q]): Hole => [p, q, 1.76, 4.77]), ...SMALL.map((u): Hole => [u - 0.6, u + 0.6, 1.72, 3.75]), [RECESS[0], RECESS[1], 0, 4.45]]),
    ...skin(FRONT, W + CORNER, JOINT, 5.03, SPLIT, WEST_BACK, PINK, ASHLAR, upper), ...skin(FRONT, W + CORNER, JOINT, SPLIT, WEST_TOP, WEST_BACK, BRICK, LAID),
    ...([[0, SPLIT, PINK, ASHLAR], [SPLIT, WEST_TOP, BRICK, LAID]] as const).map(([y0, y1, colour, look]) => course([[W, S], [W + CORNER, S]], y0, y1, 0.16, colour, look)),
    slab(W + 0.3, S - WEST_BACK - 0.1, JOINT, S - 0.3, WEST_TOP - 0.3, WEST_TOP + 0.05, GRAVEL),
    band(FRONT, W - 0.02, JOINT, 12.95, 13.05, 0.03, LIME), band(FRONT, W - 0.02, JOINT, SPLIT - 0.05, SPLIT + 0.05, 0.03, LIME),
  );
  range(8).forEach((i) => out.push(...porthole(FRONT, COLUMN(i), BLINDS[(i * 3) % 5]!)));
  for (const u of [COLUMN(1) + 1.47, COLUMN(3) + 1.47, COLUMN(5) + 1.47]) out.push(course([[u - 0.375, S + 0.03], [u + 0.375, S + 0.03]], 5.67, 12.95, 0.06, BRICK, LAID), ...STRINGS.map((y) => band(FRONT, u - 0.4, u + 0.4, y, y + 0.1, 0.05, LIME)));
  upper.forEach(([p, q, y0, y1], i) => { windows.push(pane(FRONT, p, q, y0, y1, -0.2, BLINDS[i % 5]!)); fine.push(bar(FRONT, p - 0.12, q + 0.12, y0 - 0.12, y0, 0.07, LIME, -0.2)); });
  for (const [p, q] of BIG) {
    deep.push(pane(FRONT, p + 0.05, q - 0.05, 1.76, 4.77, -0.7, p < -20 ? DARK : GREEN, [1, 1, 1, 1]));
    out.push(bar(FRONT, p - 0.25, q + 0.25, 4.77, 5.03, 0.04, LIME, -0.65), bar(FRONT, p - 0.25, q + 0.25, 1.58, 1.76, 0.08, LIME, -0.7));
    out.push(course([[p + 0.04, S - 0.01], [p + 0.04, S - 0.72]], 1.76, 4.77, 0.05, BRICK, LAID), course([[q - 0.04, S - 0.72], [q - 0.04, S - 0.01]], 1.76, 4.77, 0.05, BRICK, LAID));
  }
  SMALL.forEach((u, i) => { windows.push(pane(FRONT, u - 0.6, u + 0.6, 1.72, 3.75, -0.2, [TEAL, DARK, GREEN][i]!)); fine.push(bar(FRONT, u - 0.72, u + 0.72, 1.6, 1.72, 0.07, LIME, -0.2)); });
  return [...out, strip(windows, SILVER, { deep: 0.06 }), strip(deep, SILVER, { bar: 0.08, deep: 0.08 }), ...nearOnly(fine)];
}

function porch(): RoofPart[] {
  const [a0, a1, b1] = [PIER.a0, -10.35, PIER.b1], foot = 4.55, top = 9.3, box: AB[] = [[a0, S], [a0, b1], [a1, b1], [a1, S]], Fs = south(b1), Fe = east(a1), Fw = west(a0), y = LANDING.top;
  const step = (i: number): RoofPart => slab(FLIGHT[0], LANDING.b1 + (i - 1) * TREAD - 0.06, FLIGHT[1], LANDING.b1 + i * TREAD, 0, y * (1 - i / RISERS), CONCRETE);
  const rail = (a: number): RoofPart[] => {
    const at = (b: number, h: number): CrystalPoint => on3([a, b], h), end = LANDING.b1 + (RISERS - 1) * TREAD;
    return [...run([at(LANDING.b1 - 0.1, y + 0.9), at(end, 1.05)], 0.028, BLACK), ...nearOnly([...run([at(LANDING.b1 - 0.1, y + 0.5), at(end, 0.65)], 0.02, BLACK), pipe(at(LANDING.b1 - 0.1, y), at(LANDING.b1 - 0.1, y + 0.9), 0.028, BLACK), pipe(at(end, 0), at(end, 1.05), 0.028, BLACK)])];
  };
  const level = (p: AB, q: AB): RoofPart[] => { const n = Math.max(1, Math.round(Math.hypot(q[0] - p[0], q[1] - p[1]) / 1.2)); return [pipe(on3(p, y + 0.95), on3(q, y + 0.95), 0.028, BLACK), ...nearOnly([pipe(on3(p, y + 0.5), on3(q, y + 0.5), 0.02, BLACK), ...range(n + 1).map((i) => { const c: AB = [p[0] + ((q[0] - p[0]) * i) / n, p[1] + ((q[1] - p[1]) * i) / n]; return pipe(on3(c, y), on3(c, y + 0.95), 0.028, BLACK); })])]; };
  return [
    course(box, foot + 0.45, top - 0.13, 0.35, PINK, ASHLAR), course(box.map(([a, b], i): AB => [a + (i < 2 ? -0.03 : 0.03), i === 1 || i === 2 ? b + 0.03 : b]), foot, foot + 0.45, 0.6, LIME),
    course(box.map(([a, b], i): AB => [a + (i < 2 ? -0.05 : 0.05), i === 1 || i === 2 ? b + 0.05 : b]), top - 0.13, top, 0.45, COPING), slab(a0 + 0.2, S - 0.05, a1 - 0.2, b1 - 0.2, foot + 0.05, foot + 0.3, LIME), slab(a0 + 0.2, S - 0.05, a1 - 0.2, b1 - 0.2, foot + 0.28, top - 0.2, GRAVEL),
    strip([pane(Fs, a0 + 0.04, a0 + 0.95, 6.15, 8.45, 0, GREEN), pane(Fw, b1 - 0.95, b1 - 0.04, 6.15, 8.45, 0, TEAL), pane(Fs, a1 - 0.95, a1 - 0.04, 6.15, 8.45, 0, TEAL), pane(Fe, b1 - 0.95, b1 - 0.04, 6.15, 8.45, 0, GREEN)], SILVER),
    ...nearOnly([[a0, a0 + 1.05], [a1 - 1.05, a1]].map(([p, q]) => bar(Fs, p!, q!, 6.03, 6.15, 0.06, LIME))),
    course([[PIER.a0, PIER.b0], [PIER.a0, b1], [PIER.a1, b1], [PIER.a1, PIER.b0], [PIER.a0, PIER.b0]], 0.95, foot, 0.3, PINK, ASHLAR), slab(PIER.a0 - 0.02, PIER.b0 - 0.02, PIER.a1 + 0.02, b1 + 0.02, 0, 0.95, LIME),
    post(-10.48, 17.9, 0.23, 0, foot, LIME, 12),
    slab(LANDING.a0, S - 0.75, LANDING.a1, LANDING.b1, 0, y, CONCRETE), ...range(RISERS - 1).map((i) => step(i + 1)), slab(FLIGHT[0], LANDING.b1 + (RISERS - 1) * TREAD - 0.06, FLIGHT[1], LANDING.b1 + RISERS * TREAD, -0.2, 0.02, CONCRETE),
    ...rail(FLIGHT[0] + 0.06), ...rail(FLIGHT[1] - 0.06),
    ...level([LANDING.a0 + 0.1, S + 0.2], [LANDING.a0 + 0.1, PIER.b0 - 0.1]), ...level([FLIGHT[1] + 0.1, LANDING.b1 - 0.1], [LANDING.a1, LANDING.b1 - 0.1]),
    strip([pane(FRONT, ...RECESS, y, 2.96, -0.7, DARK, [1, 1.25, 1.25]), pane(FRONT, ...RECESS, 2.96, 4.45, -0.7, DARK, [1, 1.25, 1.25])], BRONZE, { bar: 0.12, deep: 0.08 }),
    ...nearOnly([-15.75, -15.55].map((u) => bar(FRONT, u - 0.02, u + 0.02, 1.75, 2.3, -0.56, SILVER, -0.63))),
    bar(west(PIER.a0), 17.25, 17.75, 2.1, 2.9, 0.03, '#d6d6d2'),
  ];
}
function ramp(): RoofPart[] {
  const { a1, b1 } = RAMP, a0 = LANDING.a1, y = LANDING.top, wide = b1 - 0.2, h = (a: number): number => (y * (a1 - a)) / (a1 - a0);
  const wedge = (p: number, q: number, up: number, colour: string): RoofPart => hull([on3([a0, p], 0), on3([a0, q], 0), on3([a1, p], 0), on3([a1, q], 0), on3([a0, p], y + up), on3([a0, q], y + up), on3([a1, p], 0.02 + up), on3([a1, q], 0.02 + up)], colour);
  const at = (a: number, up: number): CrystalPoint => on3([a, b1 - 0.1], h(a) + up);
  return [wedge(S - 0.02, wide, 0, CONCRETE), wedge(wide, b1, 0.14, LIME), pipe(at(a0, 1.0), at(a1, 1.0), 0.028, BLACK), ...nearOnly([pipe(at(a0, 0.62), at(a1, 0.62), 0.02, BLACK), ...range(9).map((i) => { const a = a0 + ((a1 - a0) * i) / 8; return pipe(at(a, 0.1), at(a, 1.0), 0.026, BLACK); })])];
}

const RIDGE = { b0: -6.9, b1: 9.2, t0: -4.2, t1: 6.5, foot: 16.85, top: 20.8 } as const;
function westWall(): RoofPart[] {
  const F = west(W - ROUNDING), { b0, b1, t0, t1, foot, top } = RIDGE, strings = (p: number, q: number): RoofPart[] => [13, ...STRINGS, 5.7].filter((y) => y < 12.9 || p < -7 || q > 9.5).map((y) => band(F, p, q, y - 0.05, y + 0.05, 0.03, LIME));
  return [
    course([[W - 0.08, b0], [W - 0.08, b1]], 12.95, foot, 0.1, METAL, { surface: 'siding' }), solid(F, [[b0, foot], [b1, foot], [t1, top], [t0, top]], -0.2, 0.03, METAL),
    { type: 'scoreLines', faces: [[on3(F.at(b0, 0.03), foot), on3(F.at(b1, 0.03), foot), on3(F.at(t1, 0.03), top), on3(F.at(t0, 0.03), top)]], dir: 'courses', pitch: 0.3, width: 0.05, colour: '#aeb5b9' },
    bar(F, -2.2, 4.4, 13, 14.9, 0.05, LOUVRE), ...nearOnly(range(10).map((i) => bar(F, -2.2, 4.4, 13.04 + i * 0.19, 13.12 + i * 0.19, 0.09, '#7d8285'))),
    course([[W - 0.08, -3.2], [W - 0.08, 6]], 0, 12.95, 0.1, PINK, ASHLAR), ...strings(N, -3.2), ...strings(6, S - 0.02), band(F, N, b0, 12.95, 13.05, 0.03, LIME), band(F, b1, S - 0.02, 12.95, 13.05, 0.03, LIME),
  ];
}
function westNorth(): RoofPart[] {
  const F = north(N - ROUNDING), free = [0, 4, 5, 6, 7], windows: StripWindow[] = [], fine: RoofPart[] = [];
  free.forEach((i, k) => ([...UPPER, [2.7, 4.65]] as const).forEach(([y0, y1], j) => { const u = COLUMN(i); windows.push(pane(F, u - 0.575, u + 0.575, y0, y1, 0.02, BLINDS[(k + j * 2) % 5]!)); fine.push(bar(F, u - 0.7, u + 0.7, y0 - 0.12, y0, 0.12, LIME)); }));
  return [...[0, 1, 4, 5, 6, 7].flatMap((i) => porthole(F, COLUMN(i), BLINDS[i % 5]!)), strip(windows, SILVER), ...nearOnly(fine), ...[13, ...STRINGS].flatMap((y) => [band(F, W, -22.8, y - 0.05, y + 0.05, 0.03, LIME), band(F, -14, JOINT, y - 0.05, y + 0.05, 0.03, LIME)])];
}
function rack(a0: number, a1: number, b: number, y0: number, seed: number): RoofPart[] {
  const n = 8, top = 27, at = (i: number): number => a0 + ((a1 - a0) * i) / (n - 1), b2 = b + (b > 0 ? -0.9 : 0.9);
  return [
    ...range(n).map((i) => pipe(on3([at(i), b], y0), on3([at(i), b], top - ((i * 5 + seed) % 3) * 0.3), 0.15, STEEL)),
    ...[a0 - 0.45, a1 + 0.45].flatMap((a) => [slab(a - 0.09, b2 - 0.09, a + 0.09, b2 + 0.09, y0 - 0.2, top - 1.1, LATTICE), ...nearOnly([slab(a - 0.08, b + 0.35 * Math.sign(b) - 0.08, a + 0.08, b + 0.35 * Math.sign(b) + 0.08, y0 - 0.2, top - 1.1, LATTICE), ...[22.6, 25.6].map((y) => slab(a - 0.06, Math.min(b2, b + 0.35 * Math.sign(b)), a + 0.06, Math.max(b2, b + 0.35 * Math.sign(b)), y, y + 0.14, LATTICE))])]),
    slab(a0 - 0.5, b2 - 0.08, a1 + 0.5, b2 + 0.08, 25.6, 25.82, LATTICE),
    ...nearOnly([slab(a0 - 0.5, b2 - 0.08, a1 + 0.5, b2 + 0.08, 22.6, 22.82, LATTICE), ...[22.6, 25.6].map((y) => slab(a0 - 0.5, b + 0.27 * Math.sign(b), a1 + 0.5, b + 0.4 * Math.sign(b), y, y + 0.18, LATTICE)), pipe(on3([a0 - 0.45, b2], y0 + 0.1), on3([a1 + 0.45, b2], 22.6), 0.03, LATTICE, 4), pipe(on3([a1 + 0.45, b2], 22.8), on3([a0 - 0.45, b2], 25.6), 0.03, LATTICE, 4)]),
  ];
}
function westRoof(): RoofPart[] {
  const { b0, b1, t0, t1, foot, top } = RIDGE, a0 = W + 0.1, a1 = JOINT - 0.12, F = east(JOINT), c = -12.3;
  const seam = (p: number, y: number, q: number, z: number, lean: 1 | -1): CrystalPoint[] => { const pts = [on3([a0, p], y), on3([a1, p], y), on3([a1, q], z), on3([a0, q], z)]; return lean > 0 ? pts : pts.reverse(); };
  const edge = (path: AB[]): RoofPart => course(path, WEST_TOP - 0.02, WEST_TOP + 0.28, 0.35, COPING);
  const slot = (k: 1 | -1): RoofPart => { const at = (q: number, a: number, out: number): CrystalPoint => { const b = k > 0 ? b1 + (t1 - b1) * q : b0 + (t0 - b0) * q; return on3([a, b + k * out], foot + (top - foot) * q); }; return hull([-0.1, 0.03].flatMap((o) => [at(0.02, c - 0.65, o), at(0.02, c + 0.65, o), at(0.55, c + 0.65, o), at(0.55, c - 0.65, o)]), LOUVRE); };
  return [
    hull([a0, a1].flatMap((a) => [on3([a, b0], WEST_TOP - 0.05), on3([a, b1], WEST_TOP - 0.05), on3([a, b0], foot), on3([a, b1], foot), on3([a, t0], top), on3([a, t1], top)]), METAL),
    { type: 'scoreLines', faces: [seam(b1, foot, t1, top, 1), seam(b0, foot, t0, top, -1)], dir: 'ribs', pitch: 0.5, width: 0.06, out: 0.03, colour: '#b3babe' }, slot(1), slot(-1),
    slab(a0 + 0.2, t0 + 0.25, a1, t1 - 0.25, top - 0.1, top + 0.05, GRAVEL), ...[t0 + 0.12, t1 - 0.12].map((b) => slab(W + 0.05, b - 0.14, JOINT, b + 0.14, top - 0.08, top + 0.12, COPING)),
    slab(W + 0.3, N + 0.3, JOINT - 0.2, b0 + 0.2, WEST_TOP - 0.1, WEST_TOP + 0.05, GRAVEL), slab(W + 0.3, b1 - 0.2, JOINT - 0.2, S - 0.7, WEST_TOP - 0.1, WEST_TOP + 0.05, GRAVEL),
    edge([[W - 0.03, b1], [W - 0.03, S + 0.04], [JOINT + 0.03, S + 0.04]]), edge([[JOINT + 0.03, S + 0.04], [JOINT + 0.03, N - 0.03], [W - 0.03, N - 0.03], [W - 0.03, b0]]),
    solid(F, [[b0, WEST_TOP], [b1, WEST_TOP], [t1, top], [t0, top]], -0.15, 0.02, BRICK), ...([[b1, WEST_TOP + 0.2, t1, top], [t0, top, b0, WEST_TOP + 0.2]] as const).map(([p, y, q, z]) => solid(F, [[p, y], [q, z], [q, z + 0.18], [p, y + 0.18]], -0.25, 0.1, COPING)), bar(F, t0, t1, top, top + 0.15, 0.1, COPING, -0.3),
    strip([pane(F, -2.6, -0.6, 17.3, 19.6, 0.03, SHEET), pane(F, 2.6, 4.6, 17.3, 19.6, 0.03, SHEET)], WHITE, { bar: 0.14 }),
    ...rack(-25.1, -21.2, -3.2, top - 0.1, 0), ...rack(-25.1, -21.2, 5.4, top - 0.1, 1), ...rack(-7.4, -3.3, -3.2, top - 0.1, 2), ...rack(-7.4, -3.3, 5.4, top - 0.1, 0),
    ...nearOnly([slab(-15.2, 0.2, -14.1, 1.3, top, top + 0.35, COPING), ...[-22, -13, -6].map((a) => post(a, 12, 0.09, WEST_TOP, WEST_TOP + 0.45, STEEL, 6))]),
  ];
}

const FLOORS = [[5.7, 7.6], [8.95, 10.75], [12.1, 13.75]] as const, BAYS: readonly Range[] = [[5, 9.95], [11.3, 16.35]], SLITS: readonly Range[] = [[0, 0.95], [20.2, 21.15]], NARROW = [3.5, 17.7] as const;
const GROUND: readonly Range[] = [[5.8, 8.6], [12.4, 15.2]], ENTRY: Range = [-0.35, 1.25], SIDE_DOOR: Range = [20, 21.8], TOWER_FACES: readonly Range[] = [[JOINT, 2.45], [18.75, E]];
const steelBars = (F: Side, u0: number, u1: number, y0: number, y1: number, t: number): RoofPart[] => {
  const w = (u1 - u0) / 3, transom = y0 + (y1 - y0) * 0.68;
  return [bar(F, u0, u1, transom - 0.025, transom + 0.025, t + 0.09, BRONZE, t), ...range(3).flatMap((i) => [0.33, 0.78].map((f) => bar(F, u0 + (i + f) * w - 0.02, u0 + (i + f) * w + 0.02, y0, transom, t + 0.08, BRONZE, t)))];
};
const diamond = (F: Side, u: number, y: number, r: number, out: number): RoofPart => solid(F, [[u - r, y], [u, y - r], [u + r, y], [u, y + r]], 0, out, STONE);
function loftFront(): RoofPart[] {
  const F = FRONT, D = LOFT_BACK, out: RoofPart[] = [], windows: StripWindow[] = [], fine: RoofPart[] = [], low = 4.6;
  const holes: Hole[] = [[...ENTRY, 0, 2.95], ...NARROW.map((u): Hole => [u - 0.2, u + 0.2, 1.7, 3.2]), ...GROUND.map(([p, q]): Hole => [p, q, 1.85, 4]), [...SIDE_DOOR, 0, 2.8]];
  out.push(...skin(F, JOINT, E - 0.5, 0, low, D, BRICK, LAID, holes), course([[E - 0.5, S], [E, S], [E, S - D]], 0, low, 0.4, BRICK, LAID));
  const around = (p: number, q: number, y0: number, y1: number, t: number, cuts: readonly Range[], colour = STONE): void => { let at = p; for (const [c, d] of [...cuts, [q, q] as Range]) { if (c - at > 0.05) out.push(bar(F, at, c, y0, y1, t, colour)); at = d; } };
  const surrounds = GROUND.map(([p, q]): Range => [p - 0.7, q + 0.7]);
  around(JOINT, SIDE_DOOR[0], 0, 1.55, 0.05, [ENTRY, ...surrounds]); around(SIDE_DOOR[1], E + 0.05, 0, 0.95, 0.05, []);
  for (const [y0, y1] of [[3.4, 3.95], [4.2, 4.6]] as const) { around(JOINT, E + 0.04, y0, y1, 0.04, surrounds); out.push(band(east(E), S - 0.4, S + 0.03, y0, y1, 0.04, STONE)); }
  GROUND.forEach(([p, q], i) => {
    const [u0, u1] = surrounds[i]!;
    out.push(band(F, u0, p, 0, 4.72, 0.1, STONE), band(F, q, u1, 0, 4.72, 0.1, STONE), band(F, p, q, 4, 4.72, 0.1, STONE), band(F, p, q, 0, 1.85, 0.1, STONE), bar(F, u0 - 0.12, u1 + 0.12, 4.72, 4.86, 0.2, COPPER), bar(F, u0 - 0.2, u1 + 0.2, 4.86, 5.02, 0.34, COPPER));
    windows.push(pane(F, p, q, 1.85, 4, -0.38, DARK, [1, 2, 2, 1]));
    fine.push(bar(F, p, q, 3.27, 3.33, -0.28, BRONZE, -0.38), bar(F, p - 0.1, q + 0.1, 1.77, 1.87, 0.17, STONE, -0.35), bar(F, p + 0.55, q - 0.55, 4.24, 4.28, 0.115, '#8f8878', 0.05), bar(F, p + 0.2, p + 0.55, 4.16, 4.2, 0.115, '#8f8878', 0.05), bar(F, q - 0.55, q - 0.2, 4.16, 4.2, 0.115, '#8f8878', 0.05),
      ...[p, q].flatMap((u) => { const k = u === p ? -1 : 1; return [2.6, 3.4].map((y) => bar(F, u + k * 0.05, u + k * 0.69, y, y + 0.025, 0.112, '#a39b8b', 0.05)); }));
  });
  const NARROW_FACE = south(S - 0.1), PANEL = south(S - 0.16);
  TOWER_FACES.forEach(([p, q], i) => {
    const slit = SLITS[i]!, top = i ? TOWER.top : 16.9, hole: Hole = [slit[0], slit[1], 4.95, 13.2], end = i ? q - 0.5 : q;
    out.push(...skin(F, p, end, low, top, D, BRICK, LAID, [hole]), ...(i ? [course([[end, S], [E, S], [E, S - D]], low, top, 0.4, BRICK, LAID)] : []));
    windows.push(...([[4.95, 7.45], [8.05, 10.55], [11.15, 13.2]] as const).map(([y0, y1]) => pane(F, ...slit, y0, y1, -0.35, i ? DARK : SKY)));
    out.push(...[7.45, 10.55].map((y) => band(F, ...slit, y, y + 0.6, -0.27, BRONZE)), bar(F, slit[0] - 0.1, slit[1] + 0.1, 4.83, 4.95, 0.06, STONE, -0.35));
    const c = (slit[0] + slit[1]) / 2;
    out.push(band(F, p, slit[0] - 0.35, 13.85, 14.3, 0.05, STONE), band(F, slit[0] - 0.35, slit[1] + 0.35, 13.95, 14.45, 0.07, STONE), band(F, slit[1] + 0.35, q, 13.85, 14.3, 0.05, STONE), band(F, p, slit[0] - 0.55, 14.95, 15.07, 0.05, STONE), band(F, slit[1] + 0.55, q, 14.95, 15.07, 0.05, STONE));
    if (i) out.push(band(F, p, slit[1] - 0.2, 16.1, 16.22, 0.05, STONE), band(east(E), S - D, S + 0.04, 13.85, 14.3, 0.05, STONE));
    fine.push(bar(F, c - 0.52, c + 0.52, 14.8, 15.75, 0.05, STONE), bar(F, c - 0.38, c + 0.38, 14.93, 15.62, 0.055, BRICK), bar(F, c - 0.3, c + 0.3, 15.01, 15.54, 0.075, STONE), diamond(F, c, 14.62, 0.15, 0.09), ...range(5).flatMap((k) => [bar(F, c - 0.62, c - 0.53, 14.85 + k * 0.18, 14.94 + k * 0.18, 0.06, STONE), bar(F, c + 0.53, c + 0.62, 14.85 + k * 0.18, 14.94 + k * 0.18, 0.06, STONE)]));
  });
  NARROW.forEach((u, i) => {
    const [p, q] = i ? [16.8, TOWER_FACES[1]![0]] : [TOWER_FACES[0]![1], 4.55], slits = [[5.7, 7.55], [9, 10.75], [11.95, 13.45]] as const;
    out.push(...skin(NARROW_FACE, p, q, low, 14.2, D - 0.1, BRICK, LAID, slits.map(([y0, y1]): Hole => [u - 0.2, u + 0.2, y0, y1])), band(NARROW_FACE, p, q, 13.8, 14.05, 0.05, STONE), band(FRONT, p, q, 14.95, 15.07, 0.04, STONE));
    for (const [y0, y1] of [[1.7, 3.2], ...slits] as const) { windows.push(pane(F, u - 0.2, u + 0.2, y0, y1, -0.35, DARK)); fine.push(bar(F, u - 0.32, u + 0.32, y0 - 0.12, y0, 0.05, STONE, -0.3)); }
    fine.push(bar(NARROW_FACE, u - 0.25, u + 0.25, 11.1, 11.45, 0.02, BRONZE));
  });
  for (const [p, q] of [[4.55, BAYS[0]![0]], [BAYS[0]![1], BAYS[1]![0]], [BAYS[1]![1], 16.8]] as const) out.push(...skin(F, p, q, low, 14.2, D, BRICK, LAID), band(F, p, q, 13.8, 14.25, 0.07, STONE), band(F, p, q, 13.6, 13.82, 0.045, STONE));
  for (const [p, q] of BAYS) {
    out.push(...skin(PANEL, p, q, low, 14.2, D - 0.16, BRICK, LAID, FLOORS.map(([y0, y1]): Hole => [p, q, y0, y1])), band(PANEL, p, q, 13.75, 14.2, 0.04, STONE));
    FLOORS.forEach(([y0, y1], k) => {
      windows.push(pane(PANEL, p, q, y0, y1, -0.24, [DARK, SKY, SKY][k]!, [1, 1, 1])); fine.push(...steelBars(PANEL, p, q, y0, y1, -0.24)); out.push(band(PANEL, p, q, y0 - 0.15, y0, 0.07, STONE));
      if (k < 2) {
        const foot = y1 + 0.45, head = FLOORS[k + 1]![0] - 0.15;
        out.push(course([[p, S - 0.145], [q, S - 0.145]], foot, head, 0.05, BUFF, LAID)); fine.push(...range(Math.round((q - p) / 0.225)).map((i) => bar(PANEL, p + i * 0.225, p + i * 0.225 + 0.012, y1, foot, 0.012, MORTAR)), ...[p + 0.75, q - 0.75].map((u) => bar(PANEL, u - 0.5, u + 0.5, head - 0.5, head - 0.1, 0.04, BRONZE)));
      }
    });
  }
  const [f0, f1] = [TOWER_FACES[0]![1], TOWER_FACES[1]![0]];
  out.push(...skin(south(S - 0.04), f0, f1, 14.2, PARAPET, D, BRICK, LAID), slab(f0, S - D - 0.1, f1, S + 0.02, PARAPET, PARAPET + 0.08, CAP));
  fine.push(...range(Math.floor((16.8 - 4.55) / 0.3)).map((i) => bar(F, 4.6 + i * 0.3, 4.72 + i * 0.3, 14.36, 14.66, 0.02, '#a8816c', -0.05)), ...BAYS.map(([p, q]) => diamond(F, (p + q) / 2, 14.52, 0.24, 0.05)));
  return [...out, strip(windows, BRONZE, { bar: 0.06, deep: 0.08 }), ...nearOnly(fine)];
}
function loftDoors(): RoofPart[] {
  const F = FRONT, key = (u: number, y: number): RoofPart[] => [solid(F, [[u - 0.27, y], [u + 0.27, y], [u + 0.4, 3.97], [u - 0.4, 3.97]], -0.4, 0.09, STONE)], c = (SIDE_DOOR[0] + SIDE_DOOR[1]) / 2, m = (ENTRY[0] + ENTRY[1]) / 2;
  const soldiers = (p: number, q: number, y: number): RoofPart[] => range(Math.round((q - p + 0.5) / 0.225)).map((i) => p - 0.25 + i * 0.225).filter((u) => Math.abs(u - (p + q) / 2) > 0.4).map((u) => bar(F, u, u + 0.012, y, 3.38, 0.012, MORTAR));
  return [
    ...key(m, 2.9), ...key(c, 2.75), strip([pane(F, ...ENTRY, 0.16, 2.93, -0.42, DARK, [1, 1])], BRONZE, { bar: 0.09, deep: 0.08 }), slab(ENTRY[0], S - LOFT_BACK, ENTRY[1], S + 0.3, 0, 0.14, CONCRETE),
    bar(F, ...SIDE_DOOR, 0.05, 2.8, -0.45, '#45312a', -0.56), strip([pane(F, 21.0, 21.55, 1.5, 2.3, -0.44, DARK)], BRONZE, { bar: 0.05, deep: 0.05 }),
    bar(F, 18.5, 18.95, 2.9, 3.2, 0.3, '#8f9896'), pipe(on3([JOINT, S + 0.1], 0.1), on3([JOINT, S + 0.1], 16.5), 0.07, BLACK, 6),
    ...nearOnly([...soldiers(...ENTRY, 2.95), ...soldiers(...SIDE_DOOR, 2.8), bar(F, m - 0.06, m - 0.02, 1.15, 1.7, -0.28, SILVER, -0.36), bar(F, m + 0.02, m + 0.06, 1.15, 1.7, -0.28, SILVER, -0.36), bar(F, -1.55, -0.72, 2, 2.72, 0.05, '#c9cdd0'), bar(F, -1.45, -0.82, 2.5, 2.56, 0.06, '#2e4a6b'), bar(F, -1.45, -1.0, 2.3, 2.35, 0.06, '#55616d'),
      bar(F, 1.6, 2.2, 1.72, 2.0, 0.04, '#9c2b2b'), bar(F, 2.28, 2.88, 1.72, 2.0, 0.04, '#9c2b2b'), ...[1.68, 2.36].flatMap((u) => [1.79, 1.89].map((y) => bar(F, u, u + 0.44, y, y + 0.035, 0.05, WHITE))), ...[1.78, 2.02, 2.46, 2.7].map((u) => post(u, S + 0.12, 0.08, 1.2, 1.42, '#6d6a5e', 6)), bar(F, 1.6, 2.88, 1.25, 1.38, 0.08, '#6d6a5e')]),
  ];
}

function backWindows(F: Side, bays: readonly Range[], floors: readonly (readonly [number, number])[], seed: number): RoofPart[] {
  const windows: StripWindow[] = [], fine: RoofPart[] = [], out: RoofPart[] = [];
  bays.forEach(([p, q], i) => floors.forEach(([y0, y1], k) => {
    const lights = q - p > 3 ? [1, 1, 1] : q - p > 1.6 ? [1, 1] : [1];
    windows.push(pane(F, p, q, y0, y1, 0.02, [DARK, SKY, TEAL][(i + k * 2 + seed) % 3]!, lights));
    if (q - p > 3) fine.push(...steelBars(F, p, q, y0, y1, 0.04));
    fine.push(bar(F, p - 0.12, q + 0.12, y0 - 0.15, y0, 0.13, STONE)); if (k === 0 || q - p > 3) out.push(band(F, p - 0.12, q + 0.12, y1, y1 + 0.32, 0.05, STONE));
  }));
  return [...out, strip(windows, BRONZE, { bar: 0.06 }), ...nearOnly(fine)];
}
const REAR = [...FLOORS, [1.9, 3.9]] as const;
function loftBack(): RoofPart[] {
  const NW = north(LOFT_N - ROUNDING), EW = east(E + ROUNDING), WW = west(JOINT - ROUNDING), Be = east(BLOCK.a1 + ROUNDING), Bn = north(BLOCK.b0 - ROUNDING), Bs = south(BLOCK.b1 + ROUNDING), edge = (path: AB[], y: number, high = 0.32): RoofPart => course(path, y - 0.02, y + high, 0.3, CAP);
  return [
    ...backWindows(NW, range(4).map((i): Range => [-1.15 + 6.15 * i, 3.7 + 6.15 * i]), REAR, 0), ...backWindows(WW, [[-18, -13]], REAR, 1), ...backWindows(EW, [[-17, -12.9], [-4.4, 0.4], [1.6, 6.2]], REAR, 2),
    ...backWindows(Be, [[-9.6, -7.8]], [[11.6, 13.1], [8.4, 9.9], [5.2, 6.7]], 0), ...backWindows(Bn, [[25.4, 26.6], [28.2, 29.4]], [[11.6, 13.1], [8.4, 9.9], [5.2, 6.7], [2, 3.5]], 1),
    bar(Bs, 27.4, 28.5, 0.05, 2.25, 0.05, '#4d4a45'), slab(27.1, BLOCK.b1, 28.8, BLOCK.b1 + 0.9, 0, 0.14, CONCRETE), slab(27, BLOCK.b1, 28.9, BLOCK.b1 + 0.8, 2.55, 2.7, STONE),
    band(NW, JOINT, E - 1, 14.0, 14.2, 0.05, STONE), band(EW, LOFT_N + 1, TOWER.b0, 14.0, 14.2, 0.05, STONE), band(WW, LOFT_N, N, 14.0, 14.2, 0.05, STONE),
    edge([[E + 0.03, TOWER.b0], [E + 0.03, LOFT_N + 1], [E - 1, LOFT_N - 0.03], [JOINT - 0.03, LOFT_N - 0.03], [JOINT - 0.03, N]], LOFT_TOP),
    course([[E, BLOCK.b1 + 0.06], [BLOCK.a1 + 0.06, BLOCK.b1 + 0.06], [BLOCK.a1 + 0.06, BLOCK.b0 - 0.06], [E, BLOCK.b0 - 0.06]], BLOCK.top - 0.65, BLOCK.top + 0.3, 0.3, '#a39a8c', { surface: 'metal' }),
  ];
}
function towers(): RoofPart[] {
  const { a0, b0, top } = TOWER, cap = (p: number, q: number, b: number, y: number): RoofPart => slab(p, b, q, S + 0.06, y, y + 0.1, CAP);
  return [
    course([[E + 0.05, S - LOFT_BACK], [E + 0.05, b0 - 0.05], [a0, b0 - 0.05]], 15.1, top, 0.1, TOWER_METAL, { surface: 'metal' }), course([[E + 0.04, S - 0.6], [E + 0.04, b0]], 14.95, 15.1, 0.1, STONE),
    course([[a0 - 0.06, b0 - 0.08], [a0 - 0.06, S + 0.06], [E + 0.07, S + 0.06], [E + 0.07, b0 - 0.08], [a0 - 0.06, b0 - 0.08]], top - 0.02, top + 0.14, 0.4, CAP),
    cap(JOINT + 0.03, 2.5, S - 0.7, 16.9), hull([JOINT + 0.05, WEST_TOWER.a1 + 0.05].flatMap((a) => [on3([a, S - 0.6], 14.4), on3([a, S - 0.6], 16.95), on3([a, 7.4], 14.4), on3([a, 7.4], 15.5)]), '#878d8f'), slab(2.4, S - LOFT_BACK - 0.05, WEST_TOWER.a1, S - 0.1, 14.3, 16.9, BRICK),
    slab(0, 3, 3.7, 6.2, LOFT_TOP - 0.1, 17.3, '#8f9596'), slab(-0.1, 2.9, 3.8, 6.3, 17.25, 17.4, CAP),
  ];
}
function loftRoof(): RoofPart[] {
  const y = LOFT_TOP, duct = (points: readonly AB[], w: number, y0: number, y1: number): RoofPart[] => points.slice(1).map((q, i) => {
    const p = points[i]!, l = Math.hypot(q[0] - p[0], q[1] - p[1]), u = [(q[0] - p[0]) / l, (q[1] - p[1]) / l] as const, h = w / 2;
    const at = (o: AB, s: number, t: number): AB => [o[0] + u[0] * s - u[1] * t, o[1] + u[1] * s + u[0] * t];
    return prism([at(p, -h, -h), at(q, h, -h), at(q, h, h), at(p, -h, h)], y0 + i * 0.01, y1 + i * 0.01, DUCT);
  });
  const vent = (a: number, b: number): RoofPart[] => nearOnly([post(a, b, 0.3, y, y + 0.6, STEEL, 8), loft(circle(a, b, 0.55, 8), y + 0.6, circle(a, b, 0.2, 8), y + 1.05, COPING)]);
  const rail = (p: AB, q: AB): RoofPart[] => nearOnly([...[0.55, 1.05].map((h) => pipe(on3(p, y + h), on3(q, y + h), 0.025, STEEL, 4)), ...range(9).map((i) => { const c: AB = [p[0] + ((q[0] - p[0]) * i) / 8, p[1] + ((q[1] - p[1]) * i) / 8]; return pipe(on3(c, y), on3(c, y + 1.05), 0.025, STEEL, 4); })]);
  return [
    slab(7, -3.5, 12, 0.5, y + 0.35, y + 2.7, DUCT), slab(12, -3.3, 16.3, 0.4, y + 0.35, y + 3.1, '#c9cecf'), ...nearOnly([...range(8).map((i) => bar(south(0.4), 12.3 + i * 0.5, 12.55 + i * 0.5, y + 0.7, y + 2.8, 0.03, LOUVRE)), ...[8.2, 9.6, 11].map((a) => bar(south(0.5), a - 0.03, a + 0.03, y + 0.4, y + 2.6, 0.03, LATTICE)), ...[7.5, 10, 13, 15.8].map((a) => slab(a - 0.12, -3.4, a + 0.12, 0.4, y, y + 0.36, LATTICE))]),
    ...duct([[0.5, 1.2], [1.1, -4.55], [12.3, -5.05], [13.6, -3.6]], 1.35, y + 0.45, y + 1.85), ...duct([[2.4, 1.8], [2.75, -1.4], [6.9, -1.6]], 1.2, y + 0.4, y + 1.6),
    slab(7, -11, 9.7, -9.4, y + 0.3, y + 1.9, DUCT), slab(9.9, -11.2, 12.3, -9, y + 0.3, y + 1.7, '#aeb3b3'), ...nearOnly([-10.65, -9.55].map((b) => post(11.1, b, 0.45, y + 1.65, y + 1.8, '#3f4547', 10))), slab(12.5, -11, 16.5, -9.6, y + 0.3, y + 1.7, DUCT),
    ...duct([[15.6, -12.7], [20.2, -12.4], [20.4, -10.4]], 2.1, y + 0.35, y + 1.7), slab(11, -14.3, 13, -13, y + 0.2, y + 1.4, '#5a6164'),
    ...nearOnly([...[-6, -3, 0].map((b) => slab(16.9, b - 0.07, 17.4, b + 0.07, y, y + 2.6, LATTICE)), slab(17.1, -6.1, 17.25, 0.1, y + 2.4, y + 2.6, LATTICE)]), ...vent(10, 3.8), ...vent(10, 5.7),
    ...rail([5.8, 1.3], [17.8, 1.85]), ...rail([5.8, 1.3], [5.6, 12.5]), ...nearOnly([[20.2, -16.6], [16, -16.2], [6.1, -16.4], [18.4, -2], [17.6, 3.6]].map(([a, b]) => post(a!, b!, 0.12, y, y + 0.55, STEEL, 6))),
  ];
}

const { a1: HE, b0: HN, b1: HS } = HOUSE, EAVE = 8.65, APEX: Range = [28.5, 13.3], TUR = { a: 31.7, b: 13.2, r: 1.55 } as const, INK = '#5f4b41';
const round = (q: number, r = TUR.r as number): AB => { const t = (q * Math.PI) / 180; return [TUR.a + r * Math.sin(t), TUR.b + r * Math.cos(t)]; };
const arc = (q0: number, q1: number, r: number, n: number): AB[] => range(n + 1).map((i) => round(q0 + ((q1 - q0) * i) / n, r));

function houseSouth(): RoofPart[] {
  const F = south(HS), low: readonly Range[] = [[24.8, 25.35], [25.65, 26.2], [26.5, 27.05]], small: readonly Range[] = [[28.15, 28.65], [28.8, 29.3], [29.45, 29.95]], windows: StripWindow[] = [], fine: RoofPart[] = [], out: RoofPart[] = [];
  out.push(...skin(F, E, PORCH.a0, 0, 5.2, SKIN, RUDDY, LAID, low.map(([p, q]): Hole => [p, q, 2.9, 4.25])), ...skin(F, E, 30.35, 5.2, EAVE - 0.2, SKIN, RUDDY, LAID, small.map(([p, q]): Hole => [p, q, 7, 7.9])));
  out.push(course([[E, HS + 0.02], [28.15, HS + 0.02]], 0, 0.95, 0.1, BROWNSTONE, ROUGH), band(F, E, 28.15, 0.93, 1.02, 0.05, BROWNSTONE));
  for (const [p, q] of low) { windows.push(pane(F, p, q, 2.9, 4.25, -0.15, DARK)); out.push(...nearOnly(overArch(F, p, q, 4.0, 0.25, 4.26, -0.14, 0.01, RUDDY, 4))); fine.push(...ring(F, p, q, 4.0, 0.25, 0.16, 0.03, [RUDDY, '#77402f'], 5)); }
  fine.push(bar(F, 24.65, 27.2, 2.76, 2.9, 0.12, BROWNSTONE, -0.1), ...range(11).map((i) => bar(F, 24.75 + i * 0.23, 24.86 + i * 0.23, 2.6, 2.76, 0.07, RUDDY)));
  for (const [p, q] of small) windows.push(pane(F, p, q, 7, 7.9, -0.15, SKY));
  fine.push(bar(F, 28.05, 30.05, 6.88, 7, 0.1, BROWNSTONE, -0.1), bar(F, 28.05, 30.05, 7.9, 8.12, 0.03, BROWNSTONE));
  const [p, q, t] = [25.05, 27.35, 0.65], bay = (g: number): AB[] => [[p - g, HS - 0.05], [p + 0.45 - g, HS + t + g], [q - 0.45 + g, HS + t + g], [q + g, HS - 0.05]], front = south(HS + t);
  const side = (k: 0 | 1, y0: number, y1: number): StripWindow => { const [l, r]: [AB, AB] = k ? [[q - 0.4, HS + t - 0.07], [q - 0.05, HS + 0.07]] : [[p + 0.05, HS + 0.07], [p + 0.4, HS + t - 0.07]]; return { left: ab(...l), right: ab(...r), y: y0, height: y1 - y0, glass: SKY }; };
  out.push(loft(bay(0), 5.75, bay(0), EAVE - 0.2, WHITE), loft([[p + 0.6, HS - 0.02], [q - 0.6, HS - 0.02], [q - 0.6, HS + 0.25], [p + 0.6, HS + 0.25]], 5.3, bay(0), 5.76, WHITE));
  const lights = [[p + 0.55, 26.15], [26.25, q - 0.55]] as const;
  out.push(strip([...lights.flatMap(([u, v]) => [pane(front, u, v, 6.4, 7.45, 0.01, SKY), pane(front, u, v, 7.52, 8.1, 0.01, DARK, [1, 1, 1, 1])]), ...([0, 1] as const).flatMap((k) => [side(k, 6.4, 7.45), side(k, 7.52, 8.1)])], WHITE, { bar: 0.05, deep: 0.06 }));
  fine.push(loft(bay(0.06), 6.25, bay(0.06), 6.36, WHITE), loft(bay(0.05), 5.72, bay(0.05), 5.8, WHITE), loft(bay(0.06), 8.2, bay(0.06), 8.32, WHITE), ...lights.map(([u, v]) => bar(front, u + 0.08, v - 0.08, 5.9, 6.15, 0.03, '#c9c5ba')));
  out.push(...run([on3([24.55, HS + 0.45], EAVE - 0.15), on3([24.3, HS + 0.12], 7.9), on3([24.3, HS + 0.12], 0.2)], 0.06, WHITE));
  return [...out, strip(windows, WHITE, { bar: 0.06, deep: 0.08 }), ...nearOnly(fine)];
}

function houseEast(): RoofPart[] {
  const F = east(HE), stone = 6, tall: readonly Range[] = [[10, 11.15], [7.6, 8.75]], cellar: readonly Range[] = [[9.75, 10.6], [7.75, 8.55]], pair: readonly Range[] = [[9.05, 10.05], [7.65, 8.65]], windows: StripWindow[] = [], fine: RoofPart[] = [], out: RoofPart[] = [];
  out.push(...skin(F, HN, PORCH.b0, 0, 1.2, SKIN, BROWNSTONE, ROUGH, cellar.map(([p, q]): Hole => [p, q, 0.15, 0.62])), ...skin(F, HN, PORCH.b0, 1.2, stone, SKIN, BROWNSTONE, ROUGH, tall.map(([p, q]): Hole => [p, q, 2.3, 4.45])));
  out.push(...skin(east(HE - 0.05), HN, 11.9, stone, EAVE - 0.2, SKIN - 0.05, RUDDY, LAID, pair.map(([p, q]): Hole => [p, q, 6.3, 8.2])));
  for (const [p, q] of tall) {
    windows.push(pane(F, p, q, 2.3, 3.75, -0.18, DARK, [1, 1]), pane(F, p, q, 3.82, 4.45, -0.18, SKY));
    fine.push(...overArch(F, p, q, 3.88, 0.57, 4.46, -0.16, 0.01, BROWNSTONE), ...ring(F, p, q, 3.88, 0.57, 0.42, 0.06, [BROWNSTONE, '#86705f', '#705a4e'], 7));
  }
  fine.push(bar(F, 7.35, 11.4, 2.16, 2.3, 0.12, BROWNSTONE, -0.15), bar(F, HN, 12, stone - 0.1, stone + 0.06, 0.08, BROWNSTONE), ...cellar.map(([p, q]) => bar(F, p - 0.15, q + 0.15, 0.62, 0.84, 0.05, '#86705f')));
  for (const [p, q] of cellar) windows.push(pane(F, p, q, 0.15, 0.62, -0.15, DARK));
  for (const [p, q] of pair) { windows.push(pane(F, p, q, 6.3, 7.6, -0.18, SKY), pane(F, p, q, 7.66, 8.2, -0.18, DARK, [1, 1, 1]));  }
  out.push(band(F, 7.4, 10.3, 8.2, 8.42, 0.02, BROWNSTONE), band(F, 8.65, 9.05, 6.1, 8.2, 0.02, BROWNSTONE), band(F, 7.4, 7.65, 6.1, 8.2, 0.02, BROWNSTONE), band(F, 10.05, 10.3, 6.1, 8.2, 0.02, BROWNSTONE)); fine.push(bar(F, 7.3, 10.4, 6.12, 6.3, 0.12, BROWNSTONE, -0.15));
  out.push(...run([on3([HE + 0.4, HN + 0.2], EAVE - 0.15), on3([HE + 0.1, HN + 0.2], 7.9), on3([HE + 0.1, HN + 0.2], 0.2)], 0.06, WHITE));
  return [...out, strip(windows, WHITE, { bar: 0.07, deep: 0.1 }), ...nearOnly(fine)];
}

function housePorch(): RoofPart[] {
  const Fs = south(HS), Fe = east(HE), { a0, b0 } = PORCH, y = HOUSE.floor, spring = 3.95, head = 4.75, arches: readonly Range[] = [[29.6, 30.72], [31.2, 32.36]], door: Range = [12.75, 13.85], c = 32.62, d = 14.12, carved = '#86705f';
  const column = (a: number, b: number, foot: number): RoofPart[] => [post(a, b, 0.17, foot, 3.5, BROWNSTONE), loft(circle(a, b, 0.18, 8), 3.45, rect(a - 0.3, b - 0.24, a + 0.3, b + 0.24), 3.8, carved), slab(a - 0.3, b - 0.26, a + 0.3, b + 0.26, 3.78, spring + 0.02, BROWNSTONE), ...nearOnly([loft(circle(a, b, 0.25, 8), foot, circle(a, b, 0.2, 8), foot + 0.14, BROWNSTONE)])];
  return [
    slab(a0 - 0.1, b0 - 0.1, HE - 0.2, HS - 0.2, y - 0.25, y, CONCRETE), slab(a0 - 0.1, b0 - 0.1, HE - 0.2, HS - 0.25, head, 5.3, '#4a3a33'), slab(a0 - 0.1, b0 - 0.1, HE - 0.6, HS - 0.55, 5.25, EAVE, RUDDY),
    course([[a0 + 0.4, HS + 0.02], [HE + 0.02, HS + 0.02], [HE + 0.02, door[1]]], 0, 2.45, 0.36, BROWNSTONE, ROUGH), course([[a0 + 0.4, HS + 0.09], [HE + 0.09, HS + 0.09], [HE + 0.09, door[1]]], 2.42, 2.6, 0.5, carved),
    course([[28.15, HS + 0.02], [arches[0]![0], HS + 0.02]], 0, 2.45, 0.32, BROWNSTONE, ROUGH), course([[28.6, HS + 0.02], [arches[0]![0], HS + 0.02]], 2.45, 5.35, 0.36, BROWNSTONE, ROUGH),
    course([[HE + 0.02, door[1]], [HE + 0.02, door[0]]], 0, y - 0.15, 0.36, BROWNSTONE, ROUGH), slab(HE - 0.4, door[0], HE + 0.12, door[1], y - 0.16, y + 0.02, carved), bar(Fe, door[0] + 0.05, door[1] - 0.05, 0, 0.95, 0.05, '#a3937e'), course([[HE, door[0]], [HE, b0 - 0.02]], 0, stoneTop, 0.4, BROWNSTONE, ROUGH),
    ...column(30.96, HS - 0.24, 2.6), ...column(c, d, 2.6),
    ...arches.flatMap(([p, q]) => overArch(Fs, p, q, spring, 0.56, head, -0.36, 0.02, BROWNSTONE)), bar(Fs, arches[0]![1], arches[1]![0], spring, head, 0.02, BROWNSTONE, -0.36), solid(Fs, [[arches[1]![1], spring], [HE, spring], [HE, head], [arches[1]![1], head]], -0.36, 0.02, BROWNSTONE),
    ...overArch(Fe, ...door, spring, 0.62, head, -0.36, 0.02, BROWNSTONE), bar(Fe, door[1], HS - 0.3, spring, head, 0.02, BROWNSTONE, -0.36),
    course([[arches[0]![0], HS + 0.02], [HE + 0.02, HS + 0.02], [HE + 0.02, b0 - 0.4]], head, stoneTop, 0.4, BROWNSTONE, ROUGH),
    ...nearOnly([...arches.flatMap(([p, q]) => ring(Fs, p, q, spring, 0.56, 0.4, 0.07, [BROWNSTONE, carved, '#705a4e'], 7)), ...ring(Fe, ...door, spring, 0.62, 0.36, 0.07, [BROWNSTONE, carved, '#705a4e'], 7)]),
    hull([on3([HE + 0.08, HS + 0.08], 3.95), on3([HE + 0.08, HS + 0.08], 5.4), on3([HE - 0.42, HS + 0.08], 4.55), on3([HE + 0.08, HS - 0.42], 4.55), on3([HE - 0.4, HS - 0.4], 4.6)], carved),
    bar(east(a0), 12.75, 13.7, y, 3.45, 0.06, '#5b2620'), bar(south(b0), 29.9, 31.3, 2.1, 3.7, 0.05, WHITE), strip([pane(south(b0), 29.95, 31.25, 2.15, 3.65, 0.06, SKY, [1, 1])], WHITE, { bar: 0.07, deep: 0.05 }),
  ];
}
const stoneTop = 5.5;

function turret(): RoofPart[] {
  const { a, b, r } = TUR, windows: StripWindow[] = [], fine: RoofPart[] = [], out: RoofPart[] = [], on = (q0: number, q1: number, y0: number, y1: number, g: number, glass: string, lights?: readonly number[]): StripWindow => ({ left: ab(...round(q0, g)), right: ab(...round(q1, g)), y: y0, height: y1 - y0, glass, ...(lights ? { lights } : {}) });
  const drum = [-60, -40, -20, 20, 45, 70, 110, 130, 150], wall = [drum.slice(0, 3), drum.slice(3, 6), drum.slice(6)];
  out.push(loft(circle(a, b, 1.42, 14), 5.12, circle(a, b, r + 0.02, 14), 5.52, '#86705f'), loft(circle(a, b, 0.95, 14), 4.78, circle(a, b, 1.42, 14), 5.13, '#7f6a5a'), loft(circle(a, b, r + 0.06, 14), 5.5, circle(a, b, r + 0.06, 14), 5.98, BROWNSTONE), course(arc(-70, 160, r + 0.2, 12), 5.95, 6.1, 0.6, INK), course(arc(-70, 160, r + 0.13, 12), 5.48, 5.58, 0.4, BROWNSTONE));
  out.push(...wall.map((qs) => course(qs.map((q) => round(q)), 6.08, 8, 0.35, RUDDY, LAID)), course(arc(-60, 150, r + 0.02, 10), 7.98, EAVE - 0.3, 0.4, BROWNSTONE), post(a, b, r - 0.32, 6, EAVE, RUDDY, 8));
  for (const [q0, q1] of [[-20, 20], [70, 110]] as const) windows.push(on(q0, q1, 6.12, 7.4, r - 0.08, SHEET), on(q0, q1, 7.46, 7.98, r - 0.08, SKY, [1, 1, 1, 1, 1]));
  const POSTS = [-63.5, -18.5, 26.5, 71.5, 116.5, 161.5];
  out.push(course(arc(-105, 195, r + 0.02, 14), EAVE - 0.02, 9.2, 0.4, TILE, { surface: 'shingle' }), course(arc(-105, 195, r + 0.12, 14), 9.17, 9.32, 0.5, WHITE), post(a, b, r - 0.2, 9.2, 10.3, WHITE, 10), course(arc(-150, 240, r + 0.12, 14), 10.12, 10.36, 0.5, WHITE), course(arc(-150, 240, r + 0.42, 16), 10.34, 10.62, 0.9, WHITE));
  POSTS.slice(1).forEach((q, i) => windows.push(on(POSTS[i]! + 6, q - 6, 9.36, 10.1, r - 0.03, [DARK, SKY, DARK, SKY, DARK][i]!, [1, 1, 1, 1])));
  for (const q of POSTS) { const [p, s] = round(q, r - 0.02); out.push(post(p, s, 0.12, 9.3, 10.14, WHITE, 6)); }
  fine.push(...range(24).map((i) => { const [p, s] = round(-110 + i * 13, r + 0.24); return post(p, s, 0.07, 10.2, 10.34, WHITE, 4); }), ...POSTS.slice(1).flatMap((q, i) => [0.33, 0.66].map((f) => { const [p, s] = [round(POSTS[i]! + 6, r + 0.03), round(q - 6, r + 0.03)], y = 9.36 + f * 0.74; return pipe(on3(p, y), on3(s, y), 0.014, WHITE, 4); })));
  const bell = [[r + 0.48, 10.6], [r + 0.3, 11.1], [r - 0.15, 11.85], [0.8, 12.6], [0.16, 13.3]] as const;
  out.push(...bell.slice(1).map(([g, y], i) => loft(circle(a, b, bell[i]![0], 12), bell[i]![1], circle(a, b, g, 12), y, SLATE)));
  out.push(loft(circle(a, b, 0.32, 8), 13.1, circle(a, b, 0.14, 8), 13.45, '#b9b8b0'), loft(circle(a, b, 0.1, 8), 13.4, circle(a, b, 0.07, 8), 14.45, '#b9b8b0'));
  fine.push(loft(circle(a, b, 0.24, 8), 13.42, circle(a, b, 0.12, 8), 13.75, '#a9a89f'), ...range(10).map((i) => { const t = i * 2.4, e = Math.asin(((i + 0.5) / 5) - 1), l = 0.27, o = on3([a, b], 14.55); return pipe(o, [o[0] + l * Math.cos(e) * Math.cos(t), o[1] + l * Math.sin(e), o[2] + l * Math.cos(e) * Math.sin(t)], 0.035, '#5f6a5c', 4); }), post(a, b, 0.11, 14.44, 14.66, '#5f6a5c', 6));
  return [...out, strip(windows, WHITE, { bar: 0.05, deep: 0.08 }), ...nearOnly(fine)];
}

function houseRoof(): RoofPart[] {
  const [ridge, top] = APEX, foot = EAVE + 0.05, a0 = E + 0.15, a1 = HE + 0.1, gs = HS + 0.02, gn = HN - 0.02, F = south(gs), rakes = [[a0 - 0.05, ridge], [ridge, a1 + 0.05]] as const, STOP = 30.5;
  const rise = (a: number): number => (a < ridge ? foot + ((top - foot) * (a - a0)) / (ridge - a0) : foot + ((top - foot) * (a1 - a)) / (a1 - ridge));
  const triangle = (g: number): Range[] => [[a0 + g, foot], [a1 - g, foot], [ridge, top - g]], lines = (G: Side, t: number): CrystalPoint[] => { const pts = triangle(0.1).map(([u, y]) => on3(G.at(u, t), y)); return G.dir > 0 ? pts : [pts[1]!, pts[0]!, pts[2]!]; };
  const eave = (path: AB[]): RoofPart[] => [course(path, EAVE - 0.24, EAVE - 0.12, 0.7, WHITE), course(path.map((p) => p), EAVE - 0.13, EAVE + 0.08, 0.3, WHITE)], NG = north(gn);
  const dorm = { b0: 7.75, b1: 9.5, a: 32.15, eave: 11, top: 12.4 }, m = (dorm.b0 + dorm.b1) / 2, D = east(dorm.a), back = (y: number): number => a1 - ((y - foot) * (a1 - ridge)) / (top - foot) - 0.3;
  return [
    hull([gs - 0.1, gn + 0.1].flatMap((b) => [on3([a0, b], foot), on3([a1, b], foot), on3([ridge, b], top)]), SLATE), solid(F, triangle(0.02), -0.12, 0.02, TILE), solid(NG, triangle(0.02), -0.12, 0.02, TILE),
    { type: 'scoreLines', faces: [lines(F, 0.02), lines(NG, 0.02)], dir: 'courses', pitch: 0.16, width: 0.04, out: 0.012, colour: '#4c2720' },
    ...rakes.flatMap(([p, q], i) => [F, NG].flatMap((G) => { const y0 = i ? top : foot - 0.05, cut = i && G === F, end = cut ? STOP : q, y1 = i ? (cut ? rise(STOP) : foot - 0.05) : top; return [solid(G, [[p, y0 - 0.28], [end, y1 - 0.28], [end, y1 + 0.02], [p, y0 + 0.02]], -0.05, 0.3, WHITE), solid(G, [[p, y0], [end, y1], [end, y1 + 0.12], [p, y0 + 0.12]], -0.1, 0.36, SLATE)]; })),
    ...eave([[E + 0.03, HS + 0.45], [30.75, HS + 0.45]]), ...eave(arc(-28, 124, TUR.r + 0.4, 10)), ...eave([[HE + 0.45, 12.35], [HE + 0.45, HN - 0.1]]), ...eave([[HE + 0.4, HN - 0.4], [E + 0.03, HN - 0.4]]),
    ...nearOnly([...range(11).map((i) => bar(south(HS), 24.4 + i * 0.52, 24.52 + i * 0.52, EAVE - 0.36, EAVE - 0.22, 0.4, WHITE)), ...range(11).map((i) => bar(east(HE), HN + 0.2 + i * 0.55, HN + 0.32 + i * 0.55, EAVE - 0.36, EAVE - 0.22, 0.4, WHITE))]),
    strip([pane(F, 26.6, 28.8, 9.75, 10.95, 0.1, SKY, [1, 1, 1])], WHITE, { bar: 0.13, deep: 0.12 }), bar(F, 26.5, 28.9, 9.6, 9.75, 0.2, WHITE), solid(F, [[26.4, 10.95], [29, 10.95], [29, 11.1], [26.4, 11.1]], -0.02, 0.35, WHITE),
    hull([on3([dorm.a, dorm.b0], 9.2), on3([dorm.a, dorm.b1], 9.2), on3([dorm.a, dorm.b0], dorm.eave), on3([dorm.a, dorm.b1], dorm.eave), on3([back(dorm.eave), dorm.b0], dorm.eave), on3([back(dorm.eave), dorm.b1], dorm.eave), on3([back(9.2), dorm.b0], 9.2), on3([back(9.2), dorm.b1], 9.2)], TILE),
    hull([[dorm.a + 0.22, 0], [back(dorm.eave), 1]].flatMap(([p, i]) => [on3([p!, dorm.b0 - 0.2], dorm.eave - 0.1), on3([p!, dorm.b1 + 0.2], dorm.eave - 0.1), on3([i ? back(dorm.top) : p!, m], dorm.top)]), SLATE), solid(east(dorm.a + 0.2), [[dorm.b0, dorm.eave], [dorm.b1, dorm.eave], [m, dorm.top - 0.2]], 0, 0.05, TILE),
    ...([[dorm.b0 - 0.2, m], [dorm.b1 + 0.2, m]] as const).map(([p, q]) => solid(east(dorm.a + 0.2), [[p, dorm.eave - 0.26], [q, dorm.top - 0.16], [q, dorm.top + 0.02], [p, dorm.eave - 0.08]], 0, 0.12, WHITE)),
    strip([pane(D, dorm.b0 + 0.3, dorm.b1 - 0.3, 9.7, 10.8, 0.03, SKY, [1, 1])], WHITE, { bar: 0.1, deep: 0.1 }),
    slab(E + 0.05, 7.6, 25.2, 12.4, foot - 0.2, rise(25.2) + 0.1, ROOF), slab(28.6, 7.1, 29.5, 7.8, 11.5, 14.3, RUDDY), slab(28.52, 7.02, 29.58, 7.88, 14.1, 14.35, BROWNSTONE), ...nearOnly([28.85, 29.25].map((p) => post(p, 7.45, 0.12, 14.3, 14.65, '#8d5a45', 8))),
  ];
}
function houseNorth(): RoofPart[] {
  const F = north(HN - ROUNDING), windows: StripWindow[] = [], fine: RoofPart[] = [];
  for (const u of [26, 30.4]) for (const [y0, y1] of [[2.3, 4.2], [6.3, 8]] as const) { windows.push(pane(F, u - 0.5, u + 0.5, y0, (y0 + y1) / 2, 0.02, DARK), pane(F, u - 0.5, u + 0.5, (y0 + y1) / 2, y1, 0.02, SKY)); fine.push(bar(F, u - 0.65, u + 0.65, y0 - 0.14, y0, 0.12, BROWNSTONE), bar(F, u - 0.65, u + 0.65, y1, y1 + 0.24, 0.04, BROWNSTONE)); }
  return [course([[HE, HN - 0.08], [E, HN - 0.08]], 0, 1.2, 0.12, BROWNSTONE, ROUGH), strip(windows, WHITE), ...nearOnly(fine)];
}

export default {
  osm: 'w20319805',
  name: 'Bancroft Building',
  wall: BRICK,
  roof: ROOF,
  trim: LIME,
  glass: DARK,
  style: 'blank',
  surface: 'brick',
  mortar: MORTAR,
  roofParts: [
    ...westFront(), ...porch(), ...ramp(), ...westWall(), ...westNorth(), ...westRoof(),
    ...loftFront(), ...loftDoors(), ...loftBack(), ...towers(), ...loftRoof(),
    ...houseSouth(), ...houseEast(), ...housePorch(), ...turret(), ...houseRoof(), ...houseNorth(),
  ],
} satisfies BuildingProfile;
