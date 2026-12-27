import type { CrystalPoint } from '../appearance/parts/crystal.ts';
import type { BuildingProfile, RoofPart } from '../appearance/profile.ts';
import { ab, ANNEX, BAY, CORE, corner, DECK, E, front, IN_ANNEX, IN_BAY, IN_CORE, LIGHT, MODULE, MODULES, N, RIBBONS, RIM, S, SILL, SOFFIT, STOREY, STOREYS, STRIP, W, wall, type Side } from './kit/215-huron-street-plan.ts';
import { nearOnly } from './kit/near-only.ts';
import { type Face } from './kit/stonework.ts';

const PANEL = '#b2a899', JOINT = '#6d665b', SEAM = '#c6beb0', SHADOW = '#45413b';
const ALU = '#a7aaa5', VENT = '#c3c6c1', BAR = '#7f837f', GLASS = '#43544f', BLIND = '#7e8d84', MILK = '#c9cdc4', NIGHT = '#33403d';
const BLOCKWORK = '#a59b87', PIER = '#afa591', BOARD = '#93897a', POUR = '#918b80', COPING = '#5f5a52', DARK = '#4b4842', AGGREGATE = '#7f7564', CAST = '#b9af9b';
const FRAME = '#b4b8b5', DOOR_GLASS = '#3d4a45', PAINTED = '#d2cdbd', MORTAR = '#a8a291', METAL = '#c0c2bd', NAVY = '#26365a', BRICK = '#7a5044', PLY = '#80624a', YELLOW = '#d3a92b', KIOSK = '#574e42';
const GRAVEL = '#79716a', PLANT = '#b3ac9f', WHITE = '#dcdcd8', IRON = '#2b2d2f', PIPE = '#74808c';

type Pt = readonly [s: number, y: number];
const range = (n: number): number[] => Array.from({ length: n }, (_, i) => i);
const at = (i: number): number => STRIP + i * MODULE;
const F: Record<Side, Face> = { n: front('n'), e: front('e'), s: front('s'), w: front('w') };
const SIDES = ['w', 's', 'e', 'n'] as const;
const box = (s0: number, s1: number, y0: number, y1: number): Pt[] => [[s0, y0], [s1, y0], [s1, y1], [s0, y1]];
const bar = (G: Face, s0: number, s1: number, y0: number, y1: number, t0: number, t1: number, colour: string): ReturnType<Face['solid']> => G.solid(box(s0, s1, y0, y1), t0, t1, colour);
const slab = (a0: number, b0: number, a1: number, b1: number, y0: number, y1: number, colour: string): RoofPart =>
  ({ type: 'block', outline: [ab(a0, b0), ab(a1, b0), ab(a1, b1), ab(a0, b1)], y: y0, height: y1 - y0, colour });
const on3 = (a: number, b: number, y: number): CrystalPoint => { const [x, z] = ab(a, b); return [x, y, z]; };
const patch = (G: Face, s0: number, s1: number, y0: number, y1: number, t: number): CrystalPoint[] => [G.at3(s0, t, y0), G.at3(s1, t, y0), G.at3(s1, t, y1), G.at3(s0, t, y1)];
const uprights = (faces: CrystalPoint[][], width: number, colour: string, out = 0.012): RoofPart => ({ type: 'scoreLines', faces, dir: 'ribs', pitch: 5, width, colour, out });
const levels = (faces: CrystalPoint[][], start: number, width: number, colour: string, pitch: number = STOREY, out = 0.012): RoofPart => ({ type: 'scoreLines', faces, dir: 'courses', pitch, start, width, colour, out });
const pane = (G: Face, s0: number, s1: number, y0: number, y1: number, t0: number, t1: number, frame: string, glass: string, edge = 0.05): RoofPart =>
  ({ ...G.solid(box(s0, s1, y0, y1), t0, t1, frame), glass, bands: [{ from: G.at3((s0 + s1) / 2, t1, y0 + edge), to: G.at3((s0 + s1) / 2, t1, y1 - edge), width: s1 - s0 - 2 * edge }] });
