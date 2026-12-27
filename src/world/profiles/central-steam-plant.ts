import type { CrystalPoint } from '../appearance/parts/crystal.ts';
import type { BuildingProfile, LocalXZ, RoofPart } from '../appearance/profile.ts';
import { ab, AREA, BLOCK, COOLERS, DOOR, front, GAP, GATE, HALL, LOW, PADS, PLINTH, PLINTH_TOP, polar, radius, RANGE, STACK, STAIR, WING, type AB, type Front } from './kit/central-steam-plant-plan.ts';
import { lettering, textWidth } from './kit/lettering.ts';
import { nearOnly } from './kit/near-only.ts';
import { circle, face, loft, squareWindow, type Face } from './kit/stonework.ts';

const BRICK = '#75574a', WINGBRICK = '#7f5040', RANGEBRICK = '#7d5e49', BLEACHED = '#9c8176', YARDBRICK = '#80593f', LOWBRICK = '#7a4634', MORTAR = '#8b7566';
const STONE = '#9d9281', CONCRETE = '#a19c90', STACKTONE = '#b7afa0', JOINT = '#a59d8e', PALEPIER = '#8f8d85', COPPER = '#7ba898', CAP = '#403d3d', SHADOW = '#33302d';
const WHITE = '#c9cac5', GLASS = '#4a565b', BLIND = '#a9a491', DARKGLASS = '#363c3d', DOORBROWN = '#3c302b', RED = '#80392f', DARKRED = '#5a2a25', IRON = '#26282a';
const SILVER = '#a6abab', GALVANISED = '#8f9494', YELLOW = '#d3a51c', STEEL = '#85888a', DECKSTEEL = '#2f2d2e', SLATS = '#8d9292', TAN = '#b9a27c', PLANT = '#c3c5c0', RUST = '#8f5a3c', TEAL = '#5f8f90', ROOF = '#66696a', RAILS = '#5c4a40';

type Pt = readonly [s: number, y: number];
const range = (n: number): number[] => Array.from({ length: n }, (_, i) => i);
const box = (s: number, w: number, y0: number, y1: number): Pt[] => [[s - w / 2, y0], [s + w / 2, y0], [s + w / 2, y1], [s - w / 2, y1]];
const bar = (F: Face, s0: number, s1: number, y0: number, y1: number, out: number, colour: string, from = -0.05): RoofPart => F.solid([[Math.min(s0, s1), y0], [Math.max(s0, s1), y0], [Math.max(s0, s1), y1], [Math.min(s0, s1), y1]], from, out, colour);
const put = ({ F, s }: Front, u0: number, u1: number, y0: number, y1: number, out: number, colour: string, from?: number): RoofPart => bar(F, s(u0), s(u1), y0, y1, out, colour, from);
const slab = (a0: number, b0: number, a1: number, b1: number, y0: number, y1: number, colour: string): RoofPart =>
  ({ type: 'block', outline: [ab(a0, b0), ab(a1, b0), ab(a1, b1), ab(a0, b1)], y: y0, height: y1 - y0, colour });
const on3 = (a: number, b: number, y: number): CrystalPoint => { const [x, z] = ab(a, b); return [x, y, z]; };
const courses = (F: Face, s0: number, s1: number, y0: number, y1: number, t: number, pitch: number, width: number, colour: string): RoofPart =>
  ({ type: 'scoreLines', faces: [[F.at3(s0, t, y0), F.at3(s1, t, y0), F.at3(s1, t, y1), F.at3(s0, t, y1)]], dir: 'courses', pitch, width, colour, start: y0 + pitch, out: 0.012 });
const lines = (F: Face, s0: number, s1: number, at: readonly number[], t: number, width: number, colour: string): RoofPart[] => at.map((y) => courses(F, s0, s1, y - width * 0.6, y + width * 0.6, t, width * 0.6, width, colour));
const uprights = (F: Face, at: readonly number[], y0: number, y1: number, t: number, colour: string, width = 0.03): RoofPart =>
  ({ type: 'scoreLines', faces: at.map((u) => [F.at3(u - 0.1, t, y0), F.at3(u + 0.1, t, y0), F.at3(u + 0.1, t, y1), F.at3(u - 0.1, t, y1)]), dir: 'ribs', pitch: 1, width, colour, out: 0.012 });
const pipe = (p: CrystalPoint, q: CrystalPoint, r: number, colour: string, n = 6): RoofPart => {
  const d = [q[0] - p[0], q[1] - p[1], q[2] - p[2]] as const, l = Math.hypot(...d), [x, y, z] = [d[0] / l, d[1] / l, d[2] / l];
  const h = Math.hypot(x, z), u = h > 0.01 ? [z / h, 0, -x / h] as const : [1, 0, 0] as const, v = [y * u[2] - z * u[1], z * u[0] - x * u[2], x * u[1] - y * u[0]] as const;
  return { type: 'crystal', colour, corners: [p, q].flatMap((c) => range(n).map((i): CrystalPoint => { const t = (2 * Math.PI * (i + 0.5)) / n, k = r * Math.cos(t), m = r * Math.sin(t); return [c[0] + k * u[0] + m * v[0], c[1] + k * u[1] + m * v[1], c[2] + k * u[2] + m * v[2]]; })) };
};
const run = (points: readonly CrystalPoint[], r: number, colour: string, n = 6): RoofPart[] => points.slice(1).map((q, i) => pipe(points[i]!, q, r, colour, n));
const drum = (a: number, b: number, r: number, y0: number, y1: number, colour: string, n = 12, r1 = r): RoofPart => loft(circle(ab(a, b), r, n), y0, circle(ab(a, b), r1, n), y1, colour);
const louvre = (F: Face, s: number, y: number, w: number, h: number, frame = '#a29c92', dark = SHADOW, pitch = 0.13): RoofPart[] => [
  bar(F, s - w / 2, s + w / 2, y, y + h, 0.04, frame), bar(F, s - w / 2 + 0.07, s + w / 2 - 0.07, y + 0.07, y + h - 0.07, 0.055, dark), courses(F, s - w / 2 + 0.07, s + w / 2 - 0.07, y + 0.07, y + h - 0.08, 0.055, pitch, 0.05, frame),
];

const N = front([HALL.e, HALL.n], [HALL.w, HALL.n], [5, -5]), W = front([HALL.w, HALL.n], [RANGE.w, RANGE.s], [0, 0]), E = front([RANGE.e, RANGE.s], [RANGE.e, RANGE.n], [25, 6]), S = front([RANGE.w, RANGE.s], [RANGE.e, RANGE.s], [5, 5]);
const WN = front([WING.e, WING.n], [WING.w, WING.n], [-25, -5]), WS = front([WING.w, WING.s], [WING.e, WING.s], [-25, 0]), WI = front([WING.pier, WING.s], [WING.pier, WING.n], [-30, 0]);
const BW = front([BLOCK.w, RANGE.s], [BLOCK.w, BLOCK.s], [-3, 18]), BS = front([BLOCK.w, BLOCK.s], [BLOCK.e, BLOCK.s], [-3, 18]), BE = front([BLOCK.e, BLOCK.s], [BLOCK.e, RANGE.s], [-3, 18]);

