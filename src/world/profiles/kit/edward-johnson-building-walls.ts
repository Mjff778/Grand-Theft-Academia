import type { StripWindow } from '../../appearance/parts/strip-windows.ts';
import type { RoofPart } from '../../appearance/profile.ts';
import type { CrystalPoint } from '../../appearance/parts/crystal.ts';
import { ALU, box, bar, BRICK, chance, COLUMN, CONCRETE, COPING, FELT, flat, GALVANISED, GLASS, GRAVEL, hull, IRON, letters, line, LINING, MORTAR, NAVY, PANEL, post, quad, RED, rail, SHEET, strokes, TRIM, turned, wall } from './edward-johnson-building-pieces.ts';
import { ARM, at, at3, BAND, BOX_FOOT, BOX_TOP, BRIDGE, CORE, CURB, DECK, DECK_FOOT, DOOR, EAST_COL, EAVES, FACE, FLOOR, LONG, NORTH_COL, PITCH, RADIUS, RAMP, range, ROOF, SLAB, SOUTH, SOUTH_COL, SOUTH_FACE, SOUTH_PITCH, STAIR, TOWER, WINGS, type AB } from './edward-johnson-building-plan.ts';
import type { Stroke } from './lettering.ts';
import { nearOnly } from './near-only.ts';
import { circle, type Face } from './stonework.ts';

const { e: E, n: N, s: S } = CORE, [W0, W1] = WINGS;
const EAST = wall([E, S], [E, N]), WEST = wall([-E, N], [-E, S]), SOUTH_W = wall([-E, S], [E, S]);
const sE = (b: number): number => S - b, sW = (b: number): number => b - N, sS = (a: number): number => a + E;

export function frame(): RoofPart[] {
  const parts: RoofPart[] = [], fine: RoofPart[] = [], [b0, b1] = BAND, D = DECK, C = CURB;
  parts.push(box(-SLAB.e, SLAB.n, SLAB.e, SLAB.s, EAVES, ROOF, CONCRETE));
  for (const k of [-1, 1]) parts.push(box(k * (E - 0.05), NORTH_COL, k * EAST_COL, SOUTH_COL, b0, b1, CONCRETE), box(k * 15.1, NORTH_COL, k * E, N + 0.05, b0, b1, CONCRETE));
  parts.push(box(-E, S - 0.05, E, SOUTH_COL, b0, b1, CONCRETE), box(-D.e, D.n, D.e, D.s, DECK_FOOT, FLOOR, CONCRETE));
  parts.push(box(-SLAB.e + 0.004, SLAB.n + 0.004, SLAB.e - 0.004, SLAB.s - 0.004, EAVES - 0.015, EAVES + 0.05, LINING));
  for (const k of [-1, 1]) parts.push(box(k * (E - 0.05), NORTH_COL + 0.004, k * (EAST_COL - 0.004), SOUTH_COL - 0.004, b0 - 0.015, b0 + 0.05, LINING));
  parts.push(box(-E, S - 0.05, E, SOUTH_COL - 0.004, b0 - 0.015, b0 + 0.05, LINING));
  for (const k of [-1, 1]) parts.push(box(k * 15.1, NORTH_COL + 0.004, k * E, N + 0.05, b0 - 0.015, b0 + 0.05, LINING));
  parts.push(box(-19.35, -17.8, 19.35, 37.3, 0.2, DECK_FOOT + 0.05, '#2d2b2b'), box(E, STAIR.b0 - 0.02, DECK.e - 0.03, RAMP.top + 0.02, 0, DECK_FOOT + 0.05, '#2d2b2b'), box(-DECK.e + 0.03, BRIDGE.b - BRIDGE.half - 0.02, -E, BRIDGE.b + BRIDGE.half + 0.02, 0, DECK_FOOT + 0.05, '#2d2b2b'));
  parts.push(box(-C.e, C.n, C.e, C.s, 0, C.top, '#9d9284'));
  const foot = (a: number, b: number, along: 'a' | 'b'): RoofPart => hull([[0.44, 0.38, C.top - 0.05], [0.3, 0.3, DECK_FOOT + 0.04]].flatMap(([w, d, y]) => [-1, 1].flatMap((i) => [-1, 1].map((j) => (along === 'a' ? at3(a + i * w!, y!, b + j * d!) : at3(a + i * d!, y!, b + j * w!))))), CONCRETE);
  for (const k of [-1, 1]) parts.push(...LONG.filter((b) => (k > 0 ? b < STAIR.b0 || b > RAMP.end : Math.abs(b - BRIDGE.b) > 2)).map((b) => foot(k * 19.95, b, 'b')));
  parts.push(...SOUTH.filter((a) => Math.abs(a) > 5).map((a) => foot(a, 37.85, 'a')));
  const dark = (F: Face, l: number): RoofPart => ({ type: 'scoreLines', faces: [quad(F, 0.3, l - 0.3, 0.45, DECK_FOOT)], dir: 'courses', pitch: 0.13, width: 0.03, out: 0.03, colour: '#4a4746' });
  const eastGap = line([19.35, 37.3], [19.35, -17.8]), southGap = line([-19.35, 37.3], [19.35, 37.3]), westGap = line([-19.35, -17.8], [-19.35, 37.3]);
  parts.push(dark(eastGap, eastGap.length), dark(southGap, southGap.length), dark(westGap, westGap.length));
  const col = (a: number, b: number): RoofPart => ({ type: 'block', outline: circle(at(a, b), RADIUS, 12, 0.13).map(([x, z]) => [+x.toFixed(3), +z.toFixed(3)] as const), y: FLOOR - 0.02, height: EAVES - FLOOR + 0.04, colour: COLUMN });
  parts.push(...LONG.flatMap((b) => [col(EAST_COL, b), col(-EAST_COL, b)]), ...SOUTH.map((a) => col(a, SOUTH_COL)), col(18.9, NORTH_COL), col(-18.9, NORTH_COL));
  const spot = (a: number, b: number): RoofPart => turned(at3(a, EAVES - 0.28, b), [[0, 0.1], [0.3, 0.1]], 6, '#57524c');
  fine.push(...LONG.slice(1).flatMap((b) => [spot(20, b + PITCH / 2), spot(-20, b + PITCH / 2)]), ...SOUTH.slice(1).map((a) => spot(a + SOUTH_PITCH / 2, 37.8)));
  const edge = (a0: number, c0: number, a1: number, c1: number): RoofPart => box(a0, c0, a1, c1, ROOF - 0.1, ROOF + 0.07, '#c9c4b9');
  parts.push(edge(SLAB.e - 0.22, SLAB.n - 0.02, SLAB.e + 0.02, SLAB.s + 0.02), edge(-SLAB.e - 0.02, SLAB.n - 0.02, -SLAB.e + 0.22, SLAB.s + 0.02), edge(-SLAB.e, SLAB.s - 0.22, SLAB.e, SLAB.s + 0.02));
  for (const k of [-1, 1]) parts.push(box(k * 15.1, SLAB.n - 0.02, k * SLAB.e, SLAB.n + 0.2, ROOF - 0.1, ROOF + 0.07, '#c9c4b9'), box(k * ARM, TOWER.s + 0.02, k * 15.1, SLAB.n, ROOF - 1.2, ROOF + 0.02, CONCRETE),
    box(k * ARM, SLAB.n - 0.05, k * (SLAB.e - 0.2), W0, ROOF - 0.9, ROOF + 0.02, GRAVEL), box(k * ARM, W1, k * (SLAB.e - 0.2), SLAB.s - 0.2, ROOF - 0.9, ROOF + 0.02, GRAVEL));
  return [...parts, ...nearOnly(fine)];
}

