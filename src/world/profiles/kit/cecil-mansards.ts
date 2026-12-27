import type { RoofPart } from '../../appearance/profile.ts';
import { bar, GLASS, houseKit, nearOnly, painted, range, roundWindow, type Face, type P3, type Pt, type Side } from './baldwin-north-pieces.ts';
import type { AB, House } from './baldwin-north-plan.ts';
import { bayLine, DESIGN as D, type Mansard } from './cecil-mansards-plan.ts';
import { arch } from './holy-trinity-pieces.ts';

export interface MansardLook { brick: string; mortar: string; buff: string; stone: string; frame: string; tiles: string; line: string;  trim: string; crown: string; gutter: string; soffit: string; bracket: string; flat: string; dormer: string }
export function inset(q: readonly AB[], d: (i: number) => number): AB[] {
  const n = q.length, L = q.map((p, i) => { const r = q[(i + 1) % n]!, l = Math.hypot(r[0] - p[0], r[1] - p[1]), u = (r[0] - p[0]) / l, v = (r[1] - p[1]) / l; return { p: [p[0] + v * d(i), p[1] - u * d(i)] as const, u, v }; });
  return L.map((m, i) => { const k = L[(i + n - 1) % n]!, z = k.u * m.v - k.v * m.u, t = ((m.p[0] - k.p[0]) * m.v - (m.p[1] - k.p[1]) * m.u) / z; return [k.p[0] + k.u * t, k.p[1] + k.v * t]; });
}
export function mansardKit(house: House, H: Mansard, L: MansardLook) {
  const K = houseKit(house, { brick: L.brick, mortar: L.mortar, frame: L.frame, sill: L.stone }), { hull, prism, slab } = K, { c, w, a0, a1, back } = H, left = bayLine(H, -1), right = bayLine(H, 1), f = w + D.bay.deep;
  const whole: AB[] = [[a0, back], ...left, ...right, [a1, back]], along = (l: AB, r: AB, t = 0.02): Side => K.lift({ F: K.side(l, r).F, s: (x) => x }, t), N = K.lift(K.front(a0, a1, w), 0.02), W = K.lift(K.west(a0, back, w), 0.02), E = K.lift(K.east(a1, back, w), 0.02);

  const ring = (F: Face, s: number, o: number, y: number, n = 13, deep = 0.3, key = true): RoofPart[] => {
    const r = o / 2 + 0.03, at = (q: number, t: number): Pt => [s - q * Math.cos(t), y + q * Math.sin(t)], g = 0.012 / r;
    return [
      ...painted(F, range(n).filter((i) => i % 2 === 0).map((i) => { const t0 = (i * Math.PI) / n + g, t1 = ((i + 1) * Math.PI) / n - g; return [at(r, t0), at(r, t1), at(r + deep, t1), at(r + deep, t0)]; }), L.buff, 0.016),
      ...painted(F, range(8).map((i) => { const t0 = (i * Math.PI) / 8, t1 = ((i + 1) * Math.PI) / 8; return [at(r + deep + 0.01, t0), at(r + deep + 0.01, t1), at(r + deep + 0.055, t1), at(r + deep + 0.055, t0)]; }), L.buff, 0.018),
      ...(key ? nearOnly([F.solid([[s - 0.07, y + r - 0.02], [s + 0.07, y + r - 0.02], [s + 0.12, y + r + deep + 0.1], [s - 0.12, y + r + deep + 0.1]], 0, 0.08, L.stone)]) : []),
    ];
  };
  function light(S: Side, at: number, y0: number, wide: number, top: number, o: { square?: boolean; blocks?: boolean; deep?: number; n?: number; frame?: string; key?: boolean; ringed?: boolean } = {}): RoofPart[] {
    const F = S.F, s = S.s(at), spring = top - wide / 2, frame = o.frame ?? L.frame;
    return [
      ...(o.square ? [F.solid(arch(s, spring - 0.02, wide, spring), -0.05, 0.05, frame), bar(F, s - wide / 2, s + wide / 2, y0, spring, 0.05, frame), bar(F, s - wide / 2 + 0.07, s + wide / 2 - 0.07, y0 + 0.07, spring - 0.05, 0.065, GLASS), ...nearOnly([bar(F, s - wide / 2 + 0.05, s + wide / 2 - 0.05, (y0 + spring) / 2 - 0.03, (y0 + spring) / 2 + 0.03, 0.1, frame)])] : roundWindow(F, s, y0, wide, top - y0, frame, GLASS, { out: 0.05, bar: 0.07, k: 6 })),
      ...(o.ringed === false ? [] : ring(F, s, wide, spring, o.n ?? 11, o.deep ?? 0.3, o.key)), ...nearOnly([bar(F, s - wide / 2 - 0.13, s + wide / 2 + 0.13, y0 - 0.17, y0, 0.13, L.stone), ...(o.blocks ? [-1, 1].map((k) => bar(F, s + k * (wide / 2) - 0.06, s + k * (wide / 2) + 0.06, y0 - 0.3, y0 - 0.17, 0.09, L.stone)) : [])]),
    ];
  }
  const teeth = (path: readonly AB[], y0: number, y1: number, pitch = 0.24): RoofPart => ({ type: 'scoreLines', dir: 'ribs', pitch, width: pitch / 2, out: 0.012, colour: L.buff, faces: path.slice(1).map((r, i) => { const F = along(path[i]!, r, 0.01).F, n = F.length; return [F.at3(0, 0, y0), F.at3(n, 0, y0), F.at3(n, 0, y1), F.at3(0, 0, y1)]; }) });

  function walls(o: { square?: boolean; panels?: boolean } = {}): RoofPart[] {
    const mid: AB[] = [[c - D.bay.joint, w], [c + D.bay.joint, w]], band = (y0: number, y1: number, t = 0.016): RoofPart => K.course(whole, y0, y1, t, L.buff);
    return [
      ...[left, right].flatMap((q) => range(3).flatMap((i) => { const S = along(q[i]!, q[i + 1]!), m = S.F.length / 2, x = i === 1 ? 0.92 : 0.64; return [...light(S, m, 0.95, x, 3.0, { deep: i === 1 ? 0.3 : 0.2, n: i === 1 ? 13 : 9, square: false }), ...light(S, m, 4.25, x, 6.2, { deep: i === 1 ? 0.3 : 0.2, n: i === 1 ? 13 : 9, blocks: true, square: o.square })]; })),
      ...[-1, 1].flatMap((k) => light(N, c + k * 1.17, 3.92, 0.8, 6.25, { blocks: true, square: o.square })), K.course(whole, 0, 0.56, 0.06, L.stone, 'rough-stone'), band(2.12, 2.19), band(2.29, 2.36), band(3.5, 3.56), teeth(whole, 3.57, 3.79), band(3.8, 3.86), band(5.62, 5.69), band(5.9, 5.96),
      band(6.9, 6.97), teeth(whole, 6.98, 7.18), band(7.19, 7.26), K.course(mid, 7.5, D.middle, 0.012, L.brick, 'brick', L.mortar),
      ...(o.panels === false ? [] : [left, right].flatMap((q) => range(3).flatMap((i) => { const S = along(q[i]!, q[i + 1]!), m = S.F.length / 2, x = i === 1 ? 0.92 : 0.64, n = Math.round(x / 0.11); return painted(S.F, range(n * 2).filter((j) => (j + Math.floor(j / n)) % 2 === 0).map((j) => { const s = m - x / 2 + ((j % n) * x) / n, y = 0.59 + Math.floor(j / n) * 0.09; return [[s, y], [s + x / n, y], [s + x / n, y + 0.09], [s, y + 0.09]] as Pt[]; }), L.buff, 0.014); }))),
    ];
  }
  const half = (k: 1 | -1): { q: AB[]; own: (i: number) => boolean } => {
    const j = D.bay.joint, m = (D.bay.deep / (j - D.bay.in)) * -j, deep = w - Math.abs(m);
    const q: AB[] = k < 0 ? [[a0, w], [c - D.bay.out, f], [c - D.bay.in, f], [c, deep], [c, back], [a0, back]] : [[c, deep], [c + D.bay.in, f], [c + D.bay.out, f], [a1, w], [a1, back], [c, back]];
    return { q, own: (i) => (k < 0 ? i < 3 || i === 5 : i < 4) };
  };
  const BELL: readonly (readonly [inwards: number, y: number])[] = [[-0.58, D.eave], [-0.05, 8.0], [0.4, 8.75], [0.68, 9.75], [0.84, 10.88]];
  function bell(q: readonly AB[], own: (i: number) => boolean, rings: readonly (readonly [number, number])[], top: number, tiles = L.tiles, line = L.line): RoofPart[] {
    const at = rings.map(([t, y]) => inset(q, (i) => (own(i) ? t : 0)).map(([a, b]): P3 => [a, b, y])), n = q.length, end = rings[rings.length - 1]!, lip = (t: number): AB[] => inset(q, (i) => (own(i) ? end[0] + t : 0));
    return [
      ...at.slice(1).map((r, i) => hull(tiles, ...at[i]!, ...r)), K.slates(at.slice(1).flatMap((r, i) => range(n).filter(own).map((e) => [at[i]![e]!, at[i]![(e + 1) % n]!, r[(e + 1) % n]!, r[e]!])), 0.2, line, { width: 0.028 }),
      prism(lip(-0.1), end[1] - 0.02, end[1] + 0.12, L.trim), prism(lip(-0.24), end[1] + 0.12, top, L.trim), prism(lip(0.05), top - 0.04, top + 0.03, L.flat),
    ];
  }
  const eaves = (q: readonly AB[], own: (i: number) => boolean, y: number, out: number): RoofPart[] => [prism(inset(q, (i) => (own(i) ? -out - 0.05 : 0)), y - 0.16, y + 0.02, L.gutter), prism(inset(q, (i) => (own(i) ? -out + 0.08 : 0)), y - 0.28, y - 0.16, L.soffit)];
  const bracket = (S: Side, at: number, y: number, h = 0.62, out = 0.46): RoofPart[] => { const F = S.F, s = S.s(at); return nearOnly([{ type: 'crystal', colour: L.bracket, corners: [s - 0.07, s + 0.07].flatMap((u) => [F.at3(u, -0.02, y), F.at3(u, out, y), F.at3(u, out, y - h * 0.22), F.at3(u, 0.14, y - h * 0.7), F.at3(u, 0.1, y - h), F.at3(u, -0.02, y - h)]) }]); };

  function roof(o: { square?: boolean; dormers?: boolean } = {}): RoofPart[] {
    const X = (d: number, front: number): AB[] => [[c - d, w + front], [c + d, w + front], [c + d, w - D.crownBack], [c - d, w - D.crownBack]], rings = [[2.62, 0.55, D.midEave], [2.36, 0.14, 8.42], [2.18, -0.1, 9.2], [2.05, -0.28, 11.98]] as const, at = rings.map(([d, b, y]) => X(d, b).map(([a, v]): P3 => [a, v, y]));
    return [
      ...([-1, 1] as const).flatMap((k) => { const { q, own } = half(k); return [...bell(q, own, BELL, D.flat), ...eaves(q, own, D.eave, 0.58)]; }),
      ...at.slice(1).map((r, i) => hull(L.tiles, ...at[i]!, ...r)), K.slates(at.slice(1).flatMap((r, i) => [3, 0, 1, 2].map((e) => [at[i]![e]!, at[i]![(e + 1) % 4]!, r[(e + 1) % 4]!, r[e]!])), 0.2, L.line, { width: 0.028 }),
      slab(c - 2.68, w - 0.1, c + 2.68, w + 0.6, D.midEave - 0.16, D.midEave + 0.02, L.gutter), slab(c - 2.55, w - 0.1, c + 2.55, w + 0.5, D.midEave - 0.24, D.midEave - 0.16, L.soffit),
      prism(X(2.08, -0.25), 11.98, 12.46, L.crown), prism(X(2.3, -0.02), 12.44, 12.62, L.crown), prism(X(2.5, 0.2), 12.62, D.crown, L.crown), prism(X(2.36, 0.06), D.crown - 0.03, D.crown + 0.03, L.flat),
      ...nearOnly([-1.95, -0.65, 0.65, 1.95].map((d) => slab(c + d - 0.07, w - 0.3, c + d + 0.07, w + 0.06, 12.1, 12.46, L.bracket))),
      ...([[N, c - 2.4, D.midEave - 0.24], [N, c - 1.32, D.midEave - 0.24], [N, c + 1.32, D.midEave - 0.24], [N, c + 2.4, D.midEave - 0.24]] as const).flatMap(([S, a, y]) => bracket(S, a, y)), ...[left, right].flatMap((q) => { const S = along(q[1]!, q[2]!), n = S.F.length; return [...bracket(S, 0.08, D.eave - 0.28), ...bracket(S, n - 0.08, D.eave - 0.28)]; }),
      ...[W, E].flatMap((S) => [w - 0.15, w - 2.2, w - 6.3, back + 0.2].flatMap((b) => bracket(S, b, D.eave - 0.28))), ...(o.dormers === false ? [] : [-1, 1].flatMap((k) => dormer(K.lift(K.front(a0, a1, f), -0.18), c + k * 4.4, 8.2, 9.78, 1.6, { square: o.square }))),
    ];
  }
  function dormer(S: Side, at: number, y0: number, y1: number, deep: number, o: { square?: boolean; wide?: number; hood?: string } = {}): RoofPart[] {
    const F = S.F, s = S.s(at), h = (o.wide ?? 1.0) / 2, hood = o.hood ?? L.trim, p = y1 + 0.42, e = h + 0.26, slope = (k: 1 | -1, y: number, t: number, out: number, colour: string): RoofPart => F.solid([[s, p + y], [s + k * e, y1 - 0.08 + y], [s + k * e, y1 - 0.08 + y + t], [s, p + y + t]], -deep, out, colour);
    return [
      F.solid([[s - h, y0], [s + h, y0], [s + h, y1], [s, p], [s - h, y1]], -deep, 0, L.dormer), ...light(K.lift({ F, s: (x) => x }, 0), s, y0 + 0.12, h * 1.22, y1 - 0.06, { square: o.square, ringed: false, frame: L.dormer }), ...([-1, 1] as const).flatMap((k) => [slope(k, 0, 0.16, 0.3, hood), slope(k, 0.16, 0.05, 0.33, L.tiles)]),
      ...nearOnly([bar(F, s - h - 0.06, s + h + 0.06, y0 - 0.05, y0 + 0.07, 0.08, L.dormer), ...[-1, 1].map((k) => bar(F, s + k * h - 0.035, s + k * h + 0.035, y1 - 0.34, y1 - 0.04, 0.13, L.bracket))]),
    ];
  }
  function gable(o: { boards?: string; hood?: string } = {}): RoofPart[] {
    const S = K.lift(K.front(c - 1.27, c + 1.27, w), 0.04), F = S.F, m = 1.27, peak = 11.86, foot = 10.42, colour = o.boards ?? L.brick, half = (y: number): number => (y <= foot ? m : (m * (peak - y)) / (peak - foot)), hood = o.hood ?? L.trim;
    return [
      F.solid([[0, 7.62], [2 * m, 7.62], [2 * m, foot], [m, peak], [0, foot]], -1.7, o.boards ? 0 : -0.07, colour), ...(o.boards ? [] : K.rows([c - m, w + 0.015], [c + m, w + 0.015], 7.72, 11.8, 17, (y) => [c - Math.max(0.05, half(y)), c + Math.max(0.05, half(y))], { out: 0, depth: 0.1 })),
      ...[-1, 1].flatMap((k) => light(S, c + k * 0.61, 7.98, 0.7, 10.05, o.boards ? { square: true, ringed: false } : { deep: 0.2, n: 9 })), slab(c - 1.05, w, c + 1.05, w + 0.16, 7.7, 7.84, L.trim),
      ...K.pitched('b', c, c - 1.92, c + 1.92, w - 2.0, w + 0.5, 12.16, 10.6, L.tiles, L.line, { thick: 0.08, pitch: 0.2 }), ...([-1, 1] as const).map((k) => hull(hood, ...[w - 2.0, w + 0.52].flatMap((b): P3[] => [[c, b, 12.09], [c + k * 1.94, b, 10.53], [c + k * 1.94, b, 10.32], [c, b, 11.84]]))),
      ...[-1, 1].flatMap((k) => bracket(S, c + k * 1.16, 10.4, 0.6, 0.38)), ...nearOnly([-1.16, -0.4, 0.4, 1.16].map((d) => bar(F, m + d - 0.1, m + d + 0.1, 7.22, 7.72, 0.1, colour))),
      ...(o.boards ? [] : painted(F, range(9).map((i): Pt[] => { const x = ((i % 3) - 1) * 0.24 + (Math.floor(i / 3) % 2) * 0.12, y = 10.62 + Math.floor(i / 3) * 0.24, k = i % 2 ? 1 : -1; return [[m + x - 0.1, y - k * 0.06], [m + x + 0.1, y + k * 0.06], [m + x + 0.08, y + k * 0.06 + 0.06], [m + x - 0.12, y - k * 0.06 + 0.06]]; }), L.mortar, 0.015)),
    ];
  }
  const portal = (at: number, o: { frame: string; wide?: number; leaf: (F: Face, s0: number, s1: number) => RoofPart[]; lunette?: string }): RoofPart[] => {
    const F = N.F, s = N.s(at), wide = o.wide ?? 1.3, spring = 3.2 - wide / 2, y = D.floor;
    return [F.solid(arch(s, y, wide, spring, 10), -0.05, 0.04, o.frame), F.solid(arch(s, spring + 0.05, wide - 0.16, spring + 0.051, 8), 0, 0.055, o.lunette ?? GLASS), bar(F, s - wide / 2, s + wide / 2, spring - 0.06, spring + 0.05, 0.08, o.frame), ...o.leaf(F, s - wide / 2 + 0.06, s + wide / 2 - 0.06), ...ring(F, s, wide, spring, 17, 0.34)];
  };
  function chimneys(sides: readonly (1 | -1)[], places: readonly number[], o: { colour?: string; head?: number; breast?: boolean } = {}): RoofPart[] {
    const brick = o.colour ?? L.brick, y1 = o.head ?? 12.6, shell = (b: number, k: 1 | -1, d: number, u0: number, u1: number, t: number): RoofPart => { const a = k > 0 ? a1 : a0; return K.block4(Math.min(a - k * 0.55, a + k * t), b - d, Math.max(a - k * 0.55, a + k * t), b + d, u0, u1, brick, 'brick', L.mortar); };
    return sides.flatMap((k) => places.flatMap((b) => { const a = k > 0 ? a1 : a0, p = Math.min(a - k * 0.55, a + k * 0.1), q = Math.max(a - k * 0.55, a + k * 0.1); return [
      ...(o.breast === false ? [] : [K.course(k > 0 ? [[a, b + 0.75], [a, b - 0.75]] : [[a, b - 0.75], [a, b + 0.75]], 0.56, 6.9, 0.16, brick, 'brick', L.mortar)]), shell(b, k, 0.56, 7.2, 9.0, 0.16), shell(b - 0.29, k, 0.24, 9.0, y1 - 0.2, 0.1), shell(b + 0.29, k, 0.24, 9.0, y1 - 0.2, 0.1),
      slab(p - 0.05, b - 0.6, q + 0.05, b + 0.6, 8.95, 9.06, L.stone), slab(p - 0.06, b - 0.6, q + 0.06, b + 0.6, y1 - 0.22, y1, L.stone), ...nearOnly([-0.29, 0.29].flatMap((d) => [slab(p - 0.05, b + d - 0.28, q + 0.05, b + d + 0.28, y1 - 1.25, y1 - 1.1, L.brick)])),
    ]; }));
  }
  const sideLights = (k: 1 | -1, places: readonly number[], o: { square?: boolean } = {}): RoofPart[] => places.flatMap((b) => { const S = k > 0 ? E : W; return [...light(S, b, 0.95, 0.76, 3.0), ...light(S, b, 4.3, 0.76, 6.3, { blocks: true, square: o.square })]; });
  return { ...K, K, H, L, N, W, E, walls, roof, gable, portal, light, ring, teeth, bell, eaves, bracket, dormer, chimneys, sideLights, along, whole };
}
export type MansardKit = ReturnType<typeof mansardKit>;
