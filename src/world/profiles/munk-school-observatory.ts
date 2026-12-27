import type { CrystalPoint } from '../appearance/parts/crystal.ts';
import type { BuildingProfile, RoofPart } from '../appearance/profile.ts';
import { GAP, GLYPHS, lettering, SPACE, textWidth } from './kit/lettering.ts';
import { ab, BAY, COURT, exact, FENCE, HOUSE, LOWER, LOWER_TREADS, MAIN, PORTAL, REAR_STACK, RIDGE, ring, side, SIGNS, STACK, STAIR, TOWER, TREADS, type AB, type Side, type Tread } from './kit/munk-school-observatory-plan.ts';
import {
  archSash, at3, bank, bar, CAP, COPPER, DARK_STONE, eaves, FLASHING, foot, forward, GLASS, grains, GROUND, hull, IRON, JOINT, joinery, ledges, pane, pipe, plane, range, ROCK, rock, slab, small, spandrel, STONE, TABLE, tiles, TRANSOM, twin, UPPER, WHITE, type Pt,
} from './kit/munk-school-observatory-walls.ts';
import { fence } from './kit/munk-school-observatory-fence.ts';
import { nearOnly } from './kit/near-only.ts';
import { archOutline, circle, corbels, loft, ringStones, shaft, type Face } from './kit/stonework.ts';

const TILE = '#885634', TILE_RIB = '#98643d', TILE_ROW = '#5e3d28', BROWN_COPPER = '#5f4438', BRONZE = '#655547', PALE = '#c4c0b6', OAK = '#93581f', OAK_DARK = '#704118', LETTER = '#434b54';
const GRANITE = '#a09e9a', BENCH = '#aaa598', STEP = '#a7a196', PATH = '#a5a29b', PAVER = '#6a5a52', SOIL = '#4a3d33', LEAF = ['#3f4a2d', '#4d5a36', '#35412b', '#5e6239', '#6b5f35'], BLOOM = ['#c58a8c', '#cfc3ae', '#b56f78'];

const M = MAIN, B = BAY, IN_N = M.eave - 0.05, SLOPE_NS = (RIDGE.y - IN_N) / (RIDGE.b - M.n + M.over), SLOPE_W = (RIDGE.y - IN_N) / (RIDGE.w - M.w + M.over);
const under = (y: number, slope: number): number => (y - IN_N) / slope - M.over;
const up = (f: CrystalPoint[]): CrystalPoint[] => { const [o, u, v] = f as [CrystalPoint, CrystalPoint, CrystalPoint]; return (u[2] - o[2]) * (v[0] - o[0]) - (u[0] - o[0]) * (v[2] - o[2]) > 0 ? f : [...f].reverse(); };
const strap = (p: CrystalPoint, q: CrystalPoint, w: number, h: number, colour: string): RoofPart => {
  const l = Math.hypot(q[0] - p[0], q[2] - p[2]), nx = (-(q[2] - p[2]) / l) * (w / 2), nz = ((q[0] - p[0]) / l) * (w / 2);
  return { type: 'crystal', colour, corners: [p, q].flatMap(([x, y, z]): CrystalPoint[] => [[x + nx, y - h, z + nz], [x - nx, y - h, z - nz], [x + nx, y, z + nz], [x - nx, y, z - nz]]) };
};

const NE = side([M.e, M.n], [B.a + B.half, M.n]), NW = side([B.a - B.half, M.n], [M.w, M.n]), WEST = side([M.w, M.n], [M.w, M.s]), SOUTH = side([M.w, M.s], [M.e, M.s]), EAST = side([M.e, M.s], [M.e, M.n]);
const EIGHT = [7.99, 6.26, 4.55, 2.83, -6.12, -7.84, -9.57, -11.28];
const walls = (): RoofPart[] => {
  const out: RoofPart[] = [], [e0, e1] = [EAST.s(5.4), EAST.s(-1.6)], L = EAST.F.length;
  for (const { F } of [NE, NW, WEST, SOUTH]) { ledges(F, 0, F.length, TABLE.y1, 9.24); out.push(...foot(F, 0, F.length)); }
  ledges(EAST.F, 0, e0, TABLE.y1, 9.24); ledges(EAST.F, e1, L, TABLE.y1, 9.24);
  out.push(...foot(EAST.F, 0, e0), ...foot(EAST.F, e1, L));
  out.push(...bank(NE.F, EIGHT.slice(0, 4).map(NE.s), 1.07, 0.42), ...bank(NW.F, EIGHT.slice(4).map(NW.s), 1.07, 0.42));
  out.push(...eaves(NE.F, 0, NE.F.length, [M.over, 0]), ...eaves(NW.F, 0, NW.F.length, [0, M.over]), ...eaves(WEST.F, 0, WEST.F.length), ...eaves(SOUTH.F, 0, SOUTH.F.length, [M.over, M.over]), ...eaves(EAST.F, 0, e0), ...eaves(EAST.F, e1, L));
  for (const b of [-4.75, 0.85, 6.79]) out.push(...bank(WEST.F, [WEST.s(b)], 1, 0.3));
  const sl = WEST.s(-2.15); pane(WEST.F, sl - 0.2, sl + 0.2, 2.87, 4.47); out.push(...nearOnly([bar(WEST.F, sl - 0.36, sl - 0.2, 2.7, 4.7, 0.08, STONE), bar(WEST.F, sl + 0.2, sl + 0.36, 2.7, 4.7, 0.08, STONE), bar(WEST.F, sl - 0.36, sl + 0.36, 4.47, 4.7, 0.08, STONE)]));
  for (const a of [9.93, 6.6]) out.push(...bank(SOUTH.F, [SOUTH.s(a)], 1, 0.3));
  out.push(...bank(SOUTH.F, [SOUTH.s(-11.6)], 1, 0.3, { ground: false }));
  const cel = SOUTH.s(9.93); pane(forward(SOUTH.F, 0.09), cel - 0.42, cel + 0.42, 0.75, 1.45); out.push(...nearOnly([bar(SOUTH.F, cel - 0.6, cel + 0.6, 1.45, 1.7, 0.13, DARK_STONE)]));
  for (const b of [7.58, -4.35]) out.push(...bank(EAST.F, [EAST.s(b)], 1.1, 0.28, { ground: false }), ...twin(EAST.F, EAST.s(b === 7.58 ? 7.57 : b), 1.86, TABLE.y1));
  out.push(...pipe(EAST.F, EAST.s(9.6), 0.1), ...pipe(EAST.F, EAST.s(-7.36), 0.1), ...pipe(WEST.F, WEST.s(-7.2), 0.1), ...pipe(WEST.F, WEST.s(9.7), 0.1));
  return out;
};

