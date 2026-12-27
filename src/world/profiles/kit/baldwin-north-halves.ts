import type { RoofPart } from '../../appearance/profile.ts';
import { endWall, mainRoof, type Slopes } from './baldwin-north-gables.ts';
import { flip } from './baldwin-north-east-plan.ts';
import { bar, houseKit, nearOnly, painted, range, ringStones, type Look, type P3, type Pt, type Side } from './baldwin-north-pieces.ts';
import type { AB, House } from './baldwin-north-plan.ts';
import { halfGable } from './baldwin-south-pieces.ts';

export function halfHouse(house: House, party: number, k: 1 | -1, look: Look) {
  const K = houseKit(house, look), X = (d: number): number => party + k * d, span = (p: number, q: number): readonly [number, number] => [Math.min(X(p), X(q)), Math.max(X(p), X(q))];
  const H = (colour: string, ...p: readonly P3[]): RoofPart => K.hull(colour, ...p.map(([d, b, y]): P3 => [X(d), b, y]));
  const slab = (d0: number, b0: number, d1: number, b1: number, y0: number, y1: number, c: string): RoofPart => K.slab(span(d0, d1)[0], b0, span(d0, d1)[1], b1, y0, y1, c);
  const slope = (q: readonly P3[], colour: string, line: string, thick = 0.14): RoofPart[] => K.slope(q.map(([d, b, y]): P3 => [X(d), b, y]), colour, line, thick);
  const front = (d0: number, d1: number, b: number): Side => K.front(...span(d0, d1), b), back = (d0: number, d1: number, b: number): Side => K.back(...span(d0, d1), b);
  const outside = (d: number, b0: number, b1: number): Side => (k > 0 ? K.east(X(d), b0, b1) : K.west(X(d), b0, b1)), inside = (d: number, b0: number, b1: number): Side => (k > 0 ? K.west(X(d), b0, b1) : K.east(X(d), b0, b1));
  const line = (...p: readonly AB[]): AB[] => flip(party, k, p);

  function roof(S: Slopes, end: number, tiles: string, rows: string, o: { open?: readonly [half: number, b: number]; free?: { b0: number; b1: number; y0: number; over: number; colour?: string; kind?: 'siding' | 'painted-brick'; mortar?: string } } = {}): RoofPart[] {
    const f = o.free, [p, q] = span(0, end + (f?.over ?? 0));
    return [...mainRoof(K, p, q, S, tiles, rows, o.open ? [...span(0, o.open[0]), o.open[1]] : undefined), ...(f ? endWall(K, X(end), k, f.b0, f.b1, f.y0, S, { out: 0.02, colour: f.colour, kind: f.kind, mortar: f.mortar }) : [])];
  }
  const gable = (G: { half: number; y: number; foot: number }, b: number, y0: number, edge: number, S: Slopes, o: Parameters<typeof halfGable>[7]): RoofPart[] => halfGable(K, k, { ...G, a: party }, b, y0, edge, S, { behind: 0.09, ...o });
  function wing(W: { end: number; b: number; eave: number; y: number }, wall: number, S: Slopes, tiles: string, rows: string, gutter: string, trim: string): RoofPart[] {
    const over = 0.2, m = (W.y - W.eave) / (W.end + over), meet = (y: number): number => (y < S.back[1] ? wall : S.back[0] + ((y - S.back[1]) / (S.ridge[1] - S.back[1])) * (S.ridge[0] - S.back[0]) + 0.1), e = W.end + over, n = 8;
    return [
      ...slope([[0, W.b - 0.2, W.y], [0, meet(W.y), W.y], [e, meet(W.eave), W.eave], [e, W.b - 0.2, W.eave]], tiles, rows), H(K.brick, ...[W.b + 0.02, W.b + 0.2].flatMap((b): P3[] => [[0, b, W.eave - 0.1], [W.end, b, W.eave - 0.1], [0, b, W.y - 0.12]])),
      ...K.rows(k > 0 ? [X(W.end), W.b] : [X(0), W.b], k > 0 ? [X(0), W.b] : [X(W.end), W.b], W.eave - 0.08, W.y - 0.2, n, (y) => { const d = Math.min(W.end, Math.max(0, (W.y - 0.13 - y) / m)); return span(0, Math.min(d, W.end)); }),
      H(trim, ...[W.b - 0.24, W.b - 0.19].flatMap((b): P3[] => [[0, b, W.y + 0.01], [e, b, W.eave + 0.01], [0, b, W.y - 0.2], [e, b, W.eave - 0.17]])), H(gutter, ...[W.b - 0.2, wall].flatMap((b): P3[] => [[e, b, W.eave - 0.12], [e + 0.09, b, W.eave - 0.1], [e + 0.11, b, W.eave + 0.01], [e, b, W.eave + 0.01]])),
    ];
  }
  function headed(S: Side, p: number, q: number, y0: number, y1: number, o: { rise?: number; fill: string; ring?: string | false; plate?: string | false; rail?: number; frame?: string; sill?: string | false; d?: number; lights?: number }): RoofPart[] {
    const s0 = Math.min(S.s(p), S.s(q)), s1 = Math.max(S.s(p), S.s(q)), n = 6, rise = o.rise ?? 0.12, d = o.d ?? 0.08, w = s1 - s0 + 2 * d, arc = (g: number): Pt[] => range(n + 1).map((i) => { const u = i / n; return [s0 - d + w * u + (u - 0.5) * g, y1 + g + rise * (1 - (2 * u - 1) ** 2)]; });
    K.sash(S, p, q, y0, y1, { rail: o.rail, frame: o.frame, sill: o.sill, lights: o.lights });
    const low = arc(0), high = arc(0.22);
    return [
      ...(o.plate === false ? [] : [bar(S.F, s0 - d, s1 + d, y0 - 0.01, y1 + 0.02, 0.02, o.plate ?? o.fill)]), S.F.solid([[s0 - d, y1 - 0.02], [s1 + d, y1 - 0.02], ...[...low].reverse()], -0.03, 0.04, o.fill),
      ...(o.ring ? nearOnly(range(n).map((i) => S.F.solid([low[i]!, low[i + 1]!, high[i + 1]!, high[i]!], -0.03, 0.03, o.ring as string))) : []),
    ];
  }
  return { ...K, K, k, X, span, H, slab, slopeOf: slope, frontOf: front, backOf: back, outside, inside, line, roof, gableHalf: gable, wing, headed };
}
export type Half = ReturnType<typeof halfHouse>;

