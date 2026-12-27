import type { RoofPart } from '../../appearance/profile.ts';
import { crown, turned } from './baldwin-north-gables.ts';
import { GLASS, nearOnly, painted, range, stroke, type Face, type Kit, type P3, type Pt, type Side } from './baldwin-north-pieces.ts';
import type { AB } from './baldwin-north-plan.ts';
import { frieze } from './baldwin-south-pieces.ts';
import { canted, timbers } from './cecil-south-row.ts';
import type { GabledKit, Peak, Skin, Tiles } from './huron-gabled.ts';

export interface BayStyle {
  half: number; side: number; at?: number;
  frame: string; sill?: string | false;
  stone?: string; arch?: readonly [fill: string, ring: string | false];
  rail?: number; lights?: number;
}
export function bayLights(K: Kit, path: readonly AB[], rows: readonly (readonly [number, number])[], o: BayStyle, out = 0.09): RoofPart[] {
  const { near, mid, far } = canted(K, path, out), c = o.at ?? (path[1]![0] + path[2]![0]) / 2;
  const one = (S: Side, m: number, w: number, y0: number, y1: number, lights?: number): RoofPart[] => {
    K.sash(S, m - w, m + w, y0, y1, { frame: o.frame, sill: o.sill, rail: o.rail, lights });
    return o.arch ? crown(S, m - w - 0.04, m + w + 0.04, y1, 0.12, o.arch[0], o.arch[1], { deep: 0.18, out: 0.06 }) : o.stone ? nearOnly([K.on(S, m - w - 0.12, m + w + 0.12, y1 + 0.03, y1 + 0.27, 0.05, o.stone)]) : [];
  };
  return rows.flatMap(([y0, y1]) => [...one(mid, c, o.half, y0, y1, o.lights), ...(o.side ? [near, far].flatMap((S) => one(S, S.F.length / 2, o.side, y0, y1)) : [])]);
}
export const gableFace = (K: Kit, g: Peak, b: number, t = 0.06): Side => K.lift(K.front(g.a - g.half, g.a + g.half, b), t);
export function filling(K: Kit, g: Peak, b: number, y0: number, y1: number, colour: string, o: { edge?: number; out?: number; from?: number } = {}): RoofPart {
  const F = gableFace(K, g, b, 0), m = (g.y - g.foot) / g.half, w = (y: number): number => Math.max(0.03, (g.y - (o.edge ?? 0.2) - y) / m), c = F.s(g.a);
  return F.F.solid([[c - w(y0), y0], [c + w(y0), y0], [c + w(y1), y1], [c - w(y1), y1]], o.from ?? 0, o.out ?? 0.05, colour);
}
export const sticks = (K: Kit, g: Peak, b: number, list: readonly (readonly [number, number, number, number, number])[], colour: string, t = 0.06, out = 0.05): RoofPart[] => timbers(gableFace(K, g, b, t), list.flatMap(([x0, y0, x1, y1, w]) => ([[g.a + x0, y0, g.a + x1, y1, w], [g.a - x0, y0, g.a - x1, y1, w]] as const)), out, colour);
export function medallion(S: Side, a: number, y: number, r: number, ring: string, field: string): RoofPart[] {
  const s = S.s(a), at = (q: number): Pt[] => range(10).map((i) => [s + q * Math.cos(i * 0.6283), y + q * Math.sin(i * 0.6283)]);
  return [S.F.solid(at(r), -0.03, 0.05, ring), ...nearOnly(painted(S.F, [at(r * 0.68)], field, 0.056))];
}
export function skirt(K: Kit, path: readonly AB[], wall: number, y0: number, y1: number, t: Tiles, trim: string): RoofPart[] {
  const [p, q, r, s] = path as readonly [AB, AB, AB, AB], e = 0.22, foot: P3[] = [[p[0] - e * 0.6, wall, y0], [q[0] - e * 0.4, q[1] + e, y0], [r[0] + e * 0.4, r[1] + e, y0], [s[0] + e * 0.6, wall, y0]], top: P3[] = [[q[0] - 0.05, wall, y1], [r[0] + 0.05, wall, y1]];
  return [K.hull(t.tiles, ...foot, ...top, ...foot.map(([a, b]): P3 => [a, b, y0 - 0.06])), K.slates([[foot[0]!, foot[1]!, top[0]!], [foot[1]!, foot[2]!, top[1]!, top[0]!], [foot[2]!, foot[3]!, top[1]!]], 0.16, t.line), K.course(path, y0 - 0.24, y0 - 0.04, 0.17, trim)];
}
export interface GabledPorch { a: number; half: number; foot: number; y: number; b: number; cols: readonly number[] }
export function gabledPorch(K: Kit, P: GabledPorch, wall: number, base: number, white: string, t: Tiles, o: { lattice?: string; r?: number; square?: boolean } = {}): RoofPart[] {
  const { a, half, foot, y, b } = P, f = b + 0.28, m = (y - foot) / half, c0 = P.cols[0]!, c1 = P.cols[P.cols.length - 1]!, beam = foot - 0.24, w = half - 0.32, F = K.front(a - w, a + w, b), r = o.r ?? 0.08, up = (x: number): number => foot + m * (half - Math.abs(x)) - 0.14, n = Math.round((w * 2) / 0.17);
  return [
    ...K.pitched('b', a, a - half, a + half, wall, f, y, foot, t.tiles, t.line, { thick: 0.09, pitch: 0.17 }), ...K.barge(a - half, a + half, foot, [a, y], f + 0.04, white, 0.2, 0.06), K.slab(c0 - 0.1, b - 0.16, c1 + 0.1, b, beam, foot - 0.03, white), ...[c0 - 0.07, c1 + 0.07].map((p) => K.slab(p - 0.05, wall, p + 0.05, b - 0.1, beam, foot - 0.03, white)),
    F.F.solid([[w - (w - 0.1), foot - 0.05], [w + (w - 0.1), foot - 0.05], [w, up(0) - 0.06]], -0.09, -0.05, o.lattice ?? '#6f6c66'), K.slab(a - w, b - 0.1, a + w, b, foot - 0.08, foot + 0.05, white),
    ...nearOnly([...range(n - 1).map((i) => { const x = -w + ((i + 1) * w * 2) / n, h = up(x); return h - foot < 0.16 ? null : K.on(F, a + x - 0.018, a + x + 0.018, foot, h, 0.0, white, -0.06); }).filter((p): p is RoofPart => p !== null), ...range(Math.floor((y - foot) / 0.17)).map((i) => { const v = foot + 0.17 * (i + 1), x = half - (v + 0.14 - foot) / m; return x < 0.12 ? null : K.on(F, a - x, a + x, v - 0.018, v + 0.018, 0.0, white, -0.06); }).filter((p): p is RoofPart => p !== null)]),
    ...P.cols.slice(1).flatMap((q, i) => frieze(K.lift(K.front(c0 - 0.1, c1 + 0.1, b), -0.08), P.cols[i]! + r, q - r, beam - 0.3, beam + 0.02, white, { pitch: 0.085, bracket: 0.2 })),
    ...P.cols.flatMap((q) => (o.square ? [K.slab(q - r, b - 0.08 - r, q + r, b - 0.08 + r, base, beam + 0.02, white)] : [...turned(K, q, b - 0.08, [[base, r * 1.35], [base + 0.1, r * 1.1], [beam - 0.1, r * 0.85], [beam + 0.02, r * 1.3]], white, 10)])),
  ];
}
export const cheek = (K: Kit, a: number, w: number, b0: number, b1: number, y0: number, y1: number, colour: string, cap: string): RoofPart[] => {
  const n = 4, y = (t: number): number => y1 + (y0 - y1) * (1 - t) ** 1.9, at = (t: number): number => b0 + (b1 - b0) * t;
  return range(n).flatMap((i) => { const t = i / n, u = (i + 1) / n, q = (g: number, lo: boolean): P3[] => [t, u].flatMap((v) => [a - w / 2 - g, a + w / 2 + g].flatMap((p): P3[] => [[p, at(v), y(v)], [p, at(v), lo ? 0 : y(v) - 0.09]])); return [K.hull(colour, ...q(0, true)), K.hull(cap, ...q(0.05, false).map(([p, b, h]): P3 => [p, b, h + 0.02]))]; });
};
export function archway(F: Face, s0: number, s1: number, spring: number, beam: number, colour: string, t0 = -0.05, t1 = 0): RoofPart[] {
  const c = (s0 + s1) / 2, w = (s1 - s0) / 2, h = beam - 0.05 - spring, n = 5, at = (i: number): Pt => { const t = (i * Math.PI) / 2 / n; return [w * Math.cos(t), spring + h * Math.sin(t)]; };
  return ([-1, 1] as const).flatMap((k) => range(n).map((i) => { const [x0, y0] = at(i), [x1, y1] = at(i + 1); return F.solid([[c + k * x0, y0], [c + k * x0, beam], [c + k * x1, beam], [c + k * x1, y1]], t0, t1, colour); }));
}
export const bands = (K: Kit, path: readonly AB[], list: readonly (readonly [y0: number, y1: number])[], colour: string, out = 0.105): RoofPart[] => list.map(([y0, y1]) => K.course(path, y0, y1, out, colour));
export const doubleDoor = (K: Kit, S: Side, p: number, q: number, y0: number, y1: number, light: number, frame: string, leaf: string): RoofPart[] => {
  const c = (p + q) / 2, top = y1 - light;
  return [K.on(S, p, q, y0, y1, 0.05, frame), K.on(S, p + 0.08, q - 0.08, y0 + 0.02, top - 0.05, 0.08, leaf), ...nearOnly([K.on(S, c - 0.012, c + 0.012, y0 + 0.02, top - 0.06, 0.088, GLASS), ...[c - (q - p) / 4 + 0.03, c + (q - p) / 4 - 0.03].map((m) => K.on(S, m - (q - p) * 0.13, m + (q - p) * 0.13, y0 + 0.95, top - 0.2, 0.09, GLASS)), ...(light ? [K.on(S, p + 0.1, q - 0.1, top + 0.03, y1 - 0.08, 0.07, GLASS)] : [])])];
};
export const front = (T: GabledKit, a0: number, a1: number, wall: number, path: readonly AB[] | undefined, top: number, bayTop: number, s: Skin): RoofPart[] => [T.skin([[a0, wall], ...(path ?? []), [a1, wall]], 0, top, s), ...(path ? [T.skin(path, top - 0.05, bayTop, s)] : [])];
export { stroke };
