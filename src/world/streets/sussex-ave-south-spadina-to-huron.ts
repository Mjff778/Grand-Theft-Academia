import type { StreetEntry } from '../appearance/street-profile.ts';

const attic = (at: number, width = 0.7, head: 'round' | 'flat' = 'round') =>
  ({ height: 3.0, sill: 0.5, windows: [{ at, width, height: 1.1, head, panes: [2, 2] as [number, number], lintel: 'none' as const }] });

const entries: StreetEntry[] = [
  {
    osm: 'w127479284', archetype: 'low-rise', front: [-1.05, -3.45], note: '47 Sussex Avenue',
    wall: '#77746f', roof: '#3a3a3c', trim: '#26282a', glass: '#2a3035',
    bands: [{ material: 'rough-stone', mortar: '#8c8984' }],
    roofShape: { shape: 'flat' },
    floors: [
      { height: 3.3, sill: 0.5, frame: '#26282a', lintel: 'none', windows: [{ at: 1.7, width: 1.3, height: 2.3, panes: [1, 2] }, { at: 6.2, width: 0.5, height: 2.3 }] },
      { height: 3.2, sill: 0.6, frame: '#26282a', lintel: 'none', windows: [{ at: 1.7, width: 1.4, height: 2.1, panes: [2, 2] }, { at: 5.0, width: 1.4, height: 2.1, panes: [2, 2] }] },
      { height: 3.2, sill: 0.6, frame: '#26282a', lintel: 'none', windows: [{ at: 1.7, width: 1.4, height: 1.9, panes: [2, 1] }, { at: 5.0, width: 1.4, height: 1.9, panes: [2, 1] }] },
    ],
    doors: [{ at: 4.6, width: 1.0, height: 2.4, colour: '#26282a', glazed: true, recess: 0.3, surround: { kind: 'hood', colour: '#26282a' } }],
    mouldings: { cornice: { colour: '#5e5c58', height: 0.25, out: 0.1 } },
  },
  {
    osm: 'w98271997', archetype: 'victorian-house', front: [-1.69, -6.12], note: '45 Sussex Avenue',
    wall: '#6b3227', roof: '#4a4846', trim: '#e7e1d2',
    bands: [{ material: 'brick', mortar: '#8a6a5c' }],
    roofShape: { shape: 'flat' },
    floors: [
      { height: 4.3, sill: 1.5, lintel: '#d6ccb8', windows: [{ at: 2.25, width: 0.45, height: 0.7, head: 'round', lintel: 'none' }, { at: 4.1, width: 1.5, height: 2.0, head: 'round', panes: [2, 2] }] },
      { height: 3.6, sill: 0.9, lintel: '#d6ccb8', windows: [{ at: 1.3, width: 0.8, height: 1.7, head: 'round', panes: [1, 2] }, { at: 4.1, width: 1.3, height: 1.7, panes: [2, 2] }] },
    ],
    doors: [{ at: 1.0, width: 1.0, height: 2.4, colour: '#4a2c22', head: 'round', recess: 0.8, panels: 3, transom: 0.4, surround: { kind: 'pilasters', colour: '#d6ccb8' } }],
    mouldings: { cornice: { colour: '#e7e1d2', height: 0.8, out: 0.45, brackets: 6 }, courses: [{ at: 4.2, colour: '#d6ccb8' }], plinth: { height: 0.9, colour: '#8f877a' } },
    steps: 5,
  },
  {
    osm: 'w1433587479', archetype: 'victorian-house', front: [-1.91, -6.15], note: '43 Sussex Avenue',
    wall: '#6b3227', roof: '#4a4846', trim: '#e7e1d2',
    bands: [{ material: 'brick', mortar: '#8a6a5c' }],
    roofShape: { shape: 'flat' },
    floors: [
      { height: 4.3, sill: 1.5, lintel: '#d6ccb8', windows: [{ at: 2.0, width: 1.5, height: 2.0, head: 'round', panes: [2, 2] }, { at: 3.8, width: 0.45, height: 0.7, head: 'round', lintel: 'none' }] },
      { height: 3.6, sill: 0.9, lintel: '#d6ccb8', windows: [{ at: 2.0, width: 1.3, height: 1.7, panes: [2, 2] }, { at: 4.9, width: 0.8, height: 1.7, head: 'round', panes: [1, 2] }] },
    ],
    doors: [{ at: 5.04, width: 1.0, height: 2.4, colour: '#4a2c22', head: 'round', recess: 0.8, panels: 3, transom: 0.4, surround: { kind: 'pilasters', colour: '#d6ccb8' } }],
    mouldings: { cornice: { colour: '#e7e1d2', height: 0.8, out: 0.45, brackets: 6 }, courses: [{ at: 4.2, colour: '#d6ccb8' }], plinth: { height: 0.9, colour: '#8f877a' } },
    steps: 5,
  },
  {
    osm: 'w127479248', archetype: 'victorian-house', front: [-2.94, -9.6], note: '41 Sussex Avenue',
    wall: '#8e3f2d', roof: '#4b4a4e', trim: '#ece8dc',
    bands: [{ material: 'brick', mortar: '#b9a898', floor: 3.4 }],
    roofShape: { shape: 'side-gable', eave: 7.4, pitch: 40, gables: [{ at: 3.9, width: 3.4, pitch: 60, depth: 4 }] },
    floors: [
      { height: 3.8, sill: 1.1, lintel: '#c9bfae', windows: [{ at: 3.2, width: 0.9, height: 2.1, head: 'segment', panes: [1, 2] }, { at: 4.6, width: 0.9, height: 2.1, head: 'segment', panes: [1, 2] }] },
      { height: 3.4, lintel: '#c9bfae', windows: [{ at: 1.0, width: 0.8, height: 1.7, head: 'segment' }, { at: 3.2, width: 0.85, height: 1.8, head: 'segment', panes: [1, 2] }, { at: 4.6, width: 0.85, height: 1.8, head: 'segment', panes: [1, 2] }] },
      attic(3.9, 0.8),
    ],
    doors: [{ at: 1.0, width: 0.95, height: 2.3, colour: '#3a2a24', recess: 0.4, panels: 3, transom: 0.4 }],
    mouldings: { courses: [{ at: 3.8, colour: '#c9bfae' }], plinth: { height: 0.8, colour: '#6c625a' } },
    porch: { width: 2.0, depth: 1.6, posts: 2, colour: '#ece8dc' }, steps: 4, bargeboard: '#ece8dc',
  },
  {
    osm: 'w1433587477', archetype: 'victorian-house', front: [-2.8, -9.83], note: '39 Sussex Avenue',
    wall: '#8e3f2d', roof: '#4b4a4e', trim: '#ece8dc',
    bands: [{ material: 'brick', mortar: '#b9a898', floor: 3.4 }],
    roofShape: { shape: 'side-gable', eave: 7.4, pitch: 40, gables: [{ at: 1.7, width: 3.4, pitch: 60, depth: 4 }] },
    floors: [
      { height: 3.8, sill: 1.1, lintel: '#c9bfae', windows: [{ at: 1.0, width: 0.9, height: 2.1, head: 'segment', panes: [1, 2] }, { at: 2.4, width: 0.9, height: 2.1, head: 'segment', panes: [1, 2] }] },
      { height: 3.4, lintel: '#c9bfae', windows: [{ at: 1.0, width: 0.85, height: 1.8, head: 'segment', panes: [1, 2] }, { at: 2.4, width: 0.85, height: 1.8, head: 'segment', panes: [1, 2] }, { at: 4.5, width: 0.8, height: 1.7, head: 'segment' }] },
      attic(1.7, 0.8),
    ],
    doors: [{ at: 4.5, width: 0.95, height: 2.3, colour: '#3a2a24', recess: 0.4, panels: 3, transom: 0.4 }],
    mouldings: { courses: [{ at: 3.8, colour: '#c9bfae' }], plinth: { height: 0.8, colour: '#6c625a' } },
    porch: { width: 2.0, depth: 1.6, posts: 2, colour: '#ece8dc' }, steps: 4, bargeboard: '#ece8dc',
  },
  {
    osm: 'w127479255', archetype: 'victorian-house', front: [-3.03, -9.5], note: '37 Sussex Avenue',
    wall: '#79352a', roof: '#45444a', trim: '#f1eee6',
    bands: [{ material: 'brick', mortar: '#a89584', floor: 3.4 }],
    roofShape: { shape: 'side-gable', eave: 7.1, pitch: 40, gables: [{ at: 4.4, width: 2.8, pitch: 64, depth: 3 }] },
    floors: [
      { height: 3.8, sill: 1.0, windows: [{ at: 2.3, width: 0.8, height: 2.1, panes: [1, 2] }] },
      { height: 3.3, windows: [{ at: 1.0, width: 0.8, height: 1.7, panes: [1, 2] }, { at: 2.3, width: 0.8, height: 1.7, panes: [1, 2] }] },
      attic(4.4, 0.6, 'flat'),
    ],
    doors: [{ at: 0.85, width: 0.95, height: 2.3, colour: '#3f5f99', glazed: true, recess: 0.3, transom: 0.4 }],
    mouldings: { courses: [{ at: 3.8, colour: '#c8baa6' }], plinth: { height: 0.6, colour: '#5c544e' } },
    bayWindow: { floors: 2, shape: 'box', at: 'right', width: 2.4, depth: 0.7, colour: '#79352a' },
    porch: { width: 1.8, depth: 1.6, posts: 2, colour: '#f1eee6' }, steps: 3, bargeboard: '#f1eee6',
  },
  {
    osm: 'w1433587478', archetype: 'victorian-house', front: [-2.17, -8.44], note: '35 Sussex Avenue',
    wall: '#79352a', roof: '#45444a', trim: '#f1eee6',
    bands: [{ material: 'brick', mortar: '#a89584', floor: 3.4 }],
    roofShape: { shape: 'side-gable', eave: 7.1, pitch: 40, gables: [{ at: 1.4, width: 2.8, pitch: 64, depth: 3 }] },
    floors: [
      { height: 3.8, sill: 1.0, windows: [{ at: 3.5, width: 0.8, height: 2.1, panes: [1, 2] }] },
      { height: 3.3, windows: [{ at: 3.5, width: 0.8, height: 1.7, panes: [1, 2] }, { at: 4.8, width: 0.8, height: 1.7, panes: [1, 2] }] },
      attic(1.4, 0.6, 'flat'),
    ],
    doors: [{ at: 4.85, width: 0.95, height: 2.3, colour: '#2f6a4e', glazed: true, recess: 0.3, transom: 0.4 }],
    mouldings: { courses: [{ at: 3.8, colour: '#c8baa6' }], plinth: { height: 0.6, colour: '#5c544e' } },
    bayWindow: { floors: 2, shape: 'box', at: 'left', width: 2.4, depth: 0.7, colour: '#79352a' },
    porch: { width: 1.8, depth: 1.6, posts: 2, colour: '#f1eee6' }, steps: 3, bargeboard: '#f1eee6',
  },
  {
    osm: 'w127479260', archetype: 'victorian-house', front: [-1.69, -6.48], note: '33 Sussex Avenue',
    wall: '#e4d4a6', roof: '#5a5650', trim: '#f2eddc',
    bands: [{ material: 'painted-brick', mortar: '#d6c79c' }],
    roofShape: { shape: 'flat' },
    floors: [
      { height: 3.6, sill: 1.0, windows: [{ at: 1.2, width: 0.9, height: 2.0, panes: [1, 2] }, { at: 6.1, width: 1.2, height: 1.8, panes: [2, 2] }] },
      { height: 3.4, windows: [{ at: 1.2, width: 0.9, height: 1.7, panes: [1, 2] }, { at: 3.9, width: 0.9, height: 2.0, panes: [1, 2] }, { at: 6.1, width: 1.2, height: 1.6, panes: [2, 2] }] },
    ],
    doors: [{ at: 4.3, width: 0.95, height: 2.3, colour: '#c69a4c', glazed: true, recess: 0.3 }],
    mouldings: { cornice: { colour: '#f0ebdc', height: 0.6, out: 0.35, brackets: 6 }, plinth: { height: 0.9, colour: '#b9b29e' } },
    porch: { width: 4.8, depth: 2.2, posts: 3, colour: '#f0ebdc' }, steps: 5,
  },
  {
    osm: 'w127479257', archetype: 'victorian-house', front: [-1.06, -8.23], note: '31 Sussex Avenue',
    wall: '#a8522f', roof: '#3a3c42', trim: '#e3d6b2',
    bands: [{ material: 'brick', mortar: '#c2a88a' }],
    roofShape: { shape: 'flat' },
    floors: [
      { height: 3.4, sill: 1.2, windows: [] },
      { height: 3.0, windows: [{ at: 1.75, width: 0.85, height: 1.8, head: 'segment', panes: [1, 2], lintel: '#e3d6b2' }] },
      { height: 3.2, sill: 1.0, windows: [{ at: 1.75, width: 0.7, height: 1.5, head: 'round', panes: [1, 2], lintel: '#e3d6b2' }] },
    ],
    doors: [{ at: 1.75, width: 1.0, height: 2.6, colour: '#232325', head: 'round', recess: 0.5, glazed: true, surround: { kind: 'hood', colour: '#2a2a2c' } }],
    mouldings: { quoins: { colour: '#e3d6b2' }, cornice: { colour: '#3a3c42', height: 0.35, out: 0.3, brackets: 2 } },
    parts: [
      { type: 'mansard', outline: [[1.34, -6.21], [-4.81, -4.44], [-2.77, 2.67], [3.38, 0.9]], y: 6.6, height: 2.2, inset: 0.9 },
      { type: 'mansard', outline: [[-2.69, -7.75], [0.64, -8.73], [1.56, -5.66], [-1.82, -4.69]], y: 9.6, height: 1.8, inset: 0.5 },
    ],
    steps: 4,
  },
  {
    osm: 'w127479259', archetype: 'victorian-house', front: [-2.64, -5.77], note: '29 Sussex Avenue',
    wall: '#e6e4dc', roof: '#3b3c40', trim: '#5a3a2e',
    bands: [{ material: 'painted-brick', mortar: '#d8d6ce' }],
    roofShape: { shape: 'mansard', eave: 6.4, mansard: { height: 2.2, inset: 0.8 } },
    floors: [
      { height: 3.5, sill: 1.0, windows: [{ at: 1.95, width: 1.1, height: 1.9, panes: [2, 2] }] },
      { height: 3.0, windows: [{ at: 1.45, width: 1.9, height: 1.6, panes: [3, 2] }] },
    ],
    doors: [{ at: 0.7, width: 0.9, height: 2.3, colour: '#5a3a2e', glazed: true, recess: 0.3 }],
    mouldings: { cornice: { colour: '#5a3a2e', height: 0.35, out: 0.3, brackets: 3 } },
    parts: [
      { type: 'mansard', outline: [[0.95, -8.28], [-1.64, -7.54], [-0.82, -4.65], [1.78, -5.4]], y: 8.4, height: 0.9, inset: 0.6 },
      { type: 'dormers', at: [[-2.35, -4.74]], width: 1.8, body: 0.9, gable: 0.5, depth: 1.5, window: { width: 1.2, height: 1.0, glass: '#2b3036' } },
    ],
    porch: { width: 2.9, depth: 1.5, posts: 2, colour: '#f2f0ea' }, steps: 4,
  },
];

export default entries;
