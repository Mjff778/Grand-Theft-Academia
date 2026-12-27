import type { CrystalPoint } from '../appearance/parts/crystal.ts';
import type { BuildingProfile, LocalXZ, RoofPart } from '../appearance/profile.ts';
import { lettering } from './kit/lettering.ts';
import { nearOnly } from './kit/near-only.ts';
import { rotatedPlan } from './kit/rotated-plan.ts';
import { wallFrame, type WallFrame } from './kit/wall-frame.ts';
import { arch as wholeArch } from './kit/wall-panel.ts';


const STONE = '#8f7667';
const BASE = '#98917f';
const BRICK = '#a0513b';
const DARK_BRICK = '#6e3a30';
const CREAM = '#bcae8f';
const SLATE = '#626b70';
const COPPER = '#8db19f';
const FRAME = '#4c463f';
const GLASS = '#46525a';
const CLAD = '#565c62';
const CAP = '#7f888c';
const BRONZE = '#804a35';
const BLOCK = '#b9ad95';
const HALL = '#646a70';
const TAUPE = '#9b9184';
const NEW_BRICK = '#80503f';
const CURTAIN = '#7f9a97';
const METAL = '#a3aeae';

const GRID = 16.2, at = rotatedPlan(GRID);
const X = (a: number, y: number, b: number): CrystalPoint => {
  const c = Math.cos((GRID * Math.PI) / 180), s = Math.sin((GRID * Math.PI) / 180);
  return [a * c + b * s, y, b * c - a * s];
};
type P = readonly [a: number, b: number];
const range = (n: number): number[] => Array.from({ length: n }, (_, i) => i);
const box = (a0: number, a1: number, b0: number, b1: number, y: number, height: number, colour: string): RoofPart =>
  ({ type: 'block', outline: [at(a0, b0), at(a1, b0), at(a1, b1), at(a0, b1)], y, height, colour });
const arch: typeof wholeArch = (...args) => {
  const all = wholeArch(...args), k = args[7]?.k ?? 6;
  return [...nearOnly(all.slice(0, k)), ...all.slice(k)];
};
const solid = (colour: string, ...corners: CrystalPoint[]): RoofPart => ({ type: 'crystal', colour, corners });
const roof = (foot: readonly P[], y0: number, head: readonly P[], y1: number, colour = SLATE): RoofPart =>
  solid(colour, ...foot.map(([a, b]) => X(a, y0, b)), ...head.map(([a, b]) => X(a, y1, b)));
const ring = (a0: number, a1: number, b0: number, b1: number): P[] => [[a0, b0], [a1, b0], [a1, b1], [a0, b1]];

const LOBBY = at(-29, -24), DRIVE = at(-36, -24), LIFT = at(-31, -8), FLOORS = at(-26.8, -8), TOWER = at(-1.8, -18), PORCH = at(-1.8, -24.5), OLD = at(-12, -12);
const CHAPEL = at(30, -20), APSE = at(23.6, -33.6), LINK = at(19, -24), KOERNER = at(5, 15), BACK = at(-26, 15), STAIR = at(17, 31), STUDIOS = at(30, 20), COURT = at(0, 0), SIDE = at(-23, -18);
const wall = (left: P, right: P, inside: LocalXZ): WallFrame => wallFrame(at(...left), at(...right), inside);

