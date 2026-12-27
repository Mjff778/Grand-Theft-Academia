import type { BuildingProfile } from '../appearance/profile.ts';
import { disc, GLASS, IRON, nearOnly, painted, range, shrub, type Pt } from './kit/baldwin-north-pieces.ts';
import { balusters } from './kit/cecil-south-row.ts';
import { M39, NO_39 } from './kit/henry-east-plan.ts';
import { shutters } from './kit/henry-east-boards.ts';
import { flank, rear, soil, stepsBack } from './kit/henry-west-ground.ts';
import { middleHouse } from './kit/henry-west-middle.ts';

const PALE = '#bbb1a2', SEAM = '#aba192', WHITE = '#cac8c3', OLIVE = '#625f55', SIDING = { colour: '#969b9b', kind: 'siding' as const, mortar: '#868b8b' };
const h = middleHouse(NO_39, M39, {
  brick: PALE, mortar: SEAM, kind: 'painted-brick', base: '#77756f', baseLine: '#696761', frame: WHITE, sill: WHITE, ring: '#b1a797', trim: '#c0c1bd', tiles: '#5f6062', line: '#4e4f51', gutter: '#b7b8b4', shelf: '#c0c0bb', shelfTop: '#77787a',
  post: WHITE, spindle: '#d0cec9', floor: '#8b8982', step: '#99958b', worn: '#aba79d',
}), { K, X } = h, B = M39.blocks, b = h.F + 0.02;
rear(h.T, B[0]!.b, M39.end, [[1.4, 7.2, 8.7, 1.1], [3.5, 7.2, 8.7, 1.1], [1.4, 4.1, 5.8, 1.1], [3.5, 4.1, 5.8, 1.1]]); rear(h.T, B[1]!.b, M39.end, [[1.6, 1.0, 2.4, 1.2]]); flank(h.T, M39.end, [[1.5, 4.55, 6.1], [-1.6, 1.2, 2.9]]); flank(h.T, 5.0, [[-6.5, 4.2, 5.7], [-9.4, 7.2, 8.6], [-9.4, 1.2, 2.8]], 0.1);
const oval = (r: number): Pt[] => range(12).map((i) => { const [s, y] = disc(h.entry.s(X(0.97)), 0, 0.24 * r, 12)[i]!; return [s, 1.72 + y * 2.3] as const; });

export default {
  osm: NO_39.osm, name: '39 Henry Street', style: 'blank', wall: PALE, roof: '#5f6062', trim: WHITE, glass: GLASS, surface: 'painted-brick', mortar: SEAM,
  doors: [{ wall: h.doorAt(0.97), width: 1.0, height: 2.8, shape: 'rect' }],
  roofParts: [
    ...h.front({ rail: 0.55 }), ...h.roof({ deep: 0.34 }), ...h.shelf(), ...h.porch({ posts: [[1.72, WHITE]], steps: [0.06, 1.7], holes: '#77756f' }), h.slab(1.6, h.F - 0.1, 1.84, h.F + 0.14, 2.72, 2.8, '#5a5650'), ...balusters(K, ...h.span(1.8, 2.8), b, 0.6, 1.4, WHITE, WHITE),
    ...h.door(0.45, 1.5, '#26282a', { frame: WHITE }), ...nearOnly([...painted(h.entry.F, [oval(1.12)], '#8b7a55', 0.09), ...painted(h.entry.F, [oval(1)], '#4a4d4f', 0.096), ...painted(h.entry.F, [oval(0.55)], '#84785c', 0.102), ...painted(h.entry.F, [oval(0.4)], '#4a4d4f', 0.108)]),
    ...([0.95, 3.66] as const).flatMap((d) => shutters(h.entry, X(d - 0.47), X(d + 0.47), 4.5, 6.22, 0.3, OLIVE, '#4f4c43')), ...shutters(h.mid, X(3.1), X(4.12), 1.15, 2.86, 0.27, OLIVE, '#4f4c43'),
    ...h.top('#5f6468', '#a9aba7'), ...stepsBack(h.T, B, -3.5, [{ deck: '#5f6468', rim: '#a9aba7', coat: SIDING }, { deck: '#767c80', rim: '#8f9596', coat: SIDING }]), ...K.pipe(h.entry, X(5.6), 0.2, 6.85, '#c0c1bd', 0.3),
    K.paving(X(0.05), 6.4, X(1.65), 11.85, '#8e6f5f'), soil(h.T, 1.95, 5.6, 5.35, 7.35), ...shrub(K, X(2.3), 6.3, 0.42, 1.0, 391), ...range(4).flatMap((i) => shrub(K, X(3.1 + i * 0.62), i % 2 ? 6.55 : 6.9, 0.29, 0.46, 392 + i)),
    ...h.banister(1.66, IRON, { pitch: 0.13, width: 0.022, from: b }), ...K.joinery(),
  ],
} satisfies BuildingProfile;
