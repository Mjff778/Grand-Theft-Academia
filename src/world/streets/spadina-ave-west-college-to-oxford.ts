import type { CrystalPoint } from '../appearance/parts/crystal.ts';
import type { RoofPart } from '../appearance/profile.ts';
import type { BandSpec, StreetEntry, WindowAt } from '../appearance/street-profile.ts';
import { lettering, textWidth } from '../profiles/kit/lettering.ts';
import { wallFrame, type WallFrame } from '../profiles/kit/wall-frame.ts';

const row = (ats: number[], width: number, height: number, extra: Partial<WindowAt> = {}): WindowAt[] =>
  ats.map((at) => ({ at, width, height, ...extra }));
const brick = (shop: number, mortar: string, material: 'brick' | 'painted-brick' = 'brick'): BandSpec[] => [
  { to: shop, material, mortar, window: 'none' },
  { material, mortar, window: { width: 0.9, height: 1.6 }, floor: 3.3, spacing: 2.6, firstSill: 0.9 },
];

const BLACK = '#1f1f21', SASH = '#2c2a2b', PANE = '#39434a';

const F438 = wallFrame([14.59, 1.42], [8.73, -18.95], [0, 0]);
const F440 = wallFrame([14.62, 1.58], [10.04, -14.31], [0, 0]);
const F446 = wallFrame([18.66, -0.91], [16.31, -9.07], [0, 0]);
const F452 = wallFrame([20.54, 0.87], [16.96, -11.59], [0, 0]);
const F456 = wallFrame([16.75, -0.17], [14.29, -8.72], [0, 0]);
const F458 = wallFrame([17.85, 0.62], [14.7, -10.34], [0, 0]);
const F464 = wallFrame([20.79, -0.11], [17.75, -10.69], [0, 0]);
const F466 = wallFrame([20.9, 0.39], [17.86, -10.19], [0, 0]);
const F474 = wallFrame([12.57, 6.08], [7.74, -10.69], [0, 0]);

const shopDoor = (f: WallFrame, at: number, width: number, frame: string, head = 2.3): RoofPart[] => [
  f.slab(at - width / 2 + 0.05, at + width / 2 - 0.05, 0, 0.1, 0, 0.63, '#272b30'), f.slab(at - width / 2, at + width / 2, 0, 0.1, head - 0.02, 0.09, frame),
];
const panels = (f: WallFrame, pieces: readonly (readonly [number, number, number, number])[], colour: string, out = 0.1): RoofPart[] =>
  pieces.map(([a, b, y0, y1]) => f.slab(a, b, 0, out, y0, y1 - y0, colour));

function archRing(f: WallFrame, s: number, y: number, r: number, half: number, thick: number, colour: string, n = 5, out = 0.1): RoofPart[] {
  const end = Math.asin(Math.min(1, half / r));
  const point = (k: number, radius: number, t: number): CrystalPoint => {
    const a = -end + (2 * end * k) / n;
    return f.at3(s + radius * Math.sin(a), t, y + radius * Math.cos(a));
  };
  return Array.from({ length: n }, (_, k): RoofPart => ({
    type: 'crystal', colour, corners: [0, out].flatMap((t) => [point(k, r - thick, t), point(k + 1, r - thick, t), point(k + 1, r, t), point(k, r, t)]),
  }));
}
const hood = (f: WallFrame, s: number, half: number, y: number, drop: number, colour: string): RoofPart[] => [
  f.slab(s - half, s + half, 0, 0.12, y, 0.14, colour), f.slab(s - half, s - half + 0.16, 0, 0.12, y - drop, drop, colour), f.slab(s + half - 0.16, s + half, 0, 0.12, y - drop, drop, colour),
];
const strip = (f: WallFrame, s: number, y0: number, y1: number, colour: string, corbel: string, half = 0.17): RoofPart[] => [
  f.slab(s - half, s + half, 0, 0.14, y0, y1 - y0, colour), f.slab(s - half - 0.03, s + half + 0.03, 0, 0.2, y0 - 0.28, 0.28, corbel),
];
const disc = (f: WallFrame, s: number, y: number, r: number, colour: string, t0 = 0.02, t1 = 0.14, squash = 1): RoofPart => ({
  type: 'crystal', colour,
  corners: [t0, t1].flatMap((t) => Array.from({ length: 8 }, (_, k) => f.at3(s + r * Math.cos((k * Math.PI) / 4), t, y + squash * r * Math.sin((k * Math.PI) / 4)))),
});

const OX = wallFrame([-12.37, 11.88], [12.81, 4.64], [0, 0]);
const TAN = '#8f7762', CONCRETE = '#8b8783', LEDGE = '#76706a', GREEN = '#3f6a62', TEAL_PANE = '#3b5557', LIGHT = '#b9b9b6';
const TOP_BACK = -1.9;
const BACK = wallFrame([-17.79, -6.95], [-12.37, 11.88], [0, 0]), NORTH = wallFrame([-1.64, -11.6], [-17.79, -6.95], [0, 0]), BACK_ROWS = [6.42, 9.4, 12.5, 15.2];
type SD = readonly [s: number, t: number];
const plan = (pts: readonly SD[], y: number, height: number, colour: string): RoofPart => ({ type: 'block', outline: pts.map(([s, t]) => F438.at(s, t)), y, height, colour });
const circle = (s: number, t: number, r: number, a0: number, a1: number, n: number): SD[] =>
  Array.from({ length: n + 1 }, (_, k): SD => { const a = ((a0 + ((a1 - a0) * k) / n) * Math.PI) / 180; return [s + r * Math.cos(a), t + r * Math.sin(a)]; });
const glassRound = (pts: readonly SD[], y: number, height: number): RoofPart => ({
  type: 'stripWindows', colour: GREEN, glass: TEAL_PANE,
  windows: pts.slice(1).map((p, i) => ({ left: F438.at(p[0], p[1]), right: F438.at(pts[i]![0], pts[i]![1]), y, height })),
});
const strips = (f: WallFrame, t: number, list: readonly (readonly [number, number, number, number, number[]])[]): RoofPart => ({
  type: 'stripWindows', colour: GREEN, glass: TEAL_PANE,
  windows: list.map(([a, b, y, height, lights]) => ({ left: f.at(a, t), right: f.at(b, t), y, height, lights })),
});
const column = (f: WallFrame, s: number, t: number, r: number, y: number, height: number, colour = CONCRETE): RoofPart =>
  ({ type: 'block', outline: Array.from({ length: 8 }, (_, k) => f.at(s + r * Math.cos((k * Math.PI) / 4 + 0.39), t + r * Math.sin((k * Math.PI) / 4 + 0.39))), y, height, colour });
