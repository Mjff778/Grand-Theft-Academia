import type { LocalXZ, RoofPart } from '../appearance/profile.ts';
import type { StreetEntry } from '../appearance/street-profile.ts';
import { barrelCanopy, bayColumn, fineNear, gridWindow, railing, roundBalcony, shade, surround } from '../profiles/kit/facade-pieces.ts';
import { atOne, atSeven, box, ONE, type Point, ring, rounded, SEVEN } from '../profiles/kit/sultan-block-plan.ts';
import { wallFrame, type WallFrame } from '../profiles/kit/wall-frame.ts';
import { arch } from '../profiles/kit/wall-panel.ts';

const sills = (first: number, floor: number, n: number) => Array.from({ length: n }, (_, i) => +(first + i * floor).toFixed(2));
const PANE = '#47535c', BLACK = '#1f2022', IRON = '#26292b';

const RED_8 = '#8f4b38', STONE_8 = '#cfc9bb', ROUGH = '#beb6a5', SPANDREL = '#b49d88', RAIL = '#7d756a';
const W8 = wallFrame([-14.68, -11.88], [-5.88, 17.82], [0, 0]), S8 = wallFrame([-5.88, 17.82], [14.62, 11.82], [0, 0]);
const UW8 = wallFrame([-13.88, -11.48], [-5.48, 17.12], [0, 0]), US8 = wallFrame([-5.48, 17.12], [13.92, 11.42], [0, 0]);
const UE8 = wallFrame([13.92, 11.42], [5.52, -17.18], [0, 0]), UN8 = wallFrame([5.52, -17.18], [-13.88, -11.48], [0, 0]);
const N8 = wallFrame([5.92, -17.88], [-14.68, -11.88], [0, 0]), E8 = wallFrame([14.62, 11.82], [5.92, -17.88], [0, 0]);
const awning = (F: WallFrame, s: number, width: number, y = 3.0, colour = BLACK): RoofPart => {
  const a = s - width / 2, b = s + width / 2;
  return { type: 'crystal', colour, corners: [F.at3(a, 0.02, y + 0.9), F.at3(b, 0.02, y + 0.9), F.at3(a, 1.0, y + 0.2), F.at3(b, 1.0, y + 0.2), F.at3(a, 1.0, y), F.at3(b, 1.0, y), F.at3(a, 0.02, y), F.at3(b, 0.02, y)] };
};
const upper8 = (F: WallFrame, s: number, w: number): RoofPart[] => [
  ...gridWindow(F, s, 5.0, w, 1.85, 2, 1, '#b9b1a2', PANE), ...arch(F, s, w, 6.85, 0.3, STONE_8, '#55616a', { k: 4, deep: 0.16 }),
  F.slab(s - w / 2, s + w / 2, 0.12, 0.2, 5.75, 0.06, RAIL), ...Array.from({ length: Math.round(w / 0.36) + 1 }, (_, i, ) => F.slab(s - w / 2 + i * 0.36 - 0.02, s - w / 2 + i * 0.36 + 0.03, 0.13, 0.19, 5.0, 0.76, RAIL)),
  { type: 'crystal', colour: ROUGH, corners: [s - w / 2 - 0.45, s + w / 2 + 0.45].flatMap((x) => [F.at3(x, 0.02, 7.65), F.at3(x, 0.8, 8.25), F.at3(x, 0.8, 8.45), F.at3(x, 0.02, 8.45)]) },
];
const FLOOR_8 = 2.7, SILLS_8 = sills(8.95, FLOOR_8, 5);
const column8 = (F: WallFrame, s: number, w = 2.3, street = true): RoofPart[] => [
  bayColumn(F, s, w, 0.3, 8.3, 22.4, SILLS_8, 1.6, SPANDREL, PANE, { splay: 0.22 }),
  ...(street ? [...(w > 1.5 ? [F.slab(s - 0.05, s + 0.05, 0.28, 0.36, 8.4, 13.9, SPANDREL)] : []), ...SILLS_8.map((y) => F.slab(s - w / 2 + 0.2, s + w / 2 - 0.2, 0.28, 0.38, y - 0.12, 0.1, '#9b8775'))] : []),
];
const balconies8 = (F: WallFrame, s0: number, s1: number): RoofPart[] => SILLS_8.slice(0, 5).flatMap((y) => [...roundBalcony(F, s0, s1, 1.25, y - 0.35, STONE_8, RAIL), shade(F, s0 + 0.5, s1 - 0.5, y - 0.1, y + 1.9, '#39444b', 0.03)]);
const W8_OPEN = [3.6, 7.0, 10.6, 18.9, 22.5, 26.1], PIERS_8 = [5.3, 8.8, 12.5, 17.0, 20.7, 24.3, 27.9];
const house8: RoofPart[] = [
  ...W8_OPEN.flatMap((s) => [...gridWindow(W8, s, 0.45, 2.0, 2.65, 2, 1, BLACK, '#3b4650'), awning(W8, s, 2.3), ...upper8(W8, s, 1.9)]),
  ...[1.0, 29.8].flatMap((s) => [...gridWindow(W8, s, 0.45, 1.5, 2.65, 1, 1, BLACK, '#3b4650'), awning(W8, s, 1.7), shade(W8, s - 0.75, s + 0.75, 4.9, 7.2, '#3d4245'), ...railing(W8, s - 0.75, s + 0.75, 0.14, 4.9, 0.8, RAIL, 0.3)]),
  ...upper8(W8, 14.7, 2.6), awning(W8, 14.7, 3.5, 3.15),
  ...PIERS_8.map((s) => W8.slab(s - 0.55, s + 0.55, -0.04, 0.12, 0.9, 6.7, RED_8)), ...PIERS_8.map((s) => W8.slab(s - 0.6, s + 0.6, -0.04, 0.18, 0, 0.9, STONE_8)),
  ...[1.3, 4.9].flatMap((s) => [...gridWindow(S8, s, 0.45, s < 2 ? 1.6 : 1.9, 2.65, s < 2 ? 1 : 2, 1, BLACK, '#33405a'), awning(S8, s, s < 2 ? 1.8 : 2.2)]),
  ...upper8(S8, 4.9, 1.9), ...upper8(S8, 7.6, 0.9), ...upper8(S8, 10.5, 2.5), ...upper8(S8, 13.4, 0.9), ...upper8(S8, 16.0, 1.7), ...[1.3, 19.9].flatMap((s) => [shade(S8, s - 0.75, s + 0.75, 4.9, 7.2, '#3d4245'), ...railing(S8, s - 0.75, s + 0.75, 0.14, 4.9, 0.8, RAIL, 0.3)]),
  ...gridWindow(S8, 10.5, 0.1, 2.4, 2.7, 3, 1, '#4b4038', PANE), barrelCanopy(S8, 10.5, 3.4, 2.4, 3.0, 1.05, BLACK), ...[9.0, 12.0].map((s) => S8.slab(s - 0.05, s + 0.05, 2.2, 2.3, 0, 2.7, IRON)),
  shade(S8, 14.9, 20.2, 0, 3.5, '#4a342c'), S8.slab(17.4, 20.0, 0.02, 0.09, 0, 2.9, '#252321'),
  ...[3.2, 6.6, 8.6, 12.4, 14.4].map((s) => S8.slab(s - 0.42, s + 0.42, -0.04, 0.12, 0.9, 6.7, RED_8)),
  ...[W8, S8, N8, E8].flatMap((F) => [F.slab(0, F.length, -0.04, 0.16, 4.0, 0.4, ROUGH), F.slab(-0.05, F.length + 0.05, -0.3, 0.14, 8.0, 0.25, ROUGH)]),
  ...[6.2, 10.1, 18.5, 22.1, 25.2].flatMap((s) => column8(UW8, s)), ...balconies8(UW8, 12.6, 16.2), ...balconies8(UW8, 0.1, 3.7), ...balconies8(UW8, 26.9, 29.7),
  ...balconies8(US8, 0.1, 3.0), ...[[4.6, 2.3], [7.2, 1.1], [10.1, 2.6], [13.0, 1.1], [15.6, 2.0]].flatMap(([s, w]) => column8(US8, s!, w)),
  ...[3.5, 7.8, 12.1, 16.4, 20.7, 25].flatMap((s) => column8(UE8, s, 2.0, false)), ...[4, 8.2, 12.4, 16.4].flatMap((s) => column8(UN8, s, 2.0, false)),
  ...[UW8, US8, UE8, UN8].flatMap((F) => [F.slab(-0.05, F.length + 0.05, -0.35, 0.16, 22.45, 0.3, ROUGH), F.slab(0.2, F.length - 0.2, -0.3, -0.22, 23.5, 0.07, RAIL)]),
];

