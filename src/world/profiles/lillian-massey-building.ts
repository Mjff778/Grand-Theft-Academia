import type { BuildingProfile, LocalXZ, RoofPart } from '../appearance/profile.ts';
import { lettering, textWidth } from './kit/lettering.ts';
import {
  BAY, CAP, COLUMNS, CORNICE, COURT, HEDGES, INSIDE, LEDGE, LEVEL, line, MIDDLE, N_E, N_END, N_MID, OPENINGS, P, P3, PIER, PORCH_WALL, PORTICO, RAISE, RAMP, RECESS, rect, RISER, S_E, S_END,
  S_MID, SERVICE, SHOP, SKIN, SLAB, TREAD, W_S, WING, type ES,
} from './kit/lillian-massey-building-plan.ts';
import { nearOnly } from './kit/near-only.ts';
import { circle, loft, type Face } from './kit/stonework.ts';


const WALL = '#9a9083', LIGHT = '#a69c8e', COLUMN = '#a89d8c', CARVED = '#9e9485', FRIEZE = '#968c7e', JOINT = '#8b8375', SHADE = '#786f62', BASE = '#8c8275', JOINTS = '#7d7568', LINING = '#b7acbe';
const SASH = '#a59d8e', GLASS = '#2b3036', DOOR = '#57331f', RED = '#4b1f1f', BRONZE = '#3b3733';
const COPPER = '#8aa08d', COPPER_NEW = '#9fb8a5', DRIP = '#838a7b';
const BRICK = '#8f8676', BRICK_JOINT = '#a39b8c', RED_BRICK = '#7c5243', TAR = '#6a675c', PALE = '#a3a39b', DUCT = '#a9acab', UNIT = '#8f9391', SKY = '#75888c';
const PAVING = '#a8a49a', CONCRETE = '#9a968c', LOW_WALL = '#807b72', RAIL = '#dcd9cd', IRON = '#26282a', SOIL = '#4a3f33', HEDGE = ['#3f4a2c', '#4a5531', '#36402a'];

const range = (n: number): number[] => Array.from({ length: n }, (_, i) => i);
type Pt = [s: number, y: number];
const quad = (s0: number, s1: number, y0: number, y1: number): Pt[] => [[s0, y0], [s1, y0], [s1, y1], [s0, y1]];
const over = (outline: readonly ES[], y0: number, y1: number, colour: string): RoofPart => ({ type: 'block', outline: outline.map((p) => P(...p)), y: y0, height: y1 - y0, colour });
const box = (e0: number, s0: number, e1: number, s1: number, y0: number, y1: number, colour: string): RoofPart => over(rect(e0, s0, e1, s1), y0, y1, colour);
const bar = (F: Face, s0: number, s1: number, y0: number, y1: number, out: number, colour: string, t0 = -0.05): RoofPart => F.solid(quad(s0, s1, y0, y1), t0, out, colour);
const stone = (path: readonly ES[], y0: number, y1: number, depth: number, colour = WALL, closed = false): RoofPart =>
  ({ type: 'wallCourse', path: path.map((p) => P(...p)), y: y0, height: y1 - y0, depth, colour, surface: 'stone', mortar: JOINTS, closed });

const W = (e: number): Face => line([e, 0], [e, 60]), N = (s: number): Face => line([34, s], [0, s]), S = (s: number): Face => line([0, s], [34, s]);
const inside = INSIDE;

const SHAFT0 = LEDGE + 0.36, SHAFT1 = 9.56, FOOT = 0.53, NECK = 0.445;
function column(F: Face, s: number, t: number): RoofPart[] {
  const c = F.at(s, t), ring = (r: number, n = 20): LocalXZ[] => circle(c, r, n), at = (y: number): number => FOOT - (FOOT - NECK) * Math.max(0, (y - SHAFT0 - 2.4) / (SHAFT1 - SHAFT0 - 2.4)) ** 1.3;
  const drum = (r0: number, y0: number, r1: number, y1: number, colour = COLUMN, n = 20): RoofPart => loft(ring(r0, n), y0, ring(r1, n), y1, colour);
  const mid = SHAFT0 + 2.4, half = 0.6, r = 0.27, vy = 9.72;
  const disc = (u: number, q: number, y = vy): Pt[] => circle([u, y], q, 12, Math.PI / 12).map(([a, b]): Pt => [a, b]);
  return [
    drum(0.73, LEDGE - 0.02, 0.73, LEDGE + 0.2), drum(FOOT * 0.97, LEDGE + 0.2, FOOT * 0.97, mid, COLUMN, 12), drum(FOOT * 0.97, mid, NECK * 0.97, SHAFT1 + 0.02, COLUMN, 12),
    F.solid(quad(s - half - 0.06, s + half + 0.06, 9.94, CAP), t - 0.62, t + 0.62, CARVED), F.solid(quad(s - half + 0.1, s + half - 0.1, 9.6, 9.95), t - 0.5, t + 0.5, CARVED),
    ...nearOnly([
      drum(FOOT, LEDGE + 0.2, FOOT, mid), drum(FOOT, mid, NECK, SHAFT1 + 0.02),
      drum(0.7, LEDGE + 0.2, 0.6, LEDGE + 0.25, SHADE), drum(0.66, LEDGE + 0.24, 0.62, LEDGE + 0.32), drum(0.57, LEDGE + 0.32, 0.535, SHAFT0 + 0.02),
      drum(0.76, LEDGE + 0.05, 0.76, LEDGE + 0.14),
      ...range(8).map((i) => { const y = SHAFT0 + 0.72 + i * 0.86, q = at(y) + 0.006; return drum(q, y, q, y + 0.02, JOINT); }),
      drum(NECK + 0.035, SHAFT1 - 0.16, NECK + 0.035, SHAFT1 - 0.1), drum(NECK + 0.02, 9.52, 0.62, 9.78, CARVED),
      ...[-1, 1].flatMap((k) => {
        const u = s + k * (half - 0.13);
        return [
          ...[-1, 1].map((g) => F.solid(disc(u, r), t + (g > 0 ? 0.34 : -0.62), t + (g > 0 ? 0.62 : -0.34), CARVED)),
          F.solid(disc(u, r * 0.78), t - 0.36, t + 0.36, CARVED), F.solid(disc(u, r * 0.92), t - 0.07, t + 0.07, CARVED),
          F.solid(disc(u, 0.215), t + 0.6, t + 0.628, SHADE), F.solid(disc(u - k * 0.012, 0.165, vy + 0.012), t + 0.6, t + 0.642, CARVED), F.solid(disc(u, 0.1), t + 0.6, t + 0.65, SHADE), F.solid(disc(u, 0.06), t + 0.6, t + 0.675, LIGHT),
        ];
      }),
      ...range(3).map((i) => F.solid(circle([s + (i - 1) * 0.19, 9.68], 0.08, 8), t + 0.4, t + 0.58, LIGHT)), bar(F, s - half + 0.12, s + half - 0.12, 9.79, 9.83, t + 0.55, SHADE, t - 0.55),
    ]),
  ];
}
function pier(path: readonly ES[], [e0, s0, e1, s1]: readonly [number, number, number, number]): RoofPart[] {
  const round = (g: number, y0: number, y1: number, colour = LIGHT): RoofPart => box(e0 - g, s0 - g, e1 + g, s1 + g, y0, y1, colour);
  return [
    stone(path, LEDGE + 0.3, 9.72, 0.12, LIGHT), round(0.12, LEDGE - 0.01, LEDGE + 0.22), round(0.1, 9.84, CAP + 0.01, CARVED),
    ...nearOnly([round(0.07, LEDGE + 0.22, LEDGE + 0.32), round(0.03, LEDGE + 0.32, LEDGE + 0.38), round(0.03, 9.4, 9.46), round(0.05, 9.68, 9.85, CARVED), round(0.135, 9.93, 9.97, CARVED)]),
  ];
}

