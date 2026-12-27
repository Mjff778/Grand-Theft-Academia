import type { CrystalPoint } from '../appearance/parts/crystal.ts';
import type { BuildingProfile, LocalXZ, RoofPart } from '../appearance/profile.ts';
import { glazing } from './kit/glass-walls.ts';
import { lettering, textWidth } from './kit/lettering.ts';
import { nearOnly } from './kit/near-only.ts';
import {
  ATTIC, BRIDGE, COPPER_E, COPPER_N, COPPER_S, COPPER_W, DECK, EAVES, FINS, FINS_TOP, FLOOR, HURON_0, JOINT, LANDINGS, LINK, MAIN, MODULE, NORTH_0, NORTH_ARC,
  PENT, RAMP, RECESS, SCREEN_E, SCREEN_N, SILL, SLAB, SOUTH, SOUTH_0, SOUTH_ARC, STOREY, TOP, TREADS, UNDER, WEST, WING, WING_TOP, ab, rect, wall, type AB,
} from './kit/ramsay-wright-plan.ts';
import type { Face } from './kit/stonework.ts';

const BRICK = '#867563', MORTAR = '#a89c8a', GREY = '#55564f', GREY_MORTAR = '#77776e', CONCRETE = '#bcb8ad', STONE = '#a19b8e', SOFFIT = '#8a867c', SHADE = '#34322e';
const FRAME = '#cdd0cf', WHITE = '#dcdedb', DARK_FRAME = '#4b4e4e', GLASS = '#46525a', LOBBY = '#54503f', COPPER = '#6c9481', SEAM = '#5d8573', STOP = '#9fb2a0';
const METAL = '#c6c8c6', DUCT = '#d3d5d2', UNIT = '#a9acaa', MEMBRANE = '#87837a', GRAVEL = '#98938a', PANEL = '#84634b', LOUVRE = '#6d706d', SLAT = '#a3a6a2', RAIL = '#c3c8cb', BLACK = '#2c2e2f';
const BACK = 0.4, LEDGE = 0.32;
const DADO = 2.64, TRANSOM = 3.28, HEAD = 5.1, UPPER = 7.47, LINTEL = 8.99;

const range = (n: number): number[] => Array.from({ length: n }, (_, i) => i);
const on = (a: number, b: number, y: number): CrystalPoint => { const [x, z] = ab(a, b); return [x, y, z]; };
const plan = (ring: readonly AB[]): LocalXZ[] => ring.map(([a, b]) => ab(a, b));
const slab = (a0: number, b0: number, a1: number, b1: number, y0: number, y1: number, colour: string): RoofPart => ({ type: 'block', outline: plan(rect(a0, b0, a1, b1)), y: y0, height: y1 - y0, colour });
const prism = (ring: readonly AB[], y0: number, y1: number, colour: string): RoofPart => ({ type: 'block', outline: plan(ring), y: y0, height: y1 - y0, colour });
const side = (l: AB, r: AB): Face => { const n = Math.hypot(r[0] - l[0], r[1] - l[1]); return wall(l, r, [(l[0] + r[0]) / 2 + (r[1] - l[1]) / n, (l[1] + r[1]) / 2 - (r[0] - l[0]) / n]); };
const course = (path: readonly AB[], y0: number, y1: number, depth: number, colour: string, mortar?: string): RoofPart =>
  ({ type: 'wallCourse', path: plan(path), y: y0, height: y1 - y0, depth, colour, ...(mortar ? { surface: 'brick' as const, mortar } : {}) });
function offset(ring: readonly AB[], d: number): AB[] {
  const n = ring.length, area = ring.reduce((s, p, i) => { const q = ring[(i + 1) % n]!; return s + p[0] * q[1] - q[0] * p[1]; }, 0), k = area > 0 ? d : -d;
  return ring.map((p, i): AB => {
    const o = ring[(i + n - 1) % n]!, q = ring[(i + 1) % n]!, l0 = Math.hypot(p[0] - o[0], p[1] - o[1]), l1 = Math.hypot(q[0] - p[0], q[1] - p[1]);
    const n0 = [(p[1] - o[1]) / l0, -(p[0] - o[0]) / l0] as const, n1 = [(q[1] - p[1]) / l1, -(q[0] - p[0]) / l1] as const, m = k / (1 + n0[0] * n1[0] + n0[1] * n1[1]);
    return [p[0] + (n0[0] + n1[0]) * m, p[1] + (n0[1] + n1[1]) * m];
  });
}
const bar = (path: readonly (readonly [number, number, number])[], w: number, h: number, colour: string): RoofPart[] => path.slice(1).map((q, i): RoofPart => {
  const p = path[i]!, n = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, u = (-(q[1] - p[1]) / n) * w / 2, v = ((q[0] - p[0]) / n) * w / 2;
  return { type: 'crystal', colour, corners: [p, q].flatMap(([a, b, y]) => [-1, 1].flatMap((k) => [-h / 2, h / 2].map((d) => on(a + u * k, b + v * k, y + d)))) };
});
function fence(path: readonly (readonly [number, number, number])[], colour = RAIL, gap = 0.4, high = 0.95): RoofPart[] {
  const up = (d: number) => path.map(([a, b, y]) => [a, b, y + d] as const);
  return [...bar(up(high), 0.05, 0.05, colour), ...nearOnly([...bar(up(0.12), 0.03, 0.03, colour), ...path.slice(1).flatMap((q, i) => {
    const p = path[i]!, n = Math.max(1, Math.round(Math.hypot(q[0] - p[0], q[1] - p[1]) / gap));
    return range(n + 1).map((k) => { const f = k / n, r = k % 5 === 0 || k === n ? 0.028 : 0.011, a = p[0] + (q[0] - p[0]) * f, b = p[1] + (q[1] - p[1]) * f, y = p[2] + (q[2] - p[2]) * f; return slab(a - r, b - r, a + r, b + r, y, y + high, colour); });
  })])];
}

