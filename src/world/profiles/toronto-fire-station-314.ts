import type { CrystalPoint } from '../appearance/parts/crystal.ts';
import type { BuildingProfile, LocalXZ, RoofPart } from '../appearance/profile.ts';
import { rotatedPlan } from './kit/rotated-plan.ts';
import { packWall } from './kit/pack-wall.ts';
import type { WallFrame } from './kit/wall-frame.ts';


const BRICK = '#6a5044';
const STUCCO = '#bcb5a3';
const TIMBER = '#d2ccbc';
const INFILL = '#8f8c7e';
const SHINGLES = '#44474c';
const RED = '#82211f';
const DARK = '#25272a';
const STONE = '#b3aa9a';
const BROWN = '#4b352c';
const COPING = '#2e3032';
const GLASS = '#48525a';

const at = rotatedPlan(16.5);
const HALL = at(0, 10), WING = at(6, 5), PORCH = at(6.2, 10.5), GARAGE = at(0, -10);
const EAVE = 6.2, RISE = 5.4, WING_RISE = 4.3;
const wall = (a0: number, b0: number, a1: number, b1: number, inside: LocalXZ, left = 0, right = 0): WallFrame => packWall(at(a0, b0), at(a1, b1), inside, left, right);
const FRONT = wall(-7.3, 18.9, 4.5, 18.9, HALL, 6, 2), EAST = wall(4.5, 18.9, 4.5, 9, HALL, 1, 1), WEST = wall(-7.3, -2.6, -7.3, 18.9, HALL, -1, -1);
const LANE = wall(7.9, 9, 7.9, 0.2, WING, -5, -3), LANE_REAR = wall(7.8, 0.2, 7.8, -17.55, GARAGE, 6, 1), BACK = wall(7.8, -17.55, -7.4, -17.55, GARAGE, 0, 2);
const box = (a0: number, a1: number, b0: number, b1: number, y: number, height: number, colour: string): RoofPart =>
  ({ type: 'block', outline: [at(a0, b0), at(a1, b0), at(a1, b1), at(a0, b1)], y, height, colour });
const range = (n: number): number[] => Array.from({ length: n }, (_, i) => i);
const board = (F: WallFrame, pts: [number, number][], t0: number, t1: number, colour: string): RoofPart =>
  ({ type: 'crystal', colour, corners: [t0, t1].flatMap((t) => pts.map(([s, y]): CrystalPoint => F.at3(s, t, y))) });

const casement = (F: WallFrame, s: number, y: number, w: number, h: number, lights: number, surround = true): RoofPart[] => {
  const lw = w / lights;
  return [
    ...(surround ? [
      ...[-1, 1].flatMap((side) => range(4).map((i) => {
        const deep = i % 2 ? 0.2 : 0.34, e = s + side * (w / 2), q = e + side * deep;
        return F.slab(Math.min(e, q), Math.max(e, q), -0.03, 0.1, y + (i * h) / 4, h / 4, BRICK);
      })),
      F.slab(s - w / 2 - 0.34, s + w / 2 + 0.34, -0.03, 0.11, y + h, 0.24, BRICK), F.slab(s - w / 2 - 0.3, s + w / 2 + 0.3, -0.03, 0.17, y - 0.14, 0.14, BRICK),
    ] : []),
    {
      type: 'crystal', colour: DARK, glass: GLASS,
      corners: [y, y + h].flatMap((v) => [F.at3(s - w / 2, -0.05, v), F.at3(s + w / 2, -0.05, v), F.at3(s + w / 2, 0.09, v), F.at3(s - w / 2, 0.09, v)]),
      bands: range(lights).map((i) => { const c = s - w / 2 + (i + 0.5) * lw; return { from: F.at3(c, 0.09, y + 0.07), to: F.at3(c, 0.09, y + h - 0.07), width: lw - 0.13 }; }),
    },
    ...range(lights).map((i) => { const c = s - w / 2 + (i + 0.5) * lw; return F.slab(c - 0.02, c + 0.02, 0.05, 0.16, y + 0.07, h - 0.14, DARK); }),
    ...[1, 2].map((k) => F.slab(s - w / 2 + 0.05, s + w / 2 - 0.05, 0.05, 0.155, y + (k * h) / 3 - 0.02, 0.04, DARK)),
  ];
};

