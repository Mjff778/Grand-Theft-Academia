import type { CrystalPoint } from '../appearance/parts/crystal.ts';
import type { BuildingProfile, FacadeRule, LocalXZ, RoofPart } from '../appearance/profile.ts';
import { glazing } from './kit/glass-walls.ts';
import { lettering, textWidth } from './kit/lettering.ts';
import { nearOnly } from './kit/near-only.ts';
import { ANNEX, BAY, COLUMNS, LANDING, LINK, LOW, PLANT, SIGN_BED, STEPS, STOREY, T, TOWER, UPPER_STEPS, rect, uv, type UV } from './kit/sidney-smith-plan.ts';
import { circle, face, loft, type Face } from './kit/stonework.ts';

const LIMESTONE = '#b7ab99', PIER = '#bdb1a0', AGGREGATE = '#cdc8bd', BUFF = '#afa28b', CONCRETE = '#a7a196', DARK_CONCRETE = '#827e77';
const PURPLE = '#655351', BROWN = '#5c4742', BRONZE = '#4d4844', LOUVRE = '#3a3633', SLAT = '#6d6761', WHITE = '#dcdedc', FRAME = '#c3c7c5';
const ALUMINIUM = '#a5abae', RIDGE = '#bcc2c5', DARK_FRAME = '#2d3335', GLASS = '#566876', GREEN_GLASS = '#56706b', BLINDS = '#a3bab2', DARK_GLASS = '#262c2e';
const ROOF = '#5d5954', PAVING = '#b4aea3', TREAD = '#aba497', VOID = '#35332f', COPPER = '#6d9c8d', RAIL = '#a4b3bd', STEEL = '#a6adb1';
const HEDGE = '#42592f', LEAF = '#557038', SOIL = '#4a3f33', CAP = '#ab9883', SCULPTURE = '#475350', PATINA = '#66776a', NAVY = '#22307a', RED = '#8b3427', WOOD = '#6e6152';

function wall(l: UV, r: UV): Face {
  const n = Math.hypot(r[0] - l[0], r[1] - l[1]), du = (r[0] - l[0]) / n, dv = (r[1] - l[1]) / n;
  return face(uv(...l), uv(...r), uv((l[0] + r[0]) / 2 + dv, (l[1] + r[1]) / 2 - du));
}
const box = (u0: number, v0: number, u1: number, v1: number, y0: number, y1: number, colour: string): RoofPart =>
  ({ type: 'block', outline: rect(u0, v0, u1, v1).map(([u, v]) => uv(u, v)), y: y0, height: y1 - y0, colour });
const prism = (side: readonly (readonly [u: number, y: number])[], v0: number, v1: number, colour: string): RoofPart =>
  ({ type: 'crystal', colour, corners: [v0, v1].flatMap((v) => side.map(([u, y]): CrystalPoint => { const [x, z] = uv(u, v); return [x, y, z]; })) });
const prismV = (side: readonly (readonly [v: number, y: number])[], u0: number, u1: number, colour: string): RoofPart =>
  ({ type: 'crystal', colour, corners: [u0, u1].flatMap((u) => side.map(([v, y]): CrystalPoint => { const [x, z] = uv(u, v); return [x, y, z]; })) });
function rim(b: { u0: number; v0: number; u1: number; v1: number }, y: number, h: number, out: number, inner: number, colour: string): RoofPart[] {
  return [
    box(b.u0 - out, b.v0 - out, b.u1 + out, b.v0 + inner, y, y + h, colour), box(b.u0 - out, b.v1 - inner, b.u1 + out, b.v1 + out, y, y + h, colour),
    box(b.u0 - out, b.v0 + inner, b.u0 + inner, b.v1 - inner, y, y + h, colour), box(b.u1 - inner, b.v0 + inner, b.u1 + out, b.v1 - inner, y, y + h, colour),
  ];
}
function rail(path: readonly (readonly [u: number, v: number, y: number])[], posts: readonly (readonly [u: number, v: number, foot: number, head: number])[], colour = RAIL): RoofPart[] {
  const tube = (drop: number, r: number): RoofPart[] => path.slice(1).map((q, i): RoofPart => {
    const p = path[i]!, n = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, a = (-(q[1] - p[1]) / n) * r, b = ((q[0] - p[0]) / n) * r;
    return { type: 'crystal', colour, corners: [p, q].flatMap(([u, v, y]) => [-1, 1].flatMap((k) => [-r, r].map((h): CrystalPoint => { const [x, z] = uv(u + a * k, v + b * k); return [x, y - drop + h, z]; }))) };
  });
  return [...tube(0, 0.04), ...nearOnly([...tube(0.42, 0.025), ...posts.map(([u, v, foot, head]) => box(u - 0.035, v - 0.035, u + 0.035, v + 0.035, foot, head, colour))])];
}
function fence(a: UV, b: UV, y: number, h = 1.05): RoofPart[] {
  const n = Math.hypot(b[0] - a[0], b[1] - a[1]), k = Math.max(1, Math.round(n / 0.32)), at = (i: number): UV => [a[0] + ((b[0] - a[0]) * i) / k, a[1] + ((b[1] - a[1]) * i) / k];
  const du = (b[0] - a[0]) / n, dv = (b[1] - a[1]) / n;
  const bar = (y0: number, y1: number, r: number): RoofPart => ({ type: 'crystal', colour: RAIL, corners: [a, b].flatMap(([u, v]) => [-r, r].flatMap((d) => [y0, y1].map((q): CrystalPoint => { const [x, z] = uv(u - dv * d, v + du * d); return [x, q, z]; }))) });
  return [bar(y + h - 0.06, y + h, 0.035), ...nearOnly([bar(y + 0.08, y + 0.13, 0.025),
    ...Array.from({ length: k + 1 }, (_, i) => { const [u, v] = at(i), r = i % 5 === 0 ? 0.03 : 0.012; return box(u - r, v - r, u + r, v + r, y, y + h - 0.05, RAIL); })])];
}

function line(F: Face, s: number, y: number, size: number, text: string, colour: string, opts: { bold: number; t: number; deep: number }): RoofPart[] {
  const [a = '', b] = text.split('&').map((t) => t.trim()), at = s + textWidth(a, size) + 0.55 * size, w = (opts.bold * size) / 2;
  if (b === undefined) return lettering(F, s, y, size, a, colour, opts);
  const points = [[0.92, 0], [0.18, 0.76], [0.46, 1], [0.7, 0.76], [0.02, 0.26], [0.36, 0], [0.92, 0.46]].map(([x, h]) => [at + x! * size, y + h! * size] as const);
  const and = points.slice(1).map((q, i): RoofPart => { const [x0, y0] = points[i]!, [x1, y1] = q, n = Math.hypot(x1 - x0, y1 - y0), p = (-(y1 - y0) / n) * w, r = ((x1 - x0) / n) * w;
    return F.solid([[x0 + p, y0 + r], [x1 + p, y1 + r], [x1 - p, y1 - r], [x0 - p, y0 - r]], opts.t, opts.t + opts.deep, colour); });
  return [...lettering(F, s, y, size, a, colour, opts), ...and, ...lettering(F, at + 1.5 * size, y, size, b, colour, opts)];
}

