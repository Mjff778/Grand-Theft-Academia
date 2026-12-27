import type { LocalXZ, RoofPart } from '../appearance/profile.ts';
import type { StreetEntry } from '../appearance/street-profile.ts';
import {
  at101, at113, at131, at151, BLOOR_101 as P101, BLOOR_113 as P113, BLOOR_151 as P151, COLONNADE as P131, faces, FORECOURT, HORSESHOE, side,
} from '../profiles/kit/bloor-block-plan.ts';
import { fineNear, gridWindow, railing, shade, surround } from '../profiles/kit/facade-pieces.ts';
import { lettering } from '../profiles/kit/lettering.ts';
import { nearOnly } from '../profiles/kit/near-only.ts';
import { archOutline, face, type Face } from '../profiles/kit/stonework.ts';
import { box, type Point, ring } from '../profiles/kit/sultan-block-plan.ts';
import type { WallFrame } from '../profiles/kit/wall-frame.ts';
import { panel, type Hole } from '../profiles/kit/wall-panel.ts';

const hole = (s0: number, s1: number, y0: number, y1: number): Hole => ({ at: (s0 + s1) / 2, width: s1 - s0, y0, y1 });
const row = (n: number, f: (i: number) => number) => Array.from({ length: n }, (_, i) => f(i));
const fins = (F: WallFrame, ats: number[], y0: number, y1: number, width: number, out: number, colour: string): RoofPart[] =>
  ats.map((s) => F.slab(Math.max(0, s - width / 2), Math.min(F.length, s + width / 2), -0.04, out, y0, y1 - y0, colour));
const PANE = '#36414a', BLACK = '#1d1f21';

const PEBBLE = '#86735f', BRONZE = '#2f2b28', SKY = '#8fb0cc', PIER = '#9c8d7b', PALE_POSTER = '#cfcbc3';
const F151 = faces(at151, P151.west, P151.east, P151.north, P151.south);
const drive = P151.drive.points[1]![0];
const ROW_151 = 3.2, FIRST_151 = 13, PITCH_151 = 2.03, TOP_151 = P151.top;
const bays151 = (F: WallFrame) => { const n = Math.floor(F.length / PITCH_151); return row(n + 1, (i) => (F.length - n * PITCH_151) / 2 + i * PITCH_151); };
const number151 = (F: WallFrame, s: number, y: number, h: number, t: number, colour: string): RoofPart[] => {
  const w = h * 0.14, five = s + h * 0.36, wide = h * 0.4, bar = (a: number, b: number, y0: number, y1: number) => F.slab(a, b, t, t + 0.12, y + y0 * h, (y1 - y0) * h, colour);
  return [
    bar(s, s + w, 0, 1), bar(five + wide + h * 0.22, five + wide + h * 0.22 + w, 0, 1),
    bar(five, five + wide, 0, 0.14), bar(five, five + wide, 0.46, 0.6), bar(five, five + wide, 0.86, 1), bar(five, five + w, 0.6, 0.86), bar(five + wide - w, five + wide, 0.14, 0.46),
  ];
};
const LANE151 = side(at151, drive, P151.north, drive, P151.south, [0, 0]);
const BOX_151: [number, number] = [5, 12.9];
const board151 = (F: WallFrame, s0: number, s1: number, colour: string, y0 = BOX_151[0] + 0.3, y1 = BOX_151[1] - 0.2) => F.slab(s0, s1, 0.9, 1.06, y0, y1 - y0, colour);
const office151: RoofPart[] = [
  { type: 'block', outline: ring(at151, P151.drive.points), y: 4.9, height: P151.drive.clear - 4.9, colour: '#34322f' },
  ...[F151.N, F151.E, F151.S, F151.W].flatMap((F) => [
    ...fins(F, bays151(F), FIRST_151 - 0.1, TOP_151, 0.11, 0.17, BRONZE),
    ...[0, F.length - 0.6].map((s) => F.slab(s, s + 0.6, -0.05, 0.22, 4.8, TOP_151 - 4.8, PIER)), F.slab(0, F.length, -0.3, 0.2, TOP_151 - 0.05, 0.2, BRONZE),
  ]),
  F151.N.slab(0, F151.N.length + 1, -0.05, 0.95, BOX_151[0], BOX_151[1] - BOX_151[0], BLACK), F151.W.slab(-1, 14, -0.05, 0.95, BOX_151[0], BOX_151[1] - BOX_151[0], BLACK),
  board151(F151.N, 0.2, 12.6, '#d8d7d2'), board151(F151.N, 1.4, 10.4, '#9c938a', 6.2, 10.9), board151(F151.N, 18.6, 23.5, '#6a5145'), board151(F151.N, 23.7, 35.6, PALE_POSTER), board151(F151.W, -0.8, 13.8, '#8d9297'),
  F151.N.slab(4.2, 9.4, 1.04, 1.1, 6.6, 1.5, '#4d4a48'), F151.N.slab(5.2, 8.4, 1.04, 1.1, 8.1, 0.9, '#5d5a57'), F151.N.slab(19.4, 22.2, 1.04, 1.1, 7.2, 3.2, '#a9835f'), F151.N.slab(20.2, 21.3, 1.04, 1.11, 10.2, 1.4, '#c9a184'), F151.N.slab(18.9, 21.8, 1.04, 1.1, 5.9, 0.35, '#e6e2dc'),
  F151.N.slab(23.8, 30.6, 1.04, 1.1, 7.0, 0.7, '#a88c5d'), F151.N.slab(25.0, 27.8, 1.04, 1.12, 7.9, 1.2, '#8f6f48'), F151.N.slab(32.5, 33.7, 1.04, 1.12, 6.9, 4.2, '#b8b4a8'), F151.N.slab(32.2, 34.0, 1.06, 1.14, 8.2, 1.7, '#dfe0de'), F151.N.slab(30.6, 34.6, 1.04, 1.1, 5.7, 0.5, '#4a4a4a'),
  F151.N.slab(13.1, 18.2, 0.9, 1.1, 4.9, 8.1, '#22262c'), F151.N.window(15.65, 5.2, 2.9, 6.1, BLACK, '#8f979c', { depth: 1.14, bar: 0.1 }), ...row(2, (i) => 14.95 + i * 1.4).map((s) => F151.N.slab(s, s + 0.06, 1.1, 1.22, 5.2, 6.1, BLACK)), F151.N.slab(14.2, 17.1, 1.1, 1.22, 8.2, 0.06, BLACK),
  ...number151(F151.N, 14.9, 11.7, 1.5, 1.1, '#e6e7e6'), F151.N.slab(14.0, 17.4, 0.9, 1.9, 3.6, 0.5, BLACK), ...number151(F151.N, 15.2, 4.1, 0.85, 1.2, '#e6e7e6'),
  ...[0.15, 9.4, 13.2, 17.9, 23.5, 28.6].map((s) => F151.N.slab(s - 0.16, s + 0.16, -0.04, 0.35, 0, 5, BLACK)),
  F151.N.slab(24.0, 25.7, 0.05, 0.14, 0.2, 2.6, '#1f2d2a'), F151.N.slab(25.8, 28.3, 0.05, 0.14, 0.2, 2.6, '#dcdeda'), F151.N.slab(24.0, 26.0, 0.1, 0.2, 3.2, 1.5, '#1f2d2a'), F151.N.slab(26.0, 28.4, 0.1, 0.2, 3.2, 1.5, '#e1e3df'),
  ...row(7, (i) => 0.8 + i * 6.15).map((s) => F151.W.slab(s - 0.55, s + 0.55, -1.2, -0.1, 0, 4.85, '#3a3632')), F151.W.slab(0.0, 2.4, -1.3, 0.1, 0, 1.0, '#46423d'), ...number151(F151.N, 33.4, 1.6, 0.9, -0.1, '#d8d8d4'),
  F151.W.slab(1.5, 1.66, -0.1, 0.06, 1, 3.6, '#c79a35'), F151.W.slab(1.5, 8, -0.1, 0.06, 4.55, 0.16, '#c79a35'),
  LANE151.slab(0, LANE151.length, -0.04, 0.06, 0, 4.8, '#2b2d2f'), ...[3, 9, 15].flatMap((s) => gridWindow(LANE151, s, 0.2, 3.6, 3.2, 3, 1, BLACK, '#4a5458')), shade(LANE151, 22, 27, 0, 3.6, '#3d4144', 0.12), shade(LANE151, 30, 35, 0, 3.6, '#3d4144', 0.12),
  F151.S.slab(6.1, F151.S.length, -0.04, 0.07, 0, 4.6, '#4b4640'), shade(F151.S, 9, 14, 0, 3.8), shade(F151.S, 16, 21, 0, 3.8), ...row(8, (i) => 5.6 + i * 0.8).map((y) => F151.S.slab(8, 32, 0, 0.09, y, 0.35, '#6f6353')),
  { type: 'wallCladding', parts: [at151(0, 12), at151(0, 0)], minLength: 0.3, from: 42.1, depth: 0.06, colour: '#8b8378' } as RoofPart,
];

