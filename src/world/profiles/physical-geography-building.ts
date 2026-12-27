import type { CrystalPoint } from '../appearance/parts/crystal.ts';
import type { ReliefBar } from '../appearance/parts/relief-panels.ts';
import type { BuildingProfile, LocalXZ, RoofPart } from '../appearance/profile.ts';
import { lettering } from './kit/lettering.ts';
import { nearOnly } from './kit/near-only.ts';
import {
  ab, B, BED_TOP, DECK, DOOR, DOOR_FLIGHT, E, END_FLIGHT, FB, FRONT, NORTH_BED, SIDE, SIDE_FLIGHT, TERRACE, W, wall, type AB,
} from './kit/physical-geography-plan.ts';
import { circle, loft, type Face } from './kit/stonework.ts';


const BRICK = '#6e4c42', MORTAR = '#ab9c8b';
const STONE = '#c9bea8', PALE = '#d6ccb8', WORN = '#b3ab98', JOINT = '#a1977f';
const COPPER = '#7ba08f', SOFFIT = '#8f8a78';
const STEEL = '#c6bda6', GLASS = '#4b5a60', MEMBRANE = '#5b5d5e';
const GREEN = '#2f4b43', TEAL = '#446a70', IRON = '#26292a';
const STEP = '#aaa598', RUBBLE = '#8d8777', CONCRETE = '#b9b7b0', LEAF = '#4e6136', LEAF2 = '#62733f', SOIL = '#4a4034';
const TIN = '#a7aaa8', UNIT = '#93a19a', DARK = '#4b4f50';

type Pt = readonly [s: number, y: number];
const range = (n: number): number[] => Array.from({ length: n }, (_, i) => i);
const box = (s: number, w: number, y0: number, y1: number): Pt[] => [[s - w / 2, y0], [s + w / 2, y0], [s + w / 2, y1], [s - w / 2, y1]];
const bar = (F: Face, s0: number, s1: number, y0: number, y1: number, out: number, colour: string, from = -0.05): RoofPart => F.solid([[s0, y0], [s1, y0], [s1, y1], [s0, y1]], from, out, colour);
const slab = (a0: number, b0: number, a1: number, b1: number, y0: number, y1: number, colour: string): RoofPart =>
  ({ type: 'block', outline: [ab(a0, b0), ab(a1, b0), ab(a1, b1), ab(a0, b1)], y: y0, height: y1 - y0, colour });
const at3 = ([a, b]: AB, y: number): CrystalPoint => { const p = ab(a, b); return [p[0], y, p[1]]; };
const lines = (F: Face, s0: number, s1: number, y0: number, y1: number, t: number, dir: 'courses' | 'ribs', pitch: number, width: number, colour: string, start = 0): RoofPart =>
  ({ type: 'scoreLines', faces: [[F.at3(s0, t, y0), F.at3(s1, t, y0), F.at3(s1, t, y1), F.at3(s0, t, y1)]], dir, pitch, width, colour, start, out: 0.012 });

const Y = { stone: 1.42, base: 2.42, string: [11.82, 12.17], bed: 14.95, eaves: 16.38, coping: [18.2, 18.48] } as const;
interface Row { sill: number; h: number; rows: number }
const GROUND: Row = { sill: 3.4, h: 2.72, rows: 5 }, FIRST: Row = { sill: 7.85, h: 2.58, rows: 4 }, TOP: Row = { sill: 12.25, h: 2.35, rows: 4 };
const NARROW = 1.2, WIDE = 1.92, RING = 0.27;
const OUTER = 8.87, MIDDLE = [-5.055, -1.685, 1.685, 5.055] as const, EAST_BAYS = range(5).map((i) => (i - 2) * 2.98), SIDE_BAY = 3.65;

const window = (F: Face, s: number, { sill: y, h, rows }: Row, w: number, o: { cols?: number; foot?: number; sillless?: boolean } = {}): RoofPart[] => {
  const { cols = w > 1.5 ? 5 : 3, foot = y, sillless = false } = o, x = w / 2, head = y + h;
  return [
    ...[-1, 1].map((k) => F.solid(box(s + k * (x + RING / 2 - 0.02), RING, foot, head), -0.05, 0.07, STONE)), F.solid(box(s, w + 2 * RING - 0.04, head - 0.02, head + RING), -0.05, 0.07, STONE),
    ...(sillless ? [] : [F.solid(box(s, w + 2 * RING + 0.12, y - 0.2, y + 0.02), -0.28, 0.15, PALE)]),
    ...nearOnly([
      ...[-1, 1].flatMap((k) => [F.solid(box(s + k * (x - 0.01), 0.06, y, head), -0.29, 0, STONE), F.solid(box(s + k * (x + RING - 0.07), 0.1, foot, head + RING), 0, 0.12, PALE)]),
      F.solid(box(s, w, head - 0.04, head + 0.02), -0.29, 0, JOINT), F.solid(box(s, w + 2 * RING - 0.04, head + RING - 0.1, head + RING), 0, 0.12, PALE),
    ]),
    lines(F, s - x + 0.02, s + x - 0.02, y, head, -0.275, 'ribs', w / cols, 0.045, STEEL), lines(F, s - x + 0.02, s + x - 0.02, y, head, -0.272, 'courses', h / rows, 0.045, STEEL, y % (h / rows)),
  ];
};
const cooler = (F: Face, s: number, { sill, h }: Row, up = 0.42): RoofPart[] => nearOnly([
  F.solid(box(s, 0.64, sill + h * up, sill + h * up + 0.44), -0.25, 0.42, '#c6c4bb'), F.solid(box(s, 0.54, sill + h * up + 0.06, sill + h * up + 0.38), 0.41, 0.44, '#55585a'),
]);
const joined = (F: Face, s: number, panel = true): RoofPart[] => {
  const w = WIDE + 2 * RING, head = GROUND.sill + GROUND.h + RING;
  return [
    ...(panel ? [F.solid(box(s, WIDE + 0.02, Y.base, GROUND.sill - 0.2), -0.05, 0.03, WORN)] : []),
    F.solid(box(s, w, head, head + 0.34), -0.05, 0.05, WORN), F.solid(box(s, w + 0.36, head + 0.44, head + 0.66), -0.05, 0.34, PALE), F.solid(box(s, w - 0.12, head + 0.66, FIRST.sill - 0.2), -0.05, 0.05, PALE),
    ...nearOnly([...(panel ? [F.solid(box(s, WIDE - 0.34, Y.base + 0.18, GROUND.sill - 0.36), 0.03, 0.06, STONE)] : []), F.solid(box(s, w + 0.14, head + 0.32, head + 0.45), 0, 0.2, STONE), F.solid(box(s, w + 0.4, head + 0.6, head + 0.68), 0, 0.38, WORN)]),
  ];
};

