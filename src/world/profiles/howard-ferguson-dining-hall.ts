import type { BuildingProfile, LocalXZ } from '../appearance/profile.ts';

const HALL: LocalXZ[] = [[-16.2, -1.9], [15.35, -11.3], [19.65, 3.07], [-11.9, 12.5]];

export default {
  osm: 'w13741969',
  name: 'Howard Ferguson Dining Hall',
  wall: '#c4b48e',
  roof: '#7fa596',
  trim: '#ebe8df',
  glass: '#3b424a',
  facades: [
    { sides: ['s', 'e'], window: { shape: 'rect', width: 1.8, height: 4, spacing: 4.4, margin: 1.5 }, firstSill: 1.9, floorHeight: 4.3, rows: 1 },
    { sides: ['n', 'w'], window: { shape: 'rect', width: 1.2, height: 1.6, spacing: 3.6, margin: 1.2 }, firstSill: 2.6, floorHeight: 4, rows: 1 },
  ],
  doors: [{ wall: [-15.9, 15.4], width: 2, height: 2.8, shape: 'rect' }],
  roofParts: [
    { type: 'gableRoof', outline: HALL, height: 4.2, ridge: 'long', overhang: 0.3, y: 6.9 },
    { type: 'parapet', parts: [[-3, -10]], height: 0.3, depth: 0.25, colour: '#d6cdb8' },
  ],
} satisfies BuildingProfile;