const timbered = (F: WallFrame, mid: number, half: number, eave: number, rise: number, from: number, posts: number): RoofPart[] => {
  const reach = (y: number): number => half * (1 - (y - eave) / rise), w = reach(from), top = eave + rise;
  return [
    board(F, [[mid - w, from], [mid + w, from], [mid, top]], -0.05, 0.03, INFILL),
    F.slab(mid - w + 0.12, mid + w - 0.12, -0.05, 0.2, from - 0.1, 0.26, TIMBER),
    ...range(posts).map((i) => {
      const s = mid - w + ((i + 1) * 2 * w) / (posts + 1), h = (1 - Math.abs(s - mid) / half) * rise + eave;
      return board(F, [[s - 0.11, from], [s + 0.11, from], [s - 0.11, h - 0.12], [s + 0.11, h - 0.12]], -0.03, 0.08, TIMBER);
    }),
    ...range(posts + 2).map((i) => { const s = mid - (w - 0.3) + (i * 2 * (w - 0.3)) / (posts + 1); return F.slab(s - 0.1, s + 0.1, -0.03, 0.16, from - 0.32, 0.22, TIMBER); }),
  ];
};
const rakes = (F: WallFrame, mid: number, half: number, eave: number, rise: number, out: number, over = 0.6): RoofPart[] => [-1, 1].map((side) => {
  const k = rise / half, foot = eave - over * k - 0.07;
  return board(F, [[mid + side * (half + over), foot - 0.02], [mid + side * (half + over), foot - 0.3], [mid, eave + rise - 0.09], [mid, eave + rise - 0.43]], out - 0.08, out + 0.02, TIMBER);
});

const DOORS = [3.45, 8.35], DOOR_W = 3.9;
const engineDoor = (s: number): RoofPart[] => [
  FRONT.slab(s - DOOR_W / 2, s + DOOR_W / 2, -0.04, 0.03, 0, 3.75, DARK),
  FRONT.slab(s - DOOR_W / 2 + 0.12, s + DOOR_W / 2 - 0.12, -0.04, 0.07, 0, 3.6, RED),
  {
    type: 'crystal', colour: RED, glass: GLASS,
    corners: [1.75, 2.75].flatMap((y) => [FRONT.at3(s - 1.75, 0, y), FRONT.at3(s + 1.75, 0, y), FRONT.at3(s + 1.75, 0.1, y), FRONT.at3(s - 1.75, 0.1, y)]),
    bands: range(16).map((i) => { const c = s - 1.75 + (i % 8 + 0.5) * 0.4375, y = 1.8 + Math.floor(i / 8) * 0.48; return { from: FRONT.at3(c, 0.1, y), to: FRONT.at3(c, 0.1, y + 0.4), width: 0.34 }; }),
  },
  ...[0.85, 1.65, 2.85].map((y) => FRONT.slab(s - 1.82, s + 1.82, 0, 0.11, y, 0.07, '#651a19')),
  FRONT.slab(s - 0.04, s + 0.04, 0, 0.12, 0.05, 1.65, '#651a19'),
];
const front: RoofPart[] = [
  ...DOORS.flatMap(engineDoor),
  ...[0, 5.4, 10.3].map((s, i) => FRONT.slab(s, [1.5, 6.4, 11.8][i]!, -0.04, 0.1, 0, 0.5, STONE)),
  board(FRONT, [[0.1, 4.05], [11.7, 4.05], [0.1, 4.12], [11.7, 4.12]], 0, 0.95, SHINGLES),
  { type: 'crystal', colour: SHINGLES, corners: [0.1, 11.7].flatMap((s) => [FRONT.at3(s, 0, 4.1), FRONT.at3(s, 1.0, 4.1), FRONT.at3(s, 0, 4.6)]) },
  FRONT.slab(0.1, 11.7, 0.93, 1.02, 3.95, 0.16, TIMBER),
  ...[0.65, 1.15, 5.65, 6.15, 10.65, 11.15].map((s) => board(FRONT, [[s - 0.08, 3.2], [s + 0.08, 3.2], [s - 0.08, 4.05], [s + 0.08, 4.05]], 0, 0.3, TIMBER)),
  ...[0.65, 1.15, 5.65, 6.15, 10.65, 11.15].map((s) => FRONT.slab(s - 0.08, s + 0.08, 0.2, 0.85, 3.8, 0.25, TIMBER)),
  ...[3.2, 5.9, 8.6].flatMap((s) => casement(FRONT, s, 5.75, 1.3, 1.25, 2)),
  ...timbered(FRONT, 5.9, 5.9, EAVE, RISE, 8.6, 8), ...rakes(FRONT, 5.9, 5.9, EAVE, RISE, 0.6),
];