const straight = (points: readonly ES[], out: number): ES[] => points.map(([e, s], i) => {
  const dirs = [[points[i - 1], points[i]], [points[i], points[i + 1]]].flatMap(([a, b]) => { if (!a || !b) return []; const l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [[(b[0] - a[0]) / l, (b[1] - a[1]) / l] as const]; });
  return [e - dirs.reduce((sum, d) => sum + d[1], 0) * out, s + dirs.reduce((sum, d) => sum + d[0], 0) * out];
});
const [w0, w1, w2, w3] = W_S, END = 33.55;
const EAST_BIT: ES[] = [[END, 1.5], [END, N_END], [N_E[1], N_END], [N_E[1], N_MID], [N_E[0], N_MID], [N_E[0], N_END], [WING, N_END], [WING, w0], [BAY, w0]];
const SOUTH_BIT: ES[] = [[BAY, w3], [WING, w3], [WING, S_END], [S_E[0], S_END], [S_E[0], S_MID], [S_E[1], S_MID], [S_E[1], S_END], [END, S_END], [END, 56.3]];
const CENTRE: ES[] = [[BAY, w1], [MIDDLE, w1], [MIDDLE, w2], [BAY, w2]];
const PORCH: ES[] = [[BAY, w1], [MIDDLE, w1], [MIDDLE, PORTICO.s0], [PORTICO.face, PORTICO.s0], [PORTICO.face, PORTICO.s1], [MIDDLE, PORTICO.s1], [MIDDLE, w2], [BAY, w2]];
const FRONTS = [...EAST_BIT, ...CENTRE, ...SOUTH_BIT], WITH_PORCH = [...EAST_BIT, ...PORCH, ...SOUTH_BIT], ATTIC = [...EAST_BIT, ...SOUTH_BIT];
const course = (path: readonly ES[], y0: number, y1: number, out: number, colour: string, back = 0.9): RoofPart => over([...straight(path, out), ...straight(path, -back).reverse()], y0, y1, colour);
const raking = (F: Face, s0: number, s1: number, top: number, layers: readonly (readonly [y: number, deep: number, out: number, colour: string])[], back: number, from = CORNICE - 0.02): RoofPart[] => {
  const m = (s0 + s1) / 2;
  return layers.flatMap(([y, deep, out, colour]) => [-1, 1].map((k): RoofPart => {
    const s = k < 0 ? s0 : s1, slope = (top - from) / (m - s0), foot = from + y - deep;
    const cut = Math.max(0, (from - foot) / slope);
    return F.solid([[s, from], ...(y > 0 ? [[s, from + y] as Pt] : []), [m, top + y], [m, top + y - deep], [s - k * cut, from]], -back, out, colour);
  }));
};

const entablature: RoofPart[] = [
  course(WITH_PORCH, CAP, 10.24, 0, LIGHT), course(WITH_PORCH, 10.24, 10.44, 0.03, LIGHT), course(WITH_PORCH, 10.44, 10.64, 0.06, LIGHT), course(WITH_PORCH, 10.64, 10.77, 0.14, CARVED),
  course(WITH_PORCH, 10.77, 11.37, 0.02, FRIEZE), course(WITH_PORCH, 11.37, 11.47, 0.16, CARVED), course(WITH_PORCH, 11.47, 11.82, 0.42, LIGHT), course(WITH_PORCH, 11.82, CORNICE, 0.46, DRIP),
  course(ATTIC, 13.92, 14.02, 0.06, LIGHT, 0.3), course(ATTIC, 14.55, 14.74, 0.14, CARVED, 0.6), course(ATTIC, 14.74, 15.05, 0.44, LIGHT), course(ATTIC, 15.05, 15.2, 0.5, CARVED), course(ATTIC, 15.2, 15.57, 0.03, WALL, 0.42),
  ...([[13.92 + RAISE, 14.02 + RAISE, 0.06, LIGHT], [14.55 + RAISE, 14.74 + RAISE, 0.14, CARVED], [14.74 + RAISE, 15.05 + RAISE, 0.44, LIGHT], [15.05 + RAISE, 15.2 + RAISE, 0.5, CARVED], [15.2 + RAISE, 15.57 + RAISE, 0.03, WALL]] as const)
    .map(([y0, y1, out, colour]) => box(MIDDLE - out, w1 - out, BAY + 0.6, w2 + out, y0, y1, colour)),
  course(WITH_PORCH, CAP - 0.02, CAP + 0.01, -0.03, LINING, 0.88), course(WITH_PORCH, 11.45, 11.48, 0.41, LINING, 0.3), course(ATTIC, 14.72, 14.75, 0.43, LINING, 0.3), box(MIDDLE - 0.43, w1 - 0.43, BAY + 0.6, w2 + 0.43, 14.72 + RAISE, 14.75 + RAISE, LINING),
];

const A = 0.1;
const attics: RoofPart[] = [
  stone([[N_E[1] + 0.1, N_MID + A], [N_E[0] - 0.1, N_MID + A]], 11.7, 14.9, 0.75), stone([[S_E[0] - 0.1, S_MID - A], [S_E[1] + 0.1, S_MID - A]], 11.7, 14.9, 0.75),
  stone([[WING + A, 1.8], [WING + A, w0 + 0.05]], 11.7, 14.9, 0.75), stone([[WING + A, w3 - 0.05], [WING + A, 56]], 11.7, 14.9, 0.75),
  stone([[-1.2, w1 + 0.02], [MIDDLE + 0.02, w1 + 0.02], [MIDDLE + 0.02, w2 - 0.02], [-1.2, w2 - 0.02]], 11.7, 15.1, 0.4),
];

const N1 = N(N_END), S1 = S(S_END), CE = 34;
const piers: RoofPart[] = [
  ...pier([[2.2, 0.47], [2.2, N_END], [WING, N_END], [WING, N_END + PIER], [1.15, N_END + PIER]], [WING, N_END, 2.2, N_END + PIER]),
  ...pier([[1.15, S_END - PIER], [WING, S_END - PIER], [WING, S_END], [2.2, S_END], [2.2, S_END - 0.12]], [WING, S_END - PIER, 2.2, S_END]),
  ...pier([[1.15, w0 - 0.62], [WING, w0 - 0.62], [WING, w0]], [WING, w0 - 0.62, 1.2, w0]), ...pier([[WING, w3], [WING, w3 + 0.62], [1.15, w3 + 0.62]], [WING, w3, 1.2, w3 + 0.62]),
  ...pier([[1.15, w0], [BAY, w0], [BAY, w0 + 1.7], [BAY + SKIN, w0 + 1.7]], [BAY, w0, 0.2, w0 + 1.7]), ...pier([[BAY + SKIN, w3 - 1.7], [BAY, w3 - 1.7], [BAY, w3], [1.15, w3]], [BAY, w3 - 1.7, 0.2, w3]),
  ...pier([[BAY + SKIN, w1 - 0.9], [BAY, w1 - 0.9], [BAY, w1]], [BAY, w1 - 0.9, -1.3, w1 + 0.1]), ...pier([[BAY, w2], [BAY, w2 + 0.9], [BAY + SKIN, w2 + 0.9]], [BAY, w2 - 0.1, -1.3, w2 + 0.9]),
  ...pier([[-1.5, w1], [MIDDLE, w1], [MIDDLE, w1 + 1], [PORCH_WALL, w1 + 1]], [MIDDLE, w1, -1.7, w1 + 1]), ...pier([[PORCH_WALL, w2 - 1], [MIDDLE, w2 - 1], [MIDDLE, w2], [-1.5, w2]], [MIDDLE, w2 - 1, -1.7, w2]),
  ...pier([[END, 1.5], [END, N_END], [32.3, N_END], [32.3, 0.47]], [32.3, N_END, END, 1.5]), ...pier([[26.55, 0.47], [26.55, N_END], [N_E[1], N_END], [N_E[1], 1.67]], [N_E[1], N_END, 26.55, 1.2]),
  ...pier([[N_E[0], 1.67], [N_E[0], N_END], [8, N_END], [8, 0.47]], [8, N_END, N_E[0], 1.2]),
  ...pier([[N_E[1], N_MID], [24.65, N_MID], [24.65, 1.67]], [24.65, N_MID, N_E[1], 1.6]), ...pier([[9.9, 1.67], [9.9, N_MID], [N_E[0], N_MID]], [N_E[0], N_MID, 9.9, 1.6]),
  ...pier([[32.3, S_END - 0.12], [32.3, S_END], [END, S_END], [END, 56.3]], [32.3, 56.3, END, S_END]), ...pier([[S_E[1], 56.1], [S_E[1], S_END], [26.4, S_END], [26.4, S_END - 0.12]], [S_E[1], 56.5, 26.4, S_END]),
  ...pier([[7.55, S_END - 0.12], [7.55, S_END], [S_E[0], S_END], [S_E[0], 56.1]], [7.55, 56.5, S_E[0], S_END]),
  ...pier([[24.5, 56.1], [24.5, S_MID], [S_E[1], S_MID]], [24.5, 56.2, S_E[1], S_MID]), ...pier([[S_E[0], S_MID], [9.45, S_MID], [9.45, 56.1]], [S_E[0], 56.2, 9.45, S_MID]),
];
const WING_COLUMNS = [4.56, 7.67, 10.79], WING_WINDOWS = [3, 6.12, 9.23, 12.35], M = PORTICO.axis, mirror = (s: number): number => 2 * M - s;
const N_COLUMNS = [12.48, 15.68, 18.87, 22.06], N_WINDOWS = [10.93, 14.1, 17.27, 20.44, 23.61], S_COLUMNS = [12.17, 15.37, 18.57, 21.77], S_WINDOWS = [10.57, 13.77, 16.97, 20.17, 23.37];
const columns: RoofPart[] = [
  ...[...WING_COLUMNS, ...WING_COLUMNS.map(mirror)].flatMap((s) => column(W(WING), s, -0.52)), ...COLUMNS.flatMap((s) => column(W(PORTICO.column), s, 0)),
  ...N_COLUMNS.flatMap((e) => column(N(N_MID), CE - e, -0.5)), ...S_COLUMNS.flatMap((e) => column(S(S_MID), e, -0.5)),
];

