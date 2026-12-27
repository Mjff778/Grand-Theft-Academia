import type { StripWindow } from '../../appearance/parts/strip-windows.ts';
import type { LocalXZ, RoofPart } from '../../appearance/profile.ts';
import { nearOnly } from './near-only.ts';
import {
  BLACK, BLIND, BRICK, BRICKJOINT, CASEMENT, COPING, DRAWN, even, FRAME, FROSTED, bar, board, doors, glazing, LOWGLASS, MORTAR, range, SHOP, slab, SLOTGLASS, SPANDREL, spot, STEEL, uprights,
} from './woodsworth-college-residence-pieces.ts';
import { ab, BRICKTOP, CN, CW, E, E1, E2, E3, E4, FRONT, N, REVEAL, S, SE, SOFFIT, SW, wall, W, WS, YARD, RAMP, type AB } from './woodsworth-college-residence-plan.ts';
import type { Face } from './stonework.ts';

const SILL = 4.42, HEAD = 11.97, PANES = [[4.48, 6.26], [7.03, 8.86], [9.61, 11.72]] as const;
const SLOTS: readonly (readonly (readonly [number, number])[])[] = [
  [[0.4, 1.7], [3.3, 3.75], [5.8, 6.65], [8.7, 9.55], [11.2, 12.5]],
  [[-1.5, -0.2], [1.4, 1.9], [2.9, 3.75], [4.6, 5.1], [6.2, 7.5], [8.6, 9.1], [10.2, 11.05], [12, 12.85], [13.9, 14.4], [15.6, 16.9], [18.3, 18.8], [19.6, 20.4], [21.6, 24.6], [26.3, 26.8]],
  [[14.9, 15.75], [16.4, 17.7], [18.95, 19.45], [20.15, 21], [23, 24.35], [25.1, 25.95]],
  [[25.53, 25.08], [22.85, 22.42], [21.38, 20.53], [16.71, 15.41], [13.74, 12.54], [11.5, 10.69], [9.93, 9.46]],
  [],
  [[8.15, 7.7], [6.3, 5.48], [3.53, 0.55]],
  [],
  [[-1.41, -2.62], [-3.35, -3.85], [-4.58, -5.4], [-6.44, -6.89], [-7.63, -8.5], [-9.58, -10.8], [-12.76, -13.95]],
  [[27.19, 26.26], [25.27, 24.82], [24.08, 22.31], [21.59, 21.12], [20.37, 19.52], [18.45, 17.11], [15.7, 15.27], [14.47, 13.65], [12.07, 10.74], [9.97, 9.53], [8.74, 7.9], [6.8, 5.06], [3.91, 2.6], [0.9, -0.39], [-1.77, -2.2], [-2.96, -3.39],
    [-4.82, -7.88], [-8.88, -9.28], [-10.02, -10.89], [-11.57, -12.03], [-12.74, -13.63], [-14.61, -15.95], [-16.93, -17.4], [-18.11, -18.98], [-20.6, -21.9]],
  [[-16.32, -13.04], [-11.66, -11.14], [-10.21, -9.26], [-8.05, -6.77], [-5.77, -5.28], [-4.58, -3.71], [-3, -2.55], [-1.83, -0.98], [0.01, 1.28], [3.14, 4.43], [5.41, 6.27], [7.01, 7.53], [8.5, 11.21], [11.88, 12.39], [13.1, 13.94], [14.93, 16.22]],
  [[-25.6, -22.5]],
  [],
  [[-20.4, -19.2], [-18.5, -18.05], [-17.4, -16.6], [-13.7, -12.8]],
  [[27.3, 23.9], [23.05, 22.6], [21.6, 20.75], [19.9, 18.65], [16.9, 16.45], [15.6, 14.75], [13.95, 13.1], [12.3, 11.88], [10.8, 9.55]],
];
const lightsOf = (w: number, stretch: number): number[] => (stretch === 10 ? [1, 2.3] : w > 2 ? [0.27, 0.19, 0.54] : w > 1.05 ? [0.62, 0.38] : [1]);

