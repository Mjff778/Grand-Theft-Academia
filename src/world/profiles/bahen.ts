import type { BuildingProfile, LocalXZ, RoofPart } from '../appearance/profile.ts';
import type { CrystalPoint } from '../appearance/parts/crystal.ts';
import { FACETS, FLOORS, FRONT, onCircle, OUTER, PIECES, PIER, QUARTER, rect, steps, TOWER, uv, type Piece, type UV } from './kit/bahen-plan.ts';
import { lettering, textWidth } from './kit/lettering.ts';
import { nearOnly } from './kit/near-only.ts';
import { circle, face, loft, type Face } from './kit/stonework.ts';


const BRICK = '#ddd5c4', MORTAR = '#a9a08e';
const CONCRETE = '#c0bbae';
const FRAME = '#c5cac7';
const GLASS = '#7a9a97';
const PALE = '#a9c0bc';
const CLEAR = '#9fbfba';
const BLUE = '#3450c8', GRANITE = '#3d3f42', SLOT = '#4b4d4c', LOUVRE = '#d4d5cf', BLACK = '#26282a', WHITE = '#e6e7e3';
const MEMBRANE = '#a9a9a3', STEEL = '#7d8587', PLANT = '#b4bbbd';

const [L1, L2, L3, L4, L5, L6, L7, L8, PENT] = FLOORS;
const plan = (u0: number, v0: number, u1: number, v1: number): LocalXZ[] => rect(u0, v0, u1, v1).map(([u, v]) => uv(u, v));
const box = (u0: number, v0: number, u1: number, v1: number, y0: number, y1: number, colour: string): RoofPart => ({ type: 'block', outline: plan(u0, v0, u1, v1), y: y0, height: y1 - y0, colour });
const p3 = (u: number, v: number, y: number): CrystalPoint => { const [x, z] = uv(u, v); return [x, y, z]; };
const S = (v: number): Face => face(uv(0, v), uv(100, v), uv(0, v - 10)), N = (v: number): Face => face(uv(0, v), uv(100, v), uv(0, v + 10));
const E = (u: number): Face => face(uv(u, 0), uv(u, 100), uv(u - 10, 0)), W = (u: number): Face => face(uv(u, 0), uv(u, 100), uv(u + 10, 0));
const between = (a: UV, b: UV, inside: UV): Face => face(uv(...a), uv(...b), uv(...inside));
const range = (n: number): number[] => Array.from({ length: n }, (_, i) => i);
const bar = (F: Face, s0: number, s1: number, y0: number, y1: number, out: number, colour: string, t0 = -0.12): RoofPart & { type: 'crystal' } => F.solid([[s0, y0], [s1, y0], [s1, y1], [s0, y1]], t0, out, colour);
type Pane = readonly [s0: number, s1: number, y0: number, y1: number];
const sheet = (F: Face, s0: number, s1: number, y0: number, y1: number, panes: readonly Pane[], o: { out?: number; frame?: string; glass?: string } = {}): RoofPart => {
  const { out = 0.1, frame = FRAME, glass = GLASS } = o;
  return { ...bar(F, s0, s1, y0, y1, out, frame), glass, bands: panes.map(([a, b, c, d]) => ({ from: F.at3((a + b) / 2, out, c), to: F.at3((a + b) / 2, out, d), width: b - a })) };
};
const lights = (s0: number, s1: number, y0: number, y1: number, cols: number, rows: number, gap = 0.08): Pane[] => range(cols * rows).map((i): Pane => {
  const w = (s1 - s0) / cols, h = (y1 - y0) / rows, a = s0 + (i % cols) * w, b = y0 + Math.floor(i / cols) * h;
  return [a + gap / 2, a + w - gap / 2, b + gap / 2, b + h - gap / 2];
});
const glazed = (F: Face, s0: number, s1: number, y0: number, y1: number, cols: number, rows: number, o: { out?: number; frame?: string; glass?: string; gap?: number } = {}): RoofPart =>
  sheet(F, s0, s1, y0, y1, lights(s0, s1, y0, y1, cols, rows, o.gap), o);
const punched = (F: Face, s: number, y: number, w: number, h: number, cols = 1): RoofPart => sheet(F, s - w / 2, s + w / 2, y, y + h, lights(s - w / 2 + 0.05, s + w / 2 - 0.05, y + 0.05, y + h - 0.05, cols, 1), { out: 0.07, frame: SLOT });
const post = (u: number, v: number, r: number, y0: number, y1: number, colour: string, n = 12): RoofPart => { const c = circle(uv(u, v), r, n); return loft(c, y0, c, y1, colour); };

