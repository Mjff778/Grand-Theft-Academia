import type { RoofPart } from '../appearance/profile.ts';
import type { StreetEntry, WindowAt } from '../appearance/street-profile.ts';

type P2 = readonly [number, number];
const r2 = (n: number): number => Math.round(n * 100) / 100;
const at = (u: number, v: number): [number, number] => [r2(u * 0.9578 + v * 0.2875), r2(v * 0.9578 - u * 0.2875)];
function on(a: P2, b: P2, s0: number, s1: number, y0: number, y1: number, out: number, colour: string): RoofPart {
  const length = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const [dx, dz] = [(b[0] - a[0]) / length, (b[1] - a[1]) / length];
  const p = (s: number, d: number): [number, number] => [r2(a[0] + dx * s - dz * d), r2(a[1] + dz * s + dx * d)];
  return { type: 'block', outline: [p(s0, -0.1), p(s1, -0.1), p(s1, out), p(s0, out)], y: y0, height: r2(y1 - y0), colour };
}

const GRANITE = '#8f7063', PALE = '#bcae9f', PIER = '#836557', FRAME = '#4b4542', STUCCO = '#c9c0ad';
const NORTH: [P2, P2] = [at(7.25, -14.4), at(-5.4, -14.4)];
const EAST: [P2, P2] = [at(7.25, 8.6), at(7.25, -14.4)];
const PORCH: [P2, P2] = [at(-4.4, 19.2), at(7.25, 8.6)];
const PORCH_LENGTH = 15.7;
const north = (s0: number, s1: number, y0: number, y1: number, out: number, colour: string) => on(...NORTH, s0, s1, y0, y1, out, colour);
const east = (s0: number, s1: number, y0: number, y1: number, out: number, colour: string) => on(...EAST, s0, s1, y0, y1, out, colour);
const porch = (s0: number, s1: number, y0: number, y1: number, out: number, colour: string) => on(...PORCH, s0, s1, y0, y1, out, colour);
function stem(s: number, lean: number, height: number, width: number): RoofPart {
  const p = (along: number, y: number, v: number): [number, number, number] => { const [x, z] = at(7.25 + v, 8.6 - along); return [x, y, z]; };
  return {
    type: 'crystal', colour: '#5c6450',
    corners: [0.02, 0.1].flatMap((v) => [p(s, 1.0, v), p(s + width, 1.0, v), p(s + lean, height, v), p(s + lean + width * 0.5, height, v)]),
  };
}
const wing: RoofPart[] = [
  north(0, 12.65, 7.0, 7.9, 0.12, PALE), north(0, 12.65, 8.8, 9.15, 0.16, PALE),
  ...[0.45, 3.0, 5.0, 8.85, 12.2].map((s) => north(s - 0.22, s + 0.22, 6.45, 6.89, 0.14, PALE)),
  ...[0.45, 3.0, 5.0, 6.95, 8.85, 10.8, 12.35].flatMap((s) => {
    const [a, b] = [Math.max(0, s - 0.3), Math.min(12.65, s + 0.3)];
    return s > 3.1 && s < 12.3 ? [north(a, b, 0.4, 3.6, 0.16, PIER), north(a, b, 4.6, 6.4, 0.1, PIER)] : [north(a, b, 0.4, 6.4, 0.16, PIER)];
  }),
  north(0, 3.3, -0.4, 0.9, 0.18, PALE),
  north(1.1, 2.4, 1.2, 3.4, 0.08, '#b5aa9d'), ...[0, 1, 2, 3, 4].map((i) => north(1.2, 2.3, 1.4 + i * 0.4, 1.52 + i * 0.4, 0.12, '#8c8378')),
  {
    type: 'crystal', colour: '#1f3d33',
    corners: [3.1, 12.5].flatMap((s) => ([[4.4, 0.05], [4.85, 0.05], [4.4, 1.0]] as const).map(([y, d]): [number, number, number] => {
      const [x, z] = at(7.25 - s, -14.4 - d);
      return [x, y, z];
    })),
  },
  east(0, 23, -0.4, 8.8, 0.06, STUCCO), east(0, 0.8, -0.4, 8.8, 0.1, GRANITE), east(22.2, 23, -0.4, 8.8, 0.1, GRANITE), east(0, 23, 8.8, 9.15, 0.14, PALE),
  ...([[2.2, 1.4, 5.8, 0.5], [3.6, -0.6, 4.2, 0.4], [6.0, 2.0, 7.4, 0.6], [7.4, 0.4, 5.2, 0.4], [9.6, 2.6, 7.8, 0.6], [11.0, -0.8, 4.6, 0.4],
    [13.4, 1.8, 6.6, 0.5], [15.0, 0.6, 4.4, 0.4], [17.2, 2.4, 7.2, 0.6], [19.0, 0.8, 5.0, 0.4]] as const).map(([s, lean, height, width]) => stem(s, lean, height, width)),
  porch(0, PORCH_LENGTH, 5.0, 7.9, 0.06, GRANITE), porch(0, PORCH_LENGTH, 7.9, 8.2, 0.12, PALE), porch(0, PORCH_LENGTH, 8.8, 9.15, 0.14, PALE),
  ...[0.55, 7.85, 15.1].flatMap((s) => [porch(s - 0.55, s + 0.55, 1.3, 5.9, 0.14, GRANITE), porch(s - 0.6, s + 0.6, -0.4, 1.3, 0.18, PALE), porch(s - 0.25, s + 0.25, 7.1, 7.6, 0.1, PALE)]),
];

