import type { CrystalPoint } from '../appearance/parts/crystal.ts';
import type { StripWindow } from '../appearance/parts/strip-windows.ts';
import type { BuildingProfile, RoofPart } from '../appearance/profile.ts';
import { GAP, GLYPHS, lettering, textWidth } from './kit/lettering.ts';
import { nearOnly } from './kit/near-only.ts';
import { BRICK, CONCRETE, FLASHING, FRAME, GLASS, LETTER, OAK, ROOF } from './kit/new-college-materials.ts';
import type { Face } from './kit/stonework.ts';
import {
  ab, BACK, BRICK1, BRICK_TOP, c, CANOPY, CLAD, CLERESTORY, COURT, COURT_FINS, DECK, DOORS, e, E_WALL, EAST, EDGE, FASCIA, FLIGHT, HEAD, HURON, LINK, LINK_TOP, LINTEL, LOW, n, N_WALL, NORTH, PEN, PORCH_NE,
  rect, ROOF_BOX, SCREEN, SILL, STOREY, T0, T4, T5, T6, LIFT, w, wall, WING, W_END, YARD, type AB, type Line,
} from './kit/wetmore-hall-plan.ts';


const MORTAR = '#a28d7b', PANEL = '#bdb4a2', SOFFIT = '#b9b1a1', BLACK = '#1f1d1c', LOUVRE = '#4a423b', STEEL = '#b7bab9', STONE = '#a7a49d', PLINTH = '#b3b7b9', WHITE = '#d9d7d0', WOOD = '#8a5a3c';
const NET = '#7d8587', DIM = '#525d64', SHADE = '#2a2f33', FROSTED = '#7f8c86', METAL = '#5b504a', CLADDING = '#a5a39c';
const PANES = [GLASS, NET, DIM, GLASS, DIM, NET, SHADE] as const;

type Range = readonly [number, number];
const range = (k: number): number[] => Array.from({ length: k }, (_, i) => i);
const on3 = ([a, b]: AB, y: number): CrystalPoint => { const [x, z] = ab(a, b); return [x, y, z]; };
const prism = (at: readonly AB[], y0: number, y1: number, colour: string): RoofPart => ({ type: 'block', outline: at.map(([a, b]) => ab(a, b)), y: y0, height: y1 - y0, colour });
const slab = (a0: number, b0: number, a1: number, b1: number, y0: number, y1: number, colour: string): RoofPart => prism(rect(Math.min(a0, a1), Math.min(b0, b1), Math.max(a0, a1), Math.max(b0, b1)), y0, y1, colour);
const course = (path: readonly AB[], y0: number, y1: number, depth: number, colour: string, o: { brick?: boolean; closed?: boolean } = {}): RoofPart =>
  ({ type: 'wallCourse', path: path.map(([a, b]) => ab(a, b)), y: y0, height: y1 - y0, depth, colour, ...(o.brick ? { surface: 'brick', mortar: MORTAR } : {}), ...(o.closed === false ? { closed: false } : {}) });
const on = (L: Line, u0: number, u1: number, y0: number, y1: number, colour: string, out = 0, o: { brick?: boolean; closed?: boolean } = {}): RoofPart => course(L.cut(u0, u1, out), y0, y1, BACK + out + 0.05, colour, o);
const brick = (L: Line, u0: number, u1: number, y0: number, y1: number): RoofPart => on(L, u0, u1, y0, y1, BRICK, 0, { brick: true });
const fin = (L: Line, u0: number, u1: number, y0: number, y1: number, colour = CONCRETE, out = 0): RoofPart => on(L, u0, u1, y0, y1, colour, out, { closed: false });
const pipe = (p: CrystalPoint, q: CrystalPoint, r: number, colour: string, k = 5): RoofPart => {
  const d = [q[0] - p[0], q[1] - p[1], q[2] - p[2]] as const, l = Math.hypot(...d), [x, y, z] = [d[0] / l, d[1] / l, d[2] / l], h = Math.hypot(x, z);
  const u = h > 0.01 ? [z / h, 0, -x / h] as const : [1, 0, 0] as const, v = [y * u[2] - z * u[1], z * u[0] - x * u[2], x * u[1] - y * u[0]] as const;
  return { type: 'crystal', colour, corners: [p, q].flatMap((m) => range(k).map((i): CrystalPoint => { const t = (2 * Math.PI * (i + 0.5)) / k, g = r * Math.cos(t), f = r * Math.sin(t); return [m[0] + g * u[0] + f * v[0], m[1] + g * u[1] + f * v[1], m[2] + g * u[2] + f * v[2]]; })) };
};
const run = (points: readonly CrystalPoint[], r: number, colour: string): RoofPart[] => points.slice(1).map((q, i) => pipe(points[i]!, q, r, colour));
const bar = (F: Face, s0: number, s1: number, y0: number, y1: number, out: number, colour: string, from = -0.03): RoofPart & { type: 'crystal' } => F.solid([[s0, y0], [s1, y0], [s1, y1], [s0, y1]], from, out, colour);
const frame = (L: Line, u0: number, u1: number, out = 0): Face => { const p = L.at(u0, out), q = L.at(u1, out), i = L.at((u0 + u1) / 2, out - 5); return wall(p, q, i); };
const strip = (windows: StripWindow[], o: { bar?: number; deep?: number; colour?: string; glass?: string } = {}): RoofPart => ({ type: 'stripWindows', windows, colour: o.colour ?? FRAME, glass: o.glass ?? GLASS, ...(o.bar ? { bar: o.bar } : {}), ...(o.deep ? { deep: o.deep } : {}) });
function panes(L: Line, u0: number, u1: number, y0: number, y1: number, lights: readonly number[], glass?: string, out = 0.08 - BACK): StripWindow[] {
  const pts = L.cut(u0, u1, out), k = pts.length - 1, per = Math.max(1, Math.round(lights.length / k));
  return range(k).map((i) => ({ left: ab(...pts[i]!), right: ab(...pts[i + 1]!), y: y0, height: y1 - y0, lights: k > 1 ? lights.slice(i * per, (i + 1) * per) : [...lights], ...(glass ? { glass } : {}) }));
}
const box3 = (a: number, b: number, y0: number, y1: number, wa: number, wb: number, colour: string): RoofPart => slab(a - wa / 2, b - wb / 2, a + wa / 2, b + wb / 2, y0, y1, colour);