const HALF = 0.175, OUT = 0.09, DEEP = 0.16;
export function glass(): RoofPart[] {
  const windows: StripWindow[] = [], panels: RoofPart[] = [], lower = [FLOOR, BAND[0]] as const, upper = [BAND[1], EAVES] as const;
  const front = (F: Face, at0: readonly number[], skip: (lowerRow: boolean, s: number) => boolean, end = F.length): void => {
    for (const [row, [y0, y1]] of [lower, upper].entries()) {
      const stops = [-HALF + 0.03, ...at0, end + HALF - 0.03];
      stops.slice(1).forEach((q, i) => { const p = stops[i]!, s0 = p + HALF, s1 = q - HALF; if (s1 - s0 > 0.3 && !skip(row === 0, (s0 + s1) / 2)) windows.push({ left: F.at(s0 + 0.012, 0), right: F.at(s1 - 0.012, 0), y: y0, height: y1 - y0, lights: [1, 1] }); });
      for (const s of at0) if (!skip(row === 0, s)) panels.push(F.slab(s - HALF, s + HALF, -0.08, 0.2, y0, y1 - y0, PANEL));
    }
  };
  const mids = range(15).map((k) => LONG[0]! - ((k + 1) * PITCH) / 2), door = (b: number): boolean => Math.abs(b - DOOR) < PITCH / 2 - 0.05;
  for (const F of [EAST, WEST, SOUTH_W, wall([E, N], [15.1, N]), wall([-15.1, N], [-E, N])]) for (const [y0, y1] of [lower, upper]) panels.push(F.slab(-0.06, F.length + 0.06, -0.06, 0.05, y0, y1 - y0, PANEL));
  front(EAST, mids.map(sE), (low, s) => low && door(S - s));
  front(WEST, [...mids].reverse().map(sW), (low, s) => low && door(s + N));
  front(SOUTH_W, range(9).map((k) => sS(SOUTH[0]! - ((k + 1) * SOUTH_PITCH) / 2)).reverse(), (low, s) => low && Math.abs(s - E) < 3.5);
  front(wall([E, N], [15.1, N]), [], () => false); front(wall([-15.1, N], [-E, N]), [], () => false);
  const birds: RoofPart[] = [];
  [LONG[0]!, ...mids].forEach((b, i) => {
    if (door(b - PITCH / 4)) return;
    for (const k of [0, 1]) {
      const s = sE(b) + HALF + 0.76 + k * 1.52, y = FLOOR + 1.72 + 0.45 * chance(i, k), q = (chance(i, k + 5) - 0.5) * 1.3, m = chance(i, k + 9) > 0.5 ? 1 : -1;
      if (s > EAST.length - 0.4) continue;
      const at2 = (list: readonly (readonly [number, number])[]): [number, number][] => list.map(([u, v]) => [s + 0.42 * (m * u * Math.cos(q) - v * Math.sin(q)), y + 0.42 * (m * u * Math.sin(q) + v * Math.cos(q))]);
      for (const f of [[[-0.55, 0.06], [-0.5, -0.08], [-0.1, -0.1], [0.32, -0.06], [0.5, 0.02], [0.3, 0.09], [-0.1, 0.08]], [[-0.12, 0.05], [0.14, 0.06], [0.02, 0.3], [-0.3, 0.55]], [[-0.1, -0.06], [0.14, -0.05], [0.1, -0.3], [-0.14, -0.5]]] as const) birds.push(EAST.solid(at2(f), OUT - 0.02, OUT + 0.012, '#17181a'));
    }
  });
  return [{ type: 'stripWindows', windows, bar: 0.055, deep: DEEP, out: OUT, glass: GLASS, colour: ALU }, ...panels, ...nearOnly(birds)];
}

