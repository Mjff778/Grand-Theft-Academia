import type { LocalXZ, RoofPart } from '../appearance/profile.ts';
import type { StreetEntry } from '../appearance/street-profile.ts';
import { atHotel, atTwo, atTwoTower, faces, HOTEL as H, side, TWO } from '../profiles/kit/bloor-block-plan.ts';
import { barrelCanopy, bayColumn, fineNear, gridWindow, railing, shade, surround } from '../profiles/kit/facade-pieces.ts';
import { lettering } from '../profiles/kit/lettering.ts';
import { nearOnly } from '../profiles/kit/near-only.ts';
import { archOutline, face, type Face, ringStones, squareWindow } from '../profiles/kit/stonework.ts';
import { box, type Point, ring } from '../profiles/kit/sultan-block-plan.ts';
import type { WallFrame } from '../profiles/kit/wall-frame.ts';

const row = <T>(n: number, f: (i: number) => T): T[] => Array.from({ length: n }, (_, i) => f(i));
const PANE = '#46525a', IRON = '#232629';

const BRICK = '#7c5143', MORTAR = '#a8968a', STONE = '#c3baa9', SASH = '#e6e1d4', TAN = '#b07450', PALE = '#cfc3b0', STRIP = '#b7aa96', BURGUNDY = '#7a1f33', GILT = '#8a7442', GREEN = '#1f4a38';
const HE = face(atHotel(H.east, H.south), atHotel(H.east, H.north), atHotel(0, 0)), HS = face(atHotel(H.west, H.south), atHotel(H.east, H.south), atHotel(0, 0));
const HN = side(atHotel, H.east, H.north, H.west, H.north), HW = side(atHotel, H.west, H.north, H.west, H.south), WING_W = side(atHotel, -28.2, 3.8, -28.2, 16.8, [-26, 10]), WING_S = side(atHotel, -28.2, 16.8, -24.6, 16.8, [-26, 10]);
const hood = (F: WallFrame, s: number, w: number, y0: number, y1: number): RoofPart[] => [
  F.slab(s - w / 2 - 0.3, s + w / 2 + 0.3, -0.04, 0.16, y1 + 0.1, 0.15, STONE), ...[-1, 1].map((d) => F.slab(s + d * (w / 2 + 0.22) - 0.08, s + d * (w / 2 + 0.22) + 0.08, -0.04, 0.16, y1 - 0.22, 0.32, STONE)), F.slab(s - w / 2 - 0.15, s + w / 2 + 0.15, -0.04, 0.13, y0 - 0.16, 0.16, STONE),
];
const sash = (F: Face, s: number, y0: number, y1: number, pair: boolean, hooded = true): RoofPart[] => {
  const w = pair ? 2.1 : 0.98;
  return [squareWindow(F, s, y0, w, y1 - y0, pair ? 4 : 2, 2, SASH, PANE, { out: 0.06, bar: 0.1 }), ...(pair ? [F.slab(s - 0.08, s + 0.08, 0, 0.12, y0, y1 - y0, STONE)] : []), ...(hooded ? hood(F, s, w, y0, y1) : [F.slab(s - w / 2 - 0.15, s + w / 2 + 0.15, -0.04, 0.13, y0 - 0.16, 0.16, STONE)])];
};
const hall = (F: Face, s: number, lights: number): RoofPart[] => {
  const w = lights * 0.95 + 0.15;
  return [squareWindow(F, s, 0.95, w, 1.95, lights, 1, STONE, '#4a4a46', { out: 0.07, bar: 0.18 }), squareWindow(F, s, 2.9, w, 0.95, lights, 1, STONE, '#4a4a46', { out: 0.07, bar: 0.18 }), ...hood(F, s, w, 0.95, 3.85)];
};
const tudorDoor = (F: Face, s: number, w: number): RoofPart[] => [
  ...surround(F, s - w / 2 - 0.28, s + w / 2 + 0.28, -0.28, 3.25, 0.28, 0.14, STONE), F.solid([[s - w / 2, 0], [s + w / 2, 0], [s + w / 2, 2.35], [s, 2.95], [s - w / 2, 2.35]], -0.04, 0.06, '#5a3626'), squareWindow(F, s, 1.2, w - 0.4, 0.95, 3, 2, '#5a3626', PANE, { out: 0.1 }),
];
const dome = (F: WallFrame, s: number, w: number, y: number, colour: string): RoofPart => ({ type: 'crystal', colour, corners: row(7, (i) => (Math.PI * i) / 6).flatMap((q) => [F.at3(s - (w / 2) * Math.cos(q), 0.02 + 1.05 * Math.sin(q), y), F.at3(s - (w / 2) * Math.cos(q), 0.02 + 1.05 * Math.sin(q), y + 0.35)]).concat(row(5, (i) => (Math.PI * (i + 1)) / 6).map((q) => F.at3(s - (w / 2) * 0.75 * Math.cos(q), 0.02 + 0.6 * Math.sin(q), y + 1.05)), [F.at3(s - 0.3, 0.02, y + 1.4), F.at3(s + 0.3, 0.02, y + 1.4)]) });
const pier = (F: WallFrame, s: number): RoofPart[] => [
  F.slab(s - 0.5, s + 0.5, -0.04, 0.4, 0, 9.9, STONE), F.slab(s - 0.4, s + 0.4, -0.04, 0.3, 9.9, 5.0, STONE), F.slab(s - 0.55, s + 0.55, -0.3, 0.45, 14.9, 0.2, STONE),
  { type: 'crystal', colour: STONE, corners: [[-0.4, -0.2], [0.4, -0.2], [0.4, 0.4], [-0.4, 0.4]].map(([u, t]) => F.at3(s + u!, t!, 15.1)).concat([F.at3(s, 0.1, 16.5)]) },
];
const battlements = (F: WallFrame, skip: number[]): RoofPart[] => {
  const n = Math.round(F.length / 1.85), m = Math.round(F.length / 0.85);
  return [
    F.slab(0, F.length, -0.04, 0.12, 10.05, 0.28, STONE), F.slab(0, F.length, -0.04, 0.1, 1.55, 0.26, STONE), F.slab(0, F.length, -0.04, 0.07, 0, 0.5, '#6d473b'),
    F.slab(-0.1, F.length + 0.1, -0.3, 0.42, 13.35, 0.28, STONE), F.slab(0, F.length, -0.35, 0.06, 13.6, 0.95, BRICK), F.slab(-0.02, F.length + 0.02, -0.4, 0.1, 14.5, 0.1, STONE),
    ...nearOnly(row(m, (i) => ((i + 0.5) * F.length) / m).map((s) => F.slab(s - 0.13, s + 0.13, -0.04, 0.36, 13.0, 0.36, STONE))),
    ...nearOnly(row(n, (i) => ((i + 0.5) * F.length) / n).filter((s) => skip.every((q) => Math.abs(s - q) > 0.8)).flatMap((s) => [F.slab(s - 0.5, s + 0.5, -0.35, 0.06, 14.6, 0.5, BRICK), F.slab(s - 0.55, s + 0.55, -0.4, 0.1, 15.1, 0.1, STONE)])),
  ];
};
const FLOORS: [number, number][] = [[5.0, 6.8], [7.8, 9.5], [10.9, 12.5]];
const EAST_UP: [number, boolean][] = [[2.6, true], [6.2, false], [8.5, false], [12.6, true], [18.6, true], [22.9, true], [25.9, true], [28.9, false]];
const SOUTH_UP: [number, boolean][] = [[2.6, true], [5.8, false], [8.7, false], [10.7, false], [13.0, true], [15.9, true], [18.4, true], [20.3, false], [22.2, false], [24.5, true], [27.0, false], [29, false], [31.2, true], [35.9, true], [38.4, false], [40.4, false], [42.9, false], [46, true]];
const E_PIERS = [10.4, 20.7], S_PIERS = [14.5, 34];
const PORCH = 15.55;
const STOREY = 2.95, FIRST = 15.2;
const sills = (top: number) => row(Math.floor((top - 1.2 - FIRST) / STOREY), (i) => +(FIRST + i * STOREY).toFixed(2));
const bay = (F: WallFrame, s: number, w: number, top: number): RoofPart => bayColumn(F, s, w, 0.75, 14.2, top - 0.6, sills(top), 2.35, STRIP, '#48535a', { sides: true });
const TS = side(atHotel, -9.6, 10.6, 9, 10.6), TSE = side(atHotel, 9, 10.6, 9, 1.2), TSW = side(atHotel, -9.6, 2, -9.6, 10.6), CS = side(atHotel, -5.5, 8.5, 6, 8.5);
const WW = side(atHotel, -19.6, -12.6, -19.6, 0.4, [-16, -5]), EW = side(atHotel, 18.6, 0.8, 18.6, -11.8, [16, -5]), TN = side(atHotel, 11, -15, -13.2, -15);
const balconies = (points: readonly Point[], top: number): RoofPart[] => {
  const c: Point = [points.reduce((n, p) => n + p[0], 0) / points.length, points.reduce((n, p) => n + p[1], 0) / points.length];
  const grown = (d: number): Point[] => points.map(([a, b]) => { const l = Math.hypot(a - c[0], b - c[1]); return [a + ((a - c[0]) * d) / l, b + ((b - c[1]) * d) / l]; });
  return sills(top).flatMap((y) => [{ type: 'block' as const, outline: ring(atHotel, grown(0.95)), y: y - 0.55, height: 0.3, colour: PALE }, ...nearOnly([{ type: 'block' as const, outline: ring(atHotel, grown(0.85)), y: y - 0.25, height: 0.9, colour: '#8f8d86' }])]);
};
const pinnacle = (a: number, b: number, y: number, h = 2.2): RoofPart => ({ type: 'crystal', colour: PALE, corners: [[-0.45, -0.45], [0.45, -0.45], [0.45, 0.45], [-0.45, 0.45]].map(([u, v]): [number, number, number] => { const [x, z] = atHotel(a + u!, b + v!); return [x, y, z]; }).concat([(() => { const [x, z] = atHotel(a, b); return [x, y + h, z] as [number, number, number]; })()]) });
const hotel: RoofPart[] = [
  ...FLOORS.flatMap(([y0, y1], i) => EAST_UP.flatMap(([s, pair]) => sash(HE, s, y0, y1, pair, i < 2))), ...[14.9, 16.2].flatMap((s) => [...sash(HE, s, 7.8, 9.3, false), ...sash(HE, s, 10.9, 12.5, false, false)]),
  ...hall(HE, 2.6, 2), ...[6.2, 8.5].flatMap((s) => hall(HE, s, 1)), ...[12.6, 18.6].flatMap((s) => [...hall(HE, s, 2), dome(HE, s, 2.7, 3.9, BURGUNDY)]), ...hall(HE, 22.7, 1), ...hall(HE, 28.7, 1),
  ...E_PIERS.flatMap((s) => pier(HE, s)), ...battlements(HE, [...E_PIERS, PORCH]),
  HE.slab(PORCH - 1.5, PORCH + 1.5, -0.35, 0.1, 14.5, 0.9, BRICK), HE.slab(PORCH - 0.8, PORCH + 0.8, -0.35, 0.12, 15.3, 0.7, STONE), HE.slab(PORCH - 0.35, PORCH + 0.35, 0, 0.14, 7.0, 0.8, STONE),
  ...[-0.75, 0.75].flatMap((d): RoofPart[] => [{ ...HE.solid(archOutline(PORCH + d, 5.2, 0.8, 6.1), -0.05, 0.06, SASH), glass: PANE, bands: [{ from: HE.at3(PORCH + d, 0.06, 5.3), to: HE.at3(PORCH + d, 0.06, 6.5), width: 0.66 }] }, ...nearOnly(ringStones(HE, PORCH + d, 0.8, 6.1, STONE, { deep: 0.2, k: 5 }))]),
  HE.slab(PORCH - 2.2, PORCH - 1.0, 0, 1.6, 0, 4.4, STONE), HE.slab(PORCH + 1.0, PORCH + 2.2, 0, 1.6, 0, 4.4, STONE), HE.slab(PORCH - 1.0, PORCH + 1.0, 0, 1.6, 3.1, 1.3, STONE), HE.slab(PORCH - 2.3, PORCH + 2.3, 0, 1.72, 4.3, 0.16, STONE),
  ...[-1, 1].map((d): RoofPart => ({ type: 'crystal', colour: STONE, corners: [0.1, 1.58].flatMap((t) => [HE.at3(PORCH + d, t, 2.2), HE.at3(PORCH + d, t, 3.12), HE.at3(PORCH + d * 0.05, t, 3.12)]) })), ...[-1.9, -0.95, 0, 0.95, 1.9].map((d) => HE.slab(PORCH + d - 0.28, PORCH + d + 0.28, 1.3, 1.68, 4.46, 0.5, STONE)),
  HE.slab(PORCH - 1, PORCH + 1, 0, 0.06, 0, 3.1, '#2c211b'), HE.slab(PORCH - 0.75, PORCH + 0.75, 0.04, 0.1, 0, 2.4, '#4a2c1f'), ...[-1, 1].map((d) => HE.slab(PORCH + d * 1.6 - 0.13, PORCH + d * 1.6 + 0.13, 1.6, 1.9, 2.2, 0.6, IRON)),
  ...([[0, 0.12], [0.12, 0.24], [0.24, 0.36], [0.36, 0.48]] as const).map(([u0, u1], i): RoofPart => ({ type: 'crystal', colour: GILT, corners: [1.6, 1.65].flatMap((t) => [[u0, i % 2], [u1, 1 - (i % 2)]].flatMap(([u, low]) => [-0.025, 0.025].map((d) => HE.at3(PORCH - 1.5 + u! * 0.8 + d, t, 3.7 + (low ? 0 : 0.34))))) })),
  ...lettering(HE, PORCH - 1.03, 3.7, 0.34, 'INDSOR ARMS', GILT, { t: 1.6, bold: 0.14, deep: 0.05 }),
  ...gridWindow(HE, 25.6, 0.05, 1.6, 2.6, 2, 1, '#26352d', '#3c4340'), barrelCanopy(HE, 25.6, 2.9, 2.9, 3.0, 1.1, GREEN), ...[24.3, 26.9].map((s) => HE.slab(s - 0.05, s + 0.05, 2.6, 2.7, 0, 2.7, IRON)),
  ...([[12.2, '#3a4a7c', '#b8403c'], [17.2, '#b9332f', '#efeeea'], [19.5, '#6f1d30', '#b59245']] as const).flatMap(([s, a, b]): RoofPart[] => [{ type: 'crystal', colour: '#c9c9c4', corners: [-0.03, 0.03].flatMap((d) => [HE.at3(s + d, 0.02, 4.7), HE.at3(s + d, 0.02, 4.78), HE.at3(s + d, 1.7, 6.1), HE.at3(s + d, 1.7, 6.18)]) }, HE.slab(s - 0.03, s + 0.04, 0.7, 1.15, 4.6, 1.0, a), HE.slab(s - 0.03, s + 0.04, 1.15, 1.6, 4.7, 1.1, b)]),
  ...railing(HE, 0.2, 13, 2.2, 0, 1.0, IRON, 0.32), ...railing(HE, 18.2, 22.6, 2.2, 0, 1.0, IRON, 0.32), ...row(6, (i) => 1.4 + i * 2.2).map((s) => HE.slab(s - 0.6, s + 0.6, 2.1, 2.45, 0.6, 0.5, '#56703f')), ...[19.4, 21.4].map((s) => HE.slab(s - 0.6, s + 0.6, 2.1, 2.45, 0.6, 0.5, '#56703f')),
  ...FLOORS.flatMap(([y0, y1], i) => SOUTH_UP.flatMap(([s, pair]) => sash(HS, s, y0, y1, pair, i < 2))), ...[2.6, 12.6, 20.2, 22.6, 36].flatMap((s) => hall(HS, s, 2)), ...[16.2, 25, 29.4].flatMap((s) => hall(HS, s, 2)), ...[6, 9.2, 40.4, 45.6].flatMap((s) => hall(HS, s, 1)), ...[18.2, 31.8].flatMap((s) => tudorDoor(HS, s, 1.15)),
  ...S_PIERS.flatMap((s) => pier(HS, s)), ...battlements(HS, S_PIERS), HS.slab(11.5, 30, 1.9, 2.3, 0, 1.5, '#33523a'), ...railing(HS, 11.5, 30, 2.4, 0, 1.0, IRON, 0.5), ...HS.steps(31.8, 1.8, 0.5, 3, 1.1, '#a59d90'),
  ...[F2(HN), F2(HW)].flat(), WING_S.slab(0.9, 2.5, 0, 0.1, 4.6, 2.6, '#2d2b29'), ...row(8, (i) => 4.7 + i * 0.31).map((y) => WING_S.slab(0.9, 2.5, 0.08, 0.16, y, 0.08, '#4a4542')), WING_S.slab(1.6, 2.8, 0, 0.1, 0, 2.6, '#7d766d'), ...[WING_W, WING_S].map((F) => F.slab(-0.05, F.length + 0.05, -0.3, 0.1, 8.1, 0.2, STONE)),
  ...[3.3, 15.3].map((s) => bay(TS, s, 3.1, H.shoulder.top)), ...sills(H.shoulder.top).map((y) => TS.window(9.3, y, 5.2, 2.35, '#4a4641', '#48535a', { depth: 0.1, bar: 0.1 })), ...row(3, (i) => 8 + i * 1.3).map((s) => TS.slab(s - 0.04, s + 0.04, 0.08, 0.2, FIRST, 42, STRIP)),
  bay(TSE, 4.2, 3.4, H.shoulder.top), bay(TSW, 4.2, 3.4, H.shoulder.top), ...[3.4, 9.4].flatMap((s) => [bay(WW, s, 3.2, H.westWing.top), bay(EW, s, 3.2, H.eastWing.top)]),
  ...balconies(H.westShaft.points, H.westShaft.top), ...balconies(H.eastShaft.points, H.eastShaft.top),
  ...[[TS, H.shoulder.top], [TSE, H.shoulder.top], [TSW, H.shoulder.top], [WW, H.westWing.top], [EW, H.eastWing.top], [TN, H.northBack.top], [CS, H.core.top]].map(([f, y]) => (f as WallFrame).slab(-0.1, (f as WallFrame).length + 0.1, -0.35, 0.25, (y as number) - 0.15, 0.5, PALE)),
  ...([[-9.3, 10.3, H.shoulder.top], [8.7, 10.3, H.shoulder.top], [-19.3, -12.3, H.westWing.top], [-19.3, 0.1, H.westWing.top], [18.3, 0.5, H.eastWing.top], [18.3, -11.5, H.eastWing.top], [-5.2, 8.2, H.core.top], [5.7, 8.2, H.core.top], [-20.2, 1, H.westShaft.top], [19.2, 1.2, H.eastShaft.top]] as const).map(([a, b, y]) => pinnacle(a, b, y + 0.3)),
  { type: 'block', outline: ring(atHotel, box(-4, 4, -9, 1)), y: H.core.top, height: 1.6, colour: '#9a8f84' },
  ...([[-21, 12, 8, 2.4], [-23, 5, 2, 5], [13.8, 2.4, 4.6, 6], [12, 12.5, 9, 2.2], [-6, 12.6, 10, 1.2]] as const).map(([a, b, w, d]): RoofPart => ({ type: 'block', outline: ring(atHotel, box(a, a + w, b, b + d)), y: a === 13.8 ? H.terrace.top : H.roof, height: 0.7, colour: '#5c7148' })),
];
function F2(F: WallFrame): RoofPart[] {
  return row(Math.floor(F.length / 4.6), (i) => 2.4 + i * 4.6).flatMap((s) => [5.2, 8.1, 11].map((y) => F.window(s, y, 1.1, 1.6, SASH, PANE, { depth: 0.06 }))).concat([F.slab(-0.05, F.length + 0.05, -0.35, 0.08, 14.15, 0.35, STONE)]);
}

