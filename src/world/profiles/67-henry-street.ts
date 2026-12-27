import type { BuildingProfile } from '../appearance/profile.ts';

export default {
  osm: 'w328900138', name: '67 Henry Street',
  wall: '#d7d5ce', roof: '#4c4d4b', trim: '#efeee8', glass: '#2f363b',
  surface: 'painted-brick', mortar: '#bcb9ae',
  facades: [
    { window: { shape: 'rect', width: 0.9, height: 1.45, spacing: 1.95, margin: 0.85 }, firstSill: 0.95, floorHeight: 2.1 },
  ],
} satisfies BuildingProfile;
