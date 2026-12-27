import type { BuildingProfile, RoofPart } from '../appearance/profile.ts';
import { crown } from './kit/baldwin-north-gables.ts';
import { CONCRETE, GLASS, nearOnly, range, shrub, type P3 } from './kit/baldwin-north-pieces.ts';
import type { AB } from './kit/baldwin-north-plan.ts';
import { archWall, cellar, porchBox, timberRails, voussoirs } from './kit/spadina-harbord-arches.ts';
import { gableKit } from './kit/spadina-harbord-gables.ts';
import { H606 as H, NO_606 } from './kit/spadina-harbord-plan.ts';

const BRICK = '#6d564c', SEAM = '#85756a', STONE = '#83705f', ROUGH = '#6a594d', GREEN = '#31473e', PALE = '#53675d', DARK = '#27382f', TILES = '#55565a', LINE = '#414246', WOOD = '#6f6a5c', WORN = '#8a8373', FRAME = '#5f4038';
const h = gableKit(NO_606, H, { brick: BRICK, mortar: SEAM, frame: FRAME, sill: STONE, shade: '#3d2c27', tiles: TILES, line: LINE, hung: PALE, joint: '#30493f', trim: GREEN, soffit: DARK }, 0.62), { K, W } = h, { slab, hull, on } = K, A = H.arch, f = H.front;
const x0 = A.c - A.half, x1 = A.c + A.half, left: AB[] = [[H.a0, -2.4], [H.a0, f], [x0, f]], right: AB[] = [[x1, f], [H.a1, f], [H.a1, H.back]], M = { colour: BRICK, kind: 'brick', mortar: SEAM } as const;

