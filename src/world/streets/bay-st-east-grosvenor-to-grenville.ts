import type { StreetEntry } from '../appearance/street-profile.ts';
import type { WindowAt } from '../appearance/street-profile.ts';

const row = (ats: number[], width: number, height: number, extra: Partial<WindowAt> = {}): WindowAt[] =>
  ats.map((at) => ({ at, width, height, ...extra }));

const COLUMN = '#b9b6ae';
const MULLION = '#8c9296';
const RUNNING_RED = '#b8262c';

const entries: StreetEntry[] = [
  {
    osm: 'w277876183', archetype: 'shop-row', front: [-12.94, 4.86], note: 'Murano podium (Bay Street)',
    wall: '#3d5a62', roof: '#4c4c4e', trim: '#9aa0a4', glass: '#2e3a40', material: 'glass',
    bands: [{ to: 5.4, material: 'glass', colour: '#3a4a50', window: 'none' }, { material: 'glass', colour: '#3d5a62' }],
    shop: {
      height: 5.4, frame: '#8c9296', mullions: { count: 2, colour: '#8c9296' }, transom: 0.6, panes: 9,
      sign: { text: 'SLEEP COUNTY', colour: '#2c3a44', textColour: '#ffffff', weight: 'bold' },
      entrance: { at: 22.0, recess: 0.6, glazed: true },
    },
    mouldings: { cornice: { colour: '#8c9296', height: 0.3, out: 0.15 } },
  },
  {
    osm: 'w150507540', archetype: 'shop-row', front: [-13.88, 6.78], note: 'Murano South (Bay Street face)',
    wall: '#4a5c68', roof: '#4a4a4c', trim: '#c8ccce', glass: '#34444e', material: 'glass',
    bands: [
      { to: 4.4, material: 'glass', colour: '#2c3c44', window: 'none' },
      { to: 9.0, material: 'glass', colour: '#3e6a6a', floor: 4.6 },
      { material: 'glass', colour: '#4a5c68', floor: 3.0 },
    ],
    roofShape: { shape: 'flat' },
    floors: [
      { height: 4.6, sill: 1.0, frame: MULLION, lintel: 'none', windows: row([3.05, 7.3, 10.65, 14.0, 16.9], 2.4, 2.6, { panes: [2, 2] }) },
      ...[0, 1, 2].map(() => ({ height: 3.0, sill: 0.3, frame: '#2e3438', lintel: 'none' as const, windows: { count: 6, width: 2.9, height: 2.5, panes: [2, 1] as [number, number] } })),
    ],
    mouldings: {
      pilasters: { at: [0.5, 5.6, 9.0, 12.3, 18.6], width: 0.9, out: 0.45, colour: COLUMN, to: 9.0 },
      courses: [{ at: 4.4, height: 0.1, out: 1.2, colour: '#9ab0b4' }, { at: 9.0, height: 0.5, out: 0.3, colour: '#8a9094' }],
    },
    shop: { height: 4.3, frame: MULLION, mullions: { count: 1, colour: MULLION }, riser: { height: 0.3, colour: '#5a6064' } },
    shops: [
      { from: 1.0, to: 5.1, signHeight: 0.8, sign: { text: 'IVY LANE SALON', colour: '#e4dccb', textColour: '#4a3f36', font: 'serif' }, door: { at: 2.1, width: 1.2 } },
      { from: 6.1, to: 8.5, signHeight: 0.5, fascia: RUNNING_RED, fill: '#6c8296' },
      { from: 9.5, to: 11.8, signHeight: 0.5, fascia: RUNNING_RED, fill: '#7f8f86' },
      { from: 12.8, to: 18.1, signHeight: 0.8, sign: { text: 'RUNNING ZOOM', colour: '#c0272d', textColour: '#ffffff', weight: 'bold' }, door: { at: 3.4, width: 1.8 } },
    ],
  },
];

export default entries;
