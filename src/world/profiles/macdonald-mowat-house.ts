import type { BuildingProfile } from '../appearance/profile.ts';

const HOUSE: [number, number] = [-5, 3];
const WING: [number, number] = [10, -4];
const PALE = '#c3beb3';

export default {
  osm: 'w22597593',
  name: 'Macdonald-Mowat House',
  wall: PALE,
  roof: '#56595d',
  trim: '#ece9e1',
  glass: '#2f363c',
  facades: [
    { parts: [HOUSE], window: { shape: 'arch', width: 1.1, height: 2.2, spacing: 2.6, margin: 1 }, firstSill: 1.3, floorHeight: 3, rows: 3 },
    { parts: [WING], window: { shape: 'rect', width: 1, height: 1.8, spacing: 2.8, margin: 1 }, firstSill: 1, floorHeight: 2.8, rows: 3 },
  ],
  doors: [{ wall: [-13.3, 1.2], width: 1.4, height: 2.8, shape: 'arch' }],
  roofParts: [
    { type: 'cornice', parts: [HOUSE], height: 0.7, overhang: 0.5, colour: '#dedad1' },
    { type: 'cornice', parts: [WING], height: 0.4, overhang: 0.25, colour: '#dedad1' },
    { type: 'chimney', at: [[-13, -1.5], [-10, 10], [0.5, -5.5], [5, 8.5], [12, -9.5]], width: 0.9, depth: 1.5, height: 1.8, colour: PALE },
  ],
} satisfies BuildingProfile;
