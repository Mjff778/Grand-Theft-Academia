import type { StreetEntry } from '../appearance/street-profile.ts';

const BRICK = '#a3483a';
const MORTAR = '#c7b6a5';
const WHITE = '#efebe3';
const vent = (at: number) => ({ height: 3.0, sill: 0.5, windows: [{ at, width: 0.8, height: 0.5, head: 'round' as const, lintel: 'none' as const }] });
const sunburst = { fill: 'siding' as const, colour: WHITE };

const entries: StreetEntry[] = [
  {
    osm: 'w1571233773', archetype: 'victorian-house', front: [1.97, 6.51], note: '24 Sussex Avenue',
    wall: BRICK, roof: '#3d3d41', trim: WHITE,
    bands: [{ material: 'brick', mortar: MORTAR }],
    roofShape: { shape: 'side-gable', eave: 7.3, pitch: 40, gables: [{ at: 4.1, width: 3.0, pitch: 60, depth: 3 }] },
    floors: [
      { height: 3.9, sill: 1.4, lintel: '#b9a796', windows: [{ at: 1.5, width: 1.5, height: 1.7, head: 'segment', panes: [2, 1] }] },
      { height: 3.4, lintel: '#b9a796', windows: [{ at: 1.5, width: 1.5, height: 1.6, head: 'segment', panes: [2, 1] }, { at: 3.9, width: 0.8, height: 1.6, head: 'segment' }] },
      vent(4.1),
    ],
    doors: [{ at: 4.75, width: 1.0, height: 2.4, colour: '#5a3626', glazed: true, head: 'round', recess: 0.35, transom: 0.4 }],
    mouldings: { courses: [{ at: 3.9, colour: '#8e3d31' }], plinth: { height: 1.0, colour: '#8a4236' } },
    bayWindow: { floors: 1, shape: 'box', at: 'left', width: 2.4, depth: 0.7, colour: BRICK },
    steps: 6, bargeboard: '#2a2624',
  },
  {
    osm: 'w1571233776', archetype: 'victorian-house', front: [1.74, 5.99], note: '22 Sussex Avenue',
    wall: BRICK, roof: '#3d3d41', trim: WHITE,
    bands: [{ material: 'brick', mortar: MORTAR }],
    roofShape: { shape: 'side-gable', eave: 7.3, pitch: 40 },
    floors: [
      { height: 3.9, sill: 1.4, lintel: '#b9a796', windows: [{ at: 4.1, width: 1.5, height: 1.7, head: 'segment', panes: [2, 1] }] },
      { height: 3.4, lintel: '#b9a796', windows: [{ at: 1.7, width: 0.8, height: 1.6, head: 'segment' }, { at: 4.1, width: 1.5, height: 1.6, head: 'segment', panes: [2, 1] }] },
    ],
    doors: [{ at: 0.95, width: 1.0, height: 2.4, colour: '#f1eee8', glazed: true, head: 'round', recess: 0.35, transom: 0.4 }],
    mouldings: { courses: [{ at: 3.9, colour: '#8e3d31' }], plinth: { height: 1.0, colour: '#8a4236' } },
    bayWindow: { floors: 1, shape: 'box', at: 'right', width: 2.4, depth: 0.7, colour: BRICK },
    steps: 6, bargeboard: '#2a2624',
  },
  {
    osm: 'w126742866', archetype: 'victorian-house', front: [1.98, 6.16], note: '20 Sussex Avenue',
    wall: '#a0463a', roof: '#3d3d41', trim: WHITE,
    bands: [{ material: 'brick', mortar: MORTAR }],
    roofShape: { shape: 'side-gable', eave: 7.3, pitch: 40, gables: [{ at: 1.7, width: 3.4, pitch: 62, depth: 3, ...sunburst }] },
    floors: [
      { height: 3.9, sill: 1.4, windows: [{ at: 1.7, width: 0.9, height: 1.8, head: 'round' }] },
      { height: 3.4, windows: [{ at: 1.7, width: 0.9, height: 1.7, head: 'round' }, { at: 4.4, width: 0.8, height: 1.6, head: 'segment' }] },
      { height: 3.0, sill: 0.4, windows: [{ at: 1.7, width: 0.9, height: 0.9, head: 'round', lintel: 'none' }] },
    ],
    doors: [{ at: 4.75, width: 1.0, height: 2.4, colour: '#ece8e0', glazed: true, head: 'round', recess: 0.35, transom: 0.4 }],
    mouldings: { courses: [{ at: 3.9, colour: '#8e3d31' }], plinth: { height: 1.0, colour: '#8a4236' } },
    bayWindow: { floors: 2, shape: 'box', at: 'left', width: 3.0, depth: 0.6, colour: '#a0463a' },
    steps: 6, bargeboard: WHITE,
  },
  {
    osm: 'w1571233775', archetype: 'victorian-house', front: [2.1, 6.83], note: '18 Sussex Avenue',
    wall: '#a3493b', roof: '#3d3d41', trim: WHITE,
    bands: [{ material: 'brick', mortar: MORTAR }],
    roofShape: { shape: 'side-gable', eave: 7.3, pitch: 40, gables: [{ at: 4.0, width: 3.0, pitch: 62, depth: 3, ...sunburst }] },
    floors: [
      { height: 3.9, sill: 1.4, windows: [{ at: 4.0, width: 1.5, height: 1.7, head: 'segment', panes: [2, 1] }] },
      { height: 3.4, windows: [{ at: 1.4, width: 0.8, height: 1.6, head: 'segment' }, { at: 4.0, width: 1.5, height: 1.6, head: 'segment', panes: [2, 1] }] },
      vent(4.0),
    ],
    doors: [{ at: 0.9, width: 1.0, height: 2.4, colour: '#4a3a30', glazed: true, head: 'round', recess: 0.35, transom: 0.4 }],
    mouldings: { courses: [{ at: 3.9, colour: '#8e3d31' }], plinth: { height: 1.0, colour: '#8a4236' } },
    bayWindow: { floors: 1, shape: 'box', at: 'right', width: 2.4, depth: 0.7, colour: '#a3493b' },
    steps: 6, bargeboard: WHITE,
  },
  {
    osm: 'w1571233774', archetype: 'victorian-house', front: [2.08, 6.87], note: '16 Sussex Avenue',
    wall: '#a54c3e', roof: '#3d3d41', trim: WHITE,
    bands: [{ material: 'brick', mortar: MORTAR }],
    roofShape: { shape: 'side-gable', eave: 7.3, pitch: 40, gables: [{ at: 2.9, width: 3.4, pitch: 62, depth: 3, ...sunburst }] },
    floors: [
      { height: 3.9, sill: 1.4, windows: [{ at: 1.1, width: 1.2, height: 1.7, head: 'segment', panes: [2, 1] }, { at: 4.7, width: 1.1, height: 1.7, head: 'segment' }] },
      { height: 3.4, windows: [{ at: 1.7, width: 1.4, height: 1.6, head: 'segment', panes: [2, 1] }, { at: 4.1, width: 0.8, height: 1.6, head: 'segment' }] },
      vent(2.9),
    ],
    doors: [{ at: 2.9, width: 1.0, height: 2.4, colour: '#3a3634', glazed: true, recess: 0.6, transom: 0.4 }],
    mouldings: { courses: [{ at: 3.9, colour: '#8e3d31' }], plinth: { height: 1.0, colour: '#8a4236' } },
    porch: { width: 2.4, depth: 1.8, posts: 2, colour: '#f2efe8' }, steps: 5, bargeboard: WHITE,
  },
  {
    osm: 'w1571233772', archetype: 'victorian-house', front: [2.46, 8.16], note: '14 Sussex Avenue',
    wall: '#8c4a3e', roof: '#44444a', trim: WHITE,
    bands: [{ material: 'brick', mortar: '#b8a698' }],
    roofShape: { shape: 'side-gable', eave: 7.6, pitch: 40, gables: [{ at: 2.0, width: 3.6, pitch: 62, depth: 4 }] },
    floors: [
      { height: 4.0, sill: 1.4, windows: [{ at: 1.4, width: 0.8, height: 1.8 }, { at: 2.6, width: 0.8, height: 1.8 }] },
      { height: 3.6, windows: [{ at: 1.4, width: 0.8, height: 1.7 }, { at: 2.6, width: 0.8, height: 1.7 }, { at: 4.4, width: 0.8, height: 1.7 }] },
      { height: 3.0, sill: 0.4, windows: [{ at: 2.0, width: 0.7, height: 1.2, panes: [1, 2], lintel: 'none' }] },
    ],
    doors: [{ at: 5.4, width: 1.0, height: 2.4, colour: '#4c4642', glazed: true, head: 'round', recess: 0.35 }],
    mouldings: { plinth: { height: 1.0, colour: '#7c6e64' } },
    steps: 6, bargeboard: WHITE,
  },
  {
    osm: 'w126742861', archetype: 'victorian-house', front: [2.7, 8.53], note: '12 Sussex Avenue',
    wall: '#8c4a3e', roof: '#44444a', trim: WHITE,
    bands: [{ material: 'brick', mortar: '#b8a698' }],
    roofShape: { shape: 'side-gable', eave: 7.6, pitch: 40, gables: [{ at: 4.25, width: 3.6, pitch: 62, depth: 4 }] },
    floors: [
      { height: 4.0, sill: 1.4, windows: [{ at: 3.65, width: 0.8, height: 1.8 }, { at: 4.85, width: 0.8, height: 1.8 }] },
      { height: 3.6, windows: [{ at: 1.9, width: 0.8, height: 1.7 }, { at: 3.65, width: 0.8, height: 1.7 }, { at: 4.85, width: 0.8, height: 1.7 }] },
      { height: 3.0, sill: 0.4, windows: [{ at: 4.25, width: 0.7, height: 1.2, panes: [1, 2], lintel: 'none' }] },
    ],
    doors: [{ at: 0.85, width: 1.0, height: 2.4, colour: '#4c4642', glazed: true, head: 'round', recess: 0.35 }],
    mouldings: { plinth: { height: 1.0, colour: '#7c6e64' } },
    steps: 6, bargeboard: WHITE,
  },
  {
    osm: 'w126742862', archetype: 'victorian-house', front: [1.93, 7.46], note: '10 Sussex Avenue',
    wall: '#983f31', roof: '#38383c', trim: '#232120',
    bands: [{ material: 'brick', mortar: '#b9a493' }],
    roofShape: { shape: 'side-gable', eave: 7.8, pitch: 42, gables: [{ at: 2.0, width: 3.8, pitch: 62, depth: 4 }] },
    floors: [
      { height: 4.0, sill: 1.4, windows: [{ at: 1.3, width: 0.8, height: 1.8 }, { at: 2.6, width: 0.8, height: 1.8 }] },
      { height: 3.8, sill: 0.8, frame: '#232120', windows: [{ at: 2.0, width: 2.6, height: 1.8, panes: [4, 2] }, { at: 4.6, width: 0.7, height: 1.7 }] },
      { height: 3.0, sill: 0.2, windows: [{ at: 2.0, width: 1.0, height: 1.6, panes: [2, 2], lintel: 'none' }] },
    ],
    doors: [{ at: 5.1, width: 1.0, height: 2.4, colour: '#1f1d1c', glazed: true, recess: 0.3, transom: 0.4 }],
    mouldings: { courses: [{ at: 4.0, colour: '#232120' }], plinth: { height: 1.1, colour: '#8f877c' } },
    porch: { width: 2.2, depth: 1.8, posts: 2, colour: '#bfb6a8' }, steps: 5, bargeboard: '#232120',
  },
  {
    osm: 'w1571233771', archetype: 'victorian-house', front: [2.27, 7.2], note: '8 Sussex Avenue',
    wall: '#983f31', roof: '#38383c', trim: '#232120',
    bands: [{ material: 'brick', mortar: '#b9a493' }],
    roofShape: { shape: 'side-gable', eave: 7.8, pitch: 42, gables: [{ at: 4.2, width: 3.8, pitch: 62, depth: 4 }] },
    floors: [
      { height: 4.0, sill: 1.4, windows: [{ at: 3.6, width: 0.8, height: 1.8 }, { at: 4.9, width: 0.8, height: 1.8 }] },
      { height: 3.8, sill: 0.8, frame: '#232120', windows: [{ at: 1.6, width: 0.7, height: 1.7 }, { at: 4.2, width: 2.6, height: 1.8, panes: [4, 2] }] },
      { height: 3.0, sill: 0.3, windows: [{ at: 4.2, width: 0.8, height: 1.3, head: 'round', lintel: 'none' }] },
    ],
    doors: [{ at: 1.0, width: 1.0, height: 2.4, colour: '#1f1d1c', glazed: true, recess: 0.3, transom: 0.4 }],
    mouldings: { courses: [{ at: 4.0, colour: '#232120' }], plinth: { height: 1.1, colour: '#8f877c' } },
    porch: { width: 2.2, depth: 1.8, posts: 2, colour: '#bfb6a8' }, steps: 5, bargeboard: '#232120',
  },
];

export default entries;
