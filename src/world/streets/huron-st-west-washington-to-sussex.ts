import type { StreetEntry } from '../appearance/street-profile.ts';

const attic = (at: number, width = 0.7) => ({ at, width, height: 1.1, panes: [2, 1] as [number, number], lintel: 'none' as const });
const porch = (a: [number, number], b: [number, number], aOut: [number, number], bOut: [number, number], postA: [number, number], postB: [number, number]) => [
  { type: 'colonnade' as const, from: postA, to: postB, count: 2, radius: 0.1, height: 3.0, y: 0, beam: 0.25 },
  { type: 'block' as const, outline: [a, b, bOut, aOut], height: 0.2, y: 3.0, colour: '#f1efe9' },
];
const W = 5.536;
const rowFloors = [
  { height: 3.8, sill: 1.4, windows: [0, 1, 2, 3, 4].map((i) => ({ at: i * W + 3.6, width: 1.4, height: 1.8, panes: [2, 2] as [number, number] })) },
  { height: 3.2, windows: [0, 1, 2, 3, 4].flatMap((i) => [{ at: i * W + 1.3, width: 0.75, height: 1.6 }, { at: i * W + 3.6, width: 0.75, height: 1.6 }]) },
  { height: 3.0, sill: 0.4, windows: [0, 1, 2, 3, 4].map((i) => attic(i * W + 3.6)) },
];