function windows(): RoofPart[] {
  const wide = 0.88, high = 1.68;
  const face = (l: AB, r: AB, first: number, n: number, floors: number): RoofPart[] => {
    const F = side(l, r), at = range(n * floors).map((i) => [first + (i % n) * MODULE, SILL + Math.floor(i / n) * STOREY] as const);
    return [
      { type: 'stripWindows', colour: FRAME, glass: GLASS, bar: 0.055, deep: 0.05, out: 0.015, windows: at.map(([s, y]) => ({ left: F.at(s - wide / 2, 0), right: F.at(s + wide / 2, 0), y, height: high })) },
      ...nearOnly(at.map(([s, y]) => F.slab(s - wide / 2 - 0.02, s + wide / 2 + 0.02, -0.02, 0.09, y - 0.055, 0.055, CONCRETE))),
    ];
  };
  return [
    ...face([SLAB.a1, SLAB.b0], [SLAB.a0, SLAB.b0], SLAB.a1 - NORTH_0 - 57 * MODULE, 58, 4), ...face([SOUTH, SLAB.b1], [SLAB.a1, SLAB.b1], SOUTH_0 - SOUTH, 36, 4),
    ...face([WEST.a0, WEST.b0], [WEST.a0, WEST.b1], HURON_0 - WEST.b0, 24, 3), ...face([WEST.a1, SLAB.b0], [WEST.a1, WEST.b0], SLAB.b0 - HURON_0 - 6 * MODULE, 7, 3), ...face([WEST.a1, WEST.b1], [WEST.a1, 17.3], WEST.b1 - HURON_0 - 23 * MODULE, 3, 3),
  ];
}

const CORNER = 2.2, N = SLAB.b0, S = SLAB.b1, E = SLAB.a1, W = WEST.a0;
function lights(l: AB, r: AB, n: number): RoofPart[] {
  const F = side(l, r), at = (y0: number, y1: number): RoofPart[] => glazing(F, { s0: 0, s1: F.length, y0, y1 }, n, 1, FRAME, GLASS, { out: 0.06, bar: 0.07 });
  return [...at(DADO, TRANSOM), ...at(TRANSOM, HEAD), ...at(UPPER, LINTEL)];
}
const every = (from: number, to: number): number[] => range(Math.round((to - from) / (4 * MODULE)) + 1).map((i) => from + i * 4 * MODULE);
function base(): RoofPart[] {
  const n = N + BACK, s = S - BACK, e = E - BACK, w = W + BACK, wn = WEST.b0 + BACK, ws = WEST.b1 - BACK, we = WEST.a1 - BACK, r = RECESS, p = 0.38;
  const grey = (path: AB[]): RoofPart => course(path, FLOOR, LINTEL + 0.05, 0.25, GREY, GREY_MORTAR), brick = (path: AB[], y1: number = UNDER, depth = 0.3): RoofPart => course(path, FLOOR, y1, depth, BRICK, MORTAR);
  const lintel = (path: AB[]): RoofPart => course(path, LINTEL, UNDER + 0.01, BACK + 0.2, CONCRETE);
  const north = [NORTH_0 + 1.5 * MODULE, ...every(NORTH_0 + 7.5 * MODULE, NORTH_0 + 55.5 * MODULE)], south = every(SOUTH_0 + 1.5 * MODULE, SOUTH_0 + 33.5 * MODULE), huron = every(HURON_0 + 1.5 * MODULE, HURON_0 + 21.5 * MODULE);
  const o = 0.03;
  return [
    slab(WEST.a1 - 0.5, r.b + 0.05, e - 0.1, s - 0.1, 0, UNDER - 0.01, SHADE), slab(r.a1 + 0.1, n + 0.1, e - 0.1, r.b + 0.1, 0, UNDER - 0.01, SHADE), slab(w + 0.1, wn + 0.1, WEST.a1 - 0.45, ws - 0.1, 0, UNDER - 0.01, SHADE),
    slab(WEST.a1 + LEDGE, N - LEDGE, E + 0.25 + LEDGE, S + LEDGE, 0.45, FLOOR, CONCRETE), slab(W - LEDGE, WEST.b0 - 0.25 - LEDGE, WEST.a1 + LEDGE, WEST.b1 + 0.3, 0.45, FLOOR, CONCRETE),
    grey([[e, N + CORNER], [e, n], [r.a1, n], [r.a1, r.b], [r.a0, r.b], [r.a0, n], [we, n], [we, wn], [WEST.a1 - CORNER, wn]]),
    grey([[W + CORNER, wn], [w, wn], [w, ws], [W + CORNER, ws]]), grey([[JOINT, s], [e, s], [e, S - CORNER]]),
    lintel([[E + o, N + CORNER], [E + o, N - o], [WEST.a1 + o, N - o], [WEST.a1 + o, WEST.b0 - o], [WEST.a1 - CORNER, WEST.b0 - o]]),
    lintel([[W + CORNER, WEST.b0 - o], [W - o, WEST.b0 - o], [W - o, WEST.b1 + o], [W + CORNER, WEST.b1 + o]]), lintel([[JOINT, S + o], [E + o, S + o], [E + o, S - CORNER]]),
    slab(r.a0, n, r.a1, r.b, LINTEL, UNDER - 0.005, SOFFIT),
    ...lights([NORTH_0 + 57.5 * MODULE, n], [r.a1, n], 48), ...lights([we, HURON_0 + 6.5 * MODULE], [we, HURON_0 - 0.5 * MODULE], 7), ...lights([w, HURON_0 - 0.5 * MODULE], [w, HURON_0 + 23.5 * MODULE], 24),
    ...lights([SOUTH_0 - 0.5 * MODULE, s], [SOUTH_0 + 35.5 * MODULE, s], 36),
    ...([[[e, N + CORNER - 0.1], [e, n + 0.15]], [[e, s - 0.15], [e, S - CORNER + 0.1]], [[we - 0.15, wn], [WEST.a1 - CORNER + 0.1, wn]], [[W + CORNER - 0.1, wn], [w + 0.15, wn]], [[w + 0.15, ws], [W + CORNER - 0.1, ws]]] as const).flatMap(([l, q]) => lights(l, q, 1)),
    ...north.map((a) => slab(a - p, N - 0.05, a + p, n + 0.3, FLOOR, LINTEL + 0.02, CONCRETE)), ...south.map((a) => slab(a - p, s - 0.2, a + p, S + 0.05, FLOOR, LINTEL + 0.02, CONCRETE)),
    ...huron.map((b) => slab(W - 0.05, b - p, w + 0.2, b + p, FLOOR, LINTEL + 0.02, CONCRETE)), ...huron.slice(0, 2).map((b) => slab(we - 0.2, b - p, WEST.a1 + 0.05, b + p, FLOOR, LINTEL + 0.02, CONCRETE)),
    brick([[E + 0.25, S - CORNER], [E + 0.25, N + CORNER]], TOP), brick([[WEST.a1 - CORNER, WEST.b0 - 0.25], [W + CORNER, WEST.b0 - 0.25]], TOP, 1), brick([[W + CORNER, WEST.b1 + 0.2], [WEST.a1 - CORNER, WEST.b1 + 0.2]], TOP, 1),
    slab(E - 0.6, N + CORNER, E, S - CORNER, FLOOR, UNDER, SHADE), brick([[WEST.a1 - CORNER, WEST.b1], [WEST.a1, WEST.b1], [WEST.a1, 17.3]]), brick([[WEST.a1, 17.3], [JOINT, 17.3], [JOINT, 16.9]]),
  ];
}

