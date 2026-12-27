import type { BuildingProfile, RoofPart } from '../appearance/profile.ts';
import { wallFrame, type WallFrame } from './kit/wall-frame.ts';


const RED = '#a65838';
const BROWN = '#5a3b31';
const GREY = '#7d8790';
const BUFF = '#b9a27c';
const MAROON = '#7a3a3c';
const CREAM = '#e6dcc0';
const WHITE = '#e8e6e0';
const DARK = '#262626';
const GLASS = '#2a3034';

const F7 = wallFrame([13.6, -12.3], [9.02, -10.85], [14, 0]);
const F9 = wallFrame([9.02, -10.85], [4.34, -9.38], [9, 0]);
const F79 = wallFrame([13.6, -12.3], [4.34, -9.38], [9, 0]);
const FS = wallFrame([4.34, -9.38], [1.28, -8.42], [4.5, 0]);
const F11 = wallFrame([0.96, -9.65], [-3, -8.36], [1, 0]);
const F13 = wallFrame([-2.54, -6.6], [-5.03, -5.9], [-1.5, 0]);
const F15 = wallFrame([-5.57, -7.94], [-10.3, -6.45], [-5, 0]);
const F17 = wallFrame([-10.3, -6.45], [-14.98, -4.98], [-10, 2]);
const F19 = wallFrame([-14.98, -4.98], [-19.7, -3.5], [-15, 4]);

function win(F: WallFrame, s: number, y: number, w: number, h: number, frame: string, lintel?: string): RoofPart[] {
  const parts: RoofPart[] = [F.window(s, y, w, h, frame, GLASS), F.slab(s - w / 2 - 0.08, s + w / 2 + 0.08, -0.02, 0.1, y - 0.1, 0.1, lintel ?? '#a8a196')];
  if (lintel) parts.push(F.slab(s - w / 2 - 0.12, s + w / 2 + 0.12, -0.02, 0.08, y + h + 0.02, 0.22, lintel));
  return parts;
}
function skin(F: WallFrame, y0: number, y1: number, colour: string, open: [number, number, number, number][] = []): RoofPart[] {
  const cuts = [...new Set([y0, y1, ...open.flatMap(([, , y, h]) => [y - 0.12, y + h + 0.08])])].filter((y) => y >= y0 && y <= y1).sort((a, b) => a - b);
  const parts: RoofPart[] = [];
  for (let k = 0; k + 1 < cuts.length; k++) {
    const v0 = cuts[k]!, v1 = cuts[k + 1]!;
    const holes = open.filter(([, , y, h]) => y - 0.12 < v1 - 1e-6 && y + h + 0.08 > v0 + 1e-6).sort((a, b) => a[0] - b[0]);
    let u = 0;
    for (const [s, w] of holes) {
      if (s - w / 2 - 0.08 > u) parts.push(F.slab(u, s - w / 2 - 0.08, -0.04, 0.025, v0, v1 - v0, colour));
      u = Math.max(u, s + w / 2 + 0.08);
    }
    if (F.length > u) parts.push(F.slab(u, F.length, -0.04, 0.025, v0, v1 - v0, colour));
  }
  return parts;
}

