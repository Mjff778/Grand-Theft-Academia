import type { CrystalPoint } from '../appearance/parts/crystal.ts';
import type { BuildingProfile, LocalXZ, RoofPart } from '../appearance/profile.ts';
import { CUT, D, DECK, DEEP, END, FLANK, FLANK_OPEN, FRONT, FRONT_OPEN, IN_WALLS, LEDGE, NORTH, NORTH_TOP, OPEN, PAD, STAIR_FOOT, STEP, TOP, TOWERS, uv, W, wall } from './kit/fields-institute-plan.ts';
import { nearOnly } from './kit/near-only.ts';
import { squareWindow, type Face } from './kit/stonework.ts';

const BRICK = '#9a6756', MORTAR = '#876255', SOLDIER = '#a06d5c', STONE = '#a3a19b', JOINT = '#7d7b76', CAP = '#8b887f', CONCRETE = '#aaa69c';
const FRAME = '#85827f', DARK = '#4d4b4a', HEADER = '#565250', GLASS = '#56646b', BLIND = '#93a197', STEEL = '#73777d', PALE = '#869a9c', MULLION = '#6b6e75', COPING = '#b3b3af';
const BEIGE = '#aca19c', SEAM = '#6f6766', TEAL = '#68807f', LOUVRE = '#3c3f41', RAIL = '#6d737a', CANOPY = '#3f3b37', SHEET = '#85898a', RED = '#5e352a';
const GRAVEL = '#978a7f', MEMBRANE = '#9da19b', PLANT = '#b1b5b5', DUCT = '#9aa0a2', TARRED = '#4b4c4c';

type Pt = readonly [s: number, y: number];
const range = (n: number): number[] => Array.from({ length: n }, (_, i) => i);
const box = (s: number, w: number, y0: number, y1: number): Pt[] => [[s - w / 2, y0], [s + w / 2, y0], [s + w / 2, y1], [s - w / 2, y1]];
const bar = (F: Face, s0: number, s1: number, y0: number, y1: number, out: number, colour: string, from = -0.05): RoofPart => F.solid([[s0, y0], [s1, y0], [s1, y1], [s0, y1]], from, out, colour);
const slab = (u0: number, v0: number, u1: number, v1: number, y0: number, y1: number, colour: string): RoofPart =>
  ({ type: 'block', outline: [uv(u0, v0), uv(u1, v0), uv(u1, v1), uv(u0, v1)], y: y0, height: y1 - y0, colour });
const on3 = (u: number, v: number, y: number): CrystalPoint => { const [x, z] = uv(u, v); return [x, y, z]; };
const hull = (colour: string, ...corners: CrystalPoint[]): RoofPart => ({ type: 'crystal', colour, corners });
const face = (F: Face, s0: number, s1: number, y0: number, y1: number, t: number): CrystalPoint[] => [F.at3(s0, t, y0), F.at3(s1, t, y0), F.at3(s1, t, y1), F.at3(s0, t, y1)];
const courses = (F: Face, s0: number, s1: number, y0: number, y1: number, t: number, pitch: number, width: number, colour: string): RoofPart =>
  ({ type: 'scoreLines', faces: [face(F, s0, s1, y0, y1, t)], dir: 'courses', pitch, width, colour, start: y0 + pitch, out: 0.012 });
const uprights = (F: Face, at: readonly number[], y0: number, y1: number, t: number, colour: string, width = 0.03): RoofPart =>
  ({ type: 'scoreLines', faces: at.map((u) => face(F, u - width, u + width, y0, y1, t)), dir: 'ribs', pitch: 1, width, colour, out: 0.012 });
const pipe = (p: CrystalPoint, q: CrystalPoint, r: number, colour: string, n = 6): RoofPart => {
  const d = [q[0] - p[0], q[1] - p[1], q[2] - p[2]] as const, l = Math.hypot(...d), [x, y, z] = [d[0] / l, d[1] / l, d[2] / l];
  const h = Math.hypot(x, z), a = h > 0.01 ? [z / h, 0, -x / h] as const : [1, 0, 0] as const, b = [y * a[2] - z * a[1], z * a[0] - x * a[2], x * a[1] - y * a[0]] as const;
  return { type: 'crystal', colour, corners: [p, q].flatMap((c) => range(n).map((i): CrystalPoint => { const t = (2 * Math.PI * (i + 0.5)) / n, k = r * Math.cos(t), m = r * Math.sin(t); return [c[0] + k * a[0] + m * b[0], c[1] + k * a[1] + m * b[1], c[2] + k * a[2] + m * b[2]]; })) };
};
const chance = (i: number, j: number): number => { const v = Math.sin(i * 127.1 + j * 311.7) * 43758.5453; return v - Math.floor(v); };

