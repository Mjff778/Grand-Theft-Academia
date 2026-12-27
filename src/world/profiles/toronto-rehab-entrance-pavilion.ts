import type { BuildingProfile } from '../appearance/profile.ts';


const FASCIA = '#4a5055';
const CONCRETE = '#b8b3a8';

export default {
  osm: 'w1364399673',
  name: 'Toronto Rehab entrance pavilion',
  wall: FASCIA,
  roof: '#55585b',
  trim: FASCIA,
  glass: '#62737c',
  style: 'blank',
  facades: [
    { window: { shape: 'rect', width: 2.05, height: 2.9, spacing: 2.3, margin: 0.2 }, firstSill: 1.0, floorHeight: 4, rows: 1 },
  ],
  roofParts: [
    { type: 'cornice', parts: [[1.05, -3.53]], height: 0.6, overhang: 0.5 },
    { type: 'block', outline: [[-1.6, -14.9], [5.2, 6.8], [7.44, 6.1], [0.64, -15.6]], height: 0.95, y: 0, colour: '#a9a59c' },
    { type: 'block', outline: [[0.64, -15.6], [7.44, 6.1], [7.78, 5.99], [0.98, -15.71]], height: 1.15, y: 0, colour: CONCRETE },
    { type: 'block', outline: [[-1.6, -14.9], [-0.25, -10.6], [-1.2, -10.3], [-2.55, -14.6]], height: 2.1, y: 3.4, colour: '#a2a7ab' },
    { type: 'block', outline: [[-1.55, -14.95], [-0.2, -10.65], [-0.1, -10.68], [-1.45, -14.98]], height: 1.1, y: 4.25, colour: '#2d5fa5' },
  ],
} satisfies BuildingProfile;