const grid = (F: WallFrame, s: number, y: number, w: number, h: number, cols: number, rows: number, o: { frame?: string; glass?: string; out?: number; bar?: number; back?: number } = {}): RoofPart => {
  const { frame = FRAME, glass = GLASS, out = 0.14, bar = 0.08, back = 0.05 } = o, pw = w / cols, ph = h / rows;
  return {
    type: 'crystal', colour: frame, glass,
    corners: [y, y + h].flatMap((v) => [F.at3(s - w / 2, -back, v), F.at3(s + w / 2, -back, v), F.at3(s + w / 2, out, v), F.at3(s - w / 2, out, v)]),
    bands: range(cols * rows).map((i) => {
      const u = s - w / 2 + (i % cols + 0.5) * pw, v = y + Math.floor(i / cols) * ph;
      return { from: F.at3(u, out, v + bar / 2), to: F.at3(u, out, v + ph - bar / 2), width: pw - bar };
    }),
  };
};
const sash = (F: WallFrame, s: number, y: number, w: number, h: number, out = 0.14) => grid(F, s, y, w, h, 1, 2, { out });
const sill = (F: WallFrame, s: number, y: number, w: number, out = 0.2) => nearOnly([F.slab(s - w / 2 - 0.15, s + w / 2 + 0.15, -0.05, out, y - 0.18, 0.18, CREAM)]);
const ROW = { base: [1.1, 1.6], first: [4.35, 2.55], second: [8.95, 2.1], third: [12.65, 2.05] } as const;
const basement = (F: WallFrame, s: number, w = 0.95) => grid(F, s, ROW.base[0], w, ROW.base[1], 1, 2);
const arched = (F: WallFrame, s: number, w = 0.95): RoofPart[] => {
  const [y, h] = ROW.first;
  return [
    F.slab(s - w / 2 - 0.3, s + w / 2 + 0.3, -0.05, 0.08, y - 0.1, h + 0.1, BRICK), sash(F, s, y, w, h), ...sill(F, s, y - 0.05, w),
    ...arch(F, s, w, y + h, w / 2, BRICK, GLASS, { deep: 0.36, out: 0.12, k: 5 }),
  ];
};
const square = (F: WallFrame, s: number, w = 0.95): RoofPart[] => [
  ...([ROW.second, ROW.third] as const).flatMap(([y, h]) => [F.slab(s - w / 2 - 0.24, s + w / 2 + 0.24, -0.05, 0.08, y, h, BRICK), sash(F, s, y, w, h), ...sill(F, s, y, w)]),
  ...arch(F, s, w, 11.42, 0.45, BRICK, undefined, { deep: 0.26, out: 0.08, k: 4 }),
];
const bay = (F: WallFrame, s: number): RoofPart[] => [basement(F, s), ...arched(F, s), ...square(F, s)];
const gable = (F: WallFrame, s: number, w: number, foot: number, peak: number, back: number, out: number): RoofPart[] => {
  const h = w / 2, p = (u: number, y: number, t: number) => F.at3(s + u, t, y), up = (peak - foot) / h;
  const bar = (side: 1 | -1) => solid(CREAM, ...[-0.35, out + 0.1].flatMap((t) => [p(side * (h + 0.16), foot - 0.12, t), p(side * (h - 0.1), foot - 0.12, t), p(0, peak + 0.22, t), p(0, peak - 0.1, t)]));
  return [
    solid(BRICK, ...[-0.3, out].flatMap((t) => [p(-h, foot, t), p(h, foot, t), p(0, peak, t)])),
    solid(STONE, ...[out, out + 0.04].flatMap((t) => [p(-h * 0.55, foot + 0.15, t), p(h * 0.55, foot + 0.15, t), p(0, foot + 0.15 + h * 0.55 * up * 0.85, t)])),
    bar(1), bar(-1), solid(SLATE, ...[-0.3, -back].flatMap((t) => [p(-h - 0.1, foot - 0.1, t), p(h + 0.1, foot - 0.1, t), p(0, peak + 0.02, t)])),
  ];
};
const EAVE = 16;
const brickBay = (F: WallFrame, s: number, w = 3.0): RoofPart[] => {
  const out = 0.18, dx = w * 0.19, pw = 0.78;
  return [
    F.slab(s - w / 2, s + w / 2, -0.05, out, 8.2, 10.4, BRICK), F.slab(s - w / 2 + 0.35, s + w / 2 - 0.35, -0.05, out - 0.04, 7.8, 0.4, DARK_BRICK),
    F.slab(s - w / 2, s + w / 2, -1.7, -0.05, EAVE, 2.6, BRICK),
    ...[[11.05, 0.35], [14.72, 0.34], [8.7, 0.16], [12.4, 0.16], [16.05, 0.12]].map(([y, h]) => F.slab(s - w / 2 - 0.02, s + w / 2 + 0.02, 0, out + 0.06, y!, h!, CREAM)),
    ...[-dx, dx].flatMap((d) => [
      sash(F, s + d, 8.95, pw, 2.05, out + 0.07), sash(F, s + d, 12.65, pw, 2.0, out + 0.07), sash(F, s + d, 16.2, pw, 1.65, out + 0.07),
      ...arch(F, s + d, pw, 17.85, pw / 2, DARK_BRICK, GLASS, { deep: 0.2, out: out + 0.09, k: 4 }),
      ...nearOnly([11.6, 15.25].map((y) => F.slab(s + d - 0.4, s + d + 0.4, 0, out + 0.03, y, 0.65, STONE))),
    ]),
    ...gable(F, s, w, 18.6, 20.6, 4, out),
  ];
};
const dormer = (F: WallFrame, s: number): RoofPart[] => {
  const p = (u: number, y: number, t: number) => F.at3(s + u, t, y);
  return [
    solid(CREAM, ...[0, -2].flatMap((t) => [p(-0.55, EAVE, t), p(0.55, EAVE, t), p(0.55, 17.6, t), p(-0.55, 17.6, t), p(0, 18.7, t)])),
    solid(SLATE, ...[0.2, -3].flatMap((t) => [p(-0.85, 17.5, t), p(0, 18.95, t), p(-0.7, 17.4, t), p(0, 18.7, t)])), solid(SLATE, ...[0.2, -3].flatMap((t) => [p(0.85, 17.5, t), p(0, 18.95, t), p(0.7, 17.4, t), p(0, 18.7, t)])),
    grid(F, s, 16.2, 0.66, 1.3, 1, 2, { out: 0.06, bar: 0.06 }), solid(GLASS, ...[0, 0.1].flatMap((t) => [p(-0.3, 17.5, t), p(0.3, 17.5, t), p(0, 18.05, t)])),
  ];
};

