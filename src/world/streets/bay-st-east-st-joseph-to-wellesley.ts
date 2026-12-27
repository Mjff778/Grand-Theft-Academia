import type { RoofPart } from '../appearance/profile.ts';
import type { StreetEntry, WindowAt } from '../appearance/street-profile.ts';
import { BRITT_COLOURS, brittFloors, brittParts, brittShops, TOWER_FLOOR as BRITT_FLOOR } from '../profiles/kit/the-britt.ts';
import { packPoint } from '../profiles/kit/the-britt-plan.ts';

const CONCRETE = '#a29e94';
const CONCRETE_JOINT = '#7d7a72';
const GRANITE = '#aaa8a1';
const FRAME = '#4a3f3d';
const MULLION = '#2b2c30';
const SLOPE_GLASS = '#a3b4bc';
const BLUE = '#2a3fae';
const SOFFIT = 7.0;
const BAND = 6.8, BASE_TOP = 9.5;

type Ring = readonly (readonly [x: number, z: number])[];
type P3 = readonly [x: number, y: number, z: number];
const mix = (a: P3, b: P3, t: number): P3 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
const raise = (ring: Ring, y: number): P3[] => ring.map(([x, z]) => [x, y, z]);
function leanIn(foot: Ring, by: readonly number[]): [number, number][] {
  const next = (i: number) => foot[(i + 1) % foot.length]!;
  const inward = Math.sign(foot.reduce((sum, [x, z], i) => sum + x * next(i)[1] - next(i)[0] * z, 0));
  const lines = foot.map(([x, z], i) => {
    const dx = next(i)[0] - x, dz = next(i)[1] - z, k = (by[i]! * inward) / Math.hypot(dx, dz);
    return { x: x - dz * k, z: z + dx * k, dx, dz };
  });
  return lines.map((b, i) => {
    const a = lines.at(i - 1)!;
    const t = ((b.x - a.x) * b.dz - (b.z - a.z) * b.dx) / (a.dx * b.dz - a.dz * b.dx);
    return [a.x + a.dx * t, a.z + a.dz * t];
  });
}
interface Slope { in: number; cols?: number; rows?: number }
const RAIL = { height: 0.26, out: 0.1 };
function glasshouse(shopfront: Ring, y0: number, y1: number, sides: readonly Slope[]): RoofPart {
  const bar = 0.1;
  const foot = leanIn(shopfront, sides.map((s) => (s.in > 0 ? -RAIL.out : 0)));
  const top = leanIn(shopfront, sides.map((s) => s.in));
  const bands = sides.flatMap((s, i) => {
    const { cols, rows } = s, lean = s.in + RAIL.out;
    if (!cols || !rows) return [];
    const [a, b] = [foot[i]!, foot[(i + 1) % foot.length]!];
    const length = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const [nx, nz] = [-(b[1] - a[1]) / length, (b[0] - a[0]) / length];
    const side = Math.sign((top[i]![0] - a[0]) * nx + (top[i]![1] - a[1]) * nz) * lean;
    const gap = bar / 2 / Math.hypot(lean, y1 - y0);
    return Array.from({ length: cols * rows }, (_, n) => {
      const t = (Math.floor(n / rows) + 0.5) / cols, r = n % rows;
      const low: P3 = [a[0] + (b[0] - a[0]) * t, y0, a[1] + (b[1] - a[1]) * t];
      const high: P3 = [low[0] + nx * side, y1, low[2] + nz * side];
      return { from: mix(low, high, r / rows + gap), to: mix(low, high, (r + 1) / rows - gap), width: length / cols - bar };
    });
  });
  return { type: 'crystal', colour: FRAME, glass: SLOPE_GLASS, corners: [...raise(foot, y0 - RAIL.height), ...raise(foot, y0), ...raise(top, y1)], bands };
}
const column = (x: number, z: number, height: number, radius = 0.45): RoofPart => ({
  type: 'colonnade', from: [x, z], to: [x + 0.2, z], count: 1, radius, height, y: 0, beam: 0.02, colour: '#aaa69c',
});
const board = (outline: [number, number][], y: number, height: number, colour: string): RoofPart => ({ type: 'block', outline, y, height, colour });

