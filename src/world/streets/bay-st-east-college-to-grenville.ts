import type { StreetEntry, WindowAt } from '../appearance/street-profile.ts';

const row = (ats: number[], width: number, height: number, extra: Partial<WindowAt> = {}): WindowAt[] =>
  ats.map((at) => ({ at, width, height, ...extra }));

const PRECAST = '#e2ded4';
const PRECAST_SHADE = '#d2cdc2';
const DARK_FRAME = '#2a3038';

const entries: StreetEntry[] = [
  {
    osm: 'w55033252', archetype: 'shop-row', front: [-16.15, 8.05], note: '801 Bay Street (The Royalton)',
    wall: PRECAST, roof: '#5a5854', trim: PRECAST_SHADE, glass: '#2c343c', material: 'panel',
    bands: [
      { to: 5.6, material: 'panel', colour: PRECAST, mortar: '#c8c3b8', window: 'none' },
      { material: 'panel', colour: PRECAST, mortar: '#c8c3b8', window: { width: 1.5, height: 1.6 }, floor: 2.85, spacing: 3.0, firstSill: 0.9 },
    ],
    floorsFrom: 0,
    floors: [
      { height: 5.6, sill: 0.4, frame: DARK_FRAME, lintel: 'none', windows: [{ at: 9.0, width: 1.6, height: 3.6, panes: [2, 3] }] },
      ...[0, 1, 2, 3].map(() => ({ height: 2.85, sill: 0.9, frame: DARK_FRAME, lintel: 'none' as const,
        windows: row([2.2, 6.6, 9.4], 1.5, 1.7, { panes: [2, 2] as [number, number] }).concat(row([13.2], 3.4, 2.2, { sill: 0.3, panes: [3, 1] as [number, number] })) })),
    ],
    doors: [
      { at: 2.6, width: 3.8, height: 4.2, colour: '#6a6c6e', panels: 4, recess: 0.6 },
      { at: 6.2, width: 1.8, height: 2.6, glazed: true, colour: DARK_FRAME, recess: 0.4, transom: 0.8 },
    ],
    mouldings: {
      courses: [{ at: 5.0, height: 0.3, out: 0.15, colour: PRECAST_SHADE }, { at: 5.3, height: 0.3, out: 0.3, colour: PRECAST_SHADE }, { at: 5.6, height: 0.35, out: 0.45, colour: PRECAST_SHADE }],
      pilasters: { at: [0.4, 4.6, 7.8, 11.2], width: 0.6, out: 0.15, colour: PRECAST_SHADE, from: 5.95 },
      plinth: { height: 0.4, colour: '#bdb8ac' },
    },
    shop: { height: 5.6, frame: DARK_FRAME, riser: { height: 0.4, colour: '#bdb8ac' } },
    shops: [
      { from: 11.6, to: 15.1, height: 5.6, mullions: { count: 2, colour: DARK_FRAME }, frame: DARK_FRAME, door: { at: 1.8, width: 1.2, height: 2.4 } },
      { wall: [4.6, 11.65], from: 0.6, to: 15.8, fascia: '#3a3e42', mullions: { count: 3, colour: DARK_FRAME } },
      { wall: [4.6, 11.65], from: 16.6, to: 22.0, sign: { text: 'TOP SNIPS', colour: '#ece9e2', textColour: '#2a2a2a', weight: 'bold' }, door: { at: 1.2 } },
      { wall: [4.6, 11.65], from: 22.4, to: 28.0, sign: { text: 'SOFT TOUCH NAILS & SPA', colour: '#efe9e0', textColour: '#c4242c', weight: 'bold' }, door: { at: 4.2 } },
    ],
  },
  {
    osm: 'w991389382', archetype: 'shop-row', front: [-6.13, -1.05], note: '801 Bay Street, low wing',
    wall: PRECAST, roof: '#6a6864', trim: PRECAST_SHADE, glass: '#2c343c', material: 'panel',
    bands: [{ material: 'panel', colour: PRECAST, mortar: '#c8c3b8', window: 'none' }],
    roofShape: { shape: 'flat' },
    mouldings: {
      courses: [{ at: 3.45, height: 0.25, out: 0.1, colour: PRECAST_SHADE }, { at: 3.85, height: 0.25, out: 0.2, colour: PRECAST_SHADE }],
      plinth: { height: 0.3, colour: '#bdb8ac' },
    },
    shop: { height: 3.4, frame: '#3a3c3e' },
    shops: [
      { from: 0.8, to: 4.8, height: 3.3, fill: '#8e9092', frame: PRECAST_SHADE, riser: { height: 0.05 } },
      { wall: [-7.35, 3.75], from: 0.1, to: 2.5, height: 3.3, sign: { text: 'FRESH PRESS CLEANERS', colour: '#f0ede6', textColour: '#c8242a', weight: 'bold' }, signHeight: 0.6, frame: '#2a2a2a', door: { at: 1.5, width: 0.9 } },
    ],
  },
];

export default entries;
