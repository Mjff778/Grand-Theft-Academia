import type { RoofPart } from '../../appearance/profile.ts';
import type { StripWindow } from '../../appearance/parts/strip-windows.ts';
import { BLACK, DARKGLASS, PANEL, SILL, STRAP } from './goldring-centre-box.ts';
import {
  bar, BAY, BAYS, CUT, DEEP, EAST, GATE, HEAD, HEM, HEM_S, HEM_W, LANE, p3, poly, range, SOUTH, SOUTHF, strut, WIDE, type Front, type Solid,
} from './goldring-centre-plan.ts';
import { lettering } from './lettering.ts';
import { nearOnly } from './near-only.ts';

const GLASS = '#789093', LEG = '#aebfbb', EDGE = '#232527', SOFFIT = '#4c4c52', STAY = '#57585c';
const at = (k: number): number => k * BAY;
const kpoly = (pts: readonly (readonly [k: number, y: number])[], t0: number, t1: number, colour: string): Solid => poly(EAST, pts.map(([k, y]) => [at(k), y] as const), t0, t1, colour);

const LEFT = [[0.37, HEAD], [3.97, 0.75]] as const, RIGHT = [[20.78, HEAD], [19.04, 3.42]] as const, FOOT = [[9, 0.75], [15, 3.42]] as const;
const on = (l: readonly (readonly [number, number])[], y: number): number => { const [a, b] = l as [readonly [number, number], readonly [number, number]]; return a[0] + ((b[0] - a[0]) * (y - a[1])) / (b[1] - a[1]); };
const foot = (k: number): number => k < LEFT[1][0] ? 0.75 + ((LEFT[1][0] - k) * (HEAD - 0.75)) / (LEFT[1][0] - LEFT[0][0]) : k <= 9 ? 0.75 : k < 15 ? 0.75 + ((k - 9) * 2.67) / 6 : k <= RIGHT[1][0] ? 3.42 : 3.42 + ((k - RIGHT[1][0]) * (HEAD - 3.42)) / (RIGHT[0][0] - RIGHT[1][0]);
const T = -0.33;

const PANES: RoofPart[] = [
  { ...kpoly([LEFT[0], LEFT[1], FOOT[0], FOOT[1], [15, HEAD]], T - 0.12, T, EDGE), glass: GLASS, bands: [2.5, 7.5, 12.5].map((k) => ({ from: EAST.F.at3(at(k), T, 0.7), to: EAST.F.at3(at(k), T, HEAD), width: 5 * BAY })) },
  { ...kpoly([FOOT[1], RIGHT[1], RIGHT[0], [15, HEAD]], T - 0.12, T, EDGE), glass: GLASS, bands: [16.5, 19.5].map((k) => ({ from: EAST.F.at3(at(k), T, 3.4), to: EAST.F.at3(at(k), T, HEAD), width: 3 * BAY })) },
];
const o1 = on(LEFT, HEM) - 0.24, o2 = Math.min(on(RIGHT, HEM) + 0.24, 20.56);
const HALL: RoofPart[] = [
  kpoly([[o1, HEM + 0.02], [3.95, 0], [9, 0], [15, 2.8], [15, HEM + 0.02]], -DEEP - 0.05, T - 0.04, SOFFIT),
  kpoly([[15, 2.8], [19.2, 2.8], [o2, HEM + 0.02], [15, HEM + 0.02]], -DEEP - 0.05, T - 0.04, SOFFIT),
  kpoly([[o1, HEM + 0.02], [o1 + 0.24, HEM + 0.02], [3.99, 0.75], [3.95, 0]], T - 0.06, T + 0.05, EDGE), kpoly([[3.95, 0], [9, 0], [9, 0.75], [3.97, 0.75]], T - 0.06, T + 0.05, EDGE),
  kpoly([[9, 0], [15, 2.8], [15, 3.42], [9, 0.75]], T - 0.06, T + 0.05, EDGE), kpoly([[15, 2.8], [19.2, 2.8], [19.04, 3.42], [15, 3.42]], T - 0.06, T + 0.05, EDGE),
  kpoly([[19.2, 2.8], [o2, HEM + 0.02], [o2 - 0.22, HEM + 0.02], [19.02, 3.42]], T - 0.06, T + 0.05, EDGE),
];

