import type { StreetEntry } from '../appearance/street-profile.ts';

const cedar = '#86603f';

const entries: StreetEntry[] = [
  {
    osm: 'w127479256', archetype: 'low-rise', front: [0.85, 3.05], note: 'coach house behind 14-16 Glen Morris Street',
    wall: '#8c5a46', roof: '#45423f', trim: '#d8d0c0',
    bands: [{ material: 'brick', mortar: '#a8917f', window: 'none' }],
    roofShape: { shape: 'side-gable', eave: 3.2, pitch: 25 },
    doors: [{ at: 2.9, width: 2.4, height: 2.2, colour: '#6e6a64', recess: 0.1 }],
  },
  {
    osm: 'w127479254', archetype: 'victorian-house', front: [2.65, 9.53], note: '18 Glen Morris Street',
    wall: '#8a4a36', roof: '#4f6b55', trim: '#3f6a4c',
    bands: [{ material: 'brick', mortar: '#a88e7c', to: 3.4 }, { material: 'siding', colour: '#e8e4d8' }],
    roofShape: { shape: 'hipped', eave: 6.4, pitch: 35 },
    floors: [
      { height: 3.4, sill: 1.0, windows: [{ at: 4.7, width: 1.6, height: 1.7, panes: [2, 2] }] },
      { height: 3.0, sill: 0.8, frame: '#3f6a4c', lintel: 'none', windows: [{ at: 3.3, width: 5.6, height: 1.5, panes: [6, 1] }] },
    ],
    doors: [{ at: 2.0, width: 0.95, height: 2.2, colour: '#e8e4d8', glazed: true, recess: 0.3 }],
    porch: { width: 2.6, depth: 1.4, posts: 2, colour: '#3f6a4c' }, steps: 3,
  },
  {
    osm: 'w127479253', archetype: 'victorian-house', front: [1.8, 6.58], note: '16 Glen Morris Street',
    wall: '#eeede8', roof: '#5c5c5e', trim: '#f8f8f4',
    bands: [{ material: 'painted-brick', mortar: '#dcdbd6' }],
    roofShape: { shape: 'flat' },
    floors: [
      { height: 3.6, sill: 1.0, windows: [{ at: 4.8, width: 2.2, height: 1.8, panes: [3, 1] }] },
      { height: 3.2, sill: 0.5, lintel: 'none', windows: [{ at: 3.3, width: 5.8, height: 1.8, panes: [6, 1] }] },
    ],
    doors: [{ at: 1.7, width: 0.95, height: 2.3, colour: '#f2f2ee', glazed: true, recess: 0.3 }],
    mouldings: { cornice: { colour: '#9aa0a4', height: 0.4, out: 0.15 } },
    porch: { width: 3.0, depth: 1.8, posts: 3, colour: '#f8f8f4' }, steps: 6,
  },
  {
    osm: 'w127479258', archetype: 'victorian-house', front: [2.18, 7.79], note: '14 Glen Morris Street',
    wall: '#a6432e', roof: '#48484c', trim: '#f2efe6',
    bands: [{ material: 'brick', mortar: '#c8ad98', floor: 3.4 }],
    roofShape: { shape: 'side-gable', eave: 7.2, pitch: 45, gables: [{ at: 5.3, width: 3.8, pitch: 62, depth: 4 }] },
    floors: [
      { height: 3.8, sill: 1.1, windows: [] },
      { height: 3.4, lintel: '#e2d8c6', windows: [{ at: 2.3, width: 0.85, height: 1.8, panes: [1, 2] }] },
      { height: 3.0, sill: 0.5, windows: [{ at: 5.3, width: 1.0, height: 1.4, panes: [1, 2], lintel: 'none' }] },
    ],
    doors: [{ at: 2.3, width: 0.95, height: 2.3, colour: '#5a3a28', glazed: true, recess: 0.4, transom: 0.4, surround: { kind: 'pediment', colour: '#4c6e58' } }],
    mouldings: { courses: [{ at: 3.8, colour: '#e2d8c6' }, { at: 7.0, colour: '#e2d8c6' }], plinth: { height: 0.9, colour: '#7e6a5c' } },
    bayWindow: { floors: 2, shape: 'canted', at: 'right', width: 2.8, depth: 0.8, colour: '#a6432e' },
    parts: [{ type: 'dormers', at: [[-0.39, 6.25]], width: 1.6, body: 1.0, gable: 0.4, depth: 1.8, window: { width: 1.1, height: 0.9, glass: '#2b3036' } }],
    steps: 4, bargeboard: '#f2efe6',
  },
  {
    osm: 'w127479251', archetype: 'victorian-house', front: [1.94, 6.44], note: '10 Glen Morris Street',
    wall: '#e8dfc8', roof: '#7a3a30', trim: '#f4f0e6',
    bands: [{ material: 'painted-brick', mortar: '#d8cfb8', floor: 3.2 }],
    roofShape: { shape: 'side-gable', eave: 6.0, pitch: 40, gables: [{ at: 1.5, width: 3.0, pitch: 55, depth: 3 }] },
    floors: [
      { height: 3.4, sill: 1.0, windows: [{ at: 1.1, width: 0.7, height: 1.8, head: 'round', panes: [1, 2] }, { at: 1.9, width: 0.7, height: 1.8, head: 'round', panes: [1, 2] }] },
      { height: 2.8, sill: 0.6, windows: [{ at: 1.5, width: 0.9, height: 1.6, head: 'round', panes: [1, 2], shutters: '#d8d2c4' }, { at: 3.4, width: 0.8, height: 1.5, panes: [1, 2], shutters: '#d8d2c4' }] },
    ],
    doors: [{ at: 3.4, width: 0.9, height: 2.2, colour: '#a7b48e', glazed: true, recess: 0.3 }],
    mouldings: { courses: [{ at: 3.3, colour: '#c08a6a' }] },
    porch: { width: 4.0, depth: 1.5, posts: 2, colour: '#f4f0e6' }, steps: 2, bargeboard: '#f4f0e6',
  },
  {
    osm: 'w1433587480', archetype: 'victorian-house', front: [3.04, 5.15], note: '8 Glen Morris Street',
    wall: '#d6ccb4', roof: '#7a3a30', trim: '#f4f0e6',
    bands: [{ material: 'painted-brick', mortar: '#c6bca4', floor: 3.2 }],
    roofShape: { shape: 'side-gable', eave: 6.0, pitch: 40, gables: [{ at: 1.8, width: 3.0, pitch: 55, depth: 3, fill: 'shingle', colour: '#6a5a3e' }] },
    floors: [
      { height: 3.4, sill: 1.0, windows: [{ at: 1.3, width: 1.2, height: 1.8, panes: [2, 2] }] },
      { height: 2.8, sill: 0.6, windows: [{ at: 1.6, width: 0.9, height: 1.5, panes: [1, 2] }] },
    ],
    doors: [{ at: 2.9, width: 0.85, height: 2.2, colour: '#4c5a3e', glazed: true, recess: 0.3 }],
    parts: [{ type: 'roof', parts: [[-0.71, 3.32]], shape: 'gabled', height: 1.8, ridge: 'long' }],
    porch: { width: 2.2, depth: 1.5, posts: 2, colour: '#f4f0e6' }, steps: 2, bargeboard: '#f4f0e6',
  },
  {
    osm: 'w23434318', archetype: 'church', front: [2.33, 9.01], note: '4 Glen Morris Street, Luella Massey Studio Theatre',
    wall: '#ebe9e2', roof: '#3d4045', trim: '#f6f5f0', glass: '#3a4048',
    bands: [{ material: 'painted-brick', mortar: '#dad8d0' }],
    roofShape: { shape: 'front-gable', eave: 6.0, pitch: 48 },
    floors: [
      { height: 3.4, sill: 1.2, windows: [{ at: 3.2, width: 1.1, height: 1.0, panes: [2, 1] }, { at: 8.1, width: 1.1, height: 1.0, panes: [2, 1] }] },
      { height: 5.0, sill: 0.4, lintel: 'none', windows: [{ at: 3.2, width: 1.0, height: 2.1, head: 'pointed' }, { at: 5.65, width: 1.6, height: 3.6, head: 'pointed', panes: [2, 3] }, { at: 8.1, width: 1.0, height: 2.1, head: 'pointed' }] },
    ],
    doors: [{ at: 5.65, width: 1.4, height: 2.4, colour: '#2a2c30', panels: 3, recess: 0.4, surround: { kind: 'pilasters', colour: '#f6f5f0' } }],
    mouldings: { courses: [{ at: 3.3, colour: '#f6f5f0', height: 0.25, out: 0.12 }], plinth: { height: 1.0, colour: '#d2cfc6' } },
  },
  {
    osm: 'w859052082', archetype: 'low-rise', front: [0.92, 3.04], note: '368B Huron Street',
    wall: cedar, roof: '#3a3836', trim: '#2c2826',
    bands: [{ material: 'siding', colour: cedar }],
    roofShape: { shape: 'flat' },
    parts: [{ type: 'solarPanels', from: [-3.0, 1.9], to: [3.4, -0.05], facing: 's', depth: 2.4, low: 0.3, high: 1.0 }],
  },
  {
    osm: 'w1433587476', archetype: 'low-rise', front: [0.93, 3.06], note: '368A Huron Street',
    wall: cedar, roof: '#3a3836', trim: '#2c2826', glass: '#2a3035',
    bands: [{ material: 'siding', colour: cedar }],
    roofShape: { shape: 'flat' },
    floors: [
      { height: 3.2, sill: 0.6, frame: '#2c2826', lintel: 'none', windows: [{ at: 5.8, width: 1.2, height: 1.8 }] },
      { height: 3.0, sill: 0.9, frame: '#2c2826', lintel: 'none', windows: [{ at: 4.0, width: 2.6, height: 1.2, panes: [2, 1] }] },
    ],
    doors: [{ at: 2.0, width: 1.0, height: 2.2, colour: '#4a3626', recess: 0.2 }],
  },
];

export default entries;
