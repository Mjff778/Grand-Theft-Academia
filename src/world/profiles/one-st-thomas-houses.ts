import type { BuildingProfile, LocalXZ, RoofPart } from '../appearance/profile.ts';
import { gridWindow, railing, surround } from './kit/facade-pieces.ts';
import { atHouses as at, box, HOUSES, type Point, ring } from './kit/sultan-block-plan.ts';
import { nearOnly } from './kit/near-only.ts';
import { wallFrame, type WallFrame } from './kit/wall-frame.ts';


const STONE = '#d8d0c2';
const PALE = '#e0d9cc';
const JOINT = '#b5ac9d';
const IRON = '#26292b';
const PANE = '#55646a', DOOR = '#2a2325', SAGE = '#a9b3a4', LEAD = '#4c5155';
const HEDGE = '#50653a', BLOOM = '#dfe0d0', KERB = '#5d5c59';
const inside: LocalXZ = [0, 0];
const side = (a0: number, b0: number, a1: number, b1: number, into: LocalXZ = inside): WallFrame => wallFrame(at(a0, b0), at(a1, b1), into);
const WEST = side(-15.3, 14.1, -9.5, 14.1), HOUSES_S = side(-9.5, 12, 9.2, 12), EAST = side(9.2, 14.1, 15, 14.1);
const W_RETURN = side(-9.5, 14.1, -9.5, 6, at(-12, 10)), E_RETURN = side(9.2, 6, 9.2, 14.1, at(12, 10));
const LANE = side(15, 14.1, 15, -8.4), COURT = side(-15.3, -8.4, -15.3, 12), BACK = side(15, -8.4, -15.3, -8.4), YARD = side(15, -14, -15.3, -14);
const L = HOUSES_S.length, MID = L / 2;

const framed = (F: WallFrame, s: number, y: number, w: number, h: number, cols: number, rows: number, frame = IRON): RoofPart[] =>
  [...gridWindow(F, s, y, w, h, cols, rows, frame, PANE), ...surround(F, s - w / 2 - 0.15, s + w / 2 + 0.15, y - 0.15, y + h + 0.15, 0.13, 0.1, PALE)];
const pavilion = (F: WallFrame): RoofPart[] => {
  const s = F.length / 2;
  return [
    ...framed(F, s, 1.0, 2.8, 2.5, 4, 1), F.slab(s - 1.4, s + 1.4, 0.1, 0.18, 2.85, 0.07, IRON), F.slab(s - 1.1, s + 1.1, 0, 0.16, 4.0, 0.35, PALE),
    ...gridWindow(F, s, 4.75, 2.8, 6.95, 4, 6, IRON, PANE), F.slab(s - 1.4, s + 1.4, 0, 0.17, 8.1, 0.45, '#1f2224'), ...surround(F, s - 1.6, s + 1.6, 4.55, 11.95, 0.2, 0.12, PALE),
    F.slab(s - 1.65, s + 1.65, 0, 0.5, 4.45, 0.16, PALE), ...railing(F, s - 1.55, s + 1.55, 0.46, 4.6, 0.85, IRON, 0.28),
    F.slab(0.2, F.length - 0.2, 0.05, 1.5, 0, 0.25, KERB), F.slab(0.35, F.length - 0.35, 0.1, 1.35, 0.25, 0.45, HEDGE), F.slab(0.6, F.length - 0.6, 0.5, 1.2, 0.62, 0.16, BLOOM),
  ];
};
const coping = (F: WallFrame, y: number, s0 = -0.08, s1 = F.length + 0.08): RoofPart => F.slab(s0, s1, -0.35, 0.1, y, 0.16, PALE);

