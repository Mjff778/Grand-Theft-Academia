import type { BuildingProfile, RoofPart } from '../../appearance/profile.ts';
import { dormer, endWall, mainRoof } from './baldwin-north-gables.ts';
import { bar, GLASS, houseKit, LINING, nearOnly, painted, range, shrub, stroke, type P3, type Pt } from './baldwin-north-pieces.ts';
import type { House } from './baldwin-north-plan.ts';
import { BOARD_WHITE as WHITE, framed, half, HEDGE, PANES, pediment, railings, stair } from './beverley-cecil-baldwin-pieces.ts';
import { FANS as P } from './beverley-cecil-baldwin-plan.ts';
import { yards } from './beverley-west-pieces.ts';
import { canted } from './cecil-south-row.ts';
import { verge } from './spadina-crescent-pieces.ts';
import { deck } from './spadina-willcocks-bays.ts';

export const RED = '#774735', SEAM = '#663c2d';
const TILES = '#4d4b49', LINE = '#3d3c3b', STONE = '#978a73', FRAME = '#bdbcb4', PAINT = '#3f474e', DARK = '#4a2a1f';
export function fannedHalf(house: House, k: 1 | -1) {
  const K = houseKit(house, { brick: RED, mortar: SEAM, frame: FRAME, sill: STONE, shade: DARK }), h = half(K, P.party, k), { X, span, slab, hull } = h, G = P.gable, [lo, hi] = span(0, P.end), F = h.front(0, P.end, P.wall, 0.09), S = P.slopes, bay = h.ring(P.bay), { near, mid, far } = canted(K, bay, 0.09), c = X(G.d), m = (G.y - G.foot) / G.half, len = Math.hypot(1.05, 1.35);
  const stones = (p: number, q: number, y: number, T = F, d = 0.14): RoofPart => K.on(T, p, q, y, y + 0.32, 0.03, STONE, -0.12 - d);
  const roof = (): RoofPart[] => {
    const e = P.end + 0.3, [p, q] = span(0, e), [g0, g1] = span(G.d - G.half, G.d + G.half), [eb, ey] = S.front, meet = (y: number): number => eb + ((y - ey) / (S.ridge[1] - ey)) * (S.ridge[0] - eb) - 0.15, tip = P.face + 0.5;
    return [
      ...mainRoof(K, p, q, S, TILES, LINE, [g0 + 0.25, g1 - 0.25, P.wall]), ...endWall(K, X(P.end), k, P.back, P.wall, 6.8, S, { out: 0.02 }),
      ...[-1, 1].flatMap((j) => K.slope([[c + j * G.half, tip, G.foot], [c, tip, G.y], [c, meet(G.y), G.y], [c + j * G.half, Math.min(P.wall, meet(G.foot)), G.foot]], TILES, LINE, 0.12)), ...verge(K, c, G.half + 0.03, G.foot, G.y + 0.02, tip + 0.08, P.wall, WHITE, 0.24, LINING),
      ...([[0, G.d - G.half + 0.2], [G.d + G.half - 0.2, e]] as const).flatMap(([l, r]) => [slab(l, P.wall - 0.05, r, eb - 0.04, ey - 0.32, ey - 0.22, WHITE), slab(l, eb - 0.06, r, eb + 0.01, ey - 0.3, ey, WHITE), K.gutter(...span(l, r), eb, ey + 0.02, '#b3aea0')]),
      ...([S.front, S.back] as const).map((u) => hull(WHITE, ...[e, e + 0.05].flatMap((d): P3[] => [[d, u[0], u[1] + 0.02], [d, S.ridge[0], S.ridge[1] + 0.02], [d, u[0], u[1] - 0.18], [d, S.ridge[0], S.ridge[1] - 0.2]]))), slab(0, S.back[0] - 0.02, e, S.back[0] + 0.05, S.back[1] - 0.2, S.back[1], WHITE),
    ];
  };
  const gable = (): RoofPart[] => {
    const V = K.lift(K.front(c - G.half, c + G.half, P.face), 0), s = V.s(c), N = V.F, w = 0.8, top = 9.1, y = (x: number, d = 0.1): number => G.y - d - m * x;
    K.sash(K.lift(V, 0.1), c - 0.38, c + 0.38, 7.22, 8.62, { rail: 0.45 });
    return [
      hull(WHITE, ...[P.face - 0.02, P.face - 0.16].flatMap((b): P3[] => [[G.d - G.half + 0.1, b, G.foot], [G.d + G.half - 0.1, b, G.foot], [G.d, b, G.y - 0.12]])), K.course([[c - w, P.face], [c + w, P.face]], 6.9, top, 0.06, RED, 'brick', SEAM, { depth: 0.35 }), stones(c - 0.5, c + 0.5, 8.66, K.lift(V, 0.09)),
      bar(N, s - 1.05, s + 1.05, top, top + 0.14, 0.14, WHITE), N.solid([[s - 0.36, top + 0.14], [s + 0.36, top + 0.14], ...range(7).map((i): Pt => [s + 0.36 * Math.cos((i * Math.PI) / 6), top + 0.42 + 0.36 * Math.sin((i * Math.PI) / 6)])], -0.05, 0.03, RED), bar(N, s - 0.06, s + 0.06, y(0, 0.5), y(0, 0), 0.2, WHITE),
      ...([-1, 1] as const).flatMap((j): RoofPart[] => {
        const r = 0.92, at = (x: number, v: number): Pt => [s + j * x, v], o = 1.78, f = G.foot + 0.04;
        return [
          N.solid([at(o, f), ...range(7).map((i): Pt => { const t = (i * Math.PI) / 12; return at(o - r * Math.cos(t), f - r * 0.82 * Math.sin(t)); })], 0.02, 0.1, WHITE), ...nearOnly(painted(N, range(6).map((i) => { const t = ((i + 0.5) * Math.PI) / 12, u = Math.cos(t), v = Math.sin(t) * 0.82; return stroke([s + j * (o - u * 0.26), f - v * 0.26, s + j * (o - u * 0.82), f - v * 0.82, 0.03, 0.12]); }), DARK, 0.108)),
          ...nearOnly([-0.2, 0.25, 0.7].map((x) => bar(N, s + j * (1.2 + x * 0.6) - 0.01, s + j * (1.2 + x * 0.6) + 0.01, G.foot + 0.05, Math.max(G.foot + 0.12, y(1.2 + x * 0.6, 0.35)), 0.005, '#a5a49e', -0.02))),
        ];
      }),
    ];
  };
  const front = (): RoofPart[] => {
    K.sash(mid, X(3.86), X(4.72), 4.08, 6.18, { rail: 0.4 }); K.sash(mid, X(3.86), X(4.72), 0.96, 3.16, { rail: 0.62 }); for (const W of [near, far]) { K.sash(W, len / 2 - 0.4, len / 2 + 0.4, 4.1, 6.2, { rail: 0.45 }); K.sash(W, len / 2 - 0.4, len / 2 + 0.4, 0.9, 3.12, { rail: 0.62 }); }
    K.sash(F, X(0.5), X(1.42), 4.02, 6.0, { rail: 0.45 });
    const lap = (W: typeof near, a: number, y: number): RoofPart => bar(W.F, len / 2 - a, len / 2 + a, y, y + 0.32, 0.03, STONE, -0.12);
    return [
      stones(X(0.36), X(1.56), 6.03), stones(X(3.74), X(4.84), 6.22, mid), stones(X(3.74), X(4.84), 3.2, mid), ...[near, far].flatMap((W) => [lap(W, 0.5, 6.24), lap(W, 0.5, 3.16)]), K.course(bay, 0, 0.62, 0.07, '#837a6b', 'rough-stone'), K.course(bay, 6.72, 6.86, 0.05, '#693c2c'),
      ...[[mid, mid.s(c), 0.42] as const, [near, len / 2, 0.34] as const, [far, len / 2, 0.34] as const].flatMap(([W, s, w]) => [bar(W.F, s - w, s + w, 3.58, 3.92, 0.0, '#5a3224', -0.1), ...nearOnly(painted(W.F, range(4).flatMap((i) => { const x = s - w + ((i + 0.5) * w) / 2; return [stroke([x - 0.06, 3.64, x + 0.05, 3.86, 0.05, 0.03]), stroke([x + 0.07, 3.66, x - 0.02, 3.8, 0.03, 0.05])]; }), '#7d4a37', 0.008))]),
      ...K.door(F, k > 0 ? X(0.16) : X(1.6), k > 0 ? X(1.26) : X(0.6), P.porch.floor, 2.86, { frame: FRAME, leaf: k > 0 ? '#2d4a63' : '#33414f', light: 0.42, panes: PANES.long, knob: 'l' }), K.course([[lo, P.wall], [hi, P.wall]], 0, 0.5, 0.05, '#837a6b', 'rough-stone'), ...K.pipe(F, X(k > 0 ? 2.2 : 7.0), 0.2, 6.6, k > 0 ? '#b3aea0' : WHITE, 0.3),
    ];
  };
  const back = (from: number, d1: number, end: number): RoofPart[] => {
    const B = K.lift(K.back(...span(0, d1), end), 0.09), O = K.lift(k > 0 ? K.east(X(P.end), P.back, P.wall) : K.west(X(P.end), P.back, P.wall), 0.12);
    for (const d of [1.6, 5.6]) for (const [y0, y1] of [[1.2, 2.8], [4.4, 6.0]] as const) if (from < 0 || d !== 1.6 || y0 > 4) K.sash(B, X(d - 0.45), X(d + 0.45), y0, y1);
    for (const [b, y0, y1] of [[-10.4, 4.3, 6.0], [-14.8, 4.3, 6.0], [-11.6, 1.2, 2.9], [-15.4, 1.2, 2.9], [-13.0, 8.5, 10.0]] as const) K.sash(O, b - 0.4, b + 0.4, y0, y1, { rail: 0.5 });
    return deck(K, span(0, d1)[0], end, span(0, d1)[1], P.back, P.rear, '#83807a', '#6b6761', 0.12);
  };
  const profile = (name: string, parts: RoofPart[]): BuildingProfile => ({
    osm: house.osm, name, style: 'blank', wall: RED, roof: TILES, trim: WHITE, glass: GLASS, surface: 'brick', mortar: SEAM, doors: [{ wall: K.ab(X(0.8), P.wall), width: 1.0, height: 2.8, shape: 'rect' }], roofParts: [...roof(), ...gable(), ...front(), ...parts, ...railings(K, ...span(1.42, 4.1), 0.15, 2324 + 3 * k), ...yards(K, house, ['#5b5140', '#8f8b82']), ...K.joinery()],
  });
  return { ...h, K, F, back, profile };
}
export function middle({ K }: ReturnType<typeof fannedHalf>): RoofPart[] {
  const c = P.party + 0.2, face = -8.25, D = K.front(c - 0.95, c + 0.95, face), Q = P.porch, f = Q.floor, a0 = P.party - 2.55, a1 = P.party + 2.45, w = P.wall;
  return [
    ...dormer(K, c - 0.95, c + 0.95, face, -12.4, 7.35, 9.1, 10.95, { side: '#4a4845', tiles: TILES, line: LINE, trim: WHITE, over: 0.22, face: WHITE }), framed(K, K.lift(D, 0.03), c - 0.82, c - 0.06, 7.55, 8.95, WHITE, 1, 0.5), framed(K, K.lift(D, 0.03), c + 0.06, c + 0.82, 7.55, 8.95, WHITE, 1, 0.5),
    ...pediment(K, a0, a1, w, Q.b, { beam: 2.92, foot: 3.18, peak: 4.0 }, { tiles: '#4a4a4b', line: '#39393a', board: WHITE, face: '#b9b9b3' }),
    K.slab(a0 + 0.3, w, a1 - 0.3, Q.b, 0, f - 0.08, '#4b4f50'), K.slab(a0 + 0.26, w, a1 - 0.26, Q.b + 0.04, f - 0.09, f, '#666a69'),
    ...[a0 + 0.5, a1 - 0.5].flatMap((a) => [K.block4(a - 0.2, Q.b - 0.42, a + 0.2, Q.b - 0.02, 0, 1.55, '#6f4031', 'brick', '#855f4f'), K.slab(a - 0.25, Q.b - 0.47, a + 0.25, Q.b + 0.03, 1.55, 1.68, '#8f8a7c'), K.slab(a - 0.11, Q.b - 0.33, a + 0.11, Q.b - 0.11, 1.68, 2.95, WHITE)]),
    ...stair(K, P.party - 1.2, P.party + 1.2, Q.b, f, 4, 0.3, { step: '#77766f', worn: '#99978e', rail: PAINT }, [P.party - 1.25, P.party, P.party + 1.25]),
    ...([[a0 + 0.72, P.party - 1.28], [P.party + 1.28, a1 - 0.72]] as const).flatMap(([p, q]) => K.fence([[p, Q.b - 0.1, f], [q, Q.b - 0.1, f]], 0.92, PAINT, { pitch: 0.13, width: 0.04, thick: 0.03, rail: 0.07 })), ...K.pipe(K.front(a0, a1, Q.b), a1 - 0.27, 0.15, 3.0, WHITE), ...K.pipe(K.front(a0, a1, Q.b), a0 + 0.27, 0.15, 3.0, WHITE),
    ...[185.3, 189.9].flatMap((a, i) => shrub(K, a, -4.4, 0.55, 0.95, 2320 + i, HEDGE)),
  ];
}
