import type { BuildingProfile, RoofPart } from '../appearance/profile.ts';
import { bar, GLASS, houseKit, letters, nearOnly, range, type P3, type Pt, type Side } from './kit/baldwin-north-pieces.ts';
import { bush, lit, patches, rowlock } from './kit/yonge-isabella-pieces.ts';
import { lunette } from './kit/yonge-wellesley-pieces.ts';
import { painted } from './kit/shop-walls.ts';
import { BAYS_9, N9 as H, NO_9 } from './kit/yonge-wellesley-plan.ts';

const BRICK = '#80503e', SEAM = '#694233', STONE = '#a59a84', SLATE = '#54585f', LINE = '#40434a', CREAM = '#b5ab90', OCHRE = '#a8905c', YELLOW = '#b5924a', BLACK = '#292b2e', SHINGLE = '#6a4334', IRON = '#232527', CONCRETE = '#a7a399', PAVING = '#8f8c84';
const K = houseKit(NO_9, { brick: BRICK, mortar: SEAM, frame: OCHRE, sill: STONE }), { slab, hull } = K, N = K.back(H.a0, H.a1, H.wall), W = K.west(H.a0, H.block.b1, H.wall), F = N.F, L = F.length, S = (a: number): number => N.s(a), f = H.floor, bandAt = 4.35;

