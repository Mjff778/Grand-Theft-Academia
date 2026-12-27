import type { StreetEntry, WindowAt } from '../appearance/street-profile.ts';

const row = (ats: number[], width: number, height: number, extra: Partial<WindowAt> = {}): WindowAt[] =>
  ats.map((at) => ({ at, width, height, ...extra }));

const LOFT_BRICK = '#7a4a38';
const LOFT_STONE = '#c9b48e';
const BUFF = '#cbb894';
const BLACK = '#1e2022';

const entries: StreetEntry[] = [
  {
    osm: 'w61760100', archetype: 'shop-row', front: [-2.71, -7.57], note: '25 Grenville Street (The Gallery)',
    wall: BUFF, roof: '#4a4846', trim: LOFT_STONE, glass: '#2c3236', material: 'brick',
    bands: [
      { to: 4.8, material: 'brick', colour: LOFT_BRICK, mortar: '#8e6a58', window: 'none' },
      { to: 15.6, material: 'brick', colour: LOFT_BRICK, mortar: '#8e6a58', window: { width: 1.1, height: 2.0 }, floor: 3.6, spacing: 1.55, firstSill: 0.8 },
      { to: 22.0, material: 'brick', colour: BUFF, mortar: '#b6a480', window: { width: 1.0, height: 1.8 }, floor: 3.2, spacing: 2.4, firstSill: 0.9 },
      { material: 'brick', colour: BUFF, mortar: '#b6a480', window: { width: 1.4, height: 1.6 }, floor: 2.85, spacing: 3.0, firstSill: 0.9 },
    ],
    floors: [
      ...[0, 1, 2].map(() => ({ height: 3.6, sill: 0.8, frame: '#3a3634', lintel: '#5e3a2c',
        windows: [
          ...row([2.5, 4.05, 5.6, 7.15, 8.7, 10.25], 1.1, 2.2, { panes: [3, 4] as [number, number] }),
          ...row([12.5, 13.95, 15.4, 16.85, 18.3], 1.2, 2.3, { panes: [3, 4] as [number, number], frame: '#e6e2d8' }),
          ...row([23.9, 25.4, 26.9, 28.4, 29.9], 1.1, 2.2, { panes: [3, 4] as [number, number] }),
        ] })),
      { height: 3.2, sill: 0.9, frame: '#e6e2d8', lintel: 'none', windows: row([3.0, 4.4, 9.0, 10.4, 14.0, 15.4, 18.0, 19.4, 24.0, 25.4, 28.6, 30.0], 1.0, 1.8, { head: 'round', panes: [1, 2] }) },
    ],
    doors: [
      { at: 7.7, width: 1.6, height: 2.5, glazed: true, colour: '#8c8e8c', recess: 0.3, transom: 1.1, head: 'round' },
      { at: 10.2, width: 1.0, height: 2.4, colour: '#7a7068', recess: 0.2 },
    ],
    mouldings: {
      courses: [{ at: 4.8, height: 0.45, out: 0.1, colour: LOFT_STONE }, { at: 15.6, height: 0.4, out: 0.12, colour: LOFT_STONE }],
      plinth: { height: 0.5, colour: '#5a3a2e' },
    },
    shop: { height: 4.8, frame: '#3a2c26' },
    shops: [
      { from: 0.6, to: 5.8, height: 4.0, fill: '#d6d6d2', frame: LOFT_BRICK, riser: { height: 0.05 } },
      { from: 11.7, to: 15.1, height: 4.2, awning: '#e2dcc4', frame: '#2e2a28', door: { at: 1.7, width: 1.4, height: 2.5 } },
      { from: 16.4, to: 19.6, height: 4.2, awning: '#e2dcc4', frame: '#2e2a28', door: { at: 1.6, width: 1.2, height: 2.5 } },
      { from: 21.3, to: 24.5, height: 4.2, awning: '#e2dcc4', frame: '#2e2a28' },
    ],
  },
  {
    osm: 'w991389381', archetype: 'shop-row', front: [-5.69, -10.61], note: '15 Grenville Street (Karma)',
    wall: '#2a3036', roof: '#3a3c3e', trim: BLACK, glass: '#2e3a44', material: 'glass',
    bands: [
      { to: 9.4, material: 'glass', colour: '#2e3a44', window: 'none' },
      { material: 'glass', colour: '#3a4650', window: { width: 2.8, height: 2.3 }, floor: 2.9, spacing: 2.9, firstSill: 0.3 },
    ],
    floorsFrom: 4.4,
    floors: [{ height: 5.2, sill: 0.1, frame: BLACK, lintel: 'none', windows: row([2.9, 8.5, 14.1, 19.7, 25.3], 5.2, 4.6, { panes: [3, 2] }) }],
    mouldings: { courses: [{ at: 8.6, height: 0.3, out: 0.15, colour: BLACK }, { at: 8.9, height: 0.65, out: 0.05, colour: '#7a8a94' }] },
    shop: { height: 4.4, frame: BLACK },
    shops: [0, 1, 2, 3, 4].map((i) => ({
      from: 0.3 + i * 5.6, to: 5.5 + i * 5.6, height: 4.4, fill: '#c8b89a', frame: BLACK, mullions: { count: 2, colour: BLACK }, riser: { height: 0.1 },
    })),
  },
];

export default entries;