const pipe = (p: CrystalPoint, q: CrystalPoint, r: number, colour: string, n = 6): RoofPart => {
  const d = [q[0] - p[0], q[1] - p[1], q[2] - p[2]] as const, l = Math.hypot(...d), [x, y, z] = [d[0] / l, d[1] / l, d[2] / l], h = Math.hypot(x, z);
  const u = h > 0.01 ? [z / h, 0, -x / h] as const : [1, 0, 0] as const, v = [y * u[2] - z * u[1], z * u[0] - x * u[2], x * u[1] - y * u[0]] as const;
  return { type: 'crystal', colour, corners: [p, q].flatMap((c) => range(n).map((i): CrystalPoint => { const t = (2 * Math.PI * (i + 0.5)) / n, k = r * Math.cos(t), m = r * Math.sin(t); return [c[0] + k * u[0] + m * v[0], c[1] + k * u[1] + m * v[1], c[2] + k * u[2] + m * v[2]]; })) };
};
const run = (points: readonly CrystalPoint[], r: number, colour: string, n = 6): RoofPart[] => points.slice(1).map((q, i) => pipe(points[i]!, q, r, colour, n));

const sill = (k: number): number => SILL + k * STOREY, head = (k: number): number => sill(k) + LIGHT;
const SPANDRELS: readonly Pt[] = range(STOREYS + 1).map((k): Pt => [k ? head(k - 1) : SOFFIT, k < STOREYS ? sill(k) : RIM]);
const BACK = -0.15;
const isWindow = (side: Side, i: number, k: number): boolean => (side !== 'n' || k > 0) && RIBBONS[side].some(([p, q]) => i >= p && i < q);

