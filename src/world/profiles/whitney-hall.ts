import type { CrystalPoint } from '../appearance/parts/crystal.ts';
import type { ReliefBar } from '../appearance/parts/relief-panels.ts';
import type { StripWindow } from '../appearance/parts/strip-windows.ts';
import type { BuildingProfile, RoofPart } from '../appearance/profile.ts';
import { lettering } from './kit/lettering.ts';
import { nearOnly } from './kit/near-only.ts';
import { archOutline, circle, loft, ringStones, type Face } from './kit/stonework.ts';
import { ab, BAY, BEDS, BLOCK, DECK, LINK, LINK_DECK, RANGE, SHED, side, type AB, type Side } from './kit/whitney-hall-plan.ts';


const BRICK = '#6a4f43', MORTAR = '#b0a594', ARCH = '#74503f', JOINT = '#a48e7d', SOOT = '#4e3f39';
const STONE = '#b3ab9b', PALE = '#beb7a7', WORN = '#9a9284', STEP = '#a39f97';
const SASH = '#dcd8ce', BARS = '#c9c4b8', GLASS = '#2e353c', DOOR = '#23262b', IRON = '#222426';
const COPPER = '#67867b', PIPE = '#3f4440';
const SLATE = '#50575f', SLATE_LINE = '#3d434a', CHEEK = '#5b6267', HIP = '#7b8385', GRAVEL = '#8b8177', EDGE = '#5b5a55';
const LEAF = '#46602f', LEAF2 = '#587238', LEAF3 = '#3b5230', PAVING = '#a7a29a', SIGN = '#1f3a66', SOIL = '#5a4c3f';

type Pt = readonly [s: number, y: number];
const range = (n: number): number[] => Array.from({ length: n }, (_, i) => i);
const box = (s: number, w: number, y0: number, y1: number): Pt[] => [[s - w / 2, y0], [s + w / 2, y0], [s + w / 2, y1], [s - w / 2, y1]];
const bar = (F: Face, s0: number, s1: number, y0: number, y1: number, out: number, colour: string, from = -0.05): RoofPart => F.solid([[s0, y0], [s1, y0], [s1, y1], [s0, y1]], from, out, colour);
const disc = (s: number, y: number, r: number, n = 8): Pt[] => range(n).map((i) => [s + r * Math.cos((2 * Math.PI * i) / n), y + r * Math.sin((2 * Math.PI * i) / n)]);
const at3 = (a: number, b: number, y: number): CrystalPoint => { const p = ab(a, b); return [p[0], y, p[1]]; };
const hoop = (F: Face, s: number, y: number, r: number, t = 0, colour = IRON): RoofPart[] => range(6).map((i) => { const p = (g: number, k: number): Pt => [s + g * Math.cos((Math.PI * k) / 3), y + g * Math.sin((Math.PI * k) / 3)]; return F.solid([p(r - 0.028, i), p(r, i), p(r, i + 1), p(r - 0.028, i + 1)], t - 0.015, t + 0.015, colour); });
const slab = (a0: number, b0: number, a1: number, b1: number, y0: number, y1: number, colour: string): RoofPart =>
  ({ type: 'block', outline: [ab(a0, b0), ab(a1, b0), ab(a1, b1), ab(a0, b1)], y: y0, height: y1 - y0, colour });
const brick = (path: readonly (readonly [s: number, t: number])[], F: Face, y0: number, y1: number, depth: number, closed = true, colour = BRICK): RoofPart =>
  ({ type: 'wallCourse', path: path.map(([s, t]) => F.at(s, t)), y: y0, height: y1 - y0, depth, surface: 'brick', mortar: MORTAR, colour, closed });
const forward = (F: Face, t: number): Face => ({
  ...F, at: (s, u) => F.at(s, u + t), at3: (s, u, y) => F.at3(s, u + t, y), solid: (p, t0, t1, c) => F.solid(p, t0 + t, t1 + t, c),
  slab: (s0, s1, t0, t1, y, h, c) => F.slab(s0, s1, t0 + t, t1 + t, y, h, c), rect: (s0, s1, t0, t1) => F.rect(s0, s1, t0 + t, t1 + t),
});

interface Row { sill: number; h: number; w: number; panes: number; low: number; key?: number; frame: number }
const CELLAR: Row = { sill: 0.32, h: 0.87, w: 1, panes: 2, low: 1, key: 1.52, frame: 0.11 };
const GROUND: Row = { sill: 2.25, h: 2.16, w: 1.17, panes: 5, low: 3, key: 4.82, frame: 0.13 };
const FIRST: Row = { sill: 5.84, h: 1.66, w: 1.15, panes: 4, low: 2, key: 7.9, frame: 0.13 };
const ATTIC: Row = { sill: 9, h: 1.5, w: 1.07, panes: 4, low: 2, key: 10.86, frame: 0.12 };
const DORMER: Row = { sill: 9.18, h: 1.34, w: 0.96, panes: 4, low: 2, frame: 0.08 };
const ROWS = [CELLAR, GROUND, FIRST, ATTIC, DORMER];
type Quad = CrystalPoint[];
const quad = (F: Face, s0: number, s1: number, y0: number, y1: number, t = 0): Quad => [F.at3(s0, t, y0), F.at3(s1, t, y0), F.at3(s1, t, y1), F.at3(s0, t, y1)];

function joinery() {
  const panes = new Map<number, StripWindow[]>(), glazing = new Map<Row, Quad[]>(), posts: Quad[] = [], joints: Quad[] = [], stones: RoofPart[] = [];
  return {
    add(F: Face, s: number, row: Row, o: { w?: number; bare?: boolean; flat?: boolean } = {}): void {
      const w = o.w ?? row.w, x = w / 2, top = row.sill + row.h, g = row.frame;
      panes.set(g, [...(panes.get(g) ?? []), { left: F.at(s - x, 0), right: F.at(s + x, 0), y: row.sill, height: row.h }]);
      glazing.set(row, [...(glazing.get(row) ?? []), quad(F, s - x + g, s + x - g, row.sill + g, top - g)]);
      for (const k of [-1, 1]) posts.push(quad(F, s + (k * (w - 2 * g)) / 6 - 0.03, s + (k * (w - 2 * g)) / 6 + 0.03, row.sill + g, top - g));
      if (!o.bare) stones.push(F.solid(box(s, w + 0.24, row.sill - 0.13, row.sill), -0.05, 0.13, STONE));
      if (o.flat || row.key === undefined) return;
      const rise = Math.min(0.32, row.key - top - 0.05), head: Pt[] = [[s - x, top], [s + x, top], [s + x + 0.2, top + rise], [s - x - 0.2, top + rise]];
      stones.push(F.solid(head, -0.05, 0.02, ARCH), F.solid([[s - 0.09, top], [s + 0.09, top], [s + 0.13, row.key], [s - 0.13, row.key]], -0.05, 0.06, STONE));
      joints.push(head.map(([u, y]) => F.at3(u, 0.02, y)));
    },
    parts(): RoofPart[] {
      const one = 60;
      return [
        ...[...panes].map(([g, windows]): RoofPart => ({ type: 'stripWindows', windows, bar: g, deep: 0.065, out: 0.015, glass: GLASS, colour: SASH })),
        ...ROWS.flatMap((row): RoofPart[] => {
          const faces = glazing.get(row), pitch = (row.h - 2 * row.frame) / row.panes, y0 = row.sill + row.frame;
          return faces ? [{ type: 'scoreLines', faces, dir: 'courses', pitch, width: 0.026, start: y0 % pitch, out: 0.022, colour: BARS }, { type: 'scoreLines', faces, dir: 'courses', pitch: one, width: 0.065, start: y0 + row.low * pitch, out: 0.045, colour: SASH }] : [];
        }),
        { type: 'scoreLines', faces: posts, dir: 'ribs', pitch: one, width: 0.026, out: 0.024, colour: BARS },
        { type: 'scoreLines', faces: joints, dir: 'ribs', pitch: 0.083, width: 0.013, out: 0.004, colour: JOINT },
        ...nearOnly(stones),
      ];
    },
  };
}
const SASHES = joinery();
const sashes = (F: Face, at: readonly number[], row: Row, o: { w?: number; bare?: boolean; flat?: boolean } = {}): void => at.forEach((s) => SASHES.add(F, s, row, o));

