import type { LocalXZ } from '../../appearance/profile.ts';
import { packGrid } from './pack-grid.ts';
import type { Face } from './stonework.ts';

export type UV = readonly [u: number, v: number];
const GRID = packGrid(16.4, [-146.41912466381888, -217.44577473552076]);
export const { at: uv, wall } = GRID;
export const corner = ([u, v]: UV): LocalXZ => GRID.corner(u, v);
export const rect = (u0: number, v0: number, u1: number, v1: number): UV[] => [[u0, v0], [u1, v0], [u1, v1], [u0, v1]];

export type Way = 'n' | 'e' | 's' | 'w';
export interface Stretch { F: Face; s(p: number): number; len: number }
export function on(way: Way, line: number, p: number, q: number): Stretch {
  const lo = Math.min(p, q), hi = Math.max(p, q), mid = (lo + hi) / 2, flip = way === 'e' || way === 'n', [l, r] = flip ? [hi, lo] : [lo, hi];
  const F = way === 'e' || way === 'w' ? wall([line, l], [line, r], [line + (way === 'e' ? -1 : 1), mid]) : wall([l, line], [r, line], [mid, line + (way === 's' ? -1 : 1)]);
  return { F, s: (x) => ((flip ? hi - x : x - lo) * F.length) / (hi - lo), len: F.length };
}

export const TOP = { range: 8.9, brick: 8.5, hall: 13.2, gate: 8.8, east: 6.7, kitchen: 8.4, box: 10.5, round: 5, porch: 3.6, library: 3.4, garden: 3 } as const;

export interface Length { p: number; q: number; at: number; kind: 'brick' | 'bay' | 'gap'; low?: boolean }
const lengths = (start: number, rows: readonly (readonly [q: number, at: number, kind: Length['kind'], low?: boolean])[]): Length[] => { let p = start; return rows.map(([q, at, kind, low]) => { const l = { p, q, at, kind, ...(low ? { low } : {}) }; p = q; return l; }); };
export const EAST = lengths(20, [
  [17.4, 14.2, 'bay'], [14.9, 13.2, 'brick'], [12.5, 12.8, 'bay'], [11.8, 11.6, 'brick'], [9.9, 12, 'bay'], [7.7, 11.1, 'brick'], [5.4, 11.4, 'bay'], [3.3, 10.2, 'brick'], [2.7, 11.3, 'brick'],
  [-1.2, 11.7, 'bay'], [-1.9, 11.3, 'brick'], [-4.3, 13.2, 'brick'], [-6.4, 14.1, 'bay'], [-9.4, 13.2, 'brick'], [-11.6, 12.7, 'bay'], [-12.6, 11.2, 'brick'], [-14.5, 11.8, 'bay'], [-16.5, 10.6, 'brick'],
  [-19.6, 11.2, 'gap'], [-21.3, 10.3, 'bay'], [-23.6, 9.3, 'brick'], [-25.6, 10.6, 'bay'], [-26.2, 10.2, 'brick'], [-28.4, 11, 'bay'], [-29, 10.6, 'brick'], [-33.8, 12.6, 'bay'],
]);
export const NORTH = lengths(12.6, [
  [9.9, -33.8, 'bay'], [7.5, -33.3, 'brick'], [5.2, -32.8, 'bay'], [4.5, -32.2, 'brick'], [2.6, -31.8, 'bay'], [0, -31, 'brick'], [-2, -31.4, 'bay'], [-4.5, -29.9, 'brick'], [-6.8, -31.6, 'bay'], [-9.1, -31.1, 'brick'],
  [-11.5, -33.1, 'bay'], [-14, -32.7, 'brick'],
]);
export const WEST = lengths(-31.6, [
  [-29.2, -15.7, 'brick'], [-26.8, -15.1, 'bay'], [-24.2, -14, 'brick'], [-21.9, -13.6, 'bay'], [-19.7, -12.4, 'brick'], [-17.5, -12.8, 'bay'], [-14.9, -11.5, 'brick'], [-10.6, -12.9, 'bay'], [-10, -12.4, 'brick'], [-8.2, -14.4, 'brick'],
  [-5.6, -14.9, 'bay'], [-4.7, -13.7, 'brick'], [-2.9, -14.1, 'bay'], [0.3, -13.5, 'brick'], [3, -13.1, 'bay'], [5, -11.9, 'brick'], [7.4, -11.2, 'brick'], [9.3, -11.6, 'bay'], [11.9, -10.3, 'brick'], [15.8, -11.7, 'bay'],
  [18.6, -11.7, 'bay', true], [19.2, -11, 'brick', true], [23.2, -11.9, 'bay', true], [25.4, -11.3, 'brick', true], [29.4, -12, 'gap', true],
]);
const line = (ls: readonly Length[], across: boolean): UV[] => ls.flatMap(({ p, q, at }): UV[] => (across ? [[p, at], [q, at]] : [[at, p], [at, q]]));

