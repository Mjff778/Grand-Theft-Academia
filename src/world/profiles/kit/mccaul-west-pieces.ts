import type { RoofPart } from '../../appearance/profile.ts';
import { carved, type Slopes } from './baldwin-north-gables.ts';
import { disc, nearOnly, painted, range, type Kit, type Look, type P3, type Pt, type Side } from './baldwin-north-pieces.ts';
import type { AB, House } from './baldwin-north-plan.ts';
import { pent, pillar, type Tiled } from './cecil-south-row.ts';
import { eastHouse } from './henry-east-south-pieces.ts';
import type { Peak, Skin, Tiles } from './huron-gabled.ts';

export function westHouse(house: House, look: Look, S: Slopes, [h0, h1]: readonly [number, number]) {
  const T = eastHouse(house, look, S), { K } = T;
  const face = (b: number, t = 0.1): Side => K.lift(K.front(h0, h1, b), t), rearFace = (b: number, t = 0.1): Side => K.lift(K.back(h0, h1, b), t);
  function lean(p: number, q: number, b0: number, b1: number, low: number, high: number, k: 1 | -1, s: Skin, t: Tiles, trim: string, o: { at?: readonly number[]; rows?: readonly (readonly [number, number])[]; frame?: string } = {}): RoofPart[] {
    const [l, h] = k > 0 ? [p, q] : [q, p], B = rearFace(b0);
    for (const a of o.at ?? []) for (const [y0, y1] of o.rows ?? []) K.sash(B, a - 0.42, a + 0.42, y0, y1, { frame: o.frame, sill: o.frame ?? false });
    return [
      ...K.slope([[l - k * 0.18, b0 - 0.2, low + 0.02], [h, b0 - 0.2, high], [h, b1, high], [l - k * 0.18, b1, low + 0.02]], t.tiles, t.line, 0.12), K.hull(s.colour, ...[b0 + 0.01, b1].flatMap((b): P3[] => [[l, b, low - 0.12], [h - k * 0.01, b, low - 0.12], [h - k * 0.01, b, high - 0.12]])),
      T.skin([[q, b1], [q, b0], [p, b0], [p, b1]], 0, low - 0.05, s), K.hull(trim, ...[b0 - 0.23, b0 - 0.18].flatMap((b): P3[] => [[l - k * 0.18, b, low + 0.03], [h, b, high + 0.01], [l - k * 0.18, b, low - 0.14], [h, b, high - 0.17]])),
    ];
  }
  return { ...T, face, rearFace, lean };
}
export type WestHouse = ReturnType<typeof westHouse>;