interface Ends {  left: boolean; right: boolean }
type Layer = readonly [y0: number, y1: number, out: number, colour: string, near?: boolean];
const mould = (F: Face, layers: readonly Layer[], e: Ends, gap?: readonly [number, number]): RoofPart[] => layers.flatMap(([y0, y1, out, colour, near]) => {
  const s0 = e.left ? -out : 0, s1 = F.length + (e.right ? out : 0), runs = gap ? [[s0, gap[0]], [gap[1], s1]] : [[s0, s1]], p = runs.map(([p0, p1]) => bar(F, p0!, p1!, y0, y1, out, colour));
  return near ? nearOnly(p) : p;
});
const BASE: Layer[] = [[Y.stone, 1.92, 0.13, STONE], [1.92, 2.0, 0.17, PALE, true], [2.0, 2.1, 0.11, WORN, true], [1.92, Y.base, 0.07, STONE]];
const STRING: Layer[] = [[Y.string[0], 11.98, 0.07, STONE], [11.98, 12.1, 0.16, PALE], [12.1, Y.string[1], 0.12, WORN]];
const CORNICE: Layer[] = [
  [Y.bed, 15.14, 0.09, STONE], [15.14, 15.42, 0.13, SOFFIT], [15.42, 15.58, 0.3, STONE], [15.58, 15.92, 0.36, SOFFIT], [15.92, 16.17, 0.85, WORN], [16.17, 16.3, 0.91, PALE], [16.3, Y.eaves, 0.95, COPPER],
];
const DENTIL: ReliefBar[] = [[0.07, 0, 0.17, 0.21, 0.17]], MODILLION: ReliefBar[] = [[0.17, 0, 0.27, 0.27, 0.46]];
const gutter = (F: Face, e: Ends): RoofPart => {
  const l = e.left ? 0.93 : 0, r = e.right ? 0.93 : 0;
  return { type: 'crystal', colour: COPPER, corners: [F.at3(-l, 0.93, Y.eaves - 0.02), F.at3(F.length + r, 0.93, Y.eaves - 0.02), F.at3(0, -0.02, Y.eaves - 0.02), F.at3(F.length, -0.02, Y.eaves - 0.02), F.at3(0, 0, 16.62), F.at3(F.length, 0, 16.62), F.at3(0, -0.02, 16.62), F.at3(F.length, -0.02, 16.62)] };
};
const quoins = (F: Face, end: 'left' | 'right', odd: boolean): RoofPart[] => ([[Y.base, Y.string[0], 23], [Y.string[1], Y.bed, 7]] as const).flatMap(([y0, y1, n]) => {
  const p = (y1 - y0) / n, span = (w: number, out: number): [number, number] => (end === 'left' ? [-out, w] : [F.length - w, F.length + out]);
  return [
    bar(F, ...span(0.56, 0.03), y0, y1, 0.03, JOINT),
    ...nearOnly(range(n).map((i) => bar(F, ...span(i % 2 === (odd ? 1 : 0) ? 0.92 : 0.6, 0.075), y0 + i * p + 0.025, y0 + (i + 1) * p - 0.025, 0.075, i % 3 === 1 ? PALE : STONE, 0))),
  ];
});
const parapet = (F: Face, at: readonly number[], e: Ends): RoofPart[] => {
  const s0 = e.left ? 0 : -0.05, s1 = F.length + (e.right ? 0 : 0.05), y0 = 17.1, y1 = Y.coping[0], T = -0.42, w = 2.14, cuts = [s0, ...at.flatMap((s) => [s - w / 2, s + w / 2]), s1];
  return [
    bar(F, s0, s1, 16.4, y0, 0.02, BRICK, T), bar(F, s0 - (e.left ? 0.1 : 0), s1 + (e.right ? 0.1 : 0), Y.coping[0], Y.coping[1], 0.1, COPPER, T - 0.08),
    ...range(cuts.length / 2).map((i) => bar(F, cuts[2 * i]!, cuts[2 * i + 1]!, y0, y1, 0.02, BRICK, T)),
    ...[...(e.left ? [[-0.05, 0.62]] : []), ...(e.right ? [[F.length - 0.62, F.length + 0.05]] : [])].map(([p0, p1]) => bar(F, p0!, p1!, 16.4, y1, 0.05, STONE)),
    ...nearOnly(at.flatMap((s) => [
      bar(F, s - w / 2, s + w / 2, y0, y0 + 0.05, 0.05, COPPER, T),
      ...range(6).flatMap((i) => {
        const x = s + ((i - 2.5) * w) / 6, ring = (r: number, y: number): CrystalPoint[] => [[-r, -r], [r, -r], [r, r], [-r, r]].map(([d, t]) => F.at3(x + d!, -0.2 + t!, y));
        return [[0.13, y0 + 0.05, 0.13, y0 + 0.17], [0.075, y0 + 0.17, 0.12, y0 + 0.42], [0.12, y0 + 0.42, 0.06, y0 + 0.62], [0.115, y0 + 0.62, 0.06, y1]].map(([r0, p, r1, q]): RoofPart => ({ type: 'crystal', colour: STONE, corners: [...ring(r0!, p!), ...ring(r1!, q!)] }));
      }),
    ])),
  ];
};
const dress = (F: Face, e: Ends, odd: readonly [boolean, boolean], gap?: readonly [number, number]): RoofPart[] => [
  ...mould(F, BASE, e, gap), ...mould(F, STRING, e), ...mould(F, CORNICE, e), gutter(F, e),
  lines(F, 0, F.length, Y.stone, 1.9, 0.135, 'ribs', 1.35, 0.02, JOINT),
  ...([[DENTIL, 0.31, 15.17, 0.12, 0.25], [MODILLION, 0.62, 15.64, 0.35, 0.8]] as const).map(([p, width, y, t, past]): RoofPart => ({ type: 'reliefPanels', from: F.at(e.left ? -past : 0.02, t), to: F.at(F.length + (e.right ? past : -0.02), t), y, width, panels: [p], colour: p === DENTIL ? PALE : WORN })),
  ...(e.left ? quoins(F, 'left', odd[0]) : []), ...(e.right ? quoins(F, 'right', odd[1]) : []),
];
const flood = (F: Face, s: number, y: number): RoofPart[] => nearOnly([F.solid(box(s, 0.55, y, y + 0.32), 0, 0.4, DARK)]);
const plate = (F: Face, s: number, y: number, w: number, h: number, colour: string): RoofPart[] => nearOnly([F.solid(box(s, w, y, y + h), -0.02, 0.05, colour)]);

