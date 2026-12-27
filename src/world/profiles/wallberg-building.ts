import type { CrystalPoint } from '../appearance/parts/crystal.ts';
import type { BuildingProfile, LocalXZ, RoofPart } from '../appearance/profile.ts';
import { collegeStreetGate } from './kit/college-street-gate.ts';
import { lettering, textWidth } from './kit/lettering.ts';
import { nearOnly } from './kit/near-only.ts';
import { circle, face, loft, squareWindow, type Face } from './kit/stonework.ts';
import {
  ab, ATTIC, ATTIC_AT, CHEEK, E, EAST_PAV, EAST_STAIR, ENTRY, FRONT_FLIGHT, HALL, HUT, LINK, MID, MID_STAIR, N, NE, PAV_TOP, PORCH, RED, RIDGE, ROOF_STAIR, ROOM, S, SHAFT, SIDE_DOOR, SIDE_FLIGHT,
  SPINE, TOP, treadTop, W, wall, WEST_PAV, WING, WING_STAIR, YARD_FLIGHT, type AB, type Flight,
} from './kit/wallberg-plan.ts';


const BRICK = '#7f5a48', MORTAR = '#9a8474', RED_BRICK = '#93513f', YARD_BRICK = '#896555', ORANGE = '#9c5b45';
const STONE = '#b2a58d', PALE = '#beb19a', SHADE = '#988c77', BASE = '#aaa08f', CONCRETE = '#b5aa97', STEP = '#aaa69d', CHEEKS = '#a5a097';
const FRAME = '#2a2423', IRON = '#26282a', SILVER = '#9b9c99', TAN = '#a08f78', GREEN = '#4f665c', DOOR_GLASS = '#414c51';
const GLASSES = ['#5d6d75', '#687982', '#4d5a61', '#8d9793'] as const;
const COPPER = '#8fb9a6', BUFF = '#948668', CAP = '#bdb8aa';
const METAL = '#adafad', RIB = '#858887', MULLION = '#dfe3e3', RIBBON = '#5a6f78';
const ROOF = '#a4a5a1', CREAM = '#cfc7b8', TAR = '#7c7165', TILE = '#a98f74', WHITE = '#cdcfcc', DUCT = '#b5bbbf', STEEL = '#8f969a', DARK = '#3b3f42', CLAD = '#8a4238';

type Pt = readonly [s: number, y: number];
const range = (n: number): number[] => Array.from({ length: n }, (_, i) => i);
const chance = (i: number, j: number): number => { const v = Math.sin(i * 127.1 + j * 311.7) * 43758.5453; return v - Math.floor(v); };
const box = (s0: number, s1: number, y0: number, y1: number): Pt[] => [[s0, y0], [s1, y0], [s1, y1], [s0, y1]];
const bar = (F: Face, s0: number, s1: number, y0: number, y1: number, out: number, colour: string, from = -0.08): RoofPart => F.solid(box(s0, s1, y0, y1), from, out, colour);
const slab = (a0: number, b0: number, a1: number, b1: number, y0: number, y1: number, colour: string): RoofPart =>
  ({ type: 'block', outline: [ab(a0, b0), ab(a1, b0), ab(a1, b1), ab(a0, b1)], y: y0, height: y1 - y0, colour });
const at3 = (a: number, b: number, y: number): CrystalPoint => { const [x, z] = ab(a, b); return [x, y, z]; };
const hull = (colour: string, points: readonly (readonly [a: number, b: number, y: number])[]): RoofPart => ({ type: 'crystal', colour, corners: points.map((p) => at3(...p)) });
type Rect = readonly [s0: number, s1: number, y0: number, y1: number];
const lines = (F: Face, rects: readonly Rect[], t: number, dir: 'courses' | 'ribs', pitch: number, width: number, colour: string, start = 0): RoofPart =>
  ({ type: 'scoreLines', faces: rects.map(([s0, s1, y0, y1]) => [F.at3(s0, t, y0), F.at3(s1, t, y0), F.at3(s1, t, y1), F.at3(s0, t, y1)]), dir, pitch, width, colour, start, out: 0.012 });
const pipe = (p: CrystalPoint, q: CrystalPoint, r: number, colour: string, n = 8): RoofPart => {
  const d = [q[0] - p[0], q[1] - p[1], q[2] - p[2]] as const, l = Math.hypot(...d), [x, y, z] = [d[0] / l, d[1] / l, d[2] / l];
  const h = Math.hypot(x, z), u = h > 0.01 ? [z / h, 0, -x / h] as const : [1, 0, 0] as const, v = [y * u[2] - z * u[1], z * u[0] - x * u[2], x * u[1] - y * u[0]] as const;
  return { type: 'crystal', colour, corners: [p, q].flatMap((c) => range(n).map((i): CrystalPoint => { const t = (2 * Math.PI * (i + 0.5)) / n, k = r * Math.cos(t), m = r * Math.sin(t); return [c[0] + k * u[0] + m * v[0], c[1] + k * u[1] + m * v[1], c[2] + k * u[2] + m * v[2]]; })) };
};
const run = (points: readonly CrystalPoint[], r: number, colour: string, n = 8): RoofPart[] => points.slice(1).map((q, i) => pipe(points[i]!, q, r, colour, n));

const FRONT_W = wall([W, S], [WEST_PAV.a0, S], [0, 0]), FRONT_M = wall([WEST_PAV.a1, S], [EAST_PAV.a0, S], [0, 0]), FRONT_E = wall([EAST_PAV.a1, S], [E, S], [0, 0]), WEST_END = wall([W, WING.b], [W, S], [0, 0]), EAST_END = wall([E, S], [E, NE], [0, 0]);
const onWest = (b: number): number => b - WING.b, onEast = (b: number): number => S - b;

