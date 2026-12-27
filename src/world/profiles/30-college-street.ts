import type { BuildingProfile, LocalXZ } from '../appearance/profile.ts';


const an = (e: number, d: number): LocalXZ =>
  [+(-6.9 + e * 0.9585 - d * 0.285).toFixed(2), +(16.2 - e * 0.285 - d * 0.9585).toFixed(2)];

const BLOCK = an(3, 5);
const PLANT = [8, -5] as const satisfies LocalXZ;

const FRONT = an(11.6, 0);
const WEST = [-10.6, 3.7] as const satisfies LocalXZ;
const NORTH = [-3.2, -12.1] as const satisfies LocalXZ;

const PRECAST = '#cdc3ad';
const FRAME = '#a08c6b';
const RED = '#8b3b2b';
const LINE = '#b5a98f';

const BAY = 5.55;
const ROWS = { firstSill: 9.2, floorHeight: 3.5, rows: 3 } as const;
const PAIR = { width: 3.5, height: 2.3, depth: 0.12, opening: 3.0, sill: 0.12, spacing: BAY, margin: 0.3, ...ROWS, colour: FRAME } as const;

export default {
  osm: 'w150507905',
  name: '30 College Street',
  wall: PRECAST,
  roof: '#8a8478',
  trim: FRAME,
  glass: '#2a3138',
  surface: 'panel',
  mortar: '#b9ae97',
  style: 'blank',
  doors: [
    { wall: an(3.275, 0), width: 4.3, height: 4.4, shape: 'rect' },
    { wall: an(8.825, 0), width: 4.3, height: 4.4, shape: 'rect' },
    { wall: an(14.375, 0), width: 4.3, height: 4.4, shape: 'rect' },
    { wall: an(19.925, 0), width: 1.8, height: 2.6, shape: 'rect' },
  ],
  roofParts: [
    { type: 'windowHoods', parts: [BLOCK], walls: [FRONT], ...PAIR },
    { type: 'windowHoods', parts: [BLOCK], walls: [WEST, NORTH], ...PAIR },
    { type: 'wallRibs', parts: [BLOCK], walls: [FRONT, WEST, NORTH], width: 0.25, depth: 0.12, spacing: BAY, margin: 1, from: 9.2, to: 11.4, colour: FRAME },
    { type: 'wallRibs', parts: [BLOCK], walls: [FRONT, WEST, NORTH], width: 0.25, depth: 0.12, spacing: BAY, margin: 1, from: 12.7, to: 14.9, colour: FRAME },
    { type: 'wallRibs', parts: [BLOCK], walls: [FRONT, WEST, NORTH], width: 0.25, depth: 0.12, spacing: BAY, margin: 1, from: 16.2, to: 18.4, colour: FRAME },
    { type: 'wallBands', parts: [BLOCK], walls: [FRONT], bands: [[4.6, 5.6]], depth: 0.03, colour: RED },
    { type: 'wallRibs', parts: [BLOCK], walls: [FRONT], width: 1.0, depth: 0.45, spacing: 5.54, from: 0, to: 6.4, colour: PRECAST },
    { type: 'wallBands', parts: [BLOCK], walls: [FRONT, WEST], bands: [[7.35, 7.45], [7.85, 7.95]], depth: 0.03, colour: LINE },
    { type: 'cornice', parts: [BLOCK], height: 0.5, overhang: 0.12, colour: PRECAST },
    { type: 'balustrade', parts: [BLOCK], height: 1.1, spacing: 1.5, colour: '#a9b7ba' },
    { type: 'parapet', parts: [PLANT], height: 0.3, depth: 0.2, colour: PRECAST },
  ],
} satisfies BuildingProfile;