const TALL = { from: -6.8, pitch: 2.63, w: 1.94, frame: 0.24, sill: 3.5, head: 11.95 } as const;
const tallWindow = (i: number): RoofPart[] => {
  const { F } = N, c = N.s(TALL.from + (i + 0.5) * TALL.pitch), w = TALL.w, f = TALL.frame, o = w / 2 + f, y0 = TALL.sill, y1 = TALL.head, g0 = y0 + f, g1 = y1 - f, t = 0.05, on = t + 0.05;
  const vents = [6.62, 7.36] as const, dark = i % 3 === 1 ? [0, 2] : [];
  return [
    { ...F.solid(box(c, 2 * o, y0, y1), -0.05, t, STONE), glass: '#5d7078', bands: [{ from: F.at3(c, t, g0), to: F.at3(c, t, g1), width: w }] },
    ...nearOnly([-1, 1].map((k) => F.solid(box(c + k * (o - 0.06), 0.12, y0, y1), 0, 0.2, STONE))), ...nearOnly([[y0, y0 + 0.13], [y1 - 0.13, y1]].map(([p, q]) => bar(F, c - o, c + o, p!, q!, 0.2, STONE, 0))),
    ...nearOnly([-1, 1].map((k) => F.solid(box(c + k * (w / 2 + 0.06), 0.12, g0 - 0.11, g1 + 0.11), 0, 0.13, '#8b8172'))),
    uprights(F, [c], g0, g1, on, WHITE, 0.045), ...lines(F, c - w / 2, c + w / 2, [10.62, 9.68, 8.05, 5.68, 4.7], on, 0.04, WHITE),
    bar(F, c - w / 2, c + w / 2, 8.7, 8.82, on + 0.03, WHITE), ...nearOnly([...vents.map((v) => bar(F, c - w / 2, c + w / 2, v - 0.04, v + 0.04, on + 0.03, WHITE)), ...[-2, -1, 0, 1, 2].map((k) => F.solid(box(c + (k * (w - 0.06)) / 4, k % 2 ? 0.07 : 0.1, vents[0], vents[1]), 0, on + 0.03, WHITE))]),
    ...nearOnly(dark.map((k) => F.solid(box(c + ((k - 1.5) * w) / 4, w / 4 - 0.1, vents[0] + 0.05, vents[1] - 0.05), 0, on + 0.01, '#2e2a29'))),
    ...nearOnly([bar(F, c - w / 2, c + w / 2, 5.0, 5.42, 0.106, '#6d6d61', 0)]),
  ];
};
const hood = (at: Front, u0: number, u1: number, y0: number, y1: number, out: number): RoofPart[] => {
  const { F } = at, s0 = Math.min(at.s(u0), at.s(u1)), s1 = Math.max(at.s(u0), at.s(u1)), k = 5, arc = range(k + 1).map((i): Pt => { const q = (Math.PI / 2) * (i / k); return [out * Math.cos(q), y0 + 0.12 + (y1 - y0 - 0.12) * Math.sin(q)]; });
  return [
    { type: 'crystal', colour: COPPER, corners: [s0, s1].flatMap((s) => [F.at3(s, -0.05, y0), F.at3(s, out, y0), ...arc.map(([t, y]) => F.at3(s, t, y)), F.at3(s, -0.05, y1)]) },
    F.slab(s0 + 0.05, s1 - 0.05, 0.02, out - 0.06, y0 - 0.06, 0.08, '#2c302e'), ...nearOnly([s0 - 0.03, s1 + 0.03].map((s): RoofPart => ({ type: 'crystal', colour: '#434d49', corners: [s - 0.02, s + 0.02].flatMap((v) => [F.at3(v, -0.02, y0 - 0.02), F.at3(v, out - 0.03, y0 - 0.02), ...arc.map(([t, y]) => F.at3(v, t - 0.03, y - 0.03))]) }))),
    ...nearOnly(range(Math.floor((s1 - s0) / 0.95)).map((i) => F.slab(s0 + (i + 1) * 0.95, s0 + (i + 1) * 0.95 + 0.05, 0.05, out - 0.05, y0 - 0.12, 0.08, '#4a514d'))),
  ];
};
const office = (u0: number, u1: number): RoofPart[] => {
  const { F } = N, p = Math.min(N.s(u0), N.s(u1)), q = Math.max(N.s(u0), N.s(u1)), c = (p + q) / 2, w = q - p, at = [p + w * 0.36, p + w * 0.69];
  return [squareWindow(F, c, 0.98, w, 2.2, 1, 1, WHITE, '#75807f', { out: 0.07, bar: 0.05 }), ...nearOnly([...at.map((u) => F.solid(box(u, 0.07, 0.98, 3.18), 0, 0.15, WHITE)), ...[1.82, 2.56].map((v) => bar(F, p, q, v - 0.035, v + 0.035, 0.15, WHITE)), bar(F, p + 0.05, at[1]! - 0.03, 1.87, 2.52, 0.126, BLIND), bar(F, p, q, 0.9, 0.99, 0.14, STONE)])];
};
const street = (): RoofPart[] => {
  const { F, s } = N, D = front([DOOR.e, DOOR.back], [DOOR.w, DOOR.back], [-13, -10]), step = DOOR.step;
  return [
    ...range(10).flatMap(tallWindow), ...hood(N, -7.5, 20.4, 13.62, 14.45, 0.72),
    put(N, HALL.w, -20.15, 0, 3.32, 0.05, CONCRETE), put(N, -17.7, -17.15, 0, 3.32, 0.05, CONCRETE), put(N, -14.8, DOOR.w, 0, 3.32, 0.05, CONCRETE), put(N, -20.15, -14.8, 0, 0.94, 0.03, CONCRETE), put(N, -20.15, -14.8, 3.18, 3.32, 0.05, CONCRETE), put(N, HALL.w - 0.05, -11.1, 3.32, 3.42, 0.2, CONCRETE), put(N, HALL.w - 0.08, -11.05, 3.42, 3.5, 0.26, COPPER),
    ...office(-20.15, -17.7), ...office(-17.15, -14.8),
    put(N, DOOR.e, DOOR.e + 0.32, 0, 3.36, 0.32, CONCRETE), slab(DOOR.e - 0.05, DOOR.back - 0.95, DOOR.e + 0.02, DOOR.back + 0.02, 0, DOOR.head, CONCRETE), slab(DOOR.w - 0.02, DOOR.back - 0.95, DOOR.w + 0.05, DOOR.back + 0.02, 0, DOOR.head, CONCRETE),
    slab(DOOR.w, HALL.n + 0.05, DOOR.e, DOOR.back + 0.05, 0, step, '#8f8b80'), put(D, DOOR.w, DOOR.e, step, DOOR.head, 0.03, IRON),
    ...([[-12.45, -11.62], [-13.95, -12.5]] as const).map(([u0, u1]) => squareWindow(D.F, D.s((u0 + u1) / 2), 2.7, u1 - u0, 0.66, 1, 1, IRON, GLASS, { out: 0.05, bar: 0.05 })), squareWindow(D.F, D.s(-12.03), step + 0.1, 0.83, 2.38, 1, 1, IRON, GLASS, { out: 0.05, bar: 0.05 }),
    put(D, -12.5, -13.95, step, 2.62, 0.08, DOORBROWN), ...nearOnly([put(D, -13.21, -13.24, step, 2.62, 0.09, '#211b18'), put(D, -13.24, -12.48, 2.62, 2.69, 0.1, IRON), put(D, -11.62, -12.44, 1.05, 1.55, 0.105, '#8c6b49'), put(D, -11.62, -12.44, 1.55, 1.6, 0.115, IRON), put(D, -11.62, -12.44, 0.98, 1.05, 0.115, IRON), put(D, -13.05, -13.1, 1.05, 1.3, 0.14, SILVER), put(D, -12.75, -13.0, 1.75, 2.05, 0.09, '#d9dad5'), put(D, -13.35, -13.6, 1.72, 1.98, 0.09, '#d9dad5')]),
    put(N, 5.16, 6.24, 0.12, 2.3, 0.03, '#4b4038'), put(N, 5.24, 6.16, 0.12, 2.24, 0.06, '#38322f'), ...nearOnly([put(N, 6.02, 6.08, 1.1, 1.3, 0.12, SILVER), put(N, 5.0, 6.4, 0, 0.12, 0.35, CONCRETE), put(N, 15.65, 16.2, 1.58, 2.05, 0.16, '#cfd0cb'), put(N, 15.8, 16.05, 1.7, 1.93, 0.18, '#777c7a'), put(N, 15.55, 15.95, 2.66, 2.8, 0.16, '#cfd0cb'), put(N, 3.6, 4.05, 0.98, 1.36, 0.2, '#a9adab'), ...[-8.9, 5.3, 18].map((u) => pipe(F.at3(s(u), 0, 15.75), F.at3(s(u), 0.28, 15.72), 0.07, IRON))]),
    ...nearOnly([...run([F.at3(s(15.3), 0.45, 0), F.at3(s(15.3), 0.45, 0.95), F.at3(s(15.1), 0.45, 1.0)], 0.06, IRON), put(N, 14.5, 16, 0, 0.12, 0.8, '#8a8c88'), pipe(F.at3(s(4.7), 0.12, 0), F.at3(s(4.7), 0.12, 0.8), 0.05, IRON)]),
    ...area(), ...sign(),
  ];
  function area(): RoofPart[] {
    const o = 0.05, t = AREA.thick, c = '#8d8674';
    return [
      slab(AREA.w - o, AREA.n - o, AREA.e + o, AREA.n + t + o, AREA.wall, AREA.top, c), slab(AREA.w - o, AREA.n + t + o, AREA.w + t + o, AREA.gate, AREA.wall, AREA.top, c), slab(AREA.e - t - o, AREA.n + t + o, AREA.e + o, HALL.n + 0.02, AREA.wall, AREA.top, c),
      slab(AREA.w - 0.04, AREA.n - 0.04, AREA.e + 0.04, AREA.n + 0.05, 0, 0.3, '#857a66'), slab(AREA.w + 0.1, AREA.gate, AREA.w + 0.17, HALL.n, 0.08, 1.85, '#6f7475'), slab(AREA.w + t - 0.02, AREA.n + t - 0.02, AREA.e - t + 0.02, HALL.n + 0.02, 0, 0.07, '#6d6962'),
      ...nearOnly([0.6, 1.2].map((h) => slab(AREA.w + 0.06, AREA.gate, AREA.w + 0.21, HALL.n, h, h + 0.05, '#555a5b'))), pipe(on3(AREA.e - 1.0, AREA.n + 0.2, 2), on3(AREA.e - 1.0, AREA.n + 0.2, 3.1), 0.04, YELLOW),
    ];
  }
  function sign(): RoofPart[] {
    const G = front([-9.7, -17.2], [-11.1, -17.2], [-10.4, -15]).F, L = G.length, put2 = (line: string, y: number, size: number): RoofPart[] => nearOnly(lettering(G, 0.18, y, size, line, '#e4e6e5', { bold: 0.24, t: 0.06, deep: 0.05 }));
    const size = 0.98 / textWidth('CENTRAL', 1);
    return [G.slab(0.05, L - 0.05, -0.02, 0.07, 0.35, 1.25, '#5b6166'), G.slab(0.05, L - 0.05, -0.02, 0.09, 1.38, 0.22, '#8f979b'), G.slab(0, 0.07, -0.05, 0.1, 0, 1.62, IRON), G.slab(L - 0.07, L, -0.05, 0.1, 0, 1.62, IRON), ...put2('CENTRAL', 1.1, size), ...put2('STEAM', 0.8, size), ...put2('PLANT', 0.5, size)];
  }
};

