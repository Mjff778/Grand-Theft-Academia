import type { RoofPart } from '../../appearance/profile.ts';
import type { WallSurface } from '../../wall-surface.ts';
import { dormer, turned } from './baldwin-north-gables.ts';
import { DARK, houseKit, nearOnly, range, type P3, type Pt, type Side } from './baldwin-north-pieces.ts';
import type { AB } from './baldwin-north-plan.ts';
import { across, villa, VILLA as V, villaBay, type Villa } from './cecil-east-plan.ts';
import { timbers } from './cecil-south-row.ts';
import type { Tiles } from './huron-gabled.ts';
import { bayLights } from './ross-gables.ts';
import { peak, verge } from './spadina-crescent-pieces.ts';
import { deck } from './spadina-willcocks-bays.ts';

export interface VillaLook {
  brick: string; mortar: string; surface?: WallSurface;
  frame: string; wood: string; eaves: string; stone: string; band: string; roof: Tiles;
  rail?: string; recess?: string; lining?: string; base?: readonly [colour: string, mortar: string, top: number];
}
export function villaKit(v: Villa, L: VillaLook) {
  const K = houseKit(villa(v), { brick: L.brick, mortar: L.mortar, frame: L.frame, sill: L.stone, surface: L.surface }), { slab, hull, on } = K, X = (d: number): number => across(v, d), k = v.k;
  const block = (d0: number, b0: number, d1: number, b1: number, y0: number, y1: number, c: string): RoofPart => slab(Math.min(X(d0), X(d1)), b0, Math.max(X(d0), X(d1)), b1, y0, y1, c);
  const P = (q: readonly (readonly [d: number, b: number, y: number])[]): P3[] => q.map(([d, b, y]) => [X(d), b, y]);
  const left = Math.min(X(0), X(V.wide)), right = Math.max(X(0), X(V.wide)), bay = villaBay(v), front = K.lift(K.front(left, right, v.wall), 0.02), g = X(V.gable);
  const wallAt = (d: number, b0: number, b1: number): Side => { const a = X(d), low = (d > 3) === (k < 0); return K.lift(low ? K.west(a, b0, b1) : K.east(a, b0, b1), 0.02); };
  const round = (y: AB[]): AB[] => (k > 0 ? y : [...y].reverse());
  const line: readonly AB[] = [[left, V.joint], [left, v.wall], ...bay, [right, v.wall], [right, V.joint]], open = V.gable - 1.98, shut = V.gable + 1.98;

  const windows = (): RoofPart[] => {
    K.sash(front, X(1.45) - 0.5, X(1.45) + 0.5, 4.95, 6.95, { rail: 0.36 });
    return [
      ...nearOnly([on(front, X(1.45) - 0.72, X(1.45) + 0.72, 7.0, 7.27, 0.05, L.stone)]), ...bayLights(K, bay, [[1.25, 3.5], [4.95, 7.0]], { half: 0.52, side: 0.31, frame: L.frame, sill: L.stone, stone: L.stone, rail: 0.36 }, 0.02),
    ];
  };
  const bands = (): RoofPart[] => {
    const flat = ([[0, 2.45], [6.75, V.wide]] as const).map(([p, q]): [number, number] => (k > 0 ? [X(p), X(q)] : [X(q), X(p)])), S = K.front(left, right, v.wall), sides = [K.west(left, V.joint, v.wall), K.east(right, V.joint, v.wall)];
    const step = (F: Side, p: number, q: number): RoofPart[] => { const n = Math.max(2, Math.round(Math.abs(q - p) / 0.34)), u = (q - p) / n; return range(n).map((i) => on(F, p + u * (i + 0.2), p + u * (i + 0.72), 7.6, 7.96, 0.07, L.band)); };
    return [
      K.course(line, 3.86, 4.0, 0.055, L.band, L.surface ?? 'brick', L.mortar), ...nearOnly([K.course(line, 4.66, 4.74, 0.04, L.band)]), K.course([line[0]!, line[1]!, [flat[0]![1], v.wall]], 7.32, 7.44, 0.045, L.band), K.course([[flat[1]![0], v.wall], line[line.length - 2]!, line[line.length - 1]!], 7.32, 7.44, 0.045, L.band),
      ...nearOnly([...flat.flatMap(([p, q]) => step(S, p + 0.05, q - 0.05)), ...sides.flatMap((F) => step(F, V.joint + 0.3, v.wall - 0.1))]), ...flat.map(([p, q]) => K.course([[p, v.wall], [q, v.wall]], 7.94, 8.1, 0.09, L.band)), K.course([[left, V.joint], [left, v.wall]], 7.94, 8.1, 0.09, L.band), K.course([[right, v.wall], [right, V.joint]], 7.94, 8.1, 0.09, L.band),
      ...(L.base ? [K.course(line, 0, L.base[2], 0.06, L.base[0], 'stone', L.base[1])] : []),
    ];
  };
  const roof = (): RoofPart[] => {
    const e = v.wall + V.over, o = -V.over, z = V.wide + V.over, c = V.wide / 2, m = (V.ridge - V.eave) / (c + V.over), cut = 10.55, r = (cut - V.eave) / m, h = (V.ridge - cut) / m, bg = e - r, w = v.wall - 0.02, yw = V.eave + (e - w) * m, back = V.joint - 1.5, y = V.eave, t = L.roof;
    const strip = (d0: number, d1: number, hip: number, low: number): RoofPart[] => {
      const face = P([[d0, e, y], [d1, e, y], [hip === d0 ? d1 : low, w, yw], [hip === d0 ? low : d0, w, yw]]), eaves = P([[d0, e, y], [d1, e, y], [d0, w, y], [d1, w, y]]);
      return [hull(t.tiles, ...face, ...eaves), K.slates([face], 0.2, t.line), block(d0, w, d1, e - 0.04, y - 0.2, y + 0.005, L.eaves), K.gutter(Math.min(X(d0), X(d1)), Math.max(X(d0), X(d1)), e - 0.05, y + 0.02, L.eaves)];
    };
    return [
      hull(t.tiles, ...P([[o, back, y], [z, back, y], [o, w, y], [z, w, y], [0, w, yw], [V.wide, w, yw], [c - h, bg, cut], [c + h, bg, cut], [c, bg, V.ridge], [c, back, V.ridge]])),
      K.slates([P([[o, back, y], [o, w, y], [0, w, yw], [c - h, bg, cut], [c, bg, V.ridge], [c, back, V.ridge]]), P([[z, back, y], [z, w, y], [V.wide, w, yw], [c + h, bg, cut], [c, bg, V.ridge], [c, back, V.ridge]]), P([[0, w, yw], [V.wide, w, yw], [c + h, bg, cut], [c - h, bg, cut]])], 0.2, t.line),
      ...strip(o, open, o, 0), ...strip(shut, z, z, V.wide), ...[o, z].map((d) => block(d, back, d + (d < 0 ? 0.5 : -0.5), w + 0.01, y - 0.2, y + 0.005, L.eaves)),
      hull(L.eaves, ...P([[c - h - 0.05, bg + 0.16, cut - 0.03], [c + h + 0.05, bg + 0.16, cut - 0.03], [c, bg + 0.16, V.ridge + 0.07], [c - h, bg - 0.2, cut - 0.03], [c + h, bg - 0.2, cut - 0.03], [c, bg - 0.2, V.ridge + 0.05]])),
      ...nearOnly([hull(DARK, ...P([[c - h * 0.62, bg + 0.17, cut + 0.06], [c + h * 0.62, bg + 0.17, cut + 0.06], [c, bg + 0.17, V.ridge - 0.33], [c, bg + 0.1, cut + 0.1]]))]),
    ];
  };
  const G = { a: g, half: 2.55, foot: V.eave, y: 11.2 }, gable = (): RoofPart[] => {
    const bf = v.face + 0.5, t = L.roof, rb = v.wall + V.over - 3.5, eb = v.wall + V.over, m = (G.y - G.foot) / G.half, S = K.lift(K.front(g - G.half, g + G.half, bf), -0.12), wide = (y: number): number => (G.y - 0.35 - y) / m, wood = L.wood, W = K.lift(K.front(g - 2, g + 2, v.wall), 0.04);
    K.sash(W, g - 0.42, g + 0.42, 7.5, 9.45, { rail: 0.55, sill: false }); K.sash(W, g - k * 1.45, g - k * 0.85, 7.75, 8.75, { rail: 0, sill: false });
    const ray = (i: number): RoofPart => { const q = ((i + 0.5) * Math.PI) / 9, s = S.s(g), r0 = 0.16, r1 = Math.min(0.62, 0.62), w = 0.045, u = Math.cos(q), n = Math.sin(q); return S.F.solid([[s + r0 * u - w * 0.4 * n, 9.98 + r0 * n + w * 0.4 * u], [s + r1 * u - w * n, 9.98 + r1 * n + w * u], [s + r1 * u + w * n, 9.98 + r1 * n - w * u], [s + r0 * u + w * 0.4 * n, 9.98 + r0 * n - w * 0.4 * u]], -0.02, 0.03, wood); };
    return [
      ...([-1, 1] as const).flatMap((j) => [...K.slope([[g + j * G.half, bf, G.foot], [g, bf, G.y], [g, rb, G.y]], t.tiles, t.line, 0.12), ...K.slope([[g + j * G.half, bf, G.foot], [g, rb, G.y], [g + j * G.half, eb, G.foot]], t.tiles, t.line, 0.12)]),
      ...peak(K, [g - G.half, v.wall], [g + G.half, v.wall], { at: g, half: G.half, foot: G.foot, y: G.y }, V.eave - 0.22, L.recess ?? L.brick, L.recess ? 'stucco' : L.surface ?? 'brick', L.recess ?? L.mortar, 0.03), ...verge(K, g, G.half, G.foot, G.y, bf + 0.03, v.wall, wood, 0.3, L.lining ?? wood),
      ...nearOnly([on(W, g - 0.62, g + 0.62, 9.5, 9.7, 0.05, L.recess ?? L.stone)]),
      on(S, g - wide(9.52), g + wide(9.52), 9.52, 9.6, 0.05, wood, -0.03), on(S, g - wide(9.92), g + wide(9.92), 9.92, 10.0, 0.05, wood, -0.03), hull(L.lining ?? wood, ...[-0.06, -0.09].flatMap((u): P3[] => [[g - wide(9.96) * 0.8, bf - 0.12 + u, 9.96], [g + wide(9.96) * 0.8, bf - 0.12 + u, 9.96], [g, bf - 0.12 + u, G.y - 0.42]])),
      ...nearOnly([...range(8).map((i) => { const s = g + (i < 4 ? i - 4.35 : i - 2.65) * 0.235; return on(S, s - 0.035, s + 0.035, 9.58, 9.94, 0.03, wood, -0.03); }), ...range(9).map(ray), on(S, g - 0.06, g + 0.06, 9.34, 10.78, 0.09, wood, -0.03), on(S, g - 0.035, g + 0.035, 9.2, 9.36, 0.06, wood, -0.01)]),
      ...timbers(K.lift(S, 0.12), ([-1, 1] as const).flatMap((j) => [0.45, 1.2, 1.95].map((x) => { const y = G.y - m * x - 0.17; return [g + j * (x - 0.07), y + 0.07 * m, g + j * (x + 0.07), y - 0.07 * m, 0.2] as const; })), 0.06, wood),
    ];
  };
  const balcony = (): RoofPart[] => {
    const wood = L.rail ?? L.wood, b1 = v.face + 0.4, half = 1.9, a0 = g - half, a1 = g + half, y0 = V.deck, y1 = 8.2, S = K.front(a0, a1, b1), m = (G.y - G.foot) / G.half, top = G.y - m * (half - 0.08) - 0.24, n = 7;
    const fan = (j: 1 | -1): RoofPart[] => {
      const T = K.lift(S, -0.12), s0 = T.s(g + j * (half - 0.04)), q = T.s(g) > s0 ? 1 : -1, curve: Pt[] = [[0.95, 0], [0.72, 0.13], [0.46, 0.38], [0.26, 0.74], [0.14, 1.15], [0, 1.2]], y = y0 - 0.35;
      return [
        ...curve.slice(1).map(([x, d], i) => { const [p, e] = curve[i]!; return T.F.solid([[s0 + q * p, y], [s0 + q * p, y - e], [s0 + q * x, y - d], [s0 + q * x, y]], -0.05, 0.02, wood); }), T.F.solid([[s0 - 0.05, y - 1.45], [s0 + 0.05, y - 1.45], [s0 + 0.05, y], [s0 - 0.05, y]], -0.06, 0.05, wood),
        ...nearOnly(range(5).map((i) => { const t = 0.12 + i * 0.3, u = Math.cos(t), w = Math.sin(t), r = 0.55 - 0.1 * Math.sin(2 * t); return T.F.solid([[s0 + q * (0.1 + 0.16 * u) , y - 0.06 - 0.12 * w], [s0 + q * (0.1 + r * u - 0.022 * w), y - 0.06 - r * w - 0.022 * u], [s0 + q * (0.1 + r * u + 0.022 * w), y - 0.06 - r * w + 0.022 * u]], 0.0, 0.045, wood); })),
      ];
    };
    const rail = (R: Side, p: number, q: number, c: number): RoofPart[] => { const w = (q - p) / c; return [on(R, p, q, y1 - 0.09, y1, 0.05, wood, -0.05), on(R, p, q, y0 + 0.08, y0 + 0.16, 0.035, wood, -0.035), ...nearOnly([on(R, p, q, y0 + 0.5, y0 + 0.55, 0.03, wood, -0.03), ...range(c + 1).map((i) => on(R, p + w * i - 0.03, p + w * i + 0.03, y0 + 0.1, y1 - 0.05, 0.025, wood, -0.025)), ...range(c).flatMap((i) => { const s = p + w * i; return [on(R, s + w * 0.46, s + w * 0.6, y0 + 0.14, y0 + 0.52, 0.02, wood, -0.02), on(R, s, s + w * 0.5, y0 + 0.29, y0 + 0.36, 0.02, wood, -0.02), on(R, s + w * 0.3, s + w * 0.8, y0 + 0.4, y0 + 0.52, 0.018, wood, -0.018)]; })])]; };
    const inner = K.lift(S, -0.08);
    return [
      slab(a0 - 0.12, v.wall, a1 + 0.12, b1 + 0.08, y0 - 0.12, y0, wood), slab(a0, v.wall, a1, b1, y0 - 0.36, y0 - 0.11, wood), ...[a0 + 0.08, a1 - 0.08].flatMap((a) => [slab(a - 0.08, b1 - 0.16, a + 0.08, b1, y0, y1 + 0.12, wood), slab(a - 0.05, b1 - 0.13, a + 0.05, b1 - 0.03, y1 + 0.1, top, wood)]),
      ...rail(inner, a0 + 0.14, a1 - 0.14, n), ...([[a0 + 0.08, -1], [a1 - 0.08, 1]] as const).flatMap(([a, j]) => rail(j < 0 ? K.west(a, v.wall, b1) : K.east(a, v.wall, b1), v.wall + 0.05, b1 - 0.14, 2)), ...fan(1), ...fan(-1),
      ...nearOnly(([-1, 1] as const).flatMap((j) => { const s = S.s(g + j * (half - 0.08)), q = j * (S.s(g + 1) > S.s(g) ? -1 : 1); return [S.F.solid([[s, top + 0.02], [s + q * 0.42, top + 0.42], [s + q * 0.2, top - 0.1], [s, top - 0.42]], -0.12, -0.04, wood)]; })),
    ];
  };
  const wing = (o: { dormers?: string | false; panes?: boolean } = {}): RoofPart[] => {
    const W = V.wingRidge, half = 5, over = 0.38, t = L.roof, m = (W.y - V.wingEave) / half, foot = V.wingEave - over * m, w0 = Math.min(X(0), X(V.wing)), w1 = Math.max(X(0), X(V.wing)), B = K.lift(K.back(w0, w1, V.back), 0.02);
    const ends = ([[w0, 1], [w1, -1]] as const).flatMap(([a, j]) => { const l: AB = j > 0 ? [a, V.back] : [a, V.joint], r: AB = j > 0 ? [a, V.joint] : [a, V.back]; return [...peak(K, l, r, { at: W.b, half: half + over, foot, y: W.y }, V.wingEave - 0.12, L.brick, L.surface ?? 'brick', L.mortar), ...([-1, 1] as const).map((q) => hull(L.eaves, ...[a - j * 0.28, a - j * 0.22].flatMap((u): P3[] => [[u, W.b + q * (half + over), foot], [u, W.b, W.y + 0.02], [u, W.b + q * (half + over), foot - 0.24], [u, W.b, W.y - 0.28]])))]; });
    const attic = o.dormers === false ? [] : [2.2, 5.9].flatMap((d) => { const c = X(d), D = K.lift(K.back(c - 0.6, c + 0.6, -18.35), 0.03); K.sash(D, c - 0.33, c + 0.33, 8.35, 9.4, { sill: false }); return dormer(K, c - 0.55, c + 0.55, -18.35, -16.0, 7.9, 9.55, 10.4, { side: L.roof.tiles, tiles: t.tiles, line: t.line, trim: o.dormers || L.eaves, face: o.dormers || L.eaves, back: true }); });
    if (o.panes !== false) for (const d of [1.4, 3.9, 7.2]) for (const [y0, y1] of [[1.2, 2.9], [4.4, 6.0]] as const) K.sash(B, X(d) - 0.45, X(d) + 0.45, y0, y1, { rail: 0.5 });
    const F = K.lift(K.front(Math.min(X(V.wide), X(V.wing)), Math.max(X(V.wide), X(V.wing)), V.joint), 0.02), c = X((V.wide + V.wing) / 2); K.sash(F, c - 0.4, c + 0.4, 4.75, 6.45, { rail: 0.5 }); K.sash(F, c - 0.4, c + 0.4, 1.0, 3.0, { rail: 0.5 });
    return [...K.pitched('a', W.b, W.b - half - over, W.b + half + over, w0 - 0.25, w1 + 0.25, W.y, foot, t.tiles, t.line, { thick: 0.16, pitch: 0.2 }), ...ends, ...attic, slab(w0 - 0.2, V.back - over - 0.02, w1 + 0.2, V.back - over + 0.05, foot - 0.2, foot, L.eaves), slab(Math.min(X(V.wide + 0.1), X(V.wing + 0.2)), V.joint + over - 0.05, Math.max(X(V.wide + 0.1), X(V.wing + 0.2)), V.joint + over + 0.02, foot - 0.2, foot, L.eaves)];
  };
  const sides = (): void => {
    for (const [d, list] of [[0, [-5.2, -8.0]], [V.wide, [-6.6]]] as const) for (const b of list) for (const [y0, y1] of [[1.3, 3.2], [4.95, 6.85]] as const) K.sash(wallAt(d, V.joint, v.wall), b - 0.4, b + 0.4, y0, y1, { rail: 0.4 });
    K.sash(wallAt(V.wing, V.back, V.joint), -13.4, -12.5, 4.6, 6.2); K.sash(wallAt(0, V.back, V.joint), -14.0, -13.1, 4.6, 6.2);
  };
  const room = (d0: number, d1: number, b0: number, y: number, top: string, rim: string): RoofPart[] => deck(K, Math.min(X(d0), X(d1)), b0, Math.max(X(d0), X(d1)), V.back + 0.1, y, top, rim, 0.12);
  const steps = (d0: number, d1: number, out: number, n: number, colour: string, worn: string, tread = 0.29): RoofPart[] => { const p = Math.min(X(d0), X(d1)), q = Math.max(X(d0), X(d1)), b = v.wall + out; return [slab(p, v.wall - 0.05, q, b, 0, V.floor, colour), ...K.flight(p, q, b, V.floor, n, tread, colour, worn)]; };
  const body = (o: Parameters<typeof wing>[0] = {}): RoofPart[] => { sides(); return [...windows(), ...bands(), ...roof(), ...gable(), ...balcony(), ...wing(o)]; };
  return { ...K, K, X, block, face: front, bay, g, wallAt, round, left, right, G, body, room, steps, turned };
}
export type VillaKit = ReturnType<typeof villaKit>;
