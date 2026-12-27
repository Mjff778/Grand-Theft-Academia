import type { BuildingProfile, RoofPart } from '../appearance/profile.ts';
import { bar, houseKit, nearOnly, range } from './kit/baldwin-north-pieces.ts';
import { len, ribbon } from './kit/elm-street-pieces.ts';
import { letters, panes } from './kit/shop-walls.ts';
import { NO_QS, QS } from './kit/university-east-plan.ts';

const WHITE = '#d6d7d3', FRAME = '#8e9496', GLASS = '#5f6f74', GREY = '#9b9d9a', DARK = '#33393c', VIOLET = '#85748f', w = QS.wall;
const K = houseKit(NO_QS, { brick: GREY, mortar: '#83857f', frame: FRAME, sill: false }), { slab } = K, a0 = QS.a0 + 0.9, b0 = QS.b0 + 0.9, a1 = QS.a1 - 0.7;
const S = K.west(a0, b0, QS.shut), N = K.back(a0, a1, b0), E = K.east(a1, b0, QS.shut), O = K.front(a0, a1, QS.shut);

const parts = (): RoofPart[] => {
  const roof = [K.west(QS.a0, QS.b0, QS.b1), K.back(QS.a0, QS.a1, QS.b0), K.east(QS.a1, QS.b0, QS.b1)];
  return [
    slab(QS.a0, QS.b0, QS.a1, QS.b1, w, QS.top, WHITE), slab(QS.a0 + 0.08, QS.b0 + 0.08, QS.a1 - 0.08, QS.b1 - 0.08, w - 0.05, w + 0.02, '#b6bbc6'), slab(QS.a0 + 0.3, QS.b0 + 0.3, QS.a1 - 0.3, QS.b1 - 0.3, QS.top - 0.02, QS.top + 0.02, '#a9aaa5'),
    ...nearOnly(roof.flatMap((F) => range(Math.floor(len(F) / 1.55)).map((i) => bar(F.F, 1.5 + i * 1.55, 1.52 + i * 1.55, w, QS.top, 0.008, '#b4b6b2')))), ...roof.slice(0, 2).flatMap((F) => letters(F.F, F === roof[0] ? 3 : 2.4, w + 0.33, 0.42, 'QUEENS PARK', '#3d4447', 0.02, 4)),
    ...[S, N, E].flatMap((F) => [bar(F.F, 0, len(F), 0, 0.3, 0.09, GREY), ribbon(F, 0.05, len(F) - 0.05, 0.32, w - 0.42, Math.round(len(F) / 1.15), FRAME, GLASS, 0.06), bar(F.F, 0, len(F), w - 0.4, w, 0.1, FRAME)]), slab(a0 - 0.12, b0 - 0.12, a0 + 0.75, b0 + 0.75, 0, w, WHITE), bar(E.F, 2.4, 5.2, 0.3, w - 0.4, 0.13, VIOLET),
    bar(O.F, 0.1, len(O) - 0.1, 0.02, w - 0.1, 0.03, DARK), panes(O.F, [[0.95, 1.5, 0.05, 2.35], [2.6, 1.5, 0.05, 2.35]], '#b8bcbc', GLASS, [1, 1], 0.09), slab(QS.a0 + 0.5, QS.b1 - 0.7, QS.a0 + 0.75, QS.b1 - 0.45, 0, w, WHITE), slab(QS.a1 - 0.75, QS.b1 - 0.7, QS.a1 - 0.5, QS.b1 - 0.45, 0, w, WHITE),
  ];
};

export default {
  osm: NO_QS.osm, name: "Queen's Park station, College Street south side",
  style: 'blank', wall: GREY, roof: '#a9aaa5', trim: WHITE,
  roofParts: parts(),
} satisfies BuildingProfile;
