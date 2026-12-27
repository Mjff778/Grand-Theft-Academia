import type { CrystalPoint } from '../appearance/parts/crystal.ts';
import type { RunsFace, RunsOpening } from '../appearance/parts/brick-runs.ts';
import type { ReliefBar } from '../appearance/parts/relief-panels.ts';
import type { StripWindow } from '../appearance/parts/strip-windows.ts';
import type { BuildingProfile, RoofPart } from '../appearance/profile.ts';
import { lettering, textWidth } from './kit/lettering.ts';
import { nearOnly } from './kit/near-only.ts';
import { archOutline, circle, loft, ringStones, type Face } from './kit/stonework.ts';
import {
  ab, ANNEX, BAY, BLOCK, CROSS, DOOR, east, FRONT, FRONT_STEPS, GARDEN, GARDEN_STEPS, JOIN, LIFT, LINK, LINK_END, LOFT, NECK, NORTH, north, NORTH_STEPS, PLANT, PORCH, SHED, side, SIDE_BOX,
  SOUTH, south, STAIR, STOOP, TOP, west, type Box, type Side, type Tread,
} from './kit/st-hildas-college-plan.ts';


const BRICK = '#5b4338', MORTAR = '#8c7f71', ARCH = '#5d4337', PORCH_BRICK = '#8c5340', QUOIN = '#614a3f';
const STONE = '#bdb4a2', PALE = '#cbc2af', WORN = '#9f9788', STEP = '#a9a296', CREAM = '#dad3bd', BARS = '#d2cbb8';
const GLASS = '#2f363d', DOOR_RED = '#6a2c1b', DOOR_PANEL = '#7a3a24', GREEN = '#3c5a4c', IRON = '#222426', BRASS = '#a8884a';
const COPPER = '#a2b4a2', GUTTER = '#74897b', LEAD = '#50565c', DARK = '#3b3d3d';
const SLATE = '#848578', SLATE_LINE = '#6a6b60', CHEEK = '#7a7a6e', SLATE_B = '#83827e', SLATE_LINE_B = '#6a6966';
const MEMBRANE = '#d9d7cf', FELT = '#a9a8a1', METAL = '#b9bcbb', TIMBER = '#8f8678', SOIL = '#5c5642';
const LEAF = '#5a6b35', LEAF2 = '#76803f', LEAF3 = '#8c7f46';

type Pt = readonly [s: number, y: number];
const range = (n: number): number[] => Array.from({ length: n }, (_, i) => i);
const box = (s: number, w: number, y0: number, y1: number): Pt[] => [[s - w / 2, y0], [s + w / 2, y0], [s + w / 2, y1], [s - w / 2, y1]];
const bar = (F: Face, s0: number, s1: number, y0: number, y1: number, out: number, colour: string, from = -0.05): RoofPart => F.solid([[s0, y0], [s1, y0], [s1, y1], [s0, y1]], from, out, colour);
const disc = (s: number, y: number, r: number, n = 8): Pt[] => range(n).map((i) => [s + r * Math.cos((2 * Math.PI * i) / n), y + r * Math.sin((2 * Math.PI * i) / n)]);
const at3 = (a: number, b: number, y: number): CrystalPoint => { const p = ab(a, b); return [p[0], y, p[1]]; };
const slab = (a0: number, b0: number, a1: number, b1: number, y0: number, y1: number, colour: string): RoofPart =>
  ({ type: 'block', outline: [ab(a0, b0), ab(a1, b0), ab(a1, b1), ab(a0, b1)], y: y0, height: y1 - y0, colour });
const brick = (path: readonly (readonly [s: number, t: number])[], F: Face, y0: number, y1: number, depth: number, closed = true, colour = BRICK): RoofPart =>
  ({ type: 'wallCourse', path: path.map(([s, t]) => F.at(s, t)), y: y0, height: y1 - y0, depth, surface: 'brick', mortar: MORTAR, colour, closed });
const forward = (F: Face, t: number): Face => ({
  ...F, at: (s, u) => F.at(s, u + t), at3: (s, u, y) => F.at3(s, u + t, y), solid: (p, t0, t1, c) => F.solid(p, t0 + t, t1 + t, c),
  slab: (s0, s1, t0, t1, y, h, c) => F.slab(s0, s1, t0 + t, t1 + t, y, h, c), rect: (s0, s1, t0, t1) => F.rect(s0, s1, t0 + t, t1 + t),
});

interface Row { sill: number; h: number; w: number; panes: number; low: number; key?: number; frame: number }
const row = (sill: number, h: number, w: number, key?: number): Row => ({ sill, h, w, panes: 4, low: 2, frame: 0.1, ...(key ? { key } : {}) });
const CELLAR = row(0.36, 1.18, 1.1), GROUND = row(2.92, 1.87, 1.12, 5.24), FIRST = row(6.74, 1.84, 1.1), DORMER = row(9.95, 1.5, 0.92);
const B_LOW = row(0.2, 1.26, 1.08), B_MID = row(2.79, 1.72, 1.12, 4.96), B_UP = row(5.7, 1.62, 1.1), B_DORMER = row(8.86, 1.45, 0.92);
const LINK_ROW = row(3.5, 1.7, 1.08, 5.56), ROWS = [CELLAR, GROUND, FIRST, DORMER, B_LOW, B_MID, B_UP, B_DORMER, LINK_ROW];
type Quad = CrystalPoint[];
const quad = (F: Face, s0: number, s1: number, y0: number, y1: number, t = 0): Quad => [F.at3(s0, t, y0), F.at3(s1, t, y0), F.at3(s1, t, y1), F.at3(s0, t, y1)];

function joinery() {
  const panes = new Map<number, StripWindow[]>(), glazing = new Map<Row, Quad[]>(), posts: Quad[] = [], joints: Quad[] = [], irons: Quad[] = [], stones: RoofPart[] = [];
  return {
    add(F: Face, s: number, r: Row, o: { w?: number; bare?: boolean; flat?: boolean; cols?: number; barred?: boolean } = {}): void {
      if (!ROWS.includes(r)) ROWS.push(r);
      const w = o.w ?? r.w, x = w / 2, top = r.sill + r.h, g = r.frame, cols = o.cols ?? 3;
      panes.set(g, [...(panes.get(g) ?? []), { left: F.at(s - x, 0), right: F.at(s + x, 0), y: r.sill, height: r.h }]);
      glazing.set(r, [...(glazing.get(r) ?? []), quad(F, s - x + g, s + x - g, r.sill + g, top - g)]);
      for (const i of range(cols - 1)) { const u = s - x + g + ((i + 1) * (w - 2 * g)) / cols; posts.push(quad(F, u - 0.03, u + 0.03, r.sill + g, top - g)); }
      if (o.barred) irons.push(quad(F, s - x + 0.04, s + x - 0.04, r.sill + 0.04, top - 0.04, 0.13));
      if (!o.bare) stones.push(F.solid(box(s, w + 0.2, r.sill - 0.12, r.sill), -0.05, 0.11, STONE));
      if (o.flat || r.key === undefined) return;
      const rise = Math.min(0.32, r.key - top - 0.05), head: Pt[] = [[s - x, top], [s + x, top], [s + x + 0.18, top + rise], [s - x - 0.18, top + rise]];
      stones.push(F.solid(head, -0.05, 0.015, ARCH), F.solid([[s - 0.09, top - 0.02], [s + 0.09, top - 0.02], [s + 0.13, r.key], [s - 0.13, r.key]], -0.05, 0.06, STONE));
      joints.push(head.map(([u, y]) => F.at3(u, 0.015, y)));
    },
    parts(): RoofPart[] {
      const one = 60;
      return [
        ...[...panes].map(([g, windows]): RoofPart => ({ type: 'stripWindows', windows, bar: g, deep: 0.065, out: 0.015, glass: GLASS, colour: CREAM })),
        ...ROWS.flatMap((r): RoofPart[] => {
          const faces = glazing.get(r), pitch = (r.h - 2 * r.frame) / r.panes, y0 = r.sill + r.frame;
          return faces ? [{ type: 'scoreLines', faces, dir: 'courses', pitch, width: 0.026, start: y0 % pitch, out: 0.022, colour: BARS }, { type: 'scoreLines', faces, dir: 'courses', pitch: one, width: 0.06, start: y0 + r.low * pitch, out: 0.045, colour: CREAM }] : [];
        }),
        { type: 'scoreLines', faces: posts, dir: 'ribs', pitch: one, width: 0.026, out: 0.024, colour: BARS },
        { type: 'scoreLines', faces: irons, dir: 'ribs', pitch: 0.13, width: 0.02, out: 0.002, colour: IRON },
        { type: 'scoreLines', faces: joints, dir: 'ribs', pitch: 0.083, width: 0.012, out: 0.004, colour: MORTAR },
        ...nearOnly(stones),
      ];
    },
  };
}
const SASHES = joinery();
type Opts = Parameters<typeof SASHES.add>[3];
const sashes = (S: Side, at: readonly number[], r: Row, o: Opts = {}): void => at.forEach((v) => SASHES.add(S.F, S.s(v), r, o));

const archTrim = (F: Face, s: number, w: number, spring: number, crown: number): RoofPart[] => nearOnly([
  ...ringStones(F, s, w, spring, ARCH, { deep: 0.24, out: 0.015, k: 10 }), ...[-1, 1].map((k) => bar(F, s + k * (w / 2 + 0.17) - 0.17, s + k * (w / 2 + 0.17) + 0.17, spring - 0.24, spring + 0.02, 0.05, STONE)),
  F.solid([[s - 0.09, crown - 0.03], [s + 0.09, crown - 0.03], [s + 0.13, crown + 0.42], [s - 0.13, crown + 0.42]], -0.05, 0.07, STONE),
]);
const fan = (F: Face, s: number, r: number, spring: number, t: number): RoofPart[] => [
  ...ringStones(F, s, r * 0.9, spring, BARS, { deep: 0.03, out: t + 0.03, k: 5, t0: t - 0.02 }),
  ...range(4).map((i) => { const q = (Math.PI * (i + 1)) / 5, c = Math.cos(q), v = Math.sin(q), p = (g: number, d: number): Pt => [s + g * c - d * v, spring + g * v + d * c]; return F.solid([p(r * 0.47, -0.014), p(r, -0.014), p(r, 0.014), p(r * 0.47, 0.014)], t - 0.02, t + 0.03, BARS); }),
];
const arched = (F: Face, s: number, y: number, w: number, crown: number, o: { trim?: boolean; rows?: number; sill?: boolean } = {}): RoofPart[] => {
  const spring = crown - w / 2, { trim = true, rows = 4, sill = true } = o, g = 0.12, pitch = (spring - y - g) / rows;
  return [
    { ...F.solid(archOutline(s, y, w, spring, w / 2, 8), -0.05, 0.03, CREAM), glass: GLASS, bands: [{ from: F.at3(s, 0.03, y + g), to: F.at3(s, 0.03, crown), width: w - 2 * g }] },
    ...nearOnly([
      ...ringStones(F, s, w - 2 * g, spring, CREAM, { deep: g, out: 0.13, k: 8, t0: 0.02 }), ...[-1, 1].map((k) => bar(F, s + k * (w / 2 - g / 2) - g / 2, s + k * (w / 2 - g / 2) + g / 2, y, spring, 0.13, CREAM, 0.02)), bar(F, s - w / 2, s + w / 2, y, y + g, 0.13, CREAM, 0.02),
      ...[-1, 1].map((k) => bar(F, s + (k * (w - 2 * g)) / 6 - 0.014, s + (k * (w - 2 * g)) / 6 + 0.014, y + g, spring, 0.1, BARS, 0.02)), ...range(rows).map((i) => bar(F, s - w / 2 + g, s + w / 2 - g, y + g + (i + 1) * pitch - (i === 1 ? 0.03 : 0.014), y + g + (i + 1) * pitch + (i === 1 ? 0.03 : 0.014), i === 1 ? 0.12 : 0.1, BARS, 0.02)),
      ...fan(F, s, w / 2 - g, spring, 0.07), ...(sill ? [F.solid(box(s, w + 0.2, y - 0.12, y), -0.05, 0.12, STONE)] : []),
    ]),
    ...(trim ? archTrim(F, s, w, spring, crown) : []),
  ];
};

