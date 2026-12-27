import type { CrystalPoint } from '../appearance/parts/crystal.ts';
import type { BuildingProfile, FacadeRule, LocalXZ, RoofPart, WindowShape } from '../appearance/profile.ts';
import { lettering, textWidth } from './kit/lettering.ts';
import { nearOnly } from './kit/near-only.ts';
import {
  ab, ATRIUM, CHIMNEY, COURT, COURT_E, COURT_TOP, DECK, E, EE, N, NORTH, NW, PAVING, PORCH, PORCH_TOP, rect, S, STACK_TOP, STEP, STEP_TOP, TOWER, TOWER_TOP, TURRET, TURRET_TOP, W, wall, WEST, WING_N, WING_S, type AB,
} from './kit/rosebrugh-plan.ts';
import { archOutline, archTable, circle, corbels, loft, ringStones, squareWindow, type Face } from './kit/stonework.ts';


const BRICK = '#836f5b', LIGHT = '#937e67', DARK = '#5d4f41', SHADOW = '#3f372e', MORTAR = '#9e8f7c';
const CLEAN = '#b3a06c';
const STONE = '#b9a27c', SOOT = '#4d453b';
const COPPER = '#7fb8a4', ROOF = '#77726b', FRAME = '#3a322c', GLASS = '#50636d', BRONZE = '#4b392b', IRON = '#24262a';
const PALE = '#a8967a', PLANT = '#9ba19f', STEEL = '#b4babb', UNIT = '#c9cbc8', PATH = '#a39c8b', BOARD = '#b79f82', SLATE = '#4c5257';

type Pt = readonly [s: number, y: number];
const range = (n: number): number[] => Array.from({ length: n }, (_, i) => i);
const box = (s: number, w: number, y0: number, y1: number): Pt[] => [[s - w / 2, y0], [s + w / 2, y0], [s + w / 2, y1], [s - w / 2, y1]];
const bar = (F: Face, s0: number, s1: number, y0: number, y1: number, out: number, colour: string, from = -0.1): RoofPart => F.solid([[s0, y0], [s1, y0], [s1, y1], [s0, y1]], from, out, colour);
const slab = (a0: number, b0: number, a1: number, b1: number, y0: number, y1: number, colour: string): RoofPart => ({ type: 'block', outline: rect(a0, b0, a1, b1).map(([a, b]) => ab(a, b)), y: y0, height: y1 - y0, colour });
const poly = (pts: readonly AB[], y0: number, y1: number, colour: string): RoofPart => ({ type: 'block', outline: pts.map(([a, b]) => ab(a, b)), y: y0, height: y1 - y0, colour });
const mix = (i: number, j: number, k = 0): number => { const v = Math.sin(i * 127.1 + j * 311.7 + k * 74.7) * 43758.5453; return v - Math.floor(v); };
const lines = (F: Face, pts: readonly Pt[], t: number, dir: 'courses' | 'ribs', pitch: number, width: number, colour: string, start = 0): RoofPart => ({ type: 'scoreLines', faces: [pts.map(([s, y]) => F.at3(s, t, y))], dir, pitch, width, colour, start, out: 0.015 });

const SOUTH = wall([STEP.strip.a, S], [EE, S], [35, 0]);
const NORTH_F = wall([EE, N], [NW.a, N], [30, 0]), bays = NORTH.at.map((c) => wall([c + NORTH.half, N + NORTH.deep], [c - NORTH.half, N + NORTH.deep], [c, 0])), onNorth = (a: number): number => EE - a;
const uppers = NORTH.at.map((c) => wall([c + NORTH.half, N], [c - NORTH.half, N], [c, 0]));
const DOOR_WALL = wall([NORTH.at[2] - NORTH.half, N], [NW.a, N], [22, 0]);
const PAVILION_W = wall([NW.a, N], [NW.a, NW.b], [30, -45]), PAVILION_S = wall([NW.a, NW.b], [COURT_E, NW.b], [22, -45]);
const COURT_F = wall([COURT_E, NW.b], [COURT_E, WING_N], [30, -30]), WING_F = wall([COURT_E, WING_N], [W, WING_N], [17, 0]);
const WEST_F = wall([W, WING_N], [W, WING_S], [20, 0]), westBays = WEST.at.map((c) => wall([W + WEST.deep, c - WEST.half], [W + WEST.deep, c + WEST.half], [20, c])), westLow = WEST.at.map((c) => wall([W, c - WEST.half], [W, c + WEST.half], [20, c]));
const WING_SF = wall([W, WING_S], [TOWER.a0, WING_S], [16, 0]);
const STEP_E = wall([STEP.a, STEP.b], [STEP.a, STEP.strip.b], [30, 19]), STRIP = wall([STEP.strip.a, STEP.strip.b], [STEP.strip.a, S], [30, 16]), STEP_S = wall([TOWER.a1, STEP.b], [STEP.a, STEP.b], [30, 19]);
const PORCH_E = wall([PORCH.a, STEP.b], [PORCH.a, S], [33, 19]), PORCH_S = wall([STEP.a, STEP.b], [PORCH.a, STEP.b], [33, 19]);
const TOWER_E = wall([TOWER.a1, TOWER.b1], [TOWER.a1, TOWER.b0], [22, 18]), TOWER_N = wall([TOWER.a1, TOWER.b0], [TOWER.a0, TOWER.b0], [22, 18]), TOWER_W = wall([TOWER.a0, TOWER.b0], [TOWER.a0, TOWER.b1], [22, 18]), TOWER_S = wall([TOWER.a0, TOWER.b1], [TOWER.a1, TOWER.b1], [22, 18]);
const STACK = {
  w: wall([CHIMNEY.a0, CHIMNEY.b0], [CHIMNEY.a0, CHIMNEY.b1], [11, -33]), e: wall([CHIMNEY.a1, CHIMNEY.b1], [CHIMNEY.a1, CHIMNEY.b0], [11, -33]),
  n: wall([CHIMNEY.a1, CHIMNEY.b0], [CHIMNEY.a0, CHIMNEY.b0], [11, -33]), s: wall([CHIMNEY.a0, CHIMNEY.b1], [CHIMNEY.a1, CHIMNEY.b1], [11, -33]),
};

