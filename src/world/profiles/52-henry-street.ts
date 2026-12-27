import type { BuildingProfile } from '../appearance/profile.ts';
import { GLASS, range, shrub } from './kit/baldwin-north-pieces.ts';
import { buffHouse, lozenge, oriel, RED, RED_SEAM } from './kit/henry-west-buff.ts';
import { flank, rear, soil, stepsBack } from './kit/henry-west-ground.ts';
import { M52, NO_52 } from './kit/henry-west-south-plan.ts';

const COAT = { colour: '#aea692', kind: 'stucco' as const, mortar: '#9e9682' };
const TEAL = '#4d7a78', PINK = '#a87377';
const h = buffHouse(NO_52, M52, { frame: PINK, sill: TEAL, trim: '#a9a695', tiles: '#6e6f73', line: '#5d5e62', gutter: '#b1b1ac', shelf: '#b0a9a3', shelfTop: '#9a9b98', post: TEAL, spindle: PINK, floor: '#4b7472', step: TEAL, worn: '#5d8b88' }), { K, X } = h, B = M52.blocks;
rear(h.T, B[0]!.b, M52.end, [[1.3, 7.4, 8.9], [3.4, 7.4, 8.9]]); rear(h.T, B[1]!.b, M52.end, [[1.2, 4.2, 5.7], [3.3, 4.2, 5.7]]); flank(h.T, M52.end, [[1.4, 4.55, 6.1], [-1.6, 1.2, 2.9]]); flank(h.T, 4.65, [[-6.2, 4.3, 5.8], [-10.2, 1.2, 2.8]], 0.1);

export default {
  osm: NO_52.osm, name: '52 Henry Street', style: 'blank', wall: RED, roof: '#6e6f73', trim: PINK, glass: GLASS, surface: 'brick', mortar: RED_SEAM,
  doors: [{ wall: h.doorAt(0.88), width: 0.95, height: 2.8, shape: 'rect' }],
  roofParts: [
    ...h.front({ inner: false }), ...h.roof(), ...lozenge(h, 8.25, 0.5, true), ...oriel(h, { body: PINK, frame: TEAL, apron: '#8f5f66', edge: '#b0aea2' }), ...h.shelf(), ...h.porch({ posts: [[0, TEAL], [1.72, PINK]], steps: [0.2, 1.6], rail: TEAL, holes: '#6d4a50' }), ...h.door(0.35, 1.4, '#46313f', { frame: PINK, panes: [[0.2, 0.5, 0.8, 0.9]] }),
    ...h.top('#a49d8e', '#b0aea6'), ...stepsBack(h.T, B, -3.5, [{ deck: '#a49d8e', rim: '#b0aea6', coat: COAT }, { deck: '#a09a8c', rim: '#a5a297', coat: COAT }, { deck: '#7b7060', rim: '#8b8272', coat: COAT }]), ...K.stack(X(5.3), 1.0, 0.5, 0.65, 9.0, 11.2, '#8f5e4d', '#7b4f40', '#75523f', 1), K.paving(X(0.05), 6.6, X(1.65), 11.85, '#8d7166'),
    soil(h.T, 2.4, 6.8, 5.5, 7.8), ...range(4).flatMap((i) => shrub(K, X(2.85 + i * 0.75), 7.3, 0.42, 0.62, 520 + i)), ...K.pipe(h.entry, X(5.52), 0.2, 6.85, '#b1b1ac', 0.3), ...K.joinery(),
  ],
} satisfies BuildingProfile;
