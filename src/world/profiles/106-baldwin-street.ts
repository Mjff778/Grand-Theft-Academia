import type { BuildingProfile, RoofPart } from '../appearance/profile.ts';
import { CONCRETE, GLASS, houseKit, nearOnly, range, shrub, WHITE, type P3, type Pt, type Side } from './kit/baldwin-north-pieces.ts';
import { BAY_106 as BAY, H106, NO_106 } from './kit/baldwin-north-plan.ts';
import { carved, crown, cuts, dormer, dots, endWall, gable, mainRoof, turned, type Slopes } from './kit/baldwin-north-gables.ts';

const PAINT = '#8a8775', SEAM = '#6b6c60', TILES = '#3c463e', LINE = '#2a332c', GREEN = '#313e37', K = houseKit(NO_106, { brick: PAINT, mortar: '#6c6d61', frame: WHITE, sill: WHITE, surface: 'painted-brick', shade: SEAM });
const { front, back, west, east, side, on, sash, hull, slab, course } = K, { a0, a1, b0, b1, bay: B, gable: G, porch: P, wing: W } = H106, upper = front(a0, B.a1, B.b), wall = front(B.a1, a1, b1);
const main: Slopes = { front: [B.b + 0.3, H106.eave + 0.05], back: [b0 - 0.2, 7.35], ridge: [H106.ridge.b, H106.ridge.y] }, free = (S: Side): Side => ({ F: S.F, s: (x) => x });

