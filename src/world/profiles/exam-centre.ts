import type { BuildingProfile, LocalXZ, RoofPart } from '../appearance/profile.ts';
import type { StripWindow } from '../appearance/parts/strip-windows.ts';
import type { RunsFace } from '../appearance/parts/brick-runs.ts';
import { ab, BLOCK, BODY, E, GRID, INSET, N, rect, S, STACK, STOOP, TERRACE, TREADS, W, type AB } from './kit/exam-centre-plan.ts';
import { lettering, textWidth } from './kit/lettering.ts';
import { nearOnly } from './kit/near-only.ts';
import { circle, loft, type Face } from './kit/stonework.ts';
import type { WallFrame } from './kit/wall-frame.ts';


const BRICK = '#908369', MORTAR = '#9d927d', DARK_BRICK = '#776a54', STONE = '#b3aea2', STAIN = '#8d877c', CONCRETE = '#a7a298', CARVED = '#a39a87';
const FRAME = '#2e3436', MUNTIN = '#4b555b', GLASS = '#626c70', FROSTED = '#9ba39d', MILK = '#a3aeab', STEEL = '#64676a', LOUVRE = '#26292a', LOUVRE_BAR = '#54585a';
const WOOD = '#563527', WOOD_DARK = '#3f261d', BLUE_DOOR = '#333c54', DOOR = '#3f4954', BLACK = '#1f2224', COPPER = '#6c8478', SIGN = '#18275f', PANEL = '#6d90d2', WHITE = '#e4e4df';
const ROOF = '#d3d1c9', METAL = '#c9ced0', DUCT = '#aeb4b7', PLANT = '#8d979b', RUST = '#6b5a4c', STACK_BRICK = '#96775f', STACK_DARK = '#725f4e';
const GRASS = '#5f7a3a', MULCH = '#54463a', IVY = '#4c6038';

type Pt = readonly [s: number, y: number];
const range = (n: number): number[] => Array.from({ length: n }, (_, i) => i);
const box = (s0: number, s1: number, y0: number, y1: number): Pt[] => [[s0, y0], [s1, y0], [s1, y1], [s0, y1]];
const plate = (outline: readonly AB[], y0: number, y1: number, colour: string): RoofPart => ({ type: 'block', outline: outline.map(([a, b]) => ab(a, b)), y: y0, height: +(y1 - y0).toFixed(3), colour });
const slab = (a0: number, b0: number, a1: number, b1: number, y0: number, y1: number, colour: string): RoofPart => plate(rect(a0, b0, a1, b1), y0, y1, colour);
const c3 = (a: number, b: number, y: number): [number, number, number] => { const [x, z] = ab(a, b); return [x, y, z]; };

interface Wall { len: number; at(s: number, t: number): LocalXZ; at3: WallFrame['at3']; solid(pts: readonly Pt[], t0: number, t1: number, colour: string): RoofPart; F: Face }
function wall(left: AB, right: AB, before = INSET, after = INSET): Wall {
  const F = GRID.wall(left, right, [0, 0]);
  return {
    F, len: F.length + before + after, at: (s, t) => F.at(s - before, t + INSET), at3: (s, t, y) => F.at3(s - before, t + INSET, y),
    solid: (pts, t0, t1, colour) => F.solid(pts.map(([s, y]) => [s - before, y] as const), t0 + INSET, t1 + INSET, colour),
  };
}
const WEST = wall([BODY.w, BODY.n], [BODY.w, BODY.s]), SOUTH = wall([BODY.w, BODY.s], [BODY.e, BODY.s]);
const EAST = wall([BODY.e, BODY.s], [BODY.e, BLOCK.s], INSET, 0), NORTH = wall([BODY.e, BODY.n], [BODY.w, BODY.n]);

const THIN = -0.12, PANEL_T = -0.26, GLASS_T = -INSET;
const H = {
  band2: [2.03, 2.43], band1: [2.92, 3.32], one: [3.32, 5.97], two: [7.31, 9.35], three: [10.68, 12.7], string: 12.95, low: 13.95, thin: 14.15, wide: 14.35, pavilion: 14.95, tower: 17.75,
} as const;
const DECK = BODY.roof;

const mixed: RunsFace[] = [];
const course = (w: Wall, s0: number, s1: number, y0: number, y1: number, t: number, colour = BRICK, o: { back?: number; plain?: boolean } = {}): RoofPart => {
  if (!o.plain && s1 - s0 > 1 && y1 - y0 > 1 && w !== EAST) mixed.push({ left: w.at(s0, t), right: w.at(s1, t), y0: Math.max(y0, 0.4), y1: Math.min(y1, H.low - 1) });
  return { type: 'wallCourse', path: [w.at(s0, t), w.at(s1, t)], y: y0, height: +(y1 - y0).toFixed(3), depth: o.back ?? +(t + INSET + 0.06).toFixed(3), colour, ...(o.plain ? {} : { surface: 'brick' as const, mortar: MORTAR }) };
};
const coping = (w: Wall, s0: number, s1: number, y: number, t: number, deep = 0.42, h = 0.1, colour = STONE): RoofPart => w.solid(box(s0, s1, y, y + h), t - deep, t + 0.05, colour);
const bands = (w: Wall, s0: number, s1: number, t: number, which: readonly (readonly [number, number])[] = [H.band2, H.band1]): RoofPart[] =>
  which.map(([y0, y1]) => course(w, s0, s1, y0, y1, t + 0.027, STONE, { back: 0.08, plain: true }));
const base = (w: Wall, s0: number, s1: number, t: number, y = 0.3): RoofPart => course(w, s0, s1, 0, y, t + 0.03, CONCRETE, { back: 0.12, plain: true });

const clear: StripWindow[] = [], frosted: StripWindow[] = [];
const uprights: [number, number, number][][] = [], thinBars = new Map<number, [number, number, number][][]>(), rails = new Map<number, [number, number, number][][]>();
const put = <K, V>(m: Map<K, V[]>, k: K, v: V): void => { m.set(k, [...(m.get(k) ?? []), v]); };
const key = (y: number): number => +y.toFixed(2);
const BAR_T = GLASS_T + 0.1;
function win(w: Wall, s0: number, s1: number, y0: number, y1: number, o: { cols?: number; rail?: readonly number[]; thin?: readonly number[]; lights?: readonly number[]; milk?: boolean } = {}): void {
  (o.milk ? frosted : clear).push({ left: w.at(s0, GLASS_T), right: w.at(s1, GLASS_T), y: y0, height: +(y1 - y0).toFixed(3), ...(o.lights ? { lights: o.lights } : {}) });
  const face = (l: number, r: number, b: number, t: number): [number, number, number][] => box(l, r, b, t).map(([s, y]) => w.at3(s, BAR_T, y) as [number, number, number]);
  const cols = o.cols ?? 1;
  for (let i = 1; i < cols; i++) { const s = s0 + ((s1 - s0) * i) / cols; uprights.push(face(s - 0.06, s + 0.06, y0, y1)); }
  for (const y of o.rail ?? []) put(rails, key(y), face(s0, s1, y - 0.2, y + 0.2));
  for (const y of o.thin ?? []) put(thinBars, key(y), face(s0, s1, y - 0.2, y + 0.2));
}
const windowParts = (): RoofPart[] => [
  { type: 'stripWindows', windows: clear, colour: FRAME, glass: GLASS, bar: 0.07, deep: 0.1 },
  { type: 'stripWindows', windows: frosted, colour: FRAME, glass: FROSTED, bar: 0.06, deep: 0.1 },
  { type: 'scoreLines', faces: uprights, dir: 'ribs', pitch: 99, width: 0.022, colour: MUNTIN, out: 0.005 },
  ...[...rails].map(([y, faces]): RoofPart => ({ type: 'scoreLines', faces, dir: 'courses', pitch: 99, start: y, width: 0.085, colour: FRAME, out: 0.012 })),
  ...[...thinBars].map(([y, faces]): RoofPart => ({ type: 'scoreLines', faces, dir: 'courses', pitch: 99, start: y, width: 0.022, colour: MUNTIN, out: 0.005 })),
];
const fine: RoofPart[] = [];
const sill = (w: Wall, s0: number, s1: number, y: number, t = PANEL_T, colour = STONE): void => { fine.push(w.solid(box(s0 - 0.03, s1 + 0.03, y - 0.11, y), GLASS_T, t + 0.09, colour)); };
const lintels: [number, Wall, number, number][] = [];
const soldiers: [number, number, number][][] = [], shadows = new Map<number, [number, number, number][][]>();
const panel = (w: Wall, s0: number, s1: number, y0: number, y1: number, relief = true): RoofPart => {
  if (relief) {
    soldiers.push(box(s0 + 0.04, s1 - 0.04, y0 + 0.36, y0 + 0.58).map(([s, y]) => w.at3(s, PANEL_T, y) as [number, number, number]));
    lintels.push([y0, w, s0, s1]);
    put(shadows, key(y0 + 0.32), box(s0, s1, y0 + 0.2, y0 + 0.44).map(([s, y]) => w.at3(s, PANEL_T, y) as [number, number, number]));
  }
  return course(w, s0, s1, y0, y1, PANEL_T);
};
const FLOORS = [
  { y: H.one, rail: [4.02, 4.71], thin: [5.34] }, { y: H.two, rail: [7.95, 8.66], thin: [] }, { y: H.three, rail: [11.3, 12.02], thin: [] },
] as const;

