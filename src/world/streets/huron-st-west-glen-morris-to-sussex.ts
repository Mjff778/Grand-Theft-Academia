import type { StreetEntry } from '../appearance/street-profile.ts';

const attic = (at: number, width = 0.7) =>
  ({ height: 3.0, sill: 0.5, windows: [{ at, width, height: 1.0, head: 'round' as const, panes: [2, 2] as [number, number], lintel: 'none' as const }] });

const entries: StreetEntry[] = [
  {
    osm: 'w127479283', archetype: 'low-rise', front: [6.24, -1.78], note: '364 Huron Street',
    wall: '#bcb9b1', roof: '#4a4a4c', trim: '#2a2b2d', glass: '#2a3035',
    bands: [{ material: 'metal', colour: '#bcb9b1' }],
    roofShape: { shape: 'flat' },
    floors: [
      { height: 3.1, sill: 0.4, frame: '#2a2b2d', lintel: 'none', windows: [{ at: 2.6, width: 2.4, height: 2.2, panes: [2, 1] }] },
      { height: 3.0, sill: 0.8, frame: '#2a2b2d', lintel: 'none', windows: [{ at: 2.6, width: 0.8, height: 1.7 }, { at: 5.6, width: 1.6, height: 1.6, panes: [2, 1] }] },
      { height: 3.0, sill: 0.3, frame: '#2a2b2d', lintel: 'none', windows: [{ at: 2.6, width: 1.6, height: 2.2, panes: [2, 1] }, { at: 5.6, width: 1.6, height: 2.2, panes: [2, 1] }] },
      { height: 3.0, sill: 0.3, frame: '#2a2b2d', lintel: 'none', windows: [{ at: 4.1, width: 2.6, height: 2.2, panes: [3, 1] }] },
    ],
    doors: [{ at: 7.3, width: 1.0, height: 2.3, colour: '#2a2b2d', glazed: true, recess: 0.2 }],
    mouldings: { cornice: { colour: '#2a2b2d', height: 0.2, out: 0.08 }, courses: [{ at: 6.05, colour: '#2a2b2d', height: 0.2, out: 0.25 }] },
  },
  {
    osm: 'w859052083', archetype: 'low-rise', front: [6.47, -1.9], note: '366 Huron Street',
    wall: '#7d5538', roof: '#3a3634', trim: '#2c2826', glass: '#2a3035',
    bands: [{ material: 'siding', colour: '#7d5538' }],
    roofShape: { shape: 'flat' },
    floors: [
      { height: 3.4, sill: 0.6, frame: '#2c2826', lintel: 'none', windows: [{ at: 4.3, width: 1.8, height: 2.0, panes: [2, 1] }] },
      { height: 3.2, sill: 0.8, frame: '#2c2826', lintel: 'none', windows: [{ at: 3.6, width: 2.8, height: 1.5, panes: [3, 1] }] },
    ],
    doors: [{ at: 1.3, width: 1.0, height: 2.3, colour: '#4a3424', glazed: true, recess: 0.4 }],
    mouldings: { cornice: { colour: '#2c2826', height: 0.2, out: 0.1 } },
  },
  {
    osm: 'w127479510', archetype: 'victorian-house', front: [8.29, -2.95], note: '370 Huron Street',
    wall: '#ded7c2', roof: '#2e2f33', trim: '#f2efe6',
    bands: [{ material: 'painted-brick', mortar: '#cbc4ae' }],
    roofShape: { shape: 'mansard', eave: 6.8, mansard: { height: 3.0, inset: 1.0 } },
    floors: [
      { height: 3.6, sill: 0.7, windows: [{ at: 1.6, width: 0.95, height: 2.5, head: 'round', panes: [1, 3] }] },
      { height: 3.2, windows: [{ at: 1.6, width: 0.9, height: 1.8, panes: [1, 2] }, { at: 4.6, width: 0.9, height: 1.8, panes: [1, 2] }] },
    ],
    doors: [{ at: 7.3, width: 0.95, height: 2.3, colour: '#4a3a30', recess: 0.5, transom: 0.4 }],
    mouldings: { cornice: { colour: '#2e2f33', height: 0.35, out: 0.3 } },
    bayWindow: { floors: 1, shape: 'box', at: 'centre', width: 2.8, depth: 0.8, colour: '#ded7c2' },
    parts: [{ type: 'dormers', at: [[7.73, -0.24], [6.9, -3.13]], width: 1.3, body: 1.1, gable: 0.5, depth: 1.6, window: { width: 0.8, height: 1.1, glass: '#2b3036' } }],
    steps: 2,
  },
  {
    osm: 'w127479511', archetype: 'victorian-house', front: [7.6, -2.49], note: '372 Huron Street',
    wall: '#d2b98c', roof: '#4a4744', trim: '#ece6d8',
    bands: [{ material: 'brick', mortar: '#d6c8aa', floor: 3.3 }],
    roofShape: { shape: 'side-gable', eave: 7.2, pitch: 38, gables: [{ at: 4.1, width: 5.0, pitch: 50, depth: 5 }] },
    floors: [
      { height: 3.8, sill: 1.1, windows: [{ at: 5.2, width: 1.0, height: 2.0, panes: [1, 2] }, { at: 6.8, width: 1.0, height: 2.0, panes: [1, 2] }] },
      { height: 3.4, windows: [{ at: 2.2, width: 0.9, height: 1.7, panes: [1, 2] }, { at: 5.9, width: 0.9, height: 1.7, panes: [1, 2] }] },
      attic(4.1, 0.9),
    ],
    doors: [{ at: 2.2, width: 0.95, height: 2.3, colour: '#2e2a28', glazed: true, recess: 0.3, transom: 0.4 }],
    mouldings: { plinth: { height: 0.8, colour: '#7c6c5c' } },
    porch: { width: 4.0, depth: 2.0, posts: 2, colour: '#6b4a34' }, steps: 5,
  },
  {
    osm: 'w1433587474', archetype: 'victorian-house', front: [9.3, -2.75], note: '374 Huron Street',
    wall: '#ebe8e1', roof: '#38383c', trim: '#202022',
    bands: [{ material: 'painted-brick', mortar: '#dcd9d2' }],
    roofShape: { shape: 'side-gable', eave: 6.8, pitch: 40 },
    floors: [
      { height: 3.7, sill: 1.0, windows: [] },
      { height: 3.1, windows: [{ at: 1.2, width: 0.8, height: 1.7, panes: [1, 2] }, { at: 3.2, width: 0.8, height: 1.7, panes: [1, 2] }] },
    ],
    doors: [{ at: 3.4, width: 0.9, height: 2.3, colour: '#b5302a', glazed: true, recess: 0.3, transom: 0.35, surround: { kind: 'hood', colour: '#202022' } }],
    mouldings: { cornice: { colour: '#202022', height: 0.3, out: 0.25 } },
    bayWindow: { floors: 1, shape: 'box', at: 'left', width: 2.0, depth: 0.7, colour: '#ebe8e1' },
    steps: 3,
  },
  {
    osm: 'w127479509', archetype: 'victorian-house', front: [9.7, -2.97], note: '376 Huron Street',
    wall: '#9c4530', roof: '#4a4a50', trim: '#f0ede5',
    bands: [{ material: 'brick', mortar: '#c3ad98', floor: 3.4 }],
    roofShape: { shape: 'side-gable', eave: 7.0, pitch: 40, gables: [{ at: 3.2, width: 2.7, pitch: 64, depth: 3 }] },
    floors: [
      { height: 3.8, sill: 1.1, lintel: '#c9b8a2', windows: [{ at: 3.3, width: 0.9, height: 2.1, head: 'segment', panes: [1, 2] }] },
      { height: 3.3, lintel: '#c9b8a2', windows: [{ at: 1.1, width: 0.8, height: 1.7, head: 'segment', panes: [1, 2] }, { at: 2.75, width: 0.7, height: 1.7, head: 'segment', panes: [1, 2] }, { at: 3.65, width: 0.7, height: 1.7, head: 'segment', panes: [1, 2] }] },
      attic(3.2),
    ],
    doors: [{ at: 1.3, width: 0.9, height: 2.3, colour: '#b8322a', glazed: true, recess: 0.3, transom: 0.45, head: 'round' }],
    porch: { width: 4.4, depth: 1.8, posts: 2, colour: '#f0ede5' }, steps: 2, bargeboard: '#f0ede5',
  },
  {
    osm: 'w1433587475', archetype: 'victorian-house', front: [9.88, -2.66], note: '378 Huron Street',
    wall: '#9c4530', roof: '#4a4a50', trim: '#f0ede5',
    bands: [{ material: 'brick', mortar: '#c3ad98', floor: 3.4 }],
    roofShape: { shape: 'side-gable', eave: 7.0, pitch: 40, gables: [{ at: 1.4, width: 2.7, pitch: 64, depth: 3 }] },
    floors: [
      { height: 3.8, sill: 1.1, lintel: '#c9b8a2', windows: [{ at: 1.0, width: 0.8, height: 2.1, head: 'segment', panes: [1, 2] }, { at: 2.3, width: 0.6, height: 2.1, head: 'segment', panes: [1, 2] }] },
      { height: 3.3, lintel: '#c9b8a2', windows: [{ at: 0.95, width: 0.7, height: 1.7, head: 'segment', panes: [1, 2] }, { at: 1.85, width: 0.7, height: 1.7, head: 'segment', panes: [1, 2] }, { at: 4.3, width: 0.8, height: 1.7, head: 'segment', panes: [1, 2] }] },
      attic(1.4),
    ],
    doors: [{ at: 4.3, width: 0.9, height: 2.3, colour: '#1e1e20', glazed: true, recess: 0.3, transom: 0.45, head: 'round' }],
    porch: { width: 5.2, depth: 1.9, posts: 2, colour: '#9c4530' }, steps: 2, bargeboard: '#f0ede5',
  },
];

export default entries;
