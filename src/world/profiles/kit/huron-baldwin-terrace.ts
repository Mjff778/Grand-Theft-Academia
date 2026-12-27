import type { RoofPart } from '../../appearance/profile.ts';
import { dormer, endWall, mainRoof } from './baldwin-north-gables.ts';
import { DARK, houseKit, LINING, nearOnly, painted, range, stroke, type Look, type P3, type Side } from './baldwin-north-pieces.ts';
import type { AB } from './baldwin-north-plan.ts';
import { terraced, TERRACE as T, type Terraced } from './huron-baldwin-plan.ts';
import { bayLights } from './ross-gables.ts';
import { number as digits } from './spadina-bloor-signs.ts';
import { deck } from './spadina-willcocks-bays.ts';
import type { Skin, Tiles } from './huron-gabled.ts';

export const STONE = '#b9b3a4', OLD_BRICK = '#80694f', OLD_SEAM = '#917c62', FIRE = '#6d4a3d';
export interface Oriel { path: readonly [AB, AB, AB, AB]; y0: number; y1: number; lights: readonly [number, number]; half: number; side: number; colour: string; panes?: number }

export function terraceKit(t: Terraced, look: Look, roof: Tiles, trim: string) {
  const K = houseKit(terraced(t), look), { slab, hull, on } = K, { a0, a1 } = t, P = T.porch, S = T.slope, wall = K.lift(K.front(a0, a1, T.wall), 0.02), at = (y: number): number => S.front[0] + ((y - S.front[1]) / (S.ridge[1] - S.front[1])) * (S.ridge[0] - S.front[0]);
  const roofs = (o: { gutter: string; back: Skin; deck: string; at: readonly (readonly [a: number, w: number, y0: number, y1: number])[]; frame?: string }): RoofPart[] => {
    const B = K.lift(K.back(a0, a1, T.back), 0.13);
    for (const [a, w, y0, y1] of o.at) K.sash(B, a - w / 2, a + w / 2, y0, y1, { sill: STONE, frame: o.frame });
    return [
      ...mainRoof(K, a0, a1, { front: S.front, back: S.back, ridge: S.ridge }, roof.tiles, roof.line), slab(a0, T.wall - 0.05, a1, S.front[0] - 0.04, 6.76, 6.9, trim), slab(a0, S.front[0] - 0.07, a1, S.front[0] - 0.01, 6.72, 7.04, trim), K.gutter(a0, a1, S.front[0], 7.07, o.gutter),
      ...deck(K, a0, T.back, a1, S.back[0] + 0.15, T.deck, o.deck, OLD_BRICK, 0.12), K.course([[a1, T.back], [a0, T.back]], 0, T.deck - 0.1, 0.08, o.back.colour, o.back.kind, o.back.mortar), K.gutter(a0, a1, T.back - 0.04, T.deck - 0.02, o.gutter, -1),
    ];
  };
  const fire = (a: number, end?: 1 | -1): RoofPart[] => {
    const u = a - 0.14, v = a + 0.14, fin = (y: number, h: number, g: number, col: string): RoofPart[] => ([[S.front[0] + 0.05, S.front[1]], [S.back[0], S.back[1]]] as const).map(([b, f]) => hull(col, ...[u - g, v + g].flatMap((p): P3[] => [[p, b, f + y], [p, S.ridge[0], S.ridge[1] + y], [p, b, f + y + h], [p, S.ridge[0], S.ridge[1] + y + h]])));
    return [
      ...fin(-0.3, 0.68, 0, FIRE), ...fin(0.36, 0.07, 0.05, '#4d4a47'), slab(u, S.front[0] - 0.4, v, S.front[0] + 0.2, 6.7, 7.75, FIRE), slab(u - 0.05, S.front[0] - 0.42, v + 0.05, S.front[0] + 0.25, 7.75, 7.83, '#4d4a47'), slab(u, S.front[0] - 0.2, v, S.front[0] + 0.1, 6.45, 6.72, FIRE), slab(u, T.back, v, S.back[0], T.deck - 0.05, 8.05, FIRE), slab(u - 0.04, T.back - 0.02, v + 0.04, S.back[0], 8.05, 8.11, '#4d4a47'),
      ...(end ? endWall(K, a, end, S.back[0], T.wall, 6.5, { front: S.front, back: S.back, ridge: S.ridge }, { out: 0.02 }) : []),
    ];
  };
  const front = (d: { a0: number; a1: number; win: readonly [number, number]; face: string; frame: string; side: string; tiles?: Tiles; peak?: number; mark?: string }): RoofPart[] => {
    const F = K.lift(K.front(d.a0, d.a1, -3.0), 0.03), c = (d.a0 + d.a1) / 2, y = d.peak ?? 9.8; K.sash(F, d.win[0], d.win[1], 7.96, 8.88, { frame: d.frame, sill: d.face, rail: 0.45 });
    return [
      ...dormer(K, d.a0, d.a1, -3.0, at(y) + 0.45, at(7.9) > -3 ? 7.4 : 7.45, 9.16, y, { side: d.side, face: d.face, tiles: (d.tiles ?? roof).tiles, line: (d.tiles ?? roof).line, trim: d.face, over: 0.44, feet: -0.02 }), slab(d.a0 - 0.32, -3.02, d.a1 + 0.32, -2.72, 9.04, 9.16, d.face),
      ...nearOnly([...[d.a0 + 0.1, d.a1 - 0.1].map((a) => on(F, a - 0.1, a + 0.1, 7.55, 9.05, 0.04, d.frame)), ...(d.mark ? [on(F, c - 0.05, c + 0.05, 9.2, 9.62, 0.2, d.mark), on(F, c - 0.42, c + 0.42, 9.26, 9.34, 0.2, d.mark)] : [])]),
    ];
  };
  const oriel = (o: Oriel): RoofPart[] => {
    const q = o.path, [p, , , s] = q, ring = (y: number, g = 0): P3[] => q.map(([a, b], i): P3 => [a + (i < 2 ? g : -g), b - (i === 1 || i === 2 ? g : 0), y]);
    return [
      hull(o.colour, ...ring(o.y0), ...ring(o.y1), [p[0], T.wall - 0.1, o.y0], [s[0], T.wall - 0.1, o.y0], [p[0], T.wall - 0.1, o.y1], [s[0], T.wall - 0.1, o.y1]), hull(o.colour, ...ring(o.y0 + 0.02), ...ring(o.y0 - 0.22, 0.22)), K.course(q, o.y0 - 0.05, o.y0 + 0.07, 0.06, o.colour), K.course(q, o.y1 - 0.12, o.y1 + 0.02, 0.09, o.colour),
      ...bayLights(K, q, [o.lights], { half: o.half, side: o.side, frame: o.colour, sill: false, lights: o.panes }, 0.03),
    ];
  };
  const box = (p: number, q: number, y: number, face: string, top: string, win?: readonly [number, number]): RoofPart[] => {
    const B = K.lift(K.back(p, q, -12.2), 0.03); if (win) K.sash(B, win[0], win[1], 9.0, y - 0.25, { sill: false });
    return [slab(p, -12.2, q, -8.9, 8.2, y, face), slab(p - 0.12, -12.35, q + 0.12, -8.8, y, y + 0.12, top)];
  };
  const porch = (o: { piers: readonly number[]; brick: Skin; beam: string; gutter: string; roof: Tiles; steps: string; worn: string; rail: string; under: string; left?: number; right?: number }): RoofPart[] => {
    const l = a0 - (o.left ?? 0), r = a1 + (o.right ?? 0), e = P.b + 0.36, [s0, s1] = t.steps, F = K.lift(K.front(a0, a1, P.b), 0.02), white = '#cbc9c1';
    return [
      slab(a0, T.wall, a1, P.b, P.floor - 0.14, P.floor, '#8a867d'), slab(a0 + 0.05, T.wall, a1 - 0.05, P.b - 0.16, 0, P.floor - 0.14, '#34322f'), slab(a0, P.b - 0.12, a1, P.b + 0.02, P.floor - 0.3, P.floor - 0.02, o.under),
      ...K.slope([[l, e, P.eave + 0.02], [r, e, P.eave + 0.02], [r, T.wall, P.high], [l, T.wall, P.high]], o.roof.tiles, o.roof.line, 0.1), slab(a0, T.wall, a1, T.wall + 0.08, P.high - 0.04, P.high + 0.1, white), K.gutter(l, r, e, P.eave + 0.05, o.gutter), slab(l, e - 0.05, r, e, P.eave - 0.16, P.eave + 0.02, o.gutter),
      slab(l + 0.1, P.b - 0.26, r - 0.1, P.b - 0.02, P.beam, P.eave - 0.02, o.beam), slab(l + 0.05, T.wall, r - 0.05, e - 0.05, P.eave - 0.12, P.eave - 0.06, LINING), ...([[o.left, l + 0.1], [o.right, r - 0.34]] as const).flatMap(([w, p]) => (w ? [slab(p, T.wall, p + 0.24, P.b - 0.1, P.beam, P.eave - 0.04, o.beam), hull(o.beam, ...[p + 0.02, p + 0.2].flatMap((a): P3[] => [[a, T.wall, P.eave - 0.05], [a, T.wall, P.high - 0.08], [a, P.b, P.eave - 0.05]]))] : [])),
      ...o.piers.flatMap((c) => [K.block4(c - 0.33, P.b - 0.62, c + 0.33, P.b + 0.04, 0.62, 1.8, o.brick.colour, o.brick.kind, o.brick.mortar), slab(c - 0.38, P.b - 0.67, c + 0.38, P.b + 0.08, 0, 0.62, '#9a968c'), slab(c - 0.4, P.b - 0.69, c + 0.4, P.b + 0.11, 1.8, 1.93, STONE),
        ...[-0.17, 0.17].flatMap((d) => [hull(white, ...([[0.13, 1.93], [0.095, P.beam - 0.1]] as const).flatMap(([w, y]) => [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([i, j]): P3 => [c + d + i! * w, P.b - 0.2 + j! * w, y]))), slab(c + d - 0.14, P.b - 0.34, c + d + 0.14, P.b - 0.06, P.beam - 0.1, P.beam + 0.01, white)])]),
      ...K.flight(s0, s1, P.b, P.floor, 5, 0.29, o.steps, o.worn), ...[s0 + 0.04, s1 - 0.04].flatMap((a) => K.fence([[a, P.b + 0.02, P.floor], [a, P.b + 1.3, 0.1]], 0.9, o.rail, { pitch: 0.16, width: 0.05, thick: 0.05, rail: 0.07 })), ...nearOnly([on(F, s0, s1, P.floor - 0.06, P.floor + 0.005, 0.03, o.worn)]),
    ];
  };
  const lattice = (p: number, q: number, colour: string, b: number = P.b): RoofPart[] => { const F = K.lift(K.front(p, q, b), -0.1).F, L = q - p, h = P.floor - 0.38, y = 0.06; return nearOnly(painted(F, range(Math.floor((L - h) / 0.2)).flatMap((i) => [stroke([i * 0.2, y, i * 0.2 + h, y + h, 0.035, 0.035]), stroke([i * 0.2 + h, y, i * 0.2, y + h, 0.035, 0.035])]), colour, 0.02)); };
  const glazed = (F: Side, board: string): RoofPart[] => { K.sash(F, -2.6, -0.62, 1.95, 3.42, { frame: '#cbc9c1', sill: false, lights: 3, rail: 0.34 }); return [on(F, -2.83, -0.5, P.floor - 0.1, 1.86, 0.02, board), on(F, -2.83, -0.5, 1.86, P.beam, 0.0, '#cbc9c1'), ...nearOnly([on(F, -2.56, -0.66, 2.92, 2.98, 0.1, '#cbc9c1'), ...range(6).map((i) => on(F, -2.83, -0.5, 0.92 + i * 0.16, 0.935 + i * 0.16, 0.026, DARK))])]; };
  const head = (p: number, q: number, y: number, h = 0.27, colour = STONE): RoofPart => on(wall, p - 0.14, q + 0.14, y + 0.02, y + h, 0.045, colour);
  const number = (a: number, y: number, text: string, out = 0.07): RoofPart[] => nearOnly(digits(wall.F, wall.s(a) - 0.2, y, 0.17, text, '#d6d3ca', out));
  return { ...K, K, wall, roofs, fire, dormer: front, oriel, box, porch, lattice, glazed, head, number };
}