export function doors(): RoofPart[] {
  const parts: RoofPart[] = [], fine: RoofPart[] = [], panes: StripWindow[] = [], leaves: StripWindow[] = [], head = FLOOR + 2.05, top = FLOOR + 2.27;
  const pane = (F: Face, list: StripWindow[], s0: number, s1: number, y0: number, y1: number): void => { list.push({ left: F.at(s0, 0), right: F.at(s1, 0), y: y0, height: y1 - y0 }); };
  const leaf = (F: Face, s0: number, s1: number, pull: -1 | 1): void => {
    pane(F, leaves, s0, s1, FLOOR + 0.02, head);
    fine.push(F.slab(s0 + 0.05, s1 - 0.05, 0.05, 0.19, FLOOR + 0.94, 0.07, ALU), F.slab(pull > 0 ? s1 - 0.16 : s0 + 0.04, pull > 0 ? s1 - 0.04 : s0 + 0.16, 0.1, 0.25, FLOOR + 0.9, 0.34, '#c9c8c2'));
  };
  const m = sE(DOOR), half = PITCH / 2;
  for (const k of [-1, 1] as const) {
    const s = (d: number): number => m + k * d, near = HALF, far = half - HALF, order = (a: number, b: number): [number, number] => (a < b ? [a, b] : [b, a]);
    pane(EAST, panes, ...order(s(near), s(far)), top, BAND[0]);
    pane(EAST, panes, ...order(s(near + 2.08), s(far)), FLOOR, head);
    leaf(EAST, ...order(s(near + 0.03), s(near + 1.03)), k > 0 ? 1 : -1); leaf(EAST, ...order(s(near + 1.05), s(near + 2.05)), k > 0 ? -1 : 1);
    parts.push(EAST.slab(...order(s(near - 0.02), s(far + 0.02)), 0, 0.23, head, top - head, '#c2c1bc'));
  }
  for (const d of [-half, 0, half]) parts.push(EAST.slab(m + d - HALF, m + d + HALF, -0.08, 0.2, FLOOR, BAND[0] - FLOOR, PANEL));
  parts.push(EAST.slab(m - HALF - 0.05, m + HALF + 0.05, 0, 0.225, head, top - head, '#c2c1bc'));
  fine.push(...letters(EAST, m - 2.35, m + 2.35, head + 0.035, 0.145, 'THE EDWARD JOHNSON BUILDING', '#232427', 0.2, 0.27, 0.24, 0.13));
  for (const k of [-1, 1]) parts.push(box(19.87, DOOR + k * 2.92 - 0.26, 20.37, DOOR + k * 2.92 + 0.26, FLOOR, FLOOR + 0.78, '#a0968a'));
  const w = sW(DOOR);
  for (const k of [-1, 1]) {
    const [a, b] = k < 0 ? [w - half + HALF, w - 1.5] : [w + 1.5, w + half - HALF];
    pane(WEST, panes, a!, b!, FLOOR, BAND[0]);
    pane(WEST, panes, k < 0 ? w - 1.48 : w + HALF, k < 0 ? w - HALF : w + 1.48, head + 0.05, BAND[0]);
    parts.push(WEST.slab(w + k * half - HALF, w + k * half + HALF, -0.08, 0.2, FLOOR, BAND[0] - FLOOR, PANEL));
  }
  for (const i of [-1, 0, 1]) leaf(WEST, w + i * 0.98 - 0.48, w + i * 0.98 + 0.48, i < 0 ? 1 : -1);
  parts.push(WEST.slab(w - 1.5, w + 1.5, 0, 0.2, head, 0.06, ALU), WEST.slab(w - HALF, w + HALF, -0.08, 0.2, head, BAND[0] - head, PANEL));
  return [{ type: 'stripWindows', windows: panes, bar: 0.055, deep: DEEP, out: OUT, glass: GLASS, colour: ALU }, { type: 'stripWindows', windows: leaves, bar: 0.1, deep: 0.17, out: 0.08, glass: '#2f3233', colour: '#bdbcb7' }, ...parts, ...nearOnly(fine)];
}