const PRECAST = '#b9ad99', SPANDREL = '#8e7766', EXPOSED = '#aba291', WINDOW = '#a9b6bd', DARK_GLASS = '#3b4347', GOLD = '#b4924e', STONE = '#cbc2b4';
const SLAB = faces(at131, P131.west, P131.east, P131.north, P131.south);
const BAY = 1.766, BAYS = 57, FLAT = 2.98, GRID = 12.4, ORIGIN = (SLAB.N.length - BAYS * BAY) / 2;
const [stepW, stepE] = P131.step;
const longFace = (F: WallFrame, high0: number, high1: number, balconies: [number, number][]): RoofPart[] => [
  ...row(BAYS + 1, (i) => ORIGIN + i * BAY).flatMap((s) => fins(F, [s], GRID, s > high0 - 0.1 && s < high1 + 0.1 ? P131.high - 0.2 : P131.low - 0.1, 0.3, 0.4, PRECAST)),
  ...row(11, (i) => GRID - 0.25 + i * FLAT).map((y) => F.slab(0, F.length, -0.05, 0.46, y, 0.42, PRECAST)), F.slab(high0, high1, -0.05, 0.46, P131.high - 0.3, 0.42, PRECAST),
  ...[0, 1].map((i) => F.slab(0.2, F.length - 0.2, -0.02, 0.06, GRID + 1.3 + i * FLAT, 0.08, '#dcdad3')),
  ...balconies.map(([bay, floor]) => F.slab(ORIGIN + bay * BAY + 0.1, ORIGIN + (bay + 2) * BAY - 0.1, -0.04, 0.16, GRID + 0.2 + floor * FLAT, 2.5, '#4d463f')), ...balconies.map(([bay, floor]) => F.slab(ORIGIN + bay * BAY + 0.1, ORIGIN + (bay + 2) * BAY - 0.1, 0.12, 0.3, GRID + 0.2 + floor * FLAT, 0.85, '#7f7467')),
];
const ARCH = 4 * BAY, ARCHES = 14, ARCH0 = (SLAB.N.length - ARCHES * ARCH) / 2;
const arcade = (F: WallFrame, ground: (s: number) => number): RoofPart[] => row(ARCHES, (i) => ARCH0 + (i + 0.5) * ARCH).flatMap((s, i) => {
  const a = ARCH / 2 - 0.55, rise = (u: number) => 10.5 + 1.0 * Math.sqrt(1 - (u / a) ** 2), k = 5;
  const p = s - ARCH / 2;
  return [
    ...gridWindow(F, s, 8.3, 2 * a, 3.4, 4, 1, '#4a4743', DARK_GLASS, { depth: 0.05 }),
    ...nearOnly(row(k, (j) => j).map((j): RoofPart => {
      const u0 = -a + (2 * a * j) / k, u1 = -a + (2 * a * (j + 1)) / k;
      return { type: 'crystal', colour: PRECAST, corners: [0.02, 0.3].flatMap((t) => [F.at3(s + u0, t, rise(u0)), F.at3(s + u1, t, rise(u1)), F.at3(s + u1, t, 12.2), F.at3(s + u0, t, 12.2)]) };
    })),
    ...(i === 0 ? [p, p + ARCH] : [p + ARCH]).map((q) => F.slab(Math.max(0, q - 0.55), Math.min(F.length, q + 0.55), -0.04, 0.42, ground(q), 12.2 - ground(q), PRECAST)),
  ];
});
const FRONT = side(at131, 48.4, -23.3, -55.5, -23.3), onFront = (a: number) => 48.4 - a;
const curve = (from: number, to: number, into: Point): WallFrame[] => row(to - from, (i) => from + i).map((i) => { const p = FORECOURT[i]!, q = FORECOURT[i + 1]!; return side(at131, q[0], q[1], p[0], p[1], into); });
const westCurve = curve(0, 3, [-34, -17]).reverse(), eastCurve = curve(4, 7, [10, -17]).reverse();
const TOP_SLANT = side(at131, -38, -10.9, -41, -23.3, [-50, -17]), MID_SLANT = side(at131, -31.5, -10.9, -36, -23.3, [-38, -17]);
const bands = (F: WallFrame, s0: number, s1: number, ys: [number, number][], out = 0.16): RoofPart[] => ys.map(([a, b]) => F.slab(s0, s1, -0.3, out, a, b - a, EXPOSED));
const LOWER: [number, number] = [4.2, 5.5], UPPER: [number, number] = [7.7, 9.2], THIRD: [number, number] = [11.1, 12.35];
const strip = (F: WallFrame, s0: number, s1: number, y: number, h: number, n: number, glass: string, frame = '#6f7072'): RoofPart[] => gridWindow(F, (s0 + s1) / 2, y, s1 - s0, h, n, 1, frame, glass);
const flag = (F: WallFrame, s: number, y: number, colour: string, stripe: string): RoofPart[] => [
  F.slab(s - 0.04, s + 0.04, 0.05, 0.13, y, 4.2, '#e4e4e0'), F.slab(s + 0.05, s + 1.35, 0.06, 0.12, y + 3.1, 0.95, colour), F.slab(s + 0.45, s + 0.95, 0.04, 0.14, y + 3.1, 0.95, stripe),
];
const bronze = (F: WallFrame, s: number, w: number): RoofPart[] => [...surround(F, s - w / 2 - 0.12, s + w / 2 + 0.12, -0.12, 3.35, 0.12, 0.2, GOLD), F.window(s, 0.35, w, 2.9, GOLD, '#8c9494', { depth: 0.12 })];
const oval = (F: Face, s: number): RoofPart => {
  const pts = row(10, (i) => (2 * Math.PI * i) / 10).map((q): [number, number] => [s + 0.55 * Math.cos(q), 6.5 + 1.1 * Math.sin(q)]);
  return { ...F.solid(pts, -0.05, 0.05, '#5d5850'), glass: DARK_GLASS, bands: [{ from: F.at3(s, 0.05, 5.5), to: F.at3(s, 0.05, 7.5), width: 1.0 }] };
};
const horseshoe = HORSESHOE.slice(0, -1).map((p, i): Face => { const q = HORSESHOE[i + 1]!; return face(at131(...p), at131(...q), at131((p[0] + q[0]) / 2 + (p[0] < -16 ? -3 : 3), (p[1] + q[1]) / 2 - 3)); });
const SOUTH_W = side(at131, -55.2, 22.2, -26.6, 22.2), SOUTH_E = side(at131, -6.4, 22.2, 47.2, 22.2), SOUTH_LANE = side(at131, 47.2, 22.2, 57.2, 22.2, [52, 16]);
const s1 = onFront(-41), s2 = onFront(-55.5);
const colonnade: RoofPart[] = [
  ...longFace(SLAB.N, P131.east - stepE, P131.east - stepW, [[19, 8], [25, 7], [27, 4], [38, 9], [43, 7], [31, 5]]), ...longFace(SLAB.S, stepW - P131.west, stepE - P131.west, [[12, 6], [30, 8], [44, 3]]),
  ...arcade(SLAB.N, (s) => (s > P131.east + 14 && s < P131.east + 30 ? 0 : 9)), ...arcade(SLAB.S, () => 9),
  ...[SLAB.E, SLAB.W].flatMap((F) => [F.slab(0, F.length, -0.05, 0.08, 9, P131.low - 9, PRECAST), F.slab(F.length / 2 - 0.6, F.length / 2 + 0.6, 0.02, 0.13, GRID, P131.low - GRID - 1, '#55504a'), ...fins(F, row(13, (i) => 0.6 + i * 1.69), GRID, P131.low, 0.16, 0.2, '#aa9e8a')]),
  side(at131, stepW, P131.north, stepW, P131.south).slab(0, 21.5, -0.05, 0.08, P131.low, P131.high - P131.low, PRECAST), side(at131, stepE, P131.south, stepE, P131.north).slab(0, 21.5, -0.05, 0.08, P131.low, P131.high - P131.low, PRECAST),
  { type: 'wallCladding', parts: P131.plants.map((p) => at131((p.points[0]![0] + p.points[2]![0]) / 2, (p.points[0]![1] + p.points[2]![1]) / 2)), minLength: 0.3, from: 42.2, depth: 0.06, colour: '#b3aa9b' } as RoofPart,
  ...bands(FRONT, 0, 51.7, [LOWER, UPPER]), ...eastCurve.flatMap((F) => [...bands(F, -0.1, F.length + 0.1, [LOWER, UPPER]), ...strip(F, 0.1, F.length - 0.1, 5.5, 2.2, 3, '#8f9688')]),
  ...strip(FRONT, 0.4, 11.5, 5.5, 2.2, 5, '#9fb0a8'), ...strip(FRONT, 12, 24.5, 5.5, 2.2, 5, '#8b979a'), ...strip(FRONT, 25, 34.6, 5.5, 2.2, 4, '#4c4534', BLACK), ...strip(FRONT, 35, 41.4, 5.5, 2.2, 3, '#42505a', '#c9cbca'), ...strip(FRONT, 41.8, 51.5, 5.5, 2.2, 4, '#b9b59a'),
  ...row(22, (i) => 25.4 + i * 0.42).map((s): RoofPart => ({ type: 'crystal', colour: '#a8894c', corners: [0.1, 0.17].flatMap((t) => [FRONT.at3(s, t, 5.9), FRONT.at3(s + 0.12, t, 5.9), FRONT.at3(s + 0.42, t, 7.5), FRONT.at3(s + 0.3, t, 7.5)]) })),
  ...panel(FRONT, 0, 10.5, 0, 4.2, '#e3e0d8', [hole(1.1, 8.8, 0, 4.2)], 0.1), ...panel(FRONT, 10.9, 24.1, 0, 4.2, '#d9d0bf', [hole(13.6, 21.6, 0, 4.2)], 0.1), FRONT.slab(10.5, 10.9, -0.04, 0.2, 0, 4.2, '#a69d8c'), FRONT.slab(24.1, 24.5, -0.04, 0.2, 0, 4.2, '#a69d8c'),
  FRONT.slab(24.5, 26.6, -0.04, 0.14, 0, 4.2, '#17181b'), FRONT.slab(33.0, 35.2, -0.04, 0.14, 0, 4.2, '#17181b'), ...row(8, (i) => 36 + (i % 4) * 1.1).map((s, i) => FRONT.slab(s, s + 0.7, 0.05, 0.12, i < 4 ? 0.8 : 1.9, 0.7, '#7fa9b5')),
  ...panel(FRONT, 41, 51.7, 0, 4.2, STONE, [hole(42.2, 44.4, 0.3, 3.3), hole(45.2, 47.4, 0.3, 3.3), hole(48.4, 51, 0.3, 3.3)], 0.12), ...[43.3, 46.3].flatMap((s) => bronze(FRONT, s, 2.0)), ...bronze(FRONT, 49.7, 2.4),
  ...lettering(FRONT, 44.2, 3.5, 0.5, 'CARTIFIED', GOLD, { t: 0.12, bold: 0.13 }),
  eastCurve[0]!.slab(0, eastCurve[0]!.length, -0.04, 0.1, 0, 4.2, STONE), ...[1.7, 4.5].flatMap((s) => bronze(eastCurve[0]!, s, 1.6)), eastCurve[1]!.slab(0, eastCurve[1]!.length, -0.04, 0.1, 0, 4.2, STONE), ...bronze(eastCurve[1]!, 1.6, 1.8),
  ...gridWindow(eastCurve[1]!, 4.1, 0.1, 2.4, 3.0, 2, 1, '#c8c4ba', '#7b837f', { depth: 0.14 }), eastCurve[1]!.slab(2.8, 5.45, 0.05, 0.4, 3.2, 0.95, '#e4e2dc'), ...gridWindow(eastCurve[2]!, 2.5, 0.1, 4.6, 3.0, 3, 1, '#c8c4ba', '#7b837f', { depth: 0.14 }), eastCurve[2]!.slab(0, eastCurve[2]!.length, 0.05, 0.4, 3.2, 0.95, '#e4e2dc'),
  ...lettering(eastCurve[2]!, 0.6, 3.45, 0.4, 'GREY HERON', '#33363a', { t: 0.4 }),
  ...gridWindow(SLAB.N, P131.east + 17.8, 0.05, 6.8, 3.9, 5, 1, '#8d7b52', '#75705e', { depth: 0.1 }), SLAB.N.slab(P131.east + 16.2, P131.east + 19.4, 0.05, 0.5, 2.85, 0.3, '#d6cfbf'), ...number131(SLAB.N, P131.east + 17.2, 3.4),
  ...bands(SLAB.N, P131.east + 13.9, P131.east + 21.8, [LOWER, [7.5, 8.3]], 0.6), ...strip(SLAB.N, P131.east + 14, P131.east + 21.7, 5.5, 2.0, 4, '#2c2e30', BLACK), ...lettering(SLAB.N, P131.east + 14.9, 6.45, 0.42, 'PORCELAIN HALL', '#c8a654', { t: 0.15, bold: 0.12 }),
  ...row(16, (i) => P131.east + 14.2 + i * 0.47).map((s) => SLAB.N.slab(s, s + 0.16, 0.35, 0.55, 5.45, 0.35, '#b79a4c')),
  ...bands(FRONT, onFront(-36), s2, [LOWER]), ...bands(FRONT, onFront(-36), s1, [UPPER]), ...bands(FRONT, s1, s2, [[7.7, 8.9], THIRD]), ...strip(FRONT, onFront(-36) + 0.1, s1 + 4.5, 5.5, 2.2, 4, '#a9bfc0'), ...strip(FRONT, s1 + 4.8, s2 - 0.2, 5.5, 2.2, 4, '#c3cac7', '#d7d6d0'),
  ...strip(FRONT, s1 + 0.1, s1 + 7.6, 8.9, 2.2, 6, '#6c7c86'), ...strip(FRONT, s1 + 7.9, s2 - 0.2, 8.9, 2.2, 4, '#55697a'),
  ...bands(TOP_SLANT, 0, TOP_SLANT.length, [THIRD]), ...strip(TOP_SLANT, 4.5, TOP_SLANT.length - 0.1, 9.0, 2.1, 5, '#93a9b3'), ...bands(MID_SLANT, 0, MID_SLANT.length, [UPPER]), ...strip(MID_SLANT, 3.5, MID_SLANT.length - 0.1, 5.3, 2.4, 4, '#8aa19c'),
  ...railing(TOP_SLANT, 0.5, TOP_SLANT.length - 0.5, 3.0, 9.1, 0.9, BLACK, 1.4),
  FRONT.slab(s2 - 11.7, s2 - 11.3, -0.04, 0.3, 0, 4.2, GOLD), FRONT.slab(s2 - 0.3, s2, -0.04, 0.3, 0, 4.2, BLACK),
  ...row(30, (i) => s2 - 11.2 + i * 0.36).filter((s) => ![s2 - 8.3, s2 - 2.9].some((c) => Math.abs(s - c) < 1.55)).map((s, i) => FRONT.slab(s, s + 0.2, 0.02, 0.2, 0.1, 3.2, i % 2 ? '#c1a05c' : '#927440')),
  ...[s2 - 8.3, s2 - 2.9].flatMap((s, i) => [...surround(FRONT, s - 1.5, s + 1.5, -0.35, 3.1, 0.35, 0.34, '#ddd3bf'), ...[-1, 1].map((d): RoofPart => ({ type: 'crystal', colour: '#ddd3bf', corners: [0.02, 0.34].flatMap((t) => [FRONT.at3(s + d * 1.2, t, 2.3), FRONT.at3(s + d * 1.2, t, 2.8), FRONT.at3(s + d * 0.7, t, 2.8)]) })), FRONT.slab(s - 1.15, s + 1.15, 0.02, 0.16, 0.05, 2.7, i === 0 ? '#b98a62' : '#a35a3c'), ...(i === 1 ? surround(FRONT, s - 0.6, s + 0.6, -0.1, 2.35, 0.1, 0.2, GOLD) : [])]),
  FRONT.slab(s2 - 17.8, s2 - 11.7, -0.04, 0.12, 0, 4.2, '#4b4a49'), ...[s2 - 16.8, s2 - 13.9].map((s, i) => FRONT.slab(s, s + (i ? 1.9 : 1.4), 0.05, 0.16, 0.1, 2.9, i ? '#8d8f86' : '#191a1b')), ...lettering(FRONT, s2 - 16.6, 3.35, 0.48, 'MONCLEAR', '#2a2a2a', { t: 0.12 }),
  ...[[FRONT, onFront(-32.1), s2 - 17.9], [westCurve[2]!, 0, westCurve[2]!.length], [westCurve[1]!, 0, westCurve[1]!.length]].flatMap(([f, a, b]) => {
    const F = f as WallFrame, u0 = a as number, u1 = b as number;
    return [F.slab(u0, u1, -0.04, 0.12, 0, 4.1, '#26282a'), ...row(Math.floor((u1 - u0) / 0.95), (i) => u0 + 0.3 + i * 0.95).map((s, i) => F.slab(s, s + 0.75, 0.1, 0.16, 0.7 + ((i * 7) % 4) * 0.55, 0.75, ['#8e5a55', '#b98d62', '#6d4a52', '#c7a68b'][i % 4]!))];
  }),
  ...westCurve.flatMap((F) => [F.slab(-0.1, F.length + 0.1, -0.25, 0.18, 4.2, 1.9, '#c4baa8'), F.slab(0, F.length, -0.12, 0.02, 6.25, 0.08, BLACK)]), FRONT.slab(onFront(-32.1) - 0.1, onFront(-36), -0.25, 0.18, 4.2, 1.9, '#c4baa8'),
  ...([[westCurve[0]!, 0, 2.4], [westCurve[1]!, 2.4, 5.2]] as const).flatMap(([F, y0, y1]): RoofPart[] => {
    const n = 8, L = F.length;
    return [
      ...row(n, (i) => i).map((i) => F.slab((i * L) / n, ((i + 1) * L) / n, 0.2, 2.1, Math.max(0, y0 + ((y1 - y0) * i) / n - 0.35), 0.35 + (y1 - y0) / n + Math.min(0, y0 + ((y1 - y0) * i) / n - 0.35), '#9d9486')),
      ...[0.2, 2.1].map((t): RoofPart => ({ type: 'crystal', colour: '#c4baa8', corners: [t, t + 0.16].flatMap((o) => [F.at3(0, o, Math.max(0, y0 - 0.4)), F.at3(L, o, y1 - 0.4), F.at3(L, o, y1 + 1.0), F.at3(0, o, y0 + 1.0)]) })),
    ];
  }),
  ...[[westCurve[2]!, 1.2], [westCurve[1]!, 4.4], [eastCurve[0]!, 5.6]].flatMap(([f, s]) => { const F = f as WallFrame, u = s as number, y = F === eastCurve[0] ? 9.2 : 6.1; return [F.slab(u - 0.05, u + 0.05, -0.05, 0.05, y, 2.1, BLACK), ...[-0.3, 0.3].map((d) => F.slab(u + d - 0.17, u + d + 0.17, -0.17, 0.17, y + 2.0, 0.36, '#e8e7e0'))]; }),
  ...[0.8, 2.6, 4.4].flatMap((s, i) => flag(eastCurve[0]!, s, 9.2, i === 1 ? '#5a6fae' : '#c03a35', i === 1 ? '#d9a441' : '#eeeeea')), ...[1.4, 3.6].flatMap((s) => flag(eastCurve[1]!, s, 9.2, '#c03a35', '#eeeeea')), ...[2.2, 4.8].flatMap((s) => flag(westCurve[2]!, Math.min(s, westCurve[2]!.length - 1.4), 6.1, '#c03a35', '#eeeeea')),
  ...[SOUTH_W, SOUTH_E].flatMap((F) => [F.slab(0, F.length, -0.3, 0.25, 7.3, 1.95, '#c9c1b2'), ...strip(F, 0.2, F.length - 0.2, 5.2, 2.0, Math.round(F.length / 2.4), '#6d7c82', '#9a968d'), F.slab(0, F.length, -0.3, 0.25, 4.3, 0.85, '#c9c1b2'), shade(F, 0, F.length, -0.8, 4.3, '#2f3032', 0.07), ...row(Math.floor(F.length / 5.6) + 1, (i) => 0.4 + i * 5.6).map((s) => F.slab(s - 0.35, s + 0.35, 0, 0.3, 0, 4.3, '#b0a797'))]),
  SOUTH_LANE.slab(0, SOUTH_LANE.length, -0.3, 0.25, 6.4, 2.25, '#c9c1b2'), SOUTH_LANE.slab(0, SOUTH_LANE.length, -0.3, 0.2, 4.3, 2.1, '#8f887c'), SOUTH_LANE.slab(-0.4, 0.4, -0.8, 0.3, 0, 4.4, '#b0a797'),
  ...horseshoe.flatMap((F) => [F.slab(-0.05, F.length + 0.05, -0.3, 0.12, 8.7, 0.55, '#c9c1b2'), shade(F, 0, F.length, -0.8, 4.2, '#2f3032', 0.07), ...row(Math.max(1, Math.floor(F.length / 1.8)), (i) => i).map((i) => oval(F, ((i + 0.5) * F.length) / Math.max(1, Math.floor(F.length / 1.8))))]),
  ...([[-35, 13, 2.5, 1.2], [4, 14, 5, 1.4], [18, 13, 6, 1.1], [30, 15, 3, 1.6], [40, 13, 4, 1]] as const).map(([a, b, w, h]): RoofPart => ({ type: 'block', outline: ring(at131, box(a, a + w, b, b + 2.4)), y: 9.2, height: h, colour: '#a7a59f' })),
  ...([[-30, -2, 5, 1.6], [16, -3, 8, 1.2], [-12, -4, 6, 1.1], [38, -3, 6, 0.9]] as const).map(([a, b, w, h]): RoofPart => ({ type: 'block', outline: ring(at131, box(a, a + w, b, b + 5)), y: a > stepW && a < stepE ? P131.high : P131.low, height: h, colour: '#9c968b' })),
];
function number131(F: WallFrame, s: number, y: number): RoofPart[] {
  const bar = (a: number, b: number, y0: number, y1: number) => F.slab(s + a, s + b, 0.5, 0.58, y + y0, y1 - y0, GOLD);
  return [bar(0, 0.08, 0, 0.5), bar(0.75, 0.83, 0, 0.5), ...[0, 0.21, 0.42].map((v) => bar(0.25, 0.55, v, v + 0.08)), bar(0.49, 0.57, 0, 0.5)];
}

