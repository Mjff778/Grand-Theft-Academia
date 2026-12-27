import type { StreetEntry } from '../appearance/street-profile.ts';

const STONE = '#cfc6b0';

const entries: StreetEntry[] = [
  {
    osm: 'w60782169', archetype: 'slab', front: [7.3, 25.2], note: '26 St. Joseph Street',
    wall: '#a99058', roof: '#4a4744', trim: '#ece9e1', glass: '#2e3438', material: 'brick',
    bands: [{ material: 'brick', mortar: '#c9b98f', window: { width: 1.1, height: 1.45 }, floor: 2.75, firstSill: 1.0 }],
    bays: 7,
    roofShape: { shape: 'flat' },
    floors: [
      { height: 3.2, sill: 1.0, windows: [
        { at: 1.3, width: 1.9, height: 1.4, panes: [3, 1] },
        { at: 8.3, width: 1.0, height: 1.4, panes: [1, 2] },
        { at: 12.9, width: 1.0, height: 1.4, panes: [1, 2] },
        { at: 19.1, width: 1.9, height: 1.4, panes: [3, 1] },
      ] },
      ...[0, 1, 2, 3].map(() => ({ height: 2.75, sill: 0.8, windows: [
        { at: 1.3, width: 1.9, height: 1.45, panes: [3, 1] as [number, number] },
        { at: 5.6, width: 1.0, height: 1.45, panes: [1, 2] as [number, number] },
        { at: 8.3, width: 1.0, height: 1.45, panes: [1, 2] as [number, number] },
        { at: 10.65, width: 1.1, height: 1.8, panes: [4, 5] as [number, number], frame: STONE, lintel: STONE },
        { at: 12.9, width: 1.0, height: 1.45, panes: [1, 2] as [number, number] },
        { at: 15.6, width: 1.0, height: 1.45, panes: [1, 2] as [number, number] },
        { at: 19.1, width: 1.9, height: 1.45, panes: [3, 1] as [number, number] },
      ] })),
    ],
    doors: [
      { at: 10.65, width: 1.6, height: 2.4, colour: '#2a2a2a', glazed: true, recess: 0.5, transom: 0.4 },
      { at: 5.6, width: 0.9, height: 2.1, colour: '#ece9e1', panels: 2, recess: 0.1 },
      { at: 15.3, width: 0.9, height: 2.1, colour: '#ece9e1', panels: 2, recess: 0.1 },
    ],
    mouldings: {
      plinth: { height: 0.9, colour: STONE },
      courses: [{ at: 3.1, height: 0.2, out: 0.06, colour: STONE }],
      pilasters: { at: [9.85, 11.45], width: 0.35, out: 0.08, colour: STONE, from: 3.5 },
      cornice: { colour: STONE, height: 0.35, out: 0.1 },
    },
    entrance: { canopy: '#6e2a2c' },
    parts: [
      { type: 'colonnade', from: [7.74, 27.47], to: [8.99, 27.1], count: 2, radius: 0.35, height: 2.9, y: 0, beam: 0.2, colour: '#d8d4cc' },
    ],
  },
];

export default entries;