const COL = 1.28, STEP = 1.81, BAY = 2 * STEP + COL, EDGE = 0.13;
function bay(w: Wall, s: number, foot: number, o: { door?: boolean; dark?: boolean; rows?: readonly number[] } = {}): RoofPart[] {
  const cols = range(3).map((i) => [s + i * STEP, s + i * STEP + COL] as const), l = s - EDGE, r = s + BAY + EDGE, out: RoofPart[] = [];
  const gaps: (readonly [number, number])[] = [[l, s], [cols[0]![1], cols[1]![0]], [cols[1]![1], cols[2]![0]], [s + BAY, r]];
  const runs: (readonly [number, number])[] = o.door ? [[l, cols[1]![0]], [cols[1]![1], r]] : [[l, r]];
  out.push(
    ...gaps.map(([a, b]) => course(w, a, b, 0, H.band2[0], THIN)), ...runs.flatMap(([a, b]) => [course(w, a, b, H.band2[1], H.band1[0], THIN), ...bands(w, a, b, THIN - 0.015), base(w, a, b, THIN, foot)]),
    ...gaps.map(([a, b], i) => course(w, a, b, H.band1[1], i === 1 || i === 2 ? H.thin : H.low, THIN)),
    ...gaps.slice(1, 3).map(([a, b]) => coping(w, a, b, H.thin, THIN, 0.5, 0.07)),
  );
  cols.forEach(([a, b], i) => {
    if (!(o.door && i === 1)) win(w, a, b, foot, H.band2[0], { cols: 4, thin: o.rows ?? [], milk: !o.dark });
    FLOORS.forEach(({ y, rail, thin }, k) => { win(w, a, b, y[0], y[1], { cols: 3, rail, thin }); if (k) sill(w, a, b, y[0]); });
    out.push(panel(w, a, b, H.one[1], H.two[0]), panel(w, a, b, H.two[1], H.three[0]), course(w, a, b, H.three[1], H.low, PANEL_T, BRICK, { back: 0.5 }));
    fine.push(w.solid(box(a - 0.05, b + 0.05, H.one[0] - 0.12, H.one[0]), GLASS_T, 0.0, STONE), w.solid(box(a + 0.05, b - 0.05, H.band1[0] + 0.02, H.one[0] - 0.12), THIN, THIN + 0.03, STAIN));
  });
  out.push(coping(w, l, r, H.low, THIN - 0.02, 0.5, 0.08));
  return out;
}
const scroll = (w: Wall, s: number, half: number, y0: number, y1: number, t: number): void => {
  fine.push(w.solid(box(s - half, s + half, y0, y1), t - 0.02, t + 0.035, CARVED));
  const c = (y0 + y1) / 2, r = (y1 - y0) * 0.27;
  for (const k of [-1, 1]) for (const i of range(6)) {
    const q0 = (i * Math.PI) / 3.4, q1 = ((i + 1) * Math.PI) / 3.4, x = s + k * half * 0.45, p = (q: number, d: number): Pt => [x + k * (r + d) * Math.cos(q), c + (r + d) * Math.sin(q)];
    fine.push(w.solid([p(q0, -0.03), p(q0, 0.03), p(q1, 0.03), p(q1, -0.03)], t + 0.03, t + 0.06, STONE));
  }
};
const SLIM = 0.88, SLIM_STEP = 1.4, FOUR = 3 * SLIM_STEP + SLIM;
function four(w: Wall, s: number, foot: number, low: readonly ('window' | 'door' | 'blank')[], o: { dark?: boolean; rows?: readonly number[]; from?: readonly number[] } = {}): RoofPart[] {
  const cols = range(4).map((i) => [s + i * SLIM_STEP, s + i * SLIM_STEP + SLIM] as const), out: RoofPart[] = [];
  cols.forEach(([a, b], i) => {
    const kind = low[i]!, start = o.from?.[i] ?? H.one[0];
    if (i) {
      const p = cols[i - 1]![1], over = start > H.one[0] || (o.from?.[i - 1] ?? 0) > H.one[0];
      out.push(course(w, p, a, over ? H.one[0] : 0, 14.55, THIN + 0.02));
      if (!over) out.push(...bands(w, p, a, THIN + 0.02), base(w, p, a, THIN + 0.02, Math.max(0.15, foot - 0.1)));
      fine.push(w.solid(box(p - 0.02, a + 0.02, 14.32, 14.55), GLASS_T, THIN + 0.07, STONE));
    }
    if (kind === 'window') win(w, a, b, foot, H.band2[0], { cols: 2, thin: o.rows ?? [], milk: !o.dark });
    if (kind === 'blank' && start === H.one[0]) out.push(course(w, a, b, 0, H.band2[0], PANEL_T));
    if (start === H.one[0]) out.push(course(w, a, b, H.band2[1], H.band1[0], PANEL_T), ...bands(w, a, b, PANEL_T));
    if (kind !== 'door' && start === H.one[0]) out.push(base(w, a, b, PANEL_T, foot));
    FLOORS.forEach(({ y, rail, thin }, k) => { win(w, a, b, k ? y[0] : start, y[1], { cols: 2, rail: rail.filter((v) => k > 0 || v > start + 0.1), thin }); if (k || start === H.one[0]) sill(w, a, b, y[0]); });
    out.push(panel(w, a, b, H.one[1], H.two[0]), panel(w, a, b, H.two[1], H.three[0]), course(w, a, b, H.three[1], 14.6, PANEL_T, BRICK, { back: 0.5 }));
    for (const y of [6.72, 10.1, 13.35]) fine.push(w.solid(box((a + b) / 2 - 0.15, (a + b) / 2 + 0.15, y - 0.17, y + 0.17), PANEL_T - 0.02, PANEL_T + 0.03, STONE), w.solid(box((a + b) / 2 - 0.085, (a + b) / 2 + 0.085, y - 0.11, y + 0.11), PANEL_T, PANEL_T + 0.04, y < 13 ? STACK_DARK : CARVED));
    fine.push(w.solid(box(a, b, 14.02, 14.1), PANEL_T, PANEL_T + 0.09, BRICK), ...range(4).map((j) => w.solid(box(a + 0.06 + j * 0.215, a + 0.17 + j * 0.215, 13.86, 14.02), PANEL_T, PANEL_T + 0.09, DARK_BRICK)));
  });
  out.push(course(w, s, s + FOUR, 14.6, 14.72, THIN + 0.02, STONE, { back: 0.5, plain: true }), coping(w, s - 0.1, s + FOUR + 0.1, 14.72, -0.02, 0.6, 0.23));
  return out;
}
const pier = (w: Wall, s0: number, s1: number, top = H.wide as number, o: { which?: readonly (readonly [number, number])[]; t?: number; foot?: number } = {}): RoofPart[] => { const t = o.t ?? 0; return [
  course(w, s0, s1, 0, top, t), ...bands(w, s0, s1, t, o.which), base(w, s0, s1, t, o.foot ?? 0.15),
  course(w, s0, s1, H.low - 0.9, top, t - 0.01, BRICK, { back: 0.7, plain: true }), coping(w, s0 - 0.03, s1 + 0.03, top, t, 0.75, 0.1),
]; };
function cornerPier(u: Wall, s0: number, v: Wall, s1: number, top: number, which?: readonly (readonly [number, number])[]): RoofPart[] {
  for (const [w, a, b] of [[u, s0, u.len], [v, 0, s1]] as const) if (w === WEST || w === SOUTH || w === NORTH) mixed.push({ left: w.at(a, 0), right: w.at(b, 0), y0: 0.2, y1: top - 1 });
  const path = (t: number): LocalXZ[] => [u.at(s0, t), u.at(u.len + t, t), v.at(s1, t)];
  const piece = (y0: number, y1: number, t: number, colour: string, depth: number, brick = false): RoofPart => ({ type: 'wallCourse', path: path(t), y: y0, height: +(y1 - y0).toFixed(3), depth, colour, ...(brick ? { surface: 'brick' as const, mortar: MORTAR } : {}) });
  return [piece(0, top, 0, BRICK, INSET + 0.06, true), ...(which ?? [H.band2, H.band1]).map(([y0, y1]) => piece(y0, y1, 0.027, STONE, 0.1)), piece(0, 0.15, 0.03, CONCRETE, 0.12), piece(top, top + 0.12, 0.05, STONE, 0.75)];
}

const MCCAUL = { four: 25.79, bays: [32.37, 39.0, 45.62, 52.27], pavilion: 58.79 };
const ORDE = { left: 1.53, bays: [8.24, 14.77, 21.29], right: SOUTH.len - 1.53 - FOUR };
const YARD = { pavilion: 1.53, bays: [8.25, 14.88, 21.5, 28.13], four: 34.55 };
const MC_ROWS = [1.3], ORDE_ROWS = [0.8, 1.42], FOOT = 0.55, ORDE_FOOT = 0.14;
const piersBetween = (w: Wall, open: readonly (readonly [number, number])[], edges: readonly (readonly [number, number])[], foot?: number): RoofPart[] =>
  open.slice(1).flatMap(([s], i) => pier(w, open[i]![1] + edges[i]![1], s - edges[i + 1]![0], H.wide, foot === undefined ? {} : { foot }));