const tall = (T: Side, s: number, w: number, y0: number, y1: number): RoofPart[] => [...lit(T.F, s, y0, w, y1, 0.02, OCHRE, { k: 2, bar: 0.1 }), bar(T.F, s - w / 2 - 0.06, s + w / 2 + 0.06, y0 - 0.14, y0, 0.12, STONE), ...nearOnly(patches(T.F, range(7).map((i) => [s - w / 2 - 0.08 + (i * (w + 0.16)) / 7 + 0.012, s - w / 2 - 0.08 + ((i + 1) * (w + 0.16)) / 7 - 0.012, y1 + 0.03, y1 + 0.28] as const), '#8f5c48', 0.015))];
function bay(a: number, i: number): RoofPart[] {
  const q = BAYS_9[i]!, G = H.gable, front = H.wall - H.bay.deep, b = front - 0.42, foot = G.foot - 0.35, top = G.top, l = a - G.half, r = a + G.half, sides = range(3).map((k) => K.side(q[k]!, q[k + 1]!)), X = sides[1]!, c = X.F.length / 2, P = K.back(l, r, front), m = P.F.length / 2;
  const curve = range(9).map((k): readonly [number, number] => { const t = k / 8; return [G.half * (1 - t), foot + (top - foot) * (0.72 * t + 0.28 * t * t)]; }), inner = curve.map(([u, y], k): readonly [number, number] => { const t = k / 8; return [Math.max(0, u - 0.42 + 0.1 * t), y - 0.12 - 0.62 * t * (1 - t) - 0.42 * t]; });
  const boards = [-1, 1].flatMap((k) => range(8).map((j) => hull(CREAM, ...[b, b - 0.08].flatMap((v): P3[] => [curve[j]!, curve[j + 1]!, inner[j + 1]!, inner[j]!].map(([u, y]): P3 => [a + k * u, v, y])))));
  const slope = (e: number): P3[] => [[e, b, foot], [a, b, top], [a, H.ridge.b + 1.6, top], [e, H.ridge.b + 1.6, foot]];
  return [
    ...sides.flatMap((T, k) => { const w = k === 1 ? 1.02 : 0.56, s = T.F.length / 2; return [...tall(T, s, w, 1.05, 3.4), ...tall(T, s, w, 4.68, 6.6)]; }), K.course(q, 0, 0.6, 0.06, '#8a7f70', 'rough-stone'), K.course(q, bandAt - 0.12, bandAt + 0.08, 0.07, STONE), K.course(q, 7.0, 7.12, 0.05, STONE), K.course(q, 6.85, 7.0, 0.03, '#8f5c48'),
    P.F.solid([[m - 1.55, 7.35], [m + 1.55, 7.35], [m + 1.3, 8.5], [m + 0.75, 9.55], [m, 10.4], [m - 0.75, 9.55], [m - 1.3, 8.5]], -0.3, 0, BRICK), ...painted(P.F, [[[m - 0.95, 9.1], [m + 0.95, 9.1], [m + 0.72, 9.6], [m, 10.4], [m - 0.72, 9.6]]], SHINGLE, 0.03), ...lit(P.F, m, 7.95, 0.92, 8.95, 0.02, OCHRE, { k: 2, bar: 0.1, out: 0.07 }), bar(P.F, m - 0.03, m + 0.03, 8.0, 8.9, 0.1, OCHRE), bar(P.F, m - 0.6, m + 0.6, 7.8, 7.95, 0.14, STONE), bar(P.F, m - 0.95, m + 0.95, 9.06, 9.16, 0.1, STONE), ...nearOnly(patches(P.F, range(5).map((k) => [m - 0.55 + k * 0.24, m - 0.41 + k * 0.24, 7.5, 7.66] as const), SEAM, 0.02)),
    ...boards, ...K.slope(slope(l), SLATE, LINE, 0.12), ...K.slope(slope(r), SLATE, LINE, 0.12), hull(CREAM, [a - 0.09, b - 0.12, top - 0.6], [a + 0.09, b - 0.12, top - 0.6], [a - 0.05, b - 0.12, top + 0.32], [a + 0.05, b - 0.12, top + 0.32], [a - 0.09, b, top - 0.6], [a + 0.09, b, top - 0.6], [a, b, top + 0.32]),
    ...[l + 0.1, r - 0.1].map((e) => hull(CREAM, [e - 0.12, b, foot - 0.42], [e + 0.12, b, foot - 0.42], [e - 0.12, b, foot], [e + 0.12, b, foot], [e - 0.12, H.wall, foot - 0.42], [e + 0.12, H.wall, foot - 0.42], [e - 0.12, H.wall, foot], [e + 0.12, H.wall, foot])), ...K.pipe(N, a + (i === 0 ? 2.0 : -2.0), 0.2, 6.5, '#4e5358'),
  ];
}
function wall(): RoofPart[] {
  const entry = (a: number): RoofPart[] => { const s = S(a); return [
    ...rowlock(F, s, 1.36, 3.12, 0.3, 0.3, '#8f5c48', { n: 11 }), F.solid([[s - 0.68, f], [s + 0.68, f], [s + 0.68, 3.12], [s + 0.4, 3.32], [s, 3.42], [s - 0.4, 3.32], [s - 0.68, 3.12]], -0.05, 0.05, OCHRE), ...painted(F, [lunette(s, 2.92, 0.56, 6).map(([u, y]): Pt => [u, 2.92 + (y - 2.92) * 0.7])], GLASS, 0.058),
    ...[-1, 1].flatMap((k) => { const c = s + k * 0.29; return [bar(F, c - 0.27, c + 0.27, f + 0.03, 2.8, 0.08, YELLOW), ...patches(F, [[c - 0.17, c + 0.17, 1.75, 2.62]], GLASS, 0.088), ...nearOnly([...patches(F, [[c - 0.18, c + 0.18, 0.68, 1.02], [c - 0.18, c + 0.18, 1.14, 1.56]], '#96773a', 0.088), bar(F, c - 0.012, c + 0.012, 1.75, 2.62, 0.095, YELLOW)])]; }),
    slab(a - 0.85, H.wall - 0.95, a + 0.85, H.wall + 0.05, 0, f, '#99958b'), slab(a - 0.85, H.wall - 1.27, a + 0.85, H.wall - 0.9, 0, 0.3, '#928e84'), slab(a - 0.85, H.wall - 1.59, a + 0.85, H.wall - 1.22, 0, 0.15, '#8b877d'), ...[-0.9, 0.9].flatMap((d) => nearOnly([slab(a + d - 0.02, H.wall - 1.55, a + d + 0.02, H.wall - 1.51, 0, 0.95, IRON), slab(a + d - 0.02, H.wall - 0.95, a + d + 0.02, H.wall - 0.91, 0, 1.4, IRON), hull(IRON, ...[0, 0.04].flatMap((t): P3[] => [[a + d, H.wall - 1.55, 0.92 + t], [a + d + 0.03, H.wall - 1.55, 0.92 + t], [a + d, H.wall - 0.92, 1.37 + t], [a + d + 0.03, H.wall - 0.92, 1.37 + t]]))])),
  ]; };
  return [
    ...[38.9, 40.7, 50.5].flatMap((a) => [...entry(a), ...tall(N, S(a), 0.86, 4.7, 6.45)]), bar(F, 0, L, 0, 0.42, 0.06, '#8a7f70'), bar(F, 0, L, bandAt - 0.12, bandAt + 0.08, 0.06, STONE), bar(F, 0, L, 6.62, 6.78, 0.16, CREAM), ...nearOnly(patches(F, [[S(39.8) - 0.14, S(39.8) + 0.14, 2.2, 2.42]], STONE, 0.02)),
    ...patches(W.F, range(22).map((i) => { const s = 0.4 + ((i * 2.83) % 9.2), y = 0.9 + ((i * 1.37) % 5.2); return [s, s + 0.5, y, y + 0.14] as const; }), '#6f4636', 0.02), K.course([[H.a0, H.wall], [H.a0, H.block.b1]], 0, 0.7, 0.05, '#85796a', 'rough-stone'),
  ];
}
function roofs(): RoofPart[] {
  const R = H.ridge, e = H.wall - 0.4, y = H.eave - 0.05, a0 = H.a0 + 0.3, a1 = H.a1 + 0.25, B = H.block, front: P3[] = [[a0, e, y], [a1, e, y], [a1, R.b, R.y], [a0, R.b, R.y]], line: Pt[] = [[H.wall - 0.05, H.eave - 0.1], [H.wall - 0.05, H.eave + 0.35], [R.b, R.y + 0.4], [B.b0, R.y + 0.4], [B.b0, H.eave - 0.1]];
  return [
    ...K.slope(front, SLATE, LINE, 0.12), hull(BRICK, ...line.flatMap(([b, v]): P3[] => [[H.a0, b, v], [H.a0 + 0.32, b, v]])), hull('#7d7b74', [H.a0 - 0.04, H.wall - 0.05, H.eave + 0.35], [H.a0 + 0.36, H.wall - 0.05, H.eave + 0.35], [H.a0 - 0.04, R.b, R.y + 0.4], [H.a0 + 0.36, R.b, R.y + 0.4], [H.a0 - 0.04, H.wall - 0.05, H.eave + 0.45], [H.a0 + 0.36, H.wall - 0.05, H.eave + 0.45], [H.a0 - 0.04, R.b, R.y + 0.5], [H.a0 + 0.36, R.b, R.y + 0.5]),
    hull(BRICK, ...[H.a1 - 0.25, H.a1].flatMap((a): P3[] => [[a, H.wall, H.eave - 0.1], [a, R.b, R.y - 0.15], [a, B.b0, R.y - 0.15], [a, B.b0, H.eave - 0.1]])), slab(H.a0 + 0.3, R.b - 0.05, H.a1, B.b0, R.y - 0.12, R.y + 0.02, '#6d6b66'), slab(H.a0 + 0.3, R.b, H.a1 - 0.2, B.b0, H.eave, R.y - 0.1, BRICK),
    ...K.stack(H.a0 + 0.35, -88.6, 0.62, 1.1, R.y - 0.5, 10.6, BRICK, SEAM, '#6f4636', 2), ...K.stack(40.0, R.b + 0.2, 0.62, 0.9, R.y - 0.5, 10.3, BRICK, SEAM, '#6f4636', 2), ...K.stack(45.65, R.b + 0.2, 0.62, 0.9, R.y - 0.5, 10.4, BRICK, SEAM, '#6f4636', 2), slab(H.a0, e - 0.06, H.a1 + 0.25, e + 0.04, y - 0.14, y + 0.02, '#6d6f70'),
    ...([[H.a0, B.b0, H.a1, B.b1, B.top], ...H.wings.map(([p, q, b, v]) => [p, B.b1, q, b, v] as const)] as const).flatMap(([p, q, r, s, v]) => [slab(p, q, r, s, v, v + 0.06, '#5a5a5b'), ...([[p, q, p + 0.25, s], [r - 0.25, q, r, s], [p, q, r, q + 0.25], [p, s - 0.25, r, s]] as const).map(([c, d, g, h]) => slab(c, d, g, h, v, v + 0.3, '#a19d93'))]),
  ];
}
function back(): void {
  const S0 = K.front(H.a0, H.a1, H.block.b1);
  for (const a of [35.2, 37.2, 46.1]) for (const y of [1.2, 4.7, 7.8]) K.sash(S0, a - 0.45, a + 0.45, y, y + 1.6, { frame: BLACK });
  for (const [p, q, b, v] of H.wings) { const T = K.front(p, q, b), c = (p + q) / 2; for (const y of v > 9 ? [1.2, 4.6, 7.6] : [1.2, 4.6]) for (const d of [-1.1, 1.1]) K.sash(T, c + d - 0.42, c + d + 0.42, y, y + 1.6, { frame: BLACK }); }
}
function yard(): RoofPart[] {
  const v = -99.55, posts = [33.95, 37.75, 38.75, 40.95, 47.2, 52.0], run = (p: number, q: number): RoofPart[] => K.fence([[p, v, 0], [q, v, 0]], 0.95, IRON, { pitch: 0.16, width: 0.03 });
  return [
    slab(39.0, v - 0.15, 40.75, H.wall - 1.55, 0, 0.13, PAVING), slab(38.1, H.wall - 2.5, 41.5, H.wall - 1.5, 0, 0.12, PAVING), slab(49.8, v - 0.15, 51.2, H.wall - 1.5, 0, 0.13, PAVING), slab(34.4, v - 0.15, 35.8, H.wall - 1.3, 0, 0.13, '#59633f'), slab(44.7, -98.85, 46.3, -97.15, 0, 0.13, '#59633f'),
    ...run(34.3, 37.4), ...run(41.3, 46.8), ...run(47.6, 49.6), ...[...posts.slice(1, 4)].map((a) => slab(a - 0.3, v - 0.2, a + 0.3, v + 0.2, 0, 1.25, CONCRETE)), slab(33.75, v - 0.15, 34.3, v + 0.15, 0, 1.2, CONCRETE), slab(46.85, v - 0.15, 47.6, v + 0.15, 0, 1.2, CONCRETE), slab(51.4, v - 0.15, 52.0, v + 0.15, 0, 1.2, CONCRETE),
    ...bush(K, 36.4, -97.6, 1.0, 1.2, 3), ...bush(K, 46.9, -96.4, 1.0, 1.6, 5), ...bush(K, 42.2, -96.2, 0.6, 0.9, 7),
    ...(() => { const X = K.back(44.4, 46.6, -98.3); return [slab(44.4, -98.3, 46.6, -98.2, 0.9, 2.3, '#2b2d30'), slab(44.45, -98.28, 44.55, -98.2, 0, 0.95, IRON), slab(46.45, -98.28, 46.55, -98.2, 0, 0.95, IRON), ...letters(X.F, 1.1, 1.75, 0.2, 'GLOUCESTER ROW', '#b7b3a4', 0.02, 1.9), ...letters(X.F, 1.1, 1.35, 0.15, 'OFFICES TO LET', '#b7b3a4', 0.02, 1.6)]; })(),
  ];
}
back();
export default {
  osm: NO_9.osm, name: '9 Gloucester Street', style: 'blank', wall: BRICK, roof: '#5a5a5b', trim: CREAM, glass: GLASS, surface: 'brick', mortar: SEAM,
  doors: [38.9, 40.7, 50.5].map((a) => ({ wall: K.ab(a, H.wall), width: 1.2, height: 2.35, shape: 'rect' as const })),
  roofParts: [...wall(), ...H.bays.flatMap(bay), ...roofs(), ...yard(), ...K.joinery()],
} satisfies BuildingProfile;
