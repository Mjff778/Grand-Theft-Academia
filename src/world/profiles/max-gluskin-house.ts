import type { BuildingProfile, LocalXZ, RoofPart } from '../appearance/profile.ts';


const an = (e: number, s: number): LocalXZ => [+(e * 0.9588 + s * 0.284).toFixed(2), +(-e * 0.284 + s * 0.9588).toFixed(2)];
const box = (e0: number, e1: number, s0: number, s1: number): LocalXZ[] => [an(e0, s0), an(e1, s0), an(e1, s1), an(e0, s1)];

const TOWER = an(-18.7, 18);
const WEST = an(-20.6, 0);
const CUBE = an(15.5, -11);
const HOUSE = an(17, -2.5);
const REAR = an(6, -0.5);
const LINK = an(15.3, 5.5);
const GEORGIAN = an(10, 14);
const NORTH = an(-5, -10);

const LANE_FACE = an(-25.7, 1);
const WEST_SOUTH = an(-23.8, 17.3);
const WEST_COURT = an(-15.5, 5);
const NORTH_FACE = an(-3, -14.5);
const NORTH_COURT = an(-8, -5.1);
const TOWER_SOUTH = an(-18.7, 20.3);
const TOWER_EAST = an(-15.5, 17.8);
const CUBE_FRONT = an(19.7, -11.2);
const HOUSE_FRONT = an(21.8, -2.4);
const REAR_SOUTH = an(7.9, 3.9);
const REAR_SOUTH_WEST = an(-0.5, 3);
const REAR_WEST = an(-3.9, -0.3);
const LINK_FRONT = an(17.75, 5.4);
const LINK_BACK = an(12.85, 6.2);
const GEORGIAN_WALLS = [an(21.45, 14.2), an(10.6, 19), an(-0.2, 13.6), an(6.3, 8.4)];

const WING_BRICK = '#9b4c33';
const VIC_BRICK = '#86463a';
const GEORGIAN_BRICK = '#9a7459';
const CORTEN = '#a0572b';
const SLATE = '#4b5157';
const WHITE = '#e8e3d8';
const STONE = '#d3cab6';
const LIMESTONE = '#cfc7b5';
const DARK = '#2c3135';
const STEPS = '#a9a397';

const SLITS = { width: 0.8, height: 7.4, spacing: 3.4, margin: 1.5, firstSill: 5.0, floorHeight: 10 } as const;
const slitRule = { window: { shape: 'rect', width: SLITS.width, height: SLITS.height, spacing: SLITS.spacing, margin: SLITS.margin }, firstSill: SLITS.firstSill, floorHeight: SLITS.floorHeight, rows: 1 } as const;
const SASH = { shape: 'rect', width: 1.0, height: 2.1, spacing: 2.2, margin: 0.8 } as const;
const GEORGIAN_SASH = { shape: 'rect', width: 1.15, height: 2.1, spacing: 3.0, margin: 1.2 } as const;

const parapet = (part: LocalXZ): RoofPart => ({ type: 'parapet', parts: [part], height: 0.25, depth: 0.3, colour: '#5e5b58' });

