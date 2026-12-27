import type { StreetEntry } from '../appearance/street-profile.ts';

const white = '#ecebe6';

const entries: StreetEntry[] = [
  {
    osm: 'w22199519', archetype: 'low-rise', front: [11.38, -2.65], note: '350 Huron Street',
    wall: '#8e4a35', roof: '#3a3836', trim: white,
    bands: [{ material: 'brick', mortar: '#b5a595' }],
    roofShape: { shape: 'flat' },
    floors: [
      { height: 1.2, sill: 0.3, lintel: 'none', windows: [1.4, 2.5, 3.6, 7.9, 9.6].map((at) => ({ at, width: 0.9, height: 0.45 })) },
      { height: 3.0, sill: 0.5, windows: [1.4, 2.5, 3.6, 7.9, 9.6].map((at) => ({ at, width: 0.95, height: 1.5, panes: [1, 2] as [number, number] })) },
      { height: 3.2, sill: 0.5, windows: [1.4, 2.5, 3.6, 7.9, 9.6].map((at) => ({ at, width: 0.95, height: 1.5, panes: [1, 2] as [number, number] })) },
    ],
    doors: [{ at: 5.75, width: 1.0, height: 2.3, colour: '#5a3a2a', glazed: true, recess: 0.2 }],
    mouldings: { cornice: { height: 0.35, out: 0.6, colour: '#4e3a30' } },
  },
  {
    osm: 'w127479475', archetype: 'victorian-house', front: [8.67, -2.48], note: '354 Huron Street',
    wall: '#68717b', roof: '#36363a', trim: white,
    bands: [{ material: 'painted-brick', mortar: '#5e6670' }],
    roofShape: { shape: 'hipped', eave: 6.6, pitch: 40, gables: [{ at: 2.5, width: 4.8, pitch: 55 }] },
    floors: [
      { height: 4.0, sill: 1.4, windows: [{ at: 1.7, width: 0.9, height: 2.0, panes: [1, 2] }, { at: 2.9, width: 0.9, height: 2.0, panes: [1, 2] }] },
      { height: 3.0, sill: 0.6, windows: [{ at: 1.7, width: 0.85, height: 1.6, panes: [1, 2] }, { at: 2.9, width: 0.85, height: 1.6, panes: [1, 2] }, { at: 5.6, width: 0.85, height: 1.6, panes: [1, 2] }] },
      { height: 3.0, sill: 0.3, windows: [{ at: 2.5, width: 0.7, height: 1.0, lintel: 'none' }] },
    ],
    doors: [{ at: 5.6, width: 1.3, height: 2.5, colour: '#efede8', glazed: true, transom: 0.4, recess: 0.2 }],
    porch: { depth: 2.0, posts: 3, colour: white }, steps: 5, bargeboard: white,
  },
  {
    osm: 'w1433589636', archetype: 'low-rise', front: [7.15, -2.05], note: '356 Huron Street',
    wall: '#2a2b2e', roof: '#303033', trim: '#1c1c1e',
    bands: [{ material: 'metal' }],
    roofShape: { shape: 'flat' },
    floors: [
      { height: 3.0, sill: 0.4, lintel: 'none', windows: [{ at: 1.2, width: 1.55, height: 2.0, panes: [2, 1] }] },
      { height: 3.5, sill: 0.3, lintel: 'none', windows: [{ at: 1.2, width: 1.55, height: 1.7, panes: [2, 2] }] },
    ],
    doors: [{ at: 2.7, width: 0.8, height: 2.2, colour: '#1e1e20', glazed: true, recess: 0.1 }],
    mouldings: { cornice: { height: 0.15, out: 0.05, colour: '#1e1e20' } },
  },
];

export default entries;
