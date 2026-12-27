import type { StreetEntry } from '../appearance/street-profile.ts';

const entries: StreetEntry[] = [
  {
    osm: 'w240329313', archetype: 'low-rise', front: [3.77, 12.74], note: 'TTC Orde Substation',
    wall: '#b9b6ae', roof: '#6a6864', trim: '#a5a29a', material: 'panel',
    bands: [{ material: 'panel', mortar: '#a9a69e', window: 'none' }],
    roofShape: { shape: 'flat' },
    doors: [{ at: 5.6, width: 1.1, height: 2.3, colour: '#3a3330', recess: 0.3 }],
    mouldings: { courses: [{ at: 6.2, height: 0.4, out: 0.1, colour: '#c8c5bd' }], cornice: { colour: '#c8c5bd', height: 0.4, out: 0.15 } },
  },
  {
    osm: 'w239515625', archetype: 'low-rise', front: [1.59, 11.5], note: '700 University Avenue, loading dock',
    wall: '#aaa69c', roof: '#5e5c58', trim: '#9a968c', material: 'concrete',
    bands: [{ material: 'concrete', window: 'none' }],
    roofShape: { shape: 'flat' },
    doors: [
      { at: 4.8, width: 6.4, height: 5.0, colour: '#3b3540', recess: 0.3 },
      { at: 12.4, width: 6.6, height: 5.0, colour: '#3b3540', recess: 0.3 },
    ],
    mouldings: { courses: [{ at: 7.4, height: 0.5, out: 0.2, colour: '#b4b0a6' }] },
  },
];

export default entries;