const west: RoofPart[] = [
  ...MCCAUL.bays.flatMap((s) => bay(WEST, s, FOOT, { rows: MC_ROWS })),
  ...four(WEST, MCCAUL.pavilion, FOOT, ['window', 'window', 'window', 'window'], { rows: MC_ROWS }),
  ...four(WEST, MCCAUL.four, FOOT, ['blank', 'blank', 'blank', 'window'], { rows: MC_ROWS, from: [H.one[0], 4.05, 4.05, H.one[0]] }),
  ...piersBetween(WEST, [[MCCAUL.four, MCCAUL.four + FOUR], ...MCCAUL.bays.map((s) => [s, s + BAY] as const), [MCCAUL.pavilion, MCCAUL.pavilion + FOUR]], [[0, 0], ...MCCAUL.bays.map(() => [EDGE, EDGE] as const), [0, 0]]),
];
const orde: RoofPart[] = [
  ...four(SOUTH, ORDE.left, ORDE_FOOT, ['door', 'door', 'window', 'window'], { rows: ORDE_ROWS }), ...four(SOUTH, ORDE.right, ORDE_FOOT, ['window', 'window', 'door', 'door'], { rows: ORDE_ROWS }),
  ...ORDE.bays.flatMap((s, i) => bay(SOUTH, s, ORDE_FOOT, { rows: ORDE_ROWS, door: i !== 1 })),
  ...piersBetween(SOUTH, [[ORDE.left, ORDE.left + FOUR], ...ORDE.bays.map((s) => [s, s + BAY] as const), [ORDE.right, ORDE.right + FOUR]], [[0, 0], ...ORDE.bays.map(() => [EDGE, EDGE] as const), [0, 0]], 0.1),
];
const yard: RoofPart[] = [
  ...four(EAST, YARD.pavilion, FOOT, ['window', 'window', 'window', 'window'], { rows: MC_ROWS, dark: true }), ...YARD.bays.flatMap((s) => bay(EAST, s, FOOT, { rows: MC_ROWS, dark: true })),
  ...four(EAST, YARD.four, FOOT, ['window', 'window', 'window', 'window'], { rows: MC_ROWS, dark: true }),
  ...piersBetween(EAST, [[YARD.pavilion, YARD.pavilion + FOUR], ...YARD.bays.map((s) => [s, s + BAY] as const), [YARD.four, YARD.four + FOUR]], [[0, 0], ...YARD.bays.map(() => [EDGE, EDGE] as const), [0, 0]]),
];
const tops: RoofPart[] = [
  ...cornerPier(WEST, MCCAUL.pavilion + FOUR, SOUTH, ORDE.left, 14.8), ...cornerPier(SOUTH, ORDE.right + FOUR, EAST, YARD.pavilion, 14.8),
  ...([[WEST, MCCAUL.pavilion - 1.49, MCCAUL.pavilion], [WEST, MCCAUL.four + FOUR, MCCAUL.four + FOUR + 1.38], [SOUTH, ORDE.left + FOUR, ORDE.left + FOUR + 1.5], [SOUTH, ORDE.right - 1.5, ORDE.right], [EAST, YARD.pavilion + FOUR, YARD.pavilion + FOUR + 1.51], [EAST, YARD.four - 1.39, YARD.four], [EAST, YARD.four + FOUR, YARD.four + FOUR + 1.5]] as const).flatMap(([w, a, b]) => {
    scroll(w, (a + b) / 2, 0.6, 14.05, 14.72, 0);
    return [course(w, a, b, H.wide - 0.2, 14.8, 0.004, BRICK, { back: 0.7 }), coping(w, a - 0.03, b + 0.03, 14.8, 0, 0.75, 0.12)];
  }),
];
for (const [w, s] of [[WEST, MCCAUL.pavilion + FOUR + 0.78], [SOUTH, 0.76], [SOUTH, SOUTH.len - 0.76], [EAST, 0.76]] as const) scroll(w, s, 0.6, 14.05, 14.72, 0);

const RIBBONS = [[7.26, 9.09], [10.65, 12.42]] as const, TALL = [2.47, 5.97] as const, FIELD = -0.14, WIDE = 4.9;
function ribbons(w: Wall, s0: number, s1: number, lights: number, o: { only?: 'low' | 'high' } = {}): RoofPart[] {
  const l = s0 - EDGE, r = s1 + EDGE, out: RoofPart[] = [], rows = o.only === 'low' ? RIBBONS.slice(0, 1) : RIBBONS;
  rows.forEach(([y0, y1]) => {
    win(w, s0, s1, y0, y1, { lights: Array.from({ length: lights }, () => 1), thin: [y0 + 0.62, y0 + 1.24] });
    out.push(course(w, l, s0, y0, y1, FIELD), course(w, s1, r, y0, y1, FIELD));
    fine.push(w.solid(box(l, r, y0 - 0.13, y0), GLASS_T, FIELD + 0.1, STONE));
  });
  if (o.only !== 'low') out.push(course(w, l, r, RIBBONS[0][1], RIBBONS[1][0], FIELD), course(w, l, r, RIBBONS[1][1], H.low, FIELD, BRICK, { back: 0.5 }), coping(w, l, r, H.low, FIELD, 0.5, 0.08));
  return out;
}
const reveal = (w: Wall, s0: number, s1: number, y0: number): RoofPart[] => [[s0 - 0.24, s0 - EDGE], [s1 + EDGE, s1 + 0.24]].map(([a, b]) => course(w, a!, b!, y0, H.low, -0.07, DARK_BRICK));
interface Tall { s0: number; s1: number; sill?: number; louvre?: number; frostTo?: number; blind?: boolean }
function tall(w: Wall, l: number, r: number, list: readonly Tall[], o: { band?: boolean; cols?: number } = {}): RoofPart[] {
  const out: RoofPart[] = [];
  let from = l - EDGE;
  list.forEach((q, i) => {
    out.push(course(w, from, q.s0, 0, RIBBONS[0][0] - 0.13, THIN));
    if (i) fine.push(w.solid(box(from + 0.02, q.s0 - 0.02, 6.86, 7.12), THIN, THIN + 0.07, STAIN));
    from = q.s1;
    const y0 = q.sill ?? TALL[0], top = TALL[1] - (q.louvre ?? 0);
    out.push(course(w, q.s0, q.s1, 0, y0, THIN), panel(w, q.s0, q.s1, TALL[1], RIBBONS[0][0] - 0.13));
    if (q.louvre) {
      out.push(w.solid(box(q.s0, q.s1, top, TALL[1]), GLASS_T, GLASS_T + 0.05, LOUVRE));
      slats.push(box(q.s0, q.s1, top, TALL[1]).map(([s, y]) => w.at3(s, GLASS_T + 0.05, y) as [number, number, number]));
    }
    if (top - y0 > 0.3) {
      const split = q.frostTo;
      if (split) win(w, q.s0, q.s1, y0, split - 0.04, { cols: 3, rail: [(y0 + split) / 2], milk: true });
      win(w, q.s0, q.s1, split ?? y0, top, { cols: o.cols ?? 3, rail: split ? [split + 0.78] : [3.59, 4.35].filter((v) => v > y0 + 0.1), thin: [4.95, 5.45].filter((v) => v < top - 0.2) });
    }
    fine.push(w.solid(box(q.s0 - 0.04, q.s1 + 0.04, y0 - 0.12, y0), GLASS_T, THIN + 0.07, STONE));
  });
  out.push(course(w, from, r + EDGE, 0, RIBBONS[0][0] - 0.13, THIN), base(w, l - EDGE, r + EDGE, THIN, 0.3));
  if (o.band) out.push(...bands(w, l - EDGE, r + EDGE, THIN - 0.01, [H.band2]));
  return out;
}
const slats: [number, number, number][][] = [];
const three = (s: number, w = 1.23, step = 1.835): Tall[] => range(3).map((i) => ({ s0: s + i * step, s1: s + i * step + w }));

const A = 1.8, B = 9.0, C = 16.3;
const hall: RoofPart[] = [
  ...ribbons(WEST, A, A + WIDE, 6), ...tall(WEST, A, A + WIDE, three(A).map((q, i) => (i < 2 ? { ...q, sill: 3.59 } : { ...q, frostTo: 3.59 }))), ...reveal(WEST, A, A + WIDE, 0),
  ...ribbons(WEST, B, B + WIDE, 6), ...tall(WEST, B, B + WIDE, three(B).map((q, i) => ({ ...q, frostTo: 3.59, ...(i ? {} : { louvre: 0.5 }) })), { band: true }), ...reveal(WEST, B, B + WIDE, 0),
  ...ribbons(WEST, C, C + WIDE, 6), ...reveal(WEST, C, C + WIDE, 0),
  course(WEST, C - EDGE, C + WIDE + EDGE, 5.37, RIBBONS[0][0] - 0.13, FIELD), course(WEST, C, C + WIDE, 4.95, 5.37, FIELD + 0.02, STONE, { plain: true }),
  course(WEST, C - EDGE, C, 0, 5.37, FIELD), course(WEST, C + WIDE, C + WIDE + EDGE, 0, 5.37, FIELD),
  ...pier(WEST, A + WIDE + 0.24, B - 0.24), ...pier(WEST, B + WIDE + 0.24, C - 0.24),
  ...cornerPier(NORTH, 33.1, WEST, A - 0.24, H.wide),
];
const NARROW = { s0: 22.27, s1: 23.1, l: C + WIDE + 0.24, r: 23.74 }, SLOTS = [[0.1, 2.88], [3.34, 5.17], [7.28, 9.2], [10.69, 12.5]] as const;
hall.push(course(WEST, NARROW.l, NARROW.s0, 0, H.low, -0.03), course(WEST, NARROW.s1, NARROW.r, 0, H.low, -0.03), coping(WEST, NARROW.l, NARROW.r, H.low, -0.03, 0.5, 0.1), ...bands(WEST, NARROW.s1 + 0.1, NARROW.r, -0.03), course(WEST, NARROW.s0, NARROW.s1, 2.88, 3.34, -0.03, STONE, { plain: true }));
SLOTS.forEach(([y0, y1], i) => {
  win(WEST, NARROW.s0, NARROW.s1, y0, y1, { milk: i === 0, thin: i > 1 ? [y0 + 0.62, y0 + 1.24] : [] });
  if (i > 1) sill(WEST, NARROW.s0, NARROW.s1, y0, -0.06);
  if (i > 0) hall.push(course(WEST, NARROW.s0, NARROW.s1, y1, SLOTS[i + 1]?.[0] ?? H.low, -0.03, BRICK, i === 3 ? { back: 0.5 } : {}));
});
fine.push(WEST.solid(box(NARROW.s0 - 0.17, NARROW.s0, 0, 2.88), -0.05, -0.01, STONE), WEST.solid(box(NARROW.s1, NARROW.s1 + 0.17, 0, 2.88), -0.05, -0.01, STONE));

