import type { BuildingProfile, LocalXZ } from '../appearance/profile.ts';


const C = 0.9578, S = 0.2874;
const an = (e: number, s: number): LocalXZ => [+(e * C + s * S).toFixed(2), +(-e * S + s * C).toFixed(2)];
const box = (e0: number, e1: number, s0: number, s1: number): LocalXZ[] => [an(e0, s0), an(e1, s0), an(e1, s1), an(e0, s1)];

const HOUSE = an(-8, 3);
const PORCH = an(9.7, -2.2);
const EAST_BAY = an(11.2, 9.2);

const SW_WEST = an(-13.8, 3.4);
const NW_WEST = an(-11.2, -3.7);
const SW_SOUTH = an(-12.4, 7.5);
const ENTRY = an(-10, 6.8);
const SOUTH = an(-3.5, 7.6);
const BAY_FRONT = an(5, 9.2);
const WING_SOUTH = an(14, 8.2);
const WING_EAST = an(15.5, 4.9);
const NORTH = [an(-5.5, -6.7), an(0, -5.7), an(4, -4.7), an(11.2, 0.3)];

const STONE = '#695a54';
const BRICK = '#7b4434';
const SLATE = '#383b40';
const CREAM = '#d8cfba';
const TIMBER = '#5e3f31';
const TILE = '#8c3d2f';
const CHIMNEY = '#8a4836';
const GLASS = '#2c3237';

const SASH = { shape: 'rect', width: 1.1, height: 1.9, spacing: 3.4, margin: 1.1 } as const;
const UPPER = { firstSill: 1.9, floorHeight: 3.7, rows: 2 } as const;
const BASEMENT = { shape: 'rect', width: 1.0, height: 0.6, spacing: 3.4, margin: 1.1 } as const;
const BAY_SASH = { shape: 'rect', width: 1.5, height: 2.2, spacing: 1.85, margin: 0.4 } as const;

