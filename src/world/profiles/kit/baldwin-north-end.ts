import type { RoofPart } from '../../appearance/profile.ts';
import type { WallSurface } from '../../wall-surface.ts';
import { endWall, gable, mainRoof, turned, type Slopes } from './baldwin-north-gables.ts';
import type { Half } from './baldwin-north-halves.ts';
import { bar, disc, GLASS, LINING, nearOnly, painted, range, type P3, type Side } from './baldwin-north-pieces.ts';
import type { AB } from './baldwin-north-plan.ts';
import type { Bay } from './baldwin-north-end-plan.ts';

export const TRIM = '#bcbbb3', IVORY = '#aeaa9a';
export interface Tiles { tiles: string; line: string }

export function bayOf(h: Half, q: Bay): { near: Side; mid: Side; far: Side; path: AB[] } {
  const free = (p: AB, r: AB): Side => { const [l, m] = h.line(p, r); return { F: h.K.side(l!, m!).F, s: (x) => x }; }, [l, m] = h.line(q[1], q[2]);
  return { near: free(q[0], q[1]), mid: h.K.side(l!, m!), far: free(q[2], q[3]), path: h.line(...q) };
}
export const about = (S: Side, w: number, off = 0): [number, number] => [S.F.length / 2 + off - w, S.F.length / 2 + off + w];

export interface Peak { d: number; half: number; y: number; foot: number }
export interface GabledRoof extends Tiles { S: Slopes; end: number; from?: number; G: Peak; b: number; y0: number; wall: readonly [number, number]; over: number; board: string; deep: number; gutter: string; free?: { over: number; b0: number; b1: number; y0: number; colour?: string; kind?: WallSurface; mortar?: string } }
export function gabledRoof(h: Half, R: GabledRoof): RoofPart[] {
  const { K, X, span, slab } = h, { S, G, free: f, end } = R, over = f?.over ?? 0, out = end + over, start = R.from === undefined ? 0 : R.from - over, [p, q] = span(start, out), e = S.front[0], y = S.front[1], v = R.b + R.over;
  const eaves = (d0: number, d1: number): RoofPart[] => (d1 - d0 < 0.1 ? [] : [slab(d0, R.S.front[0] - 0.7, d1, e - 0.02, y - 0.24, y - 0.13, TRIM), slab(d0, R.S.front[0] - 0.7, d1, e - 0.04, y - 0.26, y - 0.24, LINING), slab(d0, e - 0.04, d1, e, y - 0.24, y + 0.02, TRIM), K.gutter(...span(d0, d1), e, y + 0.03, R.gutter)]);
  const m = (G.y - G.foot) / G.half, ends: readonly (readonly [number, 1 | -1])[] = f ? [[end, 1], ...(R.from === undefined ? [] : [[R.from, -1] as const])] : [];
  return [
    ...mainRoof(K, p, q, S, R.tiles, R.line, [...span(G.d - G.half, G.d + G.half), Math.min(R.b, e - 0.32) - 0.1]), ...ends.flatMap(([d, j]) => endWall(K, X(d), (h.k * j) as 1 | -1, f!.b0, f!.b1, f!.y0, S, { out: 0.02, colour: f!.colour, kind: f!.kind, mortar: f!.mortar })),
    ...gable(K, { a: X(G.d), half: G.half, y: G.y, foot: G.foot }, R.b, R.y0, span(...R.wall), S, R.tiles, R.line, R.over), ...K.barge(...span(G.d - G.half - 0.03, G.d + G.half + 0.03), G.foot - 0.02, [X(G.d), G.y + 0.02], v + 0.05, R.board, R.deep),
    ...([-1, 1] as const).flatMap((j): RoofPart[] => [h.H('#b7b8b6', ...[R.b - 0.02, v].flatMap((b): P3[] => [0.15, 0.18].flatMap((t): P3[] => [[G.d, b, G.y - t], [G.d + j * (G.half - 0.04), b, G.y - t - m * (G.half - 0.04)]]))), slab(G.d + j * (G.half - 0.06) - 0.08, R.b, G.d + j * (G.half - 0.06) + 0.08, v + 0.04, G.foot - R.deep, G.foot - 0.12, R.board)]),
    ...eaves(start, G.d - G.half - 0.08), ...eaves(G.d + G.half + 0.08, out),
    ...ends.flatMap(([d1, i]) => ([[S.front, 1], [S.back, -1]] as const).map(([[b, t], j]) => h.H(TRIM, ...[d1 + i * over, d1 + i * (over + 0.05)].flatMap((d): P3[] => [[d, b + j * 0.02, t + 0.01], [d, S.ridge[0], S.ridge[1] + 0.02], [d, b + j * 0.02, t - 0.18], [d, S.ridge[0], S.ridge[1] - 0.2]])))),
  ];
}
export const key = (S: Side, at: number, y0: number, y1: number, colour: string, w = 0.13): RoofPart => { const s = S.s(at); return S.F.solid([[s - w * 0.72, y0], [s + w * 0.72, y0], [s + w, y1], [s - w, y1]], -0.03, 0.09, colour); };

