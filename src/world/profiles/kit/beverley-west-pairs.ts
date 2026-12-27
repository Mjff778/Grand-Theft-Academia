import type { RoofPart } from '../../appearance/profile.ts';
import { dormer, frontAt, type Slopes } from './baldwin-north-gables.ts';
import { houseKit, nearOnly, range, type Look, type P3, type Side } from './baldwin-north-pieces.ts';
import type { AB, House } from './baldwin-north-plan.ts';
import type { Half } from './beverley-west-plan.ts';
import { peak, verge } from './spadina-crescent-pieces.ts';
import { deck } from './spadina-willcocks-bays.ts';

export interface PairLook extends Look { tiles: string; line: string; flat: string; trim: string; lining?: string;  deep: number }
export function pairKit(house: House, h: Half, look: PairLook) {
  const K = houseKit(house, look), { slab, hull } = K, { k, c, end, party, wall, back, bay, gable: G, eave, deck: D } = h, m = (G.y - G.foot) / G.half, kind = look.surface ?? 'brick';
  const [b0, b1, b2, b3] = bay as readonly [AB, AB, AB, AB], face = b1[1], tip = face + G.over, joint = k > 0 ? b0[0] : b3[0], [p, q] = k > 0 ? [party, end] : [end, party], top = G.foot - 0.05;
  const S: Slopes = { front: [eave.b, eave.y], back: [back, eave.y], ridge: [D.b, D.y] }, lo = Math.min(c, party), hi = Math.max(c, party), at = Math.abs(end - c) + 0.16;
  const F = K.lift(K.front(p, q, wall), 0.02), M = K.lift(K.front(b1[0], b2[0], face), 0.02), O: Side = K.lift(k > 0 ? K.east(end, back, wall) : K.west(end, back, wall), 0.02), B = K.lift(K.back(p, q, back), 0.03);

  function roof(): RoofPart[] {
    const foot = G.y - m * at, x0 = k > 0 ? c - G.half : c - at, x1 = k > 0 ? c + at : c + G.half, up = (a: number): number => G.y - 0.22 - m * Math.abs(a - c), low = (b: number, y: number): P3[] => [[lo, b, y], [hi, b, y]], j0 = Math.min(joint, party), j1 = Math.max(joint, party);
    return [
      ...K.pitched('b', c, x0, x1, back - 0.2, wall, G.y, k > 0 ? G.foot : foot, look.tiles, look.line, { thick: 0.14, pitch: 0.2, yFoot1: k > 0 ? foot : G.foot }), ...K.pitched('b', c, c - G.half, c + G.half, wall - 0.1, tip, G.y, G.foot, look.tiles, look.line, { thick: 0.14, pitch: 0.2 }),
      hull(look.tiles, ...low(eave.b, eave.y), ...low(D.b, D.y), ...low(back, D.y), ...low(back, eave.y - 0.2), ...low(eave.b, eave.y - 0.14)), K.slates([[[lo, eave.b, eave.y], [hi, eave.b, eave.y], [hi, D.b, D.y], [lo, D.b, D.y]]], 0.2, look.line),
      slab(lo + 0.15, back + 0.05, hi, D.b - 0.1, D.y - 0.02, D.y + 0.05, look.flat), slab(lo, back - 0.06, hi, back + 0.12, D.y - 0.14, D.y + 0.14, look.trim),
      ...(eave.y - 0.25 > top ? [hull(look.brick, ...[wall - 0.02, wall - 0.3].flatMap((b): P3[] => [[j0, b, top - 0.1], [j1, b, top - 0.1], [j0, b, eave.y - 0.15], [j1, b, eave.y - 0.15]])), K.course([[j0, wall], [j1, wall]], top - 0.05, eave.y - 0.22, 0.005, look.brick, kind, look.mortar)] : []),
      hull(look.brick, ...[b0, b3].flatMap(([a, b]): P3[] => [[a, b, top - 0.05], [a, b - 0.4, top - 0.05]]), ...[b1, b2].flatMap(([a, b]): P3[] => [[a, b - 0.03, top - 0.05], [a, b - 0.03, up(a)]]), [c, face - 0.03, G.y - 0.3]),
      ...peak(K, b1, b2, { at: c, half: G.half, foot: G.foot, y: G.y }, top - 0.05, look.brick, kind, look.mortar, 0.01), ...verge(K, c, G.half + 0.03, G.foot, G.y, tip + 0.05, face, look.trim, look.deep, look.lining),
      ...peak(K, [Math.max(end, c), back], [Math.min(end, c), back], { at: c, half: G.half, foot: G.foot, y: G.y }, top - 0.05, look.brick, kind, look.mortar), K.course([[hi, back], [lo, back]], top - 0.05, D.y - 0.1, 0.02, look.brick, kind, look.mortar),
      slab(j0, wall - 0.05, j1, eave.b - 0.03, eave.y - 0.3, eave.y - 0.15, look.trim), slab(j0, eave.b - 0.05, j1, eave.b, eave.y - 0.33, eave.y - 0.02, look.trim), K.gutter(j0, j1, eave.b, eave.y + 0.01, look.trim),
    ];
  }
  function middle(a0: number, a1: number, b: number, y0: number, y1: number, y: number, o: { side: string; face: string }): RoofPart[] {
    const W = K.lift(K.front(a0, a1, b), 0.02), w = (a1 - a0) / 2;
    K.sash(W, a0 + 0.14, a0 + w - 0.06, y0 + 0.12, y1 - 0.12, { sill: false }); K.sash(W, a0 + w + 0.06, a1 - 0.14, y0 + 0.12, y1 - 0.12, { sill: false });
    return [...dormer(K, a0, a1, b, frontAt(S, Math.min(y, D.y) - 0.05), y0 - 0.1, y1, y, { side: o.side, face: o.face, tiles: look.tiles, line: look.line, trim: look.trim, over: 0.28 }), slab(a0 - 0.05, b - 0.1, a1 + 0.05, b + 0.08, y0 - 0.02, y0 + 0.08, o.face)];
  }
  const brackets = (list: readonly (readonly [out: number, y0: number, y1: number, b0: number, b1: number])[], colour: string): RoofPart[] => nearOnly(list.flatMap(([d, y0, y1, u, v]) => ([-1, 1] as const).flatMap((j) => { const a = c + j * d, q = (b: number, y: number): P3[] => [[a - 0.045, b, y], [a + 0.045, b, y]]; return [hull(colour, ...q(u, y1), ...q(v, y1), ...q(v, y1 - 0.12), ...q(u + (v - u) * 0.45, y0 + (y1 - y0) * 0.5), ...q(u, y1 - 0.2)), hull(colour, ...q(u, y1 - 0.15), ...q(u + (v - u) * 0.45, y0 + (y1 - y0) * 0.5), ...q(u + 0.1, y0), ...q(u, y0))]; })));
  function rear(a0: number, a1: number, b: number, y: number, o: { rim: string; rows: readonly (readonly [number, number])[]; side: readonly number[] }): RoofPart[] {
    const E = K.lift(K.back(a0, a1, b), 0.03);
    for (const [y0, y1] of o.rows) { for (const a of [a0 + 1.5, a1 - 1.5]) K.sash(E, a - 0.42, a + 0.42, y0, y1); for (const s of o.side) K.sash(O, s - 0.4, s + 0.4, y0, y1); }
    return deck(K, a0, b, a1, back, y, look.flat, o.rim, 0.12);
  }
  function stoop(a0: number, a1: number, b: number, n: number, tread: number, colour: string, worn: string, rail?: string): RoofPart[] {
    const f = h.floor;
    return [slab(a0, wall, a1, b, 0, f, colour), ...K.flight(a0, a1, b, f, n, tread, colour, worn), ...(rail ? [a0 + 0.02, a1 - 0.02].flatMap((a) => K.fence([[a, b - 0.02, f], [a, b + tread * (n - 1), f / n]], 0.9, rail, { pitch: 0.13 })) : [])];
  }
  const boardsIn = (y0: number, colour: string, out = 0.35): RoofPart[] => { const w = (G.y - 0.3 - y0) / m, V = K.front(c - w, c + w, face); return [V.F.solid([[0, y0], [2 * w, y0], [w, G.y - 0.3]], 0, out, colour), K.on(V, c - w - 0.12, c + w + 0.12, y0 - 0.12, y0 + 0.03, out + 0.05, colour)]; };
  const rays = (y0: number, r: number, colour: string, out: number, n = 9): RoofPart[] => { const V = K.front(c - 1, c + 1, face); return nearOnly(range(n).map((i) => { const t = ((i + 0.5) * Math.PI) / n, x = Math.cos(t), z = Math.sin(t); return V.F.solid([[1 + x * r * 0.22 - z * 0.012, y0 + z * r * 0.22 + x * 0.012], [1 + x * r * 0.22 + z * 0.012, y0 + z * r * 0.22 - x * 0.012], [1 + x * r + z * 0.03, y0 + z * r - x * 0.03], [1 + x * r - z * 0.03, y0 + z * r + x * 0.03]], out, out + 0.012, colour); })); };
  return { ...K, K, F, M, O, B, S, roof, middle, brackets, rear, stoop, boardsIn, rays, whole: [[p, wall], ...bay, [q, wall]] as AB[] };
}
export type PairKit = ReturnType<typeof pairKit>;
