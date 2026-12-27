import type { LocalXZ } from '../../appearance/profile.ts';

const A = (16.25 * Math.PI) / 180, COS = Math.cos(A), SIN = Math.sin(A);
export const uv = (u: number, v: number): LocalXZ => [u * COS + v * SIN, v * COS - u * SIN];
export type UV = readonly [u: number, v: number];
export const rect = (u0: number, v0: number, u1: number, v1: number): UV[] => [[u0, v0], [u1, v0], [u1, v1], [u0, v1]];
export const onCircle = (c: { u: number; v: number }, r: number, deg: number): UV => [c.u + r * Math.cos((deg * Math.PI) / 180), c.v + r * Math.sin((deg * Math.PI) / 180)];
export const arcOf = (c: { u: number; v: number }, r: number, degs: readonly number[]): UV[] => degs.map((d) => onCircle(c, r, d));

export const FLOORS = [0.6, 4.7, 8.6, 12.6, 16.5, 20.4, 24.4, 28.4, 32.4] as const;
export const ROOF = 38.4;
export const TOWER = { u: -8.8, v: 40.3, r: 10.1, inner: 9.5, under: 8.1 } as const;
export const RING = { u: -20.3, v: 15.4, r: 7.7, inner: 7.2 } as const;
export const PIER = { u0: -9.8, u1: -7.5, v: 50.7 } as const;
export const BLADE = { u0: -1.9, u1: -1.3, v: 50.4 } as const;
export const FRONT = 42.6;
const at = (cos: number): number => (Math.acos(cos) * 180) / Math.PI;
export const OUTER = { pier: at((PIER.u0 - TOWER.u) / TOWER.r), front: 180 - (Math.asin((FRONT - TOWER.v) / TOWER.r) * 180) / Math.PI, spine: 360 - at((-12 - TOWER.u) / TOWER.r) };
const INNER = { pier: at((PIER.u0 - TOWER.u) / TOWER.inner), front: 180 - (Math.asin((FRONT - TOWER.v) / TOWER.inner) * 180) / Math.PI, spine: 360 - at((-12 - TOWER.u) / TOWER.inner) };
export const QUARTER = { from: at((BLADE.u0 - TOWER.u) / TOWER.r), to: at((PIER.u1 - TOWER.u) / TOWER.r) };
export const steps = (a: number, b: number, n: number): number[] => Array.from({ length: n + 1 }, (_, i) => a + ((b - a) * i) / n);
export const FACETS = { south: 7, north: 8, quarter: 4 } as const;