export interface Flight { way: 'e' | 'w' | 'n'; front: number; back: number; slots: readonly number[]; slot: number; tops: readonly number[]; end: number }
export const FLIGHTS: readonly Flight[] = [
  { way: 'e', front: 21.5, back: 20.3, slots: [8.25, 7.45, 6.6, 5.8, 5], slot: 0.27, tops: [8.7, 8.2, 7.7, 7.2, 6.7], end: 2.85 },
  { way: 'e', front: 20.6, back: 19, slots: [-18.35, -19.15, -19.95, -20.75, -21.55], slot: 0.27, tops: [8.7, 8.2, 7.7, 7.2, 6.7], end: -23.7 },
  { way: 'w', front: -22, back: -20.8, slots: [8.4, 7.45, 6.5, 5.55], slot: 0.27, tops: [8.3, 7.8, 7.3, 6.7], end: 3.4 },
  { way: 'w', front: -23.5, back: -22.3, slots: [-19.4, -18.55, -17.7, -16.85], slot: 0.27, tops: [8.4, 7.9, 7.4, 6.8], end: -15 },
  { way: 'n', front: -41.3, back: -40.3, slots: [-2.9, -1.95, -1, -0.05, 0.9], slot: 0.27, tops: [8, 8.2, 8.4, 8.6, 8.8], end: 1.6 },
];
export const blades = (f: Flight): { p: number; q: number; top: number }[] => { const k = Math.sign(f.end - f.slots[0]!) * (f.slot / 2); return f.tops.map((top, i) => ({ p: f.slots[i]! + k, q: i + 1 < f.slots.length ? f.slots[i + 1]! - k : f.end, top })); };

export const GATE = { u0: 14.6, u1: 20.6, v0: 20, v1: 25.6, p0: 20.9, p1: 24.8, clear: 2.85, pier: 21.6 } as const;
export const PORT = { v0: 28, v1: 33.4, back: 16.2, clear: 2.83 } as const;
export const SE = { front: 21.6, box: 22.1, boxV: [33.4, 41.7], slots: [34.95, 35.58, 36.21, 36.84, 37.47, 38.1], boxTop: 3.75, notch: [17.6, 40.2], south: 43.4, low: 45.6, lowTop: 4.4 } as const;
export const HALL = { u0: -11.4, u1: 9, v0: 29.2, v1: 39.4, cu0: -11.2, cu1: 8.8, cv0: 29.9, cv1: 39.1 } as const;
export const ROOM = { u0: -4.4, u1: 9.2, glass: 26.9, columns: 26.2, trellis: 25.6, planter: 25.35, water: 24.2 } as const;
export const TERRACE = { u0: -9.6, neck: -7.1, u1: -4.4, v0: 16, mid: 19.9, v1: 25.2, top: 0.45, riser: 0.15, tread: 0.4 } as const;
export const ROUND = { u0: -23.5, u1: -14.7, v0: -40.7, v1: -32.2, at: [-18.8, -36.4], r: 2.55, deck: 4.5, rim: 0.4 } as const;
export const LANE = { u0: -21.8, u1: -20.3, v0: 18.1, v1: 29.3, wall: -19.5, box: [-19.4, 23.8, -15.3, 29.6] } as const;
export const GARDEN = { left: 47.9, middle: 47.5, right: 48.2, thick: 0.4, west: -20.4, gapA: [-11.6, -11.1], gapB: [8.5, 8.95], east: 22.3, eastV: 42.8 } as const;
export const POOL: readonly UV[] = [[-5.2, 10.9], [-0.9, 10.9], [-0.9, 11.4], [-0.3, 11.4], [-0.3, 12.5], [0.4, 12.5], [0.4, 13.9], [4.1, 13.9], [4.1, 14.5], [5.2, 14.5], [5.2, 15.2], [5.9, 15.2], [5.9, 15.9], [6.5, 15.9], [6.5, 20.6], [0.5, 20.6], [0.5, 19.9], [-1.2, 19.9], [-1.2, 13.2], [-5.2, 13.2]];
export const STRIP: readonly UV[] = rect(-3.4, ROOM.water, 8.6, ROOM.planter);