const h7: RoofPart[] = [
  F7.slab(0.3, 1.2, -0.02, 0.05, 0.1, 2.1, '#7a8a9a'),
  F7.slab(0.15, 1.35, -0.02, 0.1, 2.2, 0.12, WHITE),
  F7.slab(0.15, 0.3, -0.02, 0.1, 0.1, 2.1, WHITE),
  F7.slab(1.2, 1.35, -0.02, 0.1, 0.1, 2.1, WHITE),
  F7.slab(0.1, 1.4, 0, 0.6, 2.5, 0.08, '#5a5a5a'),
  ...win(F7, 3.7, 0.9, 0.45, 1.3, WHITE),
  ...win(F7, 2.25, 3.0, 0.9, 1.4, WHITE),
  F7.slab(1.7, 2.8, -0.02, 0.14, 2.85, 0.15, WHITE),
];
const h9: RoofPart[] = [
  ...win(F9, 1.3, 0.95, 1.4, 1.4, DARK, '#8a5a44'),
  F9.slab(3.65, 4.55, -0.02, 0.05, 0.6, 2.1, '#1e1e1e'),
  ...F9.steps(4.1, 1.2, 0.6, 3, 0.9, '#8a7458'),
  ...win(F9, 0.8, 3.3, 0.55, 1.0, '#e0ddd5', '#8a5a44'),
  ...win(F9, 2.6, 3.3, 0.6, 1.0, '#e0ddd5', '#8a5a44'),
];
const salon: RoofPart[] = [
  { type: 'crystal', colour: DARK, glass: GLASS,
    corners: [0, 3.2].flatMap((y) => [FS.at3(0.1, 0, y), FS.at3(3.1, 0, y), FS.at3(3.1, 0.5, y), FS.at3(0.1, 0.5, y)]),
    bands: [{ from: FS.at3(1.6, 0.5, 0.45), to: FS.at3(1.6, 0.5, 2.95), width: 2.7 }] },
  FS.slab(0, 3.21, 0, 1.1, 3.2, 0.2, '#2a2a2a'),
  FS.slab(0.5, 2.0, 0.5, 0.56, 2.75, 0.35, '#e8e8e4'),
  ...win(FS, 1.6, 3.9, 0.85, 1.6, '#3a3a3a', '#8a5a44'),
  { type: 'dormers', at: [FS.at(1.6, 0)], width: 1.3, body: 0.5, gable: 0.6, depth: 2.0, colour: '#3c3a38', window: { width: 0.7, height: 0.6, glass: GLASS } },
];
const h11: RoofPart[] = [
  F11.slab(0.3, 1.2, -0.02, 0.05, 1.0, 2.2, '#b02a26'),
  ...F11.steps(0.75, 1.2, 1.0, 4, 1.2, '#b8b2a6'),
  ...[1.95, 3.25].flatMap((s) => win(F11, s, 1.5, 0.65, 1.9, '#3a3a3a', '#8a4a34')),
  F11.slab(2.3, 2.9, -0.02, 0.06, 0.2, 0.5, '#3a3a3a'),
  ...[1.3, 2.85].flatMap((s) => win(F11, s, 5.3, 0.75, 1.9, '#3a3a3a', '#8a4a34')),
  ...[1.6, 2.6].map((s) => F11.window(s, 8.7, 0.45, 0.9, WHITE, GLASS)),
  { type: 'gableRoof', outline: F11.rect(0, F11.length, -7.5, 0), height: 3.6, ridge: 'long', overhang: 0.3, gable: RED, y: 8.2 },
];
const h13: RoofPart[] = [
  F13.slab(0.1, 0.75, -0.02, 0.05, 0.1, 2.2, '#1a1a1a'),
  { type: 'crystal', colour: '#2a2a2a', glass: GLASS,
    corners: [0.9, 7.3].flatMap((y) => [F13.at3(0.85, 0, y), F13.at3(2.5, 0, y), F13.at3(2.5, 0.9, y), F13.at3(0.85, 0.9, y)]),
    bands: [
      { from: F13.at3(1.675, 0.9, 1.3), to: F13.at3(1.675, 0.9, 3.3), width: 1.4 },
      { from: F13.at3(1.675, 0.9, 4.8), to: F13.at3(1.675, 0.9, 7.0), width: 1.4 },
    ] },
  F13.slab(0.5, 2.3, -3.5, -1.8, 7.4, 0.7, '#d8dcdc'),
];
const h15w: [number, number, number, number][] = [[1.2, 0.75, 4.6, 1.3], [3.3, 0.75, 4.6, 1.3]];
const h15: RoofPart[] = [
  ...skin(F15, 0, 3.0, '#a89e90', [[3.1, 1.8, 1.1, 1.4]]),
  ...skin(F15, 3.0, 7.0, GREY, h15w),
  F15.slab(0, F15.length, -0.02, 0.08, 2.95, 0.12, WHITE),
  F15.slab(0.4, 1.25, -0.02, 0.05, 0.3, 2.1, '#f0f0ee'),
  F15.slab(0.3, 1.35, -0.02, 0.1, 2.4, 0.15, WHITE),
  ...win(F15, 3.1, 1.1, 1.8, 1.4, WHITE),
  ...h15w.flatMap(([s, w, y, h]) => win(F15, s, y, w, h, WHITE)),
  F15.slab(0, F15.length, -0.3, -0.24, 7.0, 1.1, '#9fb3bd'),
  ...[0.2, F15.length - 0.2].map((s) => F15.slab(s - 0.08, s + 0.08, -3.4, -3.24, 7.0, 2.2, WHITE)),
  ...[0.2, F15.length - 0.2].map((s) => F15.slab(s - 0.08, s + 0.08, -0.5, -0.34, 7.0, 2.2, WHITE)),
  F15.slab(0.1, F15.length - 0.1, -3.4, -0.34, 9.1, 0.12, WHITE),
];
const h17: RoofPart[] = [
  F17.slab(0.18, 1.02, -0.02, 0.05, 0.2, 2.1, '#3a2e26'),
  F17.slab(3.5, 4.3, -0.02, 0.05, 0.2, 2.0, '#3a2e26'),
  ...[0.7, 3.85].flatMap((s) => win(F17, s, 4.4, 0.75, 1.5, '#2a2a2a', '#9a8a6a')),
  F17.slab(0, F17.length, -0.02, 0.15, 6.15, 0.25, '#4a4440'),
];
const h19w: [number, number, number, number][] = [[1.05, 1.05, 4.5, 1.6], [2.9, 1.05, 4.5, 1.6], [1.2, 0.95, 0.9, 1.7]];
const h19: RoofPart[] = [
  ...skin(F19, 0.2, 6.6, MAROON, [...h19w, [3.1, 1.2, 0.15, 2.6]]),
  ...h19w.map(([s, w, y, h]) => F19.window(s, y, w, h, CREAM, GLASS, { bar: 0.14 })),
  F19.slab(2.55, 3.65, -0.02, 0.06, 0.15, 2.5, CREAM),
  F19.slab(2.7, 3.5, -0.02, 0.07, 0.25, 2.25, '#1a1a1a'),
  F19.slab(0.6, 4.2, -0.02, 0.07, 3.75, 0.6, '#161616'),
  F19.slab(-0.05, F19.length, -0.02, 0.4, 6.35, 0.3, '#2e2a28'),
  F19.slab(-0.1, F19.length + 0.3, -1.0, 2.0, 0, 0.15, '#a8a49c'),
];

