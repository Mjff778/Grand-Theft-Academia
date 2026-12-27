import type { RoofPart } from '../appearance/profile.ts';
import type { StreetEntry } from '../appearance/street-profile.ts';

const PRECAST = '#b5ae9f';
const r2 = (n: number): number => Math.round(n * 100) / 100;

interface Front { left: [number, number]; along: [number, number]; out: [number, number]; length: number }
const at = (f: Front, u: number, v: number): [number, number] => [
  r2(f.left[0] + f.along[0] * u + f.out[0] * v), r2(f.left[1] + f.along[1] * u + f.out[1] * v),
];
const every = (f: Front, step: number, inset: number): number[] => {
  const n = Math.round(f.length / step);
  return Array.from({ length: n + 1 }, (_, i) => r2(Math.min(Math.max(i * step, inset), f.length - inset)));
};
const piers = (f: Front, step: number): RoofPart[] => every(f, step, 0.6).map((u) => ({
  type: 'block' as const, outline: [at(f, u - 0.6, -0.1), at(f, u + 0.6, -0.1), at(f, u + 0.6, 0.45), at(f, u - 0.6, 0.45)],
  height: 7.6, y: 0, colour: '#aea797',
}));

const HEARST: Front = { left: [22.25, 27.4], along: [-0.291, -0.9567], out: [0.9567, -0.291], length: 63.2 };
const COLUMN_HEARST = HEARST.length / 39;
const MOWAT: Front = { left: [28.57, 7.6], along: [-0.2922, -0.9564], out: [0.9564, -0.2922], length: 30.1 };
const COLUMN_MOWAT = MOWAT.length / 18;

const entries: StreetEntry[] = [
  {
    osm: 'w13405060', archetype: 'tower', front: [13.05, -2.85], note: '900 Bay Street, Hearst Block',
    wall: PRECAST, roof: '#5a5751', trim: '#c3bcae', glass: '#2f363b',
    bands: [
      { to: 7.6, material: 'glass', window: { width: 3.6, height: 6.6 }, floor: 7.6, spacing: 3 * COLUMN_HEARST, firstSill: 0.5 },
      { to: 40.0, material: 'concrete', window: { width: 1.1, height: 1.8 }, floor: 3.6, spacing: COLUMN_HEARST },
      { material: 'concrete', window: { width: 1.2, height: 2.9 }, floor: 3.7, spacing: COLUMN_HEARST },
    ],
    bays: 39,
    roofShape: { shape: 'flat' },
    doors: [
      { at: 30.5, width: 2.0, height: 3.0, colour: '#2a2e32', glazed: true, recess: 0.3, transom: 0.8 },
      { at: 32.7, width: 2.0, height: 3.0, colour: '#2a2e32', glazed: true, recess: 0.3, transom: 0.8 },
    ],
    mouldings: {
      pilasters: { at: every(HEARST, 3 * COLUMN_HEARST, 0.25), width: 0.45, out: 0.3, colour: '#bdb6a7', from: 7.6 },
      courses: [{ at: 6.9, height: 0.7, out: 0.45, colour: PRECAST }],
      cornice: { colour: '#c3bcae', height: 0.5, out: 0.15 },
    },
    parts: piers(HEARST, 3 * COLUMN_HEARST),
  },
  {
    osm: 'w13405217', archetype: 'tower', front: [24.17, -6.8], note: '900 Bay Street, Mowat Block',
    wall: PRECAST, roof: '#5a5751', trim: '#c3bcae', glass: '#2f363b',
    bands: [
      { to: 7.6, material: 'glass', window: { width: 3.8, height: 6.6 }, floor: 7.6, spacing: 3 * COLUMN_MOWAT, firstSill: 0.5 },
      { to: 36.4, material: 'concrete', window: { width: 1.1, height: 1.8 }, floor: 3.6, spacing: COLUMN_MOWAT },
      { to: 43.6, material: 'concrete', window: { width: 1.2, height: 6.4 }, floor: 7.2, spacing: COLUMN_MOWAT },
      { material: 'concrete', window: { width: 1.1, height: 1.8 }, floor: 3.6, spacing: COLUMN_MOWAT },
    ],
    bays: 18,
    roofShape: { shape: 'flat' },
    doors: [
      { at: 13.9, width: 2.0, height: 3.0, colour: '#2a2e32', glazed: true, recess: 0.3, transom: 0.8 },
      { at: 16.1, width: 2.0, height: 3.0, colour: '#2a2e32', glazed: true, recess: 0.3, transom: 0.8 },
    ],
    mouldings: {
      pilasters: { at: every(MOWAT, 3 * COLUMN_MOWAT, 0.25), width: 0.45, out: 0.3, colour: '#bdb6a7', from: 7.6 },
      courses: [{ at: 6.9, height: 0.7, out: 0.45, colour: PRECAST }],
      cornice: { colour: '#c3bcae', height: 0.5, out: 0.15 },
    },
    parts: piers(MOWAT, 3 * COLUMN_MOWAT),
  },
];

export default entries;
