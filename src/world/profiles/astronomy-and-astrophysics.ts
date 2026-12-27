import type { CrystalPoint } from '../appearance/parts/crystal.ts';
import type { StripWindow } from '../appearance/parts/strip-windows.ts';
import type { BuildingProfile, RoofPart } from '../appearance/profile.ts';
import { ab, CAP, HOUSE, LEAN, MAIN, MAIN_OUTLINE, PORCH, rect, side, STEP, TOP, TOWER, WING, type AB, type Side } from './kit/astronomy-and-astrophysics-plan.ts';
import { lettering } from './kit/lettering.ts';
import { nearOnly } from './kit/near-only.ts';
import { circle, loft, type Face } from './kit/stonework.ts';


const BRICK = '#6d574d', MORTAR = '#aba194';
const STONE = '#a19c8f', PALE = '#aea99b', WORN = '#89847a', CONCRETE = '#99948a';
const COPPER = '#55675e', COPPER_DARK = '#3c4a44';
const STEEL = '#cfccc0', GLASS = '#2f373d', PANEL = '#7d7f80', SQUARE = '#b4b5b1', ALU = '#d6d5cf';
const DOOR = '#1f1d1c', LEAF = '#d5d2ca', IRON = '#1f2123', AC = '#c9c8c0', GRILLE = '#8c8b84';
const GRAVEL = '#7f7c73', WING_ROOF = '#726e65', UNIT = '#c6c7c3', DUCT = '#6f7274';
const SIGN = '#d8dce2', BOARD = '#22366f', RAIL = '#9a9d9c', HEDGE = '#48602f', HEDGE2 = '#587138', HOSTA = '#587741', PAVING = '#a5a097';

type Pt = readonly [s: number, y: number];
type Quad = CrystalPoint[];
const range = (n: number): number[] => Array.from({ length: n }, (_, i) => i);
const box = (s: number, w: number, y0: number, y1: number): Pt[] => [[s - w / 2, y0], [s + w / 2, y0], [s + w / 2, y1], [s - w / 2, y1]];
const bar = (F: Face, s0: number, s1: number, y0: number, y1: number, out: number, colour: string, from = -0.05): RoofPart => F.solid([[s0, y0], [s1, y0], [s1, y1], [s0, y1]], from, out, colour);
const at3 = (a: number, b: number, y: number): CrystalPoint => { const p = ab(a, b); return [p[0], y, p[1]]; };
const slab = (a0: number, b0: number, a1: number, b1: number, y0: number, y1: number, colour: string): RoofPart =>
  ({ type: 'block', outline: rect(a0, b0, a1, b1).map(([a, b]) => ab(a, b)), y: y0, height: y1 - y0, colour });
const quad = (F: Face, s0: number, s1: number, y0: number, y1: number, t = 0): Quad => [F.at3(s0, t, y0), F.at3(s1, t, y0), F.at3(s1, t, y1), F.at3(s0, t, y1)];

const E_NORTH = side([MAIN.east, MAIN.bay0], [MAIN.east, MAIN.north]), E_BAY = side([MAIN.bay, MAIN.bay1], [MAIN.bay, MAIN.bay0]), E_SOUTH = side([MAIN.east2, MAIN.south2], [MAIN.east2, MAIN.bay1]);
const S_EAST = side([MAIN.jog, MAIN.south2], [MAIN.east2, MAIN.south2]), S_MAIN = side([MAIN.front, MAIN.south], [MAIN.jog, MAIN.south]);
const S_TOWER = side([TOWER.a0, TOWER.b1], [TOWER.a1, TOWER.b1]), W_TOWER = side([TOWER.a0, WING.b1], [TOWER.a0, TOWER.b1]);
const S_WING = side([WING.a0, WING.b1], [TOWER.a0, WING.b1]), W_WING = side([WING.a0, WING.b0], [WING.a0, WING.b1]), N_WING = side([WING.a1, WING.b0], [WING.a0, WING.b0]), E_WING = side([WING.a1, MAIN.court], [WING.a1, WING.b0]);
const N_COURT = side([MAIN.west, MAIN.court], [WING.a1, MAIN.court]), W_COURT = side([MAIN.west, MAIN.inner], [MAIN.west, MAIN.court]), W_LEAN = side([LEAN.a0, LEAN.b0], [LEAN.a0, LEAN.b1]), N_LEAN = side([LEAN.a1, LEAN.b0], [LEAN.a0, LEAN.b0]);
const N_MAIN = side([MAIN.east, MAIN.north], [MAIN.step, MAIN.north]), N_INNER = side([MAIN.step, MAIN.inner], [MAIN.west, MAIN.inner]), W_STEP = side([MAIN.step, MAIN.north], [MAIN.step, MAIN.inner]);

interface Kind { w: number; h: number; lights?: readonly number[]; bars: readonly number[]; frame: number; colour: string; glass?: string }
function joinery() {
  const kinds = new Map<Kind, StripWindow[]>(), levels = new Map<string, { y: number; colour: string; faces: Quad[] }>(), units: RoofPart[] = [], hoppers: RoofPart[] = [];
  return {
    add(F: Face, s: number, y: number, k: Kind, o: { hopper?: number; ac?: 'head' | 'foot' } = {}): void {
      const x = k.w / 2, key = [k.w, k.h, k.lights, k.frame, k.colour, k.glass].join(), kind = [...kinds.keys()].find((q) => [q.w, q.h, q.lights, q.frame, q.colour, q.glass].join() === key) ?? k, panes = kinds.get(kind) ?? [];
      panes.push({ left: F.at(s - x, 0), right: F.at(s + x, 0), y, height: k.h, ...(k.lights ? { lights: k.lights } : {}) });
      k.bars.forEach((v) => {
        const at = `${(y + v).toFixed(2)} ${k.colour}`, e = levels.get(at) ?? { y: y + v, colour: k.colour, faces: [] };
        e.faces.push(quad(F, s - x + k.frame, s + x - k.frame, y + v - 0.1, y + v + 0.1)); levels.set(at, e);
      });
      kinds.set(kind, panes);
      if (o.hopper) {
        const u = k.w * 0.25;
        hoppers.push(...[bar(F, s - u, s + u, y + o.hopper - 0.05, y + o.hopper + 0.03, 0.085, k.colour), bar(F, s - u, s + u, y + 0.03, y + 0.11, 0.085, k.colour), ...[-1, 1].map((d) => bar(F, s + d * u - 0.04, s + d * u + 0.04, y + 0.03, y + o.hopper!, 0.085, k.colour))]);
      }
      if (o.ac) {
        const v = o.ac === 'head' ? y + k.h - 0.48 : y + 0.06;
        units.push(bar(F, s - 0.33, s + 0.33, v, v + 0.42, 0.42, AC), bar(F, s - 0.26, s + 0.26, v + 0.06, v + 0.36, 0.43, GRILLE));
      }
    },
    parts: (): RoofPart[] => [
      ...[...kinds].map(([k, windows]): RoofPart => ({ type: 'stripWindows', windows, bar: k.frame, deep: 0.065, out: 0.015, glass: k.glass ?? GLASS, colour: k.colour })),
      ...[...levels.values()].map(({ y, colour, faces }): RoofPart => ({ type: 'scoreLines', faces, dir: 'courses', pitch: 99, start: y, width: 0.034, out: 0.05, colour })),
      ...nearOnly([...hoppers, ...units]),
    ],
  };
}
const W = joinery();

