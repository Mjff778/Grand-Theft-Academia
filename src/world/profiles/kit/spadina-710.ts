import type { RoofPart } from '../../appearance/profile.ts';
import { bar, houseKit, range, type Side } from './baldwin-north-pieces.ts';
import { panes, type Light } from './shop-walls.ts';
import { NO_710, T710 as T } from './spadina-bloor-plan.ts';
import { number } from './spadina-bloor-signs.ts';

export const BRICK = '#86704f', JOINT = '#a08c6c', GREY = '#6d6f72', ROOF = '#5f4a40';
const RAIL = '#8d949b', SLAB = '#b7b4ac', SOFFIT = '#a9acb8', FRAME = '#c7c8c6', GLASS = '#46525c', K = houseKit(NO_710, { brick: BRICK, mortar: JOINT, frame: FRAME, sill: false }), { slab, on } = K;
function end(S: Side, wall: number, edge: number): RoofPart[] {
  const lo = Math.min(wall, edge), hi = Math.max(wall, edge), out = edge > wall ? 1 : -1, r0 = Math.min(edge - out * 0.02, edge - out * 0.1), r1 = Math.max(edge - out * 0.02, edge - out * 0.1), L = T.a1 - T.a0, mid = (T.a0 + T.a1) / 2;
  return [
    { type: 'wallCourse', path: [S.F.at(0, 0.08), S.F.at(L, 0.08)], y: 0, height: T.top - 0.3, depth: 0.12, colour: GREY, surface: 'stucco', closed: false },
    ...range(6).flatMap((i): RoofPart[] => { const y = T.first + i * T.floor; return [
      slab(T.a0 + 0.1, lo, T.a1 - 0.1, hi, y - 0.2, y, i ? SLAB : SOFFIT), slab(T.a0 + 0.15, r0, mid - 0.08, r1, y + 0.12, y + 1.05, RAIL), slab(mid + 0.08, r0, T.a1 - 0.15, r1, y + 0.12, y + 1.05, RAIL),
      { ...bar(S.F, 1.2, L - 1.2, y + 0.05, y + 2.2, 0.13, '#5a5d61'), glass: GLASS, bands: [2.3, 4.6, L - 4.6, L - 2.3].map((s) => ({ from: S.F.at3(s, 0.13, y + 0.1), to: S.F.at3(s, 0.13, y + 2.12), width: 2.1 })) },
    ]; }), slab(mid - 0.07, lo, mid + 0.07, hi, T.first, T.top - 0.3, GREY),
  ];
}
export function flats(): RoofPart[] {
  const E = K.front(T.a0, T.a1, T.b1), W = K.back(T.a0, T.a1, T.b0), F = K.lift(E, 0.08).F, windows: Light[] = [[2.6, 3.0, 1.0, 2.5], [6.2, 2.0, 1.0, 2.5]];
  return [
    ...end(E, T.b1, T.edge), ...end(W, T.b0, T.rear), slab(T.a0 - 0.5, T.rear - 0.35, T.a1 + 0.5, T.edge + 0.35, T.top - 0.25, T.top + 0.3, ROOF), slab(T.plant.a0 - 0.1, T.plant.b0 - 0.1, T.plant.a1 + 0.1, T.plant.b1 + 0.1, T.top, T.plant.top + 0.1, '#8a7a63'), slab(231, -34, 233.5, -31.5, T.top, T.top + 1.4, '#9a9a96'),
    panes(F, windows, FRAME, GLASS, [1, 1], 0.05), on(E, 234.1, 236.3, 0.05, 2.6, 0.13, '#2f3234'), panes(F, [[8.4, 0.95, 0.12, 2.45], [9.5, 0.95, 0.12, 2.45]], '#55585a', GLASS, [1], 0.09), on(E, 237.0, 238.6, 1.4, 2.3, 0.13, '#d2d0c8'), ...number(F, 11.05, 1.62, 0.42, '710', '#2d2f31', 0.08), on(W, 231.6, 234.4, 0.05, 2.7, 0.14, '#4a4d50'),
    ...K.fence([[T.a0 + 0.2, -5.8, 0], [233.4, -5.8, 0]], 1.15, '#24272a', { pitch: 0.14 }), ...K.fence([[236.2, -5.8, 0], [T.a1 - 0.1, -5.8, 0], [T.a1 - 0.1, T.b1, 0]], 1.15, '#24272a', { pitch: 0.14 }), slab(T.a0 + 0.05, -6.45, T.a0 + 0.75, -5.8, 0, 0.95, '#7a4238'), slab(T.a0 + 0.0, -6.5, T.a0 + 0.8, -5.75, 0.95, 1.05, '#b9b4aa'),
  ];
}
