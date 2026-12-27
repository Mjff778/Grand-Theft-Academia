import type { LocalXZ } from '../../appearance/profile.ts';
import { packGrid } from './pack-grid.ts';
import type { Face } from './stonework.ts';

export type AB = readonly [a: number, b: number];
const GRID = packGrid(15.9, [-186.948, 470.868]);
export const { at: ab, wall } = GRID;
export const rect = (a0: number, b0: number, a1: number, b1: number): AB[] => [[a0, b0], [a1, b0], [a1, b1], [a0, b1]];

export const W = -12.85, E = 17.55, N = -22.4, S = 19.8;
export const R1 = 0.2, R2 = 0.44;
export const R0 = 0.14;
export const DECK = 19.3, CORNICE = 20.35, BELT = 8.95;

export type Side = 'n' | 'e' | 's' | 'w';
export const ENDS: Record<Side, AB> = { w: [N, S], s: [W, E], e: [S, 3.8], n: [-0.75, W] };
export const RECESSES: Record<Side, readonly AB[]> = {
  w: [[-21.0, -17.28], [-16.08, 13.48], [14.68, 18.4]], s: [[-11.5, 16.2]], e: [[18.45, 6.1]], n: [[-1.78, -11.36]],
};
export interface Bay { u: number; w: number; r: number }
export const BAYS: Record<Side, readonly Bay[]> = {
  w: [{ u: -19.14, w: 2.84, r: 0 }, ...[-12.46, -7.62, -2.54, 2.54, 7.62, 12.46].map((d) => ({ u: -1.3 + d, w: Math.abs(d) > 12 ? 3.42 : 3.88, r: 1 })), { u: 16.54, w: 2.84, r: 2 }],
  s: [-11.55, -6.93, -2.31, 2.31, 6.93, 11.55].map((d) => ({ u: 2.35 + d, w: 3.44, r: 0 })),
  e: [{ u: 15.7, w: 4.3, r: 0 }, { u: 8.65, w: 4.3, r: 0 }],
  n: [{ u: -4.26, w: 3.42, r: 0 }, { u: -8.88, w: 3.42, r: 0 }],
};
export const place = (side: Side, u: number, out = 0): AB => (side === 'n' ? [u, N - out] : side === 's' ? [u, S + out] : side === 'e' ? [E + out, u] : [W - out, u]);
export interface Stretch { F: Face; s(u: number): number; u0: number; u1: number }
const stretchOf = (F: Face, u0: number, u1: number): Stretch => ({ F, s: (u) => (Math.abs(u - u0) * F.length * Math.sign((u - u0) * (u1 - u0) || 1)) / Math.abs(u1 - u0), u0, u1 });
const stretch = (side: Side, u0: number, u1: number, out: number): Stretch => stretchOf(wall(place(side, u0, out), place(side, u1, out), [2, 10]), u0, u1);
export const front = (side: Side): Stretch => stretch(side, ...(ENDS[side] as [number, number]), 0);
export const recess = (side: Side, i: number): Stretch => stretch(side, ...(RECESSES[side][i] as [number, number]), -R1);
export const lower = (side: Side, i: number): Stretch => stretch(side, ...(RECESSES[side][i] as [number, number]), -R0);
export const pier = (side: Side, i: number): Stretch => stretch(side, ...piers(side)[i]!, 0);
const way = (side: Side): number => (side === 'w' || side === 's' ? 1 : -1);
export const bay = (side: Side, i: number): Stretch => { const { u, w } = BAYS[side][i]!, k = (way(side) * w) / 2; return stretch(side, u - k, u + k, -R2); };
export const piers = (side: Side): [number, number][] => { const cuts = [ENDS[side][0], ...RECESSES[side].flat(), ENDS[side][1]]; return Array.from({ length: cuts.length / 2 }, (_, i) => [cuts[2 * i]!, cuts[2 * i + 1]!]); };

export const RANGE = { w: -0.75, e: 20.55, s: -11.2, lane: -9.4, deck: 22.4, top: 23.0, rim: 0.42 } as const;
export const TOWER = { w: 16.4, e: 20.65, n: -9.4, s: 4.75, neck: 19.0, neckS: 4.55, back: 3.8, deck: 22.9, top: 23.85 } as const;
export const WELL = { w: -0.1, s: 3.8, step: 7.2, high: 14.0, low: 10.0 } as const;
export const HEAD = { w: -2.0, e: 1.55, n: -11.2, s: -5.7, top: 22.7 } as const;

