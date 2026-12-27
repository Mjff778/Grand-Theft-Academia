import type { RunsFace } from '../appearance/parts/brick-runs.ts';
import type { CrystalPoint } from '../appearance/parts/crystal.ts';
import type { FleckFace } from '../appearance/parts/flecks.ts';
import type { StripWindow } from '../appearance/parts/strip-windows.ts';
import type { BuildingProfile, RoofPart } from '../appearance/profile.ts';
import {
  ab, around, BACK, BAY, BED, CHEEK, CLASSIC, E, GYM_E, GYM_EDGE, GYM_ROOF, GYM_S, HARBORD, HURON, LOGGIA, LOW_EDGE, LOW_ROOF, N, PORCH, rect, S, SEAM, W, wall, type AB, type Front, type Hole,
} from './kit/clara-benson-building-plan.ts';
import { lettering, textWidth } from './kit/lettering.ts';
import { nearOnly } from './kit/near-only.ts';
import type { Face } from './kit/stonework.ts';


const BRICK = '#86755f', MORTAR = '#9b8f7c', DASHES = ['#594b3e', '#635445', '#6e5e4d', '#594b3e', '#635445', '#998768'];
const WHITE = '#d3d2ce', PEBBLES = ['#8d8a83', '#a39a88', '#77756f', '#96866f'], CEILING = '#c6c6c3', SHELLS = '#b9b8b3', FRAME = '#c6c7c4', ALU = '#a8a49a', BRONZE = '#6d655b', GLASS = '#3d484e', DIM = '#333b40', PALE = '#66727a', NET = '#8f979a';
const EDGE = '#5d5147', BROWN = '#453733', BASE = '#24252a', DOOR = '#7e6e5d', TRAVERTINE = '#b99f78', CONCRETE = '#a9a49a', GREEN = '#6f8f82', STEEL = '#b4b5b2', RAIL = '#dcdcd9', ROOF = '#83857d', BLACK = '#26262a', UNIT = '#c3c3bd', RED = '#b02a30';

const range = (k: number): number[] => Array.from({ length: k }, (_, i) => i);
const on3 = ([a, b]: AB, y: number): CrystalPoint => { const [x, z] = ab(a, b); return [x, y, z]; };
const prism = (at: readonly AB[], y0: number, y1: number, colour: string): RoofPart => ({ type: 'block', outline: at.map(([a, b]) => ab(a, b)), y: y0, height: y1 - y0, colour });
const slab = (a0: number, b0: number, a1: number, b1: number, y0: number, y1: number, colour: string): RoofPart => prism(rect(Math.min(a0, a1), Math.min(b0, b1), Math.max(a0, a1), Math.max(b0, b1)), y0, y1, colour);
const pipe = (p: CrystalPoint, q: CrystalPoint, r: number, colour: string, k = 4): RoofPart => {
  const d = [q[0] - p[0], q[1] - p[1], q[2] - p[2]] as const, l = Math.hypot(...d), [x, y, z] = [d[0] / l, d[1] / l, d[2] / l], h = Math.hypot(x, z);
  const u = h > 0.01 ? [z / h, 0, -x / h] as const : [1, 0, 0] as const, v = [y * u[2] - z * u[1], z * u[0] - x * u[2], x * u[1] - y * u[0]] as const;
  return { type: 'crystal', colour, corners: [p, q].flatMap((m) => range(k).map((i): CrystalPoint => { const t = (2 * Math.PI * (i + 0.5)) / k, g = r * Math.cos(t), f = r * Math.sin(t); return [m[0] + g * u[0] + f * v[0], m[1] + g * u[1] + f * v[1], m[2] + g * u[2] + f * v[2]]; })) };
};
const run = (points: readonly CrystalPoint[], r: number, colour: string, k = 4): RoofPart[] => points.slice(1).map((q, i) => pipe(points[i]!, q, r, colour, k));

const piece = (F: Front, l: number, r: number, y0: number, y1: number, colour: string, out = 0, o: { brick?: boolean; deep?: number } = {}): RoofPart =>
  ({ type: 'wallCourse', path: [ab(...F.at(l, out)), ab(...F.at(r, out))], y: y0, height: y1 - y0, depth: o.deep ?? BACK + out + 0.05, colour, ...(o.brick ? { surface: 'brick', mortar: MORTAR } : colour === WHITE ? { surface: 'stucco' } : {}) });
const on = (F: Front, l: number, r: number, y0: number, y1: number, out: number, colour: string, from = -0.03): RoofPart => prism([F.at(l, from), F.at(r, from), F.at(r, out), F.at(l, out)], y0, y1, colour);
interface Win extends Hole { lights: readonly number[]; glass?: string }
const win = (l: number, r: number, y0: number, y1: number, lights: readonly number[] = [1], glass?: string): Win => ({ l, r, y0, y1, lights, ...(glass ? { glass } : {}) });
const glazing = (F: Front, wins: readonly Win[], o: { back?: number; colour?: string; bar?: number; deep?: number } = {}): RoofPart => ({
  type: 'stripWindows', colour: o.colour ?? FRAME, glass: GLASS, bar: o.bar ?? 0.07, deep: o.deep ?? 0.1,
  windows: wins.map((w): StripWindow => ({ left: ab(...F.at(w.l, -(o.back ?? 0.12))), right: ab(...F.at(w.r, -(o.back ?? 0.12))), y: w.y0, height: w.y1 - w.y0, lights: w.lights, ...(w.glass ? { glass: w.glass } : {}) })),
});
const hole = (l: number, r: number, y0: number, y1: number): Hole => ({ l, r, y0, y1 });
function brickwork(F: Front, l: number, r: number, y0: number, y1: number, holes: readonly Hole[], seed: number, few = false): RoofPart[] {
  const way = Math.sign(r - l), u = (p: number): number => (p - l) * way, face: RunsFace = { left: ab(...F.at(l)), right: ab(...F.at(r)), y0, y1, open: holes.map((h) => ({ u0: u(h.l), u1: u(h.r), y0: h.y0, y1: h.y1 })) };
  return [...around(l, r, y0, y1, holes).map((h) => piece(F, h.l, h.r, h.y0, h.y1, BRICK, 0, { brick: true })), dashes([face], seed, few)];
}
const dashes = (faces: RunsFace[], seed: number, few = false): RoofPart => ({ type: 'brickRuns', faces, share: few ? 0.18 : 0.28, colours: DASHES, longest: few ? 5 : 3, every: 2, out: 0.012, seed });
const white = (F: Front, holes: readonly Hole[]): RoofPart[] => [...holes.map((h) => piece(F, h.l, h.r, h.y0, h.y1, WHITE)), ...pebbles(holes.map((h) => ({ left: ab(...F.at(h.l)), right: ab(...F.at(h.r)), y0: h.y0, y1: h.y1 })))];
const pebbles = (faces: readonly FleckFace[]): RoofPart[] => [{ density: 75, size: 0.052 }, { density: 26, size: 0.085 }].flatMap((o, i) => { const f = faces.filter((q) => (q.y0 >= 8 ? 1 : 0) === i); return f.length ? [{ type: 'flecks' as const, faces: f, colours: PEBBLES, ...o }] : []; });
const pebbled = (places: readonly AB[], y0: number, y1: number): RoofPart[] => pebbles(places.slice(1).map((q, i) => ({ left: ab(...places[i]!), right: ab(...q), y0, y1 })));