const IN = -0.285, MAIN = ab(28, -10), LOW = ab(29, 19);
interface Win { n?: number; w: number; h: number; gap?: number; sills: readonly number[]; shape?: WindowShape; in?: LocalXZ; base?: number }
const rule = (F: Face, { n = 1, w, h, gap = w + 0.5, sills, shape = 'rect', in: inside, base }: Win): FacadeRule => ({
  walls: [F.at(F.length / 2, 0)], ...(inside ? { parts: [inside] } : {}), minLength: 0.1, add: true, ...(base === undefined ? {} : { datum: 'base' as const }),
  window: { shape, width: w, height: h, spacing: gap, margin: Math.max(0.05, (F.length - w - (n - 1) * gap) / 2 - 0.14) }, firstSill: sills[0]! - (base ?? 0), floorHeight: sills.length > 1 ? sills[1]! - sills[0]! : 5, rows: sills.length,
});
const middles = (F: Face, n: number, gap: number): number[] => range(n).map((i) => F.length / 2 + (i - (n - 1) / 2) * gap);
const sash = (F: Face, s: number, y: number, w: number, h: number, cols: number, rows: number, o: { rail?: number; transom?: number; round?: boolean } = {}): RoofPart[] => {
  const g = w - 0.24, pts = o.round ? archOutline(s, y + 0.12, g, y + h - w / 2, g / 2) : box(s, g, y + 0.12, y + h - 0.12), at = [o.rail, o.transom].filter((v) => v !== undefined);
  return [
    ...(cols > 1 ? [lines(F, pts, IN, 'ribs', g / cols, 0.035, FRAME)] : []), ...(rows > 1 ? [lines(F, pts, IN, 'courses', h / rows, 0.035, FRAME, y % (h / rows))] : []),
    ...nearOnly(at.map((v) => bar(F, s - g / 2 - 0.02, s + g / 2 + 0.02, y + v * h - 0.05, y + v * h + 0.05, -0.2, FRAME, -0.32))),
  ];
};
const ledge = (F: Face, s0: number, s1: number, y: number, h: number, out: number, colour: string): RoofPart => bar(F, s0, s1, y - h, y + 0.015, out, colour, -0.28);
const soldiers = (F: Face, s: number, y: number, w: number, h = 0.34): RoofPart[] => [...nearOnly([F.solid([[s - w / 2, y], [s + w / 2, y], [s + w / 2 + 0.16, y + h], [s - w / 2 - 0.16, y + h]], -0.05, 0.035, LIGHT)]), lines(F, [[s - w / 2, y], [s + w / 2, y], [s + w / 2, y + h], [s - w / 2, y + h]], 0.035, 'ribs', 0.13, 0.025, DARK)];
const segment = (F: Face, s: number, y: number, w: number, rise: number, colour: string, t0 = -0.3, t1 = 0.005): RoofPart[] => {
  const k = 6, p = (i: number): [number, number] => { const u = (2 * i) / k - 1; return [s + (u * w) / 2, y - rise * u * u]; };
  return [bar(F, s - w / 2 - 0.06, s + w / 2 + 0.06, y, y + 0.17, 0.03, colour), ...range(k).map((i) => { const [s0, y0] = p(i), [s1, y1] = p(i + 1); return F.solid([[s0, y0], [s1, y1], [s1, y + 0.01], [s0, y + 0.01]], t0, t1, colour); })];
};
const hood = (F: Face, s: number, y: number, w: number, rise: number, deep: number, out: number, colour: string, k = 8): RoofPart[] => {
  const p = (i: number, g: number): [number, number] => { const u = (2 * i) / k - 1; return [s + u * (w / 2 + g * 0.5), y - rise * u * u + g]; };
  return range(k).map((i) => F.solid([p(i, 0), p(i + 1, 0), p(i + 1, deep), p(i, deep)], -0.05, out, colour));
};

const dentils = (F: Face, s0: number, s1: number, y: number, h = 0.16, out = 0.07): RoofPart[] => [...nearOnly([bar(F, s0, s1, y, y + h, out, LIGHT)]), lines(F, [[s0, y], [s1, y], [s1, y + h * 0.75], [s0, y + h * 0.75]], out, 'ribs', 0.24, 0.11, SHADOW)];
const lattice = (F: Face, s0: number, s1: number, y0: number, y1: number): RoofPart[] => {
  const pts: Pt[] = [[s0, y0], [s1, y0], [s1, y1], [s0, y1]];
  return [bar(F, s0, s1, y0, y1, 0.05, BRICK), lines(F, pts, 0.05, 'ribs', 0.21, 0.08, SHADOW), lines(F, pts, 0.065, 'courses', 0.15, 0.06, LIGHT, y0 + 0.075)];
};
interface Ends { l?: boolean; r?: boolean }
const run = (F: Face, e: Ends, y0: number, y1: number, out: number, colour: string, from = -0.1, s0 = 0, s1 = F.length): RoofPart => bar(F, s0 - (e.l ? out : 0), s1 + (e.r ? out : 0), y0, y1, out, colour, from);
const parapet = (F: Face, e: Ends, y: number, out: number, coping: string, cap = COPPER): RoofPart[] => [bar(F, 0, F.length, y - 0.05, y + 0.42, 0, BRICK, -0.4), run(F, e, y + 0.42, y + 0.6, out, coping, -0.45), run(F, e, y + 0.6, y + 0.65, out + 0.05, cap, cap === COPPER ? -0.12 : -0.45)];
const crown = (F: Face, e: Ends, o: { s0?: number; s1?: number } = {}): RoofPart[] => {
  const { s0 = 0.45, s1 = F.length - 0.45 } = o, top = run(F, e, 19.18, 19.3, 0.09, SOOT);
  return [...archTable(F, s0, s1, 18.18, 0.38, BRICK, { out: 0.12, deep: 0.09, top: 0.1 }), ...nearOnly([top]), ...dentils(F, 0, F.length, 19.3, 0.26), ...lattice(F, 0, F.length, 19.6, 20.06), run(F, e, 20.06, 20.42, 0.14, DARK), ...parapet(F, e, DECK, 0.3, SOOT)];
};
const panel = (F: Face, s0: number, s1: number, y0: number, y1: number, n: number): RoofPart[] => {
  const m = (y0 + y1) / 2, rim = (g: number, c: string, o: number): RoofPart[] => [bar(F, s0 + g, s1 - g, y1 - g - 0.07, y1 - g, o, c), bar(F, s0 + g, s1 - g, y0 + g, y0 + g + 0.07, o, c), bar(F, s0 + g, s0 + g + 0.07, y0 + g, y1 - g, o, c), bar(F, s1 - g - 0.07, s1 - g, y0 + g, y1 - g, o, c)];
  const gem = (s: number, r: number, o: number, c: string): RoofPart => F.solid([[s - r, m], [s, m - r], [s + r, m], [s, m + r]], -0.05, o, c);
  return nearOnly([...rim(0, LIGHT, 0.06), ...rim(0.16, DARK, 0.035), ...range(n).map((i) => s0 + ((i + 0.5) * (s1 - s0)) / n).flatMap((s) => [gem(s, 0.36, 0.05, LIGHT), gem(s, 0.24, 0.065, SHADOW)]), ...range(2 * n - 1).flatMap((i) => [y0 + 0.42, y1 - 0.42].map((y) => bar(F, s0 + ((i + 1) * (s1 - s0)) / (2 * n) - 0.05, s0 + ((i + 1) * (s1 - s0)) / (2 * n) + 0.05, y - 0.05, y + 0.05, 0.045, SHADOW)))]);
};
const string = (F: Face, s0: number, s1: number, y: number, h = 0.28, out = 0.16): RoofPart[] => [bar(F, s0, s1, y, y + h, out, SOOT), ...dentils(F, s0 + 0.08, s1 - 0.08, y - 0.17, 0.16)];

