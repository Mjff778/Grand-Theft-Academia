import type { RoofPart } from '../../appearance/profile.ts';
import type { WallSurface } from '../../wall-surface.ts';
import { carved, cuts, endWall, gable, mainRoof } from './baldwin-north-gables.ts';
import { houseKit, LINING, nearOnly, range, type Look, type P3, type Pt, type Side } from './baldwin-north-pieces.ts';
import type { House } from './baldwin-north-plan.ts';
import type { Half } from './beverley-east-plan.ts';
import { row } from './beverley-south-pieces.ts';
import { pillar } from './cecil-south-row.ts';
import { verge } from './spadina-crescent-pieces.ts';

export interface HalfLook extends Look { tiles: string; line: string; trim: string; lining?: string;  proud?: number;  flank?: { colour: string; kind: WallSurface; mortar: string } }
export interface PorchLook { trim: string; column: string; pier: string; joint: string; kind?: WallSurface; cap: string; roof: string; floor: string; skirt: string; party: string; lining?: string;  without?: readonly number[] }
export function halfKit(house: House, h: Half, look: HalfLook) {
  const K = houseKit(house, look), { slab, hull } = K, { k, party, end, step, wall, inner, back, gable: G, slopes: S, porch: P } = h, lo = Math.min(end, party), hi = Math.max(end, party), eave = S.front, proud = look.proud ?? 0;
  const F = K.lift(K.front(Math.min(end, step), Math.max(end, step), wall), 0.03 + proud), M = K.lift(K.front(Math.min(step, party), Math.max(step, party), inner), 0.03 + proud), O: Side = K.lift(k > 0 ? K.east(end, back, wall) : K.west(end, back, wall), look.flank ? 0.12 : 0.03), B = K.lift(K.back(lo, hi, back), 0.03);
  const tip = wall + 0.44;

  function roof(deep = 0.26): RoofPart[] {
    const g0 = G.a - G.half, g1 = G.a + G.half, a0 = k > 0 ? party : end - 0.32, a1 = k > 0 ? end + 0.32 : party, m0 = Math.min(step, party), m1 = Math.max(step, party), short: [number, number] = k > 0 ? [end - 0.05, a1] : [a0, end + 0.05], y = eave[1];
    return [
      ...mainRoof(K, a0, a1, S, look.tiles, look.line, [g0, g1, wall]), ...gable(K, G, wall + proud, G.foot - 0.1, [Math.min(end, step), Math.max(end, step)], S, look.tiles, look.line, 0.42 - proud), ...verge(K, G.a, G.half + 0.03, G.foot, G.y + 0.02, tip + 0.03, wall, look.trim, deep, look.lining),
      ...endWall(K, end, k, back, wall, y - 0.22, S, look.flank ? { out: 0.09, ...look.flank } : {}), ...(look.flank ? [K.course(k > 0 ? [[end, wall], [end, back]] : [[end, back], [end, wall]], 0, y - 0.2, 0.09, look.flank.colour, look.flank.kind, look.flank.mortar)] : []),
      ...[[m0, m1, inner], [...short, wall]].flatMap(([p, q, b]) => [slab(p!, b! - 0.05, q!, eave[0] - 0.04, y - 0.3, y - 0.2, look.lining ?? LINING), slab(p!, eave[0] - 0.06, q!, eave[0] + 0.01, y - 0.32, y + 0.01, look.trim), K.gutter(p!, q!, eave[0], y + 0.02, look.trim)]), slab(lo, S.back[0] - 0.02, hi, S.back[0] + 0.05, S.back[1] - 0.24, S.back[1], look.trim),
      ...([S.front, S.back] as const).map((q) => { const a = k > 0 ? a1 : a0; return hull(look.trim, ...[a, a + k * 0.05].flatMap((v): P3[] => [[v, q[0], q[1] + 0.02], [v, S.ridge[0], S.ridge[1] + 0.02], [v, q[0], q[1] - 0.24], [v, S.ridge[0], S.ridge[1] - 0.26]])); }),
    ];
  }
  function fretwork(bar: number, wide: number, colour: string, dark: string, shade: string): RoofPart[] {
    const V = K.front(G.a - G.half, G.a + G.half, tip - 0.04), c = V.s(G.a), m = (G.y - G.foot) / G.half, r = wide * 0.44, high = bar - 0.42 - r * 0.75, rise = r * 0.95, d = (x: number): number => high + rise * (1 - Math.sqrt(Math.max(0, 1 - (x / r) ** 2))), foot = (x: number, deep: number): Pt => [x, 0.1 + m * x + deep];
    return [
      ...carved(V.F, c, G, 0.12, [[0, high], ...[0.3, 0.55, 0.75, 0.9, 1].map((q): Pt => [q * r, d(q * r)]), [r + 0.015, bar - 0.4], [wide, bar - 0.4]], -0.09, 0, colour), ...carved(V.F, c, G, 0.12, [[wide + 0.015, bar + 0.12], [wide + 0.16, bar + 0.32], foot(wide + 0.3, 0.62), foot(wide + 0.48, 0.5), foot(G.half - 0.28, 0.52), foot(G.half - 0.12, 0.66), foot(G.half, 0.5)], -0.09, 0, colour),
      K.on(V, G.a - wide - 0.1, G.a + wide + 0.1, G.y - bar, G.y - bar + 0.07, 0.03, colour, -0.12), K.on(V, G.a - wide - 0.02, G.a + wide + 0.02, G.y - bar + 0.33, G.y - bar + 0.42, 0.02, colour, -0.12), ...row(V.F, c - wide, c + wide, G.y - bar + 0.05, G.y - bar + 0.35, 0.16, 0.075, 0, colour),
      ...cuts(V.F, c, G.y, [[0, high - 0.2, 0.2, high - 0.02, 0.05, 0.03], [0.12, high - 0.45, 0.32, high - 0.02, 0.03, 0.05], [r + 0.1, bar - 0.55, r + 0.08, bar - 0.95, 0.07, 0.02], [r * 0.6, high - 0.02, r + 0.12, high + 0.24, 0.02, 0.04], ...range(4).map((i): [number, number, number, number, number, number] => { const x = wide + 0.3 + i * 0.17; return [x, 0.32 + m * x, x + 0.09, 0.36 + m * (x + 0.09), 0.05, 0.03]; })], shade, 0.006),
      ...nearOnly([K.on(K.lift(K.front(G.a - 1, G.a + 1, wall), 0.03 + proud), G.a - r, G.a + r, G.y - bar + 0.42, G.y - high - 0.1, 0.02, dark)]),
    ];
  }
  function porch(L: PorchLook): RoofPart[] {
    const out = P.end, p = Math.min(out, party), q = Math.max(out, party), col = k > 0 ? end : end, x0 = Math.min(col, party), x1 = Math.max(col, party), lining = L.lining ?? LINING, side = out - k * 0.05;
    return [
      slab(x0, inner - 0.02, x1, P.b + 0.22, 0, P.floor - 0.06, L.skirt), slab(x0 - (k < 0 ? 0.06 : 0), inner - 0.02, x1 + (k > 0 ? 0.06 : 0), P.b + 0.28, P.floor - 0.08, P.floor, L.floor),
      hull(L.roof, [p, P.edge, P.y], [q, P.edge, P.y], [p, inner, P.high], [q, inner, P.high], [p, P.edge, P.y - 0.05], [q, P.edge, P.y - 0.05], [p, inner, P.y - 0.05], [q, inner, P.y - 0.05]), slab(p + 0.05, inner, q - (k > 0 ? 0.05 : 0), P.edge - 0.05, P.y - 0.2, P.y - 0.13, lining),
      slab(p, P.edge - 0.07, q, P.edge + 0.02, P.y - 0.24, P.y + 0.02, L.trim), slab(Math.min(side, out), wall, Math.max(side, out), P.edge, P.y - 0.24, P.y + 0.02, L.trim), K.gutter(p, q, P.edge + 0.02, P.y + 0.03, L.trim), slab(x0 + (k > 0 ? 0 : 0.02), P.b - 0.13, x1 - (k > 0 ? 0.02 : 0), P.b + 0.13, P.beam, P.y - 0.18, L.trim),
      ...P.cols.flatMap((a, i) => (L.without?.includes(i) ? [] : pillar(K, a, P.b, P.base, P.beam, L.column, [L.pier, L.joint, L.cap, L.kind], 0.13, 0.42))), slab(k > 0 ? party : party - 0.07, inner, k > 0 ? party + 0.07 : party, P.b - 0.1, P.floor, P.y - 0.18, L.party),
    ];
  }
  function pediment(c: number, half: number, foot: number, y: number, o: { tiles: string; line: string; face: string; seam: string; trim: string }): RoofPart[] {
    const b = P.edge + 0.12, V = K.front(c - half, c + half, b - 0.16), m = (y - foot) / half;
    return [
      ...K.pitched('b', c, c - half, c + half, inner + 0.05, b, y, foot, o.tiles, o.line, { thick: 0.09, pitch: 0.18 }), ...verge(K, c, half + 0.02, foot, y + 0.01, b + 0.03, b - 0.2, o.trim, 0.13), slab(c - half, b - 0.24, c + half, b, foot - 0.2, foot - 0.02, o.trim),
      V.F.solid([[0.1, foot - 0.04], [2 * half - 0.1, foot - 0.04], [half, y - 0.14]], -0.05, 0, o.face), ...nearOnly(range(Math.round(half * 7)).map((i) => { const x = (i + 0.5) / 7, t = y - 0.18 - m * x; return t - foot < 0.08 ? [] : [-1, 1].map((j) => K.on(V, c + j * x - 0.008, c + j * x + 0.008, foot, t, 0.006, o.seam, -0.01)); }).flat()),
    ];
  }
  function tall(W: Side, a0: number, a1: number, y0: number, y1: number, stone: string | false, o: { rail?: number; sill?: string | false; frame?: string; tint?: string; high?: number } = {}): RoofPart[] {
    K.sash(W, a0, a1, y0, y1, { rail: o.rail ?? 0.74, sill: o.sill, frame: o.frame, tint: o.tint });
    return stone ? [K.on(W, a0 - 0.13, a1 + 0.13, y1 + 0.03, y1 + (o.high ?? 0.42), 0.05, stone)] : [];
  }
  function plain(sides: readonly number[], floors: readonly (readonly [number, number])[], backs: readonly number[] = []): void {
    for (const [y0, y1] of floors) { for (const b of sides) K.sash(O, b - 0.42, b + 0.42, y0, y1); for (const a of backs) K.sash(B, a - 0.45, a + 0.45, y0, y1); }
  }
  return { ...K, K, F, M, O, B, G, tip, roof, fretwork, porch, pediment, tall, plain };
}
export type HalfKit = ReturnType<typeof halfKit>;