const LEGS = [[3.42, 11.1, 4.24, 1.5], [3.28, 11.1, 2.93, 4.2], [4.24, 1.5, 5.35, 11.1], [5.59, 11.1, 6.42, 1.4], [6.55, 1.4, 7.5, 11.1], [7.78, 11.1, 8.61, 1.4], [8.74, 1.4, 9.73, 11.1], [9.96, 11.1, 10.7, 2.0],
  [10.75, 2.0, 11.84, 11.1], [12.15, 11.1, 12.76, 2.75], [12.75, 2.75, 14.03, 11.1], [14.34, 11.1, 14.81, 3.65], [14.85, 3.65, 16.26, 11.1], [16.51, 11.1, 16.74, 3.65], [16.8, 3.65, 18.45, 11.1], [18.66, 11.1, 18.66, 3.65]] as const;
const legs = LEGS.map(([k0, y0, k1, y1]) => { const h = 0.21 / BAY; return kpoly([[k0 - h, y0], [k0 + h, y0], [k1 + h, y1], [k1 - h, y1]], T - 0.02, T + 0.065, LEG); });

const ROWS = range(11).map((j) => 9.95 - 0.95 * j).filter((y) => y > 0.8).concat(10.9);
const between = (y: number): [number, number] => [on(LEFT, y), y < 3.42 ? 9 + ((y - 0.75) * 6) / 2.67 : on(RIGHT, y)];
const UPRIGHTS = range(20).map((k) => k + 1);
const bars: Solid[] = [
  ...UPRIGHTS.map((k) => bar(EAST, at(k) - 0.035, at(k) + 0.035, foot(k), HEAD, T, T + 0.1, STRAP)),
  ...ROWS.map((y) => { const [a, b] = between(y); return bar(EAST, at(a), at(b), y - 0.03, y + 0.03, T, T + 0.095, STRAP); }),
];
const discs: Solid[] = UPRIGHTS.flatMap((k) => ROWS.filter((y) => y > foot(k) + 0.2 && y < 10.2).map((y) => bar(EAST, at(k) - 0.1, at(k) + 0.1, y - 0.055, y + 0.055, T + 0.09, T + 0.12, STRAP)));
const NAME = '#879c9e';
const name = [...lettering(EAST.F, at(3.1), 9.12, 0.62, 'GOLDRING CENTRE', NAME, { bold: 0.17, t: T + 0.03, deep: 0.05 }), ...lettering(EAST.F, at(3.1), 8.36, 0.38, 'FOR HIGH PERFORMANCE SPORT', NAME, { bold: 0.2, t: T + 0.03, deep: 0.05 })];

function panes(W: Front, t: number, edges: readonly number[], y0: number, head: (v0: number, v1: number) => number, glass = DARKGLASS): RoofPart {
  return {
    type: 'stripWindows', colour: STRAP, bar: 0.07, deep: 0.13, out: 0.06,
    windows: edges.slice(1).map((v, i): StripWindow => { const a = W.x(edges[i]!), b = W.x(v), l = Math.min(a, b), r = Math.max(a, b); return { left: W.F.at(l, t), right: W.F.at(r, t), y: y0, height: +(head(edges[i]!, v) - y0).toFixed(2), glass }; }),
  };
}
const level = (W: Front, t: number, a: number, b: number, y: number, h: number, out = 0.14, colour = STRAP): Solid => bar(W, a, b, y, y + h, t, t + out, colour);
function leaves(W: Front, t: number, posts: readonly number[], top: number, pulls: readonly number[]): RoofPart[] {
  return [
    ...posts.map((v) => bar(W, v - 0.07, v + 0.07, 0, top, t, t + 0.18, EDGE)), level(W, t, posts[0]! - 0.07, posts.at(-1)! + 0.07, top, 0.3, 0.18, EDGE), level(W, t, posts[0]!, posts.at(-1)!, 0, 0.14, 0.17, EDGE),
    ...nearOnly([...pulls.map((v) => bar(W, v - 0.02, v + 0.02, 0.25, top - 0.15, t + 0.2, t + 0.24, '#b9bfc1')), ...posts.slice(1).map((v, i) => bar(W, posts[i]! + 0.1, v - 0.1, 0.98, 1.03, t + 0.14, t + 0.17, '#9aa1a4'))]),
  ];
}