interface Row { y: number; h: number }
const FLOORS: readonly Row[] = [{ y: 2.8, h: 3.05 }, { y: 7.3, h: 2.5 }, { y: 11.3, h: 2.3 }];
interface WindowStyle { cols?: number; out?: number; rails?: readonly number[]; mullion?: number; frame?: string }
function windows(F: Face, at: readonly number[], w: number, { y, h }: Row, o: WindowStyle = {}): RoofPart[] {
  const { cols = 2, out = 0.12, rails = [0.2, 0.58], mullion = 0.17, frame = FRAME } = o;
  if (at.length === 0) return [];
  return [
    ...at.map((s) => squareWindow(F, s, y, w, h, cols, 1, frame, GLASSES[Math.floor(chance(Math.round((s + y) * 10), Math.round(F.length)) ** 1.6 * 4)]!, { out, bar: 0.13 })),
    ...nearOnly(at.flatMap((s) => range(cols - 1).map((i) => bar(F, s - w / 2 + ((i + 1) * w) / cols - mullion / 2, s - w / 2 + ((i + 1) * w) / cols + mullion / 2, y, y + h, out + 0.1, frame, out - 0.02)))),
    ...rails.map((k) => lines(F, at.map((s): Rect => [s - w / 2 + 0.05, s + w / 2 - 0.05, y + h * k - 0.1, y + h * k + 0.1]), out + 0.06, 'courses', 50, 0.09, frame, y + h * k)),
  ];
}
type Light = readonly [s: number, y: number, w: number, h: number];
function glazed(F: Face, [s0, s1, y0, y1]: Rect, out: number, colour: string, list: readonly Light[], rails: readonly number[] = [0.2, 0.58]): RoofPart[] {
  const pick = GLASSES[Math.floor(chance(Math.round((s0 + y0) * 10), Math.round(F.length)) ** 1.6 * 4)]!, t = out + 0.06, e = 0.06;
  return [
    { ...bar(F, s0, s1, y0, y1, out, colour), glass: pick, bands: list.map(([s, y, w, h]) => ({ from: F.at3(s, out, y), to: F.at3(s, out, y + h), width: w })) } as RoofPart,
    ...nearOnly(list.map(([s, y, w, h]) => bar(F, s - 0.14, s + 0.14, y, y + h, out + 0.12, FRAME, out))),
    ...list.flatMap(([s, y, w, h]) => [
      lines(F, [[s - w / 2, s - w / 2 + 2 * e, y, y + h], [s + w / 2 - 2 * e, s + w / 2, y, y + h]], t, 'ribs', 1, 2 * e, FRAME),
      ...[e, ...rails.map((k) => k * h), h - e].map((v) => lines(F, [[s - w / 2, s + w / 2, y + v - 0.06, y + v + 0.06]], t, 'courses', 50, 0.1, FRAME, y + v)),
    ]),
  ];
}
function framed(F: Face, at: readonly number[], w: number, row: Row, o: { foot?: number; wide?: number; hood?: number } = {}): RoofPart[] {
  const { wide = 0.24, hood = 0.28, foot } = o, y0 = foot ?? row.y - 0.26, y1 = row.y + row.h + 0.24, r = w / 2 + wide;
  return [
    ...at.flatMap((s) => glazed(F, [s - r, s + r, y0, y1], 0.09, STONE, [[s, row.y, w, row.h]])),
    ...nearOnly(at.flatMap((s) => [
      ...[-1, 1].map((k) => bar(F, s + k * (w / 2 + wide / 2) - wide / 2, s + k * (w / 2 + wide / 2) + wide / 2, y0, y1, 0.22, PALE, 0)),
      bar(F, s - w / 2, s + w / 2, row.y + row.h, y1, 0.22, PALE, 0), bar(F, s - r - 0.08, s + r + 0.08, y1, y1 + 0.12, hood, SHADE), bar(F, s - w / 2 - 0.02, s + w / 2 + 0.02, row.y - 0.12, row.y, 0.27, PALE, 0),
      ...(foot === undefined ? [bar(F, s - r, s + r, y0 - 0.02, y0 + 0.12, 0.25, PALE, 0)] : []),
    ])),
  ];
}
function strip(F: Face, at: readonly number[], w: number, o: { wide?: number; y0?: number; y1?: number; deep?: number; hood?: number; floors?: readonly Row[] } = {}): RoofPart[] {
  const { wide = 0.28, y0 = 1.3, y1 = 13.95, deep = 0.26, hood = 0.26, floors: rows = FLOORS } = o, r = w / 2 + wide, last = rows[rows.length - 1]!;
  return [
    ...at.flatMap((s) => glazed(F, [s - r, s + r, y0, y1], 0.09, STONE, rows.map(({ y, h }): Light => [s, y, w, h]))),
    ...nearOnly(at.flatMap((s) => [
      ...[-1, 1].map((k) => bar(F, s + k * (w / 2 + wide / 2) - wide / 2, s + k * (w / 2 + wide / 2) + wide / 2, y0, y1, deep, PALE, 0)),
      bar(F, s - w / 2, s + w / 2, last.y + last.h, y1, deep, PALE, 0), bar(F, s - r - 0.12, s + r + 0.12, y1, y1 + 0.18, deep + hood, SHADE),
      ...rows.map(({ y }) => bar(F, s - w / 2, s + w / 2, y - 0.13, y, deep + 0.03, SHADE, 0)),
    ])),
  ];
}
const cornerBay = (F: Face, at: readonly number[], w: number, wide: number): RoofPart[] => [...framed(F, at, w, FLOORS[2]!, { wide }), ...strip(F, at, w, { wide, y1: 10.05, deep: 0.26, hood: 0.2, floors: FLOORS.slice(0, 2) })];
function basement(F: Face, s0: number, s1: number, at: readonly number[], w = 2.1): RoofPart[] {
  return [
    ...glazed(F, [s0, s1, 0, 1.18], 0.14, BASE, at.map((s): Light => [s, 0.3, w, 0.72]), []), ...nearOnly([bar(F, s0, s1, 1.18, 1.36, 0.26, STONE)]),
    ...nearOnly(at.flatMap((s) => [bar(F, s - w / 2 - 0.08, s + w / 2 + 0.08, 0.2, 0.3, 0.27, SHADE, 0), ...[-1, 1].map((k) => bar(F, s + k * (w / 2 + 0.05) - 0.05, s + k * (w / 2 + 0.05) + 0.05, 0.3, 1.02, 0.26, SHADE, 0)), bar(F, s - w / 2 - 0.1, s + w / 2 + 0.1, 1.02, 1.18, 0.26, SHADE, 0)])),
    lines(F, [[s0, s1, 0, 1.18]], 0.145, 'courses', 0.59, 0.02, SHADE), lines(F, [[s0, s1, 0, 1.18]], 0.145, 'ribs', 1.3, 0.02, SHADE),
  ];
}
const cornice = (F: Face, s0: number, s1: number, y: number, cap: string, e0 = 0, e1 = 0): RoofPart[] => [
  bar(F, s0 - e0, s1 + e1, y + 0.24, y + 0.6, 0.42, BUFF), bar(F, s0 - e0 * 0.92, s1 + e1 * 0.92, y + 0.58, y + 0.66, 0.39, cap),
  ...nearOnly([bar(F, s0 - e0 * 0.35, s1 + e1 * 0.35, y, y + 0.2, 0.14, SHADE), bar(F, s0 - e0 * 0.7, s1 + e1 * 0.7, y + 0.16, y + 0.26, 0.28, SHADE)]),
];
const EAVES = 15.1, PAV_EAVES = 15.72, REACH = 0.42;
const FENCE = 0.95;
const fence = (F: Face, s0: number, s1: number, out = FENCE): RoofPart[] => {
  const n = Math.max(1, Math.round((s1 - s0) / 2.6));
  return [
    bar(F, s0, s1, 1.02, 1.08, out + 0.02, IRON, out - 0.03),
    ...nearOnly([bar(F, s0, s1, 0, 0.22, out + 0.1, CONCRETE, out - 0.12), bar(F, s0, s1, 0.34, 0.38, out + 0.02, IRON, out - 0.02), ...range(n + 1).map((i) => { const s = s0 + 0.04 + ((s1 - s0 - 0.08) * i) / n; return bar(F, s - 0.03, s + 0.03, 0.2, 1.16, out + 0.03, IRON, out - 0.03); })]),
    lines(F, [[s0, s1, 0.22, 1.05]], out, 'ribs', 0.15, 0.03, IRON),
  ];
};

const WEST_BAYS = [-59.95, -55.9, -51.9, -47.9, -43.85].map((a) => a - W), MIDDLE_BAYS = range(10).map((i) => -19.74 + 4.75 * i - WEST_PAV.a1), EAST_BAYS = range(6).map((i) => 46.25 + 4.03 * i - EAST_PAV.a1);
const CORNERS = [-65.2 - W, 72.1 - EAST_PAV.a1] as const;
const front = (): RoofPart[] => {
  const [A, M, B] = [FRONT_W, FRONT_M, FRONT_E], reach = FRONT_FLIGHT.half + CHEEK - (WEST_PAV.a1 - WEST_PAV.a0) / 2, green = 13 - WEST_PAV.a1, end = 66 - EAST_PAV.a1;
  return [
    ...([[A, WEST_BAYS], [B, EAST_BAYS]] as const).flatMap(([F, at]) => FLOORS.flatMap((row, i) => framed(F, at, 2.4, row, i ? {} : { foot: 1.3 }))),
    ...strip(M, MIDDLE_BAYS, 2.36), ...cornerBay(A, [CORNERS[0]], 1.8, 0.24), ...cornerBay(B, [CORNERS[1]], 1.9, 0.26),
    ...basement(A, -0.12, A.length, [CORNERS[0], ...WEST_BAYS]), ...basement(M, 0, M.length, MIDDLE_BAYS), ...basement(B, 0, B.length + 0.12, [...EAST_BAYS, CORNERS[1]]),
    ...cornice(A, 0, A.length, EAVES, CAP, REACH), ...cornice(M, 0, green, EAVES, CAP), ...cornice(M, green, M.length, EAVES, COPPER), ...cornice(B, 0, end, EAVES, COPPER), ...cornice(B, end, B.length, EAVES, CAP, 0, REACH),
    ...fence(A, -FENCE, A.length - reach), ...fence(M, reach, M.length - reach), ...fence(B, reach, B.length + FENCE),
  ];
};