function mainDoors(): RoofPart[] {
  const r = RECESS, c = MAIN.a, h = MAIN.half, F = side([r.a1, r.b], [r.a0, r.b]), front = side([c + h, -4.7], [c - h, -4.7]), edge = side([c + h + 0.1, -5.95], [c - h - 0.1, -5.95]), T = FLOOR;
  const words = 'THE RAMSAY WRIGHT ZOOLOGICAL LABORATORIES', size = (0.17 * 5.5) / textWidth(words, 0.17);
  const pane = (G: Face, s0: number, s1: number, n: number, y0: number, y1: number, b = 0.09): RoofPart[] => glazing(G, { s0, s1, y0, y1 }, n, 1, WHITE, LOBBY, { out: 0.06, bar: b });
  const railed = (G: Face, s0: number, s1: number, n: number, y1: number, b?: number): RoofPart[] => [...pane(G, s0, s1, n, T + 0.03, T + 1.02, b), G.slab(s0, s1, -0.05, 0.08, T + 1.02, 0.3, WHITE), ...pane(G, s0, s1, n, T + 1.32, y1, b)];
  const rail = (a: number): RoofPart[] => [...bar([[a, MAIN.edge + 0.3, T + 0.88], [a, -10.35, MAIN.platform.top + 0.85]], 0.06, 0.2, METAL), ...nearOnly([MAIN.edge + 0.2, -9.2, -10.25].map((b, i) => slab(a - 0.025, b - 0.025, a + 0.025, b + 0.025, 0.4, [T + 0.85, T + 0.4, MAIN.platform.top + 0.85][i]!, METAL)))];
  const ramp = (a0: number, y0: number, a1: number, y1: number, b0: number, b1: number, thick: number): RoofPart => ({ type: 'crystal', colour: CONCRETE, corners: [b0, b1].flatMap((b) => [on(a0, b, y0), on(a1, b, y1), on(a0, b, Math.max(-0.05, y0 - thick)), on(a1, b, Math.max(-0.05, y1 - thick))]) });
  const R = RAMP;
  return [
    ...railed(F, 0.25, 13.1, 9, HEAD), ...glazing(F, { s0: 0.25, s1: 13.1, y0: UPPER, y1: LINTEL }, 9, 1, FRAME, GLASS, { out: 0.06, bar: 0.07 }),
    ...railed(front, 0.12, 2 * h - 0.12, 6, T + 2.5, 0.12), ...railed(side([c + h, r.b - 0.1], [c + h, -4.7]), 0, 3.3, 2, T + 2.5), ...railed(side([c - h, -4.7], [c - h, r.b - 0.1]), 0, 3.3, 2, T + 2.5),
    slab(c - h + 0.1, -4.65, c + h - 0.1, r.b - 0.05, T, T + 2.55, SHADE), slab(c - h - 0.1, -5.95, c + h + 0.1, r.b - 0.05, T + 2.5, T + 2.92, WHITE),
    ...[c - h + 0.02, c + h - 0.2].map((a) => slab(a, -5.9, a + 0.18, -5.72, T, T + 2.55, WHITE)), edge.slab(0.12, 2 * h + 0.08, -0.03, 0.03, T + 2.55, 0.32, '#5a5350'),
    ...nearOnly(lettering(edge, 0.12 + (2 * h - 0.04 - 5.5) / 2, T + 2.63, size, words, WHITE, { t: 0.03, deep: 0.05, bold: 0.2 })),
    ...[-33.3, -30.4, -27.6].flatMap(rail),
    ramp(R.top, FLOOR, R.a0, R.y, R.b2, R.b3, 0.28), slab(R.a0, R.b0, R.a1, R.b3, 0, R.y, CONCRETE), ramp(R.foot, 0, R.a0, R.y, R.b0, R.b1, 1), ...[-22.5, -19].map((a) => slab(a - 0.2, R.b2 + 0.25, a + 0.2, R.b3 - 0.25, 0, 0.75, CONCRETE)),
    ...fence([[R.top, R.b3 - 0.06, FLOOR], [R.a0, R.b3 - 0.06, R.y], [R.a1 - 0.06, R.b3 - 0.06, R.y], [R.a1 - 0.06, R.b0 + 0.06, R.y], [R.a0, R.b0 + 0.06, R.y], [R.foot, R.b0 + 0.06, 0]]),
    ...fence([[R.top - 0.1, R.b2 + 0.06, FLOOR], [R.a0, R.b2 + 0.06, R.y], [R.a0, R.b1 - 0.06, R.y], [R.foot, R.b1 - 0.06, 0]]),
  ];
}
const steps = (): RoofPart[] => [
  prism([[MAIN.a0, MAIN.edge], [MAIN.a1, MAIN.edge], [MAIN.a1, RAMP.b2], [RAMP.top, RAMP.b2], [RAMP.top, N - LEDGE], [MAIN.a0, N - LEDGE]], 0, FLOOR, STONE), prism(LANDINGS[0]!.outline, 0, LANDINGS[0]!.top, STONE),
  slab(13.2, -42, 15.4 - LEDGE, -39.2, 0, FLOOR, STONE), slab(11.6, -13.6 + LEDGE, 14.9 - LEDGE, -10.2, 0, FLOOR, STONE), slab(11.6, -14, 14 - LEDGE, -13.6 + LEDGE, 0, FLOOR, STONE), slab(LINK.a1 + LEDGE, -9.6, 30.3, -5.5, 0, FLOOR, STONE),
  ...TREADS.map(({ outline, top }) => prism(outline, 0, top, STONE)),
];

