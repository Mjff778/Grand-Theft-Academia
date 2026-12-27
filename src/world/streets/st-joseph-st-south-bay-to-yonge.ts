import type { RoofPart } from '../appearance/profile.ts';
import type { StreetEntry } from '../appearance/street-profile.ts';

const BRICK_15 = '#8e4a36';
const BUFF_15 = '#cdb88c';

type Outline = [number, number][];
const eastFace = (s0: number, s1: number, o0: number, o1: number, y: number, height: number, colour: string): RoofPart => {
  const b: [number, number] = [15.52, -29.82], along: [number, number] = [-0.957, 0.29], out: [number, number] = [-0.29, -0.957];
  const at = (s: number, o: number): [number, number] => [+(b[0] + along[0] * s + out[0] * o).toFixed(2), +(b[1] + along[1] * s + out[1] * o).toFixed(2)];
  const outline: Outline = [at(s0, o0), at(s1, o0), at(s1, o1), at(s0, o1)];
  return { type: 'block', outline, height, y, colour };
};

const w = (s: number, i: number): [number, number] => [+(-5.65 + 0.9693 * s + 0.2457 * i).toFixed(2), +(-16.88 - 0.2457 * s + 0.9693 * i).toFixed(2)];
const blindPanels: RoofPart[] = [{ from: 0.75, step: 1.17, width: 1.12, inset: 0 }, { from: 7.7, step: 0.92, width: 0.87, inset: 0.8 }].flatMap(({ from, step, width, inset }) =>
  [8.2, 10.5].flatMap((y) => Array.from({ length: 5 }, (_, k): RoofPart => {
    const s = from + k * step;
    return { type: 'block', outline: [w(s, inset - 0.05), w(s + width, inset - 0.05), w(s + width, inset + 0.02), w(s, inset + 0.02)], y, height: 1.9, colour: '#8b9199' };
  })));
const courtSide: RoofPart[] = [
  { type: 'block', outline: [[-5.71, 16.37], [-0.21, 8.01], [-0.32, 7.94], [-5.82, 16.29]], y: 5.2, height: 1.7, colour: '#59656b' },
  { type: 'block', outline: [[-5.16, 15.53], [-4.5, 14.53], [-4.61, 14.46], [-5.27, 15.46]], y: 1.6, height: 3.0, colour: '#4c4a46' },
  { type: 'block', outline: [[-4.28, 14.19], [-3.62, 13.19], [-3.73, 13.12], [-4.39, 14.12]], y: 1.6, height: 3.0, colour: '#4c4a46' },
  { type: 'block', outline: [[-2.57, 11.6], [-1.03, 9.27], [-1.14, 9.19], [-2.68, 11.53]], y: -0.4, height: 3.4, colour: '#d9d8d2' },
  { type: 'block', outline: [[2.84, 7.3], [9.84, 4.88], [9.79, 4.76], [2.8, 7.18]], y: 5.4, height: 1.7, colour: '#59656b' },
  { type: 'block', outline: [[10.66, 4.22], [12.76, 0.24], [12.65, 0.18], [10.54, 4.15]], y: 5.4, height: 1.7, colour: '#59656b' },
  { type: 'block', outline: [[-2.15, 10.82], [0.65, 11.62], [5.45, 8.62], [5.65, 6.22], [2.25, 7.42], [0.35, 7.02]], y: 3.1, height: 0.35, colour: '#e4e6e6' },
  { type: 'colonnade', from: [0.45, 11.02], to: [0.65, 11.02], count: 1, radius: 0.18, height: 3.1, y: 0, beam: 0.02, colour: '#e4e6e6' },
  { type: 'colonnade', from: [4.85, 8.32], to: [5.05, 8.32], count: 1, radius: 0.18, height: 3.1, y: 0, beam: 0.02, colour: '#e4e6e6' },
];

