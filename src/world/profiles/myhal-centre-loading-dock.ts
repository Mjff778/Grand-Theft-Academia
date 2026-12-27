import type { BuildingProfile } from '../appearance/profile.ts';

export default {
  osm: 'w639848940',
  name: 'Myhal Centre Loading Dock',
  wall: '#cfcdc5',
  roof: '#66753f',
  trim: '#5f6266',
  glass: '#3a434a',
  style: 'blank',
  doors: [{ wall: [2.7, 8.9], width: 6.5, height: 4, shape: 'rect' }],
  roofParts: [
    { type: 'parapet', parts: [[0, 0]], height: 0.5, depth: 0.3, colour: '#8c8b86' },
    { type: 'block', outline: [[-0.37, 9.72], [5.75, 7.88], [5.85, 8.22], [-0.27, 10.06]], y: 4, height: 0.9, colour: '#5d8a46' },
  ],
} satisfies BuildingProfile;