const LOW: ES[][] = [[...EAST_BIT, [BAY, w1 + 0.3]], [[BAY, w2 - 0.3], ...SOUTH_BIT]];
const grating = (F: Face, s: number, w: number): RoofPart[] => [{ ...bar(F, s - w / 2, s + w / 2, 0.22, 0.72, 0.03, BRONZE), glass: '#4a4c49', bands: [{ from: F.at3(s, 0.03, 0.29), to: F.at3(s, 0.03, 0.65), width: w - 0.14 }] } as RoofPart];
const basement: RoofPart[] = [
  ...LOW.flatMap((path) => [stone(straight(path, 0.28), -0.25, LEDGE - 0.16, 1.1, BASE), course(path, LEDGE - 0.17, LEDGE, 0.36, BASE)]), course(CENTRE, LEDGE - 0.17, LEDGE, 0.1, BASE, 0.6),
  ...[3, 6.12].flatMap((s) => grating(W(WING - 0.28), s, 1.05)), ...[mirror(6.12), mirror(9.23)].flatMap((s) => grating(W(WING - 0.28), s, 1.05)),
  ...[5.1, 29.37].flatMap((e) => grating(N(N_END - 0.28), CE - e, 1.5)), ...S_WINDOWS.flatMap((e) => grating(S(S_MID + 0.28), e, 1.2)), ...[4.9, 29.3].flatMap((e) => grating(S(S_END + 0.28), e, 1.5)),
  F_box(W(-0.55), 7.4, 14, 0, 1.02, 0.12, CONCRETE), box(-0.55, 7.4, 0.05, 7.55, 0, 1.02, CONCRETE), box(-0.6, 7.3, 0.05, w0 - 0.4, 0.86, 0.9, SHADE),
];
function F_box(F: Face, s0: number, s1: number, y0: number, y1: number, out: number, colour: string): RoofPart { return bar(F, s0, s1, y0, y1, out, colour, -0.08); }

function sash(F: Face, s: number, w: number, y0: number, y1: number, o: { transom?: number; bars?: readonly number[]; rail?: number; colour?: string } = {}): RoofPart[] {
  const { transom, bars = [], rail, colour = SASH } = o, b = 0.07, top = transom ?? y1;
  return [
    { ...bar(F, s - w / 2, s + w / 2, y0, y1, 0.03, colour), glass: GLASS, bands: [{ from: F.at3(s, 0.03, y0 + b), to: F.at3(s, 0.03, y1 - b), width: w - 2 * b }] } as RoofPart,
    ...nearOnly([
      ...[-1, 1].map((k) => bar(F, s + k * (w / 2 - b / 2) - b / 2, s + k * (w / 2 - b / 2) + b / 2, y0, y1, 0.11, colour)),
      ...(transom === undefined ? [] : [bar(F, s - w / 2, s + w / 2, transom, transom + 0.13, 0.14, colour)]),
      ...bars.map((q) => bar(F, s - w / 2 + q * w - 0.03, s - w / 2 + q * w + 0.03, y0, top, 0.11, colour)),
      ...(rail === undefined ? [] : [bar(F, s - w / 2, s + w / 2, rail, rail + 0.06, 0.12, colour)]),
    ]),
  ];
}
interface Light { at: number; w: number; bars: readonly number[] }
const SINGLE: Light[] = [{ at: 0, w: 1.13, bars: [0.5] }], WIDE: Light[] = [{ at: 0, w: 1.5, bars: [0.25, 0.75] }];
const TRIPLE: Light[] = [{ at: -1.68, w: 0.75, bars: [] }, { at: 0, w: 1.53, bars: [0.24, 0.76] }, { at: 1.68, w: 0.75, bars: [] }];
const sill = (F: Face, s: number, half: number, y: number, feet: readonly number[]): RoofPart[] => [
  bar(F, s - half, s + half, y - 0.14, y, 0.2, LIGHT), ...nearOnly([bar(F, s - half - 0.03, s + half + 0.03, y - 0.05, y, 0.24, LIGHT), bar(F, s - half + 0.01, s + half - 0.01, y - 0.15, y - 0.135, 0.17, LINING), ...feet.map((k) => bar(F, s + k - 0.11, s + k + 0.11, y - 0.3, y - 0.14, 0.15, LIGHT))]),
];
const LOW_SILL = 2.42, LOW_HEAD = 5.12, HIGH_SILL = 7.1, HIGH_HEAD = 9.44;
const feetOf = (lights: readonly Light[], half: number): number[] => (lights.length === 1 ? [-half + 0.22, half - 0.22] : [-half + 0.22, -1.02, -0.78 - 0.02, 0.8, 1.02, half - 0.22]);
function lower(F: Face, s: number, lights: readonly Light[], cornice = true): RoofPart[] {
  const last = lights.at(-1)!, half = last.at + last.w / 2, posts = [-half - 0.17, ...(lights.length === 1 ? [] : [-1.03, 1.03]), half + 0.17];
  return [
    ...lights.flatMap((l) => sash(F, s + l.at, l.w, LOW_SILL, LOW_HEAD, { transom: 4.42, bars: l.bars, rail: 3.9 })), ...sill(F, s, half + 0.42, LOW_SILL, feetOf(lights, half + 0.42)),
    bar(F, s - half - 0.3, s + half + 0.3, LOW_HEAD, 5.5, 0.1, LIGHT), ...(cornice ? [bar(F, s - half - 0.42, s + half + 0.42, 5.62, 5.82, 0.36, LIGHT)] : []),
    ...nearOnly([
      ...posts.flatMap((q, i) => {
        const w = lights.length > 1 && (i === 1 || i === 2) ? 0.52 : 0.28, shafts = w > 0.4 ? [-0.14, 0.14] : [0];
        return [bar(F, s + q - w / 2, s + q + w / 2, LOW_SILL, LOW_HEAD, 0.09, LIGHT), ...shafts.flatMap((g) => [
          bar(F, s + q + g - 0.1, s + q + g + 0.1, LOW_SILL + 0.2, 4.95, 0.14, LIGHT), bar(F, s + q + g - 0.125, s + q + g + 0.125, 4.93, LOW_HEAD, 0.18, CARVED), bar(F, s + q + g - 0.125, s + q + g + 0.125, LOW_SILL, LOW_SILL + 0.22, 0.17, LIGHT)])];
      }),
      ...(cornice ? [bar(F, s - half - 0.34, s + half + 0.34, 5.5, 5.63, 0.2, CARVED), bar(F, s - half - 0.46, s + half + 0.46, 5.76, 5.83, 0.4, LIGHT), bar(F, s - half - 0.41, s + half + 0.41, 5.61, 5.625, 0.33, LINING)] : []),
    ]),
  ];
}
function upper(F: Face, s: number, lights: readonly Light[]): RoofPart[] {
  const last = lights.at(-1)!, half = last.at + last.w / 2;
  return [
    ...lights.flatMap((l) => sash(F, s + l.at, l.w, HIGH_SILL, HIGH_HEAD, { transom: 8.86, bars: l.bars, rail: 8.35 })), ...sill(F, s, half + 0.4, HIGH_SILL, feetOf(lights, half + 0.4)),
    ...nearOnly([
      ...[-1, 1].map((k) => bar(F, s + k * (half + 0.12) - 0.12, s + k * (half + 0.12) + 0.12, HIGH_SILL, HIGH_HEAD, 0.12, LIGHT)), bar(F, s - half - 0.32, s + half + 0.32, HIGH_HEAD, 9.66, 0.13, LIGHT), bar(F, s - half - 0.24, s + half + 0.24, 9.66, 9.72, 0.17, LIGHT),
      ...(lights.length > 1 ? [-1.115, 1.115].map((q) => bar(F, s + q - 0.23, s + q + 0.23, HIGH_SILL, HIGH_HEAD, 0.1, LIGHT)) : []),
    ]),
  ];
}
const attic = (F: Face, s: number, lights: readonly Light[]): RoofPart[] => {
  const last = lights.at(-1)!, half = last.at + last.w / 2;
  return [
    ...lights.flatMap((l) => sash(F, s + l.at, l.w, 12.08, 13.62, { bars: l.bars })),
    ...nearOnly([...[-1, 1].map((k) => bar(F, s + k * (half + 0.08) - 0.08, s + k * (half + 0.08) + 0.08, 12.02, 13.7, 0.09, LIGHT)), bar(F, s - half - 0.16, s + half + 0.16, 13.62, 13.76, 0.09, LIGHT)]),
  ];
};
const strips = (F: Face, at: readonly (readonly [s: number, w: number])[], out = 0.1): RoofPart[] => nearOnly(at.map(([s, w]) => bar(F, s - w / 2, s + w / 2, 11.9, 13.94, out, LIGHT)));

