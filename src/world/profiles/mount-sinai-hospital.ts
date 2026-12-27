import type { BuildingProfile, FacadeRule, LocalXZ, RoofPart } from '../appearance/profile.ts';


const at = (a: number, b: number): LocalXZ => [+(22.2 - 0.956 * a + 0.294 * b).toFixed(2), +(-51.5 + 0.294 * a + 0.956 * b).toFixed(2)];

const MAIN = at(15, 45);
const WEST = at(65, 30);
const RECESS = at(72.5, 62);
const NORTH_NOTCH = at(43, 14);
const SOUTH_NOTCH = at(43, 74);
const GRID = [MAIN, NORTH_NOTCH, SOUTH_NOTCH];
const WING = [WEST, RECESS];

const CONCRETE = '#a9a18d';
const PRECAST = '#cdc4af';
const MULLION = '#4f5c62';
const CANOPY = '#a7acb1';

const STOREY = 3.95;
const UPPER = 10.4;
const BAY = 4.86;

const gridRules: FacadeRule[] = [
  { parts: GRID, window: { shape: 'rect', width: 3.9, height: 3.4, spacing: BAY, margin: 1 }, firstSill: 0.6, floorHeight: 5, rows: 1 },
  { parts: GRID, window: { shape: 'rect', width: 3.9, height: 3.6, spacing: BAY, margin: 1 }, firstSill: 5.4, floorHeight: 5, rows: 1, add: true },
  { parts: GRID, window: { shape: 'rect', width: 3.9, height: 1.7, spacing: BAY, margin: 1 }, firstSill: UPPER, floorHeight: STOREY, rows: 17, add: true },
];
const spandrels: [number, number][] = [[9.15, 10.3], ...Array.from({ length: 16 }, (_, k): [number, number] => [+(UPPER + 1.75 + k * STOREY).toFixed(2), +(UPPER + STOREY - 0.05 + k * STOREY).toFixed(2)])];

const WING_STOREY = 3.95;
const GLASS_TOP = 51.6;
const wingRules: FacadeRule[] = [
  { parts: WING, window: { shape: 'rect', width: 2.9, height: 3.4, spacing: 3.2, margin: 0.6 }, firstSill: 0.5, floorHeight: 5, rows: 1 },
  { parts: WING, window: { shape: 'rect', width: 2.9, height: 2.6, spacing: 3.2, margin: 0.6 }, firstSill: 4.9, floorHeight: 5, rows: 1, add: true },
  { parts: WING, window: { shape: 'rect', width: 2.9, height: 1.5, spacing: 3.2, margin: 0.6 }, firstSill: 9.6, floorHeight: WING_STOREY, rows: 10, add: true },
  { parts: WING, window: { shape: 'rect', width: 1.45, height: 3.55, spacing: 1.7, margin: 0.1 }, firstSill: GLASS_TOP + 0.2, floorHeight: WING_STOREY, rows: 7, add: true },
];

const column = (p: LocalXZ): RoofPart => ({ type: 'colonnade', from: p, to: [p[0] + 0.01, p[1]], count: 1, radius: 0.5, height: 8.5, y: 0, beam: 0.01, colour: CONCRETE });

export default {
  osm: 'w43805321',
  name: 'Mount Sinai Hospital',
  wall: CONCRETE,
  roof: '#77746d',
  trim: '#8d9295',
  glass: '#5a7880',
  style: 'blank',
  wallColours: [{ parts: WING, colour: PRECAST }],
  facades: [...gridRules, ...wingRules],
  doors: [
    { wall: at(0, 38), width: 3.2, height: 3.0, shape: 'rect' },
    { wall: at(0, 58), width: 2.4, height: 3.0, shape: 'rect' },
    { wall: at(69.6, 60), width: 3.2, height: 3.0, shape: 'rect' },
  ],
  roofParts: [
    { type: 'wallRibs', parts: GRID, width: 0.9, depth: 0.45, spacing: BAY, from: 0.4 },
    { type: 'wallBands', parts: GRID, bands: spandrels, depth: 0.35 },
    { type: 'wallBands', parts: WING, bands: Array.from({ length: 8 }, (_, k): [number, number] => [+(GLASS_TOP - 0.1 + k * WING_STOREY).toFixed(2), +(GLASS_TOP + 0.25 + k * WING_STOREY).toFixed(2)]), depth: 0.04, colour: MULLION },
    { type: 'block', outline: [at(76.8, 15), at(78.5, 15), at(78.5, 24), at(76.8, 24)], height: GLASS_TOP, y: 0, colour: '#2a3237' },
    { type: 'block', outline: [at(-2.9, 12), at(-0.05, 12), at(-0.05, 54), at(-2.9, 54)], height: 1.6, y: 4.3, colour: CANOPY },
    { type: 'block', outline: [at(-2.9, 6), at(-0.05, 6), at(-0.05, 62), at(-2.9, 62)], height: 0.45, y: 0, colour: '#b9b3a6' },
    ...[50, 57, 64, 71].map((b) => column(at(75.4, b))),
    { type: 'parapet', parts: [...GRID, ...WING], height: 1.0, depth: 0.3 },
    { type: 'block', outline: [at(11, 27), at(21, 27), at(21, 38), at(11, 38)], height: 13, colour: '#bcb4a2' },
    { type: 'block', outline: [at(24, 39), at(50, 39), at(50, 50), at(24, 50)], height: 6, colour: '#bcb4a2' },
    { type: 'block', outline: [at(60, 6), at(73, 6), at(73, 22), at(60, 22)], height: 3.5, colour: '#8e9597' },
  ],
} satisfies BuildingProfile;
