import type { StreetEntry, WindowAt } from '../appearance/street-profile.ts';

const row = (ats: number[], width: number, height: number, extra: Partial<WindowAt> = {}): WindowAt[] =>
  ats.map((at) => ({ at, width, height, ...extra }));

const SLATE = '#3c3e42';
const COPPER = '#a6582e';
const FRAME = '#2a2c30';
const STRIPS = [1.6, 4.7, 7.8, 10.9, 14.0, 17.1, 20.6, 23.7, 26.8, 29.9];

const entries: StreetEntry[] = [
  {
    osm: 'w990220834', archetype: 'shop-row', front: [19.42, -3.27], note: '460 Yonge Street (YC Condos)',
    wall: COPPER, roof: '#4a4a4c', trim: FRAME, glass: '#34404a', material: 'panel',
    bands: [
      { to: 5.2, material: 'panel', colour: SLATE, mortar: '#2e3034', window: 'none' },
      { to: 19.2, material: 'panel', colour: COPPER, mortar: '#7a4024', window: { width: 2.6, height: 1.2 }, floor: 3.5, spacing: 3.0, firstSill: 1.0 },
      { material: 'glass', colour: '#5a6a78', window: { width: 2.6, height: 2.2 }, floor: 2.9, spacing: 2.9, firstSill: 0.4 },
    ],
    floorsFrom: 5.2,
    floors: [
      { height: 3.5, sill: 1.0, frame: FRAME, lintel: 'none', windows: row(STRIPS, 2.4, 1.2, { panes: [3, 1] }) },
      { height: 3.5, sill: 0.4, frame: '#1e2024', lintel: 'none', windows: [...row([2.6, 7.2, 11.8, 16.2], 3.6, 2.4, { panes: [5, 1] }), ...row(STRIPS.slice(6), 2.4, 1.2, { sill: 1.0, panes: [3, 1] })] },
      { height: 3.5, sill: 1.0, frame: FRAME, lintel: 'none', windows: row(STRIPS, 2.4, 1.2, { panes: [3, 1] }) },
    ],
    mouldings: {
      courses: [{ at: 4.6, height: 0.35, out: 1.6, colour: '#8c9094' }, { at: 15.6, height: 0.6, out: 0.1, colour: SLATE }],
    },
    shop: { height: 4.6, frame: FRAME, riser: { height: 0.3, colour: SLATE } },
    shops: [
      { from: 0.4, to: 9.0, sign: { text: 'HOOPLA SPORTS BAR', colour: '#2a2a2a', textColour: '#d8463a', font: 'serif' }, door: { at: 3.2 } },
      { from: 9.6, to: 17.8, sign: { text: 'MERIDIEM CREDIT UNION', colour: '#2e3236', textColour: '#c6ccd2' }, door: { at: 4.0 } },
      { wall: [-4.63, -21.17], from: 6.0, to: 13.0, sign: { text: 'T.O. SMILE DENTAL', colour: '#1e1e1e', textColour: '#e8a44a', weight: 'bold' }, door: { at: 3.8 } },
    ],
  },
];

export default entries;