interface Gable { half: number; low: number; high: number; from: number; slope: number; block?: number; out?: number; side?: boolean }
function gable(F: Face, s: number, { half, low, high, from, slope, block = 0.4, out = 0, side: cheeks = true }: Gable): RoofPart[] {
  const n = half > 1.5 ? 7 : 4, back = 0.45, run = half - block, tip = high - (half > 1.5 ? 0.5 : 0.32), y = (d: number): number => tip - ((d - block) / run) * (tip - low), D = (v: number): number => -under(v, slope) - 0.05, deep = Math.min(D(low), -0.6);
  const parts: RoofPart[] = [
    ...(low > from ? [rock(F, s - half, s + half, from, low, out, back)] : []),
    ...range(n).map((i) => { const y0 = low + (i * (tip - low)) / n, y1 = low + ((i + 1) * (tip - low)) / n, w = block + run * (1 - (i + 0.5) / n); return rock(F, s - w, s + w, y0, y1, out, back); }),
    rock(F, s - block, s + block, tip - 0.02, high - 0.06, out, back),
    F.solid([[s - block - 0.12, high - 0.16], [s + block + 0.12, high - 0.16], [s + block + 0.12, high], [s, high + 0.16], [s - block - 0.12, high]], -back - 0.08, out + 0.14, CAP),
  ];
  for (const k of [-1, 1]) {
    parts.push(F.solid([[s + k * (half + 0.23), low - 0.05], [s + k * (half + 0.23), low + 0.12], [s + k * block, tip + 0.18], [s + k * block, tip - 0.02]], -back - 0.06, out + 0.13, CAP));
    parts.push(...nearOnly([F.solid([[s + k * (half - 0.05), low - 0.95 * (half / 2.95)], [s + k * (half + 0.2), low - 0.6 * (half / 2.95)], [s + k * (half + 0.2), low], [s + k * (half - 0.3), low], [s + k * (half - 0.3), low - 0.95 * (half / 2.95)]], -back, out + 0.09, DARK_STONE)]));
    if (cheeks) parts.push({ type: 'crystal', colour: ROCK, corners: [half - 0.2, half].flatMap((d) => [[-back + 0.05, from], [-back + 0.05, low], [deep, low], [deep, Math.max(from, low - 0.4)]].map(([t, v]) => F.at3(s + k * d, t!, v!))) });
  }
  const e = low - 0.02, h = y(0.12), P = (d: number, t: number, v: number): CrystalPoint => F.at3(s + d, t, v), t0 = -back + 0.02;
  parts.push({ type: 'crystal', colour: TILE, corners: [P(-half, t0, e), P(half, t0, e), P(0, t0, h), P(-half, deep, e), P(half, deep, e), P(0, D(h), h)] });
  FACES.push(...[-1, 1].map((k) => up([P(k * half, t0, e), P(0, t0, h), P(0, D(h), h), P(k * half, deep, e)])));
  for (const k of [-1, 1]) parts.push(strap(P(k * half, deep - 0.05, e + 0.06), P(0, D(h) - 0.05, h + 0.07), 0.34, 0.14, FLASHING));
  return parts;
}
const FACES: CrystalPoint[][] = [];

