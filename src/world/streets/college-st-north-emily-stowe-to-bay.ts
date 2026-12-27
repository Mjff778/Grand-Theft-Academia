import type { StreetEntry } from '../appearance/street-profile.ts';

const BRICK = '#a5714c';
const PIER = '#9b6a47';
const DARK = '#2f3133';
const SILVER = '#c3c7c9';
const BAYS = [3.15, 8.65, 14.2, 19.45, 24.65];
const WING = 29.75;

const entries: StreetEntry[] = [
  {
    osm: 'w25758007', archetype: 'low-rise', front: [2.0, 12.9], note: '80 College Street',
    wall: BRICK, roof: '#5f5a55', trim: DARK, glass: '#3d4a52', material: 'brick',
    bands: [
      { to: 4.8, material: 'brick', mortar: '#b99c7f', window: { width: 4.0, height: 3.6 }, floor: 4.8, spacing: 5.35, firstSill: 0.4 },
      { to: 12.2, material: 'brick', mortar: '#b99c7f', window: { width: 3.8, height: 2.2 }, floor: 3.7, spacing: 5.35, firstSill: 0.8 },
      { material: 'brick', mortar: '#b99c7f', window: { width: 4.0, height: 2.8 }, floor: 3.5, spacing: 5.35, firstSill: 0.35 },
    ],
    roofShape: { shape: 'flat' },
    floors: [
      {
        height: 4.8, sill: 0.4,
        windows: [
          ...[0, 1, 3].map((i) => ({ at: BAYS[i]!, width: 4.0, height: 3.6, panes: [3, 2] as [number, number] })),
          { at: BAYS[2]!, width: 3.2, height: 4.2, sill: 0.2, panes: [2, 3] as [number, number] },
          { at: 22.9, width: 1.4, height: 3.6, panes: [1, 2] as [number, number] },
          { at: WING, width: 1.4, height: 2.2, sill: 1.0 },
        ],
      },
      ...[0, 1].map(() => ({
        height: 3.7, sill: 0.8,
        windows: [
          ...[0, 1, 3, 4].map((i) => ({ at: BAYS[i]!, width: 3.8, height: 2.2, panes: [3, 1] as [number, number] })),
          { at: BAYS[2]!, width: 3.2, height: 3.3, sill: 0.2, panes: [2, 2] as [number, number] },
          { at: WING, width: 2.4, height: 1.8, panes: [2, 1] as [number, number] },
        ],
      })),
      ...[0, 1].map(() => ({
        height: 3.5, sill: 0.35, frame: SILVER, lintel: 'none' as const,
        windows: [
          ...BAYS.map((at) => ({ at, width: 4.0, height: 2.8, panes: [4, 2] as [number, number] })),
          { at: WING, width: 0.9, height: 1.1, sill: 1.0, frame: DARK },
        ],
      })),
    ],
    doors: [{ at: 25.4, width: 1.6, height: 2.6, colour: '#8e9294', glazed: true, recess: 0.4 }],
    mouldings: {
      pilasters: { at: [0.55, 5.8, 11.5, 16.9, 22.0, 27.3], width: 1.1, out: 0.3, colour: PIER },
      courses: [{ at: 12.0, height: 0.5, out: 0.35, colour: PIER }],
      plinth: { height: 0.4, colour: '#8c8984' },
    },
  },
  {
    osm: 'm23', archetype: 'low-rise', front: [0.3, 1.2], note: '80 College Street, west corner',
    wall: BRICK, roof: '#5f5a55', trim: DARK, material: 'brick',
    bands: [{ material: 'brick', mortar: '#b99c7f', window: 'none' }],
    roofShape: { shape: 'flat' },
  },
];

export default entries;