const dist = (p: AB, q: AB): number => Math.hypot(q[0] - p[0], q[1] - p[1]);
const STARTS = FRONT.reduce<number[]>((s, p, i) => (i ? [...s, s[i - 1]! + dist(FRONT[i - 1]!, p)] : [0]), []);
const END = STARTS[STARTS.length - 1]!;
const along = (s0: number, s1: number): LocalXZ[] => {
  const point = (s: number): LocalXZ => { const i = Math.min(FRONT.length - 2, STARTS.filter((q) => q <= s + 1e-6).length - 1), p = FRONT[i]!, q = FRONT[i + 1]!, k = (s - STARTS[i]!) / dist(p, q); return ab(p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k); };
  return [point(s0), ...FRONT.filter((_, i) => STARTS[i]! > s0 + 0.01 && STARTS[i]! < s1 - 0.01).map(([a, b]) => ab(a, b)), point(s1)];
};
const course = (s0: number, s1: number, y0: number, y1: number, closed: boolean, colour = BRICK, depth = REVEAL + 0.03): RoofPart =>
  ({ type: 'wallCourse', path: along(s0, s1), y: y0, height: y1 - y0, depth, colour, ...(colour === BRICK ? { surface: 'brick' as const, mortar: MORTAR } : {}), closed });
const inside = (i: number): AB => { const p = FRONT[i]!, q = FRONT[i + 1]!, l = dist(p, q); return [(p[0] + q[0]) / 2 + ((q[1] - p[1]) / l) * 2, (p[1] + q[1]) / 2 - ((q[0] - p[0]) / l) * 2]; };
export const stretch = (i: number): Face => wall(FRONT[i]!, FRONT[i + 1]!, inside(i));

export function brickwork(): RoofPart[] {
  const slots = SLOTS.flatMap((list, i) => list.map(([p, q], n) => {
    const from = FRONT[i]!, axis = Math.abs(FRONT[i + 1]![0] - from[0]) > 0.5 ? 0 : 1;
    const [x, y] = [Math.abs(p - from[axis]), Math.abs(q - from[axis])];
    return { i, n, s0: Math.min(x, y), s1: Math.max(x, y) };
  })).map((s) => ({ ...s, g0: STARTS[s.i]! + s.s0, g1: STARTS[s.i]! + s.s1 })).sort((p, q) => p.g0 - q.g0);
  const edges = [0, ...slots.flatMap((s) => [s.g0, s.g1]), END], piers = range(edges.length / 2).map((k): [number, number] => [edges[2 * k]!, edges[2 * k + 1]!]);
  const windows: StripWindow[] = [], fine: RoofPart[] = [];
  for (const s of slots) {
    const F = stretch(s.i), w = s.s1 - s.s0, parts = lightsOf(w, s.i), t = -REVEAL + 0.02, open = w < 0.7 ? [0, 1] : w > 1.05 && s.i !== 10 ? (w > 2 ? [0.27, 0.46] : [0.62, 1]) : null;
    for (const [y0, y1] of PANES) {
      windows.push({ left: spot(F, s.s0, t), right: spot(F, s.s1, t), y: y0, height: y1 - y0, lights: parts, ...((s.i * 5 + s.n * 3 + Math.round(y0)) % 7 < 3 ? { glass: DRAWN } : {}) });
      if (open) { const u0 = s.s0 + 0.05 + open[0]! * (w - 0.1), u1 = s.s0 + 0.05 + open[1]! * (w - 0.1), out = t + 0.14, edge = (a0: number, a1: number, b0: number, b1: number): RoofPart => bar(F, a0, a1, b0, b1, out, CASEMENT, t); fine.push(edge(u0, u0 + 0.045, y0 + 0.03, y1 - 0.03), edge(u1 - 0.05, u1, y0 + 0.03, y1 - 0.03), edge(u0, u1, y0 + 0.03, y0 + 0.09), edge(u0, u1, y1 - 0.09, y1 - 0.03)); }
    }
    fine.push(bar(F, s.s0, s.s1, 6.53, 6.98, t + 0.05, LOWGLASS, t - 0.05), bar(F, s.s0, s.s1, 9.14, 9.56, t + 0.05, SPANDREL, t - 0.05), bar(F, s.s0 - 0.01, s.s1 + 0.01, SILL - 0.02, SILL + 0.05, 0.03, STEEL, t - 0.05), bar(F, s.s0 + 0.01, s.s1 - 0.01, HEAD - 0.025, HEAD + 0.02, -0.02, '#b4b2b4', t));
  }
  const joints = STARTS.slice(0, -1).flatMap((g, i) => {
    const F = stretch(i), l = F.length, mine = piers.map(([p, q]): [number, number] => [Math.max(0, p - g), Math.min(l, q - g)]).filter(([p, q]) => q - p > 0.08);
    const at = (s0: number, s1: number, y0: number, y1: number) => [F.at3(s0, 0, y0), F.at3(s1, 0, y0), F.at3(s1, 0, y1), F.at3(s0, 0, y1)];
    return [at(0, l, SOFFIT + 0.4, SILL - 0.1), at(0, l, HEAD - 0.2, BRICKTOP), ...mine.map(([p, q]) => at(p, q, SILL, HEAD - 0.4))];
  });
  return [
    course(0, END, SOFFIT, SILL, true), course(0, END, HEAD, BRICKTOP, true), ...piers.map(([p, q]) => course(p, q, SILL, HEAD, false)),
    course(0, END, BRICKTOP, BRICKTOP + 0.21, true, COPING, 0.55), course(0, END, SOFFIT - 0.07, SOFFIT, true, STEEL),
    { type: 'stripWindows', windows, bar: 0.06, deep: 0.1, glass: SLOTGLASS, colour: FRAME }, ...nearOnly(fine),
    { type: 'scoreLines', faces: joints, dir: 'courses', pitch: 2.64, start: 3.8, width: 0.035, colour: BRICKJOINT },
    ...([[8, [1.1, 11.6, 21.2, 31, 40.2, 50]], [9, [4.6, 13.4, 24.6, 34.6]], [13, [4.7, 13.9]], [1, [9.5, 20.5]], [2, [4.8]], [3, [9.2]]] as const).map(([i, at]) => uprights(stretch(i), at, SOFFIT, SILL, 0, BRICKJOINT, 0.03)),
    uprights(stretch(11), [2.35], SOFFIT, BRICKTOP, 0, BRICKJOINT, 0.03),
  ];
}