const BAY = { s: 5.5, w: 4.6, out: 0.9, sill: 1.15, top: 2.95 };
const bayBox = (grow: number, y0: number, y1: number, colour: string): RoofPart => board(LANE, [[BAY.s - BAY.w / 2 - grow, y0], [BAY.s + BAY.w / 2 + grow, y0], [BAY.s - BAY.w / 2 - grow, y1], [BAY.s + BAY.w / 2 + grow, y1]], -0.02, BAY.out + grow, colour);
const lane: RoofPart[] = [
  ...casement(EAST, 3.9, 1.0, 1.5, 2.1, 2, false), EAST.slab(3.05, 4.75, -0.03, 0.12, 0.85, 0.15, STONE), EAST.slab(7.2, 8.2, -0.04, 0.06, 0, 2.3, DARK),
  ...casement(WEST, 8.5, 1.1, 1.3, 1.6, 2, false), ...casement(WEST, 14, 1.1, 1.3, 1.6, 2, false), ...casement(WEST, 18, 1.1, 1.3, 1.6, 2, false),
  bayBox(0, 0, BAY.sill, BRICK), bayBox(0.08, BAY.sill, BAY.sill + 0.16, STONE),
  {
    type: 'crystal', colour: DARK, glass: GLASS,
    corners: [BAY.sill + 0.16, BAY.top].flatMap((y) => [LANE.at3(BAY.s - BAY.w / 2, -0.02, y), LANE.at3(BAY.s + BAY.w / 2, -0.02, y), LANE.at3(BAY.s + BAY.w / 2, BAY.out, y), LANE.at3(BAY.s - BAY.w / 2, BAY.out, y)]),
    bands: [
      ...range(5).map((i) => { const s = BAY.s - BAY.w / 2 + (i + 0.5) * (BAY.w / 5); return { from: LANE.at3(s, BAY.out, BAY.sill + 0.28), to: LANE.at3(s, BAY.out, BAY.top - 0.12), width: BAY.w / 5 - 0.24 }; }),
      ...[-1, 1].map((k) => ({ from: LANE.at3(BAY.s + (k * BAY.w) / 2, BAY.out / 2, BAY.sill + 0.28), to: LANE.at3(BAY.s + (k * BAY.w) / 2, BAY.out / 2, BAY.top - 0.12), width: BAY.out - 0.25 })),
    ],
  },
  ...range(5).flatMap((i) => { const s = BAY.s - BAY.w / 2 + (i + 0.5) * (BAY.w / 5); return [LANE.slab(s - 0.015, s + 0.015, BAY.out, BAY.out + 0.07, BAY.sill + 0.28, 1.4, DARK)]; }),
  ...[1, 2, 3].map((k) => LANE.slab(BAY.s - BAY.w / 2 + 0.1, BAY.s + BAY.w / 2 - 0.1, BAY.out, BAY.out + 0.065, BAY.sill + 0.28 + k * 0.36, 0.03, DARK)),
  {
    type: 'crystal', colour: '#4e5557',
    corners: [...[BAY.top, BAY.top + 0.1].flatMap((y) => [LANE.at3(BAY.s - 2.6, -0.02, y), LANE.at3(BAY.s + 2.6, -0.02, y), LANE.at3(BAY.s + 2.6, 1.25, y), LANE.at3(BAY.s - 2.6, 1.25, y)]), LANE.at3(BAY.s - 1.9, -0.02, 3.65), LANE.at3(BAY.s + 1.9, -0.02, 3.65)],
  },
  ...casement(LANE, 5.6, 4.75, 2.3, 1.15, 3),
  ...timbered(LANE, 4.4, 4.4, EAVE, WING_RISE, 7.3, 6), ...rakes(LANE, 4.4, 4.4, EAVE, WING_RISE, 0.6),
  { type: 'crystal', colour: SHINGLES, corners: [at(3.6, 0), at(8.5, 0)].flatMap(([x, z]) => { const [dx, dz] = at(0, 1); return ([[8.6, 6.75], [8.6, 6.5], [12.5, 3.35], [12.5, 3.1]] as const).map(([b, y]): CrystalPoint => [x + dx * b, y, z + dz * b]); }) },
  { type: 'crystal', colour: STUCCO, corners: [4.5, 7.95].flatMap((a) => ([[9, 3.4], [11.8, 3.4], [9, 6.15]] as const).map(([b, y]): CrystalPoint => { const p = at(a, b); return [p[0], y, p[1]]; })) },
  ...[0.75, 1.5, 2.2].map((k): RoofPart => ({ type: 'crystal', colour: TIMBER, corners: [0, 0.08].flatMap((t) => ([[9 + k - 0.1, 3.4], [9 + k + 0.1, 3.4], [9 + k - 0.1, 6.1 - k * 0.98], [9 + k + 0.1, 5.9 - k * 0.98]] as const).map(([b, y]): CrystalPoint => { const p = at(7.93 + t, b); return [p[0], y, p[1]]; })) })),
  ...[[7.55, 11.55], [7.55, 9.25], [4.75, 11.55], [6.15, 11.55]].map(([a, b]) => box(a! - 0.17, a! + 0.17, b! - 0.17, b! + 0.17, 0, 2.95, TIMBER)),
  box(7.6, 7.9, 9.3, 11.8, 0, 1.0, BRICK), box(6.2, 7.9, 11.6, 11.9, 0, 1.0, BRICK), box(7.55, 7.95, 9.3, 11.9, 1.0, 0.1, STONE), box(6.2, 7.95, 11.55, 11.95, 1.0, 0.1, STONE),
  box(4.4, 5.5, 4.7, 5.6, 8, 4.2, BRICK), box(4.3, 5.6, 4.6, 5.7, 11.7, 0.25, '#574137'),
];

