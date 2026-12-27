import type { BuildingProfile, RoofPart } from '../../appearance/profile.ts';
import { GLASS, houseKit, LINING, nearOnly, painted, range, shrub, type P3, type Pt, type Side } from './baldwin-north-pieces.ts';
import type { AB, House } from './baldwin-north-plan.ts';
import { BOARD_WHITE as WHITE, half, HEDGE, PANES, railings } from './beverley-cecil-baldwin-pieces.ts';
import { BOWS as P, bowed } from './beverley-cecil-baldwin-plan.ts';
import { yards } from './beverley-west-pieces.ts';
import { deck } from './spadina-willcocks-bays.ts';

const ORANGE = '#7f4a34', SEAM = '#6b3f2d', BLACK = '#2f2725', STONE = '#97917f', SLATE = '#51565c', LINE = '#40444a', PALE = '#7f9188', FRAME = '#c0bfb8', GREY = '#5f6569', CAP = '#75797b';
export function bowedHalf(house: House, k: 1 | -1, name: string, door: string): BuildingProfile {
  const K = houseKit(house, { brick: ORANGE, mortar: SEAM, frame: FRAME, sill: STONE, shade: '#4b2b1e' }), h = half(K, P.party, k), { X, span, slab, hull } = h, F = h.front(0, P.end, P.wall, 0.09), W = h.front(0, P.end, P.wall), A = P.attic, line = (out: number): AB[] => { const r = bowed(out).map(([d, b]): AB => [X(d), b]); return k > 0 ? r : r.reverse(); }, bow = line(0), walls: AB[] = k > 0 ? [[X(0), P.wall], ...bow, [X(P.end), P.wall]] : [[X(P.end), P.wall], ...bow, [X(0), P.wall]];
  const chord = (d: number, w: number): Side => { const { c, half: q, deep } = P.bow, r = (q * q + deep * deep) / (2 * deep), at = (x: number): AB => { const t = Math.asin((x - c) / r); return [X(c + r * Math.sin(t)), P.wall + deep - r + r * Math.cos(t)]; }, l = at(d - w), n = at(d + w), S = K.side(...((k > 0 ? [l, n] : [n, l]) as [AB, AB])); return K.lift({ F: S.F, s: (x) => x }, 0.13); };
  const front = (): RoofPart[] => {
    K.sash(F, X(0.7), X(1.72), 3.92, 6.6, { rail: 0.42, sill: STONE });
    const bays = ([[3.75, 0.52], [5.42, 0.42]] as const).flatMap(([d, w]) => { const S = chord(d, w + 0.12), m = S.F.length / 2; K.sash(S, m - w, m + w, 3.95, 6.65, { rail: 0.42 }); K.sash(S, m - w, m + w, 0.85, 2.98, { rail: 0.45 }); return [K.on(S, m - w - 0.14, m + w + 0.14, 6.68, 7.02, 0.02, STONE, -0.25), K.on(S, m - w - 0.14, m + w + 0.14, 3.02, 3.4, 0.02, STONE, -0.25), ...nearOnly([K.on(S, m - w + 0.04, m + w - 0.04, 6.1, 6.16, 0.08, FRAME, 0), K.on(S, m - w + 0.04, m + w - 0.04, 2.5, 2.56, 0.08, FRAME, 0)])]; });
    return [
      ...bays, K.on(F, X(0.58), X(1.84), 6.64, 7.0, 0.03, STONE, -0.2), ...nearOnly([K.on(F, X(0.74), X(1.68), 6.1, 6.16, 0.08, FRAME, 0)]),
      ...([[6.62, 6.68], [6.1, 6.16], [4.02, 4.09], [2.74, 2.8], [0.55, 0.61]] as const).map(([y0, y1]) => K.course(walls, y0, y1, 0.012, BLACK)), ...crosses([[0.12, 0.6], [1.9, 2.6]], 6.38), K.course(bow, 0.3, 0.42, 0.05, '#8a5540'), K.course(walls, 0, 0.3, 0.07, '#80543f', 'brick', SEAM),
      ...K.door(F, X(0.5), X(1.68), P.porch.floor, 2.62, { frame: FRAME, leaf: door, light: 0.2, panes: PANES.long, knob: k > 0 ? 'l' : 'r' }), ...K.pipe(F, X(P.end - 0.1), 0.2, 7.4, '#7e8386', 0.3),
    ];
  };
  const crosses = (list: readonly (readonly [number, number])[], y: number): RoofPart[] => list.flatMap(([p, q]) => { const n = Math.round((q - p) / 0.34); return nearOnly(range(n).flatMap((i) => { const s = W.s(X(p + ((i + 0.5) * (q - p)) / n)); return painted(W.F, [[[s - 0.12, y - 0.035], [s + 0.12, y - 0.035], [s + 0.12, y + 0.035], [s - 0.12, y + 0.035]], [[s - 0.045, y - 0.11], [s + 0.045, y - 0.11], [s + 0.045, y + 0.11], [s - 0.045, y + 0.11]]] as Pt[][], BLACK, 0.014); })); });
  const crownwork = (): RoofPart[] => {
    const o = 0.42, ring = (out: number, y0: number, y1: number, c: string): RoofPart => hull(c, ...bowed(out).flatMap(([d, b]): P3[] => [[d, b, y0], [d, b, y1]]), ...[y0, y1].flatMap((y): P3[] => [[P.bow.c - 2.1, P.wall, y], [P.bow.c + 1.9, P.wall, y]])), bracket = (d: number, b: number): RoofPart[] => nearOnly([slab(d - 0.06, b - 0.02, d + 0.06, b + 0.34, 7.38, 7.58, FRAME), slab(d - 0.05, b - 0.02, d + 0.05, b + 0.17, 7.0, 7.4, FRAME)]);
    const S = h.front(0, P.end, A.foot, 0), m = (A.head - A.foot) / (A.y1 - A.y0), at = (d: number, y: number, t = 0.03): P3 => [d, A.foot + (y - A.y0) * m + t, y], G = 9.15;
    return [
      slab(0, P.wall, P.end + 0.1, P.wall + o, 7.56, 7.74, WHITE), slab(0, P.wall, P.end + 0.12, P.wall + o + 0.08, 7.72, 7.88, '#a9a89f'), ring(o - 0.02, 7.56, 7.74, WHITE), ring(o + 0.06, 7.72, 7.88, '#a9a89f'), K.course(walls, 7.4, 7.56, 0.05, WHITE), ...[0.28, 0.62, 1.5, 1.84].flatMap((d) => bracket(d, P.wall)), ...range(6).flatMap((i) => { const [d, b] = bowed(0, 11)[[1, 2, 5, 6, 9, 10][i]!]!; return bracket(d, b); }),
      ...K.slope([[X(0), A.foot + 0.25, A.y0 - 0.05], [X(P.end - 0.2), A.foot + 0.25, A.y0 - 0.05], [X(P.end - 0.2), A.head, A.y1], [X(0), A.head, A.y1]], SLATE, LINE, 0.3), hull(SLATE, ...bowed(0.36).map(([d, b]): P3 => [d, b, 7.88]), ...[-1.5, 1.45].map((j): P3 => [P.bow.c + j, A.foot - 0.35, 8.9]), [P.bow.c - 2.1, P.wall, 7.88], [P.bow.c + 1.85, P.wall, 7.88]),
      ...nearOnly(range(Math.floor((P.end - 0.6) / 0.24)).flatMap((i): RoofPart[] => { const d = 0.3 + i * 0.24; return [1.2, 4.7].some((c) => Math.abs(d - c) < 0.62) ? [] : [G - 0.16, G + 0.16].map((y, j) => { const c = d + j * 0.12, r = 0.115, v = 0.15, q = (x: number, z: number, t: number): P3 => at(c + x, z, t); return hull(PALE, q(-r, y, 0.17), q(0, y - v, 0.17), q(r, y, 0.17), q(0, y + v, 0.17), q(0, y, 0.1)); }); })),
      slab(0, A.head - 0.3, P.end, A.head + 0.14, A.y1 - 0.08, A.y1 + 0.24, '#8d918f'), slab(0, A.head - 0.3, P.end, A.head + 0.24, A.y1 + 0.2, A.y1 + 0.3, '#6d7174'), ...deck(K, span(0, P.end)[0], P.flat, span(0, P.end)[1], A.head - 0.2, P.top, '#6a564c', '#6d7174', 0.12),
      hull(ORANGE, ...[P.end + 0.03, P.end - 0.26].flatMap((d): P3[] => [[d, P.wall, 7.0], [d, A.head - 0.5, 7.0], [d, P.wall + 0.12, 8.1], [d, A.head + 0.2, P.top + 0.35], [d, A.head - 0.5, P.top + 0.35]])), hull(CAP, ...[P.end + 0.07, P.end - 0.3].flatMap((d): P3[] => [[d, P.wall + 0.22, 7.95], [d, A.head + 0.28, P.top + 0.3], [d, P.wall + 0.22, 8.1], [d, A.head + 0.28, P.top + 0.45]])), slab(P.end - 0.34, A.head - 0.75, P.end + 0.1, A.head + 0.32, P.top + 0.3, P.top + 0.46, CAP),
      slab(P.end - 0.24, P.wall - 0.02, P.end + 0.06, P.wall + 0.55, 7.0, 7.9, FRAME), ...[1.2, 4.7].flatMap((d) => attic(d, S, d > 3 ? 0.3 : 0)),
    ];
  };
  const attic = (d: number, _S: Side, out: number): RoofPart[] => {
    const b = A.foot + 0.02 + out * 0.6, V = h.front(d - 0.6, d + 0.6, b, 0.06); K.sash(V, X(d - 0.34), X(d + 0.34), 8.42, 9.82, { sill: false, rail: 0.45 });
    return [
      slab(d - 0.46, -7.0, d + 0.46, b, 8.05, 9.95, '#8b8f90'), slab(d - 0.47, b - 0.12, d + 0.47, b + 0.05, 8.25, 9.98, WHITE), slab(d - 0.62, b - 0.1, d + 0.62, b + 0.12, 8.1, 8.3, WHITE), hull(WHITE, ...[-7.1, b + 0.24].flatMap((v): P3[] => [[d - 0.68, v, 9.95], [d + 0.68, v, 9.95], [d - 0.4, v, 10.28], [d + 0.4, v, 10.28], [d, v, 10.44]])), hull(SLATE, ...[-7.1, b + 0.14].flatMap((v): P3[] => [[d - 0.66, v, 10.02], [d + 0.66, v, 10.02], [d - 0.4, v, 10.34], [d + 0.4, v, 10.34], [d, v, 10.5]])),
      ...nearOnly([-1, 1].flatMap((j) => [slab(d + j * 0.56 - 0.08, b - 0.08, d + j * 0.56 + 0.08, b + 0.08, 8.28, 8.6, WHITE), slab(d + j * 0.53 - 0.06, b - 0.08, d + j * 0.53 + 0.06, b + 0.13, 9.5, 9.96, WHITE)])),
    ];
  };
  const porch = (): RoofPart[] => {
    const Q = P.porch, f = Q.floor, e = Q.b + 0.28, r = Q.half + 0.28, post = (d: number): RoofPart[] => [slab(d - (d ? 0.1 : 0), Q.b - 0.22, d + 0.1, Q.b - 0.02, f, Q.low - 0.24, WHITE), slab(d - (d ? 0.17 : 0), Q.b - 0.3, d + 0.17, Q.b + 0.03, 0, f + 0.03, '#7a4a38')], q: P3[] = [[0, e, Q.low], [r, e, Q.low], [r - 0.75, P.wall, Q.high], [0, P.wall, Q.high]], side: P3[] = [[r, e, Q.low], [r, P.wall, Q.low], [r - 0.75, P.wall, Q.high]], up = (s: P3[]): P3[] => s.map(([d, b, y]) => [X(d), b, y]);
    return [
      slab(0, P.wall, Q.half, Q.b, 0, f - 0.06, '#5b6063'), slab(0, P.wall, Q.half + 0.02, Q.b + 0.03, f - 0.07, f, GREY), ...K.flight(...span(0, 1.95), Q.b, f, 3, 0.32, '#53585c', '#6d7377'), ...post(0), ...post(2.2),
      hull('#4a4f53', ...q, [0, P.wall, Q.low], [r, P.wall, Q.low], [0, e, Q.low - 0.05], [r, e, Q.low - 0.05]), K.slates([up(q), up(side)], 0.16, '#3b3f43'), slab(0, e - 0.07, r, e + 0.02, Q.low - 0.14, Q.low, WHITE), slab(r - 0.07, P.wall, r + 0.01, e, Q.low - 0.14, Q.low, WHITE), slab(0, P.wall, r - 0.05, e - 0.05, Q.low - 0.13, Q.low - 0.08, LINING), slab(0, Q.b - 0.2, 2.3, Q.b - 0.04, Q.low - 0.3, Q.low - 0.12, WHITE),
      ...railings(K, ...span(1.32, 3.9), -0.05, 2350 + 6 * k), ...shrub(K, X(3.0), -4.2, 0.45, 1.25, 2340 + k, ['#33442b', '#3f5234', '#283622']), ...shrub(K, X(4.6), -4.35, 0.4, 0.7, 2343 + k, HEDGE), ...shrub(K, X(5.7), -4.6, 0.4, 0.65, 2346 + k, HEDGE),
    ];
  };
  const back = (): RoofPart[] => {
    const B = K.lift(K.back(...span(0, P.end), P.back), 0.09), O = K.lift(k > 0 ? K.east(X(P.end), P.back, P.wall) : K.west(X(P.end), P.back, P.wall), 0.12);
    for (const d of [1.3, 3.4, 5.4]) for (const [y0, y1] of [[1.1, 2.9], [4.3, 6.1]] as const) if (d !== 3.4 || y0 > 4) K.sash(B, X(d - 0.45), X(d + 0.45), y0, y1);
    for (const b of [-18.6, -22.8]) for (const [y0, y1] of [[1.1, 2.9], [4.3, 6.1]] as const) K.sash(O, b - 0.42, b + 0.42, y0, y1);
    return [...deck(K, span(0, P.end)[0], P.back, span(0, P.end)[1], P.flat, P.rear, '#6a564c', '#5e4b42', 0.12), ...K.door(B, X(2.95), X(3.85), 0.05, 2.2, { frame: FRAME, leaf: '#5a5f60', panes: PANES.top })];
  };
  return {
    osm: house.osm, name, style: 'blank', wall: ORANGE, roof: SLATE, trim: WHITE, glass: GLASS, surface: 'brick', mortar: SEAM, doors: [{ wall: K.ab(X(1.1), P.wall), width: 1.1, height: 2.6, shape: 'rect' }], roofParts: [...front(), ...crownwork(), ...porch(), ...back(), ...yards(K, house, ['#5b5140', '#a09b91']), ...K.joinery()],
  };
}
