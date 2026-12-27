import type { BuildingProfile, LocalXZ, RoofPart } from '../appearance/profile.ts';
import { atGardiner as at, faces, GARDINER as P, side } from './kit/bloor-block-plan.ts';
import { fineNear, gridWindow, railing, surround } from './kit/facade-pieces.ts';
import { lettering, textWidth } from './kit/lettering.ts';
import { box, type Point, ring } from './kit/sultan-block-plan.ts';
import type { WallFrame } from './kit/wall-frame.ts';


const STONE = '#c6bdac';
const PALE = '#d3cbbb';
const JOINT = '#aba292';
const LOUVRE = '#b3a996', SHADE = '#6d675c';
const CHARCOAL = '#3d4146', IRON = '#2a2d30';
const GLASS = '#4b5c66', CLEAR = '#8fa5ad';
const SOFFIT = '#5c5850', CONCRETE = '#b9b4a8', HEDGE = '#54683f', GRASS = '#a89a6a';

const FRONT = faces(at, -28, -11, 8.6, 15.3), WEST = faces(at, -22, -9.4, 2.6, 14), ENTRY = faces(at, -17, -9.4, -2, 2.6);
const HALL = faces(at, -2.6, 15.8, -20.9, 10.2), SOUTH = side(at, -22, 14, 15.8, 14), EAST = side(at, 15.8, 14, 15.8, -20.9), NORTH_W = side(at, -5, -13.6, -5, -6.3), BACK_W = side(at, -9.4, -6.3, -9.4, -2);
const LOW = P.box.clear, DECK = P.box.top, ROOF = P.west.top;
const block = (points: Point[], y: number, height: number, colour: string): RoofPart => ({ type: 'block', outline: ring(at, points), y, height, colour });

const louvres = (F: WallFrame, s0: number, s1: number, y0: number, y1: number): RoofPart[] => {
  const n = Math.round((y1 - y0) / 0.3);
  return [F.slab(s0, s1, -0.04, 0.06, y0, y1 - y0, SHADE), ...Array.from({ length: n }, (_, i) => F.slab(s0, s1, 0.02, 0.22, y0 + 0.06 + (i * (y1 - y0)) / n, 0.17, LOUVRE))];
};

const mouth = FRONT.W, M = mouth.length;
const front: RoofPart[] = [
  ...gridWindow(mouth, M / 2, LOW + 0.5, M - 1, DECK - LOW - 0.95, 5, 1, IRON, GLASS, { depth: 0.05 }),
  mouth.slab(0, 0.5, -0.05, 0.85, LOW, DECK - LOW, PALE), mouth.slab(M - 0.5, M, -0.05, 0.85, LOW, DECK - LOW, PALE),
  mouth.slab(0.5, M - 0.5, -0.05, 0.85, LOW, 0.5, PALE), mouth.slab(0.5, M - 0.5, -0.05, 0.85, DECK - 0.45, 0.45, PALE),
  ...[1, 2, 3, 4, 5].map((i) => FRONT.S.slab(0, FRONT.S.length, -0.05, 0.015, LOW + i * 0.88, 0.02, JOINT)),
  block(box(-28.8, -11, 8.6, 15.3), LOW - 0.12, 0.14, SOFFIT),
  ...([[-27.6, 9.1, 0.7, 1.5], [-27.6, 13.4, 0.7, 1.5], [-21.9, 14.05, 1.3, 0.9], [-14.6, 14.05, 1.3, 0.9]] as const).map(([a, b, w, d]) => block(box(a, a + w, b, b + d), 0, LOW - 0.1, CHARCOAL)),
  FRONT.W.slab(0, M, -0.2, -0.12, DECK, 1.05, CLEAR), FRONT.S.slab(0, 10.5, -0.2, -0.12, DECK, 1.05, CLEAR), FRONT.N.slab(FRONT.N.length - 6, FRONT.N.length, -0.2, -0.12, DECK, 1.05, CLEAR),
];