const OF: readonly Stroke[] = [[0.12, 0.02, 0.02, 0.25], [0.02, 0.25, 0.14, 0.55], [0.14, 0.55, 0.32, 0.6], [0.32, 0.6, 0.42, 0.38], [0.42, 0.38, 0.32, 0.08], [0.32, 0.08, 0.12, 0.02], [0.45, -0.22, 0.72, 0.8], [0.72, 0.8, 0.9, 0.86], [0.5, 0.52, 0.86, 0.52]];
export function signs(): RoofPart[] {
  const fine: RoofPart[] = [], y = BAND[0] + 0.29, h = 0.4;
  const bay = (F: Face, s0: number): void => {
    fine.push(...letters(F, s0 + 0.92, s0 + 3.5, y, h, 'FACULTY', RED, -0.03, 0.05, 0.11, 0.11), ...letters(F, s0 + 4.08, s0 + 5.9, y, h, 'MUSIC', RED, -0.03, 0.05, 0.11, 0.11), ...strokes(F, s0 + 3.58, s0 + 3.98, y, h, 0.9, OF, RED, -0.03, 0.05, 0.11));
  };
  const eastBand = line([EAST_COL, SOUTH_COL], [EAST_COL, NORTH_COL]), westBand = line([-EAST_COL, NORTH_COL], [-EAST_COL, SOUTH_COL]);
  bay(eastBand, SOUTH_COL - LONG[3]!); bay(eastBand, SOUTH_COL - LONG[6]!); bay(westBand, LONG[4]! - NORTH_COL);
  const badge = (out: 1 | -1, b: number): void => {
    const lo = BAND[0] + 0.02, hi = BAND[1] - 0.06, on = (q: number, r: number, y1: number): CrystalPoint => at3(out * (EAST_COL + r * Math.cos(q)), y1, b - out * r * Math.sin(q));
    const sleeve = (q0: number, q1: number, colour: string): RoofPart => hull(range(5).flatMap((i) => [lo, hi].map((v) => on(q0 + ((q1 - q0) * i) / 4, 0.312, v))), colour);
    fine.push(sleeve(-1.5, -0.02, '#a93f52'), sleeve(-0.02, 1.5, NAVY));
    const line2 = (marks: readonly (readonly [x: number, y: number, width: number])[]): void => {
      const p = (x: number, v: number): readonly [number, number] => [Math.asin(Math.max(-0.96, Math.min(0.96, 2 * x - 1))), lo + (hi - lo) * Math.max(0.005, Math.min(0.995, v))];
      const ends = marks.map(([x, v, width], i) => { const a = marks[Math.max(0, i - 1)]!, c = marks[Math.min(marks.length - 1, i + 1)]!, l = Math.hypot(c[0] - a[0], c[1] - a[1]), n = [(-(c[1] - a[1]) / l) * width * 0.5, ((c[0] - a[0]) / l) * width * 0.5] as const; return [p(x + n[0], v + n[1]), p(x - n[0], v - n[1])]; });
      ends.slice(1).forEach((q, i) => fine.push(hull([...ends[i]!, ...q].flatMap(([s, v]) => [on(s, 0.3, v), on(s, 0.327, v)]), '#dedcd8')));
    };
    line2([[0.46, 1, 0.08], [0.53, 0.7, 0.08], [0.6, 0.36, 0.08], [0.67, 0.03, 0.08]]);
    line2([[0.26, 0.99, 0.2], [0.12, 0.78, 0.12], [0.05, 0.55, 0.07], [0.04, 0.33, 0.06], [0.12, 0.15, 0.07], [0.35, 0.06, 0.06], [0.62, 0.03, 0.06], [0.82, 0.09, 0.07], [0.94, 0.27, 0.07], [0.95, 0.48, 0.09], [0.87, 0.65, 0.14], [0.71, 0.76, 0.18], [0.52, 0.79, 0.2], [0.35, 0.72, 0.18], [0.23, 0.59, 0.14], [0.2, 0.44, 0.1], [0.27, 0.31, 0.07], [0.43, 0.21, 0.04]]);
  };
  for (const i of [3, 4, 6, 7]) badge(1, LONG[i]!);
  for (const i of [3, 4]) badge(-1, LONG[i]!);
  return nearOnly(fine);
}
export function banner(): RoofPart[] {
  const F = line([EAST_COL + 0.24, LONG[0]! - 0.18], [EAST_COL + 0.24, LONG[1]! + 0.2]), L = F.length, y0 = 4.62, H = 4.12, fine: RoofPart[] = [];
  const p = (u: number, v: number): [number, number] => [u * L, y0 + v * H];
  const shape = (pts: readonly (readonly [number, number])[], colour: string, k: number): void => { fine.push(F.solid(pts.map(([u, v]) => p(u, v)), 0.02, 0.035 + k * 0.006, colour)); };
  const limb = (path: readonly (readonly [u: number, v: number, r: number])[], colour: string, k: number): void => {
    const round = ([u, v, r]: readonly [number, number, number]): [number, number][] => range(8).map((i) => { const q = ((i + 0.5) * Math.PI) / 4, [x, y] = p(u, v); return [Math.max(0.02, Math.min(L - 0.02, x + 1.35 * r * Math.cos(q))), Math.max(y0 + 0.02, Math.min(y0 + H - 0.02, y + 1.35 * r * Math.sin(q)))]; });
    path.slice(1).forEach((q, i) => fine.push(F.solid([...round(path[i]!), ...round(q)], 0.02, 0.035 + k * 0.006, colour)));
  };
  shape([[0.196,0.41], [0.257,0.431], [0.311,0.308], [0.315,0.213], [0.193,0.214], [0.155,0.304]], '#5c3136', 1);
  shape([[0.013,0.598], [0.057,0.645], [0.137,0.643], [0.156,0.508], [0.134,0.355], [0.027,0.29]], '#6b3a3c', 1);
  shape([[0.026,0.316], [0.112,0.326], [0.146,0.143], [0.013,0.014], [0.01,0.196]], '#54292e', 2);
  shape([[0.042,0.581], [0.105,0.618], [0.133,0.546], [0.065,0.496]], '#8a5a52', 2);
  shape([[0.909,0.59], [0.99,0.705], [0.99,0.368], [0.872,0.355], [0.858,0.497]], '#5d3230', 1);
  shape([[0.692,0.802], [0.797,0.837], [0.84,0.596], [0.787,0.402], [0.745,0.398], [0.699,0.578]], '#9b6f60', 2);
  shape([[0.389,0.736], [0.437,0.778], [0.476,0.763], [0.48,0.592], [0.441,0.559], [0.399,0.623]], '#8c4b36', 1);
  shape([[0.272,0.62], [0.391,0.69], [0.456,0.56], [0.379,0.502]], '#a26a58', 2);
  shape([[0.134,0.179], [0.261,0.168], [0.277,0.023], [0.152,0.023]], '#b04e34', 3);
  shape([[0.134,0.182], [0.193,0.208], [0.26,0.181], [0.252,0.156], [0.145,0.156]], '#c99a80', 4);
  shape([[0.462,0.324], [0.462,0.174], [0.484,0.01], [0.587,0.01], [0.698,0.01], [0.699,0.169], [0.691,0.335]], '#a14a38', 3);
  shape([[0.462,0.324], [0.462,0.174], [0.484,0.01], [0.528,0.01], [0.507,0.178], [0.505,0.315]], '#86392d', 4);
  shape([[0.461,0.341], [0.492,0.397], [0.571,0.42], [0.648,0.408], [0.69,0.356], [0.65,0.328], [0.575,0.33], [0.495,0.325]], '#cbaa9a', 4);
  shape([[0.484,0.02], [0.698,0.01], [0.698,0.01], [0.485,0.01]], '#c08a72', 4);
  limb([[0.786,0.114, 0.07], [0.795,0.012, 0.07]], '#b85c3c', 2);
  limb([[0.893,0.124, 0.07], [0.908,0.014, 0.08]], '#b85c3c', 2);
  limb([[0.117,0.284, 0.09], [0.189,0.294, 0.12]], '#b86a49', 5);
  limb([[0.141,0.832, 0.12], [0.2,0.708, 0.1], [0.268,0.603, 0.14], [0.379,0.511, 0.13]], '#bd8876', 4);
  limb([[0.128,0.802, 0.05], [0.151,0.855, 0.08]], '#c49584', 5);
  limb([[0.287,0.319, 0.13], [0.352,0.255, 0.13], [0.422,0.313, 0.1], [0.441,0.433, 0.08]], '#c79a92', 5);
  limb([[0.401,0.581, 0.12], [0.444,0.482, 0.11], [0.505,0.454, 0.09]], '#c29180', 6);
  limb([[0.909,0.85, 0.1], [0.928,0.711, 0.13], [0.84,0.574, 0.12]], '#b8877a', 4);
  limb([[0.783,0.531, 0.2], [0.798,0.368, 0.12]], '#c08c7c', 5);
  limb([[0.765,0.252, 0.1], [0.847,0.295, 0.14], [0.935,0.355, 0.14]], '#a85a5e', 6);
  shape([[0.749,0.327], [0.814,0.349], [0.826,0.279], [0.771,0.217]], '#c9aca0', 7);
  fine.push(...letters(F, 0.075 * L, 0.945 * L, y0 + 0.14 * H, 0.35, 'FACULTY OF MUSIC', '#e4dfda', 0.02, 0.09, 0.13, 0.1));
  return [F.solid([[0, y0], [L, y0], [L, y0 + H], [0, y0 + H]], -0.02, 0.03, '#2c1d22'), ...nearOnly(fine)];
}