const MODILLION: ReliefBar[] = [[0.09, 0, 0.14, 0.13, 0.24]];
interface Run { s0?: number; s1?: number; l?: boolean; r?: boolean; string?: readonly [y0: number, y1: number]; foot?: boolean; eave?: boolean; block?: boolean }
const STRING = [1.86, 2.16] as const, FRONT_STRING = [1.8, 2.04] as const, BLOCK_STRING = [1.7, 2.02] as const;
const along = ({ F }: Side, o: Run = {}): RoofPart[] => {
  const { s0 = 0, s1 = F.length, l = false, r = false, string = STRING, foot = true, eave = true, block = false } = o;
  const run = (y0: number, y1: number, out: number, colour: string): RoofPart => bar(F, s0 - (l ? out : 0), s1 + (r ? out : 0), y0, y1, out, colour);
  return [
    run(string[0], string[1], 0.06, STONE), ...(foot ? [run(0, 0.32, 0.04, WORN)] : []),
    ...(!eave ? [] : block ? [run(7.44, 7.62, 0.16, CREAM), run(7.62, 7.82, 0.36, DARK)] : [
      run(8.56, 8.74, 0.08, CREAM), run(8.86, 9, 0.38, CREAM), run(9, TOP.eave, 0.47, GUTTER), ...nearOnly([run(8.72, 8.88, 0.13, PALE)]),
      { type: 'reliefPanels', from: F.at(s0 - (l ? 0.24 : 0), 0.12), to: F.at(s1 + (r ? 0.24 : 0), 0.12), y: 8.73, width: 0.33, panels: [MODILLION], colour: CREAM } satisfies RoofPart,
    ]),
  ];
};
const pipe = (F: Face, s: number, y1 = 8.85, colour = GUTTER): RoofPart[] => nearOnly([bar(F, s - 0.055, s + 0.055, 0.1, y1, 0.14, colour, 0.03), ...[1.4, 4.2, 7].filter((y) => y < y1).map((y) => bar(F, s - 0.09, s + 0.09, y, y + 0.06, 0.15, colour)), F.solid([[s - 0.07, y1 - 0.3], [s + 0.07, y1 - 0.3], [s + 0.15, y1], [s - 0.15, y1]], 0, 0.24, colour)]);
const quoins = (F: Face, right: boolean, y0: number, y1: number): RoofPart => {
  const w = 0.56, pitch = 0.4, n = Math.floor((y1 - y0) / pitch), bars = range(n).map((i): ReliefBar => { const u = i % 2 ? 0.44 : w; return [right ? w - u : 0, y0 + i * pitch, u, pitch - 0.07, 0.06]; });
  return right ? { type: 'reliefPanels', from: F.at(F.length - w, 0), to: F.at(F.length, 0), y: 0, width: w, panels: [bars], colour: QUOIN } : { type: 'reliefPanels', from: F.at(0, 0), to: F.at(w, 0), y: 0, width: w, panels: [bars], colour: QUOIN };
};
const cornered = (F: Face, l: boolean, r: boolean, y1 = 8.55): RoofPart[] => [...(l ? [quoins(F, false, 2.2, y1), quoins(F, false, 0.3, 1.86)] : []), ...(r ? [quoins(F, true, 2.2, y1), quoins(F, true, 0.3, 1.86)] : [])];
const railing = (F: Face, path: readonly (readonly [s: number, t: number, y: number])[], h: number, o: { pitch?: number; foot?: number; posts?: boolean; bars?: boolean; colour?: string } = {}): RoofPart[] => path.slice(1).flatMap((q, i): RoofPart[] => {
  const p = path[i]!, l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, ds = (0.02 * (q[1] - p[1])) / l, dt = (-0.02 * (q[0] - p[0])) / l, foot = o.foot ?? 0.1, colour = o.colour ?? IRON;
  const rail = (y: number, d: number): RoofPart => ({ type: 'crystal', colour, corners: [p, q].flatMap(([s, t, v]) => [-1, 1].flatMap((k) => [y, y + d].map((u) => F.at3(s + k * ds, t + k * dt, v + u)))) });
  const face = (u: typeof p, v: typeof p): CrystalPoint[] => [F.at3(u[0], u[1], u[2] + foot), F.at3(v[0], v[1], v[2] + foot), F.at3(v[0], v[1], v[2] + h), F.at3(u[0], u[1], u[2] + h)];
  return [
    rail(h - 0.045, 0.045), ...nearOnly([rail(foot, 0.035), ...(o.posts === false ? [] : [p, q].map(([s, t, v]) => F.solid(box(s, 0.05, v, v + h + 0.03), t - 0.025, t + 0.025, colour)))]),
    ...(o.bars === false ? [] : [{ type: 'scoreLines', faces: [face(p, q), face(q, p)], dir: 'ribs', pitch: o.pitch ?? 0.13, width: 0.02, out: 0.004, colour } satisfies RoofPart]),
  ];
});
const PLAN: Face = (() => {
  const F = east(FRONT).F, at = (s: number, t: number): [number, number] => { const p = ab(s, t); return [p[0], p[1]]; };
  return { ...F, at, at3: (s, t, y) => at3(s, t, y), solid: (pts, t0, t1, colour) => ({ type: 'crystal', colour, corners: [t0, t1].flatMap((t) => pts.map(([s, y]) => at3(s, t, y))) }) };
})();

interface Slope { y0: number; out: number; y1: number; in: number; slate: string; line: string }
const MAIN: Slope = { y0: TOP.eave, out: 0.45, y1: TOP.deck, in: 1.6, slate: SLATE, line: SLATE_LINE }, LESSER: Slope = { y0: TOP.blockEave, out: 0.34, y1: TOP.blockDeck, in: 1.8, slate: SLATE_B, line: SLATE_LINE_B };
const inAt = (y: number, R: Slope): number => -R.out + ((y - R.y0) * (R.in + R.out)) / (R.y1 - R.y0);
const mansard = (x: Box, sides: string, R: Slope = MAIN): RoofPart[] => {
  const has = (k: string): boolean => sides.includes(k), ring = (d: number): [number, number, number, number] => [x.a0 + (has('w') ? d : 0), x.b0 + (has('n') ? d : 0), x.a1 - (has('e') ? d : 0), x.b1 - (has('s') ? d : 0)];
  const lo = ring(-R.out), hi = ring(R.in), p = (r: typeof lo, i: number, j: number, y: number): CrystalPoint => at3(r[i]!, r[j]!, y);
  const face = (i0: number, j0: number, i1: number, j1: number): Quad => [p(lo, i0, j0, R.y0), p(lo, i1, j1, R.y0), p(hi, i1, j1, R.y1), p(hi, i0, j0, R.y1)];
  const faces = [...(has('e') ? [face(2, 3, 2, 1)] : []), ...(has('w') ? [face(0, 1, 0, 3)] : []), ...(has('n') ? [face(2, 1, 0, 1)] : []), ...(has('s') ? [face(0, 3, 2, 3)] : [])];
  return [
    { type: 'crystal', colour: R.slate, corners: ([[lo, R.y0], [hi, R.y1]] as const).flatMap(([r, y]) => [p(r, 0, 1, y), p(r, 2, 1, y), p(r, 2, 3, y), p(r, 0, 3, y)]) },
    { type: 'scoreLines', faces, dir: 'courses', pitch: 0.24, width: 0.026, out: 0.012, colour: R.line },
  ];
};
type Kind = 'copper' | 'gabled' | 'lead' | 'slate';
const dormer = (F: Face, s: number, kind: Kind = 'copper', R: Slope = MAIN): RoofPart[] => {
  const r = R === MAIN ? DORMER : B_DORMER, x = 0.6, y0 = r.sill - 0.11, eave = y0 + 1.79, top = eave + 0.38, t = -inAt(y0, R) - 0.03, back = inAt(eave, R) + 0.2, far = inAt(top, R) + 0.1, roof = kind === 'lead' ? LEAD : kind === 'slate' ? CHEEK : COPPER;
  SASHES.add(forward(F, t + 0.05), s, r, { bare: true });
  const arc = (g: number, y: number): Pt[] => range(3).map((i) => { const u = i - 1; return [s + u * (x + 0.1), y + (0.4 + g) * (1 - Math.abs(u))]; });
  return [
    { type: 'crystal', colour: CHEEK, corners: [-x, x].flatMap((d) => [F.at3(s + d, t - 0.06, y0 - 0.25), F.at3(s + d, t - 0.06, eave), F.at3(s + d, -inAt(y0, R) - 0.3, y0 - 0.25), F.at3(s + d, -back, eave)]) },
    bar(F, s - x - 0.02, s + x + 0.02, y0 - 0.04, eave, t + 0.05, CREAM, t - 0.08),
    ...(kind === 'gabled' ? [
      F.solid([...arc(0, eave), [s + x + 0.1, eave - 0.02], [s - x - 0.1, eave - 0.02]], t - 0.1, t + 0.1, CREAM),
      { type: 'crystal', colour: roof, corners: [...arc(0.05, eave).map(([u, y]) => F.at3(u, t + 0.17, y)), ...arc(0.05, eave).map(([u, y]) => F.at3(u, -inAt(y, R) - 0.15, y))] } satisfies RoofPart,
    ] : [{ type: 'crystal', colour: roof, corners: [...[-1, 1].flatMap((k) => [F.at3(s + k * (x + 0.14), t + 0.18, eave), F.at3(s + k * (x + 0.12), -back, eave)]), F.at3(s - 0.3, t - 0.5, top), F.at3(s + 0.3, t - 0.5, top), F.at3(s - 0.3, -far, top), F.at3(s + 0.3, -far, top)] } satisfies RoofPart]),
    ...nearOnly([bar(F, s - x - 0.15, s + x + 0.15, eave - 0.1, eave + 0.02, t + 0.19, CREAM, -back), bar(F, s - x - 0.05, s + x + 0.05, y0 - 0.1, y0 - 0.02, t + 0.11, roof)]),
  ];
};
const dormers = (S: Side, at: readonly number[], kinds: Partial<Record<number, Kind>> = {}, R: Slope = MAIN): RoofPart[] => at.flatMap((v, i) => dormer(S.F, S.s(v), kinds[i] ?? 'copper', R));