const W = WEST.W;
const upper: RoofPart[] = [
  ...louvres(W, 0, 6, 4.2, ROOF - 0.1), ...louvres(WEST.N, 5.1, 12.6, 8.2, ROOF - 0.1), ...louvres(WEST.N, 7.6, 12.6, 4.2, 8.2),
  ...gridWindow(W, 8.7, DECK + 0.15, 5.2, ROOF - DECK - 0.6, 4, 1, IRON, GLASS), ...gridWindow(SOUTH, 1.9, DECK + 0.15, 3.6, ROOF - DECK - 0.6, 3, 1, IRON, GLASS),
  block(box(-23.6, -9.4, 2.3, 15), ROOF - 0.06, 0.4, PALE),
  block(box(-23.4, -22, 8.8, 14.8), ROOF - 0.14, 0.08, SOFFIT),
  ...gridWindow(W, 3.1, 0.15, 5.4, 3.6, 4, 1, IRON, GLASS), ...gridWindow(W, 8.8, 0.15, 5, 3.4, 4, 1, IRON, GLASS),
  W.slab(0, 6, -0.04, 0.35, 3.8, 0.4, PALE),
];

const u = (a: number) => a + 22;
const southSide: RoofPart[] = [
  SOUTH.slab(u(-11), u(15.8), -0.04, 0.07, 0, 4.4, CHARCOAL), SOUTH.slab(u(-15), u(-11), -0.04, 0.07, 0, LOW, CHARCOAL), ...gridWindow(SOUTH, u(-18.2), 0.15, 5.6, 3.4, 4, 1, IRON, GLASS),
  SOUTH.slab(u(-11), u(-4.2), -0.04, 0.07, 4.4, 4.2, CHARCOAL), ...[-9.9, -8.5, -6.7, -5.3].flatMap((a) => gridWindow(SOUTH, u(a), 4.9, 0.85, 3, 1, 2, IRON, GLASS, { depth: 0.12 })),
  SOUTH.slab(u(-18.2), u(-9.8), -0.05, 0.12, DECK + 0.1, ROOF - DECK - 0.1, STONE), SOUTH.slab(u(-9.8), u(-5.8), -0.04, 0.06, DECK + 0.1, ROOF - DECK - 0.5, CHARCOAL), ...gridWindow(SOUTH, u(-7.8), DECK + 0.4, 2.6, 2.9, 2, 1, IRON, GLASS),
  SOUTH.slab(u(-5.8), u(2.6), -0.05, 0.95, 4.6, ROOF - 4.6, STONE), ...gridWindow(SOUTH, u(9.2), 4.8, 12.6, 3.6, 9, 1, IRON, GLASS), SOUTH.slab(u(2.6), u(13.4), -0.05, 0.3, 8.9, ROOF - 8.9, STONE),
  SOUTH.slab(u(-9.4), u(-5.8), -0.5, 0.35, ROOF - 0.06, 0.4, PALE), SOUTH.slab(u(-5.8), u(2.6), -0.5, 1.15, ROOF - 0.06, 0.4, PALE), SOUTH.slab(u(2.6), u(17), -0.5, 0.75, ROOF - 0.06, 0.4, PALE),
];

const ew = ENTRY.W, EL = ew.length;
const wing: RoofPart[] = [
  ...gridWindow(ew, EL / 2, 0.15, EL - 0.7, 3.2, 4, 1, IRON, GLASS, { depth: 0.05 }), ew.slab(0, 0.35, -0.05, 1.1, 0, 3.7, PALE), ew.slab(0, EL, -0.05, 1.1, 3.4, 0.95, PALE),
  ...gridWindow(ew, EL / 2, 4.9, EL - 0.7, 2.4, 4, 1, IRON, GLASS), ew.slab(0, EL, -0.3, 0.5, 7.7, 0.35, PALE),
  ENTRY.N.slab(0, ENTRY.N.length, -0.3, 0.12, 7.7, 0.35, PALE), ...gridWindow(ENTRY.N, ENTRY.N.length - 2.4, 4.9, 3.6, 2.4, 3, 1, IRON, GLASS),
];

