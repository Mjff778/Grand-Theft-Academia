import type { BuildingProfile, RoofPart } from '../appearance/profile.ts';
import { CONCRETE, GLASS, nearOnly, shrub } from './kit/baldwin-north-pieces.ts';
import { dustbin, houseNumber } from './kit/baldwin-south-pieces.ts';
import { cellar } from './kit/spadina-harbord-arches.ts';
import { greenLook, GREEN_BRICK as BRICK, pairSteps, TILES } from './kit/spadina-harbord-green-pair.ts';
import { NO_600, T600 as T } from './kit/spadina-harbord-plan.ts';
import { twinKit } from './kit/spadina-harbord-twins.ts';

const h = twinKit(NO_600, T, greenLook), { K, X } = h, { slab, on } = K, f = T.front;
const own = (): RoofPart[] => {
  const p = h.porch({ floor: '#8a857a', lining: '#4a3a33', door: [0.62, 1.62], top: 3.5, frame: '#38271f', leaf: '#432f26', panes: [[0.18, 0.55, 0.82, 0.9]], light: 0.25, sash: [2.05, 2.42, 1.95, 3.1] }), N = h.side;
  for (const b of [-2.6, -5.9, -12.8]) { K.sash(N, b - 0.4, b + 0.4, 5.0, 6.6); if (b < -3) K.sash(N, b - 0.4, b + 0.4, 1.9, 3.5); } K.sash(h.back, X(1.4), X(2.3), 1.9, 3.5); K.sash(h.back, X(4.2), X(5.1), 4.9, 6.5);
  return [
    ...p.parts, ...houseNumber(p.B.F, p.B.s(X(1.84)), 2.75, 0.16, '600', '#3a2c25', 0.03), ...cellar(h.W, X(3.6), X(5.0), 0.3, 1.0, '#4a3f38', '#33383a', '#3a2620', 7), ...nearOnly([on(h.W, X(2.72), X(3.2), 1.95, 2.55, 0.12, '#d6dbdb'), on(h.W, X(2.77), X(3.15), 2.02, 2.46, 0.125, '#93b0c4')]),
    ...K.pipe(h.W, X(6.05), 0.2, 4.45, '#33463d', 0.7), ...K.pipe(N, -0.4, 0.4, 7.9, '#b8b6b0', 0.2), slab(X(6.6), -0.9, X(6.82), -0.4, 1.2, 1.9, '#8d9294'), ...dustbin(K, X(7.05), -3.4, '#26364a'), ...dustbin(K, X(7.05), -4.2, '#26364a'), ...dustbin(K, X(7.05), -2.6, '#2f5a3c'),
  ];
};
const rear = (): RoofPart[] => { const b = T.back; return [
  slab(X(2.8), b - 1.4, X(5.8), b, 4.55, 4.7, '#5a5a56'), ...K.fence([[X(2.85), b, 4.7], [X(2.85), b - 1.35, 4.7], [X(5.75), b - 1.35, 4.7], [X(5.75), b, 4.7]], 1.0, '#3a3c3c'), ...[2.9, 5.7].map((d) => slab(X(d) - 0.06, b - 1.35, X(d) + 0.06, b - 1.23, 0, 4.56, '#5a5a56')),
  K.hull('#33463d', ...[X(2.7), X(5.9)].flatMap((a): [number, number, number][] => [[a, b, 7.4], [a, b - 1.3, 6.7], [a, b, 7.34], [a, b - 1.3, 6.64]])), K.paving(-8.1, f + 1.65, -6.0, 4.95, CONCRETE), K.bed(-3.5, 3.05), ...shrub(K, -3.3, 2.9, 0.45, 0.5, 6001), ...K.door(h.back, X(3.0), X(3.9), 4.7, 6.8, { frame: '#4a3a33', leaf: '#5a463d' }),
]; };

export default {
  osm: NO_600.osm, name: '600 Spadina Avenue',
  style: 'blank', wall: BRICK, roof: TILES, trim: greenLook.wood, glass: GLASS, surface: 'brick', mortar: greenLook.mortar,
  doors: [{ wall: K.ab(X(1.12), T.arch.b), width: 0.95, height: 3.3, shape: 'rect' }],
  roofParts: [
    ...h.walls({ rail: 2.45 }), ...h.oriel(), ...h.attic({ open: 10.55 }), ...h.roof({ gutter: '#33463d', rear: { from: -10.8, deck: { d: 3.4, b0: -16.0, y: 10.95 } } }), ...h.middle({ w: 2.05, b: 0.75, y0: 8.3, y1: 10.0, peak: 10.95, face: '#3a5247' }),
    ...pairSteps(K), ...own(), ...rear(), ...K.stack(X(5.9), -8.6, 0.55, 0.95, 8.6, 11.9, BRICK, greenLook.mortar, '#4a342b', 2), ...K.joinery(),
  ],
} satisfies BuildingProfile;