const door = (s: number): RoofPart[] => [
  HOUSES_S.slab(s - 0.52, s + 0.52, 0, 0.06, 0.15, 2.65, DOOR), ...[-0.24, 0.24].flatMap((d) => [0.4, 1.6].map((y) => HOUSES_S.slab(s + d - 0.17, s + d + 0.17, 0.05, 0.1, y, 0.95, '#3a3032'))),
  HOUSES_S.window(s, 2.9, 1.04, 0.75, DOOR, PANE), ...surround(HOUSES_S, s - 0.75, s + 0.75, -0.2, 3.9, 0.2, 0.18, PALE), HOUSES_S.slab(s - 0.9, s + 0.9, 0, 0.24, 3.9, 0.14, PALE), HOUSES_S.slab(s - 0.8, s + 0.8, 0, 0.9, 0, 0.15, '#a29d92'),
];
const DOORS = [1.1, MID - 1.15, MID + 1.15, L - 1.1];
const UPPER = Array.from({ length: 8 }, (_, i) => MID + (i - 3.5) * 2.2);
const FENCE = 2.05;
const shaped = ([0, 1, 2, 3, 4] as const).map((i) => HOUSES_S.slab(MID - 5.4 + i * i * 0.07 + i * 0.12, MID + 5.4 - i * i * 0.07 - i * 0.12, -0.3, 0, HOUSES.centre + i * 0.16, 0.18, STONE));

const houses: RoofPart[] = [
  ...DOORS.flatMap(door),
  ...[3.2, 5.8, L - 5.8, L - 3.2].flatMap((s) => framed(HOUSES_S, s, 0.9, 1.15, 2.7, 2, 2)),
  ...UPPER.flatMap((s) => [...framed(HOUSES_S, s, 5.4, 1.05, 1.75, 2, 1), ...framed(HOUSES_S, s, 8.8, 1.1, 1.65, 2, 2, SAGE), HOUSES_S.slab(s - 0.55, s + 0.55, 0.12, 0.18, 6.0, 0.06, IRON)]),
  HOUSES_S.slab(0, L, -0.04, 0.1, 4.6, 0.16, PALE), HOUSES_S.slab(0, L, -0.04, 0.3, 7.95, 0.2, PALE), HOUSES_S.slab(0, L, -0.04, 0.18, 7.75, 0.2, PALE),
  HOUSES_S.slab(MID - 3.8, MID + 3.8, -0.35, 0.08, HOUSES.centre + 0.8, 0.14, LEAD), coping(HOUSES_S, HOUSES.centre, 0, MID - 5.4), coping(HOUSES_S, HOUSES.centre, MID + 5.4, L),
  ...[0.3, 2.4, 6.6, MID, L - 6.6, L - 2.4, L - 0.3].flatMap((s) => [HOUSES_S.slab(s - 0.24, s + 0.24, FENCE - 0.4, FENCE + 0.08, 0, 1.95, STONE), HOUSES_S.slab(s - 0.3, s + 0.3, FENCE - 0.46, FENCE + 0.14, 1.95, 0.12, PALE)]),
  ...([[0.55, 2.15], [2.65, 6.35], [6.85, MID - 0.25], [MID + 0.25, L - 6.85], [L - 6.35, L - 2.65], [L - 2.15, L - 0.55]] as const).flatMap(([a, b]) => railing(HOUSES_S, a, b, FENCE - 0.12, 0.05, 1.6, IRON, 0.22)),
  ...([[2.65, 6.35], [L - 6.35, L - 2.65]] as const).flatMap(([a, b]) => [HOUSES_S.slab(a, b, FENCE + 0.05, FENCE + 0.9, 0, 0.25, KERB), HOUSES_S.slab(a + 0.1, b - 0.1, FENCE + 0.1, FENCE + 0.8, 0.25, 0.4, HEDGE), HOUSES_S.slab(a + 0.3, b - 0.3, FENCE + 0.2, FENCE + 0.7, 0.6, 0.14, BLOOM), HOUSES_S.slab(a, b, 0.3, 1.1, 0, 0.8, HEDGE)]),
];

