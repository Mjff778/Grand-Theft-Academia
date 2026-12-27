import type { DoorSpec, FloorSpec, StreetEntry, WindowAt } from '../appearance/street-profile.ts';
import type { LocalXZ, RoofPart } from '../appearance/profile.ts';

const LIMESTONE = '#cdc6b8';
const MORTAR = '#b6afa1';
const RUST = '#8a4f2c';
const FRAME = '#36383a';
const WOOD = '#94603a';
const SLAB = '#e6e6e1';
const RAIL = '#9cb0ac';
const BRIDGE = '#2f3437';
const FIN = '#3a3e41';
const CROWN = '#c4c7c5';

const GROUND_FLOOR = 4.85, PODIUM = 11.7;

const low = (at: number, width: number): WindowAt => ({ at, width, height: 3.0 });
const slot = (at: number, width: number): WindowAt => ({ at, width, height: 4.75, panes: [1, 2] });
const door = (at: number): DoorSpec => ({ at, width: 1.0, height: 3.8, colour: WOOD, glazed: true, transom: 0.8, recess: 0 });

const PATTERNS = {
  A: { doors: [1.8], low: [[4.2, 1.0], [6.3, 1.2], [7.95, 0.6]], slots: [[1.7, 0.8], [2.75, 0.55], [4.7, 0.55], [6.4, 1.2], [7.6, 0.55]] },
  B: { doors: [7.05], low: [[0.95, 0.6], [2.5, 1.2], [4.7, 1.0]], slots: [[1.3, 0.55], [2.4, 1.2], [4.2, 0.55], [6.25, 0.8], [7.2, 0.55]] },
} as const;

const lows: WindowAt[] = [
  low(2.1, 1.0), low(3.8, 0.8), low(5.7, 1.0), low(8.45, 0.6), low(9.7, 0.8),
  low(12.8, 1.2), low(23.0, 1.2), low(25.3, 1.2), low(27.9, 1.2),
  low(49.7, 1.2),
];
const slots: WindowAt[] = [
  slot(4.35, 0.8),
  slot(13.7, 0.8), slot(15.2, 0.8),
  slot(19.1, 0.8), slot(20.3, 0.8), slot(22.25, 0.55), slot(24.4, 1.2), slot(25.5, 0.55),
  slot(27.3, 0.8), slot(28.7, 0.8), slot(31.8, 0.8),
  slot(46.0, 0.8), slot(49.05, 0.8), slot(50.4, 0.8),
];
const doors: DoorSpec[] = [door(15.65), door(19.6), door(31.8), door(46.0)];
for (const [from, to, kind] of [[51.3, 61.4, 'B'], [61.4, 71.4, 'A'], [71.4, 80.4, 'B'], [80.4, 89.5, 'A']] as const) {
  const p = PATTERNS[kind], k = (to - from) / 8.8;
  const at = (x: number) => Math.round((from + x * k) * 100) / 100;
  p.doors.forEach((x) => doors.push(door(at(x))));
  p.low.forEach(([x, w]) => lows.push(low(at(x), w)));
  p.slots.forEach(([x, w]) => slots.push(slot(at(x), w)));
}
const floors: FloorSpec[] = [
  { height: GROUND_FLOOR, sill: 0.85, windows: lows, frame: FRAME, lintel: 'none' },
  { height: PODIUM - GROUND_FLOOR, sill: 0.05, windows: slots, frame: FRAME, lintel: 'none' },
];

const STOREY = 3.05;
const EAST_TOWER: LocalXZ[] = [[39.57, 4.25], [34.7, 27.34], [12.61, 19.97], [17.48, -3.07]];
const WEST_TOWER: LocalXZ[] = [[-17.03, 3.98], [-29.27, 23.49], [-47.34, 9.0], [-35.1, -10.47]];
function balconies(walls: LocalXZ[], top: number): RoofPart[] {
  const levels: number[] = [];
  for (let y = PODIUM + STOREY; y + 1.05 < top; y += STOREY) levels.push(Math.round(y * 100) / 100);
  return [
    { type: 'wallBands', walls, bands: levels.map((y): [number, number] => [Math.round((y - 0.25) * 100) / 100, y]), depth: 1.6, colour: SLAB },
    { type: 'wallBands', walls, bands: levels.map((y): [number, number] => [y, Math.round((y + 1.05) * 100) / 100]), depth: 1.45, colour: RAIL },
  ];
}

const GATE_E = 34.0, GATE_W = 43.9;
const A0: LocalXZ = [32.69, -36.79];
const ALONG: LocalXZ = [-0.9608, 0.2771], OUT: LocalXZ = [-0.2771, -0.9608];
const front = (u: number, out: number): LocalXZ =>
  [Math.round((A0[0] + ALONG[0] * u + OUT[0] * out) * 100) / 100, Math.round((A0[1] + ALONG[1] * u + OUT[1] * out) * 100) / 100];

const entries: StreetEntry[] = [
  {
    osm: 'w300961001', archetype: 'tower', front: front(60, 0), note: '65 St. Mary Street, U Condominiums',
    wall: LIMESTONE, roof: '#77797a', trim: FRAME, glass: '#56696d',
    bands: [
      { to: GROUND_FLOOR, material: 'stone', mortar: MORTAR, window: { width: 1.1, height: 3.0 }, floor: GROUND_FLOOR, spacing: 2.6, firstSill: 0.85 },
      { to: PODIUM, material: 'stone', mortar: MORTAR, window: { width: 0.8, height: 4.75 }, floor: PODIUM - GROUND_FLOOR, spacing: 1.7, firstSill: 0.05 },
      { to: 13.4, material: 'stone', mortar: MORTAR, window: 'none' },
      { material: 'glass', colour: '#63706f', window: { width: 1.45, height: 2.5 }, floor: STOREY, spacing: 1.55, firstSill: PODIUM + STOREY + 0.15 - 13.4 },
    ],
    roofShape: { shape: 'flat' },
    floors,
    doors,
    mouldings: {
      courses: [{ at: 4.66, height: 0.12, out: 0.03, colour: RUST }],
      pilasters: { at: [7.45, 17.1, 26.4, 51.3, 61.4, 71.4, 80.4], width: 0.1, out: 0.03, colour: RUST },
    },
    parts: [
      { type: 'block', outline: [front(GATE_E, 0), front(GATE_W, 0), front(GATE_W, 0.25), front(GATE_E, 0.25)], y: 4.3, height: PODIUM - 4.3, colour: BRIDGE },
      { type: 'wallRibs', walls: [front((GATE_E + GATE_W) / 2, 0.1)], width: 0.08, depth: 0.55, spacing: 0.45, to: PODIUM - 0.2 - 4.3, colour: FIN },
      { type: 'wallBands', walls: [[35.8, -28.3], [45.47, 1.12]], bands: [[4.66, 4.78]], depth: 0.03, colour: RUST },
      { type: 'wallRibs', walls: [[35.8, -28.3], [45.47, 1.12]], width: 0.1, depth: 0.03, spacing: 9.0, margin: 3.0, colour: RUST },
      { type: 'wallCladding', walls: [[38.85, -18.39]], from: 0, depth: 0.02 },
      ...balconies(EAST_TOWER, 170.5),
      ...balconies(WEST_TOWER, 139.0),
      { type: 'wallCladding', parts: [[26.09, 12.16], [-32.16, 6.49]], from: 0, depth: 0.12, colour: CROWN },
    ],
  },
];

export default entries;
