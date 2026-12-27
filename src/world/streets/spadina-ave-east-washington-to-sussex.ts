import type { StreetEntry } from '../appearance/street-profile.ts';

const stone = (to: number, colour: string, mortar: string) => ({ to, material: 'rough-stone' as const, colour, mortar });

const entries: StreetEntry[] = [
  {
    osm: 'w1433584648', archetype: 'victorian-house', front: [-10.12, 2.78], note: '699 Spadina Avenue',
    wall: '#c3c7c6', roof: '#4b4c50', trim: '#eef0ee',
    bands: [stone(3.6, '#b9bcba', '#d6d8d6'), { material: 'painted-brick', mortar: '#d0d3d1', floor: 3.4 }],
    roofShape: { shape: 'front-gable', eave: 8.2, pitch: 52, gableFill: 'fishscale', gableColour: '#c9cdcc' },
    floors: [
      { height: 4.0, sill: 1.5, windows: [{ at: 4.6, width: 1.6, height: 1.9, head: 'round', panes: [1, 2] }] },
      { height: 3.4, windows: [{ at: 0.8, width: 0.6, height: 1.0 }, { at: 3.3, width: 0.8, height: 1.4, panes: [1, 2] }, { at: 4.15, width: 0.8, height: 1.4, panes: [1, 2] }, { at: 5.9, width: 0.6, height: 1.0 }] },
      { height: 3.0, sill: 0.3, windows: [{ at: 3.3, width: 0.6, height: 1.0, panes: [2, 1], lintel: 'none' }] },
    ],
    doors: [{ at: 1.5, width: 1.0, height: 2.6, colour: '#3f4547', glazed: true, head: 'round', recess: 0.6 }],
    mouldings: { courses: [{ at: 3.6, colour: '#d9dbd9' }], plinth: { height: 0.6, colour: '#a6a9a7' } },
    steps: 5, bargeboard: '#eef0ee',
    parts: [
      { type: 'block', outline: [[-10.32, 2.09], [-9.71, 4.25], [-10.19, 4.39], [-10.8, 2.22]], height: 0.6, y: 3.9, colour: '#dfe1df' },
      { type: 'block', outline: [[-10.32, 2.09], [-9.71, 4.25], [-10.19, 4.39], [-10.8, 2.22]], height: 0.3, y: 6.3, colour: '#dfe1df' },
    ],
  },
  {
    osm: 'w1433584649', archetype: 'victorian-house', front: [-9.92, 2.77], note: '697 Spadina Avenue',
    wall: '#9c4a34', roof: '#46454a', trim: '#ece9e2',
    bands: [stone(3.7, '#a9aaa8', '#c8c8c4'), { material: 'brick', mortar: '#b8a998', floor: 3.4 }],
    roofShape: { shape: 'side-gable', eave: 7.5, pitch: 40 },
    floors: [
      { height: 4.0, sill: 1.4, windows: [{ at: 4.1, width: 1.4, height: 1.9, head: 'round', panes: [1, 2] }] },
      { height: 3.4, windows: [{ at: 1.4, width: 0.8, height: 1.5, panes: [1, 2] }, { at: 4.5, width: 0.85, height: 1.6, panes: [1, 2] }] },
    ],
    doors: [{ at: 1.4, width: 0.95, height: 2.5, colour: '#e8e4da', glazed: true, head: 'round', recess: 0.6 }],
    mouldings: { courses: [{ at: 3.7, colour: '#c8c8c4' }, { at: 7.3, colour: '#ece9e2' }] },
    steps: 4,
    parts: [{ type: 'dormers', at: [[-10.17, 0.75]], width: 1.6, body: 0.4, gable: 1.0, depth: 2.5, window: { width: 0.9, height: 1.0, glass: '#2b3036' } }],
  },
  {
    osm: 'w1433584650', archetype: 'victorian-house', front: [-9.72, 2.8], note: '695 Spadina Avenue',
    wall: '#9c4a34', roof: '#46454a', trim: '#ece9e2',
    bands: [stone(3.7, '#a9aaa8', '#c8c8c4'), { to: 7.5, material: 'shingle', colour: '#4c3c30', floor: 3.4 }, { material: 'brick', mortar: '#b8a998' }],
    roofShape: { shape: 'side-gable', eave: 7.5, pitch: 40, gables: [{ at: 2.7, width: 5.2, pitch: 50, depth: 5, fill: 'fishscale', colour: '#b9bcbc' }] },
    floors: [
      { height: 4.0, sill: 1.4, windows: [{ at: 1.5, width: 1.4, height: 1.9, head: 'round', panes: [1, 2] }] },
      { height: 3.4, windows: [{ at: 1.3, width: 0.85, height: 1.6, panes: [1, 2] }, { at: 3.3, width: 0.85, height: 1.6, panes: [1, 2] }] },
      { height: 3.0, sill: 0.4, windows: [{ at: 2.25, width: 0.6, height: 1.1, panes: [1, 2], lintel: 'none' }, { at: 3.1, width: 0.6, height: 1.1, panes: [1, 2], lintel: 'none' }] },
    ],
    doors: [{ at: 4.1, width: 0.95, height: 2.5, colour: '#6a2e22', head: 'round', panels: 3, recess: 0.6 }],
    mouldings: { courses: [{ at: 3.7, colour: '#c8c8c4' }] },
    steps: 4, bargeboard: '#ece9e2',
  },
  {
    osm: 'w1433584651', archetype: 'victorian-house', front: [-9.88, 2.65], note: '693 Spadina Avenue',
    wall: '#a54b31', roof: '#47454a', trim: '#eceae4',
    bands: [{ material: 'brick', mortar: '#c2b2a0', floor: 3.4 }],
    roofShape: { shape: 'side-gable', eave: 7.3, pitch: 40, gables: [{ at: 2.7, width: 4.8, pitch: 52, depth: 5, fill: 'fishscale', colour: '#e4e2dc' }] },
    floors: [
      { height: 3.9, sill: 1.3, windows: [{ at: 1.6, width: 1.6, height: 1.7, panes: [2, 1] }] },
      { height: 3.4, windows: [{ at: 2.6, width: 2.4, height: 1.6, panes: [3, 2] }] },
      { height: 3.0, sill: 0.4, windows: [{ at: 2.7, width: 0.8, height: 1.1, panes: [2, 1], lintel: 'none' }] },
    ],
    doors: [{ at: 4.3, width: 0.9, height: 2.3, colour: '#3a2c26', glazed: true, transom: 0.3, recess: 0.2 }],
    porch: { width: 5.41, depth: 2.2, posts: 3, colour: '#eceae4' }, steps: 4, bargeboard: '#eceae4',
  },
  {
    osm: 'w1433584652', archetype: 'victorian-house', front: [-10.22, 3.01], note: '691 Spadina Avenue',
    wall: '#963f2c', roof: '#47454a', trim: '#f0eee8',
    bands: [{ material: 'brick', mortar: '#b5a593', floor: 3.4 }],
    roofShape: { shape: 'side-gable', eave: 7.3, pitch: 40, gables: [{ at: 3.1, width: 4.6, pitch: 52, depth: 5, fill: 'shingle', colour: '#7a5a46' }] },
    floors: [
      { height: 3.9, sill: 1.2, windows: [{ at: 2.6, width: 1.3, height: 1.6, panes: [1, 1] }, { at: 3.9, width: 0.5, height: 1.5 }] },
      { height: 3.4, windows: [{ at: 1.3, width: 0.8, height: 1.6 }, { at: 3.0, width: 0.8, height: 1.6 }, { at: 4.6, width: 0.8, height: 1.9 }] },
      { height: 3.0, sill: 0.4, windows: [{ at: 3.1, width: 0.8, height: 1.1, panes: [2, 1], lintel: 'none' }] },
    ],
    doors: [{ at: 4.9, width: 0.9, height: 2.3, colour: '#3b2b25', glazed: true, recess: 0.2 }],
    porch: { width: 6.21, depth: 2.2, posts: 3, colour: '#f0eee8' }, steps: 5, bargeboard: '#f0eee8',
  },
];

export default entries;
