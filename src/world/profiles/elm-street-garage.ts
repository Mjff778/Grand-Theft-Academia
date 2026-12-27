import type { BuildingProfile, RoofPart } from '../appearance/profile.ts';
import { bar, houseKit, nearOnly, painted, range, type Pt } from './kit/baldwin-north-pieces.ts';
import { band, len } from './kit/elm-street-pieces.ts';
import { G, NO_G } from './kit/elm-street-plan.ts';
import { letters } from './kit/shop-walls.ts';

const PINK = '#a8958a', RIB = '#8e7d73', DECK = '#2e2f30', WHITE = '#cfccc4', FLOOR = '#a39e93', GREEN = '#2f7a4c', LIME = '#7fa833', NAVY = '#2a3070';
const K = houseKit(NO_G, { brick: PINK, mortar: RIB, frame: '#5a5c5d', sill: false, surface: 'panel' }), { slab } = K;
const rails = [[4.4, 5.65], [7.05, 8.35], [9.75, 11.15], [12.55, 13.95], [15.4, G.top + 0.15]] as const;

const front = (): RoofPart[] => {
  const S = K.east(G.a1, G.b0, G.front), L = len(S), F = S.F;
  return [
    bar(F, 0.5, L - 0.5, 0, 15.5, 0.04, DECK), ...rails.map(([y0, y1]) => band(S, 0, L, y0, y1, 0.35, PINK, { surface: 'panel', mortar: RIB })), ...[0.3, L * 0.7, L - 0.3].map((s, i) => bar(F, s - 0.3, s + 0.3, 0, 15.4, 0.3, i === 1 ? WHITE : PINK)),
    ...nearOnly(rails.flatMap(([y0, y1]) => painted(F, range(Math.floor(L / 0.6)).map((i): Pt[] => { const s = 0.4 + i * 0.6; return [[s, y0], [s + 0.07, y0], [s + 0.07, y1], [s, y1]]; }), RIB, 0.37))), ...nearOnly(rails.slice(0, 4).map(([, y1]) => bar(F, 0.6, L - 0.6, y1 + 0.35, y1 + 0.42, 0.2, '#8a8b8a'))),
    bar(F, 0.4, L - 0.4, 3.3, 4.42, 0.3, FLOOR), bar(F, 0.6, 5.6, 3.4, 4.3, 0.36, LIME), ...letters(F, 3.1, 3.64, 0.36, 'DO NOT ENTER', '#eef0ea', 0.39, 3.4), bar(F, 5.6, 13.4, 3.4, 4.3, 0.36, NAVY), ...letters(F, 9.5, 3.62, 0.4, 'PUBLIC PARKING', '#eef0ea', 0.39, 4.8), bar(F, 13.4, L - 0.6, 3.4, 4.3, 0.36, LIME), ...letters(F, 16.1, 3.62, 0.4, 'ENTRANCE', '#eef0ea', 0.39, 3.4),
    bar(F, 10.6, 12.4, 0.1, 2.7, 0.25, '#8f9290'), bar(F, 10.8, 12.2, 1.1, 2.2, 0.28, '#4d5a62'), ...[6, 9.8, 13.2].map((s) => bar(F, s - 0.1, s + 0.1, 0, 1.0, 0.7, '#c9a93a', 0.5)),
  ];
};
const rest = (): RoofPart[] => {
  const S = K.front(G.west, G.a1, G.front), N = K.back(G.a0, G.a1, G.b0), sides = [S, N, K.west(G.a0, G.b0, -43), K.front(G.a0, G.west, G.back), K.east(G.west, G.front, G.back), K.west(G.a0, G.foot, G.back)];
  return [
    ...sides.flatMap((F, i) => [band(F, 0, len(F), 0, G.top + 0.15, 0.1, i === 0 ? PINK : '#9f9a90', { surface: 'panel', mortar: RIB }), ...painted(F.F, [2.95, 5.65, 8.35, 11.15, 13.95].map((y): Pt[] => [[0, y], [len(F), y], [len(F), y + 0.1], [0, y + 0.1]]), RIB, 0.13)]),
    ...nearOnly(painted(S.F, range(Math.floor(len(S) / 1.2)).map((i): Pt[] => [[i * 1.2, 0], [i * 1.2 + 0.08, 0], [i * 1.2 + 0.08, G.top], [i * 1.2, G.top]]), RIB, 0.125)), bar(S.F, len(S) - 2.6, len(S) - 1.6, 6.2, 13.4, 0.35, GREEN), ...[...'PARKING'].flatMap((c, i) => letters(S.F, len(S) - 2.1, 12.4 - i * 0.98, 0.75, c, '#eef0ea', 0.38, 0.8)),
    ...range(4).map((i) => slab(48 + i * 18, G.b0 + 9, 48.2 + i * 18, G.b0 + 9.2, G.top, G.top + 4.5, '#6f7274')), slab(56, -36, 60, -32, G.top, G.top + 2.6, FLOOR), slab(36, -56, 40, -52, G.top, G.top + 2.6, FLOOR), slab(96, -51.8, 98, -42, G.top, G.top + 1, FLOOR),
    ...nearOnly(range(27).map((i) => slab(36 + i * 2.7, G.b0 + 0.6, 36.1 + i * 2.7, G.b0 + 5.6, G.top - 0.02, G.top + 0.02, WHITE))),
  ];
};

export default {
  osm: NO_G.osm, name: 'Elm Street parking garage',
  style: 'blank', wall: PINK, roof: '#aba294', trim: WHITE, surface: 'panel', mortar: RIB,
  roofParts: [...front(), ...rest()],
} satisfies BuildingProfile;
