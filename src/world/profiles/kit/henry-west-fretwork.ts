import type { RoofPart } from '../../appearance/profile.ts';
import { carved, dots } from './baldwin-north-gables.ts';
import { disc, nearOnly, painted, range } from './baldwin-north-pieces.ts';
import type { House } from './baldwin-north-plan.ts';
import { middleHouse, type MiddleHouse, type MiddleLook } from './henry-west-middle.ts';
import { MID, type Middle } from './henry-west-south-plan.ts';

export const WHITE = '#c6c4bf', BARE = '#7f5a4a', BARE_SEAM = '#6d4c3e';
export const paintedHouse = (house: House, h: Middle, look: Pick<MiddleLook, 'brick' | 'mortar' | 'ring' | 'base' | 'baseLine' | 'tiles' | 'line' | 'floor' | 'step' | 'worn'>): MiddleHouse =>
  middleHouse(house, h, { kind: 'painted-brick', frame: WHITE, sill: WHITE, trim: WHITE, gutter: '#54433b', shelf: WHITE, shelfTop: '#5c514b', post: WHITE, spindle: WHITE, bare: [BARE, BARE_SEAM], ...look });
export function fretwork(h: MiddleHouse): RoofPart[] {
  const S = h.T.frontOf(-2, 2, h.W + 0.52), c = S.s(h.X(0)), G = { a: 0, ...MID.gable }, edge = [[0, 1.28], [0.2, 1.3], [0.36, 1.42], [0.5, 1.62], [0.6, 1.88], [0.66, 2.14], [0.8, 2.26], [0.96, 2.2]] as const;
  return [
    ...carved(S.F, c, G, 0.22, edge, -0.03, 0.03, WHITE), ...nearOnly(edge.slice(0, 7).flatMap(([x, d]) => (x ? [-1, 1] : [1]).map((j) => S.F.solid(disc(c + j * x, G.y - d, 0.085, 7), -0.03, 0.028, WHITE)))),
    ...dots(S.F, c, G.y, [[0.2, 1.0, 0.07], [0.34, 1.16, 0.045], [0.47, 1.3, 0.05], [0.14, 0.78, 0.045], [0.66, 1.72, 0.05]], '#7f6b67', 0.034), ...nearOnly(painted(S.F, range(2).map((i) => disc(c, G.y - 0.72 - i * 0.26, 0.05, 7)), '#7f6b67', 0.036)), S.F.solid([[c - 0.04, G.y - 0.35], [c + 0.04, G.y - 0.35], [c + 0.04, G.y - 1.3], [c - 0.04, G.y - 1.3]], -0.03, 0.045, WHITE),
  ];
}
