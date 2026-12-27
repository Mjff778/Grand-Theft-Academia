import type { CrystalPoint } from '../appearance/parts/crystal.ts';
import type { StripWindow } from '../appearance/parts/strip-windows.ts';
import type { BuildingProfile, RoofPart } from '../appearance/profile.ts';
import { lettering, textWidth } from './kit/lettering.ts';
import { nearOnly } from './kit/near-only.ts';
import { grounds } from './kit/northrop-frye-hall-grounds.ts';
import { at, BASE, CORNER, EAST_DOOR, EAST_WINDOW, gridWall, LEDGE, LOBBY, local, LOW, MAIN, NICHE, NORTH_EAST, NORTH_WEST, PORCH, PORCH_TOP, SERVICE, SILLS, SOFFIT, SOUTH_WINDOWS, STAIR, TALL, TOP, WEST_DOOR, WEST_WINDOW, type UV } from './kit/northrop-frye-hall-plan.ts';
import { face, type Face } from './kit/stonework.ts';


const STONE = '#b7b0a3', GREY = '#aca69b', DUN = '#afa799', PALE = '#beb7aa', SEAM = '#cbc5b9', GAP = '#8b8478';
const CONCRETE = '#a8a496', WEATHERED = '#98968d', EDGE = '#c6c6c1', PEBBLES = ['#8b877a', '#c1bcae', '#94836d'];
const PANEL = '#937b57', GROOVE = '#5f4b32', FRAME = '#3a332b';
const PANES = ['#40565a', '#364a4f', '#4d6468', '#7f9694'], DOOR_GLASS = '#4a5552', SHADE = '#3a4342';
const PLASTER = '#cdc8bc', PAVING = '#a7a39a', DARK = '#2a2926', JOINT = '#4f4c44', STEEL = '#b9bbba', YELLOW = '#c8b440', ROOF = '#75716a', DOME = '#dde2e3';

type Span = readonly [number, number];
const range = (n: number): number[] => Array.from({ length: n }, (_, i) => i);
const chance = (i: number, k = 1): number => { const x = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453; return x - Math.floor(x); };
const box = (u0: number, v0: number, u1: number, v1: number, y0: number, y1: number, colour: string): RoofPart =>
  ({ type: 'block', outline: [at(u0, v0), at(u1, v0), at(u1, v1), at(u0, v1)], y: y0, height: y1 - y0, colour });
const lay = (F: Face, [s0, s1]: Span, [t0, t1]: Span, y0: number, y1: number, colour: string): RoofPart => F.slab(s0, s1, t0, t1, y0, y1 - y0, colour);
const quad = (F: Face, s0: number, s1: number, y0: number, y1: number, t = 0): CrystalPoint[] => [F.at3(s0, t, y0), F.at3(s1, t, y0), F.at3(s1, t, y1), F.at3(s0, t, y1)];

function wall(l: UV, r: UV): Face {
  const n = Math.hypot(r[0] - l[0], r[1] - l[1]), du = (r[0] - l[0]) / n, dv = (r[1] - l[1]) / n;
  return gridWall(l, r, [(l[0] + r[0]) / 2 + dv, (l[1] + r[1]) / 2 - du]);
}
const { w: W, e: E, n: N, s: S } = MAIN;
const SOUTH = wall([W, S], [E, S]), EAST = wall([E, S], [E, N]), NE = wall([E, N], [STAIR.e, N]), NW = wall([STAIR.w, N], [W, N]);
const WEST = wall([W, N], [W, CORNER.n]), FRONT = wall([STAIR.e, STAIR.n], [STAIR.w, STAIR.n]);
const onSouth = ([a, b]: Span): Span => [a - W, b - W], onNE = ([a, b]: Span): Span => [E - b, E - a], onNW = ([a, b]: Span): Span => [STAIR.w - b, STAIR.w - a];
const onEast = ([a, b]: Span): Span => [S - b, S - a], onWest = ([a, b]: Span): Span => [a - N, b - N];