const MID = DOOR.b, BAYS = [4, 7.25, 10.5, 13.8], FRONT_COLS = [...BAYS.map((d) => -0.2 - d), ...BAYS.map((d) => -0.2 + d)], THREE = (c: number): number[] => [c - 3.4, c, c + 3.4];
const pavilion = (S: Side, c: number): RoofPart[] => {
  const at = THREE(c);
  sashes(S, at, FIRST); sashes(S, at, CELLAR, { barred: true });
  speckle(S, 0.3, 8.5, [[at, FIRST], [at, CELLAR]], at, 0.6, S.F.length - 0.6);
  return [...along(S, { l: true, r: true }), ...cornered(S.F, true, true), ...at.flatMap((b) => arched(S.F, S.s(b), 2.47, 1.15, 5.15)), ...dormers(S, at, { 1: 'gabled' })];
};
const front = (): RoofPart[] => {
  const S = east(FRONT), { F } = S, L = F.length, l = S.s(MID + DOOR.half), r = S.s(MID - DOOR.half);
  sashes(S, FRONT_COLS, GROUND); sashes(S, FRONT_COLS, FIRST); sashes(S, FRONT_COLS, CELLAR, { barred: true });
  for (const [u0, u1] of [[0, l], [r, L]] as const) speckle(S, 0.3, 8.5, [[FRONT_COLS, GROUND], [FRONT_COLS, FIRST], [FRONT_COLS, CELLAR]], [], u0, u1);
  return [...along(S, { s1: l, string: FRONT_STRING }), ...along(S, { s0: r, s1: L, string: FRONT_STRING }), ...dormers(S, FRONT_COLS), ...pipe(F, S.s(5.58)), ...pipe(F, S.s(-5.8))];
};

const PAV = side([DOOR.a, MID + DOOR.half], [DOOR.a, MID - DOOR.half]), C = DOOR.half;
const VENETIAN = row(5.78, 1.44, 0.62), VENETIAN_S = row(2.5, 1.5, 0.62);
const venetian = (F: Face, s: number, r: Row, crown: number): RoofPart[] => {
  const y = r.sill, top = y + r.h, cap = top + 0.48, spring = crown - 0.74;
  for (const k of [-1, 1]) SASHES.add(forward(F, 0.04), s + k * 1.2, r, { cols: 2, bare: true, flat: true });
  return [
    ...arched(forward(F, 0.05), s, y, 1.02, spring + 0.51, { trim: false, rows: 4, sill: false }), ...ringStones(F, s, 0.98, spring, STONE, { deep: 0.25, out: 0.16, k: 9 }),
    ...[-1, 1].flatMap((k) => [bar(F, s + k * 0.72 - 0.17, s + k * 0.72 + 0.17, y, spring, 0.13, STONE), bar(F, s + k * 1.67 - 0.16, s + k * 1.67 + 0.16, y, top, 0.13, STONE), bar(F, s + k * 1.21 - 0.63, s + k * 1.21 + 0.63, top, cap - 0.1, 0.14, STONE), bar(F, s + k * 1.24 - 0.7, s + k * 1.24 + 0.7, cap - 0.1, cap, 0.26, STONE), bar(F, s + k * 1.24 - 0.72, s + k * 1.24 + 0.72, cap, cap + 0.05, 0.28, COPPER)]),
    ...nearOnly([F.solid([[s - 0.12, crown - 0.3], [s + 0.12, crown - 0.3], [s + 0.17, crown + 0.12], [s - 0.17, crown + 0.12]], 0, 0.24, PALE), ...ringStones(F, s, 1.48, spring, GUTTER, { deep: 0.05, out: 0.14, k: 9 })]), bar(F, s - 1.95, s + 1.95, y - 0.14, y, 0.2, STONE),
  ];
};
const column = (F: Face, s: number, t: number, y0: number, y1: number, r: number): RoofPart[] => {
  const p = F.at3(s, t, 0), c: [number, number] = [p[0], p[2]], ring = (g: number, n = 12) => circle(c, g, n), sq = (h: number, a: number, b: number): RoofPart => F.solid(box(s, 2 * h, a, b), t - h, t + h, STONE);
  return [loft(ring(r), y0 + 0.2, ring(r * 0.84), y1 - 0.22, PALE), sq(r * 1.35, y0, y0 + 0.09), sq(r * 1.3, y1 - 0.09, y1), ...nearOnly([loft(ring(r * 1.32), y0 + 0.09, ring(r * 1.06), y0 + 0.21, STONE), loft(ring(r * 0.9), y1 - 0.24, ring(r * 1.25), y1 - 0.08, STONE), loft(ring(r * 0.98), y1 - 0.36, ring(r * 0.98), y1 - 0.31, STONE)])];
};
const scroll: readonly Pt[] = [[C, TOP.eave], [C, 9.97], [2.62, 10], ...range(6).map((i): Pt => { const q = (Math.PI / 2) * (1 - (i + 1) / 6); return [2.6 - 0.93 * Math.cos(q), 11.62 - 1.6 * Math.sin(q)]; }), [1.67, 11.8]];
const gable = (): RoofPart[] => {
  const F = PAV.F, spring = 11.8, half = 1.8, rise = 1.17, k = 10;
  const halfAt = (y: number): number => { const i = Math.max(1, scroll.findIndex(([, v]) => v >= y)), [d0, y0] = scroll[i - 1]!, [d1, y1] = scroll[i]!; return y1 === y0 ? d1 : d0 + ((d1 - d0) * (y - y0)) / (y1 - y0); };
  const R = (half * half + rise * rise) / (2 * rise), q0 = Math.asin(half / R), arc = (g: number): Pt[] => range(k + 1).map((i) => { const q = -q0 + (2 * q0 * i) / k; return [C + (R + g) * Math.sin(q), spring + rise - R + (R + g) * Math.cos(q)]; });
  const lo = arc(-0.2), hi = arc(0), over = arc(0.05), ys = range(17).map((i) => 9.97 + (i * (spring - 9.97)) / 16), W = row(10.02, 1.42, 0.92);
  SASHES.add(forward(F, 0.04), C, W, { bare: true, flat: true });
  return [
    brick([[0, -0.6], [0, 0], [2 * C, 0], [2 * C, -0.6]], F, TOP.eave - 0.3, 9.97, 0.3, false), ...ys.slice(1).map((y, i) => { const h = halfAt((ys[i]! + y) / 2) - 0.04; return brick([[C - h, 0], [C + h, 0]], F, ys[i]!, y + 0.004, 0.3, false); }),
    ...range(6).map((i) => { const y0 = spring + (i * (rise - 0.16)) / 6, y1 = spring + ((i + 1) * (rise - 0.16)) / 6, h = Math.min(1.67, Math.sqrt(Math.max(0.01, (R - 0.1) ** 2 - (y0 - (spring + rise - R)) ** 2))); return brick([[C - h, 0], [C + h, 0]], F, y0, y1, 0.3, false); }),
    ...scroll.slice(2).flatMap(([d1, y1], i) => { const [d0, y0] = scroll[i + 1]!; return [-1, 1].flatMap((m) => { const e = (g: number): Pt[] => [[C + m * d0, y0 + g], [C + m * d1, y1 + g], [C + m * (d1 - 0.03), y1 - 0.16 + g], [C + m * (d0 - 0.03), y0 - 0.16 + g]]; return [F.solid(e(0.03), -inAt(Math.min(12.4, y1 + 0.1), MAIN) - 0.6, -0.1, COPPER), F.solid(e(0), -0.12, 0.1, STONE)]; }); }),
    ...[-1, 1].flatMap((m) => [F.solid([[C + m * (C + 0.02), 9.84], [C + m * 2.35, 9.84], [C + m * 2.35, 10.06], [C + m * (C + 0.02), 10.06]], -0.7, 0.14, STONE), ...nearOnly([F.solid(disc(C + m * 1.76, 11.6, 0.16), -0.05, 0.13, PALE), bar(F, C + m * 1.62 - 0.36, C + m * 1.62 + 0.36, 11.62, 11.82, 0.24, STONE)])]),
    ...range(k).flatMap((i) => [F.solid([lo[i]!, lo[i + 1]!, hi[i + 1]!, hi[i]!], -0.1, 0.36, CREAM), F.solid([hi[i]!, hi[i + 1]!, over[i + 1]!, over[i]!], -2, 0.42, COPPER)]), F.solid([...lo, [C, spring]], -1.9, -0.28, CHEEK), ...[-1, 1].map((m) => F.solid(box(C + m * 1.72, 0.3, spring - 0.12, spring + 0.1), -1.2, 0.36, CREAM)),
    ...nearOnly([-1, 1].map((m) => bar(F, C + m * 0.55 - 0.08, C + m * 0.55 + 0.08, 9.94, 11.55, 0.09, STONE)).concat([bar(F, C - 0.68, C + 0.68, 11.46, 11.62, 0.12, STONE), bar(F, C - 0.7, C + 0.7, 9.86, 10, 0.14, STONE), F.solid([[C - 0.08, 11.44], [C + 0.08, 11.44], [C + 0.12, 11.78], [C - 0.12, 11.78]], 0, 0.17, PALE)])),
  ];
};
const entrance = (): RoofPart[] => {
  const F = PAV.F, h = DOOR.porch, P = side([DOOR.out, MID + h], [DOOR.out, MID - h]), G = P.F, c = h, deep = DOOR.out - DOOR.a, fl = DOOR.floor;
  const flank = [side([DOOR.a, MID + h], [DOOR.out, MID + h]).F, side([DOOR.out, MID - h], [DOOR.a, MID - h]).F];
  const ring = (y0: number, y1: number, out: number, colour: string): RoofPart[] => [bar(G, -out, 2 * h + out, y0, y1, out, colour), ...flank.map((E) => bar(E, 0, E.length, y0, y1, out, colour))];
  const skin = (y0: number, y1: number): RoofPart => brick([[0, -deep], [0, 0], [2 * h, 0], [2 * h, -deep]], G, y0, y1, 0.3, true, PORCH_BRICK);
  const half = 1.52, rise = 0.6, spring = 4.52, R = (half * half + rise * rise) / (2 * rise), q0 = Math.asin(half / R), k = 10;
  const arc = (g: number): Pt[] => range(k + 1).map((i) => { const q = -q0 + (2 * q0 * i) / k; return [c + (R + g) * Math.sin(q), spring + rise - R + (R + g) * Math.cos(q)]; }), lo = arc(0), hi = arc(0.2), over = arc(0.25);
  const SIDE_ROW = row(1.5, 1.8, 0.9), name = 'ST HILDAS COLLEGE', size = 0.13, leaf = 0.755;
  flank.forEach((E) => SASHES.add(forward(E, 0.02), E.length / 2, SIDE_ROW, { flat: true }));
  return [
    ...along(PAV, { l: true, r: true, string: FRONT_STRING }), quoins(F, false, 2.2, 8.55), quoins(F, true, 2.2, 8.55), ...venetian(F, C, VENETIAN, 8.56), ...gable(),
    skin(0.84, 4.5), ...ring(0, 0.84, 0.05, WORN), ...ring(3.76, 4.16, 0.05, STONE), ...ring(4.16, 4.42, 0.24, STONE), ...ring(4.42, 4.47, 0.27, COPPER), skin(4.45, 5.28), ...ring(5.28, 5.4, 0.1, COPPER), slab(DOOR.a, MID - h + 0.25, DOOR.out - 0.25, MID + h - 0.25, 4.4, 4.6, FELT),
    ...[-1.11, 1.11].flatMap((d) => [...column(G, c + d, 0.56, 0.62, 3.7, 0.2), ...column(G, c + d, 0.08, 0.62, 3.7, 0.18), bar(G, c + d - 0.27, c + d + 0.27, 3.7, 4.2, 0.82, STONE), bar(G, c + d - 0.36, c + d + 0.36, 4.2, 4.46, 0.95, STONE), ...nearOnly([F.solid(disc(C + d, 3.98, 0.13), DOOR.out - DOOR.a + 0.8, DOOR.out - DOOR.a + 0.86, PALE)])]),
    ...range(k).flatMap((i) => [G.solid([lo[i]!, lo[i + 1]!, hi[i + 1]!, hi[i]!], -0.05, 0.92, STONE), G.solid([hi[i]!, hi[i + 1]!, over[i + 1]!, over[i]!], -0.05, 1, COPPER)]), G.solid([...lo, [c, spring]], -0.05, 0.08, PALE),
    ...nearOnly([...[-1, 1].flatMap((m) => [G.solid(disc(c + m * 0.4, spring + 0.13, 0.13), 0.08, 0.17, STONE), G.solid(disc(c + m * 0.22, spring + 0.36, 0.1), 0.08, 0.16, STONE)]), G.solid([[c - 0.15, spring + 0.05], [c + 0.15, spring + 0.05], [c + 0.19, spring + 0.45], [c, spring + 0.54], [c - 0.19, spring + 0.45]], 0.08, 0.15, PALE), ...range(k).map((i) => G.solid([[lo[i]![0], lo[i]![1] - 0.07], [lo[i + 1]![0], lo[i + 1]![1] - 0.07], lo[i + 1]!, lo[i]!], 0.72, 0.86, PALE))]),
    bar(G, c - 0.9, c + 0.9, 3.76, 4.2, 0.13, STONE), ...lettering(G, c - textWidth(name, size) / 2, 3.93, size, name, '#6f675a', { bold: 0.2, t: 0.12, deep: 0.03 }), bar(G, c - 1, c + 1, 3.3, 3.78, 0.1, PALE), ...[-1, 1].map((m) => bar(G, c + m * 0.9 - 0.13, c + m * 0.9 + 0.13, fl, 3.32, 0.1, PALE)),
    ...nearOnly([...range(6).map((i) => { const u = c + (i - 2.5) * 0.34; return G.solid([[u + (i - 2.5) * 0.05 - 0.008, 3.34], [u + (i - 2.5) * 0.05 + 0.008, 3.34], [u + (i - 2.5) * 0.12 + 0.008, 3.74], [u + (i - 2.5) * 0.12 - 0.008, 3.74]], 0.1, 0.106, WORN); }), ...range(5).flatMap((i) => [-1, 1].map((m) => bar(G, c + m * 0.9 - 0.13, c + m * 0.9 + 0.13, fl + 0.44 + i * 0.44, fl + 0.46 + i * 0.44, 0.106, WORN))), G.solid([[c - 0.11, 3.32], [c + 0.11, 3.32], [c + 0.15, 3.82], [c - 0.15, 3.82]], 0.08, 0.24, STONE), G.solid(disc(c, 3.66, 0.12), 0.2, 0.29, PALE)]),
    bar(G, c - 0.77, c + 0.77, fl, 3.3, 0.03, '#3a1a12'),
    ...[-1, 1].flatMap((m) => [
      bar(G, c + m * (leaf / 2 + 0.005) - leaf / 2 + 0.01, c + m * (leaf / 2 + 0.005) + leaf / 2 - 0.01, fl + 0.02, 3.28, 0.06, DOOR_RED),
      ...nearOnly([...([[0.28, 0.86], [0.93, 1.2], [1.27, 1.97], [2.04, 2.36]] as const).map(([y0, y1]) => bar(G, c + m * 0.385 - 0.25, c + m * 0.385 + 0.25, fl + y0, fl + y1, 0.075, DOOR_PANEL)), bar(G, c + m * 0.385 - 0.34, c + m * 0.385 + 0.34, fl + 0.03, fl + 0.22, 0.072, '#9a9690'), bar(G, c + m * 0.09 - 0.02, c + m * 0.09 + 0.02, fl + 0.95, fl + 1.35, 0.12, BRASS)]),
    ]),
    ...nearOnly([...lettering(G, c + 1.72, 2.05, 0.2, '44', '#3a3733', { bold: 0.2, deep: 0.05 }), ...[-1, 1].flatMap((m) => { const s = c + m * 1.86; return [bar(G, s - 0.1, s + 0.1, 2.5, 3.2, 0.16, '#d9d9d2', 0.05), bar(G, s - 0.13, s + 0.13, 3.18, 3.32, 0.2, IRON), bar(G, s - 0.13, s + 0.13, 2.38, 2.52, 0.2, IRON), bar(G, s - 0.012, s + 0.012, 2.5, 3.2, 0.18, IRON, 0.14)]; }),
      bar(G, c - 0.012, c + 0.012, 4.5, 5.08, 0.7, IRON, 0.676), G.solid([[c - 0.09, 3.92], [c + 0.09, 3.92], [c + 0.16, 4.32], [c - 0.16, 4.32]], 0.56, 0.82, '#c6bd9c'), G.solid([[c - 0.2, 4.32], [c + 0.2, 4.32], [c + 0.05, 4.52], [c - 0.05, 4.52]], 0.5, 0.88, IRON), G.solid(box(c, 0.2, 3.84, 3.92), 0.59, 0.79, IRON), ...[-1, 1].map((m) => G.solid([[c + m * 0.09 - 0.01, 3.92], [c + m * 0.09 + 0.01, 3.92], [c + m * 0.16 + 0.01, 4.32], [c + m * 0.16 - 0.01, 4.32]], 0.81, 0.84, IRON))]),
    G.slab(c - 0.82, c + 0.82, 0, 0.34, 0.5, fl - 0.5, PALE), ...steps(FRONT_STEPS),
    ...[-1, 1].flatMap((m) => railing(G, [[c + m * 1.32, 0.5, 0.62], [c + m * 1.42, 0.85, 0.6], [c + m * 1.75, 1.22, 0.42], [c + m * 2.2, 1.5, 0.24], [c + m * 2.7, 1.68, 0.12]], 0.95, { pitch: 0.17 })),
  ];
};
const steps = (flight: readonly Tread[]): RoofPart[] => flight.map(({ box: x, top }, i) => slab(x.a0, x.b0, x.a1, x.b1, 0, top, i % 2 ? '#b2ab9f' : STEP));