const garageDoor = (s: number, w: number, h: number, colour: string, lights: boolean): RoofPart[] => [
  LANE_REAR.slab(s - w / 2 - 0.1, s + w / 2 + 0.1, -0.04, 0.03, 0, h + 0.1, COPING), LANE_REAR.slab(s - w / 2, s + w / 2, -0.04, 0.07, 0, h, colour),
  ...(lights ? [LANE_REAR.window(s, h - 1.0, w - 0.2, 0.45, colour, GLASS, { depth: 0.1, bar: 0.05 }), ...range(7).map((i) => { const c = s - w / 2 + 0.1 + ((i + 1) * (w - 0.2)) / 8; return LANE_REAR.slab(c - 0.04, c + 0.04, 0.05, 0.16, h - 1.0, 0.45, colour); })]
    : range(5).map((i) => LANE_REAR.slab(s - w / 2, s + w / 2, 0.04, 0.09, (i + 1) * (h / 6), 0.03, '#b9bab8'))),
];
const rear: RoofPart[] = [
  LANE_REAR.slab(1.6, 2.6, -0.04, 0.06, 0.1, 2.1, BROWN), LANE_REAR.window(2.1, 2.2, 1.0, 0.6, BROWN, GLASS), LANE_REAR.window(2.1, 1.3, 0.6, 0.75, BROWN, GLASS),
  ...garageDoor(5.6, 2.9, 3.3, BROWN, true), ...garageDoor(9.8, 2.9, 3.3, '#d6d6d2', false), ...garageDoor(14.0, 2.7, 3.3, BROWN, true),
  ...[3.95, 7.35, 8.15, 11.5, 12.45, 15.6].map((s) => LANE_REAR.slab(s - 0.07, s + 0.07, 0.15, 0.3, 0, 1.2, '#c9a63a')),
  BACK.slab(0.8, 1.8, -0.04, 0.06, 0, 2.2, BROWN), ...[3.6, 8.2].flatMap((s) => [BACK.window(s, 1.7, 1.6, 1.7, '#4a4a4c', GLASS), BACK.slab(s - 0.95, s + 0.95, 0, 0.14, 1.55, 0.15, STONE)]),
  { type: 'wallBands', parts: [GARAGE], minLength: 1, bands: [[4.95, 5.2]], depth: 0.12, colour: COPING }, { type: 'wallBands', parts: [GARAGE], minLength: 1, bands: [[3.55, 3.8], [4.45, 4.62]], depth: 0.04, colour: '#5b4338' },
  box(-6, -4, -5.5, -3.2, 5.2, 1.1, '#a9acad'), box(-1.5, 0.2, -9, -7.2, 5.2, 0.9, '#b6b9b9'), box(-6, -3.2, -12.5, -9.5, 5.2, 1.0, '#9ea2a3'),
];

export default {
  osm: 'w216566919',
  name: 'Toronto Fire Station 314',
  style: 'blank', wall: BRICK, roof: SHINGLES, trim: TIMBER, glass: GLASS,
  surface: 'brick', mortar: '#8d7a6c',
  wallColours: [{ parts: [PORCH], colour: TIMBER }],
  roofParts: [
    { type: 'wallCladding', parts: [HALL, WING], minLength: 1, from: 3.75, to: 6.05, depth: 0.04, colour: STUCCO },
    { type: 'gableRoof', outline: [at(-7.3, -2.6), at(4.5, -2.6), at(4.5, 18.9), at(-7.3, 18.9)], height: RISE, ridge: 'long', overhang: 0.6, gable: STUCCO, y: EAVE, colour: SHINGLES },
    { type: 'gableRoof', outline: [at(-2.9, 0.2), at(7.9, 0.2), at(7.9, 9), at(-2.9, 9)], height: WING_RISE, ridge: 'long', overhang: 0.6, gable: STUCCO, y: EAVE, colour: SHINGLES },
    { type: 'dormers', at: [at(4.5, 13), at(-7.3, 8)], width: 2.3, body: 0.7, gable: 1.2, depth: 3, colour: STUCCO, window: { width: 1.3, height: 0.8, sill: 0.1, glass: GLASS } },
    ...front, ...lane, ...rear,
  ],
} satisfies BuildingProfile;