const TOP = T + 23.95, HEAD = T + 7.22, FLOOR = T + 4.33;
const N = wall([TOWER.u1, TOWER.v0], [TOWER.u0, TOWER.v0]), S = wall([TOWER.u0, TOWER.v1], [TOWER.u1, TOWER.v1]);
const E = wall([TOWER.u1, TOWER.v1], [TOWER.u1, TOWER.v0]), W = wall([TOWER.u0, TOWER.v0], [TOWER.u0, TOWER.v1]);
const BLANK = { u0: COLUMNS[8]!, u1: COLUMNS[5]! };
const mid = (TOWER.u0 + TOWER.u1) / 2;

const twins = (part: UV, at: UV, length: number, c: number, width: number, height: number, firstSill: number, rows: number): FacadeRule => ({
  parts: [uv(...part)], walls: [uv(...at)], add: true, firstSill, floorHeight: STOREY, rows, window: { shape: 'rect', width, height, spacing: 2 * c, margin: length / 2 - c - width / 2 - 0.15 },
});
const WING: UV = [45, -30], PANE = 3.18;
const towerWindows: FacadeRule[] = [
  { parts: [uv(...WING)], walls: [uv(mid, TOWER.v0)], firstSill: T + 5.05 - TOWER.under, floorHeight: STOREY, rows: 5, window: { shape: 'rect', width: 3.5, height: 2.17, spacing: BAY / 2, margin: 3.2 } },
  twins(WING, [mid, TOWER.v0], N.length, 6.8 * BAY, 3.5, 2.17, T + 5.05 - TOWER.under, 5),
  ...[...Array.from({ length: 10 }, (_, k) => (k + 3.5) * (BAY / 2)), 6.8 * BAY].map((c) => twins(WING, [mid, TOWER.v1], S.length, c, 3.5, 2.17, T + 5.05 - TOWER.under, 5)),
  ...[TOWER.u0, TOWER.u1].flatMap((u): FacadeRule[] => [
    { parts: [uv(...WING)], walls: [uv(u, -29.2)], firstSill: T + 5.05 - TOWER.under, floorHeight: STOREY, rows: 5, window: { shape: 'rect', width: PANE, height: 2.17, spacing: 3.42, margin: 2.5 } },
    twins(WING, [u, -29.2], E.length, 8.15, 2.2, 2.17, T + 5.05 - TOWER.under, 5),
  ]),
];

function curtain(F: Face, runs: readonly (readonly [number, number])[], fins: readonly number[], mullions: readonly number[], jambs: readonly number[]): RoofPart[] {
  const L = F.length, floors = [0, 1, 2, 3, 4], strip = (y0: number, y1: number): RoofPart => F.slab(-0.12, L + 0.12, -0.2, 0.12, y0, y1 - y0, LIMESTONE);
  return [
    strip(TOWER.under, FLOOR), ...[0, 1, 2, 3].map((k) => strip(HEAD + 0.06 + k * STOREY, FLOOR + (k + 1) * STOREY)), strip(HEAD + 0.06 + 4 * STOREY, T + 23.6),
    ...runs.flatMap(([a, b]) => floors.map((k) => F.slab(a, b, -0.1, 0.05, FLOOR + k * STOREY, 0.68, LOUVRE))),
    ...fins.map((s) => F.slab(s - 0.07, s + 0.07, -0.05, 0.36, T + 3.5, 19.8, BRONZE)),
    ...nearOnly([
      ...runs.flatMap(([a, b]) => floors.flatMap((k) => [...[0.12, 0.25, 0.38, 0.51].map((y) => F.slab(a, b, 0, 0.09, FLOOR + k * STOREY + y, 0.035, SLAT)), F.slab(a, b, 0, 0.11, FLOOR + k * STOREY, 0.05, FRAME)])),
      ...mullions.map((s) => F.slab(s - 0.035, s + 0.035, -0.28, 0.1, FLOOR, HEAD - FLOOR + 4 * STOREY, FRAME)), ...jambs.map((s) => F.slab(s - 0.035, s + 0.035, -0.29, 0.045, FLOOR, HEAD - FLOOR + 4 * STOREY, FRAME)),
    ]),
  ];
}
function tower(): RoofPart[] {
  const half = BAY / 2, bays = COLUMNS.slice(0, -1).map((u) => u - half), open = bays.filter((u) => u < BLANK.u0 || u > BLANK.u1);
  const pairs = (us: readonly number[]): number[] => [...us.flatMap((u) => [u - 1.74, u + 1.74]), TOWER.u1 - 2.05, TOWER.u0 + 2.05];
  const end = (L: number): { fins: number[]; mullions: number[]; jambs: number[] } => {
    const cells = [-1.5, -0.5, 0.5, 1.5].map((k) => L / 2 + k * 3.42);
    return { fins: [-2, -1, 0, 1, 2].map((k) => L / 2 + k * 3.42), mullions: [...cells, L / 2 - 8.15, L / 2 + 8.15], jambs: [...cells.flatMap((c) => [c - PANE / 2, c + PANE / 2]), ...[-8.15, 8.15].flatMap((c) => [L / 2 + c - 1.1, L / 2 + c + 1.1])] };
  };
  const sides = (us: readonly number[]): number[] => [...us.flatMap((u) => [u - half / 2 - 1.75, u - half / 2 + 1.75, u + half / 2 - 1.75, u + half / 2 + 1.75]), ...[mid - 6.8 * BAY, mid + 6.8 * BAY].flatMap((u) => [u - 1.75, u + 1.75])];
  const sN = (u: number) => TOWER.u1 - u, sS = (u: number) => u - TOWER.u0, e = end(E.length);
  return [
    ...curtain(N, [[0, N.length]], bays.map(sN), pairs(bays).map(sN), sides(bays).map(sN)),
    ...curtain(S, [[0, sS(BLANK.u0)], [sS(BLANK.u1), S.length]], open.map(sS), pairs(open).map(sS), sides(open).map(sS)),
    ...curtain(E, [[0, E.length]], e.fins, e.mullions, e.jambs), ...curtain(W, [[0, W.length]], e.fins, e.mullions, e.jambs),
    ...[TOWER.u0, TOWER.u1].flatMap((u) => [TOWER.v0, TOWER.v1].map((v) => { const a = u < 0 ? -1 : 1, b = v < -30 ? -1 : 1; return box(Math.min(u - 0.18 * a, u + 0.2 * a), Math.min(v - 0.18 * b, v + 0.2 * b), Math.max(u - 0.18 * a, u + 0.2 * a), Math.max(v - 0.18 * b, v + 0.2 * b), T + 3.5, T + 23.3, BRONZE); })),
    ...COLUMNS.flatMap((u) => ([[TOWER.v0 - 1.05, TOWER.v0 + 0.3], [TOWER.v1 - 0.3, TOWER.v1 + 1.05]] as const).flatMap(([v0, v1]) => [
      box(u - 0.39, v0, u + 0.39, v1, 0, TOP + 0.95, PIER), box(u - 0.43, v0 - 0.04, u + 0.43, v1 + 0.04, TOP + 0.95, TOP + 1.03, WHITE)])),
    ...rim(TOWER, T + 23.6, 0.35, 0.18, 0.4, WHITE),
    ...[[-38.3, -29.5, -26, -23.2], [23.5, -29.5, 35.6, -23.2]].flatMap(([a, b, c, d]) => [box(a!, b!, c!, d!, T + 23.6, T + 24.15, WHITE), box(a! + 0.3, b! + 0.3, c! - 0.3, d! - 0.3, T + 24.1, T + 24.2, ROOF)]),
    ...rim(PLANT, T + 28.85, 0.4, 0.12, 0.35, WHITE),
    wall([PLANT.u1, PLANT.v1], [PLANT.u1, PLANT.v0]).slab(3, 12.5, -0.05, 0.1, T + 24.4, 4, LOUVRE),
    ...nearOnly([...Array.from({ length: 12 }, (_, i) => wall([PLANT.u1, PLANT.v1], [PLANT.u1, PLANT.v0]).slab(3, 12.5, 0.05, 0.18, T + 24.5 + i * 0.33, 0.06, SLAT)),
      ...[-12.8, -5.1, 2.5, 10.1].flatMap((u) => [wall([PLANT.u0, PLANT.v1], [PLANT.u1, PLANT.v1]).slab(u - PLANT.u0 - 0.03, u - PLANT.u0 + 0.03, -0.02, 0.04, T + 23.6, 5.25, BRONZE)])]),
    box(-6.5, -33.5, 1.5, -27.5, T + 29.1, T + 29.6, WHITE), box(-5.9, -32.9, 0.9, -28.1, T + 29.5, T + 29.65, VOID),
    box(-13.4, PLANT.v0, -13, PLANT.v1, T + 29.1, T + 29.2, WHITE), box(12.4, PLANT.v0, 12.8, PLANT.v1, T + 29.1, T + 29.2, WHITE),
  ];
}