const BRICK_7 = '#a8553a', RUSTIC = '#6e5344', GREEN_7 = '#2e3b36', SLATE = '#4a5058', SILL_7 = '#b3a38e', CARVED = '#8f4630', LIMESTONE = '#a9a59b';
const W7 = wallFrame([-30.71, -4.83], [-25.61, 12.97], [0, 0]), C7 = wallFrame([-13.21, -10.83], [-30.01, -6.03], [0, 0]);
const M7 = wallFrame([1.29, -15.13], [-11.41, -11.53], [0, 0]), T7 = wallFrame([8.49, -14.73], [1.89, -12.83], [0, 0]);
const NW7 = wallFrame([-30.01, -6.03], [-30.71, -4.83], [0, 0]), P7 = wallFrame([-24.51, -0.63], [-18.91, 18.97], [0, 0]);
const SP7 = wallFrame([-18.91, 18.97], [-7.11, 15.57], [0, 0]), G7 = wallFrame([22.29, -18.53], [18.69, -17.53], [24, 0]), B7 = wallFrame([17.39, -15.63], [10.39, -13.63], [14, 0]);
const sash = (F: WallFrame, s: number, y0: number, y1: number, w = 0.95): RoofPart[] => [...gridWindow(F, s, y0, w, y1 - y0, 1, 2, GREEN_7, PANE), F.slab(s - w / 2 - 0.12, s + w / 2 + 0.12, -0.02, 0.14, y0 - 0.17, 0.17, SILL_7)];
const arched = (F: WallFrame, s: number, y0: number, y1: number, w = 1.15): RoofPart[] => [...sash(F, s, y0, y1, w), ...arch(F, s, w, y1, w / 2, CARVED, PANE, { k: 6, deep: 0.28 })];
const archDoor = (F: WallFrame, s: number, w: number, y1: number): RoofPart[] => [
  shade(F, s - w / 2, s + w / 2, 0, y1, '#2a211c', 0.02), F.slab(s - w / 2 + 0.2, s + w / 2 - 0.2, 0, 0.07, 0, 2.2, '#6b452d'), F.window(s, 0.95, w - 0.8, 1.1, '#6b452d', '#3b3a38', { depth: 0.1 }), F.slab(s - w / 2, s + w / 2, 0, 0.08, 2.2, 0.12, GREEN_7),
  ...arch(F, s, w, y1, w / 2, CARVED, '#39444a', { k: 8, deep: 0.4, out: 0.1 }),
];
const dormer = (F: WallFrame, s: number, w: number, apex: number, opts: { hip?: boolean; back?: number; y?: number; colour?: string } = {}): RoofPart[] => {
  const { hip = false, back = 0, y = 7.7, colour = BRICK_7 } = opts, e = w / 2 + 0.28, f = 0.35 - back, ridge = hip ? -1.2 - back : f;
  return [
    F.slab(s - w / 2, s + w / 2, -2.6 - back, 0.08 - back, y, 1.75, colour),
    { type: 'crystal', colour: GREEN_7, corners: [F.at3(s - e + 0.1, f - 0.18, y + 1.65), F.at3(s + e - 0.1, f - 0.18, y + 1.65), F.at3(s - e, f, y + 1.65), F.at3(s + e, f, y + 1.65), F.at3(s - e, -3.4 - back, y + 1.65), F.at3(s + e, -3.4 - back, y + 1.65), F.at3(s - e, f, y + 1.8), F.at3(s + e, f, y + 1.8), F.at3(s - e, -3.4 - back, y + 1.8), F.at3(s + e, -3.4 - back, y + 1.8)] },
    { type: 'crystal', colour: SLATE, corners: [F.at3(s - e, f, y + 1.8), F.at3(s + e, f, y + 1.8), F.at3(s - e, -3.4 - back, y + 1.8), F.at3(s + e, -3.4 - back, y + 1.8), F.at3(s, ridge, apex), F.at3(s, -3.4 - back, apex)] },
    ...(back === 0 ? gridWindow(F, s, y + 0.45, w * 0.5, 1.1, 2, 1, GREEN_7, PANE, { depth: 0.14 }) : [F.slab(s - w / 2 + 0.15, s + w / 2 - 0.15, -0.1 - back, 0.14 - back, y + 0.55, 1.0, '#8a9aa3'), F.slab(s - 0.05, s + 0.05, 0.1 - back, 0.18 - back, y + 0.55, 1.0, GREEN_7)]),
  ];
};
const glassBox = (points: Point[], y0: number, y1: number, rows: [number, number][]): RoofPart => {
  const c: Point = [points.reduce((n, p) => n + p[0], 0) / points.length, points.reduce((n, p) => n + p[1], 0) / points.length];
  const grown = points.map(([a, b]): Point => { const d = Math.hypot(a - c[0], b - c[1]); return [a + ((a - c[0]) * 0.09) / d, b + ((b - c[1]) * 0.09) / d]; });
  const at = ([a, b]: Point, y: number) => { const p = atSeven(a, b); return [p[0], y, p[1]] as [number, number, number]; };
  const mix = (p: Point, q: Point, t: number): Point => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];
  return {
    type: 'crystal', colour: '#465055', glass: '#93a8ab', corners: [y0, y1].flatMap((y) => grown.map((p) => at(p, y))),
    bands: rows.flatMap(([a, b]) => grown.flatMap((p, i) => {
      const q = grown[(i + 1) % grown.length]!, len = Math.hypot(q[0] - p[0], q[1] - p[1]), n = Math.max(1, Math.round(len / 1.8)), m = Math.min(0.2, 0.05 / len);
      return len < 0.2 ? [] : Array.from({ length: n }, (_, k) => ({ from: at(mix(p, q, (k + m) / n), (a + b) / 2), to: at(mix(p, q, (k + 1 - m) / n), (a + b) / 2), width: b - a }));
    })),
  };
};
const west = SEVEN.westGlass.points, north = SEVEN.northGlass.points;
const hip = (points: readonly Point[], height: number): RoofPart => ({ type: 'gableRoof', outline: ring(atSeven, points), height, shape: 'hipped', ridge: 'long', overhang: 0.45, colour: SLATE, y: SEVEN.eave });
const seven: RoofPart[] = [
  hip(box(-28.2, -9.7, -14.1, -7.4), 3.3), hip(box(-28.2, -23.4, -13, 5.4), 2.9), hip(box(-7.8, 5.4, -14.2, -7.4), 3.3),
  ...dormer(W7, 5.4, 2.0, 10.9, { back: 0.9, y: 7.9, colour: GREEN_7 }), ...dormer(W7, 13.2, 2.0, 10.9, { back: 0.9, y: 7.9, colour: GREEN_7 }), W7.slab(10.3, 11.5, -1.5, -0.4, 7.9, 4.2, BRICK_7), W7.slab(10.2, 11.6, -1.6, -0.3, 12.0, 0.2, CARVED),
  ...archDoor(W7, 8.4, 1.6, 2.6), ...[6.6, 10.2].flatMap((s) => sash(W7, s, 1.75, 2.3, 0.75)), ...[4.0, 9.9].flatMap((s) => sash(W7, s, 5.75, 6.25, 0.85)),
  bayColumn(W7, 7.2, 1.9, 0.6, 4.5, 6.9, [4.85], 1.6, GREEN_7, PANE, { sides: true }), W7.slab(6.15, 8.25, 0, 0.7, 6.85, 0.12, GREEN_7),
  ...[12.2, 15.6].flatMap((s) => [bayColumn(W7, s, 1.5, 0.55, 1.4, 3.9, [1.7], 2.0, GREEN_7, PANE, { sides: true }), bayColumn(W7, s, 1.7, 0.4, 3.9, 4.35, [], 1, '#5b5f63', PANE), W7.slab(s - 0.85, s + 0.85, 0, 0.62, 1.3, 0.12, GREEN_7)]),
  ...sash(W7, 13.9, 1.6, 3.3, 0.6), ...[12.3, 14.0].flatMap((s) => sash(W7, s, 4.7, 6.35, 0.85)), ...sash(W7, 16.7, 5.2, 6.2, 0.7), ...[1.9].flatMap((s) => sash(W7, s, 1.5, 3.5)),
  ...sash(NW7, 0.7, 1.5, 3.6, 0.85), ...sash(NW7, 0.7, 4.7, 6.4, 0.85),
  ...arched(C7, 2.75, 1.4, 3.2), ...archDoor(C7, 6.2, 2.0, 2.6), ...arched(C7, 8.45, 1.4, 3.2), ...sash(C7, 11.5, 1.4, 3.7, 1.3), ...arched(C7, 14.6, 1.4, 3.2),
  ...[2.75, 8.45, 11.5, 14.6].flatMap((s) => sash(C7, s, 4.66, 6.4)), ...sash(C7, 6.2, 5.3, 6.2, 0.8),
  ...dormer(C7, 2.8, 2.3, 11.2, { hip: true }), ...dormer(C7, 8.5, 2.5, 11.6), ...dormer(C7, 14.6, 2.5, 11.6),
  ...sash(M7, 10.2, 1.4, 3.7, 1.3), ...archDoor(M7, 6.7, 1.9, 2.6), ...arched(M7, 2.9, 1.4, 3.2), ...[2.9, 10.2].flatMap((s) => sash(M7, s, 4.66, 6.4)), ...sash(M7, 6.7, 5.3, 6.2, 0.8), ...dormer(M7, 10.2, 2.3, 11.2, { hip: true }), ...dormer(M7, 3, 2.5, 11.6),
  ...sash(T7, 1.7, 1.4, 3.6), ...sash(T7, 4.6, 1.4, 3.6), ...sash(T7, 1.7, 4.8, 6.5), ...sash(T7, 4.6, 4.8, 6.5), T7.slab(0, T7.length, -0.3, 0.25, 8.35, 0.3, GREEN_7),
  ...[W7, C7, M7, NW7, T7].flatMap((F) => [F.slab(0, F.length, -0.05, 0.1, 2.5, 0.2, CARVED), F.slab(0, F.length, -0.05, 0.1, 4.4, 0.2, CARVED)]), ...[W7, C7, M7, NW7, T7].map((F) => F.slab(0, F.length, -0.05, 0.12, 0, 0.85, RUSTIC)),
  { type: 'wallCladding', parts: [atSeven(0, 12.5), atSeven(-20, 11.5), [9.5, 13.7], atSeven(22, 16), atSeven(24.7, 0)], minLength: 0.3, from: 0, to: 7.95, depth: 0.06, colour: LIMESTONE } as RoofPart,
  ...[2.4, 4.6, 6.8, 9.0].map((s) => SP7.window(s, 2.2, 0.7, 8.0, IRON, PANE, { depth: 0.12 })),
  glassBox(west, SEVEN.soffitWest - 0.02, SEVEN.westGlass.top + 0.15, [[4.0, 4.75], [4.9, 7.4], [7.75, 8.3], [8.45, 11.1]]),
  { type: 'colonnade', from: atSeven(-26.9, 7.8), to: atSeven(-26.9, 11.7), count: 2, radius: 0.42, height: 3.85, y: 0, beam: 0.05, colour: '#c9c9c5' },
  ...gridWindow(P7, 17.1, 0.05, 5.9, 3.74, 5, 1, IRON, '#5b6b70', { depth: 0.14 }), P7.slab(16.1, 18.1, 0.1, 0.8, 0.05, 2.6, '#39423f'), P7.slab(16.05, 18.15, 0.1, 0.85, 2.65, 0.3, '#8d9190'),
  glassBox(north, SEVEN.soffitNorth - 0.02, SEVEN.northGlass.top + 0.15, [[4.1, 4.95], [5.1, 8.0], [8.3, 8.9], [9.05, 12.1]]),
  shade(G7, 0.45, 3.4, 0, 3.6, '#2a332e', 0.1), ...surround(G7, 0, G7.length, -0.4, 4.4, 0.4, 0.16, LIMESTONE), G7.slab(-0.02, G7.length, -0.4, 0.14, 4.9, 0.28, '#85827a'),
  shade(B7, 0.5, 6.4, 0, 3.7, '#33383a', 0.1), ...[0, 3.3, 6.6].map((s) => B7.slab(s, s + 0.4, 0, 2.2, 0, 3.9, LIMESTONE)),
  ...[34.15].map((y): RoofPart => ({ type: 'block', outline: ring(atSeven, rounded(box(-8.3, 14.6, -2.2, 8.9), 0.2, 1)), y, height: 0.35, colour: '#8b9398' })),
];