const PAIR = 2.8, southAt = middles(SOUTH, 2, PAIR), mid = SOUTH.length / 2;
const southEnd = (): RoofPart[] => {
  const F = SOUTH, w = 1.12, spring = 14.5 + 2.8 - w / 2, blind = 1.02;
  return [
    ...crown(F, {}, { s0: 0.75 }), ...string(F, 0.45, 6.25, 14.2),
    ...nearOnly([
      ...southAt.flatMap((s) => [...ringStones(F, s, w, spring, LIGHT, { deep: 0.2, out: 0.03, k: 8 }), ...ringStones(F, s, w + 0.62, spring, DARK, { deep: 0.1, out: 0.09, k: 8 })]),
      ...ringStones(F, mid, blind, spring, DARK, { deep: 0.07, out: 0.05, k: 8 }), ...ringStones(F, mid, blind + 0.62, spring, DARK, { deep: 0.1, out: 0.09, k: 8 }),
      ...[-1, 1].map((k) => bar(F, mid + k * (blind / 2 + 0.035) - 0.035, mid + k * (blind / 2 + 0.035) + 0.035, 14.48, spring, 0.05, DARK)),
      ...[southAt[0]! - w / 2 - 0.36, southAt[0]! + w / 2 + 0.33, southAt[1]! - w / 2 - 0.33, southAt[1]! + w / 2 + 0.36].map((s) => bar(F, s - 0.05, s + 0.05, 14.48, spring, 0.09, DARK)),
    ]),
    F.solid(archOutline(mid, 14.48, blind, spring), -0.05, 0.02, LIGHT),
    ...[southAt[0]! - w / 2 - 0.19, southAt[0]! + w / 2 + 0.19, southAt[1]! - w / 2 - 0.19, southAt[1]! + w / 2 + 0.19].map((s) => lines(F, box(s, 0.15, 14.5, spring), 0.005, 'courses', 0.24, 0.11, SHADOW)),
    ...southAt.flatMap((s) => [...sash(F, s, 14.5, w, 2.8, 3, 7, { rail: 0.42, round: true }), ...[4.85, 9.95].flatMap((y) => [...sash(F, s, y, w, y < 5 ? 3.05 : 2.75, 3, 5, { rail: 0.38, transom: 0.76 }), ...soldiers(F, s, y + (y < 5 ? 3.05 : 2.75), w), ...nearOnly([ledge(F, s - w / 2 - 0.12, s + w / 2 + 0.12, y, 0.17, 0.13, SOOT)])])]),
    ...southAt.map((s) => bar(F, s - 0.36, s + 0.36, 12.1, 12.58, 0.42, UNIT, -0.25)), ...southAt.map((s) => lines(F, box(s, 0.6, 12.16, 12.52), 0.42, 'courses', 0.07, 0.025, '#8d908d')),
    ...squareSash(F, southAt[1]! + 0.1, 0.3, 1.0, 2.55), bar(F, 0, F.length, 3.45, 3.6, 0.1, SOOT), bar(F, 0, F.length, 3.6, 3.68, 0.16, DARK),
    ...nearOnly([bar(F, F.length - 0.5, F.length, 3.0, 3.45, 0.07, STONE), bar(F, F.length - 0.5, F.length, 0, 0.5, 0.05, STONE), bar(F, 3.1, 3.25, 0.7, 0.86, 0.14, '#a8432f'), bar(F, 3.4, 3.55, 0.7, 0.86, 0.14, '#a8432f')]),
  ];
};
function squareSash(F: Face, s: number, y: number, w: number, h: number, rail = 0.4, transom = 0.76, arched = true): RoofPart[] {
  return [squareWindow(F, s, y, w, h, 1, 1, FRAME, GLASS, { out: 0.05, bar: 0.1 }), ...nearOnly([...[rail, transom].map((v) => bar(F, s - w / 2, s + w / 2, y + v * h - 0.04, y + v * h + 0.04, 0.14, FRAME)), bar(F, s - w / 2 - 0.1, s + w / 2 + 0.1, y - 0.14, y, 0.15, SOOT)]), ...(arched ? soldiers(F, s, y + h, w) : [])];
}

const STEP_CAP = 18.3;
const pier = (F: Face, s: number, w: number): RoofPart[] => {
  const y0 = 16.1, y1 = 19.05, r = 0.2, sp = 18.2;
  return [bar(F, s - w / 2, s + w / 2, y0, y1, 0.14, BRICK, -0.55), bar(F, s - w / 2 - 0.05, s + w / 2 + 0.05, y1, y1 + 0.3, 0.2, SOOT, -0.62), bar(F, s - w / 2, s + w / 2, 15.62, y0, 0.16, SOOT),
    ...nearOnly([F.solid(archOutline(s, y0 + 0.15, 2 * r, sp, r), 0.05, 0.15, SHADOW), ...ringStones(F, s, 2 * r, sp, LIGHT, { deep: 0.08, out: 0.19, k: 5 }), ...[-1, 1].map((k) => bar(F, s + k * 0.31 - 0.05, s + k * 0.31 + 0.05, y0 + 0.1, y1 - 0.1, 0.17, LIGHT))]), ...[-1, 1].map((k) => lines(F, box(s + k * 0.31, 0.1, y0 + 0.1, y1 - 0.1), 0.17, 'courses', 0.22, 0.09, SHADOW))];
};
const stepBlock = (): RoofPart[] => {
  const F = STEP_E, G = STEP_S, L = F.length, M = G.length, cap = (H: Face, s0: number, s1: number): RoofPart[] => [bar(H, s0, s1, STEP_TOP - 0.05, STEP_CAP - 0.2, 0, BRICK, -0.4), bar(H, s0, s1, STEP_CAP - 0.2, STEP_CAP, 0.2, STONE, -0.45), bar(H, s0, s1, STEP_CAP, STEP_CAP + 0.08, 0.27, COPPER, -0.5)];
  return [
    ...pier(F, 0.45, 0.9), ...pier(F, L - 0.4, 0.8), ...pier(G, M - 0.45, 0.9), ...cap(F, 0.95, L - 0.85), ...cap(G, 0, M - 0.95), ...cap(STRIP, 0, STRIP.length),
    ...panel(F, 1.0, L - 0.95, 16.1, 17.85, 2), ...panel(G, 0.35, M - 1.05, 16.1, 17.85, 3),
    bar(F, 0.95, L - 0.85, 15.55, 16.05, 0.05, SOOT), bar(G, 0.3, M - 0.95, 15.55, 16.05, 0.05, SOOT), ...string(F, 0.85, L - 0.3, 11.8, 0.3, 0.14), ...string(G, M - 2.6, M - 0.25, 11.8, 0.3, 0.14),
    ...sash(F, L / 2, 12.12, 1.35, 2.35, 3, 5, { rail: 0.4, transom: 0.76 }), ...soldiers(F, L / 2, 14.47, 1.35),
    ...middles(F, 2, 2.05).flatMap((s) => [...sash(F, s, 7.4, 1.2, 2.45, 3, 5, { rail: 0.4, transom: 0.76 }), ...soldiers(F, s, 9.85, 1.2), ...soldiers(F, s, 6.0, 0.85, 0.28)]),
    ...[14.9, 10.4].flatMap((y) => sash(STRIP, STRIP.length / 2, y, 0.8, 1.65, 2, 4, { rail: 0.5 })), ...sash(STRIP, STRIP.length / 2, 5.3, 0.8, 1.9, 2, 4, { rail: 0.55, round: true }), ...nearOnly(ringStones(STRIP, STRIP.length / 2, 0.8, 6.8, LIGHT, { deep: 0.22, out: 0.03 })),
    bar(F, L - 0.09, L, PORCH_TOP, STEP_CAP - 0.2, 0.11, SOOT, 0),
    slab(27.4, 16.2, 29.1, 17.7, STEP_TOP, STEP_TOP + 0.9, UNIT),
  ];
};