const UPPER: Kind = { w: 1.18, h: 2.16, lights: [1, 2.3, 1], bars: [0.46, 0.9, 1.32, 1.74], frame: 0.045, colour: STEEL };
const LOWER: Kind = { w: 1.18, h: 2.32, lights: [1, 2.3, 1], bars: [0.5, 0.96, 1.42, 1.87], frame: 0.045, colour: STEEL };
const BASEMENT: Kind = { w: 1.2, h: 1.32, lights: [1, 1, 1, 1, 1], bars: [0.27, 0.53, 0.79, 1.05], frame: 0.04, colour: STEEL };
const SILL = { low: 4.1, up: 8, basement: 0.44 } as const, STRIP = { y0: 3.88, y1: 10.5 } as const;

const spandrel = (F: Face, s: number, w: number): RoofPart[] => {
  const y0 = SILL.low + LOWER.h, y1 = SILL.up, h = (y1 - y0 - 0.24) / 3, x = w / 2;
  return [bar(F, s - x, s + x, y0, y1, 0.05, PANEL), ...nearOnly(range(3).flatMap((r) => {
    const v = y0 + 0.12 + r * h, one = (u0: number, u1: number): RoofPart => bar(F, s + u0 * w, s + u1 * w, v + 0.05, v + h - 0.05, 0.075, SQUARE, 0);
    return [one(-0.43, -0.3), one(-0.2, 0.2), one(0.3, 0.43)];
  }))];
};
const cellar = (F: Face, s: number, ac = false, y: number = SILL.basement): RoofPart[] => {
  W.add(F, s, y, BASEMENT, ac ? { ac: 'head' } : {});
  const x = BASEMENT.w / 2, top = y + BASEMENT.h;
  return [
    bar(F, s - x - 0.17, s - x, y - 0.14, top + 0.17, 0.09, STONE), bar(F, s + x, s + x + 0.17, y - 0.14, top + 0.17, 0.09, STONE),
    bar(F, s - x, s + x, top, top + 0.17, 0.09, STONE), bar(F, s - x, s + x, y - 0.14, y, 0.12, WORN),
  ];
};
const band = (F: Face, s0: number, s1: number, h = 0.2): RoofPart[] => (s1 - s0 < 0.1 ? [] : [bar(F, s0, s1, 2.42 - h, 2.42, 0.05, STONE), bar(F, s0, s1, 2.42, 2.49, 0.09, PALE)]);
const foot = (F: Face, s0: number, s1: number, h = 0.22): RoofPart => bar(F, s0, s1, 0, h, 0.08, CONCRETE);

const windowWall = (F: Face, s0: number, n: number, pitch: number, units: readonly number[]): RoofPart[] => {
  const { y0, y1 } = STRIP, s1 = s0 + n * pitch;
  range(n).forEach((i) => { const s = s0 + (i + 0.5) * pitch; W.add(F, s, SILL.up, UPPER, { hopper: 0.42, ...(units.includes(i) ? { ac: 'head' as const } : {}) }); W.add(F, s, SILL.low, LOWER, { hopper: 0.46 }); });
  return [
    ...range(n).flatMap((i) => spandrel(F, s0 + (i + 0.5) * pitch, pitch - 0.36)),
    ...range(n - 1).map((i) => F.solid(box(s0 + (i + 1) * pitch, 0.36, y0 + 0.2, y1 - 0.2), -0.05, 0.27, STONE)),
    ...[s0, s1].map((s, i) => F.solid([[s - (i ? 0 : 0.12), y0], [s + (i ? 0.12 : 0), y0], [s + (i ? 0.12 : 0.18), y1], [s - (i ? 0.18 : 0.12), y1]].map(([u, v]): Pt => [Math.min(Math.max(u!, s0 - 0.12), s1 + 0.12), v!]), -0.05, 0.3, STONE)),
    ...[s0, s1].map((s, i) => bar(F, i ? s - 0.18 : s, i ? s : s + 0.18, y0 + 0.2, y1 - 0.2, 0.3, STONE)),
    bar(F, s0 - 0.12, s1 + 0.12, y1 - 0.24, y1, 0.32, STONE), bar(F, s0 - 0.2, s1 + 0.2, y0, y0 + 0.22, 0.36, PALE), bar(F, s0 - 0.12, s1 + 0.12, y0 - 0.08, y0, 0.2, WORN),
    ...nearOnly(range(n - 1).flatMap((i) => [5.4, 7.2, 9].map((y) => bar(F, s0 + (i + 1) * pitch - 0.185, s0 + (i + 1) * pitch + 0.185, y, y + 0.02, 0.275, WORN)))),
  ];
};
const column = (F: Face, s: number, up: boolean, low: boolean): RoofPart[] => {
  const y0 = 3.68, y1 = 10.42, x = UPPER.w / 2, w = 0.78;
  W.add(F, s, SILL.up, UPPER, { hopper: 0.42, ...(up ? { ac: 'head' } : {}) }); W.add(F, s, SILL.low - 0.18, LOWER, { hopper: 0.46, ...(low ? { ac: 'head' } : {}) });
  return [
    ...[-1, 1].map((k) => bar(F, s + (k * (x + w)) / 2 - (w - x) / 2, s + (k * (x + w)) / 2 + (w - x) / 2, y0 + 0.2, y1 - 0.24, 0.11, STONE)),
    bar(F, s - w, s + w, y1 - 0.24, y1, 0.13, STONE), bar(F, s - w, s + w, y0, y0 + 0.24, 0.17, STONE), ...spandrel(F, s, UPPER.w), bar(F, s - x, s + x, SILL.low + LOWER.h - 0.18, SILL.low + LOWER.h, 0.06, PANEL),
    ...nearOnly([5.2, 6.6, 8.2, 9.4].flatMap((y) => [-1, 1].map((k) => bar(F, s + (k * (x + w)) / 2 - (w - x) / 2, s + (k * (x + w)) / 2 + (w - x) / 2, y, y + 0.02, 0.114, WORN)))),
  ];
};