const MODILLION: ReliefBar[] = [[0.15, 0, 0.17, 0.17, 0.3]];
const bands = (F: Face, s0: number, s1: number, l = false, r = false, foot = true): RoofPart[] => {
  const run = (y0: number, y1: number, out: number, colour: string): RoofPart => bar(F, s0 - (l ? out : 0), s1 + (r ? out : 0), y0, y1, out, colour);
  return [run(4.8, 5.07, 0.06, STONE), ...(foot ? [run(0, 0.29, 0.05, WORN)] : []), ...nearOnly(foot ? [run(1.94, 2.09, 0.022, SOOT)] : [])];
};
const cornice = (F: Face, s0: number, s1: number, l = false, r = false): RoofPart[] => {
  const run = (y0: number, y1: number, out: number, colour: string): RoofPart => bar(F, s0 - (l ? out : 0), s1 + (r ? out : 0), y0, y1, out, colour);
  return [
    run(8.02, 8.22, 0.1, WORN), run(8.2, 8.4, 0.43, STONE), run(8.4, 8.57, 0.52, COPPER), ...nearOnly([run(7.89, 7.99, 0.07, STONE), run(7.99, 8.03, 0.11, STONE)]),
    { type: 'reliefPanels', from: F.at(s0 - (l ? 0.3 : 0), 0.1), to: F.at(s1 + (r ? 0.3 : 0), 0.1), y: 8.03, width: 0.47, panels: [MODILLION], colour: WORN },
  ];
};
const pipe = (F: Face, s: number, y1 = 8.2): RoofPart[] => nearOnly([bar(F, s - 0.05, s + 0.05, 0.15, y1, 0.13, PIPE, 0.03), ...[1.6, 4.6, 7.6].filter((y) => y < y1).map((y) => bar(F, s - 0.08, s + 0.08, y, y + 0.06, 0.14, PIPE)), F.solid([[s - 0.07, y1 - 0.3], [s + 0.07, y1 - 0.3], [s + 0.14, y1], [s - 0.14, y1]], 0, 0.22, PIPE)]);
const railing = (F: Face, path: readonly (readonly [s: number, t: number, y: number])[], h: number, o: { pitch?: number; foot?: number; posts?: boolean } = {}): RoofPart[] => path.slice(1).flatMap((q, i): RoofPart[] => {
  const p = path[i]!, l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, ds = (0.02 * (q[1] - p[1])) / l, dt = (-0.02 * (q[0] - p[0])) / l, foot = o.foot ?? 0.1;
  const rail = (y: number, d: number): RoofPart => ({ type: 'crystal', colour: IRON, corners: [p, q].flatMap(([s, t, v]) => [-1, 1].flatMap((k) => [y, y + d].map((u) => F.at3(s + k * ds, t + k * dt, v + u)))) });
  const face = (u: typeof p, v: typeof p): CrystalPoint[] => [F.at3(u[0], u[1], u[2] + foot), F.at3(v[0], v[1], v[2] + foot), F.at3(v[0], v[1], v[2] + h), F.at3(u[0], u[1], u[2] + h)];
  return [rail(h - 0.05, 0.05), ...nearOnly([rail(foot, 0.035), ...(o.posts === false ? [] : [p, q].map(([s, t, v]) => F.solid(box(s, 0.05, v, v + h + 0.06), t - 0.025, t + 0.025, IRON)))]), { type: 'scoreLines', faces: [face(p, q), face(q, p)], dir: 'ribs', pitch: o.pitch ?? 0.125, width: 0.02, out: 0.004, colour: IRON }];
});

const EAVE = { in: -0.45, y: 8.52 }, BREAK = { in: 0.4, y: 9.4 }, LEAN = 1.3 / 3.05;
const inAt = (y: number): number => BREAK.in + (y - BREAK.y) * LEAN;
const mansard = (along: 'a' | 'b', c0: number, c1: number, d0: number, d1: number, deck: number): RoofPart[] => {
  const p = (c: number, d: number, y: number): CrystalPoint => (along === 'b' ? at3(c, d, y) : at3(d, c, y)), top = inAt(deck);
  const ring = (inset: number, y: number): CrystalPoint[] => [d0, d1].flatMap((d) => [p(c0 + inset, d, y), p(c1 - inset, d, y)]);
  const slope = (lo: { in: number; y: number }, hi: { in: number; y: number }): Quad[] => [
    [p(c0 + lo.in, d0, lo.y), p(c0 + lo.in, d1, lo.y), p(c0 + hi.in, d1, hi.y), p(c0 + hi.in, d0, hi.y)], [p(c1 - lo.in, d1, lo.y), p(c1 - lo.in, d0, lo.y), p(c1 - hi.in, d0, hi.y), p(c1 - hi.in, d1, hi.y)],
  ].map((f) => (along === 'b' ? f : [...f].reverse()));
  const flat = (inset: number, y0: number, y1: number, colour: string): RoofPart => (along === 'b' ? slab(c0 + inset, d0, c1 - inset, d1, y0, y1, colour) : slab(d0, c0 + inset, d1, c1 - inset, y0, y1, colour));
  return [
    { type: 'crystal', colour: SLATE, corners: [...ring(EAVE.in, EAVE.y), ...ring(BREAK.in, BREAK.y)] }, { type: 'crystal', colour: SLATE, corners: [...ring(BREAK.in, BREAK.y), ...ring(top, deck)] },
    { type: 'scoreLines', faces: [...slope(EAVE, BREAK), ...slope(BREAK, { in: top, y: deck })], dir: 'courses', pitch: 0.2, width: 0.022, out: 0.012, colour: SLATE_LINE },
    flat(top - 0.1, deck - 0.14, deck + 0.05, EDGE), flat(top + 0.16, deck, deck + 0.08, GRAVEL),
  ];
};
const dormer = (F: Face, s: number, o: { crest?: boolean } = {}): RoofPart[] => {
  const x = 0.6, y0 = 8.98, eave = 10.72, top = 11.12, t = -0.02, back = inAt(eave) + 0.15, far = inAt(top) + 0.1;
  SASHES.add(forward(F, t + 0.04), s, DORMER, { bare: true });
  return [
    { type: 'crystal', colour: CHEEK, corners: [-x, x].flatMap((d) => [F.at3(s + d, t - 0.06, y0 - 0.3), F.at3(s + d, t - 0.06, eave), F.at3(s + d, -inAt(9.2) - 0.2, y0 - 0.3), F.at3(s + d, -back, eave)]) },
    bar(F, s - x - 0.02, s + x + 0.02, y0 - 0.04, eave, t + 0.04, SASH, t - 0.08),
    { type: 'crystal', colour: HIP, corners: [...[-1, 1].flatMap((k) => [F.at3(s + k * (x + 0.12), t + 0.14, eave), F.at3(s + k * (x + 0.12), -back, eave)]), F.at3(s - 0.12, t - 0.42, top), F.at3(s + 0.12, t - 0.42, top), F.at3(s, -far, top)] },
    ...nearOnly([bar(F, s - x - 0.13, s + x + 0.13, eave - 0.09, eave + 0.02, t + 0.15, SASH, -back), bar(F, s - x - 0.06, s + x + 0.06, y0 - 0.1, y0 - 0.02, t + 0.1, COPPER)]),
    ...(o.crest ? nearOnly([F.solid([[s - 0.5, eave], [s + 0.5, eave], [s + 0.3, eave + 0.3], [s, eave + 0.52], [s - 0.3, eave + 0.3]], t - 0.05, t + 0.16, STONE), F.solid(disc(s, eave + 0.45, 0.17), t - 0.05, t + 0.18, PALE)]) : []),
  ];
};
const archedDormer = (F: Face, s: number): RoofPart[] => {
  const x = 0.88, t = -0.42, y0 = 8.9, spring = 10.92, rise = 0.42, k = 8;
  const arc = (g: number): Pt[] => range(k + 1).map((i) => { const u = -1 + (2 * i) / k; return [s + u * (x + g), spring + (rise + g * 0.6) * (1 - u * u)]; });
  const over = arc(0.16);
  SASHES.add(forward(F, t + 0.06), s, DORMER_TALL, { bare: true });
  return [
    F.solid([[s - x, y0], [s + x, y0], [s + x, spring], [s - x, spring]], -1.15, t, CHEEK), bar(F, s - x - 0.02, s + x + 0.02, y0, spring + 0.02, t + 0.06, STONE, t - 0.06),
    F.solid([...over, [s + x + 0.16, spring - 0.12], [s - x - 0.16, spring - 0.12]], -1.35, t + 0.12, STONE), F.solid([...over.map(([u, y]): Pt => [u, y + 0.07]), [s + x + 0.18, spring + 0.02], [s - x - 0.18, spring + 0.02]].map(([u, y]) => [u!, y!] as const), -1.38, t + 0.2, COPPER),
    ...nearOnly([-1, 1].map((d) => bar(F, s + d * 0.74 - 0.12, s + d * 0.74 + 0.12, y0, spring - 0.1, t + 0.1, PALE, t))), ...nearOnly([F.solid([[s - 0.62, spring], [s + 0.62, spring], ...arc(-0.24).slice(2, -2).reverse()], t + 0.1, t + 0.16, WORN)]),
  ];
};
const DORMER_TALL: Row = { ...DORMER, sill: 9.3, h: 1.45, w: 1.02 };
ROWS.push(DORMER_TALL);

