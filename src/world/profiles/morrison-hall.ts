import type { BuildingProfile, LocalXZ, RoofPart } from '../appearance/profile.ts';
import { lettering, textWidth } from './kit/lettering.ts';
import { MORRISON as P } from './kit/morrison-plan.ts';
import { nearOnly } from './kit/near-only.ts';
import { wallFrame, type WallFrame } from './kit/wall-frame.ts';

const BRICK = '#c9b184', METAL = '#a4abb0', DARK = '#575f67', FRAME = '#454d55', GLASS = '#4d6270', STEEL = '#8c9297';
const JOINT = '#868d92';

const BASE = 7.4, WING = 10.5, FLOOR = 2.89, SILL = 11.2;

const IN = P(-16, -1);
const WEST = wallFrame(P(-27.9, -11.8), P(-27.9, 15.3), IN);
const NORTH = wallFrame(P(30.7, -11.8), P(-27.9, -11.8), IN);
const COURT = wallFrame(P(-3.5, 0.4), P(30.7, 0.4), P(10, -5));
const N1 = wallFrame(P(-7.6, -10.9), P(-24.9, -10.9), IN), S1 = wallFrame(P(-24.9, 8.2), P(-7.6, 8.2), IN);
const N2 = wallFrame(P(-7.6, -9.2), P(-24.9, -9.2), IN), S2 = wallFrame(P(-24.9, 6.9), P(-7.6, 6.9), IN);
const E_NORTH = wallFrame(P(-4.5, -4.1), P(-4.5, -9.2), IN), E_SOUTH = wallFrame(P(-4.5, 6.9), P(-4.5, 1.9), IN);
const mid = (F: WallFrame): LocalXZ => F.at(F.length / 2, 0);

const BAY: LocalXZ = P(-29.2, -1.1), BAY_SIDES: LocalXZ[] = [P(-28.55, -4.4), P(-28.55, 2.2)];
const TOWER: LocalXZ[] = [P(-16, -10.1), P(-16, 7.6), P(-5.5, 5), P(-26, 5), P(-16, -8), P(-17, -3), P(-9, 0)];
const TOP: LocalXZ[] = [P(-17, -3), P(-9, 0)];
const CAP: LocalXZ = P(33, -5);

const metal = (F: WallFrame, spans: [number, number][], y0: number, y1: number, out = 0.1): RoofPart[] => [
  ...spans.map(([a, b]) => F.slab(a, b, -0.05, out, y0, y1 - y0, METAL)),
  ...nearOnly(spans.flatMap(([a, b]) => Array.from({ length: Math.floor((y1 - y0) / 0.96) }, (_, i) => F.slab(a, b, out - 0.1, out + 0.012, y0 + (i + 1) * 0.96 - 0.02, 0.04, JOINT)))),
];
const fins = (F: WallFrame, at: number[], y0: number, y1: number, out: number, w = 0.16): RoofPart[] =>
  at.map((s, i) => F.slab(s - w / 2, s + w / 2, -0.05, out, y0, y1 - y0 + (i % 2 ? 0.45 : 0), '#bcc1c4'));

const longFront = (F: WallFrame, y0: number, y1: number): RoofPart[] => {
  const c = F.length / 2;
  return [
    ...metal(F, [-6.3, -2.1, 2.1, 6.3].map((d) => [c + d - 0.98, c + d + 0.98]), y0, y1 + 0.35),
    ...fins(F, [-4.2, 0, 4.2].map((d) => c + d), y0, y1 + 0.75, 0.42, 0.24),
    ...fins(F, [-7.3, 7.3].map((d) => c + d), y0, y1 + 0.5, 0.3),
  ];
};
const balconettes = (F: WallFrame): RoofPart[] => nearOnly([SILL + FLOOR, SILL + 3 * FLOOR, SILL + 5 * FLOOR].flatMap((y) => [-0.62, 3.58].flatMap((d) =>
  [0.05, 0.25, 0.45, 0.65].map((h) => F.slab(F.length / 2 + d - 0.45, F.length / 2 + d + 0.45, 0.05, 0.42, y + h, 0.06, '#3a4147')))));