const steamPipes = (): RoofPart[] => [-21.75, -22.75].flatMap((a, i): RoofPart[] => {
  const r = 0.27, y = 3.24 - i * 0.02, a0 = a + 0.6, n = 8, bend = (b: number, k: 1 | -1, x: number): CrystalPoint[] => [on3(x, b, 2.75), on3(x, b + k * 0.12, y - 0.2), on3(x, b + k * 0.45, y)];
  const north = bend(-16.2, 1, a0), south = bend(7.0, -1, a), path = [on3(a0, -16.2, 0.3), ...north, on3(a, -9, y), ...[...south].reverse(), on3(a, 7.0, 0.25)];
  return [pipe(on3(a0, -16.2, 0.3), on3(a0, -16.2, 2.75), r, SILVER, n), pipe(on3(a, 7.0, 0.25), on3(a, 7.0, 2.75), r, SILVER, n), pipe(on3(a0, -15.75, y), on3(a, -9, y), r, SILVER, n), ...nearOnly([...run(path.slice(1, 4), r, SILVER, n), ...run(path.slice(4, -1), r, SILVER, n), ...[1.1, 1.9, 2.7].flatMap((h) => [drum(a0, -16.2, r + 0.02, h, h + 0.05, GALVANISED, n), drum(a, 7.0, r + 0.02, h, h + 0.05, GALVANISED, n)]), drum(a, 7.0, r + 0.12, 2.1, 2.45, SILVER, n)])];
});
const bollard = (a: number, b: number, y0 = 0, h = 1.35): RoofPart => drum(a, b, 0.09, y0, y0 + h, YELLOW, 6);
const wing = (): RoofPart[] => {
  const c = WING.clear, o = 0.06, w0 = WING.w - o, w1 = WING.pier + o, redDoor = (at: Front, u0: number, u1: number, y0: number, y1: number, leaves: number): RoofPart[] => {
    const p = Math.min(at.s(u0), at.s(u1)), q = Math.max(at.s(u0), at.s(u1)), { F } = at;
    return [bar(F, p, q, y0, y1, 0.08, RED), ...nearOnly([bar(F, p - 0.07, q + 0.07, y0 - 0.05, y1 + 0.09, 0.05, leaves > 1 ? '#b9b2a4' : DARKRED), ...(leaves > 1 ? [bar(F, (p + q) / 2 - 0.015, (p + q) / 2 + 0.015, y0, y1, 0.09, DARKRED)] : [])])];
  };
  const clearance = (b: number, k: number): RoofPart[] => [pipe(on3(-25.3, b, 3.18), on3(-28.6, b, 3.18), 0.08, YELLOW, 8), ...nearOnly([-25.7, -27, -28.2].map((a) => pipe(on3(a, b, 3.2), on3(a, b + k * 0.02, c + 0.05), 0.015, IRON)))];
  return [
    ...redDoor(WN, -24.15, -23.1, 5.9, 7.65, 1), ...nearOnly([put(WN, -22.95, -24.3, 7.72, 7.77, 0.1, '#5b5650'), put(WN, -23.42, -23.78, 7.2, 7.42, 0.09, '#d7d5ce'), put(WN, -23.95, -24.0, 6.75, 6.83, 0.13, SILVER), put(WN, -26.0, -26.45, 3.72, 3.98, 0.03, '#d3d2cb')]),
    ...redDoor(WS, -26.5, -25.15, 5.6, 8.42, 2), ...louvre(WS.F, WS.s(-25.8), 8.75, 1.05, 0.5, '#8b8983'), ...nearOnly([put(WS, -26.15, -25.85, 7.0, 7.2, 0.09, '#d7d5ce'), put(WS, -26.1, -25.7, 3.78, 4.08, 0.03, '#d3d2cb')]),
    slab(w0, WING.n - o, w1, GAP.n, 0, c, PALEPIER), slab(w0, GAP.s, w1, WING.s + o, 0, c, PALEPIER), slab(w1 - 0.02, 4.9, -28.25, WING.s + o, 0, c, PALEPIER), slab(w1, -7.9, w1 + 0.12, -5.9, 0, c, PALEPIER),
    slab(w1 + 0.01, WING.n, HALL.w - 0.02, WING.s, c - 0.05, c + 0.02, '#4a4742'), ...nearOnly([-10, -5.5, -1, 3.5].map((b) => slab(w1 + 0.02, b - 0.15, HALL.w - 0.02, b + 0.15, c - 0.2, c, '#57534c'))),
    ...([[-12.3, -10.3], [-5.8, -3.2], [-3.1, -0.5], [-0.4, 2.2], [2.3, 4.8]] as const).flatMap(([b0, b1]) => [...nearOnly([put(WI, b0, b1, 0.05, 2.75, 0.11, DARKRED), put(WI, (b0 + b1) / 2 - 0.02, (b0 + b1) / 2 + 0.02, 0.05, 2.75, 0.13, '#3f1a18'), put(WI, b0 + 0.35, b0 + 0.75, 1.45, 1.6, 0.12, '#c9c6bf')])]),
    ...nearOnly([...clearance(-13.85, 1), ...clearance(5.95, -1), put(WN, -29.45, -30.0, 2.72, 3.3, 0.11, '#d9dad6'), WN.F.solid(circle([WN.s(-29.72), 3.02], 0.22, 10) as Pt[], 0.1, 0.125, '#b52f28'), put(WN, -29.57, -29.87, 2.98, 3.06, 0.135, '#e6e6e2'), put(WN, -29.5, -29.95, 2.1, 2.62, 0.11, '#d9dad6')]),
    put(W, HALL.n, -13.5, 0, WING.clear, 0.06, PALEPIER), put(W, -13.4, -9.3, 0, 0.9, 0.04, CONCRETE), squareWindow(W.F, W.s(-11.35), 0.92, 4.0, 2.0, 1, 1, WHITE, '#6d7674', { out: 0.07, bar: 0.05 }), ...nearOnly([...[-12.7, -12.02, -10.7, -10.05].map((b) => put(W, b - 0.035, b + 0.035, 0.92, 2.92, 0.15, WHITE)), ...[1.75, 2.45].map((h) => put(W, -13.35, -9.35, h - 0.035, h + 0.035, 0.15, WHITE)), put(W, -10.0, -9.4, 1.0, 1.4, 0.42, '#c4c5bf')]),
    put(W, -6.72, -3.85, 0, 3.02, 0.06, '#a79c86'), put(W, -6.58, -3.99, 0.03, 2.88, 0.09, '#948b78'), ...nearOnly([put(W, -5.3, -5.27, 0.03, 2.88, 0.105, '#4d483f'), put(W, -5.45, -5.4, 1.1, 1.35, 0.15, SILVER)]),
    ...PADS.map(({ outline, top }): RoofPart => ({ type: 'block', outline: grown(outline, 0.04), y: 0, height: top + 0.02, colour: CONCRETE })), ...steamPipes(), ...[-20.2, -21.65, -22.6].map((a) => bollard(a, -16.95, 0.35, 1.3)), ...[-24.0, -22.55, -21.3].map((a) => bollard(a, 7.85, 0.2, 1.35)), bollard(-19.7, 11.6),
    ...run([on3(-23.05, -19.6, 0.1), on3(-23.05, -19.6, 0.95), on3(-23.05, -12.6, 0.95), on3(-23.05, -12.6, 0.1)], 0.03, IRON), pipe(on3(-23.05, -19.6, 0.5), on3(-23.05, -12.6, 0.5), 0.025, IRON), ...[-17.3, -15].map((b) => pipe(on3(-23.05, b, 0), on3(-23.05, b, 0.95), 0.025, IRON)),
    ...[-7.7, -4.9, -2.1].flatMap((b) => [squareWindow(W.F, W.s(b), 10.75, 2.3, 1.15, 1, 1, STONE, DARKGLASS, { out: 0.06, bar: 0.1 }), uprights(W.F, [W.s(b)], 10.8, 11.85, 0.115, STONE, 0.05)]), ...louvre(W.F, W.s(-10.55), 13.62, 1.5, 0.92, '#a89f93', '#4c4c49'),
  ];
};

