import type { BuildingProfile, RoofPart } from '../appearance/profile.ts';
import { GLASS, nearOnly, painted, range } from './kit/baldwin-north-pieces.ts';
import { GARAGES as G, NO_GARAGES } from './kit/beverley-east-south-plan.ts';
import { garageKit } from './kit/cecil-south-lane.ts';
import { scrawl } from './kit/henry-west-scrawls.ts';

const BLOCK = '#99958b', SEAM = '#827e75', BRICK = '#7c4133', GREEN = '#4c5a48', PAINT = '#bfbdb4', WOOD = '#7a756a', GROOVE = '#5f5a51', TAUPE = '#8b8175', FOLD = '#736a5f', BROWN = '#4a3a33', WHITE = '#c3c1ba', FELT = '#59595a', INK = '#2b2a2b', GREY = '#a2a0a3';
const kits = G.tops.map((top, i) => garageKit({ osm: NO_GARAGES.osm, centre: NO_GARAGES.centre, row: NO_GARAGES.row!, a0: G.a[i]!, a1: G.a[i + 1]!, b0: G.b0, b1: G.b1, top }, { brick: BLOCK, mortar: SEAM, frame: WHITE, sill: false, surface: 'stone' }));
const [one, two, three, four] = kits as [typeof kits[0], typeof kits[0], typeof kits[0], typeof kits[0]], { K } = one, b0 = G.b0, b1 = G.b1;
const spray = (g: typeof one, s0: number, s1: number, y0: number, y1: number, n: number, seed: number, wide = GREY): RoofPart[] => nearOnly([...painted(g.F, scrawl(s0, s1, y0, y1, n, 0.2, seed), wide, 0.066), ...painted(g.F, scrawl(s0, s1, y0, y1, n, 0.045, seed), INK, 0.072)]);
const roof = (i: number, over: number, edge: string, lining: string, felt = FELT): RoofPart[] => { const l = G.a[i]!, r = G.a[i + 1]!, y = G.tops[i]!; return [K.slab(l - 0.02, b0 - over, r + 0.02, b1 + 0.12, y, y + 0.1, felt), K.slab(l, b0 - over, r, b0 + 0.02, y - 0.16, y, lining), K.slab(l, b0 - over - 0.05, r, b0 - over + 0.02, y - 0.12, y + 0.12, edge)]; };
const parts = (): RoofPart[] => [
  ...roof(0, 0.4, GREEN, GREEN), one.around(0, G.tops[0] - 0.05, 0.03, BRICK), K.on(one.lane, G.a[0] + 0.5, G.a[1] - 0.45, 2.15, 2.85, 0.06, PAINT), ...one.door(0.6, 2.95, 2.15, '#b7b4a8', '#98958a', PAINT, 10, 1), K.on(one.lane, G.a[0] + 0.55, G.a[1] - 3.35, 0.02, 2.15, 0.04, '#1c1c1e'), ...spray(one, 0.75, 2.8, 0.4, 1.8, 4, 11, '#5f7fa8'), ...nearOnly(painted(one.F, scrawl(0.8, 4.6, 2.35, 2.7, 7, 0.035, 23), INK, 0.066)),
  ...roof(1, 0.18, WOOD, GROOVE), K.course([[G.a[2], b0], [G.a[1], b0]], 2.2, G.tops[1], 0.05, WOOD), K.course([[G.a[2], b0], [G.a[1], b0]], 0, 2.2, 0.03, '#8a857b'), ...nearOnly(range(34).map((i) => K.on(two.lane, G.a[1] + 0.12 + i * 0.205, G.a[1] + 0.14 + i * 0.205, 2.22, G.tops[1], 0.035, GROOVE))), ...two.door(2.2, 5.9, 2.15, WHITE, '#9f9d96', '#a5a298', 14, 1), ...K.door(two.lane, G.a[2] - 1.5, G.a[2] - 0.6, 0.03, 2.05, { frame: '#a5a298', leaf: '#aaa69a' }), ...spray(two, 2.4, 5.7, 0.35, 1.9, 6, 37, '#8f8d90'),
  ...roof(2, 0.32, BROWN, WHITE), ...three.door(0.75, 3.15, 2.3, TAUPE, FOLD, WHITE, 4, 4), ...three.door(3.85, 6.35, 2.3, TAUPE, FOLD, WHITE, 4, 4), ...spray(three, 0.95, 3.0, 0.4, 1.9, 4, 51), ...spray(three, 4.05, 6.15, 0.35, 2.0, 3, 67, '#5e5b5c'), ...K.pipe(three.lane, G.a[3] - 0.18, 0.1, G.tops[2] - 0.1, BROWN),
  ...roof(3, 0.32, BROWN, WHITE), ...four.door(1.0, 3.7, 2.15, TAUPE, FOLD, WHITE, 4, 5), ...four.door(4.35, 6.75, 2.15, TAUPE, FOLD, WHITE, 4, 4), ...spray(four, 1.2, 3.5, 0.35, 1.8, 3, 83), ...spray(four, 4.5, 6.6, 0.4, 1.8, 4, 97), ...K.pipe(four.lane, G.a[4] - 0.2, 0.1, G.tops[3] - 0.1, BROWN),
  ...kits.flatMap((g) => g.yard('#6b6358', WHITE)),
];
export default { osm: NO_GARAGES.osm, name: 'Garages behind 215 to 209 Beverley Street', style: 'blank', wall: BLOCK, roof: FELT, trim: WHITE, glass: GLASS, surface: 'stone', mortar: SEAM, roofParts: parts() } satisfies BuildingProfile;
