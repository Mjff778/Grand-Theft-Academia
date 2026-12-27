import type { BuildingProfile, LocalXZ } from '../appearance/profile.ts';


const an = (e: number, s: number): LocalXZ =>
  [+(-4.2 + e * 0.956 + s * 0.293).toFixed(2), +(-3.26 - e * 0.293 + s * 0.956).toFixed(2)];
const box = (e0: number, e1: number, s0: number, s1: number): LocalXZ[] => [an(e0, s0), an(e1, s0), an(e1, s1), an(e0, s1)];

const BAY = an(4, 0.6);
const HOUSE = an(3, 6);
const WING = an(3, 13);

const DOOR_BAY = an(1.0, 1.2);
const BAY_NW = an(2.51, 0.6);
const BAY_N = an(3.98, 0);
const BAY_NE = an(5.4, 0.6);
const EAST = an(5.9, 6);
const WEST = an(0, 6);
const WING_EAST = an(5.9, 13.2);

const BRICK = '#a65a3c';
const BUFF = '#d6b47a';
const SLATE = '#85858a';
const DARK = '#3a3431';
const DORMER = '#9a948b';

const ARCH = { shape: 'arch', height: 2.2 } as const;
const ROWS = { firstSill: 1.0, floorHeight: 3.5, rows: 2 } as const;

export default {
  osm: 'w336922730',
  name: 'John Irwin House',
  wall: BRICK,
  roof: SLATE,
  trim: BUFF,
  glass: '#262b30',
  surface: 'brick',
  mortar: '#c9b9a4',
  style: 'blank',
  facades: [
    { parts: [BAY], walls: [BAY_N], window: { ...ARCH, width: 1.0, spacing: 2, margin: 0.4 }, ...ROWS, minLength: 1 },
    { parts: [BAY], walls: [BAY_NE], window: { ...ARCH, width: 0.75, spacing: 2, margin: 0.35 }, ...ROWS, minLength: 1 },
    { parts: [BAY], walls: [BAY_NW], window: { ...ARCH, width: 0.75, spacing: 2, margin: 0.35 }, firstSill: 4.5, floorHeight: 3.5, rows: 1, minLength: 1 },
    { parts: [HOUSE], walls: [DOOR_BAY], window: { ...ARCH, width: 0.85, spacing: 2, margin: 0.5 }, firstSill: 4.5, floorHeight: 3.5, rows: 1, minLength: 1 },
    { parts: [HOUSE], walls: [EAST], window: { ...ARCH, width: 0.85, spacing: 2.4, margin: 0.9 }, ...ROWS },
    { parts: [HOUSE], walls: [WEST], window: { ...ARCH, width: 0.85, spacing: 2.4, margin: 0.9 }, ...ROWS },
    { parts: [WING], walls: [WING_EAST], window: { shape: 'rect', width: 0.8, height: 1.6, spacing: 2, margin: 0.8 }, firstSill: 1.0, floorHeight: 3.3, rows: 2 },
  ],
  doors: [
    { wall: an(0.95, 1.2), width: 1.0, height: 2.7, shape: 'arch' },
  ],
  roofParts: [
    { type: 'mansard', outline: box(0, 5.9, 1.2, 11), height: 4.3, inset: 1.1 },
    { type: 'cornice', parts: [HOUSE, BAY], height: 0.45, overhang: 0.35, colour: DARK },
    { type: 'wallBands', parts: [HOUSE, BAY], bands: [[3.85, 4.1]], depth: 0.04, colour: BUFF },
    { type: 'wallRibs', parts: [BAY], walls: [BAY_N], width: 0.35, depth: 0.04, spacing: 1.51, minLength: 1, colour: BUFF },
    { type: 'wallRibs', parts: [BAY], walls: [BAY_NE, BAY_NW], width: 0.35, depth: 0.04, spacing: 1.2, minLength: 1, colour: BUFF },
    { type: 'wallRibs', parts: [HOUSE], walls: [DOOR_BAY], width: 0.35, depth: 0.04, spacing: 1.62, minLength: 1, colour: BUFF },
    { type: 'wallRibs', parts: [HOUSE], walls: [EAST, WEST], width: 0.4, depth: 0.04, spacing: 9.4, colour: BUFF },
    { type: 'dormers', at: [an(3.98, 0)], width: 1.6, body: 1.7, gable: 0.6, depth: 1.2, colour: DORMER, window: { width: 0.9, height: 1.4, sill: 0.25 } },
    { type: 'dormers', at: [an(0.95, 1.2)], width: 1.1, body: 1.4, gable: 0.45, depth: 2.0, colour: DORMER, window: { width: 0.6, height: 1.1, sill: 0.25 } },
    { type: 'dormers', at: [an(5.9, 6.5)], width: 1.2, body: 1.4, gable: 0.45, depth: 2.0, colour: DORMER, window: { width: 0.65, height: 1.1, sill: 0.25 } },
    { type: 'chimney', at: [an(5.3, 9.0)], width: 0.8, depth: 0.7, height: 5.4, colour: '#9a5236' },
    { type: 'parapet', parts: [WING], height: 0.3, depth: 0.25, colour: '#8f8578' },
  ],
} satisfies BuildingProfile;