const EDGE_LINE: readonly Pt[] = [[-0.42, 8.55], [-0.16, 8.66], [0.1, 8.88], [0.3, 9.18], [0.46, 9.55], [1.7, 12.5]];
const edgeAt = (y: number): number => { const i = Math.max(1, EDGE_LINE.findIndex(([, v]) => v >= y)), [d0, y0] = EDGE_LINE[i - 1]!, [d1, y1] = EDGE_LINE[i]!; return d0 + ((d1 - d0) * (y - y0)) / (y1 - y0); };
const CHIMNEY = { w: 3.36, deep: 1.4, top: 15.28 } as const, GABLE_D = 0.42;
const gable = (F: Face, o: { cartouche?: boolean; windows?: boolean } = {}): RoofPart[] => {
  const { cartouche = true, windows = true } = o, L = F.length, c = L / 2, inner = 1.7, ys = [8.5, 8.7, 8.9, 9.1, 9.3, 9.55, ...range(10).map((i) => 9.55 + 0.29 * (i + 1))];
  const strip = (y0: number, y1: number): RoofPart[] => { const d = Math.max(0.01, edgeAt((y0 + y1) / 2) + 0.06); return [[d, inner], [L - inner, L - d]].filter(([p, q]) => q! - p! > 0.06).map(([p, q]) => brick([[p!, 0], [q!, 0]], F, y0, y1, GABLE_D, false)); };
  const coping = (k: 1 | -1): RoofPart[] => EDGE_LINE.slice(1).map(([d1, y1], i) => {
    const [d0, y0] = EDGE_LINE[i]!, l = Math.hypot(d1 - d0, y1 - y0), nd = -(y1 - y0) / l, ny = (d1 - d0) / l, s = (d: number): number => (k > 0 ? d : L - d);
    return F.solid([[s(d0 + 0.1 * nd), y0 + 0.1 * ny], [s(d1 + 0.1 * nd), y1 + 0.1 * ny], [s(d1 - 0.2 * nd), y1 - 0.2 * ny], [s(d0 - 0.2 * nd), y0 - 0.2 * ny]], -GABLE_D - 0.08, 0.08, STONE);
  });
  const chimney = (s0: number): RoofPart[] => {
    const s1 = s0 + CHIMNEY.w, { deep, top } = CHIMNEY;
    return [
      brick([[s0, 0], [s1, 0], [s1, -deep], [s0, -deep], [s0, 0]], F, DECK - 0.35, top, 0.2, false), bar(F, s0 - 0.1, s1 + 0.1, top, top + 0.15, 0.1, COPPER, -deep - 0.1),
      ...nearOnly([bar(F, s0 - 0.05, s1 + 0.05, top - 0.16, top, 0.05, ARCH, -deep - 0.05), bar(F, s0 - 0.06, s1 + 0.06, DECK + 0.02, DECK + 0.2, -GABLE_D - 0.1, COPPER, -deep - 0.06)]),
    ];
  };
  const p0 = inner + CHIMNEY.w, p1 = L - p0;
  if (windows) sashes(F, [c - 3.62, c, c + 3.62], ATTIC);
  return [
    brick([[inner, 0], [L - inner, 0]], F, 8.5, DECK, GABLE_D, false), ...ys.slice(1).flatMap((y, i) => strip(ys[i]!, y)), ...coping(1), ...coping(-1),
    ...[1, -1].flatMap((k) => { const s = (d: number): number => (k > 0 ? d : L - d); return [F.solid([[s(-0.42), 8.36], [s(0.3), 8.36], [s(0.3), 8.6], [s(-0.42), 8.6]], -GABLE_D - 0.1, 0.1, STONE), ...nearOnly([F.solid([[s(-0.3), 8.14], [s(0.24), 8.14], [s(0.24), 8.38], [s(-0.36), 8.38]], -GABLE_D, 0.07, STONE), F.solid([[s(-0.05), 7.9], [s(0.2), 7.9], [s(0.24), 8.16], [s(-0.24), 8.16]], -GABLE_D, 0.05, WORN)])]; }),
    ...chimney(inner), ...chimney(L - inner - CHIMNEY.w), brick([[p0, 0], [p1, 0]], F, DECK, 13.6, GABLE_D, true), bar(F, p0 - 0.02, p1 + 0.02, 13.6, 13.73, 0.08, COPPER, -GABLE_D - 0.08),
    ...(cartouche ? tablet(F, c) : []),
  ];
};
const tablet = (F: Face, s: number): RoofPart[] => {
  const y = 12.02, arc = (k: number): Pt[] => range(5).map((i): Pt => { const u = i / 4; return [s + k * (0.82 - 0.56 * u), y + 1.06 + 0.42 * Math.sin((Math.PI / 2) * u)]; });
  return [
    F.solid(box(s, 1.26, y + 0.24, y + 0.98), -0.05, 0.1, STONE), F.solid([...arc(-1), [s - 0.2, y + 1], [s - 0.8, y + 0.98]], -0.05, 0.16, STONE), F.solid([...arc(1), [s + 0.2, y + 1], [s + 0.8, y + 0.98]], -0.05, 0.16, STONE),
    ...nearOnly([
      bar(F, s - 0.86, s + 0.86, y + 0.95, y + 1.06, 0.2, PALE), F.solid(box(s, 1, y + 0.36, y + 0.84), 0.1, 0.13, PALE), F.solid(disc(s, y + 1.3, 0.19), 0, 0.2, PALE), bar(F, s - 0.75, s + 0.75, y + 0.17, y + 0.26, 0.15, PALE),
      ...[-1, 1].flatMap((k) => [F.solid(disc(s + k * 0.72, y + 0.36, 0.17), -0.02, 0.14, STONE), F.solid(disc(s + k * 0.72, y + 0.36, 0.08), 0.14, 0.17, WORN), F.solid(disc(s + k * 0.68, y + 0.8, 0.12), -0.02, 0.14, STONE), F.solid(disc(s + k * 0.3, y + 1.38, 0.1), 0.1, 0.2, PALE), F.solid([[s + k * 0.1, y - 0.02], [s + k * 0.55, y + 0.12], [s + k * 0.55, y + 0.2], [s, y + 0.2]], -0.02, 0.1, WORN)]),
    ]),
  ];
};

const console = (F: Face, s: number, y: number): RoofPart[] => nearOnly([
  { type: 'crystal', colour: STONE, corners: [-0.11, 0.11].flatMap((d) => [F.at3(s + d, -0.03, y), F.at3(s + d, 0.36, y), F.at3(s + d, 0.34, y - 0.2), F.at3(s + d, 0.12, y - 0.36), F.at3(s + d, -0.03, y - 0.4)]) },
  { type: 'crystal', colour: WORN, corners: [-0.09, 0.09].flatMap((d) => [F.at3(s + d, -0.03, y - 0.36), F.at3(s + d, 0.13, y - 0.38), F.at3(s + d, 0.15, y - 0.55), F.at3(s + d, 0.05, y - 0.72), F.at3(s + d, -0.03, y - 0.72)]) },
]);
const balconette = (F: Face, s: number): RoofPart[] => {
  const x = 0.96, y = 5.1, h = 0.66, d = 0.32;
  return [
    ...console(F, s - 0.86, 4.78), ...console(F, s + 0.86, 4.78), F.solid([[s - 1.02, 4.78], [s + 1.02, 4.78], [s + 1.18, 5], [s - 1.18, 5]], -0.05, 0.42, STONE), bar(F, s - 1.24, s + 1.24, 5, 5.08, 0.5, COPPER),
    bar(F, s - x, s + x, y - 0.03, y + h, d - 0.08, WORN), bar(F, s - x - 0.05, s + x + 0.05, y + h - 0.02, y + h + 0.08, d + 0.03, STONE),
    ...nearOnly([
      ...[-1, 0, 1].flatMap((k) => { const u = s + k * (x - 0.15); return [bar(F, u - 0.15, u + 0.15, y, y + h, d, STONE), F.solid(disc(u, y + 0.44, 0.14), d - 0.04, d + 0.07, PALE), F.solid([[u - 0.12, y + 0.36], [u + 0.12, y + 0.36], [u, y + 0.06]], d - 0.04, d + 0.05, PALE)]; }),
      ...[-1, 1].flatMap((k) => range(5).map((i) => { const u = (i + 0.5) / 5; return F.solid(disc(s + k * (0.15 + 0.52 * u), y + 0.5 - 0.16 * Math.sin(Math.PI * u), 0.075, 6), d - 0.1, d + 0.03, PALE); })),
    ]),
  ];
};
const baluster = (F: Face, s: number, t: number, y0: number, y1: number, r = 0.07): RoofPart[] => {
  const c = F.at3(s, t, 0), h = y1 - y0, ring = (g: number) => circle([c[0], c[2]], g, 6);
  return [loft(ring(r * 0.6), y0, ring(r), y0 + 0.32 * h, PALE), loft(ring(r), y0 + 0.32 * h, ring(r * 0.5), y0 + 0.85 * h, PALE), loft(ring(r * 0.5), y0 + 0.85 * h, ring(r * 0.75), y1, PALE)];
};
const pediment = (F: Face, s: number): RoofPart[] => {
  const foot = 8.55, k = 6, arc = (g: number, d: number): Pt[] => range(k + 1).map((i) => { const u = i / k; return [s + d * (1.98 - 1.26 * u), foot + 0.02 + g + 0.84 * Math.sin((Math.PI / 2) * Math.min(1, u * 1.02))]; });
  return [
    ...[-1, 1].flatMap((d): RoofPart[] => {
      const lo = arc(0, d), hi = arc(0.12, d);
      return [
        F.solid([...lo, [s + d * 0.72, foot], [s + d * 1.98, foot]], -0.35, 0.2, STONE), ...range(k).map((i) => F.solid([lo[i]!, lo[i + 1]!, hi[i + 1]!, hi[i]!], -0.4, 0.5, COPPER)),
        ...nearOnly([...range(k).map((i) => F.solid([[lo[i]![0], lo[i]![1] - 0.14], [lo[i + 1]![0], lo[i + 1]![1] - 0.14], lo[i + 1]!, lo[i]!], 0.1, 0.42, STONE)), F.solid(disc(s + d * 0.76, foot + 0.76, 0.16), 0.1, 0.47, PALE), F.solid(disc(s + d * 0.76, foot + 0.76, 0.07), 0.47, 0.5, WORN), F.solid(disc(s + d * 1.05, foot + 0.32, 0.15, 6), 0.18, 0.27, PALE)]),
        bar(F, s + d * 0.58 - 0.12, s + d * 0.58 + 0.12, foot, foot + 0.78, 0.36, STONE, 0.02), ...nearOnly([loft(circle(flat(F, s + d * 0.8, 0.1), 0.1, 8), foot + 0.94, circle(flat(F, s + d * 0.8, 0.1), 0.15, 8), foot + 1.06, PALE), loft(circle(flat(F, s + d * 0.8, 0.1), 0.15, 8), foot + 1.06, circle(flat(F, s + d * 0.8, 0.1), 0.05, 8), foot + 1.22, PALE)]),
      ];
    }),
    bar(F, s - 0.72, s + 0.72, foot + 0.72, foot + 0.84, 0.38, STONE, 0.02), bar(F, s - 0.6, s + 0.6, foot, foot + 0.08, 0.34, STONE, 0.02), ...nearOnly(range(6).flatMap((i) => baluster(F, s - 0.38 + i * 0.152, 0.2, foot + 0.08, foot + 0.72, 0.055))),
  ];
};
const flat = (F: Face, s: number, t: number): [number, number] => { const p = F.at3(s, t, 0); return [p[0], p[2]]; };

