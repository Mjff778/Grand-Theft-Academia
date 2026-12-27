import type { StreetEntry } from '../appearance/street-profile.ts';

const PRECAST_960 = '#bdb5a2';
const LEN_960 = 49.5;
const COLUMNS_960 = 22;
const FINS_960 = Array.from({ length: COLUMNS_960 + 1 }, (_, i) => Math.round((i * LEN_960 / COLUMNS_960) * 100) / 100);
const PIERS_960 = [0.5, 7.9, 15.4, 22.9, 30.4, 37.9, 45.4, 49.0];
const NORTH_END_960: [number, number] = [7.65, -26.15];
const ALONG_960: [number, number] = [0.28, 0.96];
const OUT_960: [number, number] = [0.96, -0.28];
const r2 = (n: number): number => Math.round(n * 100) / 100;
const at960 = (u: number, v: number): [number, number] => [
  r2(NORTH_END_960[0] + ALONG_960[0] * u + OUT_960[0] * v), r2(NORTH_END_960[1] + ALONG_960[1] * u + OUT_960[1] * v),
];

const entries: StreetEntry[] = [
  {
    osm: 'w43805331', archetype: 'tower', front: [14.58, -2.39], note: '960 Bay Street (56 Wellesley Street West)',
    wall: PRECAST_960, roof: '#56544f', trim: '#c9c2b0', glass: '#2a3034',
    bands: [
      { to: 8.0, material: 'glass', window: { width: 6.6, height: 7.2 }, floor: 8.0, spacing: 7.5, firstSill: 0.3 },
      { to: 64.0, material: 'concrete', window: { width: 1.1, height: 2.0 }, floor: 3.5, spacing: LEN_960 / COLUMNS_960 },
      { material: 'panel', mortar: '#9a9282', window: 'none' },
    ],
    bays: COLUMNS_960,
    roofShape: { shape: 'flat' },
    doors: [
      { at: 24.7, width: 2.4, height: 3.0, colour: '#24282c', glazed: true, recess: 2.0, transom: 1.0 },
    ],
    mouldings: {
      pilasters: { at: FINS_960, width: 0.3, out: 0.5, colour: '#c4bcaa', from: 8.0 },
      courses: [{ at: 7.6, height: 0.8, out: 0.4, colour: PRECAST_960 }],
      cornice: { colour: '#c4bcaa', height: 0.3, out: 0.1 },
    },
    parts: PIERS_960.map((u) => ({
      type: 'block' as const, outline: [at960(u - 0.45, -0.1), at960(u + 0.45, -0.1), at960(u + 0.45, 0.7), at960(u - 0.45, 0.7)],
      height: 8.0, y: 0, colour: '#b5ad9a',
    })),
  },
];

export default entries;
