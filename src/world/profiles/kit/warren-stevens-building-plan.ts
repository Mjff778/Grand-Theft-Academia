import type { LocalXZ } from '../../appearance/profile.ts';
import { packGrid } from './pack-grid.ts';

export type AB = readonly [a: number, b: number];
const GRID = packGrid(15.95, [-429.98676, 15.86011]);
export const { at: ab, wall } = GRID;
export const rect = (a0: number, b0: number, a1: number, b1: number): AB[] => [[a0, b0], [a1, b0], [a1, b1], [a0, b1]];

export const ROOF = { w: -43.1, e: 37.9, n: -37.2, s: 31.0, top: 20.8, foot: 17.15 } as const;
export const UPPER = { w: -40.9, e: 35.7, n: -35.0, s: 28.8, fold: 14.8 } as const;
export const BODY = { w: -46.85, n: -40.6, s: 35.0, top: 11.1, a0: -37.3, a1: 32.05 } as const;
export const EAST = 42.5;
export const LINK = { n: -20.5, s: 12, top: 14.4 } as const;
export const SOFFIT = 6.2, LOW = 2.9, LIFT = 1.235;
export const MIDDLE = -2.62, BAY = 4.29;

export const CORNER = {
  portal: [[BODY.w, -34.17], [BODY.w, -26.44]], north: [-43.65, -31.0], jamb: [-34.95, -34.85], west: -33.55, east: -15.2, door: [[-15.2, -37.4], [-11.7, -33.9], [-14.95, -31.05]],
  bay: [[-18.5, -34.6], [-20.9, -36.13], [-28.3, -36.13], [-29.85, -34.65]], south: [[-36.4, -28.8], [-41.5, -28.3], [-42.7, -27.65]],
} as const;
export const CAFE = { west: -11.3, east: 5.9, bay: [[2.45, -35.8], [0.4, -37.0], [-5.6, -37.0], [-7.7, -35.7]] } as const;
export const NOTCH = { a0: -5.36, a1: -0.25, b: -38.9, y0: 7.5, y1: 9.95 } as const;
export const UNDERCROFT = { west: 9.9, east: 28.2, band: -37.4, back: [[11.6, -33.3], [25.1, -33.3]], ways: { e: [[31.6, -34.0], [28.6, -31.0]], w: [[9.4, -31.1], [6.5, -34.0]] } } as const;
export const LONG = { a0: -33.2, a1: -14.3, b: 31.4 } as const;
export const LOADING = { west: -10.45, east: 5.6, wall: [-4.9, 29.4], back: 25.4, a1: 0.15, box: [[0.15, 31.6], [2.2, 31.6]] } as const;
export const SOUTH = { a0: 10.6, a1: 27.9, band: 31.5, back: 27.2, doors: [[10.6, 29.4], [13.7, 25.9]], turn: [16.1, 27.2] } as const;
export const LOUVRES = { y: 3.7, deep: 1.0, at: [[-22.45, -10.78], [-6.99, 1.04], [4.78, 28.25]] } as const;
export const PORCHES = { deep: 2.0, head: LOW, at: [[-6.99, 1.04], [4.78, 16.95]] } as const;
export const ROUND = { at: [-50.6, -23.6], r: 2.2, top: 0.45 } as const;
export const FLOOR = 0.56, STEPS = 4, TREAD = 0.36;
export const BOXES = { n: -37.4, s: 31.8, top: 3.9, head: 2.4, pier: 0.5 } as const;

export const cant = (b: number, end: 'e' | 'w'): number => {
  const n = b < 0, k = n ? (b - BODY.n) / (UPPER.n - BODY.n) : (BODY.s - b) / (BODY.s - UPPER.s);
  return end === 'e' ? BODY.a1 + k * (ROOF.e - BODY.a1) : BODY.a0 + k * (ROOF.w - BODY.a0);
};

export const landing = (i: number): AB[] => {
  const d = i * TREAD, w = -49.0 - d;
  return [[BODY.w, 3.3], [w, 3.3], [w, 7.3 + d * 0.41], [BODY.w, 9.5 + d * 1.35]];
};