interface Storeys { L: Line; fins: readonly (number | readonly [at: number, width: number])[]; panels: readonly Range[]; corners: readonly number[]; from?: number; to?: number }
function storeys({ L, fins, panels, corners, from = 0, to = L.length }: Storeys, seed: number): RoofPart[] {
  const solid: (Range & { 0: number })[] = [...fins.map((f): Range => (typeof f === 'number' ? [f - 0.12, f + 0.12] : [f[0] - f[1] / 2, f[0] + f[1] / 2])), ...panels].sort((p, q) => p[0] - q[0]);
  const out: RoofPart[] = [], windows: StripWindow[] = [];
  for (const k of [0, 1, 2]) {
    const up = k * STOREY;
    out.push(on(L, from, to, BRICK_TOP + up, SILL + up, CONCRETE, 0.03), on(L, from, to, HEAD + up, LINTEL + up, CONCRETE, 0.03));
    for (const f of fins) { const [at, width] = typeof f === 'number' ? [f, 0.24] : f; out.push(fin(L, at - width / 2, at + width / 2, SILL + up, HEAD + up)); }
    for (const [p, q] of panels) out.push(fin(L, p, q, SILL + up, HEAD + up, PANEL, -0.1));
    let at = from;
    const gaps: Range[] = [];
    for (const [p, q] of [...solid, [to, to] as Range]) { if (p - at > 0.25) gaps.push([at, p]); at = Math.max(at, q); }
    gaps.forEach(([p, q], i) => {
      const cut = [p, ...corners.filter((g) => g > p + 0.05 && g < q - 0.05), q];
      cut.slice(1).forEach((v, j) => {
        const u = cut[j]!, wide = v - u, tone = PANES[(i * 5 + k * 3 + seed + j) % PANES.length]!;
        const lights = wide < 1.5 ? [1] : wide < 3.1 ? ((i + k) % 2 ? [1, 2] : [2, 1]) : wide < 4 ? [1, 2, 2, 1] : [1, 2, 2, 1];
        windows.push(...panes(L, u, v, SILL + up, HEAD + up, lights, tone));
      });
    });
  }
  for (const k of [1, 2]) out.push(brick(L, from, to, LINTEL + (k - 1) * STOREY, BRICK_TOP + k * STOREY));
  out.push(brick(L, from, to, LINTEL + 2 * STOREY, EDGE - 0.12), on(L, from, to, EDGE - 0.13, EDGE + 0.02, FLASHING, 0.06));
  return [...out, strip(windows)];
}
const spandrel = (L: Line, u0: number, u1: number, y0 = BRICK1): RoofPart => brick(L, u0, u1, y0, BRICK_TOP);
const fascia = (L: Line, u0: number, u1: number): RoofPart => on(L, u0, u1, FASCIA - 0.05, BRICK1, CONCRETE, 0.03);
const hung = (outline: readonly AB[]): RoofPart[] => [prism(outline, FASCIA, DECK - 0.1, SOFFIT), prism(outline, DECK - 0.1, DECK, ROOF)];

function pier(L: Line, u: number, width: number, sides: readonly (1 | -1)[], windows: StripWindow[]): RoofPart[] {
  const h = width / 2, g = 0.86;
  return [fin(L, u - h, u + h, 0, FASCIA), ...sides.flatMap((k) => {
    const [p, q] = k > 0 ? [u + h, u + h + g] : [u - h - g, u - h];
    windows.push(...panes(L, p, q, 1.82, FASCIA - 0.05, [1]), ...panes(L, p, q, 0.12, 1.0, [1], SHADE));
    return [fin(L, p, q, 1.0, 1.82, PANEL, -0.32), ...nearOnly([fin(L, p, q, 0, 0.12, PANEL, -0.3)])];
  })];
}
const leaves = (F: Face, s: number, y: number, wide = 1.8, tall = 2.25): RoofPart[] => {
  const t = 0.1, k = wide / 2;
  return [
    bar(F, s - k, s + k, y, y + tall, t, OAK),
    ...nearOnly([bar(F, s - 0.012, s + 0.012, y, y + tall, t + 0.01, BLACK), ...[-1, 1].flatMap((d) => [bar(F, s + d * 0.24 - 0.06, s + d * 0.24 + 0.06, y + 0.55, y + tall - 0.35, t + 0.012, BLACK), bar(F, s + d * 0.08 - 0.018, s + d * 0.08 + 0.018, y + 0.85, y + 1.3, t + 0.07, BLACK)]), bar(F, s - k, s + k, y, y + 0.22, t + 0.012, '#7f5530')]),
  ];
};
const three = (F: Face, s: number, y: number, size: number): RoofPart[] => {
  const h = 0.12 * size, put = (u0: number, u1: number, v0: number, v1: number): RoofPart => bar(F, s + u0 * size, s + u1 * size, y + v0 * size, y + v1 * size, 0.05, LETTER, 0);
  return [0, 0.5, 1].map((v) => put(v === 0.5 ? 0.15 : 0, 0.6, v - h / size, v + h / size)).concat([put(0.6 - (2 * h) / size, 0.6, 0, 1)]);
};
const lamp = (F: Face, s: number, y: number): RoofPart[] => nearOnly([bar(F, s - 0.13, s + 0.13, y - 0.13, y + 0.13, 0.26, LETTER), bar(F, s - 0.1, s + 0.1, y - 0.16, y - 0.12, 0.22, '#efe4c4')]);

