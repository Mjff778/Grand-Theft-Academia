import type { BuildingProfile, RoofPart } from '../appearance/profile.ts';
import { GLASS, nearOnly, range, shrub, type P3 } from './kit/baldwin-north-pieces.ts';
import { BEDS, V39 as V } from './kit/cecil-east-plan.ts';
import { balusters, pillar } from './kit/cecil-south-row.ts';
import { villaKit } from './kit/cecil-villas.ts';

const PAINT = '#b8b5ab', SEAM = '#a5a298', TEAL = '#3f7566', WHITE = '#cfcdc5', TILES = { tiles: '#565b60', line: '#474c50' };
const T = villaKit(V, { brick: PAINT, mortar: SEAM, surface: 'painted-brick', frame: '#c5c3bb', wood: WHITE, eaves: '#b9b7ae', stone: '#aeaba1', band: '#adaaa0', roof: TILES, recess: '#b3b0a6', lining: '#a7a9ab' }), { K, X } = T;

const porch = (): RoofPart[] => {
  const w = V.wall, b = 1.0, f = 0.9, p = 125.75, q = 133.45, beam = 3.55, eave = 3.85, top = 4.75, e = b + 0.3, g = X(1.4), G = { half: 1.5, y: 4.95 }, cols = [126.0, 128.1, 130.8, 133.2], low: P3[] = [[p - 0.3, e, eave], [q + 0.3, e, eave], [q + 0.3, w, eave], [p - 0.3, w, eave]], up: P3[] = [[p + 0.7, w, top], [q - 0.7, w, top]], S = K.front(p, q, b);
  return [
    K.slab(p, w - 0.05, q, b, 0.62, f, '#8d8a81'), K.slab(p, w, q, b - 0.06, 0, 0.65, '#4d5350'), ...cols.flatMap((a) => pillar(K, a, b - 0.24, f + 0.95, beam, WHITE, [PAINT, SEAM, TEAL, 'painted-brick'], 0.12, 0.46)), ...pillar(K, q - 0.25, w + 0.5, f + 0.95, beam, WHITE, [PAINT, SEAM, TEAL, 'painted-brick'], 0.12, 0.46),
    ...([[128.33, 130.57], [131.03, 132.97]] as const).flatMap(([l, r]) => [...balusters(K, l, r, b - 0.24, f + 0.1, f + 0.9, WHITE, TEAL), ...K.fence([[l, b - 0.1, 0], [r, b - 0.1, 0]], 0.6, TEAL, { pitch: 0.12, width: 0.05, posts: false })]),
    K.slab(p, b - 0.4, q, b - 0.08, beam, eave - 0.02, WHITE), K.slab(p, w, p + 0.3, b - 0.3, beam, eave - 0.02, WHITE), K.slab(q - 0.3, w, q, b - 0.3, beam, eave - 0.02, WHITE), K.slab(p - 0.2, w, q + 0.2, e - 0.1, eave - 0.1, eave, '#a9abad'),
    K.hull(TILES.tiles, ...low, ...up, ...low.map(([a, v, y]): P3 => [a, v, y - 0.05])), K.slates([[low[0]!, low[1]!, up[1]!, up[0]!], [low[1]!, low[2]!, up[1]!], [low[3]!, low[0]!, up[0]!]], 0.19, TILES.line), K.slab(p - 0.32, e - 0.02, q + 0.32, e + 0.04, eave - 0.13, eave + 0.02, WHITE),
    ...K.pitched('b', g, g - G.half, g + G.half, w + 0.4, e + 0.2, G.y, eave + 0.02, TILES.tiles, TILES.line, { thick: 0.09, pitch: 0.18 }), K.hull('#8c8f8a', [g - G.half + 0.25, e + 0.02, eave - 0.02], [g + G.half - 0.25, e + 0.02, eave - 0.02], [g, e + 0.02, G.y - 0.2], [g - G.half + 0.25, e - 0.2, eave - 0.02], [g + G.half - 0.25, e - 0.2, eave - 0.02], [g, e - 0.2, G.y - 0.2]), ...K.barge(g - G.half, g + G.half, eave + 0.02, [g, G.y], e + 0.24, WHITE, 0.18, 0.06), K.slab(g - G.half, e, g + G.half, e + 0.22, eave - 0.14, eave + 0.02, WHITE),
    ...K.flight(126.35, 127.75, b, f, 4, 0.3, '#8d8a81', '#9c998f'), ...K.door(T.face, g - 0.55, g + 0.55, f, 3.3, { frame: WHITE, leaf: '#6b5a49', light: 0.45, panes: [[0.25, 0.5, 0.75, 0.9]] }), ...nearOnly([K.on(S, p, q, beam - 0.06, beam + 0.02, -0.06, TEAL, -0.42)]),
  ];
};
const edges = (): RoofPart[] => {
  const { g, G } = T, b = V.face + 0.56, S = K.lift(K.back(130.2, 134.6, -24.6), 0.02); for (const a of [131.4, 133.4]) for (const [y0, y1] of [[1.2, 2.8], [4.4, 5.9]] as const) K.sash(S, a - 0.45, a + 0.45, y0, y1);
  return [...K.barge(g - G.half - 0.04, g + G.half + 0.04, G.foot + 0.04, [g, G.y + 0.05], b + 0.03, TEAL, 0.17, 0.05), K.slab(g - 2.06, V.face + 0.4, g + 2.06, V.face + 0.52, 7.27, 7.42, TEAL), ...K.barge(X(2.43) , X(5.33), 10.55, [X(3.875), 11.72], V.wall + 0.55 - 2.75, TEAL, 0.16, 0.05), ...T.room(4.5, 8.9, -24.6, 6.9, '#4f5357', '#a5a298'), ...K.stack(132.7, -6.4, 0.66, 1.0, 9.2, 12.9, '#7d4c3c', '#6d4134', '#6a665f', 2)];
};
const yard = (): RoofPart[] => { const S = '#8b8475'; return [...K.boards([128.4, 4.9], [131.6, 4.9], 1.05, S, '#6f695c'), ...K.boards([131.6, 4.9], [134.6, 4.9], 1.05, S, '#6f695c'), ...nearOnly(range(2).map((i) => K.slab(126.5, 2.3 + i * 0.75, 127.6, 2.95 + i * 0.75, 0, 0.07, '#98948a')))]; };

export default {
  osm: V.osm, name: '39 Cecil Street', style: 'blank', wall: PAINT, roof: TILES.tiles, trim: WHITE, glass: GLASS, surface: 'painted-brick', mortar: SEAM,
  doors: [{ wall: K.ab(X(1.4), V.wall), width: 1.0, height: 3.2, shape: 'rect' }],
  roofParts: [...BEDS[39].flatMap((a, i) => [K.bed(a, 2.9, '#3f5230'), ...nearOnly(shrub(K, a, 2.9, 0.5, 0.5, 300 + 39 + i))]), ...T.body({ dormers: WHITE }), ...porch(), ...edges(), ...yard(), ...K.joinery()],
} satisfies BuildingProfile;
