import type { LocalXZ } from '../../appearance/profile.ts';
import { packGrid } from './pack-grid.ts';

export type AB = readonly [a: number, b: number];
const GRID = packGrid(17.4, [166.32, 330.83]);
export const { at: ab, wall } = GRID;
export const rect = (a0: number, b0: number, a1: number, b1: number): AB[] => [[a0, b0], [a1, b0], [a1, b1], [a0, b1]];

export const A = 12.78, B = 15.62;
export const RIM = 0.4, DECK = 17.7, PARAPET = 19.6;
export const WEST = { south: B - 5.2, stair: B - 22.7, last: B - 26.6 } as const;
export const BAY = { a: 3.2, b: B + 0.1 } as const, TOWER = { a: 2.9, pier: 15, b: 8.1, deck: 20.6, top: 21.6 } as const;

export const CHIMNEYS: readonly { a0: number; b0: number; a1: number; b1: number; top: number; flues: number }[] = [
  { a0: 5.5, b0: 14.45, a1: 6.85, b1: 15.3, top: 22.2, flues: 1 },
  { a0: 11.45, b0: -3.7, a1: 12.55, b1: -1.5, top: 21.9, flues: 2 },
  { a0: 11.45, b0: -7.4, a1: 12.55, b1: -6.3, top: 21.7, flues: 1 },
  { a0: -2.7, b0: -15.4, a1: -1.2, b1: -14.45, top: 21.6, flues: 2 },
];

export interface Flight { deep: number; run: number; landing: number; half: readonly number[] }
export const WEST_DOOR = { b: B - 2.72, w: 1.75 } as const, WEST_FLIGHT: Flight = { deep: 0.45, run: 0.36, landing: 0.54, half: [1.2, 1.3, 1.55] };
export const PORTAL = { a: 4.97, w: 1.7, out: 0.45 } as const, SOUTH_FLIGHT: Flight = { deep: 0.62, run: 0.3, landing: 1.06, half: [1.17, 1.17, 1.17, 1.17, 1.17, 1.17] };
export const levelTop = (f: Flight, i: number): number => (f.landing * (f.half.length - i)) / f.half.length;
export const levelEnd = (f: Flight, i: number): number => f.deep + i * f.run;

export interface Piece { outline: readonly AB[]; top: number }
const levels = (f: Flight, strip: (half: number, t0: number, t1: number) => AB[]): Piece[] =>
  f.half.map((half, i) => ({ outline: strip(half - 0.12, i === 0 ? -0.1 : levelEnd(f, i - 1) - 0.12, levelEnd(f, i) - 0.12), top: Math.floor((levelTop(f, i) - 0.03) * 10) / 10 }));

export const PIECES: readonly Piece[] = [
  ...CHIMNEYS.map(({ a0, b0, a1, b1, top }) => ({ outline: rect(a0, b0, a1, b1), top })),
  { outline: rect(-BAY.a, TOWER.pier, BAY.a, BAY.b), top: TOWER.top },
  { outline: rect(-TOWER.a, TOWER.b, 0.35 - TOWER.a, TOWER.pier + 0.2), top: TOWER.top },
  { outline: rect(TOWER.a - 0.35, TOWER.b, TOWER.a, TOWER.pier + 0.2), top: TOWER.top },
  { outline: rect(-TOWER.a + 0.2, TOWER.b, TOWER.a - 0.2, TOWER.b + 0.35), top: TOWER.top },
  { outline: rect(-TOWER.a + 0.2, TOWER.b + 0.2, TOWER.a - 0.2, TOWER.pier + 0.2), top: TOWER.deck },
  { outline: rect(-A, WEST.south, RIM - A, B), top: PARAPET },
  { outline: rect(-A, WEST.stair, RIM - A, WEST.south), top: PARAPET },
  { outline: rect(-A, WEST.last, RIM - A, WEST.stair), top: PARAPET },
  { outline: rect(-A, -B, RIM - A, WEST.last), top: PARAPET },
  { outline: rect(A - RIM, -B, A, B), top: PARAPET },
  { outline: rect(-A + 0.2, B - RIM, 0, B), top: PARAPET },
  { outline: rect(0, B - RIM, A - 0.2, B), top: PARAPET },
  { outline: rect(-A + 0.2, -B, A - 0.2, RIM - B), top: PARAPET },
  { outline: rect(-A + 0.2, 0.2 - B, A - 0.2, B - 0.2), top: DECK },
  ...levels(WEST_FLIGHT, (half, t0, t1) => rect(-A - t1, WEST_DOOR.b - half, -A - t0, WEST_DOOR.b + half)),
  ...levels(SOUTH_FLIGHT, (half, t0, t1) => rect(PORTAL.a - half, B + t0, PORTAL.a + half, B + t1)),
];
export const corner = ([a, b]: AB): LocalXZ => { const [x, z] = ab(a, b); return [x, z]; };

export const LINK = { a: -2.37, lean: 0.13, width: 2.35, b0: 15.78, b1: 33.36, clear: 6.2, eaves: 9.5, ridge: 9.78, posts: [6.1, 10.9] } as const;
const TURN = (17.4 * Math.PI) / 180, OFF = [172.13 - 166.32, 354.37 - 330.83] as const;
const LO = { a: OFF[0] * Math.cos(TURN) - OFF[1] * Math.sin(TURN), b: OFF[0] * Math.sin(TURN) + OFF[1] * Math.cos(TURN) } as const;
const LINK_GRID = packGrid(17.4, [172.13, 354.37]);
const linkAB = (u: number, v: number): AB => [LINK.a + LINK.lean * v + u - LO.a, B + v - LO.b];
export const linkAt = (u: number, v: number): LocalXZ => LINK_GRID.at(...linkAB(u, v));
const V0 = LINK.b0 - B, V1 = LINK.b1 - B, NW = linkAB(0, V0), NE = linkAB(LINK.width, V0), SE = linkAB(LINK.width, V1), SW = linkAB(0, V1);
export const LINK_OUTLINE: readonly LocalXZ[] = [NW, NE, SE, SW].map((p) => LINK_GRID.corner(...p));
export const LINK_WEST = LINK_GRID.wall(NW, SW, linkAB(LINK.width / 2, 9)), LINK_EAST = LINK_GRID.wall(SE, NE, linkAB(LINK.width / 2, 9));