const BAY_W = 1.7, BAY_OUT = 0.31;
const streetBay = (W: Face, s: number): RoofPart[] => {
  const F = forward(W, BAY_OUT);
  SASHES.add(F, s, GROUND); SASHES.add(F, s, FIRST, { bare: true });
  return [
    brick([[s - BAY_W, 0], [s - BAY_W, BAY_OUT], [s + BAY_W, BAY_OUT], [s + BAY_W, 0]], W, 0, 8.45, 0.2, false), ...bands(F, s - BAY_W, s - 1.02, true, false), ...bands(F, s + 1.02, s + BAY_W, false, true), ...nearOnly([bar(F, s - 1.02, s + 1.02, 0, 0.29, 0.05, WORN), bar(F, s - 1.02, s + 1.02, 1.94, 2.09, 0.022, SOOT)]),
    ...cornice(F, s - BAY_W, s + BAY_W, true, true), ...balconette(F, s), ...pediment(F, s), ...nearOnly([-1, 1].flatMap((k) => [bar(F, s + k * 0.86 - 0.13, s + k * 0.86 + 0.13, 2.09, 4.08, 0.055, ARCH)])), ...archedDormer(F, s),
  ];
};
const DOORS: StripWindow[] = [], DOOR_LINES: Quad[] = [];
const door = (F: Face, s: number, y: number, w: number, leaf: number, head: number, o: { leaves?: number; panes?: boolean; frame?: string } = {}): RoofPart[] => {
  const { leaves = 1, panes = true, frame = SASH } = o, g = 0.11, x = w / 2, lw = (w - 2 * g) / leaves;
  if (head - leaf > 0.25) DOORS.push({ left: F.at(s - x + 0.02, 0.05), right: F.at(s + x - 0.02, 0.05), y: leaf, height: head - leaf, lights: [1, 1, 1] });
  return [
    bar(F, s - x, s + x, y, head, 0.05, frame),
    ...range(leaves).flatMap((i): RoofPart[] => {
      const c = s - x + g + (i + 0.5) * lw, foot = y + (panes ? 0.62 : 1.3);
      DOORS.push({ left: F.at(c - lw / 2 + 0.1, 0.09), right: F.at(c + lw / 2 - 0.1, 0.09), y: foot, height: leaf - 0.14 - foot });
      if (panes) DOOR_LINES.push(quad(F, c - lw / 2 + 0.17, c + lw / 2 - 0.17, foot + 0.07, leaf - 0.21, 0.12));
      return [bar(F, c - lw / 2 + 0.01, c + lw / 2 - 0.01, y + 0.02, leaf - 0.02, 0.09, DOOR), ...nearOnly([bar(F, c - lw / 2 + 0.12, c + lw / 2 - 0.12, y + 0.16, foot - 0.1, 0.11, '#2e3238'), bar(F, c + (i ? -1 : 1) * (lw / 2 - 0.08) - 0.025, c + (i ? -1 : 1) * (lw / 2 - 0.08) + 0.025, y + 0.95, y + 1.15, 0.16, '#a08a58')])];
    }),
    ...nearOnly([bar(F, s - x - 0.05, s + x + 0.05, y - 0.08, y + 0.01, 0.14, STONE)]),
  ];
};
const fireStair = (F: Face, s: number, end: number, y = 1.95): RoofPart[] => {
  const n = 9, dir = Math.sign(end - s), from = s + dir * 0.72, run = (end - from) / n, t0 = 0.12, t1 = 1.05;
  const post = (u: number, t: number, h: number): RoofPart => F.solid(box(u, 0.07, 0, h), t - 0.035, t + 0.035, IRON);
  const string = (t: number): RoofPart => ({ type: 'crystal', colour: IRON, corners: [[from, y - 0.22], [from, y], [end, 0], [end + dir * 0.2, 0]].flatMap(([u, v]) => [F.at3(u!, t - 0.02, v!), F.at3(u!, t + 0.02, v!)]) });
  return [
    F.solid(box(s, 1.44, y - 0.07, y), 0.03, t1, IRON), ...range(n - 1).map((i) => { const u = from + run * (i + 0.5), v = y - ((i + 1) * y) / n; return F.solid(box(u, Math.abs(run) + 0.04, v - 0.04, v), t0, t1 - 0.05, IRON); }), string(t0), string(t1),
    post(s - 0.68, t1 - 0.04, y), post(s + 0.68, t1 - 0.04, y), ...railing(F, [[from, t1, y], [s - dir * 0.7, t1, y], [s - dir * 0.7, 0.05, y]], 1.02), ...railing(F, [[end, t1, 0], [from, t1, y]], 0.98, { pitch: 0.4 }),
  ];
};
const lowDoor = (F: Face, s: number): RoofPart[] => [...door(F, s, 0.03, 1.02, 1.86, 1.9, { panes: false }), ...nearOnly([bar(F, s - 0.17, s + 0.17, 2.12, 2.3, 0.22, '#c9c6bb')])];

const { nw, sw, ne, se } = BLOCK, LINK_N = nw.b1, LINK_S = sw.b0;
const westFront = ({ F, s }: Side, first: number, door10?: boolean): RoofPart[] => {
  const cols = range(10).map((i) => s(first + 3.27 * i)), bays = [cols[2]!, cols[7]!], plain = cols.filter((c) => !bays.includes(c)), L = F.length;
  const cuts = [0, bays[0]! - BAY_W, bays[0]! + BAY_W, bays[1]! - BAY_W, bays[1]! + BAY_W, L];
  sashes(F, plain, GROUND); sashes(F, plain, FIRST); sashes(F, plain, CELLAR);
  bays.forEach((c, i) => { if (!(door10 && i === 1)) SASHES.add(forward(F, BAY_OUT), c, CELLAR); });
  return [
    ...range(3).flatMap((i) => [...bands(F, cuts[2 * i]!, cuts[2 * i + 1]!), ...cornice(F, cuts[2 * i]!, cuts[2 * i + 1]!)]), ...bays.flatMap((c) => streetBay(F, c)), ...plain.flatMap((c) => dormer(F, c)),
    ...(door10 ? lowDoor(forward(F, BAY_OUT), bays[1]!) : []), ...pipe(F, bays[0]! + BAY_W + 0.25), ...pipe(F, bays[1]! - BAY_W - 0.25),
  ];
};
const eastFront = ({ F, s }: Side, mid: number): RoofPart[] => {
  const cols = range(8).map((i) => s(mid + 3.22 * (i - 3.5))), L = F.length;
  sashes(F, cols, CELLAR); sashes(F, cols, GROUND);
  cols.forEach((c, i) => SASHES.add(F, c, FIRST, { bare: i === 1 || i === 6 }));
  return [...bands(F, 0, L), ...cornice(F, 0, L), ...cols.flatMap((c) => dormer(F, c)), ...[cols[1]!, cols[6]!].flatMap((c) => balconette(F, c)), ...pipe(F, (cols[2]! + cols[3]!) / 2), ...pipe(F, (cols[4]! + cols[5]!) / 2)];
};
const COLS = [-4.72, -2.42, 0, 2.42, 4.72];
const gableEnd = (F: Face, middle: 'door' | 'octagon' | 'stairs' | 'windows', cellar: readonly number[]): RoofPart[] => {
  const c = F.length / 2, at = (list: readonly number[]): number[] => list.map((i) => c + COLS[i]!), sides = at([0, 1, 3, 4]);
  sashes(F, sides, GROUND); sashes(F, middle === 'stairs' ? sides : at([0, 1, 3, 4]), FIRST); sashes(F, at(cellar), CELLAR);
  if (middle === 'windows') SASHES.add(F, c, GROUND);
  if (middle !== 'stairs') SASHES.add(F, c, FIRST, { bare: middle === 'door' });
  const cut = middle === 'door' ? 1.1 : middle === 'stairs' ? 1.12 : 0, foot = middle === 'stairs' ? 0.75 : 0;
  return [
    ...gable(F), ...(cut ? [bar(F, -0.06, c - cut, 4.8, 5.07, 0.06, STONE), bar(F, c + cut, F.length + 0.06, 4.8, 5.07, 0.06, STONE)] : [bar(F, -0.06, F.length + 0.06, 4.8, 5.07, 0.06, STONE)]),
    ...(foot ? [bar(F, -0.05, c - foot, 0, 0.29, 0.05, WORN), bar(F, c + foot, F.length + 0.05, 0, 0.29, 0.05, WORN)] : [bar(F, -0.05, F.length + 0.05, 0, 0.29, 0.05, WORN)]), ...nearOnly(foot ? [bar(F, 0, c - 1, 1.94, 2.09, 0.022, SOOT), bar(F, c + 1, F.length, 1.94, 2.09, 0.022, SOOT)] : [bar(F, 0, F.length, 1.94, 2.09, 0.022, SOOT)]),
    ...(middle === 'door' ? [
      ...nearOnly([bar(F, c - 0.98, c + 0.98, 2, 4.78, 0.01, ARCH), bar(F, c - 0.8, c + 0.8, 5.84, 8.1, 0.01, ARCH), bar(F, c - 0.98, c + 0.98, 8.1, 8.24, 0.2, STONE), bar(F, c - 1.02, c + 1.02, 8.24, 8.3, 0.24, COPPER), bar(F, c - 0.14, c + 0.14, 4.46, 4.66, 0.24, '#d9d8d2')]),
      ...balconette(F, c), ...door(forward(F, 0.03), c, 1.98, 1.16, 3.86, 4.36), ...fireStair(F, c, c - 3.35),
    ] : middle === 'octagon' ? octagon(F, c, 3.42) : middle === 'stairs' ? stairWindow(F, c) : []),
  ];
};
const octagon = (F: Face, s: number, y: number): RoofPart[] => {
  const ring = (r: number): Pt[] => range(8).map((i) => { const q = Math.PI / 8 + (Math.PI * i) / 4; return [s + r * Math.cos(q), y + r * Math.sin(q)]; });
  return [
    { ...F.solid(ring(0.5), -0.05, 0.03, SASH), glass: GLASS, bands: [{ from: F.at3(s, 0.03, y - 0.5), to: F.at3(s, 0.03, y + 0.5), width: 1 }] },
    ...range(8).map((i) => { const o = ring(0.66), n = ring(0.46); return F.solid([n[i]!, n[(i + 1) % 8]!, o[(i + 1) % 8]!, o[i]!], -0.05, 0.13, STONE); }),
    ...nearOnly([...[-0.16, 0.16].flatMap((d) => [F.solid(box(s + d, 0.03, y - 0.46, y + 0.46), 0.06, 0.1, SASH), F.solid(box(s, 0.92, y + d - 0.015, y + d + 0.015), 0.06, 0.1, SASH)]), ...range(8).map((i) => { const o = ring(0.86), n = ring(0.66); return F.solid([n[i]!, n[(i + 1) % 8]!, o[(i + 1) % 8]!, o[i]!], -0.05, 0.02, ARCH); })]),
  ];
};
const stairWindow = (F: Face, s: number): RoofPart[] => {
  const y = 3.3, w = 1.3, h = 3.1, spring = y + h - w / 2, ledge = 3.02;
  return [
    { ...F.solid(archOutline(s, y, w, spring, w / 2, 8), -0.05, 0.05, SASH), glass: GLASS, bands: [{ from: F.at3(s, 0.05, y + 0.08), to: F.at3(s, 0.05, y + h), width: w - 0.18 }] },
    ...ringStones(F, s, w - 0.02, spring, STONE, { deep: 0.34, out: 0.13, k: 8 }), ...[-1, 1].map((k) => bar(F, s + k * (w / 2 + 0.16) - 0.17, s + k * (w / 2 + 0.16) + 0.17, y, spring, 0.13, STONE)),
    ...nearOnly([
      ...ringStones(F, s, w + 0.66, spring, ARCH, { deep: 0.22, out: 0.03, k: 10 }), ...ringStones(F, s, w - 0.16, spring, SASH, { deep: 0.08, out: 0.14, k: 8, t0: 0.05 }), ...ringStones(F, s, 0.6, spring, SASH, { deep: 0.035, out: 0.13, k: 6, t0: 0.05 }),
      ...[-1, 1].map((k) => bar(F, s + k * (w / 2 - 0.05) - 0.05, s + k * (w / 2 - 0.05) + 0.05, y, spring, 0.14, SASH, 0.05)), ...[-0.31, 0, 0.31].map((d) => bar(F, s + d - 0.015, s + d + 0.015, y, spring + (d ? 0.02 : 0.6), 0.13, SASH, 0.05)), ...range(5).map((i) => bar(F, s - w / 2, s + w / 2, y + 0.08 + i * 0.47, y + 0.11 + i * 0.47, 0.13, SASH, 0.05)),
    ]),
    F.solid([[s - 0.98, ledge - 0.18], [s + 0.98, ledge - 0.18], [s + 1.14, ledge], [s - 1.14, ledge]], -0.05, 0.5, STONE), bar(F, s - 1.2, s + 1.2, ledge, ledge + 0.06, 0.58, COPPER), ...railing(F, [[s - 1.08, 0.04, ledge + 0.06], [s - 1.08, 0.5, ledge + 0.06], [s + 1.08, 0.5, ledge + 0.06], [s + 1.08, 0.04, ledge + 0.06]], 0.86, { foot: 0.06, pitch: 0.11 }),
    ...nearOnly([-1, 1].flatMap((k) => [...hoop(F, s + k * 0.45, ledge + 0.48, 0.2, 0.5), ...hoop(F, s + k * 0.45, ledge + 0.48, 0.11, 0.5)])),
    ...[-1, 1].map((k) => bar(F, s + k * 0.68 - 0.1, s + k * 0.68 + 0.1, 0.14, 2.72, 0.12, SASH)), bar(F, s - 0.78, s + 0.78, 2.6, 2.76, 0.14, SASH), ...door(F, s, 0.16, 1.2, 2.22, 2.6, { leaves: 1, panes: false }), bar(F, s - 0.75, s + 0.75, 0, 0.14, 0.42, STEP), ...lantern(F, s + 0.92, 2.5),
  ];
};
const lantern = (F: Face, s: number, y: number): RoofPart[] => nearOnly([
  bar(F, s - 0.02, s + 0.02, y + 0.3, y + 0.34, 0.38, IRON), F.solid([[s - 0.07, y - 0.2], [s + 0.07, y - 0.2], [s + 0.12, y + 0.12], [s - 0.12, y + 0.12]], 0.2, 0.42, '#b9b08f'), F.solid([[s - 0.15, y + 0.12], [s + 0.15, y + 0.12], [s + 0.03, y + 0.32], [s - 0.03, y + 0.32]], 0.17, 0.45, IRON), bar(F, s - 0.09, s + 0.09, y - 0.24, y - 0.19, 0.4, IRON, 0.22),
]);