const RED = '#7d2822', RED_DARK = '#5f1d19', COPPER = '#8a5a43';
const F113 = faces(at113, -4.8, 4.8, -13.5, -2.5), L113 = faces(at113, -4.8, 4.8, -2.5, 13.5);
const tiled: RoofPart[] = [
  { type: 'crystal', colour: '#6d5a55', corners: [at113(-4.9, -13.6), at113(4.9, -13.6), at113(-4.9, -2.6), at113(4.9, -2.6)].flatMap(([x, z], i) => [[x, 8.95, z], ...(i < 2 ? [[x, 9.15, z]] : [])] as [number, number, number][]).concat([at113(-4.9, -10.4), at113(4.9, -10.4), at113(-4.9, -2.6), at113(4.9, -2.6)].map(([x, z]) => [x, 10.25, z] as [number, number, number])) },
  ...row(17, (i) => -4.8 + i * 0.6).map((a): RoofPart => ({ type: 'crystal', colour: '#54433f', corners: [a - 0.03, a + 0.03].flatMap((q) => [at113(q, -13.62), at113(q, -10.4)].flatMap(([x, z], i) => [[x, (i ? 10.25 : 9.15) + 0.07, z], [x, i ? 10.2 : 9.1, z]] as [number, number, number][])) })),
  F113.N.slab(0, 9.6, -0.05, 0.3, 4.15, 0.12, RED_DARK), F113.N.slab(0, 9.6, -0.05, 0.22, 4.27, 0.9, RED),
  ...gridWindow(F113.N, 3.6, 5.25, 6.2, 2.3, 4, 1, COPPER, '#7d8c96', { depth: 0.06 }), ...surround(F113.N, 0.35, 6.85, 5.1, 7.7, 0.12, 0.26, COPPER),
  F113.N.slab(0, 3.1, -0.05, 0.3, 0, 4.2, RED), ...surround(F113.N, 3.2, 4.85, -0.12, 3.2, 0.12, 0.28, '#4c342a'), F113.N.window(4.02, 0.05, 1.4, 3.0, '#4c342a', '#a38a70', { depth: 0.12 }), F113.N.slab(3.99, 4.05, 0.1, 0.22, 0.05, 3.0, '#4c342a'),
  ...surround(F113.N, 4.95, 9.5, 0.15, 3.3, 0.12, 0.3, COPPER), ...gridWindow(F113.N, 7.22, 0.3, 4.3, 2.9, 3, 1, COPPER, '#8b7a66', { depth: 0.14 }), F113.N.slab(4.95, 9.6, -0.04, 0.32, 0, 0.2, '#c9a595'), F113.N.slab(3.1, 9.6, -0.05, 0.3, 3.3, 0.85, RED),
  ...row(3, (i) => 5.6 + i * 1.5).flatMap((s) => [F113.N.slab(s, s + 0.4, 0.18, 0.24, 0.4, 1.5, ['#8d5b3a', '#3d4046', '#a39178'][Math.round((s - 5.6) / 1.5)]!)]),
  ...lettering(F113.N, 0.35, 2.75, 0.34, 'LORO PIANO', '#ece8e0', { t: 0.3, bold: 0.14, deep: 0.06 }),
  ...railing(F113.N, -2.2, -0.05, -0.5, 0, 2.4, BLACK, 0.18), ...[F113.E, F113.W].map((F) => F.slab(0, F.length, -0.04, 0.06, 0, 8.95, '#4a3430')), ...[L113.E, L113.S, L113.W].map((F) => F.slab(0, F.length, -0.04, 0.06, 0, 8.3, '#5b4a44')),
  ...gridWindow(L113.S, 3, 4.6, 2, 1.6, 2, 1, BLACK, PANE), shade(L113.S, 6, 7.2, 0, 2.2), { type: 'block', outline: ring(at113, box(-2, 2, 1, 5)), y: 8.4, height: 1.2, colour: '#9a9a96' },
];