const columns = (f: WallFrame, ats: number[]): RoofPart[] => ats.flatMap((s) => [
  f.slab(s - 0.32, s + 0.32, 0, 0.4, 0, 0.75, CONCRETE), column(f, s, 0.1, 0.27, 0.75, 3.5), column(f, s, 0.08, 0.25, 6.4, 4.5),
]);
const FLOORS: readonly (readonly [number, number])[] = [[6.42, 1.7], [9.4, 1.4]];
const bay = (f: WallFrame, a: number, b: number, boxes: readonly (readonly [number, number, number])[]): RoofPart[] => [
  strips(f, 0.05, FLOORS.map(([y, h]) => [a, b, y, h, [1, 1, 1]])),
  ...boxes.flatMap(([p, q]) => [f.slab(p - 0.05, q + 0.05, 0, 0.3, 8.15, 1.22, TAN), ...FLOORS.map(([y, h]) => f.slab(p, q, 0, 0.3, y - 0.04, h + 0.08, GREEN))]),
  strips(f, 0.3, boxes.flatMap(([p, q, n]) => FLOORS.map(([y, h]) => [p, q, y, h, Array.from({ length: n }, () => 1)] as [number, number, number, number, number[]]))),
];
const loggia = (f: WallFrame, a: number, b: number): RoofPart[] => FLOORS.flatMap(([y, h]) => [f.slab(a, b, 0, 0.1, y, h, '#2b2c2c'), f.slab(a, b, 0.1, 0.16, y + 0.05, 0.42, '#8b9a9c')]);
const ledges = (f: WallFrame, a: number, b: number): RoofPart[] => [
  f.slab(a, b, 0, 0.18, 4.25, 1.9, CONCRETE), f.slab(a, b, 0, 0.34, 6.12, 0.28, LEDGE), f.slab(a, b, 0, 0.2, 10.85, 0.38, CONCRETE), f.slab(a, b, 0, 0.34, 12.42, 0.42, LEDGE),
];
const CORNER: SD = [0, -2.6];
const corner = (out: number, y: number, height: number, colour: string): RoofPart => plan([CORNER, ...circle(CORNER[0], CORNER[1], 2.6 + out, 90, 180, 5)], y, height, colour);
const drums = (pts: readonly SD[]): RoofPart[] => [
  plan(pts, 13.75, 0.27, CONCRETE), plan(pts, 14.0, 1.2, TAN), plan(pts, 16.6, 0.3, CONCRETE), plan(pts, 16.88, 1.45, TAN), plan(pts, 18.3, 0.1, LEDGE),
];
const ox = (s: number, t: number): SD => [-2.6 - t, s - 28.8];
const eastBalcony = (s: number): RoofPart[] => drums(circle(s, TOP_BACK, 1.45, 180, 0, 6));
const oxBalcony = (s: number): RoofPart[] => drums(Array.from({ length: 7 }, (_, k): SD => { const a = (Math.PI * k) / 6; return ox(s + 1.45 * Math.cos(a), TOP_BACK + 1.45 * Math.sin(a)); }));
const TOWER = circle(0.3, -2.9, 2.3, 35, 235, 9);
const NORTH_BAY = circle(15.3, TOP_BACK, 1.6, 0, 180, 6);
const boxFrame = (f: WallFrame, a: number, b: number): RoofPart[] => [f.slab(a - 0.12, a, 0, 0.2, 0, 4.2, LIGHT), f.slab(b, b + 0.12, 0, 0.2, 0, 4.2, LIGHT), f.slab(a - 0.12, b + 0.12, 0, 0.27, 4.12, 0.12, LIGHT)];
const sail = (f: WallFrame, a: number, b: number): RoofPart => ({
  type: 'crystal', colour: '#b98f8c',
  corners: [f.at3(a, 0.05, 3.75), f.at3(b, 0.05, 3.75), f.at3(a, 0.05, 3.95), f.at3(b, 0.05, 3.95), f.at3(a + 0.4, 0.95, 3.42), f.at3(b - 0.4, 0.95, 3.42), f.at3((a + b) / 2, 1.15, 3.35)],
});

const RIB = '#6d5143';
const ribs = (from: number, to: number, n: number): RoofPart[] => {
  const step = (to - from) / n;
  return [F446.slab(from, to, 0, 0.06, 4.65, 6.4, '#2c2320'), ...Array.from({ length: n }, (_, k) => F446.slab(from + step * (k + 0.2), from + step * (k + 0.8), 0, 0.2, 4.65, 6.55, RIB))];
};

const SIGN_S = 5.45, SIGN_HALF = 0.25;
const at464 = (s: number, t: number) => F464.at(s, t);
const SN = wallFrame(at464(SIGN_S + SIGN_HALF, 3.4), at464(SIGN_S + SIGN_HALF, 0), at464(SIGN_S, 1.7));
const SS = wallFrame(at464(SIGN_S - SIGN_HALF, 0), at464(SIGN_S - SIGN_HALF, 3.4), at464(SIGN_S, 1.7));
const NEON = '#c9dca4', GOLD = '#d9ae3c', IRON = '#33383a', TAVERN_GREEN = '#2c5238', DEEP_GREEN = '#24392e', FROND = '#3d7446';
const down = (text: string, out: number, top: number, size: number, pitch: number): RoofPart[] => [...text].flatMap((c, i) => {
  const w = textWidth(c, size), y = top - (i + 1) * pitch;
  return [...lettering(SN, 3.4 - out - w / 2, y, size, c, NEON, { bold: 0.2, deep: 0.06 }), ...lettering(SS, out - w / 2, y, size, c, NEON, { bold: 0.2, deep: 0.06 })];
});
const CROWN = { t: 1.45, y: 11.75 };
const frond = (ds: number, dt: number, rise: number, fall: number): RoofPart[] => {
  const l = Math.hypot(ds, dt), px = (-dt / l) * 0.24, pt = (ds / l) * 0.24;
  const mid = (k: number, y: number, w: number): CrystalPoint[] => [-1, 1].flatMap((side) => [0, 0.1].map((h) => F464.at3(SIGN_S + ds * k + side * px * w, CROWN.t + dt * k + side * pt * w, y + h)));
  return [
    { type: 'crystal', colour: FROND, corners: [...mid(0, CROWN.y, 0.5), ...mid(0.55, CROWN.y + rise, 1)] },
    { type: 'crystal', colour: FROND, corners: [...mid(0.55, CROWN.y + rise, 1), ...mid(1, CROWN.y - fall, 0.5)] },
  ];
};

const COL = wallFrame([7.74, -10.69], [-12.24, -4.94], [0, 0]);
const TURQUOISE = '#439da5', SEAM = '#2f7a82', WOOD = '#66503b', GREY = '#8b8a88', RIBBED = '#7c776b', DARK = '#36373a', STEEL = '#b4b6b5';
const TILE = 1.35;
const turquoise = (f: WallFrame, a: number, b: number, name: number): RoofPart[] => {
  const n = Math.round((b - a) / TILE), step = (b - a) / n;
  return [
    f.slab(a, b, 0, 0.3, 3.85, 5.4, TURQUOISE),
    { type: 'crystal', colour: TURQUOISE, corners: [a, b].flatMap((s) => [f.at3(s, 0.3, 9.2), f.at3(s, 0.22, 9.4), f.at3(s, -0.5, 9.45), f.at3(s, -0.5, 9.1), f.at3(s, 0.3, 9.1)]) },
    ...Array.from({ length: n - 1 }, (_, k) => f.slab(a + step * (k + 1) - 0.02, a + step * (k + 1) + 0.02, 0.3, 0.32, 3.9, 5.3, SEAM)),
    ...[5.0, 6.45, 7.95].map((y) => f.slab(a, b, 0.3, 0.32, y, 0.04, SEAM)),
    ...lettering(f, b - 0.35 - textWidth('REXCELL', name), 6.95, name, 'REXCELL', '#e4e6e4', { bold: 0.24, t: 0.3, deep: 0.14 }),
    ...lettering(f, b - 0.35 - textWidth('DRUGSTORE', name * 0.4), 6.38, name * 0.4, 'DRUGSTORE', '#e4e6e4', { bold: 0.2, t: 0.3, deep: 0.08 }),
  ];
};
const plate = (f: WallFrame, s: number): RoofPart[] => [
  { type: 'crystal', colour: '#45464e', corners: [0, 0.16].flatMap((t) => ([[-0.8, 6.3], [0.35, 6.3], [0.8, 6.75], [0.8, 7.95], [-0.35, 7.95], [-0.8, 7.5]] as const).map(([u, y]) => f.at3(s + u, t, y))) },
  ...lettering(f, s - textWidth('OPEN', 0.38) / 2, 7.2, 0.38, 'OPEN', '#dcdcda', { bold: 0.2, t: 0.16, deep: 0.05 }),
  ...lettering(f, s - textWidth('LATE', 0.38) / 2, 6.62, 0.38, 'LATE', '#dcdcda', { bold: 0.2, t: 0.16, deep: 0.05 }),
];
const grooves = (f: WallFrame, a: number, b: number, y0: number, y1: number, t = 0.11): RoofPart =>
  ({ type: 'scoreLines', colour: '#5f5b52', dir: 'ribs', pitch: 0.18, width: 0.06, faces: [[f.at3(a, t, y0), f.at3(b, t, y0), f.at3(b, t, y1), f.at3(a, t, y1)]] });

