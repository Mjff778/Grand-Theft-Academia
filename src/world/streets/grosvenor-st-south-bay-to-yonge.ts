import type { LocalXZ } from '../appearance/profile.ts';
import type { StreetEntry, WindowAt } from '../appearance/street-profile.ts';

const row = (ats: number[], width: number, height: number, extra: Partial<WindowAt> = {}): WindowAt[] =>
  ats.map((at) => ({ at, width, height, ...extra }));
const range = (from: number, step: number, count: number): number[] => Array.from({ length: count }, (_, i) => from + i * step);

const strip = (end: LocalXZ, along: LocalXZ, out: LocalXZ) => (u0: number, u1: number, o0: number, o1: number): LocalXZ[] => {
  const p = (u: number, o: number): LocalXZ => [end[0] + u * along[0] + o * out[0], end[1] + u * along[1] + o * out[1]];
  return [p(u0, o0), p(u1, o0), p(u1, o1), p(u0, o1)];
};

const MURANO_COLUMN = '#b9b6ae';
const MURANO_SLAB = '#e2e4e2';
const MURANO_RAIL = '#a9bcbd';
const muranoNorth = strip([10.16, -14.68], [-0.9585, 0.285], [-0.285, -0.9585]);
const muranoNorthBay = strip([-17.34, -5.28], [0.2879, 0.9578], [-0.9578, 0.2879]);
const bayColumn = (s: number) => ({ type: 'block' as const, outline: muranoNorthBay(s - 0.45, s + 0.45, -0.35, 0.55), height: 9.5, y: 0, colour: MURANO_COLUMN });

const DREW_STEEL = '#1e2022';
const drewGlass = strip([18.77, -20.49], [-0.95918, 0.2828], [-0.2828, -0.95918]);
const drew = (u0: number, u1: number, o0: number, o1: number) => drewGlass(u0 - 4.66, u1 - 4.66, o0, o1);
const drewBar = (y: number, height: number, o0 = 1.0) => ({ type: 'block' as const, outline: drew(4.66, 38.96, o0, 1.45), height, y, colour: DREW_STEEL });

const entries: StreetEntry[] = [
  {
    osm: 'w61760237', archetype: 'tower', front: [-9.27, -8.9], note: '37 Grosvenor Street (Murano North)',
    wall: '#94a8aa', roof: '#4a4a4c', trim: MURANO_SLAB, glass: '#34444e', material: 'glass',
    bands: [
      { to: 9.5, material: 'glass', colour: '#3e6a6a', floor: 4.75 },
      { material: 'glass', colour: '#94a8aa', floor: 3.0, spacing: 3.0, window: { width: 2.7, height: 1.75 }, firstSill: 1.1 },
    ],
    floors: [
      { height: 4.75, sill: 0.25, frame: '#8c9296', lintel: 'none', windows: row([2.5, 6.7, 15.1, 18.9], 3.2, 4.0, { panes: [3, 1] }) },
      { height: 4.75, sill: 0.8, frame: '#8c9296', lintel: 'none', windows: row([2.5, 6.7, 10.9, 15.1, 18.9], 3.2, 3.0, { panes: [3, 2] }) },
      ...[0, 1, 2].map(() => ({ height: 3.0, sill: 1.1, frame: '#3a4246', lintel: 'none' as const, windows: { count: 9, width: 2.7, height: 1.75, panes: [2, 1] as [number, number] } })),
    ],
    doors: [{ at: 11.0, width: 2.2, height: 2.7, glazed: true, colour: '#3a3e40', recess: 0.2, transom: 1.0, sidelights: 0.6 }],
    mouldings: {
      pilasters: { at: [0.45, 4.6, 8.8, 13.0, 17.2], width: 0.9, out: 0.45, colour: MURANO_COLUMN, to: 9.5 },
      courses: [
        { at: 9.5, height: 0.6, out: 0.35, colour: '#c4c8c8' },
        ...range(12.5, 3.0, 30).flatMap((at) => [{ at, height: 0.35, out: 0.3, colour: MURANO_SLAB }, { at: at + 0.35, height: 0.75, out: 0.05, colour: MURANO_RAIL }]),
      ],
    },
    parts: [
      { type: 'block', outline: muranoNorth(9.3, 15.6, 0, 2.4), height: 0.35, y: 3.3, colour: '#9aa0a4' },
      ...[0.5, 6.8, 10.0, 13.2, 17.5].map(bayColumn),
    ],
  },
  {
    osm: 'm39', archetype: 'low-rise', front: [0.6, 0.0], note: 'St. Vincent Lane, box against Murano North (orphan massing)',
    wall: '#8c8a86', roof: '#5a5a5c', trim: '#a8a6a0', material: 'concrete',
    bands: [{ material: 'concrete', window: 'none' }],
    roofShape: { shape: 'flat' },
  },
  {
    osm: 'w32773278', archetype: 'tower', front: [2.32, -15.64], note: '15 Grosvenor Street (George Drew Building)',
    wall: '#3a4854', roof: '#4a4846', trim: '#8a7a66', glass: '#2a3540', material: 'glass',
    bands: [
      { to: 8.8, material: 'glass', colour: '#262c30', floor: 4.4 },
      { material: 'glass', colour: '#3a4854', floor: 3.6, spacing: 3.0, window: { width: 2.8, height: 3.3 }, firstSill: 0.15 },
    ],
    floors: [
      { height: 4.4, sill: 0.25, frame: DREW_STEEL, lintel: 'none', windows: row([...range(6.5, 3.0, 8), 36.5], 2.6, 3.4, { panes: [2, 1] }) },
      { height: 4.4, sill: 0.6, frame: DREW_STEEL, lintel: 'none', windows: row(range(6.5, 3.0, 11), 2.6, 3.2, { panes: [2, 2] }) },
      ...[0, 1, 2].map(() => ({ height: 3.6, sill: 0.15, frame: '#22282c', lintel: 'none' as const, windows: row(range(6.5, 3.0, 11), 2.8, 3.3, { panes: [2, 2] as [number, number] }) })),
    ],
    doors: [
      { at: 30.5, width: 2.2, height: 2.7, glazed: true, colour: DREW_STEEL, recess: 0.2, transom: 0.6 },
      { at: 33.5, width: 2.2, height: 2.7, glazed: true, colour: DREW_STEEL, recess: 0.2, transom: 0.6 },
    ],
    mouldings: {
      pilasters: { at: range(5.0, 3.0, 12), width: 0.3, out: 1.45, colour: DREW_STEEL, to: 9.2 },
    },
    parts: [
      drewBar(4.0, 0.45, 1.15), drewBar(8.8, 0.4, 1.15),
      ...range(5.0, 0.5, 7).map((y) => drewBar(y, 0.06)),
      { type: 'block', outline: drew(26.5, 38.96, 0, 2.6), height: 0.35, y: 3.6, colour: '#2a2c2e' },
      { type: 'block', outline: drew(32.1, 33.5, 1.2, 1.5), height: 2.4, y: 6.2, colour: '#d0cec8' },
    ],
  },
];

export default entries;
