import type { BuildingProfile, RoofPart } from '../appearance/profile.ts';
import { houseKit, nearOnly, range, shrub } from './kit/baldwin-north-pieces.ts';
import { LA, NO_LA } from './kit/gerrard-south-plan.ts';

const PALE = '#b3a89a', JOINT = '#978d80', GRANITE = '#7d726c', DECK = '#8b8a8e', SHADE = '#3a3532', INNER = '#8f7f6f', BRICK = '#8a5a4c', RAIL = '#6a6866', LEAVES = ['#4c5a33', '#5b6b3c', '#3c4a2a'] as const;
const K = houseKit(NO_LA, { brick: PALE, mortar: JOINT, frame: GRANITE, sill: false, surface: 'panel' }), { slab } = K, { b0, b1, in: deep, open, deck, frame } = LA;
const W = K.west(0, b0, b1), end = K.west(deep, b0, b1);

const front = (): RoofPart[] => [
  K.course([[0, b0], [0, b1]], open, deck, 0.06, PALE, 'panel', JOINT), slab(-0.02, b0, 0.5, b1, deck, deck + 0.18, PALE), slab(-0.12, b0, 0.75, b0 + 0.42, 0, frame[1], GRANITE), slab(-0.12, b1 - 0.62, 0.75, b1, 0, frame[1], GRANITE), slab(-0.1, b0, 0.75, b1, frame[0], frame[1], GRANITE),
  ...nearOnly([slab(0.42, b0 + 0.4, 0.47, b1 - 0.6, deck + 0.85, deck + 0.91, RAIL), ...range(7).map((i) => slab(0.42, b0 + 0.9 + i * 1.05, 0.46, b0 + 0.95 + i * 1.05, deck + 0.1, deck + 0.9, RAIL))]),
  ...range(7).flatMap((i) => shrub(K, 1.15 + (i % 2) * 0.35, b0 + 1.0 + i * 1.02, 0.62 + (i % 3) * 0.08, 0.9 + ((i * 5) % 4) * 0.16, 1610 + i, LEAVES).map((p): RoofPart => lift(p, deck + 0.1))),
];
function lift(p: RoofPart, by: number): RoofPart {
  const up = <T extends { corners: readonly (readonly [number, number, number])[] }>(q: T): T => ({ ...q, corners: q.corners.map(([x, y, z]) => [x, y + by, z] as const) });
  return p.type === 'crystal' ? up(p) : p.type === 'fineRelief' ? { ...p, solids: p.solids?.map(up) } : p;
}
const drive = (): RoofPart[] => [
  slab(0.7, b0 - 0.02, deep, b0 + 0.12, 0, open, INNER), slab(0.7, b1 - 0.12, deep, b1 + 0.02, 0, open, INNER), slab(0.1, b0, deep, b1, open - 0.05, open + 0.02, '#6c6f80'), ...range(5).map((i) => slab(3.2 + i * 4.5, b0, 3.7 + i * 4.5, b1, open - 0.55, open, DECK)), K.on(end, b0, b1, 0, open, 0.04, SHADE),
  ...nearOnly([...range(4).map((i) => slab(5.2 + i * 4.5, -4.5, 5.5 + i * 4.5, -3.9, open - 0.16, open - 0.05, '#e0964a')), ...range(3).map((i) => slab(6 + i * 6, b0 + 0.1, 6.5 + i * 6, b0 + 0.6, 0, open - 0.5, DECK)), ...range(9).map((i) => slab(2.2, b0 + 0.12, 4.6, b0 + 0.2, 0.3 + i * 0.3, 0.44 + i * 0.3, '#7d745f')), K.on(end, -6.8, -5.6, 0.02, 2.2, 0.08, '#6a3b38'), K.on(end, -3.2, -2.0, 0.02, 2.2, 0.08, '#6a3b38')]),
  ...[b0 + 0.75, b1 - 0.95].map((b) => slab(-0.35, b - 0.09, -0.17, b + 0.09, 0, 1.05, '#a5645a')), slab(-1.3, b0 + 0.45, 6, b1 - 0.65, 0, 0.04, BRICK),
  ...nearOnly([slab(0.9, b1 - 0.35, 1.25, b1 - 0.1, 3.4, 3.65, '#33363a')]),
];
const top = (): RoofPart[] => [slab(4, b0 + 0.6, 10, b0 + 2.2, deck, deck + 0.6, PALE), slab(13, b1 - 2.4, 20, b1 - 0.8, deck, deck + 0.6, PALE), ...range(6).flatMap((i) => shrub(K, i < 3 ? 5 + i * 2 : 14.2 + (i - 3) * 2.3, i < 3 ? b0 + 1.4 : b1 - 1.6, 0.6, 0.85, 1650 + i, LEAVES).map((p) => lift(p, deck + 0.6))), slab(LA.a1 - 0.25, b0, LA.a1, b1, deck, deck + 1, PALE)];

export default {
  osm: NO_LA.osm, name: '16 La Plante Avenue', style: 'blank', wall: PALE, roof: DECK, trim: GRANITE, surface: 'panel', mortar: JOINT, roofParts: [...front(), ...drive(), ...top(), K.on(W, b0, b0 + 0.02, 0, 0.1, 0.02, GRANITE)],
} satisfies BuildingProfile;