const wWall = W(WING + RECESS), nWall = N(N_MID + RECESS), sWall = S(S_MID - RECESS), bWall = W(BAY + SKIN), neWall = N(N_END + SKIN), seWall = S(S_END - SKIN), pWall = W(PORCH_WALL);
const wingAttic = W(WING + A), nAttic = N(N_MID + A), sAttic = S(S_MID - A), TWO: Light[] = [{ at: 0, w: 1.45, bars: [0.5] }], ATTIC3: Light[] = [{ at: -1.32, w: 0.66, bars: [] }, { at: 0, w: 1.42, bars: [0.25, 0.75] }, { at: 1.32, w: 0.66, bars: [] }];
const BAYS = [19.07, mirror(19.07)], wingW = [...WING_WINDOWS, ...WING_WINDOWS.map(mirror)];
const windows: RoofPart[] = [
  ...wingW.flatMap((s) => [...lower(wWall, s, SINGLE), ...upper(wWall, s, SINGLE), ...attic(wingAttic, s, TWO)]), ...BAYS.flatMap((s) => [...lower(bWall, s, TRIPLE), ...upper(bWall, s, TRIPLE), ...attic(bWall, s, ATTIC3)]),
  ...[-3.5, 3.5].flatMap((d) => lower(pWall, M + d, SINGLE)), ...[-3.5, 0, 3.5].flatMap((d) => upper(pWall, M + d, SINGLE)),
  ...N_WINDOWS.flatMap((e, i) => [...(i === 2 ? [] : lower(nWall, CE - e, WIDE)), ...upper(nWall, CE - e, WIDE), ...attic(nAttic, CE - e, [{ at: 0, w: 1.55, bars: [1 / 3, 2 / 3] }])]),
  ...S_WINDOWS.flatMap((e) => [...lower(sWall, e, WIDE), ...upper(sWall, e, WIDE), ...attic(sAttic, e, [{ at: 0, w: 1.55, bars: [1 / 3, 2 / 3] }])]),
  ...[5.1, 29.37].flatMap((e) => [...lower(neWall, CE - e, TRIPLE), ...upper(neWall, CE - e, TRIPLE)]), ...[4.9, 29.3].flatMap((e) => [...lower(seWall, e, TRIPLE), ...upper(seWall, e, TRIPLE)]),
  ...strips(wingAttic, [...WING_COLUMNS, ...WING_COLUMNS.map(mirror)].map((s) => [s, 0.9] as const)), ...strips(wingAttic, [[1.9, 0.5], [mirror(1.9), 0.5]]),
  ...strips(bWall, [w0 + 0.75, w3 - 0.75].map((s) => [s, 1.5] as const), SKIN), ...strips(bWall, [w1 - 0.45, w2 + 0.45].map((s) => [s, 0.9] as const), SKIN),
  ...strips(nAttic, N_COLUMNS.map((e) => [CE - e, 0.9] as const)), ...strips(sAttic, S_COLUMNS.map((e) => [e, 0.9] as const)),
  ...strips(neWall, [1.27, 8.65, 25.9, 32.9].map((e) => [CE - e, 1.3] as const), SKIN), ...strips(seWall, [1.27, 8.2, 25.75, 32.9].map((e) => [e, 1.3] as const), SKIN),
  ...nearOnly([bar(wWall, 1.9, w0, LEDGE, LEDGE + 0.32, 0.07, BASE), bar(wWall, w3, 56, LEDGE, LEDGE + 0.32, 0.07, BASE), bar(nWall, CE - N_E[1], CE - 18.3, LEDGE, LEDGE + 0.32, 0.07, BASE), bar(nWall, CE - 16.2, CE - N_E[0], LEDGE, LEDGE + 0.32, 0.07, BASE),
    bar(sWall, S_E[0], S_E[1], LEDGE, LEDGE + 0.32, 0.07, BASE), ...[bWall].flatMap((F) => [bar(F, w0, w1, LEDGE, LEDGE + 0.32, 0.06, BASE), bar(F, w2, w3, LEDGE, LEDGE + 0.32, 0.06, BASE)]),
    bar(neWall, 1, CE - 25.3, LEDGE, LEDGE + 0.32, 0.06, BASE), bar(neWall, CE - 9.2, CE - 0.5, LEDGE, LEDGE + 0.32, 0.06, BASE), bar(seWall, 0.5, 8.8, LEDGE, LEDGE + 0.32, 0.06, BASE), bar(seWall, 25.2, 33.3, LEDGE, LEDGE + 0.32, 0.06, BASE)]),
];