function openStair(F: Face, reach: number, top: number, wallOut: number): RoofPart[] {
  const L = F.length, mid = (wallOut + reach) / 2, floors = range(6).map((i) => 6.5 + i * STOREY), deep = 0.95;
  const run = (s0: number, y0: number, s1: number, y1: number, t0: number, t1: number): RoofPart => F.solid([[s0, y0], [s1, y1], [s1, y1 - 0.3], [s0, y0 - 0.3]], t0, t1, SOFFIT);
  return [
    ...[...floors, ...floors.map((y) => y - STOREY / 2)].filter((y) => y < top - 0.8).map((y, i) => (i < floors.filter((f) => f < top - 0.8).length ? F.slab(0, deep, wallOut, reach, y - 0.28, 0.28, CONCRETE) : F.slab(L - deep, L, wallOut, reach, y - 0.28, 0.28, CONCRETE))),
    ...floors.filter((y) => y < top - 0.8).flatMap((y) => [run(L - deep, y - STOREY / 2, deep, y, wallOut, mid), ...(y + STOREY / 2 < top - 0.8 ? [run(deep, y, L - deep, y + STOREY / 2, mid, reach)] : [])]),
    F.slab(0, L, wallOut - 0.05, reach + 0.05, top - 0.35, 0.3, SOFFIT), F.slab(0.03, 0.13, wallOut, reach, 0, 2.55, BLACK), F.slab(L - 0.13, L - 0.03, wallOut, reach, 0, 2.55, BLACK),
    ...nearOnly([...[0, L - 0.09].flatMap((s) => [F.slab(s, s + 0.09, wallOut, wallOut + 0.1, 0, top - 0.3, METAL), ...floors.filter((y) => y < top).map((y) => F.slab(s, s + 0.06, wallOut, reach, y - 1.25, 0.2, BLACK))])]),
  ];
}

