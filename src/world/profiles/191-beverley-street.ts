import type { BuildingProfile, RoofPart } from '../appearance/profile.ts';
import { dormer } from './kit/baldwin-north-gables.ts';
import { GLASS, houseKit, LINING, nearOnly, painted, range, shrub, type P3, type Pt } from './kit/baldwin-north-pieces.ts';
import { BOARD_WHITE as WHITE, framed, HEDGE, PANES, pediment, railings, stair } from './kit/beverley-cecil-baldwin-pieces.ts';
import { C191 as C, NO_191 } from './kit/beverley-cecil-baldwin-plan.ts';
import { yards } from './kit/beverley-west-pieces.ts';
import { pillar } from './kit/cecil-south-row.ts';
import { deck } from './kit/spadina-willcocks-bays.ts';

const BRICK = '#6b4233', SEAM = '#573629', TILES = '#5b574f', LINE = '#494640', STONE = '#948d7d', FRAME = '#b9b6a6', PAINT = '#4b535a';
const K = houseKit(NO_191, { brick: BRICK, mortar: SEAM, frame: FRAME, sill: STONE, shade: '#3c251c' }), { slab, hull } = K, P = C.porch, f = P.floor, F = K.lift(K.front(C.a0, C.a1, C.wall), 0.09);
const roof = (): RoofPart[] => {
  const e = C.wall + 0.45, y = C.eave, face = -6.15;
  return [
    ...K.slope([[C.a0 - 0.2, e, y], [C.a1 + 0.2, e, y], [C.a1 + 0.05, C.attic, C.top + 0.05], [C.a0 - 0.05, C.attic, C.top + 0.05]], TILES, LINE, 0.16), ...deck(K, C.a0, C.flat, C.a1, C.attic - 0.02, C.top, '#55534f', '#6c6861', 0.1), hull(BRICK, ...[C.a0 + 0.02, C.a0 + 0.2].flatMap((a): P3[] => [[a, C.wall, 7.2], [a, C.attic, 7.2], [a, C.attic, C.top - 0.1], [a, C.wall, 7.55]])), hull(BRICK, ...[C.a1 - 0.02, C.a1 - 0.2].flatMap((a): P3[] => [[a, C.wall, 7.2], [a, C.attic, 7.2], [a, C.attic, C.top - 0.1], [a, C.wall, 7.55]])),
    slab(C.a0 - 0.2, C.wall - 0.05, C.a1 + 0.2, e - 0.04, y - 0.36, y - 0.26, WHITE), slab(C.a0 - 0.2, e - 0.06, C.a1 + 0.2, e + 0.01, y - 0.34, y - 0.02, WHITE), K.gutter(C.a0 - 0.2, C.a1 + 0.2, e, y + 0.02, WHITE),
    ...[233.15, 236.5].flatMap((c) => {
      const S = K.front(c - 1, c + 1, face + 0.42), s = S.s(c);
      return [...dormer(K, c - 0.95, c + 0.95, face, -9.6, 8.2, 10.05, 11.1, { side: '#4b4741', tiles: TILES, line: LINE, trim: WHITE, over: 0.46, feet: 0 }), slab(c - 1.4, face - 0.02, c + 1.4, face + 0.4, 9.86, 10.04, WHITE), S.F.solid([[s - 1.2, 10.04], [s + 1.2, 10.04], [s, 11.0]], -0.1, 0.02, WHITE), ...nearOnly(painted(S.F, [[[s - 0.55, 10.08], [s + 0.55, 10.08], ...range(7).map((i): Pt => [s + 0.55 * Math.cos((i * Math.PI) / 6), 10.12 + 0.52 * Math.sin((i * Math.PI) / 6)])]], '#3d3833', 0.03)), framed(K, K.front(c - 1, c + 1, face), c - 0.6, c + 0.6, 8.62, 9.72, FRAME, c > 235 ? 2 : 1, c > 235 ? 0 : 0.3, 0.07)];
    }),
  ];
};
const front = (): RoofPart[] => {
  K.sash(K.lift(F, 0.07), 232.52, 234.12, 5.2, 7.02, { lights: 2, sill: false, rail: 0.62 }); K.sash(K.lift(F, 0.07), 235.62, 237.36, 5.2, 7.02, { lights: 2, sill: false, rail: 0.62 }); K.sash(F, 232.2, 234.5, 1.7, 3.52, { lights: 2, rail: 0.26 }); K.sash(F, 232.1, 233.0, 0.1, 0.62, { rail: 0, lights: 2, sill: false }); K.sash(F, 233.65, 234.5, 0.1, 0.62, { rail: 0, lights: 2, sill: false });
  return [
    ...([[232.32, 234.32], [235.42, 237.56]] as const).flatMap(([p, q], i) => [K.on(F, p, q, 5.02, 7.14, 0.03, WHITE, -0.12), K.on(F, p - 0.08, q + 0.08, 4.94, 5.06, 0.12, WHITE, -0.1), K.on(F, p + 0.02, q - 0.02, i ? 4.6 : 4.08, 4.96, 0.0, WHITE, -0.12)]),
    K.on(F, 231.9, 234.8, 3.55, 3.88, 0.03, STONE, -0.12), ...nearOnly(range(6).flatMap((i) => [-1, 1].map((j) => { const w = i % 2 ? 0.2 : 0.36, a = j < 0 ? 232.2 : 234.5; return K.on(F, a, a + j * w, 1.7 + i * 0.31, 2.0 + i * 0.31, 0.0, STONE, -0.12); }))), ...([[231.95, 233.15], [233.5, 234.65]] as const).map(([p, q]) => K.on(F, p, q, 0.65, 0.92, 0.02, STONE, -0.12)),
    ...K.door(F, 236.85, 237.72, f, 3.42, { frame: FRAME, leaf: '#2f4d66', panes: [[0.2, 0.62, 0.8, 0.92]], knob: 'l' }), K.on(F, 236.7, 237.9, 3.42, 3.62, 0.03, STONE, -0.12), ...K.pipe(F, 238.45, 0.1, 7.0, WHITE, 0.35),
  ];
};
const porch = (): RoofPart[] => {
  const b = P.b, S = K.front(P.a0, P.a1, b), s0 = S.s(235.35), s1 = S.s(238.1), n = 8;
  return [
    slab(P.a0, C.wall, P.a1, b, 0, f - 0.05, '#5a4035'), slab(P.a0, C.wall, P.a1, b + 0.02, f - 0.06, f, '#5e666b'), ...[235.4, 238.05].flatMap((a) => [K.block4(a - 0.36, b - 0.42, a + 0.36, b, 0, 1.86, '#6f4435', 'brick', '#83604f'), slab(a - 0.42, b - 0.48, a + 0.42, b + 0.06, 1.86, 2.04, STONE), ...[-0.2, 0.2].flatMap((d) => pillar(K, a + d, b - 0.21, 2.04, 3.52, WHITE, undefined, 0.115))]),
    ...range(n).map((i) => { const u0 = i / n, u1 = (i + 1) / n, y = (u: number): number => 3.52 + 0.24 * (1 - (2 * u - 1) ** 4), x = (u: number): number => s0 + 0.35 + (s1 - s0 - 0.7) * u; return S.F.solid([[x(u0), y(u0)], [x(u1), y(u1)], [x(u1), 3.98], [x(u0), 3.98]], -0.28, 0, WHITE); }), slab(234.98, b - 0.28, 235.72, b, 3.5, 3.98, WHITE), slab(237.74, b - 0.28, 238.46, b, 3.5, 3.98, WHITE), slab(234.98, C.wall, 235.14, b - 0.2, 3.5, 3.98, WHITE), slab(238.3, C.wall, 238.46, b - 0.2, 3.5, 3.98, WHITE), slab(235.1, C.wall, 238.34, b - 0.2, 3.9, 3.95, LINING),
    slab(234.75, C.wall, 238.7, b + 0.3, 3.96, 4.1, WHITE), hull('#4b4a47', [234.72, b + 0.32, 4.1], [238.72, b + 0.32, 4.1], [234.72, C.wall, 4.1], [238.72, C.wall, 4.1], [235.6, C.wall, 4.5], [237.85, C.wall, 4.5]), ...pediment(K, 235.25, 238.2, C.wall, b, { beam: 4.05, foot: 4.12, peak: 4.98 }, { tiles: '#4b4a47', line: '#3b3a38', board: WHITE, face: '#b9bbb8' }, 0.2),
    ...stair(K, 236.05, 237.4, b, f, 7, 0.28, { step: '#6d7274', worn: '#a7a69e', rail: PAINT }), ...[235.6, 237.85].flatMap((a) => [K.block4(a - 0.22, b, a + 0.22, b + 1.5, 0, 0.82, '#6f4435', 'brick', '#83604f'), slab(a - 0.27, b, a + 0.27, b + 1.56, 0.82, 0.98, STONE)]),
  ];
};
const rest = (): RoofPart[] => {
  const B = K.lift(K.back(C.a0, C.a1, C.back), 0.09), S = K.lift(K.east(C.a1, C.back, C.wall), 0.12), N = K.lift(K.west(C.a0, C.back, C.wall), 0.12);
  for (const a of [232.9, 236.9]) K.sash(B, a - 0.5, a + 0.5, 5.2, 6.8, { rail: 0.5 }); for (const b of [-9.0, -13.5, -19.5]) for (const y of [1.6, 5.1]) { K.sash(S, b - 0.4, b + 0.4, y, y + 1.6); if (b < -9) K.sash(N, b - 0.4, b + 0.4, y, y + 1.6); }
  return [
    ...deck(K, C.a0, C.back, C.a1, C.flat, C.rear, '#4f4d4a', '#6c6861', 0.12), ...deck(K, C.a0, C.end, C.a1, C.back, C.terrace, '#6f675c', '#5d5149', 0.08), ...K.fence([[C.a0 + 0.05, C.back, C.terrace], [C.a0 + 0.05, C.end + 0.05, C.terrace], [C.a1 - 0.05, C.end + 0.05, C.terrace], [C.a1 - 0.05, C.back, C.terrace]], 1.0, '#5d5149', { pitch: 0.16, width: 0.05, thick: 0.03, rail: 0.08 }), ...K.door(B, 234.4, 235.3, C.terrace + 0.05, 6.5, { frame: FRAME, leaf: '#5a5f60', panes: PANES.long }),
    ...K.stack(232.0, -11.5, 0.6, 0.8, 10.5, 12.0, '#62402f', SEAM, '#857c6c', 2), ...railings(K, 232.3, 235.1, -0.4, 2374), ...railings(K, 237.8, 240.4, -0.4, 0), ...shrub(K, 231.9, -4.2, 0.6, 1.2, 2370, ['#3f5a2e', '#4e6b39', '#304624']), ...shrub(K, 233.6, -3.9, 0.45, 0.8, 2371, HEDGE), ...shrub(K, 234.4, -3.4, 0.42, 0.7, 2372, HEDGE),
  ];
};
export default {
  osm: NO_191.osm, name: '191 Beverley Street', style: 'blank', wall: BRICK, roof: TILES, trim: WHITE, glass: GLASS, surface: 'brick', mortar: SEAM, doors: [{ wall: K.ab(237.28, C.wall), width: 0.9, height: 3.4, shape: 'rect' }],
  roofParts: [...roof(), ...front(), ...porch(), ...rest(), ...yards(K, NO_191, ['#5b5140', '#96928a']), ...K.joinery()],
} satisfies BuildingProfile;
