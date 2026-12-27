import type { BuildingProfile } from '../appearance/profile.ts';
import { GLASS, nearOnly, type P3, range } from './kit/baldwin-north-pieces.ts';
import { dustbin } from './kit/baldwin-south-pieces.ts';
import { H60 as H, LOW as L, NARROW_60, NO_60 } from './kit/henry-west-plan.ts';
import { JOINT, lowHouse, ORANGE, WHITE } from './kit/henry-west-low.ts';
import { slatted } from './kit/spadina-crescent-pieces.ts';

const h = lowHouse(NO_60, H, NARROW_60, { rim: '#8e8f8c', deck: '#6a6e72', back: '#8a8d8f', backSeam: '#7d8082' }), { K, X, slab } = h, PIER = '#6e5448', PIER_SEAM = '#5f473c', RAIL = '#83776a', STEP = '#8f8a80';
const column = (d: number) => {
  const p = X(d), b = 6.55, r = 0.23, box = (q: number, y: number): P3[] => [[p - q, b - q, y], [p + q, b - q, y], [p + q, b + q, y], [p - q, b + q, y]];
  return [K.block4(p - r, b - r, p + r, b + r, 0, 1.38, PIER, 'brick', PIER_SEAM), K.slab(p - r - 0.05, b - r - 0.05, p + r + 0.05, b + r + 0.05, 1.38, 1.48, '#8f8a82'), K.hull(WHITE, ...box(0.17, 1.6), ...box(0.115, 3.3)), K.slab(p - 0.2, b - 0.2, p + 0.2, b + 0.2, 1.48, 1.6, WHITE), K.slab(p - 0.17, b - 0.17, p + 0.17, b + 0.17, 3.3, L.porch.beam, WHITE)];
};
const rail = (d0: number, d1: number, y: number) => K.fence([[X(d0), 6.6, y], [X(d1), 6.6, y], [X(d1), L.wall + 0.1, y]], 1.1, RAIL, { pitch: 0.12, width: 0.05, thick: 0.035 });
const tent = () => { const y = L.second.top, a0 = X(4.6), a1 = X(2.2), b0 = -10.7, b1 = -8.2, t = y + 2.1; return [...[a0, a1].flatMap((a) => [b0, b1].map((b) => K.slab(a - 0.03, b - 0.03, a + 0.03, b + 0.03, y, t, '#8a8c8c'))), K.hull('#bdb9ae', ...([[a0, b0], [a1, b0], [a1, b1], [a0, b1]] as const).flatMap(([a, b]): P3[] => [[a, b, t], [a, b, t - 0.2]]), [(a0 + a1) / 2, (b0 + b1) / 2, t + 0.75])]; };
const back = () => {
  const F = K.lift(K.back(2.6, 7.45, -16.3), 0.03); K.sash(F, 3.4, 4.5, 1.3, 2.7);
  return [...K.door(F, 5.6, 6.5, 0.05, 2.2, { frame: WHITE, leaf: '#6b5a4c' }), K.slab(2.7, -16.2, 7.4, -12.7, 4.08, 4.15, '#7d7167'), ...K.fence([[7.35, -12.8, 4.1], [7.35, -16.2, 4.1], [2.7, -16.2, 4.1], [2.7, -12.8, 4.1]], 0.95, RAIL, { pitch: 0.15, width: 0.05 })];
};

export default {
  osm: NO_60.osm, name: '60 Henry Street', style: 'blank', wall: ORANGE, roof: '#6a6e72', trim: WHITE, glass: GLASS, surface: 'brick', mortar: JOINT,
  doors: [{ wall: h.doorAt(1.3), width: 0.95, height: 3.0, shape: 'rect' }],
  roofParts: [
    ...h.front({ door: [0.85, 1.75], over: [2.4, 3.3] }), ...nearOnly(range(4).map((i) => K.on(h.entry, X(0.5), X(0.78), 1.15 + i * 0.42, 1.52 + i * 0.42, 0.04, '#7f8f8c'))), ...h.roof(), ...h.porch({ posts: [0.24, 1.86, 5.72].flatMap(column), rail, floor: '#857e74' }), ...h.behind({ rail: RAIL }), ...tent(), ...back(),
    h.light(2.7, 4.1, 8.5, 9.3, 0.3, '#b7bdc0'), ...K.stack(X(H.end - 0.25), 1.7, 0.7, 1.0, 8.8, 12.0, ORANGE, JOINT, '#6b5144', 2), ...K.stack(X(H.end - 0.2), -3.2, 0.6, 0.8, 9.7, 11.6, ORANGE, JOINT, '#6b5144', 1), K.slab(X(H.end) - 0.42, 1.25, X(H.end) + 0.08, 2.15, 0, 8.9, ORANGE),
    ...K.flight(X(1.62), X(0.5), L.porch.b + 0.1, L.porch.floor, 4, 0.3, STEP, '#9e998f'), K.paving(X(1.75), 7.9, X(0.4), 11.85, '#8a7d74'), ...slatted(K, [X(5.7), 9.6], [X(3.2), 11.2], 0.8, 4, '#8e8172'), ...[2.3, 3.0].flatMap((d, i) => dustbin(K, X(d), 7.5, i ? '#3f6b48' : '#26364a')), slab(4.0, 7.9, 4.45, 8.35, 0, 0.42, '#c4c5c2'),
    ...K.joinery(),
  ],
} satisfies BuildingProfile;
