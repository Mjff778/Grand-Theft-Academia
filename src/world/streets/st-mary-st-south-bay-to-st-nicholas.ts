import type { FloorSpec, StreetEntry } from '../appearance/street-profile.ts';
import type { LocalXZ, RoofPart } from '../appearance/profile.ts';

const BRICK = '#d2cfc7';
const FIN = '#e2e0da';
const FRAME = '#eeede8';
const CANOPY = '#a7a49e';

const GROUND = 3.5, FLOOR = 2.55;
const upper = (): FloorSpec => ({
  height: FLOOR, sill: 0.75,
  windows: [{ at: 1.3, width: 2.0, height: 1.3, panes: [2, 1] }, { at: 3.6, width: 2.0, height: 1.3, panes: [2, 1] }],
  frame: FRAME, lintel: 'none',
});

const box = (x0: number, x1: number, z0: number, z1: number): LocalXZ[] => [[x0, z0], [x1, z0], [x1, z1], [x0, z1]];
const POST = '#d9d7d1';
const canopy = (x0: number, x1: number): RoofPart[] => [
  { type: 'block', outline: box(x0, x1, -3.8, -6.3), height: 0.3, y: 3.05, colour: FIN },
  { type: 'wingRoof', outline: box(x0, x1, -3.8, -6.3), shape: 'hipped', height: 1.3, y: 3.35, colour: CANOPY },
  ...[x0 + 0.3, x1 - 0.3].map((x): RoofPart => ({ type: 'block', outline: box(x - 0.15, x + 0.15, -5.85, -6.15), height: 3.05, y: 0, colour: POST })),
];
const canopies: RoofPart[] = [...canopy(-7.6, -2.95), ...canopy(-2.95, 1.7)];
const endWall: RoofPart = { type: 'wallCladding', walls: [[22.75, -14.55]], from: 0, depth: 0.05, colour: FIN };

const entries: StreetEntry[] = [
  {
    osm: 'w34121862', archetype: 'slab', front: [-3.0, -3.4], note: '25 St. Mary Street (La Place Marie)',
    wall: BRICK, roof: '#6c6a66', trim: FIN, glass: '#7d8e99', material: 'brick',
    bands: [
      { to: GROUND, material: 'brick', mortar: '#d6d4ce', window: { width: 2.2, height: 2.4 }, floor: GROUND, spacing: 3.0, firstSill: 0.6 },
      { to: 61.0, material: 'brick', mortar: '#d6d4ce', window: { width: 2.0, height: 1.3 }, floor: FLOOR, spacing: 2.5, firstSill: 0.75 },
      { material: 'concrete', colour: FIN, window: 'none' },
    ],
    roofShape: { shape: 'flat' },
    floors: [
      { height: GROUND, sill: 0.3, windows: [{ at: 0.75, width: 1.1, height: 2.7, panes: [1, 1] }, { at: 4.15, width: 1.1, height: 2.7, panes: [1, 1] }], frame: '#2f2e2c', lintel: 'none' },
      upper(), upper(), upper(), upper(),
    ],
    doors: [{ at: 2.45, width: 1.9, height: 2.6, colour: '#2f2e2c', glazed: true, recess: 0.3 }],
    entrance: { canopy: CANOPY },
    mouldings: {
      courses: [0, 1, 2, 3, 4].map((i) => ({ at: Math.round((GROUND + i * FLOOR - 0.2) * 100) / 100, height: 0.2, out: 0.06, colour: FIN })),
    },
    parts: [...canopies, endWall],
  },
];

export default entries;