const ASHLAR = '#aba8a1', JOINT = '#85827c', BRONZED = '#54483d', SMOKE = '#50585a', CONCRETE = '#c2c0b9', RAIL = '#93a3a7', COPPERED = '#6a4233', DARK = '#3a4044';
const T = TWO.tower, TW = faces(atTwoTower, T.west, T.east, T.north, T.south);
const BE = side(atTwo, 14, -2, 14, -29), BN = side(atTwo, 14, -29, -12.8, -29), BW = side(atTwo, -12.8, -29, -12.8, -1.2);
const PE = side(atTwo, 18.4, 28, 18.4, -2, [16, 10]), PS = side(atTwo, -9.2, 28, 18.4, 28, [10, 20]), PN = side(atTwo, 18.4, -2, 14, -2, [16, 5]);
const LEVEL = (i: number) => 4.4 + i * 3.3;
const balcony = (F: WallFrame, s0: number, s1: number, out: number, y: number, slab = CONCRETE): RoofPart[] => [F.slab(s0, s1, -0.04, out, y - 0.3, 0.32, slab), ...nearOnly([F.slab(s0 + 0.05, s1 - 0.05, out - 0.1, out - 0.03, y + 0.05, 0.95, RAIL)])];
const podium: RoofPart[] = [
  ...gridWindow(BE, 10.3, 0.25, 19.6, 3.6, 12, 1, BRONZED, SMOKE, { depth: 0.1 }), ...[4.6, 9.8, 16.2].map((s) => BE.slab(s - 0.9, s + 0.9, 0.08, 0.2, 0.1, 2.6, '#6f665a')), ...[4.6, 9.8, 16.2].map((s) => BE.window(s, 0.2, 1.6, 2.3, '#6f665a', SMOKE, { depth: 0.26 })),
  ...row(9, LEVEL).flatMap((y, i) => [
    ...(i < 2 ? [BE.window(9.6, y + 0.15, 18.6, 2.6, '#2f3436', '#49555b', { depth: 0.08 })] : []),
    ...(i < 2 ? [BE.slab(0, 27, -0.04, 1.75, y - 0.55, 1.15, ASHLAR), ...nearOnly([BE.slab(0.1, 26.9, 1.6, 1.68, y + 0.6, 0.5, RAIL)])] : balcony(BE, 0.3, 19.2, 1.75, y)),
    ...(i >= 2 ? balcony(BE, 24.9, 27, 1.75, y) : []),
  ]),
  ...[6.4, 12.9, 19].map((s) => BE.slab(s - 0.08, s + 0.08, 0, 1.5, 4.5, 29.4, '#5c6265')), BE.slab(-0.2, 0.35, 0, 1.9, 4.4, 29.8, CONCRETE), BE.slab(-0.2, 27.4, -0.5, 1.95, 33.95, 0.5, CONCRETE), BE.slab(0, 27, -0.04, 0.1, 3.9, 0.5, BRONZED),
  ...row(9, LEVEL).map((y) => BE.window(22, y + 0.1, 5.6, 3.0, '#8e979a', '#4b5960', { depth: 0.5 })), ...row(5, (i) => 19.3 + i * 1.36).map((s) => BE.slab(s - 0.05, s + 0.05, 0.4, 0.66, 11, 22.9, '#a3abad')),
  ...row(7, (i) => LEVEL(i + 2)).flatMap((y) => [...balcony(BN, 0.1, 6, 1.2, y), ...balcony(BN, 18, 26.7, 1.2, y), ...balcony(BW, 8, 19, 1.1, y)]), ...[0, 6.6, 27.4].map((s) => BW.slab(s, s + 0.4, 0, 0.4, 0, 34.3, CONCRETE)), BN.slab(-0.2, 27, -0.4, 1.3, 33.95, 0.5, CONCRETE), BW.slab(-0.2, 28, -0.4, 0.5, 33.95, 0.5, CONCRETE),
  ...[3.55, 8.75, 13.95].flatMap((s) => [...gridWindow(PE, s, 5.3, 3.7, 5.1, 3, 1, BRONZED, SMOKE), PE.slab(s - 1.85, s + 1.85, 0, 0.17, 7.5, 0.7, BRONZED)]),
  PE.slab(18.8, 30, -0.04, 0.3, 10.3, 0.9, ASHLAR), ...gridWindow(PE, 24.3, 0.2, 10.8, 10.0, 7, 3, BRONZED, SMOKE), PE.slab(18.9, 29.7, 0.05, 0.14, 6.6, 0.8, BRONZED),
  PE.slab(20.4, 20.9, 0, 1.9, 0, 3.95, COPPERED), PE.slab(20.4, 30.2, 0, 2.0, 3.75, 0.45, COPPERED), PE.slab(29.2, 29.6, 0, 1.4, 0, 3.75, COPPERED), ...gridWindow(PE, 23.6, 0.05, 5.0, 3.65, 4, 1, BRONZED, '#5a5a54', { depth: 0.5 }),
  PE.slab(22.0, 22.5, 0.6, 0.66, 2.9, 0.4, '#d5d2c9'), PE.slab(22.2, 22.5, 0.6, 0.67, 3.08, 0.06, BRONZED), ...lettering(PE, 22.8, 2.9, 0.34, 'ST THOMAS', '#d5d2c9', { t: 0.6, bold: 0.15, deep: 0.05 }),
  ...gridWindow(PN, 2.2, 0.2, 4.0, 10, 3, 3, BRONZED, SMOKE),
  ...[[1.7, 9.3], [10.4, 17.4]].flatMap(([a, b]) => [5.1, 8.1].flatMap((y) => [shade(PS, a!, b!, y, y + 2.4, '#4d5254', 0.05), PS.window((a! + b!) / 2, y + 0.1, (b! - a!) * 0.7, 1.9, '#2f3436', '#3f494e', { depth: 0.1 }), PS.slab(a!, b!, 0.1, 0.18, y, 0.85, RAIL)])),
  ...gridWindow(PS, 26, 0.25, 3.0, 3.9, 2, 1, BRONZED, '#6f7766'), ...gridWindow(PS, 22.1, 5.1, 6.6, 5.4, 5, 2, BRONZED, SMOKE), PS.slab(4.6, 27.8, -0.04, 0.9, 4.45, 0.25, '#5f5450'), PE.slab(-0.4, 16.9, -0.04, 0.9, 4.45, 0.25, '#5f5450'), PS.slab(16.6, 24.5, 1.4, 2.4, 0, 0.7, '#b9b8b2'), ...row(8, (i) => 17 + i * 0.95).map((s) => PS.slab(s, s + 0.45, 1.65, 2.1, 0.7, 0.55, '#4f7045')),
  ...[PS, PE].flatMap((F) => [F.slab(-0.1, F.length, -0.4, 0.26, 11.15, 0.18, JOINT), ...nearOnly([F.slab(0.3, F.length - 0.3, -0.6, -0.53, 11.3, 0.9, RAIL)])]),
  ...([[-9, -24, 7, 5, 2.2], [1, -20, 9, 4, 1.4], [-6, -12, 12, 6, 1.6]] as const).map(([a, b, w, d, h]): RoofPart => ({ type: 'block', outline: ring(atTwo, box(a, a + w, b, b + d)), y: TWO.block.top, height: h, colour: '#a7a8a4' })),
];
const FLAT = 2.9, TFIRST = 11.3, LEVELS = row(23, (i) => TFIRST + i * FLAT);
const tower2: RoofPart[] = [
  ...[0, TW.E.length - 1.6].map((s) => TW.E.slab(s, s + 1.6, -0.04, 0.55, 11, T.top - 11, CONCRETE)), ...row(8, (i) => 1.7 + i * 3.4).map((s) => TW.E.slab(s - 0.09, s + 0.09, -0.04, 0.3, 11.2, T.top - 11.2, '#c9c9c3')), ...LEVELS.map((y) => TW.E.slab(1.6, TW.E.length - 1.6, -0.04, 0.16, y - 0.1, 0.16, '#a9aca9')),
  ...LEVELS.flatMap((y) => [...balcony(TW.S, -1.5, 11.5, 1.6, y), ...balcony(TW.S, 16.6, 19.8, 1.0, y)]), ...[11.5, 16.2, 19.9].map((s) => TW.S.slab(s, s + 0.45, -0.04, 1.1, 11, T.top - 11, CONCRETE)), TW.S.slab(23.4, 30.5, -0.04, 0.55, 11, T.top - 11, CONCRETE),
  ...LEVELS.slice(0, 2).flatMap((y) => [TW.S.window(6, y + 0.1, 10, 2.4, '#2f3436', '#49555b', { depth: 0.1 }), TW.S.window(14, y + 0.1, 4, 2.5, '#2f3436', '#49555b', { depth: 0.3 }), TW.S.window(21.8, y + 0.1, 2.6, 2.5, '#2f3436', '#49555b', { depth: 0.2 })]),
  ...LEVELS.flatMap((y) => [...balcony(TW.W, 22.2, 28.6, 1.5, y), ...balcony(TW.W, 0.3, 10.6, 1.3, y)]), ...[10.8, 13.4, 21.8].map((s) => TW.W.slab(s, s + 0.5, -0.04, 1.2, 8.4, T.top - 8.4, CONCRETE)),
  TW.W.slab(8, 27.2, -0.04, 1.3, 5.2, 3.2, CONCRETE), shade(TW.W, 8, 27.2, 0, 5.2, '#4c4f50', 0.05), shade(TW.W, 12, 17, 0, 3.2, '#6e7172', 0.12), TW.W.slab(22.4, 24, 0.05, 0.15, 0, 2.5, '#97795a'),
  { type: 'colonnade', from: atTwoTower(T.west - 0.6, 11), to: atTwoTower(T.west - 0.6, 24.5), count: 3, radius: 0.5, height: 5.2, y: 0, beam: 0.05, colour: '#d0cfc9' } as RoofPart,
  TW.S.slab(0, 7.3, -0.04, 0.1, 0, 11, '#b5b3ac'), ...gridWindow(TW.S, 3.6, 4.6, 2.2, 6.2, 2, 3, '#2f3436', '#49555b'), TW.S.slab(2.6, 4.8, 0.08, 0.16, 0, 2.6, '#97795a'),
  ...LEVELS.slice(8).flatMap((y) => balcony(TW.N, 20, 30, 1.2, y)), ...[0, 9.5, 19.5].map((s) => TW.N.slab(s, s + 0.6, -0.04, 0.5, 34.4, T.top - 34.4, CONCRETE)),
  ...[TW.N, TW.E, TW.S, TW.W].map((F) => F.slab(-0.2, F.length + 0.2, -0.4, 0.6, T.top - 0.3, 0.6, CONCRETE)), { type: 'block', outline: ring(atTwoTower, box(-6, 5, 4, 14)), y: T.top, height: 2.2, colour: '#c4c5c1' },
];

