import type { LocalXZ } from '../../appearance/profile.ts';
import { packGrid } from './pack-grid.ts';

export type AB = readonly [a: number, b: number];
const TURN = 15.8, CENTRE = [70.318, 364.065] as const, GRID = packGrid(TURN, CENTRE);
export const { at: ab, wall } = GRID;
export const rect = (a0: number, b0: number, a1: number, b1: number): AB[] => [[a0, b0], [a1, b0], [a1, b1], [a0, b1]];

export const SET = 0.3;
export const LEDGE = 4.5, HEAD = 5.05, STRING = 5.81, STONE = 14.25, ROOF = 18.2, TALL_ROOF = 22.4, PENT_ROOF = 22.6, RIM = 0.22;

export const G = {
  north: -15.3, west: -24.7, yard: -25.4, step: -3, south: 10.7, seam: 11.7, bay: -22.6,
  notch: [-4.85, -0.95, -7.2], street: -9.5, door: [18.6, 22.25, -7], end: -8.15, east: 27.7, front: 12.6, court: 8.15, inner: 11.85, back: -4.95,
} as const;
export const TOWER = { a0: 17.15, a1: 20.8, b0: 15.3, b1: 19.4 } as const, NECK = { a0: 17.5, a1: 20.45 } as const;
export const ROUND = { a: 23.4, b: -3.85, r: 4 } as const, SIDES = 6;
export const arc = (deg: number, r: number = ROUND.r): AB => [ROUND.a + r * Math.cos((deg * Math.PI) / 180), ROUND.b - r * Math.sin((deg * Math.PI) / 180)];
export const ARC: readonly AB[] = Array.from({ length: SIDES + 1 }, (_, i) => arc((90 * i) / SIDES));
export const TALL = { west: -20, east: -0.45 } as const, PENT = { a0: -0.6, b0: -8.85, a1: 5.8, b1: 2.2 } as const;
export const FREIGHT = { b0: 6.1, b1: 8.5, sill: 0.8 } as const;

export const ANNEX = { b0: -10.7, b1: -8, a0: -30.65, a1: G.west - 0.08, clear: 8.65, sill: 10.35, head: 12, top: 12.6 } as const;

export const DECK = 1, LANDING = { a0: 18.9, a1: 23, b0: 19.6, b1: 21.1 } as const;
export const RAMP = { a0: 26.3, a1: 27.7, b0: 14.5, turn: 0.6 } as const, STAIR = { run: 0.34, n: 5 } as const;