const SIDES = 32;
const shaft = (y0: number, y1: number, out: number, colour: string, n = SIDES): RoofPart => loft(circle(ab(...STACK.at), radius(y0) + out, n), y0, circle(ab(...STACK.at), radius(y1) + out, n), y1, colour);
const flat = (q: number, half = 0.5, r = STACK.foot - 0.06): Face => {
  const [a, b] = polar(q, r), t = (q * Math.PI) / 180, dx = -Math.sin(t) * half, dy = Math.cos(t) * half;
  return face(ab(a + dx, b + dy), ab(a - dx, b - dy), ab(...STACK.at));
};
const chimney = (): RoofPart[] => {
  const { seam, top } = STACK, c = 0.5, joints = (y0: number, y1: number, out: number): CrystalPoint[][] => range(SIDES).map((i) => { const at = (k: number, y: number): CrystalPoint => { const [x, z] = circle(ab(...STACK.at), radius(y) + out, SIDES)[k % SIDES]!; return [x, y, z]; }; return [at(i + 1, y0), at(i, y0), at(i, y1), at(i + 1, y1)]; });
  const windows = range(9).map((i) => 32 + i * 40).flatMap((q): RoofPart[] => {
    const F = flat(q), y = 5.42, h = 3.12, w = 0.76, metal = q === 72;
    return [
      metal ? F.solid(box(c, w, y, y + h), -0.1, 0.13, '#7b7f7e') : squareWindow(F, c, y, w, h, 1, 1, '#8c867a', q === 112 ? '#5e665f' : '#9ba59f', { out: 0.07, bar: 0.05 }),
      ...(metal ? [] : [uprights(F, [c], y + 0.05, y + h - 0.05, 0.125, '#c9c8bf', 0.03), courses(F, c - w / 2 + 0.05, c + w / 2 - 0.05, y, y + h - 0.05, 0.125, 0.39, 0.03, '#c9c8bf')]),
      ...nearOnly([...[-1, 1].map((k) => F.solid(box(c + k * (w / 2 + 0.05), 0.1, y - 0.08, y + h + 0.08), -0.1, 0.16, JOINT)), F.solid(box(c, w + 0.2, y - 0.1, y), -0.1, 0.17, JOINT), F.solid(box(c, w + 0.2, y + h, y + h + 0.1), -0.1, 0.16, JOINT), ...(q === 112 ? [F.solid(box(c, 0.6, y + h - 0.72, y + h - 0.08), 0, 0.15, '#d0d1cb'), F.solid(circle([c, y + h - 0.4], 0.21, 12) as Pt[], 0.1, 0.165, '#454947')] : [])]),
    ];
  });
  const louvres = nearOnly([95, 185, 275, 5].flatMap((q) => louvre(flat(q, 0.5, radius(10.5) - 0.04), c, 10.25, 0.95, 0.55, '#a39b8c', '#3f3b36', 0.09)));
  const D = flat(138.5, 1.05, STACK.foot + 0.04), m = 1.05, y = PLINTH_TOP;
  const flues = ([[-1.72, 0.3, 0.98], [0.25, 1.72, 0.98], [1.72, -0.3, 0.98], [-0.15, -1.85, 0.7]] as const).flatMap(([a, b, r]): RoofPart[] => {
    const at: AB = [STACK.at[0] + a, STACK.at[1] + b], h = top + (r > 0.8 ? 2.1 : 1.8);
    return [drum(...at, r, top - 0.1, h, '#c2c1ba', 14), ...nearOnly([drum(...at, r + 0.05, h - 0.12, h, '#aeada6', 14), drum(...at, r - 0.09, h, h + 0.012, '#1d1b1a', 14)])];
  });
  const arm = (q: number, y0: number): CrystalPoint => on3(...polar(q, STACK.head + 0.05), y0);
  return [
    { type: 'block', outline: grown(PLINTH, 0.04), y: 0, height: PLINTH_TOP + 0.02, colour: '#9a917f' },
    shaft(0.3, seam, 0.05, STACKTONE), shaft(seam, top, 0, STACKTONE), ...nearOnly([shaft(top - 0.95, top - 0.82, 0.1, '#7b7468'), shaft(top - 0.82, top + 0.02, 0.03, '#c3bcae'), shaft(seam - 0.05, seam + 0.02, 0.075, '#8a8274')]),
    { type: 'scoreLines', faces: joints(0.6, seam - 0.2, 0.05), dir: 'courses', pitch: 1.52, width: 0.045, colour: JOINT, out: 0.012 }, { type: 'scoreLines', faces: joints(seam + 0.1, top - 1, 0), dir: 'courses', pitch: 6.1, width: 0.09, colour: JOINT, out: 0.015 },
    ...flues, ...[45, 135].map((q) => pipe(arm(q, top + 1.55), arm(q + 180, top + 1.55), 0.09, '#d0d1cc', 4)), ...[45, 135, 225, 315].map((q) => pipe(arm(q, top - 0.8), arm(q, top + 1.55), 0.07, '#d0d1cc', 4)), ...nearOnly([45, 135, 225, 315].map((q) => pipe(arm(q, top + 0.7), on3(...polar(q, 1.6), top + 1.55), 0.05, '#d0d1cc'))),
    ...nearOnly([pipe(on3(...polar(197, radius(seam) + 0.05), seam), on3(...polar(197, radius(top - 1) + 0.05), top - 1), 0.05, '#7c7466', 4)]),
    ...windows, ...louvres, ...nearOnly(louvre(flat(173), c, 5.55, 0.34, 0.75, '#a39b8c', '#4c473f', 0.09)), ...nearOnly((() => { const F = flat(139, 0.5, radius(10.5)); return [...run([F.at3(c, 0.05, 9.2), F.at3(c, 0.22, 9.3), F.at3(c, 0.22, 11.8)], 0.085, '#c4baa2', 8), F.solid(box(c, 0.05, 10.2, 11.0), 0, 0.2, '#8a7d63'), pipe(F.at3(c, 0.22, 11.75), F.at3(c, 0.22, 11.95), 0.11, '#c4baa2', 8)]; })()),
    bar(D, m - 1.14, m + 1.14, y, 2.62, 0.02, JOINT, -0.3), bar(D, m - 1.03, m + 1.03, y, 2.5, 0.06, '#d9d9d3', -0.3), ...nearOnly([D.solid([[m - 0.05, y + 0.1], [m + 0.72, y + 0.1], [m + 0.72, 2.2], [m + 0.5, 2.36], [m + 0.17, 2.36], [m - 0.05, 2.2]], 0, 0.085, '#c9cac5'), D.solid([[m + 0.0, y + 0.15], [m + 0.67, y + 0.15], [m + 0.67, 2.17], [m + 0.47, 2.31], [m + 0.2, 2.31], [m + 0.0, 2.17]], 0, 0.1, '#deded8'), ...[0.95, 1.4, 1.75, 2.05].map((h) => D.solid(box(m - 0.18 + (h % 0.7) * 0.2, 0.2, h, h + 0.05), 0, 0.13, '#55595a')), D.solid(box(m + 0.86, 0.12, 1.5, 1.72), 0, 0.12, '#6d7071'), D.solid(box(m + 0.33, 0.34, 2.05, 2.15), 0, 0.11, '#b5532f')]),
    ...(() => { const [p, q] = [150, 128].map((t) => polar(t, STACK.foot + 0.75)) as [AB, AB]; return [drum(...p, 0.07, y, y + 0.95, YELLOW, 8), drum(...q, 0.07, y, y + 0.95, YELLOW, 8), pipe(on3(...p, y + 0.88), on3(...q, y + 0.88), 0.05, YELLOW)]; })(),
  ];
};