interface Front { base: Face; brick: Face; back: Face; s(at: number): number; b(at: number): number; mid: LocalXZ; cols: { mid: number; step: number }; open: readonly number[] }
const SOUTH: Front = { base: wall([0, 0], [W, 0]), brick: wall([CUT.x, 0], [W - CUT.x, 0]), back: wall([0, -DEEP], [W, -DEEP]), s: (u) => u, b: (u) => u - CUT.x, mid: uv(FRONT.mid, 0), cols: FRONT, open: FRONT_OPEN };
const EAST: Front = { base: wall([W, 0], [W, -D]), brick: wall([W, -CUT.z], [W, -D]), back: wall([W - DEEP, 0], [W - DEEP, -D]), s: (v) => -v, b: (v) => -v - CUT.z, mid: uv(W, FLANK.mid), cols: FLANK, open: FLANK_OPEN };
const WEST: Front = { base: wall([0, -D], [0, 0]), brick: wall([0, -D], [0, -CUT.z]), back: wall([DEEP, -D], [DEEP, 0]), s: (v) => D + v, b: (v) => D + v, mid: uv(0, FLANK.mid), cols: FLANK, open: FLANK_OPEN };
const WINDOW = 1.22, LOW_ROW = { sill: 4.5, h: 2.8, rail: 0.8 } as const, ROWS = [{ sill: 9.12, h: 2.13, rail: 0.72 }, { sill: 12.77, h: 2.13, rail: 0.72 }] as const;

const windowTrim = (f: Front): RoofPart[] => range(7).flatMap((k): RoofPart[] => {
  const s = f.b(f.cols.mid + (k - 3) * f.cols.step), F = f.brick;
  return [LOW_ROW, ...ROWS].flatMap(({ sill, h, rail }) => nearOnly([
    F.solid(box(s, WINDOW - 0.04, sill + rail - 0.045, sill + rail + 0.045), -0.32, -0.23, FRAME),
    F.solid(box(s, WINDOW + 0.16, sill + h - 0.005, sill + h + 0.215), -0.05, 0.026, SOLDIER),
  ]));
});