interface Zone { s0: number; s1: number; y0: number; y1: number; rows: number }
function slabs(F: Face, zones: Zone[], seed: number): RoofPart[] {
  const parts: RoofPart[] = [], tones = new Map<string, CrystalPoint[][]>();
  const n = 2 * Math.max(1, Math.round(F.length / 1.02)), p = F.length / n, wide = p - 0.03;
  for (const { s0, s1, y0, y1, rows } of zones) {
    const h = (y1 - y0) / rows, first = Math.ceil(s0 / p - 0.05), last = Math.floor(s1 / p + 0.05);
    for (const [k, colour, width] of [[0, GAP, 0.02], [1, SEAM, 0.018]] as const) {
      const faces = range(Math.max(0, last - first + 1)).map((i) => first + i).filter((i) => i % 2 === k && i * p > s0 + 0.15 && i * p < s1 - 0.15).map((i) => quad(F, i * p - 0.012, i * p + 0.012, y0, y1));
      if (faces.length) parts.push({ type: 'scoreLines', faces, dir: 'ribs', pitch: 99, width, out: 0.05, colour });
    }
    const beds = range(rows + 1).filter((r) => r > 0 && r < rows).map((r) => quad(F, s0 + 0.02, s1 - 0.02, y0 + r * h - 0.012, y0 + r * h + 0.012));
    if (beds.length) parts.push({ type: 'scoreLines', faces: beds, dir: 'courses', pitch: 0.024, start: y0 + h - 0.0001 - Math.floor((y0 + h) / 0.024) * 0.024, width: 0.014, out: 0.045, colour: SEAM });
    for (const r of range(rows)) for (let i = first; i < last; i++) {
      const q = chance(i + r * 57 + Math.round(y0 * 10), seed), tone = q < 0.17 ? GREY : q < 0.33 ? DUN : q < 0.46 ? PALE : '';
      if (tone) tones.set(tone, [...(tones.get(tone) ?? []), quad(F, i * p + 0.01, (i + 1) * p - 0.01, y0 + r * h + 0.01, y0 + (r + 1) * h - 0.01)]);
    }
  }
  for (const [colour, faces] of tones) parts.push({ type: 'scoreLines', faces, dir: 'ribs', pitch: 99, width: wide, out: 0.035, colour });
  return parts;
}
function stone(F: Face, foot: number, windows: readonly (Span | null)[], seed: number): RoofPart[] {
  const zones: Zone[] = [], full = (y0: number, y1: number, rows: number): void => { zones.push({ s0: 0, s1: F.length, y0, y1, rows }); };
  full(foot, SILLS[0], Math.max(1, Math.round((SILLS[0] - foot) / 1.09)));
  SILLS.forEach((y, i) => {
    const span = windows[i], head = y + TALL;
    if (!span) full(y, head, 2);
    else for (const [s0, s1] of [[0, span[0] - 0.03], [span[1] + 0.03, F.length]] as const) if (s1 - s0 > 0.3) zones.push({ s0, s1, y0: y, y1: head, rows: 2 });
    if (i < 2) full(head, SILLS[i + 1]!, 2);
  });
  return slabs(F, zones, seed);
}

const grooves: CrystalPoint[][] = [];
function panel(F: Face, s: Span, y0: number, y1: number, t = 0.05): RoofPart { grooves.push(quad(F, s[0] + 0.02, s[1] - 0.02, y0, y1, t)); return lay(F, s, [-0.06, t], y0, y1, PANEL); }
const pane = (F: Face, [s0, s1]: Span, y0: number, y1: number, t: number, lights?: number[], glass?: string): StripWindow =>
  ({ left: F.at(s0, t), right: F.at(s1, t), y: y0, height: y1 - y0, ...(lights ? { lights } : {}), ...(glass ? { glass } : {}) });