const RUNS: RunsFace[] = [];
const speckle = (S: Side, y0: number, y1: number, rows: readonly (readonly [at: readonly number[], r: Row])[], arches: readonly number[] = [], s0 = 0, s1 = S.F.length): void => {
  const open = [
    ...rows.flatMap(([at, r]) => at.map((v): RunsOpening => ({ u0: S.s(v) - s0 - r.w / 2 - 0.16, u1: S.s(v) - s0 + r.w / 2 + 0.16, y0: r.sill - 0.14, y1: r.key ?? r.sill + r.h }))),
    ...arches.map((v): RunsOpening => ({ u0: S.s(v) - s0 - 0.96, u1: S.s(v) - s0 + 0.96, y0: 2.3, y1: 5.6 })), { u0: -1, u1: 99, y0: 1.68, y1: 2.18 },
  ];
  RUNS.push({ left: S.F.at(s0, 0), right: S.F.at(s1, 0), y0, y1, open });
};

const DOOR_PANES: StripWindow[] = [];
const plainDoor = (F: Face, s: number, y: number, w: number, head: number, o: { leaf?: string; frame?: string; light?: number; panes?: boolean } = {}): RoofPart[] => {
  const { leaf = DARK, frame = CREAM, light = 0, panes = false } = o, x = w / 2, g = 0.09, top = head - light;
  if (light) DOOR_PANES.push({ left: F.at(s - x + g, 0.05), right: F.at(s + x - g, 0.05), y: top + 0.03, height: light - 0.06 - g / 2 });
  if (panes) DOOR_PANES.push({ left: F.at(s - x + g + 0.12, 0.08), right: F.at(s + x - g - 0.12, 0.08), y: y + 0.95, height: top - y - 1.15 });
  return [bar(F, s - x, s + x, y, head, 0.05, frame), bar(F, s - x + g, s + x - g, y + 0.02, top - (light ? 0.02 : g), 0.08, leaf), ...nearOnly([bar(F, s + x - g - 0.12, s + x - g - 0.07, y + 0.95, y + 1.12, 0.14, '#b7b3a8')])];
};
const lantern = (F: Face, s: number, y: number): RoofPart[] => nearOnly([
  bar(F, s - 0.02, s + 0.02, y + 0.3, y + 0.34, 0.34, IRON), F.solid([[s - 0.07, y - 0.2], [s + 0.07, y - 0.2], [s + 0.12, y + 0.12], [s - 0.12, y + 0.12]], 0.16, 0.38, '#b9b08f'), F.solid([[s - 0.15, y + 0.12], [s + 0.15, y + 0.12], [s + 0.03, y + 0.32], [s - 0.03, y + 0.32]], 0.13, 0.41, IRON), bar(F, s - 0.09, s + 0.09, y - 0.24, y - 0.19, 0.36, IRON, 0.18),
]);