const T = 0.06, COURSE = 0.2, HEAD = LEDGE - 0.08;
const blocks = (F: Face, s0: number, s1: number, y0: number, y1: number, seed: number): RoofPart[] => {
  const joints: CrystalPoint[][] = [], light: CrystalPoint[][] = [], dark: CrystalPoint[][] = [], rows = Math.round((y1 - y0) / COURSE);
  for (let j = 0; j < rows; j++) {
    const a = y0 + j * COURSE, b = Math.min(y1, a + COURSE);
    let u = s0 - 0.3 * chance(seed, j);
    for (let i = 0; u < s1; i++) {
      const next = u + 0.26 + 0.24 * chance(seed + i, j + 7), tone = chance(seed + i * 3, j + 31), p = Math.max(u, s0), q = Math.min(next, s1);
      if (q - p > 0.12 && tone < 0.17) (tone < 0.09 ? light : dark).push(face(F, p, q, a, b, T));
      if (next < s1 - 0.05) joints.push(face(F, next - 0.015, next + 0.015, a, b, T));
      u = next;
    }
  }
  const tint = (faces: CrystalPoint[][], colour: string): RoofPart[] => faces.map((f) => ({ type: 'scoreLines', faces: [f], dir: 'courses', pitch: 50, width: COURSE - 0.03, start: (f[0]![1] + f[2]![1]) / 2, colour, out: 0.008 }));
  return [
    { type: 'scoreLines', faces: joints, dir: 'ribs', pitch: 1, width: 0.016, colour: JOINT, out: 0.014 },
    { type: 'scoreLines', faces: [face(F, s0, s1, y0, y1, T)], dir: 'courses', pitch: COURSE, width: 0.016, colour: JOINT, start: y0 + COURSE, out: 0.014 },
    ...tint(light, '#b3b0a8'), ...tint(dark, '#918f8a'),
  ];
};
const pane = (f: Front, s: number, glass: string): RoofPart[] => {
  const F = f.back, w = OPEN.w + 0.06, y = OPEN.sill;
  return [
    squareWindow(F, s, y, w, 1.84, 1, 1, DARK, glass, { out: 0.1, bar: 0.13 }), bar(F, s - w / 2, s + w / 2, 2.38, OPEN.head + 0.05, 0.14, HEADER),
    ...nearOnly([F.solid(box(s, w, 2.36, 2.42), 0, 0.17, DARK), ...[-1, 1].map((k) => F.solid(box(s + k * (w / 2 - 0.05), 0.08, y, OPEN.head), 0, 0.16, DARK))]),
  ];
};
const doorway = (f: Front, s: number): RoofPart[] => {
  const F = f.back, w = OPEN.w + 0.06, y = STEP.top + 0.02, h = 2.36 - y;
  return [
    bar(F, s - w / 2, s + w / 2, 2.36, OPEN.head + 0.05, 0.14, HEADER), squareWindow(F, s, y, w, h, 2, 1, FRAME, '#454f50', { out: 0.1, bar: 0.17 }),
    ...nearOnly([F.solid(box(s, w, 0.92, 1.0), 0.05, 0.19, FRAME), F.solid(box(s, w, y, y + 0.22), 0.05, 0.17, DARK), F.solid(box(s, 0.12, y, 2.38), 0.05, 0.18, FRAME), ...[-1, 1].map((k) => F.solid(box(s + k * 0.13, 0.03, 0.85, 1.25), 0.1, 0.24, '#c1c3c2'))]),
  ];
};
const base = (f: Front, doors: readonly number[], blinds: readonly number[], seed: number): RoofPart[] => {
  const F = f.base, L = F.length, at = f.open.map((p) => f.s(p)).sort((p, q) => p - q), h = OPEN.w / 2, order = at.map((s) => f.open.findIndex((p) => Math.abs(f.s(p) - s) < 1e-9));
  const from = f === SOUTH ? -T : 0, to = f === SOUTH ? L + T : L, edges = [from, ...at.flatMap((s) => [s - h, s + h]), to], piers = range(at.length + 1).map((i) => [edges[2 * i]!, edges[2 * i + 1]!] as const);
  return [
    bar(F, from, to, OPEN.head, HEAD, T, STONE, -DEEP - 0.05), ...blocks(F, from, to, OPEN.head, HEAD, seed),
    ...piers.flatMap(([p, q], i) => [bar(F, p, q, 0, OPEN.head, T, STONE, -DEEP - 0.05), ...blocks(F, p, q, 0, OPEN.head, seed + 11 * (i + 1))]),
    ...at.flatMap((s, i): RoofPart[] => doors.includes(order[i]!) ? doorway(f, s) : [
      ...pane(f, s, blinds.includes(order[i]!) ? BLIND : GLASS), bar(F, s - h, s + h, 0, OPEN.sill - 0.07, T - 0.02, STONE, -DEEP - 0.05), bar(F, s - h, s + h, OPEN.sill - 0.07, OPEN.sill, T + 0.03, CONCRETE, -DEEP - 0.05),
      courses(F, s - h, s + h, 0, OPEN.sill - 0.07, T - 0.02, COURSE, 0.016, JOINT), uprights(F, [-0.55, -0.1, 0.42].map((d) => s + d), 0, OPEN.sill - 0.08, T - 0.02, JOINT, 0.016),
    ]),
  ];
};
const ledge = (): RoofPart[] => {
  const o = 0.12, y0 = HEAD, y1 = LEDGE + 0.05;
  const corner = (a: number, k: 1 | -1): RoofPart => ({ type: 'block', outline: [uv(a, 0), uv(a + k * (CUT.x + 0.1), 0), uv(a + k * (CUT.x + 0.1), -1), uv(a + k * 1, -CUT.z - 0.1), uv(a, -CUT.z - 0.1)], y: y0 - 0.1, height: y1 - y0 + 0.09, colour: CAP });
  return [
    bar(SOUTH.base, -o, W + o, y0, y1, o, CAP, -0.3), bar(EAST.base, 0, D + 0.02, y0, y1, o, CAP, -0.3), bar(WEST.base, -0.02, D, y0, y1, o, CAP, -0.3), corner(0, 1), corner(W, -1),
    ...nearOnly([-3.45, -12.55, -20.2].flatMap((v) => [EAST.base.solid(box(-v, 0.42, 3.45, 3.68), 0, 0.3, '#5d6268'), EAST.base.solid(box(-v, 0.36, 3.42, 3.5), 0.08, 0.29, '#cfcdc0')])),
    ...nearOnly([WEST.base.solid(box(D - 18.6, 0.3, 3.0, 3.2), 0, 0.26, '#55585b'), WEST.base.solid(box(D - 15.6, 0.42, 1.55, 2.05), 0, 0.26, '#6d706f'), WEST.base.solid(box(D - 15.6, 0.1, 0, 1.55), 0, 0.16, '#5e6160')]),
  ];
};

