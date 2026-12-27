import type { BuildingProfile } from '../appearance/profile.ts';

export default {
  osm: 'w328900136', name: '175 College Street',
  wall: '#e7e5df', roof: '#87837c', trim: '#b9b09c', glass: '#242b30',
  surface: 'painted-brick', mortar: '#d3cfc5',
  facades: [
    { window: { shape: 'rect', width: 1.1, height: 1.3, spacing: 3.0 }, firstSill: 1.7, floorHeight: 3.3 },
    { sides: ['n'], window: { shape: 'rect', width: 0.55, height: 4.9, spacing: 0.85, margin: 1.4 }, firstSill: 1.3, floorHeight: 5.3 },
  ],
  doors: [{ wall: [-7.1, -8.0], width: 1.8, height: 2.5, shape: 'rect' }],
  roofParts: [
    { type: 'parapet', parts: [[0, 0]], height: 0.35, depth: 0.25, colour: '#dedbd3' },
    { type: 'cornice', parts: [[0, 0]], height: 0.25, overhang: 0.08, colour: '#d7d3ca' },
  ],
} satisfies BuildingProfile;
