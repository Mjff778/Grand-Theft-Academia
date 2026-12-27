import type { BuildingProfile } from '../appearance/profile.ts';
import { GLASS, disc, IRON, nearOnly, painted, range, shrub } from './kit/baldwin-north-pieces.ts';
import { balusters } from './kit/cecil-south-row.ts';
import { buffHouse, lozenge, oriel, RED, RED_SEAM, stone } from './kit/henry-west-buff.ts';
import { flank, rear, soil, stepsBack, terrace } from './kit/henry-west-ground.ts';
import { M54, NO_54 } from './kit/henry-west-south-plan.ts';

const COAT = { colour: '#aea692', kind: 'stucco' as const, mortar: '#9e9682' };
const CREAM = '#a9a390', OLIVE = '#8f8a78';
const h = buffHouse(NO_54, M54, { frame: OLIVE, sill: '#a39e91', trim: '#a9a695', tiles: '#6e6f73', line: '#5d5e62', gutter: '#b1b1ac', shelf: CREAM, shelfTop: '#9a9b98', post: CREAM, spindle: CREAM, floor: '#a19b8c', step: '#a39d8f', worn: '#b2ac9f' }), { K, X } = h, B = M54.blocks, b = h.F + 0.02;
rear(h.T, B[0]!.b, M54.end, [[3.2, 7.4, 8.9]]); rear(h.T, B[1]!.b, M54.end, [[1.2, 4.2, 5.7], [3.3, 4.2, 5.7]]); rear(h.T, B[2]!.b, M54.end, [[3.3, 1.1, 2.4, 1.2]]); flank(h.T, M54.end, [[1.4, 4.55, 6.1], [-1.6, 1.2, 2.9]]); flank(h.T, 4.65, [[-6.2, 4.3, 5.8], [-10.2, 1.2, 2.8]], 0.1);

export default {
  osm: NO_54.osm, name: '54 Henry Street', style: 'blank', wall: RED, roof: '#6e6f73', trim: CREAM, glass: GLASS, surface: 'brick', mortar: RED_SEAM,
  doors: [{ wall: h.doorAt(0.88), width: 0.95, height: 2.8, shape: 'rect' }],
  roofParts: [
    ...h.front({ inner: false }), ...h.roof(), ...lozenge(h, 8.25, 0.5, true), ...oriel(h, { body: CREAM, frame: '#9c9783', apron: '#8b8673', edge: '#b0aea2' }), ...h.shelf(), ...h.porch({ posts: [[1.72, CREAM]], steps: [0.2, 1.6] }), ...h.door(0.35, 1.4, '#a29f8a', { frame: '#b4b1a4' }),
    ...balusters(K, ...h.span(1.8, 2.8), b, 0.6, 1.36, '#b0aa98', CREAM), ...h.banister(0.24, IRON, { pitch: 0.13, width: 0.022, from: b - 0.7 }), ...h.banister(1.56, IRON, { pitch: 0.13, width: 0.022, from: b - 0.7 }),
    ...nearOnly(painted(h.entry.F, [range(10).map((i) => { const [s, y] = disc(h.entry.s(X(1.6)), 2.15, 0.13, 10)[i]!; return [s, y * 0.8 + 0.43] as const; })], '#bdbab0', 0.03)),
    ...h.top('#99958a', '#b0aea6'), ...stepsBack(h.T, B, -3.5, [{ deck: '#8f8f8d', rim: '#b0aea6', coat: COAT }, { deck: '#a09a8c', rim: '#a5a297', coat: COAT }, { deck: '#7b7060', rim: '#8b8272', coat: COAT }]), ...terrace(h.T, 0.12, -12.1, 4.5, -8.3, 6.55, 1.0, '#8a7f6d'),
    ...h.light(1.95, 2.9, 7.9, 9.1, '#8f918f', 0.3), ...K.stack(X(5.3), 1.0, 0.5, 0.65, 9.0, 11.2, '#8f5e4d', '#7b4f40', '#75523f', 1), K.paving(X(0.05), 6.6, X(1.65), 11.85, '#8d7166'), soil(h.T, 2.55, 6.8, 3.85, 7.8), stone(h, 3.2, 7.3, 1.15, 0.55), ...shrub(K, X(3.0), 7.65, 0.3, 0.4, 541), ...K.pipe(h.entry, X(5.5), 0.2, 6.85, '#b1b1ac', 0.3),
    ...K.joinery(),
  ],
} satisfies BuildingProfile;
