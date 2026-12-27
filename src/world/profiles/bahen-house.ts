import type { BuildingProfile } from '../appearance/profile.ts';

const HOUSE: [number, number] = [0, 0];

export default {
  osm: 'w20174305',
  name: 'House on St. George Street at the Bahen Centre',
  wall: '#d2bf8e',
  roof: '#4f5257',
  trim: '#f0ede6',
  glass: '#3b4248',
  facades: [
    { window: { shape: 'rect', width: 1, height: 2, spacing: 2.6, margin: 1.2 }, firstSill: 1.4, floorHeight: 3.6, rows: 2 },
    { sides: ['s'], window: { shape: 'arch', width: 0.9, height: 1.6, spacing: 3, margin: 1 }, firstSill: 9, floorHeight: 3, rows: 1, add: true },
  ],
  wallColours: [{ walls: [[-1.4, 5.7], [-2.7, 6.6], [-3.7, 7.5], [-5, 7.3], [-6.4, 7.1]], colour: '#e8e4dc' }],
  doors: [{ wall: [3.8, 1.7], width: 1.1, height: 2.4, shape: 'rect' }],
  roofParts: [
    { type: 'wingRoof', outline: [[-10.2, -2.9], [7.7, -8], [10, 0.1], [-7.8, 5.3]], shape: 'gabled', height: 3, ridge: 'short' },
    { type: 'wingRoof', outline: [[-7.8, 5.3], [-1, 3.3], [-0.4, 5.4], [-7.2, 7.4]], shape: 'gabled', height: 1.1, ridge: 'short' },
  ],
} satisfies BuildingProfile;
