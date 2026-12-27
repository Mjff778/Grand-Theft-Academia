import type { StreetEntry } from '../appearance/street-profile.ts';
import type { WindowAt } from '../appearance/street-profile.ts';

const row = (ats: number[], width: number, height: number, extra: Partial<WindowAt> = {}): WindowAt[] =>
  ats.map((at) => ({ at, width, height, ...extra }));

const MURANO_SLAB = '#e2e4e2';
const MURANO_RAIL = '#a9bcbd';
const SIMON_STONE = '#cfc6b0';
const PEREGRINE_BUFF = '#c8b590';
const PEREGRINE_PANEL = '#c9bca2';
const PEREGRINE_FRAME = '#3a4244';

const entries: StreetEntry[] = [
  {
    osm: 'm42', archetype: 'tower', front: [0.15, 0.6], note: '38 Grenville Street (Murano South), Grenville face (orphan massing)',
    wall: '#94a8aa', roof: '#4a4a4c', trim: MURANO_SLAB, glass: '#34444e', material: 'glass',
    bands: [
      { to: 9.0, material: 'glass', colour: '#3e6a6a', floor: 4.5 },
      { material: 'glass', colour: '#94a8aa', floor: 3.0, spacing: 3.0, window: { width: 2.7, height: 1.75 }, firstSill: 1.1 },
    ],
    floors: [
      { height: 4.5, sill: 0.25, frame: '#8c9296', lintel: 'none', windows: row([8.6, 11.9, 20.3, 24.5], 3.0, 3.8, { panes: [3, 1] }) },
      { height: 4.5, sill: 0.8, frame: '#8c9296', lintel: 'none', windows: row([8.6, 11.9, 16.1, 20.3, 24.5], 3.0, 2.9, { panes: [3, 2] }) },
      { height: 3.0, sill: 1.1, frame: '#3a4246', lintel: 'none', windows: row([8.9, 11.9, 14.9, 17.9, 20.9, 23.9], 2.6, 1.75, { panes: [2, 1] }) },
      ...[0, 1].map(() => ({ height: 3.0, sill: 1.1, frame: '#3a4246', lintel: 'none' as const, windows: row([2.9, 5.9, 8.9, 11.9, 14.9, 17.9, 20.9, 23.9], 2.6, 1.75, { panes: [2, 1] as [number, number] }) })),
    ],
    doors: [{ at: 16.1, width: 2.2, height: 2.7, glazed: true, colour: '#3a3e40', recess: 0.2, transom: 1.0, sidelights: 0.6 }],
    mouldings: {
      pilasters: { at: [9.8, 14.0, 18.2, 22.4, 26.6], width: 0.9, out: 0.45, colour: '#b9b6ae', to: 9.0 },
      courses: [
        { at: 9.0, height: 0.6, out: 0.35, colour: '#c4c8c8' },
        ...Array.from({ length: 41 }, (_, i) => 12.0 + 3.0 * i).flatMap((at) => [{ at, height: 0.35, out: 0.3, colour: MURANO_SLAB }, { at: at + 0.35, height: 0.75, out: 0.05, colour: MURANO_RAIL }]),
      ],
    },
    parts: [
      { type: 'block', outline: [[-1.87, 1.20], [4.17, -0.60], [4.85, 1.70], [-1.19, 3.50]], height: 0.35, y: 3.4, colour: '#9aa0a4' },
    ],
  },
  {
    osm: 'm41', archetype: 'low-rise', front: [0.52, 1.24], note: 'Murano South, Bay corner (orphan massing)',
    wall: '#2c3c44', roof: '#4a4a4c', trim: '#b9b6ae', material: 'glass',
    bands: [{ material: 'glass', colour: '#2c3c44', window: 'none' }],
    roofShape: { shape: 'flat' },
  },
  {
    osm: 'm40', archetype: 'low-rise', front: [0.6, 0.0], note: 'lane box east of the Murano podium (orphan massing)',
    wall: '#8c8a86', roof: '#5a5a5c', trim: '#a8a6a0', material: 'concrete',
    bands: [{ material: 'concrete', window: 'none' }],
    roofShape: { shape: 'flat' },
  },
  {
    osm: 'w61760232', archetype: 'slab', front: [4.15, 12.16], note: '32 Grenville Street (Simon Apartments)',
    wall: '#b49d72', roof: '#4a4744', trim: '#e2dccc', glass: '#2c3236', material: 'brick',
    bands: [
      { to: 7.8, material: 'stone', colour: SIMON_STONE, mortar: '#b8ae98', window: 'none' },
      { material: 'brick', colour: '#b49d72', mortar: '#c4b89e', window: { width: 1.0, height: 1.5 }, floor: 3.0, spacing: 2.2 },
    ],
    bays: 7,
    floors: [
      { height: 4.6, sill: 0.5, frame: '#5a646a', lintel: 'none', windows: row([1.6, 4.9, 11.5], 2.6, 3.6, { panes: [3, 3] }) },
      { height: 3.2, sill: 0.8, frame: '#e2dccc', lintel: 'none', windows: row([2.6, 5.5, 6.7, 9.0, 11.0, 12.3, 14.6], 1.0, 1.6, { panes: [2, 2] }) },
    ],
    doors: [
      { at: 7.9, width: 1.7, height: 2.8, head: 'pointed', glazed: true, colour: '#5a6a74', recess: 0.5, transom: 0.5 },
      { at: 14.6, width: 1.4, height: 2.6, colour: '#8a9cb0', recess: 0.1 },
    ],
    mouldings: {
      pilasters: { at: [0.2, 3.2, 7.0, 9.7, 13.5, 15.7], width: 0.45, out: 0.15, colour: SIMON_STONE, to: 8.4 },
      courses: [{ at: 4.6, height: 0.3, out: 0.12, colour: SIMON_STONE }, { at: 7.8, height: 0.3, out: 0.12, colour: SIMON_STONE }],
    },
    entrance: { canopy: '#cfc6b0' },
  },
  {
    osm: 'w305364571', archetype: 'tower', front: [-9.47, 20.0], note: '18 Grenville Street (Peregrine Co-op)',
    wall: '#7b5a48', roof: '#4a4440', trim: PEREGRINE_BUFF, glass: '#2e3438', material: 'brick',
    bands: [
      { to: 4.4, material: 'panel', colour: PEREGRINE_PANEL, mortar: '#b2a68e', window: 'none' },
      { material: 'brick', colour: '#7b5a48', mortar: '#8a6e5c', window: { width: 1.6, height: 1.6 }, floor: 2.9 },
    ],
    floors: [{
      height: 4.4, sill: 0.2, frame: PEREGRINE_FRAME, lintel: 'none',
      windows: [
        { at: 3.65, width: 1.0, height: 2.4, panes: [1, 3] },
        { at: 4.85, width: 0.8, height: 2.4, panes: [3, 6], frame: '#b9bcb8' },
        { at: 10.1, width: 0.8, height: 2.6, panes: [1, 2] },
        { at: 20.6, width: 3.0, height: 2.7, sill: 0.4, panes: [4, 4] },
        { at: 40.6, width: 3.4, height: 3.0, panes: [3, 1] },
      ],
    }],
    mouldings: {
      courses: [{ at: 3.55, height: 0.12, out: 0.62, colour: '#8a3a2e' }, { at: 3.67, height: 0.73, out: 0.6, colour: PEREGRINE_BUFF },
        { at: 7.3, height: 0.3, out: 0.06, colour: PEREGRINE_BUFF }],
      pilasters: { at: [0.75, 6.45, 12.05, 17.95, 23.25, 24.95], width: 1.5, out: 0.55, colour: '#76563f', to: 3.55 },
    },
    doors: [
      { at: 2.35, width: 1.0, height: 2.3, colour: '#6d7174', recess: 0.5 },
      { at: 8.4, width: 1.9, height: 2.5, colour: '#4a5054', glazed: true, transom: 0.5, recess: 0.5 },
      { at: 15.0, width: 2.9, height: 3.2, colour: '#6b6a4e', panels: 4, recess: 0.5 },
    ],
    parts: [
      { type: 'block', outline: [[-13.48, 21.65], [-9.74, 20.55], [-9.7, 20.69], [-13.44, 21.79]], height: 0.9, y: 2.6, colour: '#e6e9ec' },
      { type: 'block', outline: [[-10.15, 20.2], [-9.58, 20.03], [-9.48, 20.37], [-10.06, 20.54]], height: 1.9, y: 0, colour: '#244f96' },
    ],
  },
  {
    osm: 'm26', archetype: 'tower', front: [0.2, 0.94], note: 'Peregrine Co-op, projecting bays (orphan massing)',
    wall: '#7b5a48', roof: '#4a4440', trim: PEREGRINE_BUFF, glass: '#2e3438', material: 'brick',
    bands: [
      { to: 4.4, material: 'panel', colour: PEREGRINE_PANEL, mortar: '#b2a68e', window: 'none' },
      { material: 'brick', colour: '#7b5a48', mortar: '#8a6e5c', window: { width: 1.6, height: 1.6 }, floor: 2.9 },
    ],
    floors: [{
      height: 4.4, sill: 0.2, frame: PEREGRINE_FRAME, lintel: 'none',
      windows: [
        { at: 3.95, width: 0.4, height: 2.4, panes: [1, 2] },
        { at: 10.55, width: 1.8, height: 1.0, sill: 2.2, panes: [2, 1] },
      ],
    }],
    mouldings: {
      courses: [{ at: 3.55, height: 0.12, out: 0.62, colour: '#8a3a2e' }, { at: 3.67, height: 0.73, out: 0.6, colour: PEREGRINE_BUFF },
        { at: 7.3, height: 0.3, out: 0.06, colour: PEREGRINE_BUFF }],
      pilasters: { at: [0.75, 4.95, 8.75, 12.25], width: 1.5, out: 0.55, colour: '#76563f', to: 3.55 },
    },
    doors: [
      { at: 2.0, width: 1.0, height: 2.3, colour: '#6d7174', recess: 0.5 },
      { at: 3.05, width: 0.8, height: 2.4, colour: '#4a5054', glazed: true, recess: 0.5 },
      { at: 6.85, width: 2.0, height: 2.6, colour: '#4a5054', glazed: true, transom: 0.6, recess: 0.5 },
    ],
  },
];

export default entries;
