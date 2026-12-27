import type { BuildingProfile, LocalXZ } from '../appearance/profile.ts';


const an = (e: number, s: number): LocalXZ => [+(e * 0.9632 + s * 0.2689).toFixed(2), +(-e * 0.2689 + s * 0.9632).toFixed(2)];
const box = (e0: number, e1: number, s0: number, s1: number): LocalXZ[] => [an(e0, s0), an(e1, s0), an(e1, s1), an(e0, s1)];

const HOUSE = an(0, -3);
const ADDITION = an(11, -3);

const FRONT = an(13.9, 2);
const ADD_NORTH = an(11, -7.6);
const ADD_SOUTH = an(7, 11.6);
const HOUSE_NORTH = an(1.4, -8.2);
const HOUSE_WEST = an(-5.5, -4.2);
const WING_WALLS = [an(-10.5, -0.3), an(-15.5, 4.6), an(-11.8, 9.5), an(-8.2, 8.4)];
const SOUTH_RANGE = [an(-1.8, 9.2), an(-6.7, 7.4)];

const HOUSE_BRICK = '#7f4535';
const ADD_BRICK = '#6d4233';
const SLATE = '#3c4146';
const WHITE = '#e4dfd3';
const PANEL = '#ded8ca';
const AWNING = '#a89f88';

const SASH = { shape: 'rect', width: 1.0, height: 1.6, spacing: 2.6, margin: 0.9 } as const;
const STRIP = { spacing: 3.5, margin: 1.4 } as const;

export default {
  osm: 'w22372214',
  name: '162 St. George Street',
  wall: HOUSE_BRICK,
  roof: SLATE,
  trim: WHITE,
  glass: '#2e383f',
  surface: 'brick',
  style: 'blank',
  wallColours: [{ parts: [ADDITION], colour: ADD_BRICK }],
  facades: [
    { parts: [HOUSE], walls: [HOUSE_NORTH, HOUSE_WEST], window: SASH, firstSill: 1.0, floorHeight: 2.9, rows: 3 },
    { parts: [HOUSE], walls: [...WING_WALLS, ...SOUTH_RANGE], window: { ...SASH, height: 1.9, spacing: 2.8 }, firstSill: 1.2, floorHeight: 3.5, rows: 2 },
    { parts: [ADDITION], walls: [FRONT], window: { shape: 'rect', width: 1.4, height: 1.8, spacing: STRIP.spacing, margin: STRIP.margin }, firstSill: 0.8, floorHeight: 3.5, rows: 2 },
    { parts: [ADDITION], walls: [ADD_NORTH, ADD_SOUTH], window: { shape: 'rect', width: 1.4, height: 1.8, spacing: 5, margin: 1.4 }, firstSill: 0.8, floorHeight: 3.5, rows: 2 },
  ],
  doors: [
    { wall: an(13.9, -3.2), width: 1.8, height: 2.4, shape: 'rect' },
  ],
  roofParts: [
    { type: 'mansard', outline: box(-5.5, 9.1, -8.2, 2.5), height: 4.6, inset: 4 },
    { type: 'gableRoof', outline: box(-5.5, 9.1, 2.5, 8.8), height: 3.2, ridge: 'long', overhang: 0.4 },
    { type: 'gableRoof', outline: box(-15.5, -5.5, -0.3, 9.5), height: 3, shape: 'hipped', ridge: 'short', overhang: 0.4 },
    { type: 'dormers', at: [an(-11.8, 9.5)], width: 2.0, body: 0.7, gable: 1.0, depth: 2.4, colour: WHITE, window: { width: 1.3, height: 0.9, sill: 0.15 } },
    { type: 'dormers', at: [HOUSE_WEST], width: 1.8, body: 0.7, gable: 0.9, depth: 2.4, colour: WHITE, window: { width: 1.1, height: 0.9, sill: 0.15 } },
    { type: 'chimney', at: [an(5.5, 5.6)], width: 1.0, depth: 0.9, height: 5, colour: '#72402f' },
    { type: 'chimney', at: [an(-6.9, 3.3)], width: 0.9, depth: 0.9, height: 4.2, colour: '#72402f' },

    { type: 'parapet', parts: [ADDITION], height: 0.3, depth: 0.3, colour: '#cbc3b4' },
    { type: 'balustrade', parts: [ADDITION], height: 1.1, spacing: 1.6, colour: WHITE },
    { type: 'wallRibs', parts: [ADDITION], walls: [FRONT], width: 1.6, depth: 0.05, spacing: STRIP.spacing, margin: 1.3, from: 2.7, to: 4.2, colour: PANEL },
    { type: 'wallRibs', parts: [ADDITION], walls: [FRONT], width: 1.6, depth: 0.05, spacing: STRIP.spacing, margin: 1.3, from: 6.2, to: 7.3, colour: PANEL },
    { type: 'colonnade', from: an(13.4, -7.1), to: an(13.4, -2.0), count: 3, radius: 0.07, height: 2.4, beam: 0.15, colour: WHITE },
    { type: 'colonnade', from: an(9.0, -7.1), to: an(9.0, -2.0), count: 3, radius: 0.07, height: 2.4, beam: 0.15, colour: WHITE },
    { type: 'block', outline: box(8.7, 13.7, -7.4, -1.7), height: 0.15, y: 10.2, colour: '#d5d7d2' },
    { type: 'gableRoof', outline: box(13.9, 16.8, -4.7, -1.7), height: 0.7, ridge: 'long', overhang: 0.05, y: 2.5, colour: AWNING, gable: AWNING },
    { type: 'colonnade', from: an(16.6, -4.6), to: an(16.6, -1.8), count: 2, radius: 0.05, height: 2.5, y: 0, beam: 0.08, colour: '#2d2f31' },
  ],
} satisfies BuildingProfile;
