import type { RoofPart } from '../../appearance/profile.ts';
import type { WallSurface } from '../../wall-surface.ts';
import { dormer } from './baldwin-north-gables.ts';
import { DARK, GLASS, houseKit, nearOnly, range, type Look, type P3, type Pt, type Side } from './baldwin-north-pieces.ts';
import type { AB, House } from './baldwin-north-plan.ts';
import { cutRoof, fan, verge } from './spadina-crescent-pieces.ts';
import { archWall, lintel, porchBox, voussoirs } from './spadina-harbord-arches.ts';
import type { TwinHouse } from './spadina-harbord-plan.ts';

export interface TwinLook extends Look {
  tiles: string; line: string;  wood: string; dim: string; panel: string;
   ring: readonly string[]; stones: { deep: number; k: number; rows?: number; hood?: string };
   ground?: { to: number; colour: string; kind: WallSurface; mortar: string };
  base: { to: number; colour: string; mortar: string }; skirt: { colour: string; line: string; kind: WallSurface; flare: number }; lintel?: string; light: string; sashes: string; deck: string; void?: string;
}
export function twinKit(house: House, t: TwinHouse, look: TwinLook) {
  const K = houseKit(house, look), { hull, slab, on } = K, X = (d: number): number => t.party + t.k * d, f = t.front, A = { c: X(t.arch.d), half: t.arch.half, spring: t.arch.spring, top: t.arch.top }, G = t.attic, m = (G.y - G.foot) / G.half;
  const wall = K.front(Math.min(X(0), X(t.end)), Math.max(X(0), X(t.end)), f), g = look.ground, W = g ? K.lift(wall, 0.045) : wall, line = (p: number, q: number, b = f): AB[] => (t.k > 0 ? [[X(p), b], [X(q), b]] : [[X(q), b], [X(p), b]]);
  const M = g ? { colour: g.colour, kind: g.kind, mortar: g.mortar } : { colour: look.brick, kind: look.surface ?? 'brick', mortar: look.mortar } as const, d0 = t.arch.d - t.arch.half, d1 = t.arch.d + t.arch.half;
  const round = (p: number, deep: number): AB[] => (t.k > 0 ? [[X(p), f], [X(t.end), f], [X(t.end), f - deep]] : [[X(t.end), f - deep], [X(t.end), f], [X(p), f]]);
  const box = (p: number, q: number, b0: number, b1: number, y0: number, y1: number, colour: string): RoofPart => slab(Math.min(X(p), X(q)), b0, Math.max(X(p), X(q)), b1, y0, y1, colour);
  const slopeAt = (y: number): number => { const { eave, over, deck } = t.roof; return f + over + ((y - eave) / (deck.y - eave)) * (deck.b1 - f - over); };

  function walls(o: { deep?: number; posts?: readonly number[]; rail?: number; stained?: boolean; impost?: string } = {}): RoofPart[] {
    const w = t.window, u = t.upper, deep = o.deep ?? 2.5, B = look.base, z = g ? 0.045 : 0;
    K.sash(wall, X(u.d0), X(u.d1), u.y0, u.y1, { frame: look.sashes });
    return [
      ...archWall(W, A, A.top + 0.05, M, 0.34, 0.01), ...voussoirs(W, A, look.ring, { ...look.stones, out: 0.08 }), ...fan(W, X(w.d), w.y0, w.w, w.spring, w.w / 2, { frame: look.frame, posts: o.posts, rail: o.rail, light: look.light, sill: look.sill, stained: o.stained }), ...voussoirs(W, { c: X(w.d), half: w.w / 2 + 0.02, spring: w.spring, top: w.spring + w.w / 2 + 0.02 }, look.ring, { ...look.stones, out: 0.08 }),
      ...[line(0, d0), round(d1, deep)].flatMap((p) => [K.course(p, 0, B.to, z + 0.05, B.colour, 'rough-stone', B.mortar), ...(g ? [K.course(p, B.to, A.top + 0.05, z, g.colour, g.kind, g.mortar)] : []), ...(o.impost ? [K.course(p, A.spring - 0.14, A.spring, z + 0.05, o.impost)] : [])]),
      ...(g ? [K.course(t.k > 0 ? [[X(0), f], ...round(0, deep).slice(1)] : [...round(0, deep).slice(0, 2), [X(0), f]], A.top + 0.05, g.to, z, g.colour, g.kind, g.mortar), K.course(line(0, t.end), g.to, g.to + 0.12, 0.1, look.ring[0]!)] : []), ...(look.lintel ? [lintel(wall, X(u.d0), X(u.d1), u.y1 + 0.02, 0.34, look.lintel, 0.18)] : []),
    ];
  }
  function porch(o: { floor: string; lining: string; door: readonly [d0: number, d1: number]; top: number; frame: string; leaf: string; panes?: readonly (readonly [number, number, number, number])[]; light?: number; sash?: readonly [d0: number, d1: number, y0: number, y1: number] }): { B: Side; parts: RoofPart[] } {
    const a0 = Math.min(X(d0), X(d1)), a1 = Math.max(X(d0), X(d1)), B = K.front(a0, a1, t.arch.b);
    if (o.sash) K.sash(B, X(o.sash[0]), X(o.sash[1]), o.sash[2], o.sash[3], { frame: look.sashes });
    return { B, parts: [...porchBox(K, a0, a1, t.arch.b, f, t.floor, A.top + 0.04, o.floor, o.lining), ...K.door(B, X(o.door[0]), X(o.door[1]), t.floor, o.top, { frame: o.frame, leaf: o.leaf, panes: o.panes, light: o.light, knob: t.k > 0 ? 'r' : 'l' })] };
  }
  function oriel(): RoofPart[] {
    const o = t.oriel, z = f + o.out, plan = (d: number, u: number): AB[] => { const q: AB[] = [[X(o.d0 - d), f], [X(o.d0 + 0.55 - d * 0.4), z + u], [X(o.d1 - 0.55 + d * 0.4), z + u], [X(o.d1 + d), f]]; return t.k > 0 ? q : q.reverse(); };
    const path = plan(0, 0), low = plan(look.skirt.flare, look.skirt.flare), S = range(3).map((i) => K.side(path[i]!, path[i + 1]!)), flat = (i: number): Side => ({ F: S[i]!.F, s: (x) => x }), y = o.sill;
    for (const i of [0, 1, 2]) { const L = S[i]!.F.length, e = i === 1 ? 0.14 : 0.13; K.sash(flat(i), e, L - e, y + 0.12, o.y1, { frame: look.sashes, sill: false }); }
    const skirt = range(3).map((i): P3[] => [[...low[i]!, o.y0 + 0.08], [...low[i + 1]!, o.y0 + 0.08], [...path[i + 1]!, y], [...path[i]!, y]]);
    return [
      hull(look.wood, ...path.flatMap(([a, b]): P3[] => [[a, b, y], [a, b, o.top]])), hull(look.skirt.colour, ...low.map(([a, b]): P3 => [a, b, o.y0 + 0.06]), ...path.map(([a, b]): P3 => [a, b, y + 0.02])), hull(look.wood, ...low.flatMap(([a, b]): P3[] => [[a, b, o.y0 - 0.06], [a, b, o.y0 + 0.08]])),
      ...(look.skirt.flare > 0.1 ? [K.slates(skirt, 0.18, look.skirt.line)] : [K.course(path, o.y0 + 0.1, y, 0.02, look.skirt.colour, look.skirt.kind, look.skirt.line)]), K.course(path, y - 0.02, y + 0.1, 0.07, look.wood), K.course(path, o.y1 + 0.04, o.y1 + 0.16, 0.06, look.wood),
      ...nearOnly([0, 1, 2].flatMap((i) => { const L = S[i]!.F.length, n = i === 1 ? 3 : 2, w = (L - 0.2) / n; return range(n).flatMap((j) => [on(flat(i), 0.1 + j * w + 0.04, 0.1 + (j + 1) * w - 0.04, o.y1 + 0.26, o.top - 0.12, 0.025, look.dim), on(flat(i), 0.1 + j * w + 0.09, 0.1 + (j + 1) * w - 0.09, o.y1 + 0.31, o.top - 0.17, 0.035, look.panel)]); })),
      ...[o.d0 + 0.08, o.d1 - 0.08].map((d) => hull(look.wood, ...[X(d) - 0.07, X(d) + 0.07].flatMap((a): P3[] => [[a, f, o.y0 - 0.05], [a, f + 0.55, o.y0 - 0.05], [a, f + 0.5, o.y0 - 0.2], [a, f + 0.14, o.y0 - 0.45], [a, f, o.y0 - 0.85]]))),
    ];
  }
  function attic(o: { kind?: WallSurface; screens?: string; open: number; finial?: string }): RoofPart[] {
    const z = f + G.out, half = G.half - 0.32, c = X(G.d), up = (d: number): number => G.y - 0.14 - m * d, S = K.front(c - half, c + half, z), s = S.s(c), F = S.F, y0 = G.y0, r = G.rail, h = (G.y - 0.16 - o.open) / m, meet = (y: number): number => slopeAt(Math.min(y, t.roof.deck.y - 0.05)) - 0.2, post = 0.95, dark = look.void ?? '#1f2423';
    return [
      slab(c - half, z - 0.09, c + half, z, y0, r, look.wood), slab(c - half - 0.1, f - 0.1, c + half + 0.1, z + 0.12, y0 - 0.14, y0 + 0.04, look.wood), ...([-1, 1] as const).map((k) => hull(look.wood, ...[c + k * half, c + k * (half - 0.08)].flatMap((a): P3[] => [[a, z, y0], [a, f - 0.3, y0], [a, z, up(half)], [a, f - 0.3, up(half)]]))),
      hull(dark, ...[f - 0.05, f - 0.3].flatMap((b): P3[] => [[c - half, b, y0], [c + half, b, y0], [c - half, b, up(half)], [c + half, b, up(half)], [c, b, up(0)]])), K.course([[c - half, z], [c + half, z]], y0 + 0.12, r - 0.06, 0.015, look.wood, o.kind ?? 'siding', look.dim), slab(c - half - 0.03, z - 0.13, c + half + 0.03, z + 0.05, r - 0.05, r + 0.05, look.wood),
      ...[-half + 0.05, -post, post, half - 0.05].map((d) => F.solid([[s + d - 0.06, y0], [s + d + 0.06, y0], [s + d + 0.06, up(Math.abs(d))], [s + d - 0.06, up(Math.abs(d))]], -0.1, 0.02, look.wood)), F.solid([[s - h, o.open], [s + h, o.open], [s, G.y - 0.16]], -0.09, 0.015, look.wood), F.solid([[s - h - 0.05, o.open - 0.04], [s + h + 0.05, o.open - 0.04], [s + h, o.open + 0.07], [s - h, o.open + 0.07]], -0.1, 0.05, look.wood),
      ...(o.screens ? [F.solid([[s - half + 0.05, r], [s + half - 0.05, r], [s + half - 0.05, up(half)], [s + h, o.open], [s - h, o.open], [s - half + 0.05, up(half)]], -0.07, -0.05, o.screens)] : ([-1, 1] as const).map((k) => F.solid([[s + k * post, r], [s + k * half, r], [s + k * half, up(half)], [s + k * post, up(post)]], -0.08, -0.01, look.wood))),
      ...([-1, 1] as const).flatMap((k) => K.slope([[c + k * G.half, z + 0.28, G.foot], [c, z + 0.28, G.y], [c, meet(G.y), G.y], [c + k * G.half, meet(G.foot), G.foot]], look.tiles, look.line, 0.12)), ...verge(K, c, G.half, G.foot, G.y, z + 0.32, z, look.wood, 0.26, look.dim),
      ...[-half + 0.1, half - 0.1].map((d) => hull(look.wood, ...[c + d - 0.06, c + d + 0.06].flatMap((a): P3[] => [[a, f, y0 - 0.12], [a, z, y0 - 0.12], [a, z - 0.05, y0 - 0.26], [a, f + 0.2, y0 - 0.62], [a, f, y0 - 1.0]]))),
      ...(o.finial ? nearOnly([hull(o.finial, ...[G.y - 0.05, G.y + 0.4].flatMap((y): P3[] => [[c - 0.03, z + 0.2, y], [c + 0.03, z + 0.2, y], [c, z + 0.26, y]])), hull(o.finial, [c - 0.03, z + 0.2, G.y + 0.36], [c + 0.03, z + 0.2, G.y + 0.36], [c, z + 0.42, G.y + 0.44], [c, z + 0.2, G.y + 0.48])]) : []),
    ];
  }
  function roof(o: { gutter: string; rear?: { from: number; deck: { d: number; b0: number; y: number } } }): RoofPart[] {
    const { eave, over, deck } = t.roof, p = X(0), out = X(t.end + 0.25), half = (b0: number, b1: number, D: { d: number; b0: number; b1: number; y: number }): RoofPart[] => cutRoof(K, { eaves: [Math.min(p, out), b0, Math.max(p, out), b1], y0: eave, deck: [Math.min(p, X(D.d)), D.b0, Math.max(p, X(D.d)), D.b1], y1: D.y }, look.tiles, look.line, look.deck, t.k > 0 ? { west: true } : { east: true });
    return [
      ...half(o.rear ? o.rear.from : t.back, f + over, deck), ...(o.rear ? half(t.back - 0.2, o.rear.from + 0.1, { ...o.rear.deck, b1: o.rear.from }) : []),
      K.gutter(Math.min(p, X(G.d - G.half + 0.4)), Math.max(p, X(G.d - G.half + 0.4)), f + over, eave + 0.02, o.gutter), box(0, G.d - G.half + 0.4, f - 0.05, f + over - 0.02, eave - 0.24, eave - 0.1, o.gutter), hull(o.gutter, ...[t.back - 0.2, f + 0.1].flatMap((b): P3[] => [[out, b, eave - 0.14], [out + t.k * 0.1, b, eave - 0.12], [out + t.k * 0.12, b, eave], [out, b, eave]])),
    ];
  }
  function middle(o: { w: number; b: number; y0: number; y1: number; peak: number; face: string }): RoofPart[] {
    const p = t.party, S = K.front(p - o.w / 2, p + o.w / 2, o.b);
    K.sash(S, p - o.w * 0.4, p - o.w * 0.06, o.y0 + 0.35, o.y1 - 0.14, { frame: look.sashes, sill: false }); K.sash(S, p + o.w * 0.06, p + o.w * 0.4, o.y0 + 0.35, o.y1 - 0.14, { frame: look.sashes, sill: false });
    return dormer(K, p - o.w / 2, p + o.w / 2, o.b, slopeAt(Math.min(o.peak, t.roof.deck.y - 0.1)) - 0.1, o.y0, o.y1, o.peak, { side: look.wood, face: o.face, tiles: look.tiles, line: look.line, trim: look.wood, over: 0.24, feet: 0.12 });
  }
  const side = t.k > 0 ? K.east(X(t.end), t.back, f) : K.west(X(t.end), t.back, f), back = K.back(Math.min(X(0), X(t.end)), Math.max(X(0), X(t.end)), t.back);
  return { ...K, K, X, W, wall, A, d0, d1, box, line, walls, porch, oriel, attic, roof, middle, side, back, slopeAt };
}
export { DARK, GLASS };
export type { Pt };