const HALL = { u0: -42.8, v0: -37.9, u1: 40.2, v1: -20.6 } as const;
function underTower(): RoofPart[] {
  const C = COLUMNS, soffit = TOWER.under, hallN = wall([HALL.u1, HALL.v0], [HALL.u0, HALL.v0]), hallS = wall([HALL.u0, HALL.v1], [HALL.u1, HALL.v1]), hallE = wall([HALL.u1, HALL.v1], [HALL.u1, HALL.v0]), hallW = wall([HALL.u0, HALL.v0], [HALL.u0, HALL.v1]);
  const edge = wall([43.4, -40.7], [-47.4, -40.7]);
  return [
    box(-47.4, -40.7, 43.4, TOWER.v1, 0, 1, VOID), box(-47.8, -41.2, 43.9, TOWER.v1, 0.95, T, CONCRETE),
    ...[C[0]!, C[1]!, C[12]!, C[13]!].map((u) => box(u - 0.39, -29.7, u + 0.39, -28.8, 0, soffit, PIER)),
    box(HALL.u0, HALL.v0, HALL.u1, HALL.v1, T, soffit, BROWN),
    ...bayStrips(hallE, [[0.6, 4.4], [4.8, 8.4], [8.8, 12.4], [12.8, 16.6]], T + 2.1, T + 2.95, 3), ...bayStrips(hallW, [[0.6, 4.4], [4.8, 8.4], [8.8, 12.4], [12.8, 16.6]], T + 2.1, T + 2.95, 3),
    ...bayStrips(hallS, C.slice(1, 13).flatMap((u, i, all) => { const w = all[i + 1]; return w === undefined || (u < 25 && u > -28) ? [] : [[w + 0.5 - HALL.u0, u - 0.5 - HALL.u0] as const]; }), T + 1.95, T + 2.95, 4),
    ...bayStrips(hallN, C.slice(1, 13).flatMap((u, i, all) => { const w = all[i + 1]; return w === undefined ? [] : [[HALL.u1 - u + 0.5, HALL.u1 - w - 0.5] as const]; }), T + 1.95, T + 2.95, 4),
    ...bayStrips(edge, Array.from({ length: 11 }, (_, i) => [1 + i * 8.1, 7.6 + i * 8.1] as const), 0.2, 0.88, 4),
    ...([[33, 40.6], [25.3, 33], [-35.6, -28], [-43.2, -35.6]] as const).flatMap(([a, b]) => [
      box(a + 0.42, HALL.v1 - 0.05, b - 0.42, -19.05, T, T + 0.45, CONCRETE), box(a + 0.6, HALL.v1, b - 0.6, -19.2, T + 0.4, T + 1.45, HEDGE)]),
    prismV([[-21, 0], [-31, 0], [-31, 0.9]], -53, -51.5, CONCRETE), box(-53, -32.5, -48, -31, 0, 0.9, CONCRETE), prismV([[-31, 0], [-31, 0.9], [-17.5, T], [-17.5, 0]], -49.4, -47.9, CONCRETE),
    ...rail([[-53, -21, 0.95], [-53, -31, 1.85], [-53, -32.5, 1.85], [-48, -32.5, 1.85]], [[-53, -21, 0, 0.95], [-53, -26, 0.4, 1.4], [-53, -31, 0.9, 1.85], [-53, -32.5, 0.9, 1.85], [-50.5, -32.5, 0.9, 1.85]]),
    ...rail([[-49.4, -31, 1.85], [-49.4, -17.5, T + 0.95]], [[-49.4, -31, 0.9, 1.85], [-49.4, -26.5, 1.25, 2.2], [-49.4, -22, 1.6, 2.6], [-49.4, -17.6, T, T + 0.95]]),
  ];
}
function bayStrips(F: Face, runs: readonly (readonly [number, number])[], y0: number, y1: number, n: number, glass = DARK_GLASS, frame = DARK_FRAME): RoofPart[] {
  return runs.flatMap(([s0, s1]) => glazing(F, { s0, s1, y0, y1 }, n, 1, frame, glass, { out: 0.06, bar: 0.06 }));
}