const both: Ends = { left: true, right: true };
const fence = (p: CrystalPoint, q: CrystalPoint, high = 0.95): RoofPart[] => {
  const l = Math.hypot(q[0] - p[0], q[2] - p[2]), nx = (0.022 * (q[2] - p[2])) / l, nz = (-0.022 * (q[0] - p[0])) / l;
  const rail = (y: number, h: number): RoofPart => ({ type: 'crystal', colour: IRON, corners: [p, q].flatMap(([x, v, z]) => [-1, 1].flatMap((k): CrystalPoint[] => [[x + k * nx, v + y, z + k * nz], [x + k * nx, v + y + h, z + k * nz]])) });
  const side = (u: CrystalPoint, v: CrystalPoint): CrystalPoint[] => [[u[0], u[1] + 0.1, u[2]], [v[0], v[1] + 0.1, v[2]], [v[0], v[1] + high, v[2]], [u[0], u[1] + high, u[2]]];
  return [rail(high - 0.05, 0.05), ...nearOnly([rail(0.1, 0.03)]), { type: 'scoreLines', faces: [side(p, q), side(q, p)], dir: 'ribs', pitch: 0.15, width: 0.022, out: 0.004, colour: IRON }];
};
const post = (a: number, b: number, y0: number, y1: number): RoofPart => slab(a - 0.03, b - 0.03, a + 0.03, b + 0.03, y0, y1, IRON);
const shrubs = (p: AB, q: AB, y: number, size: number, n: number): RoofPart[] => range(n).map((i) => {
  const f = n > 1 ? i / (n - 1) : 0.5, r = size * (0.44 + 0.1 * ((i * 7) % 3)), c = ab(p[0] + (q[0] - p[0]) * f, p[1] + (q[1] - p[1]) * f), h = r * (1.1 + 0.25 * ((i * 5) % 3));
  return { type: 'crystal', colour: i % 3 === 1 ? LEAF2 : LEAF, corners: [[0.75, 0], [1, 0.4], [0.62, 0.85]].flatMap(([g, v]) => circle(c, r * g!, 7, i + v!).map(([x, z]): CrystalPoint => [x, y + h * v!, z])) };
});