const pavilion = (p: { a0: number; a1: number; b: number }, copper: boolean, number: string): RoofPart[] => {
  const F = wall([p.a0, p.b], [p.a1, p.b], [(p.a0 + p.a1) / 2, 0]), L = F.length, m = L / 2, f = FRONT_FLIGHT, land = f.top, side = [m - 5, m + 5], cap = copper ? COPPER : CAP;
  const left = wall([p.a0, S - 0.5], [p.a0, p.b], [(p.a0 + p.a1) / 2, 12]), right = wall([p.a1, p.b], [p.a1, S - 0.5], [(p.a0 + p.a1) / 2, 12]);
  const say = (s: number, y: number, size: number, text: string): RoofPart[] => nearOnly(lettering(F, s - textWidth(text, size) / 2, y, size, text, '#8d8069', { bold: size < 0.2 ? 0.22 : 0.16, t: 0.09, deep: 0.05 }));
  const jamb = { wide: 0.6, y0: land, y1: 14.3, deep: 0.34, hood: 0.3 }, foot = f.deep + (f.n - 1) * f.run;
  return [
    ...strip(F, side, 2.64, jamb), ...strip(F, [m], 2.64, { ...jamb, floors: FLOORS.slice(1) }),
    bar(F, -0.1, m - 1.35, land - 0.05, land + 0.3, 0.12, BASE), bar(F, m + 1.35, L + 0.1, land - 0.05, land + 0.3, 0.12, BASE),
    bar(left, 0, left.length, 0, land + 0.3, 0.1, BASE), bar(right, 0, right.length, 0, land + 0.3, 0.1, BASE),
    ...nearOnly([...side, m].flatMap((s) => [-1, 1].map((k) => bar(F, s + k * 1.78 - 0.14, s + k * 1.78 + 0.14, land, 14.3, 0.42, PALE, 0)))),
    ...side.flatMap((s) => [
      bar(F, s - 1.92, s + 1.92, 2.62, 2.8, 0.62, PALE), bar(F, s - 1.92, s + 1.92, land, land + 0.34, 0.56, STONE), bar(F, s - 1.3, s + 1.3, land + 0.3, 2.65, 0.1, SHADE, 0),
      ...nearOnly(range(9).flatMap((i) => { const u = s - 1.68 + i * 0.42, c = F.at(u, 0.44); return [loft(circle(c, 0.09, 6), land + 0.3, circle(c, 0.15, 6), land + 0.62, PALE), loft(circle(c, 0.15, 6), land + 0.62, circle(c, 0.075, 6), land + 1.32, PALE)]; })),
    ]),
    ...say(m, 6.74, 0.29, 'WALLBERG'), ...say(m, 6.36, 0.29, 'MEMORIAL'), ...say(m, 5.98, 0.29, 'BUILDING'),
    ...(copper ? [] : [...say(side[0]!, 6.44, 0.145, 'UNIVERSITY OF TORONTO'), ...say(side[1]!, 6.44, 0.145, 'CHEMICAL ENGINEERING')]),
    ...doorway(F, m, land, number),
    ...cornice(F, 0, L, PAV_EAVES, cap, REACH, REACH), ...cornice(left, -0.4, left.length, PAV_EAVES, cap, 0, 0.1), ...cornice(right, 0, right.length + 0.4, PAV_EAVES, cap, 0.1),
    bar(F, m - f.half - CHEEK, m + f.half + CHEEK, 0, land, f.deep, STEP, -1.9), ...range(f.n - 1).map((i) => bar(F, m - f.half, m + f.half, -0.05, treadTop(f, i + 1), f.deep + (i + 1) * f.run, STEP, f.deep + i * f.run - 0.05)),
    ...[-1, 1].map((k) => bar(F, m + k * (f.half + CHEEK / 2) - CHEEK / 2, m + k * (f.half + CHEEK / 2) + CHEEK / 2, 0, land + 0.02, foot, CHEEKS, f.deep - 0.1)),
    ...rail(F, m, f, 0),
  ];
};
const rail = (F: Face, s: number, f: Flight, from: number): RoofPart[] => {
  const t0 = from + f.deep - 0.35, t1 = f.deep + (f.n - 1) * f.run + 0.1, h = 0.92;
  return [
    pipe(F.at3(s, t0, f.top + h), F.at3(s, t1, h + 0.12), 0.03, IRON, 5), pipe(F.at3(s, t0, f.top), F.at3(s, t0, f.top + h), 0.03, IRON, 5), pipe(F.at3(s, t1, 0), F.at3(s, t1, h + 0.12), 0.03, IRON, 5),
    ...nearOnly([pipe(F.at3(s, t0, f.top + h / 2), F.at3(s, t1, h / 2 + 0.12), 0.02, IRON, 5), pipe(F.at3(s, (t0 + t1) / 2, f.top / 2), F.at3(s, (t0 + t1) / 2, f.top / 2 + h + 0.05), 0.025, IRON, 5)]),
  ];
};
const doorway = (F: Face, s: number, y: number, number: string): RoofPart[] => {
  const w = 2.64, h0 = 2.4, h1 = 2.78, h2 = 4.22, top = 5.86 - y, x = [-w / 2, -0.94, 0, 0.94, w / 2] as const, out = 0.08, t = out + 0.1;
  const post = (u: number, y0: number, y1: number, half = 0.045): RoofPart => bar(F, s + u - half, s + u + half, y + y0, y + y1, t, SILVER, out - 0.02);
  const line = (p: Pt, q: Pt): RoofPart => { const l = Math.hypot(q[0] - p[0], q[1] - p[1]), n: Pt = [(-(q[1] - p[1]) / l) * 0.018, ((q[0] - p[0]) / l) * 0.018]; return F.solid([[s + p[0] + n[0], y + p[1] + n[1]], [s + q[0] + n[0], y + q[1] + n[1]], [s + q[0] - n[0], y + q[1] - n[1]], [s + p[0] - n[0], y + p[1] - n[1]]], t - 0.05, t, SILVER); };
  return [
    squareWindow(F, s, y + 0.02, w, h0, 4, 1, SILVER, DOOR_GLASS, { out, bar: 0.1 }), squareWindow(F, s, y + h1, w, top - h1, 2, 1, SILVER, DOOR_GLASS, { out, bar: 0.08 }), bar(F, s - w / 2, s + w / 2, y + h0, y + h1, out, DARK),
    ...nearOnly([
      ...x.map((u) => post(Math.max(-w / 2 + 0.05, Math.min(w / 2 - 0.05, u)), 0, top)), ...[h0, h1, h2, top - 0.05].map((v) => bar(F, s - w / 2, s + w / 2, y + v - 0.04, y + v + 0.04, t, SILVER, out - 0.02)),
      ...[-0.86, -0.08, 0.08, 0.86].map((u) => post(u, 0, h0, 0.05)), bar(F, s - 0.94, s + 0.94, y + 0.02, y + 0.32, t, SILVER, out - 0.02), bar(F, s - 0.9, s + 0.9, y + 1.0, y + 1.05, t + 0.03, SILVER, out), ...[-0.14, 0.14].map((u) => bar(F, s + u - 0.02, s + u + 0.02, y + 0.85, y + 1.5, t + 0.08, '#c9c9c4', t)),
      ...[-0.47, 0.47].flatMap((u) => { const c = (h1 + h2) / 2, r = 0.13, q = 0.3, oct: Pt[] = [[u - r, c - q + 0.1], [u - r + 0.07, c - q], [u + r - 0.07, c - q], [u + r, c - q + 0.1], [u + r, c + q - 0.1], [u + r - 0.07, c + q], [u - r + 0.07, c + q], [u - r, c + q - 0.1]]; return [...oct.map((p, i) => line(p, oct[(i + 1) % 8]!)), line([u - 0.43, h1 + 0.05], [u - r + 0.03, c - q + 0.05]), line([u + 0.43, h1 + 0.05], [u + r - 0.03, c - q + 0.05]), line([u - 0.43, h2 - 0.05], [u - r + 0.03, c + q - 0.05]), line([u + 0.43, h2 - 0.05], [u + r - 0.03, c + q - 0.05])]; }),
      ...lettering(F, s - textWidth(number, 0.25) / 2, y + h0 + 0.07, 0.25, number, '#d4a83c', { bold: 0.2, t: out, deep: 0.05 }),
    ]),
  ];
};

const ivy = (): RoofPart[] => {
  const F = FRONT_M, green = ['#4b6030', '#55703a', '#41542b', '#64803f', '#5a6b34'], out: RoofPart[] = [], from = 0.3;
  range(16).forEach((i) => range(58).forEach((j) => {
    const m = chance(i + 3, j), q = chance(j, i + 9), s = from + (j + m) * 0.25, y = 0.9 + (i + q) * 0.36, near = MIDDLE_BAYS.some((c) => Math.abs(s - c) < 1.5), u = s - from;
    if (MIDDLE_BAYS.some((c) => Math.abs(s - c) < 1.3) && y > 2.65) return;
    if (chance(j + 31, i) > 1.25 - u / 17 - (y / 8) * (0.5 + 0.5 * chance(Math.floor(j / 6), 5))) return;
    const r = 0.2 + 0.14 * q, turn = m * 6.3, t = near ? 0.2 : 0.03;
    out.push({ type: 'crystal', colour: green[Math.floor(m * 991) % green.length]!, corners: [...range(3).map((k) => F.at3(s + r * Math.cos(turn + (k * 2 * Math.PI) / 3), t, y + r * Math.sin(turn + (k * 2 * Math.PI) / 3))), F.at3(s, t + 0.09, y - 0.05)] });
  }));
  return nearOnly(out);
};

const ends = (): RoofPart[] => {
  const F = WEST_END, G = EAST_END, side = [-14.9, -11, -7.05].map(onWest), door = onWest(SIDE_DOOR), corner = onWest(11.3), east = [12.2, 6.1, 0].map(onEast), f = SIDE_FLIGHT, foot = f.deep + (f.n - 1) * f.run;
  return [
    ...framed(F, side, 2.5, FLOORS[0]!, { foot: 1.3 }), ...FLOORS.slice(1).flatMap((row) => framed(F, [...side, door], 2.5, row)), ...cornerBay(F, [corner], 2.5, 0.32),
    ...basement(F, 0, F.length + 0.12, [...side, corner]), ...cornice(F, 0, F.length, EAVES, CAP, 0, REACH), ...fence(F, onWest(0.2), F.length + FENCE),
    bar(F, door - 1.5, door + 1.5, f.top, 6.1, 0.06, STONE), squareWindow(F, door, f.top + 0.02, 1.9, 2.4, 2, 1, FRAME, DOOR_GLASS, { out: 0.1, bar: 0.18 }), squareWindow(F, door, f.top + 2.5, 1.9, 1.95, 2, 1, FRAME, DOOR_GLASS, { out: 0.1, bar: 0.12 }),
    ...nearOnly([...[-1, 1].map((k) => bar(F, door + k * 1.24 - 0.26, door + k * 1.24 + 0.26, f.top, 6.1, 0.2, PALE, 0)), bar(F, door - 1.6, door + 1.6, 6.1, 6.25, 0.32, SHADE), bar(F, door - 0.95, door + 0.95, 5.78, 6.1, 0.2, PALE, 0), ...[-0.12, 0.12].map((k) => bar(F, door + k - 0.02, door + k + 0.02, 2.1, 2.8, 0.26, '#c9c9c4', 0.18))]),
    bar(F, door - f.half - 0.3, door + f.half + 0.3, 0, f.top, f.deep, STEP, -0.1), ...range(f.n - 1).map((i) => bar(F, door - f.half, door + f.half, -0.05, treadTop(f, i + 1), f.deep + (i + 1) * f.run, STEP, f.deep + i * f.run - 0.05)),
    ...[-1, 1].map((k) => bar(F, door + k * (f.half + 0.15) - 0.15, door + k * (f.half + 0.15) + 0.15, 0, f.top + 0.05, foot, CHEEKS, f.deep - 0.1)), ...rail(F, door - f.half + 0.1, f, 0), ...rail(F, door + f.half - 0.1, f, 0),
    ...cornerBay(G, east, 2.45, 0.32), ...basement(G, -0.12, G.length, east), ...cornice(G, 0, G.length, EAVES, CAP, REACH), ...fence(G, -FENCE, G.length - 1.2),
  ];
};
const doors = (F: Face, s: number, w: number, h: number, colour: string, o: { transom?: number; glazed?: boolean; stone?: string } = {}): RoofPart[] => {
  const { transom = 0.5, glazed = true, stone } = o, y1 = h + transom;
  return [
    ...(stone ? [bar(F, s - w / 2 - 0.3, s + w / 2 + 0.3, 0, y1 + 0.32, 0.12, stone)] : []), bar(F, s - w / 2, s + w / 2, 0, y1, 0.15, colour),
    ...(transom > 0 ? [squareWindow(F, s, h, w - 0.1, transom, 2, 1, colour, DOOR_GLASS, { out: 0.17, bar: 0.1 })] : []),
    ...(glazed ? [squareWindow(F, s, 1.1, w - 0.3, h - 1.3, 2, 1, colour, DOOR_GLASS, { out: 0.17, bar: 0.3 })] : []),
    ...nearOnly([bar(F, s - 0.02, s + 0.02, 0, h, 0.18, DARK, 0.1), ...[-0.1, 0.1].map((k) => bar(F, s + k - 0.02, s + k + 0.02, 0.9, 1.2, 0.24, '#c9c9c4', 0.14)), ...(stone ? [bar(F, s - w / 2 - 0.36, s + w / 2 + 0.36, y1 + 0.32, y1 + 0.46, 0.24, SHADE)] : [])]),
  ];
};