export interface Piece { outline: readonly UV[]; top: number;  under?: number;  at: UV }
const piece = (outline: readonly UV[], top: number, o: { at?: UV; under?: number } = {}): Piece => ({
  outline, top, ...(o.under === undefined ? {} : { under: o.under }),
  at: o.at ?? [outline.reduce((s, p) => s + p[0], 0) / outline.length, outline.reduce((s, p) => s + p[1], 0) / outline.length],
});
const { under } = TOWER;
export const PIECES = {
  main: piece(rect(-45.4, -15.2, 40.3, 7.1), ROOF),
  mainNorth: piece(rect(15.3, -18.6, 40.3, -15.2), ROOF),
  overLane: piece(rect(-45.4, -18.6, 15.3, -15.2), ROOF, { under: 4.6 }),
  screenW: piece(rect(17.3, -20.2, 25.4, -18.6), 38.7), screenE: piece(rect(30.7, -20.2, 32.5, -18.6), 38.7),
  screenMid: piece(rect(25.4, -20.2, 30.7, -18.6), 32.8),
  spine: piece(rect(-12, 7.1, -1.3, 36), 38.3),
  deckMid: piece(rect(-12, 36, -1.9, FRONT), 33),
  wallE: piece(rect(-1.9, 36, -1.3, FRONT), 38.5),
  wallOver: piece(rect(-1.9, FRONT, -1.3, 47.7), 38.5, { under }),
  blade: piece(rect(-1.9, 47.7, -1.3, BLADE.v), 38.5, { under: 14 }),
  pier: piece(rect(PIER.u0, FRONT, PIER.u1, PIER.v), 38.5),
  drumSouth: piece([...arcOf(TOWER, TOWER.r, steps(OUTER.pier, OUTER.front, FACETS.south)), ...arcOf(TOWER, TOWER.inner, steps(INNER.front, INNER.pier, FACETS.south))], 38.5, { under, at: onCircle(TOWER, 9.8, 130) }),
  drumNorth: piece([...arcOf(TOWER, TOWER.r, steps(OUTER.front, OUTER.spine, FACETS.north)), ...arcOf(TOWER, TOWER.inner, steps(INNER.spine, INNER.front, FACETS.north))], 38.5, { at: onCircle(TOWER, 9.8, 200) }),
  deckSouth: piece([...arcOf(TOWER, TOWER.inner, steps(INNER.pier, INNER.front, FACETS.south)), [PIER.u0, FRONT]], 33, { under }),
  deckNorth: piece([...arcOf(TOWER, TOWER.inner, steps(INNER.front, INNER.spine, FACETS.north)), [-12, FRONT]], 33, { at: [-14, 39] }),
  quarter: piece([...arcOf(TOWER, TOWER.r, steps(QUARTER.from, QUARTER.to, FACETS.quarter)), [PIER.u1, FRONT], [BLADE.u0, FRONT]], 36.3, { under }),
  strip: piece(rect(-1.3, 22.5, 5.3, 44.6), 32.3), stripEnd: piece(rect(-1.3, 44.6, 5.3, 48), 32.3, { under: 4.5 }),
  upper: piece(rect(-44.9, 13.5, -12, 34.2), 32.5, { at: [-40, 31] }),
  front: piece(rect(-44.9, 34.2, -12, FRONT), 20.4, { at: [-35, 38] }),
  plantWall: piece([[-44.9, 27], [-20.5, 27], [-14, 22.6], [-12, 22.6], [-12, 23.8], [-13.6, 23.8], [-20, 28], [-44.9, 28]], 36.6, { at: [-35, 27.5] }),
  skylight: piece(rect(-29, 7.1, -12, 22.6), 35.2, { at: [-28.4, 15] }),
  ring: piece([...arcOf(RING, RING.r, steps(142, 398, 20)), ...arcOf(RING, RING.inner, steps(398, 142, 20))], 38.5, { at: onCircle(RING, 7.45, 270) }),
  terraceW: piece(rect(-43.8, 7.1, -36.4, 13.5), 21), terraceM: piece(rect(-36.4, 7.1, -29, 13.5), 24.5),
  terraceE: piece(rect(-1.3, 7.1, 9.8, 11.9), 24.4),
  atrium: piece(rect(9.8, 7.1, 43.6, 11.9), 13.6), flat: piece(rect(-1.3, 11.9, 11.4, 22.5), 13.7),
  northMid: piece(rect(15.3, -34, 40.3, -18.6), 20.4, { at: [36, -30] }),
  link: piece(rect(18.3, -59.6, 25.3, -34), 22.3), linkEnd: piece(rect(18.3, -61.4, 23.8, -59.6), 13.2),
  north: piece(rect(25.3, -60.2, 42.6, -48.6), 20.4), northOver: piece(rect(25.3, -61.2, 39.8, -60.2), 20.4, { under: 3.6 }), northCorner: piece(rect(39.8, -61.2, 42.6, -60.2), 20.4),
  landing: piece(rect(43.6, 4.9, 49, 12.05), 0.9),
  east: piece(rect(40.3, -33, 46.8, 4.9), 12.4), eastOver: piece(rect(46.8, -33, 49.1, 0.9), 12.4, { under: 4.8 }),
} satisfies Record<string, Piece>;
