import type { CrystalPoint } from '../appearance/parts/crystal.ts';
import type { BuildingProfile, LocalXZ, RoofPart } from '../appearance/profile.ts';
import { rotatedPlan } from './kit/rotated-plan.ts';
import { packWall } from './kit/pack-wall.ts';
import type { WallFrame } from './kit/wall-frame.ts';


const RED = '#994d3a';
const TAN = '#b08a71';
const STRIPE = '#b8967f';
const CONCRETE = '#a7a399';
const METAL = '#b4b9ba';
const GLASS = '#475557';
const GREEN_GLASS = '#5f8583';
const BLOCK = '#8fa39c';
const DARK = '#3b4243';
const VAULT = '#9ba3a6';
const PANEL = '#232f42';
const WHITE = '#dedfda';
const LOGO = '#b3283a';

const GRID = 16.55, at = rotatedPlan(GRID);
const STRIP = at(-20, 30), GYM = at(-20, 5), TOWER = at(4.3, 22.4), DRUM = at(15.5, 6.4), SQUARE = at(2, -8), FRONT = at(20, 22);
const POOL = at(12, -30), DECK = at(3.5, -30), ENTRY = at(25.7, -42), STAIR = at(25.7, -30), PASSAGE = at(25.7, -15);
const PLANT = at(40, -34), NORTH = at(40, -44), OVERHANG = at(29.5, -44.5), COURT_E = at(44.8, -17), COURT_S = at(36, -11.2), PLAZA_WALL = at(29.15, 30);
const wall = (a0: number, b0: number, a1: number, b1: number, inside: LocalXZ, left = 0, right = 0): WallFrame => packWall(at(a0, b0), at(a1, b1), inside, left, right);
const box = (a0: number, a1: number, b0: number, b1: number, y: number, height: number, colour: string): RoofPart =>
  ({ type: 'block', outline: [at(a0, b0), at(a1, b0), at(a1, b1), at(a0, b1)], y, height, colour });
const range = (n: number): number[] => Array.from({ length: n }, (_, i) => i);

const WIDE: [number, number][] = [[3.7, 4.35], [7.4, 8.0]];
const THIN: [number, number][] = [[1.75, 1.87], [2.7, 2.82], [5.2, 5.32], [6.3, 6.42], [9.0, 9.12], [10.1, 10.22]];
const TAN_FROM = 11.1;
const stripes = (parts: LocalXZ[], bands: [number, number][], colour: string, depth: number): RoofPart => ({ type: 'wallBands', parts, minLength: 1, bands, depth, colour });
const BRICKS = [STRIP, GYM, SQUARE, FRONT, NORTH, TOWER, POOL, ENTRY, PASSAGE];
const walls: RoofPart[] = [
  stripes(BRICKS, [[0, 0.75]], CONCRETE, 0.07),
  stripes([STRIP, GYM, FRONT, SQUARE, TOWER, POOL], WIDE, TAN, 0.035), stripes([NORTH, ENTRY, PASSAGE], WIDE.slice(0, 1), TAN, 0.035),
  stripes([STRIP, GYM, FRONT, SQUARE, TOWER], THIN, STRIPE, 0.03), stripes([NORTH, POOL, ENTRY], THIN.slice(0, 4), STRIPE, 0.03),
  stripes([TOWER], [[11.1, 11.75], [14.8, 15.45]], TAN, 0.035), stripes([TOWER], [[12.8, 12.92], [13.8, 13.92], [16.4, 16.52], [17.4, 17.52]], STRIPE, 0.03), stripes([TOWER], [[18.1, 18.8]], TAN, 0.035),
  ...[STRIP, GYM, SQUARE].map((p): RoofPart => ({ type: 'wallCladding', parts: [p], minLength: 1, from: TAN_FROM, depth: 0.05, colour: TAN })),
  { type: 'wallCladding', parts: [NORTH], minLength: 1, from: 7.4, depth: 0.05, colour: TAN },
  { type: 'wallCladding', parts: [OVERHANG], minLength: 1, from: 0, depth: 0.05, colour: TAN, datum: 'base' },
  stripes([NORTH], [[11.0, 11.12]], '#a67d62', 0.07), stripes([STRIP], [[14.4, 14.48]], '#a67d62', 0.07),
  ...([[STRIP, 18], [SQUARE, 15.6], [FRONT, 12], [PLANT, 18.2], [NORTH, 14.8], [POOL, 7.4], [ENTRY, 8], [STAIR, 13.8]] as [LocalXZ, number][]).map(([p, top]) => stripes([p], [[top - 0.22, top]], METAL, 0.12)),
  stripes([OVERHANG], [[14.8 - 7.4 - 0.22, 14.8 - 7.4]], METAL, 0.12),
  { type: 'cornice', parts: [DRUM], height: 0.45, overhang: 0.15, colour: '#d2d0c8' },
];