const LIGHTS: readonly (readonly [number, number])[] = [[0.004, 0.117], [0.121, 0.234], [0.256, 0.37], [0.391, 0.501], [0.522, 0.632], [0.654, 0.764], [0.783, 0.89], [0.894, 0.996]];
export function brickBox(): RoofPart[] {
  const parts: RoofPart[] = [], fine: RoofPart[] = [], h = BOX_TOP - 0.05 - BOX_FOOT;
  const arm = (F: Face, s0: number, s1: number, root: number, out: number): void => {
    const p = (s: number, t: number): readonly [number, number] => F.at(s, t), course = (path: (readonly [number, number])[], y: number, height: number): RoofPart => ({ type: 'wallCourse', path, y, height, depth: 0.3, surface: 'brick', mortar: MORTAR, colour: BRICK, closed: false });
    parts.push(course([p(s0, -0.05), p(s0, out), p(s1, out), p(s1, -0.05)], BOX_FOOT, h), course([p(s0, -0.05), p(s0, root)], ROOF - 0.05, BOX_FOOT - ROOF + 0.06), course([p(s1, root), p(s1, -0.05)], ROOF - 0.05, BOX_FOOT - ROOF + 0.06));
    parts.push({ type: 'block', outline: [p(s0 + 0.05, -0.1), p(s1 - 0.05, -0.1), p(s1 - 0.05, out - 0.05), p(s0 + 0.05, out - 0.05)], y: BOX_TOP - 0.9, height: 0.82, colour: FELT });
    const q = (s: number, v: number): readonly [number, number, number] => F.at3(s, root + (out - 0.04 - root) * v, ROOF + (BOX_FOOT + 0.02 - ROOF) * v), L = s1 - s0 - 0.5;
    parts.push({ type: 'crystal', colour: PANEL, glass: '#a9adba', corners: [s0 + 0.06, s1 - 0.06].flatMap((s) => [F.at3(s, -0.05, ROOF - 0.3), F.at3(s, root, ROOF - 0.3), F.at3(s, root, ROOF), q(s, 1), F.at3(s, -0.05, BOX_FOOT + 0.02)]),
      bands: LIGHTS.map(([a, b]) => { const s = s0 + 0.25 + ((a + b) / 2) * L; return { from: q(s, 0.04), to: q(s, 0.95), width: (b - a) * L }; }) });
    for (const [s, k] of [[s0, 1], [s1, -1]] as const) {
      parts.push(hull([0, 0.05].flatMap((d) => [F.at3(s + k * d, root - 0.02, ROOF - 0.03), F.at3(s + k * d, out, BOX_FOOT + 0.02), F.at3(s + k * d, root - 0.02, BOX_FOOT + 0.02)]), BRICK));
      parts.push(hull([-0.04, 0.24].flatMap((d) => [F.at3(s + k * d, root, ROOF - 0.03), F.at3(s + k * d, root + 0.06, ROOF - 0.03), F.at3(s + k * d, out - 0.04, BOX_FOOT + 0.02), F.at3(s + k * d, out + 0.04, BOX_FOOT + 0.02)]), TRIM));
    }
    parts.push({ type: 'wallCourse', path: [p(s0 - 0.05, out - 0.35), p(s0 - 0.05, out + 0.05), p(s1 + 0.05, out + 0.05), p(s1 + 0.05, out - 0.35)], y: BOX_FOOT - 0.02, height: 0.23, depth: 0.12, colour: TRIM });
    parts.push({ type: 'block', outline: [p(s0 - 0.046, out - 0.3), p(s1 + 0.046, out - 0.3), p(s1 + 0.046, out + 0.046), p(s0 - 0.046, out + 0.046)], y: BOX_FOOT - 0.034, height: 0.05, colour: LINING });
    fine.push(...[0.119, 0.892].map((f) => { const s = s0 + 0.25 + f * L; return hull([-0.02, 0.02].flatMap((d) => [q(s + d, 0.02), q(s + d, 0.97)]).flatMap((c) => [c, lift2(c)]), ALU); }));
  };
  const lift2 = ([x, y, z]: readonly [number, number, number]): readonly [number, number, number] => [x, y - 0.07, z];
  arm(line([E, W1], [E, W0]), 0, W1 - W0, 20.45 - E, FACE - E);
  arm(line([-E, W0], [-E, W1]), 0, W1 - W0, 20.45 - E, FACE - E);
  arm(line([-ARM, S], [ARM, S]), 0, 2 * ARM, 38.2 - S, SOUTH_FACE - S);
  const north = wall([E, W0], [ARM, W0]);
  fine.push(...[0, 1, 2, 3].map((i) => north.slab(north.length - 1.6 - i * 0.42, north.length - 1.38 - i * 0.42, -0.04, 0.075, ROOF + 0.15, 1.15, '#2c2928')), north.slab(1.2, 1.45, 0, 0.3, ROOF + 0.75, 0.14, '#c9c4b9'));
  const ring: readonly AB[] = [[ARM, TOWER.s], [ARM, W0], [FACE, W0], [FACE, W1], [ARM, W1], [ARM, SOUTH_FACE], [-ARM, SOUTH_FACE], [-ARM, W1], [-FACE, W1], [-FACE, W0], [-ARM, W0], [-ARM, TOWER.s]];
  ring.slice(1).forEach((q, i) => {
    const p = ring[i]!, l = Math.hypot(q[0] - p[0], q[1] - p[1]), u = [(q[0] - p[0]) / l, (q[1] - p[1]) / l] as const, n = [-u[1], u[0]] as const, c = (s: number, t: number): AB => [p[0] + u[0] * s + n[0] * t, p[1] + u[1] * s + n[1] * t];
    parts.push(flat([c(-0.05, -0.06), c(l + 0.05, -0.06), c(l + 0.05, 0.3), c(-0.05, 0.3)], BOX_TOP - 0.15, BOX_TOP + 0.12, COPING));
  });
  for (const k of [-1, 1]) { const a = k * (ARM + 0.8); for (const d of [-0.22, 0.22]) fine.push(bar(at3(a + d, ROOF, W1 + 0.22), at3(a + d, BOX_TOP + 1, W1 + 0.22), 0.025, GALVANISED)); fine.push(...range(17).map((i) => bar(at3(a - 0.22, ROOF + 0.3 + i * 0.3, W1 + 0.22), at3(a + 0.22, ROOF + 0.3 + i * 0.3, W1 + 0.22), 0.014, GALVANISED)), ...rail([at3(a - 0.4, BOX_TOP, W1 + 0.2), at3(a - 0.4, BOX_TOP, W1 - 0.6)], 1, GALVANISED), ...rail([at3(a + 0.4, BOX_TOP, W1 + 0.2), at3(a + 0.4, BOX_TOP, W1 - 0.6)], 1, GALVANISED)); }
  return [...parts, ...nearOnly(fine)];
}