const offices = (F: Face, edges: readonly number[], floors: readonly number[], o: { skip?: (bay: number, floor: number) => boolean; right?: boolean; corner?: number; blue?: boolean } = {}): RoofPart[] => {
  const { skip = () => false, right = true, corner = -1, blue = true } = o;
  const lo = Math.min(...edges), hi = Math.max(...edges), y0 = floors[0]!, y1 = floors[floors.length - 1]!;
  const cells = range(edges.length - 1).flatMap((b) => range(floors.length - 1).flatMap((f) => (skip(b, f) ? [] : [{ a: Math.min(edges[b]!, edges[b + 1]!) + 0.17, z: Math.max(edges[b]!, edges[b + 1]!) - 0.17, y: floors[f]! + 0.3, top: floors[f + 1]! - 0.06 }])));
  const broad = ({ a, z }: { a: number; z: number }): readonly [number, number] => (right ? [a, z - 0.78] : [a + 0.78, z]);
  return [
    sheet(F, lo, hi, y0, y1, cells.flatMap((c): Pane[] => {
      const [a, z] = broad(c), n: Pane = right ? [z + 0.08, c.z, c.y, c.top] : [c.a, a - 0.08, c.y, c.top];
      return [n, [a, z, c.y + 0.98, c.top]];
    }), { frame: CONCRETE }),
    ...nearOnly(cells.map((c) => { const [a, z] = broad(c); return bar(F, a, z, c.y, c.y + 0.9, 0.17, PALE, 0); })),
    ...(blue ? nearOnly(cells.map((c) => { const [a, z] = broad(c), m = a + (z - a) * 0.52; return bar(F, m - 0.27, m + 0.27, c.top - 0.86, c.top - 0.2, 0.19, BLUE, 0.05); })) : []),
    ...nearOnly([
      ...edges.flatMap((s, i) => (i === corner ? [] : [bar(F, s - 0.16, s + 0.16, y0, y1, 0.75, CONCRETE)])),
      ...floors.map((y) => bar(F, lo - 0.16, hi + 0.16, y - 0.06, y + 0.26, 0.82, CONCRETE)),
    ]),
  ];
};
const shades = (F: Face, s0: number, s1: number, n: number, floors: readonly number[], o: { deep?: number; blades?: number } = {}): RoofPart[] => {
  const { deep = 0.55, blades = 4 } = o, w = (s1 - s0) / n, y0 = floors[0]!, y1 = floors[floors.length - 1]!, storeys = range(floors.length - 1).map((i) => [floors[i]!, floors[i + 1]!] as const);
  return [
    sheet(F, s0, s1, y0, y1, storeys.flatMap(([a, b]) => range(n).flatMap((i): Pane[] => {
      const l = s0 + i * w + 0.16, r = l + w - 0.32, m = l + 0.62;
      return [[l, r, a + 1.86, b - 0.04], [l, m - 0.05, a + 1.02, a + 1.8], [m, r, a + 1.02, a + 1.8]];
    })), { frame: CONCRETE }),
    ...nearOnly(storeys.flatMap(([a, b]) => [bar(F, s0, s1, a + 0.26, a + 0.96, 0.14, PALE, 0), ...range(blades).map((k) => bar(F, s0, s1, b - 0.36 - k * ((b - a - 1.95) / blades), b - 0.29 - k * ((b - a - 1.95) / blades), deep - 0.08, LOUVRE, 0.1))])),
    ...nearOnly([
      ...range(n + 1).map((i) => bar(F, Math.max(s0, s0 + i * w - 0.14), Math.min(s1, s0 + i * w + 0.14), y0, y1, deep, CONCRETE)),
      ...floors.map((y, i) => bar(F, s0, s1, y - (i === floors.length - 1 ? 0.3 : 0.04), y + (i === floors.length - 1 ? 0.06 : 0.26), deep + 0.06, CONCRETE)),
    ]),
  ];
};
const louvres = (F: Face, s0: number, s1: number, y0: number, y1: number, gap = 0.3): RoofPart[] => [bar(F, s0, s1, y0, y1, 0.05, BLACK), ...nearOnly(range(Math.floor((y1 - y0) / gap)).map((i) => bar(F, s0, s1, y0 + i * gap + 0.08, y0 + i * gap + 0.22, 0.12, '#6b6c69')))];