const RANGE_E = [-52.8, -49.6, -46.5, -43.5, -40.4, -37.3, -33.6, -29.9], RANGE_W = [-53.1, -50.2, -47, -43.8, -40.9, -38, -35, -31.1, -27.2, -24.1, -21];
const northSide = (): RoofPart[] => {
  const flank = north(CROSS), re = side([NORTH.a1, CROSS.b0], [NORTH.a1, NORTH.b0]), rw = west(NORTH), rn = north(NORTH), cols = [11.46, 5.1, 2, -0.16];
  sashes(flank, cols, FIRST); sashes(flank, [3.5, 0.4], CELLAR, { barred: true });
  sashes(re, RANGE_E, FIRST); sashes(re, [-28.8, -30.4, -33.6, -37.2, -40.3, -43.4, -46.4, -49.5, -55.5], GROUND); sashes(re, [-30, -33.6, -37.2, -40.3, -43.4, -46.4, -55.5], CELLAR, { barred: true });
  sashes(rw, RANGE_W, FIRST); sashes(rw, RANGE_W, GROUND); sashes(rw, RANGE_W, CELLAR, { barred: true });
  sashes(rn, [-11.2, -7.84, -4.5], FIRST); sashes(rn, [-11.2, -7.84], GROUND); sashes(rn, [-11.2, -7.84], CELLAR, { barred: true });
  const f = flank.F, d = flank.s(6.7);
  return [
    ...along(flank, { l: true }), ...cornered(f, true, false), ...dormers(flank, [11.46, 8.26, 5.1, 2, -0.16]), ...[3.5, 0.4].flatMap((a) => arched(f, flank.s(a), 2.47, 1.15, 5.15)), ...pipe(f, flank.s(5), 8.85, DARK),
    ...arched(f, d, 4.3, 1.1, 7.2), ...plainDoor(f, d, 0.16, 1.5, 2.95, { leaf: DARK, light: 0.45, panes: true }), ...[-1, 1].flatMap((k) => { DOOR_PANES.push({ left: f.at(d + k * 1.1 - 0.24, 0.05), right: f.at(d + k * 1.1 + 0.24, 0.05), y: 0.8, height: 2 }); return [bar(f, d + k * 1.1 - 0.35, d + k * 1.1 + 0.35, 0.16, 2.95, 0.04, CREAM)]; }),
    bar(f, d - 1.9, d + 1.9, 3.05, 3.2, 1.05, CREAM), { type: 'crystal', colour: COPPER, corners: [[-2, 0, 3.2], [2, 0, 3.2], [-2, 1.15, 3.2], [2, 1.15, 3.2], [-1.75, 0, 3.65], [1.75, 0, 3.65]].map(([s, t, y]) => f.at3(d + s!, t!, y!)) }, ...nearOnly([-1.75, 1.75].map((k) => bar(f, d + k - 0.07, d + k + 0.07, 2.3, 3.05, 0.5, CREAM))),
    { type: 'block', outline: range(9).map((i) => f.at(d + 1.7 * Math.cos((Math.PI * i) / 8), 1.7 * Math.sin((Math.PI * i) / 8))), y: 0, height: 0.15, colour: STEP },
    ...along(re, { r: true }), ...cornered(re.F, false, true), ...dormers(re, RANGE_E), ...pipe(re.F, re.s(-35.4), 8.85, DARK), ...pipe(re.F, re.s(-51.15), 8.85, DARK), ...northPorch(),
    ...along(rw, { l: true, r: true }), ...cornered(rw.F, true, true), ...dormers(rw, RANGE_W), ...pipe(rw.F, rw.s(-32.7), 8.85, DARK), ...pipe(rw.F, rw.s(-48.6), 8.85, DARK),
    ...along(rn, { l: true, r: true }), ...cornered(rn.F, true, true), ...dormers(rn, [-11.2, -7.84, -4.5]), ...pipe(rn.F, rn.s(-6.3), 8.85, DARK), ...glassBay(),
  ];
};
const northPorch = (): RoofPart[] => {
  const { F } = east(PORCH), c = F.length / 2, S = side([PORCH.a0, PORCH.b1], [PORCH.a1, PORCH.b1]).F, N = side([PORCH.a1, PORCH.b0], [PORCH.a0, PORCH.b0]).F, y0 = TOP.northPorch, peak = 5.15, over = 0.28, w = 1.02;
  SASHES.add(S, S.length / 2, row(1.6, 1.4, 0.7), { flat: true, cols: 2 });
  return [
    F.solid([[0, y0], [2 * c, y0], [c, peak - 0.06]], -PORCH.a1 + PORCH.a0 - 1, 0, ARCH), ...[-1, 1].map((k) => F.solid([[c, peak], [c, peak + 0.14], [c + k * (c + over), y0 - 0.02], [c + k * (c + over), y0 - 0.16]], -PORCH.a1 + PORCH.a0 - 1, 0.26, COPPER)),
    ...[-1, 1].map((k) => F.solid([[c, peak - 0.14], [c, peak + 0.02], [c + k * (c + over), y0 - 0.14], [c + k * (c + over), y0 - 0.32]], -0.02, 0.22, CREAM)), ...[N, S].map((E) => bar(E, 0, E.length, 0, 0.5, 0.04, WORN)), ...[-1, 1].map((k) => bar(F, c + k * 1.1 - 0.5, c + k * 1.1 + 0.5, 0, 0.5, 0.04, WORN)),
    { ...F.solid(archOutline(c, 2.62, w, 2.7, w / 2, 6), -0.05, 0.04, CREAM), glass: GLASS, bands: [{ from: F.at3(c, 0.04, 2.7), to: F.at3(c, 0.04, 3.2), width: w - 0.2 }] }, bar(F, c - w / 2, c + w / 2, 0.62, 2.64, 0.05, '#23211f'),
    ...ringStones(F, c, w, 2.7, CREAM, { deep: 0.13, out: 0.1, k: 8 }), ...[-1, 1].map((k) => bar(F, c + k * (w / 2 + 0.07) - 0.07, c + k * (w / 2 + 0.07) + 0.07, 0.62, 2.7, 0.1, CREAM)),
    ...nearOnly([...fan(F, c, w / 2 - 0.05, 2.7, 0.08), ...ringStones(F, c, w + 0.28, 2.7, ARCH, { deep: 0.2, out: 0.02, k: 8 }), ...[-1, 1].map((k) => bar(F, c + k * 0.84 - 0.18, c + k * 0.84 + 0.18, 2.6, 2.76, 0.07, STONE)), F.solid([[c - 0.09, 3.2], [c + 0.09, 3.2], [c + 0.14, 3.62], [c - 0.14, 3.62]], 0, 0.12, STONE), F.solid([[c - 0.3, 3.75], [c + 0.3, 3.75], [c + 0.22, 4.08], [c - 0.22, 4.08]], 0, 0.06, PALE), bar(F, c + 0.3, c + 0.36, 1.55, 1.72, 0.1, BRASS), bar(F, c - w / 2 + 0.12, c + w / 2 - 0.12, 0.8, 1.45, 0.06, '#2e2b28'), bar(F, c - w / 2 + 0.12, c + w / 2 - 0.12, 1.6, 2.5, 0.06, '#2e2b28')]),
    ...lantern(F, c + 1.05, 2.45), ...steps(NORTH_STEPS), ...[-1, 1].flatMap((k) => railing(F, [[c + k * 0.98, 0.1, 0.62], [c + k * 0.98, 1.1, 0.62], [c + k * 0.98, 2.05, 0.15]], 0.92, { pitch: 0.15 })),
  ];
};
const glassBay = (): RoofPart[] => {
  const { F } = north(BAY), L = F.length, n = 3, w = L / n, W = side([BAY.a0, BAY.b0], [BAY.a0, BAY.b1]).F, E = side([BAY.a1, BAY.b1], [BAY.a1, BAY.b0]).F;
  range(n).forEach((i) => SASHES.add(forward(F, 0.03), (i + 0.5) * w, row(0.75, 1.95, w - 0.12), { bare: true }));
  return [bar(F, 0, L, 0, TOP.bay, 0.02, CREAM), ...[W, E].map((G) => { SASHES.add(forward(G, 0.03), G.length / 2, row(0.75, 1.95, G.length - 0.2), { bare: true, cols: 2 }); return bar(G, 0, G.length, 0, TOP.bay, 0.02, CREAM); }), bar(F, -0.12, L + 0.12, TOP.bay - 0.2, TOP.bay, 0.12, CREAM, -1.1), { type: 'crystal', colour: COPPER, corners: [[-0.2, 0.2, 2.9], [L + 0.2, 0.2, 2.9], [-0.2, -1.1, 2.9], [L + 0.2, -1.1, 2.9], [0.15, -1.1, 3.5], [L - 0.15, -1.1, 3.5]].map(([s, t, y]) => F.at3(s!, t!, y!)) }];
};

