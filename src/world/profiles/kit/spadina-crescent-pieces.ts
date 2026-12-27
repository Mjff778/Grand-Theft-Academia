import type { RoofPart } from '../../appearance/profile.ts';
import type { WallSurface } from '../../wall-surface.ts';
import { bar, GLASS, LINING, nearOnly, painted, range, ringStones, type Kit, type P3, type Pt, type Side } from './baldwin-north-pieces.ts';
import type { AB } from './baldwin-north-plan.ts';
import type { Cut } from './spadina-crescent-plan.ts';
import { archOutline } from './stonework.ts';

export const FLAT = '#55565a';

export function cutRoof(K: Kit, { eaves: [a0, b0, a1, b1], y0, deck: [c0, d0, c1, d1], y1 }: Cut, tiles: string, line: string, deck = FLAT, open: { west?: boolean; east?: boolean } = {}): RoofPart[] {
  const low: P3[] = [[a0, b0, y0], [a1, b0, y0], [a1, b1, y0], [a0, b1, y0]], top: P3[] = [[c0, d0, y1], [c1, d0, y1], [c1, d1, y1], [c0, d1, y1]];
  const faces = range(4).filter((i) => !(i === 1 && open.east) && !(i === 3 && open.west)).map((i) => [low[i]!, low[(i + 1) % 4]!, top[(i + 1) % 4]!, top[i]!]);
  return [K.hull(tiles, ...low, ...top, ...low.map(([a, b]): P3 => [a, b, y0 - 0.12])), K.slates(faces, 0.2, line), K.slab(c0 + 0.05, d0 + 0.05, c1 - 0.05, d1 - 0.05, y1 - 0.02, y1 + 0.05, deck)];
}
export function peak(K: Kit, l: AB, r: AB, G: { at: number; half: number; foot: number; y: number }, y0: number, colour: string, kind: WallSurface, mortar: string, out = 0.02): RoofPart[] {
  const S = K.side(l, r), m = (G.y - G.foot) / G.half, c = S.s(G.at), L = S.F.length, reach = (y: number): number => Math.max(0, (G.y - 0.14 - y) / m), w0 = Math.max(0, c - reach(y0)), w1 = Math.min(L, c + reach(y0)), up = (s: number): number => Math.max(y0 + 0.01, G.y - 0.1 - m * Math.abs(s - c));
  return [
    S.F.solid([[w0, y0], [w1, y0], [w1, up(w1)], [c, G.y - 0.1], [w0, up(w0)]], -0.22, out - 0.03, colour),
    ...K.rows(l, r, y0, G.y - 0.3, Math.max(3, Math.round((G.y - 0.3 - y0) / 0.24)), (y) => { const h = reach(y), k = Math.abs(r[0] - l[0]) > Math.abs(r[1] - l[1]) ? [l[0], r[0]] : [l[1], r[1]], lo = Math.min(...k), hi = Math.max(...k); return [Math.max(lo, G.at - h), Math.min(hi, G.at + h)]; }, { out, depth: 0.14, colour, kind, mortar }),
  ];
}
export function sideGable(K: Kit, k: 1 | -1, W: { a: number; b0: number; b1: number; eave: number; ridge: number; in: number }, tiles: string, line: string, board: string, wall: string, mortar: string, kind: WallSurface = 'brick'): RoofPart[] {
  const c = (W.b0 + W.b1) / 2, half = (W.b1 - W.b0) / 2, over = 0.28, foot = W.eave, out = W.a + k * over, v = out + k * 0.03;
  const l: AB = k > 0 ? [W.a, W.b1] : [W.a, W.b0], r: AB = k > 0 ? [W.a, W.b0] : [W.a, W.b1];
  return [
    ...K.pitched('a', c, c - half - over, c + half + over, Math.min(out, W.in), Math.max(out, W.in), W.ridge, foot, tiles, line, { thick: 0.14, pitch: 0.2 }), ...peak(K, l, r, { at: c, half: half + over, foot, y: W.ridge }, W.eave - 0.08, wall, kind, mortar),
    ...([-1, 1] as const).map((j) => K.hull(board, ...[v, v - k * 0.06].flatMap((a): P3[] => [[a, c + j * (half + over), foot - 0.02], [a, c, W.ridge + 0.02], [a, c + j * (half + over), foot - 0.2], [a, c, W.ridge - 0.2]]))),
  ];
}
export function fan(S: Side, at: number, y0: number, w: number, spring: number, rise: number, o: { frame: string; posts?: readonly number[]; rail?: number; ring?: string; sill?: string | false; stained?: boolean; deep?: number; light?: string }): RoofPart[] {
  const F = S.F, s = S.s(at), k = 8, out = 0.05, deep = o.deep ?? 0.24, half = w / 2;
  const chord = (x: number): number => spring + rise * Math.sqrt(Math.max(0, 1 - (x / half) ** 2)), z = spring + rise * 0.45, q = Math.min(rise * 0.3, half * 0.3);
  return [
    { ...F.solid(archOutline(s, y0, w, spring, rise, k), -0.05, out, o.frame), glass: GLASS, bands: [{ from: F.at3(s, out, y0 + 0.08), to: F.at3(s, out, spring + rise), width: w - 0.16 }] },
    ...nearOnly([
      ...ringStones(F, s, w - 0.14, spring, o.frame, { deep: 0.08, out: out + 0.07, k, t0: 0.02, rise: rise - 0.07 }), bar(F, s - half + 0.03, s + half - 0.03, spring - 0.05, spring + 0.05, out + 0.08, o.frame, 0),
      ...(o.posts ?? []).map((p) => bar(F, s + p - 0.045, s + p + 0.045, y0 + 0.05, chord(p) - 0.03, out + 0.075, o.frame, 0)), ...(o.rail ? [bar(F, s - half + 0.05, s + half - 0.05, o.rail - 0.03, o.rail + 0.03, out + 0.07, o.light ?? o.frame, 0)] : []),
      ...(o.ring ? ringStones(F, s, w + 0.04, spring, o.ring, { deep, out: 0.045, k: 11, t0: 0, rise: rise + 0.02 }) : []), ...(o.sill ? [bar(F, s - half - 0.14, s + half + 0.14, y0 - 0.15, y0, 0.13, o.sill)] : []),
      ...(o.stained ? [...painted(F, [[[s - q * 1.2, z], [s, z - q], [s + q * 1.2, z], [s, z + q]]], '#6b4a44', out + 0.075), ...painted(F, ([-1, 1] as const).map((j): Pt[] => [[s + j * half * 0.72, spring + 0.08], [s + j * half * 0.42, spring + 0.08], [s + j * half * 0.52, spring + rise * 0.5]]), '#3f5c86', out + 0.075)] : []),
    ]),
  ];
}
export function lit(K: Kit, S: Side, p: number, q: number, y0: number, y1: number, transom: number, frame: string, o: { sill?: string | false; stained?: boolean; plate?: string; rail?: number; lights?: number; t?: string } = {}): RoofPart[] {
  const F = S.F, s0 = Math.min(S.s(p), S.s(q)), s1 = Math.max(S.s(p), S.s(q)), c = (s0 + s1) / 2, z = (transom + y1) / 2, r = Math.min((y1 - transom) * 0.32, (s1 - s0) * 0.3);
  K.sash(S, p, q, y0, y1, { rail: o.rail ? (o.rail - y0) / (y1 - y0) : 0, frame, sill: o.sill ?? false, lights: o.lights });
  return [
    bar(F, s0, s1, transom - 0.05, transom + 0.05, 0.1, o.t ?? frame, 0), ...(o.plate ? [bar(F, s0 - 0.09, s1 + 0.09, y0 - 0.02, y1 + 0.09, 0.02, o.plate)] : []),
    ...(o.stained ? nearOnly([...painted(F, [range(8).map((i): Pt => [c + r * Math.cos((i * Math.PI) / 4), z + r * Math.sin((i * Math.PI) / 4)])], '#7a6344', 0.05), ...painted(F, ([-1, 1] as const).map((j): Pt[] => [[c + j * r * 1.25, z - r * 0.8], [c + j * r * 1.9, z - r * 0.8], [c + j * r * 1.9, z + r * 0.8], [c + j * r * 1.25, z + r * 0.8]]), '#3f5c86', 0.05)]) : []),
  ];
}
export function cornice(K: Kit, path: readonly AB[], y0: number, y1: number, out: number, colour: string, n = 0): RoofPart[] {
  const h = y1 - y0;
  return [
    K.course(path, y0 + h * 0.45, y1, out, colour), K.course(path, y0, y0 + h * 0.5, out * 0.55, colour), K.course(path, y0 + h * 0.4, y0 + h * 0.46, out - 0.02, LINING),
    ...(n ? nearOnly(path.slice(1).flatMap((r, i) => { const S = K.side(path[i]!, r), L = S.F.length, m = Math.max(1, Math.round((L / 4) * n)); return range(m).map((j) => { const s = ((j + 0.5) * L) / m; return bar(S.F, s - 0.05, s + 0.05, y0 - 0.03, y0 + h * 0.45, out * 0.85, colour); }); })) : []),
  ];
}
export function verge(K: Kit, a: number, half: number, foot: number, y: number, b: number, wall: number, colour: string, deep: number, lining = LINING): RoofPart[] {
  const m = (y - foot) / half;
  return ([-1, 1] as const).flatMap((k) => [
    K.hull(colour, ...[b, b - 0.07].flatMap((v): P3[] => [[a + k * half, v, foot], [a, v, y], [a + k * half, v, foot - deep], [a, v, y - deep * 1.25]])),
    K.hull(lining, ...[b - 0.05, wall].flatMap((v): P3[] => [0.13, 0.17].flatMap((t): P3[] => [[a, v, y - t], [a + k * (half - 0.03), v, y - t - m * (half - 0.03)]]))),
  ]);
}
export function slatted(K: Kit, l: AB, r: AB, h: number, n: number, colour: string, post = 0.1): RoofPart[] {
  const S = K.side(l, r), L = S.F.length, g = h / n, k = Math.max(1, Math.round(L / 1.7));
  return [...range(n).map((i) => bar(S.F, 0, L, 0.06 + g * i, 0.06 + g * i + g * 0.82, 0.02, colour, -0.02)), ...range(k + 1).map((i) => bar(S.F, (i * L) / k - post / 2, (i * L) / k + post / 2, 0, h + 0.12, 0.05, colour, -0.05))];
}
export const boulder = (K: Kit, a: number, b: number, r: number, h: number, colour: string): RoofPart => K.hull(colour, ...([[0, 1], [0.45, 1.06], [0.85, 0.66], [1, 0.25]] as const).flatMap(([y, q], j) => range(7).map((i): P3 => { const t = i * 0.8976 + j * 0.35, w = q * (1 + 0.12 * Math.sin(i * 2.3 + j)); return [a + r * 1.25 * w * Math.cos(t), b + r * w * Math.sin(t), h * y]; })));
export const railing = (K: Kit, path: readonly P3[], h: number, colour: string, o: { pitch?: number; width?: number; thick?: number; rail?: number } = {}): RoofPart[] => K.fence(path, h, colour, { pitch: 0.14, width: 0.035, thick: 0.035, rail: 0.07, ...o });
