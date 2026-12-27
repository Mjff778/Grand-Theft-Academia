import type { BuildingProfile } from '../appearance/profile.ts';
import { GLASS, houseKit, nearOnly, type P3, range } from './kit/baldwin-north-pieces.ts';
import { lone } from './kit/cecil-south-plan.ts';
import { SHELTER as G, shelterPieces } from './kit/henry-west-plan.ts';
import { peak } from './kit/spadina-crescent-pieces.ts';

const POST = '#6d6a50', WHITE = '#b4b7b0', TILES = '#5f6b56', LINE = '#505b49', BOARD = '#6f5b4a';
const K = houseKit({ ...lone(G), pieces: shelterPieces }, { brick: BOARD, mortar: '#5d4b3d', frame: WHITE, sill: false }), { a0, a1, b0, b1 } = G, y = 2.4, r = 3.75, e = 0.3, c = (b0 + b1) / 2, F = K.back(a0 - e, a1 + e, b0 - e);
const low: P3[] = [[a0 - e, b0 - e, y], [a1 + e, b0 - e, y], [a1 + e, b1 + e, y], [a0 - e, b1 + e, y]], top: P3[] = [[a0 + 2.6, c, r], [a1 - 2.6, c, r]], m = (a0 + a1) / 2 + 0.9;
const posts = [[a0 + 0.1, b0 + 0.1], [a1 - 0.1, b0 + 0.1], [a0 + 0.1, c], [a1 - 0.1, c]] as const;

export default {
  osm: G.osm, name: 'Shelter behind 60 Henry Street', style: 'blank', wall: BOARD, roof: '#8d8a83', trim: WHITE, glass: GLASS, surface: 'siding', mortar: '#5d4b3d',
  roofParts: [
    K.hull(TILES, ...low, ...top, ...low.map(([a, b]): P3 => [a, b, y - 0.06])), K.slates([[low[0]!, low[1]!, top[1]!, top[0]!], [low[2]!, low[3]!, top[0]!, top[1]!], [low[1]!, low[2]!, top[1]!], [low[3]!, low[0]!, top[0]!]], 0.2, LINE),
    ...([[a0 - e, b0 - e, a1 + e, b0 - e + 0.08], [a0 - e, b1 + e - 0.08, a1 + e, b1 + e], [a0 - e, b0 - e, a0 - e + 0.08, b1 + e], [a1 + e - 0.08, b0 - e, a1 + e, b1 + e]] as const).map(([p, q, s, t]) => K.slab(p, q, s, t, y - 0.3, y, WHITE)),
    ...posts.flatMap(([a, b]) => { const k = a < m - 0.9 ? 1 : -1; return [K.slab(a - 0.08, b - 0.08, a + 0.08, b + 0.08, 0, y - 0.05, POST), K.hull(POST, ...[b - 0.04, b + 0.04].flatMap((v): P3[] => [[a, v, 1.5], [a, v, 1.35], [a + k * 0.8, v, y - 0.1], [a + k * 0.95, v, y - 0.1]]))]; }), K.slab(a0, b0, a1, b0 + 0.14, y - 0.24, y - 0.05, POST), K.slab(a0, c - 0.07, a1, c + 0.07, y - 0.24, y - 0.05, POST),
    ...K.pitched('b', m, m - 1.55, m + 1.55, b0 - e - 0.1, c, 3.7, y + 0.02, TILES, LINE, { thick: 0.08 }), ...peak(K, [m + 1.4, b0 - e], [m - 1.4, b0 - e], { at: m, half: 1.5, foot: y, y: 3.7 }, y, WHITE, 'siding', '#a3a69f', 0.05), ...K.barge(m - 1.58, m + 1.58, y + 0.02, [m, 3.74], b0 - e - 0.1, WHITE, 0.16),
    ...nearOnly(range(20).flatMap((i) => { const a = a0 + 0.1 + (i * (a1 - a0 - 0.2)) / 19, S = K.back(a0, a1, b1 - 0.35); return [K.on(S, a - 0.02, a + 0.02, 1.5, 2.1, 0.03, '#8b7a63')]; })), ...nearOnly([1.55, 1.8, 2.05].map((v) => K.on(K.back(a0, a1, b1 - 0.35), a0 + 0.05, a1 - 0.05, v, v + 0.04, 0.035, '#8b7a63'))), K.paving(a0 + 0.1, b0 + 0.1, a1 - 0.1, b1 - 0.4, '#8b8882', 0.11), K.on(F, m - 0.2, m + 0.2, y + 0.35, y + 0.75, 0.07, '#8f9490'),
  ],
} satisfies BuildingProfile;