const pane = (F: WallFrame, s: number, y: number, w: number, h: number, glass = GLASS): RoofPart => F.window(s, y, w, h, METAL, glass, { depth: 0.08, bar: 0.08 });
const grid = (F: WallFrame, s: number, y: number, w: number, h: number, cols: number, rows: number, o: { frame?: string; glass?: string; out?: number; bar?: number } = {}): RoofPart => {
  const { frame = METAL, glass = GLASS, out = 0.08, bar = 0.09 } = o, pw = w / cols, ph = h / rows;
  return {
    type: 'crystal', colour: frame, glass,
    corners: [y, y + h].flatMap((v) => [F.at3(s - w / 2, -0.05, v), F.at3(s + w / 2, -0.05, v), F.at3(s + w / 2, out, v), F.at3(s - w / 2, out, v)]),
    bands: range(cols * rows).map((i) => {
      const u = s - w / 2 + (i % cols + 0.5) * pw, v = y + Math.floor(i / cols) * ph;
      return { from: F.at3(u, out, v + bar / 2), to: F.at3(u, out, v + ph - bar / 2), width: pw - bar };
    }),
  };
};

const SOUTH = wall(-43.6, 37.3, 0.3, 37.3, STRIP, -1, -3), UPPERS = [21.3, 27.8, 34.3, 40.6];
const SOUTH_EAST = wall(0.3, 37.3, 0.3, 26, STRIP, -5, 0), WEST = wall(-43.6, -9.5, -43.6, 37.3, GYM, 5, -1);
const grosvenor: RoofPart[] = [
  ...UPPERS.map((s) => grid(SOUTH, s, 12.7, 4.3, 3.5, 4, 3)),
  ...UPPERS.flatMap((s) => [s - 1.6, s + 1.6]).flatMap((s) => [pane(SOUTH, s, 1.75, 1.75, 1.9), pane(SOUTH, s, 5.2, 1.75, 2.0)]),
  ...[2.5, 5.6].map((s) => pane(SOUTH, s, 1.75, 1.5, 1.8)),
  grid(SOUTH, 3.6, 14.2, 4.2, 2.4, 3, 1, { glass: '#7b8089', frame: '#8d8f94' }),
  ...[2.4, 4.8].flatMap((s) => [pane(SOUTH_EAST, s, 1.75, 1.0, 1.9), pane(SOUTH_EAST, s, 5.2, 1.0, 2.0)]),
  ...range(6).map((i) => WEST.slab(33.0 + i * 2.1, 34.9 + i * 2.1, -0.05, 0.08, 14.8, 2.1, '#83878c')),
  ...[41.5, 44.5].map((s) => WEST.slab(s - 0.5, s + 0.5, -0.05, 0.08, 2.0, 0.7, '#83878c')),
  grid(WEST, 29.4, 12.2, 1.3, 4.2, 1, 3, { glass: GREEN_GLASS, out: 0.35 }),
];

