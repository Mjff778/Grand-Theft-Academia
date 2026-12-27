import type { StreetEntry } from '../appearance/street-profile.ts';

const attic = (at: number[], width = 0.9, head: 'round' | 'pointed' | 'flat' = 'round') =>
  ({ height: 3.0, sill: 0.5, windows: at.map((a) => ({ at: a, width, height: 1.2, head, panes: [2, 2] as [number, number], lintel: 'none' as const })) });

const entries: StreetEntry[] = [
  {
    osm: 'w127479224', archetype: 'shop-row', front: [-6.52, 1.34], note: '671 Spadina Avenue',
    wall: '#9a4a32', roof: '#3c3a38', trim: '#e4d8bc', material: 'brick',
    bands: [{ material: 'brick', mortar: '#b9a08a' }],
    roofShape: { shape: 'false-front', falseFront: { height: 1.4, outline: 'stepped' } },
    floors: [{ height: 3.6, windows: [{ at: 3.6, width: 0.9, height: 1.8, head: 'segment', panes: [1, 2] }, { at: 6.1, width: 0.9, height: 1.8, head: 'segment', panes: [1, 2] }, { at: 8.6, width: 0.9, height: 1.8, head: 'segment', panes: [1, 2] }] }],
    mouldings: { cornice: { colour: '#e4d8bc', brackets: 8 } },
    shop: {
      height: 3.8, frame: '#f2efe8',
      sign: { text: 'SPICE LANTERN', colour: '#b3262a', textColour: '#f6ecd8', weight: 'bold' },
      mullions: { count: 3, colour: '#f2efe8' }, transom: 0.4, riser: { height: 0.6, colour: '#2a2a2a' },
      pilasters: '#9a4a32',
      entrance: { at: 'left', recess: 0.6, glazed: true },
    },
  },
  {
    osm: 'w280289231', archetype: 'victorian-house', front: [-10.91, 7.58], note: '665-669 Spadina Avenue',
    wall: '#ebe9e2', roof: '#3e4146', trim: '#f6f5f0',
    bands: [{ material: 'siding', colour: '#ebe9e2' }],
    roofShape: { shape: 'side-gable', eave: 7.4, pitch: 40, gables: [{ at: 9.6, width: 4.0, pitch: 55, depth: 4 }, { at: 17.0, width: 4.0, pitch: 55, depth: 4 }] },
    floors: [
      { height: 3.6, sill: 0.9, windows: [{ at: 9.6, width: 2.4, height: 1.9, panes: [3, 2] }, { at: 17.0, width: 2.4, height: 1.9, panes: [3, 2] }] },
      { height: 3.4, windows: [{ at: 9.0, width: 0.8, height: 1.6, panes: [1, 2] }, { at: 10.2, width: 0.8, height: 1.6, panes: [1, 2] }, { at: 13.3, width: 0.8, height: 1.6, panes: [1, 2] }, { at: 16.4, width: 0.8, height: 1.6, panes: [1, 2] }, { at: 17.6, width: 0.8, height: 1.6, panes: [1, 2] }] },
      attic([9.6, 17.0], 1.0, 'flat'),
    ],
    doors: [
      { at: 13.3, width: 1.0, height: 2.3, colour: '#4a3a2e', glazed: true, recess: 0.3, transom: 0.4 },
      { at: 3.6, width: 1.6, height: 2.6, colour: '#3a3430', head: 'round', recess: 0.9, glazed: true, surround: { kind: 'pilasters', colour: '#8c7f6c' } },
    ],
    mouldings: { courses: [{ at: 3.5, colour: '#c9a44a', height: 0.3 }], plinth: { height: 0.7, colour: '#8a8478' } },
    porch: { width: 3.4, depth: 1.8, posts: 2, colour: '#f6f5f0' }, steps: 3, bargeboard: '#f6f5f0',
  },
  {
    osm: 'w127479225', archetype: 'victorian-house', front: [-10.3, 2.8], note: '661-663 Spadina Avenue',
    wall: '#e9e5d9', roof: '#3d3f44', trim: '#f6f4ee',
    bands: [{ material: 'brick', colour: '#8e3d2c', mortar: '#b29a88', to: 3.6 }, { material: 'siding', colour: '#e9e5d9' }],
    roofShape: { shape: 'side-gable', eave: 7.4, pitch: 40, gables: [{ at: 2.6, width: 4.2, pitch: 52, depth: 4 }, { at: 9.3, width: 4.2, pitch: 52, depth: 4 }] },
    floors: [
      { height: 3.6, sill: 0.9, windows: [{ at: 1.9, width: 0.9, height: 2.0, head: 'round', panes: [1, 2] }, { at: 3.3, width: 0.9, height: 2.0, head: 'round', panes: [1, 2] }, { at: 8.6, width: 0.9, height: 2.0, head: 'round', panes: [1, 2] }, { at: 10.0, width: 0.9, height: 2.0, head: 'round', panes: [1, 2] }] },
      { height: 3.4, windows: [{ at: 2.0, width: 0.8, height: 1.7, panes: [1, 2] }, { at: 3.2, width: 0.8, height: 1.7, panes: [1, 2] }, { at: 5.95, width: 0.8, height: 1.9, panes: [1, 2] }, { at: 8.7, width: 0.8, height: 1.7, panes: [1, 2] }, { at: 9.9, width: 0.8, height: 1.7, panes: [1, 2] }] },
      attic([2.6, 9.3], 0.9, 'flat'),
    ],
    doors: [
      { at: 5.2, width: 0.95, height: 2.3, colour: '#5a2e24', glazed: true, recess: 0.3, head: 'round' },
      { at: 6.7, width: 0.95, height: 2.3, colour: '#5a2e24', glazed: true, recess: 0.3, head: 'round' },
    ],
    mouldings: { courses: [{ at: 3.6, colour: '#f6f4ee' }] },
    porch: { width: 4.4, depth: 2.0, posts: 3, colour: '#f6f4ee' }, steps: 3, bargeboard: '#f6f4ee',
  },
  {
    osm: 'w127479226', archetype: 'victorian-house', front: [-10.15, 3.01], note: '657-659 Spadina Avenue',
    wall: '#9c4630', roof: '#3a3b40', trim: '#efebe2',
    bands: [{ material: 'brick', mortar: '#bea692', floor: 3.4 }],
    roofShape: { shape: 'side-gable', eave: 7.4, pitch: 45, gables: [{ at: 2.6, width: 4.4, pitch: 62, depth: 4 }, { at: 8.7, width: 4.4, pitch: 62, depth: 4 }] },
    floors: [
      { height: 3.8, sill: 1.0, lintel: '#d9ccb6', windows: [{ at: 1.6, width: 0.9, height: 2.1, head: 'segment', panes: [1, 2] }, { at: 3.6, width: 0.9, height: 2.1, head: 'segment', panes: [1, 2] }, { at: 7.7, width: 0.9, height: 2.1, head: 'segment', panes: [1, 2] }, { at: 9.7, width: 0.9, height: 2.1, head: 'segment', panes: [1, 2] }] },
      { height: 3.4, lintel: '#d9ccb6', windows: [{ at: 1.6, width: 0.85, height: 1.8, head: 'segment', panes: [1, 2] }, { at: 3.6, width: 0.85, height: 1.8, head: 'segment', panes: [1, 2] }, { at: 5.65, width: 0.9, height: 2.1, head: 'segment', panes: [1, 2] }, { at: 7.7, width: 0.85, height: 1.8, head: 'segment', panes: [1, 2] }, { at: 9.7, width: 0.85, height: 1.8, head: 'segment', panes: [1, 2] }] },
      attic([2.6, 8.7], 0.8, 'pointed'),
    ],
    doors: [
      { at: 5.0, width: 0.95, height: 2.4, colour: '#3c2a22', head: 'round', recess: 0.5, panels: 3 },
      { at: 6.3, width: 0.95, height: 2.4, colour: '#3c2a22', head: 'round', recess: 0.5, panels: 3 },
    ],
    mouldings: { courses: [{ at: 3.8, colour: '#d9ccb6' }], plinth: { height: 0.9, colour: '#6e645a' } },
    porch: { width: 2.8, depth: 1.4, posts: 2, colour: '#efebe2' }, steps: 3, bargeboard: '#3a3b40',
  },
  {
    osm: 'w22898457', archetype: 'victorian-house', front: [-11.35, 3.55], note: '655 Spadina Avenue',
    wall: '#9a4933', roof: '#2f3237', trim: '#e6dcc8',
    bands: [{ material: 'brick', mortar: '#b8a08c', floor: 3.6 }],
    roofShape: { shape: 'hipped', eave: 7.6, pitch: 55, gables: [{ at: 2.8, width: 4.6, pitch: 62, depth: 5 }] },
    floors: [
      { height: 4.0, sill: 1.1, lintel: '#d6c8b0', windows: [{ at: 2.2, width: 0.9, height: 2.1, head: 'segment', panes: [1, 2] }, { at: 3.4, width: 0.9, height: 2.1, head: 'segment', panes: [1, 2] }, { at: 7.5, width: 0.9, height: 2.1, head: 'segment', panes: [1, 2] }] },
      { height: 3.6, lintel: '#d6c8b0', windows: [{ at: 2.2, width: 0.85, height: 1.9, head: 'segment', panes: [1, 2] }, { at: 3.4, width: 0.85, height: 1.9, head: 'segment', panes: [1, 2] }, { at: 5.8, width: 0.85, height: 1.9, head: 'segment', panes: [1, 2] }, { at: 7.5, width: 0.85, height: 1.9, head: 'segment', panes: [1, 2] }] },
      attic([2.8], 1.0, 'round'),
    ],
    doors: [{ at: 5.8, width: 1.3, height: 2.6, colour: '#4a2c22', head: 'round', recess: 1.2, panels: 4, transom: 0.5 }],
    mouldings: { courses: [{ at: 4.0, colour: '#d6c8b0' }], plinth: { height: 1.0, colour: '#6e5e52' } },
    bayWindow: { floors: 2, shape: 'canted', at: 'right', width: 3.0, depth: 1.0, colour: '#9a4933' },
    parts: [{ type: 'chimney', at: [[-4.64, 4.87]], width: 0.8, depth: 0.6, height: 2.5 }],
    steps: 5, bargeboard: '#3a2c26',
  },
];

export default entries;
