import type { RoofPart } from '../../appearance/profile.ts';
import { nearOnly, range, type P3, type Pt } from './baldwin-north-pieces.ts';
import type { House } from './baldwin-north-plan.ts';
import { middleHouse, type MiddleHouse, type MiddleLook } from './henry-west-middle.ts';
import type { Middle } from './henry-west-south-plan.ts';

export const RED = '#8a5c49', RED_SEAM = '#774b3a', BUFF = '#a59276', HEAD = '#8c4f3e';
export const buffHouse = (house: House, h: Middle, look: Omit<MiddleLook, 'brick' | 'mortar' | 'ring' | 'buff' | 'base' | 'baseLine'> & Partial<Pick<MiddleLook, 'base' | 'baseLine'>>): MiddleHouse => middleHouse(house, h, { base: '#8d8171', baseLine: '#7d7263', ...look, brick: RED, mortar: RED_SEAM, ring: HEAD, buff: BUFF });
export function lozenge(h: MiddleHouse, y: number, r: number, cross = false): RoofPart[] {
  const { attic: S, X } = h, s0 = S.s(X(0)), j = Math.sign(S.s(X(1)) - s0), P = (x: number, v: number): Pt => [s0 + j * x, y + v], w = 0.11, fill = (p: readonly Pt[], out = 0.03, c = BUFF): RoofPart => S.F.solid([...p], -0.03, out, c);
  const ring = (q: number): RoofPart[] => [fill([P(0, q), P(q, 0), P(q - w * 1.4, 0), P(0, q - w * 1.4)]), fill([P(0, -q), P(q, 0), P(q - w * 1.4, 0), P(0, -q + w * 1.4)])];
  return cross ? [...ring(r), ...ring(r * 0.52), ...[[0, r - 0.05, 0.09, r + 0.3], [0, -r - 0.3, 0.09, -r + 0.05], [r - 0.05, -0.09, r + 0.28, 0.09], [r * 0.5, r * 0.5, r * 0.5 + 0.2, r * 0.5 + 0.12], [r * 0.5, -r * 0.5 - 0.12, r * 0.5 + 0.2, -r * 0.5]].map(([a, b, c, d]) => fill([P(a!, b!), P(c!, b!), P(c!, d!), P(a!, d!)]))] : [...ring(r), fill([P(0, -0.14), P(0.14, -0.14), P(0.14, 0.14), P(0, 0.14)])];
}
export function oriel(h: MiddleHouse, o: { body: string; frame: string; apron: string; edge: string }): RoofPart[] {
  const { K, T, X, slab, W } = h, d1 = 2.2, b = W + 0.6, y0 = 4.12, y1 = 6.62, F = K.lift(T.frontOf(0, d1, b), 0.03), E = K.lift(T.outside(d1, W, b), 0.03);
  return [
    slab(0, W, d1, b, y0, y1, o.body), slab(0, W, d1 + 0.07, b + 0.07, y0, y0 + 0.08, o.frame), slab(0, W, d1 + 0.05, b + 0.05, y0 + 0.42, y0 + 0.5, o.frame), slab(0, W, d1 + 0.1, b + 0.1, y1 - 0.06, y1 + 0.1, o.body), slab(0, W, d1 + 0.22, b + 0.22, y1 + 0.1, y1 + 0.3, o.edge),
    ...[0.52, 1.52].flatMap((d) => K.arched(F, X(d), y0 + 0.54, 0.74, 1.82, { ring: o.body, sill: o.frame, frame: o.frame })), ...K.arched(E, W + 0.3, y0 + 0.54, 0.4, 1.7, { ring: o.body, sill: o.frame, frame: o.frame }),
    ...nearOnly([K.on(F, X(0.08), X(d1 - 0.1), y0 + 0.13, y0 + 0.37, 0.02, o.apron), ...[0.02, 1.02, 2.12].flatMap((d) => [K.on(F, X(d - 0.05), X(d + 0.05), y0 + 0.5, y1, 0.04, o.frame), K.on(F, X(d - 0.05), X(d + 0.05), y1 - 0.24, y1 + 0.08, 0.13, o.frame)])]),
  ];
}
export const stone = (h: MiddleHouse, d: number, b: number, w: number, y: number, colour = '#8d8370'): RoofPart => h.H(colour, ...([[0, 1], [0.6, 1.05], [1, 0.7]] as const).flatMap(([v, q]) => range(6).map((i): P3 => { const t = i * 1.047 + 0.3; return [d + (w / 2) * q * Math.cos(t), b + 0.26 * q * Math.sin(t), y * v]; })));