const NORTH = wall([8.8, -22.3], [-21.6, -22.3], OLD), n = (a: number) => 8.8 - a;
const E_FRONT = wall([15, -25.4], [11.1, -25.4], OLD), E_SLANT = wall([17.2, -23.7], [15, -25.4], OLD), W_SLANT = wall([11.1, -25.4], [8.9, -23.4], at(13, -15));
const bands = (from: number, to: number, colour: string, depth: number): RoofPart => ({ type: 'wallBands', parts: [OLD], minLength: 1, bands: [[from, to]], depth, colour });
const hall: RoofPart[] = [
  bands(0, 3.3, BASE, 0.1), bands(3.3, 3.5, CREAM, 0.14), bands(6.12, 6.3, DARK_BRICK, 0.05), bands(8.62, 8.82, DARK_BRICK, 0.05), bands(12.4, 12.56, DARK_BRICK, 0.05),
  bands(11.05, 11.4, CREAM, 0.07), bands(14.72, 15.06, CREAM, 0.07), bands(15.1, 15.5, BRICK, 0.1), bands(15.5, 15.9, BRICK, 0.2), bands(15.88, 16, '#4b4e50', 0.32),
  ...[7.5, 2.4, -5.75, -10.85, -13.8, -19.6].flatMap((a) => [...bay(NORTH, n(a)), ...dormer(NORTH, n(a))]),
  ...[4.95, -8.4].flatMap((a) => [...brickBay(NORTH, n(a), 2.8), ...arched(NORTH, n(a)), basement(NORTH, n(a), 1.2)]),
  ...brickBay(NORTH, n(-16.75), 3.3), ...arched(NORTH, n(-16.75), 1.15), basement(NORTH, n(-16.75), 1.3),
  ...brickBay(E_FRONT, 1.95, 3.0), ...arched(E_FRONT, 1.95), basement(E_FRONT, 1.95, 1.2),
  ...bay(E_SLANT, E_SLANT.length / 2), ...bay(W_SLANT, W_SLANT.length / 2),
];

