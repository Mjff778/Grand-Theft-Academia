import type { BuildingProfile, RoofPart } from '../appearance/profile.ts';
import { CONCRETE, GLASS, houseKit, nearOnly, range, shrub } from './kit/baldwin-north-pieces.ts';
import { carved, turned } from './kit/baldwin-north-gables.ts';
import { dustbin } from './kit/baldwin-south-pieces.ts';
import { gabledKit, spindles, type Skin } from './kit/huron-gabled.ts';
import { bayLights, filling, front, gableFace } from './kit/ross-gables.ts';
import { H5 as H, NO_5 } from './kit/ross-street-plan.ts';
import { slatted } from './kit/spadina-crescent-pieces.ts';

const BRICK = '#83503f', SEAM = '#714335', RED = '#823a33', RED_LINE = '#6f312b', WHITE = '#cbc9c2', STONE = '#c3c0b7', BROWN = '#574439', SHINGLE = '#66503f', SCALE = '#7d3b2f', GREEN = '#5a675a', GREEN_LINE = '#4b574c', TILES = '#6b5546', TILES_LINE = '#5a473a', WOOD = '#6a4c3b';
const RED_COAT: Skin = { colour: RED, kind: 'painted-brick', mortar: RED_LINE }, COAT: Skin = { colour: BRICK, kind: 'brick', mortar: SEAM };
const T = gabledKit(NO_5, { brick: BRICK, mortar: SEAM, frame: BROWN, sill: STONE, shade: '#43251d' }, H.S), W = houseKit(NO_5, { brick: RED, mortar: RED_LINE, frame: WHITE, sill: STONE, shade: '#451d19' }), { K } = T, { slab } = K, w = H.wall, P = H.party, f = H.floor, F = K.lift(K.front(H.a0, H.a1, w), 0.13), green = { tiles: GREEN, line: GREEN_LINE }, brown = { tiles: TILES, line: TILES_LINE };

