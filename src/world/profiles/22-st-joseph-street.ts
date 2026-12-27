import type { BuildingProfile, RoofPart } from '../appearance/profile.ts';
import { wallFrame } from './kit/wall-frame.ts';


const BRICK = '#a65a42';
const PANEL = '#dcd9d1';
const STONE = '#cdbf9f';
const SHINGLE = '#8d8a81';
const COPPER = '#5f8077';
const GLASS = '#2b3236';

const F = wallFrame([-0.5, 9.8], [5.9, 7.7], [0, 0]);
const L = F.length;
const BAY = 2.0, DOOR = 5.4;

const bay: RoofPart[] = [
  {
    type: 'crystal', colour: PANEL, glass: GLASS,
    corners: [0, 3.7].flatMap((y) => [F.at3(BAY - 1.5, 0, y), F.at3(BAY + 1.5, 0, y), F.at3(BAY + 0.95, 0.8, y), F.at3(BAY - 0.95, 0.8, y)]),
    bands: [
      { from: F.at3(BAY, 0.8, 1.95), to: F.at3(BAY, 0.8, 3.45), width: 1.6 },
      { from: F.at3(BAY - 1.22, 0.4, 1.95), to: F.at3(BAY - 1.22, 0.4, 3.45), width: 0.6 },
      { from: F.at3(BAY + 1.22, 0.4, 1.95), to: F.at3(BAY + 1.22, 0.4, 3.45), width: 0.6 },
      { from: F.at3(BAY, 0.8, 0.6), to: F.at3(BAY, 0.8, 1.3), width: 1.1 },
    ],
  },
  {
    type: 'crystal', colour: COPPER,
    corners: [F.at3(BAY - 1.6, 0, 3.7), F.at3(BAY + 1.6, 0, 3.7), F.at3(BAY + 1.02, 0.9, 3.7), F.at3(BAY - 1.02, 0.9, 3.7),
      F.at3(BAY - 1.2, 0, 4.4), F.at3(BAY + 1.2, 0, 4.4), F.at3(BAY + 0.8, 0.15, 4.4), F.at3(BAY - 0.8, 0.15, 4.4)],
  },
];

const upper: RoofPart[] = [1.85, 2.85].flatMap((s) => [
  F.window(s, 4.75, 0.62, 1.55, '#e8e5de', GLASS),
  F.slab(s - 0.42, s + 0.42, -0.03, 0.12, 6.3, 0.28, STONE),
  F.slab(s - 0.4, s + 0.4, -0.03, 0.14, 4.63, 0.12, STONE),
]);

const door: RoofPart[] = [
  F.slab(DOOR - 0.48, DOOR + 0.48, -0.03, 0.06, 0.9, 2.3, '#2a2e2b'),
  F.slab(DOOR - 0.68, DOOR + 0.68, -0.03, 0.1, 3.2, 0.32, STONE),
  ...F.steps(DOOR, 1.2, 0.9, 4, 1.2, '#b8b2a6'),
];

const gable: RoofPart[] = [
  { type: 'gableRoof', outline: F.rect(0, L, -7, 0), height: 4.4, ridge: 'long', overhang: 0.45, gable: SHINGLE, y: 7.6 },
  F.slab(-0.15, L + 0.15, -0.3, 0.35, 7.45, 0.3, '#c2bfb6'),
  F.window(L / 2 + 0.2, 8.35, 1.8, 1.05, '#d6d3ca', GLASS, { bar: 0.1 }),
];

export default {
  osm: 'w103954363',
  name: '22 St. Joseph Street',
  wall: BRICK,
  roof: '#4b4946',
  trim: '#e6e3dc',
  glass: GLASS,
  style: 'blank',
  surface: 'brick',
  mortar: '#c9bfb0',
  facades: [
    { walls: [[-2.8, 2.6]], window: { shape: 'rect', width: 0.9, height: 1.6, spacing: 3.6, margin: 1.5 }, firstSill: 1.5, floorHeight: 3.2, rows: 2 },
    { walls: [[-2, -5.6]], window: { shape: 'rect', width: 0.9, height: 1.5, spacing: 2.4, margin: 1.2 }, firstSill: 1.3, floorHeight: 3.1, rows: 2 },
  ],
  roofParts: [...bay, ...upper, ...door, ...gable],
} satisfies BuildingProfile;
