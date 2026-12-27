import type { RoofPart } from '../../appearance/profile.ts';
import type { WallSurface } from '../../wall-surface.ts';
import { about, bayOf } from './baldwin-north-end.ts';
import { crown } from './baldwin-north-gables.ts';
import type { Half } from './baldwin-north-halves.ts';
import { bar, LINING, nearOnly, painted, range, type P3, type Pt, type Side } from './baldwin-north-pieces.ts';
import { groundLine, type Block, type GroundBay } from './henry-west-south-plan.ts';

export interface Brick { colour: string; mortar: string; kind?: WallSurface }
export type Rows = readonly (readonly [y0: number, y1: number])[];

export function groundBay(T: Half, q: GroundBay, wall: number) {
  const P = bayOf(T, groundLine(q, wall) as unknown as Parameters<typeof bayOf>[1]), at = (S: Side): Side => T.K.lift(S, 0.06);
  return { near: at(P.near), mid: at(P.mid), far: at(P.far), path: P.path };
}
export function buffArch(F: Side, p: number, q: number, y: number, rise: number, frame: string, red: string, buff: string, legs = 0.35): RoofPart[] {
  const s0 = Math.min(F.s(p), F.s(q)), s1 = Math.max(F.s(p), F.s(q)), U: Side = { F: F.F, s: (x) => x };
  return [
    ...crown(U, s0, s1, y, rise, frame, buff, { deep: 0.36, out: 0.05 }), ...crown(U, s0, s1, y, rise, frame, red, { deep: 0.23, out: 0.065 }),
    ...nearOnly([bar(F.F, (s0 + s1) / 2 - 0.07, (s0 + s1) / 2 + 0.07, y + rise, y + rise + 0.25, 0.07, buff), ...[[s0 - 0.24, s0 - 0.02], [s1 + 0.02, s1 + 0.24]].map(([a, b]) => bar(F.F, a!, b!, y - legs, y + 0.16, 0.035, buff))]),
  ];
}
export const quoins = (S: Side, at: number, k: 1 | -1, y0: number, y1: number, colour: string, first = 0): RoofPart[] => range(Math.floor((y1 - y0) / 0.37)).map((i) => bar(S.F, ...((): [number, number] => { const s = S.s(at), t = S.s(at + k * ((i + first) % 2 ? 0.23 : 0.4)); return [Math.min(s, t), Math.max(s, t)]; })(), y0 + i * 0.37, y0 + i * 0.37 + 0.35, 0.02, colour));
export const panel = (F: Side, p: number, q: number, y0: number, y1: number, colour: string, line: string): RoofPart[] => { const s0 = Math.min(F.s(p), F.s(q)), s1 = Math.max(F.s(p), F.s(q)), n = Math.round((s1 - s0) / 0.12); return nearOnly([bar(F.F, s0, s1, y0, y1, 0.015, line), ...range(n).map((i) => { const s = s0 + ((i + 0.5) * (s1 - s0)) / n; return bar(F.F, s - 0.04, s + 0.04, y0 + 0.02, y1 - 0.02, 0.035, colour); })]); };

export function ledge(T: Half, edge: readonly (readonly [d: number, b: number])[], wall: number, y: { y0: number; y1: number; high: number }, o: { trim: string; tiles: string; line?: string; lip?: string; soffit?: string }): RoofPart[] {
  const { H, X, K } = T, e = edge, first = e[0]!, last = e[e.length - 1]!, foot: P3[] = [[first[0], wall, 0], [last[0], wall, 0]], ring = (h: number, sink = 0): P3[] => [...e.map(([d, b]): P3 => [d, b - sink, h]), ...foot.map(([d, b]): P3 => [d, b, h])];
  const top: P3[] = [[first[0], wall, y.high], [last[0] - 0.2, wall, y.high]];
  return [
    H(o.trim, ...ring(y.y0), ...ring(y.y1 - 0.05)), H(o.soffit ?? LINING, ...ring(y.y0 - 0.03, 0.04), ...ring(y.y0 + 0.02, 0.04)), H(o.lip ?? o.tiles, ...ring(y.y1 - 0.06).map(([d, b, h]): P3 => [d, b + (b > wall ? 0.05 : 0), h]), ...ring(y.y1).map(([d, b, h]): P3 => [d, b + (b > wall ? 0.05 : 0), h])), H(o.tiles, ...ring(y.y1 - 0.01), ...top),
    ...(o.line ? nearOnly(e.slice(1).map((q, i) => { const p = e[i]!, r = top[0]!, s = top[1]!, t0 = Math.min(1, p[0] / last[0]), t1 = Math.min(1, q[0] / last[0]); return K.slates([([[p[0], p[1], y.y1], [q[0], q[1], y.y1], [r[0] + (s[0] - r[0]) * t1, wall, y.high], [r[0] + (s[0] - r[0]) * t0, wall, y.high]] as P3[]).map(([d, b, h]): P3 => [X(d), b, h])], 0.22, o.line!); })) : []),
  ];
}

