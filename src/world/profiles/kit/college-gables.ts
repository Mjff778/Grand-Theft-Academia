import type { RoofPart } from '../../appearance/profile.ts';
import type { WallSurface } from '../../wall-surface.ts';
import { dormer, endWall, type Slopes } from './baldwin-north-gables.ts';
import { houseKit, painted, range, stroke, type P3, type Pt, type Side } from './baldwin-north-pieces.ts';
import type { AB, House } from './baldwin-north-plan.ts';
import { bay, PAIR as P } from './college-beverley-plan.ts';
import { panes, type Light } from './shop-walls.ts';
import { peak } from './spadina-crescent-pieces.ts';

export interface PairLook { brick: string; mortar: string; kind?: WallSurface; tiles: string; line: string;  board: string;  panel: string; carving: string; bracket: string; frame: string; glass: string; stone: string; gutter: string }
export function pairKit(house: House, mid: number, look: PairLook, square = false) {
  const K = houseKit(house, { brick: look.brick, mortar: look.mortar, frame: look.frame, sill: false, surface: look.kind }), { slab, hull } = K, X = (d: number): number => mid + d, G = P.gable, sides = [-1, 1] as const;
  const faces = (k: 1 | -1): { path: AB[]; S: Side[] } => { const b = bay(mid, k, square).slice(0, 4), path = k > 0 ? b : b.reverse(); return { path, S: range(3).map((i) => K.side(path[i]!, path[i + 1]!)) }; };
  const wall = K.front(X(-P.bay.d0), X(P.bay.d0), P.front), slopes: Slopes = { front: [-0.85, P.eave + 0.05], back: [P.back - 0.4, P.eave - 0.05], ridge: [P.ridge.b, P.ridge.y] };
  const run = (y: number): number => slopes.front[0] + ((y - slopes.front[1]) / (P.ridge.y - slopes.front[1])) * (P.ridge.b - slopes.front[0]);
  const glaze = (S: Side, list: readonly Light[], lights: readonly number[] = [1], frame = look.frame): RoofPart => panes(S.F, list, frame, look.glass, lights, 0.04);
  const box = (d0: number, b0: number, d1: number, b1: number, y0: number, y1: number, colour: string): RoofPart => slab(X(d0), b0, X(d1), b1, y0, y1, colour);

  function gable(k: 1 | -1): RoofPart[] {
    const c = X(k * P.bay.c), S = K.front(c - G.half, c + G.half, 0), s = G.half, m = (G.peak - G.foot) / G.half, at = (y: number): number => (G.peak - 0.16 - y) / m, y1 = 9.95, F = S.F;
    return [
      ...sides.flatMap((j) => K.slope([[c + j * G.half, 0.42, G.foot], [c, 0.42, G.peak], [c, P.ridge.b - 0.2, G.peak], [c + j * G.half, run(G.foot) - 0.25, G.foot]], look.tiles, look.line, 0.12)),
      F.solid([[s - at(G.foot - 0.05) + 0.1, G.foot - 0.05], [s + at(G.foot - 0.05) - 0.1, G.foot - 0.05], [s, G.peak - 0.16]], -0.3, -0.03, look.panel), K.course([[c - 0.9, 0], [c + 0.9, 0]], P.bay.top - 0.04, y1, 0.02, look.brick, look.kind ?? 'brick', look.mortar),
      F.solid([[s - at(y1), y1], [s + at(y1), y1], [s, G.peak - 0.16]], -0.03, 0.05, look.panel), F.solid([[s - at(y1) - 0.05, y1 - 0.05], [s + at(y1) + 0.05, y1 - 0.05], [s + at(y1 + 0.24), y1 + 0.24], [s - at(y1 + 0.24), y1 + 0.24]], -0.03, 0.12, look.board),
      ...painted(F, [stroke([s, y1 + 0.24, s, 11.45, 0.09, 0.09]), ...sides.flatMap((j) => ([[0.1, 0.3, 0.62, 0.62, 0.05, 0.13], [0.62, 0.62, 0.28, 0.86, 0.12, 0.05], [0.12, 0.62, 0.36, 1.05, 0.05, 0.1], [0.4, 0.26, 0.95, 0.32, 0.04, 0.1]] as const).map(([x0, h0, x1, h1, w0, w1]) => stroke([s + j * x0, y1 + h0, s + j * x1, y1 + h1, w0, w1])))], look.carving, 0.06),
      ...K.barge(c - G.half, c + G.half, G.foot, [c, G.peak], 0.46, look.board, 0.24, 0.07),
      ...sides.map((j) => hull(look.bracket, ...[-0.02, 0.09].flatMap((b): P3[] => [[c + j * 0.92, b, G.foot], [c + j * 1.95, b, G.foot], [c + j * 1.5, b, 8.6], [c + j * 1.0, b, 8.0], [c + j * 0.92, b, 7.95]]))),
      glaze(S, [[s, 0.95, 8.4, 9.62]]),
    ];
  }
  function upper(k: 1 | -1): RoofPart[] {
    const { path, S } = faces(k), [l, f, r] = S as [Side, Side, Side], n = f.F.length;
    return [
      glaze(f, square ? [[n / 2 - 0.68, 0.95, 5.0, 6.95], [n / 2 + 0.68, 0.95, 5.0, 6.95]] : [[n / 2, 1.02, 5.0, 7.25]]), ...(square ? [] : [l, r].map((c) => glaze(c, [[c.F.length / 2, 0.55, 5.05, 7.2]]))),
      K.course(path, 7.42, 7.62, 0.05, look.stone), K.course([path[1]!, path[2]!], 4.84, 5.0, 0.12, look.stone),
    ];
  }
  function body(): RoofPart[] {
    const { ridge: R, wing: W } = P, w = W.half, B = K.back(X(-w), X(w), W.b0), across: P3[][] = [slopes.front, slopes.back].map(([b, y]) => [[X(-P.half - 0.2), b, y], [X(P.half + 0.2), b, y], [X(P.half + 0.2), R.b, R.y], [X(-P.half - 0.2), R.b, R.y]]);
    const ends = { colour: look.brick, kind: look.kind ?? 'brick', mortar: look.mortar } as const;
    return [
      ...across.flatMap((q) => K.slope(q, look.tiles, look.line, 0.16)), ...endWall(K, X(P.half), 1, P.back, P.front, P.eave - 0.05, slopes, ends), ...endWall(K, X(-P.half), -1, P.back, P.front, P.eave - 0.05, slopes, ends),
      ...sides.flatMap((k) => [...gable(k), ...upper(k)]), glaze(wall, [-0.86, 0.86].map((d): Light => [P.bay.d0 + d, 0.86, 5.0, 6.9])),
      box(-P.bay.d0, P.front - 0.05, P.bay.d0, -0.82, 7.5, 7.78, look.gutter), ...sides.map((k) => box(k * 1.93 - 0.05, P.front, k * 1.93 + 0.05, P.front + 0.12, 4.9, 7.55, look.gutter)),
      glaze(K.front(X(-1.05), X(1.05), -1.45), [[0.6, 0.78, 8.05, 9.2], [1.5, 0.78, 8.05, 9.2]]), ...dormer(K, X(-1.05), X(1.05), -1.45, -5, 7.7, 9.3, 11.15, { side: look.board, face: look.panel, tiles: look.tiles, line: look.line, trim: look.board, over: 0.34, feet: 0.1 }),
      ...K.pitched('b', mid, X(-w - 0.25), X(w + 0.25), W.b0 - 0.2, -8.2, W.ridge, W.eave - 0.05, look.tiles, look.line, { thick: 0.16, pitch: 0.24 }), ...peak(K, [X(w), W.b0], [X(-w), W.b0], { at: mid, half: w + 0.25, foot: W.eave - 0.05, y: W.ridge }, W.eave - 0.05, look.brick, look.kind ?? 'brick', look.mortar),
      glaze(B, [[1.6, 0.9, 4.6, 6.4], [4.75, 0.9, 4.6, 6.4], [7.9, 0.9, 4.6, 6.4], [1.6, 0.9, 1.3, 3], [7.9, 0.9, 1.3, 3]]), K.on(B, X(-0.5), X(0.5), 0, 2.2, 0.05, '#5d5a55'),
    ];
  }
  const steps = (d0: number, d1: number, n: number, colour: string, worn: string): RoofPart[] => { const up = P.floor / n; return [box(-P.bay.d0, P.front, P.bay.d0, -0.3, 0, P.floor, colour), ...range(n - 1).map((i) => box(d0, -0.35, d1, -0.3 + 0.3 * (i + 1), 0, P.floor - up * (i + 1), i % 2 ? worn : colour))]; };
  const rail = (d: number, n: number, colour: string): RoofPart[] => K.fence([[X(d), -0.35, P.floor], [X(d), -0.3 + 0.3 * n - 0.15, 0.06]], 0.95, colour, { pitch: 0.14, thick: 0.02 }).filter((p) => p.type !== 'fineRelief');
  return { ...K, K, X, box, faces, wall, glaze, body, steps, rail, sides };
}
export type PairKit = ReturnType<typeof pairKit>;
export type { Pt };