const FRONT = ((): Side => { const S = side([B.a + B.half, B.b], [B.a - B.half, B.b]); return { ...S, F: forward(S.F, 0.08) }; })();
function arcText(F: Face, s: number, y: number, r: number, size: number, text: string, colour: string, t: number): RoofPart[] {
  const h = size * 0.1, rm = r + size / 2, out: RoofPart[] = []; let u = -textWidth(text, size) / 2;
  const P = (x: number, v: number): Pt => { const a = Math.PI / 2 - x / rm; return [s + (r + v) * Math.cos(a), y + (r + v) * Math.sin(a)]; };
  for (const c of text) {
    const g = GLYPHS[c]; if (!g) { u += SPACE * size; continue; }
    for (const [u0, v0, u1, v1] of g.strokes) {
      const p = P(u + u0 * size, v0 * size), q = P(u + u1 * size, v1 * size), l = Math.hypot(q[0] - p[0], q[1] - p[1]), dx = ((q[0] - p[0]) / l) * h, dy = ((q[1] - p[1]) / l) * h;
      out.push(F.solid([[p[0] - dy, p[1] + dx], [q[0] - dy, q[1] + dx], [q[0] + dy, q[1] - dx], [p[0] + dy, p[1] - dx]], t, t + 0.05, colour));
    }
    u += (g.w + GAP) * size;
  }
  return out;
}
const column = (F: Face, s: number, t: number, r: number, y0: number, y1: number): RoofPart[] => {
  const c = F.at3(s, t, 0), at = (q: number): [number, number][] => circle([c[0], c[2]], q, 8, 0.4) as [number, number][];
  return [loft(at(r), y0 + 0.2, at(r * 0.92), y1 - 0.4, STONE), ...nearOnly([loft(at(r * 1.45), y0, at(r * 1.4), y0 + 0.12, DARK_STONE), loft(at(r * 1.3), y0 + 0.12, at(r * 1.05), y0 + 0.22, STONE), loft(at(r * 1.05), y1 - 0.42, at(r * 1.7), y1, STONE), loft(at(r * 1.18), y1 - 0.46, at(r * 1.18), y1 - 0.4, DARK_STONE)])];
};
function portal(F: Face, s: number): RoofPart[] {
  const y = PORTAL.spring, sill = PORTAL.sill, back = PORTAL.back - B.b + 0.08, out: RoofPart[] = [], fine: RoofPart[] = [];
  const polar = (r: number, q: number): Pt => [s - r * Math.cos(q), y + r * Math.sin(q)];
  out.push(...ringStones(F, s, 4.02, y, DARK_STONE, { deep: 0.27, out: 0.24, k: 18, t0: -0.1 }), ...ringStones(F, s, 3.4, y, STONE, { deep: 0.33, out: 0.09, k: 16, t0: -0.3 }), ...ringStones(F, s, 2.84, y, STONE, { deep: 0.3, out: -0.24, k: 14, t0: -back }), ...ringStones(F, s, 2.36, y, DARK_STONE, { deep: 0.26, out: -0.44, k: 12, t0: -back }), ...ringStones(F, s, 1.94, y, STONE, { deep: 0.23, out: -0.58, k: 12, t0: -back }));
  fine.push(...ringStones(F, s, 4.08, y, STONE, { deep: 0.09, out: 0.29, k: 56, t0: 0.2 }).filter((_, i) => i % 2 === 0));
  const n = 17, step = Math.PI / n;
  for (const i of range(n)) { const q = (i + 0.5) * step; fine.push(F.solid([polar(1.72, q - step * 0.5), polar(1.72, q + step * 0.5), polar(1.5, q + step * 0.42), polar(1.36, q), polar(1.5, q - step * 0.42)], -0.3, -0.06, i % 2 ? '#9d8f77' : '#a89a80'), F.solid([polar(1.68, q - step * 0.24), polar(1.68, q + step * 0.24), polar(1.5, q)], -0.1, -0.03, '#665b49')); }
  for (const i of range(15)) { const q = ((i + 0.5) * Math.PI) / 15; fine.push(F.solid([polar(1.39, q - 0.05), polar(1.39, q + 0.05), polar(1.24, q + 0.055), polar(1.24, q - 0.055)], -0.5, i % 2 ? -0.37 : -0.33, i % 2 ? STONE : '#a1937a')); }
  const T = -back + 0.2, arms = (pts: Pt[], t: number, c = '#a1937a'): RoofPart => F.solid(pts.map(([u, v]): Pt => [s + u, y + 0.1 + v]), T - 0.02, T + t, c);
  out.push(F.solid(archOutline(s, y + 0.02, 1.98, y + 0.05, 0.96, 10), -back, T, STONE));
  fine.push(arms([[-0.17, 0.16], [0.17, 0.16], [0.2, 0.32], [0.13, 0.5], [-0.13, 0.5], [-0.2, 0.32]], 0.09), arms([[-0.1, 0.53], [0.1, 0.53], [0.14, 0.68], [0, 0.73], [-0.14, 0.68]], 0.07), arms([[-0.78, 0], [0.78, 0], [0.7, 0.09], [-0.7, 0.09]], 0.05, DARK_STONE), ...[-1, 1].flatMap((k) => [arms([[k * 0.26, 0.16], [k * 0.34, 0.5], [k * 0.27, 0.6], [k * 0.42, 0.58], [k * 0.5, 0.36], [k * 0.42, 0.13]], 0.08), arms([[k * 0.42, 0.12], [k * 0.48, 0.36], [k * 0.66, 0.24], [k * 0.72, 0.1]], 0.07)]));
  fine.push(...arcText(F, s, y, 1.79, 0.19, 'MUNK SCHOOL OF GLOBAL AFFAIRS', LETTER, 0.09));
  for (const k of [-1, 1]) {
    const seg = (a: number, b: number, y0: number, y1: number, t0: number, t1: number, c: string): RoofPart => F.solid([[s + k * a, y0], [s + k * b, y0], [s + k * b, y1], [s + k * a, y1]], t0, t1, c);
    out.push(seg(1.6, 2.02, sill, 3.9, -0.1, 0.07, STONE), seg(1.4, 1.62, sill, 3.9, -back, -0.42, STONE), seg(0.94, 1.42, sill, 3.9, -back, -0.66, STONE), seg(1.52, 1.62, sill, 3.9, -back, -0.02, DARK_STONE));
    out.push(seg(1.62, 2.34, 3.86, y, -0.1, 0.22, DARK_STONE), seg(1.3, 1.66, 3.86, y, -back, 0.04, DARK_STONE), seg(0.96, 1.36, 3.86, y, -back, -0.3, DARK_STONE));
    out.push(...column(F, s + k * 1.46, -0.17, 0.12, sill, 3.86), ...column(F, s + k * 1.16, -0.5, 0.12, sill, 3.86));
    fine.push(...range(3).map((i) => seg(2, 2.14 - 0.1 * (i % 2), sill + 0.28 + i * 0.58, sill + 0.56 + i * 0.58, -0.05, 0.06, STONE)));
    const D = forward(F, -back + 0.02), c = s + k * 0.475, w = 0.93, L = (a: number, b: number, y0: number, y1: number, t: number, col: string): RoofPart => bar(D, c + a, c + b, y0, y1, t, col, 0);
    out.push({ ...L(-w / 2, w / 2, sill + 0.02, 4.04, 0.08, OAK), glass: GLASS, bands: [-0.19, 0.19].map((d) => ({ from: D.at3(c + d, 0.08, 3.17), to: D.at3(c + d, 0.08, 3.74), width: 0.27 })) } as RoofPart);
    fine.push(...[-0.19, 0.19].flatMap((d) => ringStones(D, c + d, 0.25, 3.64, OAK_DARK, { deep: 0.05, out: 0.15, k: 5, t0: 0.05 })), ...[-0.35, 0, 0.35].map((d) => L(d - 0.03, d + 0.03, 3.15, 3.66, 0.15, OAK_DARK)), L(-0.4, 0.4, 3.08, 3.15, 0.15, OAK_DARK), L(-0.41, 0.41, 3.86, 3.92, 0.12, OAK_DARK));
    for (const d of [-0.2, 0.2]) for (const [y0, y1] of [[2.27, 2.58], [2.68, 2.99]] as const) fine.push(L(d - 0.15, d + 0.15, y0, y1, 0.1, OAK_DARK), L(d - 0.11, d + 0.11, y0 + 0.04, y1 - 0.04, 0.115, OAK));
    fine.push(L(-w / 2, w / 2, sill + 0.02, sill + 0.16, 0.1, '#8f8c86'), L(-k * 0.385 - 0.02, -k * 0.385 + 0.02, 2.75, 3.55, 0.17, IRON));
  }
  out.push(bar(F, s - 0.98, s + 0.98, 4.04, y + 0.08, -0.64, STONE, -back)); fine.push(bar(F, s + 0.32, s + 0.6, 3.02, 3.07, -back + 0.12, '#b0aca2', -back));
  return [...out, ...nearOnly(fine)];
}
const bay = (): RoofPart[] => {
  const F = FRONT.F, L = F.length, m = L / 2, out: RoofPart[] = [], BE = side([B.a + B.half, M.n], [B.a + B.half, B.b]), BW = side([B.a - B.half, B.b], [B.a - B.half, M.n]);
  for (const [p, q] of [[0, m - 2.3], [m + 2.3, L]] as const) out.push(...foot(F, p, q));
  for (const { F: G } of [BE, BW]) out.push(...foot(G, 0, G.length));
  out.push(rock(F, 0, m - 1.61, TABLE.y1, 5.7, 0, 0.16), rock(F, m + 1.61, L, TABLE.y1, 5.7, 0, 0.16), rock(F, 0, L, 5.7, B.top, 0, 0.16));
  out.push(...portal(F, m));
  const at = [-1.02, 0, 1.02], P = 1.88, y = 7.08, spring = 8.52, r = 0.385;
  for (const d of at) out.push(...archSash(F, m + d, y + 0.12, 0.6, 1.55), ...spandrel(F, m + d, r, spring, 9.33, 0.51, -0.05, 0.16, STONE, 6), ...nearOnly(ringStones(F, m + d, r * 2, spring, DARK_STONE, { deep: 0.09, out: 0.2, k: 8 })));
  for (const k of [-1, 1]) out.push(bar(F, m + k * 1.705 - 0.175, m + k * 1.705 + 0.175, y, 9.33, 0.16, STONE), ...nearOnly(range(3).map((i) => bar(F, m + k * (P + 0.1) - 0.1, m + k * (P + 0.1) + 0.1, y + 0.3 + i * 0.72, y + 0.66 + i * 0.72, 0.1, STONE))));
  for (const d of [-1.47, -0.51, 0.51, 1.47]) out.push(...shaft(F, m + d, y + 0.02, spring, 0.075, 0.18, STONE));
  out.push(bar(F, m - P - 0.1, m + P + 0.1, 6.9, y, 0.24, DARK_STONE), ...nearOnly(range(26).map((i) => bar(F, m - P + i * 0.15 - 0.04, m - P + i * 0.15 + 0.04, 6.8, 6.92, 0.17, STONE))));
  for (const k of [-1, 1]) out.push(...archSash(F, m + k * 0.4, 10.76, 0.46, 0.92), ...ringStones(F, m + k * 0.4, 0.54, 11.4, STONE, { deep: 0.36, out: 0.13, k: 8 }), bar(F, m + k * 0.9 - 0.23, m + k * 0.9 + 0.23, 10.7, 11.42, 0.13, STONE));
  out.push(...shaft(F, m, 10.74, 11.42, 0.08, 0.17, STONE), bar(F, m - 1.2, m + 1.2, 10.56, 10.72, 0.2, DARK_STONE));
  out.push(...gable(F, m, { half: B.half, low: 12.2, high: 14.02, from: B.top - 0.02, slope: SLOPE_NS, block: 0.5, side: false }));
  return out;
};