const SOUTH_DOOR = { s: 2.75, w: 2.2, h: 3.5 } as const, COLUMNS = [1.25, 4.25] as const;
const doorway = (F: Face, s: number, w: number, h: number, colour: string, text: readonly string[], o: { imposts?: number } = {}): RoofPart[] => {
  const spring = h - w / 2, g = w - 0.24, size = 0.15, t = -0.27, imp = o.imposts ?? spring;
  return [
    ...ringStones(F, s, w, spring, LIGHT, { deep: 0.22, out: 0.05, k: 9 }), ...nearOnly([...ringStones(F, s, w + 0.44, spring, DARK, { deep: 0.1, out: 0.02, k: 9 }), ...ringStones(F, s, w + 0.64, spring, LIGHT, { deep: 0.24, out: 0.04, k: 9 })]),
    ...[-1, 1].flatMap((k) => [bar(F, s + k * (w / 2 + 0.36) - 0.36, s + k * (w / 2 + 0.36) + 0.36, imp - 0.32, imp, 0.09, STONE), bar(F, s + k * (w / 2 + 0.11) - 0.11, s + k * (w / 2 + 0.11) + 0.11, 0, imp - 0.32, 0.05, LIGHT)]),
    bar(F, s - g / 2, s + g / 2, spring - 0.1, spring + 0.05, -0.17, colour, -0.32), bar(F, s - 0.05, s + 0.05, 0.02, spring, -0.18, colour, -0.32), ...[-1, 1].flatMap((k) => [
      bar(F, s + k * (g / 2 - 0.06) - 0.06, s + k * (g / 2 - 0.06) + 0.06, 0.02, spring, -0.2, colour, -0.32), bar(F, s + k * (g / 4) - g / 4 + 0.05, s + k * (g / 4) + g / 4 - 0.05, 0.02, 0.82, -0.22, colour, -0.32),
      ...nearOnly([bar(F, s + k * (g / 4) - g / 4 + 0.05, s + k * (g / 4) + g / 4 - 0.05, 1.05, 1.13, -0.19, colour, -0.32), bar(F, s + k * 0.13 - 0.03, s + k * 0.13 + 0.03, 0.95, 1.3, -0.1, '#8d8f8c', -0.2)]),
    ]),
    ...nearOnly(text.flatMap((v, i) => lettering(F, s - textWidth(v, size) / 2, spring + 0.42 - i * 0.24, size, v, '#c9a24c', { bold: 0.22, t: t, deep: 0.06 }))),
  ];
};
const porch = (): RoofPart[] => {
  const F = PORCH_E, H = PORCH_TOP, roof = '#83807a', half = 0.42, ring = (s: number, t: number, r: number, n: number, y: number): CrystalPoint[] => range(n).map((i) => { const q = (2 * Math.PI * (i + 0.5)) / n; return F.at3(s + r * Math.cos(q), t + r * Math.sin(q), y); });
  const drum = (s: number, r0: number, y0: number, r1: number, y1: number, c: string, n = 10): RoofPart => ({ type: 'crystal', colour: c, corners: [...ring(s, 0.78, r0, n, y0), ...ring(s, 0.78, r1, n, y1)] });
  return [
    ...doorway(F, SOUTH_DOOR.s, SOUTH_DOOR.w, SOUTH_DOOR.h, BRONZE, ['ROSEBRUGH', 'BUILDING']),
    bar(F, -0.45, 5.15, 4.02, 4.2, 1.25, SOOT, -0.1), bar(F, -0.55, 5.25, 4.2, 4.42, 1.4, '#5b5249', -0.1), bar(F, -0.5, 5.2, 4.42, 4.48, 1.35, roof, -1.7), bar(F, 5.2, F.length, H - 0.25, H + 0.1, 0.16, SOOT, -0.3), bar(PORCH_S, 0, PORCH_S.length + 0.1, 4.02, 4.42, 0.3, SOOT, -0.1),
    ...nearOnly(range(9).map((i) => bar(F, -0.2 + i * 0.62, 0.02 + i * 0.62, 3.88, 4.04, 1.12, SOOT))), bar(F, COLUMNS[0] - 0.2, COLUMNS[1] + 0.2, 3.72, 4.04, 0.98, SOOT, 0.58),
    ...COLUMNS.flatMap((s) => [bar(F, s - half, s + half, 0, 0.5, 0.78 + half, STONE, 0.78 - half), ...nearOnly([bar(F, s - 0.32, s + 0.32, 0.5, 0.62, 1.1, STONE, 0.46)]), drum(s, 0.24, 0.6, 0.22, 1.45, '#cfc9bc'), drum(s, 0.22, 1.45, 0.2, 3.3, '#8a7f6e'), drum(s, 0.2, 3.3, 0.36, 3.6, '#8a7f6e', 8), bar(F, s - 0.38, s + 0.38, 3.58, 3.74, 1.16, '#8a7f6e', 0.4), bar(F, s - 0.14, s + 0.14, 3.74, 4.02, 0.8, SOOT)]),
    ...[5.42].flatMap((c) => [-0.44, 0.44].flatMap((d) => [{ ...F.solid(archOutline(c + d * 0.86, 1.62, 0.5, 2.75, 0.25), -0.05, 0.04, SHADOW), glass: GLASS, bands: [{ from: F.at3(c + d * 0.86, 0.04, 1.7), to: F.at3(c + d * 0.86, 0.04, 2.98), width: 0.38 }] }, ...nearOnly([...ringStones(F, c + d * 0.86, 0.5, 2.75, LIGHT, { deep: 0.14, out: 0.1 }), bar(F, c + d * 0.86 - 0.34, c + d * 0.86 + 0.34, 1.48, 1.62, 0.14, SOOT)]), lines(F, box(c + d * 0.86, 0.4, 1.7, 2.8), 0.095, 'courses', 0.16, 0.022, IRON), lines(F, box(c + d * 0.86, 0.4, 1.7, 2.8), 0.095, 'ribs', 0.13, 0.022, IRON)])),
    bar(F, 3.1, 3.45, 3.86, 4.0, 0.75, '#d8d4c6', 0.45), bar(F, 0.05, 0.42, 1.5, 2.0, 0.05, '#e4e4e0'),
    { ...PORCH_S.solid(archOutline(PORCH_S.length / 2, 1.7, 0.6, 2.75, 0.3), -0.05, 0.05, SHADOW), glass: GLASS, bands: [{ from: PORCH_S.at3(PORCH_S.length / 2, 0.05, 1.78), to: PORCH_S.at3(PORCH_S.length / 2, 0.05, 3.02), width: 0.46 }] }, ...nearOnly(ringStones(PORCH_S, PORCH_S.length / 2, 0.6, 2.75, LIGHT, { deep: 0.2, out: 0.09 })),
    bar(F, SOUTH_DOOR.s - 1.05, SOUTH_DOOR.s + 1.05, 0.01, 0.07, 0.6, STONE, -0.25),
  ];
};

const tower = (): RoofPart[] => {
  const top = (F: Face, n0: number, n1: number): RoofPart[] => [...archTable(F, n0, n1, 23.05, 0.52, BRICK, { out: 0.15, deep: 0.11, top: 0.12 }), ...dentils(F, 0, F.length, 23.62, 0.2, 0.09), run(F, { l: true, r: true }, 23.82, 24, 0.16, DARK), run(F, { l: true, r: true }, 24, 24.3, 0.12, BRICK, -0.35), run(F, { l: true, r: true }, 24.3, 24.42, 0.26, COPPER, -0.45)];
  const E4 = [1.55, 2.75, 5.2, 6.4], T = TOWER_W, d = 2.6;
  return [
    ...[TOWER_E, TOWER_N, TOWER_W, TOWER_S].flatMap((F) => top(F, 0.25, F.length - 0.25)),
    ...E4.flatMap((s) => squareSash(TOWER_E, s, 20.65, 0.78, 1.55, 0.5, 0.98)), ...[5.9, 6.95].flatMap((s) => squareSash(TOWER_N, s, 20.6, 0.62, 1.6, 0.5, 0.98)),
    bar(T, d - 0.85, d + 0.85, DECK, 22.1, 0.06, '#e2e2de'), ...hood(T, d, 22.45, 1.7, 0.35, 0.16, 0.05, '#8a4f3c', 6), T.solid([[d - 0.85, 22.1], [d + 0.85, 22.1], [d + 0.45, 22.36], [d, 22.45], [d - 0.45, 22.36]], -0.05, 0.05, '#e2e2de'), ...nearOnly([bar(T, d - 0.025, d + 0.025, DECK, 22.4, 0.08, '#9a9a96')]), ...squareSash(T, 6.7, 20.9, 0.85, 1.6, 0.5, 0.98),
    { ...TOWER_S.solid(archOutline(1.25, 14, 1.3, 15.85, 0.65), -0.05, 0.05, FRAME), glass: GLASS, bands: [{ from: TOWER_S.at3(1.25, 0.05, 14.1), to: TOWER_S.at3(1.25, 0.05, 16.42), width: 1.1 }] }, ...nearOnly([...ringStones(TOWER_S, 1.25, 1.3, 15.85, LIGHT, { deep: 0.24, out: 0.1 }), bar(TOWER_S, 0.5, 2, 13.85, 14, 0.14, SOOT), bar(TOWER_S, 0.65, 1.85, 15.3, 15.38, 0.14, FRAME), bar(TOWER_S, 1.21, 1.29, 14.05, 15.3, 0.14, FRAME)]),
    bar(TOWER_N, 4.55, 4.67, DECK, 23.7, 0.14, COPPER, 0), bar(T, 4.6, 4.7, 20.7, 23.7, 0.12, '#8a4a34', 0), slab(21.6, 17.6, 22, 18, TOWER_TOP, TOWER_TOP + 0.35, STEEL),
  ];
};