const CREAM = '#d8d0c2', SHADOW = '#b9b0a1', PALE = '#e0d9cc', GLASS_1 = '#4d5b62';
const W1 = wallFrame([-19.67, -10.45], [-11.07, 19.35], [0, 0]), S1 = wallFrame([-11.07, 19.35], [19.63, 10.45], [0, 0]);
const E1 = wallFrame([19.63, 10.45], [11.13, -19.35], [0, 0]), N1 = wallFrame([11.13, -19.35], [-19.67, -10.45], [0, 0]);
const shaft1 = [wallFrame([-17.87, -7.05], [-11.37, 15.45], [0, 0]), wallFrame([-7.47, 17.65], [15.63, 11.05], [0, 0]), wallFrame([17.83, 7.05], [11.43, -15.45], [0, 0]), wallFrame([7.43, -17.65], [-15.67, -11.05], [0, 0])];
const FLOOR_1 = 3.4;
const framed = (F: WallFrame, s: number, y0: number, y1: number, w: number, cols = 2): RoofPart[] => [...gridWindow(F, s, y0, w, y1 - y0, cols, 1, IRON, GLASS_1), ...surround(F, s - w / 2 - 0.2, s + w / 2 + 0.2, y0 - 0.18, y1 + 0.2, 0.18, 0.1, PALE)];
const tall = (F: WallFrame, s: number, rail = true): RoofPart[] => [
  ...gridWindow(F, s, 5.3, 2.9, 7.05, 4, 5, IRON, GLASS_1), F.slab(s - 1.45, s + 1.45, 0, 0.17, 8.5, 0.6, '#1f2224'), ...surround(F, s - 1.65, s + 1.65, 5.1, 12.6, 0.2, 0.12, PALE),
  ...(rail ? [F.slab(s - 1.7, s + 1.7, 0, 0.75, 4.85, 0.2, PALE), ...railing(F, s - 1.6, s + 1.6, 0.7, 5.05, 0.85, IRON, 0.36)] : []),
];
const third = (F: WallFrame, ats: number[]): RoofPart[] => ats.flatMap((s) => [...gridWindow(F, s, 9.45, 1.85, 2.0, 2, 1, '#a9b3a4', GLASS_1), F.slab(s - 1.05, s + 1.05, 0, 0.12, 9.25, 0.2, PALE)]);
const bay1 = (F: WallFrame, s: number, n = 14): RoofPart => bayColumn(F, s, 3.3, 0.9, 17.2, 17.2 + n * FLOOR_1, sills(18.1, FLOOR_1, n), 2.2, '#25292c', GLASS_1, { sides: true });
const [ha, hb] = ONE.shaft.half, notch = ONE.shaft.notch;
const corners: Point[] = [[-1, -1], [1, -1], [1, 1], [-1, 1]];
const cornerBalconies = corners.flatMap(([u, v]): RoofPart[] => {
  const q = (d0: number, d1: number, e0: number, e1: number): LocalXZ[] => ring(atOne, box(Math.min(u * d0, u * d1), Math.max(u * d0, u * d1), Math.min(v * e0, v * e1), Math.max(v * e0, v * e1)));
  return [
    { type: 'block', outline: q(ha - 0.75, ha, hb - 0.75, hb), y: 14, height: 49.4, colour: CREAM },
    ...Array.from({ length: 14 }, (_, i) => 14.6 + i * FLOOR_1).flatMap((y, i): RoofPart[] => [
      { type: 'block', outline: q(ha - notch, ha - 0.05, hb - notch, hb - 0.05), y, height: 0.3, colour: SHADOW },
      ...(i < 14 ? [{ type: 'block' as const, outline: q(ha - notch, ha - 0.8, hb - 0.16, hb - 0.08), y: y + 0.35, height: 0.9, colour: IRON }, { type: 'block' as const, outline: q(ha - 0.16, ha - 0.08, hb - notch, hb - 0.8), y: y + 0.35, height: 0.9, colour: IRON }] : []),
    ]),
    { type: 'block', outline: q(ha - notch, ha, hb - notch, hb), y: 62.8, height: 2.2, colour: CREAM },
  ];
});
const step = (points: readonly Point[], y: number, out: number, height: number, colour = PALE): RoofPart[] => {
  const [[a0, b0], , [a1, b1]] = points as [Point, Point, Point];
  return [box(a0 - out, a1 + out, b0 - out, b0 + 0.3), box(a0 - out, a1 + out, b1 - 0.3, b1 + out), box(a0 - out, a0 + 0.3, b0 + 0.3, b1 - 0.3), box(a1 - 0.3, a1 + out, b0 + 0.3, b1 - 0.3)]
    .map((p): RoofPart => ({ type: 'block', outline: ring(atOne, p), y, height, colour }));
};
const one: RoofPart[] = [
  ...[2.1, 28.7].flatMap((s) => [...framed(W1, s, 1.1, 3.35, 1.7), ...tall(W1, s)]), ...[9.0, 22.2].flatMap((s) => [...framed(W1, s, 1.1, 3.35, 1.9), ...framed(W1, s, 5.3, 7.8, 1.9)]), ...third(W1, [8.7, 12.4, 16, 19.5, 23.1]),
  ...surround(W1, 14.1, 18.6, -0.4, 6.9, 0.4, 0.22, PALE), ...arch(W1, 16.35, 3.7, 6.5, 1.2, PALE, SHADOW, { k: 8, deep: 0.35, out: 0.22 }), W1.slab(14.5, 18.2, 0, 0.05, 0, 6.5, SHADOW),
  ...gridWindow(W1, 16.35, 0.05, 2.4, 2.9, 4, 2, BLACK, '#3a3a38', { depth: 0.12 }), barrelCanopy(W1, 16.35, 3.2, 2.6, 2.95, 1.1, BLACK), ...[14.9, 17.8].map((s) => W1.slab(s - 0.04, s + 0.04, 2.4, 2.48, 0, 2.7, BLACK)), ...surround(W1, 15.5, 17.2, 4.5, 6.2, 0.15, 0.14, PALE),
  ...[12.6, 20.1].flatMap((s) => [W1.slab(s - 0.04, s + 0.04, 0.05, 0.35, 5.3, 0.08, IRON), W1.slab(s - 0.17, s + 0.17, 0.15, 0.49, 3.5, 1.2, '#4a4d4d'), W1.slab(s - 0.02, s + 0.04, 0.28, 0.34, 4.7, 0.7, IRON)]),
  ...[5.0, 12.0, 20.6, 25.9].flatMap((s) => [W1.slab(s - 0.5, s + 0.5, 0.35, 1.3, 0, 0.85, BLACK), { type: 'crystal', colour: '#4d6138', corners: [W1.at3(s - 0.4, 0.45, 0.85), W1.at3(s + 0.4, 0.45, 0.85), W1.at3(s + 0.4, 1.2, 0.85), W1.at3(s - 0.4, 1.2, 0.85), W1.at3(s, 0.82, 2.9)] } as RoofPart]),
  ...[2.6, 29.6].flatMap((s) => tall(S1, s)), ...framed(S1, 2.6, 1.1, 3.35, 1.7), shade(S1, 6.6, 8.6, 0, 3.7, '#2a2624'), ...surround(S1, 6.4, 8.8, -0.3, 4.0, 0.25, 0.14, PALE), ...framed(S1, 7.6, 5.9, 8.1, 1.7),
  ...[12.5, 15.8, 19.1, 24.1, 29.6].flatMap((s) => framed(S1, s, 1.6, 3.8, 1.35)), ...[12.5, 15.8, 19.1, 24.1].flatMap((s) => framed(S1, s, 5.7, 8.0, 1.6)), ...third(S1, [8.4, 12.1, 15.8, 19.5, 23.2]),
  S1.slab(11.1, 20.5, 0, 0.8, 5.15, 0.22, PALE), ...railing(S1, 11.2, 20.4, 0.75, 5.37, 0.8, IRON, 0.5),
  ...[E1, N1].flatMap((F) => [5, 10.5, 16, 21.5, 27].flatMap((s) => [F.window(s, 1.3, 1.6, 2.2, IRON, GLASS_1), F.window(s, 5.4, 1.8, 2.4, IRON, GLASS_1), F.window(s, 9.45, 1.8, 2.0, IRON, GLASS_1)])),
  ...[W1, S1, E1, N1].flatMap((F) => [F.slab(0, F.length, -0.04, 0.14, 8.72, 0.3, PALE), F.slab(0, F.length, -0.04, 0.1, 1.0, 0.1, PALE), F.slab(0, F.length, -0.04, 0.07, 0, 0.22, '#3b3c3c')]),
  ...step(ONE.base.points, 13.75, 0.18, 0.4),
  ...shaft1.flatMap((F) => [bay1(F, 4.6), bay1(F, F.length - 4.6)]), ...cornerBalconies,
  ...step(ONE.shoulder.points, 89.2, 0.35, 1.1), ...step(ONE.shoulder.points, 64.4, 0.3, 1.6), ...step(ONE.neck.points, 100.2, 0.3, 1.1), ...step(ONE.crown.points, 112.8, 0.4, 1.5), ...step(ONE.crown.points, 108.4, 0.2, 0.4),
];

