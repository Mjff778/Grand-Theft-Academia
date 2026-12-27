import type { BuildingProfile, RoofPart } from '../appearance/profile.ts';
import { CONCRETE, GLASS, houseKit, nearOnly, range, shrub } from './kit/baldwin-north-pieces.ts';
import { dustbin, frieze, porchPost } from './kit/baldwin-south-pieces.ts';
import { pent } from './kit/cecil-south-row.ts';
import { gabledKit, spindles, type Skin } from './kit/huron-gabled.ts';
import { bayLights, filling, front, gableFace } from './kit/ross-gables.ts';
import { H1 as H, NO_1 } from './kit/ross-street-plan.ts';

const RED = '#86322c', SEAM = '#732a25', CREAM = '#b3ad9f', CREAM_LINE = '#a09a8d', WHITE = '#cdcbc4', TEAL = '#4f6b6c', TILES = '#6d6b66', LINE = '#5d5b57', FLAT = '#55585a', WOOD = '#94765a', BROWN = '#4d352a';
const RED_COAT: Skin = { colour: RED, kind: 'painted-brick', mortar: SEAM }, CREAM_COAT: Skin = { colour: CREAM, kind: 'painted-brick', mortar: CREAM_LINE }, BOARDED: Skin = { colour: '#b9b5a8', kind: 'siding', mortar: '#a39f93' };
const T = gabledKit(NO_1, { brick: RED, mortar: SEAM, frame: '#4a4d4f', sill: WHITE, shade: '#471a17' }, H.S), W = houseKit(NO_1, { brick: CREAM, mortar: CREAM_LINE, frame: '#5a5954', sill: '#c2bdb0', shade: '#6d685d' }), { K } = T, { slab } = K, w = H.wall, P = H.party, f = H.floor, F = K.lift(K.front(H.a0, H.a1, w), 0.13), tiles = { tiles: TILES, line: LINE }, [G3, G1] = H.gables, [B3, B1] = H.bays;