const g = HOUSES.gate, GATE = side(-27, g.points[2]![1], -15.3, g.points[2]![1], at(-21, 12.8)), GATE_N = side(-15.3, g.points[0]![1], -27, g.points[0]![1], at(-21, 12.8));
const g0 = g.opening[0]![0] + 27, g1 = g.opening[1]![0] + 27;
const gateway = [GATE, GATE_N].flatMap((F): RoofPart[] => {
  const [s0, s1] = F === GATE ? [g0, g1] : [F.length - g1, F.length - g0];
  return [
    F.slab(s0 - 0.35, s0, -0.04, 0.14, 0, 5.1, PALE), F.slab(s1, s1 + 0.35, -0.04, 0.14, 0, 5.1, PALE), F.slab(s0 + 0.5, s1 - 0.5, -0.04, 0.14, g.clear, 0.35, PALE),
    ...[[s0, 1], [s1, -1]].flatMap(([s, d]): RoofPart[] => [
      { type: 'crystal', colour: PALE, corners: [-0.04, 0.14].flatMap((t) => [F.at3(s! - d! * 0.35, t, 5.1), F.at3(s!, t, 5.1), F.at3(s! + d! * 0.6, t, g.clear + 0.35), F.at3(s! + d! * 0.6, t, g.clear)]) },
      { type: 'crystal', colour: STONE, corners: [-0.6, 0.02].flatMap((t) => [F.at3(s!, t, 5.1), F.at3(s! + d! * 0.6, t, g.clear), F.at3(s!, t, g.clear)]) },
    ]),
    coping(F, g.top), ...[s0 - 1.1, s1 + 1.1].filter((s) => s > 0.4 && s < F.length - 0.4).flatMap((s) => [F.slab(s - 0.16, s + 0.16, 0.12, 0.44, 3.4, 1.1, '#4a4d4d'), F.slab(s - 0.03, s + 0.03, 0.02, 0.3, 4.5, 0.9, IRON)]),
  ];
});

const plain: RoofPart[] = [
  ...[3.5, 8.5, 13.5, 18.5].flatMap((s) => [LANE.window(s, 5.3, 1.1, 1.8, IRON, PANE), LANE.window(s, 8.8, 1.1, 1.65, SAGE, PANE)]),
  ...[3.5, 8.5, 13.5].flatMap((s) => [COURT.window(s, 1.2, 1.1, 2.2, IRON, PANE), COURT.window(s, 5.3, 1.1, 1.8, IRON, PANE), COURT.window(s, 8.8, 1.1, 1.65, SAGE, PANE)]),
  ...Array.from({ length: 10 }, (_, i) => 1.9 + i * 2.94).flatMap((s, i) => [BACK.window(s, i % 2 ? 4.0 : 4.6, 1.5, i % 2 ? 2.4 : 1.8, IRON, PANE), BACK.window(s, 8.5, 1.5, 1.8, SAGE, PANE)]),
  ...[3.6, 10.6, 17.6, 24.6].map((s) => YARD.slab(s - 1.25, s + 1.25, -0.04, 0.08, 0, 2.3, '#8c8577')),
  ...[0, 7.5, 15.15, 22.7, 30.1].map((s) => YARD.slab(Math.max(0, s - 0.12), Math.min(YARD.length, s + 0.14), -5.5, 0, HOUSES.terrace, 1.5, STONE)), YARD.slab(0, YARD.length, -0.2, 0, HOUSES.terrace, 1.0, STONE),
  ...([[-6, -3], [1, -3], [7, 2], [-3, 4]] as Point[]).map(([a, b]): RoofPart => ({ type: 'block', outline: ring(at, box(a, a + 1.7, b, b + 1.4)), y: HOUSES.centre, height: 1.0, colour: '#8f9290' })),
];

export default {
  osm: 'w90305162',
  name: 'One St. Thomas Houses',
  style: 'blank', wall: STONE, roof: '#948d82', trim: PALE, glass: PANE,
  surface: 'stone', mortar: JOINT,
  roofParts: [
    ...shaped, ...nearOnly([...pavilion(WEST), ...pavilion(EAST), ...houses, ...gateway, ...plain]),
    { type: 'wallBands', parts: [at(-12, 10), at(12, 10), at(0, 0)], bands: [[0, 0.22]], minLength: 1, depth: 0.05, colour: '#4a4a48' },
    ...[WEST, EAST, W_RETURN, E_RETURN, side(-15.3, 6, -15.3, 14.1, at(-12, 10)), side(15, 14.1, 15, 6, at(12, 10)), side(-9.5, 6, -15.3, 6, at(-12, 10)), side(15, 6, 9.2, 6, at(12, 10))].map((F) => coping(F, HOUSES.pavilion)),
    ...[BACK, COURT].map((F) => coping(F, HOUSES.centre)), side(15, 6, 15, -8.4).slab(0, 14.4, -0.35, 0.1, HOUSES.centre, 0.16, PALE),
  ],
} satisfies BuildingProfile;
