import type { LocalXZ, RoofPart } from '../../appearance/profile.ts';
import type { CrystalPoint } from '../../appearance/parts/crystal.ts';
import type { StripWindow } from '../../appearance/parts/strip-windows.ts';
import { nearOnly } from './near-only.ts';
import { packGrid } from './pack-grid.ts';
import { face, type Face } from './stonework.ts';

export type UV = readonly [u: number, v: number];
const DEG = 16.15, GRID = packGrid(DEG, [269.38525978651944, -483.34970055213705]);
export const at = GRID.at;
export const cornerOf = ([u, v]: UV): LocalXZ => GRID.corner(u, v);
const COS = Math.cos((DEG * Math.PI) / 180), SIN = Math.sin((DEG * Math.PI) / 180);
export const exact = (u: number, v: number): LocalXZ => [u * COS + v * SIN, v * COS - u * SIN];
export const p3 = (u: number, v: number, y: number): CrystalPoint => { const [x, z] = exact(u, v); return [x, y, z]; };
export const rect = (u0: number, v0: number, u1: number, v1: number): UV[] => [[u0, v0], [u1, v0], [u1, v1], [u0, v1]];

export const FLOOR = 0.45, SLAB = [3.05, 3.35] as const, EAVE = [10.6, 11.1] as const, DECK = 10.9, WELL = 9.6, HALL = 15;
export const TRANSOMS = [5.75, 8.2] as const;

export const AUD = { w: -9.6, e: 17.65, n: -7.4, s: 5.1, mid: 8.5, n2: -8.5, s2: 6.1, out: -11 } as const;
export const STAGE = { w: -8.9, e: 2.45, s: 15.65, slot: [-5.6, -3.7], glass: 14.45, top: 14.9 } as const;
export const LIFT = { w: 4.46, e: 9.1, n: -13, s: -7.6, top: 14.9 } as const;
export const TOWER = { w: -15.6, e: -11.8, n: -15.57, s: -11.4, top: 13 } as const;
export const BLOCK = { w: 0.42, e: 12.74, n: -14.6, top: 12.7 } as const;
export const EAST = { e: 19, n: -13.8, s: 10.35, step: -2.6, top: 11.35, high: 11.9 } as const;
export const YARD = { e: 13.2, s: 14.3, top: 11.3 } as const;
export const PATH = { w: -18.25, e: -17.85, n: -13.1, s: 8.6, top: 11.35 } as const;
export const LOBBY_N = -12.8, GARDEN = { w: -17.2, s: 13.2 } as const;
export const PORCH = { w: -19.35, e: -15.6, n: -15 } as const;
export const CANOPY = { w: -20.15, e: -15.3, n: -16.7, s: -12.4, y0: 2.97, y1: 3.3 } as const;
export const SLATE = { w: -20.05, e: -19.7, n: -18.2, s: -12.6, top: 2.64 } as const;
export const STEPS = { w: SLATE.e, e: -14.4, n: -17.4, tread: 0.35, rise: 0.15 } as const;
export const TERRACE = { e: 3.4, n: -19 , wall: -19.4, top: 0.58 } as const;
export const PLANTER = { w: -14.4, e: -4.5, n: -18.05, s: -16.7, top: 0.88 } as const;
export const BED = { w: -19.95, e: -18.35, n: -12.55, s: 2, top: 0.36 } as const;
export const FIN = { w: -8.2, e: -7.7, n: 15.85, s: 17.7, top: 1.2 } as const;
export const HOLLOW = { w: 13.2, e: 17.9, n: 9.05, head: 3.4 } as const;

