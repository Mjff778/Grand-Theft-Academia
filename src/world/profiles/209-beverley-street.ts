import type { BuildingProfile, RoofPart } from '../appearance/profile.ts';
import { GLASS, nearOnly, range, shrub } from './kit/baldwin-north-pieces.ts';
import { houseNumber } from './kit/baldwin-south-pieces.ts';
import { F209, NO_209, PAIR_211 as P, REAR_209 as R } from './kit/beverley-east-south-plan.ts';
import { BOARD, FLOOR, frettedHalf, RED, SEAM, TILES } from './kit/beverley-fretted.ts';
import { EARTH, yards } from './kit/beverley-west-pieces.ts';
import { deck } from './kit/spadina-willcocks-bays.ts';

const CAP = '#97948d', STEP = '#94918a', RAW = '#85705a', PIER = '#7f4335', EAVE = '#463833';
const T = frettedHalf(NO_209, F209), { K, M, B, hi } = T, { slab } = K, b = P.porch, w = P.wall, l = P.party, r = 123.6;
const front = (): RoofPart[] => [
  ...T.windows(FLOOR, '#5a4a43'), ...T.fret(false), ...(K.sash(M, 117.75, 118.55, 4.75, 6.3, { frame: BOARD }), []), ...K.door(M, 117.95, 118.95, FLOOR, 2.95, { frame: BOARD, leaf: '#bfbdb6', panes: [[0.32, 0.5, 0.68, 0.78]], light: 0.4, knob: 'r' }), ...houseNumber(M.F, M.s(119.2), 2.1, 0.13, '209', '#c9c6bd', 0.02), ...K.pipe(M, 123.85, 0.3, 7.5, BOARD, 0.3),
];
const porch = (): RoofPart[] => {
  const cols = [118.0, 119.62, 123.2], pier = (a: number): RoofPart[] => [K.block4(a - 0.24, b - 0.3, a + 0.24, b + 0.18, 0, 1.36, PIER, 'brick', SEAM), slab(a - 0.3, b - 0.36, a + 0.3, b + 0.24, 1.36, 1.46, CAP), slab(a - 0.12, b - 0.18, a + 0.12, b + 0.06, 1.46, 3.36, BOARD), ...nearOnly([slab(a - 0.16, b - 0.22, a + 0.16, b + 0.1, 3.26, 3.36, BOARD), slab(a - 0.15, b - 0.21, a + 0.15, b + 0.09, 1.46, 1.56, BOARD)])];
  return [
    slab(l, w, r, b + 0.1, 0, FLOOR - 0.05, '#6d6259'), slab(l, w, r + 0.04, b + 0.14, FLOOR - 0.06, FLOOR, STEP), ...cols.flatMap(pier), slab(l + 0.3, b - 0.18, r, b + 0.06, 3.36, 3.8, BOARD), slab(r - 0.16, w, r, b, 3.36, 3.8, BOARD), slab(l, w, r, b - 0.15, 3.7, 3.76, '#a6a9ad'),
    slab(l, w, r + 0.3, b + 0.34, 3.8, 4.0, EAVE), slab(l, w, r + 0.22, b + 0.26, 4.0, 4.08, '#504a46'),
    ...K.fence([[l + 0.12, w + 0.15, 4.08], [l + 0.12, b - 0.1, 4.08], [r - 0.1, b - 0.1, 4.08], [r - 0.1, w + 0.15, 4.08]], 1.08, RAW, { pitch: 0.19, width: 0.06, thick: 0.04, rail: 0.1 }), slab(120.9, b + 0.1, 121.06, b + 0.26, 0, 3.8, '#80613f'),
    ...[117.62, 119.5].flatMap((a) => [K.block4(a - 0.18, b + 0.18, a + 0.18, 0.3, 0, 0.62, PIER, 'brick', SEAM), slab(a - 0.22, b + 0.16, a + 0.22, 0.34, 0.62, 0.72, CAP)]), ...K.flight(117.84, 119.28, b + 0.14, FLOOR, 3, 0.34, STEP, '#a5a29a'), ...K.fence([[119.9, b, FLOOR], [122.95, b, FLOOR]], 0.85, RAW, { pitch: 0.2, width: 0.07, thick: 0.04, rail: 0.1 }),
    ...nearOnly(range(16).map((i) => slab(119.95 + i * 0.19, b + 0.11, 120.0 + i * 0.19, b + 0.14, 0.08, 0.46, '#8a7d6c'))), ...shrub(K, 122.4, -0.1, 0.7, 1.9, 2090, ['#4e6a34', '#617f42', '#3c5328']), ...shrub(K, 120.4, 0.1, 0.42, 0.7, 2091, ['#66803f', '#7b9450', '#4f6431']), ...shrub(K, 121.3, 0.35, 0.36, 0.5, 2092, ['#66803f', '#7b9450', '#4f6431']), slab(119.75, 0.68, 123.7, 0.76, 0, 0.26, '#8f8a80'),
  ];
};
const rest = (): RoofPart[] => {
  const W = K.lift(K.back(R.a0, R.a1, R.b), 0.1), O = K.lift(K.east(hi, P.back, w), 0.09); for (const a of [119.0, 122.0]) for (const [y0, y1] of [[1.2, 2.9], [4.9, 6.6]] as const) K.sash(W, a - 0.45, a + 0.45, y0, y1); K.sash(B, 120.2, 121.0, 8.15, 8.3, { rail: 0 });
  for (const c of [-9.4, -13.0]) for (const [y0, y1] of [[1.7, 3.3], [4.9, 6.5]] as const) K.sash(O, c - 0.4, c + 0.4, y0, y1);
  return [...deck(K, R.a0, R.b, R.a1, P.back, R.y, '#6f6e6b', '#5c4a42', 0.12), ...K.stack(123.4, -7.1, 0.62, 0.62, 9.6, 13.3, PIER, SEAM, PIER, 1)];
};
export default {
  osm: NO_209.osm, name: '209 Beverley Street', style: 'blank', wall: RED, roof: TILES, trim: BOARD, glass: GLASS, surface: 'painted-brick', mortar: SEAM,
  doors: [{ wall: K.ab(118.45, w), width: 0.95, height: 2.1, shape: 'rect' }], roofParts: [...T.roof(), ...front(), ...porch(), ...rest(), ...yards(K, NO_209, ['#8f8b83', EARTH]), ...K.joinery()],
} satisfies BuildingProfile;