const walls = (): RoofPart[] => {
  const p = 18.3, q = 19.86, w = { c: (p + q) / 2, half: (q - p) / 2, spring: 3.42, top: 3.68 };
  K.sash(W, p, q, 1.85, 3.44, { rail: 0.5 });
  h.along(1, [-6.2, -12.0, -17.0], [[2.2, 3.6], [5.0, 6.5]], 0.75); h.along(-1, [-6.6, -14.2, -18.6], [[2.1, 3.6], [5.0, 6.5]]);
  return [
    ...crown(W, p, q, 3.44, 0.22, '#9a9488', false, { out: 0.06 }), ...voussoirs(W, w, [STONE, ROUGH, '#8c7867'], { deep: 0.52, k: 9 }),
    ...[left, right].flatMap((path) => [K.course(path, 0, 1.02, 0.09, ROUGH, 'rough-stone', '#463a32'), K.course(path, 1.02, 1.3, 0.11, STONE)]), on(W, x1 + 0.1, p - 0.12, 3.12, 3.25, 0.08, STONE), on(W, q + 0.12, H.a1, 3.12, 3.25, 0.08, STONE), on(W, H.a0, x0 - 0.02, 3.12, 3.25, 0.08, STONE),
    ...cellar(W, 18.35, 19.75, 0.3, 0.88, '#4c5a50', '#454b4c', '#3a2f2a', 4), on(W, 18.42, 19.0, 0.36, 0.82, 0.13, '#b9b6ab'), on(W, 18.48, 18.94, 0.42, 0.76, 0.14, '#4c5355'),
    ...([[H.a0, 1], [H.a1, -1]] as const).flatMap(([a, k]) => range(6).map((i) => slab(Math.min(a, a + k * 0.42), f - 0.05, Math.max(a, a + k * 0.42), f + 0.09 * (i + 1), 6.05 + i * 0.25, i === 5 ? 7.56 : 6.3 + i * 0.25, i ? BRICK : STONE))),
    ...K.pipe(W, H.a1 - 0.12, 0.2, 7.6, GREEN), ...nearOnly([on(W, 17.12, 17.78, 2.0, 2.55, 0.03, '#d9dcdc'), on(W, 17.18, 17.72, 2.1, 2.45, 0.034, '#8fa9c4'), on(W, 17.6, 17.92, 1.42, 1.66, 0.03, '#b7a98f')]),
  ];
};
const entrance = (): RoofPart[] => {
  const B = K.front(x0, x1, A.b);
  return [
    ...archWall(W, A, A.top + 0.04, M), ...voussoirs(W, A, [STONE, ROUGH, '#8c7867'], { deep: 0.5, k: 9 }), ...porchBox(K, x0, x1, A.b, f, H.floor, A.top + 0.03, '#6a5a4c', '#3a302b'),
    ...K.door(B, 15.62, 16.5, H.floor, 3.45, { frame: '#4a3a33', leaf: '#5a463d', panes: [[0.2, 0.55, 0.8, 0.9]], light: 0.2, knob: 'r' }), ...nearOnly([on(K.west(x1, A.b, f), -1.5, -1.2, 2.4, 2.75, 0.05, '#c9c6bd'), on(K.west(x1, A.b, f), -1.1, -0.85, 2.0, 2.7, 0.03, '#d6d4cc')]),
    ...K.flight(x0 - 0.05, x1 + 0.1, f, H.floor, 7, 0.29, WOOD, WORN), slab(x0 - 0.08, f, x1 + 0.13, f + 0.04, 0, H.floor, WOOD), ...timberRails(K, [x0 - 0.12, x1 + 0.17], f, f + 1.72, H.floor, WORN),
  ];
};
const oriel = (): RoofPart[] => {
  const y0 = 4.5, y1 = 7.58, z = -0.12, path: AB[] = [[16.55, f], [17.2, z], [19.08, z], [19.73, f]], sides = [0, 1, 2].map((i) => K.side(path[i]!, path[i + 1]!).F), foot: P3[] = path.map(([a, b]) => [18.14 + (a - 18.14) * 0.92, f + (b - f) * 0.7, y0 - 0.12]);
  const S = (i: number) => ({ F: sides[i]!, s: (x: number): number => x }), L = sides[0]!.length, C = sides[1]!.length;
  for (const i of [0, 2]) K.sash(S(i), L * 0.16, L * 0.84, 5.25, 7.1, { frame: '#7a4a3c', sill: false });
  K.sash(S(1), C * 0.12, C * 0.88, 5.25, 7.1, { frame: '#a5a69a', sill: false, rail: 0.27 });
  return [
    hull(GREEN, ...path.flatMap(([a, b]): P3[] => [[a, b, y0], [a, b, y1]])), hull(DARK, ...foot, ...path.map(([a, b]): P3 => [a, b, y0 + 0.02])), K.course(path, y0, y0 + 0.1, 0.05, GREEN), K.course(path, 5.06, 5.18, 0.07, GREEN), K.course(path, 7.2, 7.34, 0.05, GREEN),
    ...nearOnly([...[0, 1, 2].flatMap((i) => { const l = sides[i]!.length, n = i === 1 ? 2 : 1; return range(n).flatMap((j) => { const a = (l / n) * j + 0.1, b = (l / n) * (j + 1) - 0.1; return [on(S(i), a, b, 4.68, 4.98, 0.03, '#456256'), on(S(i), a + 0.05, b - 0.05, 4.73, 4.93, 0.035, DARK)]; }); }), on(S(1), C * 0.48, C * 0.52, 5.27, 5.75, 0.1, '#a5a69a')]),
  ];
};
const roofs = (): RoofPart[] => [
  ...h.gable({ windows: [[17.3, 18.06], [18.32, 19.08]], y0: 8.42, y1: 9.35, frame: GREEN, ledge: 9.62, boards: 0.34 }), ...h.roof(), ...h.backGable(), ...h.sideDormer(1, -8.0, 1.5, 9.4, 10.2), ...h.chimney(16.7, -11.7, 11.4, 0.55, 0.9, 1), ...h.chimney(20.9, -3.4, 9.5, 0.45, 0.7, 0, '#8a5446'),
  ...[-15.2, -16.6].map((b) => hull('#8b979c', ...[b - 0.35, b + 0.35].flatMap((v): P3[] => [[16.2, v, h.up(16.2) + 0.08], [17.0, v, h.up(17.0) + 0.08], [16.2, v, h.up(16.2)], [17.0, v, h.up(17.0)]]))),
];
const yard = (): RoofPart[] => {
  const B = K.back(16.45, 19.65, -23.8), R = K.back(H.a0, H.a1, H.back);
  K.sash(B, 17.6, 18.5, 4.6, 6.1); K.sash(B, 18.3, 19.2, 1.5, 3.0); for (const [y0, y1] of [[1.9, 3.5], [4.9, 6.4]] as const) K.sash(R, 20.1, 20.95, y0, y1);
  return [
    slab(16.35, -23.9, 19.75, H.back, 7.28, 7.42, '#54555a'), ...K.door(B, 16.7, 17.5, 0.2, 2.3, { frame: FRAME, leaf: '#4f564f' }), K.paving(15.7, 1.4, 17.2, 5.35, CONCRETE), K.bed(20.9, 2.5), ...shrub(K, 20.95, 3.2, 0.5, 0.85, 6061, ['#7d8a35', '#8c993c', '#5f6e2c']), ...shrub(K, 21.0, 2.2, 0.5, 0.8, 6062, ['#7d8a35', '#8c993c', '#5f6e2c']),
    ...K.boards([20.3, 0.2], [20.35, 4.9], 1.35, '#7d7568', '#5f584d'), ...shrub(K, 17.7, 0.1, 0.35, 0.4, 6063),
  ];
};

export default {
  osm: NO_606.osm, name: '606 Spadina Avenue',
  style: 'blank', wall: BRICK, roof: TILES, trim: STONE, glass: GLASS, surface: 'brick', mortar: SEAM,
  doors: [{ wall: K.ab(16.06, A.b), width: 0.85, height: 3.3, shape: 'rect' }],
  roofParts: [...walls(), ...entrance(), ...oriel(), ...roofs(), ...yard(), ...K.joinery()],
} satisfies BuildingProfile;