const PIZZERIA: Ring = [[-10.12, -8.07], [-9.32, -9.27], [6.18, -11.87], [4.78, -5.27], [-6.02, -2.07], [-8.52, -2.97]];
const PIZZERIA_LEAN = [2.9, 2.4, 0, 0, 0, 2.0];
const CANOPY: Ring = [[5.68, -16.01], [4.69, -16.69], [4.33, -19.14], [7.97, -24.4], [10.4, -24.91], [11.38, -24.23]];

const base: RoofPart[] = [
  board([[-6.24, -2.07], [0.71, 17.86], [1.01, 17.75], [-5.93, -2.17]], BAND, BASE_TOP - BAND, CONCRETE),
  glasshouse(PIZZERIA, 3.0, BAND, PIZZERIA_LEAN.map((lean, i) => ({ in: lean, ...(i === 1 ? { cols: 11, rows: 4 } : i === 5 ? { cols: 4, rows: 3 } : {}) }))),
  board(leanIn(PIZZERIA, PIZZERIA_LEAN), BAND, BASE_TOP - BAND, CONCRETE),
  glasshouse(
    [[1.17, 17.67], [5.13, 29.03], [6.61, 29.91], [8.0, 29.48], [3.6, 16.82]], 3.7, SOFFIT - 0.1,
    [{ in: 2.5, cols: 8, rows: 3 }, { in: 1.05, cols: 1, rows: 2 }, { in: 0 }, { in: 0 }, { in: 0 }],
  ),
  glasshouse(
    [[14.58, -28.47], [24.34, -31.43], [25.12, -28.87], [14.98, -23.17], [11.98, -23.87]], 2.7, SOFFIT - 0.15,
    [{ in: 2.6, cols: 7, rows: 3 }, { in: 0.5, cols: 2, rows: 3 }, { in: 0 }, { in: 0 }, { in: 2.2, cols: 3, rows: 3 }],
  ),
  column(2.63, 19.73, SOFFIT), column(5.35, 32.36, SOFFIT), column(13.8, 29.88, SOFFIT), column(21.54, 27.5, SOFFIT),
  column(34.68, -32.87, SOFFIT), column(22.97, -29.76, SOFFIT), column(17.23, -28.02, SOFFIT),
  board([...CANOPY] as [number, number][], 5.9, 0.35, '#aaa69b'),
  { type: 'crystal', colour: '#aaa69b', corners: [...raise(CANOPY, 6.25), ...raise(leanIn(CANOPY, [0.8, 0.8, 0.8, 0.8, 0.8, 0]), 8.4)] },
  column(5.1, -19.21, 5.9, 0.4), column(8.18, -23.65, 5.9, 0.4),
  ...([[[6.49, -17.28], [7.63, -18.92], [7.7, -18.87], [6.56, -17.23]], [[7.85, -19.25], [9.11, -21.06], [9.18, -21.01], [7.93, -19.2]],
    [[9.33, -21.39], [10.47, -23.03], [10.55, -22.98], [9.41, -21.34]]] as [number, number][][]).map((o) => board(o, 3.9, 1.5, '#3d4850')),
  ...([[[11.42, 28.54], [12.48, 28.23], [12.46, 28.17], [11.4, 28.48]], [[13.06, 28.07], [14.11, 27.75], [14.09, 27.69], [13.04, 28]],
    [[17.76, 26.68], [18.72, 26.4], [18.7, 26.33], [17.74, 26.62]], [[19.48, 26.18], [20.44, 25.89], [20.42, 25.83], [19.46, 26.11]]] as [number, number][][])
    .map((o) => board(o, 3.2, 2.2, '#4c4a46')),
  board([[23.08, 24.6], [24.43, 22.15], [24.27, 22.06], [22.91, 24.51]], -0.4, 3.2, '#d9d8d2'),
  board([[24.72, 21.63], [25.21, 20.75], [25.04, 20.66], [24.56, 21.53]], -0.4, 2.6, '#d9d8d2'),
  board([[25.69, 19.87], [27.72, 16.2], [27.56, 16.11], [25.53, 19.78]], -0.4, 3.1, '#26272a'),
  board([[28.01, 15.67], [29.46, 13.05], [29.3, 12.96], [27.85, 15.58]], -0.4, 3.7, '#d9d8d2'),
  board([[24.46, 21.94], [25.82, 19.49], [25.72, 19.43], [24.37, 21.88]], 4.3, 1.5, '#9aa7a8'),
  board([[26.3, 18.61], [27.17, 17.03], [27.07, 16.98], [26.2, 18.56]], 4.3, 1.5, '#9aa7a8'),
  board([[27.65, 16.16], [28.81, 14.06], [28.72, 14.01], [27.56, 16.11]], 4.3, 1.5, '#9aa7a8'),
];