function attic(): RoofPart[] {
  const box = { a0: -48.6, b0: -1.2, a1: 47.7, b1: 15.6 }, plate = { a0: -50.1, b0: -2.8, a1: 49.3, b1: 17 }, well = { a0: 20, b0: 0.4, a1: 46.4, b1: 14 };
  const sides = [side([box.a1, box.b0], [box.a0, box.b0]), side([box.a0, box.b1], [box.a1, box.b1]), side([box.a0, box.b0], [box.a0, box.b1]), side([box.a1, box.b1], [box.a1, box.b0])];
  const ring = (q: typeof plate, y0: number, y1: number, colour: string): RoofPart[] => [slab(q.a0, q.b0, well.a0, q.b1, y0, y1, colour), slab(well.a0, q.b0, q.a1, well.b0, y0, y1, colour), slab(well.a0, well.b1, q.a1, q.b1, y0, y1, colour), slab(well.a1, well.b0, q.a1, well.b1, y0, y1, colour)];
  const e = 0.05;
  return [
    ...ring(box, TOP - 0.05, EAVES + 0.05, PANEL), ...ring(plate, EAVES, ATTIC - 0.06, SOFFIT), ...ring({ a0: plate.a0 + 0.2, b0: plate.b0 + 0.2, a1: plate.a1 - 0.2, b1: plate.b1 - 0.2 }, ATTIC - 0.1, ATTIC, GRAVEL),
    course([[plate.a1 + e, plate.b1 + e], [plate.a1 + e, plate.b0 - e], [plate.a0 - e, plate.b0 - e], [plate.a0 - e, plate.b1 + e], [plate.a1 + e, plate.b1 + e]], EAVES + 0.12, ATTIC + 0.05, 0.3, COPPER),
    ...sides.flatMap((F) => { const n = Math.round(F.length / MODULE), w = F.length / n; return [
      F.slab(0, F.length, -0.05, 0.05, TOP, 1.15, LOUVRE), ...range(n + 1).map((i) => F.slab(i * w - 0.09, i * w + 0.09, -0.05, 0.22, TOP, EAVES - TOP, CONCRETE)),
      ...nearOnly(range(5).map((i) => F.slab(0, F.length, 0, 0.11, TOP + 0.12 + i * 0.21, 0.07, SLAT))),
    ]; }),
    slab(well.a0, well.b0, well.a1, well.b1, TOP - 0.05, TOP + 0.02, MEMBRANE),
    ...([[21, 0.6, 46, 2], [21, 6.3, 46, 8.4], [21, 12.4, 46, 13.8], [44.6, 2, 46, 12.4]] as const).map(([a0, b0, a1, b1]) => slab(a0, b0, a1, b1, TOP + 0.5, TOP + 2.1, DUCT)),
    ...nearOnly([[24, 27.5, 31, 34.5, 38, 41.5].flatMap((a) => [slab(a, 0.55, a + 0.12, 2.05, TOP + 0.45, TOP + 2.15, METAL), slab(a, 6.25, a + 0.12, 8.45, TOP + 0.45, TOP + 2.15, METAL), slab(a, 12.35, a + 0.12, 13.85, TOP + 0.45, TOP + 2.15, METAL)]),
      fence([[48.8, -2.2, ATTIC], [-49.5, -2.2, ATTIC], [-49.5, 16.4, ATTIC], [48.8, 16.4, ATTIC], [48.8, -2.2, ATTIC]], METAL, 2.4, 1)].flat()),
    slab(-38.6, 4.9, -19.7, 16.6, ATTIC - 0.05, PENT - 0.2, BRICK), slab(-38.75, 4.75, -19.55, 16.75, PENT - 0.2, PENT, WHITE), slab(-38.4, 5.1, -19.9, 16.4, PENT - 0.1, PENT + 0.03, MEMBRANE), slab(-26.7, 5.6, -23.5, 15.4, PENT, 37.2, UNIT),
    ...[side([-19.7, 4.9], [-38.6, 4.9]), side([-38.6, 16.6], [-19.7, 16.6]), side([-38.6, 4.9], [-38.6, 16.6]), side([-19.7, 16.6], [-19.7, 4.9])].flatMap((F) => { const n = Math.round(F.length / MODULE); return range(n + 1).map((i) => F.slab((i * F.length) / n - 0.1, (i * F.length) / n + 0.1, -0.05, 0.12, ATTIC, PENT - 0.2 - ATTIC, CONCRETE)); }),
    slab(-30, 0.3, -17.2, 2, ATTIC, ATTIC + 2.1, DUCT), slab(-18.8, 2, -17.2, 6, ATTIC, ATTIC + 2.1, DUCT), slab(-30, 2, -28.4, 4.8, ATTIC, ATTIC + 2.1, DUCT), slab(-14.4, 0.7, -7.8, 8, ATTIC, ATTIC + 2.8, UNIT), slab(-2.9, 3.5, 4.7, 8, ATTIC, ATTIC + 2.5, METAL),
    slab(-14.5, 11.4, 7, 13, ATTIC + 0.4, ATTIC + 1.6, DUCT), slab(10.2, 2, 13.1, 11.8, ATTIC, ATTIC + 1.3, UNIT), slab(-47, 5.9, -42.7, 12.3, ATTIC, ATTIC + 2.2, UNIT), slab(15.2, 3, 16.8, 4.6, ATTIC, ATTIC + 1.6, DUCT),
    ...nearOnly([...range(11).flatMap((i) => [9.6, 10.6].map((b) => slab(-14 + i * 2, b, -13.65 + i * 2, b + 0.35, ATTIC, ATTIC + 1.5, METAL))), ...range(4).flatMap((i) => [10.6, 12.1].map((a) => slab(a, 2.6 + i * 2.4, a + 0.6, 3.2 + i * 2.4, ATTIC + 1.3, ATTIC + 2.5, DUCT)))]),
  ];
}