const PLAZA = wall(0.3, 25.2, 29.4, 25.2, FRONT, -3, -3), FLOOR = 1.05;
const BOX = { s0: 8.6, s1: 18.4, y0: 4.2, y1: 13.4, out: 2.5 };
const glassBox: RoofPart = {
  type: 'crystal', colour: '#4d5c5e', glass: GREEN_GLASS,
  corners: [BOX.y0, BOX.y1].flatMap((y) => [PLAZA.at3(BOX.s0, -0.05, y), PLAZA.at3(BOX.s1, -0.05, y), PLAZA.at3(BOX.s1, BOX.out, y), PLAZA.at3(BOX.s0, BOX.out, y)]),
  bands: range(5).flatMap((r) => {
    const h = (BOX.y1 - BOX.y0) / 5, y = BOX.y0 + r * h, w = (BOX.s1 - BOX.s0) / 4;
    return [
      ...range(4).map((c) => ({ from: PLAZA.at3(BOX.s0 + (c + 0.5) * w, BOX.out, y + 0.04), to: PLAZA.at3(BOX.s0 + (c + 0.5) * w, BOX.out, y + h - 0.04), width: w - 0.08 })),
      ...[BOX.s0, BOX.s1].map((s) => ({ from: PLAZA.at3(s, BOX.out / 2, y + 0.04), to: PLAZA.at3(s, BOX.out / 2, y + h - 0.04), width: BOX.out - 0.1 })),
    ];
  }),
};
const logo = (F: WallFrame, s: number, y: number, size: number, t: number): RoofPart[] => {
  const p = (u: number, v: number): [CrystalPoint, CrystalPoint] => [F.at3(s + u * size, t, y + v * size), F.at3(s + u * size, t + 0.07, y + v * size)];
  const shape = (pts: [number, number][], colour: string): RoofPart => ({ type: 'crystal', colour, corners: pts.flatMap(([u, v]) => p(u, v)) });
  return [shape([[-0.5, 1], [-0.16, 1], [0.15, 0.48], [-0.15, 0.42]], LOGO), shape([[-0.15, 0], [0.15, 0], [0.15, 0.5], [-0.15, 0.42]], LOGO), shape([[-0.05, 1], [0.6, 1], [0.27, 0.52]], '#cf4a55')];
};
const entrance: RoofPart[] = [
  grid(PLAZA, 11.9, FLOOR, 11, 2.35, 8, 1, { out: 0.1, glass: '#54625f' }), grid(PLAZA, 11.9, FLOOR + 2.4, 11, 0.65, 4, 1, { out: 0.1 }),
  ...([[7.6, '#c8b73e'], [10.4, '#3d88b5'], [13.1, '#7fae49'], [14.5, '#b32f63']] as [number, string][]).map(([s, c]) => PLAZA.slab(s - 0.55, s + 0.55, 0.1, 0.17, FLOOR + 0.1, 2.1, c)),
  PLAZA.slab(6.2, 18.4, -0.05, 2.6, 4.1, 0.14, '#5f6668'),
  glassBox, ...logo(PLAZA, 17.3, 4.6, 2.3, BOX.out + 0.03),
  ...[24.0, 26.9].flatMap((s) => [pane(PLAZA, s, 1.95, 1.3, 1.45), pane(PLAZA, s, 5.6, 1.3, 1.35), pane(PLAZA, s, 9.0, 1.3, 1.3)]),
  box(0.35, 28.9, 25.2, 31.2, 0, FLOOR, '#9b938a'),
  ...range(3).map((k) => box(2.6, 26.1, 31.2 + k * 0.4, 31.6 + k * 0.4, 0, FLOOR - (k + 1) * 0.26, CONCRETE)),
  box(26.1, 28.9, 30.6, 32.6, 0, 1.75, CONCRETE), box(0.35, 2.6, 30.9, 33.5, 0, 1.3, CONCRETE),
  ...[21.5, 25, 28].map((a, i) => box(a - 0.5, a + 0.5, 27, 28, FLOOR, 0.5, i % 2 ? '#2c2c2f' : '#5b2a2e')),
];