const yard = (): RoofPart[] => {
  const { F, s } = S, H = BW.F, h = BW.s;
  const four = (u: number): RoofPart[] => [squareWindow(F, s(u), 19.5, 4.2, 1.35, 1, 1, '#a8a79c', '#54697a', { out: 0.06, bar: 0.08 }), ...nearOnly([-1.05, 0, 1.05].map((d) => F.solid(box(s(u) + d, 0.12, 19.5, 20.85), 0, 0.14, '#b3b2a8'))), courses(F, s(u) - 2.05, s(u) + 2.05, 19.5, 20.75, 0.115, 0.67, 0.04, '#b3b2a8')];
  const blank = (u: number): RoofPart[] => [put(S, u - 1.95, u + 1.95, 13.9, 17.7, 0.05, '#a69a83'), put(S, u - 1.8, u + 1.8, 14.05, 17.55, 0.075, '#97907f')];
  const small = (u: number, y: number): RoofPart[] => [squareWindow(F, s(u), y, 1.1, 0.75, 2, 1, STONE, DARKGLASS, { out: 0.06, bar: 0.07 })];
  return [
    put(S, -20.75, -17.0, 0, 3.55, 0.05, CONCRETE), squareWindow(F, s(-18.95), 0.12, 3.3, 3.28, 1, 1, '#aaa38f', '#6e7369', { out: 0.08, bar: 0.05 }), ...nearOnly([...[-19.55, -18.4].map((u) => put(S, u - 0.04, u + 0.04, 0.12, 3.4, 0.16, '#aaa38f')), ...[0.95, 1.35, 2.45].map((v) => put(S, -20.58, -17.33, v - 0.035, v + 0.035, 0.16, '#aaa38f')), put(S, -20.55, -17.35, 2.5, 3.33, 0.135, '#948c70'), put(S, -20.55, -19.6, 1.4, 2.4, 0.135, '#c0c1a4'), put(S, -19.5, -18.45, 1.75, 2.4, 0.135, '#c0c1a4'), put(S, -19.0, -18.0, 0.25, 0.75, 0.3, '#bdbdb3')]),
    put(S, -20.45, -16.2, 5.05, 5.2, 0.05, STONE), squareWindow(F, s(-18.55), 5.9, 2.35, 1.02, 1, 1, STONE, DARKGLASS, { out: 0.06, bar: 0.07 }), ...nearOnly([put(S, -18.95, -18.35, 6.45, 6.85, 0.4, '#b4b8b8'), put(S, -18.6, -18.53, 5.9, 6.92, 0.13, STONE)]),
    squareWindow(W.F, W.s(7.4), 0.1, 2.15, 3.35, 1, 1, '#55524b', DARKGLASS, { out: 0.06, bar: 0.06 }), ...nearOnly([put(W, 7.36, 7.44, 0.1, 3.45, 0.14, '#55524b'), put(W, 6.35, 8.45, 2.3, 2.38, 0.14, '#55524b')]), put(W, 8.6, 9.35, 0, 3.6, 0.06, PALEPIER), put(W, 6.35, 9.2, 5.05, 5.2, 0.05, STONE),
    ...small(-14.5, 5.95), ...small(-11.2, 5.95),
    ...four(13), ...four(25.3), ...blank(-1.6), ...blank(8.2), ...intake(17.7), ...hood(S, 9.6, 30.2, 10.35, 11.2, 0.78), ...[10.4, 12.6, 22.5, 24.7, 26.9].flatMap((u) => small(u, 8.3)),
    put(S, 12.4, 14.9, 0, 3.4, 0.05, '#5d6263'), courses(F, s(12.4), s(14.9), 0, 3.4, 0.05, 0.16, 0.04, '#484c4d'), put(S, 19.4, 20.5, 0, 2.25, 0.06, '#6d6f70'),
    ...nearOnly([pipe(F.at3(s(31.6), 0.12, 0), F.at3(s(31.6), 0.12, 21.9), 0.07, GALVANISED), put(S, 30.4, 31.1, 16.6, 17.6, 0.08, '#4c5052')]),
    put(BW, 23.0, 24.08, STAIR.top, 7.5, 0.05, '#c8c7c2'), put(BW, 23.08, 24.0, STAIR.top, 7.42, 0.08, '#b7bbbd'), ...nearOnly([put(BW, 23.3, 23.75, 7.75, 7.95, 0.24, '#8f8064'), put(BW, 23.9, 23.94, 6.1, 6.3, 0.13, IRON), bar(H, h(24.65), h(25.05), 0, 2.3, 0.015, '#b9b0a8')]), ...stair(),
    ...nearOnly([...[14.35, 14.85].map((b) => pipe(on3(BLOCK.w - 0.3, b, 0.2), on3(BLOCK.w - 0.3, b, 14.4), 0.025, GALVANISED, 4)), ...range(34).map((i) => pipe(on3(BLOCK.w - 0.3, 14.35, 0.6 + i * 0.4), on3(BLOCK.w - 0.3, 14.85, 0.6 + i * 0.4), 0.018, GALVANISED, 4)), ...range(7).flatMap((i) => run([on3(BLOCK.w - 0.3, 14.3, 7 + i * 0.75), on3(BLOCK.w - 0.8, 14.35, 7 + i * 0.75), on3(BLOCK.w - 0.8, 14.85, 7 + i * 0.75), on3(BLOCK.w - 0.3, 14.9, 7 + i * 0.75)], 0.02, GALVANISED, 4))]),
    put(BS, BLOCK.w, BLOCK.e, 0, 0.4, 0.03, '#a59b8c'), put(BS, -6.95, -4.85, 4.75, 7.45, 0.12, '#d3d1c8'), put(BS, -6.72, -5.08, 4.98, 7.22, 0.135, '#8e8a7c'), squareWindow(BS.F, BS.s(-5.9), 5.5, 1.64, 1.72, 1, 1, '#c5c2b6', '#59605d', { out: 0.15, bar: 0.05 }), ...louvre(BS.F, BS.s(-5.95), 11.2, 1.1, 0.75, '#8d8a80'), put(BS, -3.5, -2.45, 0.1, 2.25, 0.05, '#5b3a30'), put(BS, 0.2, 1.7, 0.1, 2.3, 0.05, '#5b3a30'), ...nearOnly([put(BS, -3.3, -2.95, 2.55, 2.75, 0.24, '#6e6a61')]), bollard(-2.0, BLOCK.s + 0.55),
    slab(-11.6, 21.9, -10.2, 23.6, 0, 2.15, '#c4c6c4'), ...nearOnly([slab(-11.65, 21.85, -10.15, 23.65, 2.15, 2.22, '#8b8e8d'), slab(-11.05, 23.58, -10.7, 23.63, 1.35, 1.95, '#e1e1dc'), slab(-10.98, 23.6, -10.77, 23.65, 1.42, 1.88, IRON)]),
    ...COOLERS.flatMap(([a, b]) => [slab(a - 1.1, b, a + 1.1, b + 2.1, 0.02, 2.05, PLANT), ...nearOnly([slab(a - 1.12, b + 0.15, a + 1.12, b + 1.95, 0.55, 1.8, '#83888a'), ...[-0.5, 0.5].map((d) => drum(a + d, b + 1.05, 0.42, 2.05, 2.16, IRON, 10)), pipe(on3(a, b + 0.1, 1.2), on3(a, RANGE.s, 1.2), 0.08, SILVER)])]),
    ...flues(), ...gatehouse(),
  ];
  function intake(u: number): RoofPart[] {
    const p = s(u) - 1.25, q = s(u) + 1.25;
    return [
      { type: 'crystal', colour: '#b5ae9d', corners: [p, q].flatMap((v) => [F.at3(v, -0.05, 14.4), F.at3(v, 1.25, 14.4), F.at3(v, 1.25, 17.0), F.at3(v, 0.6, 17.9), F.at3(v, -0.05, 17.9)]) },
      ...nearOnly([F.slab(p + 0.1, q - 0.1, 0.05, 1.15, 14.37, 0.05, '#25221f'), ...[0.33, 0.66].map((k) => F.slab(p + (q - p) * k - 0.03, p + (q - p) * k + 0.03, 0.05, 1.15, 14.33, 0.06, '#6f685a')), F.slab(p + 0.1, q - 0.1, 0.57, 0.63, 14.33, 0.06, '#6f685a')]),
    ];
  }
  function stair(): RoofPart[] {
    const { b0, b1, out, top, treads, run: go } = STAIR, a0 = BLOCK.w - out, a1 = BLOCK.w - 0.02, rise = top / (treads + 1), foot = b0 - treads * go, slope = (b: number, k: number): number => top - ((b0 - b) / go) * rise + k;
    const rail = (k: number): RoofPart => pipe(on3(a0, b0, top + k), on3(a0, foot, rise * 0.2 + k), 0.022, RAILS, 4);
    return [
      slab(a0, b0, a1, b1, top - 0.08, top, '#6b5a4c'), ...range(treads).map((i) => slab(a0 + 0.04, b0 - (i + 1) * go - 0.02, a1, b0 - i * go, top - (i + 1) * rise - 0.05, top - (i + 1) * rise, '#6b5a4c')),
      ...[a0, a1 - 0.04].map((a): RoofPart => ({ type: 'crystal', colour: RAILS, corners: [a, a + 0.05].flatMap((v) => [on3(v, b0, slope(b0, -0.32)), on3(v, b0, slope(b0, -0.02)), on3(v, foot, 0), on3(v, foot, 0.16)]) })),
      rail(0.95), ...run([on3(a0, b0, top + 0.95), on3(a0, b1, top + 0.95), on3(a1, b1, top + 0.95)], 0.022, RAILS, 4), ...nearOnly([rail(0.5), ...run([on3(a0, b0, top + 0.5), on3(a0, b1, top + 0.5), on3(a1, b1, top + 0.5)], 0.022, RAILS, 4)]),
      ...nearOnly([...[b0, b1].map((b) => pipe(on3(a0, b, top - 0.05), on3(a0, b, top + 0.95), 0.022, RAILS, 4)), ...range(5).map((i) => { const b = b0 - (i + 1) * 1.2; return pipe(on3(a0, b, slope(b, -0.1)), on3(a0, b, slope(b, 0.95)), 0.022, RAILS, 4); }), ...[b0 + 0.1, b1 - 0.1].map((b) => pipe(on3(a0 + 0.05, b, top - 0.05), on3(a1, b, top - 1.15), 0.035, RAILS, 4))]),
    ];
  }
};