function band(F: Face, spans: readonly Span[], y0: number, y1: number, windows: StripWindow[], seed: number, lights?: number[]): RoofPart[] {
  const all = [...spans].sort((a, b) => a[0] - b[0]), first = all[0]![0], last = all[all.length - 1]![1];
  all.forEach(([a, b], i) => windows.push(pane(F, [a, b], y0, y1, 0.02, lights ?? (b - a > 1.5 ? [1, 1] : [1]), PANES[Math.floor(chance(i, seed) * PANES.length)])));
  return [
    ...all.slice(1).map(([a], i) => panel(F, [all[i]![1], a], y0, y1)),
    ...nearOnly([lay(F, [first - 0.03, last + 0.03], [-0.02, 0.12], y0 - 0.05, y0 + 0.02, PANEL), lay(F, [first - 0.03, last + 0.03], [-0.02, 0.1], y1 - 0.02, y1 + 0.04, FRAME)]),
  ];
}
function upperFloors(): RoofPart[] {
  const parts: RoofPart[] = [], windows: StripWindow[] = [];
  const rows: [Face, readonly Span[], number][] = [[SOUTH, SOUTH_WINDOWS.map(onSouth), 1], [NE, NORTH_EAST.map(onNE), 2], [NW, NORTH_WEST.map(onNW), 3]];
  SILLS.forEach((y, i) => {
    for (const [F, spans, seed] of rows) parts.push(...band(F, spans, y, y + TALL, windows, seed * 7 + i));
    parts.push(...band(EAST, [onEast(EAST_WINDOW)], y, y + TALL, windows, 31 + i, [0.73, 2, 1.04, 2, 0.73]));
    if (i > 0) parts.push(...band(WEST, [onWest(WEST_WINDOW)], y, y + TALL, windows, 41 + i, [1.32, 1.31, 1.34, 0.78]));
  });
  parts.push({ type: 'stripWindows', windows, bar: 0.06, deep: 0.09, out: 0.04, colour: FRAME });
  const ends = (spans: readonly Span[]): Span => [Math.min(...spans.map((s) => s[0])), Math.max(...spans.map((s) => s[1]))], three = (s: Span): Span[] => [s, s, s];
  parts.push(...stone(SOUTH, SOFFIT, three(ends(rows[0]![1])), 1), ...stone(NE, 0.46, three(ends(rows[1]![1])), 2), ...stone(NW, 0.46, three(ends(rows[2]![1])), 3),
    ...stone(EAST, SOFFIT, three(onEast(EAST_WINDOW)), 4), ...stone(WEST, SOFFIT, [null, onWest(WEST_WINDOW), onWest(WEST_WINDOW)], 5));
  const blank = (l: UV, r: UV, foot: number, seed: number): RoofPart[] => { const F = wall(l, r); return slabs(F, [{ s0: 0, s1: F.length, y0: foot, y1: LEDGE - 0.08, rows: Math.round((LEDGE - foot) / 0.95) }], seed); };
  parts.push(...blank([STAIR.e, STAIR.n], [STAIR.w, STAIR.n], PORCH_TOP, 6), ...blank([STAIR.e, N], [STAIR.e, STAIR.n], PORCH_TOP, 7), ...blank([STAIR.w, STAIR.n], [STAIR.w, N], PORCH_TOP, 8),
    ...blank([CORNER.w, CORNER.n], [CORNER.w, CORNER.s], SOFFIT, 9), ...blank([CORNER.w, CORNER.s], [W, CORNER.s], SOFFIT, 10), ...blank([W, CORNER.n], [CORNER.w, CORNER.n], SOFFIT, 11), ...blank([W, CORNER.s], [W, S], SOFFIT, 12));
  return parts;
}