const box4 = (a0: number, b0: number, a1: number, b1: number): Face[] => [plane([a0, b1], [a1, b1]), plane([a1, b1], [a1, b0]), plane([a1, b0], [a0, b0]), plane([a0, b0], [a0, b1])];
function stack({ a0, a1, b0, b1, top }: { a0: number; a1: number; b0: number; b1: number; top: number }, y0: number, smooth: boolean, pots: number): RoofPart[] {
  const W = box4(a0, b0, a1, b1), long = a1 - a0 > b1 - b0, out: RoofPart[] = smooth ? [slab(a0, b0, a1, b1, y0, top, STONE)] : W.map((F) => rock(F, 0, F.length, y0, top, 0, 0.3));
  out.push(slab(a0 - 0.05, b0 - 0.05, a1 + 0.05, b1 + 0.05, top - 0.55, top - 0.42, DARK_STONE), slab(a0 - 0.14, b0 - 0.14, a1 + 0.14, b1 + 0.14, top, top + 0.2, DARK_STONE), slab(a0 - 0.05, b0 - 0.05, a1 + 0.05, b1 + 0.05, top + 0.2, top + 0.36, STONE), ...W.flatMap((F) => corbels(F, 0.1, F.length - 0.1, top - 0.32, 0.32, 0.13, 0.13, 0.34, STONE)));
  for (const i of range(pots)) { const f = (i + 0.5) / pots, a = long ? a0 + f * (a1 - a0) : (a0 + a1) / 2, b = long ? (b0 + b1) / 2 : b0 + f * (b1 - b0); out.push(loft(ring([a, b], 0.21, 6).map(([p, q]) => exact(p, q)), top + 0.3, ring([a, b], 0.16, 6).map(([p, q]) => exact(p, q)), top + 1.1, '#a87b5c')); }
  return out;
}
const roofs = (): RoofPart[] => {
  const o = M.over, y = IN_N, [w, e, n, s] = [M.w - o, M.e + o, M.n - o, M.s + o], R = RIDGE, rw = [R.w, R.b, R.y] as const, re = [R.e, R.b, R.y] as const, out: RoofPart[] = [];
  out.push(hull(TILE, [w, n, y], [e, n, y], [e, s, y], [w, s, y], rw, re));
  const P = (p: readonly [number, number, number]): CrystalPoint => at3(...p);
  FACES.push(...[[[w, n, y], [e, n, y], re, rw], [[w, s, y], [e, s, y], re, rw], [[w, n, y], [w, s, y], rw], [[e, n, y], [e, s, y], re]].map((f) => up((f as [number, number, number][]).map(P))));
  for (const [p, q] of [[[w, n, y + 0.05], [R.w, R.b, R.y + 0.05]], [[w, s, y + 0.05], [R.w, R.b, R.y + 0.05]], [[e, n, y + 0.05], [R.e, R.b, R.y + 0.05]], [[e, s, y + 0.05], [R.e, R.b, R.y + 0.05]], [[R.w, R.b, R.y + 0.1], [R.e, R.b, R.y + 0.1]]] as const) out.push(strap(P(p), P(q), 0.26, 0.16, TILE_RIB));
  for (const a of [R.w, R.e]) out.push(...nearOnly([loft(ring([a, R.b], 0.2, 6).map(([p, q]) => exact(p, q)), R.y, ring([a, R.b], 0.1, 6).map(([p, q]) => exact(p, q)), R.y + 0.38, TILE_RIB)]));
  const g = { half: 2.3, low: 11.9, high: 13.55, from: 10.3 };
  out.push(...gable(WEST.F, WEST.s(0.6), { ...g, slope: SLOPE_W }), ...gable(SOUTH.F, SOUTH.s(-1.1), { ...g, slope: SLOPE_NS }), ...[-7.6, 6.6].flatMap((a) => gable(SOUTH.F, SOUTH.s(a), { half: 0.95, low: 11.35, high: 12.4, from: 10.3, slope: SLOPE_NS, block: 0.24 })));
  for (const [F, c, ds] of [[WEST.F, WEST.s(0.6), [-0.5, 0.5]], [SOUTH.F, SOUTH.s(-1.1), [0]]] as const) {
    for (const d of ds) out.push(...archSash(F, c + d, 11, 0.52, 1.08), ...nearOnly([...ringStones(F, c + d, 0.56, 11.82, STONE, { deep: 0.2, out: 0.09, k: 6 }), bar(F, c + d - 0.48, c + d - 0.28, 10.95, 11.82, 0.08, STONE), bar(F, c + d + 0.28, c + d + 0.48, 10.95, 11.82, 0.08, STONE)]));
    out.push(...nearOnly([bar(F, c - 1.05, c + 1.05, 10.8, 10.98, 0.14, DARK_STONE)]));
    if (ds.length === 1) for (const d of [-0.88, 0.88]) { pane(F, c + d - 0.2, c + d + 0.2, 11.1, 11.55); out.push(...nearOnly([bar(F, c + d - 0.32, c + d + 0.32, 11.55, 11.7, 0.08, STONE)])); }
  }
  for (const a of [-7.6, 6.6]) { const c = SOUTH.s(a); pane(SOUTH.F, c - 0.24, c + 0.24, 10.75, 11.3); out.push(...nearOnly([bar(SOUTH.F, c - 0.38, c + 0.38, 11.3, 11.45, 0.08, STONE), bar(SOUTH.F, c - 0.38, c + 0.38, 10.6, 10.75, 0.12, DARK_STONE)])); }
  const [a0, a1, b0, b1] = [-5.7, 3.45, 1.42, 2.95], q = (b: number): number => R.y - (b - R.b) * SLOPE_NS, wide = (a1 - a0) / 6;
  out.push({ ...hull(WHITE, [a0, b0, q(b0) - 0.1], [a1, b0, q(b0) - 0.1], [a0, b1, q(b1) - 0.1], [a1, b1, q(b1) - 0.1], [a0, b0, q(b0) + 0.22], [a1, b0, q(b0) + 0.22], [a0, b1, q(b1) + 0.22], [a1, b1, q(b1) + 0.22]), glass: '#3d4a50', bands: range(6).map((i) => { const a = a0 + (i + 0.5) * wide; return { from: at3(a, b0 + 0.17, q(b0 + 0.17) + 0.22), to: at3(a, b1 - 0.17, q(b1 - 0.17) + 0.22), width: wide - 0.22 }; }) } as RoofPart);
  out.push(slab(-6.65, 4.55, -4.35, 11.2, 10.4, 13.75, '#b9b6ae'), slab(-6.75, 4.45, -4.25, 5.6, 13.6, 13.92, '#85898a'), slab(-6.75, 5.6, -4.25, 11.2, 13.75, 13.92, PALE));
  out.push(...stack(STACK, 12.5, false, 2), ...stack(REAR_STACK, 11.5, true, 2));
  for (const [a, b] of [[-0.6, -0.9], [0.9, 4.1], [-7.2, 4.5], [-12.1, -2.2]] as const) { const f = Math.min((b - M.n + o) * SLOPE_NS, (M.s + o - b) * SLOPE_NS, (a - M.w + o) * SLOPE_W) + y; out.push(...nearOnly([slab(a - 0.17, b - 0.17, a + 0.17, b + 0.17, f - 0.2, f + 0.5, '#c9c7c0')])); }
  const H = HOUSE, S = side([H.a0, H.b1], [H.a1, H.b1]);
  for (const F of [S.F, side([H.a0, H.b0], [H.a0, H.b1]).F]) ledges(F, 0, F.length, 11.5, H.top);
  out.push(slab(H.a0 - 0.3, H.b0 - 0.1, H.a1, H.b1 + 0.3, H.top, H.top + 0.2, '#4c4e4c'), slab(H.a0 - 0.2, H.b0, H.a1, H.b1 + 0.2, H.top + 0.2, H.top + 0.26, PALE)); pane(S.F, S.s(8.6), S.s(9.25), 13.42, 14.1); out.push(...nearOnly([bar(S.F, S.s(8.45), S.s(9.4), 14.1, 14.28, 0.07, STONE), bar(S.F, S.s(8.45), S.s(9.4), 13.27, 13.42, 0.1, DARK_STONE)]));
  out.push(...tiles(FACES, TILE_ROW, TILE_RIB));
  return out;
};

