import type { LocalXZ } from '../../appearance/profile.ts';
import { packGrid } from './pack-grid.ts';

export type AB = readonly [a: number, b: number];
const GRID = packGrid(16.35, [-219.73708462734635, -273.0057660652075]);
export const { at: ab, wall } = GRID;
export const rect = (a0: number, b0: number, a1: number, b1: number): AB[] => [[a0, b0], [a1, b0], [a1, b1], [a0, b1]];

export const FOOT = 1.55, BAND = 4.95, CAP2 = 9.4, CAP3 = 12.9, DECK = 12.6, COURT = 14.9;

export const NORTH = { n: -27.43, s: -15.32, nw: [-16.76, -27.43], knee: [-17.21, -23.39], stack: [-15.72, -15.32], mid: -21.5, slot: [7.2, 9.7], back: -24.9, e: 23.4 } as const;
export const endOf = (b: number): number => b < NORTH.knee[1]
  ? NORTH.nw[0] + ((NORTH.knee[0] - NORTH.nw[0]) * (b - NORTH.nw[1])) / (NORTH.knee[1] - NORTH.nw[1])
  : NORTH.knee[0] + ((NORTH.stack[0] - NORTH.knee[0]) * (b - NORTH.knee[1])) / (NORTH.stack[1] - NORTH.knee[1]);
export const TOWER = { a0: 1.1, a1: 7.7, b0: -21.5, b1: -15.32, top: 24.4 } as const;
export const PAVN = { w: -23.45, s: 10.22, n: -10.6, side: -12.65, cant: -19.1, e: -17.55, back: 0.55, top: DECK } as const;
export const PAVS = { w: -22.44, n: 12.9, s: 31.05, e: -12.85, top: 12.9 } as const;
export const PORCH = { doors: -20.4, back: -17.55, top: 4.4 } as const;
export const EAST = { w: 10.55, e: 23.48, n: -12.9, s: 10.1, n2: -15.85, s2: 12.75, end: 30.75, notch: 22.1, inner: 20.1 } as const;
export const SOUTH = { w: -13.85, n: 13.1, wall: 29.6, lean: -10.05, leanS: 29.3, ridge: 25, e: 12.7, join: [7.42, 31.15] } as const;
export const NICHE = { b: [-25.45, -21.85], back: -15.5, head: 3.1 } as const;
export const DOORS = { b: [-20.8, -16.4], back: 0.65, head: 2.9 } as const;

export const FLOOR = 0.48, STEPS = 3, TREAD = 0.35;
export const landing = (i: number): AB[] => { const d = i * TREAD, w = -24.85 - d; return [[PAVN.w, 9.88 - d * 0.6], [w, 9.88 - d * 0.6], [w, 15.1 + d * 1.1], [PAVS.w, 18.15 + d * 0.7]]; };
const trodden = (i: number): AB[] => { const [p, q, r, s] = landing(i) as [AB, AB, AB, AB], d = 0.1; return [[p[0] - d, p[1] + d], [q[0] + d, q[1] + d], [r[0] + d, r[1] - d], [s[0] - d, s[1] - 2 * d]]; };
export const BEDS: readonly AB[][] = [rect(-27.4, -24.5, -25.4, -21.4), rect(-23.9, -24.4, -22.0, -21.9), rect(-20.4, -24.6, -18.7, -22.4)];
export const PIER = rect(-24.7, -16.4, -23.75, -15.45), SIGN = rect(-27.05, -12.3, -26.65, -7.9);

export const LINKS = { w: -13.6, e: -11.4, n: -34, top: 3.24, clear: 3.05 } as const;