function westTop(): RoofPart[] {
  const { a0, b0, a1, b1 } = WEST, c = CORNER, d = 0.7, h = FINS_TOP - FINS, brick = (path: AB[]): RoofPart => course(path, FINS_TOP, TOP, 0.5, BRICK, MORTAR), panel = (path: AB[]): RoofPart => course(path, FINS, FINS_TOP, d, CONCRETE);
  const strip = (l: AB, r: AB, n: number): RoofPart[] => { const F = side(l, r); return [...glazing(F, { s0: 0, s1: F.length, y0: FINS + 0.1, y1: FINS_TOP }, n, 1, DARK_FRAME, GLASS, { out: 0.05, bar: 0.08 }), F.slab(0, F.length, 0, d + 0.02, FINS - 0.03, 0.1, CONCRETE), ...range(2 * n - 1).map((i) => F.slab(((i + 1) * F.length) / (2 * n) - 0.08, ((i + 1) * F.length) / (2 * n) + 0.08, 0.04, d - 0.04, FINS, h + 0.02, CONCRETE))]; };
  const shaft = (s0: number, s1: number, top: number): RoofPart[] => { const F = side([a1, b0], [a0, b0]), u0 = a1 - s1, u1 = a1 - s0; return [F.slab(u0, u1, 0.2, 2.1, 0, top, METAL), F.slab(u0 - 0.04, u1 + 0.04, 0.2, 2.14, top - 0.05, 0.12, WHITE), ...nearOnly(range(Math.floor(top)).slice(1).flatMap((y) => [F.slab(u0 - 0.012, u1 + 0.012, 0.3, 2.112, y, 0.03, '#8f9291')]))]; };
  const glasshouse = ([[-57.2, -39.8]] as const).map(([p, q]): RoofPart => ({
    type: 'crystal', colour: WHITE, glass: '#93a7a6', corners: [p, q].flatMap((a) => [on(a, 18.6, TOP - 0.3), on(a, 18.6, 30), on(a, 22, 27.9), on(a, 22, TOP - 0.3)]),
    bands: range(14).map((i) => { const a = p + ((i + 0.5) * (q - p)) / 14; return { from: on(a, 18.8, 29.88), to: on(a, 21.8, 28.02), width: (q - p) / 14 - 0.12 }; }),
  }));
  return [
    slab(a0 + d, b0 + d, a1, b1 - d, FINS - 0.05, FINS_TOP + 0.05, SHADE), slab(a0 + 0.4, b0 + 0.4, a1, b1 - 0.4, FINS_TOP, TOP - 0.35, MEMBRANE),
    brick([[a1, N], [a1, b0], [a1 - c, b0]]), brick([[a0 + c, b0], [a0, b0], [a0, b1], [a0 + c, b1]]), brick([[a1 - c, b1], [a1, b1], [a1, 17.3]]),
    panel([[a1, b0 + c], [a1, b0], [a1 - c, b0]]), panel([[a0 + c, b0], [a0, b0], [a0, b0 + c]]), panel([[a0, b1 - c], [a0, b1], [a0 + c, b1]]), panel([[a1 - c, b1], [a1, b1], [a1, b1 - c]]),
    ...strip([a0 + d, b0 + c], [a0 + d, b1 - c], 22), ...strip([a1 - d, N], [a1 - d, b0 + c], 6), ...strip([a1 - d, b1 - c], [a1 - d, 17.3], 2),
    ...shaft(-56.3, -53.95, 29.3), ...shaft(-44.4, -41.7, 29.3), ...glasshouse,
    slab(-56.2, -14.4, -54.7, 15, TOP - 0.4, TOP + 1.1, DUCT), slab(-54.7, -14.4, -42.3, -13, TOP - 0.4, TOP + 1.1, DUCT), slab(-55.8, -15.2, -54.4, -14.3, TOP + 0.1, TOP + 1.1, DUCT), slab(-43.7, -15.2, -42.3, -14.3, TOP + 0.1, TOP + 1.1, DUCT),
    slab(-54.3, -11.6, -51, -5.6, TOP - 0.4, TOP + 1.7, UNIT), slab(-43.7, -11.7, -40.8, -7.2, TOP - 0.4, TOP + 1.4, METAL), slab(-53.6, 0.8, -51.2, 6.2, TOP - 0.4, TOP + 1.3, UNIT),
    ...[[-55.2, 3.4], [-43.3, 2]].map(([a, w]) => side([a0 + c, b1 + 0.2], [a1 - c, b1 + 0.2]).slab(a! - w! / 2 - a0 - c, a! + w! / 2 - a0 - c, -0.02, 0.05, 21.3, 1.7, DARK_FRAME)),
    ...nearOnly([[a0 - 0.32, -14.2], [a0 - 0.32, -11.5], [a0 + 0.8, b0 - 0.35]].map(([a, b]) => slab(a!, b!, a! + 0.28, b! + 0.28, 26, 28.2, WHITE))),
  ];
}
const coping = (): RoofPart[] => {
  const o = 0.04, y = [TOP - 0.02, TOP + 0.08] as const, a = WEST.a1 + o;
  return [
    course([[E + o, S + o], [E + o, N - o], [a, N - o], [a, WEST.b0 - o], [W - o, WEST.b0 - o], [W - o, WEST.b1 + o], [a, WEST.b1 + o], [a, 17.3 + o], [JOINT, 17.3 + o], [JOINT, S + o], [E + o, S + o]], ...y, 0.4, METAL),
    slab(E, N + CORNER, E + 0.3, S - CORNER, ...y, METAL), slab(W + CORNER, WEST.b0 - 0.3, WEST.a1 - CORNER, WEST.b0, ...y, METAL), slab(W + CORNER, WEST.b1, WEST.a1 - CORNER, WEST.b1 + 0.24, ...y, METAL),
  ];
};