export function tall(h: Half, S: Side, p: number, q: number, y0: number, y1: number, o: { transom: number; rail?: number; frame: string; plate?: string | false; sill?: string | false; stained?: boolean; lintel?: string }): RoofPart[] {
  const { K } = h, F = S.F, s0 = Math.min(S.s(p), S.s(q)), s1 = Math.max(S.s(p), S.s(q)), t = o.transom, c = (s0 + s1) / 2, u = s0 + 0.09, v = s1 - 0.09, z0 = t + 0.06, z1 = y1 - 0.09, z = (z0 + z1) / 2, r = Math.min(z1 - z0, v - u) * 0.34;
  K.sash(S, p, q, y0, y1, { rail: o.rail ? (o.rail - y0) / (y1 - y0) : 0, frame: o.frame, sill: o.sill });
  return [
    bar(F, s0, s1, t - 0.05, t + 0.05, 0.1, o.frame, 0), ...(o.plate ? [bar(F, s0 - 0.08, s1 + 0.08, y0 - 0.02, y1 + 0.08, 0.02, o.plate)] : []), ...(o.lintel ? [bar(F, s0 - 0.1, s1 + 0.1, y1 + 0.06, y1 + 0.36, 0.06, o.lintel)] : []),
    ...(o.stained ? nearOnly([
      ...painted(F, [[[u, z0], [v, z0], [v, z1], [u, z1]]], '#47594c', 0.045), ...painted(F, [[[c - r * 1.5, z], [c, z - r * 1.25], [c + r * 1.5, z], [c, z + r * 1.25]]], '#6d7b83', 0.05), ...painted(F, [disc(c, z, r * 0.62, 6)], '#6b3b3c', 0.055),
      ...[u + (v - u) * 0.2, v - (v - u) * 0.2].map((s) => bar(F, s - 0.008, s + 0.008, z0, z1, 0.055, '#26282a', 0.03)),
    ]) : []),
  ];
}
export const stepped = (S: Side, p: number, q: number, y: number, colour: string): RoofPart[] => { const s0 = Math.min(S.s(p), S.s(q)), s1 = Math.max(S.s(p), S.s(q)), w = (s1 - s0) / 4; return nearOnly([bar(S.F, s0 - 0.12, s1 + 0.12, y, y + 0.22, 0.045, colour), bar(S.F, s0 + w, s1 - w, y + 0.22, y + 0.34, 0.045, colour), bar(S.F, s0 + w * 1.5, s1 - w * 1.5, y - 0.02, y + 0.3, 0.055, colour)]); };
export const dentils = (S: Side, p: number, q: number, y0: number, y1: number, colour: string, pitch = 0.16, out = 0.05): RoofPart[] => { const s0 = Math.min(S.s(p), S.s(q)), s1 = Math.max(S.s(p), S.s(q)), n = Math.round((s1 - s0) / pitch); return nearOnly(range(n).map((i) => { const s = s0 + ((i + 0.5) * (s1 - s0)) / n; return bar(S.F, s - pitch * 0.3, s + pitch * 0.3, y0, y1, out, colour); })); };