const trodden = (i: number): AB[] => { const [p, q, r, s] = landing(i) as [AB, AB, AB, AB], d = 0.12; return [[p[0] - d, p[1] + d], [q[0] + d, q[1] + d], [r[0] + d, r[1]], [s[0] - d, s[1] - 1.35 * d]]; };

export interface Piece { outline: readonly AB[]; top: number }
export const PIECES: readonly Piece[] = [
  { outline: rect(UPPER.w, UPPER.n, UPPER.e, UPPER.s), top: ROOF.top },
  { outline: rect(UPPER.e, LINK.n, EAST, LINK.s), top: LINK.top },
  { outline: [[BODY.w + LOUVRES.deep, UPPER.n], [UPPER.w, UPPER.n], [UPPER.w, UPPER.s], [BODY.w + LOUVRES.deep, UPPER.s], ...[...PORCHES.at].reverse().flatMap(([b0, b1]): AB[] => [[BODY.w + LOUVRES.deep, b1], [BODY.w + PORCHES.deep, b1], [BODY.w + PORCHES.deep, b0], [BODY.w + LOUVRES.deep, b0]])], top: BODY.top },
  ...([[UPPER.n, LOUVRES.at[0][0]], [LOUVRES.at[0][1], LOUVRES.at[1][0]], [LOUVRES.at[1][1], LOUVRES.at[2][0]], [LOUVRES.at[2][1], UPPER.s]] as const).map(([b0, b1]): Piece => ({ outline: rect(BODY.w, b0, BODY.w + LOUVRES.deep, b1), top: BODY.top })),
  { outline: rect(BODY.w, LOUVRES.at[0][0], BODY.w + LOUVRES.deep, LOUVRES.at[0][1]), top: LOUVRES.y },
  { outline: rect(BODY.w, PORCHES.at[1][1], BODY.w + LOUVRES.deep, LOUVRES.at[2][1]), top: LOUVRES.y },
  { outline: rect(UPPER.e, UPPER.n, EAST, LINK.n), top: BODY.top }, { outline: rect(UPPER.e, LINK.s, EAST, UPPER.s), top: BODY.top },
  { outline: [[ROOF.w, UPPER.n + 0.5], [ROOF.w, UPPER.n], [BODY.a0, BODY.n], [NOTCH.a0, BODY.n], [NOTCH.a0, NOTCH.b], [NOTCH.a1, NOTCH.b], [NOTCH.a1, BODY.n], [BODY.a1, BODY.n], [ROOF.e, UPPER.n], [ROOF.e, UPPER.n + 0.5]], top: BODY.top },
  { outline: [[ROOF.w, UPPER.s - 0.5], [ROOF.e, UPPER.s - 0.5], [ROOF.e, UPPER.s], [BODY.a1, BODY.s], [BODY.a0, BODY.s], [ROOF.w, UPPER.s]], top: BODY.top },
  { outline: rect(EAST - BOXES.pier, BOXES.n, EAST, UPPER.n), top: BOXES.top }, { outline: rect(EAST - BOXES.pier, UPPER.s, EAST, BOXES.s), top: BOXES.top },
  { outline: [[cant(BOXES.n, 'e'), BOXES.n], [EAST - BOXES.pier, BOXES.n], [EAST - BOXES.pier, UPPER.n], [ROOF.e, UPPER.n]], top: BOXES.top },
  { outline: [[ROOF.e, UPPER.s], [EAST - BOXES.pier, UPPER.s], [EAST - BOXES.pier, BOXES.s], [cant(BOXES.s, 'e'), BOXES.s]], top: BOXES.top },
  { outline: Array.from({ length: 8 }, (_, i): AB => [ROUND.at[0] + (ROUND.r - 0.15) * Math.cos((Math.PI * i) / 4), ROUND.at[1] + (ROUND.r - 0.15) * Math.sin((Math.PI * i) / 4)]), top: 0.4 },
  ...PORCHES.at.map(([b0, b1]): Piece => ({ outline: rect(BODY.w, b0, BODY.w + PORCHES.deep, b1), top: 0.5 })),
  { outline: trodden(0), top: 0.5 },
  ...Array.from({ length: STEPS - 1 }, (_, i): Piece => { const p = trodden(i), q = trodden(i + 1); return { outline: [p[1]!, q[1]!, q[2]!, q[3]!, p[3]!, p[2]!], top: [0.3, 0.2, 0.1][i]! }; }),
];