function wing(): RoofPart[] {
  const ledge = offset(WING, LEDGE), band = offset(WING, 0.05), court = side([14, -39], [14, -13.6]), from = 1.1, bay = (court.length - from) / 8;
  const foot = [COPPER_W, ...COPPER_N, COPPER_E, ...COPPER_S], head = offset(foot, -0.75), gap = offset(foot, -0.3), k = COPPER_N.length + 1, y0 = WING_TOP + 0.25, y1 = 7.95;
  const half = (pick: (i: number) => boolean): RoofPart => ({ type: 'crystal', colour: COPPER, corners: foot.flatMap((p, i) => (pick(i) ? [on(...p, y0), on(...head[i]!, y1)] : [])) });
  const joints = (l: AB, r: AB): RoofPart[] => { const F = side(l, r), n = Math.max(1, Math.round(F.length / 1.55)); return range(n).map((i) => F.slab(((i + 0.5) * F.length) / n - 0.035, ((i + 0.5) * F.length) / n + 0.035, -0.02, 0.02, FLOOR, 3.8, '#5e5143')); };
  const doors = (F: Face): RoofPart[] => [...glazing(F, { s0: 0.3, s1: F.length - 0.2, y0: FLOOR, y1: FLOOR + 2.2 }, 3, 1, FRAME, LOBBY, { out: 0.09, bar: 0.16 }), ...glazing(F, { s0: 0.3, s1: F.length - 0.2, y0: FLOOR + 2.2, y1: 5.15 }, 3, 1, FRAME, LOBBY, { out: 0.07, bar: 0.09 }),
    ...nearOnly([F.slab(0.35, F.length - 0.25, 0.05, 0.12, FLOOR + 0.95, 0.2, BLACK)])];
  const stairRail = (a0: number, a1: number, b: number): RoofPart[] => { const dir = Math.sign(a1 - a0); return [...bar([[a0 - dir * 1.3, b, FLOOR + 0.75], [a0, b, FLOOR + 0.75], [a1, b, 0.72]], 0.05, 0.4, BLACK), ...nearOnly([[a0 - dir * 1.2, FLOOR], [a0, FLOOR], [(a0 + a1) / 2, 0.6], [a1 - dir * 0.05, 0]].map(([a, y]) => slab(a! - 0.03, b - 0.03, a! + 0.03, b + 0.03, y!, y! + 0.95, METAL)))]; };
  return [
    prism(offset(WING, 0.09), 0, 0.5, SHADE), prism(ledge, 0.45, FLOOR, CONCRETE), course([...band, band[0]!].reverse(), 5.2, WING_TOP + 0.02, 0.4, WHITE),
    course([[27, -42.28], [15.32, -42.28], [15.32, -39.08], [13.92, -39.08], [13.92, -13.52], [14.82, -13.52], [14.82, -10.12]], WING_TOP, WING_TOP + 0.35, 0.3, STOP),
    prism(gap, WING_TOP - 0.05, y0 + 0.05, SHADE), half((i) => i <= k), half((i) => i === 0 || i >= k),
    ...nearOnly(foot.flatMap((p, i) => { const j = (i + 1) % foot.length, q = foot[j]!, n = Math.max(1, Math.round(Math.hypot(q[0] - p[0], q[1] - p[1]) / 0.65)), at = (r: readonly AB[], f: number): AB => [r[i]![0] + (r[j]![0] - r[i]![0]) * f, r[i]![1] + (r[j]![1] - r[i]![1]) * f];
      return range(n).map((m): RoofPart => { const u = at(foot, m / n), v = at(head, m / n), l = Math.hypot(q[0] - p[0], q[1] - p[1]), x = ((q[0] - p[0]) / l) * 0.025, z = ((q[1] - p[1]) / l) * 0.025, w = 0.06, nx = ((q[1] - p[1]) / l) * w, nz = (-(q[0] - p[0]) / l) * w;
        return { type: 'crystal', colour: SEAM, corners: ([[u, y0], [v, y1]] as const).flatMap(([[a, b], y]) => [-1, 1].flatMap((s) => [0, 1].map((o) => on(a + s * x + o * nx, b + s * z + o * nz, y)))) }; }); })),
    ...nearOnly([NORTH_ARC, SOUTH_ARC].flatMap((r) => r.slice(1).flatMap((q, i) => joints(q, r[i]!))).concat(joints([46, -25.8], [47.1, -36.2]), joints([47.1, -16.2], [46, -25.8]))),
    course([[13.93, -39 + from], [13.93, -13.62]], FLOOR, DADO, 0.2, GREY, GREY_MORTAR), ...[[DADO, 3.3], [3.3, 5.2]].flatMap(([p, q]) => glazing(court, { s0: from, s1: court.length - 0.05, y0: p!, y1: q! }, 16, 1, FRAME, GLASS, { out: 0.07, bar: 0.08 })),
    ...range(9).map((i) => court.slab(Math.min(from + i * bay, court.length - 0.14) - 0.14, Math.min(from + i * bay, court.length - 0.14) + 0.14, -0.05, 0.26, FLOOR, 3.85, CONCRETE)),
    ...doors(side([15.4, -42.2], [15.4, -39])), ...doors(side([14.9, -13.6], [14.9, -10.2])), ...glazing(side([31.5, -40.5], [31.5, -42.2]), { s0: 0.5, s1: 1.2, y0: FLOOR, y1: 5.2 }, 1, 3, FRAME, GLASS, { out: 0.06, bar: 0.07 }),
    ...[-41.95, -39.25].flatMap((b) => stairRail(13.2, 10.4, b)), ...[-13.9, -10.3].flatMap((b) => stairRail(11.6, 8.8, b)), ...[-9.5, -5.6].flatMap((b) => stairRail(30.3, 33.1, b)),
    slab(20, -19.6, 22.2, -17.4, WING_TOP, WING_TOP + 1.1, UNIT), slab(18.6, -30, 20, -28.6, WING_TOP, WING_TOP + 0.8, METAL),
  ];
}

