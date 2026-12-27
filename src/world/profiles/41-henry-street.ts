import type { BuildingProfile } from '../appearance/profile.ts';
import { GLASS, nearOnly, shrub } from './kit/baldwin-north-pieces.ts';
import { houseNumber } from './kit/baldwin-south-pieces.ts';
import { M41, NO_41 } from './kit/henry-east-plan.ts';
import { boards, shutters } from './kit/henry-east-boards.ts';
import { flank, rear, soil, stepsBack } from './kit/henry-west-ground.ts';
import { middleHouse } from './kit/henry-west-middle.ts';

const CREAM = '#b2a48e', SEAM = '#a2947e', WHITE = '#c6c4be', SIDING = { colour: '#8f9596', kind: 'siding' as const, mortar: '#7f8586' };
const h = middleHouse(NO_41, M41, {
  brick: CREAM, mortar: SEAM, kind: 'painted-brick', base: '#9b9182', baseLine: '#8a8072', frame: WHITE, sill: WHITE, ring: '#a89a84', trim: '#bdbfb9', tiles: '#6b6e72', line: '#585b5f', gutter: '#9aa39c', shelf: '#b9bbb5', shelfTop: '#4e4d4b',
  post: WHITE, spindle: '#cfcdc8', floor: '#7b7f7a', step: '#8b887f', worn: '#a09d94',
}), { K, X } = h, B = M41.blocks;
rear(h.T, B[0]!.b, M41.end, [[1.3, 7.2, 8.7, 1.1], [3.2, 7.2, 8.7, 1.1], [1.3, 4.1, 5.8, 1.1], [3.2, 4.1, 5.8, 1.1]]); rear(h.T, B[1]!.b, M41.end, [[1.8, 1.0, 2.3, 1.2]]); flank(h.T, M41.end, [[1.5, 4.55, 6.1], [-1.6, 1.2, 2.9]]); flank(h.T, 4.5, [[-6.5, 4.2, 5.7], [-9.6, 7.2, 8.6], [-9.6, 1.2, 2.8]], 0.1);

export default {
  osm: NO_41.osm, name: '41 Henry Street', style: 'blank', wall: CREAM, roof: '#6b6e72', trim: WHITE, glass: GLASS, surface: 'painted-brick', mortar: SEAM,
  doors: [{ wall: h.doorAt(0.95), width: 1.0, height: 2.8, shape: 'rect' }],
  roofParts: [
    ...h.front({ rail: 0.55 }), ...h.roof({ deep: 0.34 }), ...boards(h, { board: WHITE, cut: '#8a8982', post: WHITE }), ...h.shelf(), ...h.porch({ posts: [[0, WHITE], [1.72, WHITE]], steps: [0.06, 1.7], holes: '#77756f' }), ...[0, 1.72].flatMap((d) => [h.slab(d - 0.12, h.F - 0.1, d + 0.12, h.F + 0.14, 2.72, 2.8, '#5a5650'), h.slab(d - 0.1, h.F - 0.08, d + 0.1, h.F + 0.12, 1.4, 1.46, '#8f8d86')]),
    ...h.door(0.42, 1.5, '#5e3a2a', { frame: '#6a4432', panes: [[0.36, 0.66, 0.64, 0.86]] }), ...nearOnly([[0.12, 0.08, 0.88, 0.22], [0.12, 0.28, 0.88, 0.42]].map(([u0, v0, u1, v1]) => K.on(h.entry, X(0.5 + u0! * 0.92), X(0.5 + u1! * 0.92), 0.6 + v0! * 2, 0.6 + v1! * 2, 0.095, '#4e2f22'))),
    ...([0.95, 3.66] as const).flatMap((d) => shutters(h.entry, X(d - 0.47), X(d + 0.47), 4.5, 6.22, 0.3, '#7d7a6f', '#676459')), ...shutters(h.mid, X(3.1), X(4.12), 1.15, 2.86, 0.27, '#4c6f70', '#3c5b5c'),
    ...houseNumber(h.entry.F, h.entry.s(X(1.68)), 1.75, 0.13, '41', '#3a3a38', 0.08), ...h.top('#5f6468', '#a9aba7'), ...stepsBack(h.T, B, -3.5, [{ deck: '#5f6468', rim: '#a9aba7', coat: SIDING }, { deck: '#7d7468', rim: '#8f867a', coat: SIDING }]),
    ...K.stack(X(5.25), 1.0, 0.5, 0.6, 9.0, 11.2, '#7c5648', '#6a483b', '#6b4a3d', 1), ...K.pipe(h.entry, X(5.6), 0.2, 6.85, '#a3aaa2', 0.3), K.paving(X(0.05), 6.4, X(1.65), 11.85, '#8d8a82'), soil(h.T, 1.95, 5.6, 5.35, 7.35),
    ...shrub(K, X(2.35), 6.5, 0.5, 1.25, 411), ...shrub(K, X(3.15), 6.7, 0.42, 0.95, 412), ...shrub(K, X(4.7), 6.3, 0.6, 1.5, 413), ...K.joinery(),
  ],
} satisfies BuildingProfile;
