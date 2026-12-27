import type { BuildingProfile, RoofPart } from '../appearance/profile.ts';
import { flat, square } from './kit/baldwin-north-end.ts';
import { endWall, gable, mainRoof } from './kit/baldwin-north-gables.ts';
import { halfHouse } from './kit/baldwin-north-halves.ts';
import { GLASS, nearOnly, range, WHITE } from './kit/baldwin-north-pieces.ts';
import { dustbin, houseNumber } from './kit/baldwin-south-pieces.ts';
import { railing, sideGable, slatted, verge } from './kit/spadina-crescent-pieces.ts';
import { NO_556, T556 as T } from './kit/spadina-crescent-plan.ts';

const BRICK = '#8a4c37', SEAM = '#8a7160', BUFF = '#a8946a', BLACK = '#25282b', TILES = '#46484a', LINE = '#35373a', STONE = '#7f786a', FRAME = '#33312e', RAIL = '#6d5a47', STEP = '#2f3133';
const look = { brick: BRICK, mortar: SEAM, frame: FRAME, sill: STONE, shade: '#4a2a20' }, left = halfHouse(NO_556, T.party, -1, look), right = halfHouse(NO_556, T.party, 1, look), K = right.K, { slab } = K, S = T.roof, G = T.gable;

const half = (h: typeof left, number: string): RoofPart[] => {
  const F = h.frontOf(T.bay.d0, T.bay.d1, T.bay.b), C = h.frontOf(0, T.bay.d0, T.wall), O = h.frontOf(T.bay.d1, T.end, T.wall), X = h.X, d = 3.3;
  const band = (y: number, t: number, colour: string, gaps: readonly (readonly [number, number])[]): RoofPart[] => {
    const cuts = [T.bay.d0 as number, ...gaps.flat(), T.bay.d1]; return [...range(cuts.length / 2).map((i) => h.on(F, X(cuts[i * 2]!), X(cuts[i * 2 + 1]!), y, y + t, 0.035, colour)), h.on(O, X(T.bay.d1), X(T.end), y, y + t, 0.035, colour)];
  };
  h.K.sash(F, X(d - 0.48), X(d + 0.48), 8.95, 10.5, { rail: 0.5, lintel: BUFF });
  const low = [[d - 0.98, d + 0.98]] as const;
  return [
    ...h.headed(F, X(d - 0.84), X(d + 0.84), 0.8, 3.92, { rise: 0.24, fill: BLACK, ring: BUFF, plate: false, rail: 0.7, frame: BLACK, d: 0, lights: 2 }), ...h.headed(F, X(d - 0.82), X(d + 0.82), 5.45, 7.35, { rise: 0.2, fill: FRAME, ring: BUFF, plate: false, rail: 0.42, d: 0, lights: 2 }),
    ...h.headed(C, X(0.12), X(0.95), 4.75, 6.75, { rise: 0.12, fill: FRAME, ring: BUFF, plate: false, rail: 0.35, frame: '#8d8a82', d: 0, sill: false }),
    ...band(1.78, 0.18, BUFF, low), ...band(3.42, 0.17, BUFF, low), ...band(7.3, 0.16, BUFF, [[d - 0.98, d + 0.98]]), h.on(F, X(T.bay.d0), X(T.bay.d1), 5.1, 5.18, 0.05, STONE), h.on(O, X(T.bay.d1), X(T.end), 5.1, 5.18, 0.05, STONE), h.on(F, X(T.bay.d0), X(T.bay.d1), 0, 0.5, 0.05, STONE), h.on(O, X(T.bay.d1), X(T.end), 0, 0.5, 0.05, STONE),
    ...nearOnly([h.on(F, X(d - 0.95), X(d + 0.95), 7.98, 8.06, 0.05, BUFF), h.on(F, X(d - 0.95), X(d + 0.95), 8.34, 8.42, 0.05, BUFF), h.on(F, X(d - 0.9), X(d + 0.9), 8.06, 8.34, 0.02, '#6a3527'), ...range(7).map((i) => h.on(F, X(d - 0.72 + i * 0.24 - 0.07), X(d - 0.72 + i * 0.24 + 0.07), 8.12, 8.28, 0.05, BRICK))]), h.on(F, X(T.bay.d0 + 0.05), X(T.bay.d1 - 0.05), 8.72, 8.86, 0.035, BUFF),
    ...h.door(C, X(0.1), X(1.0), T.floor, 3.65, { frame: BLACK, leaf: '#2b2420', light: 0.72, panes: [[0.22, 0.42, 0.78, 0.92]], knob: h.k > 0 ? 'l' : 'r' }), ...h.pipe(C, X(T.bay.d0 - 0.1), 4.8, 8.0, '#5b4a40', 0.3), ...houseNumber(K.front(X(1.35) - 0.35, X(1.35) + 0.35, T.wall + 0.03).F, 0.35, 2.55, 0.24, number, '#1f1f20', 0.012, 0.17),
    ...gable(K, { a: X(G.d), half: G.half, y: G.y, foot: G.foot }, T.bay.b, 8.12, h.span(T.bay.d0, T.bay.d1), S, TILES, LINE, 0.4), ...verge(K, X(G.d), G.half + 0.04, G.foot, G.y, T.bay.b + 0.44, T.bay.b, BLACK, 0.36, '#3a3d40'),
    ...h.joinery(),
  ];
};
const roofs = (): RoofPart[] => {
  const p = T.party, e = T.end + 0.18, W = T.side, y = T.tail.top, { a0, a1, b } = T.tail;
  return [
    ...mainRoof(K, p - e, p + e, S, TILES, LINE), ...([-1, 1] as const).flatMap((k) => [...endWall(K, p + k * T.end, k, T.back, T.wall, 8.05, S), ...sideGable(K, k, { a: p + k * W.d, b0: W.b0, b1: W.b1, eave: W.eave, ridge: W.ridge, in: p + k * 2.6 }, TILES, LINE, BLACK, BRICK, SEAM), ...K.stack(p + k * 4.95, -7.6, 0.5, 0.95, 10.8, 13.3, BRICK, SEAM, '#766a5b', 2)]),
    K.gutter(p - T.bay.d0, p + T.bay.d0, S.front[0] + 0.02, S.front[1] + 0.02, BLACK), slab(p - T.bay.d0, T.wall, p + T.bay.d0, S.front[0], 7.9, 8.04, BLACK),
    ...flat(right, -5.9, T.flat.b, 3.2, T.back - 0.1, T.flat.top, '#6c6a67', '#4a4643'), ...flat(right, a0 - p, b, a1 - p, T.flat.b, y, '#8d8678', '#5d4a40'), ...railing(K, [[a0 + 0.12, T.flat.b, y + 0.1], [a0 + 0.12, b + 0.12, y + 0.1], [a1 - 0.12, b + 0.12, y + 0.1], [a1 - 0.12, T.flat.b, y + 0.1]], 1.05, WHITE),
  ];
};
const porch = (): RoofPart[] => {
  const h = right, { b, d, top } = T.porch, e = b - 0.2, f = T.floor, q = 2.12, n = 7;
  return [
    h.slab(-q - 0.12, T.wall - 0.05, q + 0.12, b, f - 0.14, f, STEP), h.slab(-q - 0.02, b - 0.14, -1.0, b - 0.06, 0, f - 0.12, '#33302d'), h.slab(1.0, b - 0.14, q + 0.02, b - 0.06, 0, f - 0.12, '#33302d'), h.slab(-d, T.wall - 0.05, d, b + 0.35, top - 0.12, top + 0.1, '#1f2123'), h.slab(-d + 0.2, e - 0.12, d - 0.2, e + 0.12, top - 0.55, top - 0.1, BLACK), ...[-1, 1].map((k) => h.slab(k * (d - 0.2) - 0.1, T.wall, k * (d - 0.2) + 0.1, e, top - 0.55, top - 0.1, BLACK)),
    ...nearOnly(range(15).map((i) => h.slab(-d + 0.3 + i * 0.32, e + 0.1, -d + 0.42 + i * 0.32, b + 0.28, top - 0.26, top - 0.12, BLACK))), ...[-q, -0.98, 0.98, q].flatMap((x) => [...square(h, x, e, f, f + 1.15, 0.13, BLACK), ...square(h, x, e, f + 1.15, top - 0.5, 0.085, BLACK), h.slab(x - 0.17, e - 0.17, x + 0.17, e + 0.17, f + 1.08, f + 1.2, BLACK)]),
    ...([-1, 1] as const).flatMap((k) => railing(K, [[h.X(k * q), e, f], [h.X(k * 0.98), e, f]], 0.95, BLACK)), ...K.flight(T.party - 0.92, T.party + 0.92, b, f, n, 0.28, STEP, '#474a4c'),
    ...([-1, 1] as const).flatMap((k): RoofPart[] => { const x = k * 0.99, w = 0.05, g = b + 0.28 * (n - 1); return [h.H(BLACK, ...[x - w, x + w].flatMap((v): [number, number, number][] => [[v, b, 0], [v, g, 0], [v, g, 0.95], [v, b, f + 0.95]])), h.slab(x - 0.09, g - 0.05, x + 0.09, g + 0.13, 0, 1.15, BLACK)]; }),
    ...railing(K, [[h.X(-1.95), T.wall + 0.1, top + 0.08], [h.X(-1.95), b + 0.1, top + 0.08], [h.X(1.95), b + 0.1, top + 0.08], [h.X(1.95), T.wall + 0.1, top + 0.08]], 1.1, RAIL), ...[-1.95, -0.65, 0.65, 1.95].map((x) => h.slab(x - 0.05, b + 0.05, x + 0.05, b + 0.15, top + 0.05, top + 1.3, RAIL)), h.slab(0.05, T.wall, 0.15, b - 0.1, top + 0.1, top + 1.5, WHITE),
  ];
};
const yard = (): RoofPart[] => {
  const B = K.back(T.tail.a0, T.tail.a1, T.tail.b), D = K.back(-5.8, 3.3, T.flat.b);
  for (const a of [-4.8, -1.6, 1.6]) for (const y of [1.3, 4.6]) K.sash(B, a - 0.5, a + 0.5, y, y + 1.6);
  for (const a of [-4.2, 1.6]) K.sash(D, a - 0.45, a + 0.45, 8.6, 10.2);
  return [
    K.paving(-0.9, 5.0, 1.1, 6.9, '#7f7a72'), K.bed(-4.0, 6.45), K.bed(4.0, 6.45), slab(-0.75, 3.4, 0.95, 5.0, 0, 0.05, '#7f7a72'), ...slatted(K, [-5.6, 7.4], [-1.0, 7.4], 0.95, 5, '#2b2e31'), ...slatted(K, [1.2, 7.4], [5.7, 7.4], 0.95, 5, '#2b2e31'), ...K.door(D, -1.5, -0.6, T.tail.top + 0.1, T.tail.top + 2.2, { frame: WHITE, leaf: '#7b7a73', panes: [[0.15, 0.1, 0.85, 0.92]] }),
    ...[-4.6, -3.95, -3.3, -2.65, -2.0].flatMap((a) => dustbin(K, a, a < -2.6 ? 0.65 : 2.35, '#2c2f33')), ...[1.95, 2.6, 3.25].flatMap((a) => dustbin(K, a, a > 2.7 ? 0.65 : 2.35, '#26364a')), ...dustbin(K, 4.7, 0.6, '#26364a'),
  ];
};

export default {
  osm: NO_556.osm, name: '556-558 Spadina Crescent',
  style: 'blank', wall: BRICK, roof: TILES, trim: BUFF, glass: GLASS, surface: 'brick', mortar: SEAM,
  doors: [-0.55, 0.55].map((d) => ({ wall: K.ab(T.party + d, T.wall), width: 0.8, height: 3.4, shape: 'rect' as const })),
  roofParts: [...half(left, '556'), ...half(right, '558'), ...roofs(), ...porch(), ...yard()],
} satisfies BuildingProfile;