const edge = (outline: readonly AB[], top: number, skip: readonly number[] = []): RoofPart[] => {
  const n = outline.length, dir = (i: number): AB => { const p = outline[i % n]!, q = outline[(i + 1) % n]!, l = Math.hypot(q[0] - p[0], q[1] - p[1]); return [(q[0] - p[0]) / l, (q[1] - p[1]) / l]; };
  let area = 0; outline.forEach((p, i) => { const q = outline[(i + 1) % n]!; area += p[0] * q[1] - q[0] * p[1]; });
  const k = area > 0 ? 1 : -1;
  const at = (i: number, t: number, y: number): CrystalPoint => { const p = outline[i % n]!, u = dir((i + n - 1) % n), v = dir(i % n); return at3(p[0] + k * t * (u[1] + v[1]), p[1] - k * t * (u[0] + v[0]), y); };
  return outline.flatMap((_, i): RoofPart[] => (skip.includes(i) ? [] : [
    { type: 'crystal', colour: COPPER, corners: [i, i + 1].flatMap((j) => [at(j, -0.35, top - 0.02), at(j, 0.24, top + 0.08), at(j, 0.24, top + CAP), at(j, -0.35, top + CAP)]) },
    { type: 'crystal', colour: COPPER_DARK, corners: [i, i + 1].flatMap((j) => [at(j, -0.02, top - 0.1), at(j, 0.07, top - 0.1), at(j, 0.21, top + 0.08), at(j, -0.02, top + 0.08)]) },
  ]));
};
const whole = ({ a0, a1, b0, b1 }: { a0: number; a1: number; b0: number; b1: number }): AB[] => rect(a0, b0, a1, b1);
const edges = (): RoofPart[] => {
  const i = MAIN_OUTLINE.findIndex(([a, b]) => a === MAIN.west && b === MAIN.court), cut: AB[] = [...MAIN_OUTLINE.slice(0, i + 1), [MAIN.west, HOUSE.b0], ...MAIN_OUTLINE.slice(i + 1)];
  return [
    ...edge(cut, TOP.main, [i]), ...edge(whole(HOUSE), TOP.house),
    ...edge(whole(TOWER), TOP.tower, [1]), ...edge(rect(WING.a0, WING.b0, WING.a1, WING.b1), TOP.wing), ...edge(whole(LEAN), TOP.lean, [1, 2]),
  ];
};

const doors = (F: Face, s: number, y: number, w: number, h: number, t: number, transom = 0): RoofPart[] => {
  const x = w / 2, n = transom ? 4 : 5, y0 = y + 0.36, y1 = y + h - 0.1, top = transom ? y1 - transom : y1, step = (top - y0) / n;
  const bars = (u: number, v: number, out: number, colour: string): RoofPart[] => range(n - (transom ? 0 : 1)).map((i) => bar(F, s - x + 0.16, s + x - 0.16, y0 + (i + 1) * step - v, y0 + (i + 1) * step + u, out, colour, t));
  return [
    F.solid(box(s, w, y, y + h), -0.05, t, DOOR),
    { type: 'stripWindows', windows: [{ left: F.at(s - x + 0.06, t), right: F.at(s + x - 0.06, t), y: y0 - 0.04, height: y1 - y0 + 0.08 }], bar: 0.04, deep: 0.03, out: 0.012, glass: '#3b4042', colour: DOOR },
    ...[-1, 1].map((k) => bar(F, s + k * (x - 0.1) - 0.07, s + k * (x - 0.1) + 0.07, y0 - 0.04, y1 + 0.04, t + 0.045, DOOR, t)), bar(F, s - 0.09, s + 0.09, y0 - 0.04, top, t + 0.045, DOOR, t), ...bars(0.035, 0.035, t + 0.045, DOOR),
    ...nearOnly([...bars(0.012, 0.012, t + 0.055, '#a59f90'), ...[-1, 1].map((k) => bar(F, s + k * 0.06 - 0.02, s + k * 0.06 + 0.02, y0, top - 0.05, t + 0.09, '#b9bab6', t)), bar(F, s - x + 0.05, s + x - 0.05, y + 0.02, y + 0.3, t + 0.02, '#8f8d86', t)]),
  ];
};
const plainDoor = (F: Face, s: number, y: number, w = 0.95, h = 2.1, pane = true): RoofPart[] => [
  F.solid(box(s, w + 0.16, y, y + h + 0.08), -0.05, 0.04, ALU), F.solid(box(s, w, y, y + h), 0, 0.055, LEAF),
  ...(pane ? [{ type: 'stripWindows', windows: [{ left: F.at(s - w / 2 + 0.14, 0.055), right: F.at(s + w / 2 - 0.14, 0.055), y: y + 1.15, height: 0.78 }], bar: 0.03, deep: 0.02, out: 0.01, glass: GLASS, colour: ALU } as RoofPart] : []),
];
type P3 = readonly [a: number, b: number, y: number];
const rail = (path: readonly P3[], h = 1, o: { posts?: number; r?: number; mid?: boolean; colour?: string } = {}): RoofPart[] => path.slice(1).flatMap((q, i): RoofPart[] => {
  const p = path[i]!, l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, r = o.r ?? 0.025, da = (r * (q[1] - p[1])) / l, db = (-r * (q[0] - p[0])) / l, n = Math.max(1, Math.round(l / (o.posts ?? 1.2)));
  const line = (y: number): RoofPart => ({ type: 'crystal', colour: o.colour ?? IRON, corners: [p, q].flatMap(([a, b, v]) => [-1, 1].flatMap((k) => [y, y + 2 * r].map((u) => at3(a + k * da, b + k * db, v + u)))) });
  const post = (t: number): RoofPart => { const [a, b, y] = [0, 1, 2].map((j) => p[j]! + t * (q[j]! - p[j]!)) as [number, number, number]; return slab(a - r, b - r, a + r, b + r, y, y + h, o.colour ?? IRON); };
  return [line(h - 2 * r), ...nearOnly([...(o.mid === false ? [] : [line(h * 0.5)]), ...range(n + 1).map((j) => post(j / n))])];
});
const flight = (p: P3, q: P3, w: number, n: number, sides: readonly number[] = [-1, 1]): RoofPart[] => {
  const l = Math.hypot(q[0] - p[0], q[1] - p[1]), u = [(q[0] - p[0]) / l, (q[1] - p[1]) / l] as const, v = [-u[1], u[0]] as const, run = l / n, rise = (q[2] - p[2]) / n;
  const spot = (d: number, x: number, y: number): CrystalPoint => at3(p[0] + u[0] * d + v[0] * x, p[1] + u[1] * d + v[1] * x, y);
  const side3 = (x: number): P3[] => [[p[0] + v[0] * x, p[1] + v[1] * x, p[2] + rise], [q[0] + v[0] * x, q[1] + v[1] * x, q[2]]];
  return [
    ...range(n - 1).map((i): RoofPart => ({ type: 'crystal', colour: IRON, corners: [rise * (i + 1) - 0.05, rise * (i + 1)].flatMap((y) => [[i * run - 0.04, -w / 2], [(i + 1) * run + 0.02, -w / 2], [(i + 1) * run + 0.02, w / 2], [i * run - 0.04, w / 2]].map(([d, x]) => spot(d!, x!, p[2] + y))) })),
    ...[-1, 1].map((k): RoofPart => ({ type: 'crystal', colour: IRON, corners: [[-0.05, p[2]], [0.2, p[2]], [l, q[2] - 0.24], [l, q[2] - 0.02], [-0.05, p[2] + 0.22]].flatMap(([d, y]) => [k * (w / 2), k * (w / 2 + 0.05)].map((x) => spot(d!, x, y!))) })),
    ...sides.flatMap((k) => rail(side3(k * (w / 2 + 0.02)), 0.95)),
  ];
};

