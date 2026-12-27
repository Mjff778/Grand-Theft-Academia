import type { BuildingProfile, RoofPart } from '../appearance/profile.ts';
import { GLASS, IRON, nearOnly, range, shrub } from './kit/baldwin-north-pieces.ts';
import { dustbin } from './kit/baldwin-south-pieces.ts';
import { canopy } from './kit/cecil-south-row.ts';
import { gabledKit, type Skin } from './kit/huron-gabled.ts';
import { bands, bayLights, filling, front, gableFace, sticks } from './kit/ross-gables.ts';
import { H20 as H, NO_20 } from './kit/ross-street-plan.ts';

const BRICK = '#875041', SEAM = '#734437', BUFF = '#a8957b', WHITE = '#cbc9c2', GREEN = '#58625a', GREEN_LINE = '#49524b', GREY = '#8c8f8f', WOOD = '#8b6b4d', COAT: Skin = { colour: BRICK, kind: 'brick', mortar: SEAM };
const T = gabledKit(NO_20, { brick: BRICK, mortar: SEAM, frame: WHITE, sill: '#b7b2a6', shade: '#4a2b23' }, H.S), { K } = T, { slab } = K, w = H.wall, tiles = { tiles: GREEN, line: GREEN_LINE }, F = K.lift(K.front(H.a0, H.a1, w), 0.13), f = H.floor, D = H.deck;