const slabEast = (): RoofPart[] => {
  const F = E(40.3), G = S(7.1), top = [L4 + 0.3, L5 + 0.3, L6, L7, L8, PENT] as const, edges = [7.1, ...range(7).map((i) => 2.1 - i * 3.45)];
  return [
    ...offices(F, edges, top, { skip: (b, f) => b === 6 && f === 1, corner: 0, right: true }),
    bar(F, -18.4, -15.3, top[1] + 0.3, top[2] - 0.06, 0.12, '#3f4444'), post(40.75, -17.9, 0.2, top[1] + 0.26, top[2], CONCRETE, 8), ...nearOnly([0.55, 0.95, 1.35].map((h) => bar(F, -18.4, -15.3, top[1] + h, top[1] + h + 0.05, 0.7, STEEL, 0.62))),
    glazed(G, 38.75, 40.36, top[0], top[5], 1, 5, { gap: 0.32 }), ...nearOnly([...top.map((y) => bar(G, 38.6, 41.1, y - 0.06, y + 0.26, 0.5, CONCRETE)), bar(G, 38.55, 38.83, top[0], top[5], 0.5, CONCRETE), box(40.7, 7.2, 40.85, 7.35, top[0], top[5], FRAME)]),
  ];
};
const slabSouth = (): RoofPart[] => {
  const F = S(7.1), over = [L4 + 0.2, L5, L6, L7, L8, PENT] as const;
  return [
    ...[L4, L5, L6, L7, L8].flatMap((y) => [punched(F, 35.1, y + 1.5, 1.05, 0.95), punched(F, 17.6, y + 1.5, 0.9, 0.7), punched(F, 15, y + 1.5, 0.9, 0.7), punched(F, 11.6, y + 1.5, 1.6, 0.6, 2)]),
    ...shades(F, 19.4, 31.7, 4, over, { blades: 3 }), ...louvres(F, 19.7, 31.4, PENT + 0.3, 37.1), bar(F, 19.4, 31.7, 37.1, 37.3, 0.2, CONCRETE), post(...[25.6, 7.3] as const, 0.32, PENT + 0.3, 37.1, CONCRETE, 10),
    bar(F, -43.6, -31.6, 34, 36.6, 0.1, '#ece7dc'), ...nearOnly(range(8).map((i) => bar(F, -43.4, -31.8, 34.2 + i * 0.3, 34.26 + i * 0.3, 0.14, '#c4beb1'))),
    punched(F, -40, 30.1, 2.6, 0.9), punched(F, -32.6, 29.4, 3, 1.9, 2), punched(F, -39.8, 26, 2.6, 0.9), punched(F, -34.6, 26, 0.9, 0.9), punched(F, -31.6, 26, 3.4, 0.9, 2),
  ];
};
const slabNorth = (): RoofPart[] => {
  const F = N(-18.6), G = N(-15.2), left = [-45.4, -36.4, -27.2, -18.2, -9.1, 0, 9], floors = [L2, L3, L4, L5, L6, L7, L8];
  return [
    ...left.flatMap((a, i) => {
      const b = i + 1 < left.length ? left[i + 1]! : 15.3, wide = b - a;
      if (wide < 7) return floors.map((y) => punched(F, a + 2.4, y + 0.7, 2, 1.9, 2));
      return floors.flatMap((y): RoofPart[] => {
        const s0 = a + 1.75, s1 = b - 0.7, w = (s1 - s0 - 0.7) / 2;
        return [
          sheet(F, s0, s1, y + 2.88, y + 3.5, [[s0 + 0.04, s0 + 0.66, y + 2.93, y + 3.45], [s0 + 0.86, s0 + 0.66 + w, y + 2.93, y + 3.45], [s0 + 0.86 + w, s1 - 0.05, y + 2.93, y + 3.45]], { out: 0.06, frame: SLOT }),
          sheet(F, a + 0.8, a + 2.95, y + 0.62, y + 2.5, [[a + 0.86, a + 2.3, y + 0.68, y + 2.44], [a + 2.42, a + 2.89, y + 0.68, y + 2.44]], { out: 0.07, frame: SLOT }),
          ...nearOnly([bar(F, a + 0.85, a + 1.72, y + 2.72, y + 3.66, 0.62, CONCRETE), bar(F, s0 + 0.68, s0 + 0.84, y + 2.88, y + 3.5, 0.12, FRAME), bar(F, s0 + 0.68 + w, s0 + 0.84 + w, y + 2.88, y + 3.5, 0.12, FRAME)]),
        ];
      });
    }),
    bar(F, -45, 15.2, 33.1, 36.3, 0.06, SLOT), bar(F, -45.4, 17.2, 36.25, 36.45, 0.16, CONCRETE),
    glazed(G, -45.1, 15.2, 0.55, 4.3, 32, 2), bar(G, -45.3, 15.2, 0, 0.55, 0.2, CONCRETE), ...[-36.4, -27.2, -18.2, -9.1, 0, 9].map((u) => post(u, -17.5, 0.4, 0, 4.65, CONCRETE)),
    ...nearOnly([bar(N(-18.6), -45.4, 15.3, 4.6, 4.85, 0.05, CONCRETE)]),
  ];
};
const slabWest = (): RoofPart[] => {
  const F = W(-45.4);
  return [
    ...[L2, L3, L4, L5, L6, L7, L8].map((y) => punched(F, -5.2, y + 1.3, 1, 1)), ...nearOnly([bar(F, -9.6, -9.54, 4.6, 38.3, 0.02, '#8e8778')]),
    glazed(F, -15.1, -11.4, 0.55, 4.3, 2, 2), bar(F, -15.2, -11.3, 0, 0.55, 0.12, CONCRETE), bar(F, 0.4, 1.5, 0.05, 2.25, 0.08, '#8a8f8f'),
  ];
};
const screen = (): RoofPart[] => {
  const F = N(-20.2), B = N(-18.6), groove = (y: number): RoofPart[] => [punched(F, 30.4, y, 0.7, 0.75), punched(F, 26.7, y, 1.5, 0.75), ...nearOnly([bar(F, 25.9, 30.8, y + 0.75, y + 0.81, 0.03, '#8e8778')])];
  return [
    box(25.3, -20.2, 30.8, -19.3, 37.1, 38.7, BRICK), ...louvres(B, 25.5, 30.6, 33, 37.4), ...groove(27.4), ...groove(22.8),
    sheet(F, 21.7, 23.6, 20.5, 28.7, lights(21.8, 23.5, 20.6, 28.6, 1, 3), { out: 0.07, frame: SLOT }), glazed(B, 32.6, 33.3, 20.5, 38, 1, 5),
  ];
};