const COLUMNS = range(6).map((i) => 0.1 - i * 2.79);
const bay = ({ F, s }: Side): RoofPart[] => {
  const c = s(STEP.b), up: Kind = { w: 1.4, h: 2.7, lights: [1, 2.6, 1], bars: [0.46, 0.92, 1.38, 1.84, 2.28], frame: 0.045, colour: STEEL }, low: Kind = { ...up, h: 2.85, bars: [0.48, 0.96, 1.44, 1.92, 2.4] };
  W.add(F, c, 7.25, up, { hopper: 0.42 }); W.add(F, c, 3.42, low, { hopper: 0.44 });
  const leaf = (s0: number, s1: number, y0: number, y1: number, out = 0.13): RoofPart => bar(F, s0, s1, y0, y1, out, STONE);
  return [
    leaf(c - 1.27, c - 0.7, 3.3, 10.65), leaf(c + 0.7, c + 1.27, 3.3, 10.65), leaf(c - 0.7, c + 0.7, 9.95, 10.65), leaf(c - 0.7, c + 0.7, 6.27, 7.25), bar(F, c - 0.72, c + 0.72, 7.17, 7.27, 0.19, PALE),
    ...nearOnly([4.6, 5.9, 7.2, 8.5, 9.6].flatMap((y) => [-1, 1].map((k) => bar(F, c + k * 0.985 - 0.285, c + k * 0.985 + 0.285, y, y + 0.02, 0.134, WORN)))),
    ...[-1, 1].flatMap((k) => [bar(F, c + k * 1.08 - 0.27, c + k * 1.08 + 0.27, 0, 3.32, 0.4, STONE), ...nearOnly([bar(F, c + k * 1.12 - 0.08, c + k * 1.12 + 0.08, 0.35, 2.6, 0.415, WORN), bar(F, c + k * 1.12 - 0.12, c + k * 1.12 + 0.12, 2.72, 2.98, 0.43, PALE), bar(F, c + k * 1.0 - 0.05, c + k * 1.0 + 0.05, 3.2, 3.42, 0.5, IRON, 0.36)])]),
    bar(F, c - 0.82, c + 0.82, 2.86, 3.32, 0.4, STONE), bar(F, c - 1.4, c + 1.4, 3.3, 3.42, 0.46, PALE),
    ...nearOnly([F.solid([[c - 0.17, 3.12], [c, 2.98], [c + 0.17, 3.12], [c + 0.17, 3.52], [c - 0.17, 3.52]], 0.36, 0.5, PALE), F.solid([[c - 0.11, 3.16], [c, 3.06], [c + 0.11, 3.16], [c + 0.11, 3.46], [c - 0.11, 3.46]], 0.48, 0.515, WORN)]),
    ...doors(F, c, 0.17, 1.62, 2.66, 0.07), 
    ...nearOnly(lettering(F, c + 0.26, 2.02, 0.17, 'S0', '#d9d7cf', { bold: 0.2, t: 0.1, deep: 0.06 })),
    F.slab(c - STEP.half, c + STEP.half, 0, STEP.a - MAIN.bay, 0, STEP.top, PAVING), foot(F, 0, c - 1.36, 0.3), foot(F, c + 1.36, F.length, 0.3),
    ...board(F, s(2.93), 1.25),
  ];
};
const board = (F: Face, s: number, t: number, w = 0.95): RoofPart[] => [
  F.solid(box(s, w, 0.42, 1.95), t - 0.04, t + 0.04, BOARD), ...[-1, 1].map((k) => bar(F, s + k * (w / 2 + 0.05) - 0.045, s + k * (w / 2 + 0.05) + 0.045, 0, 1.85, t + 0.055, '#4c5359', t - 0.055)),
  ...nearOnly([...[0.58, 1.6].map((y) => bar(F, s - w / 2, s + w / 2, y, y + 0.03, t + 0.055, '#4c5359', t)), bar(F, s - 0.36, s - 0.28, 1.7, 1.83, t + 0.05, SIGN, t), bar(F, s - 0.22, s + 0.34, 1.7, 1.78, t + 0.05, SIGN, t),
    bar(F, s - 0.25, s + 0.22, 1.2, 1.26, t + 0.05, SIGN, t), bar(F, s - 0.25, s + 0.14, 1.09, 1.15, t + 0.05, SIGN, t), bar(F, s - 0.2, s + 0.24, 0.48, 0.53, t + 0.05, SIGN, t)]),
];
const eastFront = (): RoofPart[] => {
  const { F: N, s: n } = E_NORTH, { F: S, s } = E_SOUTH;
  return [
    ...COLUMNS.flatMap((b, i) => [...column(N, n(b), [0, 1, 2, 4].includes(i), i !== 3), ...cellar(N, n(b), i === 1 || i === 3 || i === 4 || i === 5)]), ...[12.85, 9.85].flatMap((b, i) => cellar(S, s(b), i === 1, 0.36)),
    ...band(N, 0, N.length + 0.05), ...band(S, -0.05, S.length), foot(N, 0, N.length + 0.08), foot(S, -0.08, S.length), ...bay(E_BAY),
    ...hedge(MAIN.east + 0.5, -16.2, MAIN.east + 1.2, -0.7), ...hedge(MAIN.east + 0.5, 9.2, MAIN.east + 1.2, 15.4),
  ];
};
const hedge = (a0: number, b0: number, a1: number, b1: number, h = 0.7): RoofPart[] => {
  const long = b1 - b0 > a1 - a0, n = Math.max(2, Math.round((long ? b1 - b0 : a1 - a0) / 0.55));
  const ring = (d: number, y: number): CrystalPoint[] => rect(a0 + d, b0 + d, a1 - d, b1 - d).map(([a, b]) => at3(a, b, y));
  return [{ type: 'crystal', colour: HEDGE, corners: [...ring(0.1, 0), ...ring(0, h * 0.35), ...ring(0, h * 0.8), ...ring(0.13, h)] }, ...nearOnly(range(n).map((i) => {
    const t = (i + 0.5) / n, a = long ? (a0 + a1) / 2 + 0.1 * Math.sin(i * 2.4) : a0 + t * (a1 - a0), b = long ? b0 + t * (b1 - b0) : (b0 + b1) / 2 + 0.1 * Math.sin(i * 2.4);
    return loft(circle(ab(a, b), Math.min(0.32, (long ? a1 - a0 : b1 - b0) / 2 - 0.12), 7, i), h - 0.15, circle(ab(a, b), 0.14, 6, i * 1.7), h + 0.06 + 0.05 * Math.sin(i * 3.1), i % 3 ? HEDGE2 : HEDGE);
  }))];
};
const bush = (a: number, b: number, r: number, h: number, colour: string): RoofPart[] => range(3).flatMap((i) => {
  const t = a * 3 + i * 2.1, c = ab(a + 0.45 * r * Math.cos(t), b + 0.35 * r * Math.sin(t)), q = r * (0.72 - 0.08 * i), top = h * (1 - 0.13 * i), f = i === 1 ? HEDGE2 : colour;
  return [loft(circle(c, q * 0.75, 9, t), 0, circle(c, q, 9, t + 0.2), top * 0.45, f), loft(circle(c, q, 9, t + 0.2), top * 0.45, circle(c, q * 0.78, 9, t + 0.4), top * 0.8, f), loft(circle(c, q * 0.78, 9, t + 0.4), top * 0.8, circle(c, q * 0.3, 7, t), top, f)];
});