const LOW_LENGTH = LOW.v1 - LOW.v0, GRID = 9.14, CORNER = 22.05;
const lowWindows: FacadeRule[] = [LOW.u0, LOW.u1].flatMap((u) => [GRID / 2 - 0.66, GRID / 2 + 0.66, GRID * 1.5 - 0.66, GRID * 1.5 + 0.66, CORNER].map((c) => twins([0, 15], [u, 15.6], LOW_LENGTH, c, 1.02, 3.1, T + 4.62 - LOW.under, 1)));
const EAST = wall([LOW.u1, LOW.v1], [LOW.u1, LOW.v0]), WEST = wall([LOW.u0, LOW.v0], [LOW.u0, LOW.v1]);
const PANELS: readonly (readonly [number, number])[] = (() => {
  const c = LOW_LENGTH / 2, pairs = [-1.5, -0.5, 0.5, 1.5].map((k) => c + k * GRID);
  return [[1.6, pairs[0]! - 1.24], ...pairs.slice(1).map((p, i) => [pairs[i]! + 1.24, p - 1.24] as const), [pairs[3]! + 1.24, LOW_LENGTH - 1.6]];
})();
function lowBlock(): RoofPart[] {
  const south = wall([LOW.u0, LOW.v1], [LOW.u1, LOW.v1]), north = wall([LOW.u1, LOW.v0], [LOW.u0, LOW.v0]), c = LOW_LENGTH / 2;
  const strips = (F: Face): RoofPart[] => [F.slab(-0.1, F.length + 0.1, -0.2, 0.1, LOW.under, 1.22, LIMESTONE), F.slab(-0.1, F.length + 0.1, -0.2, 0.1, T + 7.95, 1.35, LIMESTONE)];
  const eight = COLUMNS.slice(3, 11), piers = (v0: number, v1: number): RoofPart[] => eight.flatMap((u) => [box(u - 0.36, v0, u + 0.36, v1, T, T + 9.95, PIER), box(u - 0.4, v0 - 0.04, u + 0.4, v1 + 0.04, T + 9.95, T + 10.02, WHITE)]);
  const drum = (u0: number, v0: number, u1: number, v1: number): LocalXZ[] => rect(u0, v0, u1, v1).map(([u, v]) => uv(u, v));
  return [
    ...[EAST, WEST].flatMap((F) => [
      ...strips(F), ...PANELS.map(([a, b]) => F.slab(a, b, -0.05, 0.2, T + 4.42, 3.68, AGGREGATE)),
      ...[-1.5, -0.5, 0.5, 1.5].map((k) => F.slab(c + k * GRID - 0.12, c + k * GRID + 0.12, -0.28, 0.06, T + 4.42, 3.55, LIMESTONE)),
      ...[[-0.05, 0.36], [F.length - 0.36, F.length + 0.05]].map(([a, b]) => F.slab(a!, b!, -0.05, 0.07, T + 4.42, 3.55, BUFF)),
      ...nearOnly([...[-1.5, -0.5, 0.5, 1.5].flatMap((k) => [-0.66, 0.66].map((d) => c + k * GRID + d)).concat([c - CORNER, c + CORNER]).map((s) => F.slab(s - 0.5, s + 0.5, -0.28, -0.1, T + 5.25, 0.07, FRAME)),
        ...PANELS.flatMap(([a, b]) => [1, 2, 3].map((k) => a + ((b - a) * k) / 4)).map((s) => F.slab(s - 0.012, s + 0.012, 0.15, 0.215, T + 4.42, 3.68, '#aaa69c'))]),
    ]),
    ...strips(south), ...strips(north), ...piers(LOW.v1 - 0.3, LOW.v1 + 0.5), ...piers(LOW.v0 - 0.5, LOW.v0 + 0.3),
    ...([[-12.85, -5.25], [-5.25, 2.36], [2.36, 9.95]] as const).flatMap(([a, b]) => glazing(south, { s0: a + 0.42 - LOW.u0, s1: b - 0.42 - LOW.u0, y0: T + 4.6, y1: T + 7.75 }, 4, 1, FRAME, GLASS, { out: 0.08, bar: 0.08 })),
    ...rim(LOW, LOW.roof, 0.35, 0.16, 0.45, WHITE),
    loft(drum(-19.6, 0, 16.7, 31.3), LOW.roof - 0.05, drum(-18, 1.6, 15.1, 29.7), T + 12.35, COPPER),
    box(-17.8, 1.8, 14.9, 29.5, T + 12.3, T + 12.42, ROOF),
    ...nearOnly(seams()),
  ];
}
function seams(): RoofPart[] {
  const foot = LOW.roof, head = T + 12.35, up = (p: UV, q: UV, du: number, dv: number): RoofPart => ({ type: 'crystal', colour: '#5f8b7d', corners: [[p, foot] as const, [q, head] as const].flatMap(([[u, v], y]) => [-0.025, 0.025].flatMap((k) => [0, 0.07].map((o): CrystalPoint => {
    const [x, z] = uv(u + dv * k + du * o, v + du * k + dv * o); return [x, y, z]; }))) });
  const along = (a: number, b: number): number[] => { const n = Math.round((b - a) / 0.75); return Array.from({ length: n + 1 }, (_, i) => a + ((b - a) * i) / n); };
  return [...along(1.9, 29.4).flatMap((v) => [up([16.7, v], [15.1, v], 1, 0), up([-19.6, v], [-18, v], -1, 0)]), ...along(-17.7, 14.8).flatMap((u) => [up([u, 31.3], [u, 29.7], 0, 1), up([u, 0], [u, 1.6], 0, -1)])];
}

const COMMONS_E = { u: 30.25, v0: -11, v1: 25.4 } as const, COMMONS_W = { u: -33.15, v0: -11, v1: 29.1 } as const;
function commons(): RoofPart[] {
  const east = wall([COMMONS_E.u, COMMONS_E.v1], [COMMONS_E.u, COMMONS_E.v0]), west = wall([COMMONS_W.u, COMMONS_W.v0], [COMMONS_W.u, COMMONS_W.v1]);
  const y0 = T + 0.35, y1 = T + 3, vents = Array.from({ length: 9 }, (_, i) => -10.25 + i * (GRID / 2));
  const front = (F: Face, s: (v: number) => number, last: number): RoofPart[] => vents.filter((v) => v < last).flatMap((v, i, all) => {
    const next = all[i + 1] ?? last, a = v + 0.3, b = i === all.length - 1 ? last : next - 0.3, [p, q] = [s(a), s(b)].sort((x, y) => x - y) as [number, number];
    return [
      ...glazing(F, { s0: s(v) - 0.28, s1: s(v) + 0.28, y0, y1 }, 1, 2, DARK_FRAME, DARK_GLASS, { out: 0.07, bar: 0.1 }),
      ...(q - p > 0.6 ? glazing(F, { s0: p, s1: q, y0, y1 }, Math.max(1, Math.round((q - p) / 2)), 1, DARK_FRAME, BLINDS, { out: 0.06, bar: 0.05 }) : []),
    ];
  });
  const northE = wall([COMMONS_E.u, COMMONS_E.v0], [24.5, COMMONS_E.v0]), northW = wall([-27.3, COMMONS_W.v0], [COMMONS_W.u, COMMONS_W.v0]);
  const ribbed = (F: Face, y: number, h: number, colour: string, ridge: string): RoofPart[] => [F.slab(0, F.length, -0.3, 0, y, h, colour), ...nearOnly(Array.from({ length: Math.floor(h / 0.2) }, (_, i) => F.slab(0, F.length, -0.02, 0.05, y + 0.1 + i * 0.2, 0.08, ridge)))];
  const porchE = wall([19.5, 38.4], [19.5, 34.2]);
  return [
    box(LOW.u0, LOW.v0, LOW.u1, LOW.v1, 0, T, CONCRETE), box(-28.8, LOW.v0, 25.2, 34.2, T, LOW.under, BROWN), box(-28.8, 34.2, 19.5, 38.5, T, LOW.under, BROWN),
    box(24.5, COMMONS_E.v0, COMMONS_E.u, COMMONS_E.v1, T, T + 3.05, DARK_FRAME), box(COMMONS_W.u, COMMONS_W.v0, -27.3, COMMONS_W.v1, T, T + 3.05, DARK_FRAME),
    east.slab(3.3, east.length, -0.1, 0.1, T, 0.33, CONCRETE), west.slab(0, west.length, -0.1, 0.1, T, 0.33, CONCRETE),
    box(24, -11.35, COMMONS_E.u + 0.3, 29, T + 3.03, LOW.under - 0.01, WHITE), box(COMMONS_W.u - 0.3, -11.35, -26.8, 29.4, T + 3.03, LOW.under - 0.01, WHITE),
    ...front(east, (v) => COMMONS_E.v1 - v, 22.1), ...front(west, (v) => v - COMMONS_W.v0, 29),
    ...glazing(northE, { s0: 0.1, s1: 5.6, y0, y1 }, 3, 1, DARK_FRAME, GREEN_GLASS, { out: 0.06, bar: 0.05 }), ...glazing(northW, { s0: 0.1, s1: 5.7, y0, y1 }, 3, 1, DARK_FRAME, GREEN_GLASS, { out: 0.06, bar: 0.05 }),
    ...glazing(east, { s0: 0.1, s1: 3.2, y0: T, y1: T + 2.95 }, 3, 1, WHITE, DARK_GLASS, { out: 0.09, bar: 0.3 }), ...glazing(west, { s0: 29.3, s1: 30.3, y0: T, y1: T + 2.95 }, 1, 1, WHITE, DARK_GLASS, { out: 0.12, bar: 0.3 }),
    ...ribbed(wall([29.75, 33.9], [29.75, 25.4]), T, 3.2, '#8d9292', '#a5abab'), box(25, 25.4, 29.6, 33.9, T, LOW.under, '#8d9292'), ...ribbed(wall([-32.7, 29.1], [-32.7, 33.7]), T, 3.2, '#c4c8c6', '#dfe2df'), box(-32.5, 29.1, -28.5, 33.7, T, LOW.under, '#8d9292'),
    ...glazing(porchE, { s0: 0.4, s1: 3.8, y0: T, y1: T + 2.7 }, 3, 1, FRAME, DARK_GLASS, { out: 0.08, bar: 0.16 }),
  ];
}

