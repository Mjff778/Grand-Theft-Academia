import type { BuildingProfile, RoofPart } from '../appearance/profile.ts';
import { entry, frontTrim, GLASS, groundWindow, ROOF_Y, upperWindow } from './kit/st-nicholas-warehouse.ts';
import { wallFrame } from './kit/wall-frame.ts';


const BRICK = '#8f4e3a';
const RING = '#9a5a42';
const BLUE = '#3f56b8';
const SLATE = '#4b515d';

const F = wallFrame([-14.76, -1.6], [-11.56, 9.63], [0, 0]);
const N = wallFrame([10.73, -8.86], [-14.76, -1.6], [0, 0]);

const parts: RoofPart[] = [
  ...frontTrim(F, BRICK, RING),
  F.slab(0, 0.5, -0.03, 0.12, 0, 1.75, SLATE),
  F.slab(0.5, 1.5, -0.02, 0.07, 0.1, 2.75, BLUE), F.slab(0.6, 1.4, -0.02, 0.1, 0.1, 2.6, '#24262b'), F.slab(0.35, 1.65, -0.02, 0.07, 2.85, 0.5, RING),
  ...groundWindow(F, 2.85, 1.6, 0.85, BLUE, RING), ...groundWindow(F, 9.1, 1.6, 0.85, BLUE, RING),
  ...[2.85, 9.1].flatMap((s) => [-1, 0, 1].map((d): RoofPart => ({
    type: 'crystal', colour: BLUE,
    corners: [0, 0.07].flatMap((t) => [F.at3(s - 0.03, t, 2.75), F.at3(s + 0.03, t, 2.75), F.at3(s + d * 0.5 + 0.03, t, d === 0 ? 3.38 : 3.22), F.at3(s + d * 0.5 - 0.03, t, d === 0 ? 3.38 : 3.22)]),
  }))),
  ...entry(F, 5.95, 2.5, RING, '#9a9c9e'),
  ...[2.75, 3.95, 5.45, 6.65, 8.15, 9.35].flatMap((s) => upperWindow(F, s, BLUE, RING)),
  F.slab(2.0, 10.3, -0.02, 0.22, 4.72, 0.2, '#2a2d2c'),
  ...[4.0, 7.5, 11.0].map((s) => N.window(s, 4.6, 0.8, 1.2, '#5d636e', GLASS)),
  ...[5.5, 9.5].map((s) => N.window(s, 1.6, 0.9, 0.9, '#5d636e', GLASS)),
  N.slab(0, N.length, -0.2, 0.06, ROOF_Y - 0.05, 0.3, '#2b2e33'),
  { type: 'block', outline: [[3.95, -1.63], [11.45, -3.76], [13.15, 2.2], [5.65, 4.34]], y: 8.9, height: 1.2, colour: '#6a5d4d' },
  ...Array.from({ length: 9 }, (_, i): RoofPart => {
    const u = i / 9, a = [4.09 + 7.11 * u, -1.87 + -2.03 * u];
    const d: [number, number] = [1.81, 6.35];
    return { type: 'block', outline: [[a[0]!, a[1]!], [a[0]! + 0.35, a[1]! - 0.1], [a[0]! + d[0] + 0.35, a[1]! + d[1] - 0.1], [a[0]! + d[0], a[1]! + d[1]]], y: 10.1, height: 0.15, colour: '#8a7a64' };
  }),
  ...[[-8.15, -0.68], [-2.17, 2.09]].map(([x, z]): RoofPart => ({ type: 'block', outline: [[x! - 0.8, z! - 0.8], [x! + 0.8, z! - 0.8], [x! + 0.8, z! + 0.8], [x! - 0.8, z! + 0.8]], y: ROOF_Y, height: 1.0, colour: '#b4b5b2' })),
  { type: 'parapet', parts: [[-6.91, 1.88], [7.52, -2.23]], height: 0.3, depth: 0.25 },
];

const profile: BuildingProfile = {
  osm: 'w97333670',
  name: '85 St. Nicholas Street',
  wall: BRICK,
  roof: '#77787a',
  trim: BLUE,
  glass: GLASS,
  style: 'blank',
  surface: 'brick',
  mortar: '#ab8875',
  wallColours: [
    { walls: [[-2.64, -5.05], [6.01, -7.52]], colour: SLATE },
  ],
  facades: [
    { walls: [[12.32, -3.28]], window: { shape: 'rect', width: 1.0, height: 1.5, spacing: 2.8, margin: 1.2 }, firstSill: 1.3, floorHeight: 3.4, rows: 2 },
  ],
  roofParts: parts,
};

export default profile;