export default {
  osm: 'w103954460',
  name: '7-19 Irwin Avenue',
  wall: RED,
  roof: '#3e3c3a',
  trim: WHITE,
  glass: GLASS,
  style: 'blank',
  surface: 'brick',
  mortar: '#c9bba8',
  wallColours: [
    { walls: [[11.31, -11.58], [16.6, 6.6]], colour: BROWN },
    { walls: [[-7.93, -7.2], [-3.76, 8.6]], colour: GREY },
    { walls: [[-12.64, -5.72], [-8.46, 10.09]], colour: BUFF },
    { walls: [[-17.34, -4.24], [-12.8, 11.47], [-17.25, 4.3]], colour: MAROON },
  ],
  facades: [
    { walls: [[-17.25, 4.3]], window: { shape: 'rect', width: 0.9, height: 1.3, spacing: 4.0, margin: 3.0 }, firstSill: 4.4, floorHeight: 3.0, rows: 1 },
    { walls: [[16.6, 6.6], [11.97, 8.0], [6.6, 5.3], [3.06, 6.45], [-0.17, 7.47], [-3.76, 8.6], [-8.46, 10.09], [-12.8, 11.47]],
      window: { shape: 'rect', width: 0.8, height: 1.3, spacing: 2.2, margin: 0.8 }, firstSill: 1.0, floorHeight: 2.9, rows: 2 },
  ],
  roofParts: [
    ...h7, ...h9, ...salon, ...h11, ...h13, ...h15, ...h17, ...h19,
    { type: 'gableRoof', outline: F79.rect(0, F79.length, -8.0, 0), height: 2.4, ridge: 'long', overhang: 0.3, y: 5.2 },
    F79.slab(F79.length / 2 - 0.4, F79.length / 2 + 0.4, -5.0, -4.2, 5.2, 3.2, BROWN),
    FS.slab(0, FS.length, -0.02, 0.1, 6.45, 0.15, '#6a4a3a'),
    F13.slab(0, F13.length, -0.02, 0.1, 7.25, 0.15, '#6a4a3a'),
  ],
} satisfies BuildingProfile;