const porch = ({ F, s }: Side): RoofPart[] => {
  const c = s(PORCH.a), d = PORCH.b - MAIN.south, h = PORCH.half, y = PORCH.floor;
  return [
    F.slab(c - h - 0.05, c + h + 0.05, 0, d + 0.05, 0, y, PAVING), bar(F, c - h, c - 0.9, y, 3.4, 0.08, STONE), bar(F, c + 0.9, c + h, y, 3.4, 0.08, STONE), bar(F, c - 0.9, c + 0.9, 2.95, 3.4, 0.08, STONE),
    ...[-1, 1].flatMap((k): RoofPart[] => {
      const x = c + k * (h - 0.21), at = (u0: number, u1: number, y0: number, y1: number, r: number): RoofPart => bar(F, x - r, x + r, y0, y1, u1, IRON, u0);
      return [
        bar(F, x - 0.21, x + 0.21, y, 3.2, d, STONE, d - 0.45), bar(F, x - 0.18, x + 0.18, y, 3.2, 0.32, STONE), bar(F, x - 0.21, x + 0.21, 3.2, 3.42, d, STONE), bar(F, x - 0.12, x + 0.12, y, 0.42, d - 0.4, WORN, 0.3),
        ...[1.05, 1.75, 2.45].map((v) => at(0.3, d - 0.4, v, v + 0.035, 0.018)), at(0.94, 0.985, 0.42, 3.2, 0.02),
        ...nearOnly([1.2, 2.2].map((v) => bar(F, x - 0.215, x + 0.215, v, v + 0.02, d + 0.005, WORN, d - 0.455))),
      ];
    }),
    bar(F, c - h, c + h, 3.2, 3.42, d, STONE, d - 0.42), F.slab(c - h - 0.28, c + h + 0.28, 0, d + 0.2, 3.42, 0.2, STONE), F.slab(c - h - 0.34, c + h + 0.34, 0, d + 0.26, 3.62, 0.14, COPPER),
    ...doors(F, c, y, 1.72, 2.78, 0.09, 0.36), ...nearOnly([bar(F, c - 0.2, c + 0.2, 3.24, 3.42, 1.25, '#dddbd2', 0.85)]),
  ];
};
const southFront = (): RoofPart[] => {
  const { F, s } = S_MAIN, { F: E, s: e } = S_EAST, c = s(PORCH.a);
  return [
    ...windowWall(F, s(-3.38), 11, 1.553, [0, 2, 4, 6, 9]), ...windowWall(E, e(16.36), 4, 1.6, []),
    ...range(6).flatMap((i) => cellar(F, s(-2.42 + 3.07 * i), i === 0 || i === 2 || i === 4)), ...[17.75, 21.3].flatMap((a, i) => cellar(E, e(a), i === 0, 0.36)),
    ...band(F, c + PORCH.half, F.length), bar(F, F.length, F.length + 0.05, 2.2, 2.42, 0.05, STONE), ...band(E, 0, E.length + 0.05), foot(F, c + PORCH.half + 0.06, F.length + 0.08), foot(E, 0.08, E.length + 0.08), foot(F, 0, c - PORCH.half - 0.06),
    ...porch(S_MAIN), ...tower(), ...wing(),
    ...hedge(PORCH.a - 3, 17.3, PORCH.a - 1.95, 19.3, 0.9), ...hedge(PORCH.a + 1.95, 17.3, PORCH.a + 2.7, 19.1, 0.75), ...board(S_TOWER.F, S_TOWER.s(-11.9), 2.4, 1.15),
    ...nearOnly([[-13, 17.4, 0.45], [-12.2, 17.9, 0.5], [-11.3, 17.5, 0.42], [-14, 12.4, 0.45], [-15, 12.6, 0.5], [-16.2, 12.3, 0.4], [-17.3, 12.6, 0.45]].flatMap(([a, b, r], i) => bush(a!, b!, r!, 0.42, i % 2 ? HOSTA : '#66834a'))),
    ...[[6.4, 10.2], [11.4, 14.9], [16.8, 20.2]].flatMap(([a, c]) => hedge(a!, 16.5, c!, 17.05, 0.38)), ...nearOnly([5.4, 10.9, 15.8, 22].flatMap((a) => bush(a, 16.85, 0.42, 0.7, HEDGE))),
    ...[-24.6, -23.4, -22.3].flatMap((a, i) => bush(a, 12.75, 0.8, 1.5 - 0.2 * i, HEDGE)),
  ];
};
const tower = (): RoofPart[] => {
  const { F, s } = S_TOWER, c = s(-11.36), y0 = 2.12, y1 = 7.1, x = 0.95;
  W.add(F, c, 2.36, { w: 1.5, h: 4.52, lights: [1, 2.8, 1], bars: [0.56, 1.13, 1.7, 2.26, 2.83, 3.39, 3.96], frame: 0.05, colour: STEEL });
  return [
    ...[-1, 1].map((k) => bar(F, c + k * (x - 0.1) - 0.1, c + k * (x - 0.1) + 0.1, y0, y1, 0.13, STONE)), bar(F, c - x, c + x, y1 - 0.22, y1, 0.13, STONE), bar(F, c - x - 0.04, c + x + 0.04, y0, y0 + 0.24, 0.18, PALE),
    ...[-0.63, 0, 0.63].flatMap((d) => [bar(F, c + d - 0.25, c + d + 0.25, 7.42, 8.27, 0.05, COPPER), ...nearOnly(range(8).map((i) => bar(F, c + d - 0.21, c + d + 0.21, 7.49 + i * 0.095, 7.53 + i * 0.095, 0.085, COPPER_DARK)))]),
    foot(F, -0.08, F.length + 0.02, 0.46), foot(W_TOWER.F, 0, W_TOWER.F.length + 0.08, 0.46),
  ];
};
const TALL: Kind = { w: 1.02, h: 2.72, lights: [1, 2.2, 1], bars: [0.55, 1.1, 1.64, 2.18], frame: 0.045, colour: STEEL };
const wing = (): RoofPart[] => {
  const { F, s } = S_WING, y = 4.55;
  return [
    ...[-21.3, -18.55, -15.8].flatMap((a, i) => {
      const c = s(a); W.add(F, c, y, TALL, i === 1 ? { ac: 'head', hopper: 0.5 } : { hopper: 0.5 });
      return [
        ...[-1, 1].map((k) => bar(F, c + k * 0.6 - 0.1, c + k * 0.6 + 0.1, y - 0.2, y + 2.92, 0.11, STONE)), bar(F, c - 0.5, c + 0.5, y + 2.72, y + 2.92, 0.11, STONE), bar(F, c - 0.76, c + 0.76, y - 0.2, y, 0.17, PALE),
        bar(F, c - 0.7, c + 0.7, 3.22, y - 0.2, 0.06, STONE), ...nearOnly([bar(F, c - 0.55, c + 0.55, 3.38, y - 0.42, 0.1, PALE), ...[-1, 1].map((k) => bar(F, c + k * 0.6 - 0.08, c + k * 0.6 + 0.08, y - 0.32, y - 0.2, 0.12, WORN))]),
      ];
    }),
    ...band(F, -0.05, F.length), foot(F, -0.08, F.length),
  ];
};

