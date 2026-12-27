import type { FloorSpec, StreetEntry, WindowAt } from '../appearance/street-profile.ts';
import type { RoofPart } from '../appearance/profile.ts';

const STONE = '#c3bdb1';
const STONE_JOINT = '#aaa498';
const TOWER = '#cbc7be';
const COLUMN = '#d6d1c6';
const FRAME = '#383b3e';
const AWNING = '#585d61';
const RAIL = '#84918f';
const GREEN = '#1e3932';

const SHOP_1121 = 3.5;
const TERRACE = 11.4, TOWER_FLOOR = 2.9, TOWER_SILL = 0.15, TOWER_WINDOW = 2.6;
const upper = (at: number, width: number, panes: number): WindowAt => ({ at, width, height: 2.6, sill: 0.8, panes: [panes, 1] });
const floors1121: FloorSpec[] = [
  { height: SHOP_1121, windows: [] },
  { height: 7.0 - SHOP_1121, windows: [upper(1.3, 2.2, 2), upper(4.66, 3.5, 3), upper(10.26, 6.6, 6), upper(15.66, 3.1, 3), upper(19.26, 3.1, 3)], frame: FRAME, lintel: 'none' },
  { height: TERRACE - 7.0, windows: [] },
  ...[0, 1].map((): FloorSpec => ({ height: TOWER_FLOOR, sill: TOWER_SILL, windows: { count: 8, width: 2.7, height: TOWER_WINDOW, panes: [2, 1] }, frame: FRAME, lintel: 'none' })),
];

const columns = (from: [number, number], to: [number, number], count: number, height: number, radius: number): RoofPart => ({
  type: 'colonnade', from, to, count, radius, height, y: 0, beam: 0.3, colour: COLUMN,
});
const parts1121: RoofPart[] = [
  columns([-17.26, -6.4], [-17.1, -5.93], 1, 7.0, 0.42),
  columns([-15.9, -2.22], [-14.61, 1.57], 2, 7.0, 0.38),
  columns([-12.3, 8.39], [-9.99, 15.21], 3, 7.0, 0.38),
  columns([-13.64, -7.42], [10.58, -14.35], 8, 3.9, 0.32),
  { type: 'block', outline: [[-17.68, -6.26], [-10.23, 15.71], [-10.11, 15.67], [-17.57, -6.3]], y: TERRACE, height: 1.05, colour: RAIL },
  { type: 'block', outline: [[-17.39, -6.7], [11.84, -15.06], [11.87, -14.95], [-17.36, -6.58]], y: TERRACE, height: 1.05, colour: RAIL },
];

const PODIUM = '#a29b8e';
const PRECAST = '#a69c8b';
const BRONZE = '#3e3c39';
const LATTICE = '#5c5850';
const LEDGE = '#b5afa2';

const SHOP_1101 = 4.6;
const PIERS = [4.4, 15.55, 26.55, 37.75];
const ribbon = (at: number, width: number, panes: number): WindowAt => ({ at, width, height: 2.7, panes: [panes, 1] });

