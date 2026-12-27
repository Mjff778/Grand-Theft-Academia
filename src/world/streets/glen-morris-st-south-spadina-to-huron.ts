import type { StreetEntry } from '../appearance/street-profile.ts';

const grey = '#8b939c';

const entries: StreetEntry[] = [
  {
    osm: 'w204343980', archetype: 'victorian-house', front: [-1.67, -7.19], note: '15 Glen Morris Street',
    wall: grey, roof: '#55585c', trim: '#efede6',
    bands: [{ material: 'siding' }],
    roofShape: { shape: 'side-gable', eave: 4.3, pitch: 35, gableFill: 'siding', gableColour: grey, gables: [{ at: 4.0, width: 3.6, pitch: 62, fill: 'siding', colour: grey }] },
    floors: [
      { height: 3.6, sill: 1.3, windows: [{ at: 1.8, width: 1.2, height: 1.6, panes: [1, 2] }, { at: 7.4, width: 1.3, height: 1.6, panes: [2, 2] }] },
      { height: 3.0, sill: 1.5, windows: [{ at: 4.0, width: 0.8, height: 1.0, lintel: 'none' }] },
    ],
    doors: [{ at: 4.4, width: 1.0, height: 2.1, colour: '#e8e4da', glazed: true, recess: 0.2 }],
    porch: { depth: 1.8, posts: 4, colour: '#efede6' }, steps: 3, bargeboard: '#8a5a3a',
  },
  {
    osm: 'w955827408', archetype: 'low-rise', front: [-1.13, -3.91], note: 'garage on the lane, Glen Morris Street',
    wall: '#6e5844', roof: '#4a4642', trim: '#8a6a4c',
    bands: [{ material: 'shingle', window: 'none' }],
    roofShape: { shape: 'flat' },
    doors: [],
  },
];

export default entries;