const tower = (): RoofPart[] => {
  const c: UV = [TOWER.u, TOWER.v], r = TOWER.r, g = steps(OUTER.pier, OUTER.front, FACETS.south), h = steps(OUTER.front, OUTER.spine, FACETS.north), q = steps(QUARTER.from, QUARTER.to, FACETS.quarter);
  const facet = (a: number, b: number): Face => between(onCircle(TOWER, r, a), onCircle(TOWER, r, b), c), width = (a: number, b: number): number => 2 * r * Math.sin(((b - a) * Math.PI) / 360);
  const ribbon = (a: number, b: number, y: number, end = 0): RoofPart[] => { const F = facet(a, b), w = width(a, b); return [glazed(F, 0, w - end, y, y + 1.5, 2, 1, { out: 0.06 }), ...nearOnly([bar(F, 0, w - end, y - 0.1, y, 0.12, CONCRETE), bar(F, 0, w - end, y + 1.48, y + 1.58, 0.1, SLOT)])]; };
  const groove = (a: number, b: number, y: number): RoofPart[] => { const F = facet(a, b); return [bar(F, 0, width(a, b), y, y + 0.09, 0.02, '#9b9382')]; };
  const wall = [L3, L4, L5, L6, L7, L8].map((y) => y + 1.9);
  const mid = between([-12.2, FRONT], [-12.2, 48.9], [-9, 45]), quarterFloors = [19.5, 23.7, 27.9, 32.1, 36.3];
  return [
    ...wall.flatMap((y, i) => range(FACETS.south).flatMap((k) => (i < 3 && k > 4 ? [] : ribbon(g[k]!, g[k + 1]!, y)))), ...wall.slice(3).flatMap((y) => ribbon(h[0]!, h[1]!, y)),
    ...nearOnly([33.3, 35.2].flatMap((y) => range(FACETS.south).flatMap((k) => groove(g[k]!, g[k + 1]!, y)))),
    ...wall.slice(0, 2).flatMap((y) => range(FACETS.quarter).flatMap((k) => ribbon(q[k]!, q[k + 1]!, y))),
    ...range(FACETS.quarter).flatMap((k): RoofPart[] => {
      const F = facet(q[k]!, q[k + 1]!), w = width(q[k]!, q[k + 1]!);
      return [
        bar(F, 0, w, 19.4, 36.1, 0.03, '#565b5a'), ...quarterFloors.map((y) => bar(F, -0.02, w + 0.02, y - 0.3, y + 0.2, 0.34, CONCRETE)),
        ...nearOnly([...(k % 2 === 0 ? [bar(F, -0.12, 0.12, 19.4, 36.3, 0.32, CONCRETE)] : []), ...(k === 3 ? [bar(F, w - 0.12, w + 0.02, 19.4, 36.3, 0.32, CONCRETE)] : [])]),
        ...nearOnly(quarterFloors.slice(0, 4).flatMap((y) => range(7).map((i) => bar(F, 0, w, y + 0.62 + i * 0.46, y + 0.7 + i * 0.46, 0.22, LOUVRE, 0.08)))),
      ];
    }),
    ...[[mid, 0, 6.3, 3], [between([-12.2, 48.9], [-9.8, 49.6], [-9, 45]), 0, 2.5, 2], [between([-7.5, 49.6], [-4.6, 48.6], [-6, 45]), 0, 3.07, 2], [between([-4.6, 48.6], [-2.6, 47.2], [-6, 45]), 0, 2.44, 2], [between([-2.6, 47.2], [-2.6, FRONT], [-6, 45]), 0, 4.6, 3]].map(([F, a, b, n]) =>
      sheet(F as Face, a as number, b as number, 0.05, 8.1, [...lights(a as number, b as number, 0.3, 2.9, n as number, 1, 0.14), ...lights(a as number, b as number, 3.1, 5.5, n as number, 1, 0.14), ...lights(a as number, b as number, 5.6, 8, n as number, 1, 0.14)], { out: 0.12 })),
    box(-12.2, FRONT, -9.8, 48.9, 7.7, 8.1, FRAME), post(-16.9, 45.7, 0.5, 0, 8.15, GRANITE, 14),
    ...nearOnly([bar(S(PIER.v), -9.1, -8.5, 1.5, 1.95, 0.05, '#6d5a45')]),
  ];
};
const strip = (): RoofPart[] => {
  const F = E(5.3), floors = [L4 + 1.2, L5, L6, L7, L8, PENT - 0.3];
  return [
    glazed(F, 22.8, 47.4, L2 + 0.4, L4 + 1, 12, 2), ...nearOnly(range(9).map((i) => bar(F, 22.9 + i * 3.06 - 0.14, 22.9 + i * 3.06 + 0.14, floors[0]!, floors[5]!, 0.42, CONCRETE))),
    sheet(F, 22.8, 47.5, floors[0]!, floors[5]!, range(8).flatMap((i) => range(5).flatMap((k): Pane[] => { const a = 23.1 + i * 3.06, y = floors[k]!, t = floors[k + 1]!; return [[a, a + 0.75, y + 0.3, t - 0.05], [a + 0.83, a + 2.7, y + 1.1, t - 0.05]]; })), { frame: CONCRETE }),
    ...nearOnly(floors.map((y) => bar(F, 22.7, 47.6, y - 0.08, y + 0.24, 0.5, CONCRETE))), ...nearOnly(floors.slice(0, 5).map((y) => bar(F, 22.9, 47.4, y + 0.26, y + 1.02, 0.15, PALE, 0))),
    ...nearOnly([bar(S(48), 1.9, 1.96, 4.6, 32.2, 0.02, '#8e8778')]), post(4.5, 47.2, 0.42, 0, 4.55, GRANITE), glazed(S(44.6), -1.1, 5.1, 0.3, 4.3, 4, 1),
    ...[L5, L6, L7, L8].map((y) => glazed(E(-1.3), 12.4, 21.6, y + 1.6, y + 2.8, 5, 1, { out: 0.07 })), ...[L4 + 1.4, L5 + 1.6, L6 + 1.6].map((y) => glazed(S(11.9), -0.9, 9.4, y, y + 1.15, 6, 1, { out: 0.07 })),
    ...nearOnly([box(-1.2, 11.75, 9.7, 11.85, 24.4, 25.4, CLEAR), box(9.65, 7.3, 9.75, 11.85, 24.4, 25.4, CLEAR)]),
  ];
};