const N5 = 1.93, N4 = 8.9, N3 = 14.27, N2 = 21.1, N1 = 27.98, BAND_N: readonly (readonly [number, number])[] = [H.band1];
const DOOR_TOP = 3.36;
const north: RoofPart[] = [
  ...ribbons(NORTH, N5, N5 + WIDE + 0.1, 6), ...tall(NORTH, N5, N5 + WIDE + 0.1, range(4).map((i) => ({ s0: N5 + i * 1.37, s1: N5 + i * 1.37 + 0.93, sill: 4.47, louvre: 1.5 }))),
  ...ribbons(NORTH, N4, 12.42, 4), ...tall(NORTH, N4, 12.42, [{ s0: 9.3, s1: 10.5, louvre: 0.8 }, { s0: 11.2, s1: 12.4 }]),
  ...ribbons(NORTH, N3, 19.28, 6, { only: 'low' }), ...tall(NORTH, N3, 19.28, [{ s0: 14.35, s1: 15.5, sill: 3.75, louvre: 0.95 }, { s0: 16.13, s1: 17.38, sill: 2.1 }, { s0: 18.0, s1: 19.23, sill: 3.8 }]),
  course(NORTH, N3 - EDGE, 19.28 + EDGE, RIBBONS[0][1], H.low, FIELD, BRICK, { back: 0.5 }), coping(NORTH, N3 - EDGE, 19.28 + EDGE, H.low, FIELD, 0.5, 0.08),
  ...ribbons(NORTH, N2, N2 + WIDE, 6), ...tall(NORTH, N2, N2 + WIDE, three(N2, 1.2, 1.87).map((q, i) => (i ? q : { ...q, louvre: 0.85 }))),
  ...ribbons(NORTH, N1, N1 + WIDE, 6), course(NORTH, N1 - EDGE, N1 + WIDE + EDGE, 0, RIBBONS[0][0] - 0.13, PANEL_T), base(NORTH, N1 - EDGE, N1 + WIDE + EDGE, PANEL_T, 0.3),
  ...[28.6, 29.85, 31.15].map((s) => course(NORTH, s, s + 0.52, 0, RIBBONS[0][0] - 0.13, THIN, DARK_BRICK)),
  ...pier(NORTH, 7.05, N4 - 0.13, H.wide, { which: BAND_N }), ...pier(NORTH, 12.55, N3 - 0.13, H.wide, { which: [] }), ...pier(NORTH, 19.41, N2 - 0.13, H.wide, { which: [] }), ...pier(NORTH, N2 + WIDE + 0.13, N1 - 0.13, H.wide, { which: BAND_N }),
  ...cornerPier({ ...EAST, len: EAST.len + 9.4, at: (s, t) => EAST.at(s, t) }, EAST.len + 8.02, NORTH, N5 - 0.13, H.wide, BAND_N),
  ...([[12.8, 13.9], [19.7, 20.8]] as const).flatMap(([a, b]): RoofPart[] => [
    { type: 'wallCourse', path: [NORTH.at(a, -0.05), NORTH.at(a, 0.3), NORTH.at(b, 0.3), NORTH.at(b, -0.05)], y: 0, height: 9.62, depth: 0.1, colour: BRICK, surface: 'brick', mortar: MORTAR },
    NORTH.solid(box(a - 0.03, b + 0.03, 9.62, 9.72), -0.05, 0.34, STONE),
  ]),
  NORTH.solid(box(13.9, 19.7, 8.85, 9.68), GLASS_T, 0.5, STONE),
];
const steelDoor = (w: Wall, s0: number, s1: number, top: number, colour: string, t: number, o: { light?: boolean } = {}): RoofPart[] => [
  w.solid(box(s0, s1, 0, top), t - 0.2, t + 0.02, colour),
  ...nearOnly([w.solid(box(s0, s1, 2.3, 2.38), t, t + 0.05, BLACK), w.solid(box(s0, s0 + 0.07, 0, top), t, t + 0.05, BLACK), w.solid(box(s1 - 0.07, s1, 0, top), t, t + 0.05, BLACK), w.solid(box(s0, s1, top - 0.07, top), t, t + 0.05, BLACK),
    w.solid(box(s1 - 0.22, s1 - 0.14, 0.95, 1.1), t, t + 0.09, '#9aa0a2'), ...(o.light ? [w.solid(box(s1 - 0.42, s1 - 0.24, 1.35, 1.95), t, t + 0.035, GLASS)] : [])]),
];
north.push(
  ...steelDoor(NORTH, 7.75, 8.65, 2.95, '#2c3538', 0.02, { light: true }), ...steelDoor(NORTH, 14.4, 15.42, DOOR_TOP, DOOR, THIN + 0.02, { light: true }), ...steelDoor(NORTH, 18.18, 19.15, DOOR_TOP, '#2a2523', THIN + 0.02),
  NORTH.solid(box(17.95, 19.35, DOOR_TOP, DOOR_TOP + 0.22), THIN - 0.1, THIN + 0.1, STONE),
);

