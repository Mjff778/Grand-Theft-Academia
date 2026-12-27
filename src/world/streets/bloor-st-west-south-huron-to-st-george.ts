import type { StreetEntry } from '../appearance/street-profile.ts';

const entries: StreetEntry[] = [
  {
    osm: 'w27765374', archetype: 'tower', front: [4.24, -17.19], note: '341 Bloor Street West, Senator David A. Croll Apartments',
    wall: '#b6ae9e', roof: '#5a5854', trim: '#c2baaa', glass: '#2e3640',
    bands: [{ material: 'concrete' }],
    roofShape: { shape: 'flat' },
    floors: [{ height: 4.4, sill: 0.3, frame: '#3a3c3a', lintel: 'none', windows: { count: 9, width: 3.4, height: 3.4, panes: [2, 1] } }],
    parts: [
      { type: 'block', outline: [[-13.31, -12.17], [1.58, -16.47], [1.2, -17.77], [-13.69, -13.46]], height: 0.6, y: 3.4, colour: '#2f6a4e' },
      { type: 'block', outline: [[4.46, -17.31], [21.75, -22.31], [21.37, -23.6], [4.08, -18.6]], height: 0.6, y: 3.4, colour: '#2f6a4e' },
    ],
  },
  {
    osm: 'w997288481', archetype: 'low-rise', front: [-0.22, -0.72], note: 'Bloor Street West bus shelter at St. George',
    wall: '#8e9ca2', roof: '#3a3c3e', trim: '#3a3c3e', material: 'glass',
    roofShape: { shape: 'flat' },
    doors: [],
  },
];

export default entries;