const corner = CORNER, n = BODY.n - 0.4, s = BODY.s + 0.4, w = BODY.w - 0.35;
const passage: AB[] = [[w, corner.portal[0][1]], corner.portal[0], corner.north, corner.jamb, [corner.west, BODY.n], [corner.west, n], [corner.east, n], ...corner.door, ...corner.bay, ...corner.south, corner.portal[1], [w, corner.portal[1][1]]];
const cafe: AB[] = [[CAFE.west, BODY.n], [CAFE.west, n], [CAFE.east, n], [CAFE.east, BODY.n], ...CAFE.bay];
const { ways, back } = UNDERCROFT;
const under: AB[] = [[UNDERCROFT.west, UNDERCROFT.band], [UNDERCROFT.east, UNDERCROFT.band], ...ways.e, back[1], back[0], ...ways.w];
const loading: AB[] = [[LOADING.west, s], [LOADING.west, BODY.s], LOADING.wall, [LOADING.wall[0], LOADING.back], [LOADING.a1, LOADING.back], ...LOADING.box, [LOADING.east, BODY.s], [LOADING.east, s]];
const south: AB[] = [[SOUTH.a0, SOUTH.band], [SOUTH.a1, SOUTH.band], [SOUTH.a1, SOUTH.back], SOUTH.turn, SOUTH.doors[1], SOUTH.doors[0]];
const IN = 0.22, nIn = BODY.n + IN, sIn = BODY.s - IN, wIn = BODY.w + IN;
export const HOLLOWS = {
  high: [
    [[wIn, corner.portal[0][1]], corner.north, corner.jamb, [corner.west - 0.05, nIn], [corner.east, nIn], ...corner.door, ...corner.bay, ...corner.south, [wIn, corner.portal[1][1] - 0.06]], [[CAFE.west + 0.16, nIn], [CAFE.east - 0.16, nIn], ...CAFE.bay], rect(UNDERCROFT.west, nIn, UNDERCROFT.east, UNDERCROFT.band),
    rect(LONG.a0, LONG.b, LONG.a1, sIn), [[LOADING.west + IN, sIn], ...loading.slice(2, -2), [LOADING.east - IN, sIn]], rect(SOUTH.a0, SOUTH.band, SOUTH.a1, sIn),
  ] satisfies AB[][],
  low: [under, south],
};
export const LIFTED: readonly { at: AB; clear: number; outline?: readonly AB[] }[] = [
  { at: [-25, -39], clear: SOFFIT, outline: passage }, { at: [-38, -31], clear: SOFFIT, outline: passage }, { at: [-43, -29.5], clear: SOFFIT, outline: passage }, { at: [-46.4, -30], clear: SOFFIT, outline: passage },
  { at: [-9, -39.5], clear: SOFFIT, outline: cafe },
  { at: [20, -39], clear: SOFFIT, outline: rect(UNDERCROFT.west, n, UNDERCROFT.east, UNDERCROFT.band) }, { at: [20, -36], clear: LOW, outline: under }, { at: [20, -34], clear: LOW, outline: under },
  { at: [-20, 33], clear: SOFFIT, outline: rect(LONG.a0, LONG.b, LONG.a1, s) },
  { at: [-2, 33], clear: SOFFIT, outline: loading }, { at: [-2, 27], clear: SOFFIT, outline: loading },
  { at: [20, 34], clear: SOFFIT, outline: rect(SOUTH.a0, SOUTH.band, SOUTH.a1, s) }, { at: [20, 30], clear: LOW, outline: south }, { at: [20, 28], clear: LOW, outline: south },
  { at: [41, -36], clear: BOXES.head }, { at: [41, 30], clear: BOXES.head },
];
export const cornerOf = ([a, b]: AB): LocalXZ => GRID.corner(a, b);