const TOWER = { s0: 23.74, s1: 27.0, t: 0.08, back: W + 7.5 }, NICHE = { c: 26.22, half: 0.6, spring: 14.42 };
const TA = { a0: W - TOWER.t, b0: N + TOWER.s0, b1: N + TOWER.s1 };
const loop = (ring: readonly (readonly number[])[], y0: number, y1: number): RoofPart => ({ type: 'wallCourse', path: ring.map(([a, b]) => ab(a!, b!)), y: y0, height: +(y1 - y0).toFixed(3), depth: 0.12, colour: BRICK, surface: 'brick', mortar: MORTAR });
const arch = (r: number, q: number): Pt => [NICHE.c - r * Math.cos(q), NICHE.spring + r * Math.sin(q)];
const CROWN = NICHE.spring + NICHE.half + 0.2;
const tower: RoofPart[] = [
  { type: 'wallCourse', path: [WEST.at(TOWER.s0, -INSET), WEST.at(TOWER.s0, TOWER.t), WEST.at(NICHE.c - NICHE.half, TOWER.t)], y: 0, height: CROWN, depth: 0.12, colour: BRICK, surface: 'brick', mortar: MORTAR },
  course(WEST, NICHE.c + NICHE.half, TOWER.s1, 0, CROWN, TOWER.t),
  loop([[TA.a0, TA.b0], [TA.a0, TA.b1], [TOWER.back, TA.b1], [TOWER.back, TA.b0], [TA.a0, TA.b0]], CROWN, H.tower), loop([[TA.a0 + 0.4, TA.b1], [TOWER.back, TA.b1], [TOWER.back, TA.b0], [TA.a0 + 0.4, TA.b0]], DECK - 0.1, CROWN),
  slab(TA.a0 + 0.06, TA.b0 + 0.06, TOWER.back - 0.06, TA.b1 - 0.06, H.tower - 0.6, H.tower - 0.25, ROOF),
  ...([[TA.a0 - 0.05, TA.b0 - 0.05, TA.a0 + 0.33, TA.b1 + 0.05], [TOWER.back - 0.33, TA.b0 - 0.05, TOWER.back + 0.05, TA.b1 + 0.05], [TA.a0 + 0.33, TA.b0 - 0.05, TOWER.back - 0.33, TA.b0 + 0.33], [TA.a0 + 0.33, TA.b1 - 0.33, TOWER.back - 0.33, TA.b1 + 0.05]] as const).map(([a0, b0, a1, b1]) => slab(a0, b0, a1, b1, H.tower, H.tower + 0.2, CONCRETE)),
  ...bands(WEST, TOWER.s0, NICHE.c - NICHE.half, TOWER.t), base(WEST, TOWER.s0, NICHE.c + NICHE.half + 0.18, TOWER.t),
  ...range(8).map((i) => { const q0 = (Math.PI * i) / 8, q1 = (Math.PI * (i + 1)) / 8; return WEST.solid([arch(NICHE.half, q0), arch(NICHE.half, q1), [arch(NICHE.half, q1)[0], CROWN], [arch(NICHE.half, q0)[0], CROWN]], PANEL_T, TOWER.t, BRICK); }),
  course(WEST, NICHE.c - NICHE.half, NICHE.c + NICHE.half, 14.55, CROWN, PANEL_T, BRICK, { back: 0.3 }),
];
fine.push(
  ...range(9).map((i) => { const q0 = (Math.PI * i) / 9, q1 = (Math.PI * (i + 1)) / 9; return WEST.solid([arch(NICHE.half, q0), arch(NICHE.half, q1), arch(NICHE.half + 0.13, q1), arch(NICHE.half + 0.13, q0)], TOWER.t - 0.02, TOWER.t + 0.02, i % 2 ? DARK_BRICK : BRICK); }),
  WEST.solid(range(12).map((i): Pt => [NICHE.c - 0.03 + 0.42 * Math.cos((i * Math.PI) / 6), 14.42 + 0.42 * Math.sin((i * Math.PI) / 6)]), PANEL_T - 0.02, PANEL_T + 0.15, FRAME),
  WEST.solid(range(12).map((i): Pt => [NICHE.c - 0.03 + 0.35 * Math.cos((i * Math.PI) / 6), 14.42 + 0.35 * Math.sin((i * Math.PI) / 6)]), PANEL_T + 0.1, PANEL_T + 0.16, '#59666d'),
);
const OLD = { l: 27.2, r: 29.55, c: 28.37, half: 0.82, open: 3.0, top: 3.85 };
tower.push(
  WEST.solid(box(OLD.l, OLD.c - OLD.half, 0, OLD.top), GLASS_T, 0.1, STONE), WEST.solid(box(OLD.c + OLD.half, OLD.r, 0, OLD.top), GLASS_T, 0.1, STONE), WEST.solid(box(OLD.c - OLD.half, OLD.c + OLD.half, OLD.open, OLD.top), GLASS_T, 0.1, STONE),
  WEST.solid(box(OLD.l - 0.08, OLD.r + 0.1, OLD.top, OLD.top + 0.14), GLASS_T, 0.34, STONE), WEST.solid(box(OLD.l - 0.12, OLD.r + 0.14, OLD.top + 0.14, OLD.top + 0.2), GLASS_T, 0.4, COPPER),
  WEST.solid(box(OLD.c - OLD.half, OLD.c + OLD.half, 0, OLD.open), GLASS_T, GLASS_T + 0.06, WOOD_DARK),
  WEST.solid(box(OLD.l - 0.1, OLD.r + 0.1, 0, 0.12), GLASS_T, 0.14, CONCRETE),
  course(WEST, MCCAUL.four + SLIM, OLD.l, 0, H.one[0], THIN), course(WEST, OLD.r, MCCAUL.four + 3 * SLIM_STEP, 0, H.one[0], THIN), ...bands(WEST, MCCAUL.four + SLIM + 0.3, OLD.l, THIN), ...bands(WEST, OLD.r, MCCAUL.four + 3 * SLIM_STEP, THIN),
  course(WEST, OLD.l, OLD.r, OLD.top, 4.05, PANEL_T, STONE, { plain: true }),
);
const doorPanes: StripWindow[] = [];
const leaves = (w: Wall, l: number, r: number, foot: number, top: number, transom: number, n: number, t: number): RoofPart[] => {
  const step = (r - l) / n;
  for (const i of range(n)) doorPanes.push({ left: w.at(l + i * step + 0.13, t + 0.02), right: w.at(l + (i + 1) * step - 0.13, t + 0.02), y: foot + 1.05, height: +(top - foot - 1.2).toFixed(2) });
  doorPanes.push({ left: w.at(l + 0.06, t + 0.02), right: w.at(r - 0.06, t + 0.02), y: top + 0.1, height: +(transom - top - 0.16).toFixed(2), lights: range(n * 2).map(() => 1) });
  return [w.solid(box(l, r, foot, transom), t - 0.05, t + 0.02, WOOD), ...nearOnly([
    ...range(n + 1).map((i) => w.solid(box(l + i * step - 0.02, l + i * step + 0.02, foot, top), t, t + 0.06, WOOD_DARK)), w.solid(box(l, r, top - 0.02, top + 0.09), t, t + 0.09, WOOD_DARK),
    ...range(n).flatMap((i) => [w.solid(box(l + (i + 0.5) * step - 0.02, l + (i + 0.5) * step + 0.02, foot + 1.05, top - 0.15), t, t + 0.14, WOOD), w.solid(box(l + i * step + 0.1, l + (i + 1) * step - 0.1, (foot + 1.05 + top - 0.15) / 2 - 0.02, (foot + 1.05 + top - 0.15) / 2 + 0.02), t, t + 0.14, WOOD),
      ...[0.28, 0.72].map((k) => w.solid(box(l + (i + k) * step - 0.13, l + (i + k) * step + 0.13, foot + 0.16, foot + 0.85), t, t + 0.045, WOOD_DARK))]),
  ])];
};
tower.push(...leaves(WEST, OLD.c - OLD.half + 0.08, OLD.c + OLD.half - 0.08, 0.12, 2.3, 2.92, 2, GLASS_T + 0.1));
fine.push(
  ...[-1, 1].map((k) => WEST.solid([[OLD.c + k * OLD.half, OLD.open], [OLD.c + k * (OLD.half - 0.2), OLD.open], [OLD.c + k * OLD.half, OLD.open - 0.3]], GLASS_T + 0.12, 0.09, STONE)),
  ...[OLD.l + 0.16, OLD.r - 0.16].map((s) => WEST.solid(range(8).map((i): Pt => [s + 0.09 * Math.cos((i * Math.PI) / 4), 3.42 + 0.09 * Math.sin((i * Math.PI) / 4)]), 0.09, 0.13, CARVED)),
  ...range(5).map((i) => WEST.solid(box(OLD.l + 0.12 + i * 0.49, OLD.l + 0.24 + i * 0.49, OLD.top - 0.13, OLD.top), 0.09, 0.27, CARVED)),
  ...[26.92, 29.72].map((s) => WEST.solid(box(s, s + 0.26, 2.98, 3.3), THIN, THIN + 0.08, CARVED)),
  ...lettering(WEST.F, OLD.c - INSET - textWidth('255 MCCAUL ST', 0.17) / 2, 3.2, 0.17, '255 MCCAUL ST', '#5d564c', { bold: 0.2, t: INSET + 0.09, deep: 0.06 }),
  ...[26.98, 29.75].map((s) => WEST.solid(box(s, s + 0.14, 3.5, 3.66), 0, 0.2, BLACK)),
);

const GATE = { l: 16.35, r: 21.15, top: 4.95, lid: 3.4, door: 2.85 };
const gate: RoofPart[] = [
  { type: 'stripWindows', colour: STEEL, glass: GLASS, bar: 0.06, deep: 0.12, windows: [
    { left: WEST.at(GATE.l, -0.36), right: WEST.at(GATE.r, -0.36), y: GATE.lid, height: GATE.top - GATE.lid, lights: [0.5, 2.2, 2] },
    { left: WEST.at(GATE.l, -0.36), right: WEST.at(17.0, -0.36), y: 0.05, height: GATE.lid - 0.05 },
    ...range(4).map((i) => ({ left: WEST.at(17.2 + i * 0.95, -0.36), right: WEST.at(17.2 + (i + 1) * 0.95, -0.36), y: 0.04, height: GATE.door - 0.04 })),
  ] },
  WEST.solid(box(17.0, GATE.r, GATE.door, GATE.lid), -0.4, -0.22, STEEL), WEST.solid(box(17.0, 17.2, 0, GATE.door), -0.4, -0.26, STEEL),
  { type: 'crystal', colour: STEEL, corners: [[16.75, -0.3, 3.2], [21.6, -0.3, 3.2], [21.75, 1.05, 3.27], [16.55, 1.05, 3.27], [16.75, -0.3, 3.42], [21.6, -0.3, 3.42], [21.75, 1.05, 3.36], [16.55, 1.05, 3.36]].map(([s, t, y]) => WEST.at3(s!, t!, y!)) },
  ...([[16.85, 16.55, 1.1, 3.38, -0.3], [21.25, 22.15, 0.75, 2.95, 0.02]] as const).map(([s0, s1, out, top, t0]): RoofPart => ({ type: 'crystal', colour: STEEL, corners: [0, top].flatMap((y) => [WEST.at3(s0, t0, y), WEST.at3(s1, out, y), WEST.at3(s1 - 0.12, out, y), WEST.at3(s0 - 0.12, t0, y)]) })),
  ...nearOnly([WEST.solid(box(16.95, 21.4, 3.16, 3.2), -0.25, 0.98, '#b4c8fa'), ...range(4).map((i) => WEST.solid(box(17.2 + i * 0.95 + (i % 2 ? 0.1 : 0.8), 17.24 + i * 0.95 + (i % 2 ? 0.1 : 0.8), 0.35, 2.5), -0.3, -0.18, '#a9aeb1')),
    ...range(4).map((i) => WEST.solid(box(17.26 + i * 0.95, 18.09 + i * 0.95, 1.0, 1.06), -0.33, -0.25, STEEL)), ...[18.1, 20.2].map((s) => WEST.solid(box(s, s + 0.25, 3.1, 3.14), 0.3, 0.55, '#f2efe4')),
    WEST.solid(box(16.2, 16.7, 0, 0.5), 0.35, 0.95, CONCRETE)]),
];