const WING_LOW: Kind = { w: 1.28, h: 1.16, lights: [1, 1], bars: [0.55], frame: 0.05, colour: GRILLE, glass: '#7a705f' }, NARROW: Kind = { ...WING_LOW, w: 0.8, lights: [1] };
const SASH: Kind = { w: 1.14, h: 1.82, bars: [0.52, 0.55], frame: 0.055, colour: ALU }, WIDE: Kind = { ...SASH, w: 1.85, h: 1.74 }, SLIM: Kind = { ...SASH, w: 0.7, h: 1.55, bars: [] }, SMALL: Kind = { ...SASH, w: 0.72, h: 0.92, bars: [] };
const sash = (F: Face, s: number, y: number, k: Kind, ac = false): RoofPart[] => {
  W.add(F, s, y, k, ac ? { ac: 'foot' } : {});
  return nearOnly([bar(F, s - k.w / 2 - 0.08, s + k.w / 2 + 0.08, y - 0.12, y, 0.09, STONE), ...(k.w > 1 ? [bar(F, s - 0.025, s + 0.025, y, y + 0.52, 0.06, ALU)] : [])]);
};
const wingSides = (): RoofPart[] => {
  const { F, s } = W_WING, { F: N, s: n } = N_WING, { F: E, s: e } = E_WING, y = 3.6, out = 1;
  const low: [number, Kind][] = [[-13.45, NARROW], [-10.4, WING_LOW], [-7.55, WING_LOW], [-4.75, WING_LOW], [-0.85, WING_LOW], [2.6, WING_LOW], [5.5, WING_LOW], [8.45, WING_LOW]];
  low.forEach(([b, k]) => W.add(F, s(b), 0.92, k));
  const a0 = WING.a0 - out, b0 = WING.b0 - out;
  return [
    ...low.map(([b, k]) => bar(F, s(b) - k.w / 2 - 0.1, s(b) + k.w / 2 + 0.1, 0.78, 0.92, 0.14, CONCRETE)), ...nearOnly([bar(F, s(6.72) - 0.22, s(6.72) + 0.22, 1.05, 1.88, 0.05, STEEL), bar(F, s(6.72) - 0.16, s(6.72) + 0.16, 1.11, 1.82, 0.06, '#5b5f60'), bar(F, s(10.1) - 0.36, s(10.1) + 0.36, 1.1, 1.85, 0.05, '#5b5f60')]),
    ...band(F, -0.05, F.length + 0.05, 0.1), foot(F, -0.08, F.length + 0.08, 0.3), ...band(N, N.length - 0.9, N.length + 0.05, 0.1), foot(N, 0, N.length + 0.08, 0.16),
    ...sash(N, n(-12.3), 3.45, { ...SASH, w: 1.05, h: 1.92 }), ...sash(N, n(-22.8), 3.45, { ...SASH, w: 1.05, h: 1.92 }),
    ...plainDoor(F, s(-11.4), y + 0.05, 1, 2.25, false), slab(a0, b0, WING.a0, -10.3, y - 0.2, y, IRON), slab(WING.a0 - 0.05, b0, -24.35, WING.b0, y - 0.2, y, IRON),
    ...nearOnly([-13.6, -12.5, -11.3, -10.5].map((b): RoofPart => ({ type: 'crystal', colour: IRON, corners: [b - 0.04, b + 0.04].flatMap((v) => [at3(WING.a0, v, y - 1.2), at3(WING.a0, v, y - 1.08), at3(a0 + 0.05, v, y - 0.2), at3(a0 + 0.2, v, y - 0.2)]) }))),
    ...rail([[-24.35, b0 + 0.03, y], [a0 + 0.03, b0 + 0.03, y], [a0 + 0.03, -10.33, y], [WING.a0 + 0.04, -10.33, y]], 1.05), ...flight([-20.35, b0 + 0.47, 0], [-24.35, b0 + 0.47, y], 0.86, 17, [-1]),
    ...nearOnly([[-13.75, 6.6], [-12.4, 6.35]].flatMap(([b, v]) => [bar(F, s(b!) - 0.16, s(b!) + 0.16, v!, v! + 0.22, 0.42, '#54585a', 0.14), bar(F, s(b!) - 0.03, s(b!) + 0.03, v! - 0.05, v! + 0.04, 0.3, IRON)])),
    ...[0.1, -2.55, -5.3, -7.95].flatMap((b) => sash(E, e(b), 3.12, SMALL)), ...plainDoor(E, e(-10.85), 2.14, 0.98, 2.3), foot(E, 0, E.length, 0.16),
    slab(WING.a1 - 0.05, -12.1, WING.a1 + 1.05, -9.6, 1.94, 2.12, IRON), ...rail([[WING.a1, -12.08, 2.12], [WING.a1 + 1.03, -12.08, 2.12], [WING.a1 + 1.03, -9.6, 2.12]], 1), ...flight([WING.a1 + 0.53, -5.6, 0], [WING.a1 + 0.53, -9.6, 2.12], 0.92, 11, [-1]),
    ...nearOnly([-11.8, -10].map((b) => slab(WING.a1 + 0.92, b - 0.04, WING.a1 + 1, b + 0.04, 0, 1.94, IRON))),
  ];
};

