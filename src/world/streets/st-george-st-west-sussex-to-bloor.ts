import type { StreetEntry } from '../appearance/street-profile.ts';

const entries: StreetEntry[] = [
  {
    osm: 'w22372211', archetype: 'victorian-house', front: [10.16, -3.03], note: '152 St George Street',
    wall: '#984734', roof: '#3f3e42', trim: '#e6e0d4',
    bands: [{ to: 3.3, material: 'rough-stone', colour: '#8b7967', mortar: '#6e6052' }, { material: 'brick', mortar: '#b8a494' }],
    roofShape: { shape: 'front-gable', eave: 7.4, pitch: 48, gableFill: 'shingle', gableColour: '#86543f' },
    floors: [
      { height: 3.3, sill: 1.2, windows: [{ at: 2.4, width: 1.3, height: 1.5, panes: [2, 2] }, { at: 5.2, width: 1.3, height: 1.5, panes: [2, 2] }] },
      { height: 3.4, windows: [{ at: 2.4, width: 1.0, height: 1.7 }, { at: 4.6, width: 1.0, height: 1.7 }, { at: 7.0, width: 1.0, height: 1.7 }] },
      { height: 3.0, sill: 0.6, windows: [{ at: 4.6, width: 3.0, height: 1.0, panes: [4, 1], lintel: 'none' }] },
    ],
    doors: [{ at: 9.6, width: 1.3, height: 2.6, colour: '#3a2c24', glazed: true, head: 'round', recess: 0.6, surround: { kind: 'pilasters', colour: '#9c8a76' } }],
    mouldings: { courses: [{ at: 3.3, colour: '#a89480' }] },
    steps: 5, bargeboard: '#5a3a2c',
  },
  {
    osm: 'w27801041', archetype: 'slab', front: [16.06, 2.29], note: '156 St George Street, Ernescliff College',
    wall: '#9c5a40', roof: '#4a4a4c', trim: '#e4dccb',
    bands: [{ material: 'brick', mortar: '#c3ad98' }],
    roofShape: { shape: 'flat' },
    floors: [
      { height: 3.6, sill: 0.2, frame: '#e4dccb', lintel: 'none', windows: [{ at: 5.6, width: 6.6, height: 3.1, panes: [14, 2] }] },
      { height: 3.2, sill: 0.85, frame: '#3a3a3c', lintel: 'none', windows: [{ at: 3.6, width: 1.5, height: 1.5, panes: [2, 1] }, { at: 5.9, width: 1.5, height: 1.5, panes: [2, 1] }, { at: 8.2, width: 1.5, height: 1.5, panes: [2, 1] }] },
      { height: 3.2, sill: 0.85, frame: '#3a3a3c', lintel: 'none', windows: [{ at: 3.6, width: 1.5, height: 1.5, panes: [2, 1] }, { at: 5.9, width: 1.5, height: 1.5, panes: [2, 1] }, { at: 8.2, width: 1.5, height: 1.5, panes: [2, 1] }] },
    ],
    doors: [{ at: 9.85, width: 1.1, height: 2.4, colour: '#3a2e26', glazed: true, recess: 0.3 }],
    mouldings: {
      courses: [{ at: 3.6, height: 0.75, colour: '#d6ccb4' }, { at: 6.05, height: 1.5, colour: '#d6ccb4' }],
      cornice: { colour: '#d6ccb4', height: 0.95, out: 0.06 },
      pilasters: { at: 'ends', width: 1.8, out: 0.15, colour: '#9c5a40', from: 3.6 },
    },
    entrance: { canopy: '#e4dccb' },
    parts: [
      { type: 'wallCladding', walls: [[20.11, -9.71]], from: 0, depth: 0.04, colour: '#9c5a40' },
      { type: 'block', outline: [[21.46, -5.26], [19.57, -11.69], [19.68, -11.72], [21.58, -5.29]], y: 0.6, height: 3.0, colour: '#e6dcc4' },
    ],
  },
  {
    osm: 'w22372213', archetype: 'victorian-house', front: [11.93, -3.35], note: '160 St George Street',
    wall: '#954431', roof: '#3d3d41', trim: '#ece6d8',
    bands: [{ material: 'brick', mortar: '#b4a090' }],
    roofShape: { shape: 'front-gable', eave: 9.0, pitch: 50, gableFill: 'stucco', gableColour: '#e9e2d2' },
    floors: [
      { height: 4.6, windows: [] },
      { height: 3.4, windows: [{ at: 5.2, width: 0.8, height: 1.2 }, { at: 6.4, width: 0.8, height: 1.2 }] },
      { height: 3.0, sill: 0.3, windows: [{ at: 5.76, width: 2.8, height: 1.3, panes: [4, 2], lintel: 'none' }] },
    ],
    bargeboard: '#262424',
    parts: [
      { type: 'block', outline: [[11.73, -4.09], [13.48, 2.2], [16.18, 1.45], [14.43, -4.84]], height: 4.2, y: 0 },
      { type: 'turret', at: [[12.96, -5.25]], radius: 1.5, height: 4.0, cap: 0.6, y: 0, capColour: '#5a5852' },
    ],
  },
];

export default entries;