const STRIPS: readonly (readonly [l: number, r: number])[] = [[40.75, 34.95], [34.5, 28.7], [28.3, 22.5], [22.1, 16.3], [15.8, 10], [9.5, 3.75], [3.3, -2.5], [-2.9, -8.6], [-9, -14.7], [-15.1, -20.8]];
const HUNG: readonly (readonly [l: number, r: number, lights?: readonly number[], glass?: string])[] = [
  [32.55, 30.5, [1, 1, 1, 1], DIM], [17.25, 16.3, [1, 1.4], PALE], [15.8, 14.8, [1, 1.4], NET], [10.9, 10, [1, 1.2], DIM], [9.5, 3.75, [0.45, 0.6, 1, 1, 1, 1, 0.45, 0.6], DIM], [3.3, 1.3, [1, 0.5, 0.6], DIM],
  [-0.7, -1.7, [1, 1.3]], [-4.1, -5, [1, 1.3], NET], [-7, -7.95, [1, 1.3]], [-12.75, -13.7, [1, 1.3], DIM], [-16, -17, [1, 1.3], NET], [-18.95, -19.9, [1, 1.3], PALE],
];
const TOP = 10.05, SASH = 8.45;
const MID: readonly (readonly [l: number, r: number, lights: readonly number[]])[] = [[9.25, 7.2, [1, 1]], [6, 4, [1, 1]], [2.3, -2.6, [1, 1, 1, 1, 1]], [-2.9, -8.6, [1, 1, 1, 1, 1, 1]], [-9, -14.7, [1, 1, 1, 1, 1, 1]], [-15.1, -19.85, [1, 1, 1, 1, 1]]];
const MID_HUNG: readonly (readonly [l: number, r: number, glass?: string])[] = [[9.2, 8.2, DIM], [5, 4], [2.3, 1.3, DIM], [-0.7, -1.7], [-4.1, -5, NET], [-7, -7.9], [-12.8, -13.75, DIM], [-16, -17, NET], [-18.9, -19.9]];
const LOW: readonly (readonly [l: number, r: number])[] = [[40.7, 34.86], [34.48, 28.58], [28.2, 22.4]];
const HALL: readonly (readonly [l: number, r: number])[] = [[-21.25, -26.95], [-27.35, -33.0], [-33.45, -39.3]];
const SIDE: readonly (readonly [l: number, r: number])[] = [[-21.25, -22.25], [-26, -26.95], [-27.35, -28.35], [-32.05, -33], [-33.45, -34.5], [-38.35, -39.3]];
const TRIPLE = { l: -17.95, r: -20.8, y: 2.4 } as const;
const cooler = (F: Front, p: number, y: number, way: 1 | -1): RoofPart[] => nearOnly([on(F, p - 0.3 * way, p + 0.3 * way, y, y + 0.42, 0.42, UNIT, -0.1), on(F, p - 0.24 * way, p + 0.1 * way, y + 0.07, y + 0.35, 0.435, '#8b8c89', 0.4)]);