const END = COURT.length;
const S_END = END - Math.hypot(5.5, 0.1);
function courtDoor(bay: Range, door: number, lights: readonly number[], name?: string): RoofPart[] {
  const [s0, s1] = bay, { deep, landing, steps, tread } = DOORS, F = frame(COURT, c(s0), c(s1), -deep), O = frame(COURT, c(s0), c(s1), 0.04), at = (s: number): number => ((s - s0) / (s1 - s0)) * F.length;
  const band = (o0: number, o1: number, y: number, colour: string): RoofPart => prism([COURT.at(c(s0), o0), COURT.at(c(s1), o0), COURT.at(c(s1), o1), COURT.at(c(s0), o1)], 0, y, colour);
  const rail = (s: number, o0: number): RoofPart[] => {
    const foot = COURT.at(c(s), 0.2 + (steps - 1) * tread + 0.1), head = COURT.at(c(s), 0.1), back = COURT.at(c(s), o0);
    return [...run([on3(foot, 0.92), on3(head, landing + 0.92), on3(back, landing + 0.92)], 0.022, STEEL), ...nearOnly([pipe(on3(foot, 0), on3(foot, 0.92), 0.02, STEEL), pipe(on3(head, landing), on3(head, landing + 0.92), 0.02, STEEL), pipe(on3(back, landing), on3(back, landing + 0.92), 0.02, STEEL)])];
  };
  const W: StripWindow[] = [{ left: ab(...COURT.at(c(s0), 0.07 - deep)), right: ab(...COURT.at(c(s1), 0.07 - deep)), y: landing, height: FASCIA - landing, lights, glass: SHADE }];
  const size = 0.2, text = name ?? '', half = textWidth(text, size) / 2, mid = O.length * 0.46;
  return [
    ...hung([COURT.at(c(s0), -BACK), COURT.at(c(s1), -BACK), COURT.at(c(s1), -deep - 0.1), COURT.at(c(s0), -deep - 0.1)]),
    band(-deep, 0.2, landing, STONE), ...range(steps - 1).map((i) => band(-0.4, 0.2 + (i + 1) * tread, (landing * (steps - 1 - i)) / steps, i % 2 ? STONE : '#b0ada6')),
    strip(W, { deep: 0.12 }), ...leaves(frame(COURT, c(s0), c(s1), 0.08 - deep), at(door), landing), ...nearOnly([bar(F, 0, F.length, landing + 2.27, landing + 2.35, 0.2, FRAME)]),
    ...rail(s0 + 0.35, -0.5), ...(name ? [] : rail(s1 - 0.25, -0.5)),
    ...(name ? nearOnly(lettering(O, mid - half, 3.95, size, text, LETTER, { bold: 0.24, deep: 0.05 })) : []), ...(name ? [mid - half - 0.4, mid + half + 0.4] : [O.length * 0.14, O.length * 0.86]).flatMap((s) => lamp(O, s, 4.06)),
  ];
}
const drum = (places: readonly Range[]): RoofPart[] => {
  const pts = places.map(([s, o]) => COURT.at(c(s), o));
  const lip = pts.map((p, i): AB => { const u = pts[Math.max(0, i - 1)]!, v = pts[Math.min(pts.length - 1, i + 1)]!, l = Math.hypot(v[0] - u[0], v[1] - u[1]); return [p[0] - ((v[1] - u[1]) / l) * 0.05, p[1] + ((v[0] - u[0]) / l) * 0.05]; });
  return [course(pts, 0, 1.72, 0.2, CONCRETE), course(lip, 1.68, 1.9, 0.28, CONCRETE), prism(pts, 0, 0.8, STONE)];
};
const courtyard = (): RoofPart[] => {
  const W: StripWindow[] = [], fins = COURT_FINS.map(c), south = (s: number): number => c(s);
  const LOUNGE: Range[] = [[59.0, 63.3], [63.9, 67.65], [68.25, 73.05], [73.7, 78.2]], DINING: Range[] = [[16.45, 21.15], [21.65, 26.65], [27.15, 32.5]];
  const dining: StripWindow[] = DINING.flatMap(([p, q]) => panes(COURT, c(p), c(q), 0.42, FASCIA - 0.05, [1, 1, 1, 1], DIM));
  const lounge: StripWindow[] = LOUNGE.flatMap(([p, q]) => panes(COURT, c(p), c(q), 0.98, FASCIA - 0.05, range(10).map(() => 1), SHADE)), low: StripWindow[] = LOUNGE.flatMap(([p, q]) => panes(COURT, c(p), c(q), 0.05, 0.42, [1, 1], FROSTED));
  return [
    ...storeys({ L: COURT, fins, corners: [W_END, S_END], panels: [[1.15, 3.85], [c(1.35), c(3.6)], [south(148), south(151.45)], [S_END + 1.0, END - 1.05]] }, 1),
    spandrel(COURT, 0, c(33.2)), brick(COURT, c(33.2), c(46.5), 0.12, BRICK_TOP), spandrel(COURT, c(46.5), END), fascia(COURT, 0, c(33.2)), fascia(COURT, c(46.5), END), ...nearOnly([on(COURT, c(33.2), c(46.5), 0, 0.14, PANEL, 0.02)]),
    fin(COURT, c(9.0), c(9.45), 0, FASCIA), ...((): RoofPart[] => { const F = frame(COURT, c(9.45), c(10.7), -BACK); return [bar(F, 0, F.length, 0, FASCIA, 0.04, BLACK), bar(F, 0.12, 1.05, 0, 2.15, 0.09, OAK), ...nearOnly([bar(F, 0.4, 0.8, 1.1, 1.9, 0.11, GLASS)])]; })(),
    on(COURT, c(10.7), c(15.95), 0.85, FASCIA, BRICK, -0.05, { brick: true }), on(COURT, c(10.7), c(15.95), 0, 0.86, STONE, 0),
    ...[16.2, 21.4, 26.9].map((s) => fin(COURT, c(s) - 0.25, c(s) + 0.25, 0, FASCIA)), fin(COURT, c(32.5), c(33.2), 0, FASCIA), ...DINING.map(([p, q]) => on(COURT, c(p), c(q), 0, 0.42, PANEL, -0.08)), strip(dining, { deep: 0.14 }),
    fin(COURT, c(46.5), c(47.3), 0, FASCIA), on(COURT, c(47.3), c(52.75), 0, 1.0, CONCRETE, -0.02), strip(panes(COURT, c(47.3), c(52.75), 1.0, FASCIA - 0.05, [1, 1, 1, 1], NET), { deep: 0.14 }), fin(COURT, c(52.75), c(53.65), 0, FASCIA),
    ...courtDoor(DOORS.west, 55.7, [1.1, 1, 0.9, 1.1], 'WETMORE HALL'), ...drum([[58.75, 0.1], [58.6, 0.8], [58.65, 1.5], [59.05, 2.1], [59.75, 2.5], [60.75, 2.5], [61.5, 2.15], [61.95, 1.5], [62.1, 0.8], [62.3, 0.1]]),
    fin(COURT, c(58.4), c(59.0), 0, FASCIA), ...[63.6, 67.95, 73.38].map((s) => fin(COURT, c(s) - 0.3, c(s) + 0.3, 0, FASCIA)), fin(COURT, c(78.2), c(78.8), 0, FASCIA), ...LOUNGE.map(([p, q]) => on(COURT, c(p), c(q), 0.42, 0.98, CONCRETE, -0.04)),
    strip(lounge, { deep: 0.32, bar: 0.09, colour: BLACK }), strip(low, { bar: 0.05 }),
    ...drum([[74.55, 0.1], [74.75, 0.8], [74.9, 1.5], [75.35, 2.15], [76.1, 2.5], [77.1, 2.5], [77.8, 2.1], [78.2, 1.5], [78.25, 0.8], [78.1, 0.1]]), ...courtDoor(DOORS.east, 82.0, [1.2, 0.7, 0.7, 1.9]),
    fin(COURT, c(83.5), c(83.95), 0, FASCIA), ...pier(COURT, c(83.72), 0.45, [1], W), ...[88.92, 93.08, 97.17, 101, 103.9, 107.6, 112.35, 117.15, 121.95, 126.7, 131.5, 136.4, 141, 145.7].flatMap((s) => pier(COURT, c(s), 0.4, [-1, 1], W)),
    course([COURT.at(c(150.45)), COURT.at(c(151)), COURT.at(c(151), -1.1)], 0, FASCIA, 0.4, CONCRETE), strip(W),
    ...((): RoofPart[] => { const F = wall([18.2, 49.7], [23.2, 49.7], [20, 45]), at = F.length - 1.0; return [strip([{ left: ab(22.1, 49.72), right: ab(23.05, 49.72), y: 1.9, height: 1.85 }, { left: ab(22.1, 49.72), right: ab(23.05, 49.72), y: 0.2, height: 0.85, glass: SHADE }]), bar(F, at - 0.1, at + 0.95, 1.05, 1.9, 0.14, PANEL)]; })(),
  ];
};

