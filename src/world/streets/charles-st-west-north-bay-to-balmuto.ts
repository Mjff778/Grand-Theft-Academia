import type { StreetEntry } from '../appearance/street-profile.ts';

const PLANT = '#8e8a82';

const entries: StreetEntry[] = [
  {
    osm: 'w204486949', archetype: 'tower', front: [-19.15, 2.7], note: '44 Charles Street West, Charles West',
    wall: '#b4ac9e', roof: '#6a665f', trim: '#cfc8bb', glass: '#323c42', material: 'concrete',
    bands: [{ material: 'concrete', colour: '#b4ac9e', window: { width: 2.3, height: 1.5 }, floor: 2.85, spacing: 3.6, firstSill: 1.0 }],
    roofShape: { shape: 'flat' },
    parts: [
      { type: 'block', outline: [[-0.39, -18.27], [1.31, -12.57], [-10.29, -9.07], [-11.99, -14.87]], y: 152.8, height: 5.4, colour: PLANT },
      { type: 'block', outline: [[14.81, -15.57], [12.61, -22.87], [20.01, -25.07], [22.21, -17.77]], y: 152.8, height: 7.9, colour: PLANT },
      { type: 'block', outline: [[-29.39, -10.37], [-12.19, -15.37], [-10.09, -8.47], [-27.29, -3.37]], y: 152.8, height: 8.4, colour: PLANT },
    ],
  },
];

export default entries;