const T = wall([1.15, -23], [-4.7, -23], TOWER), MID = 2.925, PF = wall([1.15, -25.7], [-4.7, -25.7], TOWER);
const tower: RoofPart[] = [
  { type: 'wallCladding', parts: [TOWER], minLength: 1, from: 2.4, depth: 0.06, colour: BRICK },
  { type: 'wallBands', parts: [TOWER], minLength: 1, bands: [[8.6, 8.8], [11.05, 11.4], [12.4, 12.56], [14.72, 15.06], [16.0, 16.15]], depth: 0.14, colour: CREAM },
  ...[0.45, 5.4].map((s) => T.slab(s - 0.45, s + 0.45, 0, 0.28, 8.2, 11.4, BRICK)), ...[0.45, 5.4].flatMap((s) => [8.6, 11.05, 14.72, 18.2].map((y) => T.slab(s - 0.5, s + 0.5, 0, 0.34, y, 0.3, CREAM))),
  ...[-1.17, 0, 1.17].flatMap((d) => [
    sash(T, MID + d, 8.95, 0.78, 2.05), sash(T, MID + d, 12.65, 0.78, 2.0), sash(T, MID + d, 16.25, 0.78, 1.95),
    ...nearOnly([11.6, 15.3].map((y) => T.slab(MID + d - 0.4, MID + d + 0.4, 0, 0.1, y, 0.65, STONE))),
  ]),
  T.slab(MID - 1.9, MID + 1.9, 0, 0.16, 18.3, 0.22, CREAM),
  ...gable(T, MID, 6.1, 19.5, 23.8, 10.6, 0.22), ...arch(T, MID, 3.5, 18.5, 1.75, BRICK, STONE, { deep: 0.4, out: 0.36, k: 10 }), ...arch(T, MID, 1.0, 18.5, 0.5, BRICK, undefined, { deep: 0.24, out: 0.4, k: 4 }),
  T.slab(MID - 0.2, MID + 0.2, 0.1, 0.3, 21.3, 1.2, '#2e2b29'), solid(CREAM, ...[0, 0.3].flatMap((t) => [T.at3(MID - 0.2, t, 23.9), T.at3(MID + 0.2, t, 23.9), T.at3(MID, t, 25.1)])),
  { type: 'portal', wall: at(-1.775, -23), width: 5.9, depth: 2.7, height: 5.3, y: 2.4, arch: { width: 2.9, height: 3.9, orders: 3, step: 0.2 }, colour: BRICK, door: '#5a3426' },
  solid('#2b2725', ...[0.1, 0.22].flatMap((t) => range(11).map((i) => T.at3(MID - 0.95 * Math.cos((i * Math.PI) / 10), t, 4.85 + 0.95 * Math.sin((i * Math.PI) / 10))))),
  ...arch(PF, MID, 2.9, 4.85, 1.45, '#b4614a', undefined, { deep: 0.45, out: 0.12, k: 12 }), PF.slab(MID - 2.1, MID - 1.42, 0, 0.14, 4.6, 0.3, CREAM), PF.slab(MID + 1.42, MID + 2.1, 0, 0.14, 4.6, 0.3, CREAM),
  ...[[2.4, 1.3, BASE], [4.6, 0.3, CREAM], [7.0, 0.22, CREAM]].flatMap(([y, h, c]) => [0.45, 5.4].map((s) => T.slab(s - 0.52, s + 0.52, 2.5, 2.82, y as number, h as number, c as string))),
  T.slab(0, 5.85, -0.05, 0.3, 0, 2.4, BASE), T.slab(-0.1, 5.95, 0, 2.8, 7.7, 0.25, CREAM), ...nearOnly(range(7).map((i) => T.slab(0.3 + i * 0.83, 0.65 + i * 0.83, 2.5, 2.8, 7.1, 0.5, DARK_BRICK))), T.slab(0, 5.85, 0.1, 2.7, 7.95, 0.4, BASE),
  ...range(8).map((i) => T.slab(MID - 1.7, MID + 1.7, 2.8 + i * 0.34, 3.14 + i * 0.34, 0, 2.4 - (i + 1) * 0.27, BASE)), ...[-2.1, 2.1].map((d) => T.slab(MID + d - 0.35, MID + d + 0.35, 2.8, 5.2, 0, 1.3, BASE)),
];