function link(): RoofPart[] {
  const east = wall([LINK.u1, LINK.v1], [LINK.u1, LINK.v0]), west = wall([LINK.u0, LINK.v0], [LINK.u0, LINK.v1]), over = wall([LINK.u0, LINK.v1], [LINK.u1, LINK.v1]), L = east.length;
  const skin = (F: Face, gaps: readonly (readonly [number, number, number, number])[]): RoofPart[] => [F.slab(0, L, -0.05, 0.05, LINK.under, 9, ALUMINIUM), ...nearOnly(Array.from({ length: 44 }, (_, i) => LINK.under + 0.1 + i * 0.2).flatMap((y) => {
    const g = gaps.find(([, , y0, y1]) => y > y0 - 0.1 && y < y1 + 0.05); return (g ? [[0, g[0]], [g[1], L]] : [[0, L]]).filter(([a, b]) => b! - a! > 0.1).map(([a, b]) => F.slab(a!, b!, 0, 0.1, y, 0.07, RIDGE)); }))];
  const light = (F: Face, s0: number, s1: number, y0: number, y1: number, n: number): RoofPart[] => [F.slab(s0 - 0.09, s1 + 0.09, -0.05, 0.14, y0 - 0.09, y1 - y0 + 0.18, FRAME), ...glazing(F, { s0, s1, y0, y1 }, n, 1, DARK_FRAME, GREEN_GLASS, { out: 0.18, bar: 0.05 })];
  const lobby = (F: Face): RoofPart[] => { const l = F.length; return [
    ...glazing(F, { s0: 0.1, s1: l - 0.1, y0: T + 2.3, y1: T + 2.95 }, 8, 1, FRAME, DARK_GLASS, { out: 0.06, bar: 0.07 }),
    ...glazing(F, { s0: 1.6, s1: l - 2.4, y0: T, y1: T + 2.3 }, 6, 1, WHITE, DARK_GLASS, { out: 0.09, bar: 0.24 }),
    ...glazing(F, { s0: 0.1, s1: 1.5, y0: T, y1: T + 2.3 }, 1, 1, FRAME, DARK_GLASS, { out: 0.06, bar: 0.07 }), ...glazing(F, { s0: l - 2.3, s1: l - 0.1, y0: T, y1: T + 2.3 }, 2, 1, FRAME, DARK_GLASS, { out: 0.06, bar: 0.07 }),
  ]; };
  return [
    box(LINK.u0, LINK.v0, LINK.u1, LINK.v1, 0, T, CONCRETE), box(-19, LINK.v0, 16.5, LINK.v1, T, LINK.under, DARK_FRAME), box(16.4, -9.2, 24.6, LINK.v1, T, LINK.under, BROWN), box(-27.4, -9.2, -18.9, LINK.v1, T, LINK.under, BROWN),
    ...lobby(wall([16.5, -9.2], [16.5, LINK.v0])), ...lobby(wall([-19, LINK.v0], [-19, -9.2])),
    ...skin(east, [[2.2, 11.2, T + 8.55, T + 11.85], [2.2, 11.2, T + 4.75, T + 5.95]]), ...light(east, 2.35, 11.05, T + 8.55, T + 11.8, 8), ...light(east, 2.35, 11.05, T + 4.75, T + 5.95, 8),
    ...glazing(east, { s0: 11.5, s1: L - 0.1, y0: T + 3.2, y1: T + 11.6 }, 1, 5, DARK_FRAME, GREEN_GLASS, { out: 0.12, bar: 0.1 }),
    east.slab(11.2, 11.42, -0.05, 1.5, T + 2.75, 9.6, ALUMINIUM), ...nearOnly(Array.from({ length: 46 }, (_, i) => east.slab(11.14, 11.48, 0.05, 1.46, T + 2.9 + i * 0.2, 0.07, RIDGE))),
    east.slab(0, 11.2, -0.05, 0.6, T + 2.82, 0.26, BRONZE), ...nearOnly([...line(east, 4.4, T + 3.12, 0.36, 'ARTS & SCIENCE', '#c9cdce', { t: 0.5, deep: 0.07, bold: 0.2 })]),
    ...skin(west, [[4.6, 11.7, T + 8.5, T + 10.3]]), ...light(west, 4.75, 11.55, T + 8.5, T + 10.3, 4), west.slab(0, L, -0.05, 0.5, T + 2.82, 0.26, BRONZE),
    ...glazing(over, { s0: 1, s1: over.length - 1, y0: T + 10.1, y1: T + 11.4 }, 22, 1, FRAME, GREEN_GLASS, { out: 0.08, bar: 0.07 }),
    ...rim(LINK, LINK.roof, 0.15, 0.1, 0.3, FRAME),
    box(-9, -15.6, 4, -9.2, LINK.roof, LINK.roof + 0.35, FRAME), box(-6.5, -14.6, 2.8, -10.4, LINK.roof + 0.3, LINK.roof + 2, '#8f9698'), box(6.5, -13.5, 8.5, -11.5, LINK.roof, LINK.roof + 1.1, '#8f9698'),
  ];
}