const ARCH = { w: 2.5, sill: 9.9, h: 3.3 } as const, SPRING = ARCH.sill + ARCH.h - ARCH.w / 2, NORTH_DOOR = { a: 22.95, w: 2.0, h: 3.15 } as const;
const northBay = (F: Face, U: Face): RoofPart[] => {
  const m = F.length / 2, d = NORTH.deep, half = NORTH.half, w = ARCH.w, k = 8, pt = (r: number, i: number): [number, number] => [m - r * Math.cos((Math.PI * i) / k), SPRING + r * Math.sin((Math.PI * i) / k)];
  const order = (r0: number, r1: number, out: number, colour: string): RoofPart[] => [...ringStones(F, m, 2 * r0, SPRING, colour, { deep: r1 - r0, out, k }), ...[-1, 1].map((q) => bar(F, m + (q * (r0 + r1)) / 2 - (r1 - r0) / 2, m + (q * (r0 + r1)) / 2 + (r1 - r0) / 2, 3.95, SPRING, out, colour))];
  return [
    ...range(k).map((i) => { const p = pt(half - 0.01, i), q = pt(half - 0.01, i + 1); return F.solid([p, q, [q[0], NORTH.base + 0.02], [p[0], NORTH.base + 0.02]], -0.05, d, BRICK); }), bar(F, 0, 2 * half, NORTH.base - 0.06, NORTH.base + 0.02, d - 0.01, BRICK),
    ...order(half - 0.15, half, d - 0.1, DARK), ...nearOnly([...order(half - 0.29, half - 0.15, d - 0.21, LIGHT), ...order(half - 0.43, half - 0.29, d - 0.33, BRICK)]),
    ...[-1, 1].map((q) => lines(F, box(m + q * (half - 0.36), 0.12, 9.9, SPRING), d - 0.33, 'courses', 0.28, 0.07, SHADOW)),
    ...nearOnly([...ringStones(U, m, 2 * half, SPRING, LIGHT, { deep: 0.26, out: 0.03, k: 12 }), ...ringStones(U, m, 2 * half + 0.52, SPRING, SOOT, { deep: 0.09, out: 0.13, k: 12 })]),
    ...sash(F, m, ARCH.sill, w, ARCH.h, 7, 7, { round: true }), ...nearOnly([-0.27, 0.27].map((q) => bar(F, m + q * w - 0.04, m + q * w + 0.04, ARCH.sill + 0.1, SPRING + 0.95, -0.2, FRAME, -0.32))),
    ledge(F, m - w / 2, m + w / 2, ARCH.sill, 0.28, 0.16, STONE), ...dentils(F, m - w / 2, m + w / 2, 9.42, 0.18), ...dentils(F, m - w / 2, m + w / 2, 8.36, 0.12),
    ...nearOnly([[8.62, 0.06], [9.24, 0.06], [8.72, 0.03], [9.14, 0.03]].map(([y, o]) => bar(F, m - 1.15, m + 1.15, y! - 0.02, y! + 0.03, o!, DARK))), ...nearOnly(range(14).map((i) => bar(F, m - 1.02 + (i * 2.04) / 13 - 0.035, m - 1.02 + (i * 2.04) / 13 + 0.035, i % 2 ? 8.8 : 8.98, i % 2 ? 8.87 : 9.05, 0.05, SHADOW))),
    bar(F, m - w / 2, m + w / 2, 7.9, 8.34, 0.05, STONE), ...middles(F, 2, 1.26).flatMap((s) => sash(F, s, 4.9, 1.0, 3.0, 3, 6, { rail: 0.4, transom: 0.76 })), ledge(F, m - w / 2, m + w / 2, 4.9, 0.18, 0.12, SOOT),
    bar(F, 0, 2 * half, 0, 3.1, d - 0.005, BRICK), bar(F, 0, 2 * half, 3.1, 3.8, d - 0.005, STONE), lines(F, [[0, 0.1], [2 * half, 0.1], [2 * half, 3.0], [0, 3.0]], d - 0.005, 'courses', 0.3, 0.02, '#78684f'),
    ...middles(U, 2, 1.8).flatMap((s) => [...sash(U, s, 14.5, 0.95, 2.75, 3, 6, { rail: 0.42, round: true }), ...nearOnly([...ringStones(U, s, 0.95, 16.775, LIGHT, { deep: 0.17, out: 0.03, k: 6 }), ...ringStones(U, s, 1.4, 16.775, DARK, { deep: 0.09, out: 0.08, k: 6 }), ...[-1, 1].map((q) => bar(U, s + q * 0.745 - 0.045, s + q * 0.745 + 0.045, 14.48, 16.775, 0.08, DARK))]), ...[-1, 1].map((q) => lines(U, box(s + q * 0.58, 0.13, 14.5, 16.775), 0.005, 'courses', 0.24, 0.11, SHADOW))]),
  ];
};
const northFront = (): RoofPart[] => {
  const F = NORTH_F, D = DOOR_WALL, s = onNorth(NORTH_DOOR.a), x = middles(D, 3, 0.92), w0 = s - NORTH_DOOR.w / 2, w1 = s + NORTH_DOOR.w / 2, dm = D.length / 2;
  const table = (s0: number, s1: number): RoofPart[] => [bar(F, s0, s1, 3.1, 3.78, 0.05, STONE), lines(F, [[s0, 3.1], [s1, 3.1], [s1, 3.78], [s0, 3.78]], 0.05, 'courses', 0.34, 0.025, '#8f7b5b', 3.1), bar(F, s0, s1, 3.78, 3.88, 0.2, COPPER)];
  const bracket = (q: number): RoofPart[] => { const c = s + q * 1.45, prof = [[0.02, 2.35], [0.16, 2.42], [0.22, 2.9], [0.42, 3.35], [1.0, 3.72], [1.0, 3.92], [0.02, 3.92]] as const;
    return ([[0, 1, 2, 6], [2, 3, 6], [3, 4, 5, 6]] as const).map((f): RoofPart => ({ type: 'crystal', colour: IRON, corners: [c - 0.09, c + 0.09].flatMap((u) => f.map((i) => F.at3(u, prof[i]![0], prof[i]![1]))) })); };
  return [
    ...bays.flatMap((B, i) => northBay(B, uppers[i]!)), ...crown(F, { r: true }), ...string(F, 0.3, F.length - 0.3, 14.18, 0.24, 0.13),
    ...table(0, w0 - 0.62), ...table(w1 + 0.62, F.length), ...nearOnly(NORTH.at.slice(1).map((a) => bar(F, onNorth(a) - 2.14 - 0.1, onNorth(a) - 2.14 + 0.1, SPRING - 0.2, SPRING + 0.12, 0.2, SOOT))), bar(F, onNorth(NORTH.at[2]) + 2.0, onNorth(NORTH.at[2]) + 2.28, SPRING - 0.2, SPRING + 0.1, 0.22, SOOT),
    ...[27.95, 32.2, 36.5].flatMap((a) => [bar(F, onNorth(a) - 0.6, onNorth(a) + 0.6, 0.9, 3.05, 0.05, '#2c2c2b'), lines(F, box(onNorth(a), 1.1, 0.95, 3), 0.05, 'courses', 0.12, 0.045, '#4a4a48'), ...squareSash(F, onNorth(a) + 1.65, 0.75, 1.05, 2.3, 0.4, 0.76, false)]),
    ...x.flatMap((c) => [...sash(D, c, 4.65, 0.62, 2.5, 1, 1, { rail: 0.5 }), ...sash(D, c, 9.95, 0.62, 2.35, 1, 1, { rail: 0.5 }), ...nearOnly([bar(D, c - 0.3, c + 0.3, 7.75, 9.45, 0.035, DARK), bar(D, c - 0.24, c + 0.24, 7.81, 9.39, 0.045, BRICK)])]),
    ...[[7.15, 0.4, STONE, 0.03], [12.3, 0.4, SOOT, 0.03], [4.48, 0.17, SOOT, 0.13], [9.78, 0.17, SOOT, 0.11]].map(([y, h, c, o]) => bar(D, dm - 1.35, dm + 1.35, y as number, (y as number) + (h as number), o as number, c as string)),
    ...middles(D, 2, 1.5).flatMap((c) => [...sash(D, c, 14.5, 0.7, 2.1, 2, 4, { rail: 0.45, round: true }), ...nearOnly([...ringStones(D, c, 0.7, 16.25, LIGHT, { deep: 0.17, out: 0.03 }), ...ringStones(D, c, 1.12, 16.25, DARK, { deep: 0.08, out: 0.08 })])]),
    bar(F, F.length - 1.02, F.length - 0.93, 0.2, 19.2, 0.12, IRON, 0),
    ...doorway(F, s, NORTH_DOOR.w, NORTH_DOOR.h, IRON, ['ROSEBRUGH', 'BUILDING'], { imposts: 2.35 }), ...[-1, 1].flatMap(bracket), F.solid([[s - 0.12, 3.1], [s + 0.12, 3.1], [s + 0.17, 3.75], [s - 0.17, 3.75]], -0.05, 0.16, STONE),
    bar(F, s - 1.85, s + 1.85, 3.92, 4.0, 1.12, '#8b8379', -0.05), F.solid([[s - 1.95, 4.0], [s + 1.95, 4.0], [s + 2.1, 4.22], [s - 2.1, 4.22]], -0.05, 1.28, IRON), bar(F, s - 2.05, s + 2.05, 4.22, 4.28, 1.2, '#50504c', -0.05), bar(F, s - 0.95, s + 0.95, 0.01, 0.06, 0.5, '#a9a59b', -0.25),
    ...crown(PAVILION_W, { l: true, r: true }), ...parapet(PAVILION_S, { l: true }, DECK, 0.1, STONE), ...parapet(wall([EE, ATRIUM.b0], [EE, N], [30, -43]), { r: true }, DECK, 0.02, STONE), ...parapet(wall([E, ATRIUM.b0], [EE, ATRIUM.b0], [35, -45]), {}, DECK, 0.02, STONE),
  ];
};