const entries: RoofPart[] = [ORDE.bays[0]!, ORDE.bays[2]!].flatMap((s) => {
  const c = s + STEP + COL / 2, w = SOUTH, l = c - 0.98, r = c + 0.98;
  fine.push(
    ...[-1, 1].flatMap((k) => { const m = c + k * 0.78; return [
      w.solid(box(m - 0.17, m + 0.17, 2.95, 3.32), 0.02, 0.08, CARVED), ...range(2).map((j) => w.solid(box(m - 0.12 + j * 0.15, m - 0.03 + j * 0.15, 3.05, 3.22), 0.07, 0.1, STONE)),
      loft(circle(w.at(m, 0.0), 0.13, 8), 3.5, circle(w.at(m, 0.0), 0.21, 8), 3.78, STONE), loft(circle(w.at(m, 0.0), 0.21, 8), 3.78, circle(w.at(m, 0.0), 0.1, 8), 3.95, CARVED),
      w.solid(box(m - 0.15, m + 0.15, 0.25, 0.75), 0.02, 0.055, STONE)]; }),
    w.solid(box(c - 0.45, c + 0.45, 2.95, 3.2), 0.02, 0.06, STAIN), w.solid(box(c - 0.09, c + 0.09, 3.0, 3.25), 0.02, 0.25, BLACK),
  );
  return [
    w.solid(box(l, c - 0.58, 0, 3.5), THIN - 0.2, 0.04, STONE), w.solid(box(c + 0.58, r, 0, 3.5), THIN - 0.2, 0.04, STONE), w.solid(box(c - 0.58, c + 0.58, 2.5, 3.38), THIN - 0.2, 0.04, STONE), w.solid(box(c - 0.62, c + 0.62, 3.38, 3.5), GLASS_T, 0.12, COPPER),
    ...leaves(w, c - 0.56, c + 0.56, 0.06, 2.1, 2.48, 1, -0.36), w.solid(box(c - 0.58, c + 0.58, 0, 0.06), GLASS_T, 0.02, CONCRETE),
  ];
});
const plainDoors: RoofPart[] = [ORDE.left, ORDE.left + SLIM_STEP, ORDE.right + 2 * SLIM_STEP, ORDE.right + 3 * SLIM_STEP].flatMap((s): RoofPart[] => {
  fine.push(SOUTH.solid(box(s + 0.32, s + 0.56, 2.58, 2.76), PANEL_T, PANEL_T + 0.2, BLACK), SOUTH.solid(box(s + 0.14, s + SLIM - 0.14, 1.03, 1.1), GLASS_T + 0.03, GLASS_T + 0.17, '#8b9193'), SOUTH.solid(box(s + 0.06, s + SLIM - 0.06, 0.04, 0.24), GLASS_T + 0.03, GLASS_T + 0.15, DOOR));
  return [{ type: 'stripWindows', colour: DOOR, glass: MILK, bar: 0.13, deep: 0.13, windows: [{ left: SOUTH.at(s, GLASS_T), right: SOUTH.at(s + SLIM, GLASS_T), y: 0.04, height: H.band2[0] - 0.04 }] }];
});
fine.push(
  SOUTH.solid(box(ORDE.bays[1]! + STEP + 0.02, ORDE.bays[1]! + STEP + COL - 0.02, 2.47, 2.86), THIN, THIN + 0.03, BLACK),
  SOUTH.solid(box(SOUTH.len - 1.25, SOUTH.len - 0.1, 2.3, 2.95), 0, 0.06, PANEL), SOUTH.solid(box(SOUTH.len - 1.15, SOUTH.len - 0.55, 2.78, 2.84), 0.05, 0.075, WHITE), SOUTH.solid(box(SOUTH.len - 1.15, SOUTH.len - 0.45, 2.38, 2.45), 0.05, 0.075, WHITE),
);

const PAIRS = [[42.6, 47.2], [49.8, 54.4]] as const;
const back: RoofPart[] = [
  ...pier(EAST, YARD.four + FOUR, 42.6 - EDGE), ...pier(EAST, 47.2 + EDGE, 49.8 - EDGE), ...pier(EAST, 54.4 + EDGE, EAST.len),
  ...PAIRS.flatMap(([l, r]) => {
    const out: RoofPart[] = [], cols = [[l, l + 1.9], [r - 1.9, r]] as const;
    for (const [y0, y1] of [[2.47, 5.97], ...RIBBONS] as const) for (const [a, b] of cols) { win(EAST, a, b, y0, y1, { lights: [1, 1], thin: [y0 + 0.62, y0 + 1.24] }); fine.push(EAST.solid(box(a - 0.05, b + 0.05, y0 - 0.12, y0), GLASS_T, FIELD + 0.08, STONE)); }
    for (const [y0, y1] of [[0, 2.47], [5.97, RIBBONS[0][0]], [RIBBONS[0][1], RIBBONS[1][0]], [RIBBONS[1][1], H.low]] as const) out.push(course(EAST, l - EDGE, r + EDGE, y0, y1, FIELD, BRICK, y1 === H.low ? { back: 0.5 } : {}));
    for (const [y0, y1] of [[2.47, 5.97], ...RIBBONS] as const) for (const [a, b] of [[l - EDGE, l], [l + 1.9, r - 1.9], [r, r + EDGE]] as const) out.push(course(EAST, a, b, y0, y1, FIELD));
    return [...out, coping(EAST, l - EDGE, r + EDGE, H.low, FIELD, 0.5, 0.08)];
  }),
  EAST.solid(box(14.05, 14.17, 0.05, 13.6), -0.02, 0.12, '#8c8f8d'), ...nearOnly([EAST.solid(box(13.98, 14.24, 13.55, 13.85), -0.02, 0.2, '#8c8f8d')]),
];
const UP = GRID.wall([BLOCK.e, BLOCK.n], [E, BLOCK.n], [18, -26]), LANE = GRID.wall([E, BLOCK.s], [BLOCK.e, BLOCK.s], [18, -26]);
const stair: RoofPart[] = [
  ...[0, 1].flatMap((i): RoofPart[] => { const s = UP.length - 2.0, y = [5.35, 8.55][i]!; return [F2(UP, s, y, 0.86, 1.8), ...nearOnly([UP.solid(box(s - 0.5, s + 0.5, y - 0.12, y), -0.05, 0.1, STONE)])]; }),
  F2(LANE, LANE.length / 2, 7.2, 1.7, 4.4, [0.83, 1.66, 2.5, 3.33]), F2(LANE, 1.2, 3.4, 0.8, 1.1), LANE.solid(box(1.7, 2.7, 0, 2.2), -0.05, 0.05, '#3a3f42'), LANE.solid(box(0.9, 3.4, 6.6, 6.75), -0.05, 0.3, STONE),
  UP.solid(box(0, UP.length - 2.3, 2.03 + 0.75, 3.18), -0.05, 0.09, CONCRETE), ...capping([[BLOCK.w + 0.3, BLOCK.n], [BLOCK.e, BLOCK.n], [BLOCK.e, BLOCK.s], [BLOCK.w + 0.3, BLOCK.s]], BLOCK.top),
];
function F2(F: Face, s: number, y: number, w: number, h: number, bars: readonly number[] = []): RoofPart {
  for (const v of bars) fine.push(F.solid(box(s - w / 2, s + w / 2, y + v - 0.03, y + v + 0.03), 0.02, 0.12, FRAME));
  if (bars.length) fine.push(F.solid(box(s - 0.03, s + 0.03, y, y + h), 0.02, 0.12, FRAME));
  return { type: 'stripWindows', colour: FRAME, glass: GLASS, bar: 0.07, deep: 0.1, out: 0.05, windows: [{ left: F.at(s - w / 2, 0), right: F.at(s + w / 2, 0), y, height: h }] };
}
function capping(pts: readonly AB[], y: number): RoofPart[] {
  return pts.slice(1).map((q, i) => { const p = pts[i]!, long = Math.hypot(q[0] - p[0], q[1] - p[1]), da = (q[0] - p[0]) / long, db = (q[1] - p[1]) / long; return plate([[p[0] + db * 0.06, p[1] - da * 0.06], [q[0] + db * 0.06, q[1] - da * 0.06], [q[0] - db * 0.3, q[1] + da * 0.3], [p[0] - db * 0.3, p[1] + da * 0.3]], y - 0.02, y + 0.2, STONE); });
}
const rail = (points: readonly (readonly [a: number, b: number, y: number])[], h = 0.95): RoofPart[] => points.slice(1).map((q, i) => {
  const p = points[i]!, long = Math.hypot(q[0] - p[0], q[1] - p[1]), da = -(q[1] - p[1]) / long, db = (q[0] - p[0]) / long;
  return { type: 'crystal', colour: BLACK, corners: [p, q].flatMap(([a, b, y]) => ([[-0.025, 0], [0.025, 0], [0.025, 0.05], [-0.025, 0.05]] as const).map(([d, e]) => c3(a + d * da, b + d * db, y + h + e))) };
});
const { a0: L0, a1: L1 } = STOOP, FOOT_B = TREADS.at(-1)!.front, stoopDoor = [16.95, 18.4] as const;
const stoop: RoofPart[] = [
  slab(L0, STOOP.front, L1, STOOP.back + 0.08, 0, STOOP.top, CONCRETE), ...TREADS.map(({ top, front }) => slab(L0, front, L1, STOOP.front + 0.15, 0, top, CONCRETE)),
  plate([[16.45, -32.05], [20.0, -32.05], [20.0, STOOP.back + 0.05], [16.45, STOOP.back + 0.05]], 3.55, 3.7, '#33383b'),
  ...([[16.7, -31.9], [19.75, -31.9], [19.75, -30.3]] as const).map(([a, b]) => slab(a - 0.05, b - 0.05, a + 0.05, b + 0.05, 0, 3.55, BLACK)),
  ...rail([[19.3, -30.4, STOOP.top], [19.3, STOOP.front, STOOP.top], [19.3, FOOT_B, 0.16]]), ...rail([[L0 + 0.06, STOOP.front, STOOP.top], [L0 + 0.06, FOOT_B, 0.16]]),
  ...nearOnly([slab(16.55, -31.95, 19.9, STOOP.back - 0.02, 3.5, 3.55, '#c6d3e4'), ...([[19.3, STOOP.front, 0], [19.3, FOOT_B, 0], [L0 + 0.06, FOOT_B, 0]] as const).map(([a, b]) => slab(a - 0.02, b - 0.02, a + 0.02, b + 0.02, 0, b === FOOT_B ? 1.13 : 1.76, BLACK))]),
];
{
  const s0 = BLOCK.e - stoopDoor[1], s1 = BLOCK.e - stoopDoor[0];
  stoop.push(UP.solid(box(s0, s1, STOOP.top, 3.1), -0.1, 0.05, '#2e3336'), ...nearOnly([UP.solid(box((s0 + s1) / 2 - 0.02, (s0 + s1) / 2 + 0.02, STOOP.top, 3.0), 0.04, 0.08, BLACK), UP.solid(box(s0, s1, 2.85, 2.9), 0.04, 0.09, BLACK), ...[-0.42, 0.14].map((d) => UP.solid(box((s0 + s1) / 2 + d, (s0 + s1) / 2 + d + 0.28, 1.9, 2.7), 0.04, 0.07, GLASS))]));
}