export function louvre(T: Half, c: number, b: number, y0: number, w: number, h: number, o: { frame: string; slats: string; ring: string; sill: string }): RoofPart[] {
  const S = T.K.front(c - 1, c + 1, b), F = S.F, s = S.s(c), n = Math.floor((h - 0.16) / 0.1), spring = y0 + h - w / 2;
  const arch = (g: number): Pt[] => { const r = w / 2 - g; return [[s - r, y0 + g], [s + r, y0 + g], ...range(9).map((i): Pt => [s + r * Math.cos((i * Math.PI) / 8), spring + r * Math.sin((i * Math.PI) / 8)])]; };
  return [
    F.solid(arch(0), -0.05, 0.05, o.frame), F.solid(arch(0.07), 0, 0.055, o.slats), bar(F, s - w / 2 - 0.12, s + w / 2 + 0.12, y0 - 0.12, y0, 0.12, o.sill),
    ...nearOnly([...ringStones(F, s, w + 0.02, spring, o.ring, { deep: 0.17, out: 0.03, k: 9, t0: 0 }), ...range(n).map((i) => { const y = y0 + 0.1 + i * 0.1, r = w / 2 - 0.07, up = y + 0.05 - spring, x = up > 0 ? Math.sqrt(Math.max(0.0004, r * r - up * up)) : r; return bar(F, s - x, s + x, y, y + 0.03, 0.09, o.frame); })]),
  ];
}
export function scallops(T: Half, G: { half: number; y: number; foot: number }, b: number, deep: number, near: number, far: number, n: number, r: number, colour: string, hole: string | false = false): RoofPart[] {
  const S = T.K.front(T.X(0) - 3, T.X(0) + 3, b), m = (G.y - G.foot) / G.half, drop = deep * 1.1;
  return range(n).flatMap((i): RoofPart[] => {
    const step = (far - near) / Math.max(1, n - 1), l = Math.hypot(1, m), disc = (d: number, q: number, sink: number): Pt[] => range(8).map((j) => { const t = (j * Math.PI) / 4 + 0.39; return [S.s(T.X(d - (sink * m) / l + q * Math.cos(t))), G.y - drop - m * d - sink / l + q * Math.sin(t)]; }), d = near + step * i;
    return [S.F.solid(disc(d, r, r * 0.25), -0.02, 0.02, colour), ...(hole ? nearOnly([...painted(S.F, [disc(d, r * 0.36, r * 0.4)], hole, 0.03), ...(i < n - 1 ? [S.F.solid(disc(d + step / 2, r * 0.5, r * 0.45), -0.02, 0.015, colour)] : [])]) : [])];
  });
}