const huron = (): RoofPart[] => {
  const F = HURON, hung = HUNG.map(([l, r, lights, glass]) => win(l, r, SASH, TOP + 0.02, lights ?? [1], glass)), corner = win(40.75, 39.85, SASH, TOP + 0.02, [1, 1], NET);
  const six = (lights: number): number[] => range(lights).map(() => 1);
  const strips = STRIPS.map(([l, r], i) => win(l, r, TOP + 0.03, 10.6, six(6), [GLASS, PALE, GLASS, PALE, NET, GLASS][i % 6]!));
  const mid = MID.map(([l, r, lights], i) => win(l, r, 6.1, 6.62, lights, [DIM, GLASS, GLASS, DIM, GLASS, PALE][i]!)), midHung = MID_HUNG.map(([l, r, glass]) => win(l, r, 4.5, 6.12, [1, 1.3], glass));
  const low = LOW.map(([l, r], i) => win(l, r, 1.63, 2.27, six(6), i === 1 ? GLASS : DIM)), four = win(21.1, 17.15, 1.63, 2.27, [1.2, 1.3, 0.75, 0.7], DIM), slot = win(2.3, -2.55, 2.42, 3.02, six(4), PALE);
  const panels = [hole(9.25, 7.2, 6.62, 7.35), hole(6, 4, 6.62, 7.35), hole(2.3, -19.9, 6.62, 7.35)], between = MID.slice(2, -1).map(([, r], i) => hole(r, MID[i + 3]![0], 6.1, 6.62));
  const hall = HALL.map(([l, r]) => win(l, r, 6.72, 10.1, six(6))), rows = HALL.map(([l, r]) => win(l, r, 6.2, 6.75, six(6))), sides = SIDE.map(([l, r]) => win(l, r, 4.55, 6.23, [1, 1]));
  const pierce = [hole(-26.95, -27.35, 4.55, 10.1), hole(-33, -33.45, 4.55, 10.1), hole(-39.3, -39.42, 4.55, 10.1)];
  const doorway = hole(16.15, 9.5, 0, 7.55), triple = hole(TRIPLE.l, TRIPLE.r, 0, TRIPLE.y);
  const holes: Hole[] = [corner, hole(S, STRIPS[0]![0], SASH, TOP), ...hung, ...mid, ...midHung, ...low, four, slot, hole(2.3, -2.55, 3.02, 3.55), ...panels, ...between, ...hall, ...rows, ...sides, ...pierce, doorway, triple, hole(S, LOGGIA.n - 0.2, 2.85, 7.4)];
  const foot = [hole(S, 16.15, 0, 0.08), hole(9.5, 3, 0, 0.12), hole(3, TRIPLE.l, 0, 0.24), hole(TRIPLE.r, N, 0, 0.32)];
  const lip = (l: number, r: number, y: number): RoofPart => on(F, l + 0.03, r - 0.03, y - 0.07, y + 0.02, 0.035, FRAME);
  return [
    ...brickwork(F, S - 0.01, N, 0, TOP, [...holes, ...foot, hole(-20.8, N, TOP - 0.001, TOP)], 1), ...foot.map((h) => piece(F, h.l === S ? S - 0.01 : h.l, h.r, h.y0, h.y1, BASE, 0.015)),
    ...white(F, [hole(S - 0.01, STRIPS[0]![0], SASH, 10.6), ...STRIPS.slice(1).map(([l], i) => hole(STRIPS[i]![1], l, TOP, 10.6)), hole(-20.8, -20.95, TOP, 10.6), hole(S - 0.01, -20.95, 10.6, LOW_EDGE - 0.15), hole(-20.95, N, 10.1, LOW_EDGE - 0.15), ...panels, ...between, hole(2.3, -2.55, 3.02, 3.55), ...pierce]),
    glazing(F, [corner, ...hung, ...strips, ...mid, ...midHung, ...low, four, slot]), glazing(F, [...hall, ...rows, ...sides], { bar: 0.09, deep: 0.11 }),
    ...nearOnly([
      ...[corner, ...hung].map((w) => lip(w.l, w.r, SASH)), ...midHung.map((w) => lip(w.l, w.r, 4.5)), ...sides.map((w) => lip(w.l, w.r, 4.55)), lip(slot.l, slot.r, slot.y0), ...[...low, four].map((w) => lip(w.l, w.r, w.y0)),
      ...low.flatMap(({ l, r }) => [1, 4].flatMap((i) => { const p = l + ((r - l) * i) / 6, q = l + ((r - l) * (i + 1)) / 6; return [on(F, p, p - 0.1, 1.66, 2.24, 0.01, FRAME, -0.1), on(F, q + 0.1, q, 1.66, 2.24, 0.01, FRAME, -0.1), on(F, p, q, 2.14, 2.24, 0.008, FRAME, -0.1), on(F, p, q, 1.66, 1.76, 0.008, FRAME, -0.1)]; })),
      on(F, 18.72, 18.42, 1.63, 2.27, 0.005, WHITE, -0.1),
      on(F, -17.45, -17.85, 6.8, 7.0, 0.02, BLACK), on(F, TRIPLE.l - 1.2, TRIPLE.l - 1.7, 2.7, 2.92, 0.24, '#8b8b87'),
      ...[-17.35, -21.4].map((b) => on(F, b + 0.12, b - 0.12, 1.74, 1.88, 0.03, '#dcdcda')),
      ...[-14.1, -14.8, 28.25, 27.65].flatMap((b) => [pipe(on3(F.at(b, 0.45), 0), on3(F.at(b, 0.45), 0.95), 0.05, BLACK, 6), pipe(on3(F.at(b, 0.45), 0.95), on3(F.at(b, 0.45), 1.05), 0.051, '#d8d8d4', 6)]), ...[-14.45, 27.95].map((b) => on(F, b + 0.1, b - 0.1, 0.35, 0.6, 0.16, '#77756f')),
    ]),
    ...[14.1, 11.5, -13.2, -16.5, -19.3].flatMap((b) => cooler(F, b, 10.12, -1)), ...[8, 4.6, -11.2, -15.6].flatMap((b) => cooler(F, b, 6.15, -1)),
    piece(F, TRIPLE.l, TRIPLE.r, 0, TRIPLE.y, DOOR, -0.28), ...nearOnly([...[0, 1, 2, 3].map((i) => { const p = TRIPLE.l - (i * (TRIPLE.l - TRIPLE.r)) / 3; return on(F, p + 0.02, p - 0.02, 0, TRIPLE.y - 0.03, -0.25, BLACK, -0.3); }), ...[0, 1, 2].map((i) => { const p = TRIPLE.l - 0.12 - i * 0.95; return on(F, p, p - 0.05, 0.95, 1.15, -0.2, STEEL, -0.3); }), on(F, -18.15, -18.5, 1.35, 1.75, -0.265, '#4f7a58', -0.3), on(F, -19.0, -19.55, 1.3, 2.0, -0.265, '#d8d6d2', -0.3), on(F, -20.35, -20.5, 1.45, 2.05, -0.265, BLACK, -0.3)]),
  ];
};