const LOW: Row = { y: 3.3, h: 1.35 }, SECOND: Row = { y: 7.5, h: 2.2 }, THIRD: Row = { y: 11.35, h: 2.1 };
type Opening = readonly [s: number, w: number, cols?: number];
const yardRow = (F: Face, list: readonly Opening[], row: Row, o: WindowStyle = {}): RoofPart[] => list.flatMap(([s, w, cols = 2]) => [
  ...windows(F, [s], w, row, { cols, out: 0.09, mullion: 0.13, rails: row.h > 1.6 ? [0.24, 0.62] : [0.3], ...o }), ...nearOnly([bar(F, s - w / 2 - 0.08, s + w / 2 + 0.08, row.y - 0.14, row.y, 0.18, PALE)]),
]);
const foot = (F: Face, s0: number, s1: number, y: number, at: readonly Opening[] = [], row: Row = { y: 0.55, h: 0.65 }): RoofPart[] => [...nearOnly([bar(F, s0, s1, 0, y, 0.1, CONCRETE)]), ...at.flatMap(([s, w]) => windows(F, [s], w, row, { out: 0.13, rails: [], mullion: 0.12 }))];
const coping = (F: Face, y: number, s0 = 0, s1 = F.length): RoofPart => bar(F, s0, s1, y - 0.06, y + 0.1, 0.09, CAP, -0.3);
const louvre = (F: Face, s0: number, s1: number, y0: number, y1: number, colour: string, out = 0.08): RoofPart[] => [bar(F, s0, s1, y0, y1, out, colour), lines(F, [[s0 + 0.05, s1 - 0.05, y0 + 0.05, y1 - 0.05]], out + 0.005, 'courses', 0.13, 0.06, DARK)];

const westYard = (): RoofPart[] => {
  const M = wall([MID.a0, N], [HALL.a1, N], [-20, 5]), on = (a: number): number => MID.a0 - a, pairs = (w: number): Opening[] => [[on(-13.4), w], [on(-18.1), w]];
  const V = wall([MID.a0, MID.b], [MID.a0, N], [0, -12]), at = (b: number): number => b - MID.b, trio: Opening[] = [[at(-17.9), 2.3, 2], [at(-13.9), 3.3, 3], [at(-9.3), 1.95, 2]];
  const H = wall([HALL.a1, HALL.b], [HALL.a0, HALL.b], [-30, -10]), hallE = wall([HALL.a1, N], [HALL.a1, HALL.b], [-30, -10]), hallW = wall([HALL.a0, HALL.b], [HALL.a0, N], [-30, -10]);
  const tall: Opening[] = [[2.05, 1.15, 1], [4.65, 2.3, 2], [7.2, 1.15, 1], [9.75, 2.3, 2], [12.35, 1.15, 1]], hall: Row = { y: 1.95, h: 3.45 };
  const box = wall([ENTRY.a0, ENTRY.b0], [ENTRY.a0, ENTRY.b1], [-10, -15]), boxN = wall([MID.a0, ENTRY.b0], [ENTRY.a0, ENTRY.b0], [-10, -15]);
  const X = wall([WING.a1, N], [WING.a1, WING.b], [-60, -10]), Q = wall([HALL.a0, N], [WING.a1, N], [-45, 5]);
  return [
    ...foot(M, 0, M.length, 1.5, [[on(-13.4), 2], [on(-18.1), 2.2]], { y: 0.35, h: 0.95 }), ...yardRow(M, pairs(2), { y: 3.4, h: 1.6 }), ...yardRow(M, pairs(2.05), { y: 7.5, h: 1.6 }), ...yardRow(M, pairs(2.05), THIRD),
    ...yardRow(M, [[on(-13.1), 4.9, 4]], { y: 15.5, h: 1.8 }, { rails: [0.35] }), bar(M, on(-18.5) - 0.65, on(-18.5) + 0.65, 15.4, 17.3, 0.012, ORANGE), coping(M, ATTIC),
    ...yardRow(V, trio, { y: 2.75, h: 3.2 }, { rails: [0.32, 0.66] }), ...yardRow(V, trio, SECOND), ...yardRow(V, trio, THIRD), coping(V, TOP),
    bar(V, 0, V.length, 0, 1.2, 0.05, CONCRETE), ...cooler(V, at(-15.9), 2.5),
    ...foot(H, -0.06, H.length + 0.06, 1.25, [[2.05, 1.1], [4.65, 2.2], [9.75, 2.2]], { y: 0.2, h: 0.75 }), ...yardRow(H, tall, hall, { rails: [0.17, 0.55] }), ...foot(hallE, 0, hallE.length, 1.25), ...foot(hallW, 0, hallW.length, 1.25),
    ...[H, hallE, hallW].flatMap((F, i) => [bar(F, i === 0 ? -0.35 : 0, F.length + (i === 0 ? 0.35 : 0), HALL.top - 0.28, HALL.top + 0.08, i === 0 ? 0.35 : 0.34, METAL), ...nearOnly([bar(F, 0, F.length, HALL.top - 0.45, HALL.top - 0.28, 0.12, RIB)])]),
    ...nearOnly([bar(H, 5.2, 5.6, 6.1, 6.35, 0.45, DARK, 0), ...vines(H)]), ...doors(hallE, 13, 1.1, 2.1, GREEN, { transom: 0, glazed: false }),
    slab(ENTRY.a0 - 0.12, ENTRY.b0 - 0.12, MID.a0, ENTRY.b1 + 0.12, ENTRY.top - 0.02, ENTRY.top + 0.2, WHITE), bar(box, 0, box.length, 0, ENTRY.top, 0.05, CAP), bar(boxN, 0, boxN.length, 0, ENTRY.top, 0.05, WHITE), ...louvre(box, 3.2, 7.2, 1.05, 2, STEEL), bar(boxN, boxN.length - 1.6, boxN.length - 0.5, 0, 2.1, 0.09, TAN),
    ...nearOnly([bar(boxN, boxN.length - 0.72, boxN.length - 0.64, 1, 1.1, 0.12, SILVER, 0.05)]),
    ...yardRow(X, [[2.9, 2.3], [7, 2.3]], { y: 3.3, h: 2.2 }), ...yardRow(X, [[2.9, 2.3], [7, 2.3]], SECOND), ...yardRow(X, [[2.9, 2.3], [7, 2.3]], THIRD), coping(X, TOP), ...foot(X, 0, X.length, 1.2),
    ...yardRow(Q, [[3, 2], [7.4, 2]], { y: 3.3, h: 2.2 }), ...yardRow(Q, [[3, 2], [7.4, 2]], SECOND), ...yardRow(Q, [[3, 2], [7.4, 2]], THIRD), coping(Q, TOP, 3.3), ...foot(Q, 0, Q.length, 1.2),
    ...yardRow(M, [[on(-28.5), 2], [on(-33.2), 2]], SECOND), ...yardRow(M, [[on(-28.5), 2], [on(-33.2), 2]], THIRD), ...yardRow(M, [[on(-30.8), 4.9, 4]], { y: 15.5, h: 1.8 }, { rails: [0.35] }), coping(M, ATTIC, M.length, on(ATTIC_AT.a0)),
    ...stairs(),
  ];
};
const cooler = (F: Face, s: number, y: number): RoofPart[] => nearOnly([bar(F, s - 0.45, s + 0.45, y, y + 1.35, 0.5, '#d5d5cf', 0.12), bar(F, s - 0.34, s + 0.34, y + 0.1, y + 0.62, 0.52, '#8a8c8a', 0.4), bar(F, s - 0.34, s + 0.34, y + 0.72, y + 1.24, 0.52, '#8a8c8a', 0.4)]);
const vines = (F: Face): RoofPart[] => [0.55, 3.2, 6.4, 8.3, 11.3].flatMap((s, k) => range(3).flatMap((j) => {
  const lean = (j - 1) * 0.55, steps = 5;
  return range(steps).map((i) => {
    const y = 1.3 + i * 1.05, u = s + lean * (i / steps) * 1.6 + 0.12 * Math.sin(i * 2.1 + k + j), v = s + lean * ((i + 1) / steps) * 1.6 + 0.12 * Math.sin((i + 1) * 2.1 + k + j), w = 0.028 - i * 0.003;
    return F.solid([[u - w, y], [u + w, y], [v + w, y + 1.05], [v - w, y + 1.05]], 0, 0.03, '#4d3f35');
  });
}));
const stairs = (): RoofPart[] => {
  const p = WING_STAIR, q = MID_STAIR, PE = wall([p.a1, WING.b], [p.a1, p.b], [-53, -17]), PN = wall([p.a1, p.b], [p.a0, p.b], [-53, -17]), PW = wall([p.a0, p.b], [p.a0, WING.b], [-53, -17]);
  const QN = wall([q.a1, q.b], [q.a0, q.b], [-4, -20]), QE = wall([q.a1, MID.b], [q.a1, q.b], [-4, -20]), QW = wall([q.a0, q.b], [q.a0, MID.b], [-4, -20]), light: Opening[] = [[2.1, 0.85, 1]];
  return [
    ...doors(PE, 1.55, 1.75, 2.15, GREEN, { transom: 0.45, stone: SILVER }), ...yardRow(PE, [[1.55, 1.05, 1]], { y: 4.8, h: 2.3 }), ...yardRow(PE, [[1.55, 1.05, 1]], { y: 9.2, h: 2.3 }), coping(PE, p.top), coping(PN, p.top), coping(PW, p.top),
    ...[{ y: 3.4, h: 1.7 }, { y: 7.2, h: 1.9 }, { y: 11.4, h: 1.9 }].flatMap((row) => yardRow(PN, [[2.2, 0.8, 1]], row)), ...[PE, PN, PW].flatMap((F) => foot(F, 0, F.length, 0.5)),
    ...[{ y: 2.9, h: 1.7 }, { y: 6.7, h: 1.9 }, { y: 10.6, h: 1.9 }, { y: 14.4, h: 1.5 }].flatMap((row) => yardRow(QN, light, row)), ...[QE, QN, QW].flatMap((F) => [...foot(F, 0, F.length, 0.9), coping(F, q.top)]),
    ...yardRow(QW, [[1.35, 1.35, 2]], { y: 1, h: 1.05 }, { frame: '#6f8a7c' }), ...yardRow(QW, [[1.35, 0.8, 1]], { y: 5, h: 1.7 }), ...yardRow(QW, [[1.35, 0.8, 1]], { y: 9, h: 1.7 }), ...yardRow(QW, [[1.35, 0.8, 1]], { y: 13, h: 1.6 }),
  ];
};