const flues = (): RoofPart[] => {
  const section = (a: number, b: number, y: number, q: number, up: number, w: number, h: number): CrystalPoint[] => {
    const t = (q * Math.PI) / 180, p = (up * Math.PI) / 180, side: AB = [-Math.sin(t), Math.cos(t)], lift = [Math.cos(t) * Math.sin(p), Math.sin(t) * Math.sin(p), Math.cos(p)] as const;
    return [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([i, j]) => on3(a + (side[0] * i! * w + lift[0] * j! * h) / 2, b + (side[1] * i! * w + lift[1] * j! * h) / 2, y + (lift[2] * j! * h) / 2));
  };
  type Bend = readonly [a: number, b: number, y: number, q: number, up: number];
  const duct = (at: readonly Bend[], w: number, h: number): RoofPart[] => [
    ...at.slice(1).map((q, i): RoofPart => ({ type: 'crystal', colour: i % 2 ? '#a0a5a5' : SILVER, corners: [...section(...at[i]!, w, h), ...section(...q, w, h)] })),
    ...nearOnly(at.slice(1, -1).map(([a, b, y, q, up]): RoofPart => { const t = (q * Math.PI) / 180, d = 0.05, c = Math.cos((up * Math.PI) / 180), v = Math.sin((up * Math.PI) / 180); return { type: 'crystal', colour: GALVANISED, corners: [-d, d].flatMap((k) => section(a + Math.cos(t) * c * k, b + Math.sin(t) * c * k, y - v * k, q, up, w + 0.14, h + 0.14)) }; })),
  ];
  const T: AB = [6.9, 20.3], f = { a0: 4.75, a1: 9.05, b0: 18.15, b1: 22.45, top: 13.2 }, deck = 5.35, post = (a: number, b: number, y0: number, y1: number, w = 0.2): RoofPart => slab(a - w / 2, b - w / 2, a + w / 2, b + w / 2, y0, y1, STEEL);
  const beam = (p: CrystalPoint, q: CrystalPoint, r = 0.1): RoofPart => pipe(p, q, r, STEEL, 4), cross = (a0: number, b0: number, a1: number, b1: number): RoofPart[] => [[deck, 9.2], [9.2, f.top]].flatMap(([y0, y1], i) => [beam(on3(a0, b0, i ? y1! : y0!), on3(a1, b1, i ? y0! : y1!), 0.07), beam(on3(a0, b0, y1!), on3(a1, b1, y1!))]);
  const guard = (points: readonly AB[], y: number): RoofPart[] => nearOnly([...[0.55, 1.05].flatMap((k) => run(points.map(([a, b]) => on3(a, b, y + k)), 0.025, YELLOW, 4)), ...points.slice(1).flatMap((q, i) => { const p = points[i]!, n = Math.max(1, Math.round(Math.hypot(q[0] - p[0], q[1] - p[1]) / 1.5)); return range(n + 1).map((k) => { const at: AB = [p[0] + ((q[0] - p[0]) * k) / n, p[1] + ((q[1] - p[1]) * k) / n]; return pipe(on3(...at, y), on3(...at, y + 1.05), 0.025, YELLOW, 4); }); })]);
  const R = front([BLOCK.e, LOW.back], [LOW.w, LOW.back], [3.5, 12]), LS = front([LOW.w, LOW.s], [LOW.e, LOW.s], [7, 16]), LE = front([LOW.e, LOW.s], [LOW.e, RANGE.s], [7, 15]), leaf = (at: Front, u0: number, u1: number, pane: boolean): RoofPart[] => [put(at, u0 - 0.08, u1 + 0.08, 0.2, 2.42, 0.04, '#b9bab6'), put(at, u0, u1, 0.2, 2.34, 0.07, '#c6c7c3'), ...(pane ? nearOnly([put(at, u0 + (u1 - u0) * 0.3, u0 + (u1 - u0) * 0.7, 1.35, 2.15, 0.09, '#2f3536')]) : [])];
  return [
    ...duct([[-12.9, 14.0, 18.6, -45, 0], [-11.2, 12.4, 18.6, -28, 0], [-9.6, 11.8, 18.6, 0, 0], [-6.4, 11.8, 18.6, 0, 0], [-3.4, 11.9, 18.6, 12, 0], [-1.4, 12.8, 18.6, 38, 0], [1.6, 15.2, 18.6, 40, 0], [4.6, 17.8, 18.6, 42, 0], [6.0, 19.2, 18.2, 50, 28], [6.8, 20.1, 17.0, 50, 62], [6.95, 20.35, 15.3, 50, 90], [6.95, 20.35, 14.0, 50, 90]], 1.8, 2.0),
    ...duct([[4.9, 11.1, 9.1, 90, -90], [4.9, 11.1, 18.4, 90, -90], [4.9, 11.6, 19.7, 90, -45], [4.9, 12.9, 20.2, 90, 0], [4.9, 14.2, 19.7, 90, 45], [4.9, 14.8, 18.4, 90, 90], [4.9, 14.8, 12.4, 90, 90]], 1.9, 1.65),
    drum(...T, 1.85, deck + 0.35, 11.9, SILVER, 20), drum(...T, 1.85, 11.9, 13.1, SILVER, 20, 1.0), drum(...T, 1.05, 13.05, 14.1, GALVANISED, 14), ...nearOnly([6.9, 8.4, 9.9, 11.4].map((y) => drum(...T, 1.88, y, y + 0.06, GALVANISED, 20))),
    ...[f.a0, f.a1].flatMap((a) => [f.b0, f.b1].map((b) => post(a, b, 0.2, f.top))), ...nearOnly([...cross(f.a0, f.b1, f.a1, f.b1), ...cross(f.a1, f.b1, f.a1, f.b0), ...cross(f.a0, f.b0, f.a0, f.b1)]), beam(on3(f.a0, f.b0, f.top), on3(f.a1, f.b0, f.top)),
    slab(3.2, 17.4, 9.4, 23.3, deck - 0.3, deck, DECKSTEEL), post(3.4, 23.1, 0.2, deck - 0.3, 0.24), post(3.4, 17.6, 0.2, deck - 0.3, 0.24), ...guard([[3.25, 17.5], [3.25, 23.25], [9.35, 23.25], [9.35, 17.5]], deck),
    slab(2.4, RANGE.s, 9.4, 17.0, 8.9, 9.1, DECKSTEEL), ...guard([[2.6, 16.9], [9.35, 16.9], [9.35, RANGE.s + 0.1]], 9.1), ...[[8.85, 16.8], [8.85, 10.6]].map(([a, b]) => post(a!, b!, LOW.top, 13)), post(3.1, 16.8, 0.2, 13), beam(on3(3.1, 16.8, 13), on3(8.85, 16.8, 13)), beam(on3(8.85, 16.8, 13), on3(8.85, 10.4, 13)),
    slab(3.1, RANGE.s, 9.3, 10.28, 12.2, 12.4, DECKSTEEL), slab(5.86, 10.28, 9.3, 16.9, 12.2, 12.4, DECKSTEEL), slab(3.1, 15.62, 5.86, 16.9, 12.2, 12.4, DECKSTEEL), ...guard([[3.2, 16.85], [9.25, 16.85], [9.25, RANGE.s + 0.1]], 12.4),
    drum(4.9, 14.8, 0.85, 9.1, 12.3, GALVANISED, 12), slab(6.4, 10.6, 8.2, 12.0, 9.1, 11.6, '#a89a80'), ...nearOnly([slab(7.0, 13.2, 7.9, 14.6, 9.1, 10.9, '#3f7f86'), pipe(on3(7.4, 13.9, 10.9), on3(5.9, 14.3, 14.6), 0.2, '#3f7f86', 8), slab(6.6, 14.9, 8.8, 16.2, 12.4, 13.7, '#6f7475'), ...run([on3(3.4, 16.2, 12.4), on3(3.4, 16.2, 19.2), on3(4.2, 15.4, 19.2)], 0.09, IRON)]),
    ...[-7.6, -3.6].flatMap((a) => [...[10.9, 12.8].map((b) => post(a, b, BLOCK.deck, 17.6, 0.16)), ...nearOnly([beam(on3(a, 10.9, 17.5), on3(a, 12.8, 17.5), 0.09), beam(on3(a, 10.9, 13.4), on3(a, 12.8, 17.4), 0.05)])]),
    ...[[1.0, 14.0], [-0.4, 15.6]].map(([a, b]) => post(a!, b!, BLOCK.deck, 17.6, 0.16)),
    ...leaf(R, 3.0, 3.75, true), ...leaf(R, 3.77, 4.5, true), ...leaf(LS, 7.4, 8.3, true), put(LE, 12.0, 15.2, 0, 3.3, 0.05, '#6f7475'), courses(LE.F, LE.s(15.2), LE.s(12.0), 0, 3.3, 0.05, 0.18, 0.05, '#565b5c'),
    ...nearOnly([...[17.85, 18.35].map((b) => pipe(on3(BLOCK.e + 0.25, b, 0.2), on3(BLOCK.e + 0.25, b, deck + 1), 0.03, YELLOW, 4)), ...range(14).map((i) => pipe(on3(BLOCK.e + 0.25, 17.85, 0.5 + i * 0.36), on3(BLOCK.e + 0.25, 18.35, 0.5 + i * 0.36), 0.02, YELLOW, 4))]), ...[23.4, 24.2].flatMap((b) => run([on3(BLOCK.e - 0.05, b, 0.75), on3(BLOCK.e + 0.4, b, 0.72), on3(BLOCK.e + 0.55, b, 0.5), on3(BLOCK.e + 0.55, b, 0)], 0.17, SILVER, 8)), ...nearOnly([put(BE, 21.6, 22.1, 1.5, 2.1, 0.03, '#d3d2cb')]),
  ];
};