const CLERE_N = wall([15.3, -20.5], [-19.8, -20.5], OLD), CLERE_S = wall([-19.8, -6], [15.3, -6], OLD);
const eight = (a: number, b: number, r: number): P[] => range(8).map((i) => [a + r * Math.cos(((i + 0.5) * Math.PI) / 4), b + r * Math.sin(((i + 0.5) * Math.PI) / 4)]);
const FL: P = [-1.775, -12.4];
const oldRoofs: RoofPart[] = [
  roof(ring(-21.9, 17.4, -22.6, -3.9), EAVE, ring(-19.9, 15.4, -20.6, -5.9), 19),
  box(-19.8, 15.3, -20.5, -6, 19, 0.6, '#8d8a7c'),
  ...[CLERE_N, CLERE_S].map((F) => grid(F, F.length / 2, 19.05, F.length - 0.4, 0.46, 54, 1, { bar: 0.16, out: 0.04, frame: '#8d8a7c' })),
  roof(ring(-20.2, 15.7, -20.9, -5.6), 19.55, [[-13, -12.9], [10, -12.9]], 22.9),
  roof(ring(-21.9, -11.4, -22.6, -3.9), EAVE, [[-15.4, -17.6], [-15.4, -9]], 23.2),
  roof([[8.5, -22.2], [8.7, -23.6], [11, -25.7], [15.1, -25.7], [17.5, -23.9], [17.5, -8]], EAVE, [[12.9, -19.6], [12.9, -10]], 23.3),
  roof([[12.5, -13.7], [21.2, -13.7], [21.2, -8.1], [18.4, -3.9], [12.5, -3.9]], EAVE, [[17.2, -9]], 23.4),
  ...([[-15.4, -17.6, 23.1], [12.9, -19.6, 23.2], [17.2, -9, 23.3]] as const).map(([a, b, y]) => box(a - 0.07, a + 0.07, b - 0.07, b + 0.07, y, 1.1, '#555c60')),
  ...[[7.9, -17.3], [1.95, -17.3], [-5.5, -17.3], [-11.9, -17.3], [8, -7.8], [2.4, -7.8], [-6, -7.8], [-12.4, -7.8]].flatMap(([a, b]) => [
    box(a! - 0.48, a! + 0.48, b! - 1.05, b! + 1.05, 18.5, 5.2, BRICK), box(a! - 0.6, a! + 0.6, b! - 1.18, b! + 1.18, 23.5, 0.55, DARK_BRICK), box(a! - 0.48, a! + 0.48, b! - 1.05, b! + 1.05, 24.05, 0.6, BRICK),
    ...nearOnly([-0.7, 0, 0.7].map((d) => box(a! - 0.56, a! + 0.56, b! + d - 0.12, b! + d + 0.12, 20.2, 3.3, BRICK))),
  ]),
  box(FL[0] - 0.85, FL[0] + 0.85, FL[1] - 0.85, FL[1] + 0.85, 21.5, 5.1, '#5f6a6c'), ...range(5).map((i) => box(FL[0] - 0.9, FL[0] + 0.9, FL[1] - 0.6, FL[1] + 0.6, 23.9 + i * 0.45, 0.26, CREAM)), ...range(5).map((i) => box(FL[0] - 0.6, FL[0] + 0.6, FL[1] - 0.9, FL[1] + 0.9, 23.9 + i * 0.45, 0.26, CREAM)),
  box(FL[0] - 1.15, FL[0] + 1.15, FL[1] - 1.15, FL[1] + 1.15, 26.5, 0.35, '#4c5457'),
  roof(eight(...FL, 1.45), 26.85, eight(...FL, 0.85), 27.9), roof(eight(...FL, 0.85), 27.9, [FL], 33.2), box(FL[0] - 0.05, FL[0] + 0.05, FL[1] - 0.05, FL[1] + 0.05, 33, 1.8, '#3c4244'), box(FL[0] - 0.4, FL[0] + 0.4, FL[1] - 0.04, FL[1] + 0.04, 34.1, 0.1, '#3c4244'),
];

const EAST = wall([17.2, -13.4], [17.2, -23.7], OLD), SE = wall([20.9, -8.2], [20.9, -13.4], OLD), CHAMFER = wall([18.2, -4.2], [20.9, -8.2], OLD), SOUTH = wall([-21.6, -4.2], [18.2, -4.2], OLD);
const sides: RoofPart[] = [
  ...brickBay(EAST, 5.1, 3.0), ...[1.5, 8.7].flatMap((s) => [...square(EAST, s), ...dormer(EAST, s)]),
  ...brickBay(SE, 2.6, 3.2), ...arched(SE, 2.6), ...bay(CHAMFER, CHAMFER.length / 2),
  ...[3.3, 8.3, 13.3, 25.3, 30.3, 35.3].flatMap((s) => [sash(SOUTH, s - 0.5, 14, 0.75, 1.5), sash(SOUTH, s + 0.5, 14, 0.75, 1.5), SOUTH.slab(s - 1.2, s + 1.2, -1.6, 0.14, EAVE, 2, BRICK), sash(SOUTH, s, 16.3, 1.0, 1.4, 0.2), ...gable(SOUTH, s, 2.4, 18, 19.7, 4, 0.14)]),
  SOUTH.slab(17.2, 21.4, -2, 0.16, EAVE, 3.2, BRICK), ...[18.3, 19.3, 20.3].map((s) => sash(SOUTH, s, 16.4, 0.7, 1.9, 0.22)), ...gable(SOUTH, 19.3, 4.4, 19.2, 22.3, 7, 0.16),
];