const courtSides = (): RoofPart[] => {
  const { F: S, s } = N_COURT, { F, s: w } = W_COURT, { F: L, s: l } = W_LEAN, areaway: Kind = { ...BASEMENT, w: 1.2, h: 0.78, bars: [0.26, 0.52] }, tall: Kind = { ...BASEMENT, w: 1.38, h: 1.56, bars: [0.31, 0.62, 0.94, 1.25] };
  [4.86, 1.42, -1.82, -9.5].forEach((a) => W.add(S, s(a), 0.56, areaway)); [-11.7, -8.8, -5.7, -3, -0.1].forEach((b, i) => W.add(L, l(b), 0.62, tall, i > 1 ? { ac: 'head' } : {}));
  return [
    ...[7.7, 4.53, 1.36, -1.86, -5.02, -8.15].flatMap((a, i) => [...sash(S, s(a), 7.63, SASH, i !== 5), ...sash(S, s(a), 3.86, SASH)]), foot(S, S.length - (WING.a1 - MAIN.end), S.length, 0.12),
    ...[-11.9, -9.13, -6.3, -3.48, -0.65].flatMap((b, i) => [...sash(F, w(b), 7.95, { ...SASH, h: 2.05 }, i !== 0), ...sash(F, w(b), 4.42, WIDE, i % 2 === 1)]), ...sash(F, w(2.35), 4.42, SLIM), ...sash(F, w(2.35), 7.8, SLIM),
    ...plainDoor(L, l(2.65), 0.1, 0.95, 2.05), foot(L, 0, l(2.1), 0.14), foot(N_LEAN.F, 0, N_LEAN.F.length + 0.08, 0.14),
    ...[rect(4.45, -11.4, 4.65, 2.4), rect(-2.9, 2.2, 4.65, 2.4), rect(-8.9, 2.2, -6.1, 2.4)].map((o): RoofPart => ({ type: 'block', outline: o.map(([a, b]) => ab(a, b)), y: 0, height: 0.14, colour: CONCRETE })),
    slab(4.65, -11.4, LEAN.a0, 3.6, 0, 0.03, WORN), slab(-8.9, 2.4, 4.65, 3.6, 0, 0.03, WORN),
    ...rail([[4.55, -11.4, 0.14], [4.55, 2.3, 0.14], [-2.9, 2.3, 0.14]], 0.95, { posts: 1.9 }), ...rail([[-6.1, 2.3, 0.14], [-8.9, 2.3, 0.14]], 0.95, { posts: 1.4 }),
  ];
};
const northEnd = (): RoofPart[] => {
  const { F, s } = N_MAIN, { F: I, s: i } = N_INNER, { F: S, s: w } = W_STEP, y = 3.2, up = 7.25, mid = 5.35, b0 = MAIN.north + 0.05, { step, west, inner } = MAIN;
  const pier = (a: number): RoofPart => ({ type: 'wallCourse', path: [[a - 0.24, b0 + 0.55], [a + 0.24, b0 + 0.55], [a + 0.24, b0 + 0.07], [a - 0.24, b0 + 0.07], [a - 0.24, b0 + 0.55]].map(([p, q]) => ab(p!, q!)), y: 0, height: y - 0.2, depth: 0.2, surface: 'brick', mortar: MORTAR, colour: BRICK, closed: false });
  const high: Kind = { ...UPPER, w: 1.3, h: 2.42, lights: undefined, bars: [0.6, 0.63], colour: ALU };
  return [
    ...[21.75, 17.75].flatMap((a) => { const c = s(a), v = 7.78; W.add(F, c, v, high, { ac: 'foot' }); return [...[-1, 1].map((k) => bar(F, c + k * 0.78 - 0.14, c + k * 0.78 + 0.14, v - 0.2, v + 2.64, 0.11, STONE)), bar(F, c - 0.65, c + 0.65, v + 2.42, v + 2.64, 0.11, STONE), bar(F, c - 0.98, c + 0.98, v - 0.2, v, 0.16, PALE)]; }),
    ...band(F, -0.05, F.length + 0.05), foot(F, -0.08, F.length + 0.08),
    slab(west, b0, step, inner, y - 0.2, y - 0.06, CONCRETE), slab(west - 0.12, b0 - 0.12, step, inner, y - 0.06, y, COPPER), pier(12.4), pier(west + 0.3),
    ...plainDoor(S, w(-15.6), y + 0.03, 0.98, 2.1), ...plainDoor(I, i(14.35), up, 0.98, 2.15),
    ...rail([[step - 0.03, b0, y], [west + 0.04, b0, y]], 1), ...flight([5.7, b0 + 0.47, 0], [west - 0.1, b0 + 0.47, y], 0.92, 15), ...flight([13.95, b0 + 0.57, y], [11.3, b0 + 0.57, mid], 0.96, 11),
    slab(west + 0.05, b0 + 0.12, 11.3, inner, mid - 0.14, mid, IRON), ...rail([[11.3, b0 + 0.15, mid], [west + 0.08, b0 + 0.15, mid], [west + 0.08, inner, mid]], 1), slab(west + 0.1, b0 + 0.16, west + 0.2, b0 + 0.26, y, mid, IRON),
    ...flight([11.3, inner - 0.5, mid], [13.35, inner - 0.5, up], 0.84, 9, [-1]), slab(13.35, inner - 1, step, inner, up - 0.14, up, IRON), ...rail([[13.35, inner - 0.98, up], [step, inner - 0.98, up]], 1),
    ...nearOnly([bar(S, 0.32, 0.4, 0.2, 10.9, 0.08, '#6f5c52', 0)]),
  ];
};

