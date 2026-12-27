import type { BuildingProfile, RoofPart } from '../appearance/profile.ts';
import { disc, GLASS, painted, range, stroke, type Pt } from './kit/baldwin-north-pieces.ts';
import { garageKit } from './kit/cecil-south-lane.ts';
import { G61 as G } from './kit/cecil-south-plan.ts';
import { outhouse } from './kit/cecil-south-row.ts';

const BOARDS = '#b7b5ac', SEAM = '#a19f96', TILES = '#72726f', GREEN = '#3f6b52', FENCE = { a0: 22.75, a1: 30.3, b: -30.9, h: 2.05 };
const g = garageKit(G, { brick: BOARDS, mortar: SEAM, frame: '#c3c2bb', sill: false, surface: 'siding' }), { K } = g;

const mural = (): RoofPart[] => {
  const S = K.back(FENCE.a0, FENCE.a1, FENCE.b), F = S.F, L = F.length, zig = (y: number, h: number, n: number, up: 1 | -1): Pt[][] => range(n).map((i) => { const w = (L - 3.0) / n, s = 1.6 + i * w; return [[s, y], [s + w, y], [s + w / 2, y + up * h]]; });
  const line = (p: readonly Pt[], w: number): Pt[][] => p.slice(1).map((q, i) => stroke([p[i]![0], p[i]![1], q[0], q[1], w, w])), wave = (y: number, a: number): Pt[] => range(9).map((i): Pt => [1.2 + (i * (L - 2.2)) / 8, y + a * Math.sin(i * 0.9)]);
  return [
    ...K.boards([FENCE.a1, FENCE.b], [FENCE.a0, FENCE.b], FENCE.h, GREEN, '#345944'), ...painted(F, [[[1.4, 0.55], [L - 1.0, 0.6], [L - 1.2, 1.35], [1.5, 1.3]]], '#2a3130', 0.045), ...painted(F, line(wave(1.42, 0.07), 0.2), '#a8633f', 0.055), ...painted(F, line(wave(0.5, 0.06), 0.2), '#a8633f', 0.055),
    ...painted(F, [...zig(1.33, 0.36, 6, -1), ...zig(0.58, 0.34, 6, 1)], '#b9beb6', 0.06), ...painted(F, line(wave(1.58, 0.07), 0.05), '#1f2424', 0.065), ...painted(F, [disc(1.0, 1.55, 0.27, 10), disc(L - 0.7, 1.5, 0.2, 10)], '#b9beb6', 0.07), ...painted(F, [disc(1.06, 1.53, 0.12, 8), disc(L - 0.66, 1.48, 0.08, 8)], '#1f2424', 0.08),
  ];
};

export default {
  osm: G.osm, name: 'Garage behind 61 Cecil Street', style: 'blank', wall: BOARDS, roof: TILES, trim: '#c3c2bb', glass: GLASS, surface: 'siding', mortar: SEAM,
  roofParts: [...outhouse(K, G.a0, G.b0, G.a1, G.b1, G.top, 3.35, { tiles: TILES, line: '#60605d' }, BOARDS, '#c3c2bb'), ...g.door(0.7, g.L - 0.7, 2.1, '#bdbcb4', '#a5a49c', '#c9c8c1', 4, 5), ...g.yard('#7d7b74', '#c3c2bb'), ...mural()],
} satisfies BuildingProfile;