const RAKE = [[0, 0.34, 0.44, LIGHT], [-0.34, 0.12, 0.2, CARVED], [0.05, 0.06, 0.5, '#87897b']] as const;
const gable = (F: Face, s0: number, s1: number): RoofPart[] => raking(F, s0 - 0.46, s1 + 0.46, 14, RAKE, 0.2);
const QP = W(PORTICO.face), p0 = PORTICO.s0 - 0.46, p1 = PORTICO.s1 + 0.46, APEX = 14.05, DEEP = PORTICO.face - MIDDLE;
const TITLE = 'DEPARTMENT OF HOVSEHOLD SCIENCE', SIZE = 0.36;
const arms: RoofPart[] = nearOnly([
  QP.solid([[M - 0.3, 13.02], [M + 0.3, 13.02], [M + 0.32, 12.72], [M + 0.2, 12.42], [M, 12.24], [M - 0.2, 12.42], [M - 0.32, 12.72]], -0.3, -0.12, CARVED),
  QP.solid([[M - 0.23, 12.95], [M + 0.23, 12.95], [M + 0.24, 12.72], [M, 12.34], [M - 0.24, 12.72]], -0.14, -0.1, SHADE),
  bar(QP, M - 0.2, M - 0.02, 12.62, 12.76, -0.06, LIGHT, -0.2), bar(QP, M + 0.02, M + 0.2, 12.62, 12.76, -0.06, LIGHT, -0.2), QP.solid([[M - 0.12, 12.8], [M + 0.12, 12.8], [M + 0.14, 12.92], [M, 13], [M - 0.14, 12.92]], -0.2, -0.06, LIGHT), bar(QP, M - 0.09, M + 0.09, 12.44, 12.56, -0.06, LIGHT, -0.2),
  QP.solid(circle([M, 13.26], 0.21, 9), -0.3, -0.08, CARVED), QP.solid(circle([M - 0.14, 13.2], 0.12, 7), -0.3, -0.04, LIGHT), QP.solid(circle([M + 0.14, 13.2], 0.12, 7), -0.3, -0.04, LIGHT), bar(QP, M - 0.05, M + 0.05, 13.02, 13.12, -0.08, CARVED, -0.3),
  QP.solid([[M - 0.42, 12.12], [M + 0.42, 12.12], [M + 0.42, 12.3], [M - 0.42, 12.3]], -0.3, -0.06, LIGHT),
  ...[-1, 1].flatMap((k) => [QP.solid([[M + k * 0.42, 12.2], [M + k * 0.8, 12.3], [M + k * 0.8, 12.46], [M + k * 0.42, 12.36]], -0.3, -0.1, LIGHT), QP.solid([[M + k * 0.76, 12.18], [M + k * 1.18, 12.22], [M + k * 1.18, 12.4], [M + k * 0.76, 12.36]], -0.3, -0.13, CARVED)]),
]);
const SLOPE = (APEX + 0.06 - CORNICE) / (M - p0);
const pediments: RoofPart[] = [
  ...[[CE - END, CE - N_E[1]], [CE - N_E[0], CE - WING]].flatMap(([a, b]) => gable(N1, a!, b!)), ...[[WING, S_E[0]], [S_E[1], END]].flatMap(([a, b]) => gable(S1, a!, b!)),
  QP.solid([[p0 + 0.5, CORNICE - 0.02], [p1 - 0.5, CORNICE - 0.02], [M, APEX - 0.12]], DEEP, -0.25, WALL), { type: 'scoreLines', faces: [[[p0 + 1.3, 12], [p1 - 1.3, 12], [M, APEX - 0.4]].map(([s, y]) => QP.at3(s!, -0.25, y!))], dir: 'courses', pitch: 0.34, width: 0.02, out: 0.01, colour: JOINTS },
  ...raking(QP, p0, p1, APEX, [[0, 0.34, 0.44, LIGHT], [-0.34, 0.14, 0.2, CARVED]], 0.9),
  ...([[p0, COPPER], [p1, COPPER_NEW]] as const).map(([s, colour]) => QP.solid([[s, CORNICE - 0.04], [s, CORNICE + 0.03], [M, APEX + 0.09], [M, APEX - 0.02]], DEEP - 0.1, 0.5, colour)),
  ...nearOnly([
    ...range(6).flatMap((i) => [-1, 1].map((k): RoofPart => { const t = 0.2 - i * 0.55, s = k < 0 ? p0 : p1, y = CORNICE + 0.03; return QP.solid([[s, y], [s, y + 0.05], [M, y + SLOPE * (M - p0) + 0.05], [M, y + SLOPE * (M - p0)]], t, t + 0.04, k < 0 ? '#7f9e88' : '#94b5a0'); })),
    ...lettering(QP, M - textWidth(TITLE, SIZE) / 2, 10.89, SIZE, TITLE, '#6c6457', { bold: 0.14, t: 0.01, deep: 0.05 }),
  ]),
  ...arms,
];

const PO = PORTICO;
const tube = (a: readonly [e: number, y: number, s: number], b: readonly [e: number, y: number, s: number], colour = RAIL, r = 0.025): RoofPart => {
  const l = Math.hypot(b[0] - a[0], b[2] - a[2]) || 1, ne = (-(b[2] - a[2]) / l) * r, ns = ((b[0] - a[0]) / l) * r;
  return { type: 'crystal', colour, corners: [a, b].flatMap(([e, y, s]) => [-1, 1].flatMap((g) => [-r, r].map((h) => P3(e + g * ne, y + h, s + g * ns)))) };
};
const post = (e: number, s: number, y0: number, y1: number, colour = RAIL, r = 0.028): RoofPart => box(e - r, s - r, e + r, s + r, y0, y1, colour);
function doorCase(F: Face, s: number, half: number, y0: number, head: number, curved: boolean): RoofPart[] {
  const o = half + 0.36;
  return [
    ...[-1, 1].map((k) => bar(F, s + k * (half + 0.18) - 0.18, s + k * (half + 0.18) + 0.18, y0, head, 0.13, LIGHT)), bar(F, s - o, s + o, head, head + 0.46, 0.13, LIGHT), bar(F, s - o - 0.2, s + o + 0.2, head + 0.52, head + 0.7, 0.42, LIGHT),
    ...nearOnly([
      ...[-1, 1].flatMap((k) => [bar(F, s + k * (half + 0.045) - 0.045, s + k * (half + 0.045) + 0.045, y0, head, 0.17, CARVED), bar(F, s + k * (o - 0.04) - 0.04, s + k * (o - 0.04) + 0.04, y0, head + 0.46, 0.17, CARVED),
        ...range(8).map((i) => F.solid(circle([s + k * (half + 0.18), y0 + 0.35 + i * 0.42], 0.055, 6), 0.1, 0.16, CARVED)),
        F.solid([[s + k * (o + 0.02), head - 0.1], [s + k * (o + 0.18), head - 0.1], [s + k * (o + 0.18), head + 0.52], [s + k * (o + 0.02), head + 0.52]], -0.05, 0.26, CARVED), F.solid(circle([s + k * (o + 0.1), head - 0.08], 0.09, 8), -0.05, 0.2, CARVED)]),
      ...range(5).map((i) => F.solid(circle([s + ((i - 2) * half) / 2.3, head + 0.26], 0.07, 6), 0.1, 0.17, CARVED)), bar(F, s - o - 0.1, s + o + 0.1, head + 0.46, head + 0.53, 0.28, CARVED), bar(F, s - o - 0.19, s + o + 0.19, head + 0.51, head + 0.525, 0.39, LINING),
      ...(curved ? [F.solid([...range(9).map((i): Pt => { const q = -1 + i / 4; return [s + q * (o + 0.12), head + 0.7 + 0.3 * (1 - q * q)]; }), [s + o + 0.12, head + 0.69], [s - o - 0.12, head + 0.69]], -0.05, 0.3, CARVED)] : [bar(F, s - o - 0.05, s + o + 0.05, head + 0.7, head + 0.84, 0.3, CARVED)]),
    ]),
  ];
}
function doorway(F: Face, s: number, w: number, y0: number, top: number, head: number, colour: string, glazed: boolean): RoofPart[] {
  const pane = (a: number, b: number, y: number, z: number, out = 0.08): RoofPart => ({ ...bar(F, a - 0.05, b + 0.05, y - 0.05, z + 0.05, out, colour), glass: GLASS, bands: [{ from: F.at3((a + b) / 2, out, y), to: F.at3((a + b) / 2, out, z), width: b - a }] }) as RoofPart;
  return [
    bar(F, s - w / 2, s + w / 2, y0, top, 0.05, colour), pane(s - w / 2 + 0.1, s + w / 2 - 0.1, top + 0.32, head - 0.08), bar(F, s - w / 2, s + w / 2, top, top + 0.26, 0.15, CARVED),
    ...[-1, 1].map((k) => { const c = (k * w) / 4; return glazed ? pane(s + c - w / 4 + 0.16, s + c + w / 4 - 0.16, y0 + 1, top - 0.2) : pane(s + c - w / 4 + 0.2, s + c + w / 4 - 0.2, top - 0.55, top - 0.2); }),
    ...nearOnly([
      bar(F, s - 0.02, s + 0.02, y0, top, 0.075, '#2a1a12'),
      ...[-1, 1].flatMap((k) => {
        const a = s + (k < 0 ? -w / 2 + 0.14 : 0.14), b = a + w / 2 - 0.28;
        return [...(glazed ? [bar(F, a - 0.08, b + 0.08, y0 + 0.08, y0 + 0.4, 0.07, '#4e6b57')] : [bar(F, a, b, y0 + 0.2, y0 + 0.95, 0.075, '#4b2b1a'), bar(F, a, b, y0 + 1.08, top - 0.72, 0.075, '#4b2b1a')]), bar(F, s + k * 0.12 - 0.02, s + k * 0.12 + 0.02, y0 + 1, y0 + 1.3, 0.12, '#a8956a')];
      }),
    ]),
  ];
}
const cheek = (s: number): RoofPart => ({ type: 'crystal', colour: BASE, corners: [s - 0.42, s + 0.42].flatMap((q) => [P3(PO.front, 0.3, q), P3(PO.front, 0.98, q), P3(PO.front - 0.12, 0.92, q), P3(PO.foot + 0.12, 0.46, q), P3(PO.foot + 0.08, 0.3, q)]) });
const HANDRAIL = M - 0.35;
const portico: RoofPart[] = [
  box(PO.floor, w1 - 0.02, PORCH_WALL, w2 + 0.1, LEDGE - 0.25, LEDGE + 0.01, PAVING), box(MIDDLE - 0.36, w1 - 0.3, -1.5, w1 + 0.02, LEDGE - 0.25, LEDGE + 0.005, PAVING),
  ...COLUMNS.flatMap((s) => [box(PO.front, s - PO.half, PO.back, s + PO.half, 0, LEDGE - 0.15, BASE), box(PO.front - 0.05, s - PO.half - 0.05, PO.back, s + PO.half + 0.05, LEDGE - 0.16, LEDGE + 0.012, LIGHT)]), ...COLUMNS.slice(1, 3).map(cheek),
  ...[0, 1].map((i) => box(PO.foot + i * TREAD, COLUMNS[0]! - 0.8, PO.front + 0.4, COLUMNS[3]! + 0.8, 0, RISER * (i + 1), PAVING)),
  ...OPENINGS.flatMap(([a, b], o) => (o === 2 ? [2, 3] : [2, 3, 4, 5]).map((i) => box(PO.foot + i * TREAD, a - 0.02, PO.floor + 0.05, b + 0.02, 0, RISER * (i + 1), PAVING))),
  ...nearOnly(OPENINGS.flatMap(([a, b], o) => (o === 2 ? [2, 3] : [2, 3, 4, 5]).map((i) => box(PO.foot + i * TREAD - 0.012, a, PO.foot + i * TREAD, b, RISER * (i + 1) - 0.05, RISER * (i + 1) - 0.02, SHADE)))),
  box(SLAB, OPENINGS[2]![0] - 0.02, PO.floor + 0.1, OPENINGS[2]![1] + 0.02, LEDGE - 0.28, LEDGE + 0.014, '#b9b6ac'),
  box(PO.face + 0.9, PO.s0 + 0.9, MIDDLE + 0.3, PO.s1 - 0.9, 10.6, 10.7, LINING),
  ...doorway(pWall, M, 1.8, LEDGE + 0.01, 3.98, 4.74, DOOR, false), ...doorCase(pWall, M, 0.93, LEDGE + 0.01, 4.74, true),
  ...nearOnly([-1, 1].flatMap((k) => [bar(pWall, M + k * 1.62 - 0.09, M + k * 1.62 + 0.09, 3.05, 3.5, 0.2, IRON), bar(pWall, M + k * 1.62 - 0.06, M + k * 1.62 + 0.06, 3.1, 3.42, 0.22, '#c9c3a8')])),
  tube([PO.floor + 0.35, LEDGE + 0.92, HANDRAIL], [PO.foot + 0.12, RISER + 0.9, HANDRAIL]), tube([PO.floor + 0.35, LEDGE + 0.5, HANDRAIL], [PO.foot + 0.12, RISER + 0.48, HANDRAIL]), ...nearOnly([post(PO.floor + 0.35, HANDRAIL, LEDGE, LEDGE + 0.94), post(PO.foot + 0.14, HANDRAIL, RISER, RISER + 0.92), post(PO.foot + 0.95, HANDRAIL, RISER * 3, 1.5)]),
];