const flank = (F: WallFrame, corner: 'left' | 'right', y0: number, rows: number, first: number): RoofPart[] => {
  const L = F.length, at = (d: number): number => (corner === 'left' ? d : L - d);
  const span = (d0: number, d1: number): [number, number] => [Math.min(at(d0), at(d1)), Math.max(at(d0), at(d1))];
  const top = first + (rows - 1) * FLOOR, [s0, s1] = span(0, 1.5), [w0, w1] = span(0, 2.7);
  return [
    ...metal(F, [span(1.5, L)], y0, top - 0.5), ...metal(F, [span(2.7, L)], top - 0.5, top + 2.6),
    F.slab(s0, s1, -0.05, 0.05, y0, top - 0.5 - y0, DARK), F.slab(w0, w1, -0.05, 0.05, top - 0.5, 2.5, DARK),
    ...Array.from({ length: rows - 1 }, (_, k) => F.window(at(0.78), first + k * FLOOR, 1.1, 1.6, FRAME, GLASS, { depth: 0.1 })),
    F.window(at(1.4), top, 2.3, 1.55, FRAME, GLASS, { depth: 0.1, bar: 0.1 }),
  ];
};
const WEST_N = wallFrame(P(-27.9, -9.2), P(-27.9, -4.4), IN), WEST_S = wallFrame(P(-27.9, 2.2), P(-27.9, 6.9), IN);

const BAY_W = 3.6;
const wing = (F: WallFrame, from: number, to: number, count: number): RoofPart[] => {
  const c = (from + to) / 2, at = Array.from({ length: count }, (_, i) => c + (i - (count - 1) / 2) * BAY_W);
  const edges = [from, ...at.flatMap((s) => [s - 0.68, s + 0.68]), to];
  const spans = Array.from({ length: count + 1 }, (_, i): [number, number] => [edges[2 * i]!, edges[2 * i + 1]!]);
  return [
    ...spans.flatMap((s, i) => metal(F, [s], BASE, WING + (i % 2 ? 0.55 : 0.3), i % 2 ? 0.22 : 0.1)),
    ...at.map((s) => F.slab(s - 0.68, s + 0.68, -0.05, 0.06, 9.85, 0.75, DARK)),
    ...nearOnly(fins(F, at.map((s) => s + 0.78), 3.4, WING + 0.75, 0.48)),
    F.slab(from, to, -0.05, 0.14, BASE - 0.1, 0.14, STEEL),
    ...nearOnly(at.map((s) => F.slab(s - 0.16, s + 0.16, -0.05, 0.12, 4.75, 1.3, FRAME))),
  ];
};

const DOOR = 10.65, HALF = 3.5, GLAZED = 2.55, OUT = 1.35;
const jamb = (side: 1 | -1): RoofPart => ({
  type: 'crystal', colour: BRICK,
  corners: [0, 3.72].flatMap((y) => [WEST.at3(DOOR + side * HALF, -0.05, y), WEST.at3(DOOR + side * HALF, OUT, y), WEST.at3(DOOR + side * (GLAZED + 0.3), OUT, y), WEST.at3(DOOR + side * GLAZED, -0.05, y)]),
});
const NAME = 'MORRISON HALL', PITCH = 0.36;
const entrance: RoofPart[] = [
  jamb(-1), jamb(1),
  WEST.slab(DOOR - HALF, DOOR + HALF, -0.05, OUT, 2.8, 0.92, BRICK),
  WEST.slab(DOOR - HALF - 0.03, DOOR + HALF + 0.03, -0.05, OUT + 0.04, 3.72, 0.07, STEEL),
  WEST.slab(DOOR - 2.9, DOOR + 2.9, -0.05, 0.4, 3.79, 0.65, '#2b3034'),
  WEST.slab(DOOR - GLAZED, DOOR + GLAZED, -0.05, 0.1, 0, 2.8, '#2b3034'),
  WEST.window(DOOR - 1.75, 0.08, 1.55, 2.62, FRAME, GLASS, { depth: 0.2 }), WEST.window(DOOR + 1.75, 0.08, 1.55, 2.62, FRAME, GLASS, { depth: 0.2 }),
  WEST.window(DOOR - 0.48, 0.04, 0.95, 2.66, FRAME, GLASS, { depth: 0.22, bar: 0.1 }), WEST.window(DOOR + 0.48, 0.04, 0.95, 2.66, FRAME, GLASS, { depth: 0.22, bar: 0.1 }),
  ...nearOnly([
    ...[-0.1, 0.1].map((d) => WEST.slab(DOOR + d - 0.03, DOOR + d + 0.03, 0.25, 0.34, 0.9, 0.35, '#c3c7c9')),
    WEST.slab(DOOR - 0.92, DOOR + 0.92, 0.2, 0.29, 0.98, 0.07, STEEL),
    ...[...NAME].flatMap((c, i) => lettering(WEST, DOOR + (i - (NAME.length - 1) / 2) * PITCH - textWidth(c, 0.26) / 2, 3.12, 0.26, c, '#5b5a55', { t: OUT, bold: 0.2, deep: 0.05 })),
  ]),
];

