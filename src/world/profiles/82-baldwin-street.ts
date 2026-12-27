import type { BuildingProfile, RoofPart } from '../appearance/profile.ts';
import { about, bayOf, column, gabledRoof, key, lid, pier, TRIM } from './kit/baldwin-north-end.ts';
import { BAY_82, NO_82, PAIR_82 as T, SIDE_BAYS } from './kit/baldwin-north-end-plan.ts';
import { dormer } from './kit/baldwin-north-gables.ts';
import { halfHouse } from './kit/baldwin-north-halves.ts';
import { bar, CONCRETE, GLASS, IRON, nearOnly, painted, range, WHITE, type P3, type Pt, type Side } from './kit/baldwin-north-pieces.ts';
import { dustbin, houseNumber, wireFence } from './kit/baldwin-south-pieces.ts';

const YELLOW = '#ada48b', SEAM = '#8f8569', BARE = '#675241', STONE = '#7b7263', TILES = '#5f5d59', LINE = '#45443f', FRAME = '#8f9190', SIDE = '#5a4940', FILL = '#a8a593', G = T.gable[0], P = T.porch[0];
const h = halfHouse(NO_82, T.party, -1, { brick: YELLOW, mortar: SEAM, frame: FRAME, sill: STONE, surface: 'painted-brick', shade: '#3a3229' }), { K, X, slab, H } = h, wall = h.frontOf(0, T.end[0], T.wall), bay = bayOf(h, BAY_82);