const entries: StreetEntry[] = [
  {
    osm: 'w43805117', archetype: 'shop-row', front: [-10.28, 2.97], note: '8 Sultan Street',
    wall: STONE_8, roof: '#8b857b', trim: STONE_8, glass: PANE, material: 'brick',
    bands: [
      { to: 8.2, material: 'stone', colour: STONE_8, mortar: '#a9a294', window: 'none' }, { to: 22.7, material: 'brick', colour: RED_8, mortar: '#a88a7b', window: 'none' },
      { material: 'brick', colour: RED_8, mortar: '#a88a7b', window: { width: 1.5, height: 1.9 }, floor: 4.0, spacing: 3.4, firstSill: 0.9 },
    ],
    roofShape: { shape: 'flat' },
    shop: { height: 3.9, frame: BLACK, riser: { height: 0.2 } },
    shops: [{ from: 13.1, to: 16.3, height: 3.15, signHeight: 0.5, sign: { text: 'CIPHER DINING', colour: BLACK, textColour: '#c9a45c', font: 'serif' }, door: { at: 1.6, width: 1.6, height: 2.4 } }],
    parts: fineNear(house8),
  },
  {
    osm: 'w43804633', archetype: 'low-rise', front: [-28.16, 4.07], note: '7 St. Thomas Street',
    wall: '#9aa3a7', roof: '#8d9296', trim: GREEN_7, glass: '#9fb3bf', material: 'brick',
    bands: [{ to: 7.9, material: 'brick', colour: BRICK_7, mortar: '#8f5d49', window: 'none' }, { material: 'glass', colour: '#c3ced4', window: { width: 1.45, height: 3.3 }, floor: 3.87, spacing: 1.55, firstSill: 0.3 }],
    doors: [{ at: 8.4, width: 1.1, height: 2.1, colour: '#6b452d', recess: 0, glazed: true }],
    parts: fineNear(seven),
  },
  {
    osm: 'w30759338', archetype: 'low-rise', front: [-15.37, 4.45], note: '1 St. Thomas Street, One St. Thomas',
    wall: CREAM, roof: '#a39c90', trim: PALE, glass: GLASS_1, material: 'stone',
    bands: [{ to: 14, material: 'stone', mortar: '#b5ac9d', window: 'none' }, { material: 'stone', colour: CREAM, mortar: '#c4bbac', window: { width: 1.7, height: 1.75 }, floor: FLOOR_1, spacing: 3.1, firstSill: 0.95 }],
    roofShape: { shape: 'flat' },
    doors: [{ at: 16.35, width: 1.7, height: 2.5, colour: BLACK, recess: 0, glazed: true }],
    parts: fineNear(one),
  },
];

export default entries;
