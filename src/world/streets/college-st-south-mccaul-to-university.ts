import type { StreetEntry } from '../appearance/street-profile.ts';

const entries: StreetEntry[] = [
  {
    osm: 'w110121064', archetype: 'low-rise', front: [-3.98, -1.75], note: "Queen's Park station, glass shelter",
    wall: '#9fb0aa', roof: '#5f8f86', trim: '#d8d8d2', glass: '#45585a', material: 'glass',
    bands: [
      { to: 0.9, material: 'concrete', colour: '#b9b6ae', window: 'none' },
      { material: 'glass', window: { width: 1.8, height: 1.1 }, floor: 1.2, spacing: 2.0, firstSill: 0.05 },
    ],
    roofShape: { shape: 'side-gable', pitch: 28 },
    doors: [{ at: 30.0, width: 2.2, height: 1.9, colour: '#3c4246', glazed: true, recess: 0.2 }],
  },
];

export default entries;