export interface Lid extends Tiles { d0: number; d1: number; edge: number; wall: number; low: number; high: number; hip0?: number; hip1?: number; trim: string; lining?: string; fascia?: number; gutter?: string; slates?: number }
export function lid(h: Half, L: Lid): RoofPart[] {
  const { H, K, X, slab, span } = h, h0 = L.hip0 ?? 0, h1 = L.hip1 ?? 0, deep = L.fascia ?? 0.16, { d0, d1, edge: e, wall: w, low, high } = L, top: P3[] = [[d0, e, low], [d1, e, low], [d1 - h1, w, high], [d0 + h0, w, high]], place = (q: P3[]): P3[] => q.map(([d, b, y]) => [X(d), b, y]);
  const cheeks: P3[][] = [...(h0 ? [[[d0, e, low], [d0 + h0, w, high], [d0, w, low]] as P3[]] : []), ...(h1 ? [[[d1, e, low], [d1, w, low], [d1 - h1, w, high]] as P3[]] : [])];
  return [
    H(L.tiles, ...top, [d0, w, low], [d1, w, low], [d0, e, low - 0.05], [d1, e, low - 0.05], [d0, w, low - 0.05], [d1, w, low - 0.05]), K.slates([place(top), ...cheeks.map(place)], L.slates ?? 0.17, L.line),
    slab(d0, e - 0.06, d1, e + 0.01, low - deep, low - 0.04, L.trim), slab(d0, w, d0 + 0.07, e - 0.05, low - deep, low - 0.04, L.trim), slab(d1 - 0.07, w, d1, e - 0.05, low - deep, low - 0.04, L.trim), slab(d0 + 0.05, w, d1 - 0.05, e - 0.05, low - deep + 0.02, low - deep + 0.06, L.lining ?? LINING),
    ...(L.gutter ? [K.gutter(...span(d0, d1), e + 0.01, low, L.gutter)] : []),
  ];
}
export const pier = (h: Half, d: number, b: number, w: number, y1: number, colour: string, seam: string, cap: string, kind: WallSurface = 'brick', stone = 0.13): RoofPart[] => {
  const a = h.X(d), r = w / 2; return [h.K.block4(a - r, b - r, a + r, b + r, 0, y1 - stone, colour, kind, seam), h.K.slab(a - r - 0.05, b - r - 0.05, a + r + 0.05, b + r + 0.05, y1 - stone, y1, cap)];
};
export const stub = (h: Half, d: number, b: number, y0: number, y1: number, r: number, colour: string): RoofPart[] => { const l = y1 - y0; return [...turned(h.K, h.X(d), b, [[y0, r * 1.45], [y0 + l * 0.1, r * 1.4], [y0 + l * 0.14, r * 1.05], [y0 + l * 0.78, r * 0.85], [y0 + l * 0.82, r * 1.2], [y0 + l * 0.9, r * 1.25]], colour, 8), h.K.slab(h.X(d) - r * 1.4, b - r * 1.4, h.X(d) + r * 1.4, b + r * 1.4, y1 - l * 0.11, y1, colour)]; };
export const column = (h: Half, d: number, b: number, y0: number, y1: number, r: number, colour: string): RoofPart[] => [...turned(h.K, h.X(d), b, [[y0, r * 1.05], [y1 - 0.16, r * 0.82], [y1 - 0.13, r * 1.05], [y1 - 0.08, r * 1.15]], colour, 8), h.K.slab(h.X(d) - r * 1.2, b - r * 1.2, h.X(d) + r * 1.2, b + r * 1.2, y1 - 0.09, y1, colour), h.K.slab(h.X(d) - r * 1.25, b - r * 1.25, h.X(d) + r * 1.25, b + r * 1.25, y0, y0 + 0.08, colour)];
export const square = (h: Half, d: number, b: number, y0: number, y1: number, r: number, colour: string): RoofPart[] => { const a = h.X(d), box = (q: number, p0: number, p1: number): RoofPart => h.K.slab(a - q, b - q, a + q, b + q, p0, p1, colour); return [box(r, y0, y1), box(r * 1.35, y1 - 0.12, y1), box(r * 1.3, y0, y0 + 0.1)]; };
export const wing = (h: Half, d: number, b0: number, b1: number, y0: number, high: number, low: number, colour: string): RoofPart[] => range(5).map((i) => {
  const at = (t: number): P3 => [0, b0 + (b1 - b0) * t, low + (high - low) * (1 - t) ** 2.2], [, u, y] = at(i / 5), [, v, z] = at((i + 1) / 5);
  return h.H(colour, ...[d - 0.03, d + 0.03].flatMap((q): P3[] => [[q, u, y0], [q, v, y0], [q, u, y], [q, v, z]]));
});
export const flat = (h: Half, d0: number, b0: number, d1: number, b1: number, y: number, deck: string, rim: string): RoofPart[] => [
  h.slab(d0 + 0.1, b0 + 0.1, d1 - 0.1, b1 - 0.1, y - 0.02, y + 0.04, deck), h.slab(d0 - 0.04, b0 - 0.04, d1 + 0.04, b0 + 0.14, y - 0.12, y + 0.16, rim), h.slab(d0 - 0.04, b1 - 0.14, d1 + 0.04, b1 + 0.04, y - 0.12, y + 0.16, rim), h.slab(d0 - 0.04, b0, d0 + 0.14, b1, y - 0.12, y + 0.16, rim), h.slab(d1 - 0.14, b0, d1 + 0.04, b1, y - 0.12, y + 0.16, rim),
];
export const skylight = (h: Half, S: Slopes, side: 'front' | 'back', d0: number, d1: number, y0: number, y1: number, frame: string): RoofPart[] => {
  const [b, y] = S[side], at = (v: number): number => b + ((v - y) / (S.ridge[1] - y)) * (S.ridge[0] - b), pane = (g: number, t: number): P3[] => [[d0 + g, at(y0 + g), y0 + g + t], [d1 - g, at(y0 + g), y0 + g + t], [d1 - g, at(y1 - g), y1 - g + t], [d0 + g, at(y1 - g), y1 - g + t]];
  return [h.H(frame, ...pane(0, 0.12), ...pane(0, -0.06)), h.H(GLASS, ...pane(0.06, 0.14), ...pane(0.06, 0.02))];
};