const eastYard = (): RoofPart[] => {
  const M = wall([LINK.a0, N], [MID.a1, N], [18, 5]), on = (a: number): number => LINK.a0 - a, three = (w: number): Opening[] => [[on(22.4), w], [on(17.95), w], [on(13.6), w]];
  const V = wall([MID.a1, MID.b], [MID.a0, MID.b], [0, -12]), av = (a: number): number => MID.a1 - a, R = wall([MID.a1, N], [MID.a1, MID.b], [0, -12]), br = (b: number): number => N - b;
  const upper: Opening[] = [[av(5.75), 2.2, 2], [av(1.6), 1.95, 2]], over: Opening[] = [[br(-8), 1.8, 2], [br(-12.1), 3.2, 3], [br(-16.4), 2.2, 2]];
  const B = wall([RED.a1, RED.b1], [RED.a1, RED.b0], [10, -15]), bb = (b: number): number => RED.b1 - b, C = wall([RED.a1, RED.b0], [RED.pier, RED.b0], [10, -15]), D = wall([RED.pier, RED.b0 - 0.35], [MID.a1 - 0.6, RED.b0 - 0.35], [8, -15]);
  const K = wall([LINK.a0, PORCH.b1], [LINK.a0, N], [35, -10]), bk = (b: number): number => b - PORCH.b1, two: Opening[] = [[bk(-15.6), 2.2, 2], [bk(-10.4), 2.4, 2], [bk(-6.75), 1.5, 2]];
  const octagon = (r: number, t0: number, t1: number, colour: string): RoofPart & { type: 'crystal' } => M.solid(range(8).map((i): Pt => { const q = (Math.PI * (i + 0.5)) / 4; return [on(10) + r * Math.cos(q), 17.5 + r * Math.sin(q)]; }), t0, t1, colour);
  return [
    ...foot(M, 0, M.length, 0.95, [[on(22.4), 2.4], [on(17.95), 2.4], [on(13.6), 2.4]], { y: 0.2, h: 0.6 }), ...yardRow(M, three(2.55), LOW), ...yardRow(M, three(2.55), SECOND), ...yardRow(M, three(2.55), THIRD),
    ...yardRow(M, [[on(10), 1.95]], { y: 9.2, h: 2.1 }), ...yardRow(M, [[on(10), 1.95]], { y: 13.2, h: 1.8 }), { ...octagon(0.62, 0, 0.05, '#7d8d87'), glass: '#5f7672', bands: [{ from: M.at3(on(10), 0.05, 16.98), to: M.at3(on(10), 0.05, 18.02), width: 1.04 }] },
    coping(M, TOP, 0, on(ATTIC_AT.a1)), coping(M, ATTIC, on(ATTIC_AT.a1), M.length),
    bar(M, on(16) - 0.42, on(16) + 0.42, 0.55, 5.2, 0.42, DUCT), ...louvre(M, on(16) - 0.42, on(16) + 0.42, 5.2, 6.1, DUCT, 0.42), bar(M, on(16) - 0.8, on(16) + 0.8, 0, 0.55, 0.7, STEEL, 0.1),
    ...nearOnly([bar(M, on(15.5) - 0.1, on(15.5) + 0.35, 6.85, 7.05, 0.35, DARK, 0), pipe(M.at3(on(20.4), 0.12, 0), M.at3(on(20.4), 0.12, 3.6), 0.07, '#4f6a55', 6), pipe(M.at3(on(20.4), 0.12, 3.6), M.at3(on(20), 0.12, 3.6), 0.07, '#4f6a55', 6), pipe(M.at3(on(24.2), 0.1, 0), M.at3(on(24.2), 0.1, 6), 0.05, DARK, 6)]),
    ...[[av(5.75), 2.2], [av(1.6), 1.95]].flatMap(([s, w]) => [
      squareWindow(V, s!, 0.1, w!, 5.9, 2, 4, '#1d2021', '#414b50', { out: 0.07, bar: 0.14 }), ...nearOnly([bar(V, s! - 0.06, s! + 0.06, 0.05, 6, 0.17, '#1d2021', 0.05), ...[-1, 1].map((k) => bar(V, s! + k * (w! / 2) - 0.06, s! + k * (w! / 2) + 0.06, 0, 6, 0.17, '#1d2021', 0)), bar(V, s! + 0.2, s! + 0.26, 0.9, 1.3, 0.24, '#c9c9c4', 0.1)]),
    ]),
    bar(V, 0, av(5.75) - 1.12, 0, 0.9, 0.06, CONCRETE), bar(V, av(5.75) + 1.12, av(1.6) - 1, 0, 0.9, 0.06, CONCRETE), bar(V, av(1.6) + 1, av(MID_STAIR.a1), 0, 0.9, 0.06, CONCRETE), ...nearOnly([bar(V, av(1.6) - 0.5, av(1.6) + 0.4, 5.3, 5.5, 0.75, SILVER, 0)]),
    ...yardRow(V, upper, SECOND), ...yardRow(V, upper, THIRD), coping(V, TOP, 0, av(MID_STAIR.a1)), coping(V, TOP, av(MID_STAIR.a0)), ...yardRow(R, over, { y: SECOND.y, h: SECOND.h }), ...yardRow(R, over, THIRD), coping(R, TOP),
    pipe(V.at3(av(3.3), 1.35, 0.95), V.at3(av(-0.6), 1.35, 0.95), 0.025, IRON, 5), ...nearOnly([pipe(V.at3(av(3.3), 1.35, 0.5), V.at3(av(-0.6), 1.35, 0.5), 0.02, IRON, 5), ...[3.3, 2, 0.7, -0.6].map((a) => pipe(V.at3(av(a), 1.35, 0), V.at3(av(a), 1.35, 0.95), 0.025, IRON, 5))]),
    ...[B, C, D].map((F, i) => coping(F, RED.top + (i === 2 ? 0.25 : 0))), ...[[-11.9, 0.95], [-16.85, 0.95], [-18.75, 1]].flatMap(([b, w]) => [bar(B, bb(b!) - w! / 2, bb(b!) + w! / 2, 0, 2.15, 0.05, TAN), ...nearOnly([bar(B, bb(b!) + w! / 2 - 0.2, bb(b!) + w! / 2 - 0.12, 1, 1.12, 0.12, SILVER, 0.04), bar(B, bb(b!) - 0.2, bb(b!) + 0.2, 1.6, 1.8, 0.065, '#e4e2dc', 0.04)])]),
    ...louvre(B, bb(-19.45), bb(-20.15), 0.1, 2.75, '#8f7f66'), ...nearOnly([bar(B, bb(-16.2) - 0.18, bb(-16.2) + 0.18, 4.75, 5.05, 0.06, WHITE), bar(C, 1.6, C.length + 0.1, 5.35, 5.75, 0.3, '#b8b2a4', -0.05), bar(B, bb(-14.6) - 0.2, bb(-14.6) + 0.2, 2.5, 3.3, 0.04, '#d8d6cf')]),
    ...yardRow(K, two, LOW), ...yardRow(K, two, SECOND), ...yardRow(K, two, THIRD), coping(K, TOP), ...foot(K, 0, K.length, 0.95),
    ...[-8.55, -8.1].map((b) => pipe(K.at3(bk(b), 0.32, 2.2), K.at3(bk(b), 0.32, TOP + 1.8), 0.17, DUCT, 8)), ...nearOnly([3, 6.5, 10, 13.5].map((y) => bar(K, bk(-8.8), bk(-7.85), y, y + 0.08, 0.2, STEEL, 0))), pipe(K.at3(bk(-12.9), 0.12, 0), K.at3(bk(-12.9), 0.12, TOP), 0.07, SILVER, 6),
    hull(CONCRETE, [[24.7, -20.6, 0], [26.3, -20.6, 0], [26.3, -16.9, 0], [24.7, -16.9, 0], [24.7, -20.6, 1.05], [26.3, -20.6, 1.7], [26.3, -16.9, 1.7], [24.7, -16.9, 1.05]]), hull('#3c3f42', [[24.55, -20.75, 1.05], [26.3, -20.75, 1.78], [26.3, -16.75, 1.78], [24.55, -16.75, 1.05], [24.55, -20.75, 1.16], [26.3, -20.75, 1.9], [26.3, -16.75, 1.9], [24.55, -16.75, 1.16]]),
    ...porch(),
  ];
};
const porch = (): RoofPart[] => {
  const F = wall([PORCH.a0, LINK.b], [PORCH.a0, PORCH.b1], [27, -24]), G = wall([PORCH.a0, PORCH.b1], [LINK.a0, PORCH.b1], [27, -24]), y = YARD_FLIGHT.top, s = 1.55, f = YARD_FLIGHT, block = (h: number): RoofPart[] => [
    bar(F, s - 0.62, s + 0.62, h - 0.12, h + 2.72, 0.05, PALE), squareWindow(F, s, h, 1.05, 2.6, 1, 1, '#c5c9c4', '#8c9a99', { out: 0.07, bar: 0.05 }), lines(F, [[s - 0.5, s + 0.5, h + 0.03, h + 2.57]], 0.125, 'courses', 0.2, 0.03, '#d6dad5'), lines(F, [[s - 0.5, s + 0.5, h + 0.03, h + 2.57]], 0.125, 'ribs', 0.2, 0.03, '#d6dad5')];
  return [
    ...block(7.6), ...block(12.1), coping(F, PORCH.top), coping(G, PORCH.top),
    bar(F, s - 1.12, s + 1.12, y, y + 3.55, 0.3, STONE), bar(F, s - 0.78, s + 0.78, y, y + 3.2, 0.32, '#5a4f45'), bar(F, s - 0.62, s + 0.62, y, y + 2.2, 0.34, '#5d7a6c'), squareWindow(F, s, y + 2.25, 1.24, 0.9, 2, 1, '#5d7a6c', DOOR_GLASS, { out: 0.35, bar: 0.1 }), squareWindow(F, s, y + 1, 0.75, 1, 1, 1, '#5d7a6c', DOOR_GLASS, { out: 0.36, bar: 0.1 }),
    ...nearOnly([bar(F, s - 1.2, s + 1.2, y + 3.55, y + 3.68, 0.4, SHADE), ...[-1, 1].map((k) => bar(F, s + k * 0.95 - 0.17, s + k * 0.95 + 0.17, y, y + 3.55, 0.48, PALE, 0.2)), bar(F, s - 0.78, s + 0.78, y + 3.2, y + 3.55, 0.48, PALE, 0.2), bar(F, s + 0.42, s + 0.48, y + 0.95, y + 1.1, 0.42, SILVER, 0.3)]),
    slab(f.a0, f.b0, PORCH.a0 + 0.02, f.b1, 0, y, CONCRETE), ...range(f.n - 1).map((i) => slab(f.a0, f.b1 + i * f.run - 0.04, PORCH.a0, f.b1 + (i + 1) * f.run, 0, treadTop(f, i + 1), STEP)),
    ...run([at3(f.a0 + 0.06, f.b0 + 0.06, y + 0.95), at3(f.a0 + 0.06, f.b1 - 0.1, y + 0.95), at3(f.a0 + 0.06, f.b1 + (f.n - 1) * f.run, 0.95)], 0.025, IRON, 5), pipe(at3(f.a0 + 0.06, f.b0 + 0.06, y), at3(f.a0 + 0.06, f.b0 + 0.06, y + 0.95), 0.025, IRON, 5),
    ...nearOnly(range(15).map((i) => { const b = f.b0 + 0.3 + i * 0.27; return pipe(at3(f.a0 + 0.06, b, y), at3(f.a0 + 0.06, b, y + 0.95), 0.012, IRON, 4); })), pipe(at3(f.a0 + 0.06, f.b1 + (f.n - 1) * f.run, 0), at3(f.a0 + 0.06, f.b1 + (f.n - 1) * f.run, 0.95), 0.025, IRON, 5),
  ];
};
const court = (): RoofPart[] => {
  const M = wall([EAST_STAIR.a0, NE], [LINK.a1, NE], [50, 5]), on = (a: number): number => EAST_STAIR.a0 - a, five: Opening[] = [46.2, 50.2, 54.2, 58.2, 62.6].map((a): Opening => [on(a), 2.3, 2]);
  const K = wall([LINK.a1, NE], [LINK.a1, SHAFT.b1], [35, -10]), three: Opening[] = [[2.6, 2.2, 2], [6.6, 2.2, 2], [10.8, 2.2, 2]], T = wall([LINK.a1, SHAFT.b1], [LINK.a1, LINK.b + 0.15], [40, -20]), shaft = wall([SHAFT.a0, SHAFT.b1], [LINK.a1, SHAFT.b1], [41, -20]), back = wall([SHAFT.a0, LINK.b], [SHAFT.a0, SHAFT.b1], [41, -20]);
  const p = EAST_STAIR, X = wall([p.a1, NE], [p.a1, p.b], [70, -5]), Y = wall([p.a1, p.b], [p.a0, p.b], [70, -5]), Z = wall([p.a0, p.b], [p.a0, NE], [70, -5]), m = X.length / 2;
  return [
    ...foot(M, 0, M.length, 1.2, five.slice(0, 4), { y: 0.35, h: 0.65 }), ...foot(K, 0, K.length, 1.2, three, { y: 0.35, h: 0.65 }), ...[LOW, SECOND, THIRD].flatMap((row, i) => [...yardRow(M, five, i ? row : { y: 3.2, h: 1.9 }), ...yardRow(K, three, i ? row : { y: 3.2, h: 1.9 })]), coping(M, TOP), coping(K, TOP),
    ...[T, shaft, back].flatMap((F) => [bar(F, 0, F.length, TOP, SHAFT.top, 0.05, WHITE), bar(F, -0.1, F.length + 0.1, SHAFT.top - 0.05, SHAFT.top + 0.15, 0.12, CAP, -0.35)]), bar(T, 2.6, 6, 16.9, 19.4, 0.95, WHITE), ...louvre(T, 2.8, 5.8, 17.1, 19.1, STEEL, 0.97),
    ...[SECOND, THIRD, { y: 3.2, h: 1.9 }].flatMap((row) => yardRow(T, [[1.5, 1.6, 2], [7, 1.4, 2]], row)), ...foot(T, 0, T.length, 1.2),
    bar(X, m - 0.85, m + 0.85, 5.6, 13.6, 0.05, STONE), ...windows(X, [m], 1.2, { y: 6.5, h: 2.3 }, { cols: 1, rails: [0.3, 0.7] }), ...windows(X, [m], 1.2, { y: 10.8, h: 2.2 }, { cols: 1, rails: [0.3, 0.7] }),
    ...nearOnly([...[-1, 1].map((k) => bar(X, m + k * 0.72 - 0.13, m + k * 0.72 + 0.13, 5.6, 13.6, 0.16, PALE, 0)), bar(X, m - 0.95, m + 0.95, 13.6, 13.75, 0.28, SHADE), bar(X, m - 0.6, m + 0.6, 13, 13.6, 0.16, PALE, 0), bar(X, m - 0.6, m + 0.6, 6.37, 6.5, 0.2, SHADE, 0), bar(X, m - 0.6, m + 0.6, 10.67, 10.8, 0.2, SHADE, 0)]),
    ...doors(X, m, 1.75, 2.15, '#3f5a4e', { transom: 0.6, stone: STONE }), ...[X, Y, Z].map((F) => coping(F, p.top)), ...foot(Y, 0, Y.length, 0.4),
  ];
};