const CORNERS: readonly UV[] = [[E, N], [STAIR.e, N], [STAIR.e, STAIR.n], [STAIR.w, STAIR.n], [STAIR.w, N], [W, N], [W, CORNER.n], [CORNER.w, CORNER.n], [CORNER.w, CORNER.s], [W, CORNER.s], [W, S], [E, S]];
function parapet(): RoofPart[] {
  const parts: RoofPart[] = [], pebbled: { left: readonly [number, number]; right: readonly [number, number]; y0: number; y1: number }[] = [], n = CORNERS.length;
  CORNERS.forEach((l, i) => {
    const r = CORNERS[(i + 1) % n]!, p = CORNERS[(i + n - 1) % n]!, q = CORNERS[(i + 2) % n]!, F = wall(l, r);
    const turn = (a: UV, b: UV, c: UV): boolean => (b[0] - a[0]) * (c[1] - b[1]) - (b[1] - a[1]) * (c[0] - b[0]) < 0;
    const s0 = turn(p, l, r) ? 0.1 : -0.1, s1 = turn(l, r, q) ? F.length - 0.1 : F.length + 0.1;
    parts.push(lay(F, [s0, s1], [-0.42, -0.1], LEDGE - 0.05, TOP - 0.05, WEATHERED), lay(F, [s0 - 0.03, s1 + 0.03], [-0.45, -0.07], TOP - 0.05, TOP, EDGE));
    parts.push(...nearOnly([lay(F, [turn(p, l, r) ? -0.05 : 0.05, F.length + (turn(l, r, q) ? 0.05 : -0.05)], [-0.12, 0.055], LEDGE - 0.07, LEDGE + 0.015, GAP)]));
    pebbled.push({ left: F.at(s0, -0.1), right: F.at(s1, -0.1), y0: LEDGE + 0.05, y1: TOP - 0.06 });
  });
  parts.push({ type: 'flecks', faces: pebbled, density: 5, size: 0.07, colours: PEBBLES });
  return parts;
}

const pebbled: { left: readonly [number, number]; right: readonly [number, number]; y0: number; y1: number }[] = [];
function concrete(F: Face, [s0, s1]: Span, y0: number, y1: number, t = 0.07): RoofPart[] {
  const parts: RoofPart[] = [], cut = 1.27;
  for (const [a, b] of (y0 < cut - 0.1 && y1 > cut + 0.1 ? [[y0, cut - 0.02], [cut + 0.02, y1]] : [[y0, y1]]) as Span[]) {
    parts.push({ type: 'wallCourse', path: [F.at(s0, t), F.at(s1, t)], y: a, height: b - a, depth: t + 0.05, surface: 'stucco', colour: CONCRETE });
    pebbled.push({ left: F.at(s0, t), right: F.at(s1, t), y0: a + 0.02, y1: b - 0.02 });
  }
  if (y0 < cut - 0.1 && y1 > cut + 0.1) parts.push(...nearOnly([lay(F, [s0, s1], [-0.04, t - 0.012], cut - 0.03, cut + 0.03, JOINT)]));
  return parts;
}
function entrance(F: Face, [s0, s1]: Span, y0: number, y1: number, t: number, lights: number[], doors: number[], glass = DOOR_GLASS): RoofPart[] {
  const sum = lights.reduce((a, b) => a + b, 0), x = (i: number): number => s0 + ((s1 - s0) * lights.slice(0, i).reduce((a, b) => a + b, 0)) / sum, fine: RoofPart[] = [];
  doors.forEach((i, k) => {
    const a = x(i), b = x(i + 1), pull = k % 2 ? a + 0.1 : b - 0.14;
    fine.push(lay(F, [a, b], [t, t + 0.115], y0, y0 + 0.24, FRAME), lay(F, [a, b], [t, t + 0.115], y0 + 0.93, y0 + 1, FRAME), lay(F, [a, b], [t, t + 0.115], y1 - 0.14, y1, FRAME), lay(F, [pull, pull + 0.04], [t + 0.1, t + 0.2], y0 + 0.88, y0 + 1.22, STEEL));
  });
  return [{ type: 'stripWindows', windows: [pane(F, [s0, s1], y0, y1, t, lights, glass)], bar: 0.09, deep: 0.1, out: 0.03, colour: FRAME }, ...nearOnly(fine)];
}

