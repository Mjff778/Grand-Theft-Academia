import type { BuildingProfile, LocalXZ } from '../appearance/profile.ts';


const STRIP: LocalXZ = [0, 33.3];
const SLAB: LocalXZ = [20, -15];
const BAR: LocalXZ = [-10, 25];
const LOBBY: LocalXZ = [36, 27];
const NORTH_BAND: LocalXZ = [-15, -31];
const MIDDLE: LocalXZ = [-8, -6];
const DOCK: LocalXZ = [-38, -5];
const PODIUM = [NORTH_BAND, MIDDLE, DOCK];

const BRICK = '#d3c6a5';
const PRECAST = '#d0c9b8';
const PODIUM_WALL = '#c4bcab';
const METAL = '#4d535a';
const BAYS = '#59636b';

const along: LocalXZ = [-0.956, 0.292];
const out: LocalXZ = [0.292, 0.956];
const on = (p: LocalXZ, s: number, o: number): LocalXZ => [+(p[0] + along[0] * s + out[0] * o).toFixed(2), +(p[1] + along[1] * s + out[1] * o).toFixed(2)];
const EAST_END: LocalXZ = [22.39, 29.65];
const WEST_END: LocalXZ = [-23.11, 43.55];

const dock = (t: number, o = 0): LocalXZ => [+(-33.11 - 0.297 * t - 0.954 * o).toFixed(2), +(15.75 - 0.954 * t + 0.297 * o).toFixed(2)];

const STOREY = 3.45;

export default {
  osm: 'w43805957',
  name: 'Toronto Rehab University Centre',
  wall: BRICK,
  roof: '#7a7770',
  trim: '#ece8de',
  glass: '#46535b',
  style: 'blank',
  wallColours: [
    { parts: [BAR, STRIP, LOBBY], colour: PRECAST },
    { parts: PODIUM, colour: PODIUM_WALL },
  ],
  facades: [
    { parts: [SLAB], window: { shape: 'rect', width: 2.5, height: 1.55, spacing: 3.75, margin: 1 }, firstSill: 5.6, floorHeight: STOREY, rows: 10 },
    { parts: [SLAB], window: { shape: 'rect', width: 2.5, height: 1.0, spacing: 3.75, margin: 1 }, firstSill: 40.9, floorHeight: 4, rows: 1, add: true },
    { parts: [SLAB], window: { shape: 'rect', width: 2.5, height: 2.3, spacing: 3.75, margin: 1 }, firstSill: 1.2, floorHeight: 4, rows: 1, add: true },
    { parts: [BAR], window: { shape: 'rect', width: 1.5, height: 1.7, spacing: 3.0, margin: 1 }, firstSill: 6.6, floorHeight: 3.6, rows: 11 },
    { parts: [BAR], sides: ['s'], window: { shape: 'rect', width: 3.4, height: 3.3, spacing: 3.7, margin: 1 }, firstSill: 0.3, floorHeight: 4, rows: 1, add: true },
    { parts: [STRIP], sides: ['s'], window: { shape: 'rect', width: 2.8, height: 4.6, spacing: 3.05, margin: 3 }, firstSill: 0.6, floorHeight: 5, rows: 1, datum: 'base' },
    { parts: [STRIP], sides: ['s'], window: { shape: 'rect', width: 2.7, height: 2.0, spacing: 3.0, margin: 1 }, firstSill: 36.3, floorHeight: 4, rows: 1, datum: 'base', add: true },
    { parts: [LOBBY], window: { shape: 'rect', width: 2.5, height: 3.2, spacing: 2.8, margin: 0.4 }, firstSill: 0.4, floorHeight: 5, rows: 1 },
    { parts: [NORTH_BAND], window: { shape: 'rect', width: 1.8, height: 1.4, spacing: 3.0, margin: 1 }, firstSill: 5.0, floorHeight: 3.8, rows: 2 },
    { parts: [MIDDLE], window: { shape: 'rect', width: 1.6, height: 1.5, spacing: 3.2, margin: 1 }, firstSill: 8.5, floorHeight: 3.6, rows: 2 },
  ],
  doors: [
    { wall: [5, 28.69], width: 3.6, height: 3.0, shape: 'rect' },
    { wall: dock(14), width: 4.2, height: 4.2, shape: 'rect' },
    { wall: dock(19), width: 4.2, height: 4.2, shape: 'rect' },
    { wall: dock(24), width: 4.2, height: 4.2, shape: 'rect' },
  ],
  roofParts: [
    { type: 'wallRibs', parts: [SLAB], width: 0.3, depth: 0.03, spacing: 3.75, margin: 2.1, from: 1.0, to: 42.2 },
    {
      type: 'windowHoods', parts: [STRIP], sides: ['s'], width: 4.3, height: 1.6, depth: 0.55, opening: 3.95, sill: 0.1,
      spacing: 4.6, margin: 8, firstSill: 7.6, floorHeight: 1.75, rows: 16, datum: 'base', glass: '#566a78', colour: BAYS,
    },
    { type: 'wallBands', parts: [STRIP], sides: ['s'], bands: [[2.0, 2.18], [3.4, 3.58]], depth: 0.3, datum: 'base', colour: BAYS },
    { type: 'colonnade', from: on(EAST_END, 4, -0.7), to: on(WEST_END, -4, -0.7), count: 6, radius: 0.45, height: 5.5, y: 0, beam: 0.01, colour: '#cfc8b8' },
    { type: 'block', outline: [on(WEST_END, 0, 0.4), on(WEST_END, -4.8, 0.4), on(WEST_END, -4.8, -5.4), on(WEST_END, 0, -5.4)], height: 47, y: 0, colour: METAL },
    { type: 'block', outline: [on(EAST_END, 0.1, 0.4), on(EAST_END, 3.6, 0.4), on(EAST_END, 3.6, -5.4), on(EAST_END, 0.1, -5.4)], height: 46.5, y: 0, colour: METAL },
    { type: 'wallCladding', parts: [BAR], sides: ['w'], from: 0, to: 14, depth: 0.06, colour: METAL },
    { type: 'block', outline: [dock(10), dock(30), dock(30, 2.9), dock(10, 2.9)], height: 0.9, y: 4.6, colour: '#bdb6a8' },
    { type: 'parapet', parts: [SLAB, BAR, STRIP, LOBBY, ...PODIUM], height: 0.9, depth: 0.3 },
    { type: 'block', outline: [[13, -25], [24, -28], [30, -8], [19, -5]], height: 6, colour: '#c9bea3' },
    { type: 'block', outline: [[-15, 22], [10, 15], [12, 22], [-13, 29]], height: 3.5, colour: '#a9a69f' },
  ],
} satisfies BuildingProfile;
