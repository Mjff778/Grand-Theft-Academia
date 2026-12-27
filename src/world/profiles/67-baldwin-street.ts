import type { BuildingProfile, RoofPart } from '../appearance/profile.ts';
import { GLASS, IRON, nearOnly, WHITE, type P3 } from './kit/baldwin-north-pieces.ts';
import { lowRoof, pickets } from './kit/baldwin-south-east.ts';
import { BRICK, CREAM, hippedHouse, SEAM } from './kit/baldwin-south-end-hipped.ts';
import { PAIR_67 as T, SO_67 } from './kit/baldwin-south-end-plan.ts';
import { dustbin, houseNumber } from './kit/baldwin-south-pieces.ts';

const f = T.porch.floor;
const h = hippedHouse(SO_67, 1, { boards: '#a9abad', groove: '#85878a', tiles: '#484c51', line: '#363a3f', low: { tiles: '#3e4144', line: '#2e3033' } }), { K, X, H, slab, wall, end } = h, o = { rail: 0.5, sill: '#8f8a80' };

const ground = (): RoofPart[] => {
  K.sash(wall, X(0.42), X(1.4), 2.0, 3.72, o); K.sash(wall, X(2.0), X(2.8), 2.0, 3.72, o);
  return [
    ...K.door(wall, X(3.58), X(4.36), f, 3.44, { frame: '#44525c', leaf: '#55656f', panes: [[0.2, 0.3, 0.8, 0.92]], knob: 'l' }), ...nearOnly([K.on(wall, X(3.05), X(3.42), 2.15, 2.32, 0.14, '#b9bab6'), K.on(wall, X(0.12), X(0.4), f + 0.4, 2.6, 0.08, '#3a2c25'), K.on(wall, X(0.17), X(0.35), 2.0, 2.4, 0.09, '#a8663a'), ...houseNumber(wall.F, wall.s(X(4.75)), 3.05, 0.17, '67', '#b9b4a5', 0.03)]),
    ...pickets(K, [[X(0.2), T.porch.post], [X(2.6), T.porch.post]], f, 0.68, CREAM, { pitch: 0.17, width: 0.09, post: 0.04 }), H('#9b7d5c', ...[0, 0.05].flatMap((t): P3[] => [[0.05, T.porch.b - 0.06 + t, 0.1], [2.9, T.porch.b - 0.06 + t, 0.1], [2.9, T.porch.b - 0.06 + t, f - 0.12], [0.05, T.porch.b - 0.06 + t, f - 0.12]])),
    ...nearOnly([H('#c1c0b8', [3.0, 3.2, f + 0.35], [3.5, 3.2, f + 0.35], [3.0, 3.7, f + 0.4], [3.5, 3.7, f + 0.4], [3.0, 3.1, f + 0.95], [3.5, 3.1, f + 0.95])]),
  ];
};
const yard = (): RoofPart[] => [
  ...lowRoof(h.h, 0.4, T.tail.d, T.tail.b, T.back, T.tail.top + 0.03, '#5b5d5e', '#a9a8a1'), slab(3.1, 6.35, 4.5, 9.42, 0, 0.12, '#98938a'), K.bed(X(1.4), 7.2), ...K.fence([[X(0), 9.05, 0.02], [X(1.45), 9.05, 0.02], [X(2.95), 9.05, 0.02]], 1.25, IRON, { pitch: 0.13, width: 0.025, thick: 0.02, rail: 0.05 }), ...[1.45, 3.0].flatMap((d) => [slab(d - 0.05, 9.0, d + 0.05, 9.1, 0, 1.45, '#8f86a3'), H('#8f86a3', ...([[-0.05, 0], [0.05, 0], [0, -0.05], [0, 0.05]] as const).map(([u, v]): P3 => [d + u, 9.05 + v, 1.45]), [d, 9.05, 1.62])]),
  slab(1.75, 5.35, 2.4, 6.0, 0.05, 0.75, '#77797a'), ...dustbin(K, X(2.75), 5.7, '#3a7a3c'), ...dustbin(K, X(0.6), 5.7, '#26364a'),
];

export default {
  osm: SO_67.osm, name: '67 Baldwin Street',
  style: 'blank', wall: BRICK, roof: '#484c51', trim: WHITE, glass: GLASS, surface: 'brick', mortar: SEAM,
  doors: [{ wall: K.ab(X(3.97), T.wall), width: 0.75, height: 3.4, shape: 'rect' }],
  roofParts: [...h.roof(), ...h.dormer(), ...h.oriel(), ...h.porch([0, ...T.posts[1]], '#6d5a4b'), ...ground(), ...h.rear(), ...yard(), ...K.pipe(wall, X(end - 0.1), 5.0, 7.1, '#a9abad'), ...K.joinery()],
} satisfies BuildingProfile;