const link = (S: Side, back: boolean): RoofPart[] => {
  const F = forward(S.F, 0.045), s = S.s, c = s(LINK.mid), L = F.length, { half, floor, spring } = LINK, n = 6, rise = floor / n;
  SASHES.add(F, c, FIRST, { bare: true });
  return [
    bar(F, 0, c - 1.05, 4.8, 5.07, 0.06, STONE), bar(F, c + 1.05, L, 4.8, 5.07, 0.06, STONE), bar(F, 0, c - 1.45, 0, 0.29, 0.05, WORN), bar(F, c + 1.45, L, 0, 0.29, 0.05, WORN), ...cornice(F, 0, L), ...dormer(F, c, { crest: !back }),
    ...ringStones(F, c, 2 * half, spring, ARCH, { deep: 0.4, out: 0.03, k: 10, t0: -0.5 }), F.solid([[c - 0.15, 3.98], [c + 0.15, 3.98], [c + 0.22, 4.68], [c - 0.22, 4.68]], -0.4, 0.2, STONE), ...[-1, 1].map((k) => bar(F, c + k * (half + 0.22) - 0.24, c + k * (half + 0.22) + 0.24, spring - 0.16, spring, 0.07, STONE, -0.4)),
    ...nearOnly([...ringStones(F, c, 2 * half + 0.4, spring, JOINT, { deep: 0.02, out: 0.035, k: 14 }), F.solid(disc(c, 4.42, 0.17), 0.18, 0.27, PALE)]),
    ...[-1, 1].flatMap((k) => [bar(F, c + k * 0.86 - 0.14, c + k * 0.86 + 0.14, 4.6, 4.86, 0.34, STONE), bar(F, c + k * 0.9 - 0.17, c + k * 0.9 + 0.17, 5.05, 5.76, 0.42, STONE, 0.1)]), bar(F, c - 1.16, c + 1.16, 4.84, 5.07, 0.48, STONE), bar(F, c - 1.1, c + 1.1, 5.74, 5.86, 0.45, STONE, 0.12), ...nearOnly(range(7).flatMap((i) => baluster(F, c - 0.57 + i * 0.19, 0.28, 5.07, 5.74, 0.07))),
    ...range(n - 1).map((i) => F.slab(c - 1.4, c + 1.4, i * 0.3 - 0.15, (i + 1) * 0.3, 0, rise * (n - 1 - i), i % 2 ? STEP : '#aca8a0')),
    ...[-1, 1].flatMap((k) => railing(F, [[c + k * 1.34, 0.06, floor], [c + k * 1.34, 1.5, 0.18], [c + k * 1.34, 1.72, 0.05]], 0.95, { pitch: 0.14 })),
    ...frontispiece(F, c), ...pipe(F, 0.28), ...(back ? [] : nearOnly([...number(F, c - 1.75, 2.75)])),
  ];
};
const number = (F: Face, s: number, y: number, h = 0.24, colour = IRON): RoofPart[] => {
  const w = h * 0.55, b = h * 0.17, m = y + h / 2, v = (u: number, y0: number, y1: number): RoofPart => bar(F, u, u + b, y0, y1, 0.07, colour), l = (u: number, at: number): RoofPart => bar(F, u, u + w, at, at + b, 0.07, colour), t = s + w + h * 0.25;
  return [v(s, y, y + h), v(s + w - b, y, y + h), l(s, y), l(s, m - b / 2), l(s, y + h - b), l(t, y), l(t, m - b / 2), l(t, y + h - b), v(t, m, y + h), v(t + w - b, y, m)];
};
const frontispiece = (F: Face, c: number): RoofPart[] => {
  const t = -0.62, { half, floor, spring } = LINK, w = 2 * half, leaf = half - 0.14;
  return [
    { ...F.solid(archOutline(c, spring, w - 0.02, spring + 0.01, half - 0.03, 8), t - 0.08, t, SASH), glass: GLASS, bands: [{ from: F.at3(c, t, spring + 0.08), to: F.at3(c, t, 4), width: w - 0.3 }] },
    bar(F, c - half, c + half, spring - 0.12, spring + 0.06, t + 0.06, SASH, t - 0.12), ...[-1, 1].map((k) => bar(F, c + k * (half - 0.06) - 0.06, c + k * (half - 0.06) + 0.06, floor, spring, t + 0.06, SASH, t - 0.12)),
    ...nearOnly([...range(5).map((i) => { const q = (Math.PI * (i + 1)) / 6, u = Math.cos(q), v = Math.sin(q); return F.solid([[c + 0.2 * u - 0.015 * v, spring + 0.2 * v + 0.015 * u], [c + 0.82 * u - 0.015 * v, spring + 0.82 * v + 0.015 * u], [c + 0.82 * u + 0.015 * v, spring + 0.82 * v - 0.015 * u], [c + 0.2 * u + 0.015 * v, spring + 0.2 * v - 0.015 * u]], t + 0.05, t + 0.09, SASH); }), ...ringStones(F, c, 0.4, spring + 0.02, SASH, { deep: 0.04, out: t + 0.09, t0: t + 0.05 }), ...ringStones(F, c, 1.1, spring + 0.02, SASH, { deep: 0.03, out: t + 0.09, t0: t + 0.05 })]),
    ...[-1, 1].flatMap((k): RoofPart[] => {
      const u = c + k * (half - 0.07), y1 = spring - 0.14, panel = (y0: number, y: number, r0: number, r1: number, colour: string, d: number): RoofPart => bar(F, u - d, u + d, y0, y, t - 0.12 - r0, colour, t - 0.12 - r1);
      return [panel(floor + 0.02, y1, 0, leaf, DOOR, 0.03), ...nearOnly(range(3).flatMap((i) => [0, 1].map((j) => panel(floor + 0.75 + i * 0.4, floor + 1.09 + i * 0.4, 0.12 + j * 0.32, 0.38 + j * 0.32, '#4a545c', 0.036))))];
    }),
  ];
};
const way = (): RoofPart[] => {
  const { a0, a1, mid, half, floor, crown } = LINK, plaster = '#a89f90';
  return [slab(a0 + 0.02, mid - half - 0.05, a1 - 0.02, mid + half + 0.05, 0, floor, STEP), ...[-1, 1].map((k) => slab(a0 + 0.9, mid + k * half - 0.05, a1 - 0.9, mid + k * half + 0.05, floor, crown, plaster)), slab(a0 + 0.8, mid - half, a1 - 0.8, mid + half, crown - 0.12, crown + 0.02, plaster), ...nearOnly([slab(-15.95, mid - 0.2, -15.55, mid + 0.2, crown - 0.3, crown - 0.1, '#d8cfae')])];
};