const panels = (): RoofPart[] => {
  const n = at(2), s = at(1);
  return [
    ...SPANDRELS.slice(0, -1).map(([y0, y1]) => slab(W, N, E, S, y0, y1, PANEL)),
    slab(W + 0.2, N + 0.2, E - 0.2, S - 0.2, head(STOREYS - 1), DECK + 0.05, GRAVEL),
    ...([[W, N, E, N + 0.4], [W, S - 0.4, E, S], [W, N + 0.4, W + 0.4, S - 0.4], [E - 0.4, N + 0.4, E, S - 0.4]] as const).map(([a0, b0, a1, b1]) => slab(a0, b0, a1, b1, head(STOREYS - 1), RIM, PANEL)),
    ...([[W - 0.04, N - 0.04, E + 0.04, N + 0.42], [W - 0.04, S - 0.42, E + 0.04, S + 0.04], [W - 0.04, N + 0.42, W + 0.42, S - 0.42], [E - 0.42, N + 0.42, E + 0.04, S - 0.42]] as const).map(([a0, b0, a1, b1]) => slab(a0, b0, a1, b1, RIM, RIM + 0.1, COPING)),
    ...([[W, N, W + n, N + n], [E - n, N, E, N + n], [W, S - STRIP, W + s, S], [E - s, S - STRIP, E, S], [E - at(17), N, E - at(16), N + 0.6]] as const).map(([a0, b0, a1, b1]) => slab(a0, b0, a1, b1, sill(0), head(STOREYS - 1), PANEL)),
    slab(W + n, N, E - n, N + 0.6, sill(0), head(0), PANEL),
  ];
};
const joints = (): RoofPart[] => SIDES.flatMap((side) => {
  const G = F[side], n = MODULES[side], dark: CrystalPoint[][] = [], pale: CrystalPoint[][] = [], plain: [number, number][] = [], glazed: [number, number][] = [];
  for (let i = 0; i <= n; i++) {
    const list = i % 4 ? pale : dark, u = at(i), mark = (y0: number, y1: number): void => { list.push(patch(G, u - 0.1, u + 0.1, y0, y1, 0)); };
    if (!isWindow(side, i, 1) && !isWindow(side, i - 1, 1)) mark(SOFFIT, RIM);
    else SPANDRELS.forEach(([y0, y1]) => mark(y0, y1));
  }
  const cuts = [0, ...RIBBONS[side].flatMap(([p, q]) => [at(p), at(q)]), G.length];
  cuts.slice(1).forEach((u, i) => { if (u - cuts[i]! > 0.1) (i % 2 ? glazed : plain).push([cuts[i]!, u]); });
  const tall = (list: readonly [number, number][], y0: number): CrystalPoint[][] => list.map(([p, q]) => patch(G, p, q, y0, RIM, 0)), from = side === 'n' ? STOREY : 0;
  return [
    uprights(dark, 0.05, JOINT), uprights(pale, 0.045, SEAM), levels(tall(plain, SOFFIT), sill(0), 0.045, JOINT), levels(tall(plain, SOFFIT), head(0), 0.045, JOINT),
    levels(tall(glazed, SOFFIT + from), sill(0) - 0.035, 0.07, SHADOW), levels(tall(glazed, SOFFIT + from + 1.8), head(0) + 0.02, 0.05, SHADOW),
  ];
});
const chance = (...v: readonly number[]): number => { const q = Math.sin(v.reduce((sum, x, i) => sum + x * [12.9898, 78.233, 37.719][i]!, 1)) * 43758.5453; return q - Math.floor(q); };
const windows = (): RoofPart[] => SIDES.flatMap((side, d) => {
  const G = F[side], out: RoofPart[] = [], papered: RoofPart[] = [], frames: CrystalPoint[][] = [], posts: CrystalPoint[][] = [], columns: CrystalPoint[][] = [], ribbons: CrystalPoint[][] = [], first = side === 'n' ? 1 : 0, t = BACK + 0.055;
  for (const [p, q] of RIBBONS[side]) {
    const bottom = sill(first), top = head(STOREYS - 1);
    ribbons.push(patch(G, at(p), at(q), bottom, top, t));
    for (let i = p + 1; i < q; i++) posts.push(patch(G, at(i) - 0.1, at(i) + 0.1, bottom, top, t));
    for (let i = p; i < q; i++) columns.push(patch(G, at(i + 1) - 0.63, at(i + 1) - 0.07, bottom, top, t));
    for (let k = first; k < STOREYS; k++) {
      const y0 = sill(k), band = (i: number, out: number) => ({ from: G.at3(at(i + 0.5), out, y0 + 0.05), to: G.at3(at(i + 0.5), out, y0 + LIGHT - 0.05), width: MODULE - 0.08 });
      for (let i = p, j; i < q; i = j) {
        const c = chance(d, i, k), len = 4 + Math.floor(chance(d, i, k + 20) * 4), glass = c < 0.24 ? BLIND : c > 0.8 ? NIGHT : GLASS;
        j = q - i - len < 3 ? q : i + len;
        out.push({ type: 'crystal', colour: ALU, corners: [...patch(G, at(i), at(j), y0 - 0.02, y0 + LIGHT + 0.02, BACK), G.at3((at(i) + at(j)) / 2, -0.6, y0 + LIGHT / 2)], glass, bands: range(j - i).map((m) => band(i + m, BACK)) });
        if (chance(d, i, k + 40) < 0.15) { const m = i + 1 + Math.floor(c * 90) % (j - i); if (m < j) papered.push(bar(G, at(m) + 0.05, at(m + 1) - 0.05, y0 + 0.66, y0 + LIGHT - 0.05, BACK - 0.05, BACK + 0.09, MILK)); }
      }
      for (let i = p; i < q; i++) for (const u of [at(i + 1) - 0.6, at(i + 1) - 0.1]) frames.push(patch(G, u - 0.04, u + 0.04, y0 + 0.05, y0 + 0.64, t));
    }
  }
  return [...out, ...nearOnly(papered), uprights(posts, 0.075, ALU), levels(ribbons, SILL + 0.65, 0.05, BAR), uprights(frames, 0.045, VENT, 0.018), levels(columns, SILL + 0.09, 0.05, VENT, STOREY, 0.018), levels(columns, SILL + 0.63, 0.05, VENT, STOREY, 0.018)];
});

