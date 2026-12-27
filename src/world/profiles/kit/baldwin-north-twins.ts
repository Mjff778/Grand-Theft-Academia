import type { RoofPart } from '../../appearance/profile.ts';
import { CONCRETE, houseKit, IRON, nearOnly, painted, range, ringStones, shrub, stroke, WHITE, type P3, type Pt, type Side } from './baldwin-north-pieces.ts';
import { TWINS as T, type AB, type House } from './baldwin-north-plan.ts';
import { crown, endWall, frontAt, gable, mainRoof, turned, type Slopes } from './baldwin-north-gables.ts';

export const BRICK = '#774636', MORTAR = '#8f6a59', TILES = '#5f5147', LINE = '#483d36', STONE = '#cfcdc5', GRILLE = '#5d3a2c', SEAM = '#4c2b20', BOARD = '#8b8c86', PAINT = '#d3d2cc';

export function twinHouse(house: House, k: 1 | -1, wing: number) {
  const K = houseKit(house, { brick: BRICK, mortar: MORTAR, frame: WHITE, sill: STONE, shade: SEAM }), { hull, sash, on, course } = K;
  const X = (d: number): number => T.party + k * d, line = (...p: readonly AB[]): AB[] => { const q = p.map(([d, b]): AB => [X(d), b]); return k > 0 ? q : q.reverse(); };
  const H = (colour: string, ...p: readonly P3[]): RoofPart => hull(colour, ...p.map(([d, b, y]): P3 => [X(d), b, y])), slab = (d0: number, b0: number, d1: number, b1: number, y0: number, y1: number, c: string): RoofPart => K.slab(Math.min(X(d0), X(d1)), b0, Math.max(X(d0), X(d1)), b1, y0, y1, c);
  const front = (d0: number, d1: number, b: number): Side => K.front(Math.min(X(d0), X(d1)), Math.max(X(d0), X(d1)), b), back = (d0: number, d1: number, b: number): Side => K.back(Math.min(X(d0), X(d1)), Math.max(X(d0), X(d1)), b);
  const outside = (d: number, b0: number, b1: number): Side => (k > 0 ? K.east(X(d), b0, b1) : K.west(X(d), b0, b1));
  const B = T.bay, main: Slopes = { front: [T.front + 0.32, T.eave + 0.06], back: [T.back - 0.25, T.eave - 0.3], ridge: [T.ridge.b, T.ridge.y] }, bay = front(B.d0, B.d1, B.b), wall = front(0, T.end, T.front), c = T.gable.d;
  const span = (p: number, q: number): readonly [number, number] => [Math.min(X(p), X(q)), Math.max(X(p), X(q))];

  const face = (): RoofPart[] => {
    const F = bay.F, s = bay.s(X(c)), whole = line([0, T.front], [B.d0, T.front], [B.d0, B.b], [B.d1, B.b], [B.d1, T.front], [T.end, T.front]);
    const tall = (y0: number, w: number, h: number): RoofPart[] => {
      const spring = y0 + h - w / 2;
      return [
        ...K.arched(bay, X(c), y0, w, h, { ring: '#74402f', sill: STONE }),
        ...nearOnly([on(bay, X(c) - w / 2, X(c) + w / 2, spring - 0.05, spring + 0.06, 0.11, WHITE, 0), on(bay, X(c) - w / 2 - 0.16, X(c) + w / 2 + 0.16, y0 - 0.17, y0, 0.15, STONE)]),
        ...nearOnly([0.32, 0.42].flatMap((g) => [...ringStones(F, s, w + 2 * g, spring, SEAM, { deep: 0.035, out: 0.04, k: 10, t0: 0 })])), ...nearOnly([-1, 1].flatMap((j) => [0.34, 0.44].map((g) => F.solid([[s + j * (w / 2 + g) - 0.018, spring - 0.12], [s + j * (w / 2 + g) + 0.018, spring - 0.12], [s + j * (w / 2 + g) + 0.018, spring + 0.02], [s + j * (w / 2 + g) - 0.018, spring + 0.02]], 0, 0.04, SEAM)))),
      ];
    };
    const grille = (y0: number): RoofPart[] => [on(bay, X(c) - 0.55, X(c) + 0.55, y0, y0 + 0.42, 0.012, GRILLE, 0), ...nearOnly(painted(F, [...range(6).map((i) => stroke([s - 0.52, y0 + 0.04 + i * 0.068, s + 0.52, y0 + 0.04 + i * 0.068, 0.018, 0.018])), ...range(14).map((i) => stroke([s - 0.5 + i * 0.077, y0 + 0.03, s - 0.5 + i * 0.077, y0 + 0.39, 0.018, 0.018]))], '#3f261d', 0.018))];
    sash(bay, X(c) - 0.43, X(c) + 0.43, 8.98, 10.42, { rail: 0.5 });
    for (const y of [5.6]) sash(wall, X(0.64), X(1.48), y, 7.42);
    sash(bay, X(c) - 0.62, X(c) + 0.62, 0.34, 0.96, { rail: 0, lights: 2, sill: false });
    return [
      ...tall(2.02, 1.54, 2.1), ...tall(5.6, 1.52, 1.96), ...grille(4.72), ...grille(8.14), ...crown(bay, X(c) - 0.43, X(c) + 0.43, 10.42, 0.07, WHITE, '#74402f'), ...crown(wall, X(0.64), X(1.48), 7.42, 0.08, WHITE, '#74402f'),
      ...nearOnly([on(bay, X(c) - 0.62, X(c) + 0.62, 8.8, 8.98, 0.15, STONE), on(wall, X(0.52), X(1.6), 5.44, 5.6, 0.14, STONE)]),
      course(whole, 0, 1.02, 0.06, '#c9c7bf', 'rough-stone', '#8f8d86'), on(bay, X(c) - 0.72, X(c) + 0.72, 0.98, 1.16, 0.12, STONE), ...nearOnly([1.95, 3.42, 5.42, 6.92].map((y) => course(whole, y, y + 0.05, 0.03, SEAM))),
      K.gutter(...span(B.d1 + 0.05, T.end + 0.08), T.front + 0.3, T.eave + 0.08, WHITE), K.gutter(...span(0.9, B.d0 - 0.04), T.front + 0.3, T.eave + 0.08, WHITE), slab(0.9, T.front, B.d0, T.front + 0.28, T.eave - 0.14, T.eave - 0.05, WHITE), slab(B.d1, T.front, T.end, T.front + 0.28, T.eave - 0.14, T.eave - 0.05, WHITE),
      ...K.pipe(front(B.d1, T.end, T.front), X(B.d1 + 0.14), 0.2, 9.35, WHITE, 0.24), ...K.pipe(wall, X(1.86), 5.5, 7.9, WHITE), ...nearOnly([wall.F.solid(stroke([wall.s(X(1.86)), 7.88, wall.s(X(0.98)), 8.06, 0.09, 0.09]), 0.04, 0.13, WHITE)]),
      ...K.pipe(bay, X(B.d0 + 0.14), 0.1, 4.3, WHITE),
    ];
  };
  const roofs = (): RoofPart[] => {
    const G = { a: X(c), half: T.gable.half, y: T.gable.y, foot: T.gable.foot }, F = K.lift(bay, 0.4), w = T.wing, m = (w.ridge - w.eave) / wing, meet = (y: number): number => main.back[0] + ((y - main.back[1]) / (main.ridge[1] - main.back[1])) * (main.ridge[0] - main.back[0]) + 0.2;
    const e = wing + 0.14, valley: P3[] = [[e, w.b - 0.2, w.eave - 0.14 * m], [0, w.b - 0.2, w.ridge], [0, meet(w.ridge), w.ridge], [e, meet(w.eave + 0.1), w.eave - 0.14 * m]], D = { d0: 4.2, d1: 5.36, b: -8.5 }, S = back(D.d0, D.d1, D.b), dc = (D.d0 + D.d1) / 2;
    sash(S, X(dc) - 0.3, X(dc) + 0.3, 10.2, 11.0, { sill: false });
    return [
      ...mainRoof(K, ...span(0, T.end + 0.12), main, TILES, LINE), ...endWall(K, X(T.end), k, T.back, T.front, T.eave - 0.05, main),
      ...gable(K, G, B.b, B.top - 0.02, span(B.d0, B.d1), main, TILES, LINE), ...K.barge(G.a - G.half - 0.03, G.a + G.half + 0.03, G.foot - 0.03, [G.a, G.y + 0.01], B.b + 0.4, WHITE, 0.5, 0.06),
      ...K.barge(G.a - G.half + 0.12, G.a + G.half - 0.12, G.foot - 0.22, [G.a, G.y - 0.42], B.b + 0.37, STONE, 0.24, 0.06), ...nearOnly(painted(F.F, [-1, 1].flatMap((j) => [0.3, 0.62, 0.9].map((t): Pt[] => { const x = F.s(G.a) + j * G.half * t, y = G.y - 0.3 - (G.y - G.foot) * t; return stroke([x - 0.05, y + 0.06, x + 0.05, y - 0.02, 0.03, 0.03]); })), '#8d8c86', 0.012)),
      ...K.slope(valley.map(([d, b, y]): P3 => [X(d), b, y]), TILES, LINE, 0.16), ...K.rows(...(k > 0 ? [[X(wing), w.b], [X(0), w.b]] as const : [[X(0), w.b], [X(wing), w.b]] as const), w.eave - 0.05, w.ridge - 0.2, 9, (y) => span(0, Math.min(wing, (w.ridge - 0.1 - y) / m))), H(BRICK, ...[w.b + 0.02, w.b + 0.2].flatMap((v): P3[] => [[0, v, w.eave - 0.1], [wing, v, w.eave - 0.1], [0, v, w.ridge - 0.08]])),
      hull(BRICK, ...[D.b, D.b + 3].flatMap((b): P3[] => [[X(D.d0), b, 9.4], [X(D.d1), b, 9.4], [X(D.d0), b, 11.1], [X(D.d1), b, 11.1]])), ...([-1, 1] as const).flatMap((j) => K.slope([[X(dc) + j * 0.74, D.b - 0.25, 11.05], [X(dc), D.b - 0.25, 11.75], [X(dc), D.b + 3.2, 11.75], [X(dc) + j * 0.74, D.b + 3.2, 11.05]], TILES, LINE, 0.08)), hull(WHITE, ...[D.b - 0.02, D.b + 0.1].flatMap((b): P3[] => [[X(dc) - 0.6, b, 11.05], [X(dc) + 0.6, b, 11.05], [X(dc), b, 11.64]])),
      ...K.stack(X(T.end - 0.42), -1.75, 0.56, 0.56, 12.2, 13.95, BRICK, MORTAR, '#6c3d2e', 1), ...K.stack(X(2.7), w.b + 0.5, 0.5, 0.5, 9.8, 11.5, BRICK, MORTAR, '#6c3d2e', 0),
    ];
  };
  const dormer = (): RoofPart[] => {
    const b = T.front + 0.06, S = front(0, 0.92, b), y0 = 8.2, y1 = 10.88, peak = 12.05, half = 1.2, foot = peak - half * 1.02, F = b + 0.5, at = (y: number): number => frontAt(main, y) - 0.2;
    sash(S, X(0.17), X(0.68), 10.26, 10.72, { rail: 0, sill: false }); sash(S, X(0.17), X(0.68), 9.22, 10.12, { rail: 0, sill: false });
    return [
      H(PAINT, ...[b, b - 0.12].flatMap((v): P3[] => [[0, v, y0], [0.92, v, y0], [0, v, y1], [0.92, v, y1]])), H('#59483f', ...[b - 0.1, at(y1)].flatMap((v): P3[] => [[0, v, 9.5], [0.9, v, 9.5], [0, v, y1], [0.9, v, y1]])),
      H(PAINT, ...[b, b - 0.12].flatMap((v): P3[] => [[0, v, y1 - 0.02], [0.92, v, y1 - 0.02], [0, v, peak - 0.18]])), ...K.slope(([[half, F, foot], [0, F, peak], [0, at(peak), peak], [half, at(foot), foot]] as const).map(([d, v, y]): P3 => [X(d), v, y]), TILES, LINE, 0.1),
      H(WHITE, ...[F + 0.04, F - 0.02].flatMap((v): P3[] => [[half + 0.03, v, foot], [0, v, peak + 0.02], [half + 0.03, v, foot - 0.2], [0, v, peak - 0.24]])), H('#bdbdb8', [half, F, foot - 0.1], [0, F, peak - 0.1], [half, b, foot - 0.1], [0, b, peak - 0.1], [half, F, foot - 0.13], [0, F, peak - 0.13], [half, b, foot - 0.13], [0, b, peak - 0.13]),
      ...nearOnly([on(S, X(0.04), X(0.14), y0, 10.86, 0.06, WHITE), on(S, X(0.72), X(0.9), y0, 10.86, 0.06, WHITE), on(S, X(0), X(0.92), 10.14, 10.24, 0.08, WHITE), on(S, X(0), X(0.96), 10.8, 10.9, 0.12, WHITE), on(S, X(0.2), X(0.66), 8.35, 9.1, 0.03, '#b9b8b2'), S.F.solid([[S.s(X(0)), 10.98], [S.s(X(0.62)), 10.98], [S.s(X(0.24)), 11.12], [S.s(X(0)), 11.5]], 0, 0.05, WHITE), on(S, X(0.76), X(0.86), 10.3, 10.7, 0.09, STONE), on(S, X(0.74), X(0.88), 9.35, 9.5, 0.09, STONE)]),
    ];
  };
  const balcony = (): RoofPart[] => {
    const b = 3.08, y = 8.2, S = front(0, B.d0 - 0.02, b), D = B.d0 - 0.02, n = 5, w = D / n, F = S.F;
    return [
      slab(0, T.front, D, b + 0.04, y - 0.07, y, IRON), slab(0, b - 0.03, D, b + 0.05, y - 0.17, y - 0.02, IRON), slab(0, b - 0.02, D, b + 0.02, y + 0.9, y + 0.95, IRON), on(S, X(0), X(D), y + 0.05, y + 0.08, 0.015, IRON, -0.015),
      ...nearOnly([...range(n + 1).map((i) => on(S, X(i * w) - 0.013, X(i * w) + 0.013, y, y + 0.92, 0.013, IRON, -0.013)), ...range(n).flatMap((i) => [[0, 0.9], [0.9, 0]].map(([u, v]) => F.solid(stroke([S.s(X(i * w)), y + 0.02 + u!, S.s(X((i + 1) * w)), y + 0.02 + v!, 0.02, 0.02]), -0.008, 0.008, IRON))),
        ...[0.35, 1.05, 1.75].map((d) => H(IRON, ...([[b, y - 0.1], [b - 0.06, y - 0.1], [T.front, y - 0.62], [T.front, y - 0.7]] as const).flatMap(([v, h]): P3[] => [[d - 0.02, v, h], [d + 0.02, v, h]]))), ...([[1.35, 0.2], [0.55, 0.14]] as const).map(([d, r]) => H('#8a5238', ...[0, 0.2].flatMap((h) => [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([u, v]): P3 => [d + u! * r * (0.8 + h), 2.85 + v! * 0.09, y + h]))))]),
    ];
  };
  const turnedPost = (d: number): RoofPart[] => [...nearOnly(turned(K, X(d), 3.3, [[1.95, 0.055], [2.02, 0.07], [2.09, 0.045], [2.2, 0.06], [3.05, 0.042], [3.1, 0.06], [3.16, 0.045], [3.22, 0.065]], PAINT, 6)), slab(d - 0.065, 3.3 - 0.065, d + 0.065, 3.3 + 0.065, T.floor, 1.95, PAINT), slab(d - 0.045, 3.3 - 0.045, d + 0.045, 3.3 + 0.045, 1.9, 3.25, PAINT), slab(d - 0.06, 3.3 - 0.06, d + 0.06, 3.3 + 0.06, 3.22, 4.4, PAINT)];
  const porch = (): RoofPart[] => {
    const b = 3.3, f = T.floor, y = 4.42, S = front(0, B.d0 - 0.03, b), F = S.F, s = (d: number): number => S.s(X(d)), o = 3.76, top = 5.45, peak = 5.5, half = 1.07, ya = 4.44, P = 1.22, E = 1.92, meet = (h: number): number => o - ((h - y) / (top - y)) * (o - T.front);
    const roof: P3[] = [[0, T.front, top], [B.d0, T.front, top], [B.d0, o, y], [0, o, y]], quad = (q: readonly (readonly [number, number])[], t0: number, t1: number, colour: string): RoofPart => F.solid(q.map(([d, h]): Pt => [s(d), h]), t0, t1, colour);
    const bracket = (d: number, j: 1 | -1, w = 0.36): RoofPart[] => ([[0.05, 3.4], [0.09, 3.6], [0.19, 3.79], [w, 3.92]] as const).slice(1).map(([x1, y1], i) => { const [x0, y0] = ([[0.05, 3.4], [0.09, 3.6], [0.19, 3.79]] as const)[i]!; return quad([[d + j * x0, y0], [d + j * x1, y1], [d + j * x1, 3.97], [d + j * x0, 3.97]], -0.02, 0.02, PAINT); });
    const rosette = (d: number): RoofPart[] => nearOnly([...ringStones(F, s(d), 0.2, 4.14, '#8c8f86', { deep: 0.025, out: 0.026, k: 8, t0: 0, rise: 0.1 }), ...painted(F, [stroke([s(d) - 0.06, 4.08, s(d) + 0.06, 4.2, 0.03, 0.03]), stroke([s(d) - 0.08, 4.12, s(d) + 0.02, 4.22, 0.02, 0.02]), stroke([s(d) - 0.02, 4.06, s(d) + 0.08, 4.16, 0.02, 0.02])], '#7c8078', 0.026)]);
    const G = [[0.62, 0.02], [0.57, 0.24], [0.44, 0.43], [0.24, 0.55], [0, 0.6]] as const;
    return [
      H(TILES, ...roof, ...roof.map(([d, v, h]): P3 => [d, v, h - 0.1])), K.slates([roof.map(([d, v, h]): P3 => [X(d), v, h])], 0.19, LINE), slab(0, T.front, B.d0, o - 0.05, y - 0.1, y - 0.04, '#c4c4be'), K.gutter(...span(half - 0.03, 2.27), o, y + 0.03, WHITE), slab(B.d0 - 0.02, B.b + 0.01, 2.25, o + 0.02, y - 0.08, y + 0.02, WHITE),
      ...K.slope(([[half, o + 0.08, ya], [0, o + 0.08, peak], [0, T.front, peak], [half, meet(ya) - 0.05, ya]] as const).map(([d, v, h]): P3 => [X(d), v, h]), TILES, LINE, 0.08), H(WHITE, ...[o + 0.12, o + 0.06].flatMap((v): P3[] => [[half + 0.05, v, ya], [0, v, peak + 0.02], [half + 0.05, v, ya - 0.17], [0, v, peak - 0.2]])),
      ...G.slice(1).map(([d1, h1], i) => { const [d0, h0] = G[i]!, r = (d: number): number => peak - 0.12 - d; return quad([[d0, 4.46 + h0], [d1, 4.46 + h1], [d1, Math.max(4.47 + h1, r(d1))], [d0, Math.max(4.47 + h0, r(d0))]], 0.36, 0.4, PAINT); }), quad([[0.62, 4.44], [0.92, 4.44], [0.62, 4.76]], 0.36, 0.4, PAINT), quad([[0, 4.38], [1.05, 4.38], [1.05, 4.48], [0, 4.48]], 0.34, 0.42, WHITE), quad([[0, 4.84], [0.4, 4.84], [0.26, 5.0], [0, 5.06]], 0.35, 0.385, PAINT),
      ...nearOnly([...range(4).map((i) => quad([[i * 0.13 - 0.018, 4.47], [i * 0.13 + 0.018, 4.47], [i * 0.13 + 0.018, 4.86], [i * 0.13 - 0.018, 4.86]], 0.36, 0.39, WHITE)), ...painted(F, range(5).map((i) => { const u = (i + 0.4) * 0.3; return stroke([s(0.12 * Math.sin(u)), 5.08 + 0.1 * Math.cos(u), s(0.26 * Math.sin(u)), 5.08 + 0.2 * Math.cos(u), 0.015, 0.03]); }), '#8f928a', 0.404)]),
      slab(0, b - 0.06, B.d0 - 0.03, b + 0.06, 4.27, y - 0.04, PAINT), slab(0, b - 0.03, B.d0 - 0.03, b + 0.03, 3.93, 3.98, PAINT), quad([[P, 3.96], [E, 3.96], [E, 4.3], [P, 4.3]], -0.02, 0.02, PAINT), quad([[0, 3.96], [0.36, 3.96], [0.36, 4.3], [0, 4.3]], -0.02, 0.02, PAINT), quad([[0.86, 3.96], [P, 3.96], [P, 4.3], [0.86, 4.3]], -0.02, 0.02, PAINT),
      ...[0.2, 1.03, 1.4, 1.74].flatMap(rosette), ...nearOnly(range(4).map((i) => quad([[0.43 + i * 0.12, 3.96], [0.465 + i * 0.12, 3.96], [0.465 + i * 0.12, 4.3], [0.43 + i * 0.12, 4.3]], -0.015, 0.015, PAINT))), ...bracket(0, 1), ...bracket(P, -1), ...bracket(P, 1, 0.33), ...bracket(E, -1, 0.33), ...nearOnly([0.42, 0.8, 1.57].map((d) => quad([[d - 0.02, 3.95], [d + 0.02, 3.95], [d + 0.028, 3.84], [d, 3.74], [d - 0.028, 3.84]], -0.02, 0.02, PAINT))),
      ...[P, E].flatMap(turnedPost), ...K.fence([[X(P), b, f], [X(E), b, f]], 0.68, PAINT, { pitch: 0.11, width: 0.04, thick: 0.03, posts: false }), slab(P, b - 0.02, E, b + 0.06, 0.95, f + 0.02, PAINT),
      ...K.door(wall, X(0.36), X(1.42), f, 4.4, { frame: PAINT, leaf: '#c3c5c0', light: 0.52, panes: [[0.17, 0.46, 0.83, 0.92]], knob: k > 0 ? 'r' : 'l' }), ...nearOnly([on(wall, X(1.62), X(1.84), 2.82, 2.96, 0.04, WHITE), on(wall, X(1.6), X(1.84), 2.0, 2.16, 0.12, IRON), on(wall, X(1.68), X(1.78), 3.2, 3.45, 0.14, '#8d8468')]),
    ];
  };
  const rear = (): RoofPart[] => {
    const w = T.wing, N = back(0, wing, w.b), W = outside(wing, w.b, T.back), E = outside(T.end, T.back, T.front);
    for (const y of [1.6, 4.7]) { sash(N, X(2.9), X(3.8), y, y + 1.6); sash(W, -13.4, -12.5, y, y + 1.5); sash(W, -11.3, -10.4, y, y + 1.5); }
    sash(N, X(0.8), X(1.6), 4.7, 6.3); sash(N, X(0.7), X(1.5), 8.3, 9.6); sash(E, -4.6, -3.7, 5.2, 6.8); sash(E, -1.5, -0.8, 5.2, 6.8); sash(E, -3.2, -2.4, 9.9, 11.2); sash(E, -5.2, -4.3, 1.8, 3.4);
    return [
      slab(0.55, w.b - 1.2, 1.9, w.b, 0, 0.32, CONCRETE), ...K.door(N, X(0.8), X(1.7), 0.32, 2.45, { frame: WHITE, leaf: '#6b5a4c' }), course(k > 0 ? [[X(wing), T.back], [X(wing), w.b], [X(0), w.b]] : [[X(0), w.b], [X(wing), w.b], [X(wing), T.back]], 0, 0.9, 0.05, '#a7a49b', 'rough-stone'),
      ...K.pipe(W, w.b + 0.3, 0.2, w.eave - 0.1, WHITE), course(k > 0 ? [[X(T.end), T.front], [X(T.end), T.back]] : [[X(T.end), T.back], [X(T.end), T.front]], 0, 1.02, 0.06, '#b5b2a8', 'rough-stone', '#8f8d86'),
    ];
  };
  const parts = (): RoofPart[] => [...face(), ...roofs(), ...dormer(), ...balcony(), ...porch(), ...rear()];
  return { K, X, parts, post: (): RoofPart[] => turnedPost(0), shrub: (d: number, b: number, r: number, h: number, seed: number): RoofPart[] => shrub(K, X(d), b, r, h, seed) };
}