const LIGHTS: readonly (readonly [y0: number, y1: number, solid?: boolean])[] = [[4.52, 7.35], [7.35, 8.8, true], [8.8, 11.1], [11.1, 12.35, true], [12.35, 14.85], [14.85, 16.05, true]];
const RAILS = [5.28, 9.6, 13.2] as const;
const cutCorner = (F: Face, from: number): RoofPart[] => {
  const L = F.length, rows = LIGHTS.filter(([, y1]) => y1 > from), y0 = from ? from - 0.4 : LEDGE;
  return [
    { ...bar(F, 0, L, y0, 16.15, 0.06, MULLION), glass: GLASS, bands: rows.filter(([, , solid]) => !solid).map(([a, b]) => ({ from: F.at3(L / 2, 0.06, a + 0.05), to: F.at3(L / 2, 0.06, b - 0.05), width: L - 0.22 })) } as RoofPart,
    ...rows.filter(([, , solid]) => solid).map(([a, b]) => bar(F, 0.1, L - 0.1, a + 0.05, b - 0.05, 0.1, PALE, 0)),
    bar(F, -0.05, L + 0.05, 16.15, 16.32, 0.16, COPING, -0.6), ...nearOnly(RAILS.filter((y) => y > y0).map((y) => F.solid([[0.05, y - 0.05], [L - 0.05, y - 0.05], [L - 0.05, y + 0.05], [0.05, y + 0.05]], 0, 0.15, MULLION))), ...nearOnly([0.05, L - 0.05].map((s) => F.solid(box(s, 0.1, y0, 16.15), 0, 0.17, MULLION))),
  ];
};
const BOX = { x: 3.22, post: 2.3, z: 2.8, top: 13.4 } as const;
const BOX_ROWS: readonly (readonly [y0: number, y1: number, solid?: boolean])[] = [[4.55, 6.6], [6.6, 7.4, true], [7.4, 8.4, true], [8.4, 9.55, true], [9.55, 11.5], [11.5, 12.6, true], [12.6, 13.3, true]], BOX_RAILS = [5.3, 10.2] as const;
const glassBox = (): RoofPart[] => {
  const o = 0.08, u0 = W - BOX.x, v1 = -BOX.z, S = wall([u0, o], [W + o, o], [W - 1, -1]), E = wall([W + o, o], [W + o, v1], [W - 1, -1]), body = 0.02, p = BOX.x - BOX.post;
  const bandsOn = (F: Face, a: number, b: number, solid: boolean): { from: CrystalPoint; to: CrystalPoint; width: number }[] => BOX_ROWS.filter((r) => !!r[2] === solid).map(([y0, y1]) => ({ from: F.at3((a + b) / 2, body, y0 + 0.04), to: F.at3((a + b) / 2, body, y1 - 0.04), width: b - a }));
  const sides = [[S, p + 0.09, S.length - 0.36], [E, 0.3, E.length - 0.12]] as const;
  return [
    { type: 'crystal', colour: MULLION, glass: GLASS, corners: [LEDGE, BOX.top].flatMap((y) => [on3(u0, o + body, y), on3(W + o + body, o + body, y), on3(W + o + body, v1, y), on3(u0, v1, y)]), bands: sides.flatMap(([F, a, b]) => bandsOn(F, a, b, false)) },
    ...sides.flatMap(([F, a, b]) => BOX_ROWS.filter((r) => r[2]).map(([y0, y1]) => bar(F, a, b, y0 + 0.04, y1 - 0.04, body + 0.045, PALE, 0))),
    ...nearOnly(sides.flatMap(([F, a, b]) => BOX_RAILS.map((y) => F.solid([[a, y - 0.045], [b, y - 0.045], [b, y + 0.045], [a, y + 0.045]], 0, 0.12, MULLION)))),
    ...([[4.55, 5.3, true], [5.3, 6.6, true], ...BOX_ROWS.slice(1, 4), [9.55, 10.2, true], [10.2, 11.5, true], ...BOX_ROWS.slice(5)] as const).map(([y0, y1]) => bar(S, 0.12, p - 0.09, y0 + 0.04, y1 - 0.04, body + 0.045, PALE, 0)),
    ...nearOnly([...[[S, 0.05], [S, p], [S, S.length - 0.3], [E, 0.24], [E, E.length - 0.06]].map(([F, s]) => (F as Face).solid(box(s as number, 0.11, LEDGE + 0.02, BOX.top), 0, 0.1, STEEL))]), slab(W - 0.04, -0.04, W + o + 0.1, o + 0.1, LEDGE + 0.02, BOX.top - 0.05, STEEL),
    bar(S, -0.02, S.length + 0.1, BOX.top - 0.04, BOX.top + 0.1, 0.1, COPING, -0.35), bar(E, 0, E.length + 0.02, BOX.top - 0.04, BOX.top + 0.1, 0.1, COPING, -0.35), slab(u0 + 0.02, v1 + 0.02, W - 0.2, -0.2, BOX.top - 0.02, BOX.top + 0.03, TARRED),
  ];
};