const WIDE = 3.1;
const westWall = (): RoofPart[] => {
  const F = WEST_F;
  return [
    ...parapet(F, { l: true, r: true }, DECK, 0.22, STONE, PALE), ...parapet(WING_F, { r: true }, DECK, 0.12, STONE), ...parapet(WING_SF, { l: true }, DECK, 0.12, STONE), ...parapet(COURT_F, {}, DECK, 0.12, STONE, PALE),
    bar(F, 0, F.length, 19.45, DECK, 0.01, BRICK, -0.42), ...dentils(F, 0, F.length, 19.55, 0.2, 0.09), bar(F, 0, F.length, WEST.low - 0.02, WEST.low + 0.22, 0.12, STONE, -0.35), bar(F, 0, F.length, 3.6, 3.85, 0.08, STONE),
    ...westBays.flatMap((B, i) => {
      const m = B.length / 2, L = westLow[i]!;
      return [
        ...dentils(B, 0, B.length, 18.4, 0.16, 0.08), ...nearOnly([...hood(B, m, 17.05, WIDE, 0.42, 0.26, 0.05, LIGHT), ...hood(B, m, 17.31, WIDE + 0.26, 0.42, 0.1, 0.13, DARK), ...hood(B, m, 12.85, WIDE, 0.4, 0.26, 0.05, LIGHT), ...hood(B, m, 13.11, WIDE + 0.26, 0.4, 0.09, 0.12, DARK), ...segment(B, m, 17.05, WIDE, 0.42, BRICK), ...segment(B, m, 12.85, WIDE, 0.4, BRICK), ...segment(L, m, 7.9, WIDE, 0.4, BRICK)]), 
        ...[13.75, 9.55].flatMap((y) => [...sash(B, m, y, WIDE, 3.3, 7, 6), ...nearOnly([-0.25, 0.25].map((q) => bar(B, m + q * WIDE - 0.04, m + q * WIDE + 0.04, y + 0.1, y + 3.1, -0.2, FRAME, -0.32))), ledge(B, m - WIDE / 2 - 0.1, m + WIDE / 2 + 0.1, y, 0.2, 0.12, STONE)]),
        ...sash(L, m, 5.0, WIDE, 2.9, 7, 5), ...nearOnly(hood(L, m, 7.9, WIDE, 0.4, 0.24, 0.05, LIGHT)), ledge(L, m - WIDE / 2 - 0.1, m + WIDE / 2 + 0.1, 5, 0.18, 0.1, STONE), ...[-0.85, 0.85].flatMap((d) => squareSash(L, m + d, 1.1, 1.1, 1.5, 0.5, 0.98)),
      ];
    }),
    slab(10.1, -9.7, 12.2, -0.4, 0, 2.7, PLANT), slab(10.4, 0.1, 12.2, 6.2, 0, 2.2, '#8f9592'),
    ...([[10.1, -9.7, -0.4, 2.5], [10.4, 0.1, 6.2, 2]] as const).flatMap(([a, b0, b1, h]) => { const K = wall([a, b0], [a, b1], [12, 0]), n = Math.round(K.length / 2.2); return range(n).flatMap((i) => { const s = ((i + 0.5) * K.length) / n, f = box(s, 1.7, 0.4, h - 0.1); return [...nearOnly([K.solid(f, -0.05, 0.08, i % 3 ? '#7b8280' : PLANT)]), lines(K, f, 0.08, 'courses', 0.14, 0.05, '#5f6664')]; }); }), ...nearOnly([slab(10.3, -9.4, 12, -5.4, 2.7, 3.1, STEEL), slab(10.3, -4.6, 12, -0.8, 2.7, 3, STEEL)]),
    ...[-9, -4.2, 0.6, 5.4].flatMap((b, i) => { const r = 0.36, y0 = i < 2 ? 2.6 : 2.1, top = 21.35, c = ab(12.45, b); return [loft(circle(c, r, 8, 0.2), y0, circle(c, r, 8, 0.2), top, STEEL), slab(12.1, b - 0.36, 14.6, b + 0.36, top - 0.72, top, STEEL), slab(13.9, b - 0.4, 14.7, b + 0.4, DECK, top - 0.7, STEEL), ...nearOnly(range(8).map((j) => loft(circle(c, r + 0.04, 8, 0.2), 4 + j * 2.1, circle(c, r + 0.04, 8, 0.2), 4.09 + j * 2.1, '#9aa1a2')))]; }),
    loft(circle(ab(12.65, -13.8), 0.13, 6), 1, circle(ab(12.65, -13.8), 0.13, 6), 20.9, STEEL), slab(12.8, -9.5, 12.98, -8.5, 19.5, 20.2, STEEL),
  ];
};
const COURT_COLUMNS = [6.1, 12.5, 18.8] as const;
const court = (): RoofPart[] => {
  const F = COURT_F, G = WING_F, H = COURT_TOP, roof = (a: number, b: number, w: number, d: number, h: number, c: string): RoofPart => slab(a, b, a + w, b + d, H, H + h, c), east = Math.max(...TURRET.map(([a]) => a)), tc: AB = [17.5, -40.3];
  return [
    ...COURT_COLUMNS.flatMap((s) => [13.9, 9.7, 6.95].flatMap((y) => { const h = y < 7 ? 1.7 : 2.6, w = 1.35; return [squareWindow(F, s, y, w, h, 1, 1, FRAME, GLASS, { out: 0.05, bar: 0.1 }), ...nearOnly([...segment(F, s, y + h, w, 0.2, BRICK, 0, 0.11), ...hood(F, s, y + h, w, 0.2, 0.2, 0.06, LIGHT, 4), bar(F, s - w / 2, s + w / 2, y + h / 2 - 0.04, y + h / 2 + 0.04, 0.13, FRAME), bar(F, s - w / 2 - 0.1, s + w / 2 + 0.1, y - 0.15, y, 0.14, SOOT)])]; })),
    ...[2.5, 4.3].flatMap((s) => [G.solid([...archOutline(s, 13.2, 0.95, 16.2, 0.25)], -0.05, 0.04, BOARD), ...nearOnly(ringStones(G, s, 0.95, 16.2, LIGHT, { deep: 0.18, out: 0.06, rise: 0.25 }))]),
    ...[wall([COURT.a, COURT.b], [COURT.a, WING_N], [15, -30]), wall([COURT.a, WING_N], [W, WING_N], [10, -30])].flatMap((K) => [bar(K, 0, K.length, H - 0.05, H + 0.35, 0, BRICK, -0.35), bar(K, 0, K.length, H + 0.35, H + 0.45, 0.07, COPPER, -0.42)]), slab(COURT.a, COURT.b, TURRET[0][0], COURT.b + 0.35, H, H + 0.4, BRICK), slab(east, COURT.b, COURT_E, COURT.b + 0.35, H, H + 0.4, BRICK),
    roof(14, -29.6, 1.1, 1.1, 1, UNIT), roof(14.2, -29.4, 0.7, 0.7, 1.5, STEEL), roof(13, -24.6, 2.6, 1.5, 0.55, '#8f9698'), roof(16.9, -37.4, 0.35, 15.8, 0.45, ROOF), roof(18.6, -28, 1.6, 1.9, 1.5, UNIT), roof(20.2, -27.4, 2.1, 0.7, 1.1, STEEL), slab(21.6, -27.4, 22.25, -26.7, H + 0.4, 20.9, STEEL), slab(21.6, -27.4, 23.6, -26.7, 20.6, 21.3, STEEL), roof(17.9, -25, 1.7, 1.2, 0.9, '#9da1a0'),
    ...range(3).map((i): RoofPart => { const p = TURRET[(i + 2) % 6]!, q = TURRET[(i + 3) % 6]!, K = wall(p, q, tc), m = K.length / 2, w = Math.min(1.9, K.length - 0.5); return squareWindow(K, m, H + 0.7, w, 1.9, Math.max(2, Math.round(w / 0.6)), 2, '#c7c0ae', GLASS, { out: 0.08, bar: 0.08 }); }),
    poly(TURRET.map(([a, b]): AB => [tc[0] + (a - tc[0]) * 1.1, tc[1] + (b - tc[1]) * 1.1]), TURRET_TOP - 0.05, TURRET_TOP + 0.15, STONE), loft(TURRET.map(([a, b]) => ab(tc[0] + (a - tc[0]) * 1.08, tc[1] + (b - tc[1]) * 1.08)), TURRET_TOP + 0.14, [ab(17.1, -40.3), ab(17.9, -40.3)], TURRET_TOP + 1.7, '#a68a66'),
  ];
};