const entries: StreetEntry[] = [
  {
    osm: 'w991682201', archetype: 'shop-row', front: [-11.31, 4.78], note: '1121 Bay Street',
    wall: STONE, roof: '#4d5052', trim: FRAME, glass: '#3b4a52', material: 'stone',
    bands: [
      { to: 1.0, material: 'stone', colour: STONE, mortar: STONE_JOINT, window: 'none' },
      { to: 6.9, material: 'stone', colour: STONE, mortar: STONE_JOINT, window: { width: 2.3, height: 2.2 }, floor: 3.3, spacing: 3.2, firstSill: 0.3 },
      { to: TERRACE, material: 'stone', colour: STONE, mortar: STONE_JOINT, window: 'none' },
      { material: 'concrete', colour: TOWER, window: { width: 2.7, height: TOWER_WINDOW }, floor: TOWER_FLOOR, spacing: 2.94, firstSill: TOWER_SILL },
    ],
    bays: 8,
    floorsFrom: 0,
    floors: floors1121,
    mouldings: { plinth: { height: 0.3, colour: '#8f8a80' } },
    shop: { height: SHOP_1121, frame: FRAME, mullions: { count: 1, colour: FRAME }, riser: { height: 0.3, colour: FRAME } },
    shops: [
      { from: 0.2, to: 2.5, sign: { text: 'STARBUCKLES', colour: GREEN, textColour: '#f2f0ea', weight: 'bold' } },
      { from: 2.95, to: 6.4, fascia: '#2e3134', awning: AWNING, door: { at: 0.9 } },
      { from: 6.95, to: 13.6, sign: { text: '1121 BAY', colour: '#2a2c2e', textColour: '#dcdcd8' }, awning: AWNING, mullions: { count: 3, colour: FRAME }, door: { at: 3.3, width: 2.4, height: 2.7 } },
      { from: 14.15, to: 17.2, fascia: '#2e3134', awning: AWNING, door: { at: 2.2 } },
      { from: 17.75, to: 20.8, fascia: '#2e3134', awning: AWNING },
      { wall: [-2.61, -8.86], from: 0.3, to: 2.8, height: 3.4, door: { at: 1.2 } },
      { wall: [-2.61, -8.86], from: 3.1, to: 6.6, height: 3.4, sign: { text: 'CONDO CORNER', colour: '#2c3a8f', textColour: '#ffffff', weight: 'bold' }, door: { at: 1.6 } },
      { wall: [-2.61, -8.86], from: 6.9, to: 10.0, height: 3.4, sign: { text: 'BRICK BURGERS', colour: '#1c1c1c', textColour: '#f4f4f0', weight: 'bold' }, door: { at: 1.5 } },
      { wall: [-2.61, -8.86], from: 10.2, to: 13.4, height: 3.4, sign: { text: 'BRICK PIZZA', colour: '#1c1c1c', textColour: '#f4f4f0', weight: 'bold' }, door: { at: 1.0 } },
      { wall: [-2.61, -8.86], from: 13.6, to: 20.4, height: 3.4, mullions: { count: 2, colour: FRAME } },
      { wall: [-2.61, -8.86], from: 20.6, to: 26.3, height: 3.4, mullions: { count: 2, colour: FRAME } },
      { wall: [-2.61, -8.86], from: 26.5, to: 28.8, height: 3.4, sign: { text: 'STARBUCKLES', colour: GREEN, textColour: '#f2f0ea', weight: 'bold' }, door: { at: 1.1 } },
    ],
    parts: parts1121,
  },
  {
    osm: 'w55896933', archetype: 'shop-row', front: [-16.77, 5.05], note: '1101 Bay Street',
    wall: PODIUM, roof: '#56524c', trim: '#dad6ce', glass: '#3a4248', material: 'concrete',
    bands: [
      { to: 7.3, material: 'concrete', colour: PODIUM, window: 'none' },
      { to: 11.2, material: 'concrete', colour: PODIUM, window: { width: 2.0, height: 2.7 }, floor: 3.9, spacing: 2.1, firstSill: 0.9 },
      { to: 14.8, material: 'concrete', colour: PODIUM, window: 'none' },
      { material: 'concrete', colour: PRECAST, window: { width: 1.5, height: 1.45 }, floor: 2.75, spacing: 2.7, firstSill: 0.9 },
    ],
    roofShape: { shape: 'flat' },
    floors: [{
      height: 11.2 - SHOP_1101, sill: 8.2 - SHOP_1101,
      windows: [ribbon(2.15, 3.1, 2), ribbon(9.95, 9.6, 5), ribbon(21.05, 9.3, 5), ribbon(31.95, 9.1, 5)],
      frame: BRONZE, lintel: 'none',
    }],
    mouldings: {
      courses: [
        { at: SHOP_1101, height: 0.75, out: 0.12, colour: LATTICE },
        { at: 7.3, height: 0.9, out: 0.02, colour: BRONZE },
        { at: 12.4, height: 0.25, out: 0.12, colour: LEDGE },
        { at: 14.5, height: 0.3, out: 0.2, colour: LEDGE },
      ],
      pilasters: { at: PIERS, width: 1.5, out: 0.6, colour: PODIUM, from: 0, to: 12.4 },
      plinth: { height: 0.25, colour: '#4a4744' },
    },
    shop: { height: SHOP_1101, frame: '#2c2b29', mullions: { count: 1, colour: '#2c2b29' }, riser: { height: 0.4, material: 'stone', colour: '#77736c' } },
    shops: [
      { from: 5.3, to: 9.0, sign: { text: 'MIRROR PRINT', colour: '#7a2424', textColour: '#efe6da', weight: 'bold' }, door: { at: 1.2 } },
      { from: 9.1, to: 14.7, sign: { text: 'BRIGHT SMILE DENTAL', colour: '#1e1e1e', textColour: '#f2f2ee', weight: 'bold' }, door: { at: 4.6 } },
      { from: 16.4, to: 25.7, sign: { text: 'GREEN PIT SUSHI', colour: '#4a3628', textColour: '#f2efe8' }, mullions: { count: 3, colour: '#2c2b29' }, door: { at: 2.6 } },
      { from: 27.4, to: 36.5, sign: { text: '1101 BAY', colour: '#2f2d2a', textColour: '#e8e6e0', weight: 'bold' }, mullions: { count: 2, colour: '#2c2b29' }, door: { at: 3.0, width: 1.8 } },
      { wall: [2.83, 18.7], from: 7.0, to: 15.5, mullions: { count: 4, colour: '#2c2b29' }, door: { at: 4.0, width: 1.8 } },
      { wall: [2.83, 18.7], from: 16.5, to: 23.0, mullions: { count: 3, colour: '#2c2b29' } },
    ],
  },
];

export default entries;
