import type { RoofPart } from '../../appearance/profile.ts';
import { halfHouse } from './baldwin-north-halves.ts';
import { GLASS, IRON, nearOnly, painted, range, type P3, type Pt } from './baldwin-north-pieces.ts';
import type { House } from './baldwin-north-plan.ts';
import { houseNumber } from './baldwin-south-pieces.ts';
import { deck } from './spadina-willcocks-bays.ts';
import { T574 as T } from './spadina-willcocks-plan.ts';

const BRICK = '#7f4335', SEAM = '#6d4236', PAINT = '#b5b2a8', PALE = '#a5a298', GREEN = '#33443a', ROWS = '#27352d', BROWN = '#40332d', FRAME = '#4a3d36', TILES = '#5c5b56', LINE = '#4b4a46', TRIM = '#a8a598', CEMENT = '#97938a', WHITE = '#c9c7bf';
export function greenHalf(no: House, k: 1 | -1) {
  const h = halfHouse(no, T.party, k, { brick: BRICK, mortar: SEAM, frame: FRAME, sill: '#a39d8f', shade: '#3f2620' }), { K, X, H, slab } = h, F = h.frontOf(0, T.end, T.front), G = T.gable, m = (G.y - G.foot) / G.half, at = (p: number, q: number): readonly [number, number] => [X(p), X(q)];

  const front = (): RoofPart[] => {
    const l = h.line([0, T.front], [T.end, T.front]);
    for (const [p, q] of [[2.42, 3.4], [4.6, 5.55]] as const) K.sash(F, ...at(p, q), 2.15, 3.95, { rail: 0.35 });
    K.sash(F, ...at(1.75, 4.05), 5.3, 6.65, { lights: 2, rail: 0.33, sill: false });
    return [
      K.course(l, 4.42, T.band - 0.35, 0.03, PAINT, 'painted-brick', PALE), K.course(l, 4.22, 4.44, 0.05, CEMENT), K.course(l, 0, T.floor, 0.05, CEMENT), ...([[1.5, 4.3, 4.5, 5.31], [1.5, 4.3, 6.64, 7.3], [1.5, 1.77, 5.2, 6.75], [4.03, 4.3, 5.2, 6.75]] as const).map(([p, q, y0, y1]) => h.on(F, ...at(p, q), y0, y1, 0.05, BROWN)), ...nearOnly([h.on(F, ...at(1.5, 4.3), 5.16, 5.24, 0.09, FRAME), h.on(F, ...at(1.5, 1.62), 4.5, 7.3, 0.09, FRAME), h.on(F, ...at(4.18, 4.3), 4.5, 7.3, 0.09, FRAME)]),
      ...K.door(F, ...at(0.95, 2.1), T.floor, 3.55, { frame: WHITE, leaf: '#bfbdb5', knob: k > 0 ? 'l' : 'r', panes: [] }), ...houseNumber(K.front(X(1.52) - 0.5, X(1.52) + 0.5, T.front + 0.05).F, 0.5, 3.63, 0.15, k > 0 ? '574' : '572', '#2c2b29', 0.012), ...nearOnly([h.on(F, ...at(1.42, 1.62), 3.86, 4.0, 0.18, '#222425')]),
      ...[2.91, 5.07].flatMap((d) => K.fence([[X(d - 0.56), T.front + 0.02, 2.05], [X(d - 0.56), T.front + 0.16, 2.05], [X(d + 0.56), T.front + 0.16, 2.05], [X(d + 0.56), T.front + 0.02, 2.05]], 0.6, IRON, { pitch: 0.14, posts: false })),
    ];
  };
  const gable = (): RoofPart[] => {
    const foot = 4.55, b1 = T.front + 0.5, outer = (y: number): number => Math.min(T.end + 0.3, G.d + (G.y - 0.12 - y) / m), inner = (y: number): number => Math.max(0, G.d - (G.y - 0.12 - y) / m), b = T.front + 0.12, S = h.frontOf(0, T.end + 0.3, b), l = h.line([0, b], [T.end + 0.3, b]), valley = G.y - m * G.d;
    const slope = (d0: number, y0: number, b0: number): P3[] => [[d0, b1, y0], [G.d, b1, G.y], [G.d, b0, G.y], [d0, b0, y0]];
    K.sash(S, ...at(1.25, 3.35), 8.6, 9.95, { lights: 2, rail: 0.35, sill: BROWN, frame: FRAME });
    return [
      H(GREEN, ...[b - 0.03, b - 0.3].flatMap((v): P3[] => [[0, v, T.band], [T.end + 0.3, v, T.band], [outer(T.band + 0.3), v, T.band + 0.25], [G.d, v, G.y - 0.1], [0, v, valley - 0.12]])), ...K.rows(l[0]!, l[1]!, T.band, G.y - 0.25, 18, (y) => { const p = X(inner(y)), q = X(outer(y)); return [Math.min(p, q), Math.max(p, q)]; }, { colour: GREEN, kind: 'shingle', depth: 0.12 }), h.on(S, ...at(1.12, 3.48), 8.48, 10.08, 0.03, BROWN),
      ...h.slopeOf(slope(G.d + foot, G.y - m * foot, T.back - 0.2), TILES, LINE), ...h.slopeOf([[0, b1, valley], [G.d, b1, G.y], [G.d, T.deck.b1, G.y], [0, T.deck.b1, valley]], TILES, LINE), H(ROWS, ...[b1 + 0.03, b1 - 0.03].flatMap((v): P3[] => [[G.d + foot + 0.02, v, G.y - m * foot], [G.d, v, G.y + 0.03], [G.d + foot + 0.02, v, G.y - m * foot - 0.2], [G.d, v, G.y - 0.22]])), H(ROWS, ...[b1 + 0.03, b1 - 0.03].flatMap((v): P3[] => [[0, v, valley], [G.d, v, G.y + 0.03], [0, v, valley - 0.2], [G.d, v, G.y - 0.22]])),
      H(TILES, [0, -1.5, valley], [0, T.deck.b1, T.deck.y], [G.d - 0.2, T.deck.b1, T.deck.y], [0, T.deck.b1, valley]), slab(0, T.back, G.d - 0.02, T.deck.b1, 8, T.deck.y, TILES), slab(0, T.back + 0.05, G.d - 0.1, T.deck.b1 - 0.05, T.deck.y, T.deck.y + 0.05, '#5a4d45'),
      slab(0, T.front - 0.02, T.end + 0.45, T.front + 0.5, T.band - 0.18, T.band + 0.03, TRIM), slab(0, T.front - 0.02, T.end + 0.38, T.front + 0.4, T.band - 0.34, T.band - 0.17, TRIM), H(TRIM, ...[T.end - 0.32, T.end - 0.08].flatMap((d): P3[] => [[d, T.front, T.band - 0.3], [d, T.front + 0.42, T.band - 0.3], [d, T.front + 0.34, T.band - 0.52], [d, T.front, T.band - 1.2]])),
      H(BRICK, ...[T.back, T.back + 0.25].flatMap((v): P3[] => [[0, v, T.band - 0.1], [T.end, v, T.band - 0.1], [T.end, v, G.y - m * (T.end - G.d) - 0.15], [G.d, v, G.y - 0.15], [0, v, T.deck.y - 0.1]])),
    ];
  };
  const rest = (): RoofPart[] => {
    const W = T.side, c = (W.b0 + W.b1) / 2, half = (W.b1 - W.b0) / 2 + 0.2, d1 = W.d + 0.25, B = h.backOf(0, T.rear.d, T.rear.b), D = h.backOf(0, T.end, T.back), y = T.rear.top + 0.1;
    K.sash(B, ...at(3.4, 4.5), 5.8, 7.3); K.sash(D, ...at(3.6, 4.6), 8.8, 10.3); K.sash(h.backOf(0, T.low.d, T.low.b), ...at(2.6, 3.7), 2.6, 4.1);
    return [
      ...([-1, 1] as const).flatMap((j) => h.slopeOf([[d1, c + j * half, W.eave], [d1, c, W.ridge], [G.d, c, W.ridge], [G.d, c + j * half, W.eave]], TILES, LINE)), H(BRICK, ...[W.d, W.d - 0.25].flatMap((d): P3[] => [[d, W.b0, W.eave - 0.1], [d, W.b1, W.eave - 0.1], [d, c, W.ridge - 0.2]])), H(TRIM, ...[d1 + 0.02, d1 - 0.04].flatMap((d): P3[] => [[d, c - half, W.eave + 0.02], [d, c, W.ridge + 0.02], [d, c - half, W.eave - 0.2], [d, c, W.ridge - 0.22]])), H(TRIM, ...[d1 + 0.02, d1 - 0.04].flatMap((d): P3[] => [[d, c + half, W.eave + 0.02], [d, c, W.ridge + 0.02], [d, c + half, W.eave - 0.2], [d, c, W.ridge - 0.22]])),
      ...deck(K, ...ends(0, T.rear.b, T.rear.d, T.back - 0.05), T.rear.top, '#8a8275', '#5a4c43'), ...deck(K, ...ends(0, T.low.b, T.low.d, T.rear.b - 0.05), T.low.top, '#7d776c', '#5a4c43'), ...K.fence([[X(T.rear.d - 0.12), T.back - 0.1, y], [X(T.rear.d - 0.12), T.rear.b + 0.12, y], [X(0.1), T.rear.b + 0.12, y]], 1.0, '#8f8674', { pitch: 0.15, width: 0.05, thick: 0.05 }),
      ...K.door(D, ...at(0.9, 1.8), y, y + 2.0, { frame: WHITE, leaf: '#6b655c' }), ...K.door(B, ...at(0.8, 1.7), T.low.top + 0.1, T.low.top + 2.1, { frame: WHITE, leaf: '#6b655c' }), ...K.door(h.backOf(0, T.low.d, T.low.b), ...at(0.6, 1.5), 0.1, 2.2, { frame: WHITE, leaf: '#6b655c' }),
    ];
  };
  const ends = (d0: number, b0: number, d1: number, b1: number): [number, number, number, number] => [Math.min(X(d0), X(d1)), b0, Math.max(X(d0), X(d1)), b1];
  const terrace = (): RoofPart[] => {
    const E = T.terrace, e = k > 0 ? E.a1 : E.a0, s = k > 0 ? T.steps.a1 : T.steps.a0, p = T.party, [lo, hi] = [Math.min(p, e), Math.max(p, e)], y = T.floor, tag = (q: readonly (readonly [number, number])[], colour: string): RoofPart[] => nearOnly(painted(F.F, q.slice(1).map(([s1, y1], i): Pt[] => { const [s0, y0] = q[i]!; return [[s0, y0], [s1, y1], [s1 + 0.03, y1 + 0.03], [s0 + 0.03, y0 + 0.03]]; }), colour, 0.02)), z = F.s(X(3.95));
    return [
      K.slab(lo, T.front - 0.02, hi, E.b, 0, y - 0.12, '#77736a'), K.slab(lo - (k < 0 ? 0.08 : 0), T.front - 0.02, hi + (k > 0 ? 0.08 : 0), E.b + 0.08, y - 0.13, y, CEMENT), K.course(k > 0 ? [[s, E.b], [e, E.b], [e, T.front]] : [[e, T.front], [e, E.b], [s, E.b]], 0.02, y - 0.13, 0.03, '#837e73', 'rough-stone', '#5f5b52'),
      ...K.fence([[s, E.b - 0.05, y], [e, E.b - 0.05, y], [e, T.front + 0.1, y]], 0.92, '#4a3c35', { pitch: 0.14 }), ...K.fence([[s, E.b - 0.05, y], [s, E.b + 1.45, 0.21]], 0.92, '#4a3c35', { pitch: 0.14 }), ...(k < 0 ? [] : tag([[z - 0.25, 2.7], [z - 0.05, 3.2], [z + 0.1, 2.75], [z + 0.25, 3.25], [z + 0.32, 2.7]], '#c4c2ba')),
    ];
  };
  return { ...h, parts: (): RoofPart[] => [...front(), ...gable(), ...rest(), ...terrace()], look: { style: 'blank', wall: BRICK, roof: TILES, trim: TRIM, glass: GLASS, surface: 'brick', mortar: SEAM } as const };
}
export const flightOfPair = (h: ReturnType<typeof greenHalf>): RoofPart[] => [...h.K.flight(T.steps.a0, T.steps.a1, T.terrace.b, T.floor, 6, 0.3, CEMENT, '#aaa69c')];
