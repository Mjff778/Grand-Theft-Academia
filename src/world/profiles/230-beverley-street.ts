import type { BuildingProfile, RoofPart } from '../appearance/profile.ts';
import { GLASS, houseKit, nearOnly, range, shrub, type P3, type Side } from './kit/baldwin-north-pieces.ts';
import type { AB } from './kit/baldwin-north-plan.ts';
import { houseNumber } from './kit/baldwin-south-pieces.ts';
import { EARTH, WALK, yards } from './kit/beverley-west-pieces.ts';
import { H230 as H, NO_230 } from './kit/beverley-west-plan.ts';
import { surround } from './kit/baldwin-north-gables.ts';

const BRICK = '#58423a', SEAM = '#493731', STONE = '#b4b1a8', WHITE = '#cdccc6', TILES = '#6c4a40', LINE = '#5a3d35', RED = '#7d3f37', RUBBLE = '#7c7467', BLOCK = '#8a8377';
const K = houseKit(NO_230, { brick: BRICK, mortar: SEAM, frame: WHITE, sill: STONE, shade: '#3d2c26' }), { slab, hull } = K, { a0, a1, wall: w, back, eave: E, ridge: R, bow, porch: P, floor: f } = H;
const F = K.lift(K.front(a0, a1, w), 0.03), N = K.lift(K.east(a1, back, w), 0.03), S = K.lift(K.west(a0, back, w), 0.03), B = K.lift(K.back(a0, a1, back), 0.03);