export function fret(K: Kit, G: Peak, b: number, o: { board: string; hole: string; n?: number; deep?: number; from?: number; post?: number }): RoofPart[] {
  const S = K.lift(K.front(G.a - G.half, G.a + G.half, b), 0), c = S.s(G.a), l = Math.hypot(G.half, G.y - G.foot), ux = G.half / l, uy = (G.y - G.foot) / l, n = o.n ?? 6, d0 = o.from ?? 0.24, d = o.deep ?? 0.3, w = (l - 0.35) / n;
  const at = (k: number, r: number, t: number): Pt => [c + k * (r * ux - t * uy), G.y - r * uy - t * ux], r0 = 0.36;
  return [
    ...([-1, 1] as const).flatMap((k) => range(n).map((i) => { const p = r0 + i * w, q = p + w; return S.F.solid([at(k, p, d0 - 0.06), at(k, q, d0 - 0.06), at(k, q, d0 + d * 0.32), at(k, p + w * 0.74, d0 + d * 0.9), at(k, p + w * 0.5, d0 + d), at(k, p + w * 0.26, d0 + d * 0.9), at(k, p, d0 + d * 0.32)], -0.02, 0.025, o.board); })),
    ...nearOnly(painted(S.F, ([-1, 1] as const).flatMap((k) => range(n).flatMap((i) => { const p = r0 + (i + 0.5) * w, m = at(k, p, d0 + d * 0.46), e = at(k, p + w * 0.5, d0 + d * 0.06); return [disc(m[0], m[1], Math.min(w, d) * 0.27, 7), disc(e[0], e[1], 0.05, 6)]; })), o.hole, 0.03)),
    K.on(S, G.a - 0.06, G.a + 0.06, G.y - (o.post ?? 0.95), G.y - 0.2, 0.06, o.board, -0.04),
  ];
}
export function arched(K: Kit, G: Peak, b: number, w: number, rise: number, o: { board: string; cut: string; edge?: string; brackets?: number; right?: string }): RoofPart[] {
  const S = K.lift(K.front(G.a - G.half, G.a + G.half, b), 0), c = S.s(G.a), n = 7, at = (i: number): Pt => { const t = (i * Math.PI) / 2 / n; return [w * Math.sin(t), G.y - G.foot - rise * Math.cos(t)]; }, curve: Pt[] = [...range(n + 1).map(at), [w + 0.01, G.y - G.foot + 0.16], [G.half - 0.12, G.y - G.foot + 0.16]], h = G.y - G.foot - rise;
  return [
    ...carved(S.F, c, G, 0.16, curve, -0.03, 0.03, o.board).map((p, i, l): RoofPart => (o.right && i >= l.length / 2 ? { ...p, colour: o.right } : p)), ...nearOnly(range(2 * n).flatMap((i) => { const [x, d] = at((i + 0.5) / 2); return ([-1, 1] as const).map((k) => S.F.solid(disc(c + k * x, G.y - d, 0.065, 6), -0.025, 0.026, o.edge ?? o.board)); })),
    ...nearOnly(painted(S.F, ([-1, 1] as const).flatMap((k) => [[0.16, h * 0.62, 0.05], [0.09, h * 0.8, 0.035], [w * 0.55, h + rise * 0.12, 0.05], [w * 0.86, h + rise * 0.42, 0.045]].map(([x, d, r]) => disc(c + k * x!, G.y - d!, r!, 6))), o.cut, 0.034)),
    ...(o.brackets ? ([-1, 1] as const).flatMap((k) => [w + 0.12, G.half - 0.16].map((x) => K.slab(G.a + k * x - 0.05, b - 0.32, G.a + k * x + 0.05, b + 0.02, G.foot - o.brackets!, G.foot - 0.05, o.board))) : []),
  ];
}
export function longPorch(K: Kit, a0: number, a1: number, wall: number, b: number, low: number, high: number, t: Tiled, trim: string, cols: readonly (readonly [a: number, base: number])[], o: { hip?: readonly [number, number]; pier?: readonly [string, string, string]; r?: number; column?: string; wide?: number } = {}): RoofPart[] {
  return [...pent(K, a0, a1, wall, b, low, high, t, trim, o.hip), ...cols.flatMap(([a, base]) => pillar(K, a, b - 0.12, base, low - 0.32, o.column ?? trim, o.pier, o.r ?? 0.13, o.wide ?? 0.42))];
}
export function flaking(S: Side, p: number, q: number, y0: number, y1: number, clusters: number, seed: number, colour: string, o: { each?: number; spread?: number; out?: number } = {}): RoofPart[] {
  let v = 97 + seed * 311; const rnd = (): number => { v = (v * 48271) % 2147483647; return v / 2147483647; }; rnd();
  const each = o.each ?? 9, spread = o.spread ?? 0.3, seen = new Set<string>(), shapes: Pt[][] = [];
  for (let i = 0; i < clusters; i++) {
    const a = p + rnd() * (q - p), y = y0 + rnd() * (y1 - y0);
    for (let j = 0; j < each; j++) {
      const row = Math.round((y + (rnd() + rnd() - 1) * spread * 1.4) / 0.08), at = Math.round((a + (rnd() + rnd() - 1) * spread) / 0.22) + (row % 2) * 0.5, l = at * 0.22, k = `${row},${at}`;
      if (seen.has(k) || l < p || l + 0.2 > q || row * 0.08 < y0 || row * 0.08 + 0.07 > y1) continue;
      seen.add(k); const s = S.s(l), t = S.s(l + 0.2); shapes.push([[s, row * 0.08], [t, row * 0.08], [t, row * 0.08 + 0.066], [s, row * 0.08 + 0.066]]);
    }
  }
  return nearOnly(painted(S.F, shapes, colour, o.out ?? 0.012));
}
export function pickets(K: Kit, l: AB, r: AB, h: number, colour: string, pitch = 0.15): RoofPart[] {
  const S = K.side(l, r), L = S.F.length, n = Math.max(2, Math.round(L / pitch)), bar = (s0: number, s1: number, y0: number, y1: number, t: number): RoofPart => S.F.solid([[s0, y0], [s1, y0], [s1, y1], [s0, y1]], -t, t, colour);
  return [bar(0, L, h * 0.3, h * 0.3 + 0.08, 0.02), bar(0, L, h * 0.72, h * 0.72 + 0.08, 0.02), bar(-0.04, 0.04, 0, h + 0.05, 0.04), bar(L - 0.04, L + 0.04, 0, h + 0.05, 0.04), ...nearOnly(range(n).map((i) => { const s = ((i + 0.5) * L) / n; return S.F.solid([[s - 0.04, 0.06], [s + 0.04, 0.06], [s + 0.04, h - 0.06], [s, h], [s - 0.04, h - 0.06]], 0.015, 0.04, colour); }))];
}
