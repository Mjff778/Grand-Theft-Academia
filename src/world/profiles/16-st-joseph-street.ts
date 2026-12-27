import type { BuildingProfile, LocalXZ, RoofPart } from '../appearance/profile.ts';
import { wallFrame } from './kit/wall-frame.ts';


const BRICK = '#6b4b3f';
const STONE = '#c6b28d';
const WHITE = '#e8e6e0';
const GLASS = '#2a3034';

const WEST = wallFrame([-0.4, 25.3], [4.6, 23.8], [0, 0]);
const CENTRE = wallFrame([4.9, 24.7], [12.7, 22.4], [0, 0]);
const EAST = wallFrame([12.4, 21.5], [17.7, 20.0], [0, 0]);
const NORTH = wallFrame([-0.4, -22.7], [-7.5, -20.6], [0, 0]);

const SILLS = [2.0, 4.65, 7.3, 9.95];
const WIN = { width: 1.0, height: 1.45 };

const trim = (f: ReturnType<typeof wallFrame>, s: number, sill: number, w = WIN.width, h = WIN.height): RoofPart[] => [
  f.slab(s - w / 2 - 0.12, s + w / 2 + 0.12, -0.02, 0.1, sill + h, 0.22, STONE),
  f.slab(s - w / 2 - 0.08, s + w / 2 + 0.08, -0.02, 0.12, sill - 0.1, 0.1, STONE),
];

const front: RoofPart[] = [
  ...SILLS.flatMap((y) => [
    WEST.window(3.7, y, WIN.width, WIN.height, WHITE, GLASS), ...trim(WEST, 3.7, y),
    EAST.window(2.1, y, WIN.width, WIN.height, WHITE, GLASS), ...trim(EAST, 2.1, y),
    ...[1.5, CENTRE.length - 1.5].flatMap((s) => trim(CENTRE, s, y)),
  ]),
  CENTRE.window(3.45, 0.2, 2.5, 2.7, '#5a5048', GLASS, { depth: 0.06, bar: 0.1 }),
  CENTRE.slab(2.0, 4.9, -0.02, 1.4, 2.95, 0.25, '#9a9c9c'),
  CENTRE.slab(2.8, 5.4, -0.02, 0.14, 3.25, 1.65, STONE),
  CENTRE.window(4.1, 3.4, 1.3, 1.35, '#5a5048', GLASS, { depth: 0.2 }),
  ...([[6.0, 1.3], [8.6, 1.2], [11.0, 0.6]] as const).flatMap(([y, h]) => [CENTRE.window(4.1, y, 0.85, h, WHITE, GLASS), ...trim(CENTRE, 4.1, y, 0.85, h)]),
];

const irwin: RoofPart[] = [
  NORTH.window(3.7, 1.0, 1.3, 2.3, '#4a4440', GLASS, { depth: 0.06 }),
  NORTH.slab(3.0, 4.4, -0.02, 0.12, 3.3, 0.3, STONE),
  ...NORTH.steps(3.7, 1.8, 1.0, 5, 1.6, '#a8a49c'),
];

const walls = (...points: LocalXZ[]) => points;
const rule = (w: LocalXZ[], spacing: number, firstSill = SILLS[0]!, rows = 4, margin = 0.8) =>
  ({ walls: w, window: { shape: 'rect' as const, width: WIN.width, height: WIN.height, spacing, margin }, firstSill, floorHeight: 2.65, rows });

export default {
  osm: 'w60782174',
  name: '16 St. Joseph Street',
  wall: BRICK,
  roof: '#4a4846',
  trim: WHITE,
  glass: GLASS,
  style: 'blank',
  surface: 'brick',
  mortar: '#8e7c70',
  facades: [
    rule(walls([8.8, 23.6]), CENTRE.length - 3.0, SILLS[0], 4, 0.9),
    rule(walls([-10.6, -20.4], [-4, -21.6], [2.3, -22.6]), 2.5),
    rule(walls([6.1, -19], [16.4, 15.8], [12, 12.6], [4.1, -13.6]), 2.5),
    rule(walls([4.8, 0.5]), 2.3, SILLS[1], 3),
    rule(walls([-5.9, 7.8], [-12, -14.8]), 3.0),
  ],
  roofParts: [
    ...front, ...irwin,
    { type: 'wallCladding', walls: [[4.8, 0.5]], from: 0, to: 3.6, depth: 0.04, colour: '#868a8f' },
    { type: 'wallBands', parts: [[0, 0]], bands: [[4.45, 4.6], [9.6, 9.75], [11.5, 11.95]], depth: 0.05, colour: STONE },
    { type: 'cornice', parts: [[0, 0]], height: 0.35, overhang: 0.25, colour: '#5a463c' },
    { type: 'parapet', parts: [[5.4, 16.6]], height: 0.3, colour: '#5a463c' },
  ],
} satisfies BuildingProfile;