export interface Piece { outline: readonly UV[]; top: number }
const [f0, f1, f2, f3, f4] = FLIGHTS as [Flight, Flight, Flight, Flight, Flight];
const edgeOf = (f: Flight): number => f.slots[0]! - Math.sign(f.end - f.slots[0]!) * (f.slot / 2);
const bladePieces = (f: Flight): Piece[] => blades(f).map(({ p, q, top }) => ({ outline: f.way === 'n' ? rect(Math.min(p, q), Math.min(f.front, f.back), Math.max(p, q), Math.max(f.front, f.back)) : rect(Math.min(f.front, f.back), Math.min(p, q), Math.max(f.front, f.back), Math.max(p, q)), top }));
const eastNorth: UV[] = [
  [21.6, 20], [21.6, 15.9], [20.2, 15.9], [20.2, 14.8], [f0.front, 14.8], [f0.front, edgeOf(f0)], [f0.back, edgeOf(f0)], [f0.back, -1.7], [19.2, -1.7], [19.2, -2.6], [21.9, -2.6], [21.9, -6.9], [20.9, -6.9], [20.9, -10.7], [19.6, -10.7], [19.6, -12],
  [f1.front, -12], [f1.front, edgeOf(f1)], [f1.back, edgeOf(f1)], [f1.back, -29.1], [18.3, -29.1], [18.3, -30.6], [20.5, -30.6], [20.5, -36.7], [15.4, -36.7], [15.4, -41.8], [8.9, -41.8], [8.9, -40.3], [7.8, -40.3], [7.8, f4.front], [1.6, f4.front], [1.6, f4.back], [-10.3, f4.back], [-10.3, -41.2], [-14.7, -41.2], [-14.7, -31.6], [-14, -31.6],
  ...line(NORTH, true).reverse(), ...line(EAST, false).reverse(),
];
const west: UV[] = [
  [-14.7, -32.2], [-23.5, -32.2], [f3.front, edgeOf(f3)], [f3.back, edgeOf(f3)], [-22.3, -10.4], [-21.3, -10.4], [-21.3, -9.1], [-23.2, -9.1], [-23.2, -5], [-22.5, -5], [-22.5, -1.4], [-20.7, -1.4], [-20.7, 0.1], [f2.front, 0.1], [f2.front, 3.4], [f2.back, 3.4], [f2.back, edgeOf(f2)], [f2.front, edgeOf(f2)], [f2.front, 12], [-20.5, 12], [-20.5, 17.5], [LANE.wall, 17.5], [LANE.wall, 29.4],
  ...line(WEST, false).reverse(), [-14.7, -31.6],
];
const { u0, u1, v0, v1, neck, mid } = TERRACE, R = ROUND, G = GARDEN;
export const PIECES: readonly Piece[] = [
  { outline: rect(HALL.cu0, HALL.cv0, HALL.cu1, HALL.cv1), top: TOP.hall }, { outline: rect(...LANE.box), top: TOP.box },
  { outline: eastNorth, top: TOP.range }, { outline: west, top: TOP.range }, ...FLIGHTS.flatMap(bladePieces),
  { outline: rect(GATE.u0, GATE.v0, GATE.u1, GATE.v1), top: TOP.gate },
  { outline: rect(HALL.u0, HALL.v0, HALL.u1, HALL.v1), top: TOP.brick },
  { outline: rect(-7.8, HALL.v1 - 0.4, 5.5, 43), top: TOP.brick }, { outline: rect(-11, HALL.v1 - 0.4, -7.8, 46.2), top: TOP.brick }, { outline: rect(5.5, HALL.v1 - 0.4, 8.9, 44.5), top: TOP.brick }, { outline: rect(HALL.u1 - 0.4, HALL.v0, 11.5, 39.4), top: TOP.brick },
  { outline: rect(-21, 29.4, -10.9, 45.2), top: TOP.kitchen },
  { outline: rect(19.4, GATE.v1 - 0.3, GATE.pier, PORT.v0), top: 8.15 },
  { outline: [[9.3, 25.4], [SE.front, 25.4], [SE.front, SE.notch[1]], [SE.notch[0], SE.notch[1]], [SE.notch[0], SE.south], [8.7, SE.south], [8.7, 39], [9.3, 39]], top: TOP.east },
  { outline: rect(SE.notch[0], SE.notch[1], SE.front, SE.low), top: SE.lowTop }, { outline: rect(8.8, SE.south, SE.notch[0], SE.low), top: SE.lowTop },
  { outline: rect(SE.front - 0.5, SE.boxV[0], SE.box, SE.slots[0] - 0.14), top: SE.boxTop }, { outline: rect(SE.front - 0.5, SE.slots[5] + 0.14, SE.box, SE.boxV[1]), top: SE.boxTop },
  { outline: rect(9.3, 24.3, 14, 25.6), top: TOP.library },
  { outline: rect(-12, 16, u0, 29.4), top: TOP.porch }, { outline: rect(u0 - 0.2, ROOM.glass, ROOM.u1 + 0.3, 29.4), top: TOP.porch },
  { outline: rect(R.u0, R.v0, R.u1, R.v0 + R.rim), top: TOP.round }, { outline: rect(R.u0, R.v1 - R.rim, R.u1, R.v1), top: TOP.round }, { outline: rect(R.u0, R.v0, R.u0 + R.rim, R.v1), top: TOP.round }, { outline: rect(R.u1 - R.rim, R.v0, R.u1, R.v1), top: TOP.round }, { outline: rect(R.u0, R.v0, R.u1, R.v1), top: R.deck },
  { outline: rect(G.west, G.left - G.thick, G.gapA[0], G.left), top: TOP.garden }, { outline: rect(G.west, 45, G.west + G.thick, G.left), top: TOP.garden }, { outline: rect(G.gapA[1], G.middle - G.thick, G.gapB[0], G.middle), top: TOP.garden },
  { outline: rect(G.gapB[1], G.right - G.thick, G.east, G.right), top: TOP.garden }, { outline: rect(G.east - G.thick, G.eastV, G.east, 47.2), top: TOP.garden },
  { outline: [[u0, v0], [neck, v0], [neck, mid], [u1, mid], [u1, v1], [u0, v1]], top: 0.4 },
  { outline: rect(u1 - 0.1, mid + 0.1, u1 + 0.3, v1 - 0.9), top: 0.2 }, { outline: rect(u1 - 0.1, mid + 0.1, u1 + 0.7, v1 - 0.9), top: 0.1 },
  { outline: rect(u0 + 0.1, v0 - 0.3, neck - 0.1, v0 + 0.1), top: 0.2 }, { outline: rect(u0 + 0.1, v0 - 0.7, neck - 0.1, v0 + 0.1), top: 0.1 },
  { outline: rect(ROOM.u0 + 0.2, ROOM.planter, 9.2, ROOM.glass), top: 0.5 }, { outline: STRIP, top: 0.1 }, { outline: POOL, top: 0.1 },
];
export const LIFTED: readonly { at: UV; clear: number; outline: readonly UV[] }[] = [
  { at: [17.6, 22.8], clear: GATE.clear, outline: rect(GATE.u0 - 0.5, GATE.p0, GATE.u1 + 0.5, GATE.p1) },
  { at: [19, 30.7], clear: PORT.clear, outline: rect(PORT.back, PORT.v0, SE.front + 0.4, PORT.v1) },
];
