import type { RoofPart } from '../../appearance/profile.ts';
import type { WallSurface } from '../../wall-surface.ts';
import { about, bayOf, flat, lid } from './baldwin-north-end.ts';
import { crown, type Slopes } from './baldwin-north-gables.ts';
import { halfHouse } from './baldwin-north-halves.ts';
import { bar, LINING, nearOnly, range, type P3, type Pt, type Side } from './baldwin-north-pieces.ts';
import type { AB, House } from './baldwin-north-plan.ts';
import { frieze } from './baldwin-south-pieces.ts';
import { along, type Pair } from './cecil-south-plan.ts';
import { peak, verge } from './spadina-crescent-pieces.ts';

export interface PairLook {
  paint: string; seam: string; relief: string; brick: string; mortar: string;
  trim: string; panel: string; edge: string; scales: string; scaleLine?: WallSurface;
  tiles: string; line: string; stone: string; frame: string; sill: string; gutter: string; lining?: string;
}
export function pairHouse(house: House, h: Pair, look: PairLook) {
  const T = halfHouse(house, h.party, h.k, { brick: look.brick, mortar: look.mortar, frame: look.frame, sill: look.sill, shade: look.relief }), { K, X, H, slab, line } = T, { on, course } = K, { gable: G, bay, ridge } = h, c = G.d, m = (G.y - G.foot) / G.half;
  const P = bayOf(T, [[bay.in, h.wall], [bay.f0, h.face], [bay.f1, h.face], [bay.out, h.wall]]), lift = (S: Side): Side => K.lift(S, 0.06), near = lift(P.near), mid = lift(P.mid), far = lift(P.far), entry = lift(T.frontOf(0, bay.in, h.wall));
  const path = line([0, h.wall], [bay.in, h.wall], [bay.f0, h.face], [bay.f1, h.face], [bay.out, h.wall]), S: Slopes = { front: [-0.75, 8.15], back: [h.back - 0.2, G.foot], ridge: [ridge.b, ridge.y] };
  const pane = (F: Side, p: number, q: number, y0: number, y1: number, wide = false): RoofPart[] => {
    const u = (p + q) / 2;
    K.sash(F, p, q, y0, y1, wide ? { lights: 2 } : {});
    return [...crown(F, p, q, y1, 0.1, look.trim, look.relief, { shade: look.seam }), ...(wide ? [on(F, u - 0.08, u + 0.08, y0, y1 + 0.08, 0.12, look.trim), ...nearOnly([on(F, u - 0.1, u + 0.1, y1 - 0.42, y1 - 0.36, 0.14, look.trim)])] : [])];
  };

  function front(o: { low?: readonly [number, number]; high?: readonly [number, number]; over?: boolean; vents?: boolean } = {}): RoofPart[] {
    const [l0, l1] = o.low ?? [1.78, 4.02], [h0, h1] = o.high ?? [5.27, 7.4], w = 0.8;
    const wave = (F: Side, p: number, q: number, y: number): RoofPart[] => { const n = Math.max(2, Math.round(Math.abs(q - p) / 0.42)); return range(n).flatMap((i) => { const a = p + ((q - p) * i) / n, z = p + ((q - p) * (i + 1)) / n, s = Math.min(F.s(a), F.s(z)), t = Math.max(F.s(a), F.s(z)), arc = (r: number): Pt[] => range(5).map((j) => { const v = (j / 4) * 2 - 1; return [(s + t) / 2 + (v * (t - s)) / 2, y - r * (1 - v * v)]; }), up = arc(0.1); return range(4).map((j) => F.F.solid([up[j]!, up[j + 1]!, [up[j + 1]![0], up[j + 1]![1] - 0.05], [up[j]![0], up[j]![1] - 0.05]], -0.02, 0.022, look.relief)); }); };
    return [
      course(path, 1.0, 8.22, 0.06, look.paint, 'painted-brick', look.seam), course(path, 0, 1.07, 0.1, look.stone, 'rough-stone', '#8d8b84'),
      ...pane(mid, X(c - w), X(c + w), l0, l1, true), ...pane(mid, X(c - w), X(c + w), h0, h1, true), ...[near, far].flatMap((F) => { const [p, q] = about(F, 0.36); return [...pane(F, p, q, l0, l1), ...pane(F, p, q, h0, h1), ...nearOnly(wave(F, 0.2, F.F.length - 0.2, h0 - 0.28))]; }),
      ...(o.over === false ? [] : pane(entry, X(0.42), X(1.34), h0 + 0.08, h1)), on(mid, X(c - 0.4), X(c + 0.4), 0.32, 0.8, 0.07, look.panel),
      ...nearOnly([course(path, 4.4, 4.46, 0.08, look.relief), course(path, 7.05, 7.1, 0.08, look.relief), course(path, l1 - 0.42, l1 - 0.36, 0.08, look.relief), ...wave(mid, X(bay.f0 + 0.1), X(bay.f1 - 0.1), h0 - 0.28), ...wave(entry, X(0.2), X(1.6), h0 - 0.22)]),
    ];
  }
  function crest(o: { attic?: readonly [number, number]; panels?: boolean } = {}): RoofPart[] {
    const b = h.over, wide = 2.13, [y0, y1] = o.attic ?? [8.56, 9.67], F = T.frontOf(c - wide, c + wide, b + 0.02), W = T.frontOf(c - 2.4, c + 2.4, b - 0.04), at = (j: number, x: number): number => X(c + j * x), rail = 9.95, reach = (G.y - 0.42 - rail) / m, sides = [-1, 1] as const;
    const scroll = (d: number, foot: number): RoofPart[] => { const bw = d < bay.f0 ? h.wall : h.wall + 0.3, L = b - 0.06 - bw, top = 7.58, hh = top - foot, q = (t: number): readonly [number, number] => [bw + L * (1 - Math.cos((t * Math.PI) / 2)), foot + hh * Math.sin((t * Math.PI) / 2)]; return [...range(4).map((i) => { const [u0, v0] = q(i / 4), [u1, v1] = q((i + 1) / 4); return H(look.trim, ...[d - 0.06, d + 0.06].flatMap((x): P3[] => [[x, u0, v0], [x, u1, v1], [x, u0, Math.min(top, v0 + 0.26)], [x, u1, Math.min(top, v1 + 0.2)]])); }), slab(d - 0.08, bw - 0.02, d + 0.08, bw + 0.12, foot - 0.12, top, look.trim)]; };
    K.sash(W, at(-1, 0.66), at(-1, 0.07), y0, y1, { sill: false }); K.sash(W, at(1, 0.07), at(1, 0.66), y0, y1, { sill: false });
    return [
      slab(c - wide, h.wall + 0.1, c + wide, b, 7.58, 8.3, look.trim), ...peak(K, T.k > 0 ? [X(c - 2.4), b - 0.06] : [X(c + 2.4), b - 0.06], T.k > 0 ? [X(c + 2.4), b - 0.06] : [X(c - 2.4), b - 0.06], { at: X(c), half: G.half, foot: G.foot, y: G.y }, 8.28, look.scales, look.scaleLine ?? 'fishscale', look.relief),
      ...verge(K, X(c), G.half + 0.03, G.foot, G.y, b + 0.27, b - 0.05, look.trim, 0.34, look.lining ?? LINING), ...K.barge(...T.span(c - G.half - 0.05, c + G.half + 0.05), G.foot + 0.04, [X(c), G.y + 0.06], b + 0.3, look.edge, 0.1, 0.05),
      on(F, at(-1, wide + 0.04), at(1, wide + 0.04), 8.24, 8.34, 0.07, look.trim), on(F, at(-1, wide + 0.04), at(1, wide + 0.04), 7.56, 7.63, 0.05, look.trim),
      ...sides.flatMap((j) => [on(W, at(j, 0.68), at(j, 0.84), 8.3, rail, 0.1, look.trim), on(F, at(j, 0.08), at(j, 0.6), 7.95, 8.19, 0.02, look.panel), on(F, at(j, 0.86), at(j, 1.92), 7.95, 8.19, 0.02, look.panel)]), on(W, X(c - 0.08), X(c + 0.08), 8.3, rail, 0.12, look.trim),
      on(W, at(-1, reach), at(1, reach), rail - 0.12, rail + 0.1, 0.12, look.trim), on(W, at(-1, 0.86), at(1, 0.86), 8.34, y0, 0.08, look.trim), ...scroll(c - 2.02, 6.75), ...scroll(c + 2.02, 6.9),
      ...nearOnly([...sides.flatMap((j) => [...[0.08, 0.76, 1.45, 2.03].map((x) => on(F, at(j, x - 0.04), at(j, x + 0.04), 7.62, 7.86, 0.05, look.trim)), on(W, at(j, 0.66), at(j, 0.92), rail - 0.24, rail - 0.12, 0.17, look.trim)]), on(F, at(-1, wide), at(1, wide), 7.86, 7.92, 0.04, look.trim)]),
    ];
  }
  function roof(o: { party?: boolean } = {}): RoofPart[] {
    const g = h.over + 0.24, i0 = c - G.half, o1 = c + G.half, r: P3 = [c, ridge.b, ridge.y], v = -1.02, back = h.back - 0.2, R = (q: readonly P3[]): RoofPart[] => T.slopeOf(q, look.tiles, look.line);
    return [
      ...R([[i0, g, G.foot], [c, g, G.y], r, [i0, v, G.foot]]), ...R([[o1, g, G.foot], [c, g, G.y], r, [o1, back, G.foot]]), ...R([[0, -0.75, 8.15], [i0 - 0.02, -0.75, 8.15], r, [0, ridge.b, ridge.y]]), ...R([[0, ridge.b, ridge.y], r, [o1, back, G.foot], [0, back, G.foot]]),
      slab(0, h.wall, i0, -0.79, 7.9, 8.03, look.trim), slab(0, -0.82, i0, -0.76, 7.86, 8.12, look.trim), K.gutter(...T.span(0, i0), -0.75, 8.16, look.gutter), slab(h.end - 0.1, back + 0.05, o1 - 0.03, h.wall, 8.08, 8.2, look.trim), slab(0, back + 0.02, o1 - 0.05, h.back + 0.1, 8.08, 8.2, look.trim),
      ...(o.party ? [H(look.brick, ...[0, 0.16].flatMap((d): P3[] => [[d, h.wall, 8.15], [d, h.back, 8.15], [d, ridge.b, ridge.y - 0.05]]))] : []),
    ];
  }
  function dormer(o: { d0: number; d1: number; w0: number; w1: number; y0: number; y1: number; b: number; face: string; side: string; lid: string; over: number }): RoofPart[] {
    const F = T.frontOf(o.d0, o.d1, o.b), in0 = o.d0 > 0 ? o.over : 0;
    K.sash(F, X(o.w0), X(o.w1), o.y0 + 0.45, o.y1 - 0.3, { sill: false });
    return [
      slab(o.d0, -5.6, o.d1, o.b - 0.05, o.y0 - 0.4, o.y1, o.side), slab(o.d0, o.b - 0.1, o.d1, o.b, o.y0, o.y1, o.face), slab(o.d0 - in0, -5.9, o.d1 + o.over, o.b + o.over, o.y1, o.y1 + 0.13, look.trim), slab(o.d0 - in0, -5.95, o.d1 + o.over + 0.03, o.b + o.over + 0.03, o.y1 + 0.12, o.y1 + 0.2, o.lid),
      ...nearOnly([on(F, X(o.w0 - 0.14), X(o.w0 - 0.04), o.y0 + 0.1, o.y1, 0.05, look.trim), on(F, X(o.w1 + 0.04), X(o.w1 + 0.14), o.y0 + 0.1, o.y1, 0.05, look.trim), on(F, X(o.w0 - 0.1), X(o.w1 + 0.1), o.y0 + 0.36, o.y0 + 0.44, 0.09, look.trim)]),
    ];
  }
  function rear(o: { wing?: false; shed: string; kind?: WallSurface; mortar?: string; roof: string; rim: string; pots?: number; stack?: readonly [d: number, b: number, y: number] }): RoofPart[] {
    const w = h.wing, s = h.shed, [d, b, y] = o.stack ?? [5.6, -4.3, 12.7], B = T.backOf(w.d0, w.d1, w.b), O = T.outside(w.d1, w.b, h.back), D = T.outside(h.end, h.back, h.wall), E = K.lift(T.backOf(s.d0, s.d1, s.b), 0.07);
    for (const [y0, y1] of [[4.6, 6.4]] as const) for (const u of [1.3, 3.7]) K.sash(B, X(u), X(u + 0.85), y0, y1);
    K.sash(B, X(0.4), X(1.0), 8.3, 9.5); for (const v of [-13.6, -16.0]) K.sash(O, v - 0.4, v + 0.4, 4.7, 6.4); K.sash(O, -14.4, -13.4, 1.6, 3.3); K.sash(D, -9.6, -8.8, 4.7, 6.4); K.sash(D, -10.2, -9.2, 1.6, 3.4); K.sash(E, X(s.d0 + 0.3), X(s.d0 + 0.95), 1.4, 2.5);
    return [
      ...(o.wing === false ? [] : T.wing({ end: w.d1, b: w.b, eave: w.eave, y: w.ridge }, h.back, S, look.tiles, look.line, look.gutter, look.trim)), course(line([s.d1, w.b], [s.d1, s.b], [s.d0, s.b], [s.d0, w.b]), 0, s.top, 0.07, o.shed, o.kind ?? 'siding', o.mortar), ...flat(T, s.d0, s.b, s.d1, w.b, s.top, o.roof, o.rim),
      ...K.door(E, X(s.d1 - 1.15), X(s.d1 - 0.25), 0.2, 2.35, { frame: look.trim, leaf: '#6b6a64' }), slab(s.d1 - 1.3, s.b - 0.7, s.d1 - 0.1, s.b, 0, 0.18, '#9a968c'), ...K.stack(X(d), b, 0.55, 0.9, 8.6, y, look.brick, look.mortar, look.relief, o.pots ?? 2),
    ];
  }
  function porch(o: { tiles: string; line: string; brace: string; floor: string; pier?: readonly [colour: string, seam: string, y: number]; skirt: string; out?: number }): RoofPart[] {
    const d1 = o.out ?? 2.5, b = 0.9, F = T.frontOf(0, d1, b), y1 = 4.0, post = (p: number, q: number, y0: number): RoofPart => slab(p, b - 0.06, q, b + 0.06, y0, y1 + 0.02, look.trim), pier = o.pier;
    const brace = (d: number, j: 1 | -1, r: number): RoofPart[] => range(4).map((i) => { const e = (t: number, g: number): Pt => { const v = (t * Math.PI) / 8; return [F.s(X(d + j * (r - (r - g) * Math.sin(v)))), y1 - 0.32 - r + (r - g) * Math.cos(v)]; }; return F.F.solid([e(i, 0), e(i + 1, 0), e(i + 1, 0.07), e(i, 0.07)], -0.03, 0.03, o.brace); });
    return [
      slab(0, h.wall - 0.02, d1 + 0.1, b + 0.08, h.floor - 0.12, h.floor, o.floor), slab(0, h.wall, d1 + 0.02, b, 0, h.floor - 0.1, o.skirt), ...lid(T, { d0: 0, d1: d1 + 0.5, edge: b + 0.28, wall: h.wall, low: 4.18, high: 5.12, hip1: 1.3, tiles: o.tiles, line: o.line, trim: look.trim, lining: look.lining, fascia: 0.17, gutter: look.gutter }),
      slab(0, b - 0.05, d1 + 0.06, b + 0.05, y1 - 0.02, y1 + 0.09, look.trim), post(0, 0.06, h.floor), post(d1 - 0.06, d1 + 0.06, pier ? pier[2] : h.floor), ...frieze(F, X(0.06), X(d1 - 0.06), y1 - 0.28, y1, look.trim, { bracket: 0.12, pitch: 0.16 }), ...nearOnly([...brace(0.06, 1, 0.62), ...brace(d1 - 0.06, -1, 0.62)]),
      ...(pier ? [K.block4(X(d1) - 0.21, b - 0.21, X(d1) + 0.21, b + 0.21, 0, pier[2] - 0.08, pier[0], 'brick', pier[1]), slab(d1 - 0.24, b - 0.24, d1 + 0.24, b + 0.24, pier[2] - 0.08, pier[2], look.stone)] : []),
    ];
  }
  const steps = (d0: number, d1: number, n: number, tread: number, colour: string, worn?: string, b = 0.98): RoofPart[] => K.flight(...T.span(d0, d1), b, h.floor, n, tread, colour, worn);
  const banister = (d: number, n: number, tread: number, colour: string, b = 0.98, newel = 0.07): RoofPart[] => { const b1 = b + tread * (n - 1), foot = h.floor / n; return [...K.fence([[X(d), b, h.floor], [X(d), b1, foot]], 0.85, colour, { pitch: 0.2 }), slab(d - newel, b1 - newel, d + newel, b1 + newel, 0, foot + 1.0, colour), slab(d - newel, b - newel, d + newel, b + newel, 0, h.floor + 1.0, colour)]; };
  const door = (leaf: string, o: { d0?: number; d1?: number; y1?: number; panes?: readonly (readonly [number, number, number, number])[]; frame?: string } = {}): RoofPart[] => K.door(entry, X(o.d0 ?? 0.42), X(o.d1 ?? 1.38), h.floor, o.y1 ?? 3.86, { frame: o.frame ?? look.trim, leaf, panes: o.panes ?? [[0.16, 0.5, 0.84, 0.92]], light: 0.5, knob: h.k > 0 ? 'l' : 'r' });
  const spout = (d: number, y0 = 0.3): RoofPart[] => K.pipe(entry, X(d), y0, 7.75, look.gutter, 0.3);
  return { ...T, T, h, S, m, c, near, mid, far, entry, pane, front, crest, roof, dormer, rear, porch, steps, banister, door, spout, bayPath: path as readonly AB[], doorAt: K.ab(along(h, 0.9), h.wall), bar };
}
export type PairHouse = ReturnType<typeof pairHouse>;
