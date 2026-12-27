import type { RoofPart } from '../appearance/profile.ts';
import type { StreetEntry } from '../appearance/street-profile.ts';

const PRECAST = '#b5ae9f';
const r2 = (n: number): number => Math.round(n * 100) / 100;

const LEFT_HEPBURN: [number, number] = [2.2, 43.95];
const ALONG_HEPBURN: [number, number] = [0.9553, -0.2957];
const OUT_HEPBURN: [number, number] = [0.2957, 0.9553];
const LEN_HEPBURN = 22.0;
const COLUMN_HEPBURN = LEN_HEPBURN / 12;
const atHepburn = (u: number, v: number): [number, number] => [
  r2(LEFT_HEPBURN[0] + ALONG_HEPBURN[0] * u + OUT_HEPBURN[0] * v), r2(LEFT_HEPBURN[1] + ALONG_HEPBURN[1] * u + OUT_HEPBURN[1] * v),
];
const bayLines = (inset: number): number[] => Array.from({ length: 5 }, (_, i) => r2(Math.min(Math.max(i * 3 * COLUMN_HEPBURN, inset), LEN_HEPBURN - inset)));
const PIERS_HEPBURN: RoofPart[] = bayLines(0.6).map((u) => ({
  type: 'block' as const, outline: [atHepburn(u - 0.6, -0.1), atHepburn(u + 0.6, -0.1), atHepburn(u + 0.6, 0.45), atHepburn(u - 0.6, 0.45)],
  height: 7.6, y: 0, colour: '#aea797',
}));

const entries: StreetEntry[] = [
  {
    osm: 'w13404662', archetype: 'tower', front: [12.7, 40.7], note: '80 Grosvenor Street, Hepburn Block',
    wall: PRECAST, roof: '#5a5751', trim: '#c3bcae', glass: '#2f363b',
    bands: [
      { to: 7.6, material: 'glass', window: { width: 4.3, height: 6.6 }, floor: 7.6, spacing: 3 * COLUMN_HEPBURN, firstSill: 0.5 },
      { to: 40.0, material: 'concrete', window: { width: 1.1, height: 1.8 }, floor: 3.6, spacing: COLUMN_HEPBURN },
      { material: 'concrete', window: { width: 1.2, height: 2.5 }, floor: 3.6, spacing: COLUMN_HEPBURN, firstSill: 0.5 },
    ],
    bays: 12,
    roofShape: { shape: 'flat' },
    doors: [{ at: 11.0, width: 2.2, height: 3.0, colour: '#2a2e32', glazed: true, recess: 0.3, transom: 0.8 }],
    mouldings: {
      pilasters: { at: bayLines(0.25), width: 0.45, out: 0.3, colour: '#bdb6a7', from: 7.6 },
      courses: [{ at: 6.9, height: 0.7, out: 0.45, colour: PRECAST }],
      cornice: { colour: '#c3bcae', height: 0.5, out: 0.15 },
    },
    parts: PIERS_HEPBURN,
  },
];

export default entries;