const FLOOR = -0.35, DEEP = -0.6;
const pier = (G: Face, s0: number, s1: number, colour = PIER, t = FLOOR): RoofPart => bar(G, s0, s1, 0, SOFFIT, DEEP - 0.15, t, colour);
const screen = (G: Face, s0: number, s1: number, glazed: boolean): RoofPart[] => {
  const n = Math.round((s1 - s0) / 0.355), w = (s1 - s0) / n, h = (SOFFIT - 0.03) / 6, c = 4, q = (s1 - s0) / c, course = (r: number): RoofPart => bar(G, s0, s1, r * h - (r ? 0.025 : 0), r * h + 0.025, DEEP, FLOOR - 0.03, BLOCKWORK);
  return [
    glazed ? { ...bar(G, s0, s1, 0, SOFFIT, DEEP - 0.2, DEEP + 0.03, KIOSK), glass: '#66756f', bands: range(c).map((i) => ({ from: G.at3(s0 + (i + 0.5) * q, DEEP + 0.03, 0.05), to: G.at3(s0 + (i + 0.5) * q, DEEP + 0.03, SOFFIT - 0.05), width: q - 0.06 })) } : bar(G, s0, s1, 0, SOFFIT, DEEP - 0.2, DEEP + 0.05, BOARD),
    course(2), ...nearOnly([...[0, 1, 3, 4, 5, 6].map(course), ...range(n + 1).map((i) => bar(G, s0 + i * w - 0.025, s0 + i * w + 0.025, 0, SOFFIT, DEEP, FLOOR - 0.03, BLOCKWORK))]),
  ];
};
const west = (): RoofPart[] => {
  const G = F.w, t = -0.45, wave = (...pts: readonly (readonly [s0: number, s1: number, y: number])[]): RoofPart[] => pts.slice(1).map(([p1, q1, y1], i) => { const [p0, q0, y0] = pts[i]!; return G.solid([[p0, y0], [q0, y0], [q1, y1], [p1, y1]], FLOOR - 0.05, FLOOR + 0.05, CAST); });
  const leaf = (s0: number, s1: number): RoofPart[] => [
    pane(G, s0, s1, 0.03, 2.3, t - 0.1, t + 0.03, FRAME, DOOR_GLASS, 0.09), ...nearOnly([bar(G, s0 + 0.05, s1 - 0.05, 0.98, 1.05, t, t + 0.13, FRAME)]),
  ];
  return [
    pier(G, 0.36, 4.0, AGGREGATE), ...nearOnly([
      ...wave([0.42, 0.72, 0], [0.5, 0.74, 1.2], [0.66, 0.84, SOFFIT]), ...wave([0.95, 1.15, 0.2], [1.02, 1.22, 1.3], [1.16, 1.34, SOFFIT]), ...wave([1.15, 1.5, 0.35], [1.42, 1.72, 1.0], [1.55, 1.78, 1.7], [1.5, 1.72, SOFFIT]), ...wave([1.0, 1.3, 0], [0.98, 1.35, 0.45]),
      ...wave([1.75, 1.95, 0], [1.9, 2.1, 1.3], [2.05, 2.3, SOFFIT]), ...wave([2.25, 2.55, 0], [2.42, 2.68, 1.2], [2.5, 2.8, SOFFIT]), ...wave([3.05, 3.24, 0], [3.12, 3.34, 1.35], [3.35, 3.62, SOFFIT]), ...wave([2.9, 3.2, 1.75], [2.95, 3.3, 1.55]), ...wave([3.42, 3.66, 0], [3.28, 3.44, 1.2]), ...wave([3.75, 3.96, 0], [3.86, 3.98, 1.4]),
    ]),
    bar(G, 4.0, 7.62, 0, SOFFIT, DEEP - 0.1, t, FRAME), pane(G, 4.27, 5.56, 0.06, 2.42, t - 0.05, t + 0.02, FRAME, DOOR_GLASS, 0.05), ...leaf(5.62, 6.5), ...leaf(6.54, 7.42),
    pier(G, 7.62, 8.05), ...screen(G, 8.05, 14.78, false), pier(G, 14.78, 15.4), ...screen(G, 15.4, 22.0, true), pier(G, 22.0, 22.5), pier(G, 0, 0.36, POUR),
  ];
};
const east = (): RoofPart[] => {
  const G = F.e, L = G.length, t = -0.5, lamp = (f: number): RoofPart[] => nearOnly([bar(G, L - f - 0.17, L - f + 0.17, 6.5, 6.75, 0, 0.32, IRON), bar(G, L - f - 0.12, L - f + 0.12, 6.47, 6.52, 0.08, 0.3, WHITE)]);
  return [
    pier(G, 18.5, L - 0.05, '#c1bbad'), ...screen(G, L - 14.75, L - 8.3, true), pier(G, L - 8.3, L - 7.9), pier(G, L - 15.35, L - 14.75), ...screen(G, L - 22.0, L - 15.35, true), pier(G, 0.4, L - 22.0),
    bar(G, L - 7.9, L - 4.43, 0, SOFFIT, DEEP - 0.1, t, IRON), pane(G, L - 7.75, L - 6.75, 0.05, 2.1, t - 0.05, t + 0.03, '#59635d', NIGHT, 0.08), pane(G, L - 6.71, L - 5.71, 0.05, 2.1, t - 0.05, t + 0.03, '#59635d', NIGHT, 0.08), pane(G, L - 5.6, L - 4.55, 0.05, 2.42, t - 0.05, t + 0.02, '#59635d', NIGHT, 0.06),
    ...nearOnly([bar(G, L - 22.0, L - 8.1, 0, 0.12, FLOOR - 0.1, FLOOR + 0.1, '#a29c90')]), ...[8.6, 5.3, 2.9, 14.5].flatMap(lamp), levels([patch(G, 1, L - 1, 6.3, 7.2, 0)], 6.72, 0.035, '#928b7f', 9),
    pipe(G.at3(L - 4.2, 0.35, 0.95), G.at3(L - 1.2, 0.35, 0.95), 0.03, PIPE), ...nearOnly([pipe(G.at3(L - 4.2, 0.35, 0.55), G.at3(L - 1.2, 0.35, 0.55), 0.03, PIPE)]), ...[4.2, 2.7, 1.2].map((f) => pipe(G.at3(L - f, 0.35, 0), G.at3(L - f, 0.35, 0.97), 0.03, PIPE)),
  ];
};
const north = (): RoofPart[] => [slab(W + 0.36, N, E - 0.36, N + 0.4, 0, SOFFIT, PIER), ...[W + 0.5, E - 0.8].map((a) => slab(a, N - 0.5, a + 0.3, N + 0.05, 0, 5.3, PIER))];
const south = (): RoofPart[] => {
  const G = F.s, L = G.length, t = -0.5, back = -0.97, { u0, u1, deep } = BAY, inside = -0.8 - deep;
  return [
    bar(G, 7.6, 21.6, 0, 2.25, back, t, POUR), bar(G, 7.6, 21.6, 2.25, SOFFIT, back, t - 0.25, DARK), ...nearOnly([bar(G, 17.9, 18.3, 1.15, 1.75, t, t + 0.03, WHITE)]),
    bar(G, 21.6, u0, 0, SOFFIT, back, t + 0.02, '#a69a78'), bar(G, u1, u1 + 1.15, 0, SOFFIT, back, t + 0.02, PIER),
    bar(G, u0 - 0.06, u0 + 0.14, 0, 2.5, inside, back + 0.1, '#75765c'), bar(G, u0, u1, 0, 2.5, inside - 0.05, inside + 0.14, '#3d3b36'), bar(G, u1 - 0.14, u1 + 0.06, 0, 2.5, inside, back + 0.1, DARK), bar(G, u0, u1, SOFFIT - 0.07, SOFFIT + 0.02, inside, t - 0.3, DARK),
    ...nearOnly([bar(G, u0 + 1.5, u0 + 4.6, 2.2, 2.42, -1.2, -1.15, '#a08433'), ...range(9).map((i) => bar(G, u0 + 1.7 + i * 0.31, u0 + 1.9 + i * 0.31, 2.25, 2.37, -1.16, -1.13, '#4b4023')), bar(G, u0 + 0.4, u0 + 1.6, 2.4, 2.47, -3.2, -3, '#e6e3bd')]),
    ...nearOnly([pipe(G.at3(u0 + 0.35, -0.42, 2.0), G.at3(u0 + 0.37, -0.36, 1.99), 0.28, '#b6bbb8', 12)]),
    bar(G, u1 + 1.15, 34.3, 0, 1.15, back, t, POUR), bar(G, u1 + 1.15, 34.3, 1.15, SOFFIT, back, t - 0.08, PLY), levels([patch(G, u1 + 1.2, 34.25, 1.15, SOFFIT, t - 0.08)], 1.85, 0.03, '#5f4836', 0.7), bar(G, 34.3, L - 0.4, 0, SOFFIT, back, t, POUR),
    bar(G, 35.0, 36.0, 0, 2.1, t, t + 0.05, '#66717a'), ...nearOnly([bar(G, 35.12, 35.88, 1.55, 1.95, t, t + 0.07, NAVY), bar(G, 35.85, 35.9, 0.95, 1.1, t, t + 0.1, METAL), bar(G, 24.9, 25.3, 2.75, 3.0, 0, 0.35, IRON), bar(G, 34.45, 34.75, 1.9, 2.05, t, t + 0.3, IRON)]),
    ...[u1 - 0.1, u1 + 1.1, 31.6, 33.4, 36.6].flatMap((u) => [pipe(G.at3(u, 0.35, 0), G.at3(u, 0.35, 1.05), 0.085, YELLOW, 8)]),
  ];
};