const PANES = 14, PANE = 20.97 / PANES;
const ribbon = Array.from({ length: PANES }, (_, i): WindowAt => ({ at: (i + 0.5) * PANE, width: PANE - 0.08, height: BAND - 4.0, sill: 0.03 }));

const TOWER_FLOOR = 2.8, FOOT_BAND = 2.1;
const STEPS: [number, number][] = [[-8.2, 24.69], [8.8, 8.69], [-4.2, -11.31]];
const tower: RoofPart[] = [
  { type: 'wallRibs', parts: STEPS, minLength: 1, width: 0.07, depth: 0.07, spacing: 1.45, from: FOOT_BAND, to: FOOT_BAND + 3 * TOWER_FLOOR, datum: 'base', colour: MULLION },
  {
    type: 'wallBands', parts: STEPS, minLength: 0.5, depth: 0.09, datum: 'base', colour: MULLION,
    bands: [[0, 0.14], ...[0, 1, 2].map((i): [number, number] => [FOOT_BAND + i * TOWER_FLOOR + 0.8, FOOT_BAND + i * TOWER_FLOOR + 0.86])],
  },
  { type: 'block', outline: [[-2.6, 31.99], [1.43, 30.81], [1.65, 30.03], [3.97, 25.83], [3.01, 25.3], [-2.91, 30.94]], y: 6.9, height: 2.3, colour: CONCRETE },
  { type: 'block', outline: [[-2.42, 31.89], [1.37, 30.78], [1.63, 29.96], [3.83, 25.98], [2.91, 25.47], [-2.72, 30.88]], y: 9.2, height: 1.8, colour: '#59656b' },
  { type: 'block', outline: [[-2.6, 31.99], [1.43, 30.81], [1.65, 30.03], [3.97, 25.83], [3.01, 25.3], [-2.91, 30.94]], y: 11.0, height: 2.4, colour: CONCRETE },
  { type: 'block', outline: [[-13.2, 16.69], [-8.2, 14.69], [-5.7, 20.69], [-10.7, 22.69]], height: 3, colour: '#c4c0b6' },
  { type: 'block', outline: [[-5.2, 20.69], [1.8, 22.69], [0.8, 26.69], [-6.2, 24.69]], height: 2.2, colour: '#b3afa6' },
  glasshouse(
    [[20.15, -33.39], [27.42, -35.23], [27.96, -33.1], [20.69, -31.26]], 2.6, 5.9,
    [{ in: 2.1, cols: 5, rows: 3 }, { in: 0 }, { in: 0 }, { in: 1.0, cols: 2, rows: 3 }],
  ),
  glasshouse([[27.49, -35.15], [32.24, -36.35], [32.76, -34.32], [28.01, -33.11]], 2.6, 5.3, [{ in: 1.8, cols: 4, rows: 2 }, { in: 0 }, { in: 0 }, { in: 0 }]),
  column(20.81, -32.63, 6.0), column(28.28, -35.5, 6.0, 0.4),
];

