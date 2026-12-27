import type { BuildingProfile } from '../appearance/profile.ts';


type P = [number, number];
const front = (u: number): P => [Math.round((-14.1 + 0.961 * u) * 100) / 100, Math.round((14.0 - 0.2765 * u) * 100) / 100];
const GRENVILLE_WALL: P = [0.1, 9.9];
const CONCRETE = '#7d7062';

export default {
  osm: 'w61760280',
  name: '26 Grenville Street',
  wall: CONCRETE,
  roof: '#56524c',
  trim: '#5e554b',
  glass: '#262b2f',
  style: 'blank',
  facades: [
    { window: { shape: 'rect', width: 1.9, height: 0.8, spacing: 2.2, margin: 0.6 }, firstSill: 6.9, floorHeight: 3, rows: 1 },
  ],
  doors: [10.7, 13.1, 15.5, 17.9, 20.3, 22.7, 25.1, 27.5].map((u) => ({ wall: front(u), width: 2.3, height: 3.8, shape: 'rect' as const })),
  roofParts: [
    { type: 'wallRibs', walls: [GRENVILLE_WALL], width: 0.25, depth: 0.1, spacing: 0.9, margin: 0.3, from: 4.6, to: 6.7 },
    { type: 'wallRibs', sides: ['n', 'e', 'w'], width: 0.25, depth: 0.1, spacing: 0.9, margin: 0.3, from: 0.3, to: 6.7 },
    { type: 'cornice', parts: [[0, 0]], height: 2.0, overhang: 0.45, colour: '#74685b' },
    { type: 'turret', at: [[17.9, 7.4]], radius: 3.0, height: 13.4, cap: 0.3, y: 0, colour: CONCRETE },
    { type: 'block', outline: [[-5.7, -7.8], [7.3, -7.8], [7.3, 3.0], [-5.7, 3.0]], height: 2.4, y: 10.0, colour: '#8a857c' },
    { type: 'block', outline: [[9.9, -8.9], [15.0, -8.9], [15.0, -2.4], [9.9, -2.4]], height: 2.0, y: 10.0, colour: '#7a5a46' },
  ],
} satisfies BuildingProfile;