const N = 24, TURN = 159.8, T = TOWER, HALF = Math.PI / N;
const spot = (r: number, deg: number): AB => ring(T.c, r, 1, deg)[0]!;
const facet = (r: number, deg: number, n = N): Face => { const R = r / Math.cos(Math.PI / n), h = 180 / n; return plane(spot(R, deg + h), spot(R, deg - h)); };
const round = (r: number, n = N): [number, number][] => ring(T.c, r / Math.cos(Math.PI / n), n, TURN + 180 / n).map(([a, b]) => exact(a, b) as [number, number]);
const tower = (): RoofPart[] => {
  const out: RoofPart[] = [], fine: RoofPart[] = [], w = 2 * T.r * Math.tan(HALF);
  for (const i of range(N)) {
    const deg = TURN - i * (360 / N), d = ((deg % 360) + 360) % 360, open = d < 196 || d > 344, F = facet(T.r, deg);
    if (open) out.push(...foot(F, 0, w, 0, 0.0105));
    out.push(rock(F, 0, w, open ? TABLE.y1 : 9.9, 15.1, 0, 0.3)); out.push(bar(F, 0, w, 15.1, 15.45, 0.03, STONE, -0.3));
  }
  for (const i of range(38)) { const F = facet(T.r, (i * 360) / 38, 38), m = F.length / 2; fine.push(F.solid([[m - 0.12, 15.02], [m + 0.12, 15.02], [m + 0.12, 15.5], [m - 0.12, 15.5]], -0.05, 0.3, STONE), F.solid([[m - 0.09, 14.86], [m + 0.09, 14.86], [m + 0.09, 15.03], [m - 0.09, 15.03]], -0.05, 0.16, STONE)); }
  for (const i of range(76)) { const F = facet(T.r + 0.3, (i * 360) / 76, 76), m = F.length / 2; fine.push(bar(F, m - 0.08, m + 0.08, 15.62, 15.78, 0.14, STONE)); }
  out.push(loft(round(T.r + 0.24), 15.45, round(T.r + 0.34), 15.64, STONE), loft(round(T.r + 0.34), 15.64, round(T.r + 0.44), 15.86, DARK_STONE), loft(round(4.27), 15.86, round(4.27), T.ring, COPPER), loft(round(4.22), T.ring, round(T.drum), T.ring + 0.36, FLASHING));
  const n = 18, F18 = (r: number, i: number): Face => facet(r, TURN + (i * 360) / n, n);
  out.push(loft(round(T.drum - 0.04, n), T.ring + 0.2, round(T.drum - 0.04, n), 17.3, STONE));
  for (const i of range(n)) { const F = F18(T.drum - 0.02, i), m = F.length / 2; pane(F, m - 0.29, m + 0.29, 16.52, 17.08); fine.push(bar(F, m - 0.52, m - 0.3, 16.3, 17.2, 0.1, STONE), bar(F, m + 0.3, m + 0.52, 16.3, 17.2, 0.1, STONE), bar(F, m - 0.32, m + 0.32, 16.36, 16.52, 0.09, DARK_STONE), bar(F, m - 0.4, m - 0.24, 17.12, 17.3, 0.24, STONE), bar(F, m + 0.24, m + 0.4, 17.12, 17.3, 0.24, STONE)); }
  out.push(loft(round(3.16), 17.22, round(3.3), 17.42, STONE), loft(round(3.44), 17.42, round(3.44), 17.58, COPPER), loft(round(3.42), 17.58, round(3.2), T.deck - 0.06, BROWN_COPPER), loft(round(3.2), T.deck - 0.06, round(3.18), T.deck, PALE));
  const path = (r: number): [number, number][] => { const p = round(r).reverse(); return [...p, p[0]!]; };
  for (const [y, h] of [[T.deck + 1.14, 0.06], [T.deck + 0.95, 0.035], [T.deck + 0.08, 0.035]] as const) out.push({ type: 'wallCourse', path: path(3.1), y, height: h, depth: 0.05, colour: IRON });
  out.push({ type: 'scoreLines', dir: 'ribs', pitch: 0.13, width: 0.028, out: 0.004, colour: IRON, faces: range(N).flatMap((i) => { const F = facet(3.08, TURN + i * (360 / N)), q = [F.at3(0, 0, T.deck + 0.05), F.at3(F.length, 0, T.deck + 0.05), F.at3(F.length, 0, T.deck + 1.15), F.at3(0, 0, T.deck + 1.15)]; return [q, [...q].reverse()]; }) });
  out.push(slab(T.c[0] + 0.5, T.c[1] + 0.4, T.c[0] + 1.6, T.c[1] + 1.4, T.deck, T.deck + 0.45, PALE));
  const W = (deg: number, w0: number, y0: number, y1: number): RoofPart[] => { const F = facet(T.r + 0.035, deg); return small(F, F.length / 2, w0, y0, y1); };
  for (const deg of [182.3, 137.3, 92.3, 47.3, 2.3]) out.push(...W(deg, 0.62, 7.42, 9.1));
  for (const deg of [204.8, 159.8, 114.8, 69.8, 24.8, -20.2]) out.push(...W(deg, 0.56, 13.24, 14.3));
  for (const deg of [114.8, 69.8, 24.8]) out.push(...W(deg, 0.72, 3.26, 4.5));
  const G = facet(T.r, TURN), m = G.length / 2, g = 0.5, lights = [[2.85, 6.06], [6.36, 9.28], [9.58, 11.66]] as const;
  out.push(bar(G, m - g, m + g, 2.75, 11.76, 0.06, BRONZE, -0.2), ...nearOnly([bar(G, m - g - 0.05, m - g + 0.06, 2.68, 11.8, 0.2, BRONZE), bar(G, m + g - 0.06, m + g + 0.05, 2.68, 11.8, 0.2, BRONZE), bar(G, m - g, m + g, 11.68, 11.8, 0.2, BRONZE), bar(G, m - g, m + g, 2.68, 2.8, 0.2, BRONZE), bar(G, m - g, m + g, 6.06, 6.36, 0.14, '#6d4a3a'), bar(G, m - g, m + g, 9.28, 9.58, 0.14, '#6d4a3a')]));
  out.push({ type: 'stripWindows', bar: 0.05, deep: 0.1, out: 0.075, colour: BRONZE, glass: '#4a555c', windows: lights.map(([y0, y1]) => ({ left: G.at(m - g + 0.05, 0), right: G.at(m + g - 0.05, 0), y: y0, height: y1 - y0 })) });
  return [...out, ...nearOnly(fine)];
};