const RANGE_COLS = [-7.8, -4.62, -1.43, 1.78, 4.93, 8.07, 11.24, 14.33];
const doorcase = (F: Face, s: number): RoofPart[] => {
  const y = 0.5, head = 3.05, w = 1.5;
  SASHES.add(forward(F, 0.06), s, STAIR_ROW, { bare: true, flat: true });
  return [
    ...door(F, s, y, w - 0.14, 2.62, head, { leaves: 2, panes: false, frame: WORN }), ...[-1, 1].flatMap((k) => [bar(F, s + k * 0.94 - 0.19, s + k * 0.94 + 0.19, y - 0.1, 3.32, 0.24, STONE), ...nearOnly([bar(F, s + k * 0.94 - 0.24, s + k * 0.94 + 0.24, y - 0.1, y + 0.18, 0.29, WORN), bar(F, s + k * 0.94 - 0.24, s + k * 0.94 + 0.24, 3.02, 3.32, 0.3, PALE), F.solid(disc(s + k * 0.94, 3.14, 0.13, 6), 0.26, 0.34, STONE), bar(F, s + k * 0.94 - 0.11, s + k * 0.94 + 0.11, y + 0.3, 2.9, 0.265, WORN)])]),
    bar(F, s - 1.14, s + 1.14, 3.32, 3.72, 0.26, STONE), F.solid([[s - 1.16, 3.72], [s + 1.16, 3.72], [s + 1.36, 3.92], [s - 1.36, 3.92]], -0.05, 0.5, WORN), bar(F, s - 1.42, s + 1.42, 3.92, 4.04, 0.58, STONE),
    ...nearOnly([F.solid(box(s, 0.5, 3.36, 3.7), 0.24, 0.36, PALE), ...[-0.55, 0.55].map((d) => F.solid(disc(s + d, 3.53, 0.12, 6), 0.24, 0.32, PALE))]),
    ...[-1, 1].flatMap((k) => [bar(F, s + k * 0.63 - 0.13, s + k * 0.63 + 0.13, 4.04, 6.3, 0.14, STONE), F.solid(range(5).map((i): Pt => { const u = i / 4; return [s + k * (1.18 - 0.8 * u), 6.5 + 0.55 * Math.sin((Math.PI / 2) * u)]; }).concat([[s + k * 0.3, 6.48], [s + k * 1.18, 6.44]]), -0.05, 0.36, WORN), ...nearOnly([F.solid(disc(s + k * 0.92, 4.3, 0.22), -0.03, 0.13, STONE), F.solid(disc(s + k * 0.92, 4.3, 0.1), 0.13, 0.17, WORN), F.solid(disc(s + k * 0.38, 6.95, 0.14), 0, 0.4, STONE)])]),
    bar(F, s - 0.78, s + 0.78, 6.18, 6.34, 0.16, STONE), bar(F, s - 1.12, s + 1.12, 6.34, 6.48, 0.34, STONE), ...nearOnly([F.solid(disc(s, 6.72, 0.2), 0, 0.26, PALE), F.solid([[s - 0.1, 6.85], [s + 0.1, 6.85], [s + 0.16, 7.14], [s - 0.16, 7.14]], 0, 0.24, PALE)]),
    ...lantern(F, s + 1.3, 2.95),
  ];
};
const STAIR_ROW: Row = { sill: 4.12, h: 2.04, w: 1.02, panes: 5, low: 3, frame: 0.1 };
ROWS.push(STAIR_ROW);
const corner = (F: Face, s0: number, s1: number, deep: number): RoofPart[] => [
  F.slab(s0, s1, 0, deep, 0, 0.5, STEP), F.slab(s0, s1, deep - 0.15, deep + 0.34, 0, 0.34, '#aca8a0'), F.slab(s0, s1, deep + 0.2, deep + 0.68, 0, 0.17, STEP),
];
const cantedBay = (F: Face, s: number, glazed = 0): RoofPart[] => {
  const { foot, front, out, top } = BAY, pts: [number, number][] = [[s - foot, 0], [s - front, out], [s + front, out], [s + foot, 0]];
  const world = pts.map(([u, t]) => F.at3(u, t, 0)), inside = F.at3(s, -3, 0), faces = range(3).map((i): Face => faceOf(world[i]!, world[i + 1]!, inside));
  SASHES.add(faces[1]!, front, GROUND, { w: 1.3 }); SASHES.add(faces[1]!, front, CELLAR, { w: 1.2 });
  faces.forEach((C, i) => { if (i === 1) return; const m = C.length / 2, side = i === 0 ? -1 : 1; if (side === glazed) return; SASHES.add(C, m, GROUND, { w: 0.96 }); SASHES.add(C, m, CELLAR, { w: 0.9 }); });
  const grown = (d: number): [number, number][] => [[s - foot - d * 1.45, 0], [s - front - d * 0.42, out + d], [s + front + d * 0.42, out + d], [s + foot + d * 1.45, 0]];
  const plate = (d: number, y0: number, y1: number, colour: string): RoofPart => ({ type: 'crystal', colour, corners: grown(d).flatMap(([u, t]) => [F.at3(u, t - (t ? 0 : 0.05), y0), F.at3(u, t - (t ? 0 : 0.05), y1)]) });
  return [
    brick(pts, F, 0, top - 0.2, 0.25, false), plate(0.05, 0, 0.29, WORN), plate(0.08, top - 0.24, top - 0.08, STONE), plate(0.3, top - 0.08, top + 0.1, STONE), plate(0.36, top + 0.1, top + 0.22, COPPER), plate(0.12, top + 0.2, top + 0.27, GRAVEL),
    ...faces.map((C): RoofPart => ({ type: 'reliefPanels', from: C.at(0.06, 0.08), to: C.at(C.length - 0.06, 0.08), y: top - 0.2, width: 0.13, panels: [[[0.03, 0, 0.07, 0.09, 0.07]]], colour: PALE })), ...nearOnly(faces.map((C) => bar(C, 0, C.length, 1.94, 2.09, 0.022, SOOT))),
    ...(glazed ? door(faces[glazed < 0 ? 0 : 2]!, faces[0]!.length / 2, 1.9, 1.02, 3.86, 4.3) : []),
  ];
};
const faceOf = (l: CrystalPoint, r: CrystalPoint, inside: CrystalPoint): Face => {
  const length = Math.hypot(r[0] - l[0], r[2] - l[2]), ux = (r[0] - l[0]) / length, uz = (r[2] - l[2]) / length;
  let nx = uz, nz = -ux; if ((l[0] - inside[0]) * nx + (l[2] - inside[2]) * nz < 0) { nx = -nx; nz = -nz; }
  const at3 = (s: number, t: number, y: number): CrystalPoint => [l[0] + ux * s + nx * t, y, l[2] + uz * s + nz * t], at = (s: number, t: number): [number, number] => { const p = at3(s, t, 0); return [p[0], p[2]]; };
  return { ...COURT_N.F, length, at, at3, solid: (pts, t0, t1, colour) => ({ type: 'crystal', colour, corners: [t0, t1].flatMap((t) => pts.map(([s, y]) => at3(s, t, y))) }) };
};
const { n: north, s: south } = RANGE, W = nw.a1, E = ne.a0;
const COURT_N = side([W, north.b1], [E, north.b1]), COURT_S = side([E, south.b0], [W, south.b0]);
const courtFront = ({ F, s }: Side, k: 1 | -1): RoofPart[] => {
  const cols = RANGE_COLS.map(s), L = F.length, [b1, b2] = BAY.at.map(s) as [number, number], d = cols[3]!, seven = cols.slice(0, 7);
  sashes(F, seven, FIRST); sashes(F, [cols[0]!, cols[4]!], GROUND); sashes(F, [cols[0]!, cols[4]!], CELLAR);
  const y = 1.9, n = 9, rise = y / n, deep = 0.86, run = 0.255, x = 1.12, inner = d - k * x, bayEnd = d - k * 1.74, lo = Math.min(inner, bayEnd), hi = Math.max(inner, bayEnd);
  const door14 = s(14.29), p0 = Math.min(s(12.95), s(E)), p1 = Math.max(s(12.95), s(E)), q0 = Math.min(s(W), s(-6.35)), q1 = Math.max(s(W), s(-6.35));
  const fence = (u0: number, u1: number): RoofPart[] => [F.slab(Math.min(u0, u1), Math.max(u0, u1), 2.28, 2.48, 0, 0.16, WORN), ...railing(F, [[u0, 2.38, 0.16], [u1, 2.38, 0.16]], 1.05)];
  return [
    ...bands(F, 0, L), ...cornice(F, 0, L), ...cols.flatMap((c) => dormer(F, c)), ...cantedBay(F, b1, k), ...cantedBay(F, b2), ...door(F, d, y, 1.12, 3.86, 4.36), ...doorcase(F, door14),
    F.slab(d - x, d + x, 0, deep, 0, y, STEP), ...range(n - 1).map((i) => F.slab(d - x, d + x, deep + i * run - 0.15, deep + (i + 1) * run, 0, y - (i + 1) * rise, i % 2 ? STEP : '#b0aca3')),
    F.slab(lo, hi, 0, deep + 0.35, y - 0.16, 0.16, STEP), F.slab(lo + 0.05, hi - 0.05, 0.02, deep + 0.22, 0, y - 0.16, BRICK), brick([[lo, 0], [lo, deep + 0.27], [hi, deep + 0.27], [hi, 0]], F, 0, y - 0.16, 0.15, false),
    ...[-1, 1].flatMap((e) => railing(F, [[d + e * (x - 0.05), deep, y], [d + e * (x - 0.05), deep + (n - 1) * run - 0.12, 0.2]], 0.95, { pitch: 0.28 })), ...railing(F, [[inner, deep + 0.3, y], [bayEnd - k * 0.3, deep + 0.3, y]], 0.95), ...railing(F, [[d + k * (x - 0.05), 0.05, y], [d + k * (x - 0.05), deep, y]], 0.95),
    ...fence(q1 === s(-6.35) ? q1 + 0.1 : q0 - 0.1, d - k * (x + 0.08)), ...fence(d + k * (x + 0.08), k > 0 ? p0 - 0.1 : p1 + 0.1), ...corner(F, p0 + (k > 0 ? 0 : 0.05), p1 - (k > 0 ? 0.05 : 0), 2.3), ...pipe(F, s(3.4)), ...pipe(F, s(-6.35)),
  ];
};