export default {
  osm: 'w22372209',
  name: 'Max Gluskin House',
  wall: WING_BRICK,
  roof: '#5c544f',
  trim: WHITE,
  glass: '#36434c',
  surface: 'brick',
  style: 'blank',
  wallColours: [
    { parts: [HOUSE, REAR], colour: VIC_BRICK },
    { parts: [GEORGIAN], colour: GEORGIAN_BRICK },
    { parts: [CUBE, LINK], colour: DARK },
    { parts: [TOWER], colour: CORTEN },
  ],
  facades: [
    { parts: [WEST], walls: [LANE_FACE], window: { shape: 'rect', width: 1.4, height: 1.8, spacing: SLITS.spacing, margin: SLITS.margin }, firstSill: 1.2, floorHeight: 5, rows: 1 },
    { parts: [WEST], walls: [LANE_FACE], ...slitRule, add: true },
    { parts: [NORTH], walls: [NORTH_FACE], window: { shape: 'rect', width: 1.4, height: 1.8, spacing: SLITS.spacing, margin: SLITS.margin }, firstSill: 1.2, floorHeight: 5, rows: 1 },
    { parts: [NORTH], walls: [NORTH_FACE], ...slitRule, add: true },
    { parts: [WEST], walls: [WEST_COURT], window: { shape: 'rect', width: 2.7, height: 3.3, spacing: 3.0, margin: 0.5 }, firstSill: 0.3, floorHeight: 5, rows: 1 },
    { parts: [WEST], walls: [WEST_COURT], ...slitRule, add: true },
    { parts: [NORTH], walls: [NORTH_COURT], window: { shape: 'rect', width: 2.7, height: 3.3, spacing: 3.0, margin: 0.5 }, firstSill: 0.3, floorHeight: 5, rows: 1 },
    { parts: [NORTH], walls: [NORTH_COURT], ...slitRule, add: true },
    { parts: [TOWER], walls: [TOWER_SOUTH, TOWER_EAST], window: { shape: 'rect', width: 0.8, height: 9, spacing: 20, margin: 0 }, firstSill: 5.5, floorHeight: 12, rows: 1 },
    { parts: [CUBE], walls: [CUBE_FRONT], window: { shape: 'rect', width: 2.6, height: 3.0, spacing: 20, margin: 0 }, firstSill: 0.7, floorHeight: 5, rows: 1 },
    { parts: [LINK], walls: [LINK_FRONT, LINK_BACK], window: { shape: 'rect', width: 1.35, height: 2.7, spacing: 1.6, margin: 0.2 }, firstSill: 0.3, floorHeight: 3.3, rows: 1 },
    { parts: [HOUSE], walls: [HOUSE_FRONT], window: { ...SASH, spacing: 2.0 }, firstSill: 1.9, floorHeight: 3.5, rows: 2 },
    { parts: [REAR], walls: [REAR_SOUTH, REAR_SOUTH_WEST, REAR_WEST], window: SASH, firstSill: 1.9, floorHeight: 3.5, rows: 2 },
    { parts: [GEORGIAN], walls: GEORGIAN_WALLS, window: GEORGIAN_SASH, firstSill: 2.2, floorHeight: 3.4, rows: 2 },
    { parts: [GEORGIAN], walls: GEORGIAN_WALLS, window: { ...GEORGIAN_SASH, height: 0.6, width: 0.9 }, firstSill: 0.45, floorHeight: 5, rows: 1, add: true },
  ],
  doors: [
    { wall: an(21.8, -4.6), width: 1.3, height: 4.2, shape: 'rect' },
    { wall: an(17.75, 5.2), width: 2.2, height: 2.7, shape: 'rect' },
    { wall: an(-18.2, 20.3), width: 1.6, height: 2.8, shape: 'rect' },
  ],
  roofParts: [
    { type: 'wallCladding', parts: [WEST], walls: [WEST_COURT], from: 4.0, depth: 0.08, colour: CORTEN, windows: SLITS },
    { type: 'wallCladding', parts: [NORTH], walls: [NORTH_COURT], from: 4.0, depth: 0.08, colour: CORTEN, windows: SLITS },
    { type: 'wallCladding', parts: [TOWER], walls: [TOWER_SOUTH, TOWER_EAST], from: 0.5, depth: 0.08, colour: CORTEN, windows: { width: 0.8, height: 9, spacing: 20, margin: 0, firstSill: 5.5, floorHeight: 12 } },
    { type: 'windowHoods', parts: [CUBE], walls: [CUBE_FRONT], width: 1.58, height: 3.45, depth: 0.06, opening: 1.42, sill: 0.08, spacing: 1.6, margin: 0.1, firstSill: 4.25, floorHeight: 3.6, rows: 3, colour: DARK, glass: '#7d93a1' },
    { type: 'windowHoods', parts: [LINK], walls: [LINK_FRONT, LINK_BACK], width: 1.58, height: 3.1, depth: 0.06, opening: 1.42, sill: 0.08, spacing: 1.6, margin: 0.1, firstSill: 3.5, floorHeight: 3.3, rows: 2, colour: DARK, glass: '#5c7080' },
    { type: 'wallCladding', parts: [CUBE], walls: [CUBE_FRONT], from: 0, to: 4.0, depth: 0.1, colour: LIMESTONE, windows: { width: 2.6, height: 3.0, spacing: 20, margin: 0, firstSill: 0.7, floorHeight: 5 } },

    { type: 'gableRoof', outline: box(12.9, 21.8, -7.0, 2.4), height: 4.5, shape: 'hipped', ridge: 'long', overhang: 0.4, colour: SLATE },
    { type: 'gableRoof', outline: box(15.0, 21.8, -2.5, 1.9), height: 5.0, ridge: 'long', overhang: 0.4, colour: SLATE, gable: VIC_BRICK },
    { type: 'gableRoof', outline: box(-3.9, 12.9, -5.1, 3.8), height: 4.5, shape: 'hipped', ridge: 'long', overhang: 0.4, colour: SLATE },
    { type: 'dormers', at: [an(21.8, -4.6)], width: 1.7, body: 0.9, gable: 1.3, depth: 2.5, colour: VIC_BRICK, window: { width: 0.85, height: 1.1 } },
    { type: 'dormers', at: [an(0.4, 3.0), an(6.5, 3.8), an(9.9, 3.8)], width: 1.8, body: 0.9, gable: 1.4, depth: 2.5, colour: VIC_BRICK, window: { width: 0.9, height: 1.1 } },
    { type: 'dormers', at: [REAR_WEST], width: 1.8, body: 0.9, gable: 1.4, depth: 2.5, colour: VIC_BRICK, window: { width: 0.9, height: 1.1 } },
    { type: 'chimney', at: [an(13.6, -6.3)], width: 0.9, depth: 1.2, height: 5.8, colour: VIC_BRICK },
    { type: 'chimney', at: [an(1.0, -4.4)], width: 0.9, depth: 1.1, height: 5.3, colour: VIC_BRICK },
    { type: 'block', outline: box(21.8, 22.6, -2.1, 1.5), y: 9.3, height: 0.25, colour: WHITE },
    { type: 'block', outline: box(22.45, 22.6, -2.1, 1.5), y: 9.55, height: 0.9, colour: WHITE },
    { type: 'block', outline: box(21.8, 24.0, -6.0, -3.2), y: 0, height: 1.3, colour: STEPS },
    { type: 'block', outline: box(24.0, 24.7, -5.3, -3.9), y: 0, height: 0.65, colour: STEPS },
    { type: 'block', outline: box(23.5, 23.8, -5.9, -5.6), y: 1.3, height: 2.8, colour: WHITE },
    { type: 'block', outline: box(23.5, 23.8, -3.6, -3.3), y: 1.3, height: 2.8, colour: WHITE },
    { type: 'block', outline: box(21.8, 24.0, -6.1, -3.1), y: 4.1, height: 0.6, colour: WHITE },
    { type: 'block', outline: box(21.8, 24.1, -6.2, -3.0), y: 4.7, height: 0.12, colour: SLATE },

    { type: 'cornice', parts: [GEORGIAN], height: 0.6, overhang: 0.3, colour: STONE },
    parapet(WEST), parapet(NORTH), parapet(TOWER), parapet(CUBE), parapet(LINK),
    { type: 'block', outline: box(-24.6, 10, -13.9, -12.9), height: 0.9, colour: '#d6d6d1' },
    { type: 'block', outline: box(-24.6, -23.6, -12.9, 4), height: 0.9, colour: '#d6d6d1' },
    { type: 'block', outline: box(-22.5, -18.5, -8, -3), height: 1.6, colour: '#c9c6bd' },
  ],
} satisfies BuildingProfile;