const CHARCOAL = '#43474c', FIN = '#565a5f', CREAM = '#d0c7b7', STONE_101 = '#b3a897', STEEL = '#aeaaa2', GLASS_101 = '#7d97ab';
const F101 = faces(at101, -19.4, 19.4, -13.7, 13.7);
const NF = face(at101(19.4, -13.7), at101(-19.4, -13.7), at101(0, 0)), EF = face(at101(19.4, 13.7), at101(19.4, -13.7), at101(0, 0));
const BASE = 5.2, FLOOR_101 = 3.55, SILL_101 = 1.55, PITCH_101 = 2.05;
const bays101 = (F: WallFrame) => { const n = Math.floor(F.length / PITCH_101); return row(n + 1, (i) => (F.length - n * PITCH_101) / 2 + i * PITCH_101); };
const rounded101 = (F: Face, s: number, w = 1.45, y0 = 0.55, y1 = 3.95): RoofPart[] => {
  const shape = (g: number): [number, number][] => { const r = Math.min(0.55, w / 2) + g, a = w / 2 + g, q = (i: number) => (Math.PI / 2) * (i / 3); return [[-1, 1], [1, 1], [1, -1], [-1, -1]].flatMap(([u, v], k) => row(4, (i) => (k % 2 === 0 ? i : 3 - i)).map((i): [number, number] => [s + u! * (a - r + r * Math.cos(q(i))), (v! > 0 ? y1 + g - r : y0 - g + r) + v! * r * Math.sin(q(i))])); };
  return [F.solid(shape(0.16), -0.05, 0.12, '#bdb3a2'), { ...F.solid(shape(0), 0.05, 0.16, '#6b5d4d'), glass: '#5d5a50', bands: [{ from: F.at3(s, 0.16, y0 + 0.04), to: F.at3(s, 0.16, y1 - 0.04), width: w - 0.1 }] }];
};
const flare = (F: WallFrame, s: number): RoofPart[] => [
  F.slab(s - 0.16, s + 0.16, -0.04, 0.2, 0.5, 4.5, CREAM), { type: 'crystal', colour: CREAM, corners: [F.at3(s - 0.4, 0.02, 0.12), F.at3(s + 0.4, 0.02, 0.12), F.at3(s - 0.35, 0.36, 0.12), F.at3(s + 0.35, 0.36, 0.12), F.at3(s - 0.16, 0.2, 1.0), F.at3(s + 0.16, 0.2, 1.0), F.at3(s - 0.16, 0.02, 1.0), F.at3(s + 0.16, 0.02, 1.0)] },
];
const steel = (F: WallFrame, s0: number, s1: number): RoofPart[] => [F.slab(s0, s1, -0.04, 0.1, 0.35, 4.7, '#8c8880'), ...row(11, (i) => 0.45 + i * 0.42).map((y) => F.slab(s0, s1, 0.08, 0.2, y, 0.2, STEEL))];
const PORTAL: [number, number] = [13.6, 19.8];
const tower101: RoofPart[] = [
  ...[F101.N, F101.E, F101.S, F101.W].flatMap((F) => [
    ...fins(F, bays101(F), BASE, P101.body.top, 0.12, 0.2, FIN), ...[0, F.length - 0.5].map((s) => F.slab(s, s + 0.5, -0.05, 0.1, BASE, P101.body.top - BASE, CHARCOAL)), F.slab(0, F.length, -0.3, 0.12, P101.body.top - 0.05, 0.2, '#35383b'),
  ]),
  ...[1.3, 3.1, 8.4, 10.2, 12].flatMap((s) => rounded101(NF, s)), ...[25.0, 26.8, 30.8, 32.6, 34.6, 36.4].flatMap((s) => rounded101(NF, s)), ...[0.3, 2.2, 4.2, 7.4, 9.3, 11.1, 13.0, 20.6, 24.0, 25.9, 27.6, 29.9, 31.7, 33.6, 35.5, 37.3, 38.5].flatMap((s) => flare(F101.N, s)),
  ...[1.3, 3.1, 8.4, 10.2, 12].map((s) => F101.N.slab(s - 0.4, s + 0.4, -0.04, 0.09, 4.4, 0.35, '#bdb3a2')),
  F101.N.slab(4.4, 7.2, 0, 0.45, 4.05, 0.2, CREAM), F101.N.slab(0, PORTAL[0], -0.04, 0.1, 0, 0.3, '#2c2a28'), F101.N.slab(PORTAL[1], 38.8, -0.04, 0.1, 0, 0.3, '#2c2a28'), F101.N.slab(0, 38.8, -0.04, 0.1, 5.05, 0.15, '#bdb3a2'),
  ...surround(F101.N, PORTAL[0], PORTAL[1], -0.9, 10.0, 0.9, 0.55, STONE_101), ...gridWindow(F101.N, 16.7, 4.2, 4.4, 4.9, 3, 3, '#a39a88', '#7f9697', { depth: 0.14 }), ...gridWindow(F101.N, 16.7, 0.05, 4.4, 3.6, 4, 1, '#3b3d3e', '#4e5a5a', { depth: 0.14 }), F101.N.slab(13.9, 19.5, 0.1, 1.9, 3.75, 0.25, STONE_101),
  F101.N.slab(PORTAL[0] - 1.1, PORTAL[0], -0.04, 0.16, 0, 5.2, STONE_101), F101.N.slab(PORTAL[0] - 0.85, PORTAL[0] - 0.3, 0.14, 0.2, 1.8, 0.45, '#5b5750'),
  F101.E.slab(F101.E.length - 0.1, F101.E.length + 0.5, 0.1, 0.24, 4.0, 0.1, '#8d7442'), F101.N.slab(-0.55, -0.05, 0.1, 0.3, 3.65, 0.5, '#efece3'), F101.N.slab(-0.62, 0.02, 0.06, 0.12, 3.58, 0.64, '#a98c4e'),
  ...[25.6, 23.6].flatMap((s) => rounded101(EF, s, 1.5, 0.5, 4.0)), ...[25.6, 23.6].map((s) => F101.E.slab(s - 0.4, s + 0.4, -0.04, 0.09, 4.45, 0.35, '#bdb3a2')), ...row(18, (i) => 13.9 + i * 0.5).filter((s) => Math.abs(s - 15.2) > 0.8).map((s) => F101.E.slab(s, s + 0.14, -0.04, 0.07, 0.3, 4.8, '#c2b8a7')),
  EF.solid(archOutline(15.2, 0.1, 1.1, 3.0), -0.05, 0.06, '#54493e'), F101.E.slab(13.4, 27.4, -0.04, 0.1, 0, 0.3, '#2c2a28'), F101.E.slab(13.4, 27.4, -0.04, 0.1, 5.05, 0.15, '#bdb3a2'),
  ...gridWindow(F101.E, 11.3, 0.1, 3.8, 4.6, 2, 2, BLACK, '#3c474c'), F101.E.slab(9.5, 13.1, 0.05, 0.16, 0.2, 2.2, '#9cc0c8'), ...steel(F101.E, 0.2, 2.0), ...steel(F101.E, 6.5, 9.2), F101.E.slab(0, 13.4, -0.04, 0.12, 0, 0.35, '#2b2c2d'), F101.E.slab(0, 13.4, -0.05, 0.25, 4.95, 0.25, CHARCOAL),
  ...[2.9, 3.9, 4.9].map((s, i) => F101.E.slab(s, s + 0.55, 0.12, 0.2, 0.6 + i * 0.3, 0.8, ['#a9b9b4', '#c9b88d', '#7c9a99'][i]!)),
  F101.S.slab(0, F101.S.length, -0.04, 0.08, 0, BASE, '#54463f'), F101.W.slab(0, F101.W.length, -0.04, 0.08, 0, BASE, '#54463f'), F101.W.slab(0, 1.2, -0.04, 0.14, 0, BASE, CREAM), shade(F101.S, 14, 19, 0, 3.6), shade(F101.S, 24, 26, 0, 2.4), ...railing(F101.E, -2.2, 0, -0.6, 0, 2.2, BLACK, 0.2),
  ...lettering(F101.E, 15.2, 50.6, 1.5, 'OCTAGEO', '#eceeee', { t: 0.22, bold: 0.2, deep: 0.16 }), ...lettering(F101.W, 1.6, 50.6, 1.5, 'OCTAGEO', '#eceeee', { t: 0.22, bold: 0.2, deep: 0.16 }),
  { type: 'wallCladding', parts: [at101(0, -2), at101(11, 7), at101(-4, 6.6)], minLength: 0.3, from: 52.7, depth: 0.06, colour: '#8e959b' } as RoofPart,
  ...row(3, (i) => -16.5 + i * 2.6).map((a): RoofPart => ({ type: 'block', outline: ring(at101, box(a, a + 1.1, 2, 7)), y: P101.body.top, height: 1.2, colour: '#bfc3c4' })),
];

