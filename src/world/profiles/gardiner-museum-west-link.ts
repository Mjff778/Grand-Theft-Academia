import type { BuildingProfile } from '../appearance/profile.ts';


export default {
  osm: 'w241962543',
  name: 'Gardiner Museum west link',
  wall: '#cbc5b8',
  roof: '#6d6a65',
  trim: '#3b3f42',
  glass: '#2c3135',
  style: 'blank',
  facades: [
    { window: { shape: 'rect', width: 2.4, height: 1.6, spacing: 2.8 }, firstSill: 3.8, floorHeight: 3, rows: 1 },
  ],
  roofParts: [
    { type: 'parapet', parts: [[0, 0]], height: 0.4, colour: '#e3e0d8' },
  ],
} satisfies BuildingProfile;