export interface Piece { outline: readonly UV[]; top: number }
const A = AUD, S = STAGE, L = LIFT, T = TOWER, B = BLOCK, E = EAST, Y = YARD, P = PATH, t = 0.45;
export const PIECES: readonly Piece[] = [
  { outline: [[A.w, A.n], [A.mid, A.n], [A.mid, A.n2], [A.e, A.n2], [A.e, A.s2], [A.mid, A.s2], [A.mid, A.s], [A.w, A.s]], top: HALL },
  { outline: rect(S.w, 15.05, S.slot[0], S.s), top: S.top }, { outline: rect(S.slot[1], 15.05, S.e, S.s), top: S.top },
  { outline: rect(S.w, 11, S.w + 0.5, 15.2), top: S.top }, { outline: rect(S.e - 0.5, 12.6, S.e, 15.2), top: S.top },
  { outline: rect(L.w, L.n, L.e, L.s), top: L.top },
  { outline: [[S.w, 4.9], [S.e, 4.9], [S.e, 15.2], [S.slot[1], 15.2], [S.slot[1], S.glass], [S.slot[0], S.glass], [S.slot[0], 15.2], [S.w, 15.2]], top: 14.4 },
  { outline: rect(T.w, T.n, T.e, T.n + t), top: T.top }, { outline: rect(T.w, T.n + 0.3, T.w + t, T.s), top: T.top }, { outline: rect(T.e - t, T.n + 0.3, T.e, -13.1), top: T.top },
  { outline: rect(B.w, B.n, B.e, B.n + 0.6), top: B.top }, { outline: rect(B.w, B.n + 0.4, B.w + 0.6, -11.6), top: B.top }, { outline: rect(B.e - 0.6, B.n + 0.4, B.e, -11.5), top: B.top },
  { outline: rect(-11.55, -9.9, -11.15, 7.8), top: 12.2 }, { outline: rect(-11.35, -9.9, L.w + 0.2, -9.5), top: 12.1 }, { outline: rect(-11.35, 7.4, S.w + 0.2, 7.8), top: 12.1 },
  { outline: rect(S.e - 0.2, 7.6, A.e, 8), top: 12.2 }, { outline: rect(A.e - 0.4, A.s2 - 0.2, A.e, 7.8), top: 12.1 },
  { outline: rect(E.e - 0.35, E.step, E.e, E.s), top: E.high }, { outline: rect(Y.e, E.s - 0.35, E.e - 0.2, E.s), top: E.high },
  { outline: rect(E.e - 0.35, E.n, E.e, E.step + 0.2), top: E.top }, { outline: rect(B.e - 0.2, E.n, E.e - 0.2, E.n + 0.35), top: E.top },
  { outline: rect(S.e - 0.2, Y.s - 0.3, Y.e, Y.s), top: Y.top }, { outline: rect(Y.e - 0.3, E.s - 0.2, Y.e, Y.s - 0.2), top: Y.top },
  { outline: rect(P.w, P.n, P.e, P.s), top: P.top },
  { outline: rect(S.e - 0.2, 7.9, Y.e - 0.2, Y.s - 0.2), top: WELL }, { outline: rect(P.e - 0.2, -5.3, -11.4, 2.9), top: WELL },
  { outline: [[P.e - 0.2, LOBBY_N], [B.w + 0.3, LOBBY_N], [B.w + 0.3, B.n + 0.3], [B.e - 0.3, B.n + 0.3], [B.e - 0.3, E.n + 0.2], [E.e - 0.2, E.n + 0.2], [E.e - 0.2, E.s - 0.2], [2, E.s - 0.2], [2, 12], [S.w + 0.2, 12], [S.w + 0.2, GARDEN.s], [GARDEN.w, GARDEN.s], [GARDEN.w, P.s - 0.3], [P.e - 0.2, P.s - 0.3]], top: DECK },
  { outline: rect(PORCH.w, PORCH.n, PORCH.e + 0.2, LOBBY_N + 0.2), top: 3 },
  { outline: rect(SLATE.w + 0.1, SLATE.n + 0.1, SLATE.e - 0.1, SLATE.s - 0.1), top: SLATE.top - 0.06 },
  { outline: rect(PLANTER.w + 0.1, PLANTER.n + 0.1, PLANTER.e - 0.1, PLANTER.s - 0.1), top: PLANTER.top - 0.12 },
  { outline: rect(PLANTER.w + 0.1, TERRACE.wall + 0.1, TERRACE.e - 0.1, TERRACE.n), top: TERRACE.top - 0.06 },
  { outline: [[STEPS.w + 0.1, STEPS.n + 0.1], [STEPS.e + 0.2, STEPS.n + 0.1], [STEPS.e + 0.2, PLANTER.s + 0.1], [PLANTER.e + 0.1, PLANTER.s + 0.1], [PLANTER.e + 0.1, TERRACE.n - 0.1], [TERRACE.e - 0.1, TERRACE.n - 0.1], [TERRACE.e - 0.1, -14.4], [STEPS.w + 0.1, -14.4]], top: FLOOR - 0.05 },
  ...[1, 2].map((i): Piece => ({ outline: rect(STEPS.w + 0.1, STEPS.n - i * STEPS.tread + 0.1, STEPS.e - 0.1, STEPS.n + 0.3), top: 0.3 - i * 0.1 })),
  { outline: rect(BED.w + 0.1, BED.n, BED.e, BED.s - 0.1), top: BED.top - 0.1 },
  { outline: rect(FIN.w + 0.1, FIN.n + 0.1, FIN.e - 0.1, FIN.s - 0.1), top: FIN.top - 0.06 },
];

export type Solid = RoofPart & { type: 'crystal' };
export const range = (n: number): number[] => Array.from({ length: n }, (_, i) => i);
export const box = (u0: number, v0: number, u1: number, v1: number, y0: number, y1: number, colour: string): RoofPart =>
  ({ type: 'block', outline: rect(u0, v0, u1, v1).map(([u, v]) => at(u, v)), y: +y0.toFixed(3), height: +(y1 - y0).toFixed(3), colour });