function annex(): RoofPart[] {
  const o = ANNEX.outline, y = ANNEX.roof, front = wall([-4.7, 46.5], [1.5, 46.5]), west = wall([-28.8, 38.6], [-28.8, 48]), east = wall([18.1, 48.2], [18.1, 38.6]);
  const blocks = (F: Face, s: number, w: number): RoofPart[] => [...glazing(F, { s0: s, s1: s + w, y0: 0.5, y1: 3.7 }, Math.round(w / 0.28), 11, '#4e6455', '#8aa593', { out: 0.05, bar: 0.05 })];
  const post = (u: number, v: number): RoofPart => box(u - 0.13, v - 0.13, u + 0.13, v + 0.13, 0, y + 0.02, RED);
  const sign = (F: Face, s: number, size = 0.42): RoofPart[] => [F.slab(s - 1.7, s + 1.7, -0.02, 0.12, y - 1.5, 1.15, '#e3e4e0'), ...nearOnly(lettering(F, s - 1.42, y - 1.12, size, 'SIDS CAFE', NAVY, { t: 0.12, deep: 0.05, bold: 0.18 }))];
  const hood = (s0: number, s1: number, low: number, out: number): RoofPart => ({ type: 'crystal', colour: FRAME, glass: '#7d93b0',
    corners: [s0, s1].flatMap((s) => [front.at3(s, 0, 2.85), front.at3(s, 0, 2.98), front.at3(s, out, low), front.at3(s, out, low + 0.13)]),
    bands: Array.from({ length: Math.round((s1 - s0) / 0.75) }, (_, i) => { const w = (s1 - s0) / Math.round((s1 - s0) / 0.75), s = s0 + (i + 0.5) * w; return { from: front.at3(s, 0.08, 2.95), to: front.at3(s, out - 0.08, low + 0.15), width: w - 0.1 }; }) });
  return [
    ...o.map((p, i) => [o[(i + 1) % o.length]!, p] as const).filter(([a, b]) => !(a[1] === 38.6 && b[1] === 38.6)).map(([a, b]) => { const F = wall(a, b); return F.slab(-0.1, F.length + 0.1, -0.35, 0.1, y - 0.12, 0.27, WHITE); }),
    ...glazing(front, { s0: 0.05, s1: 6.15, y0: 0.05, y1: y - 0.25 }, 8, 3, FRAME, '#3f5054', { out: 0.1, bar: 0.09 }), hood(0.1, 6.1, 2.35, 1), hood(1.5, 5, 1.98, 1.75),
    ...glazing(front, { s0: 2.2, s1: 4.1, y0: 0, y1: 2.15 }, 2, 1, WHITE, DARK_GLASS, { out: 0.2, bar: 0.2 }),
    ...blocks(wall([-28.8, 48], [-21.3, 48]), 6.1, 1.3), ...blocks(wall([-21.3, 49.6], [-13.6, 49.6]), 6.3, 1.3), ...blocks(wall([10.4, 48.2], [18.1, 48.2]), 0.15, 1.3),
    ...blocks(wall([-21.3, 48], [-21.3, 49.6]), 0.15, 1.1), ...blocks(wall([-13.6, 49.6], [-13.6, 51.2]), 0.15, 1.1), ...blocks(wall([10.4, 49.8], [10.4, 48.2]), 0.35, 1.1),
    post(-21.3, 48.02), post(-13.6, 49.62), post(10.4, 48.22),
    ...sign(west, 3.2), ...sign(east, 7.4), ...glazing(west, { s0: 4.6, s1: 6.8, y0: 0.7, y1: 2.6 }, 3, 2, FRAME, GLASS, { out: 0.07, bar: 0.08 }), ...glazing(west, { s0: 7.4, s1: 8.6, y0: 0, y1: 2.4 }, 1, 1, WHITE, DARK_GLASS, { out: 0.08, bar: 0.18 }),
    ...glazing(east, { s0: 3.2, s1: 5.4, y0: 0.7, y1: 2.9 }, 4, 3, FRAME, GLASS, { out: 0.07, bar: 0.07 }), ...glazing(east, { s0: 6, s1: 7.2, y0: 0, y1: 2.4 }, 1, 1, WHITE, DARK_GLASS, { out: 0.08, bar: 0.18 }),
    ...glazing(east, { s0: 0.2, s1: 1.5, y0: 0.4, y1: y - 0.4 }, 2, 5, FRAME, GLASS, { out: 0.07, bar: 0.08 }),
    box(5.4, 41, 14.4, 41.35, y, y + 0.55, RED), box(9.6, 40.9, 10.6, 41.5, y + 0.5, y + 0.85, RED), box(-10.5, 42.5, -7.5, 45.5, y, y + 1.5, '#8f9698'), box(6.5, 43.5, 9.5, 46.5, y, y + 1.4, '#8f9698'),
  ];
}

const RISE_LOW = LANDING / 5, RISE_HIGH = (T - LANDING) / 6;
const TREADS: readonly (readonly [height: number, u: number])[] = [
  ...[50.3, 49.9, 49.5, 49.1].map((u, i) => [(i + 1) * RISE_LOW, u] as const), ...[...UPPER_STEPS].reverse().map((u, i) => [LANDING + (i + 1) * RISE_HIGH, u] as const),
];
const BEDS: readonly (readonly [v0: number, v1: number])[] = [[-6, -3.4], [4, 7], [16.4, 19.5], [26.4, 29.7], [36.6, 39.4]];
function eastTerrace(): RoofPart[] {
  const { north, west, corner } = STEPS;
  const bed = (v0: number, v1: number): RoofPart[] => {
    const up = T + 0.5, low = LANDING + 0.5, kerb = (a: number, b: number): RoofPart[] => [prism([[43.2, up], [44.5, up], [44.5, up - 0.24], [43.2, up - 0.24]], a, b, CAP), prism([[44.5, up], [47, low], [47, low - 0.24], [44.5, up - 0.24]], a, b, CAP), prism([[47, low], [48.75, low], [48.75, low - 0.24], [47, low - 0.24]], a, b, CAP)];
    const plants = Array.from({ length: 48 }, (_, i): RoofPart => { const q = Math.sin(i * 12.99 + v0) * 43758.5, r = q - Math.floor(q), u = 43.9 + (i % 12) * 0.37 + r * 0.2, v = v0 + 0.58 + (Math.floor(i / 12) * 0.31 + 0.07 * r) * (v1 - v0 - 1.16), h = u < 44.5 ? up : u > 47 ? low : up - ((u - 44.5) / 2.5) * (up - low);
      const [x, z] = uv(u, v); return loft(circle([x, z], 0.27 + 0.1 * r, 6, r * 3), h - 0.12, circle([x, z], 0.12, 5, r), h + 0.08 + 0.2 * r, [LEAF, '#6d8445', HEDGE, '#5c7a3f'][(i * 5) % 4]!); });
    return [
      prism([[43.35, 0], [47, 0], [47, low - 0.1], [44.5, up - 0.1], [43.35, up - 0.1]], v0 + 0.1, v1 - 0.1, DARK_CONCRETE), prism([[46.9, 0], [48.5, 0], [48.5, low - 0.1], [46.9, low - 0.1]], v0 + 0.1, v1 - 0.1, DARK_CONCRETE),
      ...kerb(v0 - 0.08, v0 + 0.34), ...kerb(v1 - 0.34, v1 + 0.08), box(48.33, v0 - 0.08, 48.75, v1 + 0.08, low - 0.24, low, CAP), box(43.2, v0 - 0.08, 43.6, v1 + 0.08, up - 0.24, up, CAP),
      prism([[43.6, up - 0.12], [44.5, up - 0.12], [47, low - 0.12], [47, low - 0.05], [44.5, up - 0.05], [43.6, up - 0.05]], v0 + 0.33, v1 - 0.33, SOIL), box(46.95, v0 + 0.33, 48.35, v1 - 0.33, low - 0.12, low - 0.05, SOIL),
      ...nearOnly(plants),
    ];
  };
  const flight = (v: number): RoofPart[] => rail([[43.5, v, T + 0.92], [44, v, T + 0.92], [44.6, v, T + 0.6], [45.9, v, T + 0.4], [46.8, v, LANDING + 0.92], [48.6, v, LANDING + 0.92], [50.4, v, 0.92], [50.8, v, 0.92]],
    [[43.6, v, T, T + 0.92], [45.7, v, 1.45, T + 0.43], [47, v, LANDING, LANDING + 0.92], [48.5, v, LANDING, LANDING + 0.92], [50.7, v, 0, 0.92]]);
  const south = (u: number): RoofPart[] => rail([[u, 42.5, T + 0.92], [u, 43.1, T + 0.92], [u, 45.9, LANDING + 0.92], [u, 47.7, LANDING + 0.92], [u, 49.5, 0.92], [u, 49.9, 0.92]],
    [[u, 42.6, T, T + 0.92], [u, 44.5, 1.45, T + 0.42], [u, 46.1, LANDING, LANDING + 0.92], [u, 47.6, LANDING, LANDING + 0.92], [u, 49.8, 0, 0.92]]);
  return [
    ...TREADS.map(([h, u]) => box(west, north, u, u - corner, 0, h, TREAD)), box(west - 0.02, north, STEPS.landing + 0.03, STEPS.landing - corner + 0.03, LANDING - 0.2, LANDING + 0.02, TREAD),
    box(22.6, -19.7, 43.93, 40.33, T - 0.17, T + 0.02, PAVING), box(west, 40.2, 43.93, 43.03, T - 0.17, T + 0.02, PAVING),
    ...BEDS.flatMap(([a, b]) => bed(a, b)), ...[-17.7, -14.2, -10.7, -7.1].flatMap(flight), ...south(40.45), ...south(43),
    prism([[43.4, 0], [49.8, 0], [49.8, 0.95], [44.4, T + 0.95], [43.4, T + 0.95]], -18.72, north, CONCRETE), prism([[49.7, 0], [50.9, 0], [50.9, 0.95], [49.7, 0.95]], -18.72, north, CONCRETE),
    box(37.9, 40.4, 40.1, 50.4, 0, 1.15, CONCRETE), box(38.15, 40.4, 39.85, 50.15, 1.1, 1.2, SOIL), ...nearOnly(Array.from({ length: 14 }, (_, i): RoofPart => { const [x, z] = uv(38.6 + (i % 2) * 0.8, 41 + i * 0.67); return loft(circle([x, z], 0.45, 6, i), 1.1, circle([x, z], 0.18, 5), 1.65 + 0.15 * (i % 3), i % 4 ? LEAF : HEDGE); })),
    ...fence([18.4, 40.22], [37.9, 40.22], T), ...fence([37.9, 40.22], [40.1, 40.22], T),
  ];
}

