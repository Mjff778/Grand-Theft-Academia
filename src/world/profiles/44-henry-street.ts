import type { BuildingProfile } from '../appearance/profile.ts';
import { GLASS, nearOnly, range, shrub } from './kit/baldwin-north-pieces.ts';
import { balusters } from './kit/cecil-south-row.ts';
import { buffHouse, lozenge, RED, RED_SEAM } from './kit/henry-west-buff.ts';
import { flank, rear, soil, stepsBack } from './kit/henry-west-ground.ts';
import { M44, NO_44 } from './kit/henry-west-south-plan.ts';

const POST = '#b3aa9e', CAP = '#64775f', MAROON = '#7d5058', WOOD = '#6f4d33';
const h = buffHouse(NO_44, M44, { frame: '#bab8b1', sill: '#b3b0a8', trim: '#aba89f', tiles: '#615e5b', line: '#514e4c', gutter: '#55483f', shelf: '#4f4742', shelfTop: '#5a5553', post: POST, spindle: '#beb6ab', floor: '#5d675c', step: MAROON, worn: '#8b5d65' }), { K, X } = h, B = M44.blocks, b = h.F + 0.02;
rear(h.T, -3.5, M44.end, [[1.3, 7.3, 8.8], [3.4, 7.3, 8.8]]); rear(h.T, B[0]!.b, M44.end, [[1.2, 4.0, 5.5], [3.3, 4.0, 5.5], [3.3, 1.1, 2.7]]); flank(h.T, M44.end, [[1.4, 4.45, 6.0], [-1.6, 1.2, 2.9]]); flank(h.T, 4.55, [[-7.0, 4.0, 5.5], [-9.6, 1.2, 2.8]]);

export default {
  osm: NO_44.osm, name: '44 Henry Street', style: 'blank', wall: RED, roof: '#615e5b', trim: '#aba89f', glass: GLASS, surface: 'brick', mortar: RED_SEAM,
  doors: [{ wall: h.doorAt(1.02), width: 1.05, height: 2.8, shape: 'rect' }],
  roofParts: [
    ...h.front({ rail: 0 }), ...h.roof(), ...lozenge(h, 8.0, 0.62), ...h.shelf(), ...h.porch({ posts: [[1.72, POST]], steps: [0, 1.95] }), h.slab(1.61, b - 0.11, 1.83, b + 0.11, 2.78, 2.9, CAP),
    ...h.door(0.45, 1.6, WOOD, { frame: '#5b412d', panes: [[0.14, 0.42, 0.34, 0.9], [0.66, 0.42, 0.86, 0.9]] }), ...nearOnly([K.on(h.entry, X(1.0), X(1.05), 0.58, 2.5, 0.1, '#4c3523', 0.05)]), ...balusters(K, ...h.span(1.8, 2.8), b, 0.6, 1.36, '#bcb1a5', '#56685a'),
    ...nearOnly(range(6).map((i) => K.on(h.T.frontOf(1.95, 2.8, h.F + 0.16), X(2.0 + i * 0.15), X(2.06 + i * 0.15), 0.05, 0.46, 0.015, '#4b5f55'))), ...h.top('#77787a', '#8f8d88'), ...stepsBack(h.T, B, -3.5, [{ deck: '#7b7d80', rim: '#9a9893' }]),
    ...K.stack(X(5.25), 1.0, 0.55, 0.75, 9.0, 11.2, '#8f5e4d', '#7b4f40', '#6f5342', 1), K.paving(X(0.05), 7.0, X(1.85), 11.85, '#928d85'), soil(h.T, 3.3, 6.9, 4.7, 7.9), ...shrub(K, X(4.0), 7.4, 0.4, 0.5, 441, ['#6c6a52', '#7a775c', '#5a5945']), ...K.pipe(h.entry, X(5.45), 0.2, 6.85, '#55483f', 0.3), ...K.joinery(),
  ],
} satisfies BuildingProfile;