export const hull = (pts: readonly (readonly [u: number, v: number, y: number])[], colour: string): Solid => ({ type: 'crystal', colour, corners: pts.map(([u, v, y]) => p3(u, v, y)) });

export const lining = (u0: number, v0: number, u1: number, v1: number, y: number): RoofPart => box(u0 + 0.05, v0 + 0.05, u1 - 0.05, v1 - 0.05, y - 0.02, y + 0.05, '#a8a7b5');

export interface Front { F: Face; s(w: number): number }
const behind = (l: UV, r: UV): UV => { const d = Math.hypot(r[0] - l[0], r[1] - l[1]); return [(l[0] + r[0]) / 2 + (r[1] - l[1]) / d, (l[1] + r[1]) / 2 - (r[0] - l[0]) / d]; };
const front = (F: Face, l: UV, r: UV): Front => { const i = Math.abs(r[0] - l[0]) > Math.abs(r[1] - l[1]) ? 0 : 1; return { F, s: (w) => ((w - l[i]) / (r[i] - l[i])) * F.length }; };
export const onWall = (l: UV, r: UV): Front => front(face(cornerOf(l), cornerOf(r), exact(...behind(l, r))), l, r);
export const drawn = (l: UV, r: UV): Front => front(face(exact(...l), exact(...r), exact(...behind(l, r))), l, r);
const span = ({ s }: Front, w0: number, w1: number): [number, number] => [Math.min(s(w0), s(w1)), Math.max(s(w0), s(w1))];

export const bar = (W: Front, w0: number, w1: number, y0: number, y1: number, out: number, colour: string, t0 = -0.05): Solid => {
  const [s0, s1] = span(W, w0, w1);
  return W.F.solid([[s0, y0], [s1, y0], [s1, y1], [s0, y1]], t0, out, colour);
};
export const stretch = (W: Front, w0: number, w1: number, y0: number, y1: number, t = 0): CrystalPoint[] => {
  const [s0, s1] = span(W, w0, w1);
  return [W.F.at3(s0, t, y0), W.F.at3(s1, t, y0), W.F.at3(s1, t, y1), W.F.at3(s0, t, y1)];
};
export const lines = (faces: readonly CrystalPoint[][], dir: 'courses' | 'ribs', pitch: number, width: number, colour: string, start = 0): RoofPart =>
  ({ type: 'scoreLines', dir, pitch, width, start, out: 0.02, colour, faces: [...faces] });

export interface Pane { w0: number; w1: number; y0: number; y1: number; lights?: readonly number[]; rows?: readonly number[]; glass?: string }
export function glazed(W: Front, list: readonly Pane[], glass: string, frame: string, o: { out?: number; bar?: number; deep?: number } = {}): RoofPart[] {
  const { out = 0.03, bar: wide = 0.07, deep = 0.08 } = o;
  const windows = list.map((q): StripWindow => {
    const [s0, s1] = span(W, q.w0, q.w1);
    return { left: W.F.at(s0, 0), right: W.F.at(s1, 0), y: +q.y0.toFixed(2), height: +(q.y1 - q.y0).toFixed(2), lights: q.lights ?? [1], glass: q.glass ?? glass };
  });
  return [
    { type: 'stripWindows', windows, bar: wide, deep: out + deep, out, colour: frame },
    ...nearOnly(list.flatMap((q) => (q.rows ?? []).map((y) => bar(W, q.w0, q.w1, y - 0.035, y + 0.035, out + deep * 0.8, frame)))),
  ];
}

export const SKIN = 0.14, SET = 0.08;
export interface Gap { w0: number; w1: number; y0: number; y1: number }
export function skin(W: Front, w0: number, w1: number, y0: number, y1: number, colour: string, gaps: readonly Gap[] = [], out = SKIN): RoofPart[] {
  const [lo, hi] = [Math.min(w0, w1), Math.max(w0, w1)], open = gaps.map((g) => ({ ...g, w0: Math.min(g.w0, g.w1), w1: Math.max(g.w0, g.w1) }));
  const cuts = [...new Set([y0, y1, ...open.flatMap((g) => [g.y0, g.y1])])].filter((y) => y >= y0 && y <= y1).sort((a, b) => a - b), parts: RoofPart[] = [];
  for (let i = 0; i + 1 < cuts.length; i++) {
    const a = cuts[i]!, b = cuts[i + 1]!;
    let w = lo;
    for (const g of open.filter((q) => q.y0 < b - 1e-6 && q.y1 > a + 1e-6).sort((p, q) => p.w0 - q.w0)) { if (g.w0 > w + 1e-6) parts.push(bar(W, w, g.w0, a, b, out, colour)); w = Math.max(w, g.w1); }
    if (hi > w + 1e-6) parts.push(bar(W, w, hi, a, b, out, colour));
  }
  return parts;
}