const CN = wall([36.1, -32.4], [21, -32.4], CHAPEL), CE = wall([36.1, -9.4], [36.1, -32.4], CHAPEL), CS = wall([21, -9.4], [36.1, -9.4], CHAPEL), RIDGE = 13.4, CE_EAVE = 8.7;
const endWall = (F: WallFrame, colour: string): RoofPart[] => {
  const h = 7.55, p = (u: number, y: number, t: number) => F.at3(h + u, t, y);
  const bar = (k: 1 | -1) => solid(CREAM, ...[-0.4, 0.14].flatMap((t) => [p(k * (h + 0.1), CE_EAVE - 0.1, t), p(k * (h - 0.35), CE_EAVE - 0.1, t), p(0, RIDGE + 0.45, t), p(0, RIDGE + 0.1, t)]));
  return [solid(colour, ...[-0.4, 0].flatMap((t) => [p(-h, CE_EAVE, t), p(h, CE_EAVE, t), p(0, RIDGE + 0.2, t)])), bar(1), bar(-1)];
};
const round = (F: WallFrame, s: number, y: number, w: number, h: number, deep = 0.35): RoofPart[] => [
  F.slab(s - w / 2 - deep, s + w / 2 + deep, -0.05, 0.08, y, h - w / 2, BRICK), sash(F, s, y, w, h - w / 2), ...arch(F, s, w, y + h - w / 2, w / 2, BRICK, GLASS, { deep, out: 0.12, k: 6 }), ...sill(F, s, y, w),
];
const chapel: RoofPart[] = [
  { type: 'wallBands', parts: [CHAPEL, APSE, LINK], minLength: 0.5, bands: [[0, 2.9]], depth: 0.1, colour: BASE }, { type: 'wallBands', parts: [CHAPEL, APSE, LINK], minLength: 0.5, bands: [[2.9, 3.08]], depth: 0.15, colour: CREAM },
  { type: 'wallBands', parts: [CHAPEL], minLength: 1, sides: ['e', 'w'], bands: [[7.9, 8.7]], depth: 0.06, colour: BRICK },
  roof([[20.6, -32], [36.5, -32], [36.5, -9.8], [20.6, -9.8]], CE_EAVE - 0.1, [[28.55, -32], [28.55, -9.8]], RIDGE),
  ...endWall(CN, STONE), ...endWall(CS, BRICK),
  ...[-1.15, 0, 1.15].flatMap((d) => round(CN, 7.55 + d, 7.4, 0.62, d === 0 ? 3.1 : 2.6, 0.24)), ...range(6).map((i) => grid(CN, 5 + i * 1.02, 4.3, 0.68, 1.1, 1, 1)), CN.slab(4.4, 10.7, -0.05, 0.16, 5.4, 0.22, CREAM),
  ...[2, 4.4, 6.8, 9.2].flatMap((s) => [-0.5, 0.5].map((d) => grid(CN, s + d, 0.7, 0.8, 1.7, 1, 2))),
  ...[3.2, 8.7, 14.2, 19.7].flatMap((s) => [...round(CE, s, 4.0, 1.35, 3.5, 0.5), ...[-1.1, 0, 1.1].map((d) => grid(CE, s + d, 0.7, 0.85, 1.7, 1, 2))]),
  grid(CS, 12.7, 0.05, 1.5, 2.3, 1, 3, { frame: '#8a3c2a' }), grid(CS, 12.7, 2.4, 1.5, 0.45, 1, 1), ...[2.5, 3.4, 4.3, 10.6, 11.5, 12.4].flatMap((s) => arch(CS, s, 0.6, 6.2, 0.3, BRICK, BRICK, { deep: 0.16, k: 4 })),
  box(27.8, 29.3, -28.6, -27.1, 12.2, 2.1, '#7b7c74'), roof(ring(27.5, 29.6, -28.9, -26.8), 14.3, ring(28.2, 28.9, -28.2, -27.5), 15.3), roof(ring(28.2, 28.9, -28.2, -27.5), 15.3, [[28.55, -27.85]], 17.4),
  roof(range(16).map((i): P => [23.6 + 2.6 * Math.cos((i * Math.PI) / 8), -32.4 + 2.6 * Math.sin((i * Math.PI) / 8)]), 7.6, [[23.6, -32.4]], 10.1, COPPER),
  { type: 'wallBands', parts: [APSE], minLength: 0.5, bands: [[7.1, 7.6]], depth: 0.08, colour: BRICK },
  ...[-2, -0.5, 1].flatMap((k) => { const q = ((k * 2 + 1) * Math.PI) / 16 - Math.PI / 2, e = (d: number): P => [23.6 + 2.26 * Math.cos(q + d), -32.4 + 2.26 * Math.sin(q + d)], F = wall(e(0.19), e(-0.19), at(23.6, -32.4)); return [grid(F, F.length / 2, 0.8, 0.6, 1.7, 1, 2), grid(F, F.length / 2, 5.2, 0.5, 1.3, 1, 1)]; }),
  roof([[17.2, -31.5], [21, -31.5], [21, -13.4], [17.2, -13.4]], 5.5, [[21, -31.5], [21, -13.4]], 7.6), grid(wall([21, -31.2], [17.2, -31.2], LINK), 1.9, 1.0, 1.2, 1.8, 2, 1),
];

