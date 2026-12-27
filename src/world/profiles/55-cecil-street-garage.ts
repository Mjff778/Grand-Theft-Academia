import type { BuildingProfile, RoofPart } from '../appearance/profile.ts';
import { GLASS, painted, range, type P3, type Pt } from './kit/baldwin-north-pieces.ts';
import { chance, garageKit } from './kit/cecil-south-lane.ts';
import { G55 as G } from './kit/cecil-south-plan.ts';
import { tag } from './kit/shop-walls.ts';

const BRICK = '#8f4f3c', SEAM = '#a08d7f', TILES = '#4d6455', LINE = '#3f5246', DOOR = '#4b322b', BARE = '#b5b6b4';
const g = garageKit(G, { brick: BRICK, mortar: SEAM, frame: DOOR, sill: false }), { K } = g;

const roof = (): RoofPart[] => {
  const o = 0.3, c = (G.a0 + G.a1) / 2, y0 = G.top + 0.02, y1 = 3.75, [p, q, r, s] = [[G.a0 - o, G.b0 - o, y0], [G.a1 + o, G.b0 - o, y0], [G.a1 + o, G.b1 + o, y0], [G.a0 - o, G.b1 + o, y0]] as const satisfies readonly P3[], u: P3 = [c, G.b0 + 2.9, y1], v: P3 = [c, G.b1 - 2.9, y1];
  return [K.hull(TILES, p, q, r, s, u, v, ...[p, q, r, s].map(([a, b]): P3 => [a, b, y0 - 0.05])), K.slates([[p, q, u], [q, r, v, u], [r, s, v], [s, p, u, v]], 0.2, LINE), K.slab(G.a0 - o, G.b0 - o, G.a1 + o, G.b1 + o, y0 - 0.17, y0 - 0.04, '#3d5145')];
};
const patches = (s0: number, s1: number, y1: number): RoofPart[] => painted(g.F, range(44).map((i): Pt[] => { const u = chance(i), v = (Math.floor(chance(i + 50) * 5) + 0.25 + chance(i + 90) * 0.3) / 5, w = 0.22 + chance(i + 130) * 0.5, h = 0.08 + chance(i + 170) * 0.13, s = s0 + 0.1 + u * (s1 - s0 - w - 0.2), y = 0.05 + v * (y1 - h - 0.1); return [[s, y], [s + w, y + 0.03], [s + w * 0.94, y + h], [s + w * 0.08, y + h * 0.86]]; }), BARE, 0.06);

export default {
  osm: G.osm, name: 'Garage behind 55 Cecil Street', style: 'blank', wall: BRICK, roof: TILES, trim: DOOR, glass: GLASS, surface: 'brick', mortar: SEAM,
  roofParts: [...roof(), ...g.door(0.85, g.L - 0.75, 2.12, DOOR, '#37241f', '#6d6c66', 5, 5), ...patches(0.85, g.L - 0.75, 2.12), ...tag(g.F, 1.3, 0.75, 3, 0.62, '#3a5a9c', '', 5, 0.065, 0.1), ...tag(g.F, 3.1, 0.95, 4, 0.55, '#a8404a', '', 2, 0.065, 0.1), ...g.yard('#4d5a50', '#8f8778')],
} satisfies BuildingProfile;
