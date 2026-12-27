import type { LocalXZ } from '../../appearance/profile.ts';
import { face, type Face } from './stonework.ts';

const A = (16.5 * Math.PI) / 180, COS = Math.cos(A), SIN = Math.sin(A);
export type AB = readonly [a: number, b: number];
export const ab = (a: number, b: number): LocalXZ => [a * COS + b * SIN, b * COS - a * SIN];
export const rect = (a0: number, b0: number, a1: number, b1: number): AB[] => [[a0, b0], [a1, b0], [a1, b1], [a0, b1]];

export interface Grid {
  corner(a: number, b: number): LocalXZ;
  alongA(b: number, a0: number, a1: number, inside: number): Face;
  alongB(a: number, b0: number, b1: number, inside: number): Face;
}
const gridAt = ([cx, cz]: LocalXZ): Grid => {
  const corner = (a: number, b: number): LocalXZ => { const [x, z] = ab(a, b); return [Math.round((x + cx) * 10) / 10 - cx, Math.round((z + cz) * 10) / 10 - cz]; };
  const line = (p: LocalXZ, q: LocalXZ, s0: number, inside: LocalXZ): Face => {
    const l = Math.hypot(q[0] - p[0], q[1] - p[1]), ux = (q[0] - p[0]) / l, uz = (q[1] - p[1]) / l, o: LocalXZ = [p[0] - ux * s0, p[1] - uz * s0];
    return face(o, [o[0] + ux * 100, o[1] + uz * 100], inside);
  };
  return {
    corner,
    alongA: (b, a0, a1, inside) => line(corner(a0, b), corner(a1, b), a0, ab((a0 + a1) / 2, inside)),
    alongB: (a, b0, b1, inside) => line(corner(a, b0), corner(a, b1), b0, ab(inside, (b0 + b1) / 2)),
  };
};
const FLEMING_AT: LocalXZ = [40.048, 308.3722], GALBRAITH_AT: LocalXZ = [-21.611, 326.7477];
export const fleming = gridAt(FLEMING_AT), galbraith = gridAt(GALBRAITH_AT);
const steady = (a: number, b: number, reach = 0.07): number => {
  let best = a, off = Infinity;
  for (let k = 0; k <= 36; k++) {
    const q = a + (k % 2 ? 1 : -1) * Math.ceil(k / 2) * (reach / 18), [x, z] = ab(q, b), [cx, cz] = fleming.corner(q, b), d = Math.abs((cx - x) * SIN + (cz - z) * COS);
    if (d < off - 0.004) { best = q; off = d; }
  }
  return best;
};

export interface Piece { outline: readonly AB[]; top: number;  at: AB }

export const BAY = 4.78, GAP = 1.68, DEEP = 0.42;
export const bays = (n: number): number[] => Array.from({ length: n }, (_, i) => 8.1 - i * BAY);
export const NORTH = { b: -31.2, a0: -23.1, a1: 11, n: 7 } as const, SOUTH = { b: 32, a0: -42.1, a1: 11.5, n: 11 } as const;
export const FRONT = { a: 23, b0: -22.6, b1: 23.3 } as const, ROTUNDA = { a: 22.9, step: 10,  r: 10.5, ground: 11.8, columns: 11.05, attic: 11.1 } as const;
export const NE = { a0: 11, a1: 24.3, b0: -36.1, b1: FRONT.b0 } as const, SE = { a0: 11.5, a1: 24.3, b0: FRONT.b1, b1: 36.7 } as const;
export const PORCHES = { corner: { a0: 19.6, a1: 25.5, b0: -38.9, b1: -34.4 }, north: { a0: FRONT.a, a1: 25.4, b0: -22.6, b1: -18.3 }, south: { a0: FRONT.a, a1: 25.4, b0: 18.3, b1: 23.3 } } as const;
export const ATTIC = 19.05, NE_TOP = 12.35, SE_TOP = 11.35, PORCH_TOP = 6.45, PIER_TOP = 15.4, STOREY = 5.75;
export const bow = (q: number, r: number): AB => [ROTUNDA.a + r * Math.cos((q * Math.PI) / 180), r * Math.sin((q * Math.PI) / 180)];
export const BOW = Array.from({ length: 18 }, (_, i) => -85 + i * ROTUNDA.step);
export const GARAGE = { a: 8.1 - BAY, b: -28.7, clear: 5.2 } as const;