const canopy = (): RoofPart[] => {
  const u0 = 3.62, u1 = 9.45, v0 = 0.07, v1 = 4.5, y0 = 3.62, y1 = 4.42, rise = (v: number): number => y0 + ((v - v0) * (y1 - y0)) / (v1 - v0);
  const sheet = (a: number, b: number, c: number, d: number, lo: number, hi: number, colour: string): RoofPart => hull(colour, ...[a, b].flatMap((u) => [c, d].flatMap((v) => [on3(u, v, rise(v) + lo), on3(u, v, rise(v) + hi)])));
  const beams = range(6).map((i) => ({ v: 0.3 + i * 0.8, right: u1 - 1.5 + i * 0.28, deep: i ? 0.27 : 0.42 }));
  const posts = [6.2, 6.8];
  return [
    sheet(u0 - 0.05, u1 + 0.05, v0, v1, 0.03, 0.1, SHEET), sheet(u0 - 0.02, u1 + 0.02, v0, v1 - 0.02, -0.02, 0.03, RED), slab(u0 - 0.06, v1 - 0.03, u1 + 0.06, v1 + 0.05, y1 - 0.06, y1 + 0.12, SHEET),
    ...beams.map(({ v, right, deep }) => hull(CANOPY, ...[u0 + 0.1, right].flatMap((u) => [v - 0.07, v + 0.07].flatMap((w) => [on3(u, w, rise(v) - deep), on3(u, w, rise(w) - 0.01)])))),
    ...posts.flatMap((u) => [
      slab(u - 0.16, 0.42, u + 0.16, 0.86, 0, 3.6, CANOPY),
      hull(CANOPY, ...[u - 0.08, u + 0.08].flatMap((a) => [on3(a, 0.6, 2.55), on3(a, 0.6, 3.0), on3(a, 3.75, rise(3.75) - 0.52), on3(a, 3.75, rise(3.75) - 0.24)])),
    ]),
    slab(5.9, 0.2, 7.1, 1.0, 0, 0.5, STONE), slab(9.85, 0.75, 10.75, 1.6, 0, 0.95, STONE), ...nearOnly([slab(9.8, 0.7, 10.8, 1.65, 0.95, 1.02, CONCRETE), slab(6.28, 0.5, 6.72, 0.8, 1.9, 2.02, '#b9bab5'), slab(6.34, 0.55, 6.66, 0.8, 2.35, 2.6, '#c9c9c0')]),
    slab(STEP.u0 - 0.08, 0.02, STEP.u1 + 0.08, STEP.v1 + 0.08, 0, STEP.top + 0.02, CONCRETE), slab(FRONT_OPEN[1]! - 0.97, -DEEP + 0.02, FRONT_OPEN[2]! + 0.97, 0.05, 0, STEP.top + 0.02, CONCRETE), ...nearOnly([5.6, 7.65].map((u) => slab(u - 0.01, 0.1, u + 0.01, STEP.v1 - 0.1, STEP.top, STEP.top + 0.026, JOINT))),
  ];
};