const gatehouse = (): RoofPart[] => {
  const G = front([GATE.e, GATE.n], [GATE.w, GATE.n], [34, -6]), { F } = G, c = G.s(34.1), w = 3.5, h = 3.85, he = front([HALL.e, HALL.s], [HALL.e, HALL.n], [20, -5]);
  return [
    bar(F, c - w / 2 - 0.12, c + w / 2 + 0.12, 0, h + 0.12, 0.04, '#8a8d8b'), bar(F, c - w / 2, c + w / 2, 0.02, h, 0.07, SLATS), courses(F, c - w / 2, c + w / 2, 0.02, h, 0.07, 0.115, 0.04, '#737877'), ...nearOnly([-1, 1].map((k) => F.solid(box(c + k * (w / 2 + 0.05), 0.12, 0, h + 0.08), 0, 0.14, '#7c807f'))),
    ...nearOnly([F.solid(box(G.s(33.3), 0.3, 5.0, 5.2), 0, 0.26, '#6b675e'), ...run([F.at3(G.s(35.7), 0.1, 5.8), F.at3(G.s(36.2), 0.1, 5.2), F.at3(G.s(36.2), 0.1, 0)], 0.05, '#4c3a34', 4), ...[32.05, 32.25].map((a) => pipe(F.at3(G.s(a), 0.1, 0.2), F.at3(G.s(a), 0.1, 3.6), 0.05, GALVANISED))]),
    slab(33.1, -7.4, 35.7, -4.6, GATE.deck, 8.7, '#3c4650'), slab(33.02, -7.48, 35.78, -4.52, 8.7, 8.85, '#4c5660'), ...nearOnly([slab(33.8, -7.46, 35.0, -7.38, 6.7, 8.2, '#59636b'), slab(33.92, -7.48, 34.88, -7.42, 6.82, 8.08, '#9aa19f')]), { type: 'scoreLines', faces: [[on3(35.7, -7.4, 5.9), on3(33.1, -7.4, 5.9), on3(33.1, -7.4, 8.7), on3(35.7, -7.4, 8.7)]], dir: 'ribs', pitch: 0.2, width: 0.07, colour: '#2b333b', out: 0.012 }, drum(32.4, -8.2, 0.62, GATE.deck, 6.85, SILVER, 14),
    ...nearOnly([pipe(he.F.at3(he.s(-9.75), 0.35, 3.3), he.F.at3(he.s(-9.75), 0.35, 7.4), 0.11, YELLOW, 8), ...[0.12, 0.24].map((t, i) => pipe(he.F.at3(he.s(-10.0 - i * 0.12), t, 2.9), he.F.at3(he.s(-10.0 - i * 0.12), t, 7.6), 0.035, YELLOW)), put(he, -10.7, -10.4, 2.4, 2.75, 0.12, '#8d918f'), slab(HALL.e + 0.05, -11.2, HALL.e + 0.95, -9.6, 0, 0.16, CONCRETE), slab(HALL.e + 0.15, -10.7, HALL.e + 0.8, -10.0, 0.16, 0.75, '#242628')]),
    ...[-9.95, -10.25, -10.55].map((b) => bollard(HALL.e + 1.05, b, 0, 1.15)), ...[[32.7, -12.2], [35.4, -12.2]].map(([a, b]) => bollard(a!, b!, 0, 1.0)),
    ...run([E.F.at3(E.F.length - 0.25, 0.12, 6), E.F.at3(E.F.length - 0.25, 0.12, 23.4), E.F.at3(E.F.length - 0.25, 0.05, 23.9), E.F.at3(E.F.length - 0.25, 0.1, 24.5)], 0.1, GALVANISED, 5), ...nearOnly([8, 12, 16, 20].map((y) => E.F.solid(box(E.F.length - 0.25, 0.4, y, y + 0.08), 0, 0.24, '#6b6f70'))),
  ];
};