const annex = (): RoofPart[] => {
  const { w, e, n: north, s, top } = ANNEX, n = S - 0.5, X = wall([w, north], [w, s], [0, 0]), Y = wall([w, s], [e, s], [0, 0]), Z = wall([e, s], [e, north], [w, 14]), off = S - north, y1 = 2.53;
  const plate = (G: Face, s0: number, s1: number, y0: number, h: number, colour: string, t = 0.04): RoofPart => bar(G, s0, s1, y0, y0 + h, -0.05, t + 0.05, colour);
  return [
    ...nearOnly([slab(w - 0.06, n, w + 0.24, s + 0.06, top - 0.02, y1, METAL), slab(e - 0.24, n, e + 0.06, s + 0.06, top - 0.02, y1, METAL), slab(w + 0.24, s - 0.24, e - 0.24, s + 0.06, top - 0.02, y1, METAL)]),
    slab(w + 0.2, n, e - 0.2, s - 0.2, top - 0.1, top + 0.03, GRAVEL),
    ...nearOnly([plate(X, off + 5.5, off + 6.15, 1.45, 0.4, '#9aa3a8', 0.05), ...range(4).map((i) => plate(X, off + 5.56, off + 6.09, 1.49 + i * 0.09, 0.045, KIOSK, 0.065)),
      plate(X, off + 9.2, off + 10.1, 1.68, 0.64, NAVY), ...([[2.18, 0.12, 0.78], [1.98, 0.08, 0.5], [1.88, 0.08, 0.55], [1.72, 0.07, 0.6]] as const).map(([y, a, b]) => plate(X, off + 9.2 + a, off + 9.2 + b, y, 0.05, '#c9d0dc', 0.055))]),
    ...nearOnly([plate(Y, 2.25, 2.6, 1.9, 0.38, WHITE), plate(Y, 2.33, 2.52, 1.98, 0.22, IRON, 0.05), plate(Y, 3.3, 3.8, 1.6, 0.34, '#3a322b', 0.03)]),
    ...nearOnly([{ type: 'crystal', colour: '#a9b2b8', corners: [6.2, 7.15].flatMap((u) => [Y.at3(u, -0.05, 1.5), Y.at3(u, 0.06, 1.5), Y.at3(u, -0.05, 0.85), Y.at3(u, 0.5, 0.85), Y.at3(u, 0.5, 0.92)]) }]),
    bar(Z, 1.0, 6.6, 0, top - 0.02, -0.05, 0.05, BRICK), levels([patch(Z, 1.0, 6.6, 0, top - 0.05, 0.05)], 0.08, 0.014, '#a08a7f', 0.08), bar(Z, 1.65, 6.0, 0, 2.12, 0, 0.09, PAINTED), bar(Z, 1.78, 5.87, 0, 2.02, 0, 0.12, WHITE),
    levels([patch(Z, 1.78, 5.87, 0, 2.02, 0.12)], 0.5, 0.03, '#a9aba7', 0.5), ...nearOnly(range(6).map((i) => bar(Z, 2.02 + i * 0.64, 2.45 + i * 0.64, 1.2, 1.38, 0, 0.14, '#3f4a50'))),
    ...nearOnly([slab(W - 2.5, S - 0.75, W - 1.15, S + 1.15, 0, 0.14, POUR)]), slab(W - 2.25, S - 0.6, W - 1.4, S + 1.0, 0.14, 1.5, KIOSK), ...nearOnly([slab(W - 2.27, S - 0.62, W - 1.38, S + 1.02, 0.42, 0.45, IRON), slab(W - 2.27, S + 0.19, W - 2.2, S + 0.21, 0.45, 1.46, IRON)]),
    ...(() => { const G = F.w, u = 12.5, o = 2.1; return [bar(G, u - 0.5, u + 0.5, 0.45, 1.75, o, o + 0.08, '#c3cdca'), ...nearOnly([...[-0.55, 0.55].map((d) => bar(G, u + d - 0.04, u + d + 0.04, 0, 1.68, o - 0.02, o + 0.1, '#335063')), ...[0.6, 1.5].map((y) => bar(G, u - 0.52, u + 0.52, y, y + 0.03, o - 0.01, o + 0.095, '#335063')), bar(G, u - 0.3, u + 0.3, 1.03, 1.08, o, o + 0.095, '#51606a'), bar(G, u - 0.06, u + 0.06, 1.58, 1.7, o, o + 0.095, '#51606a'), bar(G, u - 0.1, u + 0.32, 1.61, 1.65, o, o + 0.095, '#51606a')])]; })(),
  ];
};