const GARDEN_COLS = [-11.6, -8.5, -5.65, -2.3, 0.8, 4.1, 7.6, 10.9, 14.3];
const southWing = (): RoofPart[] => {
  const g = south(SOUTH), w = west(SOUTH), n = side([FRONT.a0, SOUTH.b0], [SOUTH.a0, SOUTH.b0]), { F } = g, d = g.s(-5.65), fl = GARDEN.floor;
  sashes(g, GARDEN_COLS, FIRST); sashes(g, [-10.4, -8.5], GROUND); sashes(g, [-2.3, 0.8, 14.2], CELLAR);
  sashes(w, [21.4, 24.8], FIRST); sashes(w, [21.4, 24.8], GROUND); sashes(w, [20.7, 23.2, 24.9], row(0.16, 1.54, 1.12), { barred: true });
  sashes(n, [0.8, -2.75, -5.8, -8.9, -12.3], FIRST); sashes(n, [-4.2, -7.1, -10.1, -12.4], GROUND); sashes(n, [-9, -13.7], CELLAR, { barred: true }); sashes(n, [-16.2], row(5.1, 1.5, 0.95));
  speckle(w, 0.3, 8.5, [[[21.4, 24.8], FIRST], [[21.4, 24.8], GROUND], [[20.7, 23.2, 24.9], CELLAR]], [], 0.6, w.F.length - 0.6);
  speckle(g, 2.2, 8.5, [[GARDEN_COLS, FIRST], [[-10.4, -8.5], GROUND]], [-5.65, -2.3, 0.8], g.s(-12.3), g.s(3.2));
  const ret = side([SOUTH.a1, SOUTH.b0], [FRONT.a1, SOUTH.b0]); sashes(ret, [15.72], FIRST, { w: 0.9 });
  return [
    ...pavilion(east(SOUTH), 21.52), ...along(ret, { l: true }), ...cornered(ret.F, true, false), ...dormers(ret, [15.72], { 0: 'slate' }), ...pipe(ret.F, ret.s(14.85), 8.85, DARK), ...nearOnly([bar(ret.F, ret.s(16.7) - 0.2, ret.s(16.7) + 0.2, 2.7, 3.2, 0.03, '#d9d8d2')]),
    ...along(g, { l: true, r: true }), ...cornered(F, true, true), ...dormers(g, GARDEN_COLS), ...pipe(F, g.s(-16.6), 8.85, DARK), ...pipe(F, g.s(3), 8.85, DARK),
    ...[-2.3, 0.8].flatMap((a) => arched(F, g.s(a), 2.47, 1.15, 5.15)), ...venetian(F, g.s(14.15), VENETIAN_S, 5.25),
    { ...F.solid(archOutline(d, 4.24, 1.2, 4.55, 0.6, 8), -0.05, 0.04, CREAM), glass: GLASS, bands: [{ from: F.at3(d, 0.04, 4.36), to: F.at3(d, 0.04, 5.15), width: 0.96 }] }, bar(F, d - 0.6, d + 0.6, fl, 4.26, 0.03, CREAM), bar(F, d - 0.47, d + 0.47, fl + 0.02, 4.2, 0.06, '#7e3524'), ...archTrim(F, d, 1.2, 4.55, 5.15),
    ...nearOnly([...fan(F, d, 0.48, 4.55, 0.08), ...ringStones(F, d, 0.96, 4.55, CREAM, { deep: 0.12, out: 0.1, k: 8, t0: 0.02 }), ...[-1, 1].map((k) => bar(F, d + k * 0.54 - 0.06, d + k * 0.54 + 0.06, fl, 4.55, 0.1, CREAM, 0)), ...range(4).flatMap((i) => [-1, 1].map((k) => bar(F, d + k * 0.21 - 0.15, d + k * 0.21 + 0.15, fl + 0.16 + i * 0.48, fl + 0.54 + i * 0.48, 0.068, i > 1 ? GLASS : '#4a2119')))]),
    ...steps(GARDEN_STEPS), ...gardenRails(),
    ...along(w, { l: true, r: true }), ...cornered(w.F, true, true), ...dormers(w, [21.4, 24.8]),
    ...along(n, { r: true }), ...cornered(n.F, false, true), ...dormers(n, [-2.95, -5.8, -8.9, -12.3, -15.8]), ...plainDoor(n.F, n.s(-16.1), 0.05, 1.05, 2.7, { light: 0.4 }), ...pipe(n.F, n.s(-13.05), 8.85, DARK),
    ...sideBox(), ...join(),
  ];
};
const gardenRails = (): RoofPart[] => {
  const { floor, a0, a1, b1, mid, midB1 } = GARDEN, run = 0.33, b2 = b1 + 5 * run, e = 0.06, low = mid - 6 * (floor / 13);
  return [
    ...railing(PLAN, [[a0 + e, SOUTH.b1 + 0.08, floor], [a0 + e, b1, floor], [a0 + e, b2, mid], [a0 + e, midB1 - e, mid], [a1, midB1 - e, mid], [a1 + 6 * run, midB1 - e, low]], 0.95, { pitch: 0.14 }), ...railing(PLAN, [[a1 - e, SOUTH.b1 + 0.08, floor], [a1 - e, b1, floor], [a1 - e, b2 - 0.05, mid]], 0.95, { pitch: 0.14 }),
    ...railing(PLAN, [[a1, b2 + e, mid], [a1 + 6 * run, b2 + e, low]], 0.95, { pitch: 0.14 }),
  ];
};
const sideBox = (): RoofPart[] => {
  const S = south(SIDE_BOX), w = side([SIDE_BOX.a0, SIDE_BOX.b0], [SIDE_BOX.a0, SIDE_BOX.b1]), e = side([SIDE_BOX.a1, SIDE_BOX.b1], [SIDE_BOX.a1, SIDE_BOX.b0]), y = TOP.sideBox;
  SASHES.add(w.F, w.F.length / 2 + 0.1, { ...GROUND }, { w: 0.95 });
  return [
    ...[S, w, e].flatMap((X, i) => [...along(X, { l: i !== 1, r: i !== 2, eave: false }), bar(X.F, i !== 1 ? -0.2 : 0, X.F.length + (i !== 2 ? 0.2 : 0), y - 0.16, y + 0.08, 0.2, CREAM), bar(X.F, i !== 1 ? -0.24 : 0, X.F.length + (i !== 2 ? 0.24 : 0), y + 0.08, y + 0.18, 0.24, GUTTER)]),
    slab(SIDE_BOX.a0 + 0.1, SIDE_BOX.b0, SIDE_BOX.a1 - 0.1, SIDE_BOX.b1 - 0.1, y - 0.1, y + 0.12, FELT), slab(-14.4, 28.1, -13.3, 29, y + 0.12, y + 0.85, METAL), ...nearOnly([{ type: 'crystal', colour: '#d4d5d2', corners: range(8).map((i) => at3(-16.2 + 0.4 * Math.cos((i * Math.PI) / 4), 29.1 + 0.12 * Math.sin((i * Math.PI) / 4), y + 0.75 + 0.4 * Math.sin((i * Math.PI) / 4))) }]),
  ];
};
const join = (): RoofPart[] => {
  const E = side([JOIN.a1, JOIN.b1], [JOIN.a1, JOIN.b0]), W = side([JOIN.a0, JOIN.b0], [JOIN.a0, JOIN.b1]), y = TOP.join, c = E.s(29.5), r = row(2.78, 1.5, 0.98, 4.62);
  SASHES.add(E.F, c, r); SASHES.add(W.F, W.F.length / 2, r);
  return [
    ...[E, W].flatMap(({ F }) => [bar(F, 0, F.length, y - 0.14, y + 0.06, 0.1, CREAM), bar(F, 0, F.length, y + 0.06, y + 0.14, 0.14, DARK), bar(F, 0, F.length, 0, 0.26, 0.04, WORN)]), slab(JOIN.a0 + 0.1, JOIN.b0, JOIN.a1 - 0.1, JOIN.b1, y - 0.1, y + 0.08, FELT),
    ...plainDoor(E.F, c, 0.04, 1.3, 2.1, { leaf: '#2c4a3d', frame: '#33503f' }), ...plainDoor(W.F, W.F.length / 2, 0.04, 1, 2.1, { leaf: DARK }), E.F.slab(c - 0.8, c + 0.8, 0, 0.6, 0, 0.04, STEP),
    ...nearOnly([bar(E.F, c - 0.34, c + 0.34, 2.28, 2.56, 0.05, PALE), E.F.solid([[c - 0.08, 2.08], [c + 0.08, 2.08], [c + 0.11, 2.3], [c - 0.11, 2.3]], 0, 0.06, PALE)]), ...lantern(E.F, c - 0.95, 1.75), ...lantern(E.F, c + 0.95, 1.75), ...pipe(E.F, 0.3, y, DARK),
  ];
};

const southBlock = (): RoofPart[] => {
  const e = east(BLOCK), w = west(BLOCK), n = north(BLOCK), s = south(BLOCK), cols = [34.25, 37.2, 40.15, 43.1, 46.05, 49, 51.95], back = [36.3, 39, 41.9, 45, 47.8, 50.7, 53.8], { y0, y1 } = LESSER;
  sashes(e, cols, B_LOW); sashes(e, cols, B_MID); sashes(e, cols, B_UP); sashes(w, back, B_MID); sashes(w, back, B_UP); sashes(w, back, B_LOW);
  sashes(s, [5.4, 9.8], B_MID); sashes(s, [5.4, 9.8], B_UP); sashes(s, [5.4, 9.8], row(9, 1.5, 1.05));
  speckle(e, 0.3, 7.4, [[cols, B_LOW], [cols, B_MID], [cols, B_UP]]); speckle(w, 0.3, 7.4, [[back, B_LOW], [back, B_MID], [back, B_UP]]);
  const end = ({ F }: Side): RoofPart[] => {
    const L = F.length, k = 14, y = (i: number): number => TOP.block + ((y1 - 0.02 - TOP.block) * i) / k;
    return [
      ...range(k).map((i) => { const d = Math.max(0, inAt(y(i + 1), LESSER)) + 0.03; return brick([[d, 0], [L - d, 0]], F, y(i), y(i + 1) + 0.004, 0.3, false); }),
      ...[0, 1].map((m) => { const q = (d: number): number => (m ? L - d : d); return F.solid([[q(-LESSER.out - 0.02), y0 - 0.12], [q(-LESSER.out - 0.02), y0 + 0.06], [q(LESSER.in - 0.02), y1 + 0.06], [q(LESSER.in + 0.18), y1 + 0.06], [q(-LESSER.out + 0.2), y0 - 0.12]], -0.3, 0.07, CREAM); }), bar(F, LESSER.in, L - LESSER.in, y1 - 0.1, y1 + 0.08, 0.08, CREAM, -0.3),
      ...along({ F, s: (v) => v }, { l: true, r: true, string: BLOCK_STRING, eave: false }),
    ];
  };
  const { a0, a1, b0, b1 } = BLOCK, d = LESSER.in;
  return [
    ...[e, w].flatMap((S) => along(S, { l: true, r: true, string: BLOCK_STRING, block: true })), ...end(n), ...end(s), ...mansard({ ...BLOCK, b0: b0 + 0.33, b1: b1 - 0.33 }, 'ew', LESSER), ...dormers(e, cols, {}, LESSER), ...dormers(w, back, {}, LESSER),
    slab(a0 + d, b0 + 0.1, a1 - d, b1 - 0.1, y1 - 0.1, y1 + 0.05, '#b4b2aa'), ...[a0 + d, a1 - d].map((a) => slab(a - 0.1, b0 + 0.1, a + 0.12, b1 - 0.1, y1 - 0.08, y1 + 0.1, DARK)),
    ...pipe(e.F, e.s(32.75), 7.5, DARK), ...pipe(e.F, e.s(54.9), 7.5, DARK), ...pipe(w.F, w.s(33.1), 7.5, DARK),
    slab(6.2, 34.2, 7.3, 36.5, y1, y1 + 1, METAL), slab(9.3, 32.5, 10.3, 33.6, y1, y1 + 0.35, '#e0dfd9'), slab(9.4, 37, 10.5, 38.3, y1, y1 + 0.35, '#e0dfd9'), loft(circle(ab(7.5, 48.6), 0.28, 8), y1, circle(ab(7.5, 48.6), 0.24, 8), y1 + 0.5, METAL), ...nearOnly([loft(circle(ab(7.5, 48.6), 0.5, 8), y1 + 0.5, circle(ab(7.5, 48.6), 0.3, 8), y1 + 0.75, '#e4e3dd')]),
  ];
};