function link(): RoofPart[] {
  const { a0, b0, a1, b1, top } = LINK, east = side([a1, b1], [a1, b0]), west = side([a0, -10.5], [a0, b1]), T = FLOOR, y1 = 4.7;
  const full = (F: Face, s0: number, s1: number, n: number): RoofPart[] => [...glazing(F, { s0, s1, y0: T, y1: T + 0.9 }, n, 1, FRAME, LOBBY, { out: 0.07, bar: 0.08 }), ...glazing(F, { s0, s1, y0: T + 0.9, y1 }, n, 1, FRAME, LOBBY, { out: 0.07, bar: 0.08 })];
  return [
    slab(a0 - LEDGE, b0, a1 + LEDGE, b1, 0.45, T, CONCRETE), slab(a0 - 0.03, b0, a1 + 0.03, b1, 0, 0.5, SHADE), slab(a0 - 0.35, b0 + 0.1, a1 + 0.35, b1 + 0.25, y1, top + 0.05, WHITE), slab(a0 - 0.1, b0 + 0.3, a1 + 0.1, b1, top, top + 0.09, GRAVEL),
    ...full(east, 0.1, 2.45, 2), ...full(east, 5.85, 7.8, 2), ...full(west, 0.1, west.length - 0.1, 6),
    ...glazing(east, { s0: 2.45, s1: 5.85, y0: T, y1: T + 2.2 }, 3, 1, FRAME, LOBBY, { out: 0.09, bar: 0.18 }), ...glazing(east, { s0: 2.45, s1: 5.85, y0: T + 2.2, y1 }, 3, 1, FRAME, LOBBY, { out: 0.07, bar: 0.08 }),
    ...nearOnly([east.slab(2.55, 5.75, 0.05, 0.13, T + 0.95, 0.22, BLACK), east.slab(5.95, 7.7, 0.05, 0.14, T + 1.5, 0.85, BLACK), ...['LABORATORIES', 'ZOOLOGICAL', 'RAMSAY WRIGHT'].flatMap((t, i) => lettering(east, 6.08, T + 1.6 + i * 0.23, 0.135, t, WHITE, { t: 0.14, deep: 0.05, bold: 0.2 }))]),
  ];
}

function back(): RoofPart[] {
  const F = side([SLAB.a0, 17.3], [JOINT, 17.3]), s = (a: number): number => a - SLAB.a0, D = DECK, yard = side([D.a0, D.b1], [D.a1, D.b1]), y = D.top;
  return [
    ...range(3).flatMap((i) => [...glazing(F, { s0: s(-32.2), s1: s(-30), y0: 15.31 + i * STOREY, y1: 16.95 + i * STOREY }, 2, 2, FRAME, GLASS, { out: 0.06, bar: 0.07 }), F.slab(s(-32.3), s(-29.9), -0.02, 0.1, 15.2 + i * STOREY, 0.11, CONCRETE)]),
    ...[2, 3].flatMap((i) => glazing(F, { s0: s(-15.4), s1: s(-14.8), y0: SILL + i * STOREY, y1: SILL + 1.68 + i * STOREY }, 1, 1, FRAME, GLASS, { out: 0.06, bar: 0.07 })), F.slab(s(-27.6), s(-26.8), -0.02, 0.06, 23.4, 0.8, LOUVRE),
    slab(BRIDGE.a0 - 0.05, 17.35, BRIDGE.a1 + 0.05, BRIDGE.b1, BRIDGE.top - 0.05, BRIDGE.top + 0.15, METAL),
    slab(D.a0 - 0.08, D.b0 - 0.1, D.a1 + 0.08, D.b1 + 0.08, 0, y, CONCRETE), ...[[D.a0, D.b0 + LEDGE, D.a0 + 0.2, D.b1], [D.a1 - 0.2, D.b0 + LEDGE, D.a1, D.b1], [D.a0, D.b1 - 0.2, D.a1, D.b1], [-1.5, D.b0 + LEDGE, -1.3, D.b1]].map(([p, q, u, v]) => slab(p!, q!, u!, v!, y - 0.05, y + 0.25, CONCRETE)),
    ...[[2, 6.5], [9, 13.5], [16, 20.5], [24.5, 29.5]].map(([p, q]) => yard.slab(p!, q!, -0.02, 0.13, 0.1, 1.85, BLACK)),
    slab(-8.2, 22.8, -1.9, 25.5, y, y + 2.4, WHITE), slab(7.7, 19, 18.6, 22, y, y + 2.6, METAL), slab(15.2, 24, 18.3, 26, y, y + 1.6, UNIT), slab(1, 24, 4, 26.5, y, y + 1.3, UNIT),
  ];
}

export default {
  osm: 'w9303310',
  name: 'Ramsay Wright Laboratories',
  wall: BRICK, roof: MEMBRANE, trim: FRAME, glass: GLASS,
  style: 'blank', surface: 'brick', mortar: MORTAR,
  wallColours: [{ parts: [ab(24, -7)], colour: FRAME }],
  roofParts: [
    ...windows(), ...base(), ...mainDoors(), ...steps(), ...coping(), ...attic(), ...westTop(),
    ...openStair(side([E, SCREEN_E.b1], [E, SCREEN_E.b0]), SCREEN_E.a0 - E, SCREEN_E.top, 0.25), ...openStair(side([SCREEN_N.a1, WEST.b0], [SCREEN_N.a0, WEST.b0]), WEST.b0 - SCREEN_N.b1, SCREEN_N.top, 0.25),
    ...wing(), ...link(), ...back(),
  ],
} satisfies BuildingProfile;