export interface Piece { outline: readonly AB[]; top: number }
const strips = (from: number, to: number, y0: number, y1: number, strip: (p: number, q: number) => AB[]): Piece[] => {
  const n = Math.round((y1 - y0) * 10) - 1, at = (y: number): number => from + ((to - from) * (y - y0)) / (y1 - y0);
  return Array.from({ length: n }, (_, i) => ({ outline: strip(at(y0 + (i + 1) * 0.1 + 0.02), i + 1 < n ? at(y0 + (i + 2) * 0.1 + 0.02) : to), top: y0 + (i + 1) * 0.1 }));
};
const S = SET, IN = 0.1;
export const PIECES: readonly Piece[] = [
  { outline: rect(PENT.a0, PENT.b0, PENT.a1, PENT.b1), top: PENT_ROOF },
  { outline: [[TALL.west, G.north + S], [G.notch[0] - S, G.north + S], [G.notch[0] - S, G.notch[2] + S], [TALL.east, G.notch[2] + S], [TALL.east, G.court - S], [G.back - S, G.court - S], [G.back - S, G.seam], [TALL.west, G.seam]], top: TALL_ROOF },
  { outline: rect(TOWER.a0, TOWER.b0, TOWER.a1, TOWER.b1), top: ROOF },
  { outline: [[G.notch[1] + S, G.street + S], [G.door[0] - S, G.street + S], [G.door[0] - S, G.door[2] + S], [G.door[1] + S, G.door[2] + S], [G.door[1] + S, G.end + S], ...[...ARC].reverse(), [G.east - S, G.front - S], [NECK.a1, G.front - S], [NECK.a1, TOWER.b0 + 0.2], [NECK.a0, TOWER.b0 + 0.2], [NECK.a0, G.front - S], [G.inner + S, G.front - S], [G.inner + S, G.court - S], [G.notch[1] + S, G.court - S]], top: ROOF },
  { outline: [[G.west + S, G.north + S], [TALL.west, G.north + S], [TALL.west + 0.2, G.north + 1], [TALL.west + 0.2, G.seam - 1], [TALL.west, G.seam], [G.bay, G.seam], [G.bay, G.south - S], [G.yard + S, G.south - S], [G.yard + S, G.step], [G.west + S, G.step]], top: ROOF },
  { outline: rect(ANNEX.a0, ANNEX.b0, ANNEX.a1, ANNEX.b1), top: ANNEX.top - 0.1 },
  { outline: [
    [G.west, G.north], [G.notch[0], G.north], [G.notch[0], G.notch[2]], [G.notch[1], G.notch[2]], [G.notch[1], G.street], [G.door[0], G.street], [G.door[0], G.door[2]], [G.door[1], G.door[2]], [G.door[1], G.end], [G.east, G.end],
    [G.east, G.front], [NECK.a1, G.front], [NECK.a0, G.front], [G.inner, G.front], [G.inner, G.court], [G.back, G.court], [G.back, G.seam], [G.bay, G.seam], [G.bay, G.south], [G.yard, G.south],
    [G.yard, FREIGHT.b1], [G.yard + S, FREIGHT.b1], [G.yard + S, FREIGHT.b0], [G.yard, FREIGHT.b0], [G.yard, G.step], [G.west, G.step],
  ], top: LEDGE },
  { outline: [[NECK.a1 - 0.2, G.front - 0.2], [LANDING.a1 - IN, G.front - 0.2], [LANDING.a1 - IN, LANDING.b0 + IN], [LANDING.a1, LANDING.b0 + IN], [LANDING.a1, LANDING.b1 - IN], [LANDING.a0 + 0.12, LANDING.b1 - IN], [LANDING.a0 + 0.12, TOWER.b1 - 0.2], [TOWER.a1 - 0.2, TOWER.b1 - 0.2], [TOWER.a1 - 0.2, TOWER.b0 - 0.2], [NECK.a1 - 0.2, TOWER.b0 - 0.2]], top: DECK - 0.1 },
  ...Array.from({ length: STAIR.n - 1 }, (_, i) => ({ outline: rect(LANDING.a0 - (i + 1) * STAIR.run + 0.12, TOWER.b1 + 0.06, LANDING.a0 - i * STAIR.run + 0.12, LANDING.b1 - 0.09), top: Math.floor(((DECK * (STAIR.n - 1 - i)) / STAIR.n - 0.03) * 10) / 10 })),
  ...strips(RAMP.b0, LANDING.b0, 0, RAMP.turn, (p, q) => rect(RAMP.a0 + IN, p, RAMP.a1 - IN, q)),
  { outline: [[RAMP.a0, LANDING.b0 + IN], [RAMP.a0 + IN, LANDING.b0 + IN], [RAMP.a0 + IN, LANDING.b0], [RAMP.a1 - IN, LANDING.b0], [RAMP.a1 - IN, LANDING.b1 - IN], [RAMP.a0, LANDING.b1 - IN]], top: RAMP.turn - 0.1 },
  ...strips(RAMP.a0, LANDING.a1, RAMP.turn, DECK, (p, q) => rect(q, LANDING.b0 + IN, p, LANDING.b1 - IN)),
];
export const corner = ([a, b]: AB): LocalXZ => GRID.corner(a, b);

export const LINK = { pratt: { a: -14.8, b: G.north + S - 0.05 }, fleming: { a: -16.6, b: -30.2 }, width: 3.35, clear: 8.3, sill: 10.1, head: 12.35, top: 13.3 } as const;
const LINK_CENTRE = [50.501, 345.951] as const, T = (TURN * Math.PI) / 180, OFF = [LINK_CENTRE[0] - CENTRE[0], LINK_CENTRE[1] - CENTRE[1]] as const;
const LO = { a: OFF[0] * Math.cos(T) - OFF[1] * Math.sin(T), b: OFF[0] * Math.sin(T) + OFF[1] * Math.cos(T) } as const;
const LINK_GRID = packGrid(TURN, LINK_CENTRE);
export const LINK_LENGTH = LINK.pratt.b - LINK.fleming.b;
const linkAB = (u: number, v: number): AB => [LINK.fleming.a + ((LINK.pratt.a - LINK.fleming.a) * v) / LINK_LENGTH + u - LO.a, LINK.fleming.b + v - LO.b];
export const linkAt = (u: number, v: number): LocalXZ => LINK_GRID.at(...linkAB(u, v));
const NW = linkAB(0, 0), NE = linkAB(LINK.width, 0), SE = linkAB(LINK.width, LINK_LENGTH), SW = linkAB(0, LINK_LENGTH), MID = linkAB(LINK.width / 2, LINK_LENGTH / 2);
export const LINK_OUTLINE: readonly LocalXZ[] = [NW, NE, SE, SW].map((p) => LINK_GRID.corner(...p));
export const LINK_WEST = LINK_GRID.wall(NW, SW, MID), LINK_EAST = LINK_GRID.wall(SE, NE, MID);