const court = (): RoofPart[] => {
  const F = S(FRONT), G = S(34.2), w = W(-44.9), o = W(-43.8), d0 = -27.2, d1 = -12.4, n = 5, bay = (d1 - d0) / n;
  return [
    ...shades(F, -44.5, -17.7, 9, [8.4, L4 - 0.1, L5 - 0.1, L6 + 0.1]), ...shades(G, -40.6, -17, 8, [L6, L7, L8, 32.5]),
    glazed(G, -44, -41.6, 21, 31.6, 2, 3), bar(G, -44.9, -44, 20.4, 32.5, 0.5, CONCRETE), bar(G, -41.6, -40.6, 20.4, 32.5, 0.5, CONCRETE), bar(G, -44, -41.6, 31.6, 32.5, 0.5, CONCRETE), ...[L7, L8].map((y) => bar(G, -44, -41.6, y - 0.1, y + 0.3, 0.2, CONCRETE)),
    glazed(F, -44.7, -17.9, 7.5, 8.1, 18, 1), bar(F, -44.7, -17.9, 8.08, 8.4, 0.12, '#a5a8a3'),
    punched(F, -42.2, 5.2, 1.1, 1.3), punched(F, -37.9, 4.4, 0.7, 2.5), punched(F, -33, 4.4, 0.7, 2.5), punched(F, -29.6, 5, 0.8, 1.5),
    sheet(F, -40.2, -37.9, 0.1, 3.3, [[-39.2, -38, 1.55, 3.2]], { out: 0.06, frame: '#cfc8b7' }), sheet(F, -34, -31.4, 0.1, 3.3, [[-33.9, -31.5, 1.6, 3.2]], { out: 0.06, frame: PALE }),
    sheet(F, d0, d1, 0.02, 7.5, [...range(n).flatMap((i): Pane[] => { const a = d0 + i * bay; return [[a + 0.2, a + bay / 2 - 0.12, 0.35, 2.7], [a + bay / 2 + 0.12, a + bay - 0.2, 0.35, 2.7]]; }), ...lights(d0, d1, 3.05, 7.45, 10, 2, 0.12)]),
    ...nearOnly([...range(7).map((i) => bar(F, d0, d1, 3 + i * 0.7, 3.09 + i * 0.7, 0.45, WHITE, 0.15)), ...range(n).flatMap((i) => { const a = d0 + i * bay; return [bar(F, a + bay / 2 - 0.18, a + bay / 2 - 0.12, 0.95, 1.5, 0.2, STEEL, 0.1), bar(F, a + bay / 2 + 0.12, a + bay / 2 + 0.18, 0.95, 1.5, 0.2, STEEL, 0.1)]; })]),
    glazed(o, 7.4, 13.3, 0.6, 20.7, 4, 5), ...[L2, L3, L4, L5, L6].map((y) => bar(o, 7.2, 13.4, y - 0.15, y + 0.15, 0.2, CONCRETE)),
    ...[L2, L3, L4, L5, L6, L7, L8].map((y) => punched(w, 31.6, y + 1.3, 0.9, 1)), ...[L2, L3, L4, L5].map((y) => punched(w, 38.4, y + 1.2, 0.9, 1.6)), bar(w, 21, 22.1, 0.05, 2.25, 0.08, '#8a8f8f'),
    glazed(S(13.5), -43.6, -36.5, 13, 20.6, 4, 2), glazed(W(-36.4), 7.4, 13.3, 21.2, 24.3, 3, 1),
  ];
};

