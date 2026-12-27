import type { BuildingProfile, RoofPart } from '../appearance/profile.ts';
import { endWall, gable, mainRoof, type Slopes } from './kit/baldwin-north-gables.ts';
import { CONCRETE, GLASS, houseKit, nearOnly, range, WHITE, type P3, type Side } from './kit/baldwin-north-pieces.ts';
import { dustbin } from './kit/baldwin-south-pieces.ts';
import { BAY_111 as BAY, PAIR_D as D, SO_111 } from './kit/baldwin-south-plan.ts';

const BROWN = '#5e4238', SEAM = '#452f28', CREAM = '#c8c0a6', TILES = '#69625a', LINE = '#4a453f', GUTTER = '#3b2a24', PAVING = '#a59b8c', K = houseKit(SO_111, { brick: BROWN, mortar: SEAM, frame: '#4a2f27', sill: false, surface: 'siding', shade: '#35241f' });
const { on, sash, hull, slab, front, back, east, side } = K, { party, a1, b0, b1, eave, ridge, gable111: G } = D, wall = front(party, a1, b1), main: Slopes = { front: [b1 + 0.34, eave + 0.03], back: [b0 - 0.25, 6.2], ridge: [ridge.b, ridge.y] };

const face = (): RoofPart[] => {
  const mid = side(BAY[1]!, BAY[2]!), l = side(BAY[0]!, BAY[1]!), r = side(BAY[2]!, BAY[3]!), free = (S: Side): Side => ({ F: S.F, s: (x) => x }), n = mid.F.length, m = l.F.length, ring = (d: number, y: number): P3[] => [[BAY[0]![0] - d, b1, y], [BAY[1]![0] - d * 0.45, BAY[1]![1] + d, y], [BAY[2]![0] + d * 0.45, BAY[2]![1] + d, y], [BAY[3]![0] + d, b1, y]];
  const plate = (p: number, q: number): RoofPart[] => { sash(wall, p, q, 4.36, 6.14, { rail: 0.3 }); return [on(wall, p - 0.2, q + 0.2, 4.16, 6.3, 0.02, CREAM), on(wall, p - 0.24, q + 0.24, 4.1, 4.24, 0.1, CREAM)]; };
  sash(free(mid), 0.36, n - 0.36, 1.08, 3.14, { rail: 0.24 }); sash(free(l), 0.2, m - 0.2, 1.08, 3.14, { rail: 0.24 }); sash(free(r), 0.2, m - 0.2, 1.08, 3.14, { rail: 0.24 });
  return [
    ...plate(3.6, 4.47), ...plate(6.68, 7.52), K.course([...BAY], 0.92, 3.42, 0.02, CREAM), K.course([...BAY], 0.84, 0.98, 0.09, CREAM), ...nearOnly(range(9).map((i) => on(free(mid), 0.08 + i * 0.18, 0.1 + i * 0.18, 3.24, 3.42, 0.04, '#a59d85'))),
    hull(CREAM, ...ring(0.12, 3.36), ...ring(0.3, 3.5), ...ring(0.3, 3.56)), hull(GUTTER, ...ring(0.32, 3.54), ...ring(0.32, 3.62)), hull(TILES, ...ring(0.3, 3.6), [6.2, b1, 4.08], [7.9, b1, 4.08]), K.slates([[ring(0.31, 3.61)[1]!, ring(0.31, 3.61)[2]!, [7.9, b1 + 0.01, 4.09], [6.2, b1 + 0.01, 4.09]]], 0.16, LINE), K.course([...BAY], 0, 0.2, 0.06, '#8b857a'),
    ...K.pipe(wall, a1 - 0.1, 0.1, 6.3, GUTTER, 0.2), ...nearOnly([on(wall, 9.0, 9.04, 2.0, 6.2, 0.05, '#a9aaa6')]),
  ];
};
const roofs = (): RoofPart[] => [
  ...mainRoof(K, party, a1 + 0.15, main, TILES, LINE), ...endWall(K, a1, 1, b0, b1, eave - 0.15, main, { kind: 'siding', mortar: SEAM }), ...gable(K, { ...G, half: G.half + 0.12, foot: G.foot - 0.25 }, b1, eave - 0.12, [party, a1], main, TILES, LINE, 0.36, 0.14), ...K.barge(G.a - G.half - 0.14, G.a + G.half + 0.14, G.foot - 0.27, [G.a, G.y + 0.01], b1 + 0.41, CREAM, 0.3, 0.05),
  K.gutter(party, G.a - G.half - 0.1, b1 + 0.34, eave + 0.05, GUTTER), K.gutter(G.a + G.half + 0.1, a1 + 0.12, b1 + 0.34, eave + 0.05, GUTTER), slab(party, b1, G.a - G.half, b1 + 0.33, eave - 0.2, eave - 0.06, CREAM), slab(G.a + G.half, b1, a1 + 0.12, b1 + 0.33, eave - 0.2, eave - 0.06, CREAM),
];
const porch = (): RoofPart[] => {
  const e = 4.05, q = 5.72, roof: P3[] = [[party + 0.02, e, 3.12], [q, e, 3.12], [q, b1, 3.72], [party + 0.02, b1, 3.72]], post = (a: number): RoofPart => slab(a - 0.07, 3.76, a + 0.07, 3.9, 0, 3.0, CREAM), white = '#c5c4ba', leaf = (p: number, r: number): RoofPart[] => [on(wall, p, r, 0.3, 2.36, 0.09, '#b7b8ae'), ...nearOnly([on(wall, p + 0.12, r - 0.12, 1.28, 2.18, 0.1, '#8b7a3e'), on(wall, p + 0.17, r - 0.17, 1.33, 2.13, 0.11, '#3d443c'), on(wall, p + 0.1, r - 0.1, 0.44, 1.12, 0.1, '#a9aaa0')])];
  return [
    ...K.slope(roof, TILES, LINE, 0.1), K.gutter(party + 0.02, q, e, 3.13, GUTTER), slab(party + 0.1, 3.74, q - 0.02, 3.92, 2.92, 3.08, CREAM), slab(party + 0.05, b1, q, e - 0.02, 3.02, 3.06, '#a9a18a'), post(party + 0.17), post(5.58), hull(BROWN, [q - 0.03, b1, 3.04], [q - 0.03, e - 0.05, 3.04], [q - 0.03, b1, 3.62], [q - 0.09, b1, 3.04], [q - 0.09, e - 0.05, 3.04], [q - 0.09, b1, 3.62]),
    on(wall, 3.5, 4.72, 0.3, 3.0, 0.06, white), ...leaf(3.6, 4.16), ...leaf(4.18, 4.62), slab(party + 0.02, b1 - 0.05, 5.76, 3.95, 0, 0.3, CONCRETE), slab(5.76, 2.8, 8.9, 3.75, 0, 0.14, '#8b857a'), slab(3.4, 3.95, 5.0, 4.25, 0, 0.15, CONCRETE), ...nearOnly([on(wall, 3.6, 4.62, 2.5, 2.92, 0.075, '#b3b2a8'), on(wall, 4.9, 5.46, 1.86, 2.34, 0.04, '#c9cac4'), ...range(3).map((i) => on(wall, 4.98, 5.36 - i * 0.06, 1.96 + i * 0.12, 1.99 + i * 0.12, 0.045, '#55565a')), on(wall, 4.98, 5.34, 1.44, 1.7, 0.14, '#232425')]),
    ...nearOnly(range(5).map((i) => slab(5.86 + i * 0.11, 3.62, 5.95 + i * 0.11, 3.66, 0.14, 0.8 + (i % 2) * 0.05, '#6e3d31'))),
  ];
};
const rear = (): RoofPart[] => {
  const N = back(3.1, 6.9, -12), L = back(3.0, 7.0, -19), E = east(6.9, -12, b0), S = east(a1, b0, b1), Q = east(7.0, -19, -12), B = back(party, a1, b0), pale = { frame: WHITE, sill: WHITE };
  sash(N, 4.2, 5.4, 4.0, 5.1, { ...pale, rail: 0, lights: 2 }); sash(E, -9.6, -8.6, 3.6, 4.9, pale); sash(E, -9.6, -8.6, 1.0, 2.4, pale); sash(S, -2.6, -1.8, 4.4, 5.9, pale); sash(Q, -16.4, -15.2, 1.1, 2.4, { ...pale, rail: 0, lights: 2 }); sash(B, 7.6, 8.5, 4.3, 5.7, pale);
  return [
    slab(3.0, -12.1, 7.0, b0, 5.58, 5.7, '#55585a'), K.course([[6.9, b0], [6.9, -12], [3.1, -12]], 5.4, 5.64, 0.06, '#c4c6c4'), K.course([[6.9, b0], [6.9, -12], [3.1, -12], [3.1, -6.2]], 2.9, 5.4, 0.03, '#b4b6b4', 'siding', '#8f918f'), hull('#5f6264', ...[-19.15, -12].flatMap((b): P3[] => [[2.9, b, 3.3], [7.1, b, 3.3], [2.9, b, 3.62], [7.1, b, 3.42]])),
    ...K.door(L, 5.2, 6.1, 0.02, 2.1, { frame: WHITE, leaf: '#77776f' }), ...K.stack(4.4, -11.2, 0.46, 0.46, 5.6, 7.6, '#a59c8d', '#8b8377', '#8f877a', 1),
  ];
};
const yard = (): RoofPart[] => [K.paving(3.3, 4.0, 9.0, 9.5, PAVING, 0.105), ...nearOnly([slab(6.1, 4.0, 6.13, 9.5, 0.1, 0.11, '#7d7468'), slab(3.3, 6.6, 9.0, 6.63, 0.1, 0.11, '#7d7468')]), ...dustbin(K, 9.45, 4.9), ...dustbin(K, 9.45, 5.6, '#2f5135')];

export default {
  osm: SO_111.osm, name: '111 Baldwin Street',
  style: 'blank', wall: BROWN, roof: TILES, trim: CREAM, glass: GLASS, surface: 'siding', mortar: SEAM,
  doors: [{ wall: K.ab(4.11, b1), width: 0.9, height: 2.6, shape: 'rect' }],
  roofParts: [...face(), ...roofs(), ...porch(), ...rear(), ...yard(), ...K.joinery()],
} satisfies BuildingProfile;
