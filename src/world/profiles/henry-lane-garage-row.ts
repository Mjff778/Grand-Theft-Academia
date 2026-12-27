import type { BuildingProfile } from '../appearance/profile.ts';
import { bar, GLASS, nearOnly, painted, range, type P3 } from './kit/baldwin-north-pieces.ts';
import { garageKit } from './kit/cecil-south-lane.ts';
import { ROW_44 as G } from './kit/henry-west-south-plan.ts';
import { scrawl } from './kit/henry-west-scrawls.ts';

const RED = '#7d463c', BROWN = '#665c52', WHITE = '#aaa798', BLACK = '#3d3f3e', PIER = '#7f4f40', LEAF = '#b0ab9c', SEAM = '#928d7f';
const g = garageKit(G, { brick: WHITE, mortar: '#959284', frame: BROWN, sill: false, surface: 'painted-brick' }), { K, F, L } = g, { a0, a1, b0, b1, top } = G, CUT = [0, 9.1, 17.0, 25.3, L] as const, at = (s: number): number => a1 - s;
const deckOf = (i: number, y: number, deck: string, rim: string) => [K.slab(at(CUT[i + 1]!) + 0.02, b0 - 0.05, at(CUT[i]!) - 0.02, b1 + 0.05, top - 0.05, y, deck), K.slab(at(CUT[i + 1]!), b0 - 0.16, at(CUT[i]!), b0 + 0.02, y - 0.14, y + 0.06, rim)];
const paint = (s0: number, s1: number, seed: number, broad: string, thin: string) => nearOnly([...painted(F, scrawl(s0 + 0.15, s1 - 0.25, 0.3, 1.75, 4, 0.19, seed), broad, 0.085), ...painted(F, scrawl(s0 + 0.1, s1 - 0.15, 0.3, 1.85, 5, 0.04, seed + 5), thin, 0.09)]);
const banner = (s0: number, s1: number, y0: number, y1: number, colour: string, ink: string, seed: number) => [F.solid([[s0, y0 + 0.05], [(s0 + s1) / 2, y0 - 0.03], [s1, y0 + 0.02], [s1, y1], [s0, y1]], 0.05, 0.075, colour), ...nearOnly(range(4).map((i) => bar(F, s0 + 0.2 + ((i * 7 + seed) % 3) * 0.06, s1 - 0.25 - ((i * 5 + seed) % 4) * 0.12, y0 + 0.1 + i * 0.13, y0 + 0.16 + i * 0.13, 0.082, ink)))];

export default {
  osm: G.osm, name: 'Garages on the lane behind 44 Henry Street', style: 'blank', wall: WHITE, roof: '#5c5a58', trim: BROWN, glass: GLASS, surface: 'painted-brick', mortar: '#959284',
  roofParts: [
    ...deckOf(0, 3.12, '#6a4f4b', '#8d9490'), ...deckOf(1, 3.06, '#5c5a58', '#5a5048'), ...deckOf(2, 3.0, '#4c4c4d', '#2f3031'), ...deckOf(3, 3.06, '#4c4c4d', '#33302e'),
    bar(F, 0, CUT[1], 0, 3.0, 0.03, RED), ...[[0.6, 4.2], [4.9, 8.5]].flatMap(([p, q]) => g.door(p!, q!, 1.95, LEAF, SEAM, '#7d6a55', 5, 1)), ...paint(0.6, 4.2, 161, '#3a3b3d', '#a0a7a4'), ...paint(4.9, 8.5, 173, '#8c4350', '#4a4c4e'), ...nearOnly(painted(F, scrawl(1.0, 8.2, 2.2, 2.7, 9, 0.05, 181), '#a7aeb2', 0.035)),
    bar(F, CUT[1], CUT[2], 0, 2.95, 0.03, BROWN), ...nearOnly(range(4).map((i) => bar(F, CUT[1] + 0.3, CUT[2], 2.15 + i * 0.2, 2.165 + i * 0.2, 0.036, '#51483f'))), ...[[9.7, 12.9], [13.4, 16.6]].flatMap(([p, q]) => g.door(p!, q!, 2.0, '#8f8a80', '#7a756c', BROWN, 5, 1)), ...paint(9.7, 12.9, 191, '#2e2f38', '#a3a8ac'), ...paint(13.4, 16.6, 199, '#7d7482', '#34363a'),
    ...g.door(17.7, 22.3, 2.0, LEAF, SEAM, '#6e4b3d', 5, 1), bar(F, 17.5, 22.5, 2.14, 2.5, 0.05, '#b5b2a4'), ...nearOnly(range(20).map((i) => bar(F, 17.6 + i * 0.25, 17.615 + i * 0.25, 2.16, 2.48, 0.056, '#918e81'))), ...paint(17.7, 20.2, 211, '#6b7061', '#474a42'), ...paint(20.1, 22.3, 223, '#a05a5e', '#3b3d3d'), bar(F, 22.9, 24.9, 0.05, 2.1, 0.03, '#a5a193'), ...paint(22.9, 24.9, 227, '#8d8a7d', '#3b3d3d'),
    bar(F, CUT[3], L, 0, 2.95, 0.03, '#6b4238'), ...g.door(26.0, L - 0.5, 2.05, BLACK, '#2f3130', '#6b4238', 5, 1), ...paint(26.0, L - 0.5, 233, '#a0a4a2', '#8a5f72'), ...banner(25.7, 28.1, 2.12, 2.86, '#a5423a', '#b9b3a6', 1), ...banner(28.2, L - 0.3, 2.1, 2.84, '#b0a04c', '#4a5570', 2),
    ...[CUT[1], CUT[2], CUT[3]].map((s) => K.block4(at(s) - 0.17, b0 - 0.13, at(s) + 0.17, b0 + 0.1, 0, 3.14, PIER, 'brick', '#6d4236')), K.hull('#2b2c2d', ...([[0, 3.14], [0, 3.3]] as const).flatMap(([, y]): P3[] => [[at(CUT[1]) - 0.2, b0 - 0.16, y], [at(CUT[1]) + 0.2, b0 - 0.16, y], [at(CUT[1]) - 0.14, b0 + 0.12, y], [at(CUT[1]) + 0.14, b0 + 0.12, y]])),
    ...[1.2, 10.4, 18.4, 26.6].flatMap((s) => K.door(K.lift(K.front(a0, a1, b1), 0.03), at(s + 0.9), at(s), 0.02, 2.1, { frame: BROWN, leaf: '#6b6358' })),
  ],
} satisfies BuildingProfile;
