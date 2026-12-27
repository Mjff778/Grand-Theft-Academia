import type { BuildingProfile, RoofPart } from '../appearance/profile.ts';
import { GLASS, IRON, nearOnly, range, shrub, WHITE } from './kit/baldwin-north-pieces.ts';
import { houseNumber } from './kit/baldwin-south-pieces.ts';
import { NO_229, T229 as H, TERRACE as T } from './kit/beverley-east-south-plan.ts';
import { terraceKit } from './kit/beverley-mansards.ts';
import { yards } from './kit/beverley-west-pieces.ts';

const RED = '#84412d', SEAM = '#713a29', SLATE = '#444a51', EDGE = '#33383e', SHINGLE = '#36373a', LINE = '#2a2b2d', PALE = '#c3c0b6', FLOOR = '#99968e', FIRE = '#6d4537';
const K = terraceKit(NO_229, H, { brick: RED, mortar: SEAM, frame: WHITE, sill: WHITE, surface: 'painted-brick', shade: '#4d241c', tiles: SHINGLE, line: LINE, trim: PALE, cap: '#4b4a48', eave: 7.15, flat: '#77787a', rim: '#8e8b84' }), { slab, hull, F } = K, { near, mid, far } = K.bay!, f = T.floor;

const dormer = (p: number, q: number): RoofPart[] => {
  K.sash(K.front(p, q, -5.04), p, q, 8.24, 9.5, { frame: PALE, sill: PALE });
  return [slab(p - 0.17, -6.2, q + 0.17, -5.18, 7.95, 9.78, SHINGLE), K.on(K.front(p, q, -5.18), p - 0.12, q + 0.12, 8.12, 9.72, 0.04, PALE), slab(p - 0.26, -6.2, q + 0.26, -4.92, 9.74, 9.92, PALE), slab(p - 0.28, -6.2, q + 0.28, -4.9, 9.92, 9.97, '#55534f')];
};
const front = (): RoofPart[] => [
  ...K.mansard([53.15, 54.25, 55.35, 56.5, 57.6, 58.7], { string: 6.5 }), ...dormer(54.21, 55.08), ...dormer(57.04, 57.89), ...K.fire(-1, FIRE, '#8d8a82', 11.3), K.stack(58.95, -7.3, 0.5, 1.3, 10.8, 12.0, FIRE, '#59382d', '#8d8a82', 2),
  ...K.tall(F, 53.67, 54.83, 4.47, 6.08, { rise: 0.03, sill: '#b9b6ae' }), (K.sash(F, 56.19, 57.64, 4.47, 6.08, { rail: 0, lights: 2, sill: '#b9b6ae' }), []),
  K.coat(0, 4.12, 0.08, SLATE, 'painted-brick', '#3b4147'), K.bayCoat(0, 3.3, 0.05, SLATE, 'painted-brick', '#3b4147'), ...K.tall(mid, 56.44, 57.5, 0.95, 2.72, { rise: 0.16, frame: '#8f9195', sill: EDGE }), (K.sash(near, 0.24, 0.72, 0.95, 2.75, { frame: '#8f9195', sill: EDGE }), K.sash(far, 0.24, 0.72, 0.95, 2.75, { frame: '#8f9195', sill: EDGE }), []),
  ...K.door(F, 53.65, 55.15, f, 2.8, { frame: EDGE, leaf: '#4c2320', panes: [[0.16, 0.5, 0.84, 0.92]], light: 0.55, knob: 'l' }), ...houseNumber(F.F, F.s(55.38), 2.05, 0.13, '229', '#c9c6bb', 0.02), ...nearOnly([K.on(F, 55.27, 55.52, 1.45, 1.72, 0.12, '#1f2123')]),
].flat();
const porch = (): RoofPart[] => [
  ...K.porch({ b: -1.85, y: 3.72, high: 4.12, beam: 3.18, at: -2.1, trim: SLATE, roof: '#3b3c3e', line: '#2f3032', floor: [f, FLOOR, '#77746c'], lining: '#5a6067', edge: 0.28 }),
  ...[53.12, 55.35, 58.6].flatMap((a, i) => [slab(a - 0.07, -2.17, a + 0.07, -2.03, f, 3.2, EDGE), ...(i ? K.pier(a - 0.24, a + 0.24, -2.1, 1.3, SLATE, '#5d6369', 'painted-brick', '#3b4147') : [])]),
  slab(53.02, -5.1, 53.12, -2.2, f, 1.45, SLATE), slab(53.02, -5.1, 53.12, -2.2, 2.75, 3.2, SLATE), ...nearOnly([...range(6).map((i) => slab(53.04, -5.1 + i * 0.57, 53.1, -5.04 + i * 0.57, 1.4, 2.8, EDGE)), slab(53.04, -5.1, 53.1, -2.2, 2.06, 2.12, EDGE)]),
  ...K.fence([[55.6, -2.1, f], [58.35, -2.1, f]], 0.85, IRON, { pitch: 0.13 }), ...K.flight(53.45, 55.05, -1.76, f, 2, 0.32, '#8f8b82'),
];
const rest = (): RoofPart[] => {
  const S = K.lift(K.west(H.a0, T.back, T.wall), 0.09); for (const b of [-8.2, -12.6]) for (const [y0, y1] of [[1.5, 3.1], [4.6, 6.2]] as const) K.sash(S, b - 0.42, b + 0.42, y0, y1);
  const W = H.wing, B = K.lift(K.back(H.a0, W.a1, W.b), 0.1);
  for (const y of [0.4, 2.65, 4.85]) K.sash(B, 53.7, 56.6, y, y + 1.85, { rail: 0, lights: 3, sill: false, frame: '#5a5d60' });
  return [
    ...K.flat(), ...K.wing(H.a0, W.a1, W.b, T.back, W.y, { coat: ['#8b857a', 'stucco'] }), K.course([[H.a0, T.back], [H.a0, T.wall]], 0, 11.1, 0.06, '#6f4a3b', 'brick', '#5d3f33'),
    ...shrub(K, 53.35, 0.8, 0.42, 0.9, 2290), ...shrub(K, 58.45, 0.7, 0.45, 1.2, 2291, ['#8a9270', '#6f7c55', '#4d5a3a']), hull('#6c675d', [52.95, -1.4, 0.1], [53.75, -1.4, 0.1], [52.95, 1.4, 0.1], [53.75, 1.4, 0.1], [53.0, -1.3, 0.16], [53.7, -1.3, 0.16], [53.0, 1.3, 0.16], [53.7, 1.3, 0.16]),
  ];
};
export default {
  osm: NO_229.osm, name: '229 Beverley Street', style: 'blank', wall: RED, roof: '#77787a', trim: PALE, glass: GLASS, surface: 'painted-brick', mortar: SEAM,
  doors: [{ wall: K.ab(54.4, T.wall), width: 1.2, height: 2.1, shape: 'rect' }], roofParts: [...front(), ...porch(), ...rest(), ...yards(K, NO_229, ['#928b83']), ...K.joinery()],
} satisfies BuildingProfile;
