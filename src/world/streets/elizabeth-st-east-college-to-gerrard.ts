import type { LocalXZ, RoofPart } from '../appearance/profile.ts';
import type { StreetEntry } from '../appearance/street-profile.ts';

const range = (n: number): number[] => Array.from({ length: n }, (_, i) => i);
const CONCRETE = '#b7b0a6', COLUMN = '#a8a197', BRICK = '#8e5a43';
const tower = (s: number, out: number): LocalXZ => [-12.7 - 0.302 * s - 0.953 * out, 22 - 0.953 * s + 0.302 * out];
const north = (s: number, out: number): LocalXZ => [-33.9 + 0.3006 * s - 0.9536 * out, -44.4 + 0.9536 * s + 0.3006 * out];
const bays = (from: number, to: number): number[] => range(Math.floor((to - from) / 8)).map((k) => from + 4 + 8 * k);
const OPEN = [...bays(1.0, 50.2), ...bays(50.3, 59.1), ...bays(70.0, 108.0)];

const entries: StreetEntry[] = [
  {
    osm: 'w31825533', archetype: 'shop-row', front: [-6.9, 40.3], note: '201 Elizabeth Street',
    wall: CONCRETE, roof: '#6e6a66', trim: '#d6d1c8', glass: '#2b2f31', material: 'concrete',
    bands: [{ material: 'concrete', colour: CONCRETE, window: { width: 6.6, height: 1.55 }, floor: 2.85, spacing: 8, firstSill: 1.15 }],
    bays: 13,
    roofShape: { shape: 'flat' },
    floorsFrom: 0,
    floors: [{ height: 3.0, sill: 1.0, frame: COLUMN, lintel: 'none', windows: OPEN.filter((at) => at > 14).map((at) => ({ at, width: 6.4, height: 1.7 })) }],
    mouldings: {
      courses: [...range(6).map((k) => ({ at: 3.0 + 2.85 * k, height: 0.2, out: 0.12, colour: '#c9c3b9' })), { at: 17.9, height: 0.6, out: 0.15, colour: '#c9c3b9' }],
      pilasters: { at: [0.5, ...range(6).map((k) => 9 + 8 * k), 49.6, 58.4, 70.4, ...range(4).map((k) => 78 + 8 * k), 107.4], width: 1.0, out: 0.25, colour: COLUMN },
    },
    shop: { height: 3.6, frame: '#4f6fae' },
    shops: [
      { from: 3.0, to: 10.0, height: 3.3, fill: '#1d1f20', sign: { text: 'VISITORS ONLY ENTRANCE', colour: '#2f4f8f', textColour: '#ffffff', weight: 'bold' }, signHeight: 0.6 },
      { wall: [-16.9, 17.8], from: 0.3, to: 5.6, sign: { text: '201 ELIZABETH STREET', colour: '#3e5f9e', textColour: '#ffffff', weight: 'bold' }, awning: '#9aa3a8', door: { at: 3.6, width: 1.6, height: 2.4 } },
    ],
    parts: [
      { type: 'block', outline: [tower(0.3, 0), tower(5.2, 0), tower(5.2, 3.0), tower(0.3, 3.0)], y: 0, height: 24.5, colour: BRICK } as RoofPart,
      ...range(5).map((k): RoofPart => ({ type: 'block', outline: [north(0.6, 0), north(8.6, 0), north(8.6, 0.3), north(0.6, 0.3)], y: 4.9 + 2.85 * k, height: 1.0, colour: BRICK })),
    ],
  },
];

export default entries;