const courts = (): RoofPart[] => {
  const w = west(FRONT), c1 = side([NORTH.a0, NORTH.b1], [STAIR.a0, NORTH.b1]), c2 = side([STAIR.a1, NORTH.b1], [FRONT.a0, NORTH.b1]), { F } = w;
  const cut = (b0: number, b1: number, o: Run = {}): RoofPart[] => along(w, { s0: w.s(b0), s1: w.s(b1), ...o }), ups = [-14.3, -11.7, -9.1, -4.9, -2.1, 3, 11.4, 14];
  sashes(w, ups, FIRST); sashes(w, [-14.1], CELLAR, { barred: true }); sashes(c2, [-0.6], FIRST); sashes(c2, [-3.6], FIRST); sashes(c2, [-3.6], GROUND); sashes(c1, [-11.2], row(4.3, 1.6, 1.05)); sashes(c1, [-11.2], CELLAR, { barred: true });
  const trio = [-12.1, -10.8, -9.5], small = row(3.5, 0.85, 0.95); sashes(w, trio, small);
  const oval = (r0: number, r1: number): Pt[] => range(10).map((i) => { const q = (2 * Math.PI * i) / 10; return [w.s(-14.05) + r0 * Math.cos(q), 4.45 + r1 * Math.sin(q)]; }), ov = w.s(-14.05), aw0 = w.s(-12.85), aw1 = w.s(-8.75);
  const crown = (S: Side): RoofPart[] => [...along(S, { string: STRING })];
  return [
    ...cut(FRONT.b0, -7), ...cut(-5.4, 4.95, { foot: false }), ...cut(8.2, FRONT.b1, { foot: false }), ...crown(c1), ...crown(c2), ...dormers(w, ups, { 1: 'lead', 4: 'lead', 6: 'lead', 5: 'copper' }), ...dormers(c2, [-0.6], { 0: 'lead' }), ...pipe(F, w.s(-13.05), 8.85, PALE),
    { ...F.solid(oval(0.36, 0.5), -0.05, 0.05, CREAM), glass: GLASS, bands: [{ from: F.at3(ov, 0.05, 4), to: F.at3(ov, 0.05, 4.9), width: 0.72 }] },
    ...nearOnly([...range(10).map((i) => { const o = oval(0.46, 0.6), n = oval(0.32, 0.46), j = (i + 1) % 10; return F.solid([n[i]!, n[j]!, o[j]!, o[i]!], 0, 0.1, CREAM); }), bar(F, ov - 0.015, ov + 0.015, 3.95, 4.95, 0.09, BARS), bar(F, ov - 0.36, ov + 0.36, 4.43, 4.46, 0.09, BARS)]),
    { type: 'crystal', colour: '#a3aeb1', corners: [aw0, aw1].flatMap((s) => [F.at3(s, 0, 5.4), F.at3(s, 0, 5.32), F.at3(s, 1.05, 4.72), F.at3(s, 1.05, 4.5)]) },
    ...stairTower(), ...liftTower(), ...link(), ...annex(),
  ];
};
const coping = (S: readonly Side[], y0: number, y1: number, out: number, colour: string): RoofPart[] => S.map(({ F }) => bar(F, -out, F.length + out, y0, y1, out, colour, -0.3));
const cap = (x: Box, y: number, over: number, colour: string, h = 0.16): RoofPart => slab(x.a0 - over, x.b0 - over, x.a1 + over, x.b1 + over, y, y + h, colour);
const stairTower = (): RoofPart[] => {
  const s = south(STAIR).F, y = TOP.stair;
  return [
    cap(STAIR, y, 0.14, LEAD), cap(LOFT, TOP.loft, 0.12, LEAD), ...nearOnly([cap(STAIR, y - 0.12, 0.08, ARCH, 0.12)]),
    { type: 'crystal', colour: LEAD, corners: [[-9.7, -16.4, 0], [-6.9, -16.4, 0], [-9.7, -16.4, 1.4], [-6.9, -16.4, 1.4], [-9.7, -18.6, 0], [-6.9, -18.6, 0]].map(([a, b, u]) => at3(a!, b!, TOP.loft + 0.1 + u!)) },
    bar(s, 2.05, 3.1, y - 1.55, y - 0.7, 0.03, DARK), bar(s, 0.5, 1.6, 2.6, 3.4, 0.03, DARK), ...nearOnly([bar(s, 1.98, 3.17, y - 1.66, y - 1.55, 0.09, STONE), bar(s, 0, s.length, 0, 0.25, 0.04, WORN)]),
  ];
};
const liftTower = (): RoofPart[] => {
  const w = west(LIFT).F, e = east(LIFT).F, y = TOP.lift;
  SASHES.add(w, w.length / 2 + 0.2, row(y - 1.05, 0.55, 1.4), { flat: true });
  return [
    cap(LIFT, y, 0.16, MEMBRANE, 0.2), ...nearOnly([cap(LIFT, y - 0.1, 0.1, GUTTER, 0.1)]), slab(LIFT.a1 - 0.05, LIFT.b0, FRONT.a0 + 1.75, LIFT.b1, TOP.wall, TOP.deck + 0.05, CHEEK), slab(LIFT.a1, LIFT.b0 + 0.08, FRONT.a0 + 1.8, LIFT.b1 - 0.08, TOP.deck, TOP.deck + 0.07, MEMBRANE),
    ...plainDoor(e, e.length / 2, TOP.deck + 0.07, 1.1, y - 0.12, { leaf: '#b08a5c', frame: WORN }), loft(circle(ab(1.1, 6.2), 0.16, 8), y + 0.2, circle(ab(1.1, 6.2), 0.16, 8), y + 1.1, '#a9604a'),
  ];
};
const link = (): RoofPart[] => {
  const y = TOP.link, w = west(LINK_END), s = south(LINK), n = north(LINK), { F } = w, d = w.s(-5.2);
  const sides = [w, south(LINK_END), north(LINK_END), side([LINK_END.a1, LINK_END.b1], [LINK_END.a1, LINK.b1]), side([LINK_END.a1, LINK.b0], [LINK_END.a1, LINK_END.b0]), s, n];
  sashes(s, [-9.4, -6.2, -3], LINK_ROW); sashes(n, [-9.4, -6.2, -3], LINK_ROW); sashes(s, [-6.2, -3], CELLAR, { barred: true }); sashes(n, [-6.2], CELLAR, { barred: true }); sashes(w, [-2.6, 0.2], row(0.3, 1.1, 0.95), { barred: true }); sashes(w, [-3, 3], row(3.75, 1.25, 0.95));
  const rail = railing(PLAN, [[1.4, LINK.b0 + 0.12, y + 0.2], [LINK_END.a1 + 0.1, LINK.b0 + 0.12, y + 0.2], [LINK_END.a1 + 0.1, LINK_END.b0 + 0.12, y + 0.2], [LINK_END.a0 + 0.12, LINK_END.b0 + 0.12, y + 0.2], [LINK_END.a0 + 0.12, 0, y + 0.2], [LINK_END.a0 + 0.12, LINK_END.b1 - 0.12, y + 0.2], [LINK_END.a1 - 0.1, LINK_END.b1 - 0.12, y + 0.2], [LINK_END.a1 - 0.1, LINK.b1 - 0.12, y + 0.2], [-0.9, LINK.b1 - 0.12, y + 0.2]], 1, { colour: GUTTER, pitch: 0.62, foot: 0.06 });
  const path: [number, number][] = [[1.5, 1.2], [-0.4, 0.95], [-2.4, -0.4], [-4.6, -1.5], [-7, -2.2], [-10, -2.5]], rand = (i: number, k: number): number => { const v = Math.sin((i + 1) * 12.9898 + k * 78.233) * 43758.5453; return v - Math.floor(v); };
  const E = west(FRONT), g = E.s(0.5);
  return [
    ...sides.flatMap(({ F: G }) => [bar(G, 0, G.length, 0, 0.25, 0.04, WORN)]), ...coping(sides, y - 0.12, y + 0.2, 0.09, '#8fa9a6'), slab(LINK_END.a0 + 0.3, LINK_END.b0 + 0.3, LINK_END.a1, LINK_END.b1 - 0.3, y - 0.05, y + 0.1, SOIL), slab(LINK.a0, LINK.b0 + 0.3, LINK.a1 - 0.05, LINK.b1 - 0.3, y - 0.05, y + 0.1, SOIL), ...rail,
    ...path.slice(1).map(([a, b], i): RoofPart => { const [a0, b0] = path[i]!, l = Math.hypot(a - a0, b - b0), da = (-(b - b0) / l) * 0.55, db = ((a - a0) / l) * 0.55, e = 0.2 / l; return { type: 'crystal', colour: '#b5b0a5', corners: [[a0 - (a - a0) * e, b0 - (b - b0) * e], [a + (a - a0) * e, b + (b - b0) * e]].flatMap(([p, q]) => [-1, 1].flatMap((k) => [y + 0.05, y + 0.14].map((v) => at3(p! + k * da, q! + k * db, v)))) }; }),
    slab(-14.3, -4.3, -10, 1.7, y + 0.05, y + 0.24, TIMBER), slab(-12.6, -4.1, -11.5, -3.2, y + 0.2, y + 1.45, '#8b8378'), ...[[-13.7, -1.2], [-10.5, -1.2], [-13.7, 1.8], [-10.5, 1.8]].map(([a, b]) => slab(a! - 0.07, b! - 0.07, a! + 0.07, b! + 0.07, y + 0.1, y + 2.5, TIMBER)), ...[-1.2, 1.8].map((b) => slab(-14, b - 0.05, -10.2, b + 0.05, y + 2.4, y + 2.58, TIMBER)),
    ...nearOnly(range(13).map((i) => slab(-13.85 + i * 0.29, -1.6, -13.79 + i * 0.29, 2.2, y + 2.58, y + 2.72, TIMBER))), slab(-4.6, -5.2, -3, -4.7, y + 0.1, y + 0.55, TIMBER),
    ...nearOnly(range(90).map((i): RoofPart => {
      const a = -15.4 + 16.6 * rand(i, 1), b = (a < -11.8 ? -6.1 : -5.6) + (a < -11.8 ? 11.6 : 10.2) * rand(i, 2), r = 0.18 + 0.28 * rand(i, 3), h = 0.2 + 0.5 * rand(i, 4), onPath = Math.abs(b - (a > -0.4 ? 1 : -0.4 + (a + 2.4) * 0.28)) < 0.9, onDeck = a < -9.7 && b > -4.6 && b < 2, k = onPath || onDeck ? 0 : 1, c = ab(k ? a : -8.6 + rand(i, 5) * 8, k ? b : 3.2 + rand(i, 6) * 1.2);
      return { type: 'crystal', colour: [LEAF, LEAF2, LEAF3][i % 3]!, corners: [...circle(c, r, 5, 6 * rand(i, 7)).map(([x, z]): CrystalPoint => [x, y + 0.08, z]), ...circle(c, r * 0.7, 4, 6 * rand(i, 8)).map(([x, z]): CrystalPoint => [x, y + 0.08 + h, z])] };
    })),
    ...plainDoor(E.F, g, y + 0.1, 0.95, 8.3, { leaf: GREEN, frame: COPPER }), ...[[-4.9, -0.5], [1.5, 4.6]].flatMap(([b0, b1]): RoofPart[] => { const s0 = E.s(b0!), s1 = E.s(b1!), t = 0.75, faces = [quad(E.F, s0, s1, y + 0.3, 8.2, t)]; return [bar(E.F, s0, s1, 8.2, 8.32, t + 0.05, TIMBER, t - 0.05), bar(E.F, s0, s1, y + 0.1, y + 0.3, t + 0.03, TIMBER, t - 0.03), { type: 'scoreLines', faces, dir: 'courses', pitch: 0.16, width: 0.04, out: 0.01, colour: TIMBER }, { type: 'scoreLines', faces, dir: 'ribs', pitch: 0.16, width: 0.04, out: 0.012, colour: '#9b9182' }, ...nearOnly([s0, (s0 + s1) / 2, s1].map((s) => bar(E.F, s - 0.05, s + 0.05, y + 0.1, 8.3, t + 0.04, TIMBER, t - 0.05)))]; }),
    ...plainDoor(F, d, 0.04, 1.12, 2.2, { leaf: '#1d1f22', frame: '#2a2c2e' }), ...nearOnly([F.solid([[d - 0.56, 2.2], [d + 0.56, 2.2], [d + 0.72, 2.52], [d - 0.72, 2.52]], -0.05, 0.02, ARCH), bar(F, d - 1.42, d - 0.98, 2.3, 2.9, 0.03, '#dcdcd6')]),
    slab(STOOP.a0, STOOP.b0, STOOP.a1, STOOP.b1, 0, 0.2, STEP), ...railing(PLAN, [[STOOP.a1 - 0.06, STOOP.b1 - 0.05, 0.2], [STOOP.a0 + 0.05, STOOP.b1 - 0.05, 0.2], [STOOP.a0 + 0.05, STOOP.b0 + 0.05, 0.2]], 0.95), ...plainDoor(F, w.s(5), 0.2, 0.98, 2.3, { leaf: '#3f5d50' }),
  ];
};
const annex = (): RoofPart[] => {
  const y = TOP.annex, w = west(ANNEX), n = side([NECK.a0, ANNEX.b0], [ANNEX.a0, ANNEX.b0]), k = west(NECK), low = row(3.05, 1.6, 0.95);
  sashes(w, [11.75, 13.6], low); sashes(n, [-1.7], low); sashes(k, [9.2], low);
  return [
    ...coping([w, n, k], y - 0.1, y + 0.16, 0.08, '#b7c0ba'), slab(ANNEX.a0 + 0.2, ANNEX.b0 + 0.2, ANNEX.a1, ANNEX.b1, y - 0.05, y + 0.06, '#4c4946'), slab(NECK.a0 + 0.2, NECK.b0, NECK.a1, NECK.b1 + 0.3, y - 0.05, y + 0.06, '#4c4946'),
    ...[w, n, k].map(({ F }) => bar(F, 0, F.length, 0, 0.25, 0.04, WORN)), ...plainDoor(w.F, w.s(12), 0.05, 1.9, 2.3, { leaf: '#2b2d2f', frame: WORN }), ...pipe(n.F, 0.35, y - 0.1, DARK),
    cap(SHED, TOP.shed, 0.08, '#5a5c58', 0.12), slab(-6.2, 13.6, -5.2, 14.5, TOP.shed + 0.1, TOP.shed + 0.95, METAL), ...plainDoor(side([SHED.a0, SHED.b0], [SHED.a0, SHED.b1]).F, 1, 0.03, 1.1, 1.95, { leaf: '#3a3c3b', frame: WORN }),
  ];
};

