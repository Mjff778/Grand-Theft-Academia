import type { LocalXZ, RoofPart } from '../appearance/profile.ts';
import type { StreetEntry, WindowAt } from '../appearance/street-profile.ts';

const range = (n: number): number[] => Array.from({ length: n }, (_, i) => i);
const row = (n: number, first: number, step: number, w: Omit<WindowAt, 'at'>, skip: [number, number][] = []): WindowAt[] =>
  range(n).map((i) => first + i * step).filter((at) => !skip.some(([a, b]) => at > a && at < b)).map((at) => ({ at, ...w }));
const column = (at: LocalXZ, r: number, height: number, colour: string): RoofPart =>
  ({ type: 'block', outline: range(10).map((i): LocalXZ => [at[0] + r * Math.cos((2 * Math.PI * i) / 10), at[1] + r * Math.sin((2 * Math.PI * i) / 10)]), y: 0, height, colour });
const slabEdges = (walls: LocalXZ[], from: number, to: number, every: number, depth: number, colour: string): RoofPart => ({
  type: 'wallBands', walls, minLength: 3, depth, colour,
  bands: range(Math.floor((to - from) / every) + 1).map((k): [number, number] => [from + k * every, from + k * every + 0.28]),
});

const ATRIUM = 24.53, ARCADE = range(11).map((k) => 2.23 + 4.46 * k).filter((at) => Math.abs(at - ATRIUM) > 5), FLANKS = [19.95, 29.11];
const CAN_SPANDREL = '#b1a690', CAN_FRAME = '#c2c3bf';
const PEN_FROM: LocalXZ = [7.5, -21.4], PEN_DIR = [0.305, 0.953], PEN_OUT = [0.953, -0.305];
const penAt = (s: number, out: number): LocalXZ => [PEN_FROM[0] + PEN_DIR[0]! * s + PEN_OUT[0]! * out, PEN_FROM[1] + PEN_DIR[1]! * s + PEN_OUT[1]! * out];

