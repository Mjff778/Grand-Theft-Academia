import type { BuildingProfile, RoofPart } from '../appearance/profile.ts';
import { nearOnly, range, shrub, type P3 } from './kit/baldwin-north-pieces.ts';
import { BOARD_WHITE as WHITE, framed, HEDGE } from './kit/beverley-cecil-baldwin-pieces.ts';
import { LONG, LONG_183 as L, NO_181 } from './kit/beverley-cecil-baldwin-plan.ts';
import { longHalf, SECOND } from './kit/beverley-long-porches.ts';

const h = longHalf(NO_181, L, 1, { ...SECOND, number: '181', door: '#8a2c2b' }), { K, X } = h, { hull } = K, a = X(L.end), E = K.lift(K.east(a, L.back, L.wall), 0.12), STONE = '#a09883';
const side = (): RoofPart[] => {
  const list = [[-6.4, 0.85, 5.35, 6.1, 2], [-9.0, 0.42, 7.9, 9.2, 1], [-11.6, 0.42, 7.9, 9.2, 1], [-9.0, 0.45, 4.7, 6.2, 1], [-10.6, 0.8, 3.0, 3.8, 2], [-12.7, 0.45, 4.6, 6.1, 1], [-8.4, 0.45, 1.6, 3.0, 1], [-15.4, 0.4, 4.6, 5.9, 1], [-18.6, 0.4, 4.6, 5.9, 1], [-20.1, 0.4, 4.6, 5.9, 1], [-15.0, 0.95, 1.5, 3.0, 3], [-17.1, 0.25, 1.9, 2.8, 1], [-18.7, 0.42, 1.5, 2.9, 1], [-20.2, 0.42, 1.5, 2.9, 1], [-15.0, 0.5, 0.15, 0.6, 1], [-18.7, 0.45, 0.15, 0.6, 1], [-7.6, 0.5, 0.15, 0.6, 1]] as const;
  return list.flatMap(([b, w, y0, y1, n]) => { K.sash(E, b - w, b + w, y0, y1, { frame: '#bdbcb4', ...(n > 1 ? { lights: n } : {}), rail: y1 - y0 < 1 ? 0 : 0.45, sill: y0 < 1 ? false : STONE }); return [K.on(E, b - w - 0.12, b + w + 0.12, y1 + 0.03, y1 + 0.27, 0.02, STONE, -0.14)]; });
};
const eaves = (): RoofPart[] => {
  const b0 = L.back - 0.25, b1 = LONG.fall.b - 0.1, out = a + 0.45, at = a - 0.35, y = 8.15, T = '#4a4d52', G = '#3a3d41', c = -17.9;
  return [
    ...K.slope([[out, b0, y], [out, b1, y], [a - 1.5, b1, 10.0], [a - 1.5, b0, 10.0]], T, G, 0.12), K.slab(a, b0, out, b1, y - 0.24, y - 0.1, WHITE), K.gutter(a, out, b0, y, WHITE, -1), ...[b0 + 0.27, LONG.fall.b].map((b) => hull('#6f4c3e', [a - 0.02, b, 7.9], [a - 0.02, b - 0.02 + 0.2, 7.9], [a - 1.5, b, 7.9], [a - 1.5, b + 0.18, 7.9], [a - 0.02, b, 8.45], [a - 0.02, b + 0.18, 8.45], [a - 1.5, b, 9.85], [a - 1.5, b + 0.18, 9.85])), hull(T, [a - 0.2, b1 - 0.02, y], [a - 0.2, b1 - 0.2, y], [a - 1.5, b1 - 0.02, y], [a - 1.5, b1 - 0.2, y], [a - 1.5, b1 - 0.02, 9.9], [a - 1.5, b1 - 0.2, 9.9]),
    K.slab(at - 1.4, c - 0.62, at, c + 0.62, 8.4, 9.75, '#657580'), framed(K, K.east(at, c - 0.62, c + 0.62), c - 0.4, c + 0.4, 8.7, 9.6, WHITE, 1, 0.5), ...[-1, 1].map((j) => hull(T, ...[at + 0.25, at - 1.5].flatMap((v): P3[] => [[v, c + j * 0.85, 9.68], [v, c, 10.3], [v, c + j * 0.85, 9.76], [v, c, 10.4]]))), hull('#657580', ...[at - 0.02, at - 1.4].flatMap((v): P3[] => [[v, c - 0.62, 9.72], [v, c + 0.62, 9.72], [v, c, 10.28]])),
  ];
};
const yard = (): RoofPart[] => [
  ...[[-10.6, 1.0], [-10.6, 2.7], [-7.9, 1.0], [-7.9, 2.7]].map(([b, d]) => K.slab(a + d! - 0.05, b! - 0.05, a + d! + 0.05, b! + 0.05, 0, 2.2, '#2b2c2e')), hull('#35373a', ...[[-10.95, 0.65], [-10.95, 3.0], [-7.55, 0.65], [-7.55, 3.0]].map(([b, d]): P3 => [a + d!, b!, 2.2]), [a + 1.6, -9.6, 2.75], [a + 1.6, -8.9, 2.75], [a + 2.1, -9.6, 2.75], [a + 2.1, -8.9, 2.75]), hull('#2f3134', ...[[-9.75, 1.45], [-9.75, 2.25], [-8.75, 1.45], [-8.75, 2.25]].flatMap(([b, d]): P3[] => [[a + d!, b!, 2.76], [a + d!, b!, 2.86]]), [a + 1.85, -9.25, 3.05]),
  ...nearOnly(range(5).flatMap((i) => shrub(K, a + 2.35, -4.6 - i * 0.62, 0.42, 0.95, 2395 + i, HEDGE))),
];
export default h.profile('181 Beverley Street', [K.paving(278.6, -2.6, 280.5, -0.55, '#8b7f72'), ...h.back({ whole: true }), ...side(), ...eaves(), ...yard()], ['#8b7f72']) satisfies BuildingProfile;