const RA = RAMP, deck = (s0: number, y0: number, s1: number, y1: number, e0: number, e1: number, colour = PAVING): RoofPart => ({ type: 'crystal', colour, corners: [[s0, y0], [s1, y1]].flatMap(([s, y]) => [e0, e1].flatMap((e) => [P3(e, -0.2, s!), P3(e, y!, s!)])) });
function railing(path: readonly (readonly [e: number, y: number, s: number])[], o: { glass?: boolean; gap?: number } = {}): RoofPart[] {
  const { glass = false, gap = 1.35 } = o;
  return path.slice(1).flatMap((b, i) => {
    const a = path[i]!, l = Math.hypot(b[0] - a[0], b[2] - a[2]), n = Math.max(1, Math.round(l / gap)), at = (k: number, h: number): [number, number, number] => [a[0] + ((b[0] - a[0]) * k) / n, a[1] + ((b[1] - a[1]) * k) / n + h, a[2] + ((b[2] - a[2]) * k) / n];
    return [tube(at(0, 1.02), at(n, 1.02)), ...(glass ? [tube(at(0, 0.12), at(n, 0.12)), tube(at(0, 0.55), at(n, 0.55), '#a9b4b3', 0.012), { type: 'crystal' as const, colour: '#b4bfbd', corners: [at(0, 0.2), at(n, 0.2)].flatMap(([e, y, s]) => [0, 0.7].flatMap((h) => [-0.008, 0.008].map((g) => P3(e + g, y + h, s + g)))) }]
      : [tube(at(0, 0.72), at(n, 0.72))]), ...nearOnly(range(n + (i === path.length - 2 ? 1 : 0)).map((k) => { const [e, y, s] = at(k, 0); return post(e, s, y - 0.05, y + 1.03); }))];
  });
}
const RAMP_FROM = 38.05, RAMP_AT = (s: number): number => (RA.level * (s - RA.foot)) / (RA.turn - RA.foot);
const curve: ES[] = [...LEVEL.slice(0, 7)];
const ramp: RoofPart[] = [
  box(RA.landing, w2 + 0.09, RA.wall + 0.03, RA.head, 0, LEDGE + 0.01, PAVING), deck(RA.head, LEDGE + 0.01, RA.turn, RA.level, RA.back, RA.wall + 0.03), deck(RAMP_FROM, RAMP_AT(RAMP_FROM), RA.turn, RA.level, RA.out, RA.in), ...range(4).map((i) => box(RA.out, RA.foot + (i * (RAMP_FROM - RA.foot)) / 4, RA.in, RAMP_FROM + (i === 3 ? 0 : 0.02), 0, RAMP_AT(RA.foot + ((i + 0.6) * (RAMP_FROM - RA.foot)) / 4), PAVING)), over(LEVEL, 0, RA.level + 0.005, PAVING),
  box(RA.in, RA.head, RA.in + 0.14, RA.turn, 0, 0.78, LOW_WALL), box(RA.back - 0.14, RA.head, RA.back, RA.turn, 0, 0.78, LOW_WALL), box(RA.in, RA.turn - 0.14, RA.back, RA.turn, 0, 0.78, LOW_WALL), box(RA.in, RA.head, RA.back, RA.head + 0.14, 0, 0.78, LOW_WALL),
  box(RA.in + 0.1, RA.head + 0.1, RA.back - 0.1, RA.turn - 0.1, 0.4, 0.72, SOIL), box(RA.landing - 0.02, w2 + 0.09, RA.landing + 0.2, RA.head + 0.02, 0, LEDGE - 0.12, LOW_WALL),
  ...range(9).map((i): RoofPart => { const s = 37.85 + i * 0.74, h = [0.42, 0.55, 0.36, 0.5, 0.6, 0.4, 0.52, 0.45, 0.38][i]!; return loft([[RA.in + 0.13, s - 0.36], [RA.back - 0.13, s - 0.36], [RA.back - 0.13, s + 0.36], [RA.in + 0.13, s + 0.36]].map(([e, q]) => P(e!, q!)), 0.7, circle(P((RA.in + RA.back) / 2, s), 0.24, 6), 0.72 + h * 0.8, HEDGE[i % 3]!); }),
  ...nearOnly(range(27).map((i) => { const s = 37.75 + i * 0.235, e = (RA.in + RA.back) / 2 + 0.12 * ((i * 7) % 3 - 1), y = 1 + 0.07 * ((i * 5) % 4); return loft(circle(P(e, s), 0.05, 4), y, circle(P(e, s), 0.02, 4), y + 0.26, '#7a7396'); })),
  ...railing([[RA.out + 0.08, 0, RA.foot + 0.05], [RA.out + 0.08, RA.level, RA.turn], ...curve.map(([e, s]): [number, number, number] => [Math.min(e + 0.08, -0.1), RA.level, s > 46 ? s - 0.08 : s])]),
  ...railing([[RA.in - 0.05, 0, RA.foot + 0.05], [RA.in - 0.05, RA.level, RA.turn]]), ...railing([[RA.back + 0.05, RA.level, RA.turn], [RA.back + 0.05, LEDGE, RA.head]]), ...railing([[RA.wall - 0.07, RA.level, RA.turn - 0.6], [RA.wall - 0.07, LEDGE, RA.head]]),
  ...railing([[RA.back + 0.05, LEDGE, RA.head - 0.06], [RA.landing + 0.08, LEDGE, RA.head - 0.06], [RA.landing + 0.08, LEDGE, COLUMNS[3]! + 0.85]], { glass: true }), ...railing([[SLAB + 0.1, LEDGE, OPENINGS[2]![1] - 0.05], [SLAB + 0.1, LEDGE, OPENINGS[2]![0] + 0.05]], { glass: true }),
  box(-3.92, 35.15, -3.86, 36.35, 0.85, 1.95, '#5d6c79'), ...nearOnly([post(-3.89, 35.17, 0, 1.98, '#3c464e', 0.04), post(-3.89, 36.33, 0, 1.98, '#3c464e', 0.04), ...lettering(line([-3.92, 35.15], [-3.92, 36.35], inside), 0.02, 1.62, 0.1, 'LILLIAN MASSEY', '#e6e8e6', { bold: 0.32, t: 0, deep: 0.05 }), ...lettering(line([-3.92, 35.15], [-3.92, 36.35], inside), 0.02, 1.44, 0.13, 'BUILDING', '#e6e8e6', { bold: 0.32, t: 0, deep: 0.05 }), ...range(4).map((i) => bar(line([-3.92, 35.15], [-3.92, 36.35], inside), 0.12, 0.95 - i * 0.1, 1.32 - i * 0.1, 1.345 - i * 0.1, 0.012, '#c4cbce', -0.01)), ...lettering(line([-3.92, 35.15], [-3.92, 36.35], inside), 0.13, 0.9, 0.12, 'I25', '#e6e8e6', { bold: 0.17, t: 0, deep: 0.05 })]),
  box(-4.6, 48.75, -2.5, 49.2, 0.36, 0.5, LIGHT), box(-4.5, 48.8, -4.2, 49.15, 0, 0.37, LOW_WALL), box(-2.9, 48.8, -2.6, 49.15, 0, 0.37, LOW_WALL),
];

