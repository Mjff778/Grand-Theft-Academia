import type { RoofPart } from '../../appearance/profile.ts';
import { bar, CONCRETE, disc, houseKit, nearOnly, painted, range, stroke, WHITE, type P3, type Pt, type Side } from './baldwin-north-pieces.ts';
import type { AB, House } from './baldwin-north-plan.ts';
import { PAIR_B as T } from './baldwin-south-plan.ts';
import { frieze, porchPost } from './baldwin-south-pieces.ts';

export const PAINT = '#6f423e', SEAM = '#56312e', HOOD = '#8b949a', TILES = '#777a74', LINE = '#565954', BOARD = '#c5c4bb', GREEN = '#2b5742', PIPE = '#24483b';

export function gothicHouse(house: House, k: 1 | -1, frame: string) {
  const K = houseKit(house, { brick: PAINT, mortar: SEAM, frame, sill: WHITE, surface: 'painted-brick', shade: '#33191a' }), { hull, sash, on } = K, G = T.gable, L = T.low, f = T.floor;
  const X = (d: number): number => T.party + k * d, H = (colour: string, ...p: readonly P3[]): RoofPart => hull(colour, ...p.map(([d, b, y]): P3 => [X(d), b, y])), tiles = (q: readonly P3[], thick = 0.13): RoofPart[] => K.slope(q.map(([d, b, y]): P3 => [X(d), b, y]), TILES, LINE, thick);
  const slab = (d0: number, b0: number, d1: number, b1: number, y0: number, y1: number, c: string): RoofPart => K.slab(Math.min(X(d0), X(d1)), b0, Math.max(X(d0), X(d1)), b1, y0, y1, c);
  const front = (d0: number, d1: number, b: number): Side => K.front(Math.min(X(d0), X(d1)), Math.max(X(d0), X(d1)), b), back = (d0: number, d1: number, b: number): Side => K.back(Math.min(X(d0), X(d1)), Math.max(X(d0), X(d1)), b);
  const outside = (d: number, b0: number, b1: number): Side => (k > 0 ? K.east(X(d), b0, b1) : K.west(X(d), b0, b1)), inside = (d: number, b0: number, b1: number): Side => (k > 0 ? K.west(X(d), b0, b1) : K.east(X(d), b0, b1));
  const line = (...p: readonly AB[]): AB[] => { const q = p.map(([d, b]): AB => [X(d), b]); return k > 0 ? q : q.reverse(); }, span = (p: number, q: number): readonly [number, number] => [Math.min(X(p), X(q)), Math.max(X(p), X(q))];
  const wall = front(T.bay, T.end, T.front), mid = front(0, T.bay, T.mid), m = (G.y - G.foot) / G.half, half = G.half + 0.15, foot = G.y - m * half;

  const hood = (c: number, y: number, w: number): RoofPart[] => {
    const F = wall.F, s = wall.s(X(c)), r = w / 2 + 0.06, R = r + 0.24, n = 6, at = (i: number, a: number, y0: number, rise: number): Pt => { const u = (2 * i) / n - 1; return [s + u * a, y0 + rise * (1 - u * u)]; };
    return [
      ...range(n).map((i) => F.solid([at(i, r, y + 0.02, 0.1), at(i + 1, r, y + 0.02, 0.1), at(i + 1, R, y + 0.36, 0.14), at(i, R, y + 0.36, 0.14)], -0.02, 0.05, HOOD)), ...([-1, 1] as const).map((j) => F.solid([[s + j * r, y + 0.1], [s + j * R, y + 0.38], [s + j * R, y - 0.18], [s + j * (r + 0.12), y - 0.32], [s + j * r, y - 0.18]], -0.02, 0.05, HOOD)),
      F.solid([[s - 0.075, y + 0.1], [s + 0.075, y + 0.1], [s + 0.11, y + 0.56], [s - 0.11, y + 0.56]], -0.02, 0.09, WHITE),
    ];
  };
  const round = (S: Side, c: number, y: number, r: number, deep: number, tail: number): RoofPart[] => {
    const F = S.F, s = S.s(X(c)), n = 8, at = (i: number, q: number): Pt => { const t = Math.PI * (1 - i / n); return [s + q * Math.cos(t), y + q * Math.sin(t)]; };
    return [...range(n).map((i) => F.solid([at(i, r), at(i + 1, r), at(i + 1, r + deep), at(i, r + deep)], -0.02, 0.05, HOOD)), ...([-1, 1] as const).map((j) => F.solid([[s + j * r, y - tail], [s + j * (r + deep), y - tail], [s + j * (r + deep), y + 0.01], [s + j * r, y + 0.01]], -0.02, 0.05, HOOD)), F.solid([[s - 0.06, y + r - 0.04], [s + 0.06, y + r - 0.04], [s + 0.09, y + r + deep + 0.06], [s - 0.09, y + r + deep + 0.06]], -0.02, 0.09, WHITE)];
  };
  const face = (): RoofPart[] => {
    const F = wall.F, W = 0.86, quoin = (d: number, j: 1 | -1): RoofPart[] => [on(wall, X(d), X(d + j * 0.2), 0.5, 6.62, 0.035, HOOD), ...range(9).map((i) => on(wall, X(d), X(d + j * 0.38), 0.5 + i * 0.69, 0.84 + i * 0.69, 0.04, HOOD))], c = G.d, s = wall.s(X(c));
    for (const d of [3.0, 4.9]) { sash(wall, X(d - W / 2), X(d + W / 2), 4.47, 6.28, { rail: 0.53, sill: false }); sash(wall, X(d - W / 2), X(d + W / 2), 1.16, 3.16, { rail: 0.53, sill: false }); }
    sash(mid, X(0.68), X(1.2), 4.44, 6.02, { rail: 0.55, sill: false });
    const louvre: Pt[] = [[s - 0.27, 7.27], [s + 0.27, 7.27], ...range(9).map((i): Pt => [s + 0.27 * Math.cos((Math.PI * i) / 8), 8.3 + 0.27 * Math.sin((Math.PI * i) / 8)])];
    return [
      ...[3.0, 4.9].flatMap((d) => [...hood(d, 6.28, W), ...hood(d, 3.16, W), on(wall, X(d - 0.54), X(d + 0.54), 4.34, 4.47, 0.12, WHITE), on(wall, X(d - 0.56), X(d + 0.56), 1.03, 1.16, 0.12, WHITE)]), ...round(mid, 0.94, 6.02, 0.3, 0.2, 0.05), on(mid, X(0.6), X(1.28), 4.31, 4.44, 0.12, WHITE),
      ...quoin(T.bay, 1), ...quoin(T.end, -1), on(inside(T.bay, T.mid, T.front), T.mid, T.front, 0.5, 6.5, 0.03, HOOD), F.solid(louvre, -0.03, 0.05, WHITE), F.solid(louvre.map(([x, y]): Pt => [s + (x - s) * 0.76, 7.33 + (y - 7.27) * 0.95]), -0.03, 0.07, GREEN), ...nearOnly(range(9).map((i) => bar(F, s - 0.2, s + 0.2, 7.4 + i * 0.105, 7.42 + i * 0.105, 0.085, '#1b3a2c', 0.05))),
      ...round(wall, c, 8.28, 0.3, 0.2, 0.06), on(wall, X(c - 0.36), X(c + 0.36), 7.13, 7.27, 0.12, WHITE), K.course(line([0, T.mid], [T.bay, T.mid], [T.bay, T.front], [T.end, T.front]), 0, 0.5, 0.05, '#7f8a95', 'rough-stone', '#66707a'),
      ...nearOnly([on(mid, X(T.bay - 0.2), X(T.bay - 0.08), 0.3, 6.35, 0.13, PIPE), on(wall, X(T.end - 0.5), X(T.end - 0.14), 0.12, 0.36, 0.06, '#24282b')]),
    ];
  };
  const roofs = (): RoofPart[] => {
    const b = T.front + G.over, c = G.d, r = T.back + 2.3, e = T.back - 0.2, reach = (y: number): number => c - (G.y - y) / m, w = T.wing, top = (d: number): number => G.y - m * d, B = b + 0.05;
    const carve = ([-1, 1] as const).flatMap((j) => {
      const at = (d: number, drop: number, v: number): P3 => [c + j * d, v, top(d) - drop];
      return [H(BOARD, ...[B, B - 0.06].flatMap((v) => [at(0, -0.02, v), at(half + 0.02, -0.02, v), at(half + 0.02, 0.36, v), at(0, 0.46, v)])), ...nearOnly(range(9).flatMap((i) => { const d = 0.36 + i * 0.235, y = top(d) - 0.55, x = X(c + j * d), ring = (q: number, u: number, col: string): RoofPart => hull(col, ...[u, u - 0.03].flatMap((v) => disc(x, y, q, 8).map(([p, h]): P3 => [p, v, h]))); return [ring(0.125, B - 0.01, BOARD), ring(0.055, B + 0.002, '#6b3532')]; })), H(BOARD, ...[B, B - 0.05].flatMap((v): P3[] => [at(half - 0.3, 0.34, v), at(half + 0.04, 0.3, v), at(half + 0.06, 0.62, v), at(half - 0.12, 0.7, v)]))];
    });
    return [
      ...tiles([[c + half, b, foot], [c, b, G.y], [c, r, G.y], [c + half, e, foot]]), ...tiles([[c - half, b, foot], [c, b, G.y], [c, r, G.y], [c - half, e, foot]]), ...tiles([[c + half, e, foot], [c, r, G.y], [c - half, e, foot]]),
      hull(PAINT, ...[T.front - 0.02, T.front - 0.2].flatMap((v): P3[] => [[X(T.bay), v, T.eave - 0.12], [X(T.end), v, T.eave - 0.12], [X(c), v, G.y - 0.12]])), ...K.rows(...(k > 0 ? [[X(T.bay), T.front], [X(T.end), T.front]] as const : [[X(T.end), T.front], [X(T.bay), T.front]] as const), T.eave - 0.12, G.y - 0.3, 13, (y) => { const h = (G.y - 0.14 - y) / m; return span(Math.max(T.bay, c - h), Math.min(T.end, c + h)); }),
      ...carve, ...nearOnly([H(BOARD, [c - 0.06, B + 0.02, G.y - 0.95], [c + 0.06, B + 0.02, G.y - 0.95], [c - 0.1, B + 0.02, G.y - 0.1], [c + 0.1, B + 0.02, G.y - 0.1], [c - 0.06, B - 0.06, G.y - 0.95], [c + 0.06, B - 0.06, G.y - 0.95], [c - 0.1, B - 0.06, G.y - 0.1], [c + 0.1, B - 0.06, G.y - 0.1]), slab(c - 0.05, B - 0.1, c + 0.05, B, G.y - 0.05, G.y + 0.3, BOARD), slab(c - 0.09, B - 0.14, c + 0.09, B + 0.04, G.y + 0.28, G.y + 0.36, BOARD), H(BOARD, ...([[-0.05, -0.1], [0.05, -0.1], [0.05, 0], [-0.05, 0]] as const).map(([p, q]): P3 => [c + p, B + q, G.y + 0.36]), [c, B - 0.05, G.y + 0.85])]),
      ...tiles([[0, L.b, L.eave], [c - half + 0.03, L.b, L.eave], [reach(L.ridge.y), L.ridge.b, L.ridge.y], [0, L.ridge.b, L.ridge.y]]), ...tiles([[0, -6.2, 6.9], [reach(6.9), -6.2, 6.9], [reach(L.ridge.y), L.ridge.b, L.ridge.y], [0, L.ridge.b, L.ridge.y]]), K.gutter(...span(0, T.bay + 0.06), L.b, L.eave + 0.02, PIPE), slab(0, T.mid, T.bay, L.b - 0.02, L.eave - 0.24, L.eave - 0.1, BOARD),
      ...tiles([[0, w.b - 0.2, w.ridge], [w.d + 0.15, w.b - 0.2, w.eave], [w.d + 0.15, T.back + 0.3, w.eave], [0, T.back + 4.2, w.ridge]]), H(PAINT, ...[w.b, w.b + 0.15].flatMap((v): P3[] => [[0, v, w.eave - 0.15], [w.d, v, w.eave - 0.15], [0, v, w.ridge - 0.15], [w.d, v, w.eave - 0.08]])),
    ];
  };
  const porch = (spindles: boolean): RoofPart[] => {
    const e = 3.3, b = 3.0, y = 3.24, top = 3.98, w = 1.84, p = 1.55, S = front(0, p, b), meet = (h: number): number => e - ((h - y) / (top - y)) * (e - T.mid), roof: P3[] = [[0, e, y], [w, e, y], [w, T.front, 3.72], [w - 0.14, T.mid, top], [0, T.mid, top]], tip: P3[] = [[0.62, e + 0.06, 3.32], [0, e + 0.06, 4.1], [0, meet(3.95), 4.1], [0.62, meet(3.34) - 0.05, 3.32]];
    return [
      H(TILES, ...roof, ...roof.map(([d, v, h]): P3 => [d, v, h - 0.09])), K.slates([[[X(0), e, y], [X(w), e, y], [X(w - 0.14), T.mid, top], [X(0), T.mid, top]]], 0.17, LINE), slab(0, e - 0.1, w, e, y - 0.12, y + 0.01, '#3c4541'), slab(0, b - 0.06, p + 0.07, b + 0.06, 3.02, y - 0.05, BOARD),
      H(TILES, ...tip, ...tip.map(([d, v, h]): P3 => [d, v, h - 0.06])), H(BOARD, ...[e + 0.1, e + 0.02].flatMap((v): P3[] => [[0.6, v, 3.27], [0, v, 3.27], [0, v, 4.03]])), ...nearOnly(painted(K.lift(front(0, 0.6, e), 0.1).F, range(5).map((i) => { const F0 = front(0, 0.6, e), u = (i + 0.3) * 0.33, s0 = F0.s(X(0.02)), j = Math.sign(F0.s(X(0.5)) - s0); return stroke([s0 + j * 0.1 * Math.sin(u), 3.36 + 0.1 * Math.cos(u), s0 + j * 0.3 * Math.sin(u), 3.36 + 0.34 * Math.cos(u), 0.015, 0.035]); }), '#8d8d85', 0.012)),
      ...porchPost(K, X(p), b, f, 1.35, 3.04, BOARD, 0.06), slab(0, T.mid - 0.05, 1.72, 3.15, 0, f, CONCRETE), ...K.flight(...span(0.5, 1.66), 3.15, f, 4, 0.29, CONCRETE), ...(spindles ? frieze(S, X(0.05), X(p - 0.06), 2.82, 3.06, BOARD, { pitch: 0.14, bracket: 0.18 }) : [slab(0.05, b - 0.03, p - 0.05, b + 0.03, 2.72, 3.06, BOARD)]),
      slab(p - 0.05, T.front, p + 0.05, b, 3.02, y - 0.05, BOARD), slab(0, b - 0.02, 0.45, b + 0.03, f, f + 0.95, BOARD), ...nearOnly(range(4).map((i) => slab(0.08 + i * 0.1, b, 0.1 + i * 0.1, b + 0.045, f, f + 0.93, '#8d8d85'))),
      ...K.door(mid, X(0.5), X(1.34), f, 2.92, k > 0 ? { frame: '#5b5644', leaf: '#5f5b48', panes: [[0.12, 0.5, 0.36, 0.88], [0.64, 0.5, 0.88, 0.88]] } : { frame: '#a9a89f', leaf: '#5b5146', light: 0.35, panes: [[0.22, 0.42, 0.78, 0.9]] }),
    ];
  };
  const rear = (roof: string): RoofPart[] => {
    const w = T.wing, Z = T.shed, N = back(0, w.d, w.b), E = outside(w.d, w.b, T.back), O = outside(T.end, T.back, T.front), B = back(0, Z.d, Z.b), h = 0.22;
    sash(N, X(1.0), X(1.9), 4.2, 5.7); sash(N, X(2.9), X(3.7), 4.2, 5.7); sash(E, -12.3, -11.4, 4.2, 5.6); sash(E, -10.4, -9.6, 1.4, 2.9); sash(O, -5.4, -4.6, 4.5, 6.0); sash(B, X(2.4), X(3.6), 1.1, 2.3, { rail: 0, lights: 2 });
    return [H(roof, ...[Z.b - 0.15, w.b].flatMap((b): P3[] => [[-0.0, b, Z.top - 0.05], [Z.d + 0.1, b, Z.top - 0.05], [0, b, Z.top + (b === w.b ? h : 0.06)], [Z.d + 0.1, b, Z.top + (b === w.b ? h : 0.06)]])), ...K.door(B, X(0.8), X(1.7), 0.02, 2.1, { frame: WHITE, leaf: '#77776f' }), ...K.pipe(E, w.b + 0.2, 0.2, 6.7, WHITE)];
  };
  return { K, X, H, slab, front, outside, wall, mid, hood, parts: (o: { spindles: boolean; shed: string }): RoofPart[] => [...face(), ...roofs(), ...porch(o.spindles), ...rear(o.shed)] };
}