const eastWing = (): RoofPart[] => {
  const F = E(49.1), G = E(46.8), H = N(-33);
  const [l0, l1, y0, y1] = [-13.3, -6.6, 5.9, 11.3];
  return [
    punched(F, -2.5, 6, 1.7, 2.4), punched(F, -18.3, 6.1, 2.6, 1.7),
    glazed(F, l0, l1, y0, y1, 3, 2, { glass: '#4f8078' }), ...nearOnly(range(11).map((i) => bar(F, l0 - 0.05, l1 + 0.05, y0 + 0.05 + i * 0.53, y0 + 0.11 + i * 0.53, 0.6, '#8dbcb0', 0.12))), ...range(4).map((i) => bar(F, l0 + i * 2.233 - 0.05, l0 + i * 2.233 + 0.05, y0, y1, 0.5, FRAME)),
    sheet(F, -16.6, -15.7, 8.9, 12.35, [[-16.55, -15.75, 8.95, 12.3]], { out: 0.07, frame: SLOT }),
    ...offices(F, [-31.8, -28.7, -25.6, -22.5], [5, 8.2], { blue: false }),
    glazed(G, -32.8, 0.8, 0.95, 4.6, 22, 1, { gap: 0.14 }), bar(G, -33, 0.9, 0, 0.95, 0.25, GRANITE), ...[-29.6, -23.2, -16.8, -10.4, -4].map((v) => post(48.2, v, 0.4, 0, 4.85, GRANITE)),
    bar(G, -26.6, -24.6, 0.05, 3, 0.3, FRAME), sheet(G, -26.6, -24.6, 0.05, 3, lights(-26.5, -24.7, 0.35, 2.8, 2, 1, 0.16), { out: 0.34 }),
    sheet(H, 40.6, 46.4, 0.05, 4.6, [...lights(40.8, 46.2, 0.35, 2.7, 6, 1, 0.16), ...lights(40.8, 46.2, 2.95, 4.5, 3, 1, 0.12)]), glazed(H, 41.4, 48.9, 5.2, 11.6, 5, 2, { out: 0.35, glass: CLEAR, frame: '#b9cfcb', gap: 0.05 }),
  ];
};
const entrance = (): RoofPart[] => {
  const C = E(43.6), D = E(44.5), B: UV[] = rect(45.4, 0.9, 50, 5.7), y0 = 4.9, y1 = 13.3, floor = 0.9, m0 = 5.5, m1 = 11.7;
  const glassBox = (u0: number, v0: number, u1: number, v1: number, a: number, b: number, sides: readonly (readonly [Face, number, number, number])[], rows: number): RoofPart => ({
    type: 'crystal', colour: '#bcd2ce', glass: CLEAR, corners: [a, b].flatMap((y) => rect(u0, v0, u1, v1).map(([u, v]) => p3(u, v, y))),
    bands: sides.flatMap(([F, s0, s1, n]) => lights(s0, s1, a, b, n, rows, 0.045).map(([q0, q1, h0, h1]) => ({ from: F.at3((q0 + q1) / 2, 0, h0), to: F.at3((q0 + q1) / 2, 0, h1), width: q1 - q0 }))),
  });
  const F = between([47.3, 12], [47.3, 5], [40, 8]), text = 'BAHEN CENTRE FOR INFORMATION TECHNOLOGY', size = 0.19;
  return [
    glassBox(45.4, 0.95, 50, 5.7, y0 + 0.3, y1, [[E(50), 0.95, 5.7, 3], [S(5.7), 45.4, 50, 3], [N(0.95), 49.2, 50, 1]], 2), box(...[45.4, 0.9, 50.05, 5.75] as const, y0 - 0.05, y0 + 0.3, WHITE), { ...box(45.38, 0.88, 50.07, 5.77, 9, 9.22, WHITE) }, box(45.4, 0.9, 50.05, 5.75, y1, y1 + 0.08, '#cfe0dc'),
    post(B[1]![0] - 1.3, 4.4, 0.42, 0, y0, GRANITE), ...nearOnly([[E(50.06), 2.55], [E(50.06), 4.1], [S(5.76), 47], [S(5.76), 48.5]].flatMap(([f, s]) => [6, 8, 10.2, 12.4].map((y) => bar(f as Face, (s as number) - 0.05, (s as number) + 0.05, y, y + 0.1, 0.07, STEEL, 0)))),
    glazed(C, 5.1, 11.8, 4, 13.3, 4, 3, { frame: WHITE, gap: 0.2 }), bar(C, 5, 11.9, 13.2, 13.7, 0.3, WHITE),
    box(43.6, m0 - 0.2, 44.5, m1 + 0.1, floor, 3.75, FRAME), sheet(D, m0 - 0.2, m1 + 0.1, floor, 3.75, lights(m0, m1, floor + 0.25, 3.15, 8, 1, 0.2), { out: 0.06 }), ...nearOnly(range(4).flatMap((i) => [-0.12, 0.12].map((d) => { const s = m0 + (i + 0.5) * ((m1 - m0) / 4) + d; return bar(D, s - 0.03, s + 0.03, floor + 0.85, floor + 1.45, 0.2, STEEL, 0.05); }))),
    { type: 'crystal', colour: '#a9bcb8', corners: [[44, 4.75], [49.4, 5.35]].flatMap(([u, y]) => [4.9, 12].flatMap((v) => [p3(u!, v, y!), p3(u!, v, y! + 0.05)])) },
    ...nearOnly(range(7).map((i): RoofPart => { const v = 5.1 + i * 1.12; return { type: 'crystal', colour: GRANITE, corners: [[43.7, 4.1, 0.5], [49.2, 5.15, 0.16]].flatMap(([u, y, h]) => [-0.05, 0.05].flatMap((d) => [p3(u!, v + d, y!), p3(u!, v + d, y! + h!)])) }; })),
    box(47.05, 4.95, 47.3, 12, 3.75, 4.2, BLACK), ...nearOnly(lettering(F, (7 - textWidth(text, size)) / 2, 3.88, size, text, WHITE, { t: 0, deep: 0.03, bold: 0.15 })), ...[5.05, 11.9].map((v) => box(47.1, v - 0.08, 47.26, v + 0.08, floor, 3.8, STEEL)),
    box(43.5, 4.85, 49.03, 12.08, 0, floor + 0.01, GRANITE), box(46.8, 0.95, 49, 4.85, 0, floor, GRANITE), ...range(4).map((i) => box(48.9, 2.7, 49.36 + i * 0.36, 12.05, 0, floor - (i + 1) * 0.18, '#4a4c4f')), box(46.9, -2.4, 49.4, 2.65, 0, 1.25, GRANITE),
    ...nearOnly([...[2.95, 7.4, 11.8].flatMap((v): RoofPart[] => [{ type: 'crystal', colour: STEEL, corners: [[48.95, 1.8], [50.7, 0.98]].flatMap(([u, y]) => [-0.03, 0.03].flatMap((d) => [p3(u!, v + d, y!), p3(u!, v + d, y! + 0.06)])) }, box(48.93, v - 0.03, 49, v + 0.03, floor, 1.83, STEEL), box(50.64, v - 0.03, 50.7, v + 0.03, 0, 1.02, STEEL)]),
      bar(E(49.4), -0.4, 0.9, 0.12, 1.4, 0.06, '#2446a8'), bar(E(49.4), 0.35, 0.75, 1, 1.15, 0.08, WHITE, 0.05), bar(E(49.4), -0.25, 0.75, 0.72, 0.8, 0.08, WHITE, 0.05), bar(E(49.4), 0, 0.75, 0.56, 0.64, 0.08, WHITE, 0.05)]),
  ];
};