const stack = (a0: number, b0: number, a1: number, b1: number, y0: number, top: number, capColour = STONE): RoofPart[] => {
  const F = side([a0, b1], [a1, b1]).F, L = a1 - a0, D = b1 - b0;
  return [brick([[0, 0], [L, 0], [L, -D], [0, -D], [0, 0]], F, y0, top, 0.2, false), ...nearOnly([slab(a0 - 0.05, b0 - 0.05, a1 + 0.05, b1 + 0.05, top - 0.34, top - 0.2, ARCH)]), slab(a0 - 0.09, b0 - 0.09, a1 + 0.09, b1 + 0.09, top - 0.02, top + 0.13, capColour)];
};
const pot = (a: number, b: number, y: number, h: number, colour: string, r = 0.15): RoofPart => loft(circle(ab(a, b), r, 8), y, circle(ab(a, b), r * 0.8, 8), y + h, colour);
const skylight = (a: number, b: number, r = 0.72): RoofPart[] => [
  slab(a - r, b - r, a + r, b + r, TOP.deck, TOP.deck + 0.28, GUTTER), { type: 'crystal', colour: '#6d8f86', glass: '#8fa3a8', corners: [...[[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([i, j]) => at3(a + i! * (r - 0.05), b + j! * (r - 0.05), TOP.deck + 0.28)), at3(a, b, TOP.deck + 0.85)] }, ...nearOnly([pot(a, b, TOP.deck + 0.75, 0.4, GUTTER, 0.17)]),
];
const louvre = (a0: number, b0: number, a1: number, b1: number): RoofPart[] => {
  const y = TOP.deck, a = (a0 + a1) / 2, b = (b0 + b1) / 2, long = b1 - b0 > a1 - a0, d = 0.25 * Math.max(a1 - a0, b1 - b0);
  return [slab(a0 + 0.2, b0 + 0.2, a1 - 0.2, b1 - 0.2, y, y + 0.75, '#4e5552'), { type: 'crystal', colour: COPPER, corners: [at3(a0, b0, y + 0.72), at3(a1, b0, y + 0.72), at3(a1, b1, y + 0.72), at3(a0, b1, y + 0.72), ...[-1, 1].map((k) => at3(long ? a : a + k * d, long ? b + k * d : b, y + 1.45))] }];
};
const roofs = (): RoofPart[] => {
  const y = TOP.deck, d = MAIN.in, h = 2.4;
  const rim = (a0: number, b0: number, a1: number, b1: number): RoofPart => slab(Math.min(a0, a1) - (a0 === a1 ? 0.1 : 0.1), Math.min(b0, b1) - 0.1, Math.max(a0, a1) + (a0 === a1 ? 0.24 : 0.1), Math.max(b0, b1) + (b0 === b1 ? 0.24 : 0.1), y - 0.1, y + 0.11, COPPER);
  const N = { a0: NORTH.a0 + d, a1: NORTH.a1 - d, b0: NORTH.b0 + d, b1: NORTH.b1 - d }, X = { a1: CROSS.a1 - d, b0: CROSS.b0 + d }, Fr = { a0: FRONT.a0 + d, a1: FRONT.a1 - d }, So = { a0: SOUTH.a0 + d, a1: SOUTH.a1 - d, b0: SOUTH.b0 + d, b1: SOUTH.b1 - d };
  const P = east(PLANT).F;
  return [
    ...mansard(NORTH, 'nsew'), ...mansard({ ...CROSS, a0: CROSS.a0 - h }, 'nse'), ...mansard({ ...FRONT, b0: FRONT.b0 - h, b1: FRONT.b1 + h }, 'ew'), ...mansard(SOUTH, 'nsew'),
    slab(N.a0, N.b0, N.a1, N.b1, y - 0.12, y + 0.05, '#c9c7bf'), slab(N.a1, X.b0, X.a1, N.b1, y - 0.12, y + 0.05, MEMBRANE), slab(Fr.a0, N.b1, Fr.a1, So.b0, y - 0.12, y + 0.05, MEMBRANE), slab(So.a0, So.b0, So.a1, So.b1, y - 0.12, y + 0.05, MEMBRANE),
    rim(N.a0, N.b0, N.a0, N.b1), rim(N.a0, N.b0, N.a1, N.b0), rim(N.a1, N.b0, N.a1, X.b0), rim(N.a0, N.b1, Fr.a0, N.b1), rim(N.a1, X.b0, X.a1, X.b0), rim(X.a1, X.b0, X.a1, N.b1), rim(Fr.a1, N.b1, X.a1, N.b1), rim(Fr.a0, N.b1, Fr.a0, 5), rim(Fr.a0, 8.2, Fr.a0, 14.5), rim(Fr.a1, N.b1, Fr.a1, So.b0), rim(So.a0, So.b0, 1.5, So.b0), rim(Fr.a1, So.b0, So.a1, So.b0), rim(So.a1, So.b0, So.a1, So.b1), rim(So.a0, So.b1, So.a1, So.b1), rim(So.a0, So.b0, So.a0, So.b1),
    ...stack(12.6, 14.6, 14.4, 16.1, 8.9, 14.95), pot(13, 15.35, 15.05, 0.95, LEAD, 0.17), pot(13.6, 15.35, 15.05, 0.8, '#8d5b48'), pot(14, 15.35, 15.05, 0.8, '#8d5b48'), ...nearOnly([pot(13, 15.35, 15.95, 0.18, LEAD, 0.24)]),
    ...stack(10.6, -16.6, 12.3, -15.55, 8.9, 14.9), ...nearOnly([slab(10.9, -16.25, 12, -15.9, 15, 15.05, '#2c2a28')]), ...stack(-3.5, -24.6, -2.4, -23, y - 0.3, 14.4), ...nearOnly([slab(-3.15, -24.1, -2.75, -23.5, 14.5, 14.55, '#2c2a28')]), ...stack(0.3, -7, 1.95, -5.4, 0, 14.1, '#c5b8a6'),
    ...stack(-2.1, 14.65, -0.3, 16, TOP.annex, 14.5), pot(-1.6, 15.3, 14.6, 0.5, '#d2cdc0'), pot(-0.85, 15.3, 14.6, 0.5, '#d2cdc0'),
    ...skylight(7.9, -6.6), ...skylight(7.8, 6.1), ...skylight(-8, -43), ...skylight(-7.9, -23.9), ...louvre(6.9, 15.7, 8.6, 18.6), ...louvre(2, 20.9, 4.8, 22.7),
    { type: 'block', outline: [[1.35, 16.9], [2.95, 15.25], [6.85, 15.25], [6.85, 21.05], [1.35, 21.05]].map(([a, b]) => ab(a!, b!)), y: TOP.plant, height: 0.18, colour: MEMBRANE }, ...plainDoor(P, P.length - 4.5, y + 0.05, 0.9, y + 1.8, { leaf: '#8d918e', frame: WORN }),
    slab(-14.9, 17.3, -11, 17.5, y, y + 0.4, WORN), slab(-14.9, 19.6, -11, 19.8, y, y + 0.4, WORN), ...[-14.4, -12.6].flatMap((a) => [slab(a, 17.4, a + 1.4, 19.7, y + 0.35, y + 1.45, METAL), ...nearOnly([loft(circle(ab(a + 0.7, 18.5), 0.5, 10), y + 1.45, circle(ab(a + 0.7, 18.5), 0.5, 10), y + 1.62, DARK)])]),
    ...railing(PLAN, [[2.4, 8.2, y], [4, 8.1, y], [4, 14.4, y]], 1.05, { bars: false, foot: 0.5 }), ...railing(PLAN, [[3.6, 5.1, y], [5.4, 5, y], [8, 9.9, y], [10.3, 13.6, y], [10.5, 17.5, y], [10.2, 20.4, y], [8.2, 20.7, y]], 1.05, { bars: false, foot: 0.5 }), ...railing(PLAN, [[4.4, 6.6, y], [6.7, 9.6, y], [9.1, 13.2, y]], 1.05, { bars: false, foot: 0.5 }),
    slab(10.1, -0.7, 10.9, 0.1, y, y + 0.3, WORN), loft(circle(ab(10.5, -0.3), 0.06, 6), y, circle(ab(10.5, -0.3), 0.035, 6), y + 5.6, '#e4e3de'), ...nearOnly([['#b3282d', 0], ['#e8e6e0', 0.42], ['#b3282d', 1.26]].map(([colour, u], i): RoofPart => ({ type: 'crystal', colour: colour as string, corners: [u as number, (u as number) + (i === 1 ? 0.84 : 0.42)].flatMap((v) => [y + 4.6, y + 5.45].flatMap((q) => [-0.012, 0.012].map((e) => at3(10.5 - v * 0.35 + e, -0.3 + v * 0.94, q - v * 0.12)))) }))),
    ...nearOnly([[-10.4, -48, 0.6], [-5.4, -36, 0.5], [6.4, -21.4, 0.6], [9.8, 1.9, 0.5], [6, -10.2, 0.6], [-9.2, 24.6, 0.5], [-3.4, 22.1, 0.6], [12.6, 23.8, 0.5]].map(([a, b, u]) => pot(a!, b!, y, u!, METAL, 0.09))),
  ];
};

const N_PAV = east(CROSS), RETURN = side([FRONT.a1, CROSS.b1], [CROSS.a1, CROSS.b1]);
const BUILT: RoofPart[] = [
  ...pavilion(N_PAV, -21.92), ...along(RETURN, { r: true }), ...cornered(RETURN.F, false, true), ...pipe(RETURN.F, 0.6, 8.85, DARK), ...front(), ...entrance(), ...northSide(), ...southWing(), ...southBlock(), ...courts(), ...roofs(),
];
const WINDOWS: RoofPart[] = [{ type: 'brickRuns', faces: RUNS, share: 0.16, longest: 1, out: 0.012, colours: ['#3e312b', '#48372e', '#745a4a', '#6a4f42'] }, ...SASHES.parts(), { type: 'stripWindows', windows: DOOR_PANES, bar: 0.05, deep: 0.045, out: 0.012, glass: GLASS, colour: CREAM }];

export default {
  osm: 'w23433444',
  name: "St. Hilda's College",
  style: 'blank', wall: BRICK, roof: MEMBRANE, trim: CREAM, glass: GLASS, surface: 'brick', mortar: MORTAR,
  roofParts: [...BUILT, ...WINDOWS],
} satisfies BuildingProfile;
