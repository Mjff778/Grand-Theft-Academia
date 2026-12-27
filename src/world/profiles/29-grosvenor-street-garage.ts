import type { BuildingProfile } from '../appearance/profile.ts';


const CONCRETE = '#8e887d';

export default {
  osm: 'w45513922',
  name: 'Grosvenor Street Parking Garage',
  wall: '#25272a',
  roof: '#77746e',
  trim: CONCRETE,
  glass: '#25272a',
  style: 'blank',
  facades: [],
  roofParts: [
    { type: 'wallBands', parts: [[0, 10]], bands: [[0, 0.3], [2.4, 4.0], [5.0, 6.6]], depth: 0.35, colour: CONCRETE },
    { type: 'wallRibs', parts: [[0, 10]], width: 0.6, depth: 0.2, spacing: 7.8, margin: 0.4, from: 0, to: 6.5, colour: CONCRETE },
    { type: 'wallCladding', parts: [[0.1, -1.6], [-18.25, 11.35]], from: 0, depth: 0.05, colour: CONCRETE },
    { type: 'block', outline: [[-22.9, -0.8], [-20.95, -1.3], [-18.15, 8.6], [-19.85, 9.0], [-21.35, 10.7], [-22.3, 4.6]], height: 3.2, y: 0, colour: CONCRETE },
    { type: 'block', outline: [[7.38, -20.87], [7.62, -20.94], [7.34, -21.9], [7.1, -21.83]], height: 3.6, y: 2.4, colour: '#1c1e21' },
  ],
} satisfies BuildingProfile;
