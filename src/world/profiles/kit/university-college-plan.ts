import type { LocalXZ } from '../../appearance/profile.ts';

const A = (17 * Math.PI) / 180, COS = Math.cos(A), SIN = Math.sin(A);
export const uv = (u: number, v: number): LocalXZ => [u * COS + v * SIN, v * COS - u * SIN];
type UV = readonly [u: number, v: number];
export const rect = (u0: number, v0: number, u1: number, v1: number): UV[] => [[u0, v0], [u1, v0], [u1, v1], [u0, v1]];
const ring = (u: number, v: number, r: number, n: number): UV[] => Array.from({ length: n }, (_, i): UV => { const q = ((i + 0.5) * 2 * Math.PI) / n; return [u + r * Math.cos(q), v + r * Math.sin(q)]; });

export const CHAPTER = { u: -52.3, v: 46.4, r: 8.4, sides: 20 } as const;
export const TURRET = { u: 55.2, v: 30.8, r: 3.7 } as const;

export interface Piece { outline: readonly UV[]; top: number }
export const PIECES = {
  tower: { outline: rect(5.75, 36, 15.25, 45.4), top: 30.6 },
  pierWest: { outline: rect(5.45, 43.5, 7.3, 45.7), top: 21 },
  pierEast: { outline: rect(13.7, 43.5, 15.55, 45.7), top: 21 },
  turret: { outline: ring(TURRET.u, TURRET.v, TURRET.r, 8), top: 16 },
  eastTower: { outline: rect(47, -5.5, 53.9, 1.2), top: 23.8 },
  clockTower: { outline: rect(-27.1, -31.6, -23.3, -27.3), top: 16 },
  southWestTower: { outline: rect(-38.2, 43.6, -34.4, 47.6), top: 16.6 },
  lift: { outline: rect(1.4, 22.5, 5.05, 27.9), top: 16.5 },
  liftFoot: { outline: rect(0.7, 22.1, 5.05, 27.9), top: 5.2 },
  apse: { outline: [[51.5, -11.2], [52.9, -11.2], [54.3, -9.8], [54.3, -7.6], [52.9, -6.2], [51.5, -6.2]], top: 5.4 },
  porch: { outline: rect(7.2, 45.4, 13.8, 46.7), top: 6 },
  front: {
    outline: [[-21.3, 27.9], [5.05, 27.9], [5.05, 21.8], [17.3, 21.8], [17.3, 26.9], [44.05, 26.9], [44.05, 42.6], [20.1, 42.6], [20.1, 44.6], [15.25, 44.6],
      [15.25, 36], [5.75, 36], [5.75, 43.65], [0.7, 43.65], [0.7, 40.4], [-21.3, 40.4]],
    top: 14.8,
  },
  southEast: { outline: rect(44.05, 26.9, 56.1, 44.7), top: 11 },
  eastGable: { outline: rect(37.2, 19.5, 54.6, 26.9), top: 11.6 },
  eastRange: { outline: [[35.5, -5.9], [53.8, -5.9], [53.8, 19.5], [37.2, 19.5], [37.2, 14.2], [34.9, 14.2], [34.9, 3.8], [35.5, 3.8]], top: 11.2 },
  northEast: { outline: rect(40.8, -33.5, 51.95, -5.9), top: 12.2 },
  northEastQuad: { outline: rect(34.5, -29.3, 40.8, -5.9), top: 12.4 },
  laidlawNorth: { outline: rect(-19.4, -41.6, 31.5, -31), top: 11.8 },
  laidlawQuad: { outline: rect(-19.4, -31, 34.5, -19.4), top: 13 },
  laidlawEast: { outline: rect(31.5, -41.6, 38.9, -31), top: 10.8 },
  westEnd: { outline: rect(-43.1, -41.7, -23.3, -27.1), top: 8.6 },
  westAnnex: { outline: rect(-48.6, -41.7, -43.1, -28.4), top: 7.4 },
  west: { outline: [[-39.9, -27.1], [-26.2, -27.1], [-26.2, 17.6], [-38.2, 17.6], [-38.2, -15.3], [-39.9, -15.3]], top: 8.7 },
  westMiddle: { outline: [[-35.5, 17.6], [-24.6, 17.6], [-24.6, 32.8], [-37.6, 32.8], [-37.6, 29.2], [-35.5, 29.2]], top: 9.4 },
  southWest: { outline: rect(-35.5, 32.8, -26.4, 44.3), top: 9.6 },
  southWestLink: { outline: rect(-26.4, 32.8, -21.3, 43.1), top: 8.7 },
  chapter: { outline: ring(CHAPTER.u, CHAPTER.v, CHAPTER.r, CHAPTER.sides), top: 8.4 },
  cloister: { outline: rect(-45.5, 40.5, -35.5, 46.2), top: 3.7 },
  behind: { outline: rect(-52.7, 29.4, -35.5, 40.5), top: 7 },
} satisfies Record<string, Piece>;
const INSIDE = {
  tower: [10.5, 41], lift: [3, 25], laidlawNorth: [5, -36], laidlawQuad: [5, -25], laidlawEast: [35, -36], clockTower: [-25.2, -29.5], eastTower: [50.4, -2], front: [-8, 34],
} as const satisfies Partial<Record<keyof typeof PIECES, UV>>;
export const inside = (name: keyof typeof INSIDE): LocalXZ => uv(INSIDE[name][0], INSIDE[name][1]);
