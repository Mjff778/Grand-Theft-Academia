import type { RoofPart } from '../../appearance/profile.ts';
import type { WallSurface } from '../../wall-surface.ts';
import { bar, nearOnly, range, type Kit, type P3, type Side } from './baldwin-north-pieces.ts';
import type { AB } from './baldwin-north-plan.ts';
import type { Bayed } from './cecil-north-plan.ts';
import { canted } from './cecil-south-row.ts';
import { peak, verge } from './spadina-crescent-pieces.ts';

export interface BayLook {
  brick: string; mortar: string; kind: WallSurface;
  stone: string; sill: string; frame: string; board: string; tiles: string; line: string;
  crest: { colour: string; kind: WallSurface; line: string };
}
export function bayHouse(K: Kit, h: Bayed, look: BayLook) {
  const [p, q, r, s] = h.bay, G = h.gable, { near, mid, far } = canted(K, h.bay, 0.03), m = (G.y - G.foot) / G.half, ln = near.F.length, lf = far.F.length;
  const pane = (S: Side, u: number, v: number, y0: number, y1: number, o: { lintel?: number; transom?: number; surround?: string } = {}): RoofPart[] => {
    K.sash(S, u, v, y0, y1, { rail: o.transom ? 0 : 0.5, frame: look.frame, sill: look.sill });
    return [K.on(S, u - 0.13, v + 0.13, y1 + 0.03, y1 + 0.03 + (o.lintel ?? 0.26), 0.05, look.stone), ...(o.surround ? [K.on(S, u - 0.1, v + 0.1, y0 - 0.02, y1 + 0.06, 0.02, o.surround)] : []), ...(o.transom ? [K.on(S, u, v, o.transom - 0.05, o.transom + 0.05, 0.1, look.frame, 0)] : [])];
  };
  function bay(o: { low: readonly [number, number]; high: readonly [number, number]; w: number; n: number; transom?: number; surround?: string; lines?: readonly number[]; lintel?: number }): RoofPart[] {
    const c = (q[0] + r[0]) / 2;
    return [
      ...([o.low, o.high] as const).flatMap(([y0, y1], i) => { const t = { lintel: o.lintel, surround: o.surround, ...(i === 0 && o.transom ? { transom: o.transom } : {}) }; return [...pane(mid, c - o.w, c + o.w, y0, y1, t), ...pane(near, ln / 2 - o.n, ln / 2 + o.n, y0, y1, t), ...pane(far, lf / 2 - o.n, lf / 2 + o.n, y0, y1, t)]; }),
      ...nearOnly((o.lines ?? []).map((y) => K.course([p, q, r, s], y, y + 0.1, 0.035, look.stone))),
    ];
  }
  function hood(y: number, colour: string, tiles: string, o: { peak?: number } = {}): RoofPart[] {
    const F = K.front(q[0], r[0], q[1]), a = q[0] - 0.25, b = r[0] + 0.25, c = (a + b) / 2, up = y + (o.peak ?? 0.36), e = q[1];
    return [
      K.course([p, q, r, s], y - 0.2, y - 0.06, 0.12, colour), K.course([p, q, r, s], y - 0.07, y + 0.03, 0.26, colour), K.course([p, q, r, s], y + 0.02, y + 0.07, 0.24, tiles),
      K.hull(colour, [a, e + 0.24, y], [b, e + 0.24, y], [c, e + 0.24, up], [a, e, y], [b, e, y], [c, e, up]), K.hull(tiles, [a - 0.1, e + 0.3, y + 0.03], [c, e + 0.3, up + 0.03], [c, e, up + 0.03], [a - 0.1, e, y + 0.03], [a - 0.1, e + 0.3, y + 0.08], [c, e + 0.3, up + 0.08], [c, e, up + 0.08], [a - 0.1, e, y + 0.08]),
      K.hull(tiles, [b + 0.1, e + 0.3, y + 0.03], [c, e + 0.3, up + 0.03], [c, e, up + 0.03], [b + 0.1, e, y + 0.03], [b + 0.1, e + 0.3, y + 0.08], [c, e + 0.3, up + 0.08], [c, e, up + 0.08], [b + 0.1, e, y + 0.08]), ...nearOnly([bar(F.F, F.F.length / 2 - 0.3, F.F.length / 2 + 0.3, y + 0.08, y + 0.14, 0.27, tiles)]),
    ];
  }
  function crest(o: { over?: number; deep?: number; brackets?: string | false; back?: number; lining?: string } = {}): RoofPart[] {
    const v = o.over ?? 0.3, e = G.b + v, back = o.back ?? h.back - 0.6, L = G.a - G.half, R = G.a + G.half, inset = 0.16, w = G.half - inset;
    const bracket = (k: 1 | -1): RoofPart[] => {
      const a = G.a + k * (G.half - 0.34), y1 = G.foot + 0.12, y0 = y1 - 0.95, d0 = h.wall + 0.45, at = (t: number): readonly [number, number] => { const u = (t * Math.PI) / 2; return [d0 + (G.b + 0.05 - d0) * (1 - Math.cos(u)), y0 + (y1 - y0) * Math.sin(u)]; };
      return nearOnly([...range(4).map((i) => { const [b0, u0] = at(i / 4), [b1, u1] = at((i + 1) / 4); return K.hull(o.brackets as string, ...[a - 0.05, a + 0.05].flatMap((x): P3[] => [[x, b0, u0], [x, b1, u1], [x, b0, Math.min(y1, u0 + 0.2)], [x, b1, Math.min(y1, u1 + 0.16)]])); }), K.slab(a - 0.06, d0 - 0.08, a + 0.06, d0 + 0.06, y0 - 0.18, y1, o.brackets as string)]);
    };
    return [
      ...([[L, -1], [R, 1]] as const).flatMap(([a]) => K.slope([[a, e, G.foot], [G.a, e, G.y], [G.a, back, G.y], [a, back, G.foot]], look.tiles, look.line, 0.14)),
      K.hull(look.crest.colour, [G.a - w, G.b, G.foot], [G.a + w, G.b, G.foot], [G.a, G.b, G.y - 0.2], [G.a - w, back, G.foot], [G.a + w, back, G.foot], [G.a, back, G.y - 0.2]), K.slab(L + 0.1, h.wall - 0.1, R - 0.1, G.b + 0.02, G.foot - 0.16, G.foot + 0.06, look.board),
      ...peak(K, [L, G.b], [R, G.b], { at: G.a, half: G.half, foot: G.foot, y: G.y }, G.foot + 0.05, look.crest.colour, look.crest.kind, look.crest.line, 0.03), ...verge(K, G.a, G.half + 0.03, G.foot, G.y, e + 0.05, G.b, look.board, o.deep ?? 0.3, o.lining), ...(o.brackets ? [...bracket(-1), ...bracket(1)] : []),
    ];
  }
  function apron(a0: number, a1: number, gutter: string, o: { tiles?: string; line?: string } = {}): RoofPart[] {
    const e = h.wall + 0.28;
    return [K.hull(o.tiles ?? look.tiles, ...[a0, a1].flatMap((a): P3[] => [[a, e, h.eave], [a, e, h.eave - 0.14], [a, h.back - 0.05, h.eave - 0.14], [a, h.back - 0.05, h.flat + 0.1], [a, h.back + 0.1, h.flat + 0.1]])), K.slates([[[a0, e, h.eave], [a1, e, h.eave], [a1, h.back + 0.1, h.flat + 0.1], [a0, h.back + 0.1, h.flat + 0.1]]], 0.2, o.line ?? look.line), K.gutter(a0, a1, e, h.eave + 0.02, gutter), K.slab(a0, h.wall - 0.02, a1, e - 0.02, h.eave - 0.24, h.eave - 0.12, look.board)];
  }
  return { near, mid, far, pane, bay, hood, crest, apron, m };
}
export const hung = (K: Kit, path: readonly AB[], back: number, y0: number, y1: number, colour: string): RoofPart => K.prism([...path, [path[path.length - 1]![0], back], [path[0]![0], back]], y0, y1, colour);
export function spandrel(S: Side, p: number, q: number, spring: number, top: number, wall: readonly [p: number, q: number], colour: string, rim: string, o: { rise?: number; t0?: number; t1?: number } = {}): RoofPart[] {
  const s0 = Math.min(S.s(p), S.s(q)), s1 = Math.max(S.s(p), S.s(q)), w0 = Math.min(S.s(wall[0]), S.s(wall[1])), w1 = Math.max(S.s(wall[0]), S.s(wall[1])), c = (s0 + s1) / 2, r = (s1 - s0) / 2, rise = o.rise ?? r, k = 8, t0 = o.t0 ?? -0.22, t1 = o.t1 ?? 0;
  const at = (i: number, g = 0): readonly [number, number] => { const t = (i * Math.PI) / k; return [c - (r + g) * Math.cos(t), spring + (rise + g) * Math.sin(t)]; };
  return [
    ...range(k).map((i) => { const a = at(i), b = at(i + 1); return S.F.solid([a, b, [b[0], top], [a[0], top]], t0, t1, colour); }), ...(s0 - w0 > 0.02 ? [bar(S.F, w0, s0, spring - 0.02, top, t1, colour, t0)] : []), ...(w1 - s1 > 0.02 ? [bar(S.F, s1, w1, spring - 0.02, top, t1, colour, t0)] : []),
    ...nearOnly(range(k).map((i) => S.F.solid([at(i, 0.01), at(i + 1, 0.01), at(i + 1, 0.13), at(i, 0.13)], t1 - 0.02, t1 + 0.05, rim))),
  ];
}