export default {
  osm: 'w22597592',
  name: '65 St. George Street (School of Graduate Studies)',
  wall: STONE,
  roof: SLATE,
  trim: CREAM,
  glass: GLASS,
  surface: 'rough-stone',
  style: 'blank',
  wallColours: [
    { walls: NORTH, colour: BRICK },
    { walls: [WING_SOUTH, WING_EAST], colour: BRICK },
    { parts: [EAST_BAY], colour: BRICK },
    { parts: [PORCH], colour: BRICK },
  ],
  facades: [
    { parts: [HOUSE], window: SASH, ...UPPER },
    { parts: [HOUSE], walls: [SOUTH], window: { shape: 'rect', width: 1.2, height: 1.9, spacing: 3.6, margin: 1.4 }, ...UPPER },
    { parts: [HOUSE], walls: [BAY_FRONT], window: BAY_SASH, firstSill: 1.6, floorHeight: 3.7, rows: 2 },
    { parts: [HOUSE], walls: [WING_SOUTH], window: BAY_SASH, firstSill: 1.6, floorHeight: 3.7, rows: 2 },
    { parts: [EAST_BAY], window: { shape: 'rect', width: 1.3, height: 2.0, spacing: 1.6, margin: 0.3 }, firstSill: 1.3, floorHeight: 3, rows: 1 },
    { parts: [HOUSE], window: BASEMENT, firstSill: 0.3, floorHeight: 1, rows: 1, add: true },
  ],
  doors: [
    { wall: ENTRY, width: 1.5, height: 3.0, shape: 'arch' },
    { wall: an(9.7, -4.7), width: 1.2, height: 2.4, shape: 'rect' },
  ],
  roofParts: [
    { type: 'mansard', outline: box(-11.2, 8.2, -4.7, 7.6), height: 4.3, inset: 4.3, y: 9.5 },
    { type: 'gableRoof', outline: box(-4.2, 0, -6.7, -3.6), height: 2.4, shape: 'hipped', ridge: 'long', overhang: 0.4, y: 9.5 },
    { type: 'gableRoof', outline: box(-14.3, -5.4, -0.7, 7.5), height: 4.4, ridge: 'long', overhang: 0.45, gable: CREAM },
    { type: 'gableRoof', outline: box(-13.8, -9.2, 1.2, 7.5), height: 3.6, ridge: 'long', overhang: 0.4, gable: TILE },
    { type: 'gableRoof', outline: box(-11.6, -3.4, -6.7, -0.9), height: 3.6, ridge: 'long', overhang: 0.4, gable: CREAM },
    { type: 'dormers', at: [an(-7.3, 7.6)], width: 3.4, body: 0.3, gable: 1.7, depth: 2.5, colour: CREAM, window: { width: 1.4, height: 0.9, sill: 0.4 } },
    { type: 'gableRoof', outline: box(2, 8.1, 6, 9.2), height: 2.2, shape: 'hipped', ridge: 'long', overhang: 0.35 },
    { type: 'gableRoof', outline: box(8.2, 15.5, 0.3, 8.2), height: 1.4, shape: 'hipped', ridge: 'long', overhang: 0.8 },
    { type: 'gableRoof', outline: box(9.9, 12.5, 8.2, 10.2), height: 0.7, shape: 'hipped', ridge: 'long', overhang: 0.3 },
    { type: 'parapet', parts: [PORCH], height: 0.3, depth: 0.3, colour: '#bdb4a6' },

    { type: 'wallCladding', parts: [HOUSE], walls: [SW_WEST], from: 5.2, depth: 0.04, colour: CREAM, windows: { ...SASH, ...UPPER } },
    { type: 'wallRibs', parts: [HOUSE], walls: [SW_WEST], width: 0.2, depth: 0.08, spacing: 1.7, margin: 1.0, from: 5.2, colour: TIMBER },
    { type: 'wallBands', parts: [HOUSE], walls: [SW_WEST], bands: [[5.1, 5.35], [9.2, 9.5]], depth: 0.09, colour: TIMBER },
    { type: 'wallCladding', parts: [HOUSE], walls: [SW_SOUTH], from: 5.2, depth: 0.04, colour: BRICK, windows: { ...SASH, ...UPPER } },
    { type: 'wallRibs', parts: [HOUSE], walls: [SW_SOUTH], width: 0.25, depth: 0.08, spacing: 1.6, margin: 0.1, from: 5.2, colour: CREAM },
    { type: 'wallBands', parts: [HOUSE], walls: [SW_SOUTH], bands: [[5.0, 5.3], [7.4, 7.6], [9.1, 9.5]], depth: 0.09, colour: CREAM },
    { type: 'wallCladding', parts: [HOUSE], walls: [...NORTH, WING_SOUTH, WING_EAST], from: 0, to: 1.2, depth: 0.05, colour: STONE, windows: { ...BASEMENT, firstSill: 0.3, floorHeight: 1 } },
    { type: 'wallCladding', parts: [HOUSE], walls: [BAY_FRONT, WING_SOUTH], from: 1.2, depth: 0.05, colour: CREAM, windows: { ...BAY_SASH, firstSill: 1.6, floorHeight: 3.7 } },

    { type: 'block', outline: box(-10.8, -5.6, 6.6, 8.3), height: 3.5, y: 4.4, colour: CREAM },
    { type: 'block', outline: box(-10.2, -6.2, 8.3, 8.36), height: 1.7, y: 5.6, colour: GLASS },
    { type: 'block', outline: box(-5.5, -3.5, 7.5, 8.2), height: 2.4, y: 4.9, colour: CREAM },
    { type: 'block', outline: box(-5.2, -3.8, 8.2, 8.26), height: 1.6, y: 5.3, colour: GLASS },
    { type: 'block', outline: box(10.3, 12.1, 8.2, 8.8), height: 2.0, y: 5.6, colour: CREAM },
    { type: 'block', outline: box(10.5, 11.9, 8.8, 8.86), height: 1.4, y: 5.9, colour: GLASS },

    { type: 'chimney', at: [an(1.5, 7.2)], width: 1.1, depth: 1.2, height: 7.6, colour: CHIMNEY },
    { type: 'block', outline: box(0.9, 2.1, 7.6, 8.1), height: 5.3, y: 4.2, colour: CHIMNEY },
    { type: 'chimney', at: [an(-9.6, 4.4)], width: 1.0, depth: 1.0, height: 5.8, colour: CHIMNEY },
    { type: 'chimney', at: [an(10.3, 1.5)], width: 0.9, depth: 1.0, height: 4.2, colour: CHIMNEY },
  ],
} satisfies BuildingProfile;
