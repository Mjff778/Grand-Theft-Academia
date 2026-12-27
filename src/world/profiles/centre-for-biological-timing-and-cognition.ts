import type { BuildingProfile } from '../appearance/profile.ts';

const GREY_BRICK = '#5f6164';
const huron = (d: number): [number, number] => [-23.2 + 0.2611 * d, -0.5 + 0.9682 * d];

export default {
  osm: 'w13742114',
  name: 'Centre for Biological Timing and Cognition',
  wall: '#dde2e1',
  roof: '#56575a',
  trim: '#c4cacb',
  glass: '#62727a',
  facades: [
    { sides: ['w'], window: { shape: 'rect', width: 3.2, height: 1.5, spacing: 3.5, margin: 0.6 }, firstSill: 7, floorHeight: 4.1, rows: 2 },
  ],
  doors: [
    ...[0, 1, 2].map((i) => ({ wall: huron(1.5 + i * 1.7), width: 1.6, height: 6, shape: 'rect' as const })),
    { wall: huron(7.5), width: 2.2, height: 2.7, shape: 'rect' },
  ],
  wallColours: [{ sides: ['n', 'e', 's'], colour: GREY_BRICK }],
  roofParts: [
    { type: 'parapet', height: 0.5, depth: 0.3, parts: [[0, 0]], colour: '#e6eae9' },
  ],
} satisfies BuildingProfile;