const entries: StreetEntry[] = [
  {
    osm: 'w54777891', archetype: 'shop-row', front: [23, -5.5], note: '790 Bay Street',
    wall: CAN_SPANDREL, roof: '#5d5b58', trim: CAN_FRAME, glass: '#3b4850', material: 'panel',
    bands: [
      { to: 4.6, material: 'concrete', colour: '#8c8a85', window: 'none' },
      { to: 8.7, material: 'glass', colour: '#56646c', window: 'none' },
      { material: 'panel', mortar: '#9d937f', window: { width: 2.8, height: 1.8 }, floor: 3.3, spacing: 3.0, firstSill: 1.1 },
    ],
    roofShape: { shape: 'flat' },
    floors: [
      { height: 4.1, sill: 0.2, frame: CAN_FRAME, lintel: 'none', windows: { count: 12, width: 2.85, height: 3.7, panes: [4, 6] } },
      ...range(3).map(() => ({ height: 3.3, sill: 1.1, frame: CAN_FRAME, lintel: 'none' as const, windows: { count: 12, width: 2.85, height: 1.8, panes: [2, 1] as [number, number] } })),
    ],
    mouldings: {
      courses: [{ at: 8.7, height: 0.5, out: 0.12, colour: '#c3b9a3' }, { at: 4.3, height: 0.35, out: 0.15, colour: '#6d6c69' }],
    },
    shop: { height: 4.3, frame: '#2b2c2d', mullions: { count: 1, colour: '#2b2c2d' }, riser: { height: 0.35, colour: '#3a3b3c' } },
    shops: [
      { from: 0.4, to: 5.8, sign: { text: 'BAY CLINIC 416', colour: '#24479a', textColour: '#ffffff', weight: 'bold' }, door: { at: 4.2 } },
      { from: 6.1, to: 12.4, sign: { text: 'BAY CORNER DRUGS', colour: '#20409a', textColour: '#f2f2f2', weight: 'bold' }, door: { at: 1.2 } },
      { from: 12.7, to: 17.2, fascia: '#6d6c69', door: { at: 2.25, width: 1.9, height: 2.6 } },
      { from: 17.5, to: 35.7, sign: { text: 'CIBBY BANK', colour: '#b5202e', textColour: '#ffffff', weight: 'bold' }, fill: '#1f2224', door: { at: 12.0, width: 2.0 } },
      { wall: [-4.7, -17.7], from: 0.7, to: 12.2, sign: { text: 'CIBBY BANK', colour: '#b5202e', textColour: '#ffffff', weight: 'bold' }, fill: '#1f2224' },
      { wall: [-4.7, -17.7], from: 12.5, to: 26.2, sign: { text: 'FAMILY DOCTORS - WALK-IN CLINIC', colour: '#2a4fa8', textColour: '#ffffff', weight: 'bold' }, door: { at: 2.0 } },
      { wall: [-4.7, -17.7], from: 26.5, to: 33.2, sign: { text: 'QUAD DENTAL', colour: '#dfe6ec', textColour: '#2a4fa8', font: 'serif' }, door: { at: 1.0 } },
      { wall: [-4.7, -17.7], from: 33.5, to: 41.5, sign: { text: 'FAST COPY', colour: '#2a4fa8', textColour: '#7ec3ea', weight: 'bold' }, door: { at: 6.6 } },
    ],
  },
  {
    osm: 'w114341672', archetype: 'shop-row', front: [22.2, -5.3], note: '770 Bay Street',
    wall: '#2e3133', roof: '#3a3c3e', trim: '#9aa1a4', glass: '#4d6470', material: 'glass',
    bands: [
      { to: 5.2, material: 'metal', colour: '#2e3133', window: 'none' },
      { to: 11.4, material: 'glass', colour: '#5a6e78', window: 'none' },
      { to: 14.9, material: 'metal', colour: '#2b2e30', window: 'none' },
      { material: 'glass', colour: '#6f8792' },
    ],
    roofShape: { shape: 'flat' },
    floors: [0, 1].map(() => ({ height: 3.1, sill: 0.1, frame: '#8e9598', lintel: 'none' as const, windows: { count: 23, width: 1.45, height: 2.9, panes: [1, 2] as [number, number] } })),
    shop: { height: 5.2, frame: '#2a2c2e', mullions: { count: 2, colour: '#2a2c2e' }, riser: { height: 0.25, colour: '#2a2c2e' } },
    shops: [
      { from: 0.3, to: 6.4, fascia: '#2a2c2e', door: { at: 3.05, width: 1.9, height: 2.7 } },
      { from: 6.7, to: 13.2, sign: { text: 'BAY BEAN', colour: '#2a2c2e', textColour: '#e9e2d0', font: 'serif' }, door: { at: 1.0 } },
      { from: 13.5, to: 21.0, sign: { text: 'LANTERN ROOM', colour: '#2a2c2e', textColour: '#d8b46a', font: 'serif' }, awning: '#2a2c2e', door: { at: 6.5 } },
      { from: 21.3, to: 27.6, sign: { text: 'PIZZA YOLO', colour: '#2a2c2e', textColour: '#ffffff', weight: 'bold' }, door: { at: 3.1 } },
      { from: 27.9, to: 35.1, sign: { text: 'DEAR GARDEN', colour: '#1f2022', textColour: '#e6c46a', weight: 'bold' }, door: { at: 1.0 } },
    ],
    parts: [
      slabEdges([[16.8, -6.9], [16, 9.1]], 17.6, 108, 2.9, 0.9, '#e4e4df'),
    ],
  },
  {
    osm: 'w59038695', archetype: 'tower', front: [13, -4.2], note: '750 Bay Street',
    wall: '#cbbdaf', roof: '#7a726c', trim: '#ded5c9', glass: '#3d4a52', material: 'panel',
    bands: [
      { to: 8.2, material: 'concrete', colour: '#b9ab9d', window: 'none' },
      { material: 'panel', mortar: '#b3a596', window: { width: 1.6, height: 1.7 }, floor: 2.8, spacing: 2.6, firstSill: 0.9 },
    ],
    roofShape: { shape: 'flat' },
    balconies: { from: 3, depth: 1.3, colour: '#d8cec2', glass: true },
    floors: [
      { height: 4.2, sill: 0.15, frame: '#9aa0a2', lintel: 'none', windows: [...row(6, 3.0, 6.0, { width: 4.4, height: 3.5, panes: [3, 2] }, [[14, 16]]), { at: 12.6, width: 1.3, height: 3.5 }, { at: 17.4, width: 1.3, height: 3.5 }] },
      { height: 4.0, sill: 0.6, frame: '#9aa0a2', lintel: 'none', windows: row(6, 3.0, 6.0, { width: 4.4, height: 2.6, panes: [3, 1] }) },
      ...range(3).map(() => ({ height: 2.8, sill: 0.9, frame: '#c9c0b4', lintel: 'none' as const, windows: { count: 14, width: 1.6, height: 1.7, panes: [2, 1] as [number, number] } })),
    ],
    doors: [{ at: 15.0, width: 2.4, height: 2.8, colour: '#8f979a', glazed: true, recess: 0.2 }],
    mouldings: { courses: [{ at: 8.2, height: 0.45, out: 0.25, colour: '#ded5c9' }] },
    parts: [
      ...[0.0, 6.0, 12.0, 18.0, 24.0, 30.0, 36.0].map((s) => column(penAt(s, 2.3), 0.45, 8.0, '#d4cabe')),
      { type: 'block', outline: [penAt(0.4, 0), penAt(35.6, 0), penAt(35.6, 2.2), penAt(0.4, 2.2)], y: 3.9, height: 0.35, colour: '#cfd8db' },
    ],
  },
  {
    osm: 'w59038682', archetype: 'shop-row', front: [24.2, -2.6], note: '736 Bay Street',
    wall: '#6d6866', roof: '#3f3d3c', trim: '#8f8a86', glass: '#5d4f52', material: 'concrete',
    bands: [
      { to: 12.6, material: 'stone', colour: '#5c5350', mortar: '#4a4240', window: 'none' },
      { material: 'concrete', colour: '#6d6866', window: { width: 1.7, height: 1.8 }, floor: 2.8, spacing: 2.4, firstSill: 0.9 },
    ],
    roofShape: { shape: 'flat' },
    floors: [
      { height: 4.0, sill: 0.4, frame: '#4b3f3e', lintel: 'none', windows: row(5, 2.13, 3.65, { width: 2.6, height: 3.2, panes: [2, 3] }) },
      { height: 4.0, sill: 1.2, frame: '#4b3f3e', lintel: 'none', windows: row(5, 2.13, 3.65, { width: 2.6, height: 2.4, panes: [2, 2] }) },
    ],
    mouldings: {
      pilasters: { at: [0.45, 3.95, 7.6, 11.25, 14.9, 18.35], width: 0.85, out: 0.3, colour: '#4f4644', to: 11.8 },
      courses: [{ at: 8.2, height: 1.1, out: 0.05, colour: '#8d8984' }, { at: 11.3, height: 0.45, out: 0.2, colour: '#3c3634' }],
    },
    shop: { height: 4.6, frame: '#3a3231', mullions: { count: 1, colour: '#3a3231' }, riser: { height: 0.3, colour: '#3a3231' } },
    shops: [
      { from: 0.85, to: 3.5, sign: { text: 'ASTER DENTAL', colour: '#f2efe8', textColour: '#e2632b', weight: 'bold' }, door: { at: 1.3 } },
      { from: 4.4, to: 7.15, sign: { text: 'SOFT STEP SPA', colour: '#b2366b', textColour: '#ffffff', font: 'serif' }, door: { at: 1.4 } },
      { from: 8.05, to: 10.8, fascia: '#3a3231', door: { at: 1.4, width: 1.8, height: 2.6 } },
      { from: 11.7, to: 14.45, sign: { text: 'CONVENIENCE', colour: '#25407e', textColour: '#ffffff', weight: 'bold' }, door: { at: 1.4 } },
      { from: 15.35, to: 17.9, sign: { text: 'HAYTER GRILL', colour: '#b3261e', textColour: '#ffffff', weight: 'bold' }, door: { at: 1.2 } },
    ],
  },
  {
    osm: 'w32773286', archetype: 'slab', front: [21.9, -5.8], note: '720 Bay Street',
    wall: '#b2a191', roof: '#5f5854', trim: '#6c4c44', glass: '#3c4950', material: 'stone',
    bands: [
      { to: 8.6, material: 'stone', colour: '#8d6f62', mortar: '#7a5e53', window: 'none' },
      { material: 'stone', mortar: '#a08f80', window: { width: 1.45, height: 1.9 }, floor: 3.8, spacing: 3.06, firstSill: 1.0 },
    ],
    roofShape: { shape: 'flat' },
    floors: [
      { height: 4.4, sill: 0.25, frame: '#5e4a44', lintel: 'none', windows: [...ARCADE.map((at) => ({ at, width: 2.9, height: 3.8, panes: [2, 2] as [number, number] })), ...FLANKS.map((at) => ({ at, width: 2.0, height: 4.0, sill: 0.15 })), { at: 22.35, width: 0.9, height: 4.0, sill: 0.15, frame: '#9a8478' }, { at: 26.71, width: 0.9, height: 4.0, sill: 0.15, frame: '#9a8478' }] },
      { height: 4.2, sill: 0.3, frame: '#5e4a44', lintel: 'none', windows: [...ARCADE.map((at) => ({ at, width: 2.9, height: 3.5, panes: [2, 2] as [number, number] })), ...FLANKS.map((at) => ({ at, width: 2.0, height: 3.9, sill: 0 })), { at: ATRIUM, width: 5.4, height: 3.9, panes: [4, 3], frame: '#9a8478' }] },
      { height: 3.8, sill: 1.0, lintel: 'none', windows: [...row(16, 1.55, 3.06, { width: 1.45, height: 1.9, panes: [2, 1] }, [[20.5, 28.5]]), { at: ATRIUM, width: 5.4, height: 3.6, sill: 0, head: 'round', panes: [4, 3], frame: '#9a8478' }] },
      ...range(2).map(() => ({ height: 3.8, sill: 1.0, lintel: 'none' as const, windows: row(16, 1.55, 3.06, { width: 1.45, height: 1.9, panes: [2, 1] as [number, number] }) })),
    ],
    doors: [{ at: ATRIUM, width: 2.6, height: 2.8, colour: '#6c4c44', glazed: true, recess: 0.3 }],
    entrance: { canopy: '#8d6f62' },
    mouldings: {
      pilasters: { at: [0.5, ...range(4).map((i) => 4.46 * (i + 1)), 21.4, 27.66, ...range(4).map((i) => 4.46 * (i + 7)), 48.5], width: 0.8, out: 0.55, colour: '#8a6b5e', to: 8.6 },
      courses: [{ at: 8.6, height: 0.5, out: 0.15, colour: '#8d6f62' }],
    },
  },
];

export default entries;