function porch(): RoofPart[] {
  const { w, e, n } = STAIR, { deep, side, pier, step } = PORCH, back = n + deep, ribs = -11.3, parts: RoofPart[] = [], windows: StripWindow[] = [];
  const doors = wall([e - pier, back], [w + pier, back]), F = FRONT;
  parts.push(box(w + pier - 0.05, n - 0.1, e - pier + 0.05, back + 0.1, 0, step, PAVING), box(w + 0.08, n + 0.02, w + pier, back, 0, step - 0.02, PAVING), box(e - pier, n + 0.02, e - 0.08, back, 0, step - 0.02, PAVING));
  parts.push(...nearOnly([box(w + pier - 0.03, n - 0.115, e - pier + 0.03, n + 0.02, step - 0.12, step + 0.006, YELLOW)]));
  for (const [u0, u1] of [[w + 0.06, w + pier], [e - pier, e - 0.06]] as const) {
    parts.push(box(u0, n + 0.06, u1, back + 0.02, step - 0.02, PORCH_TOP, PANEL));
    for (const [l, r] of [[[u1, n + 0.06], [u0, n + 0.06]], [[u0, n + 0.06], [u0, back]], [[u1, back], [u1, n + 0.06]]] as const) { const G = face(at(...l), at(...r), at((u0 + u1) / 2, n + 0.5)); grooves.push(quad(G, 0.02, G.length - 0.02, step, PORCH_TOP - 0.04, 0.002)); }
  }
  const west = wall([w + side, back], [w + side, N]), east = wall([e - side, N], [e - side, back]), run = ribs - back, len = N - back;
  for (const [G, solid, open] of [[west, [0, run], [run, len]], [east, [len - run, len], [0, len - run]]] as const) {
    parts.push(panel(G, solid, 0, PORCH_TOP, 0.13), lay(G, open, [-0.05, 0.04], 0, 0.3, CONCRETE)); windows.push(pane(G, open, 0.3, PORCH_TOP, 0.02, [1, 1], DOOR_GLASS));
  }
  parts.push({ type: 'stripWindows', windows, bar: 0.08, deep: 0.08, out: 0.03, colour: FRAME });
  parts.push(...entrance(doors, [0, doors.length], step, 2.93, 0.07, [0.95, 1, 1, 1, 1, 0.95], [1, 2, 3, 4]));
  parts.push(...nearOnly([lay(doors, [0, doors.length], [0.02, 0.19], 2.58, 2.93, DARK), ...lettering(doors, doors.length / 2 - textWidth('NORTHROP FRYE HALL', 0.15) / 2, 2.67, 0.15, 'NORTHROP FRYE HALL', '#cfd0cc', { bold: 0.18, t: 0.17, deep: 0.05 }),
    ...lettering(F, F.length / 2 - textWidth('NORTHROP FRYE HALL', 0.17) / 2, PORCH_TOP + 0.42, 0.17, 'NORTHROP FRYE HALL', '#5f5c54', { bold: 0.17, t: 0.03, deep: 0.07 })]));
  parts.push(box(w + 0.1, n + 0.05, e - 0.1, back + 0.05, PORCH_TOP - 0.04, PORCH_TOP + 0.02, PLASTER));
  parts.push(...nearOnly(range(3).map((i) => { const u = w + pier + 0.9 + i * 1.8; return box(u - 0.1, n + 0.4, u + 0.1, n + 0.6, PORCH_TOP - 0.06, PORCH_TOP, '#efe9d6'); })));
  return parts;
}

function southBase(): RoofPart[] {
  const F = wall([W, BASE.s], [BASE.e, BASE.s]), parts: RoofPart[] = [], windows: StripWindow[] = [], sill = 1.3, door = onSouth([5.95, 9.9]), head = SOFFIT - 0.04;
  const spans: Span[] = SOUTH_WINDOWS.map(onSouth).map(([a, b]): Span => (b > door[0] && a < door[0] ? [a, door[0] - 0.05] : a < door[1] && b > door[1] ? [door[1] + 0.05, b] : [a, b]));
  parts.push(...concrete(F, [0, door[0]], 0, sill - 0.02), ...concrete(F, [door[1], F.length], 0, sill - 0.02));
  for (const s of [[0, spans[0]![0]], [spans[11]![1], F.length]] as const) parts.push(...concrete(F, s, sill - 0.02, SOFFIT, 0.05));
  for (const half of [spans.filter((s) => s[1] < door[0]), spans.filter((s) => s[0] > door[1])]) parts.push(...band(F, half, sill, head, windows, 51));
  parts.push({ type: 'stripWindows', windows, bar: 0.06, deep: 0.09, out: 0.04, glass: SHADE, colour: FRAME });
  parts.push(...entrance(F, door, 0.04, head, 0.02, [1.35, 1, 1, 0.8], [1, 2], SHADE));
  parts.push(box(W + 0.06, BASE.s - 0.05, E - 0.06, S - 0.06, SOFFIT - 0.04, SOFFIT + 0.02, PLASTER));
  parts.push(...nearOnly(range(12).flatMap((i) => { const u = SOUTH_WINDOWS[i]![0] - 0.27; return [box(u - 0.02, BASE.s, u + 0.02, S - 0.06, SOFFIT - 0.048, SOFFIT, DARK), ...(i % 2 ? [box(u + 1.4, 11.62, u + 1.56, 11.78, SOFFIT - 0.055, SOFFIT, '#efe9d6')] : [])]; })));
  return parts;
}