const roofs = (): RoofPart[] => {
  const { a0, a1, b0, b1 } = HOUSE, pent = side([a0, b1], [a1, b1]), pentE = side([a1, b1], [a1, b0]), pentN = side([a1, b0], [a0, b0]), pentW = side([a0, b0], [a0, b1]), roof = TOP.main;
  const air = (a: number, b: number, y: number): RoofPart[] => [slab(a - 0.95, b - 0.62, a + 0.95, b + 0.62, y + 0.15, y + 1.25, UNIT), ...nearOnly([loft(circle(ab(a - 0.45, b), 0.36, 10), y + 1.25, circle(ab(a - 0.45, b), 0.33, 10), y + 1.31, '#4d5153'), slab(a - 0.9, b - 0.66, a + 0.2, b + 0.66, y + 0.35, y + 1, GRILLE)])];
  [[pentW.F, pentW.s(4.2)], [pentN.F, pentN.s(12.2)], [pentE.F, pentE.s(4.6)], [pent.F, pent.s(15.2)]].forEach(([F, s]) => W.add(F as Face, s as number, 12.05, { w: 0.82, h: 0.95, bars: [0.4], frame: 0.05, colour: ALU }));
  const curb = 0.03, cover = (r: { a0: number; a1: number; b0: number; b1: number }, y: number, colour: string): RoofPart => slab(r.a0 + 0.3, r.b0 + 0.3, r.a1 - 0.3, r.b1 - 0.3, y - 2, y + curb, colour);
  const duct: [number, number][] = [[7, 9.7], [8.3, 9.75], [9.4, 10.5], [10.3, 11.1], [13.2, 11.1]], half = 0.5;
  return [
    ...plainDoor(pent.F, pent.s(11), roof + 0.02, 1.05, 2, false).map((p) => ({ ...p, colour: '#7fa394' })), cover(WING, TOP.wing, WING_ROOF), slab(TOWER.a0 + 0.3, MAIN.notch + 0.3, TOWER.a1 - 0.2, TOWER.b1 - 0.3, TOP.tower - 2, TOP.tower + curb, WING_ROOF), cover(LEAN, TOP.lean, WING_ROOF),
    slab(-8.2, 11, -6.6, 12.9, roof, roof + 0.4, COPPER), { type: 'crystal', colour: '#74948a', glass: '#93a9ad', corners: [...rect(-8.15, 11.05, -6.65, 12.85).map(([a, b]) => at3(a, b, roof + 0.4)), at3(-7.4, 11.7, roof + 0.95), at3(-7.4, 12.2, roof + 0.95)] },
    slab(4.85, 8.6, 6.3, 10.9, roof, roof + 1.35, UNIT), slab(6.3, 9.2, 7.1, 10.2, roof + 0.3, roof + 1, UNIT),
    ...duct.slice(1).map((q, i): RoofPart => { const p = duct[i]!, l = Math.hypot(q[0] - p[0], q[1] - p[1]), n = [(-(q[1] - p[1]) / l) * half, ((q[0] - p[0]) / l) * half] as const, e = [((q[0] - p[0]) / l) * 0.12, ((q[1] - p[1]) / l) * 0.12] as const; return { type: 'crystal', colour: DUCT, corners: [roof + 0.2, roof + 0.85].flatMap((y) => [[p, -1], [q, 1]].flatMap(([r, d]) => [-1, 1].map((k) => at3((r as number[])[0]! + n[0] * k + e[0] * (d as number), (r as number[])[1]! + n[1] * k + e[1] * (d as number), y)))) }; }),
    slab(20.25, 7.1, 21.35, 8.3, roof, roof + 1.5, '#8a7d70'), slab(20.15, 7, 21.45, 8.4, roof + 1.5, roof + 1.62, COPPER), loft(circle(ab(18.9, 13), 0.3, 8), roof, circle(ab(18.9, 13), 0.3, 8), roof + 0.8, UNIT), slab(18.3, 12.75, 19.5, 13.25, roof + 0.8, roof + 1.1, UNIT),
    slab(13.4, 3.7, 15.5, 5.8, TOP.house, TOP.house + 0.45, WING_ROOF), slab(-12, 10.7, -10.7, 12.4, TOP.tower, TOP.tower + 0.5, WING_ROOF),
    ...air(-22.8, -7.8, TOP.wing), ...air(-14.8, -4, TOP.wing), ...air(-20.4, 8.4, TOP.wing), slab(-13.6, -10.8, -12.4, -9.5, TOP.wing, TOP.wing + 0.55, COPPER), slab(-13.5, -13.3, -12.6, -12.1, TOP.wing, TOP.wing + 1, '#7d6255'),
    ...rail([[-25.6, -9.7, TOP.wing], [-25.6, -6.1, TOP.wing]], 0.95, { colour: RAIL }), ...rail([[-11.6, -6.3, TOP.wing], [-11.6, -2.4, TOP.wing]], 0.95, { colour: RAIL }), ...rail([[-22.2, 11, TOP.wing], [-18.4, 11, TOP.wing]], 0.95, { colour: RAIL }),
    ...rail([[MAIN.front + 0.35, 13.5, roof + CAP], [MAIN.front + 0.35, MAIN.south - 0.35, roof + CAP], [MAIN.jog - 0.6, MAIN.south - 0.35, roof + CAP]], 1, { posts: 2.6, colour: RAIL }),
  ];
};

const walls = [...eastFront(), ...southFront(), ...wingSides(), ...courtSides(), ...northEnd()], above = roofs();
export default {
  osm: 'w14748487',
  name: 'Astronomy and Astrophysics Building',
  wall: BRICK, roof: GRAVEL, trim: STONE, glass: GLASS,
  surface: 'brick', mortar: MORTAR, style: 'blank',
  doors: [
    { wall: S_MAIN.F.at(S_MAIN.s(PORCH.a), 0) as [number, number], width: 1.2, height: 2.2, shape: 'rect' },
    { wall: E_BAY.F.at(E_BAY.s(STEP.b), 0) as [number, number], width: 1.2, height: 2.2, shape: 'rect' },
  ],
  roofParts: [...W.parts(), ...edges(), ...walls, ...above],
} satisfies BuildingProfile;