export interface Piece { outline: readonly AB[]; top: number }
const N = NORTH, E = EAST, S = SOUTH, P = PAVN, Q = PAVS;
export const PIECES: readonly Piece[] = [
  { outline: rect(TOWER.a0, TOWER.b0, TOWER.a1, TOWER.b1), top: TOWER.top },
  { outline: [[endOf(N.mid), N.mid], [TOWER.a1, N.mid], [TOWER.a1, N.s], N.stack], top: 16.4 },
  { outline: rect(E.w, E.n, 16, S.n), top: COURT },
  { outline: [[N.slot[1], N.n], [N.e, N.n], [N.e, E.n2], [N.slot[1], E.n2]], top: CAP3 },
  { outline: rect(N.slot[0], N.back, N.slot[1], -17.5), top: CAP3 },
  { outline: rect(S.lean, S.n, S.e, S.wall), top: CAP3 }, { outline: rect(S.join[0], S.wall, S.e, S.join[1]), top: CAP3 }, { outline: rect(S.e, S.n, 19, E.end), top: CAP3 },
  { outline: rect(Q.w, Q.n, S.w, S.leanS), top: Q.top }, { outline: rect(Q.w + 0.15, S.leanS, Q.e, Q.s), top: Q.top },
  { outline: rect(S.w, S.n, S.lean, S.leanS), top: 12.8 },
  { outline: [[-14.55, N.s], [E.w, N.s], [E.w, S.n], [P.e, S.n], [P.e, P.side], [-14.55, P.side]], top: DECK },
  { outline: [[P.w + P.back, P.s - 0.5], [P.w + P.back, P.n + 0.2], [P.cant + 0.2, P.side], [P.e, P.side], [P.e, P.s - 0.5]], top: DECK },
  { outline: [[N.nw[0], N.nw[1]], [N.slot[0], N.n], [N.slot[0], N.mid], [endOf(N.mid), N.mid], N.knee], top: CAP2 },
  { outline: rect(16, E.n, E.e, E.s), top: CAP2 }, { outline: rect(E.w, E.n2, E.notch, E.n), top: CAP2 }, { outline: rect(16, E.s, E.notch, E.s2), top: CAP2 }, { outline: rect(19, E.s2, 23.57, E.end), top: CAP2 },
  { outline: [[P.w, P.s], [P.w, P.n], [P.cant, P.side], [P.e, P.side], [P.e, P.s]], top: CAP2 },
  { outline: rect(PORCH.doors, P.s, PORCH.back, Q.n), top: PORCH.top },
  { outline: PIER, top: 1.35 }, { outline: SIGN, top: 1.25 },
  { outline: [[P.w - 0.02, P.s + 0.1], [PORCH.doors - 0.12, P.s + 0.1], [PORCH.doors - 0.12, Q.n - 0.1], [P.w - 0.02, Q.n - 0.1]], top: FLOOR - 0.05 },
  { outline: trodden(0), top: FLOOR - 0.05 },
  ...[1, 2].map((i): Piece => { const p = trodden(i - 1), q = trodden(i); return { outline: [p[0]!, q[0]!, q[1]!, q[2]!, q[3]!, p[3]!, p[2]!, p[1]!], top: FLOOR - 0.05 - i * 0.16 }; }),
  { outline: rect(LINKS.w, LINKS.n, LINKS.e, N.n), top: LINKS.top },
  ...BEDS.map((b): Piece => ({ outline: b, top: 0.3 })),
];

const out = endOf(DOORS.b[0]) - 0.6, out2 = endOf(DOORS.b[1]) - 0.6;
export const LIFTED: readonly { at: AB; clear: number; outline?: readonly AB[] }[] = [
  { at: [-16.3, -23.6], clear: NICHE.head, outline: rect(-17.8, NICHE.b[0], NICHE.back, NICHE.b[1]) },
  { at: [-16.1, -18.6], clear: DOORS.head, outline: [[out, DOORS.b[0]], [out + 0.6 + DOORS.back, DOORS.b[0]], [out2 + 0.6 + DOORS.back, DOORS.b[1]], [out2, DOORS.b[1]]] },
  { at: [-12.5, -31], clear: LINKS.clear },
];
export const cornerOf = ([a, b]: AB): LocalXZ => GRID.corner(a, b);
