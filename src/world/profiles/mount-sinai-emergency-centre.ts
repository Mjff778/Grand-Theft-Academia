import type { BuildingProfile } from '../appearance/profile.ts';


const FROST = '#d9e0df';

export default {
  osm: 'w984913864',
  name: 'Mount Sinai Emergency Centre',
  wall: '#8e979a',
  roof: '#77746d',
  trim: '#8e979a',
  glass: FROST,
  style: 'blank',
  facades: [
    { window: { shape: 'rect', width: 2.6, height: 1.6, spacing: 2.9, margin: 0.1 }, firstSill: 1.4, floorHeight: 1.85, rows: 3, datum: 'base' },
  ],
  roofParts: [
    { type: 'wallBands', sides: ['n', 'e', 's', 'w'], bands: [[0, 1.2]], depth: 0.06, datum: 'base', colour: '#c32432' },
    { type: 'colonnade', from: [13.2, 1.4], to: [-10.4, 8.6], count: 3, radius: 0.22, height: 4.6, y: 0, beam: 0.01, colour: '#8e979a' },
    { type: 'parapet', parts: [[0.05, -0.47]], height: 0.5, depth: 0.15, colour: '#8e979a' },
  ],
} satisfies BuildingProfile;