const SN = wall([-24.6, -34.1], [-39.4, -34.1], DRIVE), SW = wall([-24.6, -14.6], [-24.6, -34.1], LOBBY), LN = wall([-25, -32.6], [-32.6, -32.6], LOBBY), LE = wall([-25, -14.6], [-25, -32.6], LOBBY);
const bronze = { frame: BRONZE, bar: 0.22, out: 0.2 };
const slateBlock: RoofPart[] = [
  box(-38.6, -25.5, -33, -15.6, 15.2, 2.3, '#35393c'), box(-39, -25.1, -33.4, -15.2, 17.5, 0.55, CAP),
  grid(SN, 2.1, 7.4, 4.2, 6.0, 3, 2, bronze), grid(SW, SW.length - 3.6, 7.4, 7.2, 6.0, 5, 2, bronze),
  grid(LN, 2.65, 0.05, 5.3, 5.1, 3, 2, { frame: METAL, bar: 0.06 }), LN.slab(5.3, 7.6, -0.05, 0.15, 0, 5.2, BLOCK),
  grid(LE, LE.length - 4.5, 0.05, 9, 5.1, 5, 2, { frame: METAL, bar: 0.06 }), LE.slab(0, LE.length - 9, -0.05, 0.1, 0, 5.2, BLOCK), LE.slab(LE.length - 8.2, LE.length - 4.6, 0.1, 1.9, 2.7, 0.14, METAL),
  box(-32.85, -32.6, -32.6, -14.6, 0, 5.2, BLOCK), box(-39.4, -38.8, -32.2, -17, 0, 5.2, CLAD),
  ...nearOnly(lettering(SN, 1.1, 5.72, 0.6, 'TELUS', '#c4c8c8', { bold: 0.17, deep: 0.12 })), SN.slab(4.2, 4.26, 0, 0.1, 5.65, 0.75, '#c4c8c8'), ...nearOnly(lettering(SN, 4.55, 5.8, 0.33, 'CENTRE FOR PERFORMANCE AND LEARNING', '#c4c8c8', { bold: 0.14 })),
];