const entries: StreetEntry[] = [
  {
    osm: 'w252080313', archetype: 'shop-row', front: [11.7, -8.8], note: '438 Spadina Avenue (Oxford Street corner)',
    wall: TAN, roof: '#8d8880', trim: LEDGE, glass: TEAL_PANE,
    bands: [{ to: 4.25, material: 'concrete', colour: '#6f6c69', window: 'none' }, { material: 'brick', mortar: '#a08d78', window: 'none' }],
    roofShape: { shape: 'flat' },
    shop: { height: 4.2, frame: LIGHT, mullions: { count: 1, colour: LIGHT }, riser: { height: 0.62, colour: '#8f9291' } },
    shops: [
      { from: 0.5, to: 2.55, signHeight: 0.85, sign: { text: 'NOMAD GIFTS', colour: '#b8322f', textColour: '#f2eee6', weight: 'bold' } },
      { from: 2.75, to: 4.2, height: 3.3, fascia: DARK, signHeight: 0.3, frame: '#6d7274', door: { at: 0.7 } },
      { from: 6.4, to: 9.05, signHeight: 0.85, sign: { text: 'JOLLY GOODS', colour: '#d8b32e', textColour: '#b3282a', weight: 'bold' } },
      { from: 11.05, to: 13.85, signHeight: 0.95, sign: { text: 'E-WHIZZ', colour: '#dfe2de', textColour: '#1f7f5c', weight: 'bold' } },
      { from: 14.1, to: 15.5, height: 3.3, fascia: DARK, signHeight: 0.3, frame: '#6d7274', door: { at: 0.75 } },
      { from: 16.25, to: 17.6, height: 3.3, fascia: DARK, signHeight: 0.3, frame: '#6d7274', door: { at: 0.675, width: 0.95 } },
      { from: 17.8, to: 20.35, signHeight: 0.9, sign: { text: 'CURL & CO', colour: '#d9dad8', textColour: '#26262a', weight: 'bold' } },
      { wall: [0, 8.33], from: 3.2, to: 4.95, height: 4.2, signHeight: 0.7, sign: { text: 'KWONG FAT HONG BUILDING', colour: '#3c2c24', textColour: '#b9924f', font: 'serif' }, frame: '#9a9c9c', door: { at: 0.85, width: 1.3 } },
      { wall: [0, 8.33], from: 5.65, to: 11.2, signHeight: 0.8, sign: { text: 'WHIZZO PARTS & SERVICE', colour: '#d3d6d3', textColour: '#2a2c2c', weight: 'bold' }, fill: '#a3a7a6', mullions: { count: 4, colour: LIGHT }, door: { at: 2.2 } },
      { wall: [0, 8.33], from: 12.3, to: 14.9, signHeight: 0.95, sign: { text: 'E-WHIZZ', colour: '#dfe2de', textColour: '#1f7f5c', weight: 'bold' }, fill: '#a9adac' },
      { wall: [0, 8.33], from: 18.4, to: 21.25, signHeight: 0.85, sign: { text: 'NOMAD GIFTS', colour: '#b8322f', textColour: '#f2eee6', weight: 'bold' }, fill: '#b5a9a6' },
      { wall: [0, 8.33], from: 22.5, to: 25.35, signHeight: 0.85, sign: { text: 'NOMAD GIFTS', colour: '#b8322f', textColour: '#f2eee6', weight: 'bold' }, fill: '#a86660' },
    ],
    parts: [
      ...ledges(F438, 0, 21.2), ...columns(F438, [0.15, 4.55, 10.45, 15.9, 20.92]),
      ...bay(F438, 0.4, 4.3, [[0.55, 2.6, 3]]), ...bay(F438, 4.8, 10.2, [[5.15, 7.25, 3], [7.7, 9.75, 3]]),
      ...bay(F438, 10.7, 15.65, [[11.0, 12.7, 3], [13.1, 14.8, 3]]), ...bay(F438, 16.15, 20.7, [[16.4, 18.05, 3], [18.45, 20.15, 3]]),
      ...boxFrame(F438, 0.5, 2.55), ...boxFrame(F438, 6.4, 9.05), ...boxFrame(F438, 11.05, 13.85), ...boxFrame(F438, 17.8, 20.35),
      F438.slab(9.2, 10.15, 0, 0.12, 0, 4.2, '#3b3f44'), ...shopDoor(F438, 3.45, 1.0, '#6d7274'), ...shopDoor(F438, 14.85, 1.0, '#6d7274'), ...shopDoor(F438, 16.925, 0.95, '#6d7274'),
      sail(F438, 3.0, 5.9), sail(F438, 14.4, 17.4),
      corner(0.12, 0, 0.62, '#77736f'), F438.slab(0, 21.2, 0, 0.1, 0, 0.62, '#77736f'), OX.slab(0, 26.2, 0, 0.1, 0, 0.62, '#77736f'), BACK.slab(0, 19.6, 0, 0.1, 0, 0.62, '#77736f'),
      corner(0.12, 4.05, 1.95, '#c9c7c2'), corner(0.3, 6.12, 0.28, LEDGE), corner(0.16, 8.15, 1.22, TAN), corner(0.2, 10.85, 0.38, CONCRETE), corner(0.34, 12.42, 0.42, LEDGE),
      glassRound(circle(CORNER[0], CORNER[1], 2.66, 90, 180, 5), 0.62, 2.7), corner(0.14, 3.3, 0.72, '#b03a36'), ...FLOORS.map(([y, h]) => glassRound(circle(CORNER[0], CORNER[1], 2.66, 90, 180, 5), y, h)),
      ...ledges(OX, 0, 2.95), ...ledges(OX, 5.2, 26.2), OX.slab(2.95, 5.2, 0, 0.2, 10.85, 0.38, CONCRETE), OX.slab(2.95, 5.2, 0, 0.34, 12.42, 0.42, LEDGE),
      ...columns(OX, [0.32, 2.85, 5.3, 11.55, 16.75, 21.9, 26.0]),
      ...bay(OX, 0.6, 2.6, [[0.85, 2.3, 3]]), strips(OX, 0.05, [[3.2, 4.95, 5.1, 3.0, [1]], [3.2, 4.95, 9.4, 1.4, [1, 1, 1]]]),
      ...loggia(OX, 5.6, 8.0), ...bay(OX, 8.0, 11.3, [[8.8, 11.0, 3]]), ...loggia(OX, 11.85, 14.0), ...loggia(OX, 14.15, 16.5),
      ...bay(OX, 17.0, 21.65, [[17.25, 18.75, 2], [19.6, 21.1, 2]]), ...bay(OX, 22.15, 25.75, [[22.5, 25.35, 4]]),
      OX.slab(0.65, 2.5, 0, 0.08, 3.1, 1.05, '#4d5052'), OX.slab(0.65, 2.5, 0, 0.08, 0.9, 0.45, '#4d5052'),
      { type: 'crystal', colour: '#a5444a', corners: [OX.at3(3.1, 0.05, 4.7), OX.at3(5.05, 0.05, 4.7), OX.at3(3.1, 0.05, 4.3), OX.at3(5.05, 0.05, 4.3), OX.at3(2.7, 0.9, 4.3), OX.at3(5.45, 0.9, 4.3)] },
      ...boxFrame(OX, 12.3, 14.9), ...boxFrame(OX, 18.4, 21.25), ...boxFrame(OX, 22.5, 25.35), sail(OX, 15.0, 17.9), ...shopDoor(OX, 4.05, 1.3, '#9a9c9c'), ...shopDoor(OX, 7.85, 1.0, LIGHT),
      ...drums(TOWER), glassRound(TOWER, 15.2, 1.4), glassRound(TOWER, 12.84, 0.9), column(F438, 0.15, -0.72, 0.24, 12.8, 3.8), column(F438, -1.75, -2.2, 0.24, 12.8, 3.8),
      ...drums(NORTH_BAY), glassRound(NORTH_BAY, 15.2, 1.4), ...eastBalcony(6.0), ...eastBalcony(10.6),
      ...[1.6, 8.0, 13.35, 18.9].flatMap(oxBalcony),
      strips(F438, TOP_BACK + 0.05, [[3.7, 4.3, 15.2, 1.3, [1]], [5.0, 7.0, 15.2, 1.4, [1, 1]], [7.75, 8.75, 15.2, 1.3, [1]], [9.6, 11.6, 15.2, 1.4, [1, 1]], [12.25, 13.4, 15.2, 1.3, [1, 1]]]),
      strips(OX, TOP_BACK + 0.05, [[3.4, 4.2, 15.2, 1.3, [1]], [5.3, 6.3, 15.2, 1.3, [1, 1]], [7.0, 9.0, 15.2, 1.4, [1, 1]], [10.0, 11.0, 15.2, 1.3, [1, 1]], [12.4, 14.3, 15.2, 1.4, [1, 1]], [15.9, 16.5, 15.2, 1.3, [1]], [17.9, 19.9, 15.2, 1.4, [1, 1]], [21.0, 21.8, 15.2, 1.3, [1]]]),
      strips(BACK, 0.05, [2.2, 7.0, 11.8, 16.6].flatMap((s) => BACK_ROWS.map((y): [number, number, number, number, number[]] => [s, s + 1.7, y, 1.4, [1, 1]]))),
      strips(NORTH, 0.05, [1.6, 5.6, 9.6, 13.6].flatMap((s) => BACK_ROWS.slice(1).map((y): [number, number, number, number, number[]] => [s, s + 1.7, y, 1.4, [1, 1]]))),
      F438.slab(3.0, 17.0, -2.1, -1.84, 18.0, 0.3, LEDGE), OX.slab(0.1, 23.5, -2.1, -1.84, 18.0, 0.3, LEDGE),
    ],
  },
  {
    osm: 'w292085798', archetype: 'shop-row', front: [12.33, -6.4], note: '440-444 Spadina Avenue',
    wall: '#92493b', roof: '#4a4442', trim: '#83453b', glass: PANE,
    bands: brick(4.65, '#7c443a', 'painted-brick'), roofShape: { shape: 'flat' },
    floors: [
      { height: 3.75, sill: 0.1, frame: '#4a403c', lintel: 'none', windows: [...row([2.1, 3.6, 5.1], 0.82, 2.15, { panes: [1, 2], frame: '#c9c8c6' }), ...row([7.8, 9.3, 12.0, 13.55, 15.0], 0.82, 2.15, { panes: [1, 2] })] },
      { height: 3.6, sill: 0.1, frame: '#4a403c', lintel: 'none', windows: [...row([2.1, 3.6, 5.1], 0.8, 2.15, { head: 'round', panes: [1, 2], frame: '#c9c8c6' }), ...row([7.8, 9.3, 12.0, 13.55, 15.0], 0.8, 2.15, { head: 'round', panes: [1, 2] })] },
    ],
    mouldings: {
      courses: [{ at: 6.98, height: 0.28, out: 0.08, colour: '#87705f' }, { at: 8.28, height: 0.14, out: 0.12, colour: '#6e4a40' }, { at: 11.15, height: 0.12, out: 0.12, colour: '#84463c' }],
      pilasters: { at: [0.22, 6.55, 10.65, 16.3], width: 0.38, out: 0.16, colour: '#8c4b41', from: 7.7 },
      cornice: { colour: '#6e4038', height: 0.22, out: 0.16, brackets: 34 },
    },
    shop: { height: 4.65, frame: '#434447', riser: { height: 0.2, colour: '#434447' } },
    shops: [
      { from: 0.05, to: 6.5, signHeight: 1.85, fascia: '#3a3a3c' },
      { from: 6.65, to: 16.45, height: 4.6, signHeight: 1.6, fascia: '#26302a', frame: '#4a3d48', riser: { height: 0.3, colour: '#3a3036' }, mullions: { count: 14, colour: '#4a3d48' }, door: { at: 0.6, width: 0.85 } },
    ],
    parts: [
      ...panels(F440, [[0.02, 0.45, 0, 2.8], [1.4, 2.2, 0, 2.8], [5.2, 5.75, 0, 2.8], [6.3, 6.5, 0, 2.8], [0.45, 1.4, 2.2, 2.8], [2.2, 5.2, 0, 0.63], [2.2, 5.2, 2.55, 2.8], [5.75, 6.3, 0, 1.0]], '#4d4e51', 0.12),
      F440.slab(0.45, 1.4, 0, 0.08, 0, 2.2, '#8e2f33'),
      ...shopDoor(F440, 7.25, 0.85, '#5d5a58'), ...panels(F440, [[7.7, 8.0, 0, 3], [10.45, 11.1, 0, 3], [14.35, 16.45, 0, 3]], '#28282b', 0.12), ...panels(F440, [[8.0, 10.45, 0, 0.62], [11.1, 14.35, 0, 0.62]], '#3f3440', 0.1),
      ...[0.95, 1.95, 2.95].flatMap((s) => [disc(F440, s, 3.85, 0.43, '#c3ccd6', 0.1, 0.22), disc(F440, s, 3.85, 0.27, '#5d7ba6', 0.15, 0.25)]),
      ...lettering(F440, 3.65, 3.62, 0.44, 'BAO HAUS', '#d9dcde', { bold: 0.17, t: 0.16, deep: 0.08 }), F440.slab(0.6, 3.3, 0, 0.24, 3.12, 0.07, '#7f9a4a'),
      ...lettering(F440, 6.95, 3.85, 0.38, 'LILY', '#a3453a', { bold: 0.18, t: 0.16, deep: 0.08 }), ...lettering(F440, 6.95, 3.3, 0.38, 'POND', '#a3453a', { bold: 0.18, t: 0.16, deep: 0.08 }),
      ...([[8.75, 3.35, 0.5], [9.5, 4.15, 0.42], [10.35, 3.45, 0.52], [11.2, 4.1, 0.45], [12.05, 3.4, 0.5], [12.9, 4.15, 0.44], [13.75, 3.45, 0.52], [14.6, 4.1, 0.44], [15.35, 3.4, 0.46], [16.0, 4.1, 0.34]] as const).map(([s, y, r], k) => disc(F440, s, y, r, k % 3 === 1 ? '#8fa045' : '#6d8439', 0.1, 0.21, 0.62)),
      ...([[9.15, 3.75, 0.22], [10.75, 3.9, 0.3], [11.7, 3.75, 0.2], [13.3, 3.75, 0.3], [14.95, 3.7, 0.22], [8.45, 4.2, 0.2]] as const).flatMap(([s, y, r]) => [disc(F440, s, y, r, '#dfe0da', 0.12, 0.25, 0.55), disc(F440, s, y + r * 0.35, r * 0.55, '#eef0ea', 0.15, 0.28, 0.8)]),
      ...[2.1, 3.6, 5.1, 7.8, 9.3, 12.0, 13.55, 15.0].flatMap((s) => archRing(F440, s, 10.25, 0.72, 0.7, 0.22, '#7f4238')),
      ...[6.37, 10.47, 16.12].map((s) => F440.slab(s, s + 0.38, -0.3, 0.2, 12.2, 0.32, '#8c4b41')),
    ],
  },
  {
    osm: 'w292084771', archetype: 'shop-row', front: [17.48, -5.0], note: '446-448 Spadina Avenue',
    wall: '#5f463b', roof: '#5b6066', trim: '#4a4240', glass: '#414b53',
    bands: brick(4.5, '#4e3930'), roofShape: { shape: 'flat' },
    floors: [
      { height: 3.4, sill: 0.2, frame: '#4a4240', lintel: 'none', windows: [{ at: 2.32, width: 2.45, height: 2.2, frame: '#a9a6a0', panes: [2, 2] }, { at: 6.08, width: 2.45, height: 2.2, panes: [2, 2] }] },
      { height: 3.2, sill: 0.05, frame: '#4a4240', lintel: 'none', windows: row([2.32, 6.08], 2.45, 2.1, { panes: [2, 2] }) },
    ],
    mouldings: { cornice: { colour: '#3f3532', height: 0.2, out: 0.16 } },
    shop: { height: 4.0, frame: '#3a3a3e', riser: { height: 0.62, colour: '#8f8f8a' } },
    shops: [
      { from: 0.1, to: 4.15, signHeight: 1.1, sign: { text: 'BYTE THE BULLET COMPUTERS', colour: '#27398a', textColour: '#eef0f2', weight: 'bold' }, frame: '#8d8b86', fill: '#8a8d8e', mullions: { count: 9, colour: '#c2c1bb' }, door: { at: 0.85, width: 0.95 } },
      { from: 4.3, to: 8.4, height: 3.7, signHeight: 1.0, sign: { text: ' INKWELL CO. ', colour: '#17181c', textColour: '#dfe3e8', weight: 'bold' }, frame: '#2a2c35', riser: { height: 0.62, colour: '#2a2c35' }, mullions: { count: 2, colour: '#2a2c35' }, door: { at: 3.45, width: 0.9 } },
    ],
    parts: [
      ...shopDoor(F446, 0.95, 0.95, '#8d8b86'), ...shopDoor(F446, 7.75, 0.9, '#2a2c35'),
      ...ribs(0.1, 1.05, 3), ...ribs(3.6, 4.8, 4), ...ribs(7.35, 8.4, 4),
      F446.slab(1.1, 3.55, 0, 0.1, 6.98, 0.88, '#7d7064'), F446.slab(4.86, 7.3, 0, 0.1, 6.98, 0.88, '#96938b'),
      F446.slab(0.1, 4.15, 0, 0.16, 2.72, 0.2, '#d3b23a'), F446.slab(0.05, 4.2, 0, 0.12, 4.0, 0.5, '#4c4442'),
      ...panels(F446, [[4.3, 8.4, 3.64, 3.7], [4.3, 8.4, 2.68, 2.74], [4.3, 4.36, 2.7, 3.7], [8.34, 8.4, 2.7, 3.7]], '#3f6fae', 0.12),
      F446.slab(4.2, 8.48, 0, 0.32, 3.95, 0.55, '#2a2c35'), F446.slab(4.18, 4.3, 0, 0.3, 2.6, 1.9, '#2a2c35'), F446.slab(8.4, 8.5, 0, 0.3, 2.6, 1.9, '#2a2c35'),
    ],
  },
  {
    osm: 'w292084560', archetype: 'shop-row', front: [18.75, -5.36], note: '452-454 Spadina Avenue',
    wall: '#aaa09a', roof: '#3f4144', trim: '#4a3530', glass: PANE,
    bands: [
      { to: 4.6, material: 'painted-brick', mortar: '#84685f', window: 'none' },
      { to: 7.96, material: 'painted-brick', mortar: '#8f776e', window: { width: 0.9, height: 1.6 }, floor: 3.3, spacing: 2.8, firstSill: 0.9 },
      { to: 10.5, material: 'painted-brick', colour: '#9b8178', mortar: '#7a554b', window: { width: 0.9, height: 1.6 }, floor: 3.3, spacing: 2.8, firstSill: 0.9 },
      { material: 'painted-brick', colour: '#80483f', mortar: '#6a3a32', window: 'none' },
    ],
    roofShape: { shape: 'flat' },
    floors: [
      { height: 3.4, sill: 0.5, frame: '#4a3530', lintel: '#86655c', windows: row([2.06, 4.7, 8.1, 10.75], 0.95, 2.2, { panes: [1, 2] }) },
      { height: 3.3, sill: 0.5, frame: '#4a3530', lintel: 'none', windows: row([2.06, 4.7, 8.1, 10.75], 0.95, 1.95, { panes: [1, 2] }) },
    ],
    mouldings: { cornice: { colour: '#6c3b34', height: 0.16, out: 0.12 } },
    shop: {
      height: 4.6, frame: '#4f4343', riser: { height: 0.7, colour: '#5d4a45', material: 'brick' },
      blade: { text: 'BILLIARDS', colour: '#b02731', textColour: '#e6dcd6', at: 'left', width: 0.75, height: 3.1, y: 5.2 },
    },
    shops: [
      { from: 0.05, to: 4.15, signHeight: 1.85, fascia: '#625857', mullions: { count: 2, colour: '#4f4343' }, door: { at: 1.4, width: 1.1 } },
      { from: 4.15, to: 9.2, height: 4.05, signHeight: 1.25, sign: { text: 'PIXEL CELLAR GAMES', colour: '#a52232', textColour: '#ece9e4', weight: 'bold' }, mullions: { count: 1, colour: '#4f4343' } },
      { from: 9.2, to: 12.9, signHeight: 1.85, fascia: '#625857', mullions: { count: 1, colour: '#4f4343' }, door: { at: 2.7, width: 1.1 } },
    ],
    parts: [
      ...shopDoor(F452, 1.45, 1.1, '#4f4343'), ...shopDoor(F452, 11.9, 1.1, '#4f4343'), F452.slab(4.15, 9.2, 0, 0.1, 4.05, 0.55, '#625857'),
      ...panels(F452, [[2.4, 3.1, 0, 2.75], [6.15, 6.9, 0, 2.75], [8.75, 9.15, 0, 2.75], [10.75, 11.1, 0, 2.75]], '#4f4343', 0.14),
      ({ ...grooves(F452, 0.1, 4.1, 2.8, 4.55, 0.12), colour: '#4d4443' } as RoofPart), ({ ...grooves(F452, 9.25, 12.85, 2.8, 4.55, 0.12), colour: '#4d4443' } as RoofPart),
      ...[2.06, 4.7, 8.1, 10.75].flatMap((s) => [...hood(F452, s, 0.95, 7.82, 1.2, '#b3aaa4'), ...hood(F452, s, 0.95, 10.95, 1.1, '#8a5048'), F452.slab(s - 0.85, s + 0.85, 0, 0.1, 11.42, 0.2, '#8f7a68')]),
    ],
  },
  {
    osm: 'w292085023', archetype: 'shop-row', front: [15.52, -4.44], note: '456 Spadina Avenue',
    wall: '#805444', roof: '#5a5c60', trim: '#6b625b', glass: '#4a555c',
    bands: brick(4.5, '#6a4639'), roofShape: { shape: 'flat' },
    floors: [
      { height: 3.35, sill: 0.15, frame: '#8d8c87', lintel: 'none', windows: row([2.75, 6.5], 2.45, 1.6, { panes: [2, 2] }) },
      { height: 2.9, sill: 0.15, frame: '#8d8c87', lintel: 'none', windows: row([2.75, 6.5], 2.45, 1.55, { panes: [2, 2] }) },
    ],
    shop: { height: 4.05, frame: '#c0a63f', riser: { height: 0.62, colour: '#25272a' }, blade: { text: 'NOODLES', colour: '#c9ab3c', textColour: '#2a2420', at: 'left', width: 0.75, height: 1.9, y: 3.9 } },
    shops: [
      { from: 0.05, to: 8.78, signHeight: 1.35, sign: { text: 'HOMESTYLE HEARTH', colour: '#c4aa42', textColour: '#2a2420', weight: 'bold' }, mullions: { count: 5, colour: '#2a2a2b' }, door: { at: 1.3, width: 1.2 } },
    ],
    parts: [
      ...shopDoor(F456, 1.35, 1.2, '#4a3c28'), ...panels(F456, [[0.05, 0.7, 0, 2.7], [2.0, 2.4, 0, 2.7], [7.35, 7.55, 0, 2.7], [8.45, 8.85, 0, 2.7]], '#c0a63f', 0.14),
      F456.slab(7.55, 8.45, 0, 0.1, 0, 2.7, '#8c8a84'), F456.window(8.0, 0.65, 0.7, 1.5, '#a4a29c', PANE, { depth: 0.14 }),
      F456.slab(2.4, 7.35, 0, 0.09, 1.95, 0.72, '#a3402c'),
      F456.slab(0, 8.9, 0, 0.2, 4.05, 0.45, '#76727a'),
      F456.slab(0.02, 8.88, 0, 0.06, 10.15, 1.32, '#3a4048'),
      ...([[0.3, 1.5, 10.25, 11.35], [1.8, 2.15, 10.25, 11.35], [2.15, 2.9, 10.25, 10.6], [3.2, 4.3, 10.4, 11.35], [4.6, 5.0, 10.25, 11.35], [5.3, 6.4, 10.25, 11.1], [6.7, 7.1, 10.25, 11.35], [7.4, 8.6, 10.25, 11.3]] as const).map(([a, b, y0, y1]) => F456.slab(a, b, 0.06, 0.12, y0, y1 - y0, '#a7acad')),
    ],
  },
  {
    osm: 'w1036171267', archetype: 'shop-row', front: [16.28, -4.86], note: '458-460 Spadina Avenue',
    wall: '#99625a', roof: '#4b4e52', trim: '#54433d', glass: PANE,
    bands: brick(4.75, '#7e4e47', 'painted-brick'), roofShape: { shape: 'flat' },
    floors: [
      { height: 3.3, sill: 0.1, frame: SASH, lintel: 'none', windows: row([1.4, 4.25, 7.1, 9.95], 1.0, 2.1, { panes: [1, 2] }) },
      { height: 3.2, sill: 0.1, frame: SASH, lintel: 'none', windows: row([1.4, 4.25, 7.1, 9.95], 1.0, 1.9, { panes: [1, 2] }) },
    ],
    mouldings: { cornice: { colour: '#3f4441', height: 0.42, out: 0.3, brackets: 22 } },
    shop: { height: 4.75, frame: '#35312f' },
    shops: [
      { from: 0.05, to: 5.4, signHeight: 1.95, fascia: '#2f6063', riser: { height: 0.62, colour: '#35312f' }, mullions: { count: 3, colour: '#35312f' }, door: { at: 4.4, width: 1.0 } },
      { from: 5.55, to: 11.35, height: 4.4, signHeight: 1.45, sign: { text: 'LUCKY LANTERN DESSERTS', colour: '#54595e', textColour: '#e2d978', weight: 'bold' }, frame: '#54595e', riser: { height: 0.62, colour: '#54595e' }, mullions: { count: 5, colour: '#3a3d41' }, door: { at: 1.35, width: 1.1 } },
    ],
    parts: [
      ...lettering(F458, 0.45, 3.3, 0.8, 'SUB', '#e8eae6', { bold: 0.24, t: 0.14, deep: 0.1 }), ...lettering(F458, 0.45 + textWidth('SUB', 0.8) + 0.16, 3.3, 0.8, 'WHEY', '#ddbb3f', { bold: 0.24, t: 0.14, deep: 0.1 }),
      ...shopDoor(F458, 4.45, 1.0, '#35312f'), ...shopDoor(F458, 6.9, 1.1, '#54595e'),
      ...panels(F458, [[5.55, 6.3, 0, 2.95], [7.5, 8.25, 0, 2.95], [10.75, 11.35, 0, 2.95], [5.55, 11.35, 4.4, 4.75]], '#54595e', 0.13),
      ...panels(F458, [[5.7, 11.35, 4.75, 4.83], [5.7, 11.35, 6.98, 8.12], [5.7, 11.35, 10.08, 11.4], [5.7, 6.55, 4.83, 10.08], [7.65, 9.4, 4.83, 6.98], [7.65, 9.4, 8.12, 10.08], [10.5, 11.35, 4.83, 10.08]], '#7c4a43', 0.07),
      ...[0.2, 5.55, 11.2].map((s) => F458.slab(s - 0.19, s + 0.19, 0, 0.16, 4.75, 7.0, s > 6 ? '#744239' : '#935c54')),
      ...strip(F458, 2.83, 6.1, 11.4, '#935c54', '#7c4b44'), ...strip(F458, 8.5, 6.1, 11.4, '#744239', '#61362f'),
      ...[1.4, 4.25].flatMap((s) => [...hood(F458, s, 0.85, 7.3, 0.35, '#8a554d'), ...hood(F458, s, 0.85, 10.3, 0.35, '#8a554d')]),
      ...[7.1, 9.95].flatMap((s) => [...hood(F458, s, 0.85, 7.3, 0.35, '#693a33'), ...hood(F458, s, 0.85, 10.3, 0.35, '#693a33')]),
      F458.slab(0, 5.7, 0, 0.12, 10.95, 0.12, '#8a554d'), F458.slab(5.7, 11.4, 0, 0.13, 10.95, 0.12, '#693a33'),
      ...[0.2, 5.55, 11.2].map((s) => F458.slab(s - 0.2, s + 0.2, -0.3, 0.3, 11.9, 0.35, '#4a4a46')),
    ],
  },
  {
    osm: 'w292084753', archetype: 'shop-row', front: [19.27, -5.4], note: '464 Spadina Avenue (the palm tavern)',
    wall: '#9f6a4c', roof: '#8f938f', trim: '#85705f', glass: '#34383b',
    bands: [
      { to: 4.6, material: 'brick', mortar: '#86654f', window: 'none' },
      { to: 11.4, material: 'brick', mortar: '#86654f', window: 'none' },
      { material: 'metal', colour: '#a5a49e', window: 'none' },
    ],
    roofShape: { shape: 'flat' },
    floors: [
      { height: 3.35, sill: 0.2, frame: '#2b2d30', lintel: '#94897b', windows: row([1.5, 4.2, 6.85, 9.45], 1.15, 2.2) },
      { height: 3.4, sill: 0.2, frame: '#2b2d30', lintel: 'none', windows: row([1.5, 4.2, 6.85, 9.45], 1.15, 2.05, { head: 'segment' }) },
    ],
    mouldings: { courses: [{ at: 10.85, height: 0.14, out: 0.12, colour: '#8d5c41' }, { at: 11.0, height: 0.22, out: 0.05, colour: '#a08b6c' }], cornice: { colour: DEEP_GREEN, height: 0.6, out: 0.4, brackets: 12 } },
    shop: { height: 4.25, frame: TAVERN_GREEN, riser: { height: 0.62, colour: TAVERN_GREEN } },
    shops: [{ from: 0.05, to: 10.87, signHeight: 0.75, sign: { text: 'TONIGHT * THE PALM TONES * SOLD OUT', colour: '#d9dbd8', textColour: '#26272a', weight: 'bold' }, fill: TAVERN_GREEN }],
    parts: [
      F464.slab(0, 11, 0, 0.36, 4.27, 0.36, DEEP_GREEN),
      F464.slab(0, 11, -2.3, -2.0, 11.9, 1.75, '#3b5648'),
      ...[2.85, 5.45, 8.15].flatMap((s) => strip(F464, s, 6.05, 11.55, '#96623f', '#a3977f')), ...[0.17, 10.83].map((s) => F464.slab(s - 0.17, s + 0.17, 0, 0.14, 4.65, 6.9, '#96623f')),
      ...[1.5, 4.2, 6.85, 9.45].flatMap((s) => [...archRing(F464, s, 9.3, 1.15, 0.8, 0.24, '#8a5a40', 4), F464.slab(s - 0.1, s + 0.1, 0, 0.18, 10.15, 0.42, '#a3977f')]),
      ...([[0.35, 2.65], [3.05, 5.25], [5.65, 7.95], [8.35, 10.65]] as const).map(([a, b]) => F464.slab(a, b, 0, 0.1, 7.62, 0.1, '#8d5c41')),
      ...panels(F464, [[0.75, 1.85, 0, 2.55], [9.1, 10.55, 0, 2.55]], '#1b211e', 0.12), F464.window(2.9, 1.15, 1.15, 1.4, '#1f3a2a', '#30414a', { depth: 0.14 }), F464.window(8.1, 1.15, 1.15, 1.4, '#1f3a2a', '#30414a', { depth: 0.14 }),
      ...[0.3, 3.95, 7.0, 10.75].map((s) => F464.slab(s - 0.22, s + 0.22, 0, 0.2, 0, 3.4, '#28492f')),
      ...[2.1, 8.85].flatMap((s) => [F464.slab(s - 1.3, s + 1.3, 0, 0.16, 2.85, 0.32, '#a88a4c'), F464.slab(s - 1.26, s + 1.26, 0.1, 0.23, 2.89, 0.24, '#1c1b1c'), disc(F464, s, 3.01, 0.24, '#a88a4c', 0.1, 0.3)]),
      F464.slab(4.25, 6.7, 0, 0.12, 0, 2.6, '#1d1c1c'), F464.window(5.0, 0.1, 0.8, 2.15, '#2b2a2a', '#2f3639', { depth: 0.18 }), F464.window(5.9, 0.1, 0.8, 2.15, '#2b2a2a', '#2f3639', { depth: 0.18 }),
      ...([[2.6, 0.07, GOLD, 0.04], [2.67, 0.8, '#262122', 0], [3.47, 0.06, GOLD, 0.04]] as const).map(([y, height, colour, g]): RoofPart => ({
        type: 'block', y, height, colour, outline: ([[4.1 - g, 0], [6.8 + g, 0], [6.8 + g, 0.45], [6.45, 0.9 + g], [4.45, 0.9 + g], [4.1 - g, 0.45]] as const).map(([s, t]) => F464.at(s, t)),
      })),
      ...lettering(F464, 5.45 - textWidth('EL MOCHAMBO', 0.2) / 2, 2.95, 0.2, 'EL MOCHAMBO', GOLD, { bold: 0.2, t: 0.9, deep: 0.05 }),
      ...[7.6, 10.2].map((y) => F464.slab(SIGN_S - 0.05, SIGN_S + 0.05, 0, 1.1, y, 0.1, IRON)),
      F464.slab(SIGN_S - SIGN_HALF, SIGN_S + SIGN_HALF, 1.05, 1.85, 6.2, 5.3, IRON),
      {
        type: 'crystal', colour: '#292a29',
        corners: [-1, 1].flatMap((k): CrystalPoint[] => [F464.at3(SIGN_S + k * SIGN_HALF, 0.15, 5.2), F464.at3(SIGN_S + k * SIGN_HALF, 2.6, 5.05), F464.at3(SIGN_S + k * SIGN_HALF, 2.92, 6.1), F464.at3(SIGN_S + k * SIGN_HALF, 0.15, 6.3)]),
      },
      ...lettering(SN, 3.4 - 1.52 - textWidth('TAVERN', 0.44) / 2, 5.45, 0.44, 'TAVERN', GOLD, { bold: 0.24, deep: 0.07 }), ...lettering(SS, 1.52 - textWidth('TAVERN', 0.44) / 2, 5.45, 0.44, 'TAVERN', GOLD, { bold: 0.24, deep: 0.07 }),
      ...down('ELMOCHAMBO', 1.45, 11.1, 0.4, 0.47),
      ...([[0, 1.45, 0.45, 0.9], [0, -1.15, 0.4, 0.8], [1.15, 0.6, 0.35, 0.95], [-1.15, 0.6, 0.35, 0.95], [1.0, -0.65, 0.4, 0.75], [-1.0, -0.65, 0.4, 0.75], [0.4, 1.0, 0.75, 0.05], [-0.4, -0.5, 0.75, 0.1]] as const).flatMap(([ds, dt, rise, fall]) => frond(ds, dt, rise, fall)),
      F464.slab(SIGN_S - 0.1, SIGN_S + 0.1, 1.15, 1.35, 11.4, 1.5, GOLD), ...[1.75, 2.0].map((t) => F464.slab(SIGN_S - 0.32, SIGN_S + 0.32, t - 0.11, t + 0.11, 11.35 + (2 - t) * 0.8, 0.22, '#6656a8')),
    ],
  },
  {
    osm: 'w1036171266', archetype: 'shop-row', front: [19.38, -4.9], note: '466-468 Spadina Avenue',
    wall: '#754c48', roof: '#3e3f42', trim: '#a39b8e', glass: PANE,
    bands: brick(4.2, '#62403a', 'painted-brick'), roofShape: { shape: 'flat' },
    floors: [
      { height: 3.3, sill: 0.25, frame: '#5a3f38', lintel: 'none', windows: row([1.05, 3.9, 6.7, 9.45], 1.0, 2.15, { panes: [1, 2] }) },
      { height: 3.2, sill: 0.2, frame: '#5a3f38', lintel: 'none', windows: row([1.05, 3.9, 6.7, 9.45], 1.0, 1.95, { panes: [1, 2] }) },
    ],
    mouldings: { courses: [{ at: 10.45, height: 0.12, out: 0.1, colour: '#6a453f' }], cornice: { colour: '#736b5c', height: 0.36, out: 0.22, brackets: 26 } },
    shop: { height: 3.9, frame: '#4e3a33', riser: { height: 0.9, colour: '#4e3a33' } },
    shops: [
      { from: 1.1, to: 8.3, signHeight: 1.25, sign: { text: 'SMOKE SIGNALS VARIETY', colour: '#cfa934', textColour: '#bc2f2a', font: 'serif', weight: 'bold' }, mullions: { count: 4, colour: '#4e3a33' }, door: { at: 0.7, width: 1.0 } },
    ],
    parts: [
      ...shopDoor(F466, 1.8, 1.0, '#4e3a33'), F466.slab(0.02, 1.1, 0, 0.1, 0, 2.6, '#4e3a33'), F466.slab(0.2, 1.0, 0.1, 0.14, 0.05, 2.1, '#5e4030'), F466.slab(0.42, 0.78, 0.14, 0.17, 1.2, 0.65, '#59666a'), F466.slab(0.25, 0.95, 0.1, 0.14, 2.2, 0.32, '#79746c'),
      F466.slab(0.02, 10.98, 0, 0.1, 3.9, 0.32, '#5b4d49'), F466.slab(0.05, 1.1, 0, 0.1, 2.6, 1.3, '#5b4d49'),
      ...panels(F466, [[2.35, 2.6, 0.9, 2.65], [5.3, 5.75, 0.9, 2.65], [8.0, 8.3, 0.9, 2.65]], '#4e3a33', 0.13), ...panels(F466, [[2.6, 5.3, 0.92, 1.6], [5.75, 8.0, 0.92, 1.6]], '#c99b34', 0.09),
      ...panels(F466, [[8.3, 9.1, 0, 2.9], [10.5, 10.98, 0, 2.9]], '#4a4240', 0.12), F466.slab(9.1, 10.5, 0, 0.1, 0, 2.9, '#6e6862'), F466.slab(9.35, 10.25, 0.1, 0.14, 0.1, 2.1, '#847d75'),
      F466.slab(8.6, 10.75, 0, 0.3, 2.95, 1.05, '#b9b4a9'),
      ...[2.45, 5.3, 8.08].flatMap((s) => strip(F466, s, 5.6, 11.0, '#704841', '#b3aca0')), ...[0.17, 10.83].map((s) => F466.slab(s - 0.17, s + 0.17, 0, 0.14, 4.25, 6.8, '#704841')),
      ...[1.05, 3.9, 6.7, 9.45].flatMap((s) => [...hood(F466, s, 0.85, 7.0, 0.3, '#66413a'), ...hood(F466, s, 0.85, 9.98, 0.3, '#66413a')]),
      F466.slab(5.1, 5.4, 0.25, 1.6, 5.7, 1.35, '#cfa934'), F466.slab(5.07, 5.43, 0.25, 1.6, 6.15, 0.45, '#201f1f'), F466.slab(5.22, 5.28, 0, 0.3, 6.3, 0.08, IRON),
      ...([[2.0, 3.4, -1.0, 7.0, -5.6], [8.8, 8.8, -1.0, 7.0, -5.6]] as const).flatMap(([s0, , t0, s1, t1], k): RoofPart[] => {
        const n: [number, number] = k === 0 ? [-0.1, 0.1] : [0.1, 0.1];
        const board = (a: number, y0: number, y1: number, colour: string, b = 0): RoofPart => ({ type: 'crystal', colour, corners: [[s0, t0], [s1, t1]].flatMap(([s, t]) => [y0, y1].flatMap((y): CrystalPoint[] => [F466.at3(s! + n[0] * a, t! + n[1] * a, y), F466.at3(s! + n[0] * b, t! + n[1] * b, y)])) });
        return [board(2, 12.9, 15.9, '#54555a'), board(3, 13.1, 15.7, k === 0 ? '#5e5a4c' : '#8f8471', 2)];
      }),
      ...([[2.3, -1.4], [4.6, -3.5], [6.9, -5.3], [8.5, -1.6], [7.8, -3.4]] as const).map(([s, t]) => F466.slab(s - 0.09, s + 0.09, t - 0.09, t + 0.09, 11.2, 1.8, '#3b3c3e')),
    ],
  },
  {
    osm: 'w96154014', archetype: 'shop-row', front: [10.16, -2.3], note: '474 Spadina Avenue (College corner)',
    wall: GREY, roof: '#56585a', trim: '#6c6a66', glass: '#424c50', material: 'panel',
    bands: [{ to: 5.1, material: 'concrete', colour: RIBBED, window: 'none' }, { material: 'panel', mortar: '#7b7873', window: 'none' }],
    roofShape: { shape: 'flat' },
    mouldings: { cornice: { colour: '#4a4643', height: 0.12, out: 0.06 } },
    shop: { height: 5.1, frame: STEEL, riser: { height: 0.15, colour: STEEL } },
    shops: [
      { from: 0.5, to: 5.3, mullions: { count: 3, colour: STEEL }, door: { at: 0.62, width: 0.95 } },
      { from: 7.6, to: 13.9, height: 3.5, signHeight: 0.2, fascia: DARK, frame: '#8b8d8c', mullions: { count: 4, colour: '#8b8d8c' }, door: { at: 5.65, width: 1.05 } },
      { from: 14.95, to: 17.34, height: 2.3, signHeight: 0.75, sign: { text: 'REXCELL  OPEN LATE', colour: '#3f9098', textColour: '#e4e6e4', weight: 'bold' }, fill: WOOD },
      { wall: [-2.25, -7.8], from: 0.1, to: 2.25, height: 2.3, signHeight: 0.75, sign: { text: 'REXCELL  OPEN LATE', colour: '#3f9098', textColour: '#e4e6e4', weight: 'bold' }, fill: WOOD },
      { wall: [-2.25, -7.8], from: 2.3, to: 4.4, height: 3.5, signHeight: 0.2, fascia: DARK, frame: '#8b8d8c', mullions: { count: 1, colour: '#8b8d8c' }, door: { at: 0.75, width: 1.05 } },
      ...([[5.3, 7.3], [8.15, 10.1], [11.0, 13.0], [13.95, 15.9]] as const).map(([from, to]) => ({ wall: [-2.25, -7.8] as const, from, to, mullions: { count: 1, colour: STEEL } })),
      { wall: [-2.25, -7.8], from: 18.0, to: 19.25, height: 2.5, door: { at: 0.625, width: 0.95 } },
    ],
    parts: [
      ...shopDoor(F474, 1.12, 0.95, STEEL), ...shopDoor(F474, 13.25, 1.05, '#8b8d8c'),
      F474.slab(0.75, 5.1, 0, 0.09, 3.1, 1.95, '#3d3c41'), F474.slab(0.5, 5.3, 0, 0.14, 3.0, 0.1, STEEL), F474.slab(0, 0.5, 0, 0.1, 0, 5.1, GREY), grooves(F474, 0, 0.5, 0.1, 5.1),
      F474.slab(5.3, 7.3, 0, 0.34, 0, 3.5, WOOD), F474.slab(13.95, 17.45, 0, 0.1, 0, 1.55, WOOD), F474.slab(13.95, 14.95, 0, 0.1, 1.55, 1.95, WOOD), F474.slab(14.95, 17.45, 0, 0.1, 2.3, 1.2, WOOD),
      F474.slab(5.3, 17.45, 0, 0.1, 3.75, 1.4, GREY), F474.slab(5.0, 18.3, 0, 0.9, 3.5, 0.27, DARK), F474.slab(5.7, 6.7, 0.34, 0.8, 2.75, 0.5, '#3f9098'),
      ...turquoise(F474, 7.2, 14.45, 1.0), ...plate(F474, 15.9),
      F474.slab(0, 5.4, 0, 0.12, 5.05, 0.1, '#5e5b57'),
      ...shopDoor(COL, 3.05, 1.05, '#8b8d8c'), ...shopDoor(COL, 18.6, 1.0, STEEL, 2.3),
      COL.slab(0, 2.3, 0, 0.1, 0, 1.55, WOOD), COL.slab(0, 2.3, 0, 0.1, 2.3, 1.2, WOOD), COL.slab(4.4, 5.2, 0, 0.1, 0, 3.5, WOOD), COL.slab(0, 5.25, 0, 0.1, 3.75, 1.4, GREY), COL.slab(-0.9, 5.45, 0, 0.9, 3.5, 0.27, DARK),
      ...turquoise(COL, 1.75, 5.2, 0.52), ...plate(COL, 6.7),
      ...([[5.35, 7.25], [8.2, 10.05], [11.05, 12.95], [14.0, 15.85]] as const).map(([a, b]) => COL.slab(a, b, 0, 0.14, 3.0, 0.1, STEEL)), COL.slab(5.45, 7.15, 0, 0.09, 3.1, 1.95, '#3d3c41'),
      ...([[7.3, 8.15], [10.1, 11.0], [13.0, 13.95], [15.9, 18.0], [19.25, 20.8]] as const).map(([a, b]) => COL.slab(a, b, 0, 0.1, 0, 5.05, RIBBED)), COL.slab(18.0, 19.25, 0, 0.1, 2.5, 2.55, RIBBED),
      ...([[7.3, 8.15], [10.1, 11.0], [13.0, 13.95], [15.9, 18.0], [19.25, 20.8]] as const).map(([a, b]) => grooves(COL, a, b, 0.1, 5.0)),
      COL.slab(5.25, 20.8, 0, 0.12, 5.05, 0.1, '#5e5b57'),
    ],
  },
];

export default entries;
