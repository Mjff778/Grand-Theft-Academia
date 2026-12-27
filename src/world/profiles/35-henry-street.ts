import type { BuildingProfile } from '../appearance/profile.ts';
import { GLASS, nearOnly, range } from './kit/baldwin-north-pieces.ts';
import { dustbin } from './kit/baldwin-south-pieces.ts';
import { balusters } from './kit/cecil-south-row.ts';
import { M35, NO_35 } from './kit/henry-east-plan.ts';
import { buffHouse, lozenge, oriel, RED, RED_SEAM } from './kit/henry-west-buff.ts';
import { flank, rear, soil, stepsBack, terrace } from './kit/henry-west-ground.ts';

const GREEN = '#4c5a4c', PALE = '#6f7c6c', LEAF = '#444c3c', WHITE = '#b9bab2';
const h = buffHouse(NO_35, M35, { frame: '#a9aa9f', sill: '#4a5649', trim: GREEN, tiles: '#4e5a4d', line: '#414c41', gutter: '#a9aba5', shelf: GREEN, shelfTop: '#3f3b39', post: '#516050', spindle: '#a9b0a4', floor: '#6a6f66', step: '#7f7b73', worn: '#96928a' }), { K, X } = h, B = M35.blocks, b = h.F + 0.02;
rear(h.T, B[0]!.b, M35.end, [[1.3, 4.0, 6.0, 1.3], [3.6, 4.2, 5.7]]); rear(h.T, B[1]!.b, M35.end, [[1.3, 1.0, 2.6, 1.3], [3.6, 1.1, 2.6]]); flank(h.T, M35.end, [[1.4, 4.55, 6.1], [-1.6, 1.2, 2.9]]); flank(h.T, 5.1, [[-6.0, 4.1, 5.6]], 0.1);
const COAT = { colour: '#a69d8c', kind: 'stucco' as const, mortar: '#968d7c' };

export default {
  osm: NO_35.osm, name: '35 Henry Street', style: 'blank', wall: RED, roof: '#4e5a4d', trim: GREEN, glass: GLASS, surface: 'brick', mortar: RED_SEAM,
  doors: [{ wall: h.doorAt(1.0), width: 1.0, height: 2.8, shape: 'rect' }],
  roofParts: [
    ...h.front({ inner: false }), ...h.roof({ deep: 0.3 }), ...lozenge(h, 7.45, 0.3, true), ...oriel(h, { body: PALE, frame: GREEN, apron: '#7c8576', edge: '#5b4a3e' }), ...h.shelf(), ...h.porch({ posts: [[1.72, '#516050']], steps: [0.1, 1.65], holes: '#5e6158' }), ...h.light(2.5, 3.4, 8.3, 9.0, '#a3a6a2', 0.25),
    ...h.door(0.5, 1.5, LEAF, { frame: PALE, panes: range(5).map((i) => [0.1 + i * 0.165, 0.86, 0.22 + i * 0.165, 0.94] as const) }), ...nearOnly([[0.62, 0.72, 1.3], [1.04, 0.72, 1.3], [0.62, 1.42, 2.15], [1.04, 1.42, 2.15]].map(([d, y0, y1]) => K.on(h.entry, X(d!), X(d! + 0.34), y0!, y1!, 0.09, '#394132'))),
    ...balusters(K, ...h.span(1.8, 2.8), b, 0.6, 1.4, '#8a9284', '#516050'), ...stepsBack(h.T, B, -3.5, [{ deck: '#7d6a55', rim: '#8f8574', coat: COAT }, { deck: '#8a7862', rim: '#8f8574', coat: COAT }]), ...terrace(h.T, 0.12, -8.1, 5.0, -5.6, 6.45, 1.0, '#7c6a55'), ...terrace(h.T, 0.12, -12.0, 5.0, -8.5, 3.15, 1.0, '#7c6a55'),
    ...K.stack(X(4.95), 0.8, 0.5, 0.6, 9.0, 11.0, '#8f5e4d', '#7b4f40', '#75523f', 1), ...K.pipe(h.entry, X(5.28), 0.2, 6.85, '#c0c1bb', 0.3), K.paving(X(0.1), 6.6, X(1.65), 11.85, '#8d8981'), soil(h.T, 1.95, 6.85, 3.45, 7.85), ...dustbin(K, X(2.3), 7.35, '#26364a'), ...dustbin(K, X(3.0), 7.35, '#2c2f31'), K.slab(X(3.65), h.F + 0.1, X(4.0), h.F + 0.24, 0.6, 0.95, WHITE), ...K.joinery(),
  ],
} satisfies BuildingProfile;