const hedges: RoofPart[] = HEDGES.flatMap(([e0, s0, e1, s1], h) => {
  const n = Math.round((s1 - s0) / 1.6), d = (s1 - s0) / n;
  return [
    box(e0 - 0.05, s0 - 0.05, e1, s1 + 0.05, 0, 0.16, LOW_WALL), box(e0 + 0.05, s0 + 0.05, e1, s1 - 0.05, 0.1, 0.24, SOIL),
    ...range(n).map((i) => { const a = s0 + 0.12 + i * d, b = a + d - 0.02, y = 0.98 + 0.06 * ((i * 7) % 3); return loft([P(e0 + 0.12, a), P(e1 - 0.08, a), P(e1 - 0.08, b), P(e0 + 0.12, b)], 0.2, [P(e0 + 0.22, a + 0.05), P(e1 - 0.2, a + 0.05), P(e1 - 0.2, b - 0.05), P(e0 + 0.22, b - 0.05)], y, HEDGE[(i + h) % 3]!); }),
    ...nearOnly(range(n * 9).map((i) => { const e = e0 + 0.25 + ((i * 0.618) % 1) * (e1 - e0 - 0.5), s = s0 + 0.3 + ((i * 0.3819) % 1) * (s1 - s0 - 0.6), r = 0.14 + 0.05 * (i % 3); return loft(circle(P(e, s), r, 5, i), 0.92, circle(P(e, s), r * 0.7, 5, i), 1.04 + 0.03 * (i % 4), HEDGE[(i + 1) % 3]!); })),
  ];
});

const H = SHOP, up = H.sill / H.n, NW = nWall, C = CE - H.e;
const shop: RoofPart[] = [
  ...range(H.n).map((i) => box(H.e - H.half, H.head - (H.n - 1 - i) * H.tread, H.e + H.half, i === H.n - 1 ? N_MID + RECESS : H.head - (H.n - 2 - i) * H.tread + 0.15, 0, up * (i + 1), PAVING)), box(H.e - 1.1, H.head - 7 * H.tread - H.tread, H.e + 1.1, H.head - 7 * H.tread + 0.1, -0.2, 0.02, PAVING),
  ...doorway(NW, C, 1.53, H.sill, 4.2, 5.12, RED, true), ...doorCase(NW, C, 0.8, H.sill, 5.12, false),
  ...[-1, 1].flatMap((k) => {
    const e = H.e + k * (H.half - 0.06), top = H.head - 0.1, foot = H.head - 7 * H.tread + 0.1;
    const area: [number, number, number][] = [[H.e + k * 1.12, 0, 0.42], [H.e + k * 1.12, 0, -0.62], [H.e + k * 2.35, 0, -0.62], [H.e + k * 2.35, 0, 0.42]];
    return [
      tube([e, H.sill + 0.92, 1.4], [e, H.sill + 0.92, top], IRON), tube([e, H.sill + 0.92, top], [e, up + 0.9, foot], IRON), tube([e, H.sill + 0.12, top], [e, up + 0.12, foot], IRON, 0.02),
      ...area.slice(1).flatMap((b, i) => [tube([area[i]![0], 0.95, area[i]![2]], [b[0], 0.95, b[2]], IRON), tube([area[i]![0], 0.1, area[i]![2]], [b[0], 0.1, b[2]], IRON, 0.018)]),
      ...nearOnly([
        ...range(8).map((i) => { const s = top - (i * (top - foot)) / 7, y = up * (8 - i); return post(e, s, y - 0.02, y + 0.92, IRON, 0.014); }), post(e, 1.4, H.sill, H.sill + 0.92, IRON, 0.02),
        ...area.slice(1).flatMap((b, i) => { const a = area[i]!, n = Math.round(Math.hypot(b[0] - a[0], b[2] - a[2]) / 0.14); return range(n + 1).map((j) => post(a[0] + ((b[0] - a[0]) * j) / n, a[2] + ((b[2] - a[2]) * j) / n, 0, 0.95, IRON, 0.012)); }),
      ]),
    ];
  }),
  ...[1, 2].map((i) => box(N_COLUMNS[i]! - 0.05, 0.2, N_COLUMNS[i]! + 0.05, 0.85, 5.1, 8.3, '#d6d4cd')), ...nearOnly([...[1, 2].flatMap((i) => [5.06, 8.3].map((y) => box(N_COLUMNS[i]! - 0.02, 0.15, N_COLUMNS[i]! + 0.02, 0.95, y, y + 0.04, IRON))),
    bar(N1, CE - 26.2, CE - 25.7, 2.4, 3, 0.05, BRONZE), bar(N(N_END - 0.28), CE - 24.9, CE - 24.5, 0.4, 0.62, 0.16, '#8a2f28'), ...N_WINDOWS.map((e) => bar(nWall, CE - e - 0.14, CE - e + 0.14, 6.35, 6.5, 0.32, IRON))]),
  ...nearOnly([9.6, 12.3].map((s) => bar(W(WING - 0.28), s - 7, s - 6.7, 0.5, 0.95, 0.2, DUCT))),
];

const rearWindow = (F: Face, s: number, y: number, w: number, h: number): RoofPart[] => [...sash(F, s, w, y, y + h, { bars: w > 1 ? [0.5] : [], rail: y + h * 0.5 }), bar(F, s - w / 2 - 0.12, s + w / 2 + 0.12, y + h, y + h + 0.24, 0.06, LIGHT), bar(F, s - w / 2 - 0.1, s + w / 2 + 0.1, y - 0.14, y, 0.1, LIGHT)];
const FLOORS = [[2.3, 2.2], [7, 2.1], [11.9, 1.6]] as const;
const TRUE_COURT: ES[] = straight(COURT, 0.1), at = (i: number): Face => { const a = TRUE_COURT[i]!, b = TRUE_COURT[i + 1]!, l = Math.hypot(b[0] - a[0], b[1] - a[1]); return line(a, b, P((a[0] + b[0]) / 2 + (b[1] - a[1]) / l, (a[1] + b[1]) / 2 - (b[0] - a[0]) / l)); };
const grid = (i: number, n: number, w = 1.05, floors: readonly number[] = [0, 1, 2]): RoofPart[] => { const F = at(i); return floors.flatMap((f) => range(n).flatMap((k) => rearWindow(F, ((k + 0.5) * F.length) / n, FLOORS[f]![0], w, FLOORS[f]![1]))); };
const rear: RoofPart[] = [
  { type: 'wallCourse', path: TRUE_COURT.map((p) => P(...p)), y: -0.2, height: 15.35, depth: 0.12, colour: BRICK, surface: 'brick', mortar: BRICK_JOINT },
  { type: 'wallCourse', path: straight(COURT, 0.14).map((p) => P(...p)), y: 15.1, height: 0.35, depth: 0.42, colour: '#a59e90', surface: 'none', closed: true },
  ...grid(0, 4), ...grid(1, 1), ...grid(5, 3, 1.2), ...grid(10, 3, 1.2), ...grid(13, 3, 1.2, [1, 2]), ...grid(15, 1), ...grid(16, 4),
  ...(() => { const F = at(13); return [...rearWindow(F, F.length * 0.52, 2.3, 1.2, 2.2), ...rearWindow(F, F.length * 0.84, 2.3, 1.2, 2.2), bar(F, 1, 2.2, 0, 2.3, 0.06, '#4b4f50')]; })(),
  ...[SERVICE].flatMap((o) => { const [a, , c] = [o[0]!, o[1]!, o[2]!]; return [box(a[0] - 0.12, a[1] - 0.12, c[0] + 0.12, c[1] + 0.12, 0, 3.05, BRICK), box(a[0] - 0.2, a[1] - 0.2, c[0] + 0.2, c[1] + 0.2, 3.02, 3.22, '#6d5a4a'),
    { type: 'crystal' as const, colour: '#8d9290', glass: SKY, corners: [[27.4, 26.4], [28.8, 26.4], [28.8, 35.2], [27.4, 35.2]].flatMap(([e, s]) => [P3(e!, 3.2, s!)]).concat([P3(28.1, 3.75, 26.4), P3(28.1, 3.75, 35.2)]), bands: [{ from: P3(27.75, 3.48, 26.6), to: P3(27.75, 3.48, 35), width: 0.7 }, { from: P3(28.45, 3.48, 26.6), to: P3(28.45, 3.48, 35), width: 0.7 }] }]; }),
];

