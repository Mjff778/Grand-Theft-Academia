import type { RoofPart } from '../../appearance/profile.ts';
import type { WallSurface } from '../../wall-surface.ts';
import { about, dentils, flat, key } from './baldwin-north-end.ts';
import { gable } from './baldwin-north-gables.ts';
import { halfHouse, type Half } from './baldwin-north-halves.ts';
import { houseKit, nearOnly, range, type P3, type Side } from './baldwin-north-pieces.ts';
import type { AB, House } from './baldwin-north-plan.ts';
import { cutRoof, fan, lit, railing, sideGable, verge } from './spadina-crescent-pieces.ts';
import { BAY_PAIR, PAIR as P, type Cut } from './spadina-crescent-plan.ts';

export interface Coat {
  hung: string; kind: WallSurface; seam: string;
  board: string; frame: string; trim: string; door: string; transom: string;
}
export interface PairLook { brick: string; mortar: string; soft: string; stone: string; tiles: string; line: string; coats: readonly [south: Coat, north: Coat]; porch: string; soffit: string; rail: string; step: string; dormer: string; lattice: string; gutter: string; pots: string }
type BY = readonly [number, number];
const roofOf = (): Cut => { const { eaves: [a0, b0, a1, b1], deck: [c0, d0, c1, d1], y0, y1 } = P.cut; return { eaves: [P.party + a0, b0, P.party + a1, b1], deck: [P.party + c0, d0, P.party + c1, d1], y0, y1 }; };