const CORNER = NORTH.length;
const cafe: RoofPart[] = [
  ...([[0.72, 0.36], [3.05, 0.36]] as const).flatMap(([y, h]) => [WEST.slab(-0.42, 5.1, -0.05, 0.42, y, h, STEEL), NORTH.slab(CORNER - 8, CORNER + 0.42, -0.05, 0.42, y, h, STEEL)]),
  WEST.slab(4.85, 5.1, -0.05, 0.42, 1.08, 1.97, STEEL), NORTH.slab(CORNER - 8, CORNER - 7.75, -0.05, 0.42, 1.08, 1.97, STEEL),
  WEST.window(2.25, 1.06, 5.2, 2.02, '#33393d', GLASS, { depth: 0.3, bar: 0.05 }), NORTH.window(CORNER - 3.75, 1.06, 8, 2.02, '#33393d', GLASS, { depth: 0.3, bar: 0.05 }),
  ...nearOnly([...[1.45, 3.15].map((s) => WEST.slab(s - 0.03, s + 0.03, 0.25, 0.39, 1.08, 1.97, '#33393d')), ...[2, 4, 6].map((d) => NORTH.slab(CORNER - d - 0.03, CORNER - d + 0.03, 0.25, 0.39, 1.08, 1.97, '#33393d'))]),
];

const FRONT = wallFrame(P(-29.2, -4.4), P(-29.2, 2.2), IN);
const bayBars: RoofPart[] = nearOnly(Array.from({ length: 10 }, (_, k) => 4.9 + k * FLOOR).flatMap((y) => [
  FRONT.slab(0.1, FRONT.length - 0.1, -0.02, 0.07, y + 0.8, 0.07, FRAME),
  ...[1, 3].map((i) => FRONT.slab(FRONT.length / 2 + (i - 2) * 1.29 - 0.52, FRONT.length / 2 + (i - 2) * 1.29 + 0.52, -0.02, 0.07, y + 2, 0.07, FRAME)),
]));

const bayBands: [number, number][] = [[0, 0.42], ...[1, 2, 3, 4, 5].map((k): [number, number] => [k * 2 * FLOOR + 0.1, k * 2 * FLOOR + 0.42]), [31.3, 32]];