const FLOWERS = ['#c4473f', '#d9d2cf', '#a4517f', '#c96a55'] as const;
const bloom = (a: number, b: number, y: number, r: number, colour: string): RoofPart => ({ type: 'crystal', colour, corners: [on3([a - r, b], y), on3([a + r, b], y), on3([a, b - r], y - 0.02), on3([a, b + r], y), on3([a, b], y - r), on3([a + 0.02, b], y + r * 0.8)] });
const classic = (): RoofPart[] => {
  const T = NORTH.length, N = (a0: number, a1: number, out = 0): Face => frame(NORTH, n(a0), n(a1), out), brickTo = (a0: number, a1: number, y0: number, y1: number): RoofPart => brick(NORTH, n(a0), n(a1), y0, y1);
  const door = wall([33.75, T6.n], [32.3, T6.n], [33, -8]), F6 = wall([T6.e, T6.n], [T6.w, T6.n], [38, -9]), t6 = (a: number): number => T6.e - a;
  const BAYS: Range[] = [[16.9, 11.38], [10.92, 6.28], [5.82, 0.53]], G = N(5.82, 0.53, -BACK), white = (s: number, y: number, size: number, text: string): RoofPart[] => lettering(G, s - textWidth(text, size) / 2, y, size, text, '#e9e7e2', { bold: 0.2, t: 0.03, deep: 0.05 });
  return [
    ...storeys({ L: NORTH, corners: [n(35.1), n(-13.2)], fins: [[n(35.1) + 0.05, 0.75], ...[32.14, 29.51, 26.86, 21.42, 16.14, 13.54, 10.92, 8.34].map(n), [n(5.76), 0.42], ...[2.9, 0.35, -2.26, -4.88, -7.48, -10.08].map(n)], panels: [[1.35, n(35.1) - 0.33], [n(-13.2) + 1.05, T]] }, 3),
    spandrel(NORTH, 0, T), fascia(NORTH, 0, n(27.1)), brickTo(27.1, 16.9, 0.1, BRICK1 + 0.01), fascia(NORTH, n(16.9), n(-5.3)), ...hung(PORCH_NE),
    brickTo(33.7, 27.1, 0.1, 1.2), on(NORTH, n(33.7), n(27.1), 1.2, 1.36, CONCRETE, 0.03), fin(NORTH, n(33.7), n(33.2), 1.36, FASCIA), fin(NORTH, n(27.45), n(27.1), 1.36, FASCIA), strip(panes(NORTH, n(33.2), n(27.45), 1.36, FASCIA - 0.05, [1, 1], DIM), { deep: 0.14, bar: 0.1 }),
    bar(door, 0.18, 1.2, 0, 2.3, 0.05, FRAME), bar(door, 0.26, 1.12, 0, 2.2, 0.1, OAK), ...nearOnly([bar(door, 0.3, 0.42, 1.0, 1.2, 0.14, BLACK)]), slab(33.72, -19.6, 34.3, -18.3, 0, 1.15, CONCRETE), ...nearOnly([slab(33.66, -19.66, 34.36, -18.24, 1.12, 1.27, CONCRETE), box3(34.1, -16.6, FASCIA - 0.12, FASCIA, 0.4, 0.4, '#efe4c4')]),
    ...nearOnly([on(NORTH, n(33.7), n(16.9), 0, 0.12, STONE, 0.02), bar(N(18.42, 17.15), 0, 1.27, 1.35, 2.01, 0.03, PANEL), ...[23.7, 23.28].map((a) => bar(N(a, a - 0.36), 0, 0.36, 1.75, 2.2, 0.03, WHITE))]),
    brickTo(16.9, -0.4, 0.1, 1.2), on(NORTH, n(16.9), n(-0.4), 1.2, 1.42, CONCRETE, 0.03), fin(NORTH, n(16.9), n(16.25), 1.36, FASCIA), ...[11.15, 6.05].map((a) => fin(NORTH, n(a) - 0.23, n(a) + 0.23, 1.36, FASCIA)), fin(NORTH, n(0.53), n(-0.4), 0, FASCIA),
    strip(BAYS.flatMap(([p, q]) => panes(NORTH, n(Math.min(p, 16.25)), n(q), 1.42, FASCIA - 0.05, [1, 1], DIM)), { deep: 0.14, bar: 0.1 }),
    ...nearOnly([slab(16.2, N_WALL + 0.02, 0.6, N_WALL + 0.34, 1.4, 1.58, '#4f6a3c'), ...range(66).flatMap((i) => { const a = 16.08 - i * 0.235, r = 0.13 + ((i * 5) % 4) * 0.012; return Math.abs(a - 11.15) < 0.3 || Math.abs(a - 6.05) < 0.3 ? [] : [bloom(a, N_WALL + 0.12 + ((i * 7) % 5) * 0.035, 1.62 + ((i * 3) % 4) * 0.05, r, FLOWERS[(i * 5 + Math.floor(i / 7)) % FLOWERS.length]!)]; }),
      ...white(4.0, 3.2, 0.13, 'WETMORE'), ...white(4.0, 3.0, 0.13, 'HALL'), ...white(4.0, 2.8, 0.13, 'RESIDENCE'), ...white(4.0, 2.4, 0.22, '2I'), ...white(4.0, 2.12, 0.2, 'CLASSIC'), ...white(4.0, 1.84, 0.2, 'AVENUE')]),
    bar(F6, 0, t6(36.85), 0, 3.6, 0.06, CONCRETE), strip([{ left: F6.at(t6(39.33), 0.07), right: F6.at(t6(37.35), 0.07), y: 2.6, height: 0.62, lights: [1, 1, 1] }]), bar(F6, t6(41.42), t6(39.78), 0, 2.5, 0.1, BLACK), bar(F6, t6(41.1), t6(40.2), 0.02, 2.3, 0.14, OAK),
    ...nearOnly([...[0.9, 1.75, 2.6].flatMap((y) => [39.3, 38.4, 37.5].filter((a) => y < 2.5 || a > 39.35).map((a) => bar(F6, t6(a) - 0.03, t6(a) + 0.03, y - 0.03, y + 0.03, 0.068, '#8d8576'))), bar(F6, t6(39.35), t6(38.95), 1.15, 1.65, 0.08, WHITE)]),
    ...((): RoofPart[] => { const F = wall([T0.e, T0.n], [T0.w, T0.n], [-16, -12]), s = (a: number): number => T0.e - a; return [7.85, 10.7].flatMap((y) => [bar(F, s(-17.75), s(-19.9), y, y + 1.05, 0.05, CONCRETE), strip([{ left: F.at(s(-17.95), 0.05), right: F.at(s(-19.7), 0.05), y: y + 0.18, height: 0.7, lights: [1, 1] }])]); })(),
  ];
};

