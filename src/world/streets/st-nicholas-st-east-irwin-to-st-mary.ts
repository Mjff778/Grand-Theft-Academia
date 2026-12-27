import type { RoofPart } from '../appearance/profile.ts';
import type { FloorSpec, StreetEntry, WindowAt } from '../appearance/street-profile.ts';
import { wallFrame } from '../profiles/kit/wall-frame.ts';

const GLASS = '#33414a';
const BRICK = '#90503a';
const FRAME = '#2a2c2e';
const SLAB = '#e6e6e1';

const N = wallFrame([-17.36, -18.34], [-5.46, 23.36], [0, 0]);
const M = wallFrame([1.3, -22.1], [-7.0, -19.7], [0, 0]);

const UNITS = [6.3, 13.03, 19.76];
const WAREHOUSE = 26.5;
const W_UP = [28.3, 30.4, 32.5, 34.6, 36.7, 38.8, 40.9];
const W_GROUND = [30.5, 32.8, 37.6, 39.8, 42.0];
const warehouseRow = (sill: number, height: number): WindowAt[] =>
  W_UP.map((at) => ({ at, width: 1.1, height, sill, head: 'segment', panes: [2, 3], frame: FRAME, lintel: '#7a4230' }));

const floors: FloorSpec[] = [
  {
    height: 4.0, sill: 0.9, frame: FRAME, lintel: 'none',
    windows: [
      ...UNITS.map((u): WindowAt => ({ at: u + 4.3, width: 2.6, height: 2.3, panes: [2, 1] })),
      ...W_GROUND.map((at): WindowAt => ({ at, width: 1.2, height: 2.2, sill: 1.0, head: 'segment', panes: [2, 4], lintel: '#7a4230' })),
    ],
  },
  {
    height: 3.6, sill: 0.3, frame: FRAME, lintel: 'none',
    windows: [
      ...UNITS.flatMap((u): WindowAt[] => [{ at: u + 2.0, width: 2.3, height: 2.6, panes: [2, 2] }, { at: u + 4.7, width: 0.8, height: 2.6, panes: [1, 2] }]),
      ...warehouseRow(0.9, 1.8),
    ],
  },
  { height: 3.6, sill: 0.8, frame: FRAME, lintel: 'none', windows: warehouseRow(0.8, 1.6) },
];

const parts: RoofPart[] = [
  N.slab(0.3, 8.6, 0, 2.4, 3.6, 0.8, '#7a5a40'),
  N.window(3.3, 4.6, 6.0, 2.3, '#cfd2d0', GLASS),
  ...UNITS.map((u) => N.slab(u + 0.3, u + 2.1, 0, 1.0, 2.9, 0.15, '#1e1e1e')),
  ...UNITS.map((u) => N.slab(u + 2.6, u + 6.5, 0.4, 1.6, 0, 0.75, '#8a4634')),
  ...UNITS.map((u) => N.slab(u + 2.6, u + 6.5, 1.5, 1.6, 0.75, 0.45, '#1e1e1e')),
  ...UNITS.map((u) => N.slab(u + 0.85, u + 3.15, 0, 0.06, 4.3, 1.05, '#9fb3ad')),
  N.slab(6.3, 26.5, -0.04, 0.03, 8.4, 4.5, GLASS),
  N.slab(6.3, 26.5, 0, 0.45, 8.2, 0.25, SLAB),
  N.slab(WAREHOUSE, 43.36, -0.02, 0.06, 0, 0.55, '#d4cfc4'),
  N.slab(WAREHOUSE, 43.36, -0.02, 0.15, 12.2, 0.35, '#7e4632'),
  M.slab(2.0, 6.6, -0.03, 0.05, 0, 3.3, '#3e3e3c'),
  M.slab(2.0, 6.6, -0.03, 0.05, 3.4, 1.0, '#4a4c4c'),
  M.slab(7.0, 8.0, -0.03, 0.05, 0, 2.3, '#d8d6d0'),
  ...[1.6, 4.3, 7.0].flatMap((s) => [M.window(s, 4.8, 1.8, 2.2, FRAME, GLASS), M.window(s, 8.4, 1.8, 2.2, FRAME, GLASS)]),
];

const entries: StreetEntry[] = [
  {
    osm: 'w151632530', archetype: 'tower', front: [-11.41, 2.51], note: 'St. Nicholas Residences',
    wall: BRICK, roof: '#4a4a48', trim: '#c9ccca', glass: GLASS, material: 'brick',
    bands: [
      { to: 12.9, material: 'brick', mortar: '#b49a86', window: { width: 1.6, height: 1.8 }, floor: 3.6, spacing: 2.4, firstSill: 1.0 },
      { material: 'glass' },
    ],
    floors,
    doors: [
      { at: 3.8, width: 2.0, height: 3.0, glazed: true, colour: '#8a8e90', recess: 0.6, sidelights: 0.9 },
      ...UNITS.map((u) => ({ at: u + 1.2, width: 1.0, height: 2.5, colour: '#6a4a32', panels: 0, recess: 0.3 })),
      { at: 28.2, width: 1.6, height: 3.0, head: 'round' as const, colour: '#1a1a1a', glazed: true, recess: 0.5 },
      { at: 35.2, width: 1.2, height: 2.6, head: 'segment' as const, colour: '#1a1a1a', recess: 0.4 },
    ],
    parts,
  },
];

export default entries;
