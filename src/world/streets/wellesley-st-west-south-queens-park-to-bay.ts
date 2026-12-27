import type { RoofPart } from '../appearance/profile.ts';
import type { StreetEntry } from '../appearance/street-profile.ts';

const PRECAST = '#b5ae9f';
const r2 = (n: number): number => Math.round(n * 100) / 100;

const LEFT_FERGUSON: [number, number] = [34.4, -22.25];
const ALONG_FERGUSON: [number, number] = [-0.9572, 0.2894];
const OUT_FERGUSON: [number, number] = [-0.2894, -0.9572];
const LEN_FERGUSON = 78.8;
const COLUMN_FERGUSON = LEN_FERGUSON / 48;
const atFerguson = (u: number, v: number): [number, number] => [
  r2(LEFT_FERGUSON[0] + ALONG_FERGUSON[0] * u + OUT_FERGUSON[0] * v), r2(LEFT_FERGUSON[1] + ALONG_FERGUSON[1] * u + OUT_FERGUSON[1] * v),
];
const PIERS_FERGUSON: RoofPart[] = Array.from({ length: 13 }, (_, i) => Math.min(Math.max(i * 4 * COLUMN_FERGUSON, 0.6), LEN_FERGUSON - 0.6)).map((u) => ({
  type: 'block' as const, outline: [atFerguson(u - 0.6, -0.1), atFerguson(u + 0.6, -0.1), atFerguson(u + 0.6, 0.45), atFerguson(u - 0.6, 0.45)],
  height: 7.6, y: 0, colour: '#aea797',
}));

const entries: StreetEntry[] = [
  {
    osm: 'w13404966', archetype: 'tower', front: [-3.3, -10.85], note: '77 Wellesley Street West, Ferguson Block',
    wall: PRECAST, roof: '#5a5751', trim: '#c3bcae', glass: '#2f363b',
    bands: [
      { to: 7.6, material: 'glass', window: { width: 5.4, height: 6.6 }, floor: 7.6, spacing: 4 * COLUMN_FERGUSON, firstSill: 0.5 },
      { to: 57.4, material: 'concrete', window: { width: 1.1, height: 1.8 }, floor: 3.557, spacing: COLUMN_FERGUSON },
      { material: 'concrete', window: { width: 1.2, height: 2.9 }, floor: 3.6, spacing: COLUMN_FERGUSON },
    ],
    bays: 48,
    roofShape: { shape: 'flat' },
    doors: [
      { at: 43.2, width: 2.0, height: 3.0, colour: '#2a2e32', glazed: true, recess: 0.3, transom: 0.8 },
      { at: 45.4, width: 2.0, height: 3.0, colour: '#2a2e32', glazed: true, recess: 0.3, transom: 0.8 },
    ],
    mouldings: {
      pilasters: { at: Array.from({ length: 25 }, (_, i) => r2(Math.min(Math.max(i * 2 * COLUMN_FERGUSON, 0.25), LEN_FERGUSON - 0.25))), width: 0.45, out: 0.3, colour: '#bdb6a7', from: 7.6 },
      courses: [{ at: 6.9, height: 0.7, out: 0.45, colour: PRECAST }],
      cornice: { colour: '#c3bcae', height: 0.5, out: 0.15 },
    },
    parts: PIERS_FERGUSON,
  },
  {
    osm: 'w160106174', archetype: 'low-rise', front: [-5.6, -17.95], note: 'Wellesley Street West, parking pavilion',
    wall: '#3c3e40', roof: '#2a2b2c', trim: '#1f2022', glass: '#262b2f',
    bands: [
      { to: 0.6, material: 'concrete', colour: '#8e8a84', window: 'none' },
      { to: 3.7, material: 'metal', window: { width: 2.2, height: 2.4 }, floor: 3.1, spacing: 2.5, firstSill: 0.15 },
      { material: 'metal', colour: '#1f2022', window: 'none' },
    ],
    roofShape: { shape: 'flat' },
    doors: [{ at: 7.6, width: 1.8, height: 2.4, colour: '#262b2f', glazed: true, recess: 0.1 }],
    mouldings: { cornice: { colour: '#1f2022', height: 0.35, out: 0.1 } },
  },
];

export default entries;