const penthouse = (): RoofPart[] => {
  const box = (a0: number, a1: number, b: number, y: number, top: number, shade: boolean): RoofPart[] => {
    const F = face(ab(a0, b), ab(a1, b), ab((a0 + a1) / 2, 0)), L = F.length, cols = Math.round(L / 1.27), head = y + 1.12, b0 = 7.05;
    return [
      slab(a0, b0, a1, b, TOP - 0.1, head, MULLION), slab(a0 - 0.02, b0, a1 + 0.02, b + 0.12, head, top, METAL), slab(a0 - 0.08, b0 - 0.05, a1 + 0.08, b + 0.2, top, top + 0.1, WHITE),
      squareWindow(F, L / 2, y + 0.1, L - 0.1, head - y - 0.12, cols, 1, MULLION, RIBBON, { out: 0.04, bar: 0.07 }), lines(F, [[0, L, head, top]], 0.125, 'courses', 0.21, 0.06, RIB),
      ...(shade ? [
        ...range(4).map((i) => F.solid([[-0.5, head + 0.02], [L + (a1 < -20 && a1 > -41 ? 0.5 : 0), head + 0.02], [L, head + 0.07], [-0.5, head + 0.07]], 0.3 + i * 0.27, 0.46 + i * 0.27, '#b4babb')),
        ...nearOnly(range(cols + 1).map((i) => { const s = Math.min(L - 0.03, Math.max(0.03, (i * L) / cols)); return { type: 'crystal' as const, colour: METAL, corners: [-0.025, 0.025].flatMap((k) => [F.at3(s + k, 0.1, head + 0.02), F.at3(s + k, 1.3, head - 0.02), F.at3(s + k, 0.1, head + 0.34), F.at3(s + k, 1.3, head + 0.05)]) }; })),
      ] : []),
    ];
  };
  const w = WEST_PAV, y = EAVES + 0.66, V = face(ab(-66.6, 7.05), ab(-66.6, 14.9), ab(-50, 10)), X = face(ab(13, 14.9), ab(13, 7.05), ab(0, 10));
  return [
    ...box(-66.6, w.a0 + 0.2, 14.9, y, 18.6, true), ...box(w.a0 + 0.2, w.a1 - 0.2, 16.75, PAV_EAVES + 0.66, 19.1, true), ...box(w.a1 - 0.2, -17.2, 14.9, y, 18.6, true), ...box(-17.2, 13, 14.9, y, 18.35, false),
    bar(V, 0, V.length + 0.05, TOP, 18.6, 0.06, METAL), lines(V, [[0, V.length + 0.05, TOP, 18.6]], 0.065, 'courses', 0.21, 0.06, RIB), squareWindow(V, 2.2, 16.2, 1.1, 1, 2, 1, MULLION, RIBBON, { out: 0.1, bar: 0.08 }),
    bar(X, 0, X.length, TOP, 18.35, 0.05, METAL), lines(X, [[0, X.length, TOP, 18.35]], 0.055, 'courses', 0.21, 0.06, RIB), bar(X, 4.6, 5.6, TOP, TOP + 2.1, 0.09, '#8b9091'),
    plate(w.a1 + 0.2, 7.5, 12.6, 14.6, 18.46, TAR),
    ...nearOnly([...[-62, -50, -36, -28, -10, -2, 6].map((a) => slab(a, 8.6, a + 0.9, 9.6, 18.35, 19.4, WHITE)), ...[[-65.5, 13.8, 18.7], [-43.5, 13.8, 18.7], [-24, 15.6, 19.2]].flatMap(([a, b, h]) => run([at3(a!, b!, h!), at3(a!, b!, h! + 1), at3(a! - 1.6, b!, h! + 1.15)], 0.06, WHITE, 6))]),
  ];
};