const exact = (a: number, b: number, y: number): CrystalPoint => {
  const c = Math.cos((GRID * Math.PI) / 180), s = Math.sin((GRID * Math.PI) / 180);
  return [a * c + b * s, y, b * c - a * s];
};
const skylight = (a0: number, b0: number, a1: number, b1: number, a2: number, b2: number, a3: number, b3: number): RoofPart => {
  const p = exact, da = (a2 + a3 - a0 - a1) / 2, db = (b2 + b3 - b0 - b1) / 2;
  const mix = (u: number, v: number): CrystalPoint => p(a0 + (a1 - a0) * u + da * v, b0 + (b1 - b0) * u + db * v, 15.7 + 1.5 * v);
  const width = Math.hypot(a1 - a0, b1 - b0) / 5;
  return {
    type: 'crystal', colour: METAL, glass: GREEN_GLASS,
    corners: [p(a0, b0, 15.55), p(a1, b1, 15.55), p(a2, b2, 15.55), p(a3, b3, 15.55), p(a0, b0, 15.7), p(a1, b1, 15.7), p(a2, b2, 17.2), p(a3, b3, 17.2)],
    bands: range(5).map((i) => ({ from: mix((i + 0.5) / 5, 0.04), to: mix((i + 0.5) / 5, 0.96), width: width - 0.12 })),
  };
};
const COURT_W = wall(0.9, 20, 0.9, -9.5, SQUARE, -2, -1);
const roofs: RoofPart[] = [
  skylight(12, -9.4, 19, -9.4, 18, -4.6, 13, -4.6), skylight(1.3, 10, 1.3, 3, 4.4, 4.2, 4.4, 9), skylight(29, 3, 29, 10, 26.6, 9, 26.6, 4.2),
  box(11.2, 18.6, 2.6, 9.8, 18.6, 0.12, '#55585a'), box(12.2, 16.8, 3.8, 8.6, 18.6, 2.6, '#8b9193'),
  { type: 'block', outline: [at(-38, -6.5), at(-5, -6.5), at(-2.5, -4), at(-2.5, 14.5), at(-5, 17), at(-38, 17), at(-40.5, 14.5), at(-40.5, -4)], y: 14, height: 0.12, colour: '#5c6945' },
  box(-36, -5, 5.6, 6.6, 14, 0.18, '#b3a48c'), box(-21.6, -20.8, -6, 16.4, 14, 0.18, '#b3a48c'), box(-18.5, -7, -4.6, 4.8, 14, 0.3, '#8d7357'), box(-31, -25, 9, 10, 14, 0.6, CONCRETE), box(-31, -25, 12, 13, 14, 0.6, CONCRETE),
  {
    type: 'crystal', colour: METAL, glass: GREEN_GLASS,
    corners: ([[18.7, 14], [20.6, 14], [20.6, 17.2], [18.7, 15.2]] as [number, number][]).flatMap(([q, y]) => [-43.4, 0].map((a) => exact(a, q, y))),
    bands: range(20).map((i) => { const a = -43.4 + (i + 0.5) * 2.17, p = at(a, 18.8), q = at(a, 20.5); return { from: [p[0], 15.3, p[1]] as CrystalPoint, to: [q[0], 17.1, q[1]] as CrystalPoint, width: 1.95 }; }),
  },
  box(-43.6, -34.5, -9.5, -9.1, 14, 1.5, TAN), box(-11.5, 0.9, -9.5, -9.1, 14, 1.5, TAN), box(-34.5, -11.5, -9.5, -9.1, 15.15, 0.35, TAN), box(-34.5, -11.5, -9.5, -9.1, 14, 0.25, TAN),
  ...range(6).map((i) => box(-31.2 + i * 3.3 - 0.2, -31.2 + i * 3.3 + 0.2, -9.5, -9.1, 14.2, 1.0, TAN)),
  box(-43.6, -43.2, -9.1, -6.5, 14, 1.5, TAN), box(-43.6, -43.2, 9.5, 18.7, 14, 1.5, TAN), box(-43.6, -43.2, -6.5, 9.5, 15.15, 0.35, TAN), box(-43.6, -43.2, -6.5, 9.5, 14, 0.25, TAN),
  ...range(4).map((i) => box(-43.6, -43.2, -3.3 + i * 3.2 - 0.2, -3.3 + i * 3.2 + 0.2, 14.2, 1.0, TAN)),
  COURT_W.slab(0, COURT_W.length, -0.3, 0.1, 15.6, 0.1, METAL),
  box(-37, -28, 25.5, 30.5, 18, 2.6, '#a9aeb0'), box(-25.5, -23, 23.5, 31, 18, 2.2, '#999ea0'), box(-21, -11, 27, 31.5, 18, 2.4, '#d3d1ca'), box(-9.8, -6.2, 28.5, 33, 18, 3.6, '#a3a8aa'), box(-9, -7.2, 24, 28, 19, 2.2, '#b0b4b5'),
];