const GE = wall([35, 32.6], [35, 0], STUDIOS), GN = wall([35, 0], [17.6, 0], STUDIOS), GS = wall([23.5, 32.6], [35, 32.6], STUDIOS);
const FLOORS_Y = [3.9, 7.4, 8.5, 11.9, 13.0, 16.9];
const curtain = (F: WallFrame, cols: number, from = 0, to = F.length): RoofPart[] => {
  const out = 0.55, w = (to - from) / cols;
  return [
    {
      type: 'crystal', colour: METAL, glass: CURTAIN,
      corners: [FLOORS_Y[0]!, FLOORS_Y.at(-1)!].flatMap((y) => [F.at3(from, -0.05, y), F.at3(to, -0.05, y), F.at3(to, out, y), F.at3(from, out, y)]),
      bands: range(5).flatMap((r) => range(cols).map((c) => ({ from: F.at3(from + (c + 0.5) * w, out, FLOORS_Y[r]! + 0.05), to: F.at3(from + (c + 0.5) * w, out, FLOORS_Y[r + 1]! - 0.05), width: w - 0.07 }))),
    },
    ...nearOnly(range(cols + 1).map((c) => F.slab(from + c * w - 0.04, from + c * w + 0.04, out, out + 0.3, FLOORS_Y[0]! - 0.4, 13.9, '#b9c3c2'))),
  ];
};
const scatter = (i: number): number => { const v = Math.sin(i * 127.1 + 11.7) * 43758.5453; return v - Math.floor(v); };
const HS = wall([-16.4, 25.8], [11, 28], KOERNER), BS = wall([-33.2, 27.2], [-16.4, 27.2], BACK), ST = wall([11, 33], [23.5, 33], STAIR), FN = wall([-24.6, -14.6], [-29, -14.6], FLOORS), FE = wall([-24.6, 1], [-24.6, -14.6], FLOORS), LNORTH = wall([-29, -14.6], [-33.2, -14.6], LIFT);
const telus: RoofPart[] = [
  ...curtain(GE, 18, -0.55, GE.length + 0.55), ...curtain(GN, 9, -0.55), ...curtain(GS, 6, 0, GS.length + 0.55),
  grid(GE, 24.6, 1.0, 15, 2.1, 8, 1, { out: 0.1, frame: '#9aa3a2' }), ...[3, 8, 13].map((s) => grid(GE, s, 1.0, 1.2, 2.1, 1, 1, { out: 0.1 })), grid(GN, 5, 1.0, 9, 2.1, 5, 1, { out: 0.1, frame: '#9aa3a2' }), ...[3, 7].map((s) => grid(GS, s, 1.0, 1.2, 2.1, 1, 1, { out: 0.1 })),
  GE.slab(0.2, 4.2, 0.5, 2.3, 4.3, 0.2, '#7d8888'), GE.slab(0.2, 4.2, 2.2, 2.28, 4.5, 1.1, '#8fa8a4'),
  ...nearOnly(range(120).map((i) => { const s = 0.6 + scatter(i) * 25.6, y = 4.6 + scatter(i + 500) * 17.8; return HS.slab(s, s + 0.4 + scatter(i + 900) * 0.7, -0.05, 0.06, y, 0.2, '#c3c7ca'); })),
  HS.slab(0, HS.length, -0.05, 0.12, 0, 4.2, NEW_BRICK),
  { type: 'cornice', parts: [KOERNER], height: 0.35, overhang: 0.18, colour: '#b5bcc0' }, { type: 'cornice', parts: [BACK], height: 0.3, overhang: 0.12, colour: '#aab0b2' },
  { type: 'cornice', parts: [STUDIOS], height: 0.3, overhang: 0.2, colour: '#b5bcc0' }, { type: 'cornice', parts: [STAIR, LIFT, FLOORS], height: 0.25, overhang: 0.1, colour: '#9aa0a2' },
  { type: 'wallBands', parts: [BACK], minLength: 1, bands: [[0, 4.2]], depth: 0.1, colour: NEW_BRICK },
  grid(BS, 8.3, 8, 1.9, 14, 1, 8), BS.slab(2, 13, -0.05, 0.08, 23.4, 2, '#c9ccca'), grid(ST, 8.6, 5, 0.9, 13.5, 1, 7),
  box(-29.5, -25.2, 21, 25.5, 27.2, 2.2, '#8f9699'), box(-24.6, -20.4, 21, 25.5, 27.2, 2.2, '#8f9699'),
  LNORTH.slab(1.2, 3.6, -0.05, 0.08, 24.6, 1.5, '#4a4542'), grid(FN, 2.2, 15.6, 4.2, 7.4, 3, 3, { frame: METAL, glass: CURTAIN }), grid(FE, 7.8, 8, 15, 15, 8, 5, { frame: METAL, glass: CURTAIN }),
];

const CT = wall([17.6, 0], [17.6, -4.2], COURT), SL = wall([-21.6, -21], [-25, -21], SIDE);
const court: RoofPart[] = [
  {
    type: 'crystal', colour: METAL, glass: CURTAIN,
    corners: [-21.6, 17.9].flatMap((a) => [X(a, 13.35, 2.5), X(a, 13.35, -4.1), X(a, 13.6, 2.5), X(a, 15, -4.1)]),
    bands: range(22).map((i) => { const a = -20.7 + i * 1.795; return { from: X(a, 13.62, 2.4), to: X(a, 14.98, -4.0), width: 1.65 }; }),
  },
  grid(CT, 2.1, 0.05, 4.1, 2.6, 4, 1, { frame: METAL, glass: CURTAIN }), grid(CT, 2.1, 2.9, 4.1, 10.6, 3, 4, { frame: METAL, glass: CURTAIN }), CT.slab(0.2, 4, 0, 2, 2.65, 0.16, METAL),
  grid(SL, 1.7, 0.05, 3.2, 7.2, 2, 3, { frame: METAL, glass: CURTAIN }),
];

export default {
  osm: 'w20251223',
  name: 'Royal Conservatory of Music',
  style: 'blank', wall: STONE, roof: '#7d7a74', trim: FRAME, glass: GLASS,
  surface: 'rough-stone', mortar: '#6f6057',
  wallColours: [
    { parts: [LOBBY, DRIVE], colour: CLAD }, { parts: [LIFT], colour: '#a5806f' }, { parts: [FLOORS, SIDE, COURT], colour: '#7c8583' }, { parts: [STAIR], colour: '#8e5242' },
    { parts: [STUDIOS], colour: NEW_BRICK }, { parts: [PORCH], colour: BASE }, { parts: [BACK], colour: TAUPE }, { parts: [KOERNER], colour: HALL },
  ],
  roofParts: [...hall, ...tower, ...oldRoofs, ...sides, ...chapel, ...slateBlock, ...telus, ...court],
} satisfies BuildingProfile;