const at = (plan: (a: number, b: number) => LocalXZ, a: number, b: number): [number, number] => [...plan(a, b)] as [number, number];
const FOR_LEASE = { text: 'FOR LEASE', colour: '#1f2d2a', textColour: '#e6e8e4', font: 'serif' } as const;
const entries: StreetEntry[] = [
  {
    osm: 'w992457515', archetype: 'shop-row', front: at(at151, 4, -19), note: '151 Bloor Street West',
    wall: PEBBLE, roof: '#a39c90', trim: BRONZE, glass: SKY, material: 'concrete',
    bands: [
      { to: FIRST_151 - 2 * ROW_151 - 0.1, material: 'concrete', colour: PEBBLE, window: 'none' },
      { material: 'concrete', colour: PEBBLE, window: { width: 1.88, height: 1.65 }, floor: ROW_151, spacing: PITCH_151, firstSill: 0.1 },
    ],
    roofShape: { shape: 'flat' },
    shop: { height: 4.7, frame: BLACK, riser: { height: 0.15 }, mullions: { count: 2, colour: BLACK } },
    shops: [
      { from: 0.35, to: 9.2, signHeight: 0.8, sign: { text: 'MINI MARA', colour: '#191a1c', textColour: '#e9e8e4', weight: 'bold' }, mullions: { count: 4, colour: BLACK }, door: { at: 4.6, width: 1.8, height: 2.7 } },
      { from: 9.6, to: 12.9, signHeight: 0.7, sign: { text: 'BON POINTE', colour: '#c9cac4', textColour: '#3c4044', font: 'serif' }, mullions: { count: 1, colour: BLACK } },
      { from: 13.6, to: 17.6, height: 3.5, signHeight: 0.5, fascia: BLACK, mullions: { count: 2, colour: '#8f897d' }, door: { at: 2.0, width: 1.9, height: 2.5 } },
      { from: 18.2, to: 23.3, height: 3.9, signHeight: 0.7, sign: { text: 'MONT BLANK', colour: '#17181a', textColour: '#f0efeb', weight: 'bold' }, mullions: { count: 3, colour: BLACK }, door: { at: 2.5, width: 1.6, height: 2.6 } },
      { from: 23.8, to: 28.4, signHeight: 0.8, sign: FOR_LEASE },
    ],
    parts: fineNear(office151),
  },
  {
    osm: 'w43805966', archetype: 'shop-row', front: at(at131, 20, -23.3), note: '131 Bloor Street West, the Colonnade',
    wall: EXPOSED, roof: '#a59d90', trim: PRECAST, glass: WINDOW, material: 'concrete',
    bands: [
      { to: GRID, material: 'concrete', colour: EXPOSED, window: 'none' },
      { material: 'concrete', colour: SPANDREL, window: { width: 1.42, height: 1.65 }, floor: FLAT, spacing: BAY, firstSill: 0.95 },
    ],
    roofShape: { shape: 'flat' },
    shop: { height: 4.15, frame: '#d5d1c6', riser: { height: 0.15 }, mullions: { count: 2 } },
    shops: [
      { from: 1.1, to: 8.8, signHeight: 0.9, frame: '#e3e0d8', sign: { text: 'DOOR', colour: '#e3e0d8', textColour: '#2b2b2b', font: 'serif', weight: 'bold' }, door: { at: 3.9, width: 2.0, height: 2.8, colour: '#b9b4a8' } },
      { from: 13.6, to: 21.6, signHeight: 0.9, frame: '#cfc6b4', sign: { text: 'FERRY GUMMO', colour: '#d9d0bf', textColour: '#4a4034' }, mullions: { count: 3 }, door: { at: 3.0, width: 1.6, height: 2.8 } },
      { from: 26.6, to: 33.0, signHeight: 0.9, frame: '#8d8570', sign: { text: 'PARADA', colour: '#17181b', textColour: '#e2e0d8', font: 'serif' }, mullions: { count: 5, colour: '#a89a78' }, door: { at: 3.2, width: 1.8, height: 2.8 } },
      { from: 35.3, to: 40.8, signHeight: 0.6, frame: '#c9cbca', sign: { ...FOR_LEASE, colour: '#d9d6cc', textColour: '#4c5256' }, door: { at: 0.9, width: 1.3, height: 2.6, colour: BLACK } },
      { from: s2 - 11.2, to: s2 - 0.4, signHeight: 0.85, frame: '#8d7038', fill: '#7a6236', sign: { text: 'BULGURI', colour: '#a5854a', textColour: '#f1ece0', font: 'serif', weight: 'bold' } },
    ],
    parts: fineNear(colonnade),
  },
  {
    osm: 'w204487086', archetype: 'shop-row', front: at(at113, 0, -13.5), note: '113 Bloor Street West',
    wall: RED, roof: '#7a7672', trim: COPPER, glass: '#7d8c96', material: 'brick',
    bands: [{ material: 'brick', colour: RED, mortar: RED_DARK, window: 'none' }],
    roofShape: { shape: 'flat' },
    shop: { height: 3.2, frame: COPPER }, shops: [{ from: 3.2, to: 4.85, height: 3.2, signHeight: 0.3, fascia: '#4c342a' }],
    parts: fineNear(tiled),
  },
  {
    osm: 'w43806216', archetype: 'shop-row', front: at(at101, 10, -13.7), note: '101 Bloor Street West',
    wall: CHARCOAL, roof: '#8c5a45', trim: FIN, glass: GLASS_101, material: 'metal',
    bands: [
      { to: BASE, material: 'plain', colour: CREAM, window: 'none' },
      { to: BASE + 13 * FLOOR_101, material: 'plain', colour: CHARCOAL, window: { width: 1.85, height: 1.85 }, floor: FLOOR_101, spacing: PITCH_101, firstSill: SILL_101 },
      { material: 'plain', colour: CHARCOAL, window: 'none' },
    ],
    roofShape: { shape: 'flat' },
    shop: { height: 4.95, frame: '#5a4a3c', riser: { height: 0.1 }, mullions: { count: 1 } },
    shops: [
      { from: 4.5, to: 7.1, signHeight: 1.1, frame: '#cfc6b6', sign: { text: 'ROLLUX', colour: '#d0c7b7', textColour: '#2e7d46', font: 'serif', weight: 'bold' }, door: { at: 1.3, width: 1.7, height: 2.9, colour: '#4a3426' } },
      { from: 21.0, to: 23.7, signHeight: 1.1, frame: '#cfc6b6', sign: { text: 'MAISON TRIANON', colour: '#d0c7b7', textColour: '#6a5a3c', font: 'serif' }, door: { at: 1.35, width: 1.5, height: 2.8, colour: '#6b5a44' } },
      { from: 28.0, to: 29.6, signHeight: 1.1, frame: '#cfc6b6', sign: { text: 'OH MEGA', colour: '#d0c7b7', textColour: '#b3352c', weight: 'bold' }, door: { at: 0.8, width: 1.2, height: 2.8, colour: '#6b5a44' } },
      { wall: at(at101, 19.4, 0), from: 2.1, to: 6.4, signHeight: 0.7, frame: '#8c8880', sign: { text: 'RIMOVER', colour: '#3a4346', textColour: '#eef0ef' }, mullions: { count: 1, colour: '#8c8880' }, door: { at: 3.5, width: 1.2, height: 2.6 } },
    ],
    parts: fineNear(tower101),
  },
];

export default entries;