const entries: StreetEntry[] = [
  {
    osm: 'w204342862', archetype: 'shop-row', front: [9.51, -1.32], note: '386 Huron Street',
    wall: '#e6e4de', roof: '#3a3a3c', trim: '#1e1e1f', material: 'painted-brick',
    bands: [{ material: 'painted-brick', mortar: '#d6d4ce' }],
    roofShape: { shape: 'flat' },
    floors: [
      { height: 3.2, sill: 0.9, frame: '#1e1e1f', lintel: '#d9d7d1', windows: [{ at: 1.9, width: 0.95, height: 1.7, panes: [1, 2] }, { at: 3.8, width: 0.95, height: 1.7, panes: [1, 2] }] },
      { height: 3.2, sill: 0.9, frame: '#1e1e1f', lintel: '#d9d7d1', windows: [{ at: 1.9, width: 0.95, height: 1.7, panes: [1, 2] }, { at: 3.8, width: 0.95, height: 1.7, panes: [1, 2] }] },
    ],
    mouldings: { cornice: { colour: '#1e1e1f', brackets: 4 }, courses: [{ at: 5.2, colour: '#d9d7d1' }] },
    shop: {
      height: 3.6, frame: '#1e1e1f',
      sign: { text: 'HURON TRADING CO.', colour: '#1e1e1f', textColour: '#c8a45a', font: 'serif', weight: 'regular' },
      panes: 2, mullions: { count: 3, colour: '#1e1e1f' }, transom: 0.5, riser: { height: 0.5, colour: '#1e1e1f' },
      pilasters: '#1e1e1f',
      entrance: { at: 'centre', recess: 0.5, glazed: true },
    },
  },
  {
    osm: 'w98271996', archetype: 'victorian-house', front: [7.44, -2.01], note: '388 Huron Street',
    wall: '#9c3f2e', roof: '#45454a', trim: '#5f8070',
    bands: [{ material: 'brick', mortar: '#b6a493', floor: 3.4 }],
    roofShape: { shape: 'side-gable', eave: 7.5, pitch: 40, gables: [{ at: 4.95, width: 4.0, pitch: 58, depth: 4 }] },
    floors: [
      { height: 3.9, sill: 1.2, windows: [{ at: 5.0, width: 0.8, height: 2.0, panes: [1, 2] }, { at: 6.2, width: 0.6, height: 2.0, panes: [1, 2] }] },
      { height: 3.4, windows: [{ at: 1.5, width: 2.6, height: 1.6, panes: [4, 1] }, { at: 5.0, width: 0.8, height: 1.7, panes: [1, 2] }, { at: 6.2, width: 0.6, height: 1.7, panes: [1, 2] }] },
      { height: 3.0, sill: 0.4, windows: [attic(4.95, 0.8)] },
    ],
    doors: [{ at: 1.5, width: 0.95, height: 2.3, colour: '#6a2c22', glazed: true, recess: 0.3 }],
    mouldings: { courses: [{ at: 3.9, colour: '#5f8070' }], plinth: { height: 0.9, colour: '#7a6d62' } },
    porch: { width: 3.0, depth: 1.8, posts: 2, colour: '#5f8070' }, steps: 5, bargeboard: '#4f7462',
  },
  {
    osm: 'w127479315', archetype: 'victorian-house', front: [6.37, -2.03], note: '390-398 Huron Street',
    wall: '#a14a33', roof: '#46464a', trim: '#f1efe9',
    bands: [{ material: 'brick', mortar: '#bfae9c', floor: 3.4 }],
    roofShape: {
      shape: 'side-gable', eave: 7.0, pitch: 40,
      gables: [
        { at: 3.6, width: 3.6, pitch: 58, depth: 4, fill: 'stucco', colour: '#ebe7dc' },
        { at: W + 3.6, width: 3.6, pitch: 58, depth: 4, fill: 'stucco', colour: '#ebe7dc' },
        { at: 2 * W + 3.6, width: 3.6, pitch: 58, depth: 4 },
        { at: 3 * W + 3.6, width: 3.6, pitch: 58, depth: 4 },
        { at: 4 * W + 3.6, width: 3.6, pitch: 58, depth: 4 },
      ],
    },
    floors: rowFloors,
    doors: [0, 1, 2, 3, 4].map((i) => ({ at: i * W + 1.3, width: 0.95, height: 2.3, colour: ['#2f2a27', '#3c4a3e', '#2a2a2c', '#5a2a22', '#2f2a27'][i]!, glazed: true, recess: 0.25 })),
    mouldings: { plinth: { height: 0.9, colour: '#7b6f64' } },
    porch: { width: 2.5, depth: 2.1, posts: 2, colour: '#f1efe9' }, steps: 4, bargeboard: '#f1efe9',
    parts: [
      ...porch([8.53, 5.88], [7.9, 3.56], [10.55, 5.32], [9.92, 3.01], [10.37, 5.22], [9.82, 3.19]),
      ...porch([7.07, 0.54], [6.44, -1.77], [9.1, -0.01], [8.46, -2.33], [8.91, -0.12], [8.36, -2.14]),
      ...porch([5.61, -4.8], [4.98, -7.12], [7.64, -5.35], [7, -7.67], [7.45, -5.46], [6.9, -7.49]),
      ...porch([4.15, -10.13], [3.52, -12.45], [6.18, -10.69], [5.54, -13], [5.99, -10.79], [5.44, -12.82]),
    ],
  },
  {
    osm: 'w127479317', archetype: 'victorian-house', front: [6.49, -1.93], note: '400 Huron Street',
    wall: '#9a432f', roof: '#45454a', trim: '#e9e6de',
    bands: [{ material: 'brick', mortar: '#b4a291', floor: 3.5 }],
    roofShape: { shape: 'side-gable', eave: 7.5, pitch: 40, gables: [{ at: 4.1, width: 5.2, pitch: 55, depth: 5 }] },
    floors: [
      { height: 4.0, sill: 1.3, windows: [{ at: 4.3, width: 1.6, height: 2.0, head: 'round', panes: [2, 2] }] },
      { height: 3.5, windows: [{ at: 1.4, width: 0.8, height: 2.1, head: 'round' }, { at: 4.3, width: 1.8, height: 1.7, panes: [3, 2] }] },
      { height: 3.0, sill: 0.4, windows: [attic(4.1, 1.0)] },
    ],
    doors: [{ at: 1.4, width: 1.0, height: 2.5, colour: '#b5462e', glazed: true, head: 'round', recess: 0.5 }],
    mouldings: { courses: [{ at: 4.0, colour: '#d8d2c6' }], plinth: { height: 1.0, colour: '#6f655c' } },
    steps: 6, bargeboard: '#262423',
  },
  {
    osm: 'w127479316', archetype: 'victorian-house', front: [8.46, -2.23], note: '402-404 Huron Street',
    wall: '#a24a32', roof: '#46454a', trim: '#efece4',
    bands: [{ material: 'brick', mortar: '#bfae9c', floor: 3.4 }],
    roofShape: {
      shape: 'side-gable', eave: 7.0, pitch: 40,
      gables: [{ at: 2.0, width: 3.8, pitch: 60, depth: 4 }, { at: 9.8, width: 3.8, pitch: 60, depth: 4 }],
    },
    floors: [
      { height: 3.8, sill: 1.4, windows: [{ at: 1.4, width: 0.8, height: 1.9 }, { at: 2.6, width: 0.8, height: 1.9 }, { at: 9.2, width: 0.8, height: 1.9 }, { at: 10.4, width: 0.8, height: 1.9 }] },
      { height: 3.2, windows: [{ at: 1.4, width: 0.8, height: 1.6 }, { at: 2.6, width: 0.8, height: 1.6 }, { at: 4.9, width: 0.8, height: 1.6 }, { at: 6.9, width: 0.8, height: 1.6 }, { at: 9.2, width: 0.8, height: 1.6 }, { at: 10.4, width: 0.8, height: 1.6 }] },
      { height: 3.0, sill: 0.4, windows: [attic(2.0), attic(9.8)] },
    ],
    doors: [
      { at: 5.0, width: 0.95, height: 2.4, colour: '#3b3330', glazed: true, transom: 0.4, recess: 0.2 },
      { at: 6.8, width: 0.95, height: 2.4, colour: '#3b3330', glazed: true, transom: 0.4, recess: 0.2 },
    ],
    mouldings: { plinth: { height: 0.9, colour: '#6f655c' } },
    porch: { width: 5.0, depth: 2.2, posts: 2, colour: '#efece4' }, steps: 4, bargeboard: '#f1eee6',
  },
];

export default entries;
