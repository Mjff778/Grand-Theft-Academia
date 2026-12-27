import type { BuildingProfile, RoofPart } from '../appearance/profile.ts';
import { bar, GLASS, houseKit, LINING, nearOnly, painted, range, stroke, WHITE, type P3, type Pt } from './kit/baldwin-north-pieces.ts';
import { GARAGE_89 as G, SO_GARAGE_89 } from './kit/baldwin-south-east-plan.ts';

const CREAM = '#c1bcab', SEAM = '#9b9687', TILES = '#6e5a4b', LINE = '#53443a', DOOR = '#c3c2bc';
const K = houseKit(SO_GARAGE_89, { brick: CREAM, mortar: SEAM, frame: WHITE, sill: WHITE, surface: 'siding' }), { a0, a1, b0, b1, eave, ridge } = G, lane = K.back(a0, a1, b0), F = lane.F, L = F.length;

const roof = (): RoofPart[] => {
  const e0 = b0 - 0.3, e1 = b1 + 0.25, p = a0 - 0.1, q = a1 + 0.02;
  return [
    ...K.slope([[p, e0, eave], [q, e0, eave], [q, ridge.b, ridge.y], [p, ridge.b, ridge.y]], TILES, LINE, 0.12), ...K.slope([[p, e1, eave], [q, e1, eave], [q, ridge.b, ridge.y], [p, ridge.b, ridge.y]], TILES, LINE, 0.12), K.gutter(p, q, e0, eave + 0.02, WHITE, -1), K.gutter(p, q, e1, eave + 0.02, WHITE), K.slab(p, e0 + 0.02, q, b0, eave - 0.14, eave - 0.08, LINING),
    ...[a0, a1 - 0.15].map((a) => K.hull(CREAM, ...[a, a + 0.15].flatMap((v): P3[] => [[v, b0, 2.8], [v, b1, 2.8], [v, b0, eave + 0.02], [v, b1, eave + 0.02], [v, ridge.b, ridge.y - 0.1]]))), K.hull(WHITE, ...[p - 0.04, p].flatMap((v): P3[] => [[v, e0, eave + 0.02], [v, ridge.b, ridge.y + 0.02], [v, e0, eave - 0.14], [v, ridge.b, ridge.y - 0.15]])), K.hull(WHITE, ...[p - 0.04, p].flatMap((v): P3[] => [[v, e1, eave + 0.02], [v, ridge.b, ridge.y + 0.02], [v, e1, eave - 0.14], [v, ridge.b, ridge.y - 0.15]])),
  ];
};
const door = (): RoofPart[] => {
  const s0 = 0.55, s1 = L - 0.55, y1 = 2.35, n = 8, w = (s1 - s0) / n, tag = (x: number, y: number, k: number, pts: readonly Pt[]): Pt[][] => pts.slice(1).map(([s, v], i) => { const [p, q] = pts[i]!; return stroke([x + p * k, y + q * k, x + s * k, y + v * k, 0.05, 0.05]); });
  return [
    bar(F, s0 - 0.12, s1 + 0.12, 0, y1 + 0.14, 0.04, WHITE), bar(F, s0, s1, 0.02, y1, 0.06, DOOR), ...nearOnly([...range(3).map((i) => bar(F, s0, s1, (y1 * (i + 1)) / 4 - 0.01, (y1 * (i + 1)) / 4 + 0.01, 0.065, '#8d8c86')), ...painted(F, range(n * 4).map((i): Pt[] => { const s = s0 + (i % n) * w + 0.09, y = Math.floor(i / n) * (y1 / 4) + 0.12; return [[s, y], [s + w - 0.18, y], [s + w - 0.18, y + y1 / 4 - 0.24], [s, y + y1 / 4 - 0.24]]; }), '#b1b0aa', 0.066)]),
    ...painted(F, [...tag(s0 + 0.5, 0.7, 0.9, [[0, 0], [0.2, 0.8], [0.4, 0.1], [0.65, 0.9], [0.75, 0.2], [1.2, 0.75]]), ...tag(s0 + 2.4, 0.55, 0.8, [[0, 0.9], [0.05, 0.1], [0.5, 0.15], [0.45, 0.85], [0.95, 0.8], [0.85, 0.05]])], '#2d3a63', 0.075), ...painted(F, tag(s0 + 3.2, 1.35, 0.6, [[0, 0], [0.5, 0.7], [0.9, 0.1], [1.4, 0.6]]), '#8a3a4a', 0.075), ...K.pipe(lane, a0 + 0.12, 0.1, eave - 0.1, WHITE, 0.2),
  ];
};
const yard = (): RoofPart[] => { const S = K.front(a0, a1, b1), W = K.west(a0, b0, b1); K.sash(S, -80.3, -79.3, 1.1, 2.0, { rail: 0, lights: 2 }); K.sash(W, -32.0, -31.0, 1.2, 2.0, { rail: 0, lights: 2 }); return K.door(S, -77.4, -76.5, 0.02, 2.05, { frame: WHITE, leaf: '#8d8f8a' }); };

export default {
  osm: SO_GARAGE_89.osm, name: 'Garage behind 89 Baldwin Street',
  style: 'blank', wall: CREAM, roof: TILES, trim: WHITE, glass: GLASS, surface: 'siding', mortar: SEAM,
  roofParts: [...roof(), ...door(), ...yard(), ...K.joinery()],
} satisfies BuildingProfile;
