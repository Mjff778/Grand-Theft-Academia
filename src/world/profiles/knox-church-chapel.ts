import type { BuildingProfile, RoofPart } from '../appearance/profile.ts';
import { GLASS, houseKit, nearOnly, range, type P3 } from './kit/baldwin-north-pieces.ts';
import { spruce } from './kit/baldwin-north-garden.ts';
import { CHAPEL as C, NO_CHAPEL } from './kit/spadina-knox-plan.ts';

const BRICK = '#4f3f37', SEAM = '#675950', WHITE = '#c3c3bd', EDGE = '#3b3835';
const K = houseKit(NO_CHAPEL, { brick: BRICK, mortar: SEAM, frame: '#3a3734', sill: false, shade: '#2f2622' }), { hull, on } = K;
const roof = (): RoofPart[] => {
  const a = (C.a0 + C.a1) / 2, b = (C.b0 + C.b1) / 2, u = (C.a1 - C.a0) / 2 + 0.75, v = (C.b1 - C.b0) / 2 + 0.75, n = 12;
  const ring = (k: number, y: number, square: number): P3[] => range(n).map((i) => { const t = ((i + 0.5) * 2 * Math.PI) / n, c = Math.cos(t), s = Math.sin(t), q = 1 + square * (1 / Math.max(Math.abs(c), Math.abs(s)) - 1); return [a + u * k * c * q, b + v * k * s * q, y]; });
  const steps: [number, number, number][] = [[1, C.top + 0.12, 0.8], [0.72, 3.75, 0.55], [0.42, 4.75, 0.3], [0.16, 6.0, 0], [0.03, 6.9, 0]];
  return [
    hull(EDGE, ...ring(1, C.top - 0.06, 0.8), ...ring(1, C.top + 0.13, 0.8)), ...steps.slice(1).map(([k, y, q], i) => hull(WHITE, ...ring(steps[i]![0], steps[i]![1], steps[i]![2]), ...ring(k, y, q))),
    ...nearOnly(range(n).flatMap((i) => steps.slice(1).map(([k, y, q], j) => { const p = ring(steps[j]![0], steps[j]![1], steps[j]![2])[i]!, r = ring(k, y, q)[i]!; return hull('#a3a49e', ...[p, r].flatMap(([x, z, w]): P3[] => [[x - 0.02, z, w + 0.02], [x + 0.02, z, w + 0.02], [x, z - 0.02, w], [x, z + 0.02, w]])); }))),
  ];
};
const F = K.front(C.a0, C.a1, C.b1), N = K.east(C.a1, C.b0, C.b1);

export default {
  osm: NO_CHAPEL.osm, name: 'Knox Church Chapel',
  style: 'blank', wall: BRICK, roof: WHITE, trim: EDGE, glass: GLASS, surface: 'brick', mortar: SEAM,
  doors: [{ wall: K.ab(C.a1, -4.6), width: 1.0, height: 2.4, shape: 'rect' }],
  roofParts: [
    ...roof(), ...K.door(N, -5.1, -4.1, 0.08, 2.4, { frame: '#3a3734', leaf: '#5a4a3d' }), ...[-19.6, -12.6].flatMap((a) => [on(F, a - 0.22, a + 0.22, 0.6, 2.7, 0.05, EDGE), on(F, a - 0.15, a + 0.15, 0.68, 2.62, 0.07, GLASS)]), on(N, -2.4, -1.96, 0.6, 2.7, 0.05, EDGE), on(N, -2.33, -2.03, 0.68, 2.62, 0.07, GLASS),
    ...C.spruces.flatMap(([a, b, h], i) => [K.slab(a - 0.58, b - 0.58, a + 0.58, b + 0.58, 0, 0.115, '#54492f'), ...spruce(K, a, b, 1.9, 0.5, h, 6321 + i)]),
    ...K.joinery(),
  ],
} satisfies BuildingProfile;
