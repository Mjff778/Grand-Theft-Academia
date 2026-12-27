import type { BuildingProfile, RoofPart } from '../appearance/profile.ts';
import { GLASS, nearOnly, range, shrub, WHITE, type P3 } from './kit/baldwin-north-pieces.ts';
import { houseNumber } from './kit/baldwin-south-pieces.ts';
import { NO_221, T221 as H, TERRACE as T } from './kit/beverley-east-south-plan.ts';
import { terraceKit } from './kit/beverley-mansards.ts';
import { EARTH } from './kit/beverley-west-pieces.ts';

const PALE = '#c2c0b9', SEAM = '#aeaca4', METAL = '#64483d', RIB = '#523a31', BROWN = '#463229', TIMBER = '#7f5b3b', GROOVE = '#62452c', FRAME = '#c4b590';
const K = terraceKit(NO_221, H, { brick: PALE, mortar: SEAM, frame: '#3b2f29', sill: '#a5a39b', surface: 'painted-brick', shade: '#2f2521', tiles: METAL, line: RIB, trim: BROWN, cap: '#4d423c', eave: 7.48, flat: '#7b7b79', rim: '#8b8982' }), { slab, hull, F } = K, R = H.room, S = K.lift(K.front(R.a0, H.a1, R.b), 0.09);
const front = (): RoofPart[] => [
  ...K.mansard([76.3, 77.6, 79.0, 80.4, 81.5], { tall: 0.5, string: 6.8 }), ...K.round(77.64, 0.5, 8.2, 9.75, 10.45, { frame: '#3b2f29' }), ...K.round(80.2, 0.5, 8.2, 9.75, 10.45, { frame: '#3b2f29' }), ...K.fire(1, '#8b8880', '#6d6a63', 11.3),
  ...[[76.75, 77.6], [79.1, 79.7], [80.1, 80.68]].flatMap(([p, q]) => K.tall(F, p!, q!, 4.48, 6.2, { rise: 0.12, ring: SEAM })),
];
const room = (): RoofPart[] => {
  const slide = (p: number, q: number, n: number): void => { K.sash(S, p, q, 0.95, 2.22, { rail: 0, lights: n, frame: WHITE, sill: TIMBER }); K.sash(S, p, q, 2.36, 2.84, { rail: 0, lights: n, frame: FRAME, sill: false }); };
  slide(78.42, 79.78, 2); slide(79.88, 81.22, 2); K.sash(S, 77.16, 77.46, 0.9, 2.14, { rail: 0, frame: FRAME, sill: false }); K.sash(S, 76.12, 77.46, 2.28, 2.84, { rail: 0, lights: 3, frame: FRAME, sill: false });
  return [
    K.course([[R.a0, T.wall], [R.a0, R.b], [H.a1, R.b], [H.a1, T.wall]], 0, 3.06, 0.05, TIMBER), ...nearOnly(range(27).map((i) => 76.05 + i * 0.205).filter((a) => a > 77.05).map((a) => K.on(S, a, a + 0.014, 0.05, 0.8, 0.012, GROOVE, -0.02))),
    ...K.door(S, 76.05, 77.0, 0.1, 2.2, { frame: FRAME, leaf: '#c9c8c2', panes: [0, 1, 2].flatMap((i) => [0, 1, 2].map((j) => [0.2 + i * 0.21, 0.45 + j * 0.16, 0.38 + i * 0.21, 0.58 + j * 0.16] as const)), knob: 'r' }), slab(75.95, R.b + 0.05, 77.1, R.b + 0.5, 0, 0.1, '#8f8b83'),
    K.block4(77.52, R.b - 0.2, 78.2, R.b + 0.2, 0, 1.35, PALE, 'brick', SEAM), slab(77.47, R.b - 0.2, 78.25, R.b + 0.25, 1.35, 1.44, '#a5a39b'), K.block4(81.35, R.b - 0.4, 82.0, R.b + 0.18, 0, 3.05, PALE, 'brick', SEAM),
    slab(75.65, T.wall, 81.95, -1.8, 3.24, 3.36, BROWN), hull(METAL, ...([[78.45, -1.72], [81.98, -1.72], [78.45, -1.95], [81.98, -1.95]] as const).flatMap(([a, b]): P3[] => [[a, b, 3.36], [a, b - 0.12, 3.56]])), hull('#51443c', [75.65, -1.95, 3.5], [81.95, -1.95, 3.5], [75.65, T.wall, 3.85], [81.95, T.wall, 3.85], [75.65, T.wall, 3.3], [81.95, T.wall, 3.3], [75.65, -1.95, 3.3], [81.95, -1.95, 3.3]),
    ...nearOnly([...range(13).map((i) => slab(78.6 + i * 0.262, -1.8, 78.64 + i * 0.262, -1.7, 3.34, 3.5, RIB)), ...houseNumber(S.F, S.s(77.86), 1.9, 0.15, '221', '#2f2a26', 0.03)]),
  ];
};
const rest = (): RoofPart[] => {
  const W = H.wing, D = K.lift(K.east(H.a1, T.back, T.wall), 0.09); for (const b of [-8.0, -12.4]) for (const [y0, y1] of [[1.4, 3.0], [4.6, 6.2]] as const) K.sash(D, b - 0.4, b + 0.4, y0, y1);
  return [
    ...K.flat(), K.course([[H.a1, T.wall], [H.a1, T.back]], 0, 11.05, 0.06, '#7d5443', 'brick', '#6a493b'), ...K.wing(H.a0, W.a1, W.b, T.back, W.y, { flat: '#84725c', rim: '#6f5f4c', at: [78.3], rows: [[3.15, 5.2], [6.0, 7.7]], wide: 1.6, coat: ['#8f8c85', 'stucco'] }), ...K.fence([[H.a0 + 0.1, W.b + 0.1, W.y + 0.05], [W.a1 - 0.1, W.b + 0.1, W.y + 0.05], [W.a1 - 0.1, T.back - 0.1, W.y + 0.05]], 1.05, '#7d6c57', { pitch: 0.16, width: 0.05, rail: 0.08 }),
    ...K.wing(H.a0, W.a1, W.end, W.b, W.low, { flat: '#84725c', rim: '#b7b6b0', at: [77.4, 79.2], rows: [[0.9, 2.3]], wide: 1.3, coat: ['#b9b8b2', 'siding'] }), ...K.fence([[H.a0 + 0.1, W.b, W.low + 0.05], [H.a0 + 0.1, W.end + 0.1, W.low + 0.05], [W.a1 - 0.1, W.end + 0.1, W.low + 0.05], [W.a1 - 0.1, W.b, W.low + 0.05]], 1.05, '#7d6c57', { pitch: 0.16, width: 0.05, rail: 0.08 }),
    K.paving(76.3, -1.6, 77.3, 0.1, '#8b877e', 0.05), ...shrub(K, 80.5, -0.6, 0.7, 1.55, 2210, ['#3f5a2e', '#4d6b38', '#304724']), ...shrub(K, 78.3, -1.1, 0.7, 1.2, 2211, ['#55703a', '#668347', '#42592d']), K.paving(77.9, -1.6, 81.6, 0.6, EARTH, 0.05),
  ];
};
export default {
  osm: NO_221.osm, name: '221 Beverley Street', style: 'blank', wall: PALE, roof: '#7b7b79', trim: BROWN, glass: GLASS, surface: 'painted-brick', mortar: SEAM,
  doors: [{ wall: K.ab(76.5, R.b), width: 0.95, height: 2.05, shape: 'rect' }], roofParts: [...front(), ...room(), ...rest(), ...K.joinery()],
} satisfies BuildingProfile;