const court = (S: Side, windows: readonly number[], dormers: readonly number[], cellar: readonly number[] = windows): RoofPart[] => {
  sashes(S.F, windows.map(S.s), GROUND); sashes(S.F, windows.map(S.s), FIRST); sashes(S.F, cellar.map(S.s), CELLAR);
  return [...bands(S.F, 0, S.F.length), ...cornice(S.F, 0, S.F.length), ...dormers.flatMap((b) => dormer(S.F, S.s(b)))];
};
const walls = (): RoofPart[] => {
  const cnw = side([W, nw.b1], [W, north.b1]), csw = side([W, south.b0], [W, sw.b0]), cne = side([E, north.b1], [E, ne.b1]), cse = side([E, se.b0], [E, south.b0]);
  const street = side([E, north.b0], [W, north.b0]), yard = side([W, south.b1], [E, south.b1]), cols = RANGE_COLS.map(street.s);
  sashes(street.F, cols, FIRST); sashes(street.F, cols.filter((_, i) => i !== 3), GROUND); sashes(street.F, cols.slice(0, 7), CELLAR);
  const back = [-6.4, -4.1, -1.7, 1.2, 4.3, 7.5, 10.7, 13.9];
  sashes(yard.F, back.map(yard.s), FIRST); sashes(yard.F, back.slice(2).map(yard.s), GROUND); sashes(yard.F, back.slice(3).map(yard.s), CELLAR);
  const stub = (S: Side): RoofPart[] => [...bands(S.F, 0, S.F.length), ...cornice(S.F, 0, S.F.length)];
  return [
    ...westFront(side([nw.a0, nw.b0], [nw.a0, nw.b1]), -31.84), ...westFront(side([sw.a0, sw.b0], [sw.a0, sw.b1]), 7.73, true),
    ...eastFront(side([ne.a1, ne.b1], [ne.a1, ne.b0]), (ne.b0 + ne.b1) / 2), ...eastFront(side([se.a1, se.b1], [se.a1, se.b0]), (se.b0 + se.b1) / 2),
    ...gableEnd(side([nw.a1, nw.b0], [nw.a0, nw.b0]).F, 'door', [0, 2, 4]), ...gableEnd(side([ne.a1, ne.b0], [ne.a0, ne.b0]).F, 'octagon', [1, 2, 3]),
    ...gableEnd(side([sw.a0, sw.b1], [sw.a1, sw.b1]).F, 'windows', [0, 1, 3, 4]), ...gableEnd(side([se.a0, se.b1], [se.a1, se.b1]).F, 'windows', [0, 1, 3, 4]),
    ...gableEnd(side([ne.a0, ne.b1], [ne.a1, ne.b1]).F, 'stairs', [0, 4]), ...gableEnd(side([se.a1, se.b0], [se.a0, se.b0]).F, 'stairs', [0, 4]),
    ...[side([nw.a0, nw.b1], [nw.a1, nw.b1]).F, side([sw.a1, sw.b0], [sw.a0, sw.b0]).F].flatMap((F) => [...gable(F, { cartouche: false, windows: false }), ...bands(F, 0, 1.12, true, false), ...bands(F, F.length - 1.13, F.length, false, true)]),
    ...link(side([LINK.a0, LINK_N], [LINK.a0, LINK_S]), false), ...link(side([LINK.a1, LINK_S], [LINK.a1, LINK_N]), true), ...way(),
    ...bands(street.F, 0, street.F.length), ...cornice(street.F, 0, street.F.length), ...cols.flatMap((c) => dormer(street.F, c)), ...pipe(street.F, street.s(0.4)), ...door(street.F, cols[3]!, 1.98, 1.12, 3.86, 4.36), ...fireStair(street.F, cols[3]!, cols[3]! - 3.3), ...lowDoor(street.F, cols[7]!),
    ...stub(side([W, north.b0], [W, nw.b0])), ...stub(side([E, ne.b0], [E, north.b0])), ...stub(side([W, sw.b1], [W, south.b1])), ...stub(side([E, south.b1], [E, se.b1])),
    ...courtFront(COURT_N, 1), ...courtFront(COURT_S, -1),
    ...court(cnw, [-2.72, -5.61, -8.58, -11.63, -14.51], [-2.72, -5.61, -8.58, -11.63, -14.51, -17.3]), ...court(csw, [8.14, 11.05, 13.95, 16.8], [8.14, 11.05, 13.95, 16.8, 19.4]), ...doorcase(cnw.F, cnw.s(-17.4)), ...doorcase(csw.F, csw.s(19.3)), ...pipe(cnw.F, cnw.s(-10.1)), ...pipe(csw.F, csw.s(12.5)),
    ...corner(COURT_N.F, 0.05, 2.97, 3.05 - 0.68), ...corner(COURT_S.F, COURT_S.F.length - 2.97, COURT_S.F.length - 0.05, 3.05 - 0.68),
    ...court(cne, [-15.1, -12.1, -9.1], [-17.6, -14.6, -11.6, -8.6]), ...court(cse, [14, 17], [13.6, 16.5, 19.4]),
    ...bands(yard.F, 0, yard.F.length), ...cornice(yard.F, 0, yard.F.length), ...[-8.3, ...back].slice(1).flatMap((a) => dormer(yard.F, yard.s(a))), ...lowDoor(yard.F, yard.s(-4.1)), ...pipe(yard.F, yard.s(2.8)),
  ];
};