const entries: StreetEntry[] = [
  {
    osm: 'w991600816', archetype: 'low-rise', front: [7.63, -19.42], note: '1001 Bay Street, St. Joseph wing',
    wall: '#a29e94', roof: '#8b877e', trim: '#7d7a72', glass: '#59656b', material: 'panel',
    bands: [{ material: 'panel', colour: '#a29e94', mortar: '#7d7a72', window: 'none' }],
    roofShape: { shape: 'flat' },
    doors: [],
    parts: [...blindPanels, ...courtSide],
  },
  {
    osm: 'w150431693', archetype: 'slab', front: [-0.23, -11.47], note: '21 St. Joseph Street',
    wall: '#b08a66', roof: '#4a4846', trim: '#d8ccb2', glass: '#2e3438',
    bands: [
      { to: 4.2, material: 'stone', colour: '#d0c2a0', mortar: '#b8aa8a', window: { width: 1.6, height: 1.5 }, floor: 4.2, spacing: 2.8, firstSill: 1.1 },
      { material: 'brick', mortar: '#9a7a5a', window: { width: 1.7, height: 1.5 }, floor: 2.8, spacing: 2.8, firstSill: 0.9 },
    ],
    bays: 6,
    roofShape: { shape: 'flat' },
    doors: [{ at: 4.0, width: 1.4, height: 2.4, colour: '#4a5052', glazed: true, recess: 0.4 }],
    entrance: { canopy: '#6a7a72' },
    mouldings: { courses: [{ at: 4.2, height: 0.25, colour: '#d8ccb2' }], cornice: { colour: '#9aa0a0', height: 0.3, out: 0.1 } },
  },
  {
    osm: 'w150431692', archetype: 'slab', front: [-11.83, -6.59], note: '15 St. Joseph Street',
    wall: BRICK_15, roof: '#3e3c3a', trim: BUFF_15, glass: '#2c3236',
    bands: [
      { to: 16.4, material: 'brick', mortar: '#a88a74', window: { width: 1.0, height: 2.0 }, floor: 3.8, spacing: 2.0, firstSill: 1.0 },
      { material: 'glass', window: { width: 2.4, height: 2.6 }, floor: 3.4, spacing: 2.6 },
    ],
    roofShape: { shape: 'flat' },
    floors: [
      { height: 4.0, sill: 0.9, frame: '#8a2a22', windows: [{ at: 1.6, width: 1.0, height: 2.0 }, { at: 8.6, width: 1.0, height: 2.0 }] },
      { height: 3.8, sill: 0.8, frame: '#8a2a22', windows: [{ at: 1.6, width: 1.0, height: 2.2 }, { at: 3.6, width: 1.0, height: 2.2 }, { at: 6.6, width: 1.0, height: 2.2 }, { at: 8.6, width: 1.0, height: 2.2 }] },
      { height: 3.8, sill: 0.8, frame: '#8a2a22', windows: [{ at: 1.6, width: 1.0, height: 2.0 }, { at: 3.6, width: 1.0, height: 2.0 }, { at: 6.6, width: 1.0, height: 2.0 }, { at: 8.6, width: 1.0, height: 2.0 }] },
      { height: 3.6, sill: 1.0, frame: '#8a2a22', windows: [1.2, 2.4, 3.6, 5.1, 6.3, 7.5, 8.7].map((at) => ({ at, width: 0.6, height: 1.2, head: 'round' as const })) },
    ],
    doors: [{ at: 5.1, width: 1.8, height: 2.6, colour: '#3a2a22', panels: 3, recess: 0.4, transom: 0.4 }],
    entrance: { canopy: BRICK_15 },
    mouldings: {
      plinth: { height: 0.9, colour: '#b8a888' },
      courses: [{ at: 4.0, height: 0.3, colour: BUFF_15 }, { at: 7.8, height: 0.8, out: 0.05, colour: BUFF_15 }, { at: 11.6, height: 0.3, colour: '#3a3a36' }],
      cornice: { colour: '#3a3a36', height: 0.6, out: 0.35 },
    },
  },
  {
    osm: 'w103953729', archetype: 'slab', front: [-10.73, -22.92], note: '5 St. Joseph Street',
    wall: '#9a5a40', roof: '#3a3c3e', trim: '#d8cdb4', glass: '#30383e',
    bands: [
      { to: 1.4, material: 'rough-stone', colour: '#b8ae98', mortar: '#9a907c', window: 'none' },
      { to: 17.1, material: 'brick', mortar: '#b09682', window: 'none' },
      { material: 'glass', window: { width: 1.5, height: 2.6 }, floor: 3.0, spacing: 1.6 },
    ],
    roofShape: { shape: 'flat' },
    floors: [
      { height: 4.4, sill: 1.6, frame: '#3a3a36', windows: [{ at: 3.0, width: 1.0, height: 2.2, head: 'round' }, { at: 9.6, width: 1.0, height: 2.0 }, { at: 21.0, width: 1.0, height: 2.0 }] },
      { height: 3.8, sill: 0.9, frame: '#3a3a36', windows: [2.0, 3.8, 5.6, 9.4, 11.2, 13.0, 18.6, 20.4, 22.2, 26.0, 27.8].map((at) => ({ at, width: 0.95, height: 1.9, head: 'segment' as const })) },
      { height: 3.8, sill: 0.9, frame: '#3a3a36', windows: [2.0, 3.8, 5.6, 9.4, 11.2, 13.0, 16.0, 18.6, 20.4, 22.2, 26.0, 27.8].map((at) => ({ at, width: 0.95, height: 1.9, head: 'segment' as const })) },
      { height: 3.8, sill: 0.9, frame: '#3a3a36', windows: [2.0, 3.8, 5.6, 9.4, 11.2, 13.0, 18.6, 20.4, 22.2, 26.0, 27.8].map((at) => ({ at, width: 0.95, height: 1.8, head: 'round' as const })) },
    ],
    doors: [
      { at: 16.0, width: 2.6, height: 3.0, colour: '#2a2a2a', glazed: true, recess: 0.6, transom: 1.4, head: 'round' },
      { at: 6.6, width: 1.0, height: 2.4, colour: '#2a2a2a', glazed: true, recess: 0.3, head: 'round' },
      { at: 25.6, width: 1.0, height: 2.4, colour: '#2a2a2a', glazed: true, recess: 0.3, head: 'round' },
    ],
    mouldings: { courses: [{ at: 4.0, height: 0.5, colour: '#d8cdb4' }, { at: 1.4, height: 0.1, colour: '#9a907c' }], cornice: { colour: '#7a4a36', height: 0.4, out: 0.15 } },
    parts: [
      { type: 'block', outline: [[-1.84, -26.62], [-3.95, -25.99], [-4.35, -27.33], [-2.25, -27.96]], height: 0.12, y: 3.0, colour: '#6a6e70' },
      { type: 'block', outline: [[-9.5, -24.3], [-14.29, -22.86], [-14.75, -24.39], [-9.96, -25.84]], height: 0.15, y: 3.4, colour: '#6a6e70' },
      { type: 'block', outline: [[-20.03, -21.12], [-22.13, -20.48], [-22.54, -21.82], [-20.43, -22.46]], height: 0.12, y: 3.0, colour: '#6a6e70' },
      eastFace(0, 11.39, 0, 0.08, 0, 4.0, '#d8d4cc'),
      eastFace(0.5, 3.6, 0.08, 0.2, 0, 3.2, '#8d9094'),
      eastFace(3.9, 6.8, 0.08, 0.2, 0, 3.4, '#2c3236'),
      eastFace(7.6, 11.0, 0.08, 0.2, 0, 3.0, '#8d9094'),
      eastFace(-0.2, 11.6, 0, 0.6, 4.0, 6.2, '#a9adb2'),
      ...[5.0, 6.6, 8.2].map((y) => eastFace(0.8, 10.6, 0.6, 0.7, y, 0.9, '#22272b')),
      eastFace(-0.2, 11.6, -3, 1.0, 10.4, 0.2, '#c9ccce'),
    ],
  },
];

export default entries;