const roof = (): RoofPart[] => {
  const y = DECK + 0.05, top = 37.3, A = (u: number): number => W + u, B = (v: number): number => N + v;
  const room = (a0: number, b0: number, a1: number, b1: number): RoofPart => slab(A(a0), B(b0), A(a1), B(b1), y - 0.02, top, PLANT);
  const low = (a0: number, b0: number, a1: number, b1: number, h: number, colour: string): RoofPart => slab(A(a0), B(b0), A(a1), B(b1), y - 0.02, y + h, colour);
  return [
    room(5.4, 7.8, 30.2, 16.1), room(5.4, 1.65, 9.85, 7.8), slab(A(5.7), B(8.0), A(29.9), B(15.8), top - 0.05, top + 0.03, GRAVEL), slab(A(5.7), B(1.95), A(9.55), B(8.05), top - 0.05, top + 0.03, GRAVEL),
    slab(A(8.4), B(11.5), A(9.8), B(12.7), top, top + 0.55, WHITE), ...nearOnly([slab(A(9.8), B(11.75), A(10.4), B(12.4), top, top + 0.35, METAL), pipe(on3(A(20.2), B(12.1), top), on3(A(20.2), B(12.1), top + 0.7), 0.12, METAL)]),
    low(31.9, 4.6, 35.5, 9.0, 1.7, '#8f8b80'), low(31.8, 4.7, 33.4, 8.9, 1.95, '#c4c0a4'), pipe(on3(A(34.6), B(3.7), y), on3(A(34.6), B(3.7), y + 1.5), 0.95, '#5c6062', 12),
    ...nearOnly(run([on3(A(32.6), B(8.8), y + 1.5), on3(A(32.6), B(10.0), y + 1.45), on3(A(33.1), B(10.9), y + 1.1), on3(A(33.2), B(11.7), y + 0.35)], 0.42, '#d5d5cf', 8)),
    ...nearOnly([low(31.7, 2.7, 33.2, 3.45, 0.6, WHITE), low(35.55, 7.0, 36.1, 8.4, 0.7, WHITE), low(36.25, 7.0, 36.9, 8.4, 0.7, WHITE), low(35.8, 1.5, 36.9, 3.2, 0.75, '#c9c9c4'), low(29.4, 4.5, 30.7, 6.1, 0.5, '#b7aa97'), low(30.25, 12.6, 30.75, 14.1, 0.9, WHITE)]),
    ...nearOnly([...[15.65, 18.25, 19.3, 21.95].flatMap((u) => [low(u - 0.13, 16.1, u + 0.13, 18.7, 0.25, '#cbc8bf'), low(u - 0.13, 16.1, u + 0.13, 16.3, 1.6, '#cbc8bf')])]),
    ...nearOnly([[6.7, 18.0], [28.4, 17.9], [18.4, 5.9], [24.3, 17.6], [3.4, 5.6]].map(([u, v]) => pipe(on3(A(u!), B(v!), y), on3(A(u!), B(v!), y + 0.45), 0.14, COPING))),
  ];
};

const place = (G: Face, s: number, t: number) => G.at(s, t);
export default {
  osm: 'w12872635',
  name: '215 Huron Street',
  wall: PANEL, roof: GRAVEL, trim: ALU, glass: GLASS, style: 'blank', surface: 'painted-brick', mortar: MORTAR,
  wallColours: [{ parts: [corner(IN_CORE), corner(IN_BAY)], colour: DARK, minLength: 0.1 }, { parts: [corner(IN_ANNEX)], colour: PAINTED, minLength: 0.1 }],
  doors: [{ wall: place(F.w, 6.5, -0.65), width: 1.6, height: 2.1, shape: 'rect' }, { wall: place(F.e, F.e.length - 6.7, -0.65), width: 1.6, height: 2.0, shape: 'rect' }],
  roofParts: [...panels(), ...windows(), ...joints(), ...west(), ...south(), ...east(), ...north(), ...annex(), ...roof()],
} satisfies BuildingProfile;