const fronts = (): RoofPart[] => {
  const gable = (g: typeof G1 | typeof G3, q: typeof B1, own: Skin, side: string, Q: typeof K, tint: string): RoofPart[] => {
    const b = q![1]![1] - 0.02; Q.sash(gableFace(K, g, b), g.a - 0.36, g.a + 0.36, 7.95, 9.25);
    return [...T.crest(g, b, tiles, { board: WHITE, deep: 0.3, over: 0.5, fill: own, ledge: false }), ...([-1, 1] as const).map((k) => K.hull(side, ...[b, b + 0.05].flatMap((v): [number, number, number][] => [[g.a + k * 0.82, v, 7.5], [g.a + k * 1.8, v, 7.5], [g.a + k * 0.82, v, 9.2]]))), filling(K, g, b, 10.0, 10.75, WHITE, { out: 0.06 }), filling(K, g, b, 9.72, 9.86, tint, { out: 0.05 }), ...nearOnly([-1, 1].map((k) => slab(g.a + k * 1.3 - 0.5, b, g.a + k * 1.3 + 0.5, b + 0.12, 7.45, 7.56, WHITE)))];
  };
  K.sash(F, -56.9, -56.05, 6.1, 6.85); W.sash(F, -58.75, -57.95, 4.95, 6.75);
  return [
    ...front(T, H.a0, P, w, B3, 7.1, 7.6, CREAM_COAT), ...front(T, P, H.a1, w, B1, 7.1, 7.6, RED_COAT), ...bayLights(W, B3!, [[1.2, 3.35], [4.85, 6.85]], { half: 0.5, side: 0.32, frame: '#5a5954', arch: [CREAM, '#c2bdb0'] }), ...bayLights(K, B1!, [[1.2, 3.35], [4.85, 6.85]], { half: 0.5, side: 0.32, frame: '#4a4d4f', arch: [RED, '#93403a'] }),
    ...gable(G3!, B3, CREAM_COAT, WHITE, W, CREAM), ...gable(G1!, B1, RED_COAT, TEAL, K, TEAL), ...nearOnly([-61.0, -53.6].map((a, i) => K.on(K.lift(K.front(a - 1, a + 1, -11.0), 0.09), a - 0.5, a + 0.5, 4.2, 4.5, 0.02, i ? '#6f2823' : '#9b9588'))),
    ...K.door(F, -58.85, -57.95, f, 3.5, { frame: '#a9a497', leaf: '#4b4f4d', panes: [[0.18, 0.4, 0.44, 0.93], [0.56, 0.4, 0.82, 0.93]], light: 0.4, knob: 'r' }), ...K.door(F, -57.05, -56.15, f, 3.5, { frame: '#5e2621', leaf: '#6e2b26', panes: [[0.2, 0.4, 0.8, 0.93]], light: 0.4, knob: 'l' }),
  ];
};
const porch = (): RoofPart[] => {
  const { a0, a1, b } = H.porch, S = K.lift(K.front(a0, a1, b), -0.1), post = [a0 + 0.15, -57.5, -55.8, a1 - 0.15];
  return [
    ...pent(K, a0 - 0.05, a1 + 0.05, w, b, 3.72, 4.2, { tiles: '#4f5052', line: '#434446' }, WHITE), slab(a0, w, a1, b, 0, f, '#8d8a80'), slab(-60.7, -11.0, a0 + 0.1, b, 0, f, '#8d8a80'), ...post.flatMap((a) => porchPost(K, a, b - 0.1, f, f + 0.85, 3.42, WHITE, 0.06)), ...post.slice(1).flatMap((q, i) => frieze(S, post[i]! + 0.08, q - 0.08, 3.12, 3.42, WHITE, { pitch: 0.09, bracket: 0.28 })),
    ...spindles(K, a0 + 0.25, -57.6, b - 0.1, f + 0.1, f + 0.85, WHITE), ...spindles(K, -57.4, -55.9, b - 0.1, f + 0.1, f + 0.85, WHITE), ...K.flight(-55.68, -54.42, b, f, 5, 0.3, '#a49c8c', '#b0a899'), ...K.flight(-60.65, -59.45, b, f, 5, 0.3, '#a49c8c', '#b0a899'), ...K.fence([[-59.5, b, f], [-59.5, b + 1.2, 0.2]], 0.88, WHITE, { pitch: 0.12, width: 0.03 }),
  ];
};
const behind = (): RoofPart[] => {
  const back = H.S.back[0] + 0.3, L = H.loft, V = H.veranda, E = K.lift(K.east(H.a1, -31, w), 0.09), l = K.lift(K.east(L.a1, L.b0, L.b1), 0.05), r = K.lift(K.back(V.a0, V.a1, V.b0), 0.05), e = K.lift(K.east(V.a1, V.b0, V.b1), 0.05), step = 0.2;
  T.lights(E, [[-15.4, 4.7, 6.3, 0.36], [-18.2, 4.7, 6.3, 0.36], [-22.6, 4.3, 5.8, 0.36], [-27.0, 4.3, 5.8, 0.36], [-16.4, 1.4, 2.9, 0.36], [-21.4, 1.6, 2.7, 0.36], [-28.2, 1.4, 2.8, 0.36], [-17.0, 8.1, 9.2, 0.32]]); W.sash(l, -21.4, -20.2, 8.4, 9.6, { lights: 2, sill: false }); W.sash(l, -24.8, -23.6, 8.4, 9.6, { lights: 2, sill: false });
  for (const a of [-56.35, -55.1, -53.75, -52.4]) K.sash(r, a - 0.56, a + 0.56, 4.35, 5.5, { frame: BROWN, sill: false, rail: 0.7 }); for (const b of [-32.6, -31.5]) K.sash(e, b - 0.48, b + 0.48, 4.35, 5.5, { frame: BROWN, sill: false, rail: 0.7 });
  return [
    ...T.slopes(H.a0 - 0.12, H.a1 + 0.14, w, tiles, WHITE, WHITE, [G3!.a - G3!.half, G3!.a + G3!.half, w + 0.1]), ...T.end(H.a0, -1, back, w, CREAM_COAT), ...T.end(H.a1, 1, back, w, RED_COAT), ...T.rake(H.a0 - 0.12, -1, WHITE), ...T.rake(H.a1 + 0.14, 1, WHITE), T.skin([[H.a1, w], [H.a1, -31.0]], 0, 6.8, RED_COAT), T.skin([[H.a1, w], [H.a1, -31.0]], 0, 0.55, { colour: '#8f8d86', kind: 'stucco', mortar: '#8f8d86' }, 0.11), T.skin([[H.a0, H.back], [H.a0, w]], 0, 7.2, CREAM_COAT),
    ...K.stack(-52.1, -16.2, 0.55, 0.8, 9.2, 12.1, '#8c8371', '#7a7262', '#6d6a63', 1), ...K.stack(H.a0 + 0.35, -15.2, 0.5, 0.75, 9.2, 11.9, '#7d4a3a', '#6b3e31', '#6d6a63', 1),
    ...T.rear(-62.4, P, -28.3, 10.1, CREAM_COAT, { deck: FLAT, rim: '#b3b1a9', from: -20.8 }), ...T.rear(-61.9, P, -33.0, 9.5, BOARDED, { deck: FLAT, rim: '#b3b1a9', from: -28.2, at: [-60.6, -58.6], rows: [[7.2, 8.6], [4.4, 5.9], [1.3, 2.8]], frame: WHITE }),
    ...T.rear(P, H.a1, -31.0, 6.85, undefined, { deck: '#8a7a66', rim: '#b3b1a9', from: -20.8 }), ...T.rear(L.a0, L.a1, L.b0, L.top, BOARDED, { deck: FLAT, rim: WHITE, from: L.b1, at: [-54.8], rows: [[7.2, 8.9]], wide: 0.7, frame: WHITE }), ...K.fence([[P + 0.1, -30.9, 6.9], [H.a1 - 0.1, -30.9, 6.9], [H.a1 - 0.1, -21.3, 6.9]], 1.0, WHITE, { pitch: 0.14 }),
    T.skin([[V.a1, V.b1], [V.a1, V.b0], [V.a0, V.b0], [V.a0, V.b1]], 0, 2.9, { colour: '#a9a8a2', kind: 'painted-brick', mortar: '#97968f' }, 0.05), T.skin([[V.a1, V.b1], [V.a1, V.b0], [V.a0, V.b0], [V.a0, V.b1]], 2.85, 5.95, { colour: '#c1c0ba', kind: 'siding', mortar: '#abaaa4' }, 0.05), ...T.rear(V.a0, V.a1, V.b0, V.top, undefined, { deck: FLAT, rim: '#40484a', from: V.b1 }), slab(V.a0 - 0.15, V.b0 - 0.2, V.a1 + 0.25, V.b1, V.top - 0.32, V.top - 0.08, '#5d7476'),
    ...K.door(e, -31.6, -30.95, f + 0.05, 2.75, { frame: WHITE, leaf: '#c1c0ba', panes: [[0.2, 0.5, 0.8, 0.92]] }), slab(H.a1, -31.7, H.a1 + 0.95, -30.8, 0, f, WOOD), ...range(4).map((i) => slab(H.a1, -31.7 - 0.28 * (i + 1), H.a1 + 0.95, -31.6, 0, f - step * (i + 1), i % 2 ? '#a08264' : WOOD)), ...K.fence([[H.a1 + 0.9, -30.8, f], [H.a1 + 0.9, -31.7, f], [H.a1 + 0.9, -32.8, 0.15]], 0.95, WOOD, { pitch: 0.15, width: 0.05 }),
  ];
};
const yard = (): RoofPart[] => [
  K.paving(-55.6, -8.7, -54.5, -4.2, CONCRETE), ...K.fence([[-54.35, -8.0, 0], [-54.35, -4.25, 0], [-52.6, -4.25, 0]], 0.95, '#918774', { pitch: 0.14, width: 0.08 }), ...K.fence([[-57.6, -4.25, 0], [-55.75, -4.25, 0], [-55.75, -7.6, 0]], 0.95, '#918774', { pitch: 0.14, width: 0.08 }), ...dustbin(K, -56.6, -8.8, '#2d3032'), ...dustbin(K, -57.4, -8.8), ...shrub(K, -52.8, -9.6, 0.75, 2.6, 101, ['#3a4f2f', '#476038', '#2f4127']), ...shrub(K, -56.9, -4.9, 0.6, 1.0, 102, ['#4c5f35', '#5a6e40', '#3d4f2c']), ...shrub(K, -53.4, -5.0, 0.6, 1.0, 103, ['#4c5f35', '#5a6e40', '#3d4f2c']), ...shrub(K, -61.6, -9.4, 0.6, 0.9, 104),
];
export default {
  osm: NO_1.osm, name: '1 and 3 Ross Street', style: 'blank', wall: RED, roof: TILES, trim: WHITE, glass: GLASS, surface: 'painted-brick', mortar: SEAM,
  doors: [{ wall: K.ab(-58.4, w), width: 0.9, height: 3.5, shape: 'rect' }, { wall: K.ab(-56.6, w), width: 0.9, height: 3.5, shape: 'rect' }, { wall: K.ab(H.veranda.a1, -31.27), width: 0.65, height: 2.75, shape: 'rect' }],
  roofParts: [...fronts(), ...porch(), ...behind(), ...yard(), ...K.joinery(), ...W.joinery()],
} satisfies BuildingProfile;