const handler = (a0: number, b0: number, a1: number, b1: number, y0: number, y1: number): RoofPart[] => {
  const n = Math.round((b1 - b0) / 0.55), m = (a0 + a1) / 2;
  return [
    slab(a0, b0, a1, b1, y0 + 0.25, y1, WHITE), slab(a0 + 0.2, b0 + 0.2, a1 - 0.2, b1 - 0.2, y0, y0 + 0.25, STEEL), hull('#e6e7e4', [[a0 - 0.1, b0 - 0.1, y1], [a1 + 0.1, b0 - 0.1, y1], [a1 + 0.1, b1 + 0.1, y1], [a0 - 0.1, b1 + 0.1, y1], [m, b0 - 0.1, y1 + 0.28], [m, b1 + 0.1, y1 + 0.28]]),
    ...nearOnly(range(n + 1).flatMap((i) => { const b = b0 + ((b1 - b0) * i) / n; return [[a0 - 0.1, y1, m, y1 + 0.28], [m, y1 + 0.28, a1 + 0.1, y1]].map(([p, y, q, z]) => hull(DUCT, [[p!, b - 0.05, y!], [p!, b + 0.05, y!], [q!, b - 0.05, z!], [q!, b + 0.05, z!], [p!, b, y! + 0.07], [q!, b, z! + 0.07]])); })),
    ...nearOnly([slab(a0 - 0.03, b0 + 0.6, a0 + 0.1, b0 + 1.4, y0 + 0.5, y1 - 0.4, '#b9bdbb'), slab(a1 - 0.1, b1 - 1.6, a1 + 0.03, b1 - 0.6, y0 + 0.5, y1 - 0.4, '#b9bdbb')]),
  ];
};
const duct = (points: readonly CrystalPoint[], r: number, floor: number): RoofPart[] => [
  ...run(points, r, DUCT, 8),
  ...nearOnly(points.slice(1).flatMap((q, k) => {
    const p = points[k]!, l = Math.hypot(q[0] - p[0], q[1] - p[1], q[2] - p[2]), n = Math.floor(l / 1.7), at = (t: number): CrystalPoint => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t, p[2] + (q[2] - p[2]) * t];
    return Math.abs(q[1] - p[1]) > 1.5 ? [] : range(n).flatMap((i) => { const c = (i + 0.5) / n, e = 0.05 / l, foot = at(c); return [pipe(at(c - e), at(c + e), r + 0.05, WHITE, 8), ...(i % 2 ? [] : [loft(circle([foot[0], foot[2]], 0.09, 4), floor, circle([foot[0], foot[2]], 0.09, 4), foot[1] - r + 0.05, STEEL)])]; });
  })),
];
const plate = (a0: number, b0: number, a1: number, b1: number, y: number, colour: string): RoofPart => slab(a0, b0, a1, b1, y - 0.05, y + 0.03, colour);
const fan = (a: number, b: number, y0: number, y1: number, r0: number, r1: number): RoofPart[] => { const c = ab(a, b); return [loft(circle(c, r0, 10), y0, circle(c, r1, 10), y1, WHITE), ...nearOnly([loft(circle(c, r1 - 0.12, 10), y1 - 0.02, circle(c, r1 - 0.12, 10), y1 + 0.03, DARK)])]; };
const condenser = (a0: number, b0: number, a1: number, b1: number, y0: number, y1: number): RoofPart[] => { const m = (a0 + a1) / 2, n = (b0 + b1) / 2, r = Math.min(a1 - a0, b1 - b0) / 2 - 0.12, w = a1 - a0 > b1 - b0; return [slab(a0, b0, a1, b1, y0, y1, WHITE), ...nearOnly([-1, 1].map((k) => { const c = w ? ab(m + (k * (a1 - a0)) / 4, n) : ab(m, n + (k * (b1 - b0)) / 4), q = Math.min(r, (w ? a1 - a0 : b1 - b0) / 4 - 0.08); return loft(circle(c, q, 8), y1, circle(c, q, 8), y1 + 0.04, DARK); }))]; };