const front = (): RoofPart[] => {
  const F = wall([FRONT, -FB], [FRONT, FB], [0, 0]), c = F.length / 2, sides = [c - SIDE_BAY, c + SIDE_BAY];
  const back = [wall([W, -B], [W, -FB], [0, -8]), wall([W, FB], [W, B], [0, 8])], turn = [wall([W, -FB], [FRONT, -FB], [-12.8, 0]), wall([FRONT, FB], [W, FB], [-12.8, 0])];
  const ends: Ends[] = [{ left: true, right: false }, { left: false, right: true }];
  return [
    ...dress(F, both, [false, false], [c - DOOR.out + 0.05, c + DOOR.out - 0.05]), ...parapet(F, [...sides.slice(0, 1), c, ...sides.slice(1)], both),
    ...back.flatMap((G, i) => [...dress(G, ends[i]!, [false, false]), ...parapet(G, [], ends[i]!)]),
    ...turn.flatMap((G, i) => [...dress(G, ends[1 - i]!, [true, true]), ...parapet(G, [], ends[1 - i]!)]),
    ...sides.flatMap((s) => [...window(F, s, GROUND, NARROW), ...window(F, s, FIRST, NARROW), ...window(F, s, TOP, NARROW, { sillless: true })]), ...window(F, c, TOP, NARROW, { sillless: true }),
    ...cooler(F, sides[0]!, GROUND, 0.5), ...cooler(F, sides[1]!, GROUND, 0.4), ...sides.flatMap((s) => cooler(F, s, FIRST)), ...cooler(F, sides[1]!, TOP, 0.5),
    ...entrance(F, c), ...middleWindow(F, c),
    ...plate(F, 1.55, 2.62, 0.62, 0.26, '#a83430'), ...plate(back[0]!, 0.95, 1.5, 0.46, 0.5, '#c4c5c2'), ...flood(turn[1]!, 0.75, 8.6),
  ];
};
const MID_ROW: Row = { sill: 8.2, h: 2.23, rows: 4 };
const middleWindow = (F: Face, s: number): RoofPart[] => {
  const x = NARROW / 2, top = MID_ROW.sill + MID_ROW.h + RING;
  const scroll = (k: number): RoofPart[] => range(5).map((i) => { const y = 7.95 + i * 0.26, reach = [0.46, 0.42, 0.3, 0.2, 0.15][i]!, u = x + RING - 0.03; return F.solid([[s + k * u, y], [s + k * (u + reach), y], [s + k * (u + [0.42, 0.3, 0.2, 0.15, 0.05][i]!), y + 0.26], [s + k * u, y + 0.26]], -0.05, 0.2 - 0.02 * i, STONE); });
  return [
    ...window(F, s, MID_ROW, NARROW, { foot: 7.95 }), ...scroll(1), ...scroll(-1),
    F.solid(box(s, 1.98, top - 0.02, top + 0.12), -0.05, 0.16, STONE), F.solid([[s - 1.02, top + 0.12], [s + 1.02, top + 0.12], [s + 1.14, top + 0.32], [s - 1.14, top + 0.32]], -0.05, 0.36, PALE),
    ...nearOnly([...[-1, 1].map((k) => F.solid(box(s + k * (x + RING + 0.04), 0.18, top - 0.42, top + 0.04), 0, 0.14, PALE)), F.solid(box(s, 2.34, top + 0.32, top + 0.39), -0.05, 0.42, WORN)]),
  ];
};
const entrance = (F: Face, s: number): RoofPart[] => {
  const y0 = DOOR.sill, w = 1.75, x = w / 2, leaf = 4.62, head = 5.7, cap = 5.72, at = [1.24, 1.83], corona = 6.62, apex = 7.72, half = 2.02, deep = 0.78;
  const pilaster = (k: number): RoofPart[] => {
    const m = s + (k * (at[0]! + at[1]!)) / 2, p = at[1]! - at[0]!;
    return [
      F.solid(box(m, p, DOOR.top, cap), -0.05, 0.3, STONE), F.solid(box(m, p + 0.14, DOOR.top - 0.02, DOOR.top + 0.26), -0.05, 0.38, STONE), F.solid(box(m, p + 0.14, cap - 0.24, cap), -0.05, 0.38, PALE),
      lines(F, m - p / 2 + 0.04, m + p / 2 - 0.04, DOOR.top + 0.3, cap - 0.3, 0.3, 'ribs', 0.088, 0.04, JOINT),
      F.solid(box(s + k * (x + 0.17), 0.4, y0, cap), -0.05, 0.1, WORN), F.solid(box(s + k * (x - 0.02), 0.08, y0, head), -0.29, 0, STONE),
      ...nearOnly([F.solid(box(m, p + 0.2, DOOR.top - 0.02, DOOR.top + 0.1), 0, 0.42, PALE), F.solid(box(s + k * (x + 0.05), 0.08, y0, cap), 0.05, 0.14, STONE)]),
    ];
  };
  const rake = (k: number): RoofPart[] => [
    F.solid([[s + k * half, corona + 0.02], [s + k * half, corona + 0.2], [s, apex], [s, apex - 0.2]], -0.05, deep, WORN), F.solid([[s + k * (half + 0.05), corona + 0.2], [s + k * (half + 0.05), corona + 0.25], [s, apex + 0.05], [s, apex - 0.01]], -0.05, deep + 0.05, COPPER),
  ];
  const steps = DOOR_FLIGHT.tops.map((top, i) => slab(FRONT - DOOR.landing - (i + 1) * DOOR_FLIGHT.run, -DOOR.half, FRONT - DOOR.landing - i * DOOR_FLIGHT.run + 0.02, DOOR.half, 0, top, i % 2 ? STEP : '#b4afa2'));
  return [
    F.solid(box(s, w, y0, leaf), -0.29, -0.2, GREEN), F.solid(box(s, w, leaf, leaf + 0.14), -0.29, -0.16, GREEN),
    lines(F, s - x, s + x, leaf + 0.14, head, -0.27, 'ribs', w / 6, 0.05, GREEN), lines(F, s - x, s + x, leaf + 0.14, head, -0.27, 'courses', 0.48, 0.05, GREEN, 0.38),
    ...nearOnly([
      F.solid(box(s, 0.05, y0, leaf), -0.2, -0.17, '#1e322d'),
      ...[-1, 1].flatMap((k) => [[0.05, 0.3], [0.34, 0.42], [0.46, 0.7], [0.74, 0.82], [0.86, 0.95]].flatMap(([p, q]) => [F.solid(box(s + (k * w) / 4, w / 2 - 0.2, y0 + p! * (leaf - y0), y0 + q! * (leaf - y0)), -0.2, -0.17, '#3d5e54')])),
      ...[-0.09, 0.09].map((d) => F.solid(box(s + d, 0.05, y0 + 1, y0 + 1.3), -0.2, -0.12, '#8d7a4c')),
    ]),
    ...pilaster(1), ...pilaster(-1), F.solid(box(s, 2 * x + 0.7, head, cap + 0.02), -0.05, 0.1, WORN),
    F.solid(box(s, 3.74, cap, cap + 0.3), -0.05, 0.32, STONE), F.solid(box(s, 3.68, cap + 0.3, corona - 0.16), -0.05, 0.28, STONE), F.solid(box(s, 3.86, corona - 0.16, corona), -0.05, 0.42, SOFFIT),
    F.solid(box(s, 2 * half, corona, corona + 0.2), -0.05, deep, WORN), F.solid([[s - half + 0.2, corona + 0.2], [s + half - 0.2, corona + 0.2], [s, apex - 0.16]], -0.05, 0.36, STONE), ...rake(1), ...rake(-1),
    { type: 'reliefPanels', from: F.at(s - half + 0.06, 0.4), to: F.at(s + half - 0.06, 0.4), y: corona - 0.13, width: 0.39, panels: [[[0.1, 0, 0.19, 0.14, 0.3]]], colour: PALE },
    ...nearOnly([F.solid(box(s, 3.8, cap + 0.24, cap + 0.32), 0, 0.38, PALE), ...plateLamp(F, s, corona - 0.2)]),
    F.solid(box(s, 3.36, corona + 0.2, 7.74), -0.05, 0.24, PALE), F.solid(box(s, 3.62, 7.74, 7.9), -0.05, 0.42, WORN), F.solid(box(s, 3.68, 7.9, 7.96), -0.05, 0.46, COPPER),
    slab(FRONT - DOOR.landing, -DOOR.half, FRONT + 0.05, DOOR.half, 0, y0, STEP), ...steps,
    ...[-1, 1].flatMap((k) => [slab(FRONT - DOOR.cheek, k * DOOR.half, FRONT + 0.05, k * DOOR.out, 0, DOOR.top - 0.14, STONE), slab(FRONT - DOOR.cheek - 0.05, k * (DOOR.half - 0.03), FRONT + 0.05, k * (DOOR.out + 0.05), DOOR.top - 0.14, DOOR.top, PALE)]),
  ];
};
const plateLamp = (F: Face, s: number, y: number): RoofPart[] => [F.solid(box(s, 0.4, y, y + 0.2), 0.4, 0.68, '#dcd9cf')];
const terrace = (): RoofPart[] => {
  const { a0, a1, b, top } = TERRACE, foot = END_FLIGHT.tops.length * END_FLIGHT.run - 0.45, r = a0 + 0.1;
  return [
    slab(a0, -b, FRONT + 0.05, b, top - 0.16, top, STEP),
    ...[-1, 1].flatMap((k) => [
      ...END_FLIGHT.tops.map((t, i) => slab(a0, k * (b + i * END_FLIGHT.run - 0.15), a1, k * (b + (i + 1) * END_FLIGHT.run), 0, t, i % 2 ? STEP : '#b4afa2')),
      slab(a1, k * DOOR.out, a1 + 0.3, k * b, 0, BED_TOP, RUBBLE), slab(a1 + 0.3, k * (b - 0.3), FRONT + 0.05, k * b, 0, BED_TOP, RUBBLE), slab(a1 + 0.28, k * DOOR.out, FRONT + 0.05, k * (b - 0.28), 0, BED_TOP - 0.1, SOIL),
      ...nearOnly(range(4).map((i) => slab(a1 - 0.02, k * DOOR.out, a1 + 0.32, k * (b + 0.02), top + 0.1 + i * 0.115, top + 0.115 + i * 0.115, '#6c6759'))),
      ...shrubs([a1 + 0.8, k * (DOOR.out + 0.5)], [a1 + 0.8, k * (b - 0.6)], BED_TOP - 0.15, 1.05, 4),
      ...fence(at3([r, k * b], top), at3([r, k * (b + foot)], 0.12)), post(r, k * b, top, top + 0.97), post(r, k * (b + foot), 0, 1.08),
    ]),
    ...fence(at3([r, -b], top), at3([r, b], top)), ...range(4).map((i) => post(r, -b + ((i + 1) * 2 * b) / 5, top, top + 0.97)),
    ...shrubs([a0 - 0.62, -4.4], [a0 - 0.62, 4.5], 0.05, 1.1, 10), ...sign(),
  ];
};
const sign = (): RoofPart[] => {
  const G = wall([-19.7, -0.05], [-19.7, 1.25], [-15, 0.6]), m = G.length / 2, white = '#eceaf0';
  return [
    G.solid(box(m, 1.24, 0.28, 2.02), -0.06, 0.02, '#77778c'), ...[-0.68, 0.68].map((d) => G.solid(box(m + d, 0.09, 0, 2.06), -0.07, 0.03, '#5b5d62')),
    ...nearOnly([...lettering(G, m - 0.5, 1.66, 0.22, '4S', white, { bold: 0.18, deep: 0.06 }), ...lettering(G, m - 0.53, 1.08, 0.13, 'ST GEORGE', white, { bold: 0.24, deep: 0.06 }), ...lettering(G, m - 0.53, 0.88, 0.13, 'STREET', white, { bold: 0.24, deep: 0.06 })]),
  ];
};

