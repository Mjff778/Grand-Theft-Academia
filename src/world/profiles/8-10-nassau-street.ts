import type { BuildingProfile, RoofPart } from '../appearance/profile.ts';
import { endWall, gable, mainRoof } from './kit/baldwin-north-gables.ts';
import { GLASS, houseKit, LINING, nearOnly, painted, range, shrub, type P3 } from './kit/baldwin-north-pieces.ts';
import type { AB } from './kit/baldwin-north-plan.ts';
import { dustbin } from './kit/baldwin-south-pieces.ts';
import { canted } from './kit/cecil-south-row.ts';
import { scrawl } from './kit/henry-west-scrawls.ts';
import { chainLink } from './kit/huron-baldwin-yard.ts';
import { framed } from './kit/oxford-row.ts';
import { deck } from './kit/spadina-willcocks-bays.ts';
import { number } from './kit/spadina-bloor-signs.ts';
import { burner } from './kit/west-edge-paint.ts';
import { NASSAU as N, NASSAU_ROOF as S, NO_NASSAU } from './kit/west-edge-plan.ts';

const BRICK = '#6e4236', SEAM = '#8a7468', MAROON = '#5d3733', CREAM = '#b5ad91', WHITE = '#cbcac5', BROWN = '#3f2f29', TILES = '#4a4d50', LINE = '#3a3d40', TIMBER = '#9b7446', SIDE = '#7c4f42', FASCIA = '#a7a08c';
const K = houseKit(NO_NASSAU, { brick: BRICK, mortar: SEAM, frame: WHITE, sill: WHITE }), F = K.lift(K.front(N.a0, N.a1, N.front), 0.03), G = N.gable, J = K.lift(K.front(G.a - G.half, G.a + G.half, N.jetty), 0), slope = (G.y - G.foot) / G.half;
const half = (k: 1 | -1, y: number, off: number): number => N.party + k * Math.max(0, (G.y - off - y) / slope);

