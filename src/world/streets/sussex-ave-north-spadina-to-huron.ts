import type { StreetEntry } from '../appearance/street-profile.ts';

const dormer = (at: [number, number], width = 1.5) =>
  ({ type: 'dormers' as const, at: [at], width, body: 0.4, gable: 1.0, depth: 2.5, window: { width: 0.8, height: 1.0, glass: '#2b3036' } });
const attic = (at: number, width = 0.7) => ({ height: 3.0, sill: 0.5, windows: [{ at, width, height: 1.1, panes: [2, 1] as [number, number], lintel: 'none' as const }] });

const entries: StreetEntry[] = [
  {
    osm: 'w1433584640', archetype: 'victorian-house', front: [2.71, 9.54], note: '44 Sussex Avenue',
    wall: '#a24a31', roof: '#47474a', trim: '#e9e6de',
    bands: [{ material: 'brick', mortar: '#c3b4a3', floor: 3.4 }],
    roofShape: { shape: 'side-gable', eave: 7.3, pitch: 40, gables: [{ at: 2.4, width: 4.2, pitch: 55, depth: 4 }] },
    floors: [
      { height: 3.9, sill: 1.3, lintel: '#b0aea8', windows: [{ at: 2.4, width: 2.0, height: 1.8, panes: [3, 1] }] },
      { height: 3.4, lintel: '#b0aea8', windows: [{ at: 2.4, width: 1.6, height: 1.6, panes: [2, 1] }, { at: 5.2, width: 0.8, height: 2.0 }] },
      { height: 3.0, sill: 0.4, windows: [{ at: 2.4, width: 0.9, height: 1.3, head: 'round', panes: [2, 2], lintel: 'none' }] },
    ],
    doors: [{ at: 5.2, width: 1.0, height: 2.4, colour: '#3c3634', glazed: true, head: 'round', recess: 0.9 }],
    mouldings: { courses: [{ at: 3.9, colour: '#b0aea8' }], plinth: { height: 0.8, colour: '#8f8a83' } },
    steps: 4, bargeboard: '#e9e6de',
    parts: [dormer([4.74, 8.67], 1.4)],
  },
  {
    osm: 'w1433584634', archetype: 'victorian-house', front: [2.69, 9.66], note: '42 Sussex Avenue',
    wall: '#a24a31', roof: '#47474a', trim: '#e9e6de',
    bands: [{ material: 'brick', mortar: '#c3b4a3', floor: 3.4 }],
    roofShape: { shape: 'side-gable', eave: 7.3, pitch: 40, gables: [{ at: 3.4, width: 4.2, pitch: 55, depth: 4 }] },
    floors: [
      { height: 3.9, sill: 1.3, lintel: '#b0aea8', windows: [{ at: 3.4, width: 2.0, height: 1.8, panes: [3, 1] }] },
      { height: 3.4, lintel: '#b0aea8', windows: [{ at: 0.8, width: 0.8, height: 2.0 }, { at: 3.4, width: 1.6, height: 1.6, panes: [2, 1] }] },
      { height: 3.0, sill: 0.4, windows: [{ at: 3.4, width: 0.9, height: 1.3, head: 'round', panes: [2, 2], lintel: 'none' }] },
    ],
    doors: [{ at: 0.8, width: 1.0, height: 2.4, colour: '#3c3634', glazed: true, head: 'round', recess: 0.9 }],
    mouldings: { courses: [{ at: 3.9, colour: '#b0aea8' }], plinth: { height: 0.8, colour: '#8f8a83' } },
    steps: 4, bargeboard: '#e9e6de',
    parts: [dormer([0.59, 9.91], 1.4)],
  },
  {
    osm: 'w1433584639', archetype: 'victorian-house', front: [2.65, 9.1], note: '40 Sussex Avenue',
    wall: '#4b5457', roof: '#3d3f43', trim: '#efeee9',
    bands: [{ material: 'painted-brick', mortar: '#5f686b', floor: 3.6 }],
    roofShape: { shape: 'front-gable', eave: 9.2, pitch: 55 },
    floors: [
      { height: 4.2, sill: 1.4, windows: [{ at: 4.5, width: 1.6, height: 2.0, head: 'round', panes: [3, 2] }] },
      { height: 3.6, windows: [{ at: 1.5, width: 0.8, height: 1.8, head: 'round', panes: [1, 2] }, { at: 4.1, width: 1.7, height: 1.9, head: 'round', panes: [3, 2] }, { at: 5.8, width: 0.6, height: 1.7, head: 'round' }] },
      { height: 3.0, sill: 0.4, windows: [{ at: 2.95, width: 0.7, height: 1.2, panes: [1, 2], lintel: 'none' }, { at: 3.7, width: 0.7, height: 1.2, panes: [1, 2], lintel: 'none' }] },
    ],
    doors: [{ at: 1.5, width: 1.1, height: 2.6, colour: '#2f3436', glazed: true, head: 'round', recess: 0.8 }],
    mouldings: { courses: [{ at: 4.2, colour: '#5c6568' }, { at: 7.8, colour: '#5c6568' }], plinth: { height: 1.1, colour: '#3f4649' } },
    steps: 6, bargeboard: '#f4f3ef',
  },
  {
    osm: 'w1433584638', archetype: 'victorian-house', front: [2.76, 8.94], note: '38 Sussex Avenue',
    wall: '#9a4634', roof: '#45454a', trim: '#f1efe9',
    bands: [{ material: 'brick', mortar: '#bba998', floor: 3.4 }],
    roofShape: { shape: 'side-gable', eave: 7.5, pitch: 40, gables: [{ at: 2.3, width: 4.4, pitch: 55, depth: 4 }] },
    floors: [
      { height: 4.0, sill: 1.3, windows: [{ at: 1.9, width: 1.4, height: 1.8, panes: [2, 2] }] },
      { height: 3.5, windows: [{ at: 1.9, width: 1.2, height: 1.7, panes: [2, 2] }, { at: 5.3, width: 0.8, height: 1.7 }] },
      { height: 3.0, sill: 0.1, windows: [{ at: 2.3, width: 1.6, height: 1.5, panes: [3, 1], lintel: 'none' }] },
    ],
    doors: [{ at: 5.3, width: 0.9, height: 2.3, colour: '#5d6a63', glazed: true, recess: 0.2, surround: { kind: 'hood' } }],
    mouldings: { plinth: { height: 1.0, colour: '#7d746b' } },
    steps: 6, bargeboard: '#f4f3ef',
  },
  {
    osm: 'w1433584637', archetype: 'victorian-house', front: [2.93, 9.67], note: '36 Sussex Avenue',
    wall: '#8a3f2e', roof: '#8e4a3c', trim: '#e8e5dc',
    bands: [{ to: 3.6, material: 'rough-stone', colour: '#7c6b5c', mortar: '#9b8f82' }, { material: 'brick', mortar: '#ad9c8b', floor: 3.4 }],
    roofShape: { shape: 'hipped', eave: 8.0, pitch: 50 },
    floors: [
      { height: 4.0, sill: 1.4, windows: [{ at: 1.6, width: 1.9, height: 1.8, panes: [3, 2] }] },
      { height: 3.6, windows: [{ at: 1.55, width: 2.1, height: 1.8, panes: [3, 2], frame: '#5f7c69', lintel: 'none' }, { at: 4.6, width: 0.8, height: 1.7 }] },
    ],
    doors: [{ at: 4.6, width: 0.95, height: 2.4, colour: '#4b4038', glazed: true, transom: 0.4, recess: 0.4 }],
    steps: 6,
    parts: [
      { type: 'block', outline: [[0.41, 10.42], [2.71, 9.74], [2.87, 10.26], [0.57, 10.95]], height: 0.5, y: 4.0, colour: '#5f7c69' },
      { type: 'block', outline: [[0.41, 10.42], [2.71, 9.74], [2.87, 10.26], [0.57, 10.95]], height: 0.35, y: 6.75, colour: '#5f7c69' },
      { type: 'dormers', at: [[1.43, 9.81]], width: 2.0, body: 0.6, gable: 1.6, depth: 2.5, colour: '#5f7c69', window: { width: 1.3, height: 1.0, glass: '#2b3036' } },
    ],
  },
  {
    osm: 'w1433584636', archetype: 'victorian-house', front: [2.29, 8.45], note: '34 Sussex Avenue',
    wall: '#b0553a', roof: '#44434a', trim: '#ece7da',
    bands: [{ material: 'brick', mortar: '#cdbca8', floor: 3.4 }],
    roofShape: { shape: 'side-gable', eave: 7.2, pitch: 40, gables: [{ at: 1.95, width: 3.8, pitch: 60, depth: 4 }] },
    floors: [
      { height: 3.9, sill: 1.5, windows: [{ at: 1.2, width: 0.75, height: 1.9 }, { at: 2.7, width: 0.75, height: 1.9 }] },
      { height: 3.3, windows: [{ at: 1.2, width: 0.75, height: 1.6 }, { at: 2.7, width: 0.75, height: 1.6 }, { at: 4.9, width: 0.75, height: 1.6 }] },
      attic(1.95),
    ],
    doors: [{ at: 4.95, width: 0.95, height: 2.4, colour: '#d8ccb0', glazed: true, transom: 0.4, recess: 0.2 }],
    mouldings: { plinth: { height: 0.9, colour: '#7d5a48' } },
    porch: { width: 2.2, depth: 2.0, posts: 2, colour: '#ddd6c3' }, steps: 4, bargeboard: '#3d3029',
    parts: [dormer([4.16, 7.59], 1.6)],
  },
  {
    osm: 'w802228282', archetype: 'victorian-house', front: [2.75, 8.68], note: '32 Sussex Avenue',
    wall: '#b0553a', roof: '#44434a', trim: '#ece7da',
    bands: [{ material: 'brick', mortar: '#cdbca8', floor: 3.4 }],
    roofShape: { shape: 'side-gable', eave: 7.2, pitch: 40, gables: [{ at: 3.75, width: 3.8, pitch: 60, depth: 4 }] },
    floors: [
      { height: 3.9, sill: 1.5, windows: [{ at: 3.0, width: 0.75, height: 1.9 }, { at: 4.5, width: 0.75, height: 1.9 }] },
      { height: 3.3, windows: [{ at: 0.75, width: 0.75, height: 1.6 }, { at: 3.0, width: 0.75, height: 1.6 }, { at: 4.5, width: 0.75, height: 1.6 }] },
      attic(3.75),
    ],
    doors: [{ at: 0.75, width: 0.95, height: 2.4, colour: '#d8ccb0', glazed: true, transom: 0.4, recess: 0.2 }],
    mouldings: { plinth: { height: 0.9, colour: '#7d5a48' } },
    porch: { width: 2.2, depth: 2.0, posts: 2, colour: '#ddd6c3' }, steps: 4, bargeboard: '#3d3029',
    parts: [dormer([0.73, 9], 1.6)],
  },
  {
    osm: 'w802228283', archetype: 'victorian-house', front: [2.49, 9.3], note: '30 Sussex Avenue',
    wall: '#6c706c', roof: '#3f4043', trim: '#3c3a38',
    bands: [{ material: 'painted-brick', mortar: '#7c807c', floor: 3.4 }],
    roofShape: { shape: 'side-gable', eave: 7.0, pitch: 40, gables: [{ at: 2.0, width: 3.9, pitch: 60, depth: 4 }] },
    floors: [
      { height: 3.8, sill: 1.4, windows: [{ at: 1.3, width: 0.8, height: 1.9 }, { at: 2.8, width: 0.8, height: 1.9 }] },
      { height: 3.2, windows: [{ at: 1.3, width: 0.75, height: 1.6 }, { at: 2.8, width: 0.75, height: 1.6 }, { at: 5.1, width: 0.75, height: 1.6 }] },
      attic(2.0),
    ],
    doors: [{ at: 5.1, width: 0.95, height: 2.4, colour: '#2f302f', glazed: true, transom: 0.4, recess: 0.2 }],
    mouldings: { plinth: { height: 0.9, colour: '#555855' } },
    porch: { width: 2.4, depth: 2.2, posts: 2, colour: '#5e615e' }, steps: 4, bargeboard: '#2f2c2a',
    parts: [dormer([4.43, 8.46], 1.6)],
  },
  {
    osm: 'w1433584635', archetype: 'victorian-house', front: [2.61, 9.34], note: '28 Sussex Avenue',
    wall: '#6c706c', roof: '#3f4043', trim: '#3c3a38',
    bands: [{ material: 'painted-brick', mortar: '#7c807c', floor: 3.4 }],
    roofShape: { shape: 'side-gable', eave: 7.0, pitch: 40, gables: [{ at: 3.0, width: 3.4, pitch: 60, depth: 4 }] },
    floors: [
      { height: 3.8, sill: 1.4, windows: [{ at: 3.0, width: 0.8, height: 1.9 }, { at: 4.1, width: 0.6, height: 1.9 }] },
      { height: 3.2, windows: [{ at: 0.7, width: 0.75, height: 1.6 }, { at: 2.6, width: 0.75, height: 1.6 }, { at: 3.9, width: 0.75, height: 1.6 }] },
      attic(3.0),
    ],
    doors: [{ at: 0.7, width: 0.95, height: 2.4, colour: '#2f302f', glazed: true, transom: 0.4, recess: 0.2 }],
    mouldings: { plinth: { height: 0.9, colour: '#555855' } },
    porch: { width: 1.9, depth: 2.2, posts: 2, colour: '#5e615e' }, steps: 4, bargeboard: '#2f2c2a',
    parts: [dormer([0.91, 9.51], 1.4)],
  },
  {
    osm: 'w204343782', archetype: 'low-rise', front: [0.19, 5.99], note: '26 Sussex Avenue',
    wall: '#e4e1da', roof: '#3c3d40', trim: '#f2f0ea',
    bands: [{ material: 'stucco', window: 'none' }],
    roofShape: { shape: 'hipped', eave: 3.4, pitch: 50 },
    doors: [
      { at: 1.45, width: 2.3, height: 2.2, colour: '#e9e6de', panels: 4, recess: 0.15 },
      { at: 4.1, width: 2.3, height: 2.2, colour: '#e9e6de', panels: 4, recess: 0.15 },
    ],
    mouldings: { pilasters: { at: [0.15, 2.78, 5.43], width: 0.3, out: 0.06, to: 3.2 }, cornice: { height: 0.25, out: 0.2 } },
    parts: [
      { type: 'dormers', at: [[-1.23, 6.05], [1.48, 5.35]], width: 1.4, body: 0.2, gable: 0.6, depth: 2.0, window: { width: 0.8, height: 0.9, glass: '#2b3036' } },
    ],
  },
];

export default entries;
