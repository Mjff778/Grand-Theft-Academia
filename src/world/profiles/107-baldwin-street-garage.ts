import type { BuildingProfile, RoofPart } from '../appearance/profile.ts';
import { GLASS, houseKit, nearOnly, painted, range, type P3 } from './kit/baldwin-north-pieces.ts';
import { scrawl } from './kit/henry-west-scrawls.ts';
import { G_HURON, HURON_GARAGE as G } from './kit/huron-beverley-darcy-plan.ts';

const BRICK = '#7d4f41', SEAM = '#8f8378', BLOCK = '#8d877a', JOINT = '#6f6a5f', TILES = '#75807a', LINE = '#616b66', RED = '#a04a41', PALE = '#b9b5ab';
const K = houseKit(G_HURON, { brick: BRICK, mortar: SEAM, frame: PALE, sill: false }), { a0, a1, b0, b1, eave, y, ridge: [r0, r1], shed: S } = G, F = K.front(a0, a1, b1), o = 0.42;

const roof = (): RoofPart[] => {
  const e: P3[] = [[a0 - o, b1 + o, eave], [a1 + o, b1 + o, eave], [a1 + o, b0 - o, eave], [a0 - o, b0 - o, eave]], c = (b0 + b1) / 2, p: P3 = [r0, c, y], q: P3 = [r1, c, y];
  return [K.hull(TILES, ...e, p, q, ...e.map(([a, b, h]): P3 => [a, b, h - 0.08])), K.slates([[e[0]!, e[1]!, q, p], [e[1]!, e[2]!, q], [e[2]!, e[3]!, p, q], [e[3]!, e[0]!, p]], 0.2, LINE), K.slab(a0 - o + 0.03, b0 - o + 0.03, a1 + o - 0.03, b1 + o - 0.03, eave - 0.24, eave - 0.08, '#4b433d'), K.gutter(a0 - o, a1 + o, b1 + o, eave - 0.02, '#4b433d')];
};
const doors = (): RoofPart[] => G.doors.flatMap(([p, q], i): RoofPart[] => {
  const s = F.s(p), t = F.s(q), w = (t - s - 0.24) / 4;
  return [
    K.on(F, p, q, 0.05, 2.42, 0.04, PALE), K.on(F, p + 0.12, q - 0.12, 0.08, 2.3, 0.06, RED), K.on(F, p - 0.05, q + 0.05, 0, 0.09, 0.12, '#8f8b82'),
    ...nearOnly([...painted(F.F, range(4).flatMap((u) => range(4).map((v) => { const x = s + 0.12 + u * w + 0.07, z = 0.18 + v * 0.53; return [[x, z], [x + w - 0.14, z], [x + w - 0.14, z + 0.38], [x, z + 0.38]] as const; })), '#8f4038', 0.066), ...painted(F.F, scrawl(s + 0.5, t - 0.5, 0.7, 1.8, 4, 0.05, 61 + i * 9), '#2b2c2e', 0.072)]),
  ];
});
const block = (l: readonly [number, number], r: readonly [number, number]): RoofPart => K.course([l, r], 0, 2.68, 0.014, BLOCK, 'rough-stone', JOINT);
const shed = (): RoofPart[] => {
  const c = (S.a0 + S.a1) / 2, W = K.back(S.a0, S.a1, S.b0);
  return [
    ...K.pitched('b', c, S.a0 - 0.2, S.a1 + 0.2, S.b0 - 0.25, b0 - 0.1, S.y, S.top, '#4a4845', '#3b3a38', { thick: 0.12 }), K.course([[S.a1, b0], [S.a1, S.b0], [S.a0, S.b0], [S.a0, b0]], 0, S.top - 0.05, 0.014, BLOCK, 'stone', JOINT),
    K.hull('#6b6863', [S.a0, S.b0 + 0.02, S.top - 0.1], [S.a1, S.b0 + 0.02, S.top - 0.1], [c, S.b0 + 0.02, S.y - 0.14], [S.a0, S.b0 + 0.2, S.top - 0.1], [S.a1, S.b0 + 0.2, S.top - 0.1], [c, S.b0 + 0.2, S.y - 0.14]), K.on(W, 0.4, 3.2, 0.05, 2.15, 0.05, '#6a6660'), K.slab(1.0, 76.8, 1.9, 78.0, S.top + 0.2, S.y - 0.02, '#8c9294'),
  ];
};

export default {
  osm: G_HURON.osm, name: 'Garage behind 107 Baldwin Street', style: 'blank', wall: BRICK, roof: TILES, trim: PALE, glass: GLASS, surface: 'brick', mortar: SEAM,
  roofParts: [...roof(), ...doors(), block([a1, b1], [a1, b0]), block([a0, b0], [a0, b1]), ...shed(), ...nearOnly(painted(F.F, scrawl(F.s(1.86), F.s(2.3), 0.9, 1.7, 2, 0.03, 80), '#c9c6bf', 0.012))],
} satisfies BuildingProfile;