function furniture(): RoofPart[] {
  const trellis = (v0: number, v1: number): RoofPart[] => {
    const u0 = 32.6, u1 = 40.4, y = T + 2.75, posts = [0, 1, 2, 3].map((k) => v0 + 0.3 + (k * (v1 - v0 - 0.6)) / 3);
    return [
      ...posts.flatMap((v) => [box(33.2, v - 0.07, 33.34, v + 0.07, T, y, STEEL), box(39.2, v - 0.07, 39.34, v + 0.07, T, y, STEEL), box(u0, v - 0.05, u1, v + 0.05, y, y + 0.18, STEEL)]),
      box(33.2, v0, 33.34, v1, y - 0.12, y + 0.02, STEEL), box(39.2, v0, 39.34, v1, y - 0.12, y + 0.02, STEEL),
      box(u0, v0, u0 + 0.08, v1, y + 0.16, y + 0.32, STEEL), box(u1 - 0.08, v0, u1, v1, y + 0.16, y + 0.32, STEEL), box(u0, v0, u1, v0 + 0.08, y + 0.16, y + 0.32, STEEL), box(u0, v1 - 0.08, u1, v1, y + 0.16, y + 0.32, STEEL),
      ...nearOnly([...Array.from({ length: 6 }, (_, i) => box(u0 + 1.2 + i * 1.1, v0, u0 + 1.26 + i * 1.1, v1, y + 0.18, y + 0.26, STEEL)), ...Array.from({ length: Math.floor((v1 - v0) / 0.42) }, (_, i) => box(u0 + 0.1, v0 + 0.2 + i * 0.42, u1 - 0.1, v0 + 0.32 + i * 0.42, y + 0.26, y + 0.29, '#959da2'))]),
    ];
  };
  const bench = (u: number, v: number, along: 'u' | 'v'): RoofPart[] => { const b = (a0: number, a1: number, c0: number, c1: number, y0: number, y1: number, colour: string): RoofPart => (along === 'u' ? box(u + a0, v + c0, u + a1, v + c1, y0, y1, colour) : box(u + c0, v + a0, u + c1, v + a1, y0, y1, colour));
    return [b(-1.1, 1.1, -0.25, 0.25, T + 0.4, T + 0.5, WOOD), b(-1.1, 1.1, 0.27, 0.35, T + 0.52, T + 0.85, WOOD), b(-0.75, -0.5, -0.24, 0.36, T, T + 0.62, DARK_CONCRETE), b(0.5, 0.75, -0.24, 0.36, T, T + 0.62, DARK_CONCRETE)]; };
  const table = (u: number, v: number): RoofPart[] => { const c = uv(u, v); return [loft(circle(c, 0.5, 8), T + 0.7, circle(c, 0.5, 8), T + 0.76, STEEL), box(u - 0.05, v - 0.05, u + 0.05, v + 0.05, T, T + 0.72, STEEL),
    ...nearOnly([0, 1, 2].map((k) => { const p = circle(c, 0.95, 3, k)[k]!; return loft(circle(p, 0.2, 6), T + 0.42, circle(p, 0.2, 6), T + 0.47, STEEL); }))]; };
  const umbrella = (u: number, v: number): RoofPart[] => { const c = uv(u, v); return [box(u - 0.03, v - 0.03, u + 0.03, v + 0.03, T, T + 2.3, STEEL), loft(circle(c, 1.6, 8), T + 2.15, circle(c, 0.06, 5), T + 2.72, '#e4e5e1'), ...table(u + 0.001, v)]; };
  return [
    ...trellis(1.2, 15.3), ...trellis(24.6, 35), ...[[35, 4], [37.6, 6.5], [35.2, 9.2], [37.4, 12.6], [35.2, 27.2], [37.6, 29.6], [35.4, 32.6]].flatMap(([u, v]) => table(u!, v!)),
    ...bench(33.6, -8.2, 'u'), ...bench(36.6, -8.6, 'u'), ...bench(33.6, -5.4, 'u'), ...bench(37.2, -5.2, 'u'), ...bench(32, -2, 'v'), ...bench(32, 19.4, 'v'),
    ...[-4.2, 6, 14.8, 24, 33].flatMap((v) => umbrella(-40, v)), ...[1, 10.5, 19.5, 28.6].flatMap((v) => table(-43, v)),
  ];
}

function westTerrace(): RoofPart[] {
  const edge = wall([-46.3, -8.7], [-46.3, 40]), end = wall([-46.3, 40], [-28.8, 40]);
  const flight = (v: number): RoofPart[] => rail([[-49, v, T + 0.92], [-49.4, v, T + 0.92], [-52.35, v, 0.92]], [[-49.1, v, T, T + 0.92], [-50.7, v, 1.1, 1.9], [-52.3, v, 0, 0.92]]);
  return [
    box(-46.4, -8.75, -32.7, 40.06, T - 0.17, T + 0.02, PAVING), box(-49.43, -17.5, -25.2, -8.7, T - 0.17, T + 0.02, PAVING), box(-47.7, -19.8, -25.2, -17.4, T - 0.17, T + 0.02, PAVING),
    ...Array.from({ length: 10 }, (_, i) => box(-49.4 - (i + 1) * 0.29, -17.35, -49.3, -8.8, 0, T - (i + 1) * (T / 11), TREAD)),
    ...[-17.1, -14.4, -11.7, -9.05].flatMap(flight),
    ...[edge, end].flatMap((F) => [F.slab(-0.35, F.length + 0.35, -0.2, 0.35, 0.95, T - 0.95, CONCRETE), F.slab(0, F.length, -0.05, 0.03, 0, 0.95, VOID),
      ...bayStrips(F, Array.from({ length: Math.floor(F.length / 4.57) }, (_, i) => [0.5 + i * 4.57, 4.5 + i * 4.57] as const), 0.18, 0.85, 3)]),
    ...fence([-46.45, -8.7], [-46.45, 40.15], T), ...fence([-46.45, 40.15], [-28.9, 40.15], T),
  ];
}