const chimney = (): RoofPart[] => {
  const { a0, a1, b0, b1, gap, foot, spring, head } = CHIMNEY, w = gap[1] - gap[0], k = 6, r = w / 2, sides = [STACK.w, STACK.e, STACK.n, STACK.s], ends: Ends = { l: true, r: true };
  const grow = (g: number): LocalXZ[] => rect(a0 - g, b0 - g, a1 + g, b1 + g).map(([a, b]) => ab(a, b)), m = (F: Face): number => (F === STACK.w ? (gap[0] + gap[1]) / 2 - b0 : b1 - (gap[0] + gap[1]) / 2);
  const F = STACK.w, c = m(F), pt = (i: number): [number, number] => [c - r * Math.cos((Math.PI * i) / k), spring + r * Math.sin((Math.PI * i) / k)];
  return [
    slab(a0 + 0.25, gap[0] - 0.05, a1 - 0.25, gap[1] + 0.05, 0, foot, BRICK), slab(a0 + 0.1, gap[0] - 0.05, a1 - 0.1, gap[1] + 0.05, foot - 0.1, foot + 0.12, SOOT),
    ...range(k).map((i) => { const p = pt(i), q = pt(i + 1); return F.solid([p, q, [q[0], head + 0.04], [p[0], head + 0.04]], -(a1 - a0) + 0.01, -0.01, BRICK); }),
    ...[STACK.w, STACK.e].flatMap((G) => nearOnly([...ringStones(G, m(G), w, spring, DARK, { deep: 0.2, out: 0.07, k: 8 }), ...ringStones(G, m(G), w + 0.4, spring, LIGHT, { deep: 0.2, out: 0.1, k: 8 }), ...ringStones(G, m(G), w + 0.8, spring, SOOT, { deep: 0.1, out: 0.15, k: 8 })])),
    ...[STACK.w, STACK.e].flatMap((G) => [[0, m(G) - r], [m(G) + r, G.length]].map(([s0, s1]) => bar(G, s0!, s1!, spring - 0.38, spring - 0.02, 0.11, STONE))), ...[STACK.n, STACK.s].map((G) => run(G, ends, spring - 0.38, spring - 0.02, 0.11, STONE)),
    ...[STACK.w, STACK.e].flatMap((G) => [bar(G, m(G) - r - 0.03, m(G) + r + 0.03, spring + r, 26.6, 0.05, BRICK), lines(G, [[m(G) - r, spring + r], [m(G) + r, spring + r], [m(G) + r, 26.6], [m(G) - r, 26.6]], 0.05, 'courses', 0.15, 0.02, '#928470')]),
    ...sides.flatMap((G) => [...nearOnly([run(G, ends, 26.55, 26.68, 0.07, LIGHT), run(G, ends, 26.86, 26.96, 0.1, DARK)]), ...archTable(G, 0.1, G.length - 0.1, 27.35, 0.62, BRICK, { out: 0.16, deep: 0.13, top: 0.14 })]),
    loft(grow(0.16), 27.82, grow(0.42), STACK_TOP, BRICK), loft(grow(0.48), STACK_TOP, grow(0.5), STACK_TOP + 0.17, STONE), loft(grow(0.46), STACK_TOP + 0.17, grow(0.3), STACK_TOP + 0.42, SHADOW),
    ...[b0 + 1.35, b1 - 1.35].map((b) => loft(circle(ab((a0 + a1) / 2, b), 0.62, 10), STACK_TOP + 0.4, circle(ab((a0 + a1) / 2, b), 0.62, 10), STACK_TOP + 0.5, '#1d1c1b')), slab((a0 + a1) / 2 - 0.4, (b0 + b1) / 2 - 0.4, (a0 + a1) / 2 + 0.4, (b0 + b1) / 2 + 0.4, STACK_TOP + 0.4, STACK_TOP + 0.5, '#1d1c1b'),
  ];
};