const SEAMS = [LEDGE, 7.25, 10.15, 13, 15.85] as const;
const seams = (F: Face, s0: number, s1: number, t: number): RoofPart[] => [{ type: 'scoreLines', faces: SEAMS.map((y) => face(F, s0, s1, y - 0.1, y + 0.1, t)), dir: 'courses', pitch: 50, width: 0.045, colour: SEAM, out: 0.014 }].flatMap(({ faces, ...p }) => faces.map((f, i) => ({ ...p, faces: [f], start: SEAMS[i]! }) as RoofPart));
const slats = (F: Face, s0: number, s1: number, y0: number, y1: number, t: number, pitch = 0.13): RoofPart[] => [bar(F, s0, s1, y0, y1, t + 0.03, LOUVRE, t - 0.05), courses(F, s0 + 0.03, s1 - 0.03, y0, y1, t + 0.03, pitch, 0.05, '#63676a')];
const towers = (): RoofPart[] => {
  const y1 = TOWERS.top;
  return ([TOWERS.w, TOWERS.e] as const).flatMap(([u0, u1], i): RoofPart[] => {
    const v0 = TOWERS.v0, v1 = TOWERS.v1, inside: [number, number] = [(u0 + u1) / 2, -27], N = wall([u1, v0], [u0, v0], inside), E = wall([u1, v1], [u1, v0], inside), A = wall([u0, v0], [u0, v1], inside), outer = i ? E : A, k = 0.32;
    return [
      slab(u0, v0, u1, v1, 0, y1, BEIGE), ...[N, E, A].flatMap((F) => seams(F, 0, F.length, 0)), uprights(N, [N.length / 2], 0, y1, 0, SEAM, 0.035),
      ...([[u0, v0, u1, v0 + k], [u0, v1 - k, u1, v1], [u0, v0 + k, u0 + k, v1 - k], [u1 - k, v0 + k, u1, v1 - k]] as const).map(([a, b, c, d]) => slab(a - 0.03, b - 0.03, c + 0.03, d + 0.03, y1, y1 + 0.16, COPING)), slab(u0 + k, v0 + k, u1 - k, v1 - k, y1 - 0.02, y1 + 0.03, GRAVEL),
      ...(i ? [...slats(E, 1.25, 3.35, 16.4, 18.25, 0), ...slats(A, 1.35, 3.45, 16.4, 18.25, 0), ...slats(E, 0.05, 1.1, 1.1, 3.35, 0, 0.16)] : []),
      ...nearOnly([outer.solid(box(outer.length - (i ? 2.2 : 2.5), 0.2, 2.9, 3.15), 0, 0.2, '#5d5a57'), N.solid(box(N.length / 2 + 0.1, 0.28, 2.3, 2.55), 0, 0.24, '#5d5a57')]),
    ];
  });
};
const BAY = { u0: 9.35, u1: 17.0, v: -26.1, glass: -25.55 } as const;
const bayWall = (): RoofPart[] => {
  const nw = -(D - END.back), B = wall([BAY.u1, BAY.v], [BAY.u0, BAY.v], [13, -20]), L = B.length, w = L / 4, G = wall([BAY.u1 - 0.3, BAY.glass], [BAY.u0 + 0.3, BAY.glass], [13, -20]), M = G.length, y = NORTH.deck, top = NORTH_TOP;
  const pier = (u0: number, u1: number): RoofPart[] => { const F = wall([u1, nw - 0.1], [u0, nw - 0.1], [13, -20]); return [slab(u0, nw - 0.1, u1, nw + DEEP + 0.05, 0, top, BEIGE), ...seams(F, 0, F.length, 0), slab(u0, nw - 0.14, u1, nw + DEEP + 0.08, top, top + 0.12, COPING)]; };
  const wide = (M - 0.1) / 4;
  return [
    ...pier(END.thick, TOWERS.w[0] + 0.05), ...pier(TOWERS.w[1] - 0.05, BAY.u0 + 0.35), ...pier(BAY.u1 - 0.35, TOWERS.e[0] + 0.05), ...pier(TOWERS.e[1] - 0.05, W - END.thick), slab(BAY.u0, nw - 0.05, BAY.u1, nw + DEEP + 0.05, 0, top, BEIGE),
    slab(BAY.u0, BAY.v, BAY.u1, nw, 7.25, top, MULLION), ...range(4).flatMap((i) => [
      bar(B, i * w + 0.09, (i + 1) * w - 0.09, 7.36, 8.9, 0.04, TEAL, 0), squareWindow(B, (i + 0.5) * w, 9.0, w - 0.12, 2.4, 1, 1, MULLION, GLASS, { out: 0.04, bar: 0.08 }), ...slats(B, i * w + 0.09, (i + 1) * w - 0.09, 11.5, 12.7, 0.02), ...slats(B, i * w + 0.09, (i + 1) * w - 0.09, 12.82, 16.3, 0.02),
    ]), ...nearOnly(range(5).map((i) => B.solid(box(Math.min(L - 0.07, Math.max(0.07, i * w)), 0.13, 7.25, top), 0, 0.16, STEEL))), slab(BAY.u0 - 0.04, BAY.v - 0.08, BAY.u1 + 0.04, nw + DEEP + 0.08, top, top + 0.12, COPING),
    bar(G, 0, M, y, 7.25, 0.03, MULLION, -0.3), ...range(4).flatMap((i) => { const s = 0.05 + (i + 0.5) * wide; return [squareWindow(G, s, 6.12, wide - 0.1, 1.05, 1, 1, MULLION, GLASS, { out: 0.06, bar: 0.08 }), squareWindow(G, s, y + 0.03, wide - 0.1, 2.12, 2, 1, FRAME, '#48545a', { out: 0.06, bar: 0.15 })]; }),
    ...nearOnly([...range(5).map((i) => G.solid(box(0.05 + i * wide, 0.12, y, 7.25), 0, 0.17, STEEL)), ...range(4).map((i) => G.solid(box(0.05 + (i + 0.5) * wide, wide - 0.2, y + 0.92, y + 0.98), 0.05, 0.16, FRAME))]),
  ];
};
const deck = (): RoofPart[] => {
  const y = NORTH.deck, u0 = TOWERS.w[1] - 0.05, u1 = TOWERS.e[0] + 0.05, e = NORTH.edge, F = wall([u1, e], [u0, e], [13, -20]), U = wall([u1, NORTH.wall], [u0, NORTH.wall], [13, -20]), { n, run } = NORTH, a = NORTH.u0, b = NORTH.u1, foot = STAIR_FOOT, s = (u: number): number => u1 - u;
  const rail = (p: CrystalPoint, q: CrystalPoint, r = 0.035): RoofPart => pipe(p, q, r, RAIL);
  const side = (u: number): RoofPart[] => {
    const at = (k: number, h: number): CrystalPoint => on3(u, e + k * (foot - e), (1 - k) * y + h), g = u + 0.015;
    return [
      hull(RAIL, ...[u - 0.05, u + 0.05].flatMap((w) => [on3(w, e, y - 0.32), on3(w, e, y + 0.06), on3(w, foot, 0), on3(w, foot, 0.14)])), rail(at(0, 1), at(1, 1)), pipe(at(1, 0), at(1, 1), 0.035, RAIL),
      { type: 'crystal', colour: '#8b9a9b', corners: [u - 0.012, g].flatMap((w) => [on3(w, e, y + 0.14), on3(w, e, y + 0.94), on3(w, foot, 0.14), on3(w, foot, 0.94)]) }, ...nearOnly(range(6).map((i) => pipe(at(i / 6, 0), at(i / 6, 1), 0.028, RAIL))),
    ];
  };
  return [
    slab(u0, e, u1, BAY.glass + 0.1, y - 0.2, y, '#8d8a83'), bar(F, 0, F.length, y - 0.3, y + 0.02, 0.05, RAIL, -0.15),
    slab(u0, NORTH.wall, u1, -25.2, 0, y - 0.2, BEIGE), ...slats(U, 0.9, 3.7, 0.75, 2.1, 0), ...slats(U, 4.5, 7.3, 0.75, 2.1, 0), ...nearOnly(range(5).map((i) => slab(u0 + 0.6 + i * 2.45, e + 0.05, u0 + 0.72 + i * 2.45, -28.35, y - 0.55, y - 0.2, RAIL))),
    ...([[0, s(b)], [s(a), F.length]] as const).flatMap(([p, q]) => [0.2, 0.43, 0.66, 0.93].map((h) => bar(F, p, q, y + h, y + h + 0.1, 0.03, RAIL, -0.03))), ...nearOnly([0.06, 1.7, 3.4, 5.1, 6.8, s(b) - 0.05, s(a) + 0.05, F.length - 0.06].map((p) => F.solid(box(p, 0.09, y - 0.2, y + 1.0), -0.06, 0.07, RAIL))),
    ...range(n).map((i) => slab(a, foot + i * run, b, i === n - 1 ? e + 0.1 : foot + (i + 1) * run + 0.03, i < 3 ? 0 : ((i + 1) * y) / (n + 1) - 0.17, ((i + 1) * y) / (n + 1), '#7e7d79')), ...side(a - 0.03), ...side(b + 0.03),
    slab(PAD.u0 - 0.08, PAD.v0 - 0.08, PAD.u1 + 0.08, PAD.v1 + 0.08, 0, PAD.top + 0.02, CONCRETE),
  ];
};