const openings = (b: number, n: number): [number, number][] => bays(n).reverse().map((c) => [steady(c - GAP, b), steady(c + GAP, b)]);
const NOPEN = openings(NORTH.b, NORTH.n), SOPEN = openings(SOUTH.b, SOUTH.n);
const between = (open: readonly [number, number][]): [number, number][] => open.slice(1).map((o, i) => [open[i]![1], o[0]]);
const piece = (outline: readonly AB[], top: number): Piece => ({ outline, top, at: [(outline[0]![0] + outline[2]![0]) / 2, (outline[0]![1] + outline[2]![1]) / 2] });
const ends = { n0: NOPEN[0]![0], n1: NOPEN[6]![1], s0: SOPEN[0]![0], s1: SOPEN[10]![1] } as const;
const NB = NORTH.b + DEEP, SB = SOUTH.b - DEEP;
export const FLEMING_PIECES: Piece[] = [
  { outline: rect(-18, -15, -0.6, 13.6), top: 23.95, at: [-9, 0] },
  { outline: rect(-18.6, 15, -2.6, 25.8), top: 23.55, at: [-10, 20] },
  { outline: rect(-34.5, 21, -24.2, 28.8), top: 23.55, at: [-29, 25] },
  {
    outline: [
      [NORTH.a0, NB + 0.4], [ends.n0, NB + 0.4], [ends.n0, NB], [ends.n1, NB], [ends.n1, NB + 0.2], [NORTH.a1, NB + 0.2], [NORTH.a1, FRONT.b0], [FRONT.a, FRONT.b0], [FRONT.a, FRONT.b1],
      [SOUTH.a1, FRONT.b1], [SOUTH.a1, SB], [ends.s0, SB], [ends.s0, SB - 0.4], [SOUTH.a0, SB - 0.4], [SOUTH.a0, -12.9], [NORTH.a0, -12.9],
    ],
    top: ATTIC, at: [6, -5],
  },
  { outline: [[FRONT.a, -ROTUNDA.attic], ...BOW.map((q) => bow(q, ROTUNDA.attic)), [FRONT.a, ROTUNDA.attic], [FRONT.a, ROTUNDA.r], ...[...BOW].reverse().map((q) => bow(q, ROTUNDA.r)), [FRONT.a, -ROTUNDA.r]], top: ATTIC + 0.01, at: bow(0, 10.8) },
  { outline: [[FRONT.a, -ROTUNDA.r], ...BOW.map((q) => bow(q, ROTUNDA.r)), [FRONT.a, ROTUNDA.r]], top: ATTIC, at: [30, 0] },
  ...between(NOPEN).map(([p, q]) => piece(rect(p, NORTH.b, q, NB), PIER_TOP)), piece(rect(NORTH.a0, NORTH.b, ends.n0, NB + 0.4), PIER_TOP), piece(rect(ends.n1, NORTH.b, NORTH.a1, NB + 0.2), PIER_TOP),
  ...between(SOPEN).map(([p, q]) => piece(rect(p, SB, q, SOUTH.b), PIER_TOP)), piece(rect(ends.s1, SB, SOUTH.a1, SOUTH.b), PIER_TOP), piece(rect(SOUTH.a0, SB - 0.4, ends.s0, SOUTH.b), PIER_TOP),
  ...NOPEN.map(([p, q]) => piece(rect(p, NORTH.b, q, NB), STOREY)), ...SOPEN.map(([p, q]) => piece(rect(p, SB, q, SOUTH.b), STOREY)),
  { outline: rect(NE.a0, NE.b0, NE.a1, NE.b1), top: NE_TOP, at: [17, -29] }, { outline: rect(SE.a0, SE.b0, SE.a1, SE.b1), top: SE_TOP, at: [17, 30] },
  ...Object.values(PORCHES).map((p): Piece => ({ outline: rect(p.a0, p.b0, p.a1, p.b1), top: PORCH_TOP, at: [p.a1 - 0.3, (p.b0 + p.b1) / 2] })),
  { outline: rect(-3.4, SOUTH.b, 0.9, 34.9), top: 2.1, at: [-1, 33.5] }, { outline: rect(-17.4, SOUTH.b, -3.4, 34.1), top: 1.95, at: [-10, 33] },
];
export const FLEMING_LIFTS: { at: AB; clear: number; outline?: readonly AB[] }[] = [
  { at: bow(0, 10.8), clear: 17.5 }, { at: [GARAGE.a, NORTH.b + 0.2], clear: GARAGE.clear }, { at: [GARAGE.a, -30], clear: GARAGE.clear, outline: rect(NOPEN[5]![0], NB, NOPEN[5]![1], GARAGE.b) },
];