const R0 = 15, unit = (e0: number, s0: number, e1: number, s1: number, h: number, colour = UNIT, y = R0): RoofPart => box(e0, s0, e1, s1, y - 0.05, y + h, colour);
function skylight(e0: number, s0: number, e1: number, s1: number, h: number, kerb = 0.35): RoofPart[] {
  const de = e1 - e0, ds = s1 - s0, q = Math.min(de, ds) / 2, m: [number, number][] = de > ds ? [[e0 + q, s0 + q], [e1 - q, s0 + q]] : [[e0 + q, s0 + q], [e0 + q, s1 - q]], y = R0 + kerb;
  const mid = (e: number, s: number) => P3(e, y + h * 0.5, s);
  const long = de > ds ? [[(e0 + e1) / 2, s0 + q / 2], [(e0 + e1) / 2, s1 - q / 2]] : [[e0 + q / 2, (s0 + s1) / 2], [e1 - q / 2, (s0 + s1) / 2]], run = Math.max(de, ds) / 2 - q * 0.6;
  return [unit(e0 - 0.1, s0 - 0.1, e1 + 0.1, s1 + 0.1, kerb, PALE), {
    type: 'crystal', colour: '#a9b0ae', glass: SKY, corners: [...rect(e0, s0, e1, s1).map(([e, s]) => P3(e, y, s)), ...m.map(([e, s]) => P3(e, y + h, s))],
    bands: long.map(([e, s]) => ({ from: de > ds ? mid(e! - run, s!) : mid(e!, s! - run), to: de > ds ? mid(e! + run, s!) : mid(e!, s! + run), width: q * 1.1 })),
  }];
}
const roof: RoofPart[] = [
  ...skylight(0.6, 23.4, 4.6, 34, 1), ...skylight(8.2, 49.8, 18.9, 53.3, 0.9), ...skylight(26, 7.5, 28.4, 11.3, 0.8), ...skylight(26.1, 46.9, 28.4, 50, 0.7), ...skylight(25.7, 50.6, 27.8, 52.8, 0.7),
  unit(23, 13.7, 25.6, 16.7, 1.1, PALE), loft(rect(22.9, 13.6, 25.7, 16.8).map((p) => P(...p)), R0 + 1.1, [P(24.3, 14.8), P(24.3, 15.6)], R0 + 1.75, '#6f9183'), unit(9.9, 33.9, 12.9, 36.7, 1.2, PALE), loft(rect(9.8, 33.8, 13, 36.8).map((p) => P(...p)), R0 + 1.2, [P(11.4, 34.9), P(11.4, 35.7)], R0 + 1.8, SKY),
  { type: 'wallCourse', path: ([[33.3, 15.3], [33.3, 13.1], [31.4, 13.1], [31.4, 15.3], [33.3, 15.3]] as ES[]).map((p) => P(...p)), y: R0 - 0.1, height: 4.8, depth: 0.4, colour: BRICK, surface: 'brick', mortar: BRICK_JOINT, closed: true }, unit(31.3, 13, 33.4, 15.4, 0.22, COPPER, R0 + 4.7),
  unit(10.4, 12.2, 11.7, 14.9, 1.7, RED_BRICK), unit(10.3, 12.1, 11.8, 15, 0.12, LIGHT, R0 + 1.7), unit(11.8, 26.6, 15.4, 27.4, 1.5, RED_BRICK), unit(11.7, 26.5, 15.5, 27.5, 0.12, LIGHT, R0 + 1.5),
  unit(4.6, 29.5, 7.2, 30.4, 0.8, DUCT), unit(7.1, 27.8, 8.3, 31.8, 1.5), unit(2.8, 16.6, 4.1, 19.4, 1.3), unit(14, 5.5, 15.3, 7.1, 1.2), unit(16.1, 4.9, 17.6, 7.8, 1.5), unit(18.9, 7.3, 21.3, 10, 1.6), unit(27.4, 3.8, 28.9, 6.7, 1.5), unit(28.9, 4.4, 32.2, 5.7, 0.8, DUCT), unit(11.2, 45.2, 15.2, 48, 1.4), unit(12.6, 48, 13.6, 49.7, 0.7, DUCT),
  unit(22.5, 41.2, 24.7, 44.8, 2.5, '#9aa09d'), ...[[21.2, 40.4, 27.1, 40.55], [21.2, 45.65, 27.1, 45.8], [21.2, 40.4, 21.35, 45.8], [26.95, 40.4, 27.1, 45.8]].map(([a, b, c, d]) => unit(a!, b!, c!, d!, 1.9, '#8a8d88')),
  ...nearOnly([
    ...range(6).map((i) => loft(circle(P(23.1 + (i % 2), 41.8 + Math.floor(i / 2) * 1.15), 0.42, 8), R0 + 2.4, circle(P(23.1 + (i % 2), 41.8 + Math.floor(i / 2) * 1.15), 0.42, 8), R0 + 2.62, BRONZE)),
    ...[[9.3, 3.3], [9.2, 8], [7.4, 9], [12.7, 11], [18.3, 11.1], [4.3, 11.2], [6.4, 16.7], [6.6, 20.7], [6.4, 37.9], [6.4, 40.8], [20.6, 16.6], [22.4, 18.2], [18, 17.2], [15.8, 40.5], [8.2, 54.2], [6.5, 49.3], [1.9, 54]].map(([e, s]) => loft(circle(P(e!, s!), 0.18, 6), R0 - 0.02, circle(P(e!, s!), 0.18, 6), R0 + 0.7, '#c9cac6')),
    unit(2.4, 4.15, 27.3, 4.25, 0.2, '#b8a868'), unit(2.25, 4.2, 2.35, 18.4, 0.2, '#b8a868'), unit(21.95, 4.2, 22.05, 10, 0.2, '#b8a868'),
  ]),
  unit(10.3, 18.7, 15.4, 23.5, 0.06, '#9d9f9a'), ...[[10.3, 18.7, 15.4, 18.9], [10.3, 23.3, 15.4, 23.5], [10.3, 18.7, 10.5, 23.5]].map(([a, b, c, d]) => unit(a!, b!, c!, d!, 0.5, PALE)),
];

export default {
  osm: 'w20252184',
  name: 'Lillian Massey Building',
  wall: WALL,
  roof: TAR,
  trim: LIGHT,
  glass: GLASS,
  style: 'blank',
  surface: 'stone',
  mortar: JOINTS,
  doors: [
    { wall: P(PORCH_WALL, M), width: 1.5, height: 3.6, shape: 'rect' },
    { wall: P(H.e, N_MID + RECESS), width: 1.3, height: 3.6, shape: 'rect' },
  ],
  roofParts: [...basement, ...columns, ...piers, ...attics, ...entablature, ...windows, ...pediments, ...portico, ...ramp, ...hedges, ...shop, ...rear, ...roof],
} satisfies BuildingProfile;