const V = { mid: 14.7, half: 8.9, base: 7.1, rise: 4.1, from: -43.2, to: -10.2, n: 14 };
const arc = (t: number, grow = 0): [number, number] => [V.mid - (V.half + grow) * Math.cos(Math.PI * t), V.base + (V.rise + grow) * Math.sin(Math.PI * t)];
const tube = (b0: number, b1: number, grow: number, colour: string): RoofPart => ({
  type: 'crystal', colour,
  corners: [b0, b1].flatMap((b) => range(V.n + 1).map((i): CrystalPoint => { const [a, y] = arc(i / V.n, grow), p = at(a, b); return [p[0], y, p[1]]; })),
});
const solar = (i: number, b0: number, b1: number): RoofPart => {
  const [a0, y0] = arc((i + 0.08) / V.n), [a1, y1] = arc((i + 0.92) / V.n), on = (s: number, o: number): [number, number] => {
    const ax = a0 + (a1 - a0) * s, yx = y0 + (y1 - y0) * s, l = Math.hypot(a1 - a0, y1 - y0);
    return [ax + (-(y1 - y0) / l) * o, yx + ((a1 - a0) / l) * o];
  };
  return { type: 'crystal', colour: PANEL, corners: [b0, b1].flatMap((b) => [on(0, 0), on(1, 0), on(1, 0.22), on(0, 0.22)].map(([a, y]): CrystalPoint => { const p = at(a, b); return [p[0], y, p[1]]; })) };
};
const POOL_N = wall(17.8, -45.9, 5.8, -45.9, POOL, -1, 1), POOL_CORNER = wall(23.6, -43.6, 17.8, -45.9, POOL, 2, -2), POOL_W = wall(5.8, -45.9, 5.8, -9.8, POOL, 3, 1);
const END = wall(23.6, -43.75, 5.8, -43.75, POOL);
const DECK_W = wall(1.3, -45.5, 1.3, -9.8, DECK, 5, 0), DECK_N = wall(5.8, -45.5, 1.3, -45.5, DECK, -1, -3);
const POSTS = range(9).map((i) => -45.2 + i * 4.35);
const pool: RoofPart[] = [
  tube(V.from, V.to, 0, VAULT), tube(-43.7, V.from, 0.12, TAN), tube(-10.2, -9.9, 0.1, TAN),
  { type: 'crystal', colour: DARK, corners: [0, 0.1].flatMap((t) => range(9).map((i) => END.at3(8.9 - 2.6 * Math.cos((Math.PI * i) / 8), t, 8.7 + 1.35 * Math.sin((Math.PI * i) / 8)))) },
  ...[3, 5, 8, 10].flatMap((i) => [[-40.5, -33], [-31.5, -23.5], [-22, -14.5]].map(([p, q]) => solar(i, p!, q!))),
  grid(POOL_N, 4.3, 2.35, 1.95, 2.0, 1, 1),
  grid(POOL_CORNER, 3.1, 0.75, 5.7, 6.3, 3, 2, { glass: BLOCK, frame: '#b9c2bb', bar: 0.14 }),
  ...[4, 12.6, 21.2, 29.8].flatMap((s) => [grid(POOL_W, s, 4.2, 1.6, 2.2, 1, 1), POOL_W.slab(s - 0.6, s + 0.6, -0.05, 0.08, 0.75, 2.2, '#86978f')]),
  ...POSTS.flatMap((b) => [box(1.35, 1.7, b - 0.17, b + 0.17, 0, 6.9, CONCRETE), box(1.35, 5.8, b - 0.13, b + 0.13, 6.5, 0.4, CONCRETE)]),
  box(1.35, 1.7, -45.4, -10.2, 6.5, 0.4, CONCRETE),
  ...[DECK_W, DECK_N].flatMap((F) => [
    F.slab(0.1, F.length - 0.1, -0.15, -0.07, 4.7, 0.09, WHITE), F.slab(0.1, F.length - 0.1, -0.15, -0.07, 3.8, 0.07, WHITE),
    ...range(Math.floor(F.length / 0.42)).map((i) => F.slab(0.2 + i * 0.42, 0.27 + i * 0.42, -0.15, -0.07, 3.85, 0.88, WHITE)),
  ]),
  ...range(Math.floor(DECK_W.length / 0.6)).map((i) => DECK_W.slab(0.3 + i * 0.6, 0.37 + i * 0.6, -0.3, -0.22, 0, 3.3, WHITE)),
  ...[0.4, 1.8, 3.0].map((y) => DECK_W.slab(0.2, DECK_W.length - 0.2, -0.3, -0.22, y, 0.08, WHITE)),
];

const N = wall(46.7, -46, 27.8, -46, NORTH, 5, 0), N_W = wall(27.8, -46, 27.8, -38.4, NORTH), N_S = wall(27.8, -23.3, 46.7, -23.3, NORTH, -5, 0);
const N_BLOCK = wall(34.2, -46, 27.8, -41.5, NORTH, 2, 1), E_N = wall(27.8, -43.1, 23.6, -43.1, ENTRY, 2, 0), N_E = wall(46.7, -23.3, 46.7, -46, NORTH);
const STAIR_N = wall(27.8, -40.5, 23.6, -40.5, STAIR, 2, 2), PLANT_E = wall(46.7, -29.4, 46.7, -38.4, PLANT, -4, 4), SQ_E = wall(29.4, 17.5, 29.4, -9.8, SQUARE, 0, -4);
const COLS = range(6).map((i) => 1.8 + i * 3.06);
const round = (F: WallFrame, s: number, y: number, r: number, t: number, colour: string): RoofPart =>
  ({ type: 'crystal', colour, corners: [-0.05, t].flatMap((o) => range(12).map((i) => F.at3(s + r * Math.cos((Math.PI * i) / 6), o, y + r * Math.sin((Math.PI * i) / 6)))) });