const huron = (): RoofPart[] => {
  const T = EAST.length, E = (b0: number, b1: number, out = 0): Face => frame(EAST, e(b0), e(b1), out);
  const S = wall([HURON.w, 35.33], [E_WALL, 35.33], [46, 30]), D = wall([T5.e, 35.3], [T5.e, HURON.n], [40, 33]), lit = (F: Face, s: number): RoofPart[] => [...three(F, s, 3.92, 0.25), ...lettering(F, s + 0.21, 3.92, 0.25, '00 HURON ST', LETTER, { bold: 0.24, deep: 0.05 })];
  const P = wall([T5.e, T5.s], [T5.e, T5.n], [42, 37]), p = (b: number): number => T5.s - b, SF = wall([T5.w, T5.s], [T5.e, T5.s], [42, 37]);
  const windows = [...([[31.68, 27.25], [26.9, 24.75], [24.45, 19.85], [19.55, 14.95], [14.65, 10.05], [9.75, 5.15]] as Range[]).flatMap(([p0, q]) => panes(EAST, e(p0), e(q), 2.42, FASCIA - 0.05, p0 - q > 3 ? [1, 2, 2, 1] : [1, 1], DIM)), ...([[4.82, 3.8], [0.93, -0.22], [-0.52, -1.42], [-3.1, -4.05]] as Range[]).flatMap(([p0, q]) => panes(EAST, e(p0), e(q), 2.42, FASCIA - 0.05, [1], DIM))];
  return [
    ...storeys({ L: EAST, corners: [e(35.3), e(-11.2)], fins: [[e(35.3) + 0.15, 0.8], ...[31.82, 29.5, 27.1, 24.62, 19.72, 14.82, 12.35, 9.9, 4.97, -0.37, -2.92, -5.5, -8.17].map(e), [e(-11.2), 0.6]], panels: [[1.25, e(35.3) - 0.25], [e(-11.2) + 0.3, T - 1.35]] }, 5),
    spandrel(EAST, 0, T), fascia(EAST, 0, T),
    brick(EAST, e(32.0), e(-8.1), 0.3, 2.27), on(EAST, e(32.0), e(-8.1), 2.27, 2.42, CONCRETE, 0.03), on(EAST, e(32.0), e(-8.1), 0, 0.32, STONE, 0.02), fin(EAST, e(32.3), e(31.95), 0, FASCIA), strip(windows, { bar: 0.09 }),
    ...[27.08, 24.6, 19.7, 14.8, 9.9, 4.98, -0.37].map((b) => fin(EAST, e(b) - 0.15, e(b) + 0.15, 2.42, FASCIA)), ...([[3.8, 0.93], [-1.42, -3.1], [-4.05, -8.1]] as Range[]).map(([b0, b1]) => fin(EAST, e(b0), e(b1), 2.42, FASCIA, PANEL, -0.1)), fin(EAST, e(-8.1), e(-8.6), 0, FASCIA), fin(EAST, e(-8.6), e(-11.1), 0, FASCIA, BLACK, -BACK + 0.03), fin(EAST, e(-11.2) + 0.1, T, 0, FASCIA, BLACK, -BACK + 0.03),
    ...nearOnly([...[3.0, 1.8, -2.2, -4.9, -5.9, -6.9].flatMap((b) => [2.75, 3.45].map((y) => { const F = E(b + 0.5, b - 0.5, -0.1); return bar(F, 0.47, 0.53, y - 0.03, y + 0.03, 0.012, '#8d8576'); })), ...((): RoofPart[] => { const F = E(9.4, 8.8); return [bar(F, 0, 0.6, 1.3, 1.75, 0.02, LOUVRE)]; })()]),
    ...hung(rect(HURON.w, HURON.n, E_WALL - BACK, 35.3 - BACK)), bar(D, 0.05, D.length - 0.02, HURON.riser * 10, FASCIA, 0.03, BLACK), ...leaves(D, 1.72, HURON.riser * 10, 2.0, 2.35), strip([{ left: D.at(0.1, 0.03), right: D.at(0.6, 0.03), y: 1.4, height: 2.3 }, { left: D.at(2.85, 0.03), right: D.at(3.25, 0.03), y: 1.4, height: 2.3 }], { glass: SHADE }),
    ...nearOnly([...lit(S, 1.05), ...lit(E(35.3, 32.1, 0.03), 0.18), ...[33, 34.4].map((b) => box3(46.4, b, FASCIA - 0.14, FASCIA, 0.34, 0.34, '#efe4c4')), ...((): RoofPart[] => { const F = E(31.7, 31.4); return [bar(F, 0, 0.3, 1.45, 1.85, 0.03, WHITE), bar(P, p(35.9), p(35.6), 2.2, 2.65, 0.03, WHITE)]; })()]),
    ...FLIGHT.map(([a, b], i) => slab(HURON.w, i > 5 ? HURON.n : HURON.side, a, b, 0, HURON.riser * (i + 1), i % 2 ? STONE : '#b0ada6')),
    ...((): RoofPart[] => {
      const y = (i: number): number => HURON.riser * i, S3 = (a: number, b: number, h: number): CrystalPoint => on3([a, b], h), rail = (pts: readonly (readonly [a: number, b: number, step: number])[]): RoofPart[] => [...run(pts.map(([a, b, k]) => S3(a, b, y(k) + 0.92)), 0.024, STEEL), ...nearOnly(pts.map(([a, b, k]) => pipe(S3(a, b, y(k)), S3(a, b, y(k) + 0.92), 0.02, STEEL)))];
      return [
        ...rail([[44.65, 38.95, 0], [44.65, 37.35, 5], [44.65, 36.3, 6], [44.65, 35.15, 9]]), ...rail([[46.2, 38.95, 0], [46.2, 37.35, 5], [46.2, 36.9, 6]]), ...rail([[50.32, 39.02, 0], [49.06, 37.38, 5]]), ...rail([[47.6, 35.6, 8], [46.9, 34.75, 10]]),
        ...rail([[50.35, 34.4, 0], [49.1, 34.4, 5], [48.5, 34.4, 6], [47.0, 34.4, 10]]), ...rail([[50.35, 32.65, 0], [49.1, 32.65, 5], [48.5, 32.65, 6]]),
      ];
    })(),
    bar(P, p(39.9), p(36.4), 0, 0.95, 0.04, PLINTH), bar(P, p(36.45), p(35.3), 0, 1.55, 0.04, PLINTH), bar(P, p(40.95), p(39.98), 3.55, 14.3, 0.05, CONCRETE), strip([3.75, 6.42, 9.09, 11.76].map((y) => ({ left: P.at(p(40.7), 0.05), right: P.at(p(40.24), 0.05), y, height: 2.33 })), { bar: 0.05 }),
    ...[P, SF].flatMap((F) => { const right = F === SF, l = F.length, k = right ? l - 2.6 : 0, m = right ? l : 1.7; return [bar(F, k - (right ? 0 : 0.05), m + (right ? 0.05 : 0), 2.85, 3.6, 0.06, CONCRETE), bar(F, k + 0.05, m - 0.05, 0.35, 2.86, 0.03, BLACK), right ? bar(F, k, k + 0.3, 0, 2.86, 0.06, CONCRETE) : bar(F, m - 0.35, m, 0, 2.86, 0.06, CONCRETE), bar(F, k, m, 0, 0.36, 0.05, CONCRETE), ...nearOnly(range(right ? 10 : 6).map((i) => { const u = right ? k + 0.42 + i * 0.21 : 0.12 + i * 0.21; return bar(F, u, u + 0.06, 0.36, 2.85, 0.09, LOUVRE); }))]; }),
    slab(42.2, 42.0, 44.2, 42.5, 0, 0.32, CONCRETE), ...nearOnly(range(5).map((i) => slab(41.9, 41.95 + i * 0.125, 44.5, 42.05 + i * 0.125, 0.32, 0.42, WOOD))),
  ];
};
const wing = (): RoofPart[] => {
  const T = WING.length, W: StripWindow[] = [], F = wall([23.75, 50.72], [30.4, 50.72], [27, 45]);
  return [
    ...storeys({ L: WING, corners: [w(51.4), w(35.45)], fins: [48.1, 45.56, 43.03, 40.52, 38.0].map(w), panels: [[1.25, 3.95], [w(51.4) + 1.0, w(48.9)], [w(35.45) + 1.2, T]] }, 2),
    spandrel(WING, 0, T), fascia(WING, 0, T), ...[45.65, 40.6].flatMap((b) => pier(WING, w(b), 0.4, [-1, 1], W)), pier(WING, w(50.9), 0.4, [1], W)[0]!, strip(W),
    bar(F, 0, F.length, EDGE - 0.12, EDGE + 0.02, 0.06, FLASHING, -0.4), bar(F, 0, F.length, DECK - 0.02, EDGE - 0.12, 0, BRICK, -0.3), bar(F, 1.2, 2.4, 0, 2.3, 0.05, FRAME), bar(F, 1.3, 2.3, 0.03, 2.2, 0.1, OAK),
  ];
};

