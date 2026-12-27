import type { RoofPart } from '../../appearance/profile.ts';
import { dormer, type Slopes } from './baldwin-north-gables.ts';
import { houseKit, nearOnly, range, type Look, type P3 } from './baldwin-north-pieces.ts';
import type { AB, House } from './baldwin-north-plan.ts';
import type { Villa } from './beverley-west-plan.ts';
import { peak, verge } from './spadina-crescent-pieces.ts';

export interface VillaLook extends Look { tiles: string; line: string;  trim: string; lining: string; carved: string }
export function villaKit(house: House, h: Villa, look: VillaLook) {
  const K = houseKit(house, look), { slab, hull } = K, { a0, a1, rear, wall, step, back, eave, c, ridge, hip, cross, tail, front: G } = h, kind = look.surface ?? 'brick', over = 0.35;
  const F = K.lift(K.front(a0, a1, wall), 0.02), M = K.lift(K.front(G.w0, G.w1, G.face), 0.02), N = K.lift(K.east(a1, back, wall), 0.02), S = K.lift(K.west(a0, step, wall), 0.02), R = K.lift(K.west(rear, back, step), 0.02), B = K.lift(K.back(rear, a1, back), 0.03);
  const f = wall + over, r = back - over, l = a0 - over, e = a1 + over, tiles = look.tiles, line = look.line;
  const lane: Slopes = { front: [r, eave], back: [f, eave], ridge: [tail, ridge] };

  function roof(): RoofPart[] {
    const under = (q: readonly P3[]): P3[] => q.map(([a, b, y]) => [a, b, y - 0.14]), body: P3[] = [[l, f, eave], [e, f, eave], [e, r, eave], [l, r, eave]], near: P3 = [c, hip, ridge], far: P3 = [c, tail, ridge], w = rear - 0.28, wide: P3[] = [[w, step + 0.4, eave], [w, r, eave], [c, r, eave], [c, step + 0.4, eave]], top: P3 = [w, tail, ridge];
    const side = (k: 1 | -1, a: number, y: number, half: number, foot: number): RoofPart[] => {
      const out = a + k * 0.3, q: readonly [AB, AB] = k > 0 ? [[a, cross + half], [a, cross - half]] : [[a, cross - half], [a, cross + half]];
      return [
        ...K.pitched('a', cross, cross - half - 0.25, cross + half + 0.25, Math.min(out, c), Math.max(out, c), y, foot, tiles, line, { thick: 0.14, pitch: 0.2 }), ...peak(K, q[0], q[1], { at: cross, half: half + 0.25, foot, y }, eave - 0.15, look.brick, kind, look.mortar),
        ...([-1, 1] as const).map((j) => hull(look.trim, ...[out, out + k * 0.05].flatMap((v): P3[] => [[v, cross + j * (half + 0.27), foot], [v, cross, y + 0.02], [v, cross + j * (half + 0.27), foot - 0.2], [v, cross, y - 0.22]]))),
      ];
    };
    return [
      hull(tiles, ...body, near, far, ...under(body)), hull(tiles, ...wide, top, far, ...under(wide)), K.slates([[body[0]!, body[1]!, near], [body[1]!, body[2]!, far, near], [body[3]!, body[0]!, near, far], [body[2]!, body[3]!, far], [wide[1]!, wide[2]!, far, top], [wide[0]!, wide[3]!, far, top]], 0.2, line),
      ...side(1, a1, 11.25, 2.7, 8.45), ...side(-1, a0, 11.9, 1.6, 9.0),
      hull(look.brick, ...[rear + 0.01, rear + 0.2].flatMap((a): P3[] => [[a, step, eave - 0.1], [a, back, eave - 0.1], [a, tail, ridge - 0.2], [a, step, eave + 0.35], [a, back, eave + 0.2]])), ...[[step + 0.42, 1], [r, -1]].map(([b]) => hull(look.trim, ...[w, w - 0.05].flatMap((a): P3[] => [[a, b!, eave], [a, tail, ridge + 0.02], [a, b!, eave - 0.22], [a, tail, ridge - 0.24]]))),
      ...K.pitched('b', c, c - 1.25, c + 1.25, hip - 0.6, hip + 1.3, ridge + 0.12, ridge - 1.45, tiles, line, { thick: 0.1, pitch: 0.2 }), hull(look.carved, ...[hip + 1.0, hip + 0.85].flatMap((b): P3[] => [[c - 1.05, b, ridge - 1.4], [c + 1.05, b, ridge - 1.4], [c, b, ridge - 0.12]])), ...K.barge(c - 1.27, c + 1.27, ridge - 1.45, [c, ridge + 0.13], hip + 1.34, look.trim, 0.2),
      ...nearOnly([K.on(K.front(c - 1, c + 1, hip + 1.0), c - 0.05, c + 0.05, ridge - 1.4, ridge - 0.25, 0.05, look.trim, 0), ...([-1, 1] as const).map((k) => { const V = K.front(c - 1, c + 1, hip + 1.0), s = V.s(c); return V.F.solid([[s, ridge - 1.4], [s + k * 0.09, ridge - 1.4], [s + k * 0.6, ridge - 0.95], [s + k * 0.53, ridge - 0.9]], 0, 0.05, look.trim); })]),
      ...([[l, G.a - G.half], [G.a + G.half, e]] as const).filter(([p, q]) => q - p > 0.1).flatMap(([p, q]) => [slab(p, wall - 0.05, q, f - 0.03, eave - 0.3, eave - 0.14, look.lining), slab(p, f - 0.05, q, f, eave - 0.32, eave - 0.02, look.trim), K.gutter(p, q, f, eave + 0.01, look.trim)]), slab(rear - 0.1, r + 0.02, e, back + 0.02, eave - 0.3, eave - 0.14, look.trim), slab(e - 0.05, r, e, f, eave - 0.3, eave - 0.02, look.trim), slab(l, step, l + 0.05, f, eave - 0.3, eave - 0.02, look.trim),
    ];
  }
  function gable(deep: number, tip = 0.5): RoofPart[] {
    const t = G.face + tip, m = (G.y - G.foot) / G.half;
    return [
      ...K.pitched('b', G.a, G.a - G.half, G.a + G.half, hip + 0.4, t, G.y, G.foot, tiles, line, { thick: 0.13, pitch: 0.2 }), ...peak(K, [G.w0, G.face], [G.w1, G.face], { at: G.a, half: G.half, foot: G.foot, y: G.y }, eave - 0.1, look.brick, kind, look.mortar, 0.01), ...verge(K, G.a, G.half + 0.03, G.foot, G.y, t + 0.05, G.face, look.trim, deep, look.lining),
      hull(look.brick, ...[G.face - 0.03, wall - 0.4].flatMap((b): P3[] => [[G.w0 + 0.02, b, eave - 0.1], [G.w1 - 0.02, b, eave - 0.1], [G.w0 + 0.02, b, G.y - 0.22 - m * (G.a - G.w0)], [G.w1 - 0.02, b, G.y - 0.22 - m * (G.w1 - G.a)], [G.a, b, G.y - 0.22]])),
      ...nearOnly([[G.w0, G.w0 + 0.42], [G.w1 - 0.42, G.w1]].flatMap(([p, q]) => range(3).map((i) => K.on(M, p!, q!, 7.35 + i * 0.17, 7.45 + i * 0.17, 0.03 + i * 0.012, look.shade ?? '#5f3022')))),
    ];
  }
  const dormers = (at: readonly number[], side: string, trim: string): RoofPart[] => at.flatMap((a) => {
    const b = back + 0.55, D = K.lift(K.back(a - 0.75, a + 0.75, b), 0.02); K.sash(D, a - 0.42, a + 0.42, 9.35, 10.5, { frame: trim, sill: false });
    return dormer(K, a - 0.75, a + 0.75, b, tail - 1.4, 8.7, 10.7, 11.5, { side, tiles, line, trim, back: true, face: trim });
  });
  const stoop = (p: number, q: number, b: number, n: number, tread: number, colour: string, worn: string, rail: string, thick = 0.03): RoofPart[] => [
    slab(p, wall, q, b, 0, h.floor, colour), ...K.flight(p, q, b, h.floor, n, tread, colour, worn), ...[p + 0.03, q - 0.03].flatMap((a) => K.fence([[a, b, h.floor], [a, b + tread * (n - 1), h.floor / n]], 0.9, rail, { pitch: 0.14, width: 0.045, thick })),
  ];
  return { ...K, K, F, M, N, S, R, B, G, lane, roof, gable, dormers, stoop };
}
export type VillaKit = ReturnType<typeof villaKit>;