const ROW = 4.525;
const CURTAIN = '#9ba6ad', WHITE = '#dcdedd', PANEL = '#cfd2d2';
const KIOSK: readonly P2[] = [[13.3, -29.2], [12.2, -31], [10.4, -32.7], [6.2, -34.1], [2.9, -33.5]];
const kiosk = KIOSK.slice(1).map((b, i): [P2, P2] => [KIOSK[i]!, b]);
const span = ([a, b]: readonly [P2, P2]): number => Math.hypot(b[0] - a[0], b[1] - a[1]);
const park: RoofPart[] = [
  ...[...kiosk, [[14.5, -25.1], [13.3, -29.2]] as [P2, P2]].map((w) => on(...w, 0, span(w), -0.4, ROW, 0.06, PANEL)),
  on(...kiosk[2]!, 2.2, 3.7, -0.1, 2.5, 0.12, '#4a5557'), on(...kiosk[2]!, 2.0, 3.9, 2.55, 2.95, 0.14, '#1f2422'), on(...kiosk[2]!, 0.5, 2.0, 0.2, 2.4, 0.1, '#56656a'),
  on(...kiosk[2]!, 2.6, 3.3, 3.3, 4.0, 0.12, '#2e8b4e'), on(...kiosk[0]!, 0.6, 1.3, 3.3, 4.0, 0.12, '#2e8b4e'),
  { type: 'wallBands', parts: [[-22, -3]], minLength: 0.5, depth: 0.14, datum: 'base', colour: CURTAIN, bands: [[0, 0.55], [ROW - 0.2, ROW + 0.5]] },
  { type: 'wallBands', parts: [[-22, -3]], minLength: 0.5, depth: 0.22, datum: 'base', colour: WHITE, bands: [[3 * ROW - 0.75, 3 * ROW + 0.05]] },
  { type: 'wallBands', parts: [[-21.5, -3]], minLength: 1, depth: 0.12, colour: WHITE, bands: [[20.6, 21.65]] },
  { type: 'wallBands', parts: [[-18.5, -2]], minLength: 1, depth: 0.12, colour: WHITE, bands: [[24.1, 25.15]] },
  { type: 'wallBands', parts: [[-15, 0.5]], minLength: 1, depth: 0.12, colour: WHITE, bands: [[27.4, 28.45]] },
  ...([[0.5, -31.2], [-8.5, -27.6], [-17.5, -24], [-24.6, -16.5], [-21.5, -4.5]] as const).map(([x, z]): RoofPart => ({
    type: 'colonnade', from: [x, z], to: [x + 0.2, z], count: 1, radius: 0.35, height: 4.5, y: 0, beam: 0.02, colour: '#a9adae',
  })),
];

