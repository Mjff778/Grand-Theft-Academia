import type { BuildingProfile } from '../appearance/profile.ts';
import { GLASS, shrub } from './kit/baldwin-north-pieces.ts';
import { dustbin, houseNumber } from './kit/baldwin-south-pieces.ts';
import { flank, rear, soil, stepsBack } from './kit/henry-west-ground.ts';
import { BARE, BARE_SEAM, paintedHouse, WHITE } from './kit/henry-west-fretwork.ts';
import { M40, NO_40 } from './kit/henry-west-south-plan.ts';

const SALMON = '#af665c';
const h = paintedHouse(NO_40, M40, { brick: SALMON, mortar: '#9b594f', ring: '#a45f55', base: '#5c6066', baseLine: '#505459', tiles: '#8b827c', line: '#776f69', floor: '#64625f', step: '#6a6864', worn: '#7c7a75' }), { K, X } = h, B = M40.blocks;
rear(h.T, B[0]!.b, M40.end, [[1.3, 4.1, 5.6], [3.6, 4.1, 5.6], [3.6, 1.1, 2.6]]); flank(h.T, M40.end, [[1.4, 4.45, 6.0], [-1.6, 1.2, 2.9]]); flank(h.T, 5.05, [[-6.4, 4.0, 5.5], [-9.2, 1.2, 2.8]], 0.1);

export default {
  osm: NO_40.osm, name: '40 Henry Street', style: 'blank', wall: BARE, roof: '#8b827c', trim: WHITE, glass: GLASS, surface: 'brick', mortar: BARE_SEAM,
  doors: [{ wall: h.doorAt(1.0), width: 0.95, height: 2.8, shape: 'rect' }],
  roofParts: [
    ...h.front({ blind: '#c0b6b2', rail: 0.35 }), ...h.roof({ deep: 0.3 }), ...h.shelf(), ...h.porch({ posts: [[1.72, WHITE]], steps: [0.04, 1.6], rail: WHITE }), ...h.door(0.52, 1.5, '#8a5633', { frame: WHITE, panes: [[0.12, 0.55, 0.42, 0.9], [0.58, 0.55, 0.88, 0.9]] }), ...houseNumber(h.entry.F, h.entry.s(X(1.0)), 2.62, 0.14, '40', '#4b4a48', 0.075), ...h.banister(1.56, WHITE),
    ...stepsBack(h.T, B, -3.5, [{ deck: '#7b4b49', rim: '#a29f97', coat: { colour: '#7d5a50', mortar: '#6c4c43' } }]), ...K.stack(X(5.3), 1.0, 0.5, 0.65, 9.0, 11.4, '#94624f', '#7f5444', '#7a5546', 1),
    K.paving(X(0.05), 7.0, X(1.55), 11.85, '#938f88'), soil(h.T, 1.6, 6.8, 4.7, 8.0, '#76685a'), ...dustbin(K, X(1.95), 7.35, '#2f6b35'), ...dustbin(K, X(2.65), 7.2, '#26364a'), ...shrub(K, X(3.9), 7.4, 0.42, 0.45, 401, ['#77614e', '#86705a', '#655242']), ...K.pipe(h.entry, X(5.5), 0.2, 6.85, '#54433b', 0.3), ...K.joinery(),
  ],
} satisfies BuildingProfile;