const PLAQUE = '#b9bcc0';
const porch = (): RoofPart[] => {
  const F = HURON, { left: L, right: R, deep } = PORCH, back = E - deep - 0.02, face = E + 0.01, jamb = (b0: number, b1: number, y0: number, y1: number, colour: string): RoofPart => slab(back, b0, face, b1, y0, y1, colour);
  const up = [win(L, 13.42, 4.9, 6.52), win(L, 13.42, 3.02, 4.93), win(13.42, 12.46, 3.97, 6.52), win(13.42, 12.46, 3.02, 4), win(12.46, R, 4.9, 6.52), win(12.46, R, 3.02, 4.93)];
  const shop = [win(L - 0.06, 13.42, 0.08, 2.22), win(13.42, 12.42, 0.08, 2.22), win(12.17, R + 0.05, 0.03, 2.2, [1, 1], DIM)];
  const G = wall([back + 0.12, L], [back + 0.12, R], [0, 12]), at = (b: number): number => L - b, size = 0.88, name = wall([E, 8.85], [E, 7.9], [0, 8]);
  return [
    jamb(L, 16.15, 2.65, 7.55, WHITE), jamb(9.5, R, 2.65, 7.55, WHITE), jamb(R, L, 6.6, 7.55, WHITE), ...pebbled([[face, 16.15], [face, L], [back + 0.1, L]], 3.04, 7.55), ...pebbled([[back + 0.1, R], [face, R], [face, 9.5]], 3.04, 7.55), ...pebbled([[face, L], [face, R]], 6.6, 7.55), slab(back, 9.48, E + 0.03, 16.17, 2.66, 3.03, '#cfcfd0'),
    jamb(L - 0.05, 16.13, 0, 2.66, TRAVERTINE), jamb(9.52, R + 0.03, 0, 2.66, TRAVERTINE), jamb(R, L, 2.22, 2.66, TRAVERTINE), slab(back - 0.02, 12.1, back + 0.14, 12.44, 0, 2.24, STEEL), slab(back - 0.02, R, back + 0.06, L, 0, 0.1, STEEL),
    glazing(F, up, { back: deep - 0.02, colour: '#d2d3d1', bar: 0.08 }), glazing(F, shop.slice(0, 2), { back: deep - 0.02, colour: STEEL, bar: 0.09 }), glazing(F, shop.slice(2), { back: deep - 0.02, colour: STEEL, bar: 0.17, deep: 0.14 }),
    ...nearOnly([
      ...lettering({ ...G, at3: (u, t, y) => G.at3(at(15.32) + (u - at(15.32)) * 0.72, t, y) }, at(15.32), 1.02, size, 'KPE', '#97a2a8', { bold: 0.2, t: -0.02, deep: 0.05 }),
      ...[13.95, 12.1].map((b): RoofPart => ({ type: 'crystal', colour: '#4a4a4c', corners: [[-0.02, 2.32, 0.13], [-0.02, 2.6, 0.13], [0.2, 2.32, 0.13], [0.09, 2.6, 0.13]].flatMap(([out, y, h]) => [-1, 1].map((k) => on3([face + out!, b + k * h!], y!))) })),
      ...[11.18, 11.04].map((b) => on(F, b + 0.02, b - 0.02, 0.85, 1.3, 0.2 - deep, '#8d8e8c', 0.1 - deep)), on(F, L - 0.35, 13.7, 0.42, 0.5, -deep + 0.09, '#a67c46', -deep), on(F, L - 0.35, 13.7, 0.6, 0.78, -deep + 0.09, '#a67c46', -deep),
      ...[11.72, 10.98, 10.52].map((b) => on(F, b + 0.13, b - 0.13, 1.35, 1.75, 0.075 - deep, '#d9dad8', 0.02 - deep)),
      on(F, 8.85, 7.9, 0.55, 1.8, 0.05, PLAQUE), on(F, 8.88, 7.87, 1.56, 1.59, 0.07, '#6d7177'), on(F, 8.88, 7.87, 0.71, 0.74, 0.07, '#6d7177'), on(F, 8.68, 8.07, 1.66, 1.71, 0.056, '#27304f'),
      ...['CLARA', 'BENSON', 'BUILDING'].flatMap((text, i) => lettering(name, 0.475 - textWidth(text, 0.13) / 2, 1.34 - i * 0.21, 0.13, text, '#27304f', { bold: 0.17, t: 0.03, deep: 0.05 })),
      on(F, 9.25, 9.05, 1.68, 1.82, 0.03, '#dcdcda'), on(F, 9.14, 9.02, 1.1, 1.22, 0.06, BLACK), on(F, 9.13, 9.03, 0.9, 1.04, 0.07, BLACK), on(F, 16.6, 16.4, 1.7, 1.86, 0.03, '#dcdcda'),
    ]),
  ];
};

const loggia = (): RoofPart[] => {
  const F = HURON, { floor, head, a, n } = LOGGIA, inner: Front = { left: S, right: N, at: (b, out = 0) => [a + out, b] }, s = S - BACK, e = E - BACK;
  const bars = [hole(S - 0.18, 34.95, floor, head), hole(34.5, 28.9, floor, head), hole(28.3, n + 0.3, floor, head)];
  const lights = (l: number, r: number, k: number, doors: readonly number[]): Win[] => range(k).flatMap((i) => { const p = l + ((r - l) * i) / k, q = l + ((r - l) * (i + 1)) / k; return doors.includes(i) ? [win(p, q, floor, 5.3, [1], DIM), win(p, q, 5.28, head)] : [win(p, q, floor, head, [1], i % 3 ? GLASS : DIM)]; });
  const rail = (p: AB, q: AB, posts: number): RoofPart[] => { const at = (t: number, y: number): CrystalPoint => on3([p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t], y); return [pipe(at(0, 4.13), at(1, 4.13), 0.03, ALU), ...nearOnly([pipe(at(0, 4.0), at(1, 4.0), 0.018, ALU), pipe(at(0, floor + 0.13), at(1, floor + 0.13), 0.018, ALU), ...range(posts + 1).map((i) => pipe(at(i / posts, floor), at(i / posts, 4.13), 0.026, ALU))])]; };
  return [
    prism(rect(a - 0.05, n - 0.05, e, s), head, LOW_ROOF - 0.05, CEILING), prism(rect(a - 0.05, n - 0.05, e, s), LOW_ROOF - 0.06, LOW_ROOF, ROOF),
    ...white(F, [hole(S - 0.01, n - 0.2, head, 7.4), hole(n + 0.3, n - 0.2, floor + 0.2, head)]), ...white(CLASSIC, [hole(20.95, E - 0.01, head, 7.4)]),
    ...[[21.95, 40.27, E, S - 0.02], [E - 0.5, 34.5, E, 34.95], [E - 0.5, 28.3, E, 28.9]].flatMap(([a0, b0, a1, b1]) => [slab(a0!, b0!, a1!, b1!, floor + 0.2, head + 0.02, WHITE), ...pebbled([[a0!, b1!], [a1!, b1!], [a1!, b0!], [a0!, b0!]], floor + 0.24, head), slab(a0! - 0.01, b0! - 0.01, a1! + 0.01, b1! + 0.01, floor, floor + 0.22, BROWN)]),
    piece(F, n + 0.3, n - 0.2, floor, floor + 0.2, BROWN), slab(e - 0.1, n - 0.2, E + 0.07, S + 0.07, 2.82, floor + 0.05, BROWN), slab(20.95, s, e, S + 0.07, 2.82, floor + 0.05, BROWN),
    glazing(inner, [...lights(s, 34.95, 6, [2]), ...lights(34.45, 28.65, 6, []), ...lights(28.05, n, 6, [3])], { back: 0, colour: BRONZE, bar: 0.09, deep: 0.12 }), ...[34.7, 28.35].map((b) => slab(a - 0.05, b - 0.26, a + 0.2, b + 0.26, floor, head, WHITE)),
    { type: 'wallCourse', path: [ab(20.95, s), ab(a, s)], y: floor, height: head - floor, depth: 0.4, colour: BRICK, surface: 'brick', mortar: MORTAR },
    dashes([{ left: ab(20.95, s), right: ab(a, s), y0: floor, y1: head }, { left: ab(a, n), right: ab(e, n), y0: floor, y1: head }], 9),
    ...bars.flatMap((h, i) => rail([E - 0.1, i ? h.l : h.l - 0.65], [E - 0.1, h.r], i ? 5 : 5)), ...rail([20.98, S - 0.1], [21.93, S - 0.1], 1),
  ];
};

