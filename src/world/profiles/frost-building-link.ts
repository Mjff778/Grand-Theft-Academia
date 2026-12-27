import type { BuildingProfile } from '../appearance/profile.ts';


const BAND = '#857d73';
const FLOOR = 3.716;
const bands = Array.from({ length: 6 }, (_, k): [number, number] => [+Math.max(0, k * FLOOR).toFixed(2), +(k * FLOOR + (k === 5 ? 1.45 : 0.82)).toFixed(2)]);

export default {
  osm: 'w991526091',
  name: 'Frost Buildings Link',
  wall: '#c9ccc9',
  roof: '#8d8a83',
  trim: '#c9ccc9',
  glass: '#73837f',
  style: 'blank',
  facades: [{ sides: ['e', 'w'], window: { shape: 'rect', width: 1.4, height: 2.85, spacing: 1.65, margin: 0.2 }, firstSill: 0.85, floorHeight: FLOOR, rows: 5, datum: 'base' }],
  roofParts: [
    { type: 'wallBands', sides: ['e', 'w'], bands, depth: 0.08, colour: BAND, datum: 'base' },
    { type: 'wallBands', sides: ['e', 'w'], bands: [[19.9, 20.1]], depth: 0.16, colour: '#4d4843', datum: 'base' },
  ],
} satisfies BuildingProfile;