function front(house: House, h: Half, L: PairLook, C: Coat): RoofPart[] {
  const { K, X } = h, south = h.k < 0, free = (p: AB, q: AB): Side => { const [l, r] = h.line(p, q); return { F: K.side(l!, r!).F, s: (x) => x }; }, g = P.gable, gd = south ? g.left : g.right, a = X(gd), face = south ? P.flat.b : -0.6;
  const F = south ? h.frontOf(P.flat.d0, P.flat.d1, face) : h.frontOf(BAY_PAIR[1]![0], BAY_PAIR[2]![0], face), W = h.frontOf(0, south ? P.flat.d0 : 2.2, P.wall), path = south ? h.line([P.flat.d0, face], [P.flat.d1, face]) : h.line(...BAY_PAIR), end = south ? [] : [h.line([5.4, P.side], [P.end, P.side])];
  const G = houseKit(house, { brick: C.hung, mortar: C.seam, frame: C.frame, sill: false, surface: C.kind, shade: L.mortar }), d0 = south ? P.flat.d0 - 0.05 : 1.75, d1 = 5.72, over = face + 0.12, GF = G.front(...h.span(d0, d1), over), S = { front: [P.cut.eaves[3], P.cut.y0] as BY, ridge: [P.cut.deck[3], P.cut.y1] as BY, back: [P.cut.deck[1], P.cut.y1 - 1] as BY };
  const w = south ? 2.1 : 1.5, c = south ? 3.8 : 3.76, gw = south ? 0.78 : 0.62, q = { frame: C.frame, t: C.trim, plate: C.trim } as const, small = [0.6, 1.42] as const;
  const three = [-0.68, 0, 0.68]; for (const o of three) G.sash(GF, X(gd + o - 0.27), X(gd + o + 0.27), 8.78, 9.9, { rail: 0.5, frame: C.frame });
  return [
    ...[path, ...end].flatMap((p) => [K.course(p, 0, 0.64, 0.07, L.stone, 'rough-stone', '#5b5348'), K.course(p, 5.22, 5.36, 0.09, L.stone), K.course(p, 4.24, 4.44, 0.045, L.stone)]),
    ...lit(K, F, X(c - gw), X(c + gw), 1.9, 3.98, 3.3, C.frame, { ...q, stained: true, sill: L.stone }), ...fan(F, X(c), 5.4, w, south ? 6.35 : 6.4, south ? 0.78 : 0.75, { frame: C.trim, ring: L.soft, deep: 0.34, stained: true, posts: south ? [-0.56, 0.56] : [], light: C.frame }), key(F, X(c), south ? 7.14 : 7.16, 7.6, L.soft, 0.16),
    ...(south ? [] : ([[BAY_PAIR[0]!, BAY_PAIR[1]!], [BAY_PAIR[2]!, BAY_PAIR[3]!]] as const).flatMap(([p, r]) => { const s = free(p, r); return [...lit(K, s, ...about(s, 0.22), 1.9, 3.98, 3.3, C.frame, { ...q }), ...lit(K, s, ...about(s, 0.22), 5.4, 7.0, 6.2, C.frame, { ...q }), K.on(s, ...about(s, 0.36), 7.06, 7.3, 0.05, L.stone)]; })),
    ...lit(K, W, X(small[0]), X(small[1]), 5.45, 6.95, 6.2, C.frame, { plate: C.trim, sill: L.stone }), h.on(W, X(small[0] - 0.12), X(small[1] + 0.12), 7.04, 7.28, 0.05, L.stone),
    ...h.door(W, X(0.42), X(1.42), P.floor, 3.92, { frame: C.trim === '#c4bda9' ? '#8a6a55' : L.brick, leaf: C.door, light: 0.72, panes: [[0.18, 0.5, 0.82, 0.92]], knob: south ? 'r' : 'l' }), ...nearOnly(range(6).map((i) => { const u = 0.42 + 0.17 + (i % 3) * 0.24, y = P.floor + 0.18 + Math.floor(i / 3) * 0.42; return h.on(W, X(u), X(u + 0.18), y, y + 0.32, 0.1, C.transom); })),
    h.H(C.hung, ...[P.cut.eaves[3] - 2.2, over - 0.03].flatMap((b): P3[] => [d0, d1].flatMap((d): P3[] => [[d, b, P.gable.base], [d, b, 9.12]]))), h.H(C.hung, ...([[0.2, P.gable.base + 0.1], [0.02, P.gable.base + 0.5]] as const).flatMap(([t, y]): P3[] => [[d0 - t, over + t, y], [d1 + t, over + t, y], [d0 - t, over - 0.5, y], [d1 + t, over - 0.5, y]])),
    ...[[0.3, 7.98, 8.2], [0.18, 7.82, 7.99], [0.08, 7.66, 7.83]].map(([t, y0, y1]) => h.slab(d0 - t!, face - 0.4, d1 + t!, over + t!, y0!, y1!, C.board)), ...nearOnly(range(8).map((i) => { const d = d0 + 0.15 + (i * (d1 - d0 - 0.3)) / 7; return h.slab(d - 0.06, face, d + 0.06, over + 0.22, 7.8, 7.98, C.board); })),
    ...gable(G, { a, half: g.half, y: g.y, foot: g.foot }, over, P.gable.base + 0.45, h.span(d0, d1), S, L.tiles, L.line, 0.42), ...verge(K, a, g.half + 0.05, g.foot, g.y, over + 0.47, over, C.board, 0.42, '#8f8d86'), ...([-1, 1] as const).map((k) => h.slab(gd + k * (g.half - 0.12) - 0.18, over - 0.1, gd + k * (g.half - 0.12) + 0.18, over + 0.45, g.foot - 0.4, g.foot - 0.08, C.board)),
    G.on(GF, X(gd - 1.12), X(gd + 1.12), 8.66, 10.02, 0.02, C.trim), G.on(GF, X(gd - 1.18), X(gd + 1.18), 8.56, 8.7, 0.12, C.trim), G.on(GF, X(gd - 1.2), X(gd + 1.2), 10.0, 10.26, 0.13, C.trim), ...dentils(GF, X(gd - 1.1), X(gd + 1.1), 10.05, 10.15, C.board, 0.12, 0.15), ...nearOnly([-1.02, -0.34, 0.34, 1.02].map((o) => G.on(GF, X(gd + o - 0.05), X(gd + o + 0.05), 8.7, 10.0, 0.11, C.trim))),
    ...h.pipe(south ? h.frontOf(0, P.flat.d0, P.wall) : W, X(1.68), 4.9, 8.0, L.gutter, 0.3), ...G.joinery(),
  ];
}
function roofs(h: Half, L: PairLook): RoofPart[] {
  const { K } = h, p = P.party, W = P.sides, D = P.dormer, C = roofOf(), b = -2.95, R = P.rear, Q = P.low, plan: AB[] = [[-D.d, b - 1.3], [-0.95, b], [0.95, b], [D.d, b - 1.3], [D.d, b - 3], [-D.d, b - 3]], ring = (y: number, t: number): P3[] => plan.map(([d, v], i): P3[] => [[d + Math.sign(d) * t, v + (i < 1 || i > 3 ? t * 0.4 : i < 3 ? t : t * 0.4), y]]).flat(), F = h.frontOf(-0.95, 0.95, b), side = (l: AB, r: AB): Side => { const [m, n] = h.line(l, r); return { F: K.side(m!, n!).F, s: (x) => x }; };
  for (const [d, e] of [[-0.8, -0.1], [0.1, 0.8]] as const) K.sash(F, h.X(d), h.X(e), 9.72, 10.85, { rail: 0.45, frame: L.coats[d < 0 ? 0 : 1].frame, sill: false });
  for (const S of [side(plan[0]!, plan[1]!), side(plan[2]!, plan[3]!)]) K.sash(S, S.F.length - (S.F.length / 2 + 0.25), S.F.length / 2 + 0.25, 10.35, 10.85, { rail: 0, frame: L.dormer, sill: false });
  return [
    ...cutRoof(K, C, L.tiles, L.line), K.gutter(p - 1.75, p + 1.75, C.eaves[3] + 0.02, P.cut.y0 + 0.02, L.dormer), K.slab(p - 1.8, P.wall, p + 1.8, C.eaves[3], 7.96, 8.12, L.dormer),
    h.H(L.dormer, ...ring(9.3, 0), ...ring(D.y1, 0)), h.H(L.dormer, ...ring(D.y1, 0.14), ...ring(D.y1 + 0.12, 0.2)), h.H(L.tiles, ...ring(D.y1 + 0.12, 0.2), ...([[-1.1, b - 1.2], [1.1, b - 1.2], [1.1, b - 3], [-1.1, b - 3]] as const).map(([d, v]): P3 => [d, v, 11.72])), h.slab(-0.98, b - 0.1, 0.98, b + 0.12, 9.5, 9.64, L.dormer),
    ...([-1, 1] as const).flatMap((k) => [...sideGable(K, k, { a: p + k * W.d, b0: W.b0, b1: W.b1, eave: W.eave, ridge: W.ridge, in: p + k * 2.8 }, L.tiles, L.line, L.dormer, L.brick, L.mortar), ...K.stack(p + k * 5.25, -6.6, 0.55, 0.95, 8.2, 12.6, L.pots, L.mortar, '#6e665c', 2)]),
    ...flat(h, R.d0, R.b, R.d1, P.back - 0.1, R.top, '#6c6a67', '#4a4643'), ...flat(h, Q.d0, Q.b, Q.d1, R.b, Q.top, '#8d8678', '#5d4a40'), ...railing(K, [[p + Q.d0 + 0.1, R.b, Q.top + 0.1], [p + Q.d0 + 0.1, Q.b + 0.1, Q.top + 0.1], [p + Q.d1 - 0.1, Q.b + 0.1, Q.top + 0.1], [p + Q.d1 - 0.1, R.b, Q.top + 0.1]], 1.0, '#6d5546'),
  ];
}
function porch(h: Half, L: PairLook): RoofPart[] {
  const { K } = h, p = P.party, { b, d, beam, eave, peak } = P.porch, f = P.floor, w = P.wall, e = b - 0.34, n = 7, out = b + 0.29 * (n - 1), stair = [-1.62, 1.48] as const, m = (peak - eave) / (d + 0.35), over = b + 0.38, foot = eave - 0.02;
  const pairs = [-2.88, 0, 2.72];
  return [
    h.slab(-3.2, w - 0.05, 3.05, b, f - 0.16, f, L.step), h.slab(-3.1, b - 0.12, stair[0], b - 0.06, 0.05, f - 0.14, '#3a332c'), h.slab(stair[1], b - 0.12, 2.95, b - 0.06, 0.05, f - 0.14, '#3a332c'),
    ...nearOnly(([[-3.1, stair[0]], [stair[1], 2.95]] as const).flatMap(([l, r]) => { const S = h.frontOf(l, r, b - 0.05), k = Math.round((r - l) / 0.2), u = (r - l) / k; return range(k).flatMap((i) => [[0, 1], [1, 0]].map(([v0, v1]) => { const s0 = (i + v0!) * u, s1 = (i + v1!) * u, t = 0.026; return S.F.solid([[s0 - t, 0.08], [s0 + t, 0.08], [s1 + t, f - 0.17], [s1 - t, f - 0.17]], -0.01, 0.015, L.lattice); })); })),
    ...pairs.flatMap((c) => [K.block4(p + c - 0.32, e - 0.24, p + c + 0.32, e + 0.24, 0, 2.42, L.brick, 'brick', L.mortar), h.slab(c - 0.37, e - 0.29, c + 0.37, e + 0.29, 2.42, 2.55, L.stone), ...[-0.17, 0.17].flatMap((o) => [h.slab(c + o - 0.085, e - 0.085, c + o + 0.085, e + 0.085, 2.55, beam - 0.02, L.porch), h.slab(c + o - 0.115, e - 0.115, c + o + 0.115, e + 0.115, beam - 0.16, beam, L.porch), h.slab(c + o - 0.11, e - 0.11, c + o + 0.11, e + 0.11, 2.55, 2.66, L.porch)])]),
    h.slab(-3.25, e - 0.15, 3.1, e + 0.15, beam, beam + 0.32, L.porch), ...[-3.1, 2.95].map((c) => h.slab(c - 0.14, w, c + 0.14, e, beam, beam + 0.32, L.porch)), h.slab(-d - 0.02, w, d - 0.02, b + 0.3, eave - 0.24, eave - 0.18, L.soffit), h.slab(-d - 0.06, b + 0.26, d + 0.02, over, eave - 0.24, eave + 0.02, L.porch), ...[-d - 0.06, d - 0.06].map((c) => h.slab(c, w + 0.6, c + 0.08, over, eave - 0.24, eave + 0.02, L.porch)),
    ...nearOnly(range(9).flatMap((i) => [-0.09, 0.09].map((o) => h.slab(-3.1 + i * 0.75 + o - 0.045, e + 0.1, -3.1 + i * 0.75 + o + 0.045, b + 0.28, eave - 0.4, eave - 0.22, L.porch)))),
    ...K.pitched('b', p, p - d - 0.3, p + d + 0.3, w, over + 0.06, peak, foot, L.tiles, L.line, { thick: 0.12, pitch: 0.2 }), h.H(L.soffit, [-d + 0.1, b, eave], [d - 0.1, b, eave], [0, b, peak - 0.2], [-d + 0.1, b - 0.1, eave], [d - 0.1, b - 0.1, eave], [0, b - 0.1, peak - 0.2]), h.H(L.porch, ...[b + 0.02, b - 0.04].flatMap((v): P3[] => [[-1.35, v, eave + 0.12], [1.35, v, eave + 0.12], [0, v, eave + 0.12 + 1.35 * m * 1.15]])),
    ...([-1, 1] as const).map((k) => h.H(L.porch, ...[over + 0.1, over + 0.03].flatMap((v): P3[] => [[k * (d + 0.3), v, foot + 0.02], [0, v, peak + 0.03], [k * (d + 0.3), v, foot - 0.18], [0, v, peak - 0.22]]))),
    K.paving(p - 0.85, 3.3, p + 0.75, 4.9, '#8f8a80'), h.slab(-0.95, out + 0.05, 0.85, 3.25, 0, 0.05, '#8f8a80'),
    ...K.flight(p + stair[0], p + stair[1], b, f, n, 0.29, L.step, '#9a917f'),
    ...([[-2.56, stair[0] - 0.02], [stair[1] + 0.02, 2.4]] as const).flatMap(([l, r]) => railing(K, [[p + l, e, f], [p + r, e, f]], 0.92, L.rail)),
    ...stair.flatMap((c, i): RoofPart[] => { const x = c + (i ? 0.05 : -0.05), t = 0.045; return [
      h.slab(x - 0.07, b - 0.4, x + 0.07, b - 0.26, 0, f + 1.05, L.rail), h.slab(x - 0.07, out, x + 0.07, out + 0.14, 0, 1.12, L.rail), h.H(L.rail, ...[x - t, x + t].flatMap((v): P3[] => [[v, b - 0.3, f + 0.95], [v, out + 0.05, 1.02], [v, b - 0.3, f + 0.85], [v, out + 0.05, 0.92]])), h.H(L.step, ...[x - 0.03, x + 0.03].flatMap((v): P3[] => [[v, b, f], [v, out, 0.24], [v, b, 0], [v, out, 0]])),
      ...nearOnly(range(11).map((j) => { const v = b - 0.15 + (j * (out - b + 0.15)) / 11, y = f - ((v - b) / (out - b)) * (f - 0.1); return h.slab(x - 0.018, v - 0.018, x + 0.018, v + 0.018, Math.max(0.1, y - 0.1), y + 0.84, L.rail); })),
    ]; }),
  ];
}
function rest(h: Half, L: PairLook): RoofPart[] {
  const { K } = h, p = P.party, q = { rail: 0.5, sill: L.stone, frame: '#8d8a82' }, B = K.back(p + P.low.d0, p + P.low.d1, P.low.b), R = K.back(p + P.rear.d0, p + P.rear.d1, P.rear.b), E = K.east(p + P.end, -11, P.side), W = K.west(p - P.end, -11, P.flat.b);
  for (const d of [-3.4, -0.7, 2]) K.sash(B, p + d - 0.5, p + d + 0.5, 1.5, 3.2, q);
  for (const d of [-3.7, 3.6]) K.sash(R, p + d - 0.5, p + d + 0.5, 5.7, 7.4, q);
  for (const y of [2.0, 5.5]) for (const b of [-4.4, -8.4]) { K.sash(E, b - 0.42, b + 0.42, y, y + 1.6, q); K.sash(W, b - 0.42, b + 0.42, y, y + 1.6, q); }

  return [...K.door(R, p - 0.95, p - 0.1, P.low.top + 0.1, P.low.top + 2.2, { frame: '#a9a69c', leaf: '#6f6d66', panes: [[0.15, 0.1, 0.85, 0.92]] }), ...K.door(R, p + 0.1, p + 0.95, P.low.top + 0.1, P.low.top + 2.2, { frame: '#a9a69c', leaf: '#6f6d66', panes: [[0.15, 0.1, 0.85, 0.92]] })];
}
export function pairHouse(house: House, L: PairLook): { south: Half; north: Half; parts: RoofPart[]; doors: { wall: AB; width: number; height: number; shape: 'rect' }[] } {
  const look = { brick: L.brick, mortar: L.mortar, frame: L.coats[0].frame, sill: L.stone, shade: '#3d231b' }, south = halfHouse(house, P.party, -1, look), north = halfHouse(house, P.party, 1, look);

  return {
    south, north, parts: [...front(house, south, L, L.coats[0]), ...front(house, north, L, L.coats[1]), ...roofs(north, L), ...porch(north, L), ...rest(north, L), ...south.joinery(), ...north.joinery()],
    doors: [-0.92, 0.92].map((d) => ({ wall: north.ab(P.party + d, P.wall) as AB, width: 0.85, height: 3.6, shape: 'rect' as const })),
  };
}