const longSide = (F: Face, odd: readonly [boolean, boolean], door?: number): RoofPart[] => {
  const c = F.length / 2, six = [-OUTER, ...MIDDLE, OUTER].map((d) => c + d);
  return [
    ...dress(F, both, odd, door === undefined ? undefined : [six[door]! - WIDE / 2 - RING, six[door]! + WIDE / 2 + RING]), ...parapet(F, six, both),
    ...six.flatMap((s, i) => {
      const wide = i > 0 && i < 5;
      return [
        ...(i === door ? [] : window(F, s, GROUND, wide ? WIDE : NARROW, wide ? { foot: Y.base } : {})), ...(wide ? joined(F, s, i !== door) : []),
        ...window(F, s, FIRST, wide ? WIDE : NARROW), ...window(F, s, TOP, NARROW, { sillless: true }),
      ];
    }),
  ];
};
const south = (): RoofPart[] => {
  const F = wall([W, B], [E, B], [0, 0]), c = F.length / 2, six = [-OUTER, ...MIDDLE, OUTER].map((d) => c + d), s = six[4]!;
  return [
    ...longSide(F, [true, true], 4), ...sideDoor(F, s),
    ...[0, 1, 2, 3, 5].flatMap((i) => [...cooler(F, six[i]!, GROUND, i ? 0.42 : 0.36), ...cooler(F, six[i]!, FIRST), ...cooler(F, six[i]!, TOP, 0.5)]),
    ...[0, 1, 2, 3, 5].flatMap((i) => nearOnly([F.solid(box(six[i]!, 1.3, 0.46, 0.54), -0.28, 0.06, WORN)])), ...flood(F, 0.98, 8.6), ...flood(F, F.length - 2.1, 6.45),
    ...[[0.4, 13.7], [20, 24.9]].flatMap(([p, q]) => [bar(F, p!, q!, 0, 0.3, 0.8, RUBBLE, 0.56), bar(F, p!, q!, 0, 0.24, 0.58, SOIL, -0.05), ...grasses(F, p!, q!)]),
    F.solid(box(14.85, 1.35, 0.06, 1.34), 0.12, 0.86, '#3a3e40'), lines(F, 14.2, 15.5, 0.1, 1.3, 0.862, 'ribs', 0.09, 0.03, '#5c6062'),
  ];
};
const grasses = (F: Face, s0: number, s1: number): RoofPart[] => nearOnly(range(Math.round((s1 - s0) / 0.55)).map((i) => {
  const s = s0 + 0.3 + i * 0.55, h = 0.34 + 0.09 * ((i * 5) % 3), t = 0.26 + 0.05 * (i % 2);
  return { type: 'crystal' as const, colour: i % 4 === 2 ? LEAF2 : LEAF, corners: [F.at3(s - 0.14, t - 0.1, 0.2), F.at3(s + 0.14, t - 0.1, 0.2), F.at3(s, t + 0.12, 0.2), F.at3(s - 0.3, t - 0.18, 0.2 + h), F.at3(s + 0.3, t - 0.18, 0.2 + h), F.at3(s + 0.1, t + 0.25, 0.16 + h), F.at3(s, t, 0.3 + h)] };
}));
const sideDoor = (F: Face, s: number): RoofPart[] => {
  const floor = SIDE_FLIGHT.floor, w = 1.86, x = w / 2, head = 3.33, light = 4.36, top = GROUND.sill + GROUND.h, half = SIDE.half;
  return [
    ...[-1, 1].flatMap((k) => [F.solid(box(s + k * (x + 0.15), 0.32, floor - 0.1, top), -0.05, 0.1, STONE), ...nearOnly([F.solid(box(s + k * (x - 0.01), 0.06, 0, top), -0.29, 0, STONE), F.solid(box(s + k * (x + 0.26), 0.1, Y.base, top + RING), 0, 0.14, PALE)])]),
    F.solid(box(s, WIDE + 2 * RING, top - 0.02, top + RING), -0.05, 0.1, STONE), F.solid(box(s, w + 0.08, head - 0.03, light), -0.29, -0.06, WORN),
    lines(F, s - x, s + x, light, top, -0.272, 'ribs', w / 5, 0.045, STEEL), lines(F, s - x, s + x, light, top, -0.27, 'courses', (top - light) / 3, 0.045, STEEL, light % ((top - light) / 3)),
    F.solid(box(s, w, floor, 1.62), -0.29, -0.2, TEAL), F.solid(box(s, w, 2.66, 2.8), -0.29, -0.18, TEAL), ...[-0.89, -0.52, 0.52, 0.89].map((d) => F.solid(box(s + d, 0.12, floor, head), -0.29, -0.18, TEAL)),
    lines(F, s - x, s + x, 2.8, head, -0.27, 'ribs', w / 5, 0.06, TEAL), lines(F, s - x, s + x, 2.8, head, -0.268, 'courses', 0.27, 0.06, TEAL, 0.09), lines(F, s - x, s + x, 1.62, 2.66, -0.268, 'courses', 0.347, 0.05, TEAL, 0.232), lines(F, s - 0.46, s + 0.46, 1.62, 2.66, -0.27, 'ribs', 0.307, 0.05, TEAL),
    ...nearOnly([
      F.solid(box(s, 0.94, floor + 0.02, floor + 0.1), -0.2, -0.16, '#b9bcba'), F.solid(box(s + 0.38, 0.06, 1.25, 1.75), -0.2, -0.12, IRON), F.solid(box(s - 0.24, 0.24, 1.98, 2.3), -0.26, -0.22, '#e6e4dc'),
      ...[-0.46, 0.46].map((d) => F.solid(box(s + d, 0.72, 3.62, 4.12), -0.06, -0.03, STONE)),
      F.solid(box(s, 0.05, 4.02, 4.07), -0.06, 0.36, IRON), F.solid([[s - 0.07, 3.55], [s + 0.07, 3.55], [s + 0.12, 3.86], [s - 0.12, 3.86]], 0.2, 0.44, '#8d8c7c'), F.solid([[s - 0.15, 3.86], [s + 0.15, 3.86], [s + 0.04, 4.02], [s - 0.04, 4.02]], 0.17, 0.47, IRON),
    ]),
    F.solid(box(s, 2 * half, 0, floor), -0.3, SIDE.landing, '#9da294'), ...SIDE_FLIGHT.tops.map((t, i) => F.solid(box(s, 2 * SIDE_FLIGHT.half[i]!, 0, t), SIDE.landing + i * SIDE_FLIGHT.run - 0.02, SIDE.landing + (i + 1) * SIDE_FLIGHT.run, STEP)),
    ...[-1, 1].flatMap((k) => [F.solid(box(s + k * (half + 0.36), 0.7, 0, 0.96), -0.05, 0.76, BRICK), F.solid(box(s + k * (half + 0.36), 0.8, 0.96, 1.2), -0.05, 0.82, '#a9ad9c'), lines(F, s + k * (half + 0.36) - 0.35, s + k * (half + 0.36) + 0.35, 0, 0.95, 0.762, 'courses', 0.076, 0.012, MORTAR)]),
  ];
};
const north = (): RoofPart[] => {
  const F = wall([E, -B], [W, -B], [0, 0]), c = F.length / 2, six = [-OUTER, ...MIDDLE, OUTER].map((d) => c + d), { a0, a1, b, top } = NORTH_BED;
  return [
    ...longSide(F, [true, true]), ...[0, 1].flatMap((i) => cooler(F, six[i]!, GROUND, 0.4)), ...six.flatMap((s) => cooler(F, s, FIRST)), ...[0, 1, 2].flatMap((i) => cooler(F, six[i]!, TOP, 0.5)),
    ...flood(F, 0.9, 5.9), ...flood(F, F.length - 2.3, 6.75), ...plate(F, c - 0.05 - MIDDLE[2] + 3.36, 2.55, 0.42, 1.5, '#dcdad2'),
    slab(a0, b, a1, b + 0.25, 0, top, CONCRETE), ...[a0, a1 - 0.25].map((a) => slab(a, b + 0.24, a + 0.25, -B - 0.02, 0, top, CONCRETE)), slab(a0 + 0.24, b + 0.24, a1 - 0.24, -B - 0.02, 0, top - 0.08, SOIL),
    ...nearOnly(range(38).map((i) => shrubs([a0 + 0.8 + i * 0.6, b + 0.75 + 0.5 * (i % 3)], [a0 + 0.8 + i * 0.6, b + 0.75 + 0.5 * (i % 3)], top - 0.12, 0.62 + 0.08 * (i % 3), 1)[0]!)),
  ];
};
const east = (): RoofPart[] => {
  const F = wall([E, B], [E, -B], [0, 0]), c = F.length / 2, five = EAST_BAYS.map((d) => c + d);
  return [
    ...dress(F, both, [false, false]), ...parapet(F, [five[0]!, five[2]!, five[4]!], both),
    ...five.flatMap((s) => [...window(F, s, GROUND, NARROW), ...window(F, s, FIRST, NARROW), ...window(F, s, TOP, NARROW, { sillless: true })]),
    ...cooler(F, five[1]!, TOP, 0.5), ...[1, 3].flatMap((i) => cooler(F, five[i]!, FIRST)), ...[1, 2, 3, 4].flatMap((i) => cooler(F, five[i]!, GROUND)),
    ...nearOnly([F.solid(box(five[2]! + 1.5, 0.1, 2.4, 11.8), 0, 0.12, '#4d4640')]),
    slab(E - 0.05, 6.3, 15.1, 6.45, 0, 2.2, '#b7a58e'),
  ];
};