const crown = (r: { w: number; n: number; e: number; s: number; top: number }, deep = 0.3): RoofPart[] => {
  const o = 0.06, ring: AB[] = [[r.w - o, r.s + o], [r.e + o, r.s + o], [r.e + o, r.n - o], [r.w - o, r.n - o], [r.w - o, r.s + o]];
  return [course(ring, r.top - 0.05, r.top + 0.14, deep, FLASHING)];
};
const louvre = (F: Face, s0: number, s1: number, y0: number, y1: number): RoofPart[] => [bar(F, s0, s1, y0, y1, 0.03, LOUVRE), ...nearOnly(range(Math.floor((y1 - y0) / 0.16)).map((i) => bar(F, s0 + 0.04, s1 - 0.04, y0 + 0.08 + i * 0.16, y0 + 0.13 + i * 0.16, 0.06, '#6d6259')))];
const towers = (): RoofPart[] => {
  const capped = (p: readonly AB[], y: number): RoofPart => course([...p, p[0]!], y - 0.05, y + 0.1, 0.3, FLASHING);
  const back = wall([-39, -9.5], [-47, -9.5], [-43, -5]), west = wall([-47, -11.8], [-59, -11.8], [-52, -5]), t4 = wall([T4.w, T4.n], [T4.w, T4.s], [-34, -8]), t6 = wall([T6.e, T6.s], [T6.e, T6.n], [38, -9]);
  return [
    ...[T0, T4, T5, T6, LIFT].flatMap((r) => crown(r)), course([[T0.w + 0.1, SCREEN.b - 0.05], [T4.e - 0.1, SCREEN.b - 0.05]], SCREEN.top - 0.04, SCREEN.top + 0.14, 0.55, FLASHING),
    course([[-62.1, -11.8], [-62.1, -10.95]], 0, EDGE, 0.35, CONCRETE), course([[21.42, 55.78], [22.28, 56.06]], 0, EDGE, 0.35, CONCRETE),
    ...([[[-39, -9.5], [-47, -9.5]], [[-47, -11.8], [-56.3, -11.8], [-56.3, -11.0], [-59.1, -11.0]]] as AB[][]).map((p) => course(p, DECK - 0.05, EDGE, 0.35, BRICK, { brick: true })), course([[-39, -9.45], [-47.05, -9.45], [-47.05, -11.86], [-56.36, -11.86], [-56.36, -11.06], [-59.1, -11.06]], EDGE - 0.1, EDGE + 0.04, 0.45, FLASHING), capped([[23.05, 49.7], [21.45, 55.8], [22.25, 56.05], [23.8, 50.8], [23.8, 49.7]], EDGE),
    ...louvre(back, 1.2, 3.4, 12.0, 13.2), ...louvre(west, 1.0, 3.6, 11.9, 13.1), ...louvre(t4, 1.0, 3.2, 14.6, 15.9), ...louvre(t6, 1.5, 3.3, 14.8, 16.0),
    bar(back, 6.9, 7.8, 7.6, 13.0, 0.05, CONCRETE), strip([8.0, 10.6].map((y) => ({ left: back.at(7.05, 0.05), right: back.at(7.65, 0.05), y, height: 2.1 })), { bar: 0.05 }),
    slab(-17.4, -10.7, -14.4, -9.0, DECK, 15.4, BRICK), slab(-17.5, -10.7, -14.3, -8.9, 15.4, 15.55, FLASHING), ...range(5).map((i) => slab(-28.2 + i * 1.15, -9.6, -27.6 + i * 1.15, -7.2, DECK, DECK + 0.45, WHITE)),
    ...nearOnly([[-50, -7], [-44, -4.5], [-36, -2], [-31.5, 0.5], [-24, -4], [-12, -12], [-4, -14.5], [6, -11], [14, -14], [24, -9], [38, -4], [42, 6], [43, 18], [37, 15], [32, 30], [28, 40], [22, 46], [32, 47]].map(([a, b]) => box3(a!, b!, DECK, DECK + 0.5, 0.4, 0.4, STEEL))),
    prism([[3.5, -11], [33.5, -7.6], [33.5, -7], [3.5, -10.4]], DECK, DECK + 0.35, '#8f8b84'), slab(E_WALL - 0.4, 12.2, 34.9, 12.5, DECK, DECK + 0.25, FLASHING), slab(-0.3, N_WALL + 0.4, 0, -7.6, DECK, DECK + 0.25, FLASHING),
  ];
};