const face = (): RoofPart[] => {
  const mid = side(BAY[1]!, BAY[2]!), l = side(BAY[0]!, BAY[1]!), r = side(BAY[2]!, BAY[3]!), n = mid.F.length, m = l.F.length;
  const key = (S: Side, a: number, y: number): RoofPart => { const s = S.s(a); return S.F.solid([[s - 0.06, y], [s + 0.06, y], [s + 0.12, y + 0.26], [s - 0.12, y + 0.26]], -0.02, 0.05, '#7b7c6f'); };
  for (const [p, q] of [[50.86, 51.5], [51.96, 52.6]] as const) sash(upper, p, q, 4.22, 6.2, { sill: false, rail: 0.52 });
  sash(upper, 51.44, 52.06, 7.22, 8.2, { rail: 0.48 });
  sash(free(mid), n / 2 - 0.43, n / 2 + 0.43, 1.14, 3.1, { rail: 0.52 }); sash(free(l), m / 2 - 0.2, m / 2 + 0.22, 1.14, 3.05); sash(free(r), m / 2 - 0.22, m / 2 + 0.2, 1.14, 3.05);
  return [
    ...crown(upper, 50.82, 51.54, 6.2, 0.12, WHITE, '#7f8073', { shade: SEAM }), ...crown(upper, 51.92, 52.64, 6.2, 0.12, WHITE, '#7f8073', { shade: SEAM }), ...crown(upper, 51.4, 52.1, 8.2, 0.33, WHITE, '#7f8073'), ...crown(free(mid), n / 2 - 0.47, n / 2 + 0.47, 3.1, 0.12, WHITE, '#7f8073'), ...crown(free(l), m / 2 - 0.24, m / 2 + 0.26, 3.05, 0.1, WHITE, '#7f8073'), ...crown(free(r), m / 2 - 0.26, m / 2 + 0.24, 3.05, 0.1, WHITE, '#7f8073'),
    ...nearOnly([key(upper, 51.18, 6.42), key(upper, 52.28, 6.42), key(wall, 54.62, 6.52), key(free(mid), n / 2, 3.3), on(upper, 51.34, 52.16, 7.08, 7.22, 0.14, WHITE), mid.F.solid([[n / 2 - 0.55, 0.96], [n / 2 + 0.55, 0.96], [n / 2 + 0.55, 1.14], [n / 2 - 0.55, 1.14]], -0.03, 0.14, WHITE)]),
    ...K.door(wall, 54.2, 55.06, 4.14, 6.1, { frame: WHITE, leaf: '#c9cac5', panes: [[0.14, 0.1, 0.86, 0.94]] }), ...crown(wall, 54.12, 55.14, 6.1, 0.22, WHITE, '#7f8073'), ...K.door(wall, 54.08, 55.02, P.floor, 3.06, { frame: WHITE, leaf: '#cfd0cb', light: 0.62, panes: [[0.24, 0.72, 0.76, 0.84]], knob: 'l' }), ...crown(wall, 54.08, 55.02, 3.06, 0.16, WHITE, '#7f8073'),
    ...K.pipe(front(a0, 50.3, B.b), 50.12, 0.5, 6.8, WHITE, 0.2), ...K.pipe(wall, 53.66, 0.5, 6.8, WHITE, 0.2), course([[a0, B.b], [B.a1, B.b], [B.a1, b1], [a1, b1]], 0, 0.5, 0.03, '#7b7c70'), course([...BAY], 0, 0.5, 0.03, '#7b7c70'),
  ];
};
const boards = (): RoofPart[] => {
  const F = K.lift(upper, 0.38), c = F.s(G.a), f = F.F, edge: Pt[] = [[0.0, 0.8], [0.05, 0.83], [0.13, 0.93], [0.26, 1.02], [0.4, 1.12], [0.47, 1.26], [0.5, 1.52], [0.535, 1.46], [0.7, 1.58], [0.81, 1.72], [0.865, 1.88], [0.89, 2.06], [0.98, 2.1], [1.14, 2.22], [1.28, 2.38], [1.36, 2.56], [1.39, 2.72], [1.45, 2.82], [1.55, 2.87], [1.64, 2.78], [1.67, 2.64]];
  return [
    ...K.barge(G.a - G.half - 0.02, G.a + G.half + 0.02, G.foot - 0.02, [G.a, G.y + 0.01], B.b + 0.41, WHITE, 0.24, 0.08), ...carved(f, c, G, 0.2, edge, -0.03, 0.01, WHITE), ...cuts(f, c, G.y, [[0, 0.34, G.half - 0.05, 0.34 + (G.half - 0.05) * 1.69, 0.02, 0.02]], '#a9aaa4', 0.016),
    ...cuts(f, c, G.y, [[0.05, 0.46, 0.13, 0.6, 0.03, 0.1], [0.13, 0.6, 0.07, 0.76, 0.1, 0.01], [0.3, 0.86, 0.43, 1.04, 0.02, 0.09], [0.43, 1.04, 0.47, 1.18, 0.09, 0.01], [0.56, 1.28, 0.76, 1.56, 0.02, 0.09], [0.76, 1.56, 0.82, 1.72, 0.09, 0.02], [0.93, 1.86, 1.02, 2.0, 0.08, 0.06], [1.02, 2.0, 1.24, 2.26, 0.07, 0.02], [1.4, 2.46, 1.44, 2.6, 0.07, 0.03]], '#4d4f45', 0.018), ...dots(f, c, G.y, [[0.22, 0.86, 0.045], [1.53, 2.72, 0.06]], '#4d4f45', 0.018),
  ];
};
const roofs = (): RoofPart[] => {
  sash(front(53.84, 55.1, 3.42), 54.1, 54.84, 7.5, 8.84, { sill: false, rail: 0.5 }); const twin = (p: number, q: number): RoofPart[] => { sash(back(p, q, -5.65), p + 0.35, q - 0.35, 7.95, 8.9, { sill: false }); return dormer(K, p, q, -5.65, -2.9, 7.3, 9.0, 9.75, { side: GREEN, tiles: TILES, line: LINE, trim: WHITE, back: true }); };
  const c = (W.a0 + W.a1) / 2;
  return [
    ...mainRoof(K, a0 - 0.05, a1 + 0.1, main, TILES, LINE, [G.a - G.half, G.a + G.half, B.b - 0.1]), ...endWall(K, a0, -1, b0, b1, H106.eave - 0.15, main), ...endWall(K, a1, 1, b0, b1, H106.eave - 0.15, main, { colour: '#8d8f8b', kind: 'siding', out: 0.02 }), ...gable(K, G, B.b, B.top - 0.02, [a0, B.a1], main, TILES, LINE, 0.36, 0.13), ...boards(),
    ...dormer(K, 53.86, 55.08, 3.42, 0.2, 7.2, 8.92, 9.62, { side: GREEN, tiles: TILES, line: LINE, trim: WHITE, over: 0.3, feet: 0.12 }), ...twin(50.6, 52.7), ...twin(53.2, 55.3),
    K.gutter(a0 - 0.05, G.a - G.half, B.b + 0.3, H106.eave + 0.08, WHITE), K.gutter(G.a + G.half - 0.02, a1 + 0.05, B.b + 0.3, H106.eave + 0.08, WHITE), slab(B.a1, b1, a1, B.b + 0.28, H106.eave - 0.2, H106.eave - 0.02, WHITE), hull(WHITE, ...[a1 + 0.08, a1 + 0.13].flatMap((a): P3[] => [[a, B.b + 0.3, H106.eave + 0.06], [a, B.b + 0.3, H106.eave - 0.14], [a, H106.ridge.b, H106.ridge.y], [a, H106.ridge.b, H106.ridge.y - 0.22]])),
    ...K.pitched('b', c, W.a0 - 0.2, W.a1 + 0.2, W.b - 0.2, b0 + 2.2, W.ridge, W.eave + 0.02, TILES, LINE, { thick: 0.14, pitch: 0.19 }), hull(PAINT, ...[W.b, W.b + 0.15].flatMap((v): P3[] => [[W.a0, v, W.eave - 0.1], [W.a1, v, W.eave - 0.1], [c, v, W.ridge - 0.16]])),
    hull(TILES, ...[W.a0 - 0.1, W.a1 + 0.1].flatMap((a): P3[] => [[a, W.end - 0.15, W.low], [a, W.b, W.low], [a, W.b, W.low + 0.75], [a, W.end - 0.15, W.low + 0.08]])),
  ];
};
const porch = (): RoofPart[] => {
  const { a0: p, a1: q, b, floor: f, deck: y } = P, e = b + 0.05, column = (a: number): RoofPart[] => [K.block4(a - 0.27, b - 0.62, a + 0.27, b - 0.08, 0, 1.64, PAINT, 'painted-brick', '#6c6d61'), slab(a - 0.31, b - 0.66, a + 0.31, b - 0.04, 1.6, 1.74, '#cbcac3'), slab(a - 0.21, b - 0.56, a + 0.21, b - 0.14, 1.74, 1.86, WHITE), ...turned(K, a, b - 0.35, [[1.86, 0.19], [2.2, 0.185], [3.4, 0.145]], WHITE, 10), slab(a - 0.2, b - 0.55, a + 0.2, b - 0.15, 3.38, 3.5, WHITE)];
  const top = (d: number, h: number): P3[] => [[p + 0.1 - d, b1, h], [q - 0.1 + d, b1, h], [q - 0.1 + d, e - 0.1 + d, h], [p + 0.1 - d, e - 0.1 + d, h]], r = b - 0.22;
  return [
    ...column(50.03), ...column(53.67), ...column(55.36), slab(p + 0.08, b - 0.55, q - 0.08, b - 0.12, 3.48, 3.84, '#cbcac3'), slab(p + 0.08, b1, p + 0.4, b - 0.5, 3.48, 3.84, '#cbcac3'), slab(q - 0.4, b1, q - 0.08, b - 0.5, 3.48, 3.84, '#cbcac3'),
    hull(WHITE, ...top(0.02, 3.82), ...top(0.16, 3.92), ...top(0.16, 4.02)), hull('#4a4d4f', ...top(0.16, 4.02), ...top(0.05, y)), slab(p + 0.4, b1, q - 0.4, b - 0.5, 3.74, 3.83, '#a9ab9d'),
    ...K.fence([[p + 0.15, B.b, y], [p + 0.15, r, y], [q - 0.15, r, y], [q - 0.15, b1, y]], 1.0, WHITE, { pitch: 0.16, width: 0.035, thick: 0.035, foot: 0.08 }),
    slab(a0 - 0.1, b1 - 0.1, q, b, 0, f, CONCRETE), ...K.flight(53.78, 55.08, b, f, 3, 0.31, CONCRETE), ...nearOnly([slab(52.7, 4.85, 53.3, 5.15, f + 0.4, f + 0.46, '#c9c8c2'), slab(52.74, 4.9, 52.79, 5.1, f, f + 0.42, '#77776f'), slab(53.21, 4.9, 53.26, 5.1, f, f + 0.42, '#77776f'), slab(54.2, 3.9, 55.0, 4.4, f, f + 0.02, '#46553a')]),
    ...K.pipe(east(q, b1, b), b - 0.2, 0.2, 3.5, WHITE),
  ];
};
const rear = (): RoofPart[] => {
  const N = back(W.a0, W.a1, W.b), L = back(W.a0, W.a1, W.end), w = west(W.a0, W.b, b0), E = east(a1, b0, b1), M = east(W.a1, W.b, b0);
  sash(N, 52.0, 52.9, 4.1, 5.5); sash(N, 54.0, 54.8, 4.1, 5.5); sash(L, 51.6, 52.6, 1.1, 2.3, { rail: 0, lights: 2 }); sash(w, -10.2, -9.4, 1.2, 2.7); sash(w, -10.2, -9.4, 4.2, 5.5); sash(M, -10.2, -9.4, 4.2, 5.5); sash(E, -2.6, -1.8, 4.3, 5.9); sash(E, -1.0, -0.2, 7.6, 8.8);
  return [...K.door(L, 53.9, 54.8, 0.02, 2.1, { frame: WHITE, leaf: '#77776f' }), slab(53.6, W.end - 0.9, 55.1, W.end, 0, 0.04, CONCRETE)];
};
const yard = (): RoofPart[] => {
  const kerb = range(9).map((i) => slab(50.1 + i * 0.4, 9.0, 50.46 + i * 0.4, 9.2, 0, 0.14 + (i % 3) * 0.02, i % 2 ? '#8d887c' : '#9b968a'));
  return [K.bed(51.6, 8.1), K.paving(53.8, 6.6, 55.1, 9.35, '#98948b'), ...nearOnly(kerb), ...([[50.5, 6.8, 0.55, 0.9], [51.6, 7.1, 0.7, 1.6], [52.7, 7.0, 0.6, 1.1], [51.0, 8.2, 0.5, 0.7], [52.5, 8.3, 0.55, 0.6]] as const).flatMap(([a, b, r, h], i) => shrub(K, a, b, r, h, 91 + i, ['#4a6532', '#5d7a3c', '#3a5028'])), ...turned(K, 51.6, 7.1, [[0, 0.04], [2.2, 0.03]], '#5b4d3e', 5)];
};

export default {
  osm: NO_106.osm, name: '106 Baldwin Street',
  style: 'blank', wall: PAINT, roof: TILES, trim: WHITE, glass: GLASS, surface: 'painted-brick', mortar: '#6c6d61',
  doors: [{ wall: K.ab(54.55, b1), width: 0.75, height: 2.9, shape: 'rect' }],
  roofParts: [...face(), ...roofs(), ...porch(), ...rear(), ...yard(), ...K.joinery()],
} satisfies BuildingProfile;