const roof = (): RoofPart[] => {
  const [e, y] = S.front, [f, z] = S.back, wall = (k: 1 | -1): RoofPart[] => {
    const a = k > 0 ? N.a1 : N.a0, up = { front: [e - 0.25, y + 0.3], back: [f, z + 0.3], ridge: [S.ridge[0], S.ridge[1] + 0.42] } as const, i = a - k * 0.34, cap = ([p, q]: readonly [readonly [number, number], readonly [number, number]]): RoofPart => K.hull(WHITE, ...[a + k * 0.09, i - k * 0.05].flatMap((v): P3[] => [[v, p[0], p[1]], [v, q[0], q[1]], [v, p[0], p[1] + 0.12], [v, q[0], q[1] + 0.12]]));
    return [
      ...endWall(K, a, k, N.back, N.front, N.wall - 0.1, up, { out: 0.03, colour: k > 0 ? SIDE : BRICK, kind: k > 0 ? 'painted-brick' : 'brick', mortar: k > 0 ? '#6f463a' : SEAM }), K.hull(k > 0 ? SIDE : BRICK, ...[a, i].flatMap((v): P3[] => [[v, N.back, N.wall], [v, N.front, N.wall], [v, N.front, y + 0.35], [v, N.back, z + 0.28], [v, S.ridge[0], S.ridge[1] + 0.4]])),
      cap([up.front, up.ridge]), cap([up.back, up.ridge]), K.slab(Math.min(a + k * 0.1, i), N.front - 0.1, Math.max(a + k * 0.1, i), N.front + 0.42, y - 0.75, y + 0.36, BRICK), K.slab(Math.min(a + k * 0.14, i - k * 0.05), N.front - 0.1, Math.max(a + k * 0.14, i - k * 0.05), N.front + 0.5, y + 0.34, y + 0.46, WHITE),
      ...K.stack(a - k * 0.4, S.ridge[0] - 0.9, 0.55, 0.7, S.ridge[1] - 0.6, S.ridge[1] + 0.95, '#6b4a40', SEAM, '#8b857a', 2),
    ];
  };
  return [
    ...mainRoof(K, N.a0 + 0.3, N.a1 - 0.3, S, TILES, LINE, [G.a - G.half, G.a + G.half, N.jetty]), ...[[N.a0 + 0.3, G.a - G.half], [G.a + G.half, N.a1 - 0.3]].flatMap(([p, q]) => (q! - p! > 0.05 ? [K.slab(p!, N.front, q!, e - 0.03, y - 0.27, y - 0.17, LINING), K.slab(p!, e - 0.05, q!, e, y - 0.28, y, FASCIA), K.gutter(p!, q!, e, y + 0.01, '#3b3634')] : [])), ...wall(1), ...wall(-1),
    K.slab(N.a0, N.back - 0.05, N.a1, N.back + 0.3, z - 0.2, z - 0.02, FASCIA), K.hull(BRICK, [N.a0, N.back, N.wall - 0.1], [N.a1, N.back, N.wall - 0.1], [N.a0, N.back + 0.25, N.wall - 0.1], [N.a1, N.back + 0.25, N.wall - 0.1], [N.a0, N.back, z - 0.1], [N.a1, N.back, z - 0.1], [N.a0, N.back + 0.25, z - 0.1], [N.a1, N.back + 0.25, z - 0.1]), ...K.rows([N.a1, N.back], [N.a0, N.back], N.wall - 0.1, z - 0.1, 5, () => [N.a0, N.a1], { out: 0.02 }),
  ];
};
const front = (): RoofPart[] => {
  const boards = ([-1, 1] as const).flatMap((k): RoofPart[] => { const n = 15, y0 = G.foot, h = (G.y - 0.35 - y0) / n; return range(n).flatMap((i) => { const y = y0 + h * i, x = half(k, y + h, 0.08), p = Math.min(N.party, x), q = Math.max(N.party, x), t = J.F; return q - p < 0.08 ? [] : [{ type: 'wallCourse' as const, path: [t.at(J.s(p), 0.02), t.at(J.s(q), 0.02)], y, height: h, depth: 0.12, colour: k < 0 ? MAROON : CREAM, surface: 'siding' as const, mortar: k < 0 ? '#49292a' : '#96907a', closed: false }]; }); });
  K.sash(K.lift(J, 0.03), 16.7, 17.35, 7.62, 8.42, { rail: 0.5, frame: WHITE, sill: false }); K.sash(K.lift(J, 0.03), 17.39, 17.98, 7.62, 8.42, { rail: 0.5, frame: WHITE, sill: false }); K.sash(K.lift(J, 0.03), 18.46, 19.04, 7.62, 8.42, { rail: 0, frame: BROWN, sill: false }); K.sash(K.lift(J, 0.03), 19.09, 19.66, 7.62, 8.42, { rail: 0, frame: BROWN, sill: false });
  return [
    ...gable(K, G, N.jetty, G.foot, [G.a - G.half + 0.2, G.a + G.half - 0.2], S, TILES, LINE, 0.5, 0.2).filter((p) => p.type !== 'wallCourse').map((p) => (p.type === 'crystal' && p.colour === BRICK ? { ...p, colour: MAROON } : p)), ...boards, ...K.barge(G.a - G.half - 0.04, G.a + G.half + 0.04, G.foot, [G.a, G.y + 0.03], N.jetty + 0.56, FASCIA, 0.34, 0.07),
    ...([-1, 1] as const).map((k) => K.hull('#7d786b', ...[N.jetty + 0.5, N.jetty].flatMap((v): P3[] => [0.17, 0.22].flatMap((t): P3[] => [[G.a, v, G.y - t], [G.a + k * G.half, v, G.foot - t]])))), ...framed(K.lift(J, 0.03), 16.7, 17.98, 7.62, 8.42, 0.09, WHITE), ...framed(K.lift(J, 0.03), 18.46, 19.66, 7.62, 8.42, 0.08, '#b9b195'),
    K.slab(G.a - G.half + 0.35, N.front, G.a + G.half - 0.35, N.jetty + 0.05, G.foot - 0.12, G.foot + 0.14, '#b9b5a4'), K.slab(G.a - G.half + 0.4, N.front, G.a + G.half - 0.4, N.jetty, G.foot - 0.2, G.foot - 0.1, LINING),
  ];
};
const oriel = (a0: number, a1: number, frame: string, skirt: string, base: string, deep: number): RoofPart[] => {
  const { y0, y1, b } = N.oriel, bay: readonly [AB, AB, AB, AB] = [[a0, N.front], [a0 + 0.62, b], [a1 - 0.62, b], [a1, N.front]], { near, mid, far } = canted(K, bay, 0.03), c0 = a0 + 0.62, c1 = a1 - 0.62, m = (c0 + c1) / 2;
  const inner = bay.map(([a, d]): AB => [a, d]), ring = (y: number, k: number): P3[] => inner.map(([a, d]) => [m + (a - m) * k, N.front + (d - N.front) * k, y]);
  for (const [p, q] of [[c0 + 0.08, m - 0.06], [m + 0.06, c1 - 0.08]] as const) K.sash(mid, p, q, y0 + 0.12, y1 - 0.08, { rail: 0.42, frame, sill: false }); for (const T of [near, far]) K.sash(T, 0.14, T.F.length - 0.14, y0 + 0.12, y1 - 0.08, { rail: 0.42, frame, sill: false });
  return [
    K.hull(frame === WHITE ? '#c3c2bd' : '#4a3a33', ...ring(y0, 1), ...ring(y1, 1), [a0, N.front - 0.05, y0], [a1, N.front - 0.05, y0], [a0, N.front - 0.05, y1], [a1, N.front - 0.05, y1]), K.course(bay, y0 + 0.02, y0 + 0.12, 0.08, frame === WHITE ? WHITE : CREAM), K.course(bay, y0 - deep, y0 + 0.03, 0.03, skirt, 'siding', '#a09a86'), K.hull(skirt, ...ring(y0, 0.98), ...ring(y0 - deep, 0.98), [a0, N.front - 0.05, y0], [a1, N.front - 0.05, y0 - deep]),
    K.hull(base, ...ring(y0 - deep + 0.01, 1.02), ...ring(y0 - deep - 0.42, 0.72), [a0 + 0.4, N.front - 0.04, y0 - deep - 0.42], [a1 - 0.4, N.front - 0.04, y0 - deep - 0.42]),
  ];
};
const porch10 = (): RoofPart[] => {
  const { a0, a1, b, floor } = N.porch, y = 3.98, e = b + 0.3, top = 4.62, P = K.front(a0, a1, b);
  K.sash(F, 14.05, 14.45, 2.05, 3.15, { rail: 0, frame: WHITE }); K.sash(F, 14.55, 15.4, 2.05, 3.15, { rail: 0, frame: WHITE }); K.sash(F, 15.5, 15.9, 2.05, 3.15, { rail: 0, frame: WHITE });
  return [
    K.hull(TILES, [a0 - 0.25, e, y], [a1 + 0.3, e, y], [a0 - 0.25, N.front, y], [a1 + 0.3, N.front, y], [a0 + 0.9, N.front, top], [a1 - 0.7, N.front, top], [a0 + 1.3, N.front + 0.9, top - 0.1], [a1 - 1.2, N.front + 0.9, top - 0.1], [a0 - 0.25, e, y - 0.06], [a1 + 0.3, e, y - 0.06]), K.slab(a0 - 0.22, e - 0.06, a1 + 0.27, e, y - 0.22, y - 0.04, FASCIA), K.slab(a1 + 0.2, N.front, a1 + 0.27, e - 0.05, y - 0.22, y - 0.04, FASCIA), K.slab(a0 - 0.1, N.front, a1 + 0.2, e - 0.05, y - 0.16, y - 0.1, LINING), K.slab(a0, b - 0.3, a1, b - 0.02, 3.52, y - 0.12, FASCIA), K.slab(a1 - 0.3, N.front, a1 - 0.04, b - 0.2, 3.52, y - 0.12, FASCIA),
    ...[a0 + 0.27, a1 - 0.27].flatMap((a) => [K.block4(a - 0.27, b - 0.54, a + 0.27, b, 0, 3.42, '#5c3a31', 'brick', SEAM), K.slab(a - 0.31, b - 0.58, a + 0.31, b + 0.04, 3.4, 3.54, '#a39c8d')]), K.slab(a0 + 0.1, N.front, a1 - 0.1, b - 0.05, 0, floor, '#6f5b45'), K.on(P, a0 + 0.54, 16.55, 0.1, floor - 0.02, 0.0, '#7d6242', -0.06), K.slab(a0 + 0.1, b - 0.1, a1 - 0.1, b, floor - 0.12, floor + 0.02, TIMBER),
    ...K.fence([[a0 + 0.54, b - 0.12, floor], [16.5, b - 0.12, floor]], 0.98, TIMBER, { pitch: 0.12, width: 0.04, thick: 0.05, rail: 0.08 }), ...K.flight(16.6, 17.7, b, floor, 6, 0.27, '#8a6b42', '#a3814f'), ...[16.55, 17.75].flatMap((a) => [...K.fence([[a, b, floor], [a, b + 1.35, 0.2]], 0.95, TIMBER, { pitch: 0.13, width: 0.04, thick: 0.05, rail: 0.08 }), K.slab(a - 0.06, b - 0.1, a + 0.06, b + 0.02, 0, floor + 1.12, TIMBER), K.slab(a - 0.06, b + 1.3, a + 0.06, b + 1.42, 0, 1.25, TIMBER)]),
    ...framed(F, 14.05, 15.9, 2.05, 3.15, 0.1, WHITE), ...K.door(F, 16.9, 17.78, floor, 3.2, { frame: BROWN, leaf: '#4d2f27', panes: [[0.16, 0.6, 0.48, 0.92], [0.52, 0.6, 0.84, 0.92]] }), ...number(F.F, F.s(16.25), 2.7, 0.14, '10', '#c9c4b6', 0.03),
  ];
};
const porch8 = (): RoofPart[] => {
  const { a0, a1, b, floor } = N.canopy; K.sash(F, 20.2, 20.8, 1.88, 3.0, { rail: 0, frame: CREAM }); K.sash(F, 20.85, 21.45, 1.88, 3.0, { rail: 0, frame: CREAM });
  return [
    K.hull(TIMBER, [a0, N.front, 3.62], [a1, N.front, 3.62], [a0, b, 3.42], [a1, b, 3.42], [a0, N.front, 3.7], [a1, N.front, 3.7], [a0, b, 3.5], [a1, b, 3.5]), K.slab(a0, b - 0.06, a1, b + 0.04, 3.3, 3.52, TIMBER), ...nearOnly(range(9).map((i) => K.slab(a0 + 0.25 + i * 0.5, N.front, a0 + 0.31 + i * 0.5, b, 3.36, 3.46, '#83613a'))), ...[19.42, a1 - 0.1].map((a) => K.slab(a - 0.075, b - 0.16, a + 0.075, b - 0.01, 0, 3.4, TIMBER)),
    K.slab(a0, N.front, 19.4, 77.4, 0, floor, '#7a6a5e'), ...K.flight(a0 + 0.1, 19.3, 77.4, floor, 5, 0.28, '#7a4a3c', '#8d8379'), ...K.fence([[19.35, 77.4, floor], [19.35, 78.5, 0.2]], 0.95, WHITE, { pitch: 0.55, width: 0.03, thick: 0.04, rail: 0.06 }), ...K.door(F, 18.5, 19.35, floor, 3.1, { frame: BROWN, leaf: '#3a2f2b', panes: [[0.16, 0.4, 0.84, 0.92]] }), ...number(F.F, F.s(19.65), 2.55, 0.26, '8', '#26221f', 0.03), ...framed(F, 20.2, 21.45, 1.88, 3.0, 0.07, CREAM), K.on(F, 20.0, 21.65, 1.55, 1.7, 0.12, WHITE),
    ...range(8).map((i) => K.hull(i % 2 ? '#6f8a4e' : '#61793f', [20.6, 80.2, 2.5], [20.6 + 0.2 * Math.cos(i * 0.785), 80.2 + 0.2 * Math.sin(i * 0.785), 1.15], [20.6 + 0.2 * Math.cos(i * 0.785 + 0.785), 80.2 + 0.2 * Math.sin(i * 0.785 + 0.785), 1.15], [20.6, 80.2, 1.2])), K.slab(20.575, 80.175, 20.625, 80.225, 0, 2.6, '#8d8f8c'), K.slab(20.2, 79.85, 21.0, 80.55, 0.7, 0.74, '#33413a'), ...nearOnly([[19.8, 80.2], [21.4, 80.2]].flatMap(([a, d]) => [K.slab(a! - 0.2, d! - 0.2, a! + 0.2, d! + 0.2, 0.42, 0.45, WHITE), K.slab(a! - 0.2, d! - 0.2, a! + 0.2, d! - 0.17, 0.45, 0.85, WHITE), ...[[-0.18, -0.18], [0.18, -0.18], [-0.18, 0.18], [0.18, 0.18]].map(([u, v]) => K.slab(a! + u! - 0.015, d! + v! - 0.015, a! + u! + 0.015, d! + v! + 0.015, 0, 0.43, '#8d8f8c'))])),
    ...dustbin(K, 22.5, 81.4, '#2c5a3a'), ...dustbin(K, 22.5, 80.5, '#2f6a50'),
  ];
};
const east = (): RoofPart[] => {
  const W = K.lift(K.east(N.wing.a1, N.wing.b0, N.back), 0.03), Z = K.lift(K.side([22.95, 64.1], [22.95, 53.8]), 0.04);
  K.sash(W, 62.4, 63.4, 5.4, 6.1, { rail: 0, frame: '#8d8a83' }); K.sash(K.back(N.wing.a0, N.wing.a1, N.wing.b0), 15.0, 16.0, 4.2, 5.6); K.sash(K.back(N.wing.a0, N.wing.a1, N.wing.b0), 19.4, 20.4, 4.2, 5.6);
  return [
    K.course([[N.a1, N.front], [N.a1, 70.9]], 0, 5.75, 0.05, '#dbb92c', 'painted-brick', '#c7a828'), K.course([[N.a1, 70.9], [N.a1, N.back]], 0, 5.5, 0.05, '#699f2d', 'painted-brick', '#5e9028'), K.course([[N.a1, N.front], [N.a1, N.back]], 5.4, N.wall, 0.03, SIDE, 'painted-brick', '#6f463a'),
    K.course([[N.wing.a1, N.back], [N.wing.a1, N.wing.b0], [N.wing.a0, N.wing.b0]], 0, N.wing.top, 0.03, '#7a4a3c', 'painted-brick', '#6a4034'), ...burner(W.F, W.s(63.6), W.s(61.0), 3.0, 4.9, 3, 41, { fill: '#b9bbb8', shade: '#6c90a5', line: '#212326', light: '#d9dad6' }), ...burner(W.F, W.s(60.6), W.s(58.0), 3.1, 4.7, 4, 43, { fill: '#a9aaa6', shade: '#212326', line: '#212326', light: '#cfd0cc' }),
    ...deck(K, N.wing.a0, N.wing.b0, N.wing.a1, N.back, N.wing.top, '#54575a', '#8b8e8c', 0.14), ...deck(K, N.shed.a0, N.shed.b0, N.shed.a1, N.wing.b0, N.shed.top, '#54575a', '#8b8e8c', 0.12), ...K.stack(18.3, 60.3, 0.5, 0.5, N.wing.top, N.wing.top + 1.1, '#7a4a3c', SEAM, '#8b857a', 1),
    Z.F.solid([[0, 0.05], [Z.F.length, 0.05], [Z.F.length, 2.0], [0, 2.0]], -0.06, 0, '#4b8a7c'), ...nearOnly(painted(Z.F, [...scrawl(0.5, 4.6, 0.5, 1.7, 5, 0.09, 47), ...scrawl(5.2, 9.6, 0.4, 1.7, 5, 0.1, 53)], '#a9b9b3', 0.012)), ...nearOnly(range(6).map((i) => K.slab(22.84, 54.0 + i * 1.98, 22.92, 54.1 + i * 1.98, 0, 2.1, '#3b6d62'))),
  ];
};
const yard = (): RoofPart[] => [
  K.paving(13.0, N.front, 18.05, 82.9, '#5a4f3f', 0.112), K.paving(18.2, N.front, 23.05, 82.9, '#918b80', 0.115), K.paving(16.6, 79.7, 17.8, 83.0, '#8f897e', 0.122),
  ...((): RoofPart[] => { const T = K.side([13.1, 82.9], [16.5, 82.9]), L = T.F.length; return [...range(6).map((i) => T.F.solid([[0, 0.1 + i * 0.18], [L, 0.1 + i * 0.18], [L, 0.26 + i * 0.18], [0, 0.26 + i * 0.18]], -0.02, 0.02, '#a87f4c')), ...[0, L / 2, L].map((s) => T.F.solid([[s - 0.06, 0], [s + 0.06, 0], [s + 0.06, 1.24], [s - 0.06, 1.24]], -0.06, 0.05, '#94703f'))]; })(),
  ...range(5).flatMap((i) => shrub(K, 13.7 + i * 0.68, 80.9 + (i % 2) * 0.7, 0.34, 1.0 + (i % 3) * 0.2, 61 + i, ['#4a5a2c', '#5f7038', '#3a4824'])), ...[81.1, 82.2].flatMap((d, i) => shrub(K, 18.55, d, 0.33, 1.2 + (i % 2) * 0.2, 71 + i, ['#4a5a2c', '#5f7038', '#3a4824'])), ...chainLink(K, [[19.0, 82.95, 0.03], [23.0, 82.95, 0.03], [23.0, 76.3, 0.03]]),
];
const small = (): void => { K.sash(F, 13.62, 14.45, 6.0, 6.46, { rail: 0 }); K.sash(F, 21.55, 22.15, 5.95, 6.42, { rail: 0, frame: BROWN }); };
small();

export default {
  osm: NO_NASSAU.osm, name: '8-10 Nassau Street',
  style: 'blank', wall: BRICK, roof: TILES, trim: WHITE, glass: GLASS, surface: 'brick', mortar: SEAM,
  doors: [{ wall: K.ab(17.34, N.front), width: 0.85, height: 2.1, shape: 'rect' }, { wall: K.ab(18.93, N.front), width: 0.85, height: 2.1, shape: 'rect' }],
  roofParts: [...roof(), ...front(), ...oriel(N.oriel.n10[0], N.oriel.n10[1], WHITE, '#b9b8b3', '#7b7770', 0.32), ...oriel(N.oriel.n8[0], N.oriel.n8[1], BROWN, CREAM, '#6e4b3a', 0.62), ...porch10(), ...porch8(), ...east(), ...yard(), ...K.joinery()],
} satisfies BuildingProfile;