const N_PIERS = [0.94, -5.27, -11.48, -17.69], S_PIERS = [-17.75, -11.6, -5.43, 0.73];
const bays = (from: number, piers: readonly number[], to: number, width: number): [number, number][] => { const way = Math.sign(to - from), half = (way * width) / 2; return range(piers.length + 1).map((i) => [i ? piers[i - 1]! + half : from, i < piers.length ? piers[i]! - half : to]); };
const harbord = (): RoofPart[] => {
  const F = HARBORD, six = [1, 1, 1, 1, 1, 1], ribbon = bays(6.85, N_PIERS, -23.6, 0.55), clear = bays(6.8, N_PIERS, -23.5, 0.6), low: Win[] = [[22.1, 18.65], [18.3, 14.85], [14.5, 11]].map(([l, r], i) => win(l!, r!, 2.33, 2.87, [1, 1, 1, 1], i ? DIM : GLASS));
  const band = hole(6.85, -23.6, 2.98, 6.4), over = clear.map(([l, r]) => hole(l, r, 11.75, 14.1)), strip = hole(22.1, 11, 2.33, 3.3);
  const louvre = (l: number, r: number): RoofPart[] => [on(F, l, r, 11.85, 13.95, -0.4, '#b9b7ae', -0.52), ...nearOnly(range(13).map((i) => on(F, l - 0.05, r + 0.05, 11.95 + i * 0.15, 12.02 + i * 0.15, -0.36, '#6e6d68', -0.42)))];
  return [
    ...brickwork(F, E - 0.01, GYM_E, 0.35, LOW_EDGE - 0.12, [strip], 2), ...brickwork(F, GYM_E, W + 0.01, 0.35, GYM_EDGE - 0.12, [band, ...over], 3), piece(F, E, W + 0.01, 0, 0.35, BASE, 0.01),
    ...white(F, [hole(22.1, 11, 2.87, 3.3), hole(18.65, 18.3, 2.33, 2.87), hole(14.85, 14.5, 2.33, 2.87)]), glazing(F, low, { colour: ALU }), ...nearOnly([on(F, 22.12, 10.98, 2.26, 2.34, 0.035, ALU)]),
    ...white(F, [hole(6.85, -23.6, 5.5, 6.4), ...N_PIERS.map((a) => hole(a + 0.275, a - 0.275, 3.1, 5.5))]), on(F, 6.88, -23.63, 2.98, 3.1, 0.06, GREEN, -BACK), glazing(F, ribbon.map(([l, r], i) => win(l, r, 3.1, 5.46, six, i % 2 ? '#4b5250' : '#434b4c')), { back: 0.47, colour: ALU, bar: 0.11 }),
    ...clear.flatMap(([l, r]) => [on(F, l + 0.03, r - 0.03, 11.72, 11.84, 0.04, GREEN, -BACK)]), glazing(F, clear.map(([l, r], i) => win(i === 0 ? l - 0.85 : l, i === 4 ? r + 0.75 : r, 11.84, 14.02, i === 0 || i === 4 ? [1, 1, 1, 1, 1] : six, PALE)), { back: 0.47, colour: '#8f8d86', bar: 0.09 }), ...louvre(6.8, 5.95), ...louvre(-22.75, -23.5),
  ];
};

