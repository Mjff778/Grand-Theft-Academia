import type { LocalXZ } from '../../appearance/profile.ts';
import { packGrid } from './pack-grid.ts';
import type { Face } from './stonework.ts';

export type AB = readonly [a: number, b: number];
const GRID = packGrid(16, [-367.66162350066634, -9.24479964227224]);
const DA = -0.049, DB = 0.032;
export const ab = (a: number, b: number): LocalXZ => GRID.at(a + DA, b + DB);
export const corner = ([a, b]: AB): LocalXZ => GRID.corner(a + DA, b + DB);
export const wall = ([a0, b0]: AB, [a1, b1]: AB, [a2, b2]: AB): Face => GRID.wall([a0 + DA, b0 + DB], [a1 + DA, b1 + DB], [a2 + DA, b2 + DB]);
export const rect = (a0: number, b0: number, a1: number, b1: number): AB[] => [[a0, b0], [a1, b0], [a1, b1], [a0, b1]];

export const E = 22.6, W = -24.2, N = -39.9, S = 41.1;
export const GYM_E = 7.2, GYM_S = 19.6, BAY = { a: 10.9, n: -33, s: -20.3 } as const;
export const BACK = 0.5;
export const LOW_ROOF = 11.4, LOW_EDGE = 11.75, GYM_ROOF = 14.6, GYM_EDGE = 15.2;
export const LOGGIA = { floor: 3, head: 6.5, a: 19.5, n: 22.3 } as const;
export const PORCH = { left: 15.72, right: 10.05, deep: 0.88 } as const;
export const BED = { a0: 15.1, a1: 20.15, b0: 45.05, b1: 46.65, top: 0.2 } as const;

export const CHEEK = { a0: 11.62, a1: 11.88, out: 3.55, top: 0.2 } as const;

const e = E - BACK, n = N + BACK, s = S - BACK, w = W + 0.1, p = E - PORCH.deep;
export const PIECES: readonly { outline: readonly AB[]; top: number }[] = [
  { outline: [[GYM_E, n], [e, n], [e, PORCH.right - 0.15], [p, PORCH.right - 0.15], [p, PORCH.left + 0.15], [e, PORCH.left + 0.15], [e, LOGGIA.n], [LOGGIA.a, LOGGIA.n], [LOGGIA.a, s], [w, s], [w, GYM_S], [GYM_E, GYM_S]], top: LOW_ROOF },
  { outline: rect(w, n, GYM_E, GYM_S), top: GYM_ROOF },
  { outline: rect(GYM_E, BAY.n, BAY.a, BAY.s), top: GYM_ROOF },
  { outline: rect(LOGGIA.a, LOGGIA.n, e, s), top: LOGGIA.floor },
  { outline: rect(BED.a0, BED.b0, BED.a1, BED.b1), top: BED.top },
  { outline: rect(CHEEK.a0 + 0.05, S + 0.2, CHEEK.a1 - 0.05, S + CHEEK.out - 0.06), top: CHEEK.top },
];

export interface Front { left: number; right: number; at(p: number, out?: number): AB }
export const HURON: Front = { left: S, right: N, at: (b, out = 0) => [E + out, b] };
export const HARBORD: Front = { left: E, right: W, at: (a, out = 0) => [a, N - out] };
export const CLASSIC: Front = { left: W, right: E, at: (a, out = 0) => [a, S + out] };
export const SEAM: Front = { left: N, right: S, at: (b, out = 0) => [W - out, b] };

export interface Hole { l: number; r: number; y0: number; y1: number }
export function around(l: number, r: number, y0: number, y1: number, holes: readonly Hole[]): Hole[] {
  const way = Math.sign(r - l), len = Math.abs(r - l), u = (p: number): number => Math.min(len, Math.max(0, (p - l) * way));
  const cuts = holes.map((h) => ({ u0: u(h.l), u1: u(h.r), y0: Math.max(y0, h.y0), y1: Math.min(y1, h.y1) })).filter((h) => h.u1 > h.u0 && h.y1 > h.y0);
  const ys = [...new Set([y0, y1, ...cuts.flatMap((h) => [h.y0, h.y1])])].sort((p, q) => p - q), out: Hole[] = [];
  let open = new Map<string, Hole>();
  ys.slice(1).forEach((top, i) => {
    const foot = ys[i]!, here = cuts.filter((h) => h.y0 < top - 1e-6 && h.y1 > foot + 1e-6).sort((p, q) => p.u0 - q.u0), next = new Map<string, Hole>();
    let at = 0;
    for (const h of [...here, { u0: len, u1: len }]) {
      if (h.u0 - at > 0.01) {
        const key = `${at.toFixed(3)} ${h.u0.toFixed(3)}`, piece = open.get(key) ?? { l: l + way * at, r: l + way * h.u0, y0: foot, y1: top };
        if (!open.has(key)) out.push(piece);
        piece.y1 = top; next.set(key, piece);
      }
      at = Math.max(at, h.u1);
    }
    open = next;
  });
  return out;
}