const stack = (a: number, b: number, da: number, db: number, top: number, y0 = DECK - 0.2): RoofPart[] => {
  const F = side([a - da, b + db], [a + da, b + db]).F, L = 2 * da, D = 2 * db;
  return [brick([[0, 0], [L, 0], [L, -D], [0, -D], [0, 0]], F, y0, top, 0.2, false), slab(a - da - 0.08, b - db - 0.08, a + da + 0.08, b + db + 0.08, top - 0.02, top + 0.13, COPPER)];
};
const skylight = (a: number, b: number, r = 0.78, y = DECK): RoofPart[] => [
  slab(a - r, b - r, a + r, b + r, y, y + 0.3, COPPER), { type: 'crystal', colour: '#5d8478', glass: '#8fa3a8', corners: [...[[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([i, j]) => at3(a + i! * (r - 0.05), b + j! * (r - 0.05), y + 0.3)), at3(a, b, y + 1)] },
  ...nearOnly([slab(a - 0.05, b - 0.05, a + 0.05, b + 0.05, y + 0.95, y + 1.1, COPPER)]),
];
const hatch = (a: number, b: number): RoofPart[] => [slab(a - 0.5, b - 0.7, a + 0.5, b + 0.7, DECK, DECK + 0.45, '#9fb0a6')];
const roofs = (): RoofPart[] => {
  const d = GABLE_D - 0.02, over = 1.7;
  return [
    ...Object.values(BLOCK).flatMap(({ a0, a1, b0, b1 }) => mansard('b', a0, a1, b0 + d, b1 - d, DECK)), ...Object.values(RANGE).flatMap(({ b0, b1 }) => mansard('a', b0, b1, W - over, E + over, DECK)), ...mansard('b', LINK.a0, LINK.a1, LINK_N - 0.05, LINK_S + 0.05, LINK_DECK),
    ...stack(-17.4, -20.3, 0.45, 0.65, 13.95), ...stack(0, -23.6, 0.55, 1.5, 14.35), ...stack(18.3, -28.1, 0.75, 0.5, 13.95), ...stack(-17.8, 25.7, 0.45, 0.65, 13.95),
    slab(-0.95, south.b0 + 1.9, -0.55, south.b1 - 1.9, DECK, DECK + 0.6, ARCH), slab(-1, south.b0 + 1.85, -0.5, south.b1 - 1.85, DECK + 0.6, DECK + 0.7, COPPER), ...stack(-0.75, 24.6, 0.5, 1.7, 14.2), ...stack(-0.75, 31, 0.5, 1.7, 14.2),
    slab(0.4, 27.35, 6.7, 29.15, DECK, DECK + 0.75, '#8f9a90'), { type: 'crystal', colour: COPPER, corners: [[0.25, 27.2, 0.75], [6.85, 27.2, 0.75], [6.85, 29.3, 0.75], [0.25, 29.3, 0.75], [0.25, 28.25, 1.3], [6.85, 28.25, 1.3]].map(([a, b, y]) => at3(a!, b!, DECK + y!)) },
    ...[[-15.6, -28.4], [-13.5, -10.5], [-15.9, -2.9], [22.7, -28], [19.1, -24.2], [-14, 24.3], [-12.5, 30.5]].flatMap(([a, b]) => skylight(a!, b!)), ...[-17.6, -15.9, -14].flatMap((a) => skylight(a, 2.7, 0.5, LINK_DECK)), ...[[-14.1, -24.6], [21.2, -23.1], [-14.4, 22.3]].flatMap(([a, b]) => hatch(a!, b!)),
    ...nearOnly([[-18.5, -12, 0.8], [-12.9, -6.2, 0.5], [21, -14, 0.7], [4.5, -27, 0.6], [23.4, 20, 0.7], [-19, 14, 0.8], [10.5, 26, 0.5], [20.2, 31, 0.6]].map(([a, b, h]) => loft(circle(ab(a!, b!), 0.08, 6), DECK, circle(ab(a!, b!), 0.08, 6), DECK + h!, PIPE))),
    slab(sw.a1 - 0.1, SHED.b0 - 0.12, SHED.a1 + 0.14, SHED.b1 + 0.12, SHED.top, SHED.top + 0.14, '#c9c6bd'),
  ];
};

const line = (p: AB, q: AB): Face => { const l = at3(p[0], p[1], 0), r = at3(q[0], q[1], 0), u = [q[0] - p[0], q[1] - p[1]], n = Math.hypot(u[0]!, u[1]!); return faceOf(l, r, at3((p[0] + q[0]) / 2 + (u[1]! / n) * 2, (p[1] + q[1]) / 2 - (u[0]! / n) * 2, 0)); };
const FENCE = 1.4;
const fence = (p: AB, q: AB): RoofPart[] => {
  const F = line(p, q), L = F.length, n = Math.max(1, Math.round(L / 2.4));
  return [
    ...railing(F, [[0, 0, 0], [L, 0, 0]], FENCE, { posts: false, pitch: 0.13 }), ...nearOnly([bar(F, 0, L, FENCE - 0.22, FENCE - 0.185, 0.02, IRON, -0.02), ...range(n + 1).flatMap((i) => { const s = (i * L) / n; return [-0.09, 0.09].filter((d) => s + d > -0.01 && s + d < L + 0.01).map((d) => bar(F, s + d - 0.02, s + d + 0.02, 0, FENCE + 0.28, 0.02, IRON, -0.02)); })]),
  ];
};
const overthrow = (F: Face, s: number, w: number, y: number, rise: number): RoofPart[] => range(8).map((i) => { const q0 = (Math.PI * i) / 8, q1 = q0 + Math.PI / 8, p = (g: number, q: number): Pt => [s - (w / 2 + g) * Math.cos(q), y + (rise + g) * Math.sin(q)]; return F.solid([p(0, q0), p(0, q1), p(0.045, q1), p(0.045, q0)], -0.02, 0.02, IRON); });
const rand = (i: number, n: number): number => { const v = Math.sin((i + 1) * 12.9898 + n * 78.233) * 43758.5453; return v - Math.floor(v); };
const hedge = (a0: number, b0: number, a1: number, b1: number, top: number): RoofPart[] => {
  const n = Math.round((b1 - b0) / 0.4), corners = (g: number, y: number): CrystalPoint[] => [at3(a0 + g, b0 + g, y), at3(a1 - g, b0 + g, y), at3(a1 - g, b1 - g, y), at3(a0 + g, b1 - g, y)];
  return [
    { type: 'crystal', colour: LEAF, corners: [...corners(0, 0), ...corners(0, top - 0.15), ...corners(0.08, top)] },
    ...nearOnly(range(n * 6).map((i): RoofPart => {
      const f = (k: number): number => rand(i, k), r = 0.13 + 0.12 * f(3), b = b0 + 0.05 + f(1) * (b1 - b0 - 0.1), up = i % 2 === 0, a = up ? a0 + f(2) * (a1 - a0) : i % 4 === 1 ? a0 : a1, y = up ? top : 0.15 + f(2) * (top - 0.25), c = ab(a, b);
      return { type: 'crystal', colour: [LEAF, LEAF2, LEAF3][i % 3]!, corners: [...circle(c, r, 5, 6 * f(4)).map(([x, z], j): CrystalPoint => [x, y - 0.06 + 0.12 * f(5 + j), z]), [c[0], y + 0.1 + 0.08 * f(11), c[1]], [c[0], y - 0.1, c[1]]] };
    })),
  ];
};
const YARD = { street: -24, north: -35.85, gate: 28.2 } as const;
const grounds = (): RoofPart[] => {
  const { street, north: n, gate } = YARD, G = line([gate, se.b0 - 0.05], [gate, ne.b1 + 0.05]), s = (b: number): number => se.b0 - 0.05 - b, m = s(2.3), half = 1.25;
  const sign = line([-24.55, -1.05], [-24.55, 0.3]);
  return [
    ...fence([nw.a0, nw.b0 + 0.05], [street, nw.b0 + 0.05]), ...fence([street, nw.b0 + 0.05], [street, 0.6]), ...fence([street, 0.6], [LINK.a0 - 1.15, 0.6]), ...fence([LINK.a0 - 1.15, 4.75], [street, 4.75]), ...fence([street, 4.75], [street, sw.b1]),
    hedge(street - 0.62, -6.5, street - 0.06, -1.2, 0.72), hedge(street - 0.62, 5.1, street - 0.06, 14.5, 0.72),
  ].flat().concat([
    slab(street - 0.75, LINK.mid - 1.5, LINK.a0 - 1.45, LINK.mid + 1.5, 0, 0.035, PAVING),
    bar(sign, 0, sign.length, 0.12, 1.75, 0.06, SIGN, -0.06), ...nearOnly([bar(sign, 0.1, 0.16, 0, 0.14, 0.03, IRON, -0.03), bar(sign, sign.length - 0.16, sign.length - 0.1, 0, 0.14, 0.03, IRON, -0.03), ...number(sign, 0.14, 1.36, 0.22, '#e6e8ea'), ...['WHITNEY', 'HALL'].flatMap((word, i) => lettering(sign, 0.14, 0.98 - i * 0.24, 0.15, word, '#e6e8ea', { bold: 0.2, t: 0.03, deep: 0.05 }))]),
    ...fence([ne.a1, n], [11.75, n]), ...fence([9.65, n], [nw.a0, n]), ...fence([ne.a1, ne.b0], [ne.a1, n]), ...fence([nw.a0, n], [nw.a0, nw.b0]), ...overthrow(line([11.75, n], [9.65, n]), 1.05, 2.1, FENCE, 0.95),
    ...BEDS.flatMap(([p, , q]) => [slab(p![0] - 0.06, p![1] - 0.06, q![0] + 0.06, q![1] + 0.06, 0, 0.13, SOIL), ...hedge(p![0] + 0.1, p![1] + 0.1, q![0] - 0.1, q![1] - 0.1, 0.8)]),
    ...railing(G, [[0, 0, 0], [m - half - 0.35, 0, 0]], 1.5), ...railing(G, [[m + half + 0.35, 0, 0], [G.length, 0, 0]], 1.5), ...[-1, 1].flatMap((k) => { const u = m + k * (half + 0.18); return [bar(G, u - 0.18, u - 0.14, 0, 3.1, 0.02, IRON, -0.02), bar(G, u + 0.14, u + 0.18, 0, 3.1, 0.02, IRON, -0.02), ...nearOnly(range(7).flatMap((i) => hoop(G, u, 0.35 + i * 0.42, 0.14))), ...railing(G, [[m + k * half, 0.05, 0], [m + k * (half + 0.12), 1.2, 0]], 1.25)]; }),
    bar(G, m - half - 0.36, m + half + 0.36, 2.95, 3, 0.02, IRON, -0.02), bar(G, m - half - 0.36, m + half + 0.36, 3.22, 3.27, 0.02, IRON, -0.02), ...nearOnly([...range(9).flatMap((i) => hoop(G, m - 1.36 + i * 0.34, 3.11, 0.11)), ...overthrow(G, m, 2.1, 3.27, 0.55), ...overthrow(G, m, 0.6, 3.75, 0.55), ...[-0.72, -0.35, 0.35, 0.72].flatMap((d) => hoop(G, m + d, 3.44, 0.17)), bar(G, m - 0.02, m + 0.02, 3.27, 4.5, 0.02, IRON, -0.02)]),
  ]);
};

const BUILT: RoofPart[] = [...walls(), ...roofs(), ...grounds()];
const WINDOWS: RoofPart[] = [
  ...SASHES.parts(), { type: 'stripWindows', windows: DOORS, bar: 0.07, deep: 0.045, out: 0.012, glass: GLASS, colour: DOOR },
  { type: 'scoreLines', faces: DOOR_LINES, dir: 'courses', pitch: 0.27, width: 0.026, out: 0.006, colour: DOOR }, { type: 'scoreLines', faces: DOOR_LINES, dir: 'ribs', pitch: 0.2, width: 0.026, out: 0.007, colour: DOOR },
];

export default {
  osm: 'w12874392',
  name: 'Whitney Hall',
  style: 'blank', wall: BRICK, roof: GRAVEL, trim: SASH, glass: GLASS, surface: 'brick', mortar: MORTAR,
  roofParts: [...BUILT, ...WINDOWS],
} satisfies BuildingProfile;