const side = (i: 0 | 1): RoofPart[] => {
  const g = H.gables[i], q = H.bays[i]!, b = q[1]![1] - 0.02, Q = i ? K : W, trim = i ? BROWN : WHITE, own = i ? COAT : RED_COAT, M = gableFace(K, g, b), c = (q[1]![0] + q[2]![0]) / 2, k = g.half / 2.3;
  Q.sash(M, g.a - 0.64, g.a - 0.04, 8.75, 9.6, { sill: false, rail: 0 }); Q.sash(M, g.a + 0.04, g.a + 0.64, 8.75, 9.6, { sill: false, rail: 0 });
  return [
    ...front(T, i ? P : H.a0, i ? H.a1 : P, w, q, 7.0, 7.62, own), ...bayLights(Q, q, [[1.6, 3.62], [5.15, 7.08]], { half: 0.55, side: 0.33, at: c, frame: i ? BROWN : WHITE, sill: false }), ...([[1.38, 1.58], [3.66, 3.9], [4.92, 5.13], [7.12, 7.34]] as const).map(([y0, y1]) => K.course(q, y0, y1, 0.13, STONE)),
    ...T.crest(g, b, i ? brown : green, { board: i ? BROWN : WHITE, deep: 0.24, over: 0.55, fill: { colour: i ? SHINGLE : RED, kind: 'fishscale', mortar: i ? '#56432f' : RED_LINE }, ledge: trim }), filling(K, g, b, 10.05, 11.5, i ? SHINGLE : SCALE, { out: 0.05 }), filling(K, g, b, 9.86, 10.06, trim, { out: 0.12, edge: 0.26 }),
    K.on(M, g.a - 0.95, g.a + 0.95, 8.5, 9.86, 0.02, trim), K.on(M, g.a - 1.1, g.a + 1.1, 8.38, 8.54, 0.12, trim), ...([-1, 1] as const).flatMap((j) => nearOnly([K.on(M, g.a + j * 0.82 - 0.07, g.a + j * 0.82 + 0.07, 8.54, 9.86, 0.09, trim), ...turned(K, g.a + j * 1.25, b + 0.12, [[8.55, 0.09], [8.7, 0.16], [8.86, 0.1]], trim, 6)])),
    ...carved(K.lift(M, 0.3).F, M.s(g.a), g, 0.24, [[1.05 * k, 3.6], [1.35 * k, 3.45], [1.7 * k, 3.72], [2.0 * k, 4.05], [2.2 * k, 4.2]], 0, 0.08, trim), ...nearOnly([K.on(M, g.a - 0.5, g.a + 0.5, 7.85, 8.25, 0.03, i ? '#6d5a45' : '#b7b3a8'), ...[4.2, 4.6].map((y) => K.on(K.lift(K.front(q[1]![0], q[2]![0], q[1]![1]), 0.09), c - 0.55, c + 0.55, y - 0.02, y + 0.2, 0.03, i ? '#6a3a2f' : '#a19688'))]),
  ];
};
const porch = (): RoofPart[] => {
  const { a0, a1, b } = H.porch, e = b + 0.25, m = -70.75;
  W.sash(F, -72.1, -71.3, 5.05, 6.95); K.sash(F, -70.05, -69.25, 5.05, 6.95);
  return [
    ...W.door(F, -72.2, -71.2, f, 3.7, { frame: '#a9a497', leaf: '#b08f33', panes: [[0.16, 0.55, 0.32, 0.92], [0.42, 0.55, 0.58, 0.92], [0.68, 0.55, 0.84, 0.92]], light: 0.45, knob: 'r' }), ...K.door(F, -70.2, -69.2, f, 3.6, { frame: BROWN, leaf: '#4d3a30', panes: [[0.2, 0.45, 0.8, 0.92]], light: 0.45, knob: 'l' }),
    ...K.slope([[a0, e, 3.55], [m, e, 3.55], [m, w, 4.35], [a0, w, 4.35]], GREEN, GREEN_LINE, 0.08), ...K.slope([[m, e, 3.55], [a1, e, 3.55], [a1, w, 4.35], [m, w, 4.35]], TILES, TILES_LINE, 0.08), slab(a0, e - 0.06, a1, e + 0.02, 3.36, 3.54, BROWN), slab(a0 + 0.05, w, a1 - 0.05, e - 0.05, 3.38, 3.44, '#8d8a80'),
    ...K.pitched('b', m, m - 1.0, m + 1.0, b - 1.2, e + 0.08, 4.5, 3.62, GREEN, GREEN_LINE, { thick: 0.07, pitch: 0.17 }), ...K.barge(m - 1.0, m + 1.0, 3.62, [m, 4.5], e + 0.12, BROWN, 0.14, 0.05), K.hull('#8a5a47', [m - 0.85, e, 3.6], [m + 0.85, e, 3.6], [m, e, 4.36], [m - 0.85, e - 0.2, 3.6], [m + 0.85, e - 0.2, 3.6], [m, e - 0.2, 4.36]),
    slab(a0, w, a1, b, 0, f, '#8b867b'), ...[a0 + 0.12, a1 - 0.12].map((a) => slab(a - 0.06, b - 0.16, a + 0.06, b - 0.04, f, 3.38, '#6f3029')), slab(m - 0.05, w + 0.1, m + 0.05, b - 0.05, f, 3.4, '#5e3a31'), ...spindles(K, a0 + 0.2, a0 + 0.62, b - 0.1, f + 0.1, f + 0.85, '#7d362e'),
    ...K.flight(-72.05, -69.0, b, f, 4, 0.31, '#9b958a', '#a7a196'), ...[-72.05, -69.0].flatMap((a) => K.fence([[a, b, f], [a, b + 0.95, 0.15]], 0.88, a < -71 ? '#7d362e' : '#6a5a4b', { pitch: 0.14, width: 0.04 })),
  ];
};
const roof = (): RoofPart[] => {
  const back = H.S.back[0] + 0.3, [g, h] = H.gables, flat = { deck: '#5a5c5e', rim: '#8b8982' } as const, E = K.lift(K.east(H.a1, H.back, w), 0.09);
  T.lights(E, [[-14.0, 5.1, 6.7, 0.36], [-18.0, 5.1, 6.7, 0.36], [-16.0, 1.5, 3.1, 0.36]]);
  return [
    ...T.slopes(H.a0 - 0.14, P, w, green, WHITE, WHITE, [g.a - g.half, g.a + g.half, w + 0.1]), ...T.slopes(P, H.a1 + 0.14, w, brown, BROWN, WHITE, [h.a - h.half, h.a + h.half, w + 0.1]), ...T.end(H.a0, -1, back, w, COAT), ...T.end(H.a1, 1, back, w, COAT), ...T.rake(H.a0 - 0.14, -1, WHITE), ...T.rake(H.a1 + 0.14, 1, BROWN), T.skin([[H.a0, H.back], [H.a0, w]], 0, 7.1, COAT), T.skin([[H.a1, w], [H.a1, H.back]], 0, 7.1, COAT),
    ...K.stack(H.a0 + 0.35, -17.8, 0.5, 0.8, 9.4, 11.8, '#7d4a3a', '#6b3e31', '#6d6a63', 2), ...K.stack(H.a1 - 0.35, -15.4, 0.5, 0.8, 9.2, 11.8, '#7d4a3a', '#6b3e31', '#6d6a63', 2), ...T.vents([[-73.8, -19.0], [-68.4, -19.0]]),
    ...T.rear(-75.7, -66.0, -28.4, 7.3, COAT, { ...flat, from: -20.6, at: [-74.2, -72.0, -69.6, -67.4], rows: [[4.7, 6.3], [1.4, 3.0]] }), ...T.rear(-74.3, -66.8, -32.4, 4.2, { colour: '#7a6a58', kind: 'siding', mortar: '#69594a' }, { ...flat, from: -28.3, at: [-72.8, -70.6, -68.4], rows: [[1.6, 3.0]] }),
  ];
};
const yard = (): RoofPart[] => [
  K.paving(-71.9, -8.6, -70.7, -4.2, CONCRETE), ...slatted(K, [-70.45, -4.35], [-67.8, -4.35], 1.15, 7, WOOD), ...slatted(K, [-70.45, -6.4], [-70.45, -4.4], 1.15, 7, WOOD), ...nearOnly(range(2).flatMap((i) => dustbin(K, -69.8 + i * 0.75, -5.3))), ...K.boards([-74.8, -4.35], [-72.15, -4.35], 0.95, '#92846f', '#7b6e5c'), ...shrub(K, -74.6, -9.0, 0.7, 1.4, 501), ...shrub(K, -76.2, -9.0, 0.6, 1.0, 502, ['#4c5f35', '#5a6e40', '#3d4f2c']), ...shrub(K, -66.6, -9.1, 0.8, 1.0, 503), ...shrub(K, -65.2, -9.0, 0.6, 0.8, 504, ['#4c5f35', '#5a6e40', '#3d4f2c']),
];
export default {
  osm: NO_5.osm, name: '5 and 7 Ross Street', style: 'blank', wall: BRICK, roof: TILES, trim: STONE, glass: GLASS, surface: 'brick', mortar: SEAM,
  doors: [{ wall: K.ab(-71.7, w), width: 1.0, height: 3.7, shape: 'rect' }, { wall: K.ab(-69.7, w), width: 1.0, height: 3.6, shape: 'rect' }],
  roofParts: [...side(0), ...side(1), ...porch(), ...roof(), ...yard(), ...K.joinery(), ...W.joinery()],
} satisfies BuildingProfile;
