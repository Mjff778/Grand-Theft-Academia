import type { BuildingProfile, RoofPart } from '../appearance/profile.ts';
import { CONCRETE, houseKit, IRON, nearOnly, range, WHITE, type P3, type Side } from './kit/baldwin-north-pieces.ts';
import { H122, NO_122 } from './kit/baldwin-north-plan.ts';

const STUCCO = '#b1afa6', LINE = '#8c8a81', PALE = '#bdbbb2', TILES = '#5f584f', SEAM = '#48423b', RED = '#5e2a29', K = houseKit(NO_122, { brick: STUCCO, mortar: LINE, frame: WHITE, sill: '#aca798', surface: 'stucco', shade: '#6b675d' });
const { front, back, west, east, on, sash, hull, slab, course } = K, { a0, low, a1, b0, b1, eave, shoulder, roof: R } = H122, wall = front(a0, a1, b1), FLOOR = 0.45, DECK = 4.7;

const pair = (S: Side, p: number, q: number, y0: number, y1: number, post: number): RoofPart[] => { sash(S, p, q, y0, y1, { rail: 0, lights: 2 }); const c = (p + q) / 2; return nearOnly([on(S, c - post / 2, c + post / 2, y0, y1, 0.085, WHITE, 0)]); };
const face = (): RoofPart[] => {
  const tall = [[0.17, 1.27], [2.12, 3.27], [4.08, 5.22]] as const, small = [[0.32, 1.0], [2.26, 2.97], [4.2, 4.92]] as const;
  return [
    ...tall.flatMap(([p, q]) => [...pair(wall, p, q, 9.42, 11.04, 0.2), ...pair(wall, p, q, 7.3, 8.98, 0.2), ...nearOnly([on(wall, p - 0.12, q + 0.12, 9.1, 9.28, 0.06, PALE), on(wall, p - 0.12, p - 0.05, 7.0, 11.1, 0.03, PALE), on(wall, q + 0.05, q + 0.12, 7.0, 11.1, 0.03, PALE)])]),
    ...small.flatMap(([p, q]) => pair(wall, p, q, 4.32, 5.85, 0.16)), ...small.slice(0, 2).flatMap(([p, q]) => pair(wall, p, q, 1.0, 2.6, 0.16)),
    { type: 'scoreLines', faces: ([[front(low, a1, b1), a1 - low], [east(a1, b0, b1), b1 - b0]] as const).map(([S, L]) => [S.F.at3(0, 0, 0.4), S.F.at3(L, 0, 0.4), S.F.at3(L, 0, 6.7), S.F.at3(0, 0, 6.7)]), dir: 'courses', pitch: 0.36, width: 0.02, out: 0.012, colour: LINE },
    ...nearOnly([course([[a0, b1], [a1, b1]], 6.76, 6.86, 0.05, PALE), course([[a0, b1], [a1, b1]], 11.12, 11.2, 0.08, PALE), ...range(19).map((i) => on(wall, a0 + 0.12 + i * 0.33, a0 + 0.26 + i * 0.33, 11.2, 11.33, 0.16, '#cfcabb'))]),
    hull(TILES, [low - 0.1, b1 + 0.05, shoulder], [a0, b1 + 0.05, shoulder], [a0, b1 + 0.05, shoulder + 0.6], [low - 0.1, -8.05, shoulder], [a0, -8.05, shoulder], [a0, -8.05, shoulder + 0.6]),
  ];
};
const roof = (): RoofPart[] => {
  const o = 0.3, y = eave, e: P3[] = [[a0 - o, b1 + o, y], [a1 + o, b1 + o, y], [a1 + o, b0, y], [a0 - o, b0, y]], t: P3[] = [[R.a0, R.b, R.y], [R.a1, R.b, R.y], [R.a1, b0, R.y], [R.a0, b0, R.y]], G = { a: 2.7, b: 1.98, y0: 12.05, half: 1.02, peak: 13.3 }, S = front(G.a - 0.6, G.a + 0.6, G.b);
  sash(S, G.a - 0.4, G.a + 0.4, 12.12, 12.5, { rail: 0, sill: false });
  const B = back(a0, a1, b0); pair(B, 1.6, 2.4, 9.3, 11.0, 0.12); pair(B, 1.6, 2.4, 7.2, 8.9, 0.12);
  return [
    hull(TILES, ...e, ...t), K.slates([[e[0]!, e[1]!, t[1]!, t[0]!], [e[1]!, e[2]!, t[2]!, t[1]!], [e[3]!, e[0]!, t[0]!, t[3]!]], 0.2, SEAM), hull(WHITE, ...e, ...e.map(([a, b]): P3 => [a, b, y - 0.1])), hull('#8f8a81', ...t.map(([a, b]): P3 => [a, b, y + 1]), ...t.map(([a, b]): P3 => [a, b, R.y + 0.03])),
    ...nearOnly([slab(2.42, -7, 2.58, R.b - 0.2, R.y, R.y + 0.05, SEAM), slab(2.42, b0 + 1, 2.58, -9, R.y, R.y + 0.05, SEAM), ...[-1.5, -5, -8.5, -12].map((b) => slab(5.05, b - 0.12, 5.35, b + 0.12, 12.2, 12.75, '#bfbcb4'))]),
    hull(STUCCO, ...[b0 - 0.02, b0 + 0.2].flatMap((v): P3[] => [[a0, v, y - 0.15], [a1, v, y - 0.15], [a1, v, y + 0.1], [a0, v, y + 0.1], [R.a0, v, R.y + 0.04], [R.a1, v, R.y + 0.04]])),
    hull('#cfccc2', ...[G.b, 1.0].flatMap((v): P3[] => [[G.a - 0.85, v, G.y0 - 0.15], [G.a + 0.85, v, G.y0 - 0.15], [G.a, v, G.peak - 0.15]])), on(S, G.a - 0.62, G.a + 0.62, G.y0 - 0.06, G.y0 + 0.06, 0.1, WHITE),
    ...([-1, 1] as const).flatMap((k) => K.slope([[G.a + k * G.half, G.b + 0.28, G.y0], [G.a, G.b + 0.28, G.peak], [G.a, 1.2, G.peak], [G.a + k * G.half, 1.2, G.y0]], TILES, SEAM, 0.08)), ...K.barge(G.a - G.half, G.a + G.half, G.y0 - 0.02, [G.a, G.peak], G.b + 0.31, WHITE, 0.18),
  ];
};
const porch = (): RoofPart[] => {
  const l = 3.02, r = 6.02, c = (l + r) / 2, b = 4.35, y = 3.5, peak = 4.2, pier = (a: number): RoofPart[] => [slab(a - 0.18, 3.95, a + 0.18, 4.31, 0, 1.4, STUCCO), slab(a - 0.21, 3.92, a + 0.21, 4.34, 1.4, 1.47, PALE), slab(a - 0.075, 4.05, a + 0.075, 4.2, 1.47, 3.24, RED)];
  return [
    ...pier(3.45), ...pier(5.55), slab(3.2, 4.0, 5.84, 4.24, 3.22, 3.42, WHITE), slab(3.2, b1, 3.4, 4.1, 3.22, 3.42, WHITE), slab(5.64, b1, 5.84, 4.1, 3.22, 3.42, WHITE), slab(3.2, b1, 5.84, 4.2, 3.4, 3.46, '#d9d5cc'),
    hull(PALE, ...[4.24, 4.1].flatMap((v): P3[] => [[l + 0.15, v, y - 0.08], [r - 0.15, v, y - 0.08], [c, v, peak - 0.1]])), ...([-1, 1] as const).flatMap((k) => K.slope([[c + k * 1.5, b, y - 0.02], [c, b, peak], [c, b1, peak], [c + k * 1.5, b1, y - 0.02]], TILES, SEAM, 0.1)), ...K.barge(l, r, y - 0.04, [c, peak], b + 0.03, WHITE, 0.14),
    ...K.door(wall, 4.06, 5.0, FLOOR, 2.62, { frame: '#2a2927', leaf: '#1f1f20', panes: [[0.14, 0.62, 0.46, 0.93], [0.54, 0.62, 0.86, 0.93]] }), ...nearOnly([on(wall, 4.42, 4.68, 2.78, 2.95, 0.03, '#2a2a28'), on(wall, 3.72, 3.84, 1.95, 2.3, 0.14, IRON), on(wall, 5.24, 5.36, 1.95, 2.3, 0.14, IRON)]),
    slab(low - 0.02, b1 - 0.1, a1, DECK, 0, FLOOR, CONCRETE), ...K.flight(3.68, 5.32, DECK, FLOOR, 3, 0.32, CONCRETE),
    ...nearOnly(range(4).flatMap((i) => [slab(0.4 + i * 0.6, 2.9, 0.43 + i * 0.6, 3.5, FLOOR + 0.42, FLOOR + 0.46, '#a9adb0'), slab(0.4 + i * 0.6, 2.9, 0.43 + i * 0.6, 2.93, FLOOR, FLOOR + 0.44, '#a9adb0'), slab(0.4 + i * 0.6, 3.47, 0.43 + i * 0.6, 3.5, FLOOR, FLOOR + 0.44, '#a9adb0')])),
  ];
};
const rest = (): RoofPart[] => {
  const E = east(a1, b0, b1), W = west(a0, b0, b1), X = back(1.47, 5.23, -17.85);
  return [
    ...[-3.4, -7.6, -11.8].flatMap((b) => [1.2, 4.3, 7.4, 9.6].flatMap((y) => pair(E, b - 0.35, b + 0.35, y, y + 1.3, 0.1))), ...[-4.5, -11].flatMap((b) => [7.6, 9.7].flatMap((y) => pair(W, b - 0.3, b + 0.3, y, y + 1.1, 0.1))),
    ...pair(X, 1.9, 2.8, 4.0, 5.4, 0.1), ...pair(X, 1.9, 2.8, 1.0, 2.4, 0.1), ...K.door(X, 3.7, 4.6, 0.02, 2.1, { frame: WHITE, leaf: '#77736a' }), slab(1.4, -17.92, 5.3, b0, 6.14, 6.3, '#6f685d'), ...K.fence([[5.25, b0, 6.3], [5.25, -17.85, 6.3], [1.45, -17.85, 6.3], [1.45, b0, 6.3]], 1.0, IRON, { pitch: 0.14, width: 0.02 }), ...K.door(B(), 3.4, 4.2, 6.3, 8.35, { frame: WHITE, leaf: '#8d8a80' }),
    K.paving(low, 5.6, 5.8, 7.8, '#99958b'), ...K.fence([[-1.5, 9.1, 0], [3.4, 9.1, 0]], 1.0, IRON, { pitch: 0.13, width: 0.02 }), ...K.fence([[5.4, 9.1, 0], [5.9, 9.1, 0], [5.9, 5.2, 0]], 1.0, IRON, { pitch: 0.13, width: 0.02 }), ...K.fence([[3.4, 9.1, 0], [3.4, 7.7, 0]], 1.0, IRON, { pitch: 0.13, width: 0.02 }),
  ];
};
const B = (): Side => back(a0, a1, b0);

export default {
  osm: NO_122.osm, name: '122 Baldwin Street',
  style: 'blank', wall: STUCCO, roof: TILES, trim: WHITE, glass: '#2b3138', surface: 'stucco',
  doors: [{ wall: K.ab(4.53, b1), width: 0.8, height: 2.5, shape: 'rect' }],
  roofParts: [...face(), ...roof(), ...porch(), ...rest(), ...K.joinery()],
} satisfies BuildingProfile;