const fronts = (): RoofPart[] => [
  ...front(T, H.a0, H.party, w, H.bays[0], 7.1, 7.5, COAT), ...front(T, H.party, H.a1, w, H.bays[1], 7.1, 7.5, COAT), ...bands(K, [[H.a0, w], ...H.bays[0]!, ...H.bays[1]!, [H.a1, w]], [[3.62, 3.8], [4.28, 4.42], [6.62, 6.78]], BUFF),
  ...H.gables.flatMap((g, i) => {
    const q = H.bays[i]!, b = q[1]![1] - 0.02; K.sash(gableFace(K, g, b), g.a - 0.3, g.a + 0.3, 8.1, 9.35);
    return [
      ...bayLights(K, q, [[1.4, 3.42], [4.85, 6.85]], { half: 0.45, side: 0.24, frame: WHITE, stone: BUFF }), ...T.crest(g, b, tiles, { board: WHITE, deep: 0.26, over: 0.42, fill: COAT, ledge: false }), filling(K, g, b, 9.42, 9.62, BUFF, { out: 0.03, edge: 0.3 }), ...nearOnly([filling(K, g, b, 7.85, 7.97, BUFF, { out: 0.03, edge: 0.3 })]),
      ...sticks(K, g, b, [[0.72, 7.75, 0.72, 9.0, 0.09], [0.74, 7.85, 1.4, 7.85, 0.08], [0.76, 8.0, 1.12, 8.35, 0.06], [0.76, 8.35, 1.0, 8.6, 0.06]], WHITE),
    ];
  }),
];
const porches = (): RoofPart[] => {
  const { a0, a1, b } = H.porch;
  K.sash(F, 108.1, 108.9, 4.95, 6.85); K.sash(F, 109.95, 110.65, 4.9, 6.75);
  return [
    ...nearOnly([[108.0, 109.0], [109.85, 110.75]].map(([p, q]) => K.on(F, p!, q!, 6.88, 7.08, 0.05, BUFF))), slab(107.5, w, 108.85, w + 0.13, f, 3.9, WHITE), ...K.door(F, 107.73, 108.62, f, 3.85, { frame: WHITE, leaf: '#6d3a2f', panes: [[0.2, 0.55, 0.8, 0.93]], light: 0.75, knob: 'r', out: 0.08 }), ...nearOnly([[107.54, 107.7], [108.65, 108.81]].map(([p, q]) => K.on(F, p!, q!, f + 0.6, 2.95, 0.07, GLASS))),
    ...K.door(F, 109.98, 110.95, f + 0.05, 3.5, { frame: '#6d543e', leaf: '#8a5f3c', panes: [[0.14, 0.5, 0.86, 0.94]], light: 0.45, knob: 'l' }), ...canopy(K, a0, a1, w, b, 3.72, 4.05, WHITE, '#b1afa8', '#62645f'), slab(a0, w, a1, b, 0, f, GREY), ...[a0 + 0.1, a1 - 0.1].map((a) => slab(a - 0.06, b - 0.16, a + 0.06, b - 0.04, f, 3.75, WHITE)),
    ...K.flight(107.3, 109.4, b, f, 4, 0.34, GREY, '#9da0a0'), ...K.fence([[a0 + 0.1, b, f], [a0 + 0.1, b + 1.0, 0.1]], 0.9, '#7f8a92', { pitch: 0.2, width: 0.04 }),
    slab(D.a0, w, D.a1, D.b, 0, D.floor, WOOD), ...K.flight(110.95, 112.1, D.b, D.floor, 4, 0.3, WOOD, '#997757'), ...K.fence([[D.a0 + 0.1, D.b - 0.06, D.floor], [110.85, D.b - 0.06, D.floor], [110.85, D.b + 0.9, 0.2]], 0.85, WOOD, { pitch: 0.16, width: 0.04 }),
  ];
};
const roof = (): RoofPart[] => {
  const back = H.S.back[0] + 0.3, deck = { deck: '#8b7660', rim: '#8f887b' } as const, L: Skin = { colour: '#9b9a94', kind: 'siding', mortar: '#87867f' }, rail = (path: readonly (readonly [number, number, number])[]): RoofPart[] => K.fence(path, 1.05, WOOD, { pitch: 0.14, width: 0.05 }), [g] = H.gables;
  const E = K.lift(K.east(H.a1, H.back, w), 0.09); T.lights(E, [[-16.2, 5.0, 6.6, 0.38], [-20.4, 5.0, 6.6, 0.38], [-18.0, 1.4, 3.0, 0.38]]);
  return [
    ...T.slopes(H.a0 - 0.14, H.a1 + 0.14, w, tiles, WHITE, WHITE, [g.a - g.half, g.a + g.half, w + 0.1]), ...T.end(H.a0, -1, back, w, COAT), ...T.end(H.a1, 1, back, w, COAT), ...T.rake(H.a0 - 0.14, -1, WHITE), ...T.rake(H.a1 + 0.14, 1, WHITE), T.skin([[H.a0, H.back], [H.a0, w]], 0, 7.1, COAT), T.skin([[H.a1, w], [H.a1, H.back]], 0, 7.1, COAT),
    ...T.skylight(103.7, 105.2, -21.9, -20.6), ...T.skylight(106.3, 107.0, -20.8, -20.0), ...range(4).flatMap((i) => T.vents([[111.2 + i * 0.55, -20.6]])), ...K.stack(H.party, -18.2, 0.5, 0.8, 9.6, 11.4, '#7d4a3a', '#6b3e31', '#6d6a63', 2), ...K.stack(H.a1 - 0.35, -16.8, 0.45, 0.7, 8.8, 11.2, '#7d4a3a', '#6b3e31', '#6d6a63', 1),
    ...T.rear(104.35, 108.2, -30.6, 7.8, COAT, { ...deck, from: -22.9, at: [105.3, 107.2], rows: [[5.2, 6.7], [2.8, 4.2]] }), ...rail([[104.45, -23.2, 7.9], [104.45, -30.5, 7.9], [108.1, -30.5, 7.9]]), ...T.rear(104.35, 107.7, -33.7, 2.5, COAT, { ...deck, from: -30.7, at: [106.0], rows: [[0.7, 2.0]] }), ...rail([[104.45, -30.8, 2.55], [104.45, -33.6, 2.55], [107.6, -33.6, 2.55]]),
    ...T.rear(108.2, 113.1, -30.6, 8.75, COAT, { deck: '#6a6c6e', rim: '#8f887b', from: -22.9, at: [109.3], rows: [[7.0, 8.2]] }), ...T.rear(108.7, 113.1, -34.8, 6.6, L, { deck: '#85877f', rim: '#a09e96', from: -30.7, at: [109.8, 110.9, 112.0], rows: [[4.2, 5.8]], wide: 0.4 }), ...K.door(K.lift(K.back(108.7, 113.1, -34.8), 0.09), 110.4, 111.3, 0.1, 2.2, { frame: WHITE, leaf: '#6b6d6c', panes: [[0.2, 0.5, 0.8, 0.92]] }),
  ];
};
const yard = (): RoofPart[] => [
  K.paving(107.5, -10.0, 109.3, -8.2, '#8a6a5a'), K.paving(110.9, -10.7, 112.1, -9.6, '#9b978d'), ...K.fence([[104.2, -9.7, 0], [106.6, -9.7, 0]], 0.95, IRON, { pitch: 0.13 }), ...dustbin(K, 113.0, -10.6), ...dustbin(K, 113.8, -10.6), ...shrub(K, 105.2, -10.7, 0.6, 0.7, 2001, ['#6e7038', '#7f8044', '#5c5e2e']), ...shrub(K, 109.9, -9.6, 0.5, 1.2, 2002, ['#3a4f2f', '#476038', '#2f4127']),
];
export default {
  osm: NO_20.osm, name: '20 and 22 Ross Street', style: 'blank', wall: BRICK, roof: GREEN, trim: WHITE, glass: GLASS, surface: 'brick', mortar: SEAM,
  doors: [{ wall: K.ab(108.17, w), width: 0.9, height: 3.85, shape: 'rect' }, { wall: K.ab(110.47, w), width: 0.95, height: 3.5, shape: 'rect' }],
  roofParts: [...fronts(), ...porches(), ...roof(), ...yard(), ...K.joinery()],
} satisfies BuildingProfile;
