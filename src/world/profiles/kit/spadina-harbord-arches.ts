import type { RoofPart } from '../../appearance/profile.ts';
import type { WallSurface } from '../../wall-surface.ts';
import { bar, nearOnly, range, ringStones, type Kit, type P3, type Pt, type Side } from './baldwin-north-pieces.ts';

export interface Arch { c: number; half: number; spring: number; top: number }
export interface Masonry { colour: string; kind: WallSurface; mortar: string }

export function archWall(S: Side, { c, half, spring, top }: Arch, y1: number, M: Masonry, deep = 0.32, out = 0.02): RoofPart[] {
  const F = S.F, s = S.s(c), rise = top - spring, n = 10, at = (i: number): Pt => { const t = (i * Math.PI) / n; return [s - half * Math.cos(t), spring + rise * Math.sin(t)]; }, m = 6, h = (y1 - spring) / m;
  return [
    ...range(n).map((i) => { const [s0, y0] = at(i), [s1, z] = at(i + 1); return F.solid([[s0, y0], [s1, z], [s1, y1], [s0, y1]], -deep, out - 0.012, M.colour); }),
    ...range(m).flatMap((i): RoofPart[] => {
      const lo = spring + h * i, x = lo >= top ? 0 : half * Math.sqrt(1 - ((lo - spring) / rise) ** 2);
      return (x < 0.02 ? [[s - half, s + half]] : [[s - half, s - x], [s + x, s + half]]).flatMap(([p, q]): RoofPart[] => (q! - p! < 0.05 ? [] : [{ type: 'wallCourse', path: [F.at(p!, out), F.at(q!, out)], y: lo, height: h, depth: 0.12, colour: M.colour, surface: M.kind, mortar: M.mortar, closed: false }]));
    }),
  ];
}
export function voussoirs(S: Side, { c, half, spring, top }: Arch, colours: readonly string[], o: { deep: number; k: number; rows?: number; out?: number; hood?: string }): RoofPart[] {
  const F = S.F, s = S.s(c), rise = top - spring, out = o.out ?? 0.09, gap = 0.03 / (half + o.deep), rows = o.rows ?? 1;
  const p = (g: number, q: number): Pt => [s - (half + g) * Math.cos(q), spring + (rise + g) * Math.sin(q)];
  return nearOnly([
    ...range(rows).flatMap((r) => range(o.k).map((i) => { const q0 = (Math.PI * i) / o.k + (i ? gap / 2 : 0), q1 = (Math.PI * (i + 1)) / o.k - (i < o.k - 1 ? gap / 2 : 0), g0 = r * (o.deep + 0.025), g1 = g0 + o.deep; return F.solid([p(g0, q0), p(g0, q1), p(g1, q1), p(g1, q0)], 0, out, colours[(i + r) % colours.length]!); })),
    ...(o.hood ? ringStones(F, s, 2 * (half + rows * (o.deep + 0.025)), spring, o.hood, { deep: 0.08, out: out + 0.05, k: 12, t0: 0, rise: rise + rows * (o.deep + 0.025) }) : []),
  ]);
}
export const porchBox = (K: Kit, a0: number, a1: number, b0: number, b1: number, floor: number, ceil: number, stone: string, lining: string): RoofPart[] => [K.slab(a0, b0, a1, b1, 0, floor, stone), K.slab(a0 - 0.02, b0, a1 + 0.02, b1 - 0.02, ceil, ceil + 0.12, lining)];
export const cheeks = (K: Kit, sides: readonly (readonly [a0: number, a1: number])[], b0: number, b1: number, y0: number, y1: number, colour: string): RoofPart[] =>
  sides.map(([a0, a1]) => K.hull(colour, ...[a0, a1].flatMap((a): P3[] => [[a, b0, 0], [a, b0, y0], [a, b0 + 0.35, y0], [a, b1, y1], [a, b1, 0]])));
export function timberRails(K: Kit, sides: readonly number[], b0: number, b1: number, floor: number, colour: string, foot = 0.2, h = 0.88): RoofPart[] {
  return sides.flatMap((a) => [
    ...[[b0 + 0.05, floor], [b1, foot]].map(([b, y]) => K.slab(a - 0.045, b! - 0.045, a + 0.045, b! + 0.045, 0, y! + h + 0.05, colour)), ...[h, h * 0.55, h * 0.16].map((u) => K.hull(colour, ...[a - 0.03, a + 0.03].flatMap((v): P3[] => [[v, b0, floor + u], [v, b1, foot + u], [v, b0, floor + u - 0.13], [v, b1, foot + u - 0.13]]))),
  ]);
}
export function cellar(S: Side, p: number, q: number, y0: number, y1: number, frame: string, glass: string, bars: string | false, n = 5): RoofPart[] {
  const s0 = Math.min(S.s(p), S.s(q)), s1 = Math.max(S.s(p), S.s(q)), F = S.F, w = (s1 - s0) / n;
  return [bar(F, s0, s1, y0, y1, 0.1, frame), bar(F, s0 + 0.07, s1 - 0.07, y0 + 0.06, y1 - 0.06, 0.115, glass), ...(bars ? nearOnly(range(n).map((i) => bar(F, s0 + w * (i + 0.5) - 0.015, s0 + w * (i + 0.5) + 0.015, y0 - 0.02, y1 + 0.06, 0.19, bars, 0.15))) : [])];
}
export const lintel = (S: Side, p: number, q: number, y: number, h: number, colour: string, over = 0.16, out = 0.06): RoofPart => bar(S.F, Math.min(S.s(p), S.s(q)) - over, Math.max(S.s(p), S.s(q)) + over, y + 0.02, y + h, out, colour);
