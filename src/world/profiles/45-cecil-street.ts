import type { BuildingProfile, RoofPart } from '../appearance/profile.ts';
import { GLASS, nearOnly, painted, range, shrub, type Pt } from './kit/baldwin-north-pieces.ts';
import { wireFence } from './kit/baldwin-south-pieces.ts';
import { BEDS, V45 as V } from './kit/cecil-east-plan.ts';
import { villaKit } from './kit/cecil-villas.ts';
import { doubleDoor, gabledPorch } from './kit/ross-gables.ts';

const GREY = '#8c8b86', SEAM = '#7f7d77', WHITE = '#cfcec8', CREAM = '#bdb39a', SLATE = { tiles: '#595e63', line: '#4a4f53' };
const T = villaKit(V, { brick: GREY, mortar: SEAM, surface: 'painted-brick', frame: WHITE, wood: WHITE, eaves: '#c0bfb9', stone: '#94928b', band: '#85837c', roof: SLATE, recess: '#85837d', lining: '#a9abad', base: ['#a59d8b', '#938b7a', 0.72] }), { K, X } = T;

const porch = (): RoofPart[] => {
  const b = 0.0, f = 0.55, a = X(1.4), S = T.face, F = K.lift(K.front(163.8, 167.2, b), -0.05), s = F.s(a);
  const laths: Pt[][] = range(5).flatMap((i) => { const u = s - 0.72 + i * 0.36; return [[[u - 0.15, 3.5], [u - 0.1, 3.5], [u + 0.15, 3.78], [u + 0.1, 3.78]], [[u + 0.1, 3.5], [u + 0.15, 3.5], [u - 0.1, 3.78], [u - 0.15, 3.78]]]; });
  return [
    ...gabledPorch(K, { a, half: 1.35, foot: 3.42, y: 4.75, b, cols: [a - 1.12, a + 1.12] }, V.wall, f + 0.85, WHITE, SLATE, { lattice: '#86847e', r: 0.06 }), ...nearOnly(painted(F.F, laths, WHITE, 0.07)), ...[a - 1.12, a + 1.12].map((c) => K.slab(c - 0.08, b - 0.16, c + 0.08, b, 0, f + 0.87, WHITE)),
    T.block(0.15, V.wall - 0.05, 2.65, b, 0, f, '#7d6c5b'), ...K.flight(a - 1.0, a + 1.0, b, f, 3, 0.28, '#8a7663', '#96826e'), ...[a - 1.12, a + 1.12].map((c) => K.slab(c - 0.04, V.wall, c + 0.04, b - 0.1, f, f + 0.85, WHITE)),
    ...doubleDoor(K, S, a - 0.75, a + 0.75, f, 3.1, 0.35, WHITE, '#6d6354'),
  ];
};
const back = (): RoofPart[] => {
  const w = [X(9.05), X(0)] as const, B = K.lift(K.back(w[0], w[1], -19.6), 0.09); for (const [a, y0, y1, h] of [[159.6, 4.5, 5.9, 0.42], [162.0, 4.0, 5.0, 0.35], [165.6, 4.5, 5.9, 0.42], [160.2, 1.2, 2.8, 0.5]] as const) K.sash(B, a - h, a + h, y0, y1, { sill: false });
  return [K.course([[w[1], -19.6], [w[0], -19.6]], 0, 6.75, 0.075, CREAM, 'stucco'), ...K.slope([[163.9, -22.05, 2.35], [166.5, -22.05, 2.35], [166.5, -19.55, 3.0], [163.9, -19.55, 3.0]], SLATE.tiles, SLATE.line, 0.12), ...K.pipe(K.west(X(9.05), -19.6, -9.6), -9.9, 0.3, 6.6, WHITE), ...K.pipe(T.face, X(0.15), 0.3, 8.1, WHITE)];
};
const yard = (): RoofPart[] => [...wireFence(K, [[157.4, 4.9], [161.0, 4.9], [164.6, 4.9]], 1.05), K.slab(164.7, 0.85, 166.3, 1.9, 0, 0.08, '#8f8b82'), ...K.stack(160.6, -6.4, 0.62, 0.9, 9.4, 12.4, '#7d5a49', '#6d4e40', '#6a665f', 2)];

export default {
  osm: V.osm, name: '45 Cecil Street', style: 'blank', wall: GREY, roof: SLATE.tiles, trim: WHITE, glass: GLASS, surface: 'painted-brick', mortar: SEAM,
  doors: [{ wall: K.ab(X(1.4), V.wall), width: 1.4, height: 3.0, shape: 'rect' }],
  roofParts: [...BEDS[45].flatMap((a, i) => [K.bed(a, 2.9, '#3f5230'), ...nearOnly(shrub(K, a, 2.9, 0.5, 0.5, 300 + 45 + i))]), ...T.body({ dormers: WHITE, panes: false }), ...porch(), ...back(), ...yard(), ...K.joinery()],
} satisfies BuildingProfile;