const AMPERSAND = [[0.7, 0, 0.15, 0.72], [0.15, 0.72, 0.3, 1], [0.3, 1, 0.48, 0.78], [0.48, 0.78, 0, 0.28], [0, 0.28, 0.2, 0], [0.2, 0, 0.68, 0.42]] as const;
const stroke = (F: Face, s: number, y: number, k: number, a: number, b: number, c: number, d: number): RoofPart => { const l = Math.hypot(c - a, d - b), u = (-(d - b) / l) * 0.1, v = ((c - a) / l) * 0.1, p = (x: number, z: number): Pt => [s + x * k, y + z * k]; return F.solid([p(a + u, b + v), p(c + u, d + v), p(c - u, d - v), p(a - u, b - v)], -0.01, 0.04, '#eeeeea'); };
let seed = 3; const chance = (): number => { seed = (seed * 48271) % 2147483647; return seed / 2147483647; };
const rail = (p: CrystalPoint, q: CrystalPoint, h = 0.9, posts = 3): RoofPart[] => [
  strap([p[0], p[1] + h, p[2]], [q[0], q[1] + h, q[2]], 0.05, 0.05, IRON), ...nearOnly([strap([p[0], p[1] + 0.12, p[2]], [q[0], q[1] + 0.12, q[2]], 0.03, 0.03, IRON), ...range(posts).map((i) => { const f = i / (posts - 1), c = [0, 1, 2].map((k) => p[k]! + (q[k]! - p[k]!) * f) as [number, number, number]; return loft(circle([c[0], c[2]], 0.026, 4), c[1] - 0.05, circle([c[0], c[2]], 0.026, 4), c[1] + h, IRON); })]),
  { type: 'scoreLines', dir: 'ribs', pitch: 0.13, width: 0.022, out: 0.003, colour: IRON, faces: [1, -1].map((k) => { const f: CrystalPoint[] = [[p[0], p[1] + 0.1, p[2]], [q[0], q[1] + 0.1, q[2]], [q[0], q[1] + h, q[2]], [p[0], p[1] + h, p[2]]]; return k > 0 ? f : f.reverse(); }) },
];
const forecourt = (): RoofPart[] => {
  const C = COURT, out: RoofPart[] = [], fine: RoofPart[] = [], S = STAIR, f = C.floor, w = C.wall, [p0, p1] = [C.path.a0, C.path.a1];
  out.push(slab(C.a0, C.b, p0, -10.55, 0, f, PAVER), slab(p1, C.b, C.a1, -10.55, 0, f, PAVER), slab(p0, C.b, p1, B.b, 0, f + 0.005, PATH), slab(C.a0 - 0.12, C.b, C.a0, M.n, 0, f + 0.06, BENCH), slab(C.a1, C.b, C.a1 + 0.12, M.n, 0, f + 0.06, BENCH));
  fine.push(...range(7).map((i) => slab(p0, C.b + 0.45 + i * 0.52, p1, C.b + 0.47 + i * 0.52, f, f + 0.012, '#8b8881')), ...[-2.2, -1].map((a) => slab(a - 0.01, C.b, a + 0.01, -11.7, f, f + 0.012, '#8b8881')));
  for (const [a0, a1] of [[w.w, p0], [p1, w.e]] as const) out.push(slab(a0 + 0.08, w.b0 + 0.05, a1 - 0.02, w.b1 - 0.03, 0, w.top - 0.12, BENCH), slab(a0, w.b0, a1, w.b1 + 0.02, w.top - 0.12, w.top, '#b4afa2'));
  const drawn = (t: Tread): void => { out.push(slab(t.a0, t.b0, t.a1, t.b1, 0, t.top, STEP)); fine.push(slab(t.a0 + 0.01, t.b0 - 0.015, t.a1 - 0.01, t.b0 + 0.02, t.top - 0.05, t.top + 0.004, '#8f897e')); };
  LOWER_TREADS.forEach(drawn); TREADS.forEach(drawn);
  out.push(slab(B.a - S.half, S.landing, B.a + S.half, B.b + 0.01, 0, PORTAL.sill, STEP), slab(B.a - PORTAL.half, B.b, B.a + PORTAL.half, PORTAL.back, 0, PORTAL.sill, STEP));
  const toe = S.landing - (S.n - 1) * S.tread, end = toe - 0.05;
  for (const k of [-1, 1]) {
    const a = (d: number): number => B.a + k * (S.half + d);
    out.push(hull(STONE, [a(0), end + 0.2, 0.3], [a(0.42), end + 0.2, 0.3], [a(0), end + 0.2, 1.3], [a(0.42), end + 0.2, 1.3], [a(0), -9, 2.62], [a(0.42), -9, 2.62], [a(0), B.b, 2.62], [a(0.42), B.b, 2.62], [a(0), B.b, 0.3], [a(0.42), B.b, 0.3]));
    out.push(hull(DARK_STONE, [a(-0.03), end + 0.2, 1.28], [a(0.47), end + 0.2, 1.28], [a(-0.03), -9, 2.6], [a(0.47), -9, 2.6], [a(-0.03), end + 0.2, 1.42], [a(0.47), end + 0.2, 1.42], [a(-0.03), -9, 2.74], [a(0.47), -9, 2.74], [a(-0.03), B.b, 2.74], [a(0.47), B.b, 2.74], [a(-0.03), B.b, 2.6], [a(0.47), B.b, 2.6]));
    out.push(slab(Math.min(a(-0.02), a(0.52)), end - 0.32, Math.max(a(-0.02), a(0.52)), end + 0.22, 0.3, 1.24, STONE), hull(DARK_STONE, [a(-0.06), end - 0.36, 1.24], [a(0.56), end - 0.36, 1.24], [a(-0.06), end + 0.26, 1.24], [a(0.56), end + 0.26, 1.24], [a(-0.06), end - 0.36, 1.58], [a(0.56), end - 0.36, 1.58], [a(-0.06), end + 0.26, 1.58], [a(0.56), end + 0.26, 1.58], [a(0.25), end - 0.36, 1.74], [a(0.25), end + 0.26, 1.74]));
    fine.push(hull(STONE, [a(0.06), end - 0.38, 1.42], [a(0.44), end - 0.38, 1.42], [a(0.25), end - 0.38, 1.54], [a(0.25), end - 0.38, 1.3], [a(0.06), end - 0.35, 1.42], [a(0.44), end - 0.35, 1.42], [a(0.25), end - 0.35, 1.54], [a(0.25), end - 0.35, 1.3]));
    out.push(...rail(at3(a(-0.12), toe - 0.12, f), at3(a(-0.12), S.landing + 0.02, PORTAL.sill), 0.92, 4));
  }
  const mid = -1.4; out.push(...[-0.07, 0.07].flatMap((d) => rail(at3(mid + d, C.b - LOWER.n * LOWER.tread + 0.2, 0.05), at3(mid + d, C.b + 0.25, f), 0.88, 2)));
  for (const [a0, a1] of [[C.a0 + 0.05, B.a - S.half - 0.65], [B.a + S.half + 0.65, C.a1 - 0.05]] as const) {
    out.push(slab(a0, -10.55, a1, M.n - 0.1, 0, f + 0.07, SOIL), slab(a0, -10.65, a1, -10.53, 0, f + 0.1, BENCH));
    const n = Math.round((a1 - a0) / 0.95);
    for (const i of range(n * 2)) {
      const row = i % 2, a = a0 + 0.55 + ((i >> 1) + 0.25 * row) * ((a1 - a0 - 1.1) / (n - 0.75)), b = (row ? -8.8 : -9.8) + (chance() - 0.5) * 0.35, r = (row ? 0.42 : 0.28) + chance() * 0.24, h = (row ? 0.8 : 0.4) + chance() * 0.5, colour = LEAF[Math.floor(chance() * LEAF.length)]!, P = (q: number, d: number): [number, number][] => ring([a, b], q, 8, d).map(([u, v]) => exact(u, v) as [number, number]);
      out.push({ type: 'crystal', colour, corners: [...[[0.72, 0, 10], [1, 0.38, 30], [0.93, 0.68, 5], [0.68, 0.9, 25], [0.3, 1, 0]].flatMap(([q, y, d]) => P(r * q! * 0.84, d!).map(([x, z]): CrystalPoint => [x, f + 0.05 + h * y!, z]))] });
      for (const _ of range(row ? 52 : 34)) { const q = chance() * 360, t = 0.35 + chance() * 0.7, rr = r * (t > 0.85 ? 0.5 : 0.86), [x, z] = exact(...ring([a, b], rr, 1, q)[0]!), y = f + h * t, d = 0.08 + 0.07 * chance(), c = row && t > 0.55 && chance() < 0.4 ? BLOOM[Math.floor(chance() * 3)]! : LEAF[Math.floor(chance() * LEAF.length)]!; fine.push({ type: 'crystal', colour: c, corners: [...circle([x, z], d, 4, q).map(([u, v], j): CrystalPoint => [u, y + (j % 2 ? 0.4 : -0.4) * d, v]), [x, y + d * 0.7, z]] }); }
    }
  }
  out.push(slab(11.55, -18.45, 18.65, -16.95, 0, 0.13, SOIL), slab(17.15, -16.95, 18.65, -13.35, 0, 0.13, SOIL));
  for (const { from, to } of SIGNS) {
    const h = 0.25, along = from[1] === to[1], F = along ? plane([to[0] + h, to[1] - h], [from[0] - h, from[1] - h]) : plane([to[0] + h, to[1] + h], [from[0] + h, from[1] - h]), L = F.length;
    for (const [a, b] of [from, to]) out.push(slab(a - h, b - h, a + h, b + h, 0, 1.78, GRANITE));
    out.push(bar(F, 0, L, 1.78, 2.34, 0.01, '#1b1d20', -2 * h - 0.01));
    const text = 'MUNK SCHOOL OF GLOBAL AFFAIRS', k = (L - 0.44) / textWidth(text, 1);
    fine.push(...lettering(F, 0.22, 2.11, k, text, '#eeeeea', { bold: 0.2, deep: 0.05, t: -0.02 }), ...lettering(F, 0.22 + k, 1.89, k, 'PUBLIC POLICY', '#eeeeea', { bold: 0.2, deep: 0.05, t: -0.02 }), ...AMPERSAND.map(([p, q, u, v]) => stroke(F, 0.22, 1.89, k, p, q, u, v)));
  }
  return [...out, ...nearOnly(fine)];
};

const LOW_AT = [...[...TREADS, ...LOWER_TREADS].map((t) => ab(B.a, t.b0 + 0.15)), ab(B.a, STAIR.landing + 0.2), ab(6, -12), ab(-10, -12), ab(6, -15.3), ab(-10, -15.3), ab(14, -17.7), ...[...FENCE.runs, FENCE.low].map((r) => ab((r[0]![0] + r[1]![0]) / 2, (r[0]![1] + r[1]![1]) / 2))];
const roofParts = [...walls(), ...bay(), ...roofs(), ...tower(), ...forecourt(), ...fence()];
export default {
  osm: 'w20251671',
  name: 'The Observatory (Munk School of Global Affairs & Public Policy)',
  wall: ROCK, roof: PALE, trim: STONE, glass: GLASS, style: 'blank', surface: 'brick', mortar: JOINT,
  doors: [{ wall: ab(B.a, PORTAL.back), width: 1.5, height: 2, shape: 'rect' }],
  wallColours: [{ parts: LOW_AT, colour: STEP, minLength: 0.05 }],
  roofParts: [...roofParts, ...joinery(), ...grains()],
} satisfies BuildingProfile;
