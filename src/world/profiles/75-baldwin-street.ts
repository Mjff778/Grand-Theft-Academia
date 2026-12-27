import type { BuildingProfile, RoofPart } from '../appearance/profile.ts';
import { endWall } from './kit/baldwin-north-gables.ts';
import { halfHouse } from './kit/baldwin-north-halves.ts';
import { GLASS, IRON, LINING, nearOnly, WHITE } from './kit/baldwin-north-pieces.ts';
import { backWindows, deck, lowRoof, pickets } from './kit/baldwin-south-east.ts';
import { ONE_75 as T, SO_75 } from './kit/baldwin-south-end-plan.ts';
import { dustbin, houseNumber, wireFence } from './kit/baldwin-south-pieces.ts';

const BRICK = '#7d5a49', SEAM = '#927b6b', SLATE = '#71797c', LINE = '#596063', SHINGLE = '#4c5255', WOOD = '#73502f', WOOD_LINE = '#58391f', f = T.floor, end = T.end;
const h = halfHouse(SO_75, T.party, -1, { brick: BRICK, mortar: SEAM, frame: WHITE, sill: '#b0aca1', surface: 'brick' }), { K, X, slab, H, headed } = h, wall = h.frontOf(0, end, T.wall), D = T.dormer, B = T.balcony;

