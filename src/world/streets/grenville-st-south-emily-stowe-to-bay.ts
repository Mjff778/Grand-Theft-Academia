import type { StreetEntry } from '../appearance/street-profile.ts';

const CONCRETE = '#a9a69f';
const AGGREGATE = '#6d6c68';
const FRAME = '#3b3e40';
const FINS = [4.8, 10.1, 15.5, 20.9, 26.1, 31.4, 36.7];
const BAYS = [2.4, 7.45, 12.8, 18.2, 23.5, 28.75, 34.05];

const office = {
  height: 3.8, sill: 1.3, frame: FRAME, lintel: 'none' as const,
  windows: BAYS.map((at) => ({ at, width: 4.2, height: 1.7, panes: [4, 1] as [number, number] })),
};

const entries: StreetEntry[] = [
  {
    osm: 'w61760168', archetype: 'tower', front: [9.6, -18.9], note: '77 Grenville Street',
    wall: CONCRETE, roof: '#5d5b57', trim: '#bdbab3', glass: '#3a454c', material: 'concrete',
    bands: [
      { to: 5.0, material: 'rough-stone', colour: AGGREGATE, mortar: '#5c5b58', window: 'none' },
      { material: 'concrete', colour: CONCRETE, window: { width: 4.2, height: 1.7 }, floor: 3.8, spacing: 5.3, firstSill: 1.3 },
    ],
    roofShape: { shape: 'flat' },
    floors: [
      {
        height: 5.0, sill: 0.3, frame: FRAME, lintel: 'none',
        windows: FINS.slice(2, 6).flatMap((fin, i) => [fin + 1.05, FINS[i + 3]! - 1.05]).map((at) => ({ at, width: 0.9, height: 2.6 })),
      },
      office, office, office, office,
    ],
    doors: [{ at: 13.0, width: 3.0, height: 2.6, colour: '#45494b', glazed: true, recess: 1.6 }],
    mouldings: {
      pilasters: { at: FINS, width: 0.9, out: 0.6, colour: CONCRETE },
      courses: [{ at: 3.4, height: 0.4, out: 0.5, colour: CONCRETE }, { at: 5.0, height: 0.5, out: 0.4, colour: CONCRETE }],
    },
  },
];

export default entries;