const roof = (): RoofPart[] => {
  const e: P3[] = [[E.a0, E.b1, E.y], [E.a1, E.b1, E.y], [E.a1, E.b0, E.y], [E.a0, E.b0, E.y]], n: P3 = [R.a, R.b1, R.y], s: P3 = [R.a, R.b0, R.y], down = (q: readonly P3[], d: number): P3[] => q.map(([a, b, y]) => [a, b, y - d]);
  const lip: AB[] = [[104.6, E.b1], [105.9, 2.2], [107.45, 2.5], [109.0, 2.2], [110.3, E.b1]], bulge: P3[] = lip.map(([a, b]) => [a, b, E.y]), up: P3 = [107.6, -0.6, 8.35];
  const rim = lip.slice(1).map((q, i): [AB, AB] => [lip[i]!, q]);
  return [
    hull(TILES, ...e, n, s, ...down(e, 0.05)), K.slates([[e[0]!, e[1]!, n], [e[1]!, e[2]!, s, n], [e[3]!, e[0]!, n, s], [e[2]!, e[3]!, s]], 0.2, LINE), hull(TILES, ...bulge, ...down(bulge, 0.05), up, [106.2, 0.4, 7.7], [109, 0.4, 7.7]),
    K.prism([[E.a0, E.b0], [E.a1, E.b0], [E.a1, E.b1], [E.a0, E.b1]], E.y - 0.24, E.y - 0.05, WHITE), K.prism([...lip, [110.3, 1], [104.6, 1]], E.y - 0.24, E.y - 0.05, WHITE), ...nearOnly(rim.map(([[p, q], [r, s1]]) => hull(WHITE, ...[E.y - 0.3, E.y + 0.02].flatMap((y): P3[] => [[p, q, y], [r, s1, y], [p, q + 0.06, y], [r, s1 + 0.06, y]])))), K.gutter(110.4, E.a1, E.b1, E.y, WHITE),
    ...K.stack(105.95, -1.5, 0.6, 0.95, 6.5, 10.8, BRICK, SEAM, '#4a3731', 2), ...K.stack(113.95, -1.7, 0.95, 0.6, 6.9, 10.4, BRICK, SEAM, '#4a3731', 2), ...K.stack(105.6, -8.2, 0.5, 0.5, 6.5, 9.9, BRICK, SEAM, '#4a3731', 1),
  ];
};
const front = (): RoofPart[] => {
  const facets = bow.slice(1).map((q, i): Side => ({ F: K.lift(K.side(bow[i]!, q), 0.03).F, s: (at) => at }));
  facets.forEach((q) => { const m = q.F.length / 2; K.sash(q, m - 0.31, m + 0.31, 1.6, 3.1); K.sash(q, m - 0.31, m + 0.31, 4.9, 6.15); });
  for (const i of [1, 2]) { const q = facets[i]!, m = q.F.length / 2; K.sash(q, m - 0.38, m + 0.38, 0.22, 0.72, { sill: false, rail: 0 }); }
  K.sash(F, 111.4, 113.2, 4.85, 6.15, { lights: 2, rail: 0 });
  return [
    ...[[3.12, 3.38, 0.05], [6.17, 6.42, 0.05], [0.74, 0.95, 0.09]].map(([y0, y1, out]) => K.course(bow, y0!, y1!, out!, STONE)), K.course(bow, 1.42, 1.58, 0.09, STONE), K.course(bow, 4.72, 4.88, 0.09, STONE), K.course(bow, 0, 0.2, 0.1, RUBBLE, 'rough-stone', '#676055'), K.on(F, 111.25, 113.35, 6.18, 6.42, 0.05, STONE), K.course([[a0, -9], [a0, w]], 0, 0.85, 0.05, RUBBLE, 'rough-stone', '#676055'),
  ];
};
const porch = (): RoofPart[] => {
  const V = K.lift(K.front(P.a0, P.a1, P.b), 0.04), T = K.lift(K.east(P.a1, w, P.b), 0.04), eave: P3[] = [[109.0, w - 0.02, P.eave], [109.0, 4.0, P.eave], [115.85, 4.0, P.eave], [115.85, w - 0.02, P.eave]], ridge: P3[] = [[109.9, w - 0.02, P.ridge], [114.4, w - 0.02, P.ridge], [110.6, 1.7, P.ridge - 0.12], [113.9, 1.7, P.ridge - 0.12]];
  K.sash(V, 110.1, 111.5, 1.55, 2.95, { lights: 2, rail: 0 }); K.sash(V, 113.3, 114.1, 1.55, 2.95, { rail: 0 }); K.sash(T, 1.0, 2.9, 1.65, 2.95, { lights: 2, rail: 0 });
  return [
    K.course([[P.a0, P.b], [P.a1, P.b], [P.a1, w]], 3.0, P.top, 0.03, WHITE), ...[surround(V, 110.1, 111.5, 1.55, 2.95, 0.1, WHITE, 0), surround(V, 113.3, 114.1, 1.55, 2.95, 0.08, WHITE, 0), surround(T, 1.0, 2.9, 1.65, 2.95, 0.1, WHITE, 0)], K.on(V, 109.6, 110.0, 0, 3.0, 0.1, BRICK), K.on(V, 114.2, 114.85, 0, 3.0, 0.1, BRICK), ...houseNumber(V.F, V.s(109.8), 2.2, 0.17, '230', '#c5c3bb', 0.115),
    ...K.door(V, 111.85, 113.0, f, 2.97, { frame: WHITE, leaf: '#c6c5bf', panes: [[0.2, 0.5, 0.8, 0.92]], knob: 'l' }), hull(RED, ...eave, ...ridge, ...eave.map(([a, b, y]): P3 => [a, b, y - 0.06])), K.slates([[eave[1]!, eave[2]!, ridge[3]!, ridge[2]!], [eave[0]!, eave[1]!, ridge[2]!, ridge[0]!], [eave[2]!, eave[3]!, ridge[1]!, ridge[3]!]], 0.3, '#6b342d'), slab(109.05, w, 115.8, 3.95, P.eave - 0.16, P.eave - 0.05, WHITE), slab(109.0, 3.92, 115.85, 4.0, P.eave - 0.24, P.eave - 0.02, WHITE), slab(115.77, w, 115.85, 4.0, P.eave - 0.24, P.eave - 0.02, WHITE),
    slab(111.55, P.b, 113.35, 3.75, 0, f, WALK), ...K.flight(111.55, 113.35, 3.75, f, 5, 0.28, WALK, '#a5a096'), ...range(3).flatMap((i) => [[111.3, 111.55], [113.35, 113.6]].map(([p, q]) => K.block4(p!, P.b + 0.42 * i, q!, P.b + 0.42 * (i + 1), 0, 1.0 - 0.28 * i, BRICK, 'brick', SEAM))), ...K.fence([[113.47, 3.3, 1.0], [113.47, 4.4, 0.45]], 0.75, WHITE, { pitch: 0.18 }), K.paving(111.7, 4.95, 113.2, 5.7, WALK),
  ];
};
const rest = (): RoofPart[] => {
  const box = (a: number, k: 1 | -1, b0: number, b1: number, y0: number, y1: number, colour: string): RoofPart => slab(Math.min(a, a + k * 0.75), b0, Math.max(a, a + k * 0.75), b1, y0, y1, colour), NB = K.lift(K.east(a1 + 0.75, -6.3, -3.7), 0.03), SB = K.lift(K.west(a0 - 0.75, -7.4, -4.4), 0.03);
  K.sash(NB, -5.9, -4.1, 2.7, 4.1, { lights: 3, rail: 0, sill: false }); K.sash(SB, -7.0, -4.8, 1.6, 2.9, { lights: 3, rail: 0, sill: false });
  for (const s of [N, S]) for (const b of [-10.6, -13.4]) for (const y of [1.6, 4.7]) K.sash(s, b - 0.42, b + 0.42, y, y + 1.5); K.sash(S, -2.9, -2.1, 4.7, 6.1); K.sash(N, -1.6, -0.8, 4.7, 6.1);
  for (const a of [107.0, 107.9, 112.2, 113.1]) K.sash(B, a - 0.38, a + 0.38, 4.7, 6.2); K.sash(B, 106.8, 108.2, 1.5, 2.9, { lights: 2, rail: 0 });
  return [
    box(a1, 1, -6.3, -3.7, 1.9, 4.5, '#b0a78f'), hull('#8a8270', [a1, -6.35, 4.85], [a1, -3.65, 4.85], [a1 + 0.82, -6.35, 4.48], [a1 + 0.82, -3.65, 4.48], [a1, -6.35, 4.45], [a1, -3.65, 4.45]), box(a0, -1, -7.4, -4.4, 0.7, 3.1, '#b0a78f'), hull(TILES, [a0, -7.45, 3.5], [a0, -4.35, 3.5], [a0 - 0.82, -7.45, 3.08], [a0 - 0.82, -4.35, 3.08], [a0, -7.45, 3.05], [a0, -4.35, 3.05]),
    ...K.door(B, 110.0, 110.9, 0.3, 2.4, { frame: WHITE, leaf: '#6a5548' }), slab(109.8, back - 1.1, 111.1, back, 0, 0.3, WALK), slab(109.8, back - 1.4, 111.1, back - 1.1, 0, 0.15, WALK),
    K.block4(104.75, 4.85, 111.15, 5.15, 0, 0.5, BLOCK, 'rough-stone', '#747065'), K.block4(104.75, 1.7, 105.0, 4.85, 0, 0.5, BLOCK, 'rough-stone', '#747065'), K.block4(110.9, 3.4, 111.15, 4.85, 0, 0.5, BLOCK, 'rough-stone', '#747065'), slab(105.0, 2.2, 110.9, 4.85, 0, 0.38, EARTH), ...[105.7, 107.0, 108.4, 109.8].flatMap((a, i) => shrub(K, a, 3.9 - (i % 2) * 0.5, 0.42, 0.95, 2300 + i, i % 2 ? undefined : ['#6b8245', '#5a7038', '#7a9150'])),
  ];
};
export default {
  osm: NO_230.osm, name: '230 Beverley Street', style: 'blank', wall: BRICK, roof: TILES, trim: WHITE, glass: GLASS, surface: 'brick', mortar: SEAM,
  doors: [{ wall: K.ab(112.42, P.b), width: 1.05, height: 2.95, shape: 'rect' }], roofParts: [...roof(), ...front(), ...porch(), ...rest(), ...yards(K, NO_230, [WALK, false, EARTH]), ...K.joinery()],
} satisfies BuildingProfile;
