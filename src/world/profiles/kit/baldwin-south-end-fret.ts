import type { RoofPart } from '../../appearance/profile.ts';
import type { Half } from './baldwin-north-halves.ts';
import { bar, disc, nearOnly, painted, range, type Pt } from './baldwin-north-pieces.ts';
import { PAIR_81 as T } from './baldwin-south-end-plan.ts';
import { porchPost } from './baldwin-south-pieces.ts';

const up = (d: number): number => T.gable.y - 0.2 - ((T.gable.y - T.gable.foot) / T.gable.half) * d;
export const APEX: readonly Pt[] = [[0, 8.52], [0.24, 8.44], [0.48, 8.3], [0.72, 8.2], [0.86, up(0.86) - 0.03], [1.42, up(1.42) - 0.03]];
export const carvedApex = (h: Half): RoofPart[] => {
  const S = h.frontOf(0, 2, T.roof.front[0] + 0.13), s = (d: number): number => S.s(h.X(d));
  return nearOnly([
    ...range(4).map((i) => S.F.solid(disc(s(0.1 + i * 0.2), 8.5 - i * 0.08, 0.09, 6), -0.03, 0.03, '#c3c3bd')), ...painted(S.F, [disc(s(0.05), 9.0, 0.045, 6), disc(s(0.13), 8.88, 0.05, 6), disc(s(0.07), 8.74, 0.04, 6), disc(s(0.3), 8.6, 0.05, 6), disc(s(0.45), 8.48, 0.04, 6)], '#4c3a38', 0.02),
    ...painted(S.F, range(5).map((i) => { const d = 0.95 + i * 0.2; return disc(s(d), up(d) + 0.06, 0.03, 6); }), '#77756f', 0.09),
  ]);
};
export const fretPorch = (h: Half, colour: string): RoofPart[] => {
  const { K, X, slab } = h, P = T.porch, e = P.side, S = h.frontOf(0, e, P.post), a = Math.min(S.s(X(0.08)), S.s(X(e - 0.08))), z = Math.max(S.s(X(0.08)), S.s(X(e - 0.08))), n = 9, w = (z - a) / n, f = P.floor;
  return [
    ...porchPost(K, X(e), P.post, f, 1.65, 3.44, colour, 0.075), ...(h.k > 0 ? porchPost(K, X(0.03), P.post, f, 1.65, 3.44, colour, 0.075) : []), bar(S.F, a, z, 3.12, 3.46, 0.03, colour, -0.03),
    ...nearOnly([...range(n).map((i) => S.F.solid(disc(a + (i + 0.5) * w, 3.12 - 0.05 * Math.abs(i - 4) / 2, w * 0.52, 6), -0.03, 0.03, colour)), ...painted(S.F, range(n).map((i) => disc(a + (i + 0.5) * w, 3.3, 0.04 + (i % 2) * 0.02, 6)), '#6d5a55', 0.036), ...([[a, 1], [z, -1]] as const).map(([s, j]) => S.F.solid([[s, 3.12], [s + j * 0.3, 3.12], [s + j * 0.12, 2.95], [s + j * 0.05, 2.7], [s, 2.65]], -0.03, 0.03, colour))]),
    slab(0, T.wall - 0.05, e + 0.12, P.b, 0, f - 0.05, '#7b776d'), slab(0, T.wall - 0.05, e + 0.15, P.b + 0.03, f - 0.05, f, '#948f84'), ...h.flight(...h.span(0, e - 0.25), P.b + 0.03, f, 4, 0.29, '#8f897c'),
  ];
};
