import type { BuildingProfile } from '../appearance/profile.ts';
import { GLASS, nearOnly, painted, disc, shrub } from './kit/baldwin-north-pieces.ts';
import { flank, rear, soil, stepsBack, terrace } from './kit/henry-west-ground.ts';
import { BARE, BARE_SEAM, fretwork, paintedHouse, WHITE } from './kit/henry-west-fretwork.ts';
import { M42, NO_42 } from './kit/henry-west-south-plan.ts';

const YELLOW = '#b7a886', BLUE = '#46567e';
const h = paintedHouse(NO_42, M42, { brick: YELLOW, mortar: '#a49576', ring: '#ab9c7a', base: '#a79973', baseLine: '#988a67', tiles: '#4d4b4c', line: '#403e40', floor: '#46536f', step: '#43557f', worn: '#51658f' }), { K, X } = h, B = M42.blocks, S = h.entry;
rear(h.T, -3.5, M42.end, [[1.3, 7.3, 8.8]]); rear(h.T, B[0]!.b, M42.end, [[0.9, 4.2, 5.7, 0.7], [1.85, 4.2, 5.7, 0.7], [2.8, 4.2, 5.7, 0.7], [3.75, 4.2, 5.7, 0.7], [3.2, 1.1, 2.6, 1.2]]); flank(h.T, M42.end, [[1.4, 4.45, 6.0], [-1.6, 1.2, 2.9]]); flank(h.T, 4.5, [[-6.4, 4.0, 5.5], [-9.2, 1.2, 2.8]], 0.1);

export default {
  osm: NO_42.osm, name: '42 Henry Street', style: 'blank', wall: BARE, roof: '#4d4b4c', trim: WHITE, glass: GLASS, surface: 'brick', mortar: BARE_SEAM,
  doors: [{ wall: h.doorAt(0.85), width: 0.95, height: 2.8, shape: 'rect' }],
  roofParts: [
    ...h.front(), ...h.roof({ deep: 0.3 }), ...fretwork(h), ...h.shelf(), ...h.porch({ posts: [[0, WHITE], [1.72, WHITE]], steps: [0, 2.0], rail: WHITE }), ...h.door(0.35, 1.35, BLUE, { frame: WHITE }), ...nearOnly(painted(S.F, [disc(S.s(X(0.85)), 2.05, 0.24, 10)], '#2f3a49', 0.09)), ...h.banister(0.04, WHITE), ...h.banister(1.9, WHITE),
    ...h.top('#8b8a86', '#b7b5ae'), h.slab(0, -3.6, M42.end, -3.5, 6.6, 9.6, '#b5ab98'), ...stepsBack(h.T, B, -3.5, [{ deck: '#7d7c7a', rim: '#b7b5ae', coat: { colour: '#b4b0a7', mortar: '#a3a097', kind: 'siding' } }]), ...terrace(h.T, 0.12, -10.9, 4.35, -3.8, 6.55, 1.0, '#6d6257'), ...K.door(K.lift(h.T.backOf(0, 5, -3.5), 0.12), X(2.7), X(3.6), 6.55, 8.65, { frame: WHITE, leaf: '#8d9294', panes: [[0.12, 0.08, 0.88, 0.94]] }),
    ...h.light(2.35, 2.8, 8.5, 9.1), ...h.light(2.95, 3.4, 8.5, 9.1), ...K.stack(X(5.0), 0.9, 0.5, 0.65, 9.0, 11.0, '#94624f', '#7f5444', '#7a5546', 1), K.paving(X(0.05), 7.0, X(2.05), 11.85, '#938f88'), soil(h.T, 2.9, 6.9, 5.3, 7.9), ...shrub(K, X(3.5), 7.4, 0.38, 0.42, 421), ...shrub(K, X(4.6), 7.4, 0.4, 0.45, 422), ...K.pipe(S, X(5.3), 0.2, 6.85, '#54433b', 0.3),
    K.slab(X(1.35) - 0.2, h.W + 0.15, X(1.35) + 0.2, h.W + 0.45, 0.54, 0.86, '#39444a'), ...K.joinery(),
  ],
} satisfies BuildingProfile;