const roof = (): RoofPart[] => {
  const y = DECK - 0.02, tube = ([a, b]: AB, r: number, y0: number, y1: number, colour = TIN): RoofPart => loft(circle(ab(a, b), r, 10), y0, circle(ab(a, b), r, 10), y1, colour);
  return [
    ...([[-10.1, -3.6, 5.6], [-0.4, -6.2, 5.2], [0.9, -6.4, 5.4], [5.6, -2.4, 6.2]] as const).flatMap(([a, b, h]) => [tube([a, b], 0.21, y, y + h), tube([a, b], 0.42, y, y + 0.5, '#5a5754')]),
    slab(-8.6, -5.4, -4.4, -3.9, y, y + 1.25, UNIT), slab(-7.4, -5.1, -5.8, -4.1, y + 1.2, y + 2.3, TIN), slab(-10.6, -3.1, -9.2, -1.7, y, y + 1.1, '#7f8f93'), slab(-0.9, -5.8, 1.6, -4.6, y, y + 1.05, TIN), slab(-3.2, -3.6, -2, -1, y, y + 1.3, UNIT),
    slab(-3, -1, 3.7, -0.35, y + 0.35, y + 0.95, '#c3c3bd'), slab(3.1, -0.4, 3.7, 1.8, y + 0.35, y + 0.95, '#c3c3bd'), slab(4.7, -3.2, 6.6, -1.6, y, y + 1.15, TIN), slab(3.9, -1.4, 5.1, 0.4, y, y + 1, '#8f9391'), slab(7.7, 1.2, 8.8, 2.4, y, y + 0.8, '#d0d1cc'),
    slab(2.6, 1.5, 4.1, 2.9, y, y + 1.9, BRICK), slab(2.5, 1.4, 4.2, 3, y + 1.9, y + 2.05, COPPER), tube([3.6, 4.3], 0.45, y, y + 0.7, '#cfd0cb'),
    ...nearOnly([
      ...([[-7.9, 2, -5.3, 5.2], [-3.5, 3.4, 0.6, 6.4], [0.6, 5.2, 4.6, 6], [-10, 4.9, -7.4, 7.3], [-0.9, -0.2, -0.1, 3.4]] as const).map(([a0, b0, a1, b1]) => slab(a0, b0, a1, b1, y, y + 0.09, '#a89f8d')),
      ...range(7).flatMap((i) => [-1, 1].map((k) => slab(-9.6 + i * 3.4, k * 7.3 - 0.09, -9.42 + i * 3.4, k * 7.3 + 0.09, y, y + 0.36, TIN))), ...range(3).map((i) => slab(11.2, -5 + i * 5, 11.38, -4.82 + i * 5, y, y + 0.36, TIN)),
      ...([[-10.1, -3.6], [5.6, -2.4]] as const).flatMap(([a, b]) => [[-1.6, 1.1], [1.6, 1.1], [0, -1.7]].map(([d, f]): RoofPart => ({ type: 'crystal', colour: DARK, corners: [[a, b, y + 4.1], [a + d!, b + f!, y + 0.05]].flatMap(([p, q, v]) => [[-0.02, 0], [0.02, 0], [0, 0.03], [0, -0.03]].map(([m, n]) => at3([p! + m!, q! + n!], v!))) }))),
    ]),
  ];
};