export function tower(): RoofPart[] {
  const parts: RoofPart[] = [], fine: RoofPart[] = [], T = TOWER, y = T.top;
  parts.push(box(-T.e + 0.25, T.n + 0.25, T.e - 0.25, T.s - 0.25, y - 2, y + 0.03, SHEET));
  for (const [a0, b0, a1, b1] of [[-T.e - 0.07, T.n - 0.07, T.e + 0.07, T.n + 0.28], [-T.e - 0.07, T.s - 0.28, T.e + 0.07, T.s + 0.07], [-T.e - 0.07, T.n, -T.e + 0.28, T.s], [T.e - 0.28, T.n, T.e + 0.07, T.s]] as const) parts.push(box(a0, b0, a1, b1, y - 0.2, y + 0.22, COPING));
  const south = wall([-T.e, T.s], [T.e, T.s]), north = wall([T.e, T.n], [-T.e, T.n]), east = wall([T.e, T.s], [T.e, T.n]);
  fine.push(south.slab(T.e - 0.03, T.e + 0.03, -0.05, 0.06, BOX_TOP, y - BOX_TOP - 0.2, '#6b5044'), north.slab(T.e - 0.03, T.e + 0.03, -0.05, 0.06, 0, y - 0.2, '#6b5044'));
  for (const [a, b] of [[-12.2, -31.2], [-0.1, -35], [12.2, -31.1]] as const) fine.push(box(a - 1.1, b - 0.65, a + 1.1, b + 0.65, y, y + 0.85, '#d0cbbd'), box(a - 1.18, b - 0.73, a + 1.18, b + 0.73, y + 0.83, y + 0.93, '#dedbd0'));
  fine.push(turned(at3(-0.2, y, -31.2), [[0, 0.45], [0.6, 0.45], [0.75, 0.9], [1.1, 0.8], [1.3, 0.3]], 10, '#dcdcd6'), ...range(11).map((i) => box(1 + i * 1.3, -32.3, 1.7 + i * 1.3, -31.7, y, y + 0.1, '#d8d7cd')), ...range(6).map((i) => box(1, -31.2 + i * 1.4, 1.6, -30.5 + i * 1.4, y, y + 0.1, '#d8d7cd')));
  for (const [a, b] of [[15.8, -28], [-19.6, -23.6]] as const) fine.push(post(at3(a, y, b), 2.2, 0.03, '#8d9092'), bar(at3(a - 0.8, y + 0.3, b), at3(a + 0.8, y + 0.3, b), 0.03, '#8d9092'), box(a - 0.5, b - 0.5, a + 0.5, b + 0.5, y, y + 0.25, '#a9a79e'));
  const c = [0.85, 3.1] as const, METAL = '#6a6d6f';
  fine.push(...[-0.2, 0.2].map((d) => east.slab(0.2, c[0], -0.05, 0.05, c[1] + d - 0.02, 0.04, '#2c2928')), east.solid([[c[0] - 0.45, c[1]], [c[0], c[1] + 0.45], [c[0] + 0.45, c[1]], [c[0], c[1] - 0.45]], 0.05, 0.1, '#c9971f'), ...letters(east, c[0] - 0.24, c[0] + 0.24, c[1] - 0.13, 0.13, 'BUMP', '#26241f', 0.08, 0.13, 0.2),
    east.solid([[c[0] - 0.24, c[1] + 0.05], [c[0] - 0.12, c[1] + 0.16], [c[0] + 0.12, c[1] + 0.16], [c[0] + 0.24, c[1] + 0.05]], 0.05, 0.13, '#26241f'),
    east.slab(1.9, 2.75, -0.05, 0.1, 1.2, 0.34, '#a8323a'), east.slab(1.98, 2.67, -0.05, 0.11, 1.33, 0.08, '#d9c9c6'), east.slab(1.95, 2.1, -0.05, 0.14, 0.86, 0.18, '#7d3b33'), east.slab(2.55, 2.7, -0.05, 0.14, 0.86, 0.18, '#7d3b33'),
    east.slab(3.6, 4.45, -0.05, 0.09, 0.65, 0.6, '#b3aea4'), east.slab(7.2, 8.75, -0.05, 0.12, 0.7, 1.1, '#9b9a94'), ...range(5).map((i) => east.slab(7.35, 8.6, 0, 0.13, 0.8 + i * 0.2, 0.1, '#26272a')),
    east.slab(8.6, 9.15, -0.05, 0.42, 4.25, 0.3, METAL), south.slab(T.e + 16.75, T.e + 17.3, -0.05, 0.42, 4.25, 0.3, METAL), south.slab(T.e + 16.95, T.e + 16.99, -0.05, 0.05, 1.8, 2.5, '#8d8f8f'));
  parts.push(...[[4.2, 0.12], [8.1, 0.25], [12, 0.38]].map(([s, h], i) => east.slab(s!, [8.1, 12, T.s - T.n][i]!, -0.05, 0.075, 0, h!, '#9b958b')));
  const fa = [-17.2, -15.5] as const, fb = [T.n - 1.25, T.n - 0.08] as const, G = '#8f979b';
  for (const a of fa) for (const b of fb) parts.push(box(a - 0.07, b - 0.07, a + 0.07, b + 0.07, 0, 5.4, G));
  parts.push(box(fa[0] - 0.07, fb[0] - 0.07, fa[1] + 0.07, fb[1] + 0.07, 2.45, 2.62, G), box(fa[0] - 0.07, fb[0] - 0.07, fa[1] + 0.07, fb[0] + 0.07, 5.26, 5.4, G), box(fa[0] - 0.07, fb[0], fa[0] + 0.07, fb[1], 5.26, 5.4, G), box(fa[1] - 0.07, fb[0], fa[1] + 0.07, fb[1], 5.26, 5.4, G));
  const nA = (a: number): number => T.e - a;
  fine.push(north.slab(nA(-15.75), nA(-16.95), -0.05, 0.08, 2.62, 2.1, '#5c5f61'), north.slab(nA(-12.4), nA(-13.4), -0.05, 0.08, 0.36, 2.1, '#5c5f61'), ...rail([at3(fa[0], 2.62, fb[0]), at3(fa[1], 2.62, fb[0])], 1, G, { lower: [0.5] }));
  parts.push(box(-13.6, T.n - 1.1, -12.2, T.n, 0, 0.36, '#a6a196'), box(-13.6, T.n - 1.4, -12.2, T.n - 1.1, 0, 0.18, '#a6a196'));
  return [...parts, ...nearOnly(fine)];
}