const entries: StreetEntry[] = [
  {
    osm: 'w216567963', archetype: 'shop-row', front: at(0, -14.4), note: 'The Bay Club, shop wing on Wellesley',
    wall: GRANITE, roof: '#6c665f', trim: PALE, glass: '#2e3438', material: 'stone',
    bands: [{ material: 'stone', mortar: '#7b6055', window: 'none' }],
    roofShape: { shape: 'flat' },
    floors: [{ height: 3.0, sill: 0.55, frame: FRAME, lintel: 'none', windows: [4.0, 5.95, 7.9, 9.85, 11.6].map((s): WindowAt => ({ at: s, width: 1.35, height: 1.35, panes: [2, 1] })) }],
    shop: { height: 4.4, frame: FRAME, riser: { height: 0.3, material: 'stone', colour: PALE }, mullions: { count: 2, colour: FRAME } },
    shops: [
      { from: 3.3, to: 12.05, signHeight: 0.75, sign: { text: 'RETAIL SPACE FOR LEASE', colour: '#1f3d33', textColour: '#f2f2ee', weight: 'bold' }, mullions: { count: 9, colour: FRAME }, door: { at: 2.7, width: 1.1 } },
    ],
    parts: wing,
  },
  {
    osm: 'w1081236397', archetype: 'shop-row', front: [-10.65, -23.35], note: '11 Wellesley Street West, Wellesley on the Park',
    wall: WHITE, roof: '#a5a39c', trim: WHITE, glass: '#4a5b66', material: 'concrete',
    bands: [
      { to: 4 * ROW, material: 'concrete', colour: CURTAIN, window: { width: 1.42, height: 3.6 }, floor: ROW, spacing: 1.5 },
      { material: 'concrete', colour: WHITE, window: { width: 1.5, height: 1.85 }, floor: 3.02, spacing: 1.5 },
    ],
    roofShape: { shape: 'flat' },
    floorsFrom: 0,
    floors: [{ height: ROW, windows: [] }],
    shop: { height: 4.45, frame: '#33383b', riser: { height: 0.15 }, mullions: { count: 3, colour: '#33383b' } },
    shops: [
      { wall: [1.6, -28.7], from: 0.2, to: 6.2, fill: '#1f2123', signHeight: 1.0, sign: { text: '11 WELLESLEY', colour: '#5a5f62', textColour: '#e3e5e4' } },
      { from: 0.1, to: 9.7, mullions: { count: 7, colour: '#33383b' }, door: { at: 4.2, width: 2.2, height: 2.8 } },
      { from: 9.8, to: 20.0, signHeight: 1.1, sign: { text: 'SANDPIT VR', colour: '#14262f', textColour: '#dfe9ec', weight: 'bold' }, mullions: { count: 6, colour: '#22303a' }, door: { at: 8.4, width: 1.8, height: 2.5 } },
      { wall: [-18.5, 0.3], from: 0.3, to: 23.6, mullions: { count: 15, colour: '#33383b' } },
      { wall: [19.6, -1.5], from: 0.4, to: 8.4, fill: '#7f868a', mullions: { count: 15, colour: '#6a7074' } },
      { wall: [19.6, -1.5], from: 9.0, to: 15.0, fill: '#232527', signHeight: 0.8, sign: { text: 'P ENTRANCE', colour: '#191c1b', textColour: '#7ad07f', weight: 'bold' }, riser: { height: 0.05 } },
      { wall: [19.6, -1.5], from: 15.8, to: 21.4, fill: '#b4b7b8', riser: { height: 0.05 } },
      { wall: [19.6, -1.5], from: 22.0, to: 25.2 },
    ],
    parts: park,
  },
];

export default entries;