const S_WALL: LocalXZ[] = [ab(0.475, B)], N_WALL: LocalXZ[] = [ab(0.475, -B)], E_WALL: LocalXZ[] = [ab(E, 0)], W_WALL: LocalXZ[] = [ab(FRONT, 0)], BODY: LocalXZ[] = [ab(0, 0)];
const holes = (walls: LocalXZ[], length: number, r: { sill: number; h: number }, w: number, n: number, spacing: number) =>
  ({ walls, parts: BODY, window: { shape: 'rect' as const, width: w, height: r.h, spacing, margin: Math.max(0, (length - w - (n - 0.5) * spacing) / 2) }, firstSill: r.sill, floorHeight: 20, rows: 1, add: true });
const LONG = E - W, CELLAR = { sill: 0.52, h: 0.86 };

export default {
  osm: 'w15401957',
  name: 'Physical Geography Building',
  style: 'blank', wall: BRICK, roof: MEMBRANE, trim: STEEL, glass: GLASS, surface: 'brick', mortar: MORTAR,
  facades: [
    ...[S_WALL, N_WALL].flatMap((at) => [holes(at, LONG, GROUND, NARROW, 2, 2 * OUTER), holes(at, LONG, GROUND, WIDE, 4, 3.37), holes(at, LONG, FIRST, NARROW, 2, 2 * OUTER), holes(at, LONG, FIRST, WIDE, 4, 3.37), holes(at, LONG, TOP, NARROW, 2, 2 * OUTER), holes(at, LONG, TOP, NARROW, 4, 3.37)]),
    holes(S_WALL, LONG, CELLAR, 1.2, 2, 2 * OUTER), holes(S_WALL, LONG, CELLAR, 1.2, 4, 3.37),
    ...[GROUND, FIRST, TOP].map((r) => holes(E_WALL, 2 * B, r, NARROW, 5, 2.98)),
    holes(W_WALL, 2 * FB, GROUND, NARROW, 2, 2 * SIDE_BAY), holes(W_WALL, 2 * FB, FIRST, NARROW, 2, 2 * SIDE_BAY), holes(W_WALL, 2 * FB, TOP, NARROW, 3, SIDE_BAY),
    holes(W_WALL, 2 * FB, MID_ROW, NARROW, 1, 9), holes(W_WALL, 2 * FB, { sill: DOOR.sill, h: 3.62 }, 1.75, 1, 9),
  ],
  doors: [{ wall: ab(SIDE.a, B), width: 1.86, height: 3.33, shape: 'rect' }],
  roofParts: [...front(), ...terrace(), ...south(), ...north(), ...east(), ...roof()],
} satisfies BuildingProfile;