const front = (): RoofPart[] => {
  const lit = (S: Side, p: number, q: number, y0: number, y1: number, rail: number): RoofPart[] => [...h.headed(S, p, q, y0, y1, { fill: FILL, plate: false, ring: '#9b9073', rail, rise: 0.1, d: 0.03 }), key(S, (p + q) / 2, y1 + 0.16, y1 + 0.52, TRIM)];
  const m = (G.y - G.foot) / G.half, under = (d: number): number => G.y - 0.16 - m * Math.abs(d - G.d), [p0, p1, p2, p3] = BAY_82, y0 = 6.55, corner = ([d, b]: readonly [number, number]): P3[] => [[d, b - 0.04, y0], [d, b - 0.04, Math.max(y0 + 0.02, under(d))]];
  const attic = bay.mid, slant = (p: readonly [number, number], q: readonly [number, number]): RoofPart[] => { const [l, r] = h.line(p, q); return K.rows(l!, r!, y0, 8.75, 9, (y) => { const lo = G.d - (G.y - 0.16 - y) / m, hi = G.d + (G.y - 0.16 - y) / m, c = [p[0], q[0]].map((d) => Math.min(hi, Math.max(lo, d))) as [number, number]; return h.span(...c); }, { out: 0.012, depth: 0.08 }); };
  return [
    ...lit(bay.mid, X(4.71), X(3.91), 1.08, 2.83, 0.5), ...lit(bay.near, ...about(bay.near, 0.2), 1.08, 2.83, 0.5), ...lit(bay.far, ...about(bay.far, 0.2), 1.08, 2.83, 0.5),
    ...lit(bay.mid, X(4.71), X(3.91), 4.48, 6.12, 0.5), ...lit(bay.near, ...about(bay.near, 0.2), 4.48, 6.12, 0.5), ...lit(bay.far, ...about(bay.far, 0.2), 4.48, 6.12, 0.5), ...lit(wall, X(1.63), X(0.79), 4.4, 6.02, 0.5),
    H(YELLOW, ...corner(p0), ...corner(p1), ...corner(p2), ...corner(p3), [G.d, 3.01, under(G.d)], [G.d, 2.2, under(G.d)]), ...slant(p0, p1), ...slant(p2, p3),
    ...h.headed(attic, X(4.59), X(4.1), 7.55, 8.55, { fill: FILL, plate: FILL, ring: '#9b9073', rail: 0.5, rise: 0.1, d: 0.05 }),
    K.course(bay.path, 0, 0.55, 0.05, '#6f675b', 'rough-stone', '#4c4843'), K.course(h.line([0, T.wall], [2.6, T.wall]), 0, 0.5, 0.04, '#6f675b', 'rough-stone', '#4c4843'), K.course(h.line([T.end[0], T.wall], [T.end[0], -6.2], [T.end[0], T.back]), 0, 6.45, 0.02, SIDE, 'brick', '#75655a'),
    ...K.pipe(wall, X(0.06), 0.2, 6.5, WHITE, 0.2), ...K.pipe(wall, X(6.33), 0.2, 6.4, WHITE, 0.2),
  ];
};
const peeling = (): RoofPart[] => {
  let q = 8221; const rnd = (): number => { q = (q * 48271) % 2147483647; return q / 2147483647; };
  const flakes = (S: Side, n: number, s0: number, s1: number, y0: number, y1: number, clear: readonly (readonly [number, number, number, number])[]): RoofPart[] => {
    const shapes: Pt[][] = [];
    for (let i = 0; i < n; i++) {
      const s = s0 + rnd() * (s1 - s0), y = y0 + rnd() * (y1 - y0), w = 0.025 + rnd() ** 3 * 0.14, t = 0.018 + rnd() * 0.035;
      if (!clear.some(([a, b, c, d]) => s > a - 0.16 && s < b + 0.16 && y > c - 0.2 && y < d + 0.55)) shapes.push([[s - w, y - t * 0.3], [s - w * 0.2, y - t], [s + w, y + t * 0.2], [s + w * 0.3, y + t]]);
    }
    return painted(S.F, shapes, BARE, 0.02);
  };
  const L = bay.near.F.length, c = L / 2, side = [[c - 0.2, c + 0.2, 1.08, 2.83], [c - 0.2, c + 0.2, 4.48, 6.12]] as const, m0 = bay.mid.s(X(4.71)), m1 = bay.mid.s(X(3.91)), mid = [[Math.min(m0, m1), Math.max(m0, m1), 1.08, 2.83], [Math.min(m0, m1), Math.max(m0, m1), 4.48, 6.12]] as const, w0 = wall.s(X(1.63)), w1 = wall.s(X(0.79));
  return nearOnly([...flakes(bay.near, 44, 0.08, L - 0.08, 0.6, 6.5, side), ...flakes(bay.far, 60, 0.08, bay.far.F.length - 0.08, 0.6, 6.5, side), ...flakes(bay.mid, 60, 0.06, bay.mid.F.length - 0.06, 0.6, 6.6, mid), ...flakes(wall, 52, wall.s(X(2.5)), wall.s(X(0.15)), 4.3, 6.4, [[Math.min(w0, w1), Math.max(w0, w1), 4.4, 6.02]])]);
};
const roofs = (): RoofPart[] => {
  const S = T.roof, W = T.wing, out = SIDE_BAYS.out, gutter = '#b9b8b0';
  return [
    ...gabledRoof(h, { S, end: T.end[0], G, b: 3.05, y0: 7.2, wall: [3.545, 5.045], over: 0.5, board: '#b9b9b3', deep: 0.3, tiles: TILES, line: LINE, gutter, free: { over: 0.12, b0: T.back, b1: T.wall, y0: 6.3, colour: SIDE, kind: 'brick', mortar: '#75655a' } }),
    ...dormer(K, X(1.5), X(0.58), 1.35, -1.6, 7.45, 8.6, 9.25, { side: '#a9a89f', tiles: TILES, line: LINE, trim: '#b9b9b3', over: 0.18, feet: 0.1, face: '#b1b0a8' }), ...h.headed(h.frontOf(0.58, 1.5, 1.35), X(1.32), X(0.76), 7.7, 8.4, { fill: '#a9a89f', plate: '#c0bfb7', rail: 0.5, rise: 0.08, d: 0.05, sill: TRIM }),
    ...K.stack(X(5.95), 0.35, 0.5, 0.62, 7.2, 8.95, '#64503f', '#8a7a6c', '#4b423b', 0),
    ...h.wing({ ...W, end: W.end[0] }, T.back, S, TILES, LINE, gutter, TRIM), slab(W.end[0], T.back - 0.26, T.end[0], T.back, 6.26, 6.38, gutter), slab(4.4, -6.3, 5.7, -4.6, 7.4, 8.75, '#7d7a75'), slab(4.35, -6.35, 5.75, -4.55, 8.75, 8.85, '#4c4d4c'),
    ...SIDE_BAYS.at.flatMap(([b0, b1]): RoofPart[] => [H(TILES, ...[[4.0, b0 - 0.12], [out + 0.12, b0 + 0.68], [out + 0.12, b1 - 0.68], [4.0, b1 + 0.12]].flatMap(([d, b]): P3[] => [[d!, b!, 5.82], [d!, b!, 5.9]]), [3.4, b0 + 0.4, 6.25], [3.4, b1 - 0.4, 6.25])]),
    H('#5c5d5c', ...[T.tail.b - 0.1, W.b].flatMap((b, i): P3[] => [[0, b, 2.38], [3.7, b, 2.38], [0, b, 2.46 + i * 0.4], [3.7, b, 2.46 + i * 0.4]])),
  ];
};
const porch = (): RoofPart[] => {
  const b = 4.32, S = h.frontOf(0, 3.4, P.b + 0.01), at = [3.02, 1.97, 0.42] as const;
  return [
    ...lid(h, { d0: 0.06, d1: 3.62, edge: P.b, wall: T.wall, low: 3.12, high: 4.08, hip1: 0.75, tiles: '#54534c', line: '#3f3e38', trim: TRIM, fascia: 0.2, gutter: '#b9b8b0', slates: 0.15 }), slab(0.2, 4.4, 3.4, 4.5, 2.64, 2.94, '#b5b3a9'), slab(3.3, T.wall, 3.4, 4.45, 2.64, 2.94, '#b5b3a9'), slab(0.2, 4.36, 3.42, 4.54, 2.62, 2.68, TRIM), slab(0.06, T.wall, 3.0, T.wall + 0.05, 4.06, 4.14, '#b9b9b3'),
    ...nearOnly(range(20).map((i) => bar(S.F, S.s(X(0.3 + i * 0.16)) - 0.008, S.s(X(0.3 + i * 0.16)) + 0.008, 2.7, 2.93, -0.03, '#8d8b82', -0.06))),
    ...at.flatMap((d) => [...pier(h, d, b, 0.33, 1.14, '#9c8f70', SEAM, '#7f7666', 'painted-brick', 0.22), ...column(h, d, b, 1.14, 2.64, 0.13, '#bdbcb5')]), ...K.fence([[X(2.84), b, 0.12], [X(2.14), b, 0.12]], 0.7, IRON, { pitch: 0.12, width: 0.02 }), ...K.fence([[X(3.02), 4.15, 0.12], [X(3.02), 3.0, 0.12]], 0.7, IRON, { pitch: 0.12, width: 0.02 }),
    slab(0, T.wall - 0.05, 3.2, 4.62, 0, P.floor, CONCRETE), ...K.door(wall, X(1.76), X(0.7), P.floor, 2.83, { frame: '#2c2526', leaf: '#352c2d', light: 0.33, panes: [[0.14, 0.07, 0.86, 0.95]], knob: 'l' }), ...nearOnly([0.98, 1.48].map((d) => h.on(wall, X(d + 0.02), X(d - 0.02), 0.35, 2.3, 0.1, '#8b8f90'))),
    ...nearOnly([h.on(wall, X(2.14), X(1.9), 1.62, 1.8, 0.1, '#1f2021')]), ...houseNumber(wall.F, wall.s(X(2.02)), 1.66, 0.1, '82', '#cfcec7', 0.11, 0.18),
  ];
};
const rear = (): RoofPart[] => {
  const w = T.wing.end[0], N = h.backOf(0, w, T.wing.b), Q = h.backOf(0, 3.6, T.tail.b), q = { frame: WHITE, sill: STONE };
  for (const [b0, b1] of SIDE_BAYS.at) { const W = h.outside(SIDE_BAYS.out, b0 + 0.75, b1 - 0.75), c = (b0 + b1) / 2; for (const [y0, y1] of [[1.1, 2.7], [3.7, 5.2]] as const) K.sash(W, c - 0.45, c + 0.45, y0, y1, q); }
  K.sash(N, X(0.8), X(1.7), 3.7, 5.1, q); K.sash(N, X(2.5), X(3.4), 3.7, 5.1, q); K.sash(Q, X(0.6), X(1.5), 1.0, 1.9, { ...q, rail: 0 }); K.sash(h.backOf(w, T.end[0], T.back), X(5.0), X(5.8), 4.3, 5.8, q);
  return [...K.door(Q, X(2.3), X(3.2), 0.02, 2.05, { frame: WHITE, leaf: '#6c6a62' }), slab(2.2, T.tail.b - 0.8, 3.3, T.tail.b, 0, 0.08, CONCRETE)];
};
const yard = (): RoofPart[] => [
  K.paving(149.87, 4.6, 151.17, 9.05, '#8f8b82'), ...wireFence(K, [[145.5, 8.9], [149.7, 8.9], [149.7, 4.9]], 1.05), ...wireFence(K, [[151.45, 8.8], [151.45, 5.3]], 1.05), ...wireFence(K, [[145.4, 8.9], [145.4, 2.4]], 1.05), ...dustbin(K, X(2.55), 3.75, '#1f2224'),
  K.bed(X(6.0), 5.8),
];

export default {
  osm: NO_82.osm, name: '82 Baldwin Street',
  style: 'blank', wall: YELLOW, roof: TILES, trim: WHITE, glass: GLASS, surface: 'painted-brick', mortar: SEAM,
  doors: [{ wall: K.ab(X(1.23), T.wall), width: 0.9, height: 2.7, shape: 'rect' }],
  roofParts: [...front(), ...peeling(), ...roofs(), ...porch(), ...rear(), ...yard(), ...K.joinery()],
} satisfies BuildingProfile;