const lowWing = (): RoofPart[] => {
  const { n: b0, edge, e: a1, eastEdge, porch } = LOW, F = wall([a1, b0], [LOW.w, b0], [-20, -15]), at = (a: number): number => a1 - a, SOFF = 3.52;
  const D = wall([porch, -18.5], [porch, b0 + 0.4], [-12, -20]), Eo = wall([eastEdge, N_WALL], [eastEdge, edge], [-12, -20]);
  const slit = (a: number, q: number, k: number): RoofPart[] => [bar(F, at(a), at(q), 2.96, SOFF, 0.03, CONCRETE), strip([{ left: F.at(at(a - 0.14), 0.03), right: F.at(at(q + 0.14), 0.03), y: 3.1, height: 0.42, lights: range(k).map(() => 1), glass: SHADE }], { bar: 0.05 })];
  const clear = CLERESTORY, C = wall([clear.e, clear.n], [clear.w, clear.n], [-37, -12]), k = (a: number): number => clear.e - a, posts = [-25.9, -31.85, -37.78, -43.7, -48.5];
  const S = wall([-49.2, LOW.back], [-79.4, LOW.back], [-60, -15]), s = (a: number): number => -49.2 - a, step = wall([-79.45, LOW.back], [-79.6, -19.2], [-75, -20]), front = wall([-79.6, -19.2], [-85, -19.2], [-82, -10]), west = wall([-85, -19.2], [-85, 5.7], [-80, -5]);
  const metal: AB[] = [[eastEdge, N_WALL], [eastEdge, edge], [LOW.w - 0.1, edge]], edgeWest: AB[] = [[LOW.w, LOW.back - 0.08], [-79.5, LOW.back - 0.08], [-79.7, -19.28], [-85.08, -19.28], [-85.08, 5.7]];
  return [
    course(metal, SOFF, 4.12, 0.75, CONCRETE), course(metal.map(([a, b], i): AB => [a + (i < 2 ? 0.05 : 0), b - (i > 0 ? 0.05 : 0)]), 4.1, 4.34, 0.6, FLASHING), course(metal.map(([a, b], i): AB => [a + (i < 2 ? 0.1 : 0), b - (i > 0 ? 0.1 : 0)]), 4.34, 4.54, 0.6, FLASHING), slab(porch, b0 + 0.2, eastEdge - 0.3, N_WALL, SOFF, 4.12, SOFFIT),
    strip([{ left: D.at(0, 0.02), right: D.at(D.length, 0.02), y: 0, height: SOFF, lights: [1.2, 0.95, 0.95, 1.2], glass: SHADE }], { deep: 0.1 }), ...leaves(D, D.length / 2, 0.02, 1.85, 2.3), fin(NORTH, n(-0.4), n(porch), 0, FASCIA, BLACK, -BACK + 0.03),
    ...nearOnly([...lettering(Eo, (Eo.length - textWidth('2I CLASSIC AVE', 0.27)) / 2, 3.68, 0.27, '2I CLASSIC AVE', LETTER, { bold: 0.24, deep: 0.05 }), box3(-3.8, -21, SOFF - 0.12, SOFF, 0.4, 0.4, '#efe4c4')]),
    ...slit(-4.95, -9.6, 3), ...slit(-9.62, -13.9, 3), ...slit(-17.0, -25.7, 5), ...slit(-31.3, -36.8, 3), ...slit(-37.2, -42.7, 3),
    ...nearOnly([-14.6, -31.0, -43.6].map((a) => bar(F, at(a), at(a - 0.1), 0, SOFF, 0.1, METAL)).concat([bar(F, at(-20.6), at(-21.2), 1.0, 1.5, 0.22, '#8f8f8a'), bar(F, at(-22.4), at(-23.0), 0.5, 1.2, 0.3, '#8f8f8a'), bar(F, at(-26.8), at(-27.3), 1.4, 1.75, 0.03, '#b23b34')])),
    bar(F, at(-44.55), at(-48.95), 0.9, SOFF, 0.03, CONCRETE), strip([{ left: F.at(at(-44.75), 0.03), right: F.at(at(-48.7), 0.03), y: 1.1, height: SOFF - 1.1, lights: range(10).map(() => 1), glass: SHADE }], { deep: 0.28, bar: 0.08, colour: BLACK }),
    ...posts.map((a) => bar(C, k(a) - 0.2, k(a) + 0.2, LOW.top, 7.0, 0.42, CONCRETE)), bar(C, 0, C.length, 7.0, 7.5, 0.42, CONCRETE), strip(posts.slice(1).map((a, i) => ({ left: C.at(k(posts[i]!) + 0.2, 0), right: C.at(k(a) - 0.2, 0), y: LOW.top + 0.15, height: 2.7, lights: [1, 1], glass: DIM })), { bar: 0.1 }),
    course([[clear.e + 0.08, clear.s - 1.6], [clear.e + 0.08, clear.n - 0.5], [clear.w - 0.08, clear.n - 0.5], [clear.w - 0.08, -11.8]], 7.45, 7.9, 0.75, FLASHING), ...([[[clear.e, -11.2], [clear.e, clear.n]], [[clear.w, clear.n], [clear.w, -11.8]]] as AB[][]).map((q) => course(q.map(([a, b]): AB => [a + (a > -30 ? 0.04 : -0.04), b]), LOW.top, 7.46, 0.2, CLADDING)),
    course(edgeWest, 3.95, 4.32, 0.5, FLASHING), ...[-50.05, -52.18].map((a) => bar(S, s(a) - 0.6, s(a) + 0.6, 0, 2.3, 0.05, BLACK)), ...([[-56.4, -59.35], [-62.3, -65.3], [-68.2, -71.2], [-74, -77]] as Range[]).flatMap(([p, q]) => [bar(S, s(p), s(q), 0.15, 1.42, 0.06, CONCRETE), strip([{ left: S.at(s(p) + 0.2, 0.06), right: S.at(s(q) - 0.2, 0.06), y: 0.35, height: 0.9, lights: [1, 1], glass: SHADE }])]),
    bar(front, 0.05, 0.4, 0, 2.35, 0.08, CONCRETE), bar(front, 0.05, 2.0, 2.2, 2.4, 0.08, CONCRETE), bar(front, 0.4, 2.0, 0, 2.2, 0.03, BLACK), bar(front, 0.45, 0.95, 0, 2.15, 0.06, '#9b9c98'), ...nearOnly([bar(front, 1.0, 1.05, 0, 2.15, 0.07, STEEL), bar(step, 0.9, 1.15, 1.6, 2.0, 0.02, WHITE), front.solid([[2.4, 2.35], [4.9, 2.35], [4.9, 2.75], [2.4, 2.75]], 0.0, 0.9, '#6b3f34')]),
    bar(west, 4, 7, 1.0, 1.9, 0.04, CONCRETE), strip([{ left: west.at(4.2, 0.04), right: west.at(6.8, 0.04), y: 1.15, height: 0.6, lights: [1, 1], glass: SHADE }]),
    ...((): RoofPart[] => { const { w: a0, n: b2, e: a2, s: b3, top } = CLAD, ring: AB[] = [[a2, b2 - 0.12], [a0 - 0.12, b2 - 0.12], [a0 - 0.12, b3]], W = wall([a0 - 0.12, b2], [a0 - 0.12, b3], [-85, 1]); return [course(ring, 3.1, top - 0.25, 0.3, CLADDING), course(ring, top - 0.27, top + 0.1, 0.35, FLASHING), bar(W, 0.7, 1.35, 3.6, 6.2, 0.04, SHADE), bar(W, 4.6, 5.25, 4.6, 6.2, 0.04, SHADE), ...nearOnly([4.0, 4.85, 5.7].map((y) => course(ring.map(([a, b]): AB => [a - 0.01, b - 0.01]), y, y + 0.03, 0.2, '#8a8882')))]; })(),
    ...((): RoofPart[] => { const { w: a0, n: b2, e: a2, s: b3, top } = ROOF_BOX, ring: AB[] = [[a0 - 0.05, b3 + 0.05], [a2 + 0.05, b3 + 0.05], [a2 + 0.05, b2 - 0.05], [a0 - 0.05, b2 - 0.05], [a0 - 0.05, b3 + 0.05]]; return [course(ring, LOW.top, top - 0.1, 0.2, CLADDING), course(ring.map(([a, b]): AB => [a + Math.sign(a + 53) * 0.08, b + Math.sign(b + 14.7) * 0.08]), top - 0.12, top + 0.1, 0.3, CONCRETE)]; })(),
    course([[PEN.w - 0.05, PEN.n - 0.05], [PEN.w - 0.05, PEN.s + 0.05], [-85, PEN.s + 0.05]], PEN.top - 0.05, PEN.top + 0.12, PEN.t + 0.1, CONCRETE), slab(-89.2, -19.0, -85.4, -18.88, 0, 2.2, '#8d8375'), ...nearOnly(range(5).map((i) => slab(-89.25 + i * 0.95, -19.06, -89.13 + i * 0.95, -18.84, 0, 2.3, '#7a7063'))),
  ];
};