function eastBase(): RoofPart[] {
  const parts: RoofPart[] = [], v = (y: number): number => BASE.s - y, F = wall([BASE.e, BASE.s], [BASE.e, N + 0.6]), wide = EAST_DOOR.w / 2, breast = 1.27;
  const own: Span = [v(EAST_DOOR.v) - wide, v(EAST_DOOR.v) + wide];
  parts.push(...concrete(F, [-0.05, own[0]], 0, SOFFIT), ...concrete(F, [own[1], v(LOBBY.s)], 0, SOFFIT), ...concrete(F, own, EAST_DOOR.h, SOFFIT), ...entrance(F, own, 0.03, EAST_DOOR.h, 0.02, [0.7, 1, 1, 0.7], [1, 2]));
  parts.push(...concrete(F, [v(NICHE.n), F.length], 0, SOFFIT), ...concrete(F, [v(LOBBY.n), v(NICHE.n)], 0, breast - 0.02));
  parts.push(box(NICHE.back, NICHE.n, BASE.e + 0.05, NICHE.s, 0, breast - 0.02, CONCRETE), box(NICHE.back - 0.05, NICHE.n, NICHE.back + 0.06, NICHE.s, breast - 0.02, SOFFIT, CONCRETE), box(NICHE.back, NICHE.n - 0.05, BASE.e, NICHE.n + 0.06, breast - 0.02, SOFFIT, CONCRETE));
  const windows: StripWindow[] = [], lobby = wall([LOBBY.back, LOBBY.n], [BASE.e, LOBBY.n]), end = wall([BASE.e, NICHE.s], [NICHE.back, NICHE.s]), south = wall([BASE.e, LOBBY.s], [LOBBY.back, LOBBY.s]), rear = wall([LOBBY.back, LOBBY.s], [LOBBY.back, LOBBY.n]);
  windows.push(pane(F, [v(LOBBY.n), v(NICHE.s)], breast, SOFFIT - 0.03, 0.02, [1, 1], SHADE), pane(lobby, [0, lobby.length], breast, SOFFIT - 0.03, 0.02, [1, 1], SHADE), pane(end, [0, end.length], breast, SOFFIT - 0.03, 0.02, [1], SHADE));
  parts.push({ type: 'stripWindows', windows, bar: 0.06, deep: 0.08, out: 0.03, colour: FRAME });
  parts.push(...concrete(lobby, [0, lobby.length], 0, breast - 0.02), ...concrete(south, [0, south.length], 0, SOFFIT));
  parts.push(...entrance(rear, [0.06, rear.length], 0.12, SOFFIT - 0.03, 0.03, [0.55, 0.92, 0.92], [1, 2]), box(LOBBY.back - 0.05, LOBBY.n, BASE.e + 0.08, LOBBY.s, 0, 0.12, PAVING));
  parts.push(box(LOBBY.back, LOBBY.n, E - 0.05, LOBBY.s, SOFFIT - 0.04, SOFFIT + 0.02, PLASTER), box(NICHE.back, NICHE.n, E - 0.05, NICHE.s, SOFFIT - 0.04, SOFFIT + 0.02, PLASTER));
  parts.push(...nearOnly([lay(EAST, [S - 4.95, S - 4.75], [0, 0.16], SOFFIT + 0.28, SOFFIT + 0.46, DARK), lay(F, [v(1.85), v(1.4)], [0.05, 0.08], 0.55, 1.15, '#d8d6d0'), lay(F, [v(1.73), v(1.52)], [0.06, 0.09], 0.78, 0.99, '#b23a34')]));
  return parts;
}