const entries: StreetEntry[] = [
  {
    osm: 'w33822423', archetype: 'shop-row', front: [23.74, -34.3], note: '1001 Bay Street, tower',
    wall: GRANITE, roof: '#8f8c84', trim: FRAME, glass: '#2d3640', material: 'concrete',
    bands: [
      { to: FOOT_BAND, material: 'panel', colour: '#a9a7a0', mortar: '#8a8882', window: 'none' },
      { material: 'concrete', colour: GRANITE, window: { width: 1.45, height: 2.25 }, floor: TOWER_FLOOR, spacing: 1.45, firstSill: 0.02 },
    ],
    roofShape: { shape: 'flat' },
    shop: { height: 2.35, frame: FRAME, riser: { height: 0.35, material: 'stone', colour: '#8a857c' } },
    shops: [
      { from: 0.1, to: 4.75, signHeight: 0.42, sign: { text: 'GRAB & GO CAFE', colour: '#7f8f94', textColour: '#f7f6f0', weight: 'bold' }, mullions: { count: 2, colour: FRAME }, door: { at: 2.4, height: 2.0 } },
      { from: 5.1, to: 7.6, signHeight: 0.42, sign: { text: 'NOODLE KING', colour: '#7f8f94', textColour: '#f7f6f0', weight: 'bold' }, fill: '#d08c2c', mullions: { count: 1, colour: FRAME } },
      { from: 7.65, to: 9.7, signHeight: 0.42, fascia: '#7f8f94', door: { at: 0.8, height: 2.0 } },
      { from: 9.75, to: 12.4, fill: BLUE, mullions: { count: 1, colour: FRAME } },
      { wall: [20.42, -32.33], from: 0.1, to: 2.1, fill: BLUE, frame: '#e8e8ea' },
    ],
    parts: tower,
  },
  {
    osm: 'w991600815', archetype: 'shop-row', front: [-2.5, 7.82], note: '1001 Bay Street, shops',
    wall: CONCRETE, roof: '#8b877e', trim: FRAME, glass: '#46525a', material: 'panel',
    bands: [{ material: 'panel', colour: CONCRETE, mortar: CONCRETE_JOINT, window: 'none' }],
    roofShape: { shape: 'flat' },
    floorsFrom: 4.0,
    floors: [{ height: BAND - 4.0, windows: ribbon, frame: FRAME, lintel: 'none' }],
    shop: { height: 3.95, frame: FRAME, riser: { height: 0.35, material: 'stone', colour: '#8a857c' } },
    shops: [
      { from: 0.05, to: 4.7, fill: '#c3ccc6', fascia: '#c9c9cc', mullions: { count: 2, colour: FRAME } },
      { from: 4.7, to: 6.5, fascia: '#c9c9cc', door: { at: 0.95, height: 2.5 } },
      { from: 6.5, to: 13.1, fill: '#c3ccc6', fascia: '#c9c9cc', mullions: { count: 4, colour: FRAME } },
      { from: 13.15, to: 18.7, sign: { text: 'SWIFT DRONE', colour: '#141414', textColour: '#e8352a', weight: 'bold' }, mullions: { count: 3, colour: FRAME }, door: { at: 4.7 } },
      { from: 18.75, to: 20.9, sign: { text: 'CLOUD ON BAY', colour: '#1b1430', textColour: '#a88cff', weight: 'bold' }, mullions: { count: 1, colour: FRAME }, door: { at: 1.1, width: 1.5 } },
      { from: 21.1, to: 27.0, height: 3.45, sign: { text: 'BLOOMS ON BAY', colour: '#121214', textColour: '#f2efe8' }, mullions: { count: 3, colour: FRAME } },
      { from: 27.05, to: 32.9, height: 3.45, sign: { text: 'SHAWARMA STOP', colour: '#b8292a', textColour: '#f7e6c8', weight: 'bold' }, mullions: { count: 3, colour: FRAME } },
      { wall: [5.87, 29.47], from: 0.05, to: 1.65, height: 3.45, signHeight: 1.1, fascia: '#ece6da', door: { at: 0.8, width: 1.1 } },
      { wall: [7.38, 29.68], from: 0.05, to: 1.5, height: 3.45, sign: { text: 'SHAWARMA', colour: '#b8292a', textColour: '#f7e6c8', weight: 'bold' }, mullions: { count: 1, colour: FRAME } },
      { wall: [9.3, 29.07], from: 1.75, to: 3.3, height: 3.45, fascia: '#b8292a', mullions: { count: 1, colour: FRAME } },
      { wall: [-7.27, -2.52], from: 0.1, to: 2.5, height: 2.75, signHeight: 0.75, sign: { text: 'PIZZA NOVELLA', colour: '#2f6e45', textColour: '#e0473a', font: 'serif', weight: 'bold' }, door: { at: 1.2, width: 1.7, height: 2.05 } },
      { wall: [-9.32, -5.52], from: 0.1, to: 5.2, height: 2.75, mullions: { count: 3, colour: FRAME } },
      { wall: [-9.72, -8.67], from: 0.05, to: 1.35, height: 2.75, fill: '#2f7a4a' },
      { wall: [-1.57, -10.57], from: 0.2, to: 15.4, height: 2.75, mullions: { count: 9, colour: FRAME } },
      { wall: [8.53, -20.12], from: 0.3, to: 7.5, height: 3.2, fascia: '#9c988e', signHeight: 0.4, mullions: { count: 5, colour: FRAME }, door: { at: 3.6, width: 2.2, height: 2.5 } },
      { wall: [31.68, -29.77], from: 0.3, to: 3.4, height: 3.3, signHeight: 0.8, sign: { text: 'EIGHT BALL BILLIARDS', colour: '#161616', textColour: '#f2efe8', weight: 'bold' }, frame: '#e8e8ea', door: { at: 1.5, width: 1.6, height: 2.2 } },
      { wall: [31.68, -29.77], from: 3.5, to: 5.6, height: 3.3, mullions: { count: 1, colour: FRAME } },
      { wall: [31.68, -29.77], from: 5.8, to: 9.4, height: 3.3, signHeight: 0.8, sign: { text: 'SAKURA SUSHI', colour: '#f2efe8', textColour: '#2a2a2a', font: 'serif', weight: 'bold' }, riser: { height: 0.9, colour: '#b9b6ae' }, door: { at: 1.5, height: 2.2 } },
      { wall: [31.68, -29.77], from: 9.45, to: 12.0, height: 3.3, signHeight: 0.8, sign: { text: 'EAT & TAKE', colour: '#e9e2cf', textColour: '#b0302a', font: 'serif', weight: 'bold' }, fill: '#d9b878', mullions: { count: 1, colour: FRAME } },
      { wall: [31.68, -29.77], from: 12.1, to: 14.2, height: 3.6, signHeight: 1.1, sign: { text: 'PUFF CAFE', colour: '#e8b4c4', textColour: '#8a3a3f', weight: 'bold' }, door: { at: 1.0, height: 2.2 } },
      { wall: [19.36, -29.92], from: 0.1, to: 10.1, height: 2.45, mullions: { count: 6, colour: FRAME }, riser: { height: 1.15, colour: '#dba9b6' } },
      { wall: [13.28, -26.17], from: 0.1, to: 5.1, height: 2.45, mullions: { count: 2, colour: FRAME } },
    ],
    parts: base,
  },
  {
    osm: 'w33822425', archetype: 'shop-row', front: packPoint(25, 0), note: '955 Bay Street, The Britt',
    wall: BRITT_COLOURS.stone, roof: '#7c766d', trim: BRITT_COLOURS.frame, glass: BRITT_COLOURS.glass, material: 'stone',
    bands: [
      { to: 24.05, material: 'panel', colour: BRITT_COLOURS.stone, mortar: BRITT_COLOURS.joint, window: 'none' },
      { material: 'glass', colour: BRITT_COLOURS.panel, window: { width: 1.34, height: 2.6 }, floor: BRITT_FLOOR, spacing: 1.45 },
    ],
    roofShape: { shape: 'flat' },
    floorsFrom: 0,
    floors: brittFloors,
    mouldings: { courses: [{ at: 4.45, height: 0.25, out: 0.1, colour: '#cbc3b5' }] },
    shop: { height: 4.2, frame: BRITT_COLOURS.frame, riser: { height: 0.6, colour: BRITT_COLOURS.frame } },
    shops: brittShops,
    parts: brittParts,
  },
];

export default entries;