const roofs = (): RoofPart[] => {
  const o = 0.1, k = 0.36, d = HALL.deck, r = RANGE.deck, rm = RANGE.middle;
  const edge = (a0: number, b0: number, a1: number, b1: number, y0: number, y1: number, sides: string, colour = CAP): RoofPart[] => {
    const has = (c: string): boolean => sides.includes(c), A0 = has('w') ? a0 - o : a0, A1 = has('e') ? a1 + o : a1;
    return [...(has('n') ? [slab(A0, b0 - o, A1, b0 + k, y0, y1, colour)] : []), ...(has('s') ? [slab(A0, b1 - k, A1, b1 + o, y0, y1, colour)] : []), ...(has('w') ? [slab(a0 - o, has('n') ? b0 + k : b0, a0 + k, has('s') ? b1 - k : b1, y0, y1, colour)] : []), ...(has('e') ? [slab(a1 - k, has('n') ? b0 + k : b0, a1 + o, has('s') ? b1 - k : b1, y0, y1, colour)] : [])];
  };
  const unit = (a: number, b: number, w: number, l: number, y0: number, y1: number, colour = PLANT): RoofPart => slab(a - w / 2, b - l / 2, a + w / 2, b + l / 2, y0, y1, colour);
  const mushroom = (a: number, b: number, q: number, y: number): RoofPart[] => [...nearOnly([drum(a, b, q * 0.55, y, y + 0.75, '#a8aca9', 10)]), ...nearOnly([drum(a, b, q, y + 0.7, y + 0.95, PLANT, 12)]), drum(a, b, q, y + 0.95, y + 1.3, PLANT, 12, q * 0.3)];
  const cowl = (a: number, b: number, w: number, l: number, y: number): RoofPart[] => [...nearOnly([unit(a, b, w * 0.7, l * 0.7, y, y + 0.7, '#9da19e')]), unit(a, b, w, l, y + 0.65, y + 0.95), { type: 'crystal', colour: PLANT, corners: [[-1, -1, 0], [1, -1, 0], [1, 1, 0], [-1, 1, 0], [-0.45, -0.45, 1], [0.45, -0.45, 1], [0.45, 0.45, 1], [-0.45, 0.45, 1]].map(([i, j, v]) => on3(a + (i! * w) / 2, b + (j! * l) / 2, y + 0.95 + v! * 0.35)) }];
  const light = (a: number, b: number, w: number, l: number, y: number, colour = '#8fa0a4'): RoofPart[] => [...nearOnly([unit(a, b, w, l, y, y + 0.3, '#b7bab6'), unit(a, b, w - 0.2, l - 0.2, y + 0.3, y + 0.33, colour)])];
  const stains = nearOnly([[-18.2, 6.0, 1.5], [1.2, 6.3, 1.9]].map(([a, b, q]) => drum(a!, b!, q!, r, r + 0.02, '#4b4d4e', 9)));
  const posts = (a0: number, b0: number, a1: number, b1: number, y: number): RoofPart[] => { const n = Math.round(Math.hypot(a1 - a0, b1 - b0) / 2.4); return nearOnly([...[0.55, 1.05].map((h) => pipe(on3(a0, b0, y + h), on3(a1, b1, y + h), 0.02, '#7a7d7b', 4)), ...range(n + 1).map((i) => { const a = a0 + ((a1 - a0) * i) / n, b = b0 + ((b1 - b0) * i) / n; return pipe(on3(a, b, y), on3(a, b, y + 1.05), 0.02, '#7a7d7b', 4); })]); };
  return [
    ...edge(HALL.w, HALL.n, HALL.e, RANGE.n, d - 0.03, HALL.top, 'nwe'), ...edge(WING.w, WING.n, WING.e, WING.s, WING.deck - 0.03, WING.top, 'nws'), ...edge(BLOCK.w, RANGE.s, BLOCK.e, BLOCK.s, BLOCK.deck - 0.03, BLOCK.top, 'wse', '#55504b'), ...edge(GATE.w, GATE.n, GATE.e, GATE.s, GATE.deck - 0.03, GATE.top, 'nes', '#4a443f'),
    ...edge(RANGE.w, RANGE.n, RANGE.m0, RANGE.s, r - 0.03, RANGE.top, 'nws'), ...edge(RANGE.m1, RANGE.n, RANGE.e, RANGE.s, r - 0.03, RANGE.top, 'nes'), ...edge(RANGE.m0, RANGE.n, RANGE.m1, RANGE.s, rm - 0.02, rm + 0.12, 'ns', '#7f8a83'),
    ...mushroom(-12.7, -7.3, 0.85, d), ...mushroom(-12.8, -0.8, 0.8, d), ...cowl(-4, -7.4, 2.1, 2.0, d), ...cowl(-3.9, -1.2, 1.9, 1.7, d), ...light(-0.8, -8.6, 0.8, 1.3, d), ...light(-7.1, 0.9, 1.3, 1.3, d), ...light(1.8, 0.9, 1.4, 1.4, d), ...light(-0.3, -5.5, 1.2, 0.8, d), ...light(1.7, -5.5, 1.1, 0.8, d, '#9a6f5c'), ...light(7.2, -4.1, 0.7, 0.7, d),
    ...nearOnly([[-15.5, -10.4], [-10.6, -11.2], [-3.2, -11.0], [4.3, -8.8], [5.2, -1.6], [9.0, -11.9], [3.6, -12.2]].map(([a, b], i) => drum(a!, b!, 0.09, d, d + (i % 2 ? 0.6 : 1.5), i % 2 ? '#c9ccca' : '#a1a5a3', 8))), ...nearOnly([slab(9.5, HALL.n + 0.4, 9.7, RANGE.n, d, d + 0.12, '#494b4c')]),
    slab(10.3, -10.1, 16.3, -9.5, d, d + 0.5, TAN), slab(10.3, -9.5, 10.95, -3.5, d, d + 0.5, TAN), slab(15.7, -9.5, 16.3, -7.9, d, d + 0.5, TAN), ...nearOnly([slab(18.6, -8.1, 22.2, -7.5, d, d + 0.45, TAN), slab(24.5, -9.35, 29.4, -8.85, d, d + 0.4, TAN)]),
    unit(13.9, -7.2, 2.35, 2.5, d + 0.25, d + 1.55), unit(20.1, -5.7, 2.2, 2.3, d + 0.25, d + 1.4), ...nearOnly([unit(13.9, -7.2, 2.0, 2.1, d, d + 0.25, IRON), unit(20.1, -5.7, 1.9, 2.0, d, d + 0.25, IRON), drum(13.9, -7.2, 0.75, d + 1.55, d + 1.63, '#7a7e7c', 12)]),
    ...[18.18, 20.52].flatMap((a): RoofPart[] => [{ type: 'crystal', colour: TEAL, corners: [-1.1, 1.1].flatMap((i) => [on3(a + i, -14.3, d + 0.75), on3(a + i, -14.3, d + 1.7), on3(a + i, -13.5, d + 2.35), on3(a + i, -12.0, d + 2.35), on3(a + i, -12.0, d + 0.75)]) }, slab(a - 1.1, -12.0, a + 1.1, -9.8, d + 0.3, d + 2.3, RUST), ...nearOnly([slab(a - 1.0, -14.34, a + 1.0, -14.2, d + 0.7, d + 0.95, SHADOW), slab(a - 1.0, -14.0, a + 1.0, -12.0, d, d + 0.75, '#3b3f40'), slab(a - 0.95, -11.8, a + 0.95, -10.0, d + 2.3, d + 2.36, '#a0714d')])]), unit(18.4, -8.7, 2.5, 1.4, d + 0.2, d + 1.9, '#7f9da0'), ...nearOnly([-8.95, -8.6, -8.25].map((b) => pipe(on3(19.6, b, d + 1.1), on3(21.9, b, d + 1.1), 0.09, SILVER))),
    slab(24.2, -12.4, 29.1, -9.9, d + 0.95, d + 2.05, '#5a6062'), slab(24.15, -12.45, 29.15, -9.85, d + 2.05, d + 2.2, '#b4b8b7'), ...nearOnly(range(10).map((i) => drum(24.7 + (i % 5) * 0.97, i < 5 ? -11.75 : -10.55, 0.4, d + 2.2, d + 2.34, IRON, 10))), ...nearOnly([...[24.4, 26.65, 28.9].flatMap((a) => [-12.2, -10.1].map((b) => slab(a - 0.07, b - 0.07, a + 0.07, b + 0.07, d, d + 0.95, STEEL))), ...range(5).map((i) => slab(24.3 + i * 0.96, -12.47, 24.38 + i * 0.96, -12.38, d + 0.95, d + 2.05, '#b4b8b7'))]),
    slab(23.4, -8.85, 26.7, -8.65, d, d + 1.5, '#6f716e'), slab(23.4, -5.75, 26.7, -5.55, d, d + 1.5, '#6f716e'), slab(23.4, -8.65, 23.6, -5.75, d, d + 1.5, '#6f716e'), slab(26.5, -8.65, 26.7, -5.75, d, d + 1.5, '#6f716e'), slab(23.6, -8.65, 26.5, -5.75, d, d + 0.55, IRON),
    slab(13.1, -2.4, 17.4, 2.45, d, 21.5, '#a0927a'), slab(13.0, -2.5, 17.5, 2.42, 21.5, 21.68, '#c4ae88'), slab(17.4, -2.4, 20.2, 2.45, d, 19.7, '#a0927a'), slab(17.4, -2.5, 20.3, 2.42, 19.7, 19.86, '#c4ae88'), ...nearOnly([slab(14.6, -2.46, 15.6, -2.38, d + 0.1, d + 2.2, '#7c7263')]),
    slab(25.4, -3.7, 29.0, 1.1, 18.1, 20.4, '#cdd0cc'), slab(25.9, -3.2, 27.2, 0.6, 20.4, 20.75, '#b0b5b3'), ...nearOnly([...[25.6, 28.8].flatMap((a) => [-3.5, 0.9].map((b) => slab(a - 0.09, b - 0.09, a + 0.09, b + 0.09, d, 18.1, '#c4c6c2'))), ...[25.6, 28.8].map((a) => pipe(on3(a, -3.5, d + 0.1), on3(a, 0.9, 18.1), 0.05, '#c4c6c2', 4)), ...range(3).map((i) => drum(28.2, -2.7 + i * 1.5, 0.45, 20.4, 20.47, IRON, 10))]),
    ...run([on3(29.6, -5.5, d + 0.5), on3(30.8, -5.5, d + 0.5), on3(30.8, 2.3, d + 0.5)], 0.16, '#d5d6d1', 5),
    ...stains, drum(-19.4, 9.0, 0.3, r, r + 2.1, SILVER, 12), ...cowl(12.1, 8.2, 2.3, 2.4, rm), slab(18.2, 2.6, 20.7, 4.8, rm, rm + 1.2, '#c2b29b'), ...nearOnly([unit(19.45, 3.7, 1.9, 1.7, rm + 1.2, rm + 1.26, '#8c7a68')]), unit(16.3, 5.7, 2.1, 2.4, rm, rm + 0.35, '#a2524a'), unit(10.7, 3.9, 2.8, 0.8, r, r + 0.75, '#c3bca9'), unit(26.4, 6.0, 2.1, 1.3, r + 0.3, r + 0.9, '#cbc4b2'), ...nearOnly([...run([on3(26.4, 6.0, r + 0.7), on3(27.6, 5.2, r + 0.9), on3(28.3, 4.7, r + 0.5)], 0.17, '#cbc4b2', 8), slab(22.0, 3.0, 22.6, 4.2, r, r + 0.8, '#b9b2a2'), ...[-14, -9.5, -4, 8.2, 24.0, 30.9].map((a, i) => drum(a, 6.2, 0.11, r, r + 0.5 + (i % 3) * 0.2, i % 2 ? '#c9ccca' : '#54585a', 8)), ...[12.9, 14.6, 18.3, 20].map((a) => drum(a, 6.0, 0.1, rm, rm + 0.5, '#c9ccca', 8))]),
    ...nearOnly([-6.8, 22].flatMap((a) => [...[-0.25, 0.25].map((k) => pipe(on3(a + k, RANGE.n - 0.2, d), on3(a + k, RANGE.n - 0.2, r + 1.2), 0.03, GALVANISED, 4)), ...range(15).map((i) => pipe(on3(a - 0.25, RANGE.n - 0.2, d + 0.4 + i * 0.4), on3(a + 0.25, RANGE.n - 0.2, d + 0.4 + i * 0.4), 0.02, GALVANISED, 4))])),
    ...posts(HALL.w + 0.5, HALL.n + 0.45, 16.6, HALL.n + 0.45, d), ...posts(22.2, HALL.n + 0.45, HALL.e - 0.5, HALL.n + 0.45, d), ...posts(HALL.w + 0.5, HALL.n + 0.45, HALL.w + 0.5, RANGE.n, d), ...posts(HALL.e - 0.5, HALL.n + 0.45, HALL.e - 0.5, RANGE.n, d), ...nearOnly([9.6, 22.6].flatMap((a) => [pipe(on3(a, HALL.n + 0.45, d), on3(a, HALL.n + 0.45, d + 1.9), 0.03, '#7a7d7b', 4), slab(a - 0.18, HALL.n + 0.25, a + 0.18, HALL.n + 0.55, d + 1.8, d + 2.1, '#8d908e')])),
    ...nearOnly([[-26, -5], [-26.4, 1.2]].map(([a, b]) => drum(a!, b!, 0.12, WING.deck, WING.deck + 0.5, '#54585a', 8))), ...mushroom(-6.3, 24.0, 0.55, BLOCK.deck), ...nearOnly([[-6.4, 20.4], [-1.2, 21.0]].map(([a, b]) => drum(a!, b!, 0.12, BLOCK.deck, BLOCK.deck + 0.45, '#c9ccca', 8))), slab(-9.35, 12.9, -8.0, 13.6, 12.2, 13.0, STEEL),
  ];
};

function grown(ring: readonly AB[], by: number): LocalXZ[] {
  const a0 = ring.reduce((n, [a]) => n + a, 0) / ring.length, b0 = ring.reduce((n, [, b]) => n + b, 0) / ring.length;
  return ring.map(([a, b]) => ab(a + Math.sign(a - a0) * by, b + Math.sign(b - b0) * by));
}
const on = (...points: AB[]): LocalXZ[] => points.map(([a, b]) => ab(a, b));

export default {
  osm: 'w20174304',
  name: 'Central Steam Plant',
  style: 'blank', wall: BRICK, roof: ROOF, trim: STONE, glass: GLASS,
  surface: 'brick', mortar: MORTAR,
  wallColours: [
    { parts: on([-11.2, 13.5], [-20.2, -17.5], [-23, 7.2], [9.2, 21.5], STACK.at), colour: CONCRETE, minLength: 0.1 },
    { parts: on([-25, -5], [-30.1, -12], [-30.1, 0], [-30.1, -9.2]), colour: WINGBRICK, minLength: 0.5 },
    { parts: on([0, 6], [15, 6], [27, 6]), colour: RANGEBRICK }, { parts: on([-3, 18], [7, 12]), colour: YARDBRICK }, { walls: on([BLOCK.w, 18]), colour: BLEACHED },
    { parts: on([25, AREA.n + 0.15], [AREA.w + 0.15, -17], [AREA.e - 0.15, -16.5]), colour: LOWBRICK, minLength: 0.1 },
  ],
  doors: [{ wall: ab(-13.2, DOOR.back), width: 1.2, height: 2.2, shape: 'rect' }],
  roofParts: [...street(), ...wing(), ...chimney(), ...yard(), ...roofs()],
} satisfies BuildingProfile;