export const G = { u0: -36.6, n: -26.5, s: 33.85, north: -32.3, uNorth: -21.3, u1: 36.7, uSouth: 17.4 } as const;
export const COURT = { u0: -11, u1: 13.4, v0: -8.7, v1: 11.5 } as const;
export const STAIRS = { nw: { u0: -24.7, u1: G.uNorth, v: G.n }, ne: { u0: G.u1, u1: 41.2, v: -29.7 }, se: { u0: G.uSouth, u1: 22.2, v: 31.2 } } as const;
export const PIER = 0.66;
const pitch = (lo: number, hi: number, n: number) => ({ n, at: (i: number): number => lo + PIER / 2 + (i * (hi - lo - PIER)) / n });
export const WEST_BAYS = pitch(G.n, G.s, 13), NORTH_BAYS = pitch(G.uNorth, G.u1, 12), SOUTH_BAYS = pitch(G.u0, G.uSouth, 11);
export const ENTRANCE = { u: -30.1, v0: WEST_BAYS.at(4) + PIER / 2, v1: WEST_BAYS.at(8) - PIER / 2, floor: 1.2, clear: 6 } as const;
export const ROOF = 20.3;
export const PLAZA = { v0: -7.6, v1: 10.4, landing: -39.3, mid0: -3.2, mid1: 2.4, tread: 1.15, beds: { u0: -46, u1: -38.2, n0: -25.6, n1: -8.6, s0: 11.4, s1: 31 } } as const;
export const GALBRAITH_PIECES: Piece[] = [
  { outline: rect(-22.6, -20.8, -13, 26.2), top: 25.2, at: [-18, 0] }, { outline: rect(17.2, -18, 25.8, 6.6), top: 25.4, at: [21, -5] }, { outline: rect(6.8, -18.2, 12, -9.4), top: 25, at: [9, -14] },
  { outline: rect(G.u0, ENTRANCE.v0, ENTRANCE.u, ENTRANCE.v1), top: ROOF + 0.01, at: [-33, 1] },
  { outline: rect(G.u0, G.n, COURT.u0, G.s), top: ROOF, at: [-12, 31] },
  { outline: [[G.uNorth, G.north], [G.u1, G.north], [G.u1, -13], [STAIRS.se.u1, -13], [STAIRS.se.u1, COURT.v0], [G.uNorth, COURT.v0]], top: ROOF, at: [0, -30] },
  { outline: rect(COURT.u0, COURT.v1, G.uSouth, G.s), top: ROOF, at: [0, 30] },
  { outline: rect(COURT.u1, COURT.v0, STAIRS.se.u1, STAIRS.se.v), top: ROOF, at: [20, 28] },
  { outline: rect(STAIRS.ne.u0, STAIRS.ne.v, STAIRS.ne.u1, -13), top: ROOF, at: [39, -25] },
  { outline: rect(COURT.u0, -3.4, -6.8, 5.7), top: 3.6, at: [-9, 1] },
  { outline: rect(PLAZA.landing, PLAZA.v0, G.u0, PLAZA.v1), top: ENTRANCE.floor - 0.06, at: [-38, 1] },
  { outline: rect(-43.2, PLAZA.mid0, PLAZA.landing, PLAZA.mid1), top: 0.74, at: [-41, 0] }, { outline: rect(-47.2, PLAZA.mid0 - 1.4, -43.2, PLAZA.mid1 - 0.8), top: 0.34, at: [-45, -1] },
  ...[0, 1, 2, 3, 4].map((i): Piece => ({ outline: rect(PLAZA.landing - PLAZA.tread * (i + 1), PLAZA.mid1, PLAZA.landing - PLAZA.tread * i, PLAZA.v1), top: 0.9 - 0.2 * i, at: [PLAZA.landing - PLAZA.tread * (i + 0.5), 6] })),
  { outline: rect(PLAZA.beds.u0, PLAZA.beds.n0, PLAZA.beds.u1, PLAZA.beds.n1), top: 0.45, at: [-42, -17] }, { outline: rect(PLAZA.beds.u0, PLAZA.beds.s0, PLAZA.beds.u1, PLAZA.beds.s1), top: 0.45, at: [-42, 20] },
];
export const GALBRAITH_LIFTS: { at: AB; clear: number }[] = [{ at: [-33, 1], clear: ENTRANCE.clear }];
