import type { StreetEntry } from '../appearance/street-profile.ts';

const entries: StreetEntry[] = [
  {
    osm: 'w156529581', archetype: 'low-rise', front: [-1.32, -4.39], note: 'The stucco house on Breadalbane Street',
    wall: '#9a9484', roof: '#4a4846', trim: '#f0eee8', glass: '#2a3034', material: 'stucco',
    bands: [{ material: 'stucco', mortar: '#9a9484' }],
    roofShape: { shape: 'flat' },
    floors: [
      { height: 3.2, sill: 0.5, frame: '#f2f0ea', windows: [{ at: 4.7, width: 1.1, height: 1.8, panes: [2, 3], lintel: '#f2f0ea' }] },
      { height: 3.0, sill: 0.6, frame: '#f2f0ea', windows: row2() },
    ],
    doors: [{ at: 1.3, width: 0.95, height: 2.3, colour: '#161616', panels: 4, surround: { kind: 'pilasters' } }],
    mouldings: { cornice: { colour: '#f2f0ea', height: 0.3, out: 0.2 }, courses: [{ at: 3.2, colour: '#f2f0ea' }] },
  },
];

function row2() {
  return [1.6, 5.5].map((at) => ({ at, width: 0.95, height: 1.5, panes: [2, 3] as [number, number], lintel: '#f2f0ea' }));
}

export default entries;