const roofs = (): RoofPart[] => {
  const D = DECK, unit = (a: number, b: number, w: number, d: number, h: number, c = UNIT, y = 0): RoofPart => slab(a, b, a + w, b + d, D + y, D + y + h, c), path = (a0: number, b0: number, a1: number, b1: number): RoofPart => slab(a0, b0, a1, b1, D - 0.02, D + 0.05, PATH);
  const pipe = (a: number, b: number, r: number, h: number, c = STEEL): RoofPart => loft(circle(ab(a, b), r, 8), D, circle(ab(a, b), r, 8), D + h, c);
  const units: readonly (readonly [number, number, number, number, number])[] = [[22.5, -8.1, 2.8, 2.1, 1.9], [27.3, -8, 2.3, 4.3, 2.1], [22.5, -3.1, 3.1, 2.7, 1.9], [26.9, -0.2, 1.7, 2.5, 1.3], [20.4, 6.3, 2.7, 4, 2.1], [30, 5, 2.1, 3.8, 1.9], [18.2, -6.7, 2.2, 1.4, 1.2], [14.2, -17.6, 1.7, 1.7, 1.2], [16.3, -17.6, 1.7, 1.7, 1.2], [28.4, -39.3, 1.3, 1.6, 1.1], [30.5, -39.3, 1.2, 1.6, 1.1], [28.2, -44.1, 2, 2.4, 1.5]];
  return [
    ...units.flatMap(([a, b, w, d, h]) => [unit(a, b, w, d, h), ...nearOnly([slab(a + 0.2, b + 0.2, a + w - 0.2, b + d - 0.2, D + h, D + h + 0.1, '#6b6f70')])]),
    ...units.filter(([, , w]) => w > 2).map(([a, b, w, , h]) => lines(wall([a, b + units.find((u) => u[0] === a && u[1] === b)![3]], [a + w, b + units.find((u) => u[0] === a && u[1] === b)![3]], [a + w / 2, b]), box(w / 2, w - 0.4, D + 0.3, D + h - 0.3), 0, 'courses', 0.16, 0.06, '#8d9191')),
    unit(25.3, -7.3, 2, 0.7, 0.7, STEEL, 0.6), unit(25.6, -2.2, 0.8, 6.8, 0.7, STEEL, 0.3), unit(23.1, 7.6, 3, 0.7, 0.7, STEEL, 0.5), unit(14, 13.4, 2.4, 4.6, 1.4, '#a7aaa8'), unit(14.6, 9.6, 1.4, 2.4, 1.1), unit(29.2, -20.5, 1.5, 1.5, 0.9), unit(24.2, -34.4, 1.4, 1.4, 0.8),
    pipe(24.8, -30.3, 0.5, 1.5, UNIT), pipe(24.8, -30.3, 0.75, 1.0), pipe(24.3, -15.9, 0.45, 1.3), pipe(24.2, 4.2, 0.45, 1.4), pipe(21.5, -19.2, 0.8, 0.9, '#3a3b3c'), pipe(19.9, 13, 0.62, 1.7, UNIT), pipe(31, -28, 0.3, 1.1), pipe(27, 11.8, 0.22, 1.3), pipe(17.4, 2.5, 0.35, 1.2),
    path(25.6, -41, 26.4, -8.6), path(30.6, -46.2, 31.4, 4.4), path(18.4, -4.4, 19.2, 12.6), path(26.2, 9.8, 32, 10.6), path(19.2, -12, 30.6, -11.2),
    { type: 'crystal', colour: SLATE, corners: [[24.1, -46.8, 0], [26.4, -46.8, 0], [24.1, -44.9, 1.55], [26.4, -44.9, 1.55], [24.1, -44.2, 1.55], [26.4, -44.2, 1.55], [24.1, -44.2, 0], [26.4, -44.2, 0]].map(([a, b, h]): CrystalPoint => { const p = ab(a!, b!); return [p[0], D + h!, p[1]]; }) },
    slab(E - 0.4, ATRIUM.b0, E, ATRIUM.b1, D - 0.05, D + 0.38, STONE), slab(E - 0.45, ATRIUM.b0, E, ATRIUM.b1, D + 0.38, D + 0.45, COPPER),
    ...parapet(wall([EE, S], [EE, ATRIUM.b1], [35, 10]), {}, D, 0.02, STONE), ...parapet(wall([TOWER.a1, STEP.back], [STEP.strip.a, STEP.back], [30, 10]), {}, D, 0.12, SOOT),
  ];
};

const ivy = (): RoofPart[] => {
  const green = ['#4c5a2c', '#56632f', '#465229', '#666d35'], gold = ['#7d7436', '#6f6c33', '#7f6a35'], out: RoofPart[] = [], F = SOUTH, w = 1.12;
  const open = (s: number, y: number): boolean => southAt.some((c) => Math.abs(s - c) < w / 2 + 0.1 && ((y > 4.7 && y < 8) || (y > 9.8 && y < 12.8))) || (Math.abs(s - southAt[1]! - 0.1) < 0.62 && y > 0.2 && y < 2.95);
  const cover = (s: number, y: number): number => { const top = s < 1.2 ? 11.6 : s < 4.2 ? 13.2 - 0.5 * Math.abs(s - 2.9) : 8.6 - 1.2 * (s - 4.2); return Math.min(s < 4 ? 0.85 : 0.5, Math.max(0, (top - y) * 0.4)) * (y < 4 ? 0.7 : 1); };
  range(80).forEach((i) => range(44).forEach((j) => {
    const m = mix(i, j), q = mix(j, i, 3), s = 0.1 + (j + m) * 0.15, y = 0.3 + (i + q) * 0.165;
    if (s > F.length - 0.1 || open(s, y) || mix(i, j, 9) > cover(s, y)) return;
    const r = 0.13 + 0.05 * q, turn = m * 6.3, hue = y + 3 * mix(j, i, 7) > 9.5 ? gold : green;
    out.push({ type: 'crystal', colour: hue[Math.floor(m * 991) % hue.length]!, corners: [...range(3).map((k) => F.at3(s + r * Math.cos(turn + (k * 2 * Math.PI) / 3), 0.03 + 0.04 * q, y + r * Math.sin(turn + (k * 2 * Math.PI) / 3))), F.at3(s, 0.065 + 0.04 * q, y - 0.02)] });
  }));
  return nearOnly(out);
};

const lift = (i: number): LocalXZ => { const p = ab(NORTH.at[i]!, N + 0.2); return p; };
export default {
  osm: 'w354180330',
  name: 'Rosebrugh Building',
  wall: BRICK, roof: ROOF, trim: FRAME, glass: GLASS, style: 'blank', surface: 'brick', mortar: MORTAR,
  wallColours: [{ walls: [ab(EE, 11), ab(EE, -43), ab(E, -15)], colour: CLEAN }],
  facades: [
    rule(SOUTH, { n: 2, gap: PAIR, w: 1.12, h: 2.8, sills: [14.5], shape: 'arch', in: MAIN }), rule(SOUTH, { n: 2, gap: PAIR, w: 1.12, h: 2.75, sills: [9.95], in: MAIN }), rule(SOUTH, { n: 2, gap: PAIR, w: 1.12, h: 3.05, sills: [4.85], in: MAIN }),
    rule(STEP_E, { w: 1.35, h: 2.35, sills: [12.12], in: LOW }), rule(STEP_E, { n: 2, gap: 2.05, w: 1.2, h: 2.45, sills: [7.4], in: LOW }), rule(STEP_E, { n: 2, gap: 2.05, w: 0.85, h: 1.1, sills: [4.9], in: LOW }), rule(STRIP, { w: 0.8, h: 1.65, sills: [10.4, 14.9], in: LOW }), rule(STRIP, { w: 0.8, h: 1.9, sills: [5.3], shape: 'arch', in: LOW }),
    ...bays.flatMap((B) => [rule(B, { w: ARCH.w, h: ARCH.h, sills: [ARCH.sill], shape: 'arch', in: MAIN }), rule(B, { n: 2, gap: 1.26, w: 1.0, h: 3.0, sills: [4.9], in: MAIN })]), ...uppers.map((U, i) => rule(U, { n: 2, gap: 1.8, w: 0.95, h: 2.75, sills: [14.5], shape: 'arch', in: lift(i), base: NORTH.base })),
    rule(DOOR_WALL, { n: 3, gap: 0.92, w: 0.62, h: 2.5, sills: [4.65], in: MAIN }), rule(DOOR_WALL, { n: 3, gap: 0.92, w: 0.62, h: 2.35, sills: [9.95], in: MAIN }), rule(DOOR_WALL, { n: 2, gap: 1.5, w: 0.7, h: 2.1, sills: [14.5], shape: 'arch', in: MAIN }),
    ...westBays.map((B) => rule(B, { w: WIDE, h: 3.3, sills: [9.55, 13.75], in: MAIN })), ...westLow.map((L, i) => rule(L, { w: WIDE, h: 2.9, sills: [5.0], in: ab(W + 0.15, WEST.at[i]!) })),
  ],
  doors: [{ wall: PORCH_E.at(SOUTH_DOOR.s, 0), width: SOUTH_DOOR.w, height: SOUTH_DOOR.h, shape: 'arch' }, { wall: NORTH_F.at(onNorth(NORTH_DOOR.a), 0), width: NORTH_DOOR.w, height: NORTH_DOOR.h, shape: 'arch' }],
  roofParts: [
    { type: 'crystal', colour: '#a9a59c', corners: ([[PAVING.outline, 0], [PAVING.outline, PAVING.edge], [PAVING.crest, PAVING.top]] as const).flatMap(([ring, y]) => ring.map(([a, b]): CrystalPoint => { const p = ab(a, b); return [p[0], y, p[1]]; })) },
    ...southEnd(), ...stepBlock(), ...porch(), ...tower(), ...northFront(), ...westWall(), ...court(), ...chimney(), ...roofs(), ...ivy(),
  ],
} satisfies BuildingProfile;