const TOP = SOFFIT - 0.07, OUT = -0.1;
type Item = readonly [kind: 'G' | 'B' | 'P' | 'D' | 'L' | 'M', ...us: number[]];
const storey = (F: Face, s: (u: number) => number, items: readonly Item[], y0 = 0, out = OUT): RoofPart[] => items.flatMap(([kind, ...at]): RoofPart[] => {
  const us = at.map(s).sort((p, q) => p - q), l = us[0]!, r = us[us.length - 1]!;
  if (kind === 'G' || kind === 'B') return [glazing(F, us, y0, TOP, out, kind === 'G' ? SHOP : BLIND), ...nearOnly(us.map((u) => bar(F, u - 0.025, u + 0.025, y0, TOP, out + 0.09, FRAME, out)))];
  if (kind === 'D') return doors(F, l, r, y0, TOP - 0.02, out, r - l > 1.2 ? 2 : 1);
  if (kind === 'L') return [board(F, l, r, y0, TOP, out, FRAME, out - 0.3), { type: 'scoreLines', faces: [[F.at3(l, out, y0), F.at3(r, out, y0), F.at3(r, out, TOP), F.at3(l, out, TOP)]], dir: 'courses', pitch: 0.13, width: 0.05, colour: STEEL }];
  return [board(F, l, r, y0, TOP, out, kind === 'P' ? FROSTED : BRICK, out - 0.3), uprights(F, us, y0, TOP, out, FRAME, 0.05)];
});
export function groundStorey(): RoofPart[] {
  const north = stretch(8), west = stretch(9), T = YARD.y;
  const back = wall([SW, WS], [SW, YARD.s], [-15, 24]), nook = wall([W, WS], [SW, WS], [-24, 15]);
  const south = wall([SW + REVEAL, YARD.s], [SE - REVEAL, YARD.s], [-17, 20]), court = stretch(13), wing = stretch(1), bridge = stretch(0);
  const east = wall([26.1, E1 - REVEAL], [26.1, N + REVEAL], [20, -9]), step = wall([E2, E3], [E2, E1], [20, 4]), low = wall([E4, 27.3], [E4, E3], [20, 18]), end = wall([CW + REVEAL, 27.3], [E4 - REVEAL, 27.3], [20, 20]);
  return [
    ...storey(north, (a) => E - a, [['G', 26.1, 24.4, 22.6, 20.8, 19, 17.2, 15.4, 13.2, 11.3], ['D', 11.3, 9.05], ['G', 9.05, 7.1, 5.25, 3.4, 1.56], ['B', 1.56, -0.6], ['G', -0.6, -2.8, -5.05], ['D', -5.05, -7.1], ['B', -7.1, -9.2, -11.25], ['D', -11.25, -12.35], ['B', -12.35, -14.4, -16.6], ['G', -16.6, -18.8, -20.9, -22.4, -24.2, W + 0.1]]),
    ...storey(west, (b) => b - N, [['G', N + 0.1, -15.45, -13.6, -11.75, -9.9], ['P', -9.9, -8, -6.2], ['L', -6.2, -5.4], ['D', -5.4, -4.05], ['G', -4.05, -2.15, -0.42, 1.33, 3.05, 4.83, 6.6], ['P', 6.6, 8.4, 10.2], ['G', 10.2, 11.9, 13.6, 15.3, 17], ['P', 17, 18.8, WS - 0.1]]),
    ...storey(nook, (a) => a - W, [['P', W + 0.1, -25.4], ['D', -25.35, -24.4], ['P', -24.4, -23.4, SW]], T),
    ...storey(back, (b) => b - WS, [['G', WS, 22.7, 23.3], ['D', 23.35, 25.25], ['G', 25.3, 25.8, YARD.s + 0.1]], T), ...nearOnly([bar(back, 4.98, 5.1, T + 0.95, T + 1.1, 0.02, STEEL)]),
    ...storey(south, (a) => a - SW - REVEAL, [['G', SW + 0.25, -20.2, -18.4, -16.6, -14.8, -13, SE - 0.25]], 0, 0.06),
    ...storey(court, (b) => S - b, [['G', YARD.s, 25.2, 23.4, 21.6, 19.6, 17.15], ['D', 17.1, 15], ['G', 14.95, 14.1], ['D', 14.05, 11.6], ['G', 11.55, 9.9, 8.15]]),
    ...storey(bridge, (a) => a + 1.9, [['G', -1.7, 0.2, 2.1], ['D', 2.15, 4.05], ['G', 4.1, 6, 7.9, 9.8, 11.7, CW + 0.05]]),
    ...storey(wing, (b) => b - CN, [['G', CN - 0.05, -1, 1, 3, 5, 7, 9, 11, 13], ['D', 13.05, 14.95], ['G', 15, 17, 19, 21, 23, 25, 27.3]]),
    ...storey(end, (a) => a - CW - REVEAL, [['G', CW + 0.25, 15.8, 17.8, 19.8, 21.8], ['L', 21.8, 24], ['D', 24.05, 25.1], ['G', 25.15, E4 - 0.25]], 0, 0.06),
    ...storey(east, (b) => E1 - REVEAL - b, [['G', N + 0.25, -15.6, -14], ['D', -13.9, -12.2], ['M', -12.1, -9.6], ['D', -9.5, -8.4], ['M', -8.3, -4.4], ['L', -4.4, -2.9], ['M', -2.9, E1 - REVEAL]], 0, 0.06),
    ...storey(step, (b) => E3 - b, [['M', E3, 5.6], ['L', 5.5, 3.6], ['M', 3.5, E1]]), ...storey(low, (b) => 27.3 - b, [['M', 27.3, 22.4], ['D', 22.3, 20.4], ['M', 20.3, 14], ['L', 13.9, 12], ['M', 11.9, E3]]),
    ...[east, step, low].flatMap((F, i) => { const n = Math.round(F.length / 1.25), t = i ? OUT + 0.02 : 0.08; return [board(F, 0, F.length, 2.2, TOP, t, FRAME, t - 0.3), ...nearOnly(range(n).map((k) => bar(F, (k + 0.06) * (F.length / n), (k + 0.94) * (F.length / n), 2.25, TOP - 0.05, t + 0.03, k % 3 === 1 ? FRAME : k % 3 ? '#93a5ab' : FROSTED, t - 0.02)))]; }),
    { type: 'crystal', colour: BLACK, corners: [E - 11.8, E - 8.6].flatMap((s) => [north.at3(s, 0, 2.72), north.at3(s, 1.3, 2.62), north.at3(s, 0, 2.4), north.at3(s, 1.3, 2.42)]) },
    ...nearOnly([-3.9, 13.4, 1].map((a) => bar(north, E - a - 0.1, E - a + 0.1, 2.9, 3.15, 0.25, FRAME))),
    ...nearOnly([bar(court, S - 16.2, S - 15.7, 2.85, 3.25, 0.35, STEEL)]),
    ...soffits(),
  ];
}
const soffits = (): RoofPart[] => [slab(SW + 0.02, YARD.s + 0.02, SE - 0.02, S - 0.02, SOFFIT - 0.08, SOFFIT + 0.05, '#bccbe6'), slab(26.12, N + 0.02, E - 0.02, E1 - 0.02, SOFFIT - 0.08, SOFFIT + 0.05, '#bccbe6'), slab(CW + 0.02, 27.32, E4 - 0.02, S - 0.02, SOFFIT - 0.08, SOFFIT + 0.05, '#bccbe6'),
  ...nearOnly(even(RAMP.flat, RAMP.foot, 4).flatMap((a) => [slab(a - 0.12, 27.6, a + 0.12, 27.85, SOFFIT - 0.1, SOFFIT, FRAME)]))];