const link = (): RoofPart[] => {
  const p = [LINK[1]!, LINK[2]!, LINK[3]!] as const, inside: AB = [-57, -1], top = LINK_TOP;
  const E = wall(p[1], p[0], inside), S = wall(p[2], p[1], inside), glazed = (F: Face, k: number, s0 = 0.05, s1 = F.length - 0.05): RoofPart[] => [
    strip([{ left: F.at(s0, 0.02), right: F.at(s1, 0.02), y: 0.78, height: 2.35, lights: range(k).map(() => 1), glass: '#3d4543' }], { colour: METAL, bar: 0.07 }), ...nearOnly([1.35, 1.95, 2.55].map((y) => bar(F, s0, s1, y, y + 0.05, 0.13, METAL))),
  ];
  return [
    ...[E, S].map((F) => bar(F, 0, F.length, 0, 0.78, 0.06, WHITE)), ...glazed(E, 3), ...glazed(S, 8),
    ...[E, S].map((F) => F.solid([[F === E ? -0.35 : 0, 3.12], [F.length + (F === S ? 0.35 : 0), 3.12], [F.length + (F === S ? 0.35 : 0), top + 0.05], [F === E ? -0.35 : 0, top + 0.05]], -0.3, 0.4, METAL)), ...nearOnly([E, S].map((F) => bar(F, F === E ? -0.4 : 0, F.length + (F === S ? 0.4 : 0), top, top + 0.12, 0.47, '#776a62', -0.2))),
    ...((): RoofPart[] => { const s0 = 5.0, s1 = 7.7, out = 1.35, corners = [s0, s1].flatMap((s) => [S.at3(s, 0, 0.1), S.at3(s, out, 0.1), S.at3(s, out, 2.45), S.at3(s, 0, 3.1)]), m = (s0 + s1) / 2; return [{ type: 'crystal', colour: METAL, corners, glass: '#46524e', bands: [{ from: S.at3(m, out, 0.25), to: S.at3(m, out, 2.35), width: 2.4 }] }, ...nearOnly([0.85, 1.65].map((y) => S.solid([[s0, y], [s1, y], [s1, y + 0.05], [s0, y + 0.05]], out, out + 0.08, METAL)))]; })(),
    ...((): RoofPart[] => { const [x, y, z] = on3([-61.0, 0.8], top), r = (q: number, h: number): CrystalPoint[] => range(8).map((i): CrystalPoint => [x + q * Math.cos((i * Math.PI) / 4), y + h, z + q * Math.sin((i * Math.PI) / 4)]); return [{ type: 'crystal', colour: '#cfd4d3', corners: [...r(1.0, 0.05), ...r(1.0, 0.25), ...r(0.6, 0.6)] }]; })(),
  ];
};
const yard = (): RoofPart[] => {
  const { e: a1, n: b0, w: a0, s: b1, t, top } = YARD, ring: AB[] = [[E_WALL, b1 + 0.05], [a1 + 0.05, b1 + 0.05], [a1 + 0.05, b0 - 0.05], [a0 - 0.05, b0 - 0.05], [a0 - 0.05, T6.n]], H = wall([a1, b1], [a1, b0], [45, -12]), s = (b: number): number => b1 - b;
  const size = 0.22, words = 'NEW COLLEGE', mid = s(-16);
  return [course(ring, top - 0.04, top + 0.16, t + 0.1, CONCRETE), course(ring.map(([a, b], i): AB => [a - (i === 1 || i === 2 ? 0.02 : 0), b]), 0, 0.42, 0.3, PANEL), bar(H, mid - 1.55, mid + 1.55, 1.96, 2.42, 0.04, '#aaa79d'), ...nearOnly(lettering(H, mid - (textWidth(words, size) + 0.5) / 2, 2.08, size, words, '#5d5a54', { bold: 0.2, t: 0.02, deep: 0.05 }))];
};
const canopy = (): RoofPart[] => {
  const { a, b, half, deep } = CANOPY, y0 = 2.95, y1 = 3.5, ring = (r: readonly AB[], y: number): CrystalPoint[] => r.map((p) => on3(p, y)), size = 0.155;
  const side = (k: 1 | -1): RoofPart[] => {
    const [x, z] = [a + k * 0.165, b + 0.36 * k];
    let v = 0.8;
    return [...'NEW COLLEGE'].flatMap((ch) => {
      const g = GLYPHS[ch]; if (!g) { v += 0.45 * size; return []; }
      const at = (p: number, q: number): AB => [q, v + p * size];
      const strokes = g.strokes.map(([u0, v0, u1, v1]): RoofPart => {
        const [q0, y2] = at(u0, v0), [q1, y3] = at(u1, v1), l = Math.hypot((q1 - q0) * size, y3 - y2) || 1, dq = ((y3 - y2) / l) * 0.017, dy = (((q1 - q0) * size) / l) * 0.017;
        return { type: 'crystal', colour: '#8b8375', corners: [0, 0.05].flatMap((o) => [[q0 * size + dq, y2 - dy], [q1 * size + dq, y3 - dy], [q1 * size - dq, y3 + dy], [q0 * size - dq, y2 + dy]].map(([q, y]) => on3([x + k * (o - 0.035), z + k * q!], y!))) };
      });
      v += (g.w + GAP) * size;
      return strokes;
    });
  };
  return [
    { type: 'crystal', colour: CONCRETE, corners: [...ring(rect(a - 0.18, b - 0.82, a + 0.18, b + 0.82), 0.3), ...ring(rect(a - 0.15, b - 0.7, a + 0.15, b + 0.7), y0 + 0.05)] },
    { type: 'crystal', colour: CONCRETE, corners: [...ring(rect(a - 0.15, b - 0.7, a + 0.15, b + 0.7), y0), ...ring(rect(a - half, b - deep, a + half, b + deep), y1)] },
    slab(a - half, b - deep, a + half, b + deep, y1, y1 + 0.18, CONCRETE), slab(a - half - 0.02, b - deep - 0.02, a + half + 0.02, b + deep + 0.02, y1 + 0.15, y1 + 0.21, FLASHING),
    slab(a - 0.87, b - 0.97, a + 0.87, b + 0.97, 0, 0.34, STONE), slab(a - 1.2, b - 1.35, a + 1.2, b + 1.35, 0.33, 0.37, '#5f4030'), ...nearOnly([...range(13).map((i) => slab(a - 1.2, b - 1.35 + i * 0.21, a + 1.2, b - 1.19 + i * 0.21, 0.36, 0.45, WOOD)), slab(a - 0.17, b - 0.77, a + 0.17, b + 0.77, 2.5, 2.52, '#5f594f'), ...side(1), ...side(-1)]),
  ];
};

export default {
  osm: 'w7685383',
  name: 'Wetmore Hall',
  wall: BRICK,
  roof: ROOF,
  trim: FRAME,
  glass: GLASS,
  style: 'blank',
  surface: 'brick',
  mortar: MORTAR,
  roofParts: [...courtyard(), ...classic(), ...huron(), ...wing(), ...towers(), ...lowWing(), ...link(), ...yard(), ...canopy()],
} satisfies BuildingProfile;