const BALCONY = { a0: 9.95, a1: 19.37, out: 1.8, y0: 2.78, y1: 3.03 } as const, WAVES = [10.25, 13.15, 16.05, 18.95], SHELL = 0.12;
const canopy = (): RoofPart[] => WAVES.slice(1).flatMap((a1, w) => {
  const a0 = WAVES[w]!, k = 8, at = (i: number): { a: number; up: number } => { const t = (2 * i) / k - 1; return { a: (a0 + a1) / 2 + (t * (a1 - a0)) / 2, up: 1 - t * t }; };
  return range(k).map((i): RoofPart => ({ type: 'crystal', colour: SHELLS, corners: [i, i + 1].flatMap((j) => { const { a, up } = at(j); return [[-0.05, 6.45 + 0.62 * up], [1.85, 6.68 + 0.62 * up]].flatMap(([o, y]) => [on3([a, S + o!], y!), on3([a, S + o!], y! + SHELL)]); }) }));
});
const classic = (): RoofPart[] => {
  const F = CLASSIC, ribbon = bays(-23.6, S_PIERS, 6.6, 0.58), six = [1, 1, 1, 1, 1, 1], { a0, a1, out, y0, y1 } = BALCONY, seven = LOW_EDGE - 0.15;
  const band = hole(-23.6, 6.6, 8.05, seven), glass = hole(9.85, 19.35, y0, 7.45), doors = [hole(8.9, 9.88, 0, 2.15), hole(10.35, 11.35, 0, 2.15)], low = [win(12.4, 14.3, 1.58, 2.22, [1, 1], DIM), win(15.25, 18.4, 1.58, 2.22, six.slice(2), DIM), win(20.6, 21.55, 1.6, 2.22, [1], PALE)];
  const up = win(21.05, 21.95, 9.86, 10.5, [1]), down = win(21.05, 21.95, SASH, 9.9, [1], NET), corner = hole(20.95, E, 2.85, 7.4), panes = range(9).map((i) => 10.4 + i * 0.9389);
  const bracket = (a: number): RoofPart => slab(a - 0.19, S - 0.05, a + 0.19, S + 1.62, 2.35, y0 + 0.01, CONCRETE);
  const post = (a: number, b: number): RoofPart => pipe(on3([a, b], y1 - 0.2), on3([a, b], 4.05), 0.022, BRONZE);
  const sign = (y: number): RoofPart[] => [on(F, 7.5, 8.12, y, y + 0.28, 0.03, RED), on(F, 7.6, 8.02, y + 0.15, y + 0.19, 0.036, '#e6dcda'), on(F, 7.62, 8.0, y + 0.07, y + 0.11, 0.036, '#e6dcda')];
  return [
    ...brickwork(F, W + 0.01, 20.95, 0, LOW_EDGE - 0.12, [band, glass, ...doors, hole(9.88, 10.35, 0, 2.15), ...low, hole(CHEEK.a1, 22.4, 0, 0.3)], 4), ...brickwork(F, 20.95, E - 0.01, 0, SASH, [corner, low[2]!, hole(20.95, 22.4, 0, 0.3)], 5), piece(F, CHEEK.a1, 22.4, 0, 0.3, '#8c8c89', -0.01),
    ...white(F, [hole(-23.6, 6.6, 10.45, seven), ...S_PIERS.map((a) => hole(a - 0.29, a + 0.29, 8.13, 10.45))]), on(F, -23.62, 6.62, 8.04, 8.14, 0.04, FRAME, -BACK), glazing(F, ribbon.map(([l, r], i) => win(l, r, 8.13, 10.42, six, i % 2 ? PALE : GLASS)), { back: 0.47, colour: FRAME, bar: 0.09 }),
    ...white(F, [hole(20.95, 21.05, SASH, seven), hole(21.95, E - 0.01, SASH, seven), hole(21.05, 21.95, 10.5, seven)]), glazing(F, [up, down]), ...nearOnly([on(F, 21.02, 21.98, SASH - 0.07, SASH + 0.02, 0.035, FRAME)]),
    ...white(F, [hole(9.85, 10.4, y1 - 0.2, 6.45), hole(18.85, 19.35, y1 - 0.2, 6.45), hole(9.85, 19.35, 6.45, 7.45)]), glazing(F, panes.flatMap((p, i) => (i === 1 ? [win(p, p + 0.9389, 5.22, 6.46), win(p, p + 0.9389, y1, 5.25, [1], GLASS)] : [win(p, p + 0.9389, y1, 6.46, [1], i > 5 ? '#3a4a5c' : DIM)])), { back: 0.13, colour: BRONZE, bar: 0.08 }), ...nearOnly([on(F, 11.38, 11.46, y1, 5.22, 0.0, STEEL, -0.1), on(F, 12.2, 12.28, y1, 5.22, 0.0, STEEL, -0.1), on(F, 11.38, 12.28, 5.14, 5.24, 0.0, STEEL, -0.1)]),
    slab(a0, S - 0.05, a1, S + out, y0, y1, CONCRETE), ...[10.2, 13.1, 16.1, 19.12].map(bracket), ...canopy(),
    ...run([on3([a0 + 0.05, S], 4.05), on3([a0 + 0.05, S + out - 0.06], 4.05), on3([a1 - 0.05, S + out - 0.06], 4.05), on3([a1 - 0.05, S], 4.05)], 0.03, ALU),
    ...nearOnly([...run([on3([a0 + 0.05, S], 3.92), on3([a0 + 0.05, S + out - 0.06], 3.92), on3([a1 - 0.05, S + out - 0.06], 3.92), on3([a1 - 0.05, S], 3.92)], 0.018, ALU), ...range(11).map((i) => post(a0 + 0.05 + (i * (a1 - a0 - 0.1)) / 10, S + out - 0.06))]),
    ...doors.map((h) => piece(F, h.l, h.r, 0, 2.15, DOOR, -0.2)), piece(F, 9.88, 10.35, 0, 2.15, WHITE), glazing(F, low), ...nearOnly([
      ...doors.flatMap((h) => [on(F, h.l, h.l + 0.06, 0, 2.15, -0.12, '#5d4d3e', -0.22), on(F, h.r - 0.06, h.r, 0, 2.15, -0.12, '#5d4d3e', -0.22), on(F, h.l, h.r, 2.09, 2.15, -0.12, '#5d4d3e', -0.22)]), on(F, 10.45, 10.5, 1.0, 1.25, -0.12, STEEL, -0.21),
      ...[[10.62, 10.95, 1.75, 2.0], [10.62, 10.95, 1.5, 1.72], [10.62, 10.95, 1.2, 1.44], [10.98, 11.22, 1.4, 1.8]].map(([l, r, y, z]) => on(F, l!, r!, y!, z!, -0.18, RED, -0.21)), ...[[10.66, 10.91, 1.79, 1.97], [10.66, 10.91, 1.53, 1.69], [10.66, 10.91, 1.24, 1.4], [11.0, 11.2, 1.45, 1.77]].map(([l, r, y, z]) => on(F, l!, r!, y!, z!, -0.172, '#dedcd8', -0.21)),
      ...low.map((w) => on(F, w.l - 0.02, w.r + 0.02, w.y0 - 0.06, w.y0 + 0.02, 0.035, FRAME)), on(F, 14.62, 14.88, 2.0, 2.4, 0.03, '#d9d9d6'), on(F, 11.95, 12.3, 2.3, 2.5, 0.08, '#4d4a45'), pipe(on3([12.15, S + 0.05], 0.4), on3([12.15, S + 0.05], 2.35), 0.03, STEEL),
      ...sign(1.45), ...sign(1.13), ...[7.3, 8.2].flatMap((a) => [on(F, a - 0.2, a + 0.2, 0.52, 0.78, 0.04, '#8d8b85'), ...[-0.09, 0.09].map((d) => pipe(on3([a + d, S], 0.62), on3([a + d, S + 0.16], 0.6), 0.06, '#a33a32', 6))]),
      ...run([on3([5.75, S + 0.12], 0), on3([5.75, S + 0.12], 0.95), on3([5.75, S - 0.02], 0.95)], 0.03, '#8b8f92'), on(F, 5.5, 6.05, 0.72, 1.15, 0.3, '#8f9497', 0.08), pipe(on3([5.75, S + 0.2], 1.1), on3([5.75, S + 0.2], 1.42), 0.13, '#7b8790', 8),
    ]),
  ];
};