const SHOP = -DEEP;
const S_EDGES = [0.33, 0.62, 1.04, 1.52, 2, 2.5, 3, 3.5, 4].map(at), N_EDGES = [...range(17).map((i) => 10.5 + i / 2), 19, 19.5, 20.05, 20.55].map(at);
const soffit = (k: number): number => (k < 15 ? (2.8 * (k - 9)) / 6 : 2.8);
const entrance: RoofPart[] = [
  panes(EAST, SHOP, S_EDGES, 0.08, () => 2.6), panes(EAST, SHOP, S_EDGES.slice(0, 7), 2.62, (_, v1) => Math.max(3.2, Math.min(HEM, foot(v1 / BAY - 0.75)))),
  level(EAST, SHOP, at(0.3), at(2.55), 2.6, 0.32, 0.16, EDGE), level(EAST, SHOP, at(2.5), at(4), 2.6, 0.08), level(EAST, SHOP, at(0.33), at(2.3), 5.52, 0.08), level(EAST, SHOP, at(0.33), at(1.5), 8.45, 0.08), level(EAST, SHOP, at(0.3), at(4), 0, 0.12),
  bar(EAST, at(0.3) - 0.05, at(0.33), 0, HEM, SHOP, SHOP + 0.2, STRAP),
  ...leaves(EAST, SHOP, [0.33, 0.62, 0.9, 1.22].map(at), 2.3, [at(0.62) - 0.14, at(0.62) + 0.14, at(1.22) - 0.14]),
  bar(EAST, at(1.24), at(1.52), 0.1, 2.6, SHOP, SHOP + 0.12, BLACK),
  ...nearOnly([
    ...lettering(EAST.F, at(1.27), 2.28, 0.24, 'IOO', '#d8dcdc', { bold: 0.18, t: SHOP + 0.11, deep: 0.05 }),
    bar(EAST, at(1.54), at(1.98), 1.05, 2.45, SHOP, SHOP + 0.12, '#1c2a38'), bar(EAST, at(1.56), at(1.96), 2.05, 2.25, SHOP + 0.1, SHOP + 0.14, '#7fa6b8'), bar(EAST, at(1.54), at(1.98), 0.95, 1.05, SHOP, SHOP + 0.2, SILL),
  ]),
  strut([0.25, 0.12, 5.7], [0.55, at(1.36), 7.95], 0.13, STAY), strut([1.55, 0.2, 5.7], [1.5, at(1.42), 7.8], 0.13, STAY),
];
const NORTH_TALL = panes(EAST, SHOP, [18.95, 19.5, 20.05, 20.55].map(at), 2.72, (_, v1) => Math.min(HEM, 3.42 + (v1 / BAY - 18.6) * 4.76));
const northDoor: RoofPart[] = [
  panes(EAST, SHOP, N_EDGES, 0.08, (v0) => Math.max(0.75, Math.min(2.62, soffit(v0 / BAY) + 0.45))),
  level(EAST, SHOP, at(10.5), at(20.55), 0, 0.12), level(EAST, SHOP, at(15), at(20.55), 2.6, 0.16), level(EAST, SHOP, at(19.2), at(20.55), 6.1, 0.08), level(EAST, SHOP, at(19.9), at(20.55), 8.9, 0.08),
  ...leaves(EAST, SHOP, [19.58, 19.89, 20.2].map(at), 2.3, [at(19.89) - 0.14, at(20.2) - 0.14]),
  ...nearOnly(lettering(EAST.F, at(19.22), 2.3, 0.22, 'IIO', '#d8dcdc', { bold: 0.18, t: SHOP + 0.13, deep: 0.05 })),
  ...nearOnly([strut([2.0, 20.545 * BAY, 0.05], [2.0, 20.545 * BAY, 2.4], 0.03, STRAP), strut([0.95, 20.545 * BAY, 0.05], [0.95, 20.545 * BAY, 2.4], 0.03, STRAP), strut([0.95, 20.545 * BAY, 2.4], [2.0, 20.545 * BAY, 2.4], 0.03, STRAP), strut([1.15, 20.54 * BAY, 1.05], [1.32, 20.54 * BAY, 1.05], 0.06, SILL)]),
];
const lamp = (k: number, side: 1 | -1, d: number): Solid[] => {
  const y = side === 1 ? HEM - ((k - o1) * HEM) / (3.95 - o1) : 2.8 + ((k - 19.2) * (HEM - 2.8)) / (o2 - 19.2);
  return [{ type: 'crystal', colour: STRAP, corners: range(6).flatMap((i) => [0.05, -0.42].map((v) => p3(d + 0.11 * Math.cos((i * Math.PI) / 3), at(k) + 0.11 * Math.sin((i * Math.PI) / 3), y + v))) }];
};
const lamps = [...[1.05, 1.75, 2.45, 3.05].flatMap((k) => lamp(k, 1, 1.35)), ...[19.45, 19.75, 20.05, 20.35].flatMap((k) => lamp(k, -1, 1.35))];