const TB = (TERRACE.b0 + TERRACE.b1) / 2, SPAN = TERRACE.a1 - TERRACE.a0, RAIL_FOOT = TERRACE.top;
const ground: RoofPart[] = [
  slab(TERRACE.a0 - 0.05, TERRACE.b0 - 0.05, TERRACE.a1 + 0.05, TERRACE.b1 + 0.05, 0, TERRACE.top, CONCRETE),
  ...[0.12, 1.0].map((h) => slab(TERRACE.a0, TB - 0.03, TERRACE.a1, TB + 0.03, RAIL_FOOT + h, RAIL_FOOT + h + 0.06, BLACK)),
  ...range(17).map((i) => slab(TERRACE.a0 + (i * SPAN) / 16 - 0.035, TB - 0.035, TERRACE.a0 + (i * SPAN) / 16 + 0.035, TB + 0.035, RAIL_FOOT - 0.05, RAIL_FOOT + 1.12, BLACK)),
  { type: 'scoreLines', faces: ([[TB + 0.004, 1], [TB - 0.004, -1]] as const).map(([b, k]) => (k > 0 ? rect(TERRACE.a0, b, TERRACE.a1, b).slice(0, 2) : rect(TERRACE.a0, b, TERRACE.a1, b).slice(0, 2).reverse()).flatMap(([a, bb], i, all) => (i ? [c3(a!, bb!, RAIL_FOOT + 0.15), c3(a!, bb!, RAIL_FOOT + 1.02), c3(all[0]![0], bb!, RAIL_FOOT + 1.02)] : [c3(a!, bb!, RAIL_FOOT + 0.15)]))), dir: 'ribs', pitch: 0.13, width: 0.024, colour: BLACK, out: 0.004 },
  slab(-14.2, TERRACE.b1 + 0.03, 9.5, TERRACE.b1 + 0.95, 0, 0.2, IVY),
  ...([[4.6, 14.7, 1.75, MULCH], [38.75, 51.6, 1.45, GRASS], [57.9, 64.9, 1.45, GRASS]] as const).flatMap(([s0, s1, out, colour]) => [
    plate([[W - out, N + s0], [W - 0.02, N + s0], [W - 0.02, N + s1], [W - out, N + s1]], 0, 0.13, colour),
    plate([[W - out - 0.13, N + s0 - 0.13], [W - out, N + s0 - 0.13], [W - out, N + s1 + 0.13], [W - out - 0.13, N + s1 + 0.13]], 0, 0.16, CONCRETE),
    ...[s0 - 0.13, s1].map((s) => plate([[W - out, N + s], [W - 0.05, N + s], [W - 0.05, N + s + 0.13], [W - out, N + s + 0.13]], 0, 0.16, CONCRETE)),
  ]),
  WEST.solid(box(12.42, 12.54, 0, 1.95), 1.12, 1.24, STEEL), WEST.solid(box(14.02, 14.14, 0, 1.95), 1.12, 1.24, STEEL), WEST.solid(box(12.56, 14.0, 0.42, 2.0), 1.14, 1.22, SIGN),
  { type: 'crystal', colour: UNIT(), corners: box(10.5, 10.95, 1.15, 1.55).flatMap(([s, y]) => [WEST.at3(s, 0.35, y), WEST.at3(s, 0.6, y)]) },
];
function UNIT(): string { return '#a9aca9'; }
const WF = WEST.F;
fine.push(
  ...lettering(WF, 12.7 - INSET, 1.66, 0.2, '255', WHITE, { bold: 0.22, t: INSET + 1.2, deep: 0.05 }), ...lettering(WF, 12.7 - INSET, 1.16, 0.135, 'EXAM CENTRE', WHITE, { bold: 0.22, t: INSET + 1.2, deep: 0.05 }),
  WEST.solid(box(13.3, 13.9, 1.7, 1.78), 1.2, 1.235, WHITE), WEST.solid(box(12.7, 13.05, 1.5, 1.55), 1.2, 1.235, WHITE), WEST.solid(box(12.7, 12.88, 0.55, 0.73), 1.2, 1.235, WHITE), WEST.solid(box(12.98, 13.25, 0.62, 0.66), 1.2, 1.235, WHITE),
  ...([[8.1, 10.4, 0.52, 0.62], [8.1, 10.4, 0.98, 1.06], [8.1, 8.19, 0.13, 1.45], [8.8, 8.89, 0.13, 1.06], [9.5, 9.59, 0.13, 1.3], [10.31, 10.4, 0.13, 1.06]] as const).map(([a, b, c, d]) => WEST.solid(box(a, b, c, d), 0.35, 0.44, UNIT())),
  WEST.solid(range(8).map((i): Pt => [9.15 + 0.2 * Math.cos((i * Math.PI) / 4), 1.2 + 0.2 * Math.sin((i * Math.PI) / 4)]), 0.3, 0.5, UNIT()), WEST.solid(box(10.6, 11.4, 1.7, 1.95), THIN, THIN + 0.03, '#b5282c'),
  WEST.solid(box(46.76, 47.36, 0.85, 2.1), THIN, 0.2, WHITE), WEST.solid(box(46.83, 47.29, 0.95, 2.0), 0.19, 0.215, '#bfc2bf'),
  ...[1.2, 2.1].map((y) => WEST.solid(box(2.25, 3.95, y, y + 0.05), THIN, THIN + 0.05, BLACK)), WEST.solid(box(3.08, 3.12, 0, 3.3), THIN, THIN + 0.05, BLACK),
);
ground.push(WEST.solid(box(2.2, 4.0, 0, 3.32), THIN - 0.1, THIN + 0.02, BLUE_DOOR));