function westBase(): RoofPart[] {
  const F = wall([LOW.w, N], [LOW.w, CORNER.s]), v = (y: number): number => y - N, open: Span = [v(SERVICE.n), v(CORNER.n)], half = WEST_DOOR.w / 2, own: Span = [v(WEST_DOOR.v) - half, v(WEST_DOOR.v) + half], parts: RoofPart[] = [];
  parts.push(...concrete(F, [-0.05, open[0]], 0, SOFFIT), ...concrete(F, open, SERVICE.clear, SOFFIT), ...concrete(F, [open[1], own[0]], 0, SOFFIT), ...concrete(F, own, WEST_DOOR.h, SOFFIT), ...concrete(F, [own[1], F.length + 0.05], 0, SOFFIT));
  parts.push(...concrete(wall([W, N], [LOW.w, N]), [0.05, 3.5], 0, SOFFIT), ...concrete(wall([CORNER.w, CORNER.s], [W, CORNER.s]), [0, 3.5], 0, SOFFIT), ...concrete(wall([W, CORNER.s], [W, S]), [0, 0.7], 0, SOFFIT));
  parts.push(...entrance(F, own, 0.03, WEST_DOOR.h, 0.02, [1, 1], [0, 1]), ...nearOnly([lay(F, [own[0] - 0.05, own[1] + 0.05], [0, 0.1], WEST_DOOR.h, WEST_DOOR.h + 0.07, FRAME)]));
  const back = wall([SERVICE.back, SERVICE.n], [SERVICE.back, CORNER.n]);
  parts.push(lay(back, [0, back.length], [-0.05, 0.05], 0, SERVICE.clear, '#827e72'), lay(back, [0.3, 1.95], [0.02, 0.09], 0.02, 2.04, DARK), box(LOW.w, SERVICE.n - 0.05, SERVICE.back, SERVICE.n + 0.05, 0, SERVICE.clear, CONCRETE), box(LOW.w, CORNER.n - 0.05, SERVICE.back, CORNER.n + 0.03, 0, SERVICE.clear, CONCRETE));
  parts.push(...nearOnly([lay(back, [1.11, 1.14], [0.05, 0.11], 0.05, 2.02, '#4a4844'), lay(back, [0.98, 1.02], [0.08, 0.15], 0.9, 1.15, STEEL), lay(back, [1.23, 1.27], [0.08, 0.15], 0.9, 1.15, STEEL), lay(F, [open[0] + 1, open[0] + 1.3], [0.05, 0.25], SERVICE.clear + 0.1, SERVICE.clear + 0.24, DARK)]));
  const r = LOW.rim, y = LOW.top - 0.05;
  for (const b of [[LOW.w - 0.09, N - 0.09, LOW.w + 0.28, CORNER.n], [LOW.w - 0.09, N - 0.09, W, N + 0.28]] as [number, number, number, number][]) parts.push(box(...b, y, r - 0.06, CONCRETE), box(b[0] - 0.03, b[1] - 0.03, b[2] + 0.02, b[3], r - 0.06, r, EDGE));
  parts.push(box(LOW.w + 0.28, N + 0.28, W, CORNER.n, y, LOW.top + 0.05, '#5f5a42'));
  parts.push(...nearOnly(range(15).map((i): RoofPart => { const u = LOW.w + 0.9 + chance(i, 2) * 1.9, q = N + 0.9 + i * 0.88, h = 0.25 + chance(i, 3) * 0.4; return { type: 'crystal', colour: ['#55612f', '#6d6a3e', '#48552b'][i % 3]!, corners: range(6).flatMap((k): CrystalPoint[] => { const a = (k / 6) * Math.PI * 2, p = at(u + Math.cos(a) * 0.45, q + Math.sin(a) * 0.45), o = at(u + Math.cos(a) * 0.2, q + Math.sin(a) * 0.2); return [[p[0], LOW.top + 0.04, p[1]], [o[0], LOW.top + 0.04 + h, o[1]]]; }) }; })));
  return parts;
}
const plinths = (): RoofPart[] => [NE, NW].flatMap((F) => [lay(F, [0, F.length], [-0.05, 0.05], 0, 0.4, '#8a877d'), ...nearOnly([lay(F, [0, F.length], [-0.02, 0.06], 0.4, 0.46, DARK)])]);