const AREA = { l0: CHEEK.a0, l1: CHEEK.a1, r0: 13.18, r1: 13.44, mouth: CHEEK.out, front: 2.05, wide: 0.24, east: 22.4 } as const;
const stair = (): RoofPart[] => {
  const { l0, l1, r0, r1, mouth, front, wide, east } = AREA, kerb = 0.2, top = 1.12, z = (o: number): number => S + o;
  const rail = (p: AB, q: AB, gaps: number): RoofPart[] => {
    const at = (t: number, y: number): CrystalPoint => on3([p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t], y);
    return [pipe(at(0, top), at(1, top), 0.04, RAIL), ...nearOnly([pipe(at(0, top - 0.17), at(1, top - 0.17), 0.025, RAIL), pipe(at(0, kerb + 0.09), at(1, kerb + 0.09), 0.025, RAIL), ...range(gaps + 1).map((i) => pipe(at(i / gaps, kerb), at(i / gaps, top), 0.034, RAIL)),
      ...range(gaps * 12).filter((i) => i % 12).map((i) => pipe(at(i / (gaps * 12), kerb + 0.09), at(i / (gaps * 12), top - 0.17), 0.007, RAIL))])];
  };
  const tone = ['#8f8b83', '#827e77', '#75726b', '#686560', '#5b5955', '#4f4d4a', '#444340', '#3b3a38'];
  return [
    slab(l0, S, l1, z(mouth), 0, kerb + 0.02, CONCRETE), slab(r0, z(front - wide), r1, z(mouth), 0, kerb, CONCRETE), slab(r1, z(front - wide), east, z(front), 0, kerb, CONCRETE), slab(east - wide, S, east, z(front - wide), 0, kerb, CONCRETE),
    ...nearOnly([...tone.map((c, i) => slab(l1, z(mouth - 0.05 - (i + 1) * 0.3), r0, z(mouth - 0.05 - i * 0.3), 0, 0.012 + (i % 2) * 0.004, c)), slab(l1, S, r1, z(1.1), 0, 0.012, '#3a3936'), slab(r1 - 0.02, S, east - wide, z(front - wide), 0, 0.014, '#3a3936')]),
    ...rail([l0 + 0.13, S + 0.1], [l0 + 0.13, z(mouth - 0.12)], 3), ...rail([r0 + 0.13, z(mouth - 0.12)], [r0 + 0.13, z(front - 0.12)], 1), ...rail([r0 + 0.13, z(front - 0.12)], [east - 0.12, z(front - 0.12)], 6), ...rail([east - 0.12, z(front - 0.12)], [east - 0.12, S + 0.1], 1),
    ...nearOnly([[l1 + 0.08, 1], [r0 - 0.08, 1]].flatMap(([a]) => run([on3([a!, z(mouth - 0.1)], 0.85), on3([a!, z(mouth - 0.35)], 0.85), on3([a!, z(front - 0.1)], 0.2)], 0.022, RAIL))),
    ...((): RoofPart[] => { const { a0, a1, b0, b1 } = BED, h = 0.26, t = 0.17; return [slab(a0 - 0.04, b0 - 0.04, a1 + 0.04, b0 + t, 0, h, CONCRETE), slab(a0 - 0.04, b1 - t, a1 + 0.04, b1 + 0.04, 0, h, CONCRETE), slab(a0 - 0.04, b0 + t, a0 + t, b1 - t, 0, h, CONCRETE), slab(a1 - t, b0 + t, a1 + 0.04, b1 - t, 0, h, CONCRETE), slab(a0 + t, b0 + t, a1 - t, b1 - t, 0.18, 0.225, '#2f2723'),
      ...nearOnly(range(9).flatMap((i): RoofPart[] => {
        const a = a0 + 0.55 + i * 0.5, b = b0 + 0.5 + ((i * 7) % 5) * 0.16, tall = 0.2 + ((i * 5) % 3) * 0.08;
        return range(7).map((j) => { const w = (j * 2 * Math.PI) / 7 + i, r = 0.1 + ((i + j) % 3) * 0.05, c = Math.cos(w), d = Math.sin(w), foot = 0.2; return { type: 'crystal', colour: ['#5c7340', '#6f7f45', '#4d6638'][(i + j) % 3]!, corners: [on3([a - d * 0.03, b + c * 0.03], foot), on3([a + d * 0.03, b - c * 0.03], foot), on3([a + c * 0.04, b + d * 0.04], foot), on3([a + c * r * 0.7 - d * 0.045, b + d * r * 0.7 + c * 0.045], foot + tall * 0.7), on3([a + c * r * 0.7 + d * 0.045, b + d * r * 0.7 - c * 0.045], foot + tall * 0.7), on3([a + c * r * 1.4, b + d * r * 1.4], foot + tall)] }; });
      }))]; })(),
  ];
};