export interface Behind { deck: string; rim: string; coat?: Brick; up?: number;  party?: boolean }
export function stepsBack(T: Half, blocks: readonly Block[], from: number, looks: readonly Behind[]): RoofPart[] {
  const { K, X, span } = T;
  return blocks.flatMap((q, i): RoofPart[] => {
    const L = looks[i] ?? looks[looks.length - 1]!, b1 = i ? blocks[i - 1]!.b : from, d0 = q.d0 ?? 0, [p, r] = span(d0, q.d1), y = q.top, up = L.up ?? 0.12, back = looks[i]?.coat;
    return [
      K.slab(p + 0.06, q.b + 0.06, r - 0.06, b1 - 0.02, y - 0.02, y + 0.05, L.deck), K.slab(p - 0.05, q.b - 0.05, r + 0.05, q.b + 0.12, y - 0.14, y + up, L.rim), K.slab(p - 0.05, q.b, p + 0.1, b1, y - 0.14, y + up, L.rim), K.slab(r - 0.1, q.b, r + 0.05, b1, y - 0.14, y + up, L.rim),
      ...(back ? [K.course(T.k > 0 ? [[X(q.d1), b1], [X(q.d1), q.b], [X(d0), q.b], ...(L.party ? [[X(d0), b1] as const] : [])] : [...(L.party ? [[X(d0), b1] as const] : []), [X(d0), q.b], [X(q.d1), q.b], [X(q.d1), b1]], 0, y - 0.1, 0.07, back.colour, back.kind ?? 'brick', back.mortar)] : []),
    ];
  });
}
export const rear = (T: Half, b: number, end: number, list: readonly (readonly [number, number, number, number?])[], out = 0.09): void => { const F = T.K.lift(T.backOf(0, end, b), out); for (const [d, y0, y1, w = 0.85] of list) T.K.sash(F, T.X(d - w / 2), T.X(d + w / 2), y0, y1); };
export const flank = (T: Half, d: number, list: readonly (readonly [number, number, number, number?])[], out = 0.03): void => { const F = T.K.lift(T.outside(d, -20, 20), out); for (const [b, y0, y1, w = 0.8] of list) T.K.sash(F, b - w / 2, b + w / 2, y0, y1); };
export const slanted = (F: Side, w: number): [number, number] => about(F, w / 2);
export const terrace = (T: Half, d0: number, b0: number, d1: number, b1: number, y: number, h: number, colour: string, o: { pitch?: number; width?: number } = {}): RoofPart[] => T.K.fence([[T.X(d0), b1, y], [T.X(d0), b0, y], [T.X(d1), b0, y], [T.X(d1), b1, y]], h, colour, { pitch: o.pitch ?? 0.14, width: o.width ?? 0.04 });
export const soil = (T: Half, d0: number, b0: number, d1: number, b1: number, colour = '#6a5c49'): RoofPart => T.slab(d0, b0, d1, b1, 0, 0.11, colour);
export function pierced(S: Side, p: number, q: number, y0: number, y1: number, colour: string, holes: string): RoofPart[] {
  const F = S.F, s0 = Math.min(S.s(p), S.s(q)), s1 = Math.max(S.s(p), S.s(q)), n = Math.round((s1 - s0) / 0.1), w = (s1 - s0) / n, m = (y0 + y1) / 2;
  return [
    F.solid([[s0, y0 + 0.08], [s1, y0 + 0.08], [s1, y1], [s0, y1]], -0.02, 0.02, colour), bar(F, s0, s1, y1 - 0.06, y1, 0.035, colour, -0.035), bar(F, s0, s1, y0 + 0.08, y0 + 0.13, 0.035, colour, -0.035),
    ...nearOnly([...range(n).map((i) => F.solid([[s0 + w * i + 0.008, y0 + 0.09], [s0 + w * (i + 1) - 0.008, y0 + 0.09], [s0 + w * (i + 0.5), y0]], -0.018, 0.018, colour)), ...painted(F, range(n).flatMap((i): Pt[][] => { const s = s0 + w * (i + 0.5), d = i % 2 ? 0.02 : -0.02; return [[y0 + 0.17, m - 0.02], [m + 0.03, y1 - 0.1]].map(([a, b]) => [[s - 0.018, a! + d * 0.6], [s + 0.018, a! + d * 0.6], [s + 0.018, b! + d * 0.6], [s - 0.018, b! + d * 0.6]]); }), holes, 0.028)]),
  ];
}