export const ARCH = 0.04, LANDING = 1.28;
export const PORTAL = { w: 1.37, e: 1.32, b: 18.7, head: 5.45 } as const;
export const STAIR = { foot: -4.75, tread: 0.3, n: 9, w: -2.35, e: 2.45, s: 22.55, wall: 22.9, toe: -5.05 } as const;
export const RISER = LANDING / STAIR.n;
export const PORCH = { b0: -7.1, b1: -0.8, out: 1.95, foot: 3.45, mid: 6.59, top: 9.8 } as const;
export const BOX = { a0: 7.65, a1: 18.75, out: 2.1, foot: 2.55, mid: 6.12, top: 9.7 } as const;

export interface Piece { outline: readonly AB[]; top: number }
const edge = (side: Side): AB[] => {
  const k = way(side), out: AB[] = [place(side, ENDS[side][0])];
  RECESSES[side].forEach(([u0, u1], r) => {
    out.push(place(side, u0), place(side, u0, -R1));
    for (const b of BAYS[side]) if (b.r === r) { const p = b.u - (k * b.w) / 2, q = b.u + (k * b.w) / 2; out.push(place(side, p, -R1), place(side, p, -R2), place(side, q, -R2), place(side, q, -R1)); }
    out.push(place(side, u1, -R1), place(side, u1));
  });
  return [...out, place(side, ENDS[side][1])];
};
const { w: rw, e: re, s: rs, lane, rim } = RANGE;
export const PIECES: readonly Piece[] = [
  { outline: [[TOWER.w, TOWER.n], [TOWER.e, TOWER.n], [TOWER.e, TOWER.s], [TOWER.neck, TOWER.neckS], [TOWER.neck, TOWER.back], [TOWER.w, TOWER.back]], top: TOWER.deck },
  { outline: rect(rw, N, re, N + rim), top: RANGE.top }, { outline: rect(re - rim, N + rim, re, lane), top: RANGE.top }, { outline: rect(rw, N + rim, rw + rim, rs), top: RANGE.top },
  { outline: rect(rw + rim, rs - rim, re - rim, rs), top: RANGE.top }, { outline: [[rw + rim, N + rim], [re - rim, N + rim], [re - rim, lane], [TOWER.w, lane], [TOWER.w, rs - rim], [rw + rim, rs - rim]], top: RANGE.deck },
  { outline: rect(HEAD.w, HEAD.n, HEAD.e, HEAD.s), top: HEAD.top },
  { outline: [...edge('n').reverse().slice(1), [rw, rs], [WELL.w, rs], [WELL.w, WELL.s], [E, WELL.s], ...edge('e').reverse().slice(1), ...edge('s').reverse().slice(1), ...edge('w').reverse().slice(1)], top: DECK },
  ...(['w', 's', 'e', 'n'] as const).flatMap((side) => RECESSES[side].flatMap(([u0, u1], i): Piece[] => {
    const parts: AB[] = side === 's' && i === 0 ? [[u0, ARCH - PORTAL.w], [ARCH - PORTAL.w, ARCH + PORTAL.e], [ARCH + PORTAL.e, u1]] : [[u0, u1]];
    return parts.map(([p, q]) => ({ outline: [place(side, p, -R0), place(side, q, -R0), place(side, q, -R2 - 0.4), place(side, p, -R2 - 0.4)], top: BELT }));
  })),
  { outline: rect(WELL.w, rs, WELL.step, WELL.s), top: WELL.high }, { outline: rect(WELL.step, rs, TOWER.w, WELL.s), top: WELL.low },
  { outline: rect(STAIR.w + 0.1, S - R1 + 0.1, STAIR.e - 0.1, STAIR.s + 0.1), top: 1.2 },
  ...Array.from({ length: STAIR.n - 1 }, (_, i): Piece => ({ outline: rect(STAIR.foot + i * STAIR.tread + 0.1, S - R1 + 0.1, STAIR.foot + (i + 1) * STAIR.tread + 0.1, STAIR.s), top: Math.max(0.1, Math.floor((RISER * (i + 1) - 0.03) * 10) / 10) })),
];
export const LIFTED: readonly { at: AB; clear: number; outline?: readonly AB[] }[] = [
  { at: [ARCH, S - R1 - 0.15], clear: PORTAL.head },
  { at: [ARCH, 17], clear: PORTAL.head, outline: rect(ARCH - PORTAL.w, PORTAL.b, ARCH + PORTAL.e, S) },
];
export const corner = ([a, b]: AB): LocalXZ => GRID.corner(a, b);