const roofs = (): RoofPart[] => {
  const k = 0.62, o = 0.04, y0 = TOP, y1 = TOP + 0.14, m = CUT.x, z = CUT.z;
  const cope = (u0: number, v0: number, u1: number, v1: number): RoofPart => slab(u0, v0, u1, v1, y0, y1, COPING);
  const a0 = 6.1, a1 = 20.6, b0 = -18.6, b1 = -2.7, s = 18.05, n = 18.75, top = (v: number): number => s + ((b1 - v) * (n - s)) / (b1 - b0);
  const lid = (g: number, lo: number, hi: number, colour: string): RoofPart => hull(colour, ...[a0 - g, a1 + g].flatMap((u) => [b0 - g, b1 + g].flatMap((v) => [on3(u, v, top(v) + lo), on3(u, v, top(v) + hi)])));
  const side = (F: Face, y: number): RoofPart => ({ ...F.solid([[0, DECK], [F.length, DECK], [F.length, y], [0, y]], -0.2, 0, '#6d6a66'), glass: '#46535c', bands: range(6).map((i) => ({ from: F.at3(((i + 0.5) * F.length) / 6, 0, DECK + 0.55), to: F.at3(((i + 0.5) * F.length) / 6, 0, y - 0.05), width: F.length / 6 - 0.1 })) } as RoofPart);
  const c: [number, number] = [13, -10], g = 0.55, mast = (u: number, v: number): RoofPart[] => { const y = top(v) + 0.2; return [slab(u - 0.45, v - 0.45, u + 0.45, v + 0.45, y, y + 0.45, '#c2c0b8'), ...nearOnly([pipe(on3(u, v, y + 0.4), on3(u, v, y + 1.7), 0.03, STEEL), pipe(on3(u - 0.35, v, y + 1.35), on3(u + 0.35, v, y + 1.35), 0.02, STEEL, 4)])]; };
  return [
    cope(m - 0.02, -k, W - m + 0.02, o), cope(-o, -D - 0.02, k, -z + 0.02), cope(W - k, -D - 0.02, W + o, -z + 0.02),
    lid(0, 0, 0.2, MEMBRANE), lid(0.12, -0.16, 0.14, '#c9c9c4'), lid(0.02, -0.26, -0.16, '#6a4a39'),
    slab(a0 + g, b0 + g, a1 - g, b1 - g, DECK, s - 0.1, '#7b756e'), side(wall([a0 + g, b1 - g], [a1 - g, b1 - g], c), s - 0.12), side(wall([a1 - g, b1 - g], [a1 - g, b0 + g], c), s - 0.12), side(wall([a0 + g, b0 + g], [a0 + g, b1 - g], c), s - 0.12), side(wall([a1 - g, b0 + g], [a0 + g, b0 + g], c), n - 0.2),
    ...mast(9.2, -5.6), ...mast(18.1, -7.9),
    slab(6.2, -24.6, 20.4, b0 - 0.25, DECK, DECK + 0.05, TARRED), slab(6.0, -24.6, 6.2, b0, DECK, DECK + 0.35, COPING), slab(20.4, -24.6, 20.6, b0, DECK, DECK + 0.35, COPING),
    slab(11.8, -23.9, 15.0, -21.0, DECK + 0.4, 20.3, PLANT), slab(12.1, -23.6, 14.7, -21.3, 20.3, 20.65, DUCT), slab(12.3, -23.4, 14.5, -21.5, 20.6, 20.68, LOUVRE), ...nearOnly([slab(12.0, -23.7, 14.8, -21.2, DECK, DECK + 0.4, LOUVRE), slab(11.72, -23.98, 15.08, -20.92, 18.4, 18.48, DUCT)]),
    pipe(on3(9.9, -23.2, 17.35), on3(9.9, -19.8, 17.35), 0.75, PLANT, 10), pipe(on3(9.9, -23.5, 17.35), on3(9.9, -23.2, 17.35), 0.5, DUCT, 10), pipe(on3(16.7, -22.6, 17.0), on3(18.6, -20.4, 17.0), 0.42, DUCT, 8), pipe(on3(8.2, -20.6, DECK), on3(8.2, -20.6, 17.6), 0.32, PLANT, 8),
    ...nearOnly([[3.2, -5.5], [3.6, -14.2], [23.0, -6.2], [23.4, -17.5], [4.2, -21.0], [22.2, -22.6]].map(([u, v], i) => pipe(on3(u!, v!, DECK), on3(u!, v!, DECK + 0.4 + 0.1 * (i % 2)), 0.08 + 0.05 * (i % 3 === 1 ? 1 : 0), i % 2 ? STEEL : '#c2c4c2', 8))),
  ];
};