const northWing = (): RoofPart[] => {
  const M = E(40.3), MN = N(-34), F = E(42.6), G = N(-61.2), R = N(-60.2), Lk = N(-59.6), Ln = N(-61.4), H = S(-48.6), Y = W(18.3), storeys = [L4, L5, L6 - 0.1];
  const cage = (u0: number, v0: number, u1: number, v1: number, a: number, b: number, sides: readonly (readonly [Face, number, number, number])[], rows: number): RoofPart => ({
    type: 'crystal', colour: '#bcd2ce', glass: CLEAR, corners: [a, b].flatMap((y) => rect(u0, v0, u1, v1).map(([u, v]) => p3(u, v, y))),
    bands: sides.flatMap(([f, s0, s1, n]) => lights(s0, s1, a, b, n, rows, 0.05).map(([q0, q1, h0, h1]) => ({ from: f.at3((q0 + q1) / 2, 0, h0), to: f.at3((q0 + q1) / 2, 0, h1), width: q1 - q0 }))),
  });
  return [
    ...offices(M, range(6).map((i) => -34 + i * 3.08), storeys), ...offices(MN, [31, 34.1, 37.2, 40.3], storeys, { right: false }),
    ...offices(F, [-57.4, -53.1, -48.9], storeys), punched(F, -52, 5.6, 1.5, 2.3), punched(F, -52.6, 0.3, 1.4, 2.6), punched(F, -56.2, 1.2, 1.9, 0.9),
    cage(39.9, -61.9, 43.3, -57.8, 8.1, 21.2, [[E(43.3), -61.9, -57.8, 3], [N(-61.9), 39.9, 43.3, 2], [S(-57.8), 42.7, 43.3, 1]], 3), ...[8.1, 12.45, 16.8].map((y) => box(39.85, -61.95, 43.35, -57.75, y, y + 0.16, '#c3d3cf')),
    glazed(F, -61.1, -58, 4.6, 8, 3, 1), glazed(G, 40, 42.5, 4.6, 8, 2, 1), bar(F, -61.3, -57.7, 0, 4.5, 0.35, CONCRETE), bar(G, 39.9, 42.9, 0, 4.5, 0.35, CONCRETE),
    sheet(G, 27, 37.8, 16.6, 18, lights(27.1, 37.7, 16.7, 17.9, 5, 1), { out: 0.07, frame: SLOT }), sheet(G, 31.9, 37.4, 3.9, 10.4, lights(32, 37.3, 4, 10.3, 2, 2), { out: 0.07, frame: SLOT }),
    cage(31.8, -62.1, 37.6, -61.2, 3.6, 8.2, [[N(-62.1), 31.8, 37.6, 3], [E(37.6), -62.1, -61.2, 1], [W(31.8), -62.1, -61.2, 1]], 1), box(31.8, -62.1, 37.6, -61.1, 3.5, 3.72, '#c3d3cf'),
    glazed(R, 25.6, 39.6, 0.45, 3.5, 8, 1, { gap: 0.12 }), bar(R, 25.4, 39.7, 0, 0.45, 0.2, CONCRETE), ...[26, 30.4, 34.8, 39.2].map((u) => box(u - 0.35, -61.2, u + 0.35, -60.2, 0, 3.65, CONCRETE)),
    glazed(Lk, 23.9, 25.2, 0.4, 13.1, 1, 4), punched(Ln, 20.6, 9.2, 1.4, 1.4), punched(Ln, 21.6, 4.9, 0.9, 1.6), punched(Ln, 20.4, 0.7, 2.2, 1.6), glazed(Lk, 18.5, 25.2, 13.5, 21.6, 5, 2),
    cage(18, -61.5, 21.2, -59.6, 13.9, 20.6, [[N(-61.5), 18, 21.2, 2], [E(21.2), -61.5, -59.6, 1], [W(18), -61.5, -59.6, 1]], 2), box(17.95, -61.55, 21.25, -59.6, 13.7, 13.95, '#c3d3cf'),
    ...shades(H, 27.2, 35.6, 4, [L4 - 0.6, L5, L6 - 0.4], { blades: 3 }), ...[L2, L3, L4, L5].flatMap((y) => range(5).map((i) => punched(Y, -56 + i * 4.6, y + 1, 1.7, 1.7, 2))),
  ];
};