function roof(): RoofPart[] {
  const y = LEDGE - 0.02, parts: RoofPart[] = [], fine: RoofPart[] = [];
  const rim = (u0: number, v0: number, u1: number, v1: number, h: number, t: number): RoofPart[] => [box(u0, v0, u1, v0 + t, y, y + h, EDGE), box(u0, v1 - t, u1, v1, y, y + h, EDGE), box(u0, v0, u0 + t, v1, y, y + h, EDGE), box(u1 - t, v0, u1, v1, y, y + h, EDGE)];
  parts.push(...rim(-4.8, -2.85, 1.6, 0.75, 1.25, 0.38), box(-4.4, -2.45, 1.2, 0.35, y, y + 0.06, '#3c3a36'), box(-3.2, -1.7, 0.7, -0.3, y, y + 0.95, '#7c868a'));
  fine.push(box(-3.05, -1.55, -1.35, -0.45, y + 0.95, y + 1, '#3b4a52'), box(-1.15, -1.55, 0.55, -0.45, y + 0.95, y + 1, '#3b4a52'));
  for (const u of [5.7, 8]) for (const v of [-1.95, 0.42, 2.79]) parts.push({ type: 'crystal', colour: DOME, corners: [[0, 0, 0], [1.5, 0, 0], [1.5, 1.55, 0], [0, 1.55, 0], [0.4, 0.4, 0.55], [1.1, 0.4, 0.55], [1.1, 1.15, 0.55], [0.4, 1.15, 0.55]].map(([a, b, h]): CrystalPoint => { const p = at(u + a!, v + b!); return [p[0], y + h!, p[1]]; }) });
  parts.push(...rim(6.4, -10.3, 8.8, -9, 0.45, 0.2), box(6.6, -10.1, 8.6, -9.2, y, y + 0.35, '#8fa3ab'));
  parts.push(box(12.2, -0.8, 14.75, 2.25, y, y + 0.85, '#a7a49b'), ...rim(12.15, -0.85, 14.8, 2.3, 0.95, 0.22));
  for (const [u, v] of [[-12.9, -1.5], [-12.9, 3.7], [14.4, 3.4], [14.2, -2.4]] as const) fine.push(box(u - 0.2, v - 0.2, u + 0.2, v + 0.2, y, y + 0.14, DARK));
  fine.push(box(3.2, -0.6, 3.3, 0.9, y, y + 0.4, DARK));
  return [...parts, ...nearOnly(fine)];
}

const parts = [...upperFloors(), ...parapet(), ...porch(), ...southBase(), ...eastBase(), ...westBase(), ...plinths(), ...roof(), ...grounds()];
export default {
  osm: 'w8117208',
  name: 'Northrop Frye Hall',
  style: 'blank', wall: STONE, roof: ROOF, trim: FRAME, glass: PANES[0],
  surface: 'stucco',
  doors: [
    { wall: local([(STAIR.w + STAIR.e) / 2, STAIR.n + PORCH.deep]), width: 3, height: 2.4, shape: 'rect' },
    { wall: local([CORNER.w, WEST_DOOR.v]), width: 1.8, height: 2, shape: 'rect' },
    { wall: local([BASE.e, EAST_DOOR.v]), width: 1.8, height: 2, shape: 'rect' },
    { wall: local([LOBBY.back, (LOBBY.s + LOBBY.n) / 2 - 0.2]), width: 1.4, height: 2, shape: 'rect' },
    { wall: local([SERVICE.back, 3.2]), width: 1.2, height: 1.9, shape: 'rect' },
    { wall: local([7.9, BASE.s]), width: 1.6, height: 2, shape: 'rect' },
  ],
  roofParts: [
    ...parts,
    { type: 'scoreLines', faces: grooves, dir: 'ribs', pitch: 0.105, width: 0.032, out: 0.012, colour: GROOVE },
    { type: 'flecks', faces: pebbled, density: 14, size: 0.05, colours: PEBBLES },
  ],
} satisfies BuildingProfile;