const upper = IN_WALLS.slice(0, 3).map((p) => uv(...p));
export default {
  osm: 'w23432948',
  name: 'Fields Institute for Research in Mathematical Sciences',
  style: 'blank', wall: BRICK, roof: GRAVEL, trim: FRAME, glass: GLASS,
  surface: 'brick', mortar: MORTAR,
  facades: [SOUTH, EAST, WEST].flatMap((f) => [
    { parts: upper, walls: [f.mid], window: { shape: 'rect' as const, width: WINDOW, height: LOW_ROW.h, spacing: f.cols.step, margin: 1 }, firstSill: LOW_ROW.sill - LEDGE, floorHeight: 4, rows: 1 },
    { parts: upper, walls: [f.mid], window: { shape: 'rect' as const, width: WINDOW, height: ROWS[0].h, spacing: f.cols.step, margin: 1 }, firstSill: ROWS[0].sill - LEDGE, floorHeight: ROWS[1].sill - ROWS[0].sill, rows: 2, add: true },
  ]),
  doors: [FRONT_OPEN[1]!, FRONT_OPEN[2]!].map((u) => ({ wall: uv(u, -DEEP), width: 1.5, height: 2.1, shape: 'rect' as const })),
  roofParts: [
    ...windowTrim(SOUTH), ...windowTrim(EAST), ...windowTrim(WEST),
    ...base(SOUTH, [1, 2], [3, 5, 7, 8], 5), ...base(EAST, [], [0, 1, 3], 205), ...base(WEST, [], [3, 4, 5], 405), ...ledge(),
    ...cutCorner(wall([CUT.cheek, -CUT.z], [CUT.x, -CUT.cheek]), 0), ...cutCorner(wall([W - CUT.x, -CUT.cheek], [W - CUT.cheek, -CUT.z]), BOX.top), ...glassBox(),
    ...canopy(), ...towers(), ...bayWall(), ...deck(), ...roofs(),
  ],
} satisfies BuildingProfile;