const southGlass: RoofPart[] = [
  panes(SOUTHF, -SOUTH, [DEEP, ...range(20).map((i) => (i + 2) * (BAYS / 2)).filter((d) => d > DEEP + 0.4 && d < WIDE - DEEP - 0.4), WIDE - DEEP], 0.1, () => HEM_S + 0.2, '#5a676b'),
  level(SOUTHF, -SOUTH, DEEP, WIDE - DEEP, 0, 0.12),
];

const LT = -0.7, DT = -DEEP;
const LANE_GLASS = panes(LANE, LT, range(22).map((i) => GATE[1] + (i * (21.6 * BAY - GATE[1])) / 21), 0.08, () => HEM_W - 0.05, '#2c3437');
const lane: RoofPart[] = [
  level(LANE, LT, GATE[1], 21.6 * BAY, 0, 0.12),
  panes(LANE, DT, range(7).map((i) => 8.4 * BAY + (i * 2.6 * BAY) / 6), 0.08, () => HEM_W - 0.05, '#54605f'), bar(LANE, GATE[0], 8.4 * BAY, 0, HEM_W, DT, DT + 0.1, PANEL),
  ...leaves(LANE, DT, [9.27, 9.58, 9.89].map((k) => k * BAY), 2.3, [9.58 * BAY - 0.14, 9.58 * BAY + 0.14]),
  bar(LANE, GATE[1] - 0.05, GATE[1], 0, HEM_W, DT, LT + 0.15, STRAP),
  panes(LANE, DT, [0.95, 2.2, 3.6, 5.1, 6.7, 8.4, 10.1], 0.08, () => 2.6), panes(LANE, DT, [0.95, 2.2, 3.6, 5.1, 6.7, 8.4], 2.68, (v0) => Math.max(3.2, CUT.y - ((v0 - CUT.s0) * CUT.y) / (CUT.s - CUT.s0) + 0.4)),
  level(LANE, DT, 0.95, 10.2, 2.55, 0.16), level(LANE, DT, 0.95, 10.2, 0, 0.12), ...leaves(LANE, DT, [3.6, 4.5, 5.4].map((s) => s), 2.3, [4.36, 4.64]),
  strut([WIDE - 0.25, 0.15, 5.7], [WIDE - 0.5, 4.3, 7.1], 0.13, STAY),
];

export const hall = (): RoofPart[] => [LANE_GLASS, NORTH_TALL, ...HALL, ...PANES, ...legs, ...bars.slice(0, UPRIGHTS.length), ...nearOnly([...bars.slice(UPRIGHTS.length), ...discs, ...name]), ...entrance, ...northDoor, ...nearOnly(lamps), ...southGlass, ...lane];
