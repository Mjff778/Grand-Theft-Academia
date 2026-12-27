import type { StreetEntry } from '../appearance/street-profile.ts';

const entries: StreetEntry[] = [
  {
    osm: 'w1318933933', archetype: 'low-rise', front: [12.29, -3.92], note: '50 bpNichol Lane',
    wall: '#8a5c46', roof: '#45464a', trim: '#d8d0c0',
    bands: [{ material: 'brick', mortar: '#b09c88' }],
    roofShape: { shape: 'flat' },
    floors: [
      { height: 3.6, sill: 1.0, windows: [{ at: 4.0, width: 1.1, height: 1.6 }, { at: 9.0, width: 1.1, height: 1.6 }, { at: 14.0, width: 1.1, height: 1.6 }] },
      { height: 3.4, windows: [{ at: 4.0, width: 1.1, height: 1.6 }, { at: 9.0, width: 1.1, height: 1.6 }, { at: 14.0, width: 1.1, height: 1.6 }, { at: 19.0, width: 1.1, height: 1.6 }] },
    ],
    doors: [{ at: 18.5, width: 1.0, height: 2.2, colour: '#3e4a44' }],
    mouldings: { cornice: { colour: '#5a4a40', height: 0.3, out: 0.15 } },
  },
  {
    osm: 'w126742249', archetype: 'low-rise', front: [2.85, -0.8], note: 'bpNichol Lane garage south of 80',
    wall: '#8c4f3c', roof: '#3e3e40', trim: '#1f1f1f',
    bands: [{ to: 3.4, material: 'painted-brick', colour: '#7e4a3a', mortar: '#9a7e6e' }, { material: 'brick', mortar: '#a48a7a' }],
    roofShape: { shape: 'flat' },
    floors: [{ height: 3.4, sill: 0.9, frame: '#1f1f1f', lintel: 'none', windows: [{ at: 1.6, width: 1.6, height: 1.2, panes: [3, 1], frame: '#2f5a5a' }, { at: 8.6, width: 4.6, height: 1.6, panes: [7, 1] }] }],
    doors: [{ at: 4.2, width: 2.4, height: 2.4, colour: '#2f5a5a', panels: 3, recess: 0.1 }],
    mouldings: { cornice: { colour: '#1f1f1f', height: 0.7, out: 0.4 } },
  },
  {
    osm: 'w126742253', archetype: 'victorian-house', front: [3.7, -1.1], note: '80 bpNichol Lane, Coach House Books',
    wall: '#8a4a38', roof: '#3b3b3e', trim: '#2c4446',
    bands: [{ to: 2.8, material: 'painted-brick', colour: '#23221f', mortar: '#2f2d2a' }, { material: 'brick', mortar: '#a8968a' }],
    roofShape: { shape: 'side-gable', eave: 5.8, pitch: 35, gables: [{ at: 2.6, width: 2.4, pitch: 55, depth: 2 }] },
    floors: [
      { height: 2.8, sill: 0.7, frame: '#1a1a18', lintel: 'none', windows: [{ at: 1.7, width: 2.6, height: 1.4, panes: [5, 1] }, { at: 4.7, width: 2.2, height: 1.4, panes: [4, 1] }] },
      { height: 3.0, sill: 0.4, frame: '#2c4446', windows: [{ at: 2.6, width: 1.2, height: 1.9, panes: [1, 2] }, { at: 5.6, width: 0.7, height: 0.8 }] },
    ],
    doors: [{ at: 6.75, width: 0.6, height: 2.2, colour: '#23221f' }],
    parts: [{ type: 'turret', at: [[0, 0]], radius: 0.5, height: 1.0, cap: 0.9, y: 8.4, colour: '#3c4a48' }],
  },
  {
    osm: 'w126742251', archetype: 'victorian-house', front: [4.15, 0.4], note: 'bpNichol Lane coach house north of 80',
    wall: '#8e5240', roof: '#3d3d40', trim: '#2f4d58',
    bands: [{ to: 1.2, material: 'concrete', colour: '#a29e98' }, { material: 'brick', mortar: '#ab9787' }],
    roofShape: { shape: 'side-gable', eave: 5.6, pitch: 32 },
    floors: [
      { height: 3.0, sill: 1.0, windows: [{ at: 3.0, width: 0.8, height: 0.9 }] },
      { height: 2.6, sill: 0.6, frame: '#2f4d58', windows: [{ at: 3.6, width: 1.2, height: 0.6 }, { at: 9.4, width: 1.4, height: 1.2, panes: [2, 1] }] },
    ],
    doors: [{ at: 9.2, width: 3.2, height: 2.8, colour: '#2f4d58', panels: 4, recess: 0.1 }],
  },
  {
    osm: 'w802228281', archetype: 'low-rise', front: [3.78, 2.22], note: 'bpNichol Lane brick building with a chimney',
    wall: '#93533f', roof: '#3e3e40', trim: '#cfc6b6',
    bands: [{ material: 'brick', mortar: '#b19c8a' }],
    roofShape: { shape: 'flat' },
    floors: [
      { height: 3.4, sill: 1.2, windows: [{ at: 2.5, width: 1.0, height: 1.5 }, { at: 5.8, width: 1.0, height: 1.5 }] },
      { height: 3.2, windows: [{ at: 2.5, width: 1.0, height: 1.5 }, { at: 5.8, width: 1.0, height: 1.5 }] },
    ],
    doors: [{ at: 4.2, width: 1.0, height: 2.2, colour: '#3a3a38' }],
  },
  {
    osm: 'w126742254', archetype: 'victorian-house', front: [1.69, -2.17], note: '100 bpNichol Lane',
    wall: '#8a4c3a', roof: '#3c3c3e', trim: '#d4cec2',
    bands: [{ material: 'brick', mortar: '#a6927f' }],
    roofShape: { shape: 'side-gable', eave: 3.3, pitch: 30 },
    floors: [{ height: 3.3, sill: 1.0, lintel: '#8a4c3a', windows: [{ at: 3.7, width: 1.3, height: 1.6, head: 'segment', panes: [1, 1], frame: '#6f8572', shutters: '#6f8572' }] }],
    doors: [],
  },
];

export default entries;