const front = (): RoofPart[] => [
  ...headed(wall, X(2.05), X(4.36), 4.4, 5.9, { fill: WHITE, plate: WHITE, rise: 0.12, d: 0.07, sill: '#b0aca1', rail: 0, lights: 3 }), ...headed(wall, X(2.1), X(2.95), 1.3, 2.95, { fill: WHITE, plate: WHITE, rise: 0.1, d: 0.05, sill: '#b0aca1', rail: 0.35 }), ...headed(wall, X(3.8), X(4.94), 1.3, 2.95, { fill: WHITE, plate: WHITE, rise: 0.1, d: 0.05, sill: '#b0aca1', rail: 0.35 }),
  ...K.door(wall, X(0.76), X(1.72), f, 2.88, { frame: WHITE, leaf: '#a9b0b4', panes: [[0.2, 0.36, 0.8, 0.92]], knob: 'r' }), ...nearOnly([K.on(wall, X(0.18), X(0.45), 2.0, 2.4, 0.16, '#9a9d9b'), K.on(wall, X(1.78), X(2.05), 1.75, 1.95, 0.1, '#262728')]), ...K.pipe(wall, X(0.08), 0.1, 6.3, '#8f9496', 0.3),
];
const roofs = (): RoofPart[] => {
  const S = T.roof, [b, y] = S.front, [r, top] = S.ridge, face = h.frontOf(D.d0, D.d1, D.b);
  K.sash(face, X(1.92), X(3.5), 7.5, 8.48, { lights: 2, sill: WHITE });
  return [
    ...h.slopeOf([[-0.02, b, y], [end + 0.12, b, y], [end + 0.12, r, top], [-0.02, r, top]], SLATE, LINE, 0.16), ...endWall(K, X(end), -1, r - 0.05, T.wall, 6.6, { front: S.front, back: [r - 0.1, 6.7], ridge: S.ridge }, { out: 0.02 }),
    K.course(h.line([D.d0, r], [D.d0, D.b], [D.d1, D.b], [D.d1, r]), 7.0, D.top - 0.12, 0.02, SHINGLE, 'shingle', '#3d4346'), slab(D.d0 - 0.2, 0.3, D.d1 + 0.2, D.b + 0.3, D.top - 0.12, D.top + 0.04, '#8f908b'), slab(D.d0 - 0.17, 0.35, D.d1 + 0.17, D.b + 0.27, D.top - 0.14, D.top - 0.12, LINING), K.on(face, X(1.84), X(3.58), 7.42, 8.56, 0.024, WHITE),
    slab(0, T.wall, end + 0.1, b - 0.02, y - 0.24, y - 0.12, WHITE), slab(0, b - 0.04, end + 0.12, b, y - 0.22, y + 0.02, WHITE), K.gutter(...h.span(0, end + 0.12), b, y + 0.03, '#b9b8b0'),
    slab(0, T.short - 0.05, end + 0.06, r + 0.03, top - 0.07, top + 0.03, '#7b8082'), slab(T.wing.d0, T.back - 0.05, end + 0.06, T.short, top - 0.07, top + 0.03, '#7b8082'), slab(T.wing.d0 - 0.05, T.back - 0.1, end + 0.1, T.back, top - 0.2, top + 0.06, WHITE), slab(0, T.short - 0.1, T.wing.d0, T.short, top - 0.2, top + 0.06, WHITE), slab(end, T.back - 0.1, end + 0.1, r, top - 0.2, top + 0.06, '#a9a8a1'),
    ...lowRoof(h, T.wing.d0, end, T.wing.b, T.back, T.wing.top + 0.02, '#777c7e', '#a9a8a1'), ...lowRoof(h, 0, T.wing.d0, T.fill.b, T.short, T.fill.top + 0.02, '#5b5d5e', '#a9a8a1'),
  ];
};
const stack = (): RoofPart[] => { const { d, b } = T.stack, p = X(d + 0.05); return [K.slab(p - 0.42, b - 0.42, p + 0.42, b + 0.42, 7.0, 9.5, '#6d6860'), K.slab(p - 0.46, b - 0.46, p + 0.46, b + 0.46, 9.5, 9.62, '#5e5a53'), K.block4(p - 0.36, b - 0.36, p + 0.36, b + 0.36, 9.62, 10.25, '#7b5545', 'brick', '#927b6b'), ...[-0.16, 0.18].map((v) => K.slab(p - 0.1, b + v - 0.1, p + 0.1, b + v + 0.1, 10.25, 10.6, '#4b4d4e'))]; };
const porch = (): RoofPart[] => {
  const y = B.y1, b = B.b - 0.12, d0 = B.d0 + 0.08, d1 = B.d1 - 0.08, s: readonly [number, number] = T.stairs, rail = (d: number): RoofPart => H(WOOD, ...[d - 0.045, d + 0.045].flatMap((v) => [[v, B.b, f + 0.85], [v, B.b, f + 0.95], [v, 5.72, 0.95], [v, 5.72, 1.05]] as const));
  return [
    ...deck(h, B.d0, B.d1, T.wall, B.b, B.y0, B.y1, { fascia: WOOD, edge: '#c1c0b9', floor: '#7d6a55', seam: WOOD_LINE }), slab(B.d0, T.wall, B.d0 + 0.08, B.b, B.y0, B.y1, WOOD), ...pickets(K, [[X(d0), T.wall + 0.1], [X(d0), b], [X(2.1), b], [X(4.1), b], [X(d1), b], [X(d1), T.wall + 0.1]], y, 1.32, WOOD, { pitch: 0.18, width: 0.13, post: 0.07, caps: WOOD_LINE }),
    ...[0.48, 2.1, 5.85].map((d) => slab(d - 0.1, b - 0.08, d + 0.1, b + 0.12, f, B.y0, WOOD)), slab(0.3, T.wall - 0.05, B.d1, B.b, 0, f - 0.08, '#6d5a4b'), slab(0.28, T.wall - 0.05, B.d1 + 0.03, B.b + 0.02, f - 0.08, f, '#86684a'), ...h.flight(...h.span(s[0], s[1]), B.b + 0.02, f, 4, 0.3, '#86684a', '#9a7b59'), rail(s[0] - 0.02), rail(s[1] + 0.02),
    ...[s[0] - 0.02, s[1] + 0.02].map((d) => slab(d - 0.06, 5.66, d + 0.06, 5.78, 0, 1.12, WOOD)), ...nearOnly([...houseNumber(h.frontOf(2.0, 2.2, b + 0.12).F, 0.1, 2.3, 0.15, '75', '#3a2616', 0.015)]), ...K.fence([[X(2.25), b, f], [X(5.7), b, f]], 0.85, IRON, { pitch: 0.13, width: 0.02, thick: 0.02, rail: 0.04 }),
  ];
};
const rear = (): RoofPart[] => {
  const W = T.wing, N = h.backOf(W.d0, end, T.back), Q = h.backOf(W.d0, end, W.b), U = h.outside(end, T.back, T.wall), V = h.outside(end, W.b, T.back), y = W.top + 0.07, { b0, b1 } = T.deck;
  backWindows(h, N, [[4.6, 0.9, 6.9, 8.2]]); backWindows(h, Q, [[2.8, 0.9, 3.9, 5.2], [4.6, 0.9, 3.9, 5.2], [2.8, 1.1, 0.9, 2.2]]); K.sash(U, -1.6, -0.7, 4.3, 5.8); K.sash(U, -5.6, -4.7, 4.3, 5.8); K.sash(U, -9.8, -8.9, 4.3, 5.8); K.sash(U, -5.6, -4.7, 1.2, 2.6); K.sash(V, -15.2, -14.3, 3.9, 5.2); K.sash(V, -19.4, -18.5, 3.9, 5.2);
  return [
    ...K.door(N, X(2.9), X(3.8), y, 8.3, { frame: WHITE, leaf: '#a9b0b4', panes: [[0.2, 0.36, 0.8, 0.92]] }), slab(W.d0 + 0.1, b0, end - 0.1, b1 + 0.1, y - 0.02, y + 0.1, '#96633e'), ...pickets(K, [[X(W.d0 + 0.15), b1], [X(W.d0 + 0.15), b0 + 0.05], [X(end - 0.15), b0 + 0.05], [X(end - 0.15), b1]], y + 0.1, 0.95, '#8d5a36', { pitch: 0.2, width: 0.13 }),
    ...K.door(Q, X(4.7), X(5.6), 0.02, 2.1, { frame: WHITE, leaf: '#6d6f6c', panes: [[0.2, 0.5, 0.8, 0.92]] }),
  ];
};
const yard = (): RoofPart[] => [slab(0.7, 6.25, 1.9, 9.42, 0, 0.12, '#8d877b'), K.bed(X(4.8), 6.4), ...wireFence(K, [[X(end), 9.12], [X(2.0), 9.12]], 1.1), ...wireFence(K, [[X(0.65), 9.12], [X(0.1), 9.12]], 1.1), ...K.boards([X(end + 2.9), 1.6], [X(end + 0.1), 1.6], 2.0, '#8b6a4a', '#66492f'), ...dustbin(K, X(5.2), 5.1, '#26364a')];

export default {
  osm: SO_75.osm, name: '75 Baldwin Street',
  style: 'blank', wall: BRICK, roof: SLATE, trim: WHITE, glass: GLASS, surface: 'brick', mortar: SEAM,
  doors: [{ wall: K.ab(X(1.24), T.wall), width: 0.85, height: 2.8, shape: 'rect' }],
  roofParts: [...front(), ...roofs(), ...stack(), ...porch(), ...rear(), ...yard(), ...K.joinery()],
} satisfies BuildingProfile;