function wallArt(): RoofPart[] {
  const F = EAST, s = (x: number): number => LOW_LENGTH - (1507 - x) / 139.9, y = (p: number): number => LOW.under + (1015 - p) / 139.9;
  const plate = (x0: number, y0: number, x1: number, y1: number, t0: number, t1: number, colour = SCULPTURE): RoofPart => F.slab(s(x0), s(x1), t0, t1, y(y1), y(y0) - y(y1), colour);
  const hole = (x: number, p: number, r: number, t: number): RoofPart => F.solid(Array.from({ length: 10 }, (_, i): [number, number] => [s(x) + r * Math.cos((i * Math.PI) / 5), y(p) + r * Math.sin((i * Math.PI) / 5)]), t - 0.03, t + 0.015, '#b9b4a9');
  const boss = (x: number, p: number, r: number, t: number): RoofPart => F.solid(Array.from({ length: 8 }, (_, i): [number, number] => [s(x) + r * Math.cos((i * Math.PI) / 4), y(p) + r * Math.sin((i * Math.PI) / 4)]), t - 0.02, t + 0.05, PATINA);
  const ridged = (x0: number, x1: number, y0: number, y1: number, t: number, n: number): RoofPart[] => Array.from({ length: n }, (_, i) => { const h = (y1 - y0) / n; return plate(x0, y0 + i * h, x1, y0 + i * h + h * 0.55, t - 0.02, t + 0.045, PATINA); });
  const banner = ([a, b]: readonly [number, number], lines: readonly (readonly [string, number, number])[], seed: number): RoofPart[] => [
    F.slab(a + 0.08, b - 0.08, 0.15, 0.25, T + 4.5, 3.52, NAVY),
    ...nearOnly([...lines.flatMap(([text, size, up]) => line(F, a + 0.55, T + 4.5 + up, size, text, '#eef0f2', { t: 0.25, deep: 0.05, bold: 0.17 })),
      ...Array.from({ length: 26 }, (_, i) => { const row = i % 2, c = Math.floor(i / 2), q = Math.sin(seed * 31.7 + i * 78.2) * 43758.5, r = q - Math.floor(q), x = a + 0.55 + c * 0.47 + row * 0.235, colour = ['#d9559e', '#56b4e6', '#8d6fd0', '#3f5fc0'][Math.floor(r * 4)]!;
        return x > b - 0.4 ? [] : [F.solid(Array.from({ length: 6 }, (_, k): [number, number] => [x + 0.19 * Math.cos((k * Math.PI) / 3 + Math.PI / 6), T + 4.95 + row * 0.41 + 0.19 * Math.sin((k * Math.PI) / 3 + Math.PI / 6)]), 0.24, 0.27, colour)]; }).flat()]),
  ];
  return [
    plate(892, 335, 1002, 423, 0.15, 0.55), plate(540, 470, 660, 592, 0.15, 0.6), plate(557, 622, 647, 760, 0.15, 0.5, PATINA), plate(673, 485, 773, 773, 0.15, 0.5), plate(795, 488, 875, 686, 0.15, 0.42),
    plate(876, 478, 1018, 640, 0.15, 0.62), plate(886, 640, 1006, 808, 0.15, 0.58), plate(1020, 485, 1162, 745, 0.15, 0.48), plate(966, 537, 1120, 626, 0.4, 0.78), plate(1186, 503, 1222, 656, 0.15, 0.5),
    F.solid([[s(1218), y(650)], [s(1218), y(565)], [s(1300), y(585)], [s(1300), y(612)]], 0.2, 0.46, SCULPTURE), plate(1290, 591, 1443, 607, 0.28, 0.42), plate(413, 600, 700, 618, 0.5, 0.72), plate(700, 604, 922, 634, 0.45, 0.74),
    ...nearOnly([hole(582, 517, 0.24, 0.6), hole(1101, 690, 0.29, 0.48), ...[525, 572, 680, 725, 764].map((p) => boss(723, p, 0.1, 0.5)), ...ridged(925, 965, 482, 804, 0.62, 18), ...ridged(805, 845, 492, 680, 0.42, 11), ...ridged(565, 640, 650, 700, 0.5, 4),
      ...Array.from({ length: 9 }, (_, i) => plate(975 + i * 16, 545, 984 + i * 16, 620, 0.76, 0.82, PATINA))]),
    ...banner(PANELS[0]!, [['WELCOME', 0.62, 2.2]], 1), ...banner(PANELS[1]!, [['UNIVERSITY OF TORONTO', 0.3, 2.75], ['ARTS & SCIENCE', 0.36, 2.15]], 2), ...banner(PANELS[2]!, [['ARTS & SCIENCE', 0.55, 2.2]], 3),
  ];
}

function sign(): RoofPart[] {
  const F = wall([58.9, -20.9], [58.9, -23.3]), [a, , b] = SIGN_BED;
  return [
    box(a![0] + 0.2, a![1] + 0.2, b![0] - 0.2, b![1] - 0.2, 0.25, 0.36, SOIL), box(58.68, -23.3, 58.9, -20.9, 0.3, 2.65, NAVY),
    ...nearOnly([...lettering(F, 0.22, 2.12, 0.28, '100', '#eef0f2', { t: 0, deep: 0.05, bold: 0.2 }), ...lettering(F, 0.22, 1.72, 0.165, 'SIDNEY SMITH', '#eef0f2', { t: 0, deep: 0.05, bold: 0.22 }), ...lettering(F, 0.22, 1.45, 0.165, 'HALL', '#eef0f2', { t: 0, deep: 0.05, bold: 0.22 }),
      F.slab(0.2, 2.2, -0.02, 0.03, 0.6, 0.28, '#5b7fd0'),
      ...Array.from({ length: 14 }, (_, i) => { const [x, z] = uv(57.7 + (i % 7) * 0.4, -23.4 + Math.floor(i / 7) * 2.7); return loft(circle([x, z], 0.24, 6, i), 0.3, circle([x, z], 0.1, 5), 0.62 + 0.1 * (i % 3), i % 3 ? LEAF : '#a3557f'); })]),
  ];
}

export default {
  osm: 'w7948423',
  name: 'Sidney Smith Hall',
  wall: BUFF, roof: ROOF, trim: FRAME, glass: GLASS,
  style: 'blank', surface: 'brick',
  facades: [...towerWindows, ...lowWindows],
  wallColours: [
    { parts: [uv(0, -30)], colour: PURPLE }, { parts: [uv(0, -13)], colour: ALUMINIUM }, { parts: [uv(0, 43)], colour: BROWN },
    { walls: [uv(LOW.u0, 15.6), uv(LOW.u1, 15.6)], colour: LIMESTONE }, { parts: [uv(36, 0), uv(-40, 10), uv(47.5, 10), uv(58.8, -22)], colour: CONCRETE },
  ],
  doors: [{ wall: uv(-1.6, 46.5), width: 1.9, height: 2.2, shape: 'rect' }],
  roofParts: [
    ...tower(), ...underTower(), ...lowBlock(), ...commons(), ...link(), ...annex(), ...eastTerrace(), ...westTerrace(), ...furniture(), ...wallArt(), ...sign(),
    { type: 'foodCart', at: [68.9, 23.9], facing: 73.6, name: "PAPA'S BEST" },
  ],
} satisfies BuildingProfile;