const north: RoofPart[] = [
  ...COLS.flatMap((s) => [grid(N, s, 8.1, 2.45, 2.5, 1, 2), grid(N, s, 11.5, 2.45, 2.5, 1, 2)]),
  ...COLS.slice(0, 4).flatMap((s) => [grid(N, s, 1.45, 1.45, 2.1, 1, 1), grid(N, s, 5.1, 1.45, 2.0, 1, 1)]),
  ...[1.95, 5.5].flatMap((s) => [grid(N_W, s, 8.1, 2.9, 2.5, 1, 2), grid(N_W, s, 11.5, 2.9, 2.5, 1, 2)]),
  ...COLS.flatMap((s) => [grid(N_S, s, 8.1, 2.45, 2.5, 1, 2), grid(N_S, s, 11.5, 2.45, 2.5, 1, 2), grid(N_S, s, 4.8, 2.45, 2.0, 1, 1)]),
  grid(N_BLOCK, N_BLOCK.length / 2, 0.75, N_BLOCK.length - 0.3, 6.5, 4, 2, { glass: BLOCK, frame: '#b9c2bb', bar: 0.14 }),
  { type: 'colonnade', from: at(28.5, -45.4), to: at(28.7, -45.4), count: 1, radius: 0.34, height: 7.35, y: 0, beam: 0.05, colour: '#b5b2a9' },
  round(N_BLOCK, 2.4, 5.7, 0.95, 0.2, '#d8dcdc'), ...logo(N_BLOCK, 2.4, 5.2, 1.0, 0.21),
  grid(E_N, 2.1, 0.15, 3.0, 2.4, 3, 1), grid(E_N, 2.1, 2.6, 3.0, 0.8, 3, 1), grid(E_N, 2.1, 4.5, 3.0, 2.6, 2, 2),
  grid(STAIR_N, 2.1, 8.1, 4.0, 5.2, 5, 5, { glass: GREEN_GLASS, bar: 0.12 }), E_N.slab(0.2, 4.0, 0, 1.4, 0, 0.12, CONCRETE),
  N_E.slab(1.0, 2.1, -0.05, 0.08, 0.1, 2.3, '#8e9290'), N_E.slab(10, 10.8, -0.05, 0.08, 2.9, 0.4, METAL), round(SQ_E, 24.6, 13.5, 0.95, 0.1, '#85898c'), PLANT_E.slab(1, 2.2, -0.05, 0.08, 15.6, 0.9, '#85898c'),
  ...[COURT_E, COURT_S].map((p) => stripes([p], [[2.7, 3.1]], METAL, 0.1)), ...[COURT_E, COURT_S].map((p) => stripes([p], [[0, 0.6]], CONCRETE, 0.08)),
  {
    type: 'crystal', colour: '#c9cfcf', glass: GREEN_GLASS,
    corners: [31, 38].flatMap((a) => [exact(a, -23.35, 0), exact(a, -20.5, 0), exact(a, -23.35, 4.6), exact(a, -20.5, 3.3)]),
    bands: range(5).flatMap((i) => { const s = 3.9 + i * 1.4; return [{ from: N_S.at3(s, 2.8, 0.9), to: N_S.at3(s, 2.8, 3.2), width: 1.25 }, { from: N_S.at3(s, 2.7, 3.35), to: N_S.at3(s, 0.1, 4.55), width: 1.25 }]; }),
  },
  stripes([PLAZA_WALL], [[0, 1.7]], CONCRETE, 0.04),
];

export default {
  osm: 'w32773277',
  name: 'Metro Central YMCA',
  style: 'blank', wall: RED, roof: '#a09889', trim: METAL, glass: GLASS,
  surface: 'brick', mortar: '#b98a78',
  wallColours: [
    { parts: [DRUM, PLANT], colour: TAN }, { parts: [STAIR, OVERHANG], colour: TAN }, { parts: [DECK, PLAZA_WALL], colour: CONCRETE },
  ],
  roofParts: [...walls, ...grosvenor, ...entrance, ...roofs, ...pool, ...north],
} satisfies BuildingProfile;
