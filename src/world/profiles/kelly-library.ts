import type { BuildingProfile } from '../appearance/profile.ts';

const NORTH: [number, number] = [-7, -22];
const STACKS: [number, number] = [0, -2];
const SOUTH: [number, number] = [10, 18];
const HOODS = {
  type: 'windowHoods', width: 1.1, bottomWidth: 0.9, height: 2.3, depth: 0.55, bottomDepth: 0.4, opening: 0.45,
  sill: 0, pane: 1.3, spacing: 1.2, floorHeight: 2.9,
  colour: '#c6bfae',
} as const;
const PIER_BAY = { width: 5.2, height: 3.4, shape: 'rect' } as const;

export default {
  osm: 'w8027952',
  name: 'John M. Kelly Library',
  wall: '#aba493',
  roof: '#5f615e',
  trim: '#3a3631',
  glass: '#2c3338',
  style: 'blank',
  facades: [
    { parts: [NORTH], sides: ['n', 'e', 'w'], window: { shape: 'rect', width: 5.2, height: 1.3, spacing: 6 }, firstSill: 2.1, floorHeight: 4, rows: 1 },
  ],
  doors: [
    { wall: [-27.7, -15.7], ...PIER_BAY },
    { wall: [-21.9, -17.5], ...PIER_BAY },
    { wall: [-16.2, -19.3], ...PIER_BAY },
    { wall: [-10.5, -21.1], ...PIER_BAY },
    { wall: [-4.8, -23], ...PIER_BAY },
  ],
  roofParts: [
    { ...HOODS, parts: [NORTH], walls: [[-7.1, -22.2], [18.6, -23], [-28.9, -8.2]], firstSill: 4.1, rows: 3 },
    { ...HOODS, parts: [SOUTH], walls: [[29, 10.8], [7.5, 24.8], [-18.1, 25.5]], firstSill: 1.7, rows: 3 },
    { type: 'wallRibs', parts: [STACKS], sides: ['n', 'e', 's', 'w'], width: 0.3, depth: 0.2, spacing: 0.75, minLength: 5, colour: '#bcb5a4' },
    { type: 'block', outline: [[-1.8, 5.8], [4.4, 3.8], [6.6, 10.6], [0.4, 12.4]], height: 0.6, colour: '#c8ccce' },
    { type: 'cornice', parts: [NORTH, STACKS, SOUTH], height: 0.35, overhang: 0.15, colour: '#8aa898' },
  ],
} satisfies BuildingProfile;