const cooler = (u0: number, v0: number, u1: number, v1: number, y0: number, y1: number, along: 'u' | 'v'): RoofPart[] => {
  const um = (u0 + u1) / 2, vm = (v0 + v1) / 2, r = Math.min(along === 'u' ? (u1 - u0) / 4 : (u1 - u0) / 2, along === 'u' ? (v1 - v0) / 2 : (v1 - v0) / 4) * 0.8;
  return [box(u0, v0, u1, v1, y0, y1 - 2.4, STEEL), box(u0 - 0.1, v0 - 0.1, u1 + 0.1, v1 + 0.1, y1 - 2.4, y1, PLANT), ...nearOnly([-1, 1].flatMap((d) => { const [u, v] = along === 'u' ? [um + (d * (u1 - u0)) / 4, vm] : [um, vm + (d * (v1 - v0)) / 4]; return [post(u!, v!, r, y1, y1 + 0.35, '#8f9799', 14), post(u!, v!, r * 0.88, y1 + 0.3, y1 + 0.38, '#4e5557', 14), post(u!, v!, r * 0.22, y1 + 0.36, y1 + 0.55, PLANT, 8)]; }))];
};
const roofs = (): RoofPart[] => {
  const pane = (u0: number, v0: number, u1: number, v1: number, y: number, n: number, along: 'u' | 'v', colour: string): RoofPart => ({
    type: 'crystal', colour: '#d5dcd9', glass: colour, corners: [y - 0.1, y + 0.08].flatMap((h) => rect(u0, v0, u1, v1).map(([u, v]) => p3(u, v, h))),
    bands: range(n).map((i) => { const c = along === 'u' ? u0 + ((i + 0.5) * (u1 - u0)) / n : v0 + ((i + 0.5) * (v1 - v0)) / n; return along === 'u' ? { from: p3(c, v0 + 0.1, y + 0.08), to: p3(c, v1 - 0.1, y + 0.08), width: (u1 - u0) / n - 0.1 } : { from: p3(u0 + 0.1, c, y + 0.08), to: p3(u1 - 0.1, c, y + 0.08), width: (v1 - v0) / n - 0.1 }; }),
  });
  const rows = range(8).map((i) => 4.6 - i * 2.75);
  return [
    { type: 'cornice', parts: Object.values(PIECES).filter((p) => p !== PIECES.skylight && p !== PIECES.atrium && p !== PIECES.deckSouth && p !== PIECES.deckNorth && p !== PIECES.deckMid && p !== PIECES.landing).map((p: Piece) => uv(...p.at)), height: 0.22, overhang: 0.05, colour: '#d2cdc0' },
    pane(-28.9, 7.2, -12.1, 22.5, 35.2, 10, 'u', '#8fb4b6'), pane(9.9, 7.2, 43.5, 11.8, 13.62, 22, 'u', '#a3c4bd'),
    ...cooler(-25.6, 14.6, -15.8, 21.8, 35.2, 39.9, 'u'), ...cooler(-13, 37.2, -4.2, 46.6, 33, 40, 'v'),
    ...rows.flatMap((v, i): RoofPart[] => [[-43.5, -29], [-27.5, -12.5], [-10.5, 4.5], ...(i < 6 ? [[6.5, 20], [22, 37.5]] : [[7, 15]])].map(([a, b]) => ({ type: 'solarPanels', from: uv(a!, v), to: uv(b!, v), facing: 's', depth: 1.75, low: 0.2, high: 0.6, colour: '#27374f' }))),
    ...nearOnly([box(-43, -17, -39.5, -13.4, 38.4, 39.6, PLANT)]), box(38, -30, 39.6, -28, 20.4, 21.6, PLANT), box(2, 14.4, 5, 16.6, 13.7, 14.9, PLANT), box(-42.5, 15.5, -38, 18.5, 32.5, 34.8, PLANT), box(-36, 20, -32, 25, 32.5, 34.2, PLANT),
    box(-6.4, 20, -4.6, 22, 38.3, 39.6, PLANT), glazed(S(28), -44, -21, 33, 34.1, 14, 1),
  ];
};

export default {
  osm: 'w141691917',
  name: 'Bahen Centre for Information Technology',
  wall: BRICK, roof: MEMBRANE, trim: CONCRETE, glass: GLASS, style: 'blank',
  surface: 'brick', mortar: MORTAR,
  wallColours: [{ colour: GRANITE, parts: [uv(...PIECES.landing.at)], minLength: 0.1 }],
  doors: ([[43.6, 8.6, 3], ...[-25.7, -22.8, -19.8].map((u) => [u, FRONT, 2] as const), [46.8, -25.6, 1.8], [43.5, -33, 3]] as const).map(([u, v, width]) => ({ wall: uv(u, v), width, height: 2.2, shape: 'rect' as const })),
  roofParts: [...slabEast(), ...slabSouth(), ...slabNorth(), ...slabWest(), ...screen(), ...tower(), ...strip(), ...court(), ...eastWing(), ...entrance(), ...northWing(), ...roofs()],
} satisfies BuildingProfile;
