import type { BuildingProfile } from '../appearance/profile.ts';
import { GLASS, nearOnly, shrub } from './kit/baldwin-north-pieces.ts';
import { balusters } from './kit/cecil-south-row.ts';
import { buffHouse, lozenge, RED, RED_SEAM } from './kit/henry-west-buff.ts';
import { flank, rear, soil, stepsBack } from './kit/henry-west-ground.ts';
import { M46, NO_46 } from './kit/henry-west-south-plan.ts';

const POST = '#b3aa9e', CAP = '#64775f', MAROON = '#7d5058';
const h = buffHouse(NO_46, M46, { frame: '#bab8b1', sill: '#b3b0a8', trim: '#aba89f', tiles: '#545559', line: '#454649', gutter: '#55483f', shelf: '#4f4742', shelfTop: '#5a5553', post: POST, spindle: '#beb6ab', floor: '#775059', step: MAROON, worn: '#8b5d65' }), { K, X } = h, B = M46.blocks, b = h.F + 0.02;
rear(h.T, -3.5, M46.end, [[1.3, 7.3, 8.8], [3.4, 7.3, 8.8]]); rear(h.T, B[0]!.b, M46.end, [[1.2, 4.0, 5.5], [3.4, 4.0, 5.5], [3.4, 1.1, 2.7]]); flank(h.T, M46.end, [[1.4, 4.45, 6.0], [-1.6, 1.2, 2.9]]); flank(h.T, 4.75, [[-7.0, 4.0, 5.5], [-9.6, 1.2, 2.8]]);

export default {
  osm: NO_46.osm, name: '46 Henry Street', style: 'blank', wall: RED, roof: '#545559', trim: '#aba89f', glass: GLASS, surface: 'brick', mortar: RED_SEAM,
  doors: [{ wall: h.doorAt(0.9), width: 0.95, height: 2.8, shape: 'rect' }],
  roofParts: [
    ...h.front(), ...h.roof(), ...lozenge(h, 8.0, 0.62), ...h.shelf(), ...h.porch({ posts: [[0, POST], [1.72, POST]], steps: [0, 1.95] }), ...[0, 1.72].map((d) => h.slab(d - 0.11, b - 0.11, d + 0.11, b + 0.11, 2.78, 2.9, CAP)),
    ...h.door(0.38, 1.42, '#5c4a66', { frame: '#a59a8d', panes: [[0.12, 0.58, 0.88, 0.94]] }), ...nearOnly([[0.36, 0.4], [0.62, 0.66]].map(([u, v]) => K.on(h.entry, X(0.46 + 0.88 * u!), X(0.46 + 0.88 * v!), 1.7, 2.45, 0.1, '#5c4a66', 0.05))), ...balusters(K, ...h.span(1.8, 2.8), b, 0.6, 1.36, '#bcb1a5', POST),
    ...h.top('#77787a', '#8f8d88'), ...stepsBack(h.T, B, -3.5, [{ deck: '#7b7d80', rim: '#9a9893' }]), ...h.light(2.4, 3.75, 7.75, 9.1, '#a9abab', 0.2), ...K.stack(X(5.1), 1.0, 0.55, 0.75, 9.0, 11.3, '#8f5e4d', '#7b4f40', '#6f5342', 1), K.paving(X(0.05), 7.0, X(1.85), 11.85, '#928d85'),
    soil(h.T, 2.5, 6.7, 5.3, 7.9), ...shrub(K, X(2.7), 7.2, 0.4, 0.6, 461, ['#7c7a3f', '#8b8848', '#6a6a38']), ...shrub(K, X(3.6), 7.3, 0.6, 1.15, 462), ...shrub(K, X(4.7), 7.2, 0.6, 1.3, 463, ['#6e5a48', '#7d6853', '#5c4c3d']), ...K.pipe(h.entry, X(5.35), 0.2, 6.85, '#55483f', 0.3), ...K.joinery(),
  ],
} satisfies BuildingProfile;