export function roofs(): RoofPart[] {
  const parts: RoofPart[] = [], fine: RoofPart[] = [], y = BOX_TOP - 0.1, WHITE = '#e4e6e2';
  parts.push(box(-9.7, 21.4, 9.7, 32.6, y - 1.5, y + 1.55, '#b6b3aa'), box(-9.9, 21.2, 9.9, 32.8, y + 1.5, y + 1.85, COPING), box(-9.65, 21.45, 9.65, 32.55, y, y + 1.88, '#83847a'));
  for (const k of [-1, 1]) {
    const c = k * 6.65, d = 13.25;
    fine.push(box(c - 3.7, d - 3.6, c + 3.7, d + 3.6, y - 0.5, y + 0.2, '#626961'));
    const dome = (a: number, b: number, r: number): RoofPart => turned(at3(a, y + 0.15, b), [[0, r], [0.12, r], [r * 0.45, r * 0.8], [r * 0.7, r * 0.35]], 10, WHITE);
    fine.push(dome(c, d, 1), ...range(8).map((i) => dome(c + 1.88 * Math.cos((i * Math.PI) / 4), d + 1.88 * Math.sin((i * Math.PI) / 4), 0.68)));
  }
  const vent = (a: number, b: number, base: number): RoofPart => turned(at3(a, base, b), [[0, 0.4], [0.5, 0.4], [0.65, 0.75], [0.95, 0.65], [1.15, 0.2]], 10, WHITE);
  fine.push(vent(-1.5, -13.6, y), vent(1.2, -3, y), vent(-13.4, 26.6, ROOF));
  for (const [a, b] of [[7.4, -4.5], [4, 6.8]] as const) fine.push(box(a - 0.55, b - 0.5, a + 0.55, b + 0.5, y, y + 0.5, '#d5d5cc'));
  parts.push(box(-8.1, -5, -7.2, -4.1, y - 0.3, y + 1.3, BRICK));
  for (const [a, b] of [[-5.6, -13.2], [-9.5, 4.8], [-3.7, -8.9], [9.6, 1.6], [-15, 9.3], [16.8, 12.6], [-14.6, 21.4], [3.4, -17.2], [9.7, 36.4], [-8, 36.8], [6.6, -13]] as const) fine.push(turned(at3(a, y, b), [[0, 0.09], [0.55, 0.09]], 6, '#6d7270'));
  parts.push(box(-20.7, -1.4, -16.9, 2.4, ROOF - 0.2, ROOF + 2.2, '#a3a7a2'));
  fine.push(...range(9).map((i) => box(-20.75, -1.2 + i * 0.42, -16.85, -1.1 + i * 0.42, ROOF + 2.19, ROOF + 2.24, '#7f8580')), box(-18.3, 29.8, -15.2, 32.3, ROOF, ROOF + 0.12, '#7d7970'));
  return [...parts, ...nearOnly(fine)];
}
export function gap(): RoofPart[] {
  const slope = (b: number): RoofPart[] => [bar(at3(21, 0.95, b), at3(18.9, 0.12, b), 0.024, IRON), post(at3(21, 0, b), 0.95, 0.024, IRON), post(at3(19.8, 0, b), 0.47, 0.02, IRON)];
  return [...[18.7, -20.4].flatMap((a) => rail([at3(a, 0, DECK.n - 0.1), at3(a, 0, TOWER.s + 0.1)], 1, IRON, { lower: [0.15], gap: 0.17, half: 0.018 })), ...slope(DECK.n - 0.12), ...slope(TOWER.s + 0.16)];
}