const at = (plan: (a: number, b: number) => LocalXZ, a: number, b: number): [number, number] => [...plan(a, b)] as [number, number];
const entries: StreetEntry[] = [
  {
    osm: 'w43806214', archetype: 'low-rise', front: at(atHotel, 24, 2), note: '18 St. Thomas Street, the Windsor Arms',
    wall: BRICK, roof: '#a3988a', trim: STONE, glass: PANE, material: 'brick',
    bands: [{ to: 15, material: 'brick', colour: BRICK, mortar: MORTAR, window: 'none' }, { material: 'brick', colour: TAN, mortar: '#b98a6c', window: 'none' }],
    roofShape: { shape: 'flat' },
    doors: [{ at: 25.6, width: 1.6, height: 2.5, colour: '#26352d', recess: 0, glazed: true }],
    parts: fineNear(hotel),
  },
  {
    osm: 'w237887726', archetype: 'shop-row', front: at(atTwo, 18.4, 10), note: '2 St. Thomas Street, podium and north block',
    wall: ASHLAR, roof: '#989a97', trim: CONCRETE, glass: '#4b5960', material: 'plain',
    bands: [{ to: 11, material: 'stone', colour: ASHLAR, mortar: JOINT, window: 'none' }, { material: 'plain', colour: '#777d7f', window: { width: 1.5, height: 2.5 }, floor: 3.3, spacing: 1.75, firstSill: 0.35 }],
    roofShape: { shape: 'flat' },
    shop: { height: 4.4, frame: BRONZED, riser: { height: 0.2 }, mullions: { count: 3, colour: BRONZED } },
    shops: [
      { from: 0.2, to: 16.8, signHeight: 0.6, fascia: BRONZED, mullions: { count: 9, colour: BRONZED }, door: { at: 4.2, width: 1.7, height: 2.7 } },
      { wall: at(atTwo, 5, 28), from: 4.9, to: 15.6, signHeight: 0.8, sign: { text: 'HEARTHWELL PHARMACY', colour: '#2b2622', textColour: '#e0b23c', font: 'serif', weight: 'bold' }, mullions: { count: 5, colour: BRONZED }, door: { at: 8.0, width: 1.8, height: 2.8 } },
      { wall: at(atTwo, 5, 28), from: 15.8, to: 24.2, signHeight: 0.8, sign: { text: 'FAMILY DOCTORS', colour: '#2b2622', textColour: '#e0b23c', font: 'serif', weight: 'bold' }, mullions: { count: 4, colour: BRONZED }, fill: '#6f7766' },
    ],
    parts: fineNear(podium),
  },
  {
    osm: 'w992457521', archetype: 'low-rise', front: at(atTwoTower, 14, 10), note: '2 St. Thomas Street, tower',
    wall: '#878c8d', roof: '#b4b5b0', trim: CONCRETE, glass: '#5d6c74', material: 'plain',
    bands: [{ to: TFIRST, material: 'concrete', colour: '#b5b3ac', window: 'none' }, { material: 'plain', colour: '#878c8d', window: { width: 1.32, height: 2.45 }, floor: FLAT, spacing: 1.7, firstSill: 0.2 }],
    roofShape: { shape: 'flat' },
    doors: [{ at: 'centre', width: 1.2, height: 2.4, colour: DARK, recess: 0 }],
    parts: fineNear(tower2),
  },
];
export default entries;