const crate = (a0: number, b0: number, a1: number, b1: number, y1: number, colour: string, y0 = DECK - 0.05): RoofPart => slab(a0, b0, a1, b1, y0, y1, colour);
const brickBox = (a0: number, b0: number, a1: number, b1: number, y1: number, lid: string): RoofPart[] => [loop([[a0, b0], [a0, b1], [a1, b1], [a1, b0], [a0, b0]], DECK - 0.1, y1), slab(a0 + 0.05, b0 + 0.05, a1 - 0.05, b1 - 0.05, y1 - 0.35, y1 - 0.12, lid), ...capping([[a1, b0], [a1, b1], [a0, b1], [a0, b0], [a1, b0]], y1 - 0.08)];
const handler = (a0: number, b0: number, a1: number, b1: number, y1: number): RoofPart[] => {
  const m = (b0 + b1) / 2, ends = [[a0, b0], [a1, b0], [a1, b1], [a0, b1]] as const;
  return [{ type: 'crystal', colour: METAL, corners: [...ends.flatMap(([a, b]) => [c3(a, b, DECK - 0.1), c3(a, b, y1 - 0.35)]), c3(a0, m, y1), c3(a1, m, y1)] },
    { type: 'scoreLines', faces: [[c3(a0, m, y1), c3(a0, b1, y1 - 0.35), c3(a1, b1, y1 - 0.35), c3(a1, m, y1)], [c3(a1, m, y1), c3(a1, b0, y1 - 0.35), c3(a0, b0, y1 - 0.35), c3(a0, m, y1)], [c3(a0, b1, DECK), c3(a1, b1, DECK), c3(a1, b1, y1 - 0.35), c3(a0, b1, y1 - 0.35)]], dir: 'ribs', pitch: 0.6, width: 0.05, colour: '#a5abad', out: 0.02 }];
};
const fan = (a: number, b: number, y: number, r: number): RoofPart => loft(circle(ab(a, b), r, 8), y - 0.02, circle(ab(a, b), r, 8), y + 0.06, '#2c3032');
const SOLAR: readonly (readonly [a0: number, a1: number, b: number])[] = [
  [-16.2, -10.3, 3.8], [-7.1, -3.0, 3.7], [-10.6, -5.5, 6.2], [11.1, 13.9, 7.1], [6.5, 9.4, 9.7], [10.7, 13.7, 9.8], [-3.7, 1.3, 10], [-16.1, -13.2, 6.8], [-11.6, -7.7, 9.1], [3.8, 7.7, 12.7], [10.5, 13.3, 13.7], [-16.2, -13.3, 9.4],
  [-11.6, -7.7, 11.6], [-4, 1, 12.7], [2.6, 8.4, 15.1], [10.4, 13.3, 16.3], [-15.3, -13.3, 12.1], [-10.8, -5.7, 14.8], [-4.6, 1.6, 15.4], [5.4, 9.4, 17.6], [10.6, 13.5, 20.2], [-16.2, -13.2, 14.9], [-12.1, -4.9, 17.6], [-4.4, 1.6, 18.3],
  [3.9, 7.6, 20.6], [10.5, 13.5, 22.9], [-15.2, -13.3, 17.5], [-10.8, -5.5, 20.1], [-0.6, 1.5, 20.5], [-2.9, 9.2, 23.3], [-16.2, -13.3, 20.1], [3.1, 9.1, 25.8], [9.4, 12.3, 25.5], [-11.7, -7.5, 22.7], [-3.5, 1.6, 25.7], [-16.6, -12.4, 22.9],
  [9.6, 13.8, 29], [-9.7, -7.7, 25.3], [5.5, 7.6, 28.4], [-15.3, -11.3, 25.8], [-0.9, 1.2, 28.4], [2.4, 4.4, 29.2], [-10.7, -5.6, 27.8], [-3.8, -1.8, 29.2], [-16.8, -12.7, 28.8], [-5.2, 12.1, 32], [-15.1, -5.9, 31.6],
];
const VENTS: readonly AB[] = [[-4.6, 6.3], [-12.2, 6.3], [-12.4, 13.3], [-5, 13.5], [2.2, 13.6], [9.2, 13.35], [9.9, 20], [-4.7, 20.2], [2.3, 20.3], [-12.4, 20.2], [-11, 26.8], [-5, 26.9], [13.9, 31.3], [9.9, 6.6], [-1.9, 8.3]];
const roof: RoofPart[] = [
  ...SOLAR.map(([a0, a1, b]): RoofPart => ({ type: 'solarPanels', from: ab(a0, Math.min(b, 32.4)), to: ab(a1, Math.min(b, 32.4)), facing: 's', depth: 1.62, low: 0.22, high: 0.62, y: DECK, colour: '#22344f', frame: '#9ca2a6' })),
  { type: 'scoreLines', faces: SOLAR.map(([a0, a1, b]) => { const f = Math.min(b, 32.4); return [c3(a0, f, DECK + 0.22), c3(a1, f, DECK + 0.22), c3(a1, f - 1.62, DECK + 0.62), c3(a0, f - 1.62, DECK + 0.62)]; }), dir: 'ribs', pitch: 0.99, width: 0.05, colour: '#b9c0c6', out: 0.02 },
  ...brickBox(-4.7, -8.3, 2.2, -0.1, 18, ROOF), ...brickBox(2.2, -7.9, 9.05, -0.3, 16.3, ROOF),
  loop([[-0.4, 1.0], [-0.4, 6.7], [8.6, 6.7], [8.6, 1.0], [-0.4, 1.0]], DECK - 0.1, 15.5),
  { type: 'crystal', colour: RUST, corners: [c3(-0.7, 0.7, 15.45), c3(8.9, 0.7, 15.45), c3(8.9, 7, 15.45), c3(-0.7, 7, 15.45), c3(-0.7, 0.7, 15.6), c3(8.9, 0.7, 15.6), c3(8.9, 7, 15.6), c3(-0.7, 7, 15.6), c3(2.6, 3.85, 16.35), c3(5.6, 3.85, 16.35)] },
  ...handler(4.1, -24.3, 14.5, -17.1, 16.7), ...handler(3.9, -14.8, 14.3, -9.0, 17.0),
  crate(-4.1, -21.8, 1.5, -17.2, 18.2, PLANT), crate(-3.7, -21.4, 1.1, -17.6, 18.35, '#6f7a70', 18), crate(-4.6, -15.1, 2.0, -11.2, 16.4, '#b9beb9', DECK + 0.5), crate(-4.3, -14.8, 1.7, -11.5, DECK + 0.55, '#596063'), ...nearOnly(range(12).map((i) => fan(-3.9 + (i % 6) * 1.04, i < 6 ? -14.1 : -12.2, 16.4, 0.42))),
  crate(-8.9, -22.3, -7.2, -18.8, 15.2, METAL), crate(12.4, -1.5, 14.5, 0.2, 14.5, METAL), crate(-16.4, -29.2, -15.1, -26.6, 14.3, METAL), crate(17.0, -27.9, 19.3, -26.4, 14.2, METAL, BLOCK.top - 0.05), ...nearOnly([fan(-15.75, -28.5, 14.3, 0.45), fan(-15.75, -27.3, 14.3, 0.45), fan(17.6, -27.15, 14.2, 0.45), fan(18.7, -27.15, 14.2, 0.45)]),
  crate(-12.1, -28.5, 14.9, -27.3, 14.6, DUCT, DECK + 0.3), crate(14.4, -27.3, 15.4, -9.0, 14.6, DUCT, DECK + 0.3), crate(-12.1, -27.3, -11.1, -16.0, 14.6, DUCT, DECK + 0.3), crate(-11.1, -17.0, -8.0, -16.0, 14.6, DUCT, DECK + 0.3), crate(-8.7, -16.0, -6.9, -6.7, 14.5, DUCT), crate(7.0, -9.0, 8.6, -4.3, 16.9, DUCT, 16.2), crate(2.2, -10.4, 3.9, -8.9, 16.0, DUCT),
  crate(-11.4, -30.4, 12.9, -29.4, 14.1, '#c2c3bf', DECK + 0.2),
  { type: 'wallCourse', path: [ab(-14.4, -5.4), ab(-13.9, 0.45), ab(-0.7, 1.15)], y: DECK - 0.1, height: 0.95, depth: 0.45, colour: '#8c8579' },
  ...([[-9.7, -5.1, -7.8, -2.2], [-6.7, 8.3, -5, 11.4], [-6.8, 21.9, -5.05, 25.2], [2.95, 17.1, 4.1, 18.7]] as const).flatMap(([a0, b0, a1, b1]) => [crate(a0 - 0.15, b0 - 0.15, a1 + 0.15, b1 + 0.15, DECK + 0.45, '#b7b5ad'), crate(a0, b0, a1, b1, DECK + 0.52, '#2a3134')]),
  ...nearOnly(VENTS.map(([a, b]) => loft(circle(ab(a, b), 0.22, 6), DECK - 0.02, circle(ab(a, b), 0.3, 6), DECK + 0.55, '#bfc0bb'))),
];

const ring = (r: number): LocalXZ[] => circle(ab(STACK.a, STACK.b), r, 16), r0 = 1.72, r1 = 1.04;
const stackR = (y: number): number => r0 + ((r1 - r0) * (y - STACK.top)) / (STACK.tip - STACK.top);
const chimney: RoofPart[] = [
  loft(ring(stackR(STACK.top)), STACK.top - 0.1, ring(stackR(STACK.tip - 1.1)), STACK.tip - 1.1, STACK_BRICK),
  loft(ring(r1 + 0.1), STACK.tip - 1.15, ring(r1 + 0.07), STACK.tip, '#938274'), loft(ring(r1 - 0.28), STACK.tip - 0.1, ring(r1 - 0.28), STACK.tip + 0.03, BLACK),
  ...capping([[STACK.a - STACK.half, STACK.b - STACK.half], [STACK.a + STACK.half, STACK.b - STACK.half], [STACK.a + STACK.half, STACK.b + STACK.half], [STACK.a - STACK.half, STACK.b + STACK.half], [STACK.a - STACK.half, STACK.b - STACK.half]], STACK.top - 0.05),
  ...nearOnly([18.5, 23.5, 28.5, 33.5].map((y) => loft(ring(stackR(y) + 0.03), y, ring(stackR(y) + 0.03), y + 0.09, STACK_DARK))),
];

const lineSets: RoofPart[] = [
  ...[...new Set(lintels.map(([y]) => key(y)))].map((y): RoofPart => ({ type: 'scoreLines', faces: lintels.filter(([v]) => key(v) === y).map(([v, w, a, b]) => box(a, b, v, v + 0.29).map(([s, q]) => w.at3(s, PANEL_T, q))), dir: 'courses', pitch: 99, start: y + 0.145, width: 0.27, colour: DARK_BRICK, out: 0.006 })),
  { type: 'scoreLines', faces: soldiers, dir: 'ribs', pitch: 0.115, width: 0.03, colour: DARK_BRICK, out: 0.012 },
  ...[...shadows].map(([y, faces]): RoofPart => ({ type: 'scoreLines', faces, dir: 'courses', pitch: 99, start: y, width: 0.05, colour: '#6b5e48', out: 0.014 })),
  { type: 'scoreLines', faces: slats, dir: 'courses', pitch: 0.12, width: 0.05, colour: LOUVRE_BAR, out: 0.02 },
  ...([[WEST, 32.2, 57.3], [SOUTH, 8.1, SOUTH.len - 8.1], [EAST, 8.1, 33.2]] as const).map(([w, a, b]): RoofPart => ({ type: 'scoreLines', faces: [box(a, b, H.string - 0.2, H.string + 0.2).map(([s, y]) => w.at3(s, 0, y))], dir: 'courses', pitch: 99, start: H.string, width: 0.05, colour: '#6b5e48', out: 0.012 })),
];

export default {
  osm: 'w23436928',
  name: 'Exam Centre',
  style: 'blank',
  surface: 'brick',
  wall: BRICK, mortar: MORTAR, roof: ROOF, trim: STONE, glass: GLASS,
  wallColours: [{ parts: [ab(STACK.a, STACK.b)], colour: '#8c7660' }],
  doors: [
    { wall: WEST.at(19.1, GLASS_T), width: 1.6, height: 2.1, shape: 'rect' }, { wall: WEST.at(OLD.c, GLASS_T), width: 1.1, height: 2, shape: 'rect' },
    { wall: SOUTH.at(ORDE.bays[0]! + STEP + COL / 2, GLASS_T), width: 0.8, height: 1.9, shape: 'rect' }, { wall: SOUTH.at(ORDE.bays[2]! + STEP + COL / 2, GLASS_T), width: 0.8, height: 1.9, shape: 'rect' },
  ],
  roofParts: [
    ...west, ...orde, ...yard, ...tops, ...hall, ...north, ...tower, ...gate, ...entries, ...plainDoors, ...back, ...stair, ...stoop, ...ground, ...roof, ...chimney, ...windowParts(),
    { type: 'stripWindows', colour: WOOD, glass: '#5b6668', bar: 0.04, deep: 0.05, out: 0.03, windows: doorPanes },
    { type: 'brickRuns', faces: mixed, share: 0.1, longest: 1, every: 1, out: 0.01, colours: ['#80745d', '#9b8e74', '#867962', '#786b55'], seed: 5 },
    ...lineSets, ...nearOnly(fine),
  ],
} satisfies BuildingProfile;
