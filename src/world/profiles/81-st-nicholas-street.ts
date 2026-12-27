import type { BuildingProfile, RoofPart } from '../appearance/profile.ts';
import { entry, frontTrim, GLASS, groundWindow, ROOF_Y, upperWindow } from './kit/st-nicholas-warehouse.ts';
import { wallFrame } from './kit/wall-frame.ts';


const BRICK = '#8f5b47';
const RING = '#98674f';
const DARK = '#2b2522';
const GREEN = '#6f8d78';
const IRON = '#1a1a1b';

const F = wallFrame([-15.48, -4.29], [-12.51, 6.1], [0, 0]);
const S = wallFrame([-12.51, 6.1], [6.14, 0.77], [0, 0]);
const UP = wallFrame([-7.24, -6.02], [-4.76, 2.64], [0, 0]);

const parts: RoofPart[] = [
  ...frontTrim(F, BRICK, RING),
  ...groundWindow(F, 1.9, 1.05, 0.95, '#8d8b83', RING), ...groundWindow(F, 8.95, 1.05, 0.95, '#b9b8b2', RING),
  ...entry(F, 5.4, 2.4, RING, IRON),
  ...[2.1, 3.4, 7.4, 8.65].flatMap((s) => upperWindow(F, s, DARK, RING)),
  F.slab(5.0, 5.8, -0.02, 0.07, 4.5, 1.6, '#4a5358'), ...upperWindow(F, 5.4, '#4a5358', RING),
  F.slab(1.4, 4.6, -0.02, 0.22, 4.72, 0.2, GREEN), F.slab(6.2, 9.4, -0.02, 0.22, 4.72, 0.2, GREEN),
  F.slab(4.65, 6.15, 0, 0.55, 4.35, 0.12, DARK),
  ...[4.6, 4.95, 5.3].map((y) => F.slab(4.7, 6.1, 0.46, 0.53, y, 0.05, IRON)),
  ...Array.from({ length: 8 }, (_, i) => F.slab(4.7 + i * 0.19, 4.76 + i * 0.19, 0.46, 0.53, 4.47, 0.85, IRON)),
  ...[4.7, 6.04].flatMap((s) => [F.slab(s, s + 0.06, 0, 0.5, 5.3, 0.05, IRON), F.slab(s, s + 0.06, 0, 0.5, 4.6, 0.05, IRON)]),
  F.slab(5.27, 5.53, -0.5, 1.5, 7.75, 0.3, '#4c443b'),
  ...[9.85, 10.15, 10.4].map((s) => F.slab(s, s + 0.1, 0.0, 0.12, 2.9, 4.0, '#4a3a31')),
  S.window(3.5, 4.8, 1.0, 1.5, DARK, GLASS), S.window(9.0, 4.8, 1.0, 1.5, DARK, GLASS),
  S.slab(0, S.length, -0.2, 0.05, ROOF_Y - 0.05, 0.25, '#2b2e2d'),
  ...[1.6, 4.5, 7.4].map((s) => UP.window(s, 8.1, 1.8, 1.8, '#4a423a', GLASS)),
  { type: 'cornice', parts: [[-1.03, -3.21]], height: 0.3, overhang: 0.35, colour: '#5f4a3a' },
  ...[0.6, 3.2, 5.8, 8.4].flatMap((s) => [UP.slab(s, s + 0.12, 3.0, 3.12, ROOF_Y, 2.1, '#57493a'), UP.slab(s, s + 0.12, 0, 3.2, 9.6, 0.12, '#57493a')]),
  UP.slab(0.4, 8.7, 3.0, 3.12, 9.45, 0.15, '#57493a'), UP.slab(0.4, 8.7, 1.5, 1.6, 9.7, 0.1, '#57493a'),
  ...[8.0, 8.5].map((y) => UP.slab(0.4, 8.7, 3.0, 3.07, y, 0.06, '#57493a')),
  { type: 'parapet', parts: [[-10.64, -0.47], [9.82, 2.01]], height: 0.3, depth: 0.25 },
];

const profile: BuildingProfile = {
  osm: 'w151633612',
  name: '81 St. Nicholas Street',
  wall: BRICK,
  roof: '#6f6a64',
  trim: DARK,
  glass: GLASS,
  style: 'blank',
  surface: 'brick',
  mortar: '#b59a86',
  wallColours: [
    { walls: [[-3.28, 3.46]], colour: '#6b4a3c' },
  ],
  facades: [
    { walls: [[11.47, -6.79]], window: { shape: 'rect', width: 1.0, height: 1.5, spacing: 2.8, margin: 1.2 }, firstSill: 1.3, floorHeight: 3.2, rows: 2 },
    { walls: [[6.8, 3.08]], window: { shape: 'rect', width: 1.0, height: 1.2, spacing: 2.2, margin: 0.8 }, firstSill: 1.4, floorHeight: 3.0, rows: 1 },
  ],
  roofParts: parts,
};

export default profile;
