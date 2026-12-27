import type { BuildingProfile } from '../appearance/profile.ts';
import { GLASS, nearOnly, range, shrub } from './kit/baldwin-north-pieces.ts';
import { balusters } from './kit/cecil-south-row.ts';
import { M37, NO_37 } from './kit/henry-east-plan.ts';
import { boards } from './kit/henry-east-boards.ts';
import { buffHouse, lozenge, oriel, RED, RED_SEAM } from './kit/henry-west-buff.ts';
import { flank, rear, soil, stepsBack } from './kit/henry-west-ground.ts';

const GREEN = '#4c5a4c', PALE = '#6f7c6c', WHITE = '#b9bab2', TEAL = '#24383b', ORANGE = '#8a5634';
const h = buffHouse(NO_37, M37, { frame: '#5d6b5c', sill: '#4a5649', trim: GREEN, tiles: '#67696c', line: '#56585b', gutter: '#4d3a30', shelf: GREEN, shelfTop: '#3f3b39', post: '#516050', spindle: '#a9b0a4', floor: '#6a6f66', step: '#7f7b73', worn: '#96928a' }), { K, X } = h, B = M37.blocks, b = h.F + 0.02;
rear(h.T, B[0]!.b, M37.end, [[1.2, 4.1, 5.6], [3.4, 4.1, 5.6], [1.2, 1.1, 2.7], [3.4, 1.1, 2.7]]); flank(h.T, M37.end, [[1.4, 4.55, 6.1], [-1.6, 1.2, 2.9]]); flank(h.T, 4.6, [[-6.4, 4.1, 5.6], [-9.6, 1.2, 2.8]], 0.1);

export default {
  osm: NO_37.osm, name: '37 Henry Street', style: 'blank', wall: RED, roof: '#67696c', trim: GREEN, glass: GLASS, surface: 'brick', mortar: RED_SEAM,
  doors: [{ wall: h.doorAt(1.0), width: 1.05, height: 2.8, shape: 'rect' }],
  roofParts: [
    ...h.front({ inner: false }), ...h.roof({ deep: 0.3 }), ...boards(h, { board: '#6c7265', cut: '#b7b8ab', post: '#5d6a5e', edge: WHITE }), ...lozenge(h, 7.45, 0.3, true), ...oriel(h, { body: PALE, frame: GREEN, apron: '#8d9385', edge: '#5b4a3e' }), ...h.shelf(), ...h.porch({ posts: [[0, '#516050'], [1.72, '#516050']], steps: [0.1, 1.65], holes: '#5e6158' }),
    ...h.door(0.4, 1.58, TEAL, { frame: GREEN }), ...nearOnly([...[0.52, 1.02].flatMap((d) => [K.on(h.entry, X(d), X(d + 0.42), 1.42, 2.42, 0.09, ORANGE), K.on(h.entry, X(d + 0.09), X(d + 0.33), 1.52, 2.32, 0.1, GLASS), K.on(h.entry, X(d), X(d + 0.42), 0.72, 1.24, 0.09, ORANGE), K.on(h.entry, X(d + 0.08), X(d + 0.34), 0.8, 1.16, 0.1, TEAL)]), K.on(h.entry, X(0.965), X(0.995), 0.58, 2.5, 0.1, '#1b2b2d')]),
    ...nearOnly([...range(4).map((i) => K.on(h.mid, X(3.24 + i * 0.22), X(3.255 + i * 0.22), 1.28, 2.78, 0.05, '#6e716a')), ...range(5).map((i) => K.on(h.mid, X(3.2), X(4.02), 1.45 + i * 0.27, 1.465 + i * 0.27, 0.05, '#6e716a')), K.on(h.mid, X(3.5), X(3.72), 1.38, 1.6, 0.048, '#6b4d45'), K.on(h.mid, X(3.5), X(3.72), 2.4, 2.62, 0.048, '#59645a')]),
    ...balusters(K, ...h.span(1.8, 2.8), b, 0.6, 1.4, WHITE, '#516050'), ...stepsBack(h.T, B, -3.5, [{ deck: '#6a5648', rim: '#8a7a6a', coat: { colour: '#9c9382', kind: 'stucco', mortar: '#8c8372' } }]),
    ...K.stack(X(5.05), 0.7, 0.55, 0.75, 8.6, 11.6, '#a49a86', '#90866f', '#928873', 1), ...K.pipe(h.entry, X(5.28), 0.2, 6.85, '#4d3a30', 0.3), K.paving(X(0.1), 6.6, X(1.65), 11.85, '#8d8981'), soil(h.T, 2.65, 6.65, 4.55, 7.55), ...shrub(K, X(3.6), 7.1, 0.45, 0.6, 371), ...K.joinery(),
  ],
} satisfies BuildingProfile;