const edge = (p: AB, q: AB, y0: number, y1: number, out: number): RoofPart[] => {
  const a0 = Math.min(p[0], q[0]), a1 = Math.max(p[0], q[0]), b0 = Math.min(p[1], q[1]), b1 = Math.max(p[1], q[1]);
  return [slab(a0 - out, b0 - out, a1 + out, b1 + out, y1 - 0.17, y1, EDGE), slab(a0 + 0.05, b0 + 0.05, a1 - 0.05, b1 - 0.05, y0 - 0.02, y1 - 0.12, BRICK)];
};
const box = (a: number, b: number, wa: number, wb: number, y0: number, y1: number, colour = UNIT): RoofPart => slab(a - wa / 2, b - wb / 2, a + wa / 2, b + wb / 2, y0, y1, colour);
const duct = (points: readonly (readonly [a: number, b: number, y: number])[], r = 0.38): RoofPart[] => run(points.map(([a, b, y]) => on3([a, b], y)), r, STEEL, 6);
const roofs = (): RoofPart[] => {
  const g = GYM_ROOF, l = LOW_ROOF, t = 0.3;
  const rows = range(20).flatMap((i): RoofPart[] => {
    const b = -14.6 - i * 1.17, spans: [number, number][] = i < 2 ? [[-3.6, 6]] : i < 3 ? [[-21.8, -16], [-9.6, 6]] : i === 5 || i === 6 ? [[-21.8, -15.4], [-12.6, 6.2]] : i === 8 || i === 9 ? [[-21.8, -15.2], [-12.4, 4]] : i >= 9 && i <= 13 ? [[-21.8, 0.2]] : i === 16 ? [[-21.8, -16], [-12.8, 6.4]] : [[-21.8, 6.4]];
    return spans.map(([p, q]) => ({ type: 'solarPanels', from: ab(p, b), to: ab(q, b), facing: 's', depth: 1.0, low: 0.12, high: 0.3, y: g, colour: '#28334c', frame: '#a7abad' }));
  });
  const tilted = [[-21.6, -8.2], [-6.6, 6.8]].flatMap(([p, q]) => range(4).map((i): RoofPart => ({ type: 'solarPanels', from: ab(p!, 25 + i * 4.1), to: ab(q!, 25 + i * 4.1), facing: 's', depth: 2.3, low: 0.35, high: 1.55, y: l, colour: '#3a5780', frame: '#8f9498' })));
  const pads = (list: readonly (readonly [number, number, number, number])[], y: number): RoofPart[] => nearOnly(list.map(([a, b, wa, wb]) => box(a, b, wa, wb, y, y + 0.06, '#c9c8c0')));
  const orange: AB[] = rect(W + 0.15, 18.1, -17.5, 21.9), [o0, o1, o2, o3] = orange as [AB, AB, AB, AB];
  return [
    ...edge([E - t, S], [E, N], l, LOW_EDGE, 0.08), ...edge([GYM_E, N + t], [E - t - 0.09, N], l, LOW_EDGE, 0.08), ...edge([W, S - t], [E - t - 0.09, S], l, LOW_EDGE, 0.08), ...edge([W + t, S - t - 0.09], [W + 0.09, GYM_S], l, LOW_EDGE, 0.08),
    ...edge([W, N + t], [GYM_E, N], g, GYM_EDGE, 0.08), ...edge([W + 0.09, N + t + 0.09], [W + t, GYM_S - t - 0.09], g, GYM_EDGE, 0.08), ...edge([W + 0.09, GYM_S - t], [GYM_E, GYM_S], g, GYM_EDGE, 0.06), ...edge([GYM_E - t, BAY.s], [GYM_E, GYM_S - t - 0.09], g, GYM_EDGE, 0.06), ...edge([GYM_E - t, N + t + 0.09], [GYM_E, BAY.n], g, GYM_EDGE, 0.06),
    ...edge([GYM_E, BAY.n], [BAY.a, BAY.n + t], g, GYM_EDGE, 0.05), ...edge([GYM_E, BAY.s - t], [BAY.a, BAY.s], g, GYM_EDGE, 0.05), ...edge([BAY.a - t, BAY.n + t + 0.06], [BAY.a, BAY.s - t - 0.06], g, GYM_EDGE, 0.05),
    slab(E - 1.1, PORCH.right - 0.3, E - 0.2, PORCH.left + 0.3, l - 0.06, l + 0.01, ROOF),
    ...rows, ...tilted,
    box(5, -26.8, 7, 3.2, g + 0.3, 17, '#d5d2c6'), ...pads([[5, -26.8, 8.6, 4.8]], g),
    box(-13.2, 0.4, 5, 2.4, g + 0.3, 16.3, '#a9a59c'), ...duct([[-15.6, 1.6, 15.5], [-18.2, 1.4, 15.5], [-18.6, -1.2, 15.4], [-15.5, -2, 15.2]], 0.5),
    box(-8, 12.8, 2.8, 5.6, g + 0.3, 17.2, '#d2cfc2'), ...duct([[-9.5, 13, 15.6], [-13, 12.4, 15.6], [-13.4, 6.8, 15.5], [1.6, 6.2, 15.5], [2, 16.2, 15.4]], 0.5), ...duct([[-13, 11.6, 15.5], [-18.4, 11.6, 15.5], [-18.4, 17, 15.4]], 0.45), box(-2.6, 15.6, 1.4, 1.4, g, 16.1, '#b9b7ae'), ...pads([[-8, 12.8, 4.2, 7]], g),
    { type: 'crystal', colour: '#b9683f', corners: [on3(o0, l), on3(o1, l), on3(o2, l), on3(o3, l), on3(o0, 16.5), on3(o1, 16.5), on3([o0[0], 19.2], 17.4), on3([o1[0], 19.2], 17.4), on3([o2[0], 20.6], 17.1), on3([o3[0], 20.6], 17.1), on3(o2, 15.6), on3(o3, 15.6)] },
    ...nearOnly(range(11).map((i) => slab(W + 0.35 + i * 0.63, 21.88, W + 0.45 + i * 0.63, 21.95, l, 15.6, '#8f4a2c'))),
    box(16.6, -34.2, 2.2, 1.7, l + 0.2, 13.9, '#c4c2b8'), box(18.6, -33.4, 1.1, 1.1, l + 0.2, 13.2), box(16.2, -26, 3, 2, l + 0.2, 14.1, '#cbc8bb'), box(14.4, -23.2, 4.6, 2.2, l + 0.2, 14.4, '#a8a69d'), ...duct([[12.4, -22.8, 13.6], [12.2, -26, 13.6], [11, -29.6, 13.4]], 0.55), ...pads([[17, -34, 5, 4], [15.4, -25, 7, 7.6]], l),
    box(11, 3.4, 2, 3, l + 0.2, 12.6), box(10.6, 8.2, 1.6, 2, l + 0.2, 12.8, '#a9a7a0'), box(11.2, 13.6, 2.2, 3.4, l + 0.2, 12.9), ...duct([[10.2, 14.6, 12.4], [10, 20.8, 12.4], [16.4, 20.6, 12.4], [19.6, 20.8, 11.9]], 0.4), box(16, 20.8, 2.4, 1.8, l + 0.2, 12.5, '#a9a7a0'), ...pads([[11, 3.4, 3.4, 4.4], [11.2, 13.6, 3.6, 5.4], [16, 20.8, 5.4, 3.4]], l),
    box(14, 30, 2.4, 3.2, l + 0.3, 13.1, '#c4c2b8'), ...pads([[14, 30, 4.4, 5.4]], l), ...nearOnly([[18, -8], [15, -13], [19, 12], [18, 27], [9, 37]].map(([a, b]) => box(a!, b!, 0.5, 0.5, l, l + 0.6, '#9b9a94'))),
    ...nearOnly([slab(W - 0.42, 36.6, W + 0.02, 37.3, 4.2, 12, STEEL)]),
  ];
};

export default {
  osm: 'w9916087',
  name: 'Clara Benson Building',
  wall: BRICK,
  roof: ROOF,
  trim: FRAME,
  glass: GLASS,
  style: 'blank',
  surface: 'brick',
  mortar: MORTAR,
  roofParts: [
    ...huron(), ...porch(), ...loggia(), ...harbord(), ...classic(), ...stair(), ...roofs(),
    ...brickwork(SEAM, N + 0.01, GYM_S, 0, GYM_EDGE - 0.12, [], 6, true), ...brickwork(SEAM, GYM_S, S - 0.01, 0, LOW_EDGE - 0.12, [], 7, true),
  ],
} satisfies BuildingProfile;