const roofs = (): RoofPart[] => [
  plate(W + 0.3, WING.b + 0.3, SPINE.a0, 7, TOP, CREAM), plate(ROOF_STAIR.a1, NE + 0.3, E - 0.3, S - 0.3, TOP, CREAM), plate(13.1, 7.1, EAST_PAV.a0, S - 0.3, TOP, TAR), plate(EAST_PAV.a1, 7.1, ROOF_STAIR.a0, S - 0.3, TOP, TAR),
  plate(EAST_PAV.a0 + 0.3, 7.5, EAST_PAV.a1 - 0.3, EAST_PAV.b - 0.3, PAV_TOP, TILE), plate(HALL.a0 + 0.2, HALL.b + 0.2, HALL.a1 - 0.2, N, HALL.top, '#7b8083'), plate(ROOM.a0, NE + 0.4, ROOM.a1, ROOM.b1, ROOM.top, WHITE), plate(SHAFT.a0 + 0.4, LINK.b + 0.5, LINK.a1 - 0.4, SHAFT.b1 - 0.4, SHAFT.top + 0.04, '#5f6364'), plate(HUT.a0, HUT.b0, HUT.a1, HUT.b1, HUT.top, '#9aa3a8'), plate(ATTIC_AT.a0 + 0.2, N + 0.3, -33.5, 6.8, ATTIC, CREAM),
  ...((): RoofPart[] => { const F = wall([ATTIC_AT.a1, 7], [ROOF_STAIR.a1, 7], [30, 0]), at = (a: number): number => a - ATTIC_AT.a1; return [coping(F, RIDGE), ...[22.5, 31, 38.5, 47.5, 56].flatMap((a) => windows(F, [at(a)], 1.1, { y: 15.85, h: 0.95 }, { cols: 2, rails: [], out: 0.06 })), bar(F, at(34.5) - 0.45, at(34.5) + 0.45, PAV_TOP, RIDGE - 0.1, 0.05, WHITE)]; })(),
  ...duct([at3(-55, 6.2, 18.6), at3(-43, 6.2, 18.6), at3(-41.5, 6.2, 19.9), at3(11.5, 6.2, 19.9), at3(14.5, 5.1, 18.4), at3(58, 5.1, 18.4)], 0.6, 17.2), ...duct([at3(-55, -13.5, 18.2), at3(-55, 6.2, 18.6)], 0.6, SPINE.top),
  ...duct([at3(1.2, -18.5, 16.8), at3(1.2, -7, 17), at3(1.2, -4, 19.9), at3(1.2, 6.2, 19.9)], 0.5, TOP), ...duct([at3(37, -16.5, 16.9), at3(37, 1.5, 17.1), at3(37, 5.1, 18.4)], 0.5, TOP),
  ...handler(-65.2, -8.2, -59.4, -1, TOP, 19.2), slab(-64.4, -1, -61.2, 1.6, TOP + 0.6, 18.2, DUCT), slab(-64.8, 1.6, -58.4, 5.4, TOP + 0.4, 17.8, WHITE), slab(-66, -14.8, -61.5, -9.6, TOP, 16.6, '#8fa0a8'),
  ...handler(-48.7, -1.3, -43.4, 4.3, TOP, 19.1), ...handler(3.7, -18.6, 7.7, -11, TOP, 19.3), slab(4.6, -11, 6.9, -6, TOP + 0.6, 17.9, DUCT), ...handler(39.6, -11.6, 43.2, -5.6, TOP, 19), slab(40.2, -14.8, 42.6, -11.6, TOP, 17.2, DUCT),
  ...handler(50.8, -2.6, 56.6, 2.2, TOP, 18.8), slab(56.6, -2.4, 63.8, -0.8, TOP + 0.5, 17.8, WHITE), slab(60, 0.2, 64.4, 3.4, TOP, 18.1, WHITE),
  slab(-32.4, 1.2, -22.6, 5.2, ATTIC, 20.4, WHITE), hull('#ccd3d6', [[-32.4, 1.2, 20.4], [-22.6, 1.2, 20.4], [-22.6, 5.2, 20.4], [-32.4, 5.2, 20.4], [-32.4, 1.2, 21.6], [-22.6, 1.2, 21.6]]), slab(-32, -2.2, -22.4, 1.2, 20, 20.3, STEEL),
  ...[-30.3, -27.2, -24.1].flatMap((a) => [...fan(a, -0.5, 20.3, 23.6, 0.7, 1.05), slab(a - 0.8, -1.4, a + 0.8, 0.4, ATTIC, 20, STEEL)]), ...nearOnly([...[-32, -28.8, -25.6, -22.4].flatMap((a) => [pipe(at3(a, -2.2, ATTIC), at3(a, -2.2, 21.3), 0.05, WHITE, 5)]), ...[20.6, 21.3].map((y) => pipe(at3(-32, -2.2, y), at3(-22.4, -2.2, y), 0.04, WHITE, 5)), ...range(3).map((i) => pipe(at3(-32 + i * 3.2, -2.2, ATTIC), at3(-28.8 + i * 3.2, -2.2, 20.6), 0.04, WHITE, 5))]),
  slab(29.6, -2.2, 34.6, 2.4, TOP, 19.8, WHITE), hull(DUCT, [[29.9, -1.9, 19.8], [34.3, -1.9, 19.8], [34.3, 2.1, 19.8], [29.9, 2.1, 19.8], [30.6, -1, 20.8], [33.6, -1, 20.8], [33.6, 1.2, 20.8], [30.6, 1.2, 20.8]]), ...fan(31.2, 0.2, 20.6, 24, 0.55, 0.75), ...fan(33.2, 0.2, 20.6, 23.7, 0.55, 0.75),
  slab(34.6, -0.6, 36.5, 1.4, TOP + 1, 18.4, WHITE), pipe(at3(-8.5, 0.4, ATTIC), at3(-8.5, 0.4, 24.4), 0.12, SILVER, 6),
  slab(-6.6, -16.6, -2.3, -8.3, TOP, 17.8, CLAD), slab(-6.75, -16.75, -2.15, -8.15, 17.8, 18, '#3f464b'),
  ...condenser(17.2, -3.6, 18.4, -1.6, TOP, 17), ...condenser(17.2, -0.9, 18.4, 1.1, TOP, 17), slab(13.2, -3.5, 16, 1.5, TOP, 16.9, CREAM), ...run([at3(20.2, 2.4, 16.6), at3(20.2, -3.6, 16.6), at3(24.8, -3.6, 16.6), at3(24.8, 2.6, 16.6)], 0.4, DUCT, 8), slab(21.4, -2.6, 23.8, 0.8, TOP, 16.5, '#a58f70'),
  ...nearOnly([
    ...[[-67, 3], [-66.8, -15.6], [-60.5, -15.8], [-18, 2], [-14, -2.4], [-13, 4], [4, -2], [8.5, 1.6], [-37, -2], [-36, 3.6]].map(([a, b]) => { const y = a! > ATTIC_AT.a0 && a! < ATTIC_AT.a1 ? ATTIC : TOP, c = ab(a!, b!); return loft(circle(c, 0.2, 6), y, circle(c, 0.24, 6), y + 0.7, WHITE); }),
    ...[[68, 0], [70, 6.4], [73.4, 10], [71.5, 3], [74.5, 1.2], [68.4, 12.4]].map(([a, b]) => { const c = ab(a!, b!); return loft(circle(c, 0.16, 6), TOP, circle(c, 0.2, 6), TOP + 0.6, DARK); }),
    slab(-17, -1.6, -15.2, 0, ATTIC, 19.6, STEEL), slab(30, 10, 31.6, 11.2, PAV_TOP, PAV_TOP + 0.5, TAR), slab(66.4, 6, 67.4, 7.4, TOP, 16.4, WHITE), slab(27.6, -20, 29, -18.4, TOP, 16.6, '#c9c0b2'), slab(30.6, -23.6, 32.2, -21.6, TOP, 16.7, '#c9c0b2'), slab(29, -13, 30.4, -11, TOP, 16.4, WHITE),
  ]),
];

const on = (...points: AB[]): LocalXZ[] => points.map(([a, b]) => ab(a, b));
const steps: AB[] = [
  ...[WEST_PAV, EAST_PAV].flatMap((p) => range(FRONT_FLIGHT.n - 1).map((i) => i + 1).map((i): AB => [(p.a0 + p.a1) / 2, p.b + FRONT_FLIGHT.deep + (i - 0.5) * FRONT_FLIGHT.run - 0.12])),
  ...range(SIDE_FLIGHT.n - 1).map((i) => i + 1).map((i): AB => [W - SIDE_FLIGHT.deep - (i - 0.5) * SIDE_FLIGHT.run + 0.12, SIDE_DOOR]), ...range(YARD_FLIGHT.n - 1).map((i) => i + 1).map((i): AB => [(YARD_FLIGHT.a0 + PORCH.a0) / 2, YARD_FLIGHT.b1 + (i - 0.5) * YARD_FLIGHT.run - 0.12]),
];

export default {
  osm: 'w1464898602',
  name: 'Wallberg Building',
  style: 'blank', wall: BRICK, roof: ROOF, trim: STONE, glass: GLASSES[0],
  surface: 'brick', mortar: MORTAR,
  wallColours: [
    { parts: on([-53, -20], [-4, -22.5], [70, -6]), colour: RED_BRICK }, { parts: on([8.8, -20.65], [11, -15]), colour: ORANGE, minLength: 0.2 }, { parts: on([-30, -10]), colour: YARD_BRICK }, { parts: on([-12, -15]), colour: CONCRETE },
    { parts: on([0, -18.5], [0, -10], [20, -4], [35, -15], [-45, 0]), colour: YARD_BRICK }, { walls: on([-17, N], [55, NE], [WING.a1, -12], [-30, N]), minLength: 5, colour: YARD_BRICK },
    { parts: on([25, -24], [42, -21]), colour: YARD_BRICK },
    { parts: on(...steps), colour: STEP, minLength: 0.05 },
    { parts: on([(WEST_PAV.a0 + WEST_PAV.a1) / 2, 19], [(EAST_PAV.a0 + EAST_PAV.a1) / 2, 19]), sides: ['e', 's', 'w'], colour: STEP, minLength: 0.05 }, { parts: on([-70, SIDE_DOOR], [22.5, -24]), sides: ['n', 's', 'w'], colour: STEP, minLength: 0.05 },
  ],
  roofParts: [...front(), ...pavilion(WEST_PAV, false, '200'), ...pavilion(EAST_PAV, true, ''), ...ivy(), ...ends(), ...westYard(), ...eastYard(), ...court(), ...penthouse(), ...roofs(),
    ...collegeStreetGate('west')],
} satisfies BuildingProfile;
