import type { BuildingProfile, RoofPart } from '../appearance/profile.ts';
import { GLASS, IRON, nearOnly, painted, shrub, WHITE } from './kit/baldwin-north-pieces.ts';
import { disc } from './kit/baldwin-north-pieces.ts';
import { houseNumber } from './kit/baldwin-south-pieces.ts';
import { turned } from './kit/baldwin-north-gables.ts';
import { NO_223, T223 as H, TERRACE as T } from './kit/beverley-east-south-plan.ts';
import { terraceKit } from './kit/beverley-mansards.ts';
import { EARTH } from './kit/beverley-west-pieces.ts';

const BLUE = '#6f767b', SEAM = '#60676c', SHINGLE = '#494b4e', LINE = '#3a3c3e', BOARD = '#c9c9c4', RED = '#7f3a2e', PORCH = '#4a4c4f', IN = '#434e58';
const K = terraceKit(NO_223, H, { brick: BLUE, mortar: SEAM, frame: WHITE, sill: WHITE, surface: 'painted-brick', shade: '#3e464e', tiles: SHINGLE, line: LINE, trim: BOARD, cap: '#5a5957', eave: 7.52, flat: '#6e6e6c', rim: '#8b8982' }), { slab, F } = K, { near, mid, far } = K.bay!, f = 0.16;
const front = (): RoofPart[] => [
  ...K.mansard([70.75, 71.95, 73.2, 74.4, 75.65], { tall: 0.5, string: 6.86 }), ...K.round(71.83, 0.54, 8.2, 9.8, 10.42, { pane: 0.35 }), ...K.round(74.65, 0.54, 8.2, 9.8, 10.42, { pane: 0.35 }),
  ...[[71.54, 72.06], [72.44, 72.99], [74.64, 75.52]].flatMap(([p, q]) => K.tall(F, p!, q!, 4.55, 6.2, { rise: 0.15 })), ...K.tall(mid, 71.75, 72.65, 0.65, 2.75, { rise: 0.15 }), ...(K.sash(near, 0.24, 0.72, 0.65, 2.8), K.sash(far, 0.24, 0.72, 0.65, 2.8), []),
  K.coat(0, 4.0, 0.075, IN, 'painted-brick', '#3b454e'), K.bayCoat(0, 3.3, 0.045, IN, 'painted-brick', '#3b454e'), ...K.door(F, 74.55, 75.5, f, 2.8, { frame: '#8d9399', leaf: '#33393f', panes: [[0.18, 0.45, 0.82, 0.92]], light: 0.5, knob: 'l' }),
];
const porch = (): RoofPart[] => [
  ...K.porch({ b: -1.75, y: 3.38, high: 4.25, beam: 2.9, at: -2.1, trim: BOARD, roof: PORCH, line: '#3b3d3f', floor: [f, RED, '#7a756c'], lining: '#aeb6c4', edge: 0.16 }), ...K.pediment(76.2, 73.8, 78.6, 3.42, 4.62, -1.62, { tiles: PORCH, line: '#3b3d3f', face: BOARD, seam: '#adada7', trim: WHITE }),
  ...K.pier(73.65, 74.35, -2.1, 1.42, '#6d7984', '#a5a9ab', 'painted-brick', SEAM), ...[73.85, 74.17].flatMap((a) => turned(K, a, -2.1, [[1.4, 0.1], [1.5, 0.075], [2.75, 0.065], [2.82, 0.1], [2.92, 0.1]], WHITE, 8)), slab(70.45, -2.2, 70.62, -2.02, f, 2.92, BOARD),
  ...nearOnly([...painted(K.front(73.65, 74.35, -1.75).F, [disc(0.35, 0.95, 0.19, 12)], '#d6d4cc', 0.02), ...houseNumber(K.front(73.65, 74.35, -1.75).F, 0.35, 0.89, 0.12, '223', '#2b2d30', 0.03)]),
  ...K.fence([[70.65, -2.1, f], [73.6, -2.1, f]], 0.9, IRON, { pitch: 0.13 }), slab(70.4, -1.8, 75.95, -1.7, 0, f + 0.02, RED), ...K.pipe(K.lift(K.front(70.4, 76, -1.75), 0.02), 70.5, 0.1, 3.2, WHITE),
];
const rest = (): RoofPart[] => {
  const W = H.wing;
  return [
    ...K.flat(), ...K.fire(1, '#6b4436', '#8d8a82', 11.5, 0.2), ...K.wing(W.a0, H.a1, W.b, T.back, W.y, { at: [73.7], rows: [[6.0, 7.9]], wide: 1.7, coat: ['#8a8a86', 'siding'] }), ...K.wing(W.a0, H.a1, W.end, W.b, W.low, { flat: '#84725c', rim: '#6f5f4c', at: [72.7, 74.8], rows: [[1.0, 2.6], [3.5, 5.0]], coat: ['#8a8a86', 'siding'] }),
    ...K.fence([[W.a0, W.b, W.low], [W.a0, W.end, W.low], [H.a1, W.end, W.low], [H.a1, W.b, W.low]], 1.05, '#7d6c57', { pitch: 0.16, width: 0.05, rail: 0.08 }),
    K.paving(73.75, -1.6, 74.75, 0.55, '#8f8b83', 0.05), ...K.fence([[70.5, 1.0, 0.05], [73.5, 1.0, 0.05]], 1.15, IRON, { pitch: 0.12 }), ...K.fence([[73.5, 1.0, 0.05], [73.5, -1.6, 0.1]], 1.15, IRON, { pitch: 0.12 }), ...shrub(K, 71.0, 0.2, 0.55, 1.3, 2230), ...shrub(K, 72.9, -0.6, 0.5, 1.5, 2231, ['#4f6b33', '#5f7d3e', '#3c5228']), K.paving(70.5, -1.6, 73.45, 0.95, EARTH, 0.05),
  ];
};
export default {
  osm: NO_223.osm, name: '223 Beverley Street', style: 'blank', wall: BLUE, roof: '#6e6e6c', trim: BOARD, glass: GLASS, surface: 'painted-brick', mortar: SEAM,
  doors: [{ wall: K.ab(75.02, T.wall), width: 0.95, height: 2.05, shape: 'rect' }], roofParts: [...front(), ...porch(), ...rest(), ...K.joinery()],
} satisfies BuildingProfile;