const back: RoofPart[] = [
  ...[HALL.N, HALL.S, HALL.W].map((F) => F.slab(0, F.length, -0.04, 0.07, 13.1, P.pavilion.top - 13.1, CHARCOAL)), EAST.slab(3.8, EAST.length, -0.04, 0.07, 13.1, P.pavilion.top - 13.1, CHARCOAL),
  ...[HALL.N, EAST].map((F) => F.slab(0, F.length, -0.04, 0.07, 0, 0.8, CHARCOAL)),
  ...[4, 9.2, 14.4].flatMap((s) => [gridWindow(HALL.N, s, 5.2, 1.6, 2.2, 2, 1, IRON, GLASS), gridWindow(HALL.N, s, 9.4, 1.6, 2.2, 2, 1, IRON, GLASS)]).flat(),
  ...[8, 14, 20, 26].flatMap((s) => [gridWindow(EAST, s, 5.2, 1.6, 2.2, 2, 1, IRON, GLASS), gridWindow(EAST, s, 9.4, 1.6, 2.2, 2, 1, IRON, GLASS)]).flat(),
  EAST.slab(28.6, 32.4, -0.04, 0.09, 0, 3.6, '#777b7c'), EAST.slab(10.4, 11.6, -0.04, 0.1, 0, 2.3, IRON),
  ...[NORTH_W, BACK_W].flatMap((F) => [F.slab(0, F.length, -0.3, 0.12, ROOF - 0.06, 0.4, PALE), ...gridWindow(F, F.length / 2, 8.9, 2, 2.4, 2, 1, IRON, GLASS)]),
  block(box(-4.6, -3.6, -2, 2), ROOF, 0.5, CLEAR), block(box(-3.6, -2.8, 6.6, 8.2), ROOF, 0.7, CHARCOAL), block(box(12.2, 13.2, 6.4, 7.2), P.pavilion.top, 0.6, '#9a6b55'),
  ...[[2, -15], [6, -8], [10, -2], [4, 4]].map(([a, b]) => block(box(a!, a! + 0.5, b!, b! + 0.5), P.pavilion.top, 0.45, '#8d8c88')),
];

const NAME = 'GARDINER MUSEUM', wall = side(at, -24.5, 1.6, -24.5, 8.4), size = 0.36;
const garden: RoofPart[] = [
  wall.slab(0, wall.length, -0.35, 0, 0, 0.95, CONCRETE), ...lettering(wall, (wall.length - textWidth(NAME, size)) / 2, 0.42, size, NAME, IRON, { bold: 0.15, t: -0.01, deep: 0.07 }),
  wall.slab(0.1, wall.length - 0.1, -1.5, -0.35, 0, 0.6, HEDGE), ...[0.5, 1.9, 3.3, 4.7].map((s) => wall.slab(s, s + 0.9, -1.2, -0.5, 0.6, 0.65, GRASS)),
  block(box(-30.4, -30, 12.2, 16.4), 0, 0.9, IRON), block(box(-30, -28.9, 12.4, 16.2), 0, 0.65, HEDGE), ...railing(FRONT.S, 1, 9, 1.6, 0, 0.95, IRON, 1.3), FRONT.S.slab(0.4, 12, 1.8, 2.3, 0, 0.55, CONCRETE),
];

const inside: LocalXZ[] = [at(5, -5)];
export default {
  osm: 'w20252183',
  name: 'Gardiner Museum',
  style: 'blank', wall: STONE, roof: '#7b766c', trim: PALE, glass: GLASS,
  surface: 'stone', mortar: JOINT,
  roofParts: [
    ...fineNear([...front, ...upper, ...southSide, ...wing, ...back, ...garden, ...surround(WEST.N, 0.4, 4.6, 8.6, 12.4, 0.12, 0.1, PALE)]),
    { type: 'parapet', parts: inside, height: 0.25, colour: CHARCOAL },
  ],
} satisfies BuildingProfile;