export default {
  osm: 'w12874330',
  name: 'Morrison Hall',
  wall: BRICK,
  roof: '#5b5955',
  trim: FRAME,
  glass: GLASS,
  style: 'blank',
  surface: 'brick',
  wallColours: [
    { parts: TOWER, minLength: 0, colour: DARK },
    { parts: TOP, minLength: 0, colour: METAL },
    { walls: [mid(WEST_N), mid(WEST_S)], colour: BRICK },
    { walls: [BAY, ...BAY_SIDES], colour: FRAME },
    { parts: [CAP], colour: FRAME },
  ],
  facades: [
    { walls: [mid(N1), mid(S1)], window: { shape: 'rect', width: 2.1, height: 1.6, spacing: 4.2, margin: 3 }, firstSill: SILL, floorHeight: FLOOR },
    { walls: [mid(N1), mid(S1)], window: { shape: 'rect', width: 1, height: 1.6, spacing: 15.8, margin: 0.2 }, firstSill: SILL, floorHeight: FLOOR, add: true },
    { walls: [mid(N2), mid(S2)], window: { shape: 'rect', width: 2.1, height: 1.6, spacing: 4.2, margin: 3 }, firstSill: 34, floorHeight: FLOOR },
    { walls: [mid(N2), mid(S2)], window: { shape: 'rect', width: 1, height: 1.6, spacing: 15.8, margin: 0.2 }, firstSill: 34, floorHeight: FLOOR, add: true },
    { walls: [P(-26.4, -9.2), P(-26.4, 6.9), P(-6, -9.2), P(-6, 6.9)], window: { shape: 'rect', width: 1.15, height: 1.6, spacing: 1.4, margin: 0.1 }, firstSill: SILL, floorHeight: FLOOR },
    { walls: [P(-3.5, -1.1)], window: { shape: 'rect', width: 1.05, height: 1.5, spacing: 1.35, margin: 0.2 }, firstSill: SILL, floorHeight: FLOOR },
    { walls: [BAY], window: { shape: 'rect', width: 1.04, height: 2.5, spacing: 1.29, margin: 0.05 }, firstSill: 0.5, floorHeight: FLOOR, datum: 'base' },
    { walls: BAY_SIDES, window: { shape: 'rect', width: 0.9, height: 2.5, spacing: 5, margin: 0.05 }, firstSill: 0.5, floorHeight: FLOOR, datum: 'base' },
    { parts: TOP, sides: ['n', 's'], window: { shape: 'rect', width: 1.7, height: 2.1, spacing: 2.4, margin: 0.4 }, firstSill: 40.6, floorHeight: 10, rows: 1 },
    ...([NORTH, COURT] as const).flatMap((F) => { const walls = [F === NORTH ? P(2.9, -11.8) : mid(F)]; return [
      { walls, window: { shape: 'rect' as const, width: 2.5, height: 1.6, spacing: BAY_W, margin: 0.4 }, firstSill: 1.25, floorHeight: 4, rows: 1 },
      { walls, window: { shape: 'rect' as const, width: 1.9, height: 1.2, spacing: BAY_W, margin: 0.7 }, firstSill: 4.8, floorHeight: 4, rows: 1, add: true },
      { walls, window: { shape: 'rect' as const, width: 1.24, height: 2.1, spacing: BAY_W, margin: 1 }, firstSill: 7.7, floorHeight: 4, rows: 1, add: true },
    ]; }),
    { parts: [CAP], window: { shape: 'rect', width: 1.25, height: 2.1, spacing: 1.5, margin: 0.1 }, firstSill: 0.8, floorHeight: 2.4, rows: 4 },
  ],
  roofParts: [
    ...entrance,
    ...cafe,
    WEST.window(1.55, 4.9, 1.1, 1.25, FRAME, GLASS), WEST.window(3.6, 4.9, 1.1, 1.25, FRAME, GLASS),
    WEST.window(17.4, 0.45, 1.75, 4.8, FRAME, GLASS, { depth: 0.1 }),
    ...nearOnly([WEST.slab(16.5, 18.3, 0.05, 0.2, 4.1, 0.08, FRAME), WEST.slab(17.36, 17.44, 0.05, 0.2, 0.5, 3.6, FRAME)]),
    WEST.slab(0, 7.4, -0.05, 0.1, BASE - 0.12, 0.16, STEEL), WEST.slab(14, 27.1, -0.05, 0.1, BASE - 0.12, 0.16, STEEL),
    { type: 'wallBands', walls: [BAY, ...BAY_SIDES], minLength: 0, datum: 'base', bands: bayBands, depth: 0.07, colour: '#59636c' },

    ...bayBars,

    ...flank(WEST_N, 'left', BASE, 10, 8.5), ...flank(WEST_S, 'right', BASE, 10, 8.5),
    ...flank(E_NORTH, 'right', BASE, 9, SILL), ...flank(E_SOUTH, 'left', BASE, 9, SILL),
    ...longFront(N1, WING, 32.8), ...longFront(S1, BASE, 32.9), ...longFront(N2, 32.8, 39.3), ...longFront(S2, 32.9, 39.3),
    ...balconettes(S1), ...balconettes(N1),
    N1.slab(0, N1.length, -0.05, 0.5, 10.5, 0.3, DARK), S1.slab(0, S1.length, -0.05, 0.5, 10.2, 0.4, DARK),

    ...metal(wallFrame(P(-24.9, -11.8), P(-24.9, -10.9), IN), [[0, 0.9]], BASE, WING + 0.3),
    ...wing(NORTH, 0, 55.6, 15), ...wing(COURT, 0, COURT.length, 9),
    NORTH.window(1.1, 0.05, 1.1, 2.4, FRAME, GLASS, { depth: 0.14 }), NORTH.slab(0.2, 2.1, -0.05, 1.3, 2.6, 0.2, '#b7b2a6'),
    { type: 'block', outline: [P(-24.72, -3.6), P(-24.5, -3.6), P(-24.5, 1), P(-24.72, 1)], y: 40.3, height: 3, colour: '#33393d' },

    { type: 'parapet', parts: TOWER, height: 0.4, depth: 0.3, colour: '#b9bfc2' },
    { type: 'parapet', parts: [CAP], height: 0.3, depth: 0.25, colour: '#59636c' },
  ],
} satisfies BuildingProfile;
