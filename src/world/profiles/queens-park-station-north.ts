import type { BuildingProfile, RoofPart } from '../appearance/profile.ts';
import { bar, houseKit, nearOnly, range, type P3 } from './kit/baldwin-north-pieces.ts';
import { len, ribbon } from './kit/elm-street-pieces.ts';
import { letters, panes } from './kit/shop-walls.ts';
import { NO_QN, QN } from './kit/university-east-plan.ts';

const CONCRETE = '#938b80', PIER = '#8a8276', COPPER = '#8aa394', SEAM = '#728a7c', FRAME = '#4d5150', GLASS = '#56646a', DARK = '#33393c';
const K = houseKit(NO_QN, { brick: CONCRETE, mortar: '#7d766b', frame: FRAME, sill: false }), { hull, slab } = K, { a0, a1, b0, b1, eave, crown } = QN, over = 0.45, mid = (b0 + b1) / 2, half = (b1 - b0) / 2 + 0.3;
const arch = (t: number, k = 1): [number, number] => [mid - half * k * Math.cos(Math.PI * t), eave + (crown - eave) * k * Math.sin(Math.PI * t)];

const parts = (): RoofPart[] => {
  const S = K.front(a0, a1, b1), N = K.back(a0, a1, b0), E = K.east(a1, b0, b1), W = K.west(a0, b0, b1), n = 9, L = len(S), bay = (L - 0.6) / 3;
  return [
    hull(COPPER, ...[a0 - over, a1 + over].flatMap((a) => range(n + 1).map((i): P3 => { const [b, y] = arch(i / n); return [a, b, y]; }))),
    ...nearOnly(range(21).flatMap((j) => { const a = a0 - over + 0.12 + (j * (a1 - a0 + 2 * over - 0.24)) / 20; return range(n).map((i): RoofPart => hull(SEAM, ...[i, i + 1].flatMap((k) => [0.99, 1.018].flatMap((r) => { const [b, y] = arch(k / n, r); return [[a - 0.02, b, y], [a + 0.02, b, y]] as P3[]; })))); })),
    slab(a0 - over, b0 - 0.3, a1 + over, b1 + 0.3, eave - 0.14, eave + 0.02, SEAM),
    ...[S, N].flatMap((F) => [bar(F.F, 0, L, 0, 1.05, 0.06, CONCRETE), ribbon(F, 0.6, L - 0.6, 1.1, eave - 0.3, 9, FRAME, GLASS, 0.05), ...range(4).map((i) => bar(F.F, i * bay, i * bay + 0.6, 0, eave - 0.12, 0.32, PIER)), bar(F.F, 0.05, L - 0.05, 1.02, 1.12, 0.12, '#a59d92')]),
    ...[E, W].map((F, i): RoofPart => F.F.solid(range(n + 1).map((k): [number, number] => { const [b, y] = arch(k / n, 0.86); return [i ? b - b0 : b1 - b, y]; }), -0.02, 0.09, GLASS)), ...[E, W].flatMap((F) => [1.4, 3.05, 4.7].map((s) => bar(F.F, s - 0.04, s + 0.04, eave, eave + (crown - eave) * 0.84 * Math.sqrt(Math.max(0, 1 - ((s - 3.05) / (half * 0.86)) ** 2)), 0.13, FRAME))),
    bar(W.F, 0, len(W), 0, 1.05, 0.06, CONCRETE), ribbon(W, 0.5, len(W) - 0.5, 1.1, eave - 0.3, 4, FRAME, GLASS, 0.05), bar(E.F, 0.5, len(E) - 0.5, 0.02, 2.7, 0.03, DARK), panes(E.F, [[1.75, 1.7, 0.05, 2.45], [4.35, 1.7, 0.05, 2.45]], '#8f9596', GLASS, [1, 1], 0.08), bar(E.F, 0.4, len(E) - 0.4, 2.55, eave - 0.12, 0.25, DARK), ...letters(E.F, len(E) / 2, 2.67, 0.24, 'QUEENS PARK STATION', '#e4e2da', 0.27, 4.4),
    ...[E, W].flatMap((F) => [0, len(F) - 0.55].map((s) => bar(F.F, s, s + 0.55, 0, eave - 0.12, 0.32, PIER))),
  ];
};

export default {
  osm: NO_QN.osm, name: "Queen's Park station, College Street north side",
  style: 'blank', wall: CONCRETE, roof: COPPER, trim: PIER,
  roofParts: parts(),
} satisfies BuildingProfile;
