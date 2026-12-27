import type { BuildingProfile, RoofPart } from '../appearance/profile.ts';
import { bar, disc, houseKit, nearOnly, range, type P3, type Side } from './kit/baldwin-north-pieces.ts';
import { houseNumber } from './kit/baldwin-south-pieces.ts';
import { H131, SO_131 } from './kit/baldwin-south-plan.ts';
import { lettering } from './kit/lettering.ts';

const BRICK = '#80503e', MORTAR = '#a48e7e', SOLDIER = '#6f402f', PAINT = '#4b342c', FRAME = '#bfbeb6', STONE = '#a9a69a', STEEL = '#8e9596', TEAL = '#33474a', ROOF = '#3c3e40', METAL = '#b9bcbb', K = houseKit(SO_131, { brick: BRICK, mortar: MORTAR, frame: FRAME, sill: false });
const { a0, a1, b0, b1, roof, side: SIDE, step, apex } = H131, wall = K.front(a0, a1, b1), lane = K.east(a1, b0, b1), { on, sash, slab, hull } = K, OUT = 0.1, HEAD = 9.4;
const PIERS = [[a0, 63.5], [65.98, 66.7], [69.56, 70.12], [72.75, 73.34], [75.03, a1]] as const;

const grid = (p: number, q: number, y0: number, y1: number, splits: readonly number[], o: { lintel?: boolean; sill?: boolean } = {}): RoofPart[] => {
  sash(wall, p, q, y0, y1, { rail: 0, lights: 3, tint: TEAL });
  return [...nearOnly([...splits.map((y) => on(wall, p + 0.04, q - 0.04, y - 0.025, y + 0.025, 0.09, FRAME, 0)), ...(o.lintel ? [on(wall, p - 0.1, q + 0.1, y1 + 0.03, y1 + 0.27, 0.012, SOLDIER, 0)] : [])]), ...(o.sill === false ? [] : [on(wall, p - 0.16, q + 0.16, y0 - 0.17, y0, 0.14, STONE)])];
};
const face = (): RoofPart[] => {
  const coat = (p: number, q: number, y0: number, y1: number, out: number, colour = BRICK, mortar = MORTAR): RoofPart => K.course([[p, b1], [q, b1]], y0, y1, out, colour, colour === PAINT ? 'painted-brick' : 'brick', mortar), panels = range(4).map((i) => [PIERS[i]![1], PIERS[i + 1]![0]] as const);
  return [
    ...PIERS.map(([p, q]) => coat(p, q, 0, HEAD, OUT)), coat(a0, a1, HEAD, SIDE, OUT), ...nearOnly(panels.flatMap(([p, q]) => [on(wall, p, q, HEAD - 0.09, HEAD, 0.07, BRICK), on(wall, p, q, HEAD - 0.26, HEAD - 0.18, 0.05, BRICK), on(wall, p, q, HEAD - 0.18, HEAD - 0.09, 0.02, '#4a2c22')])),
    ...grid(64.05, 65.75, 6.26, 8.82, [6.9, 7.54, 8.18]), ...grid(67.33, 69.03, 3.74, 8.9, [4.28, 4.82, 5.54, 6.26, 6.92, 7.58, 8.24]), ...grid(70.48, 72.2, 6.31, 8.9, [6.96, 7.61, 8.25]), ...grid(64.13, 65.8, 3.74, 4.75, [4.25], { lintel: true }), ...grid(70.45, 72.14, 2.75, 4.78, [3.26, 3.77, 4.27], { lintel: true }),
    coat(70.12, 75.03, 0, 2.45, 0.03, PAINT, '#3f2b24'), coat(72.75, 73.34, 0, 2.45, OUT + 0.02, PAINT, '#3f2b24'), coat(75.03, a1, 0, 2.5, OUT + 0.02, PAINT, '#3f2b24'), coat(65.98, 66.7, 0, 0.95, OUT + 0.02, PAINT, '#3f2b24'),
  ];
};
const openings = (): RoofPart[] => {
  const F = wall.F, s = (a: number): number => wall.s(a), white = '#c9c8c3';
  sash(wall, 67.0, 69.47, 0.3, 3.05, { rail: 0, frame: STEEL, tint: '#262c2e' });
  return [
    on(wall, 63.6, 66.12, 0, 3.09, 0.09, white), on(wall, 63.82, 65.92, 0.02, 2.46, 0.11, '#c0bfb9'), ...nearOnly([...range(4).map((i) => on(wall, 63.82, 65.92, 0.46 + i * 0.5, 0.485 + i * 0.5, 0.118, '#8f8e88')), ...range(5).flatMap((j) => range(4).map((i) => on(wall, 63.9 + i * 0.52, 64.3 + i * 0.52, 0.08 + j * 0.5, 0.38 + j * 0.5, 0.122, '#c8c7c1'))), ...range(4).map((i) => on(wall, 63.86 + i * 0.52, 64.3 + i * 0.52, 2.56, 2.98, 0.1, '#bdbcb6'))]),
    slab(66.9, b1 - 0.05, 69.56, b1 + 0.32, 0, 0.2, '#4c5450'), ...[67.44, 68.24, 69.09].map((a) => on(wall, a - 0.04, a + 0.04, 0.3, 3.0, 0.11, STEEL, 0)), ...nearOnly([on(wall, 67.48, 69.05, 1.42, 1.48, 0.11, STEEL, 0), on(wall, 67.48, 69.05, 0.3, 0.52, 0.1, STEEL, 0), on(wall, 68.16, 68.2, 1.2, 1.7, 0.16, '#d0d2d0', 0.1), on(wall, 68.28, 68.32, 1.2, 1.7, 0.16, '#d0d2d0', 0.1)]),
    on(wall, 72.58, 74.42, 0.1, 2.44, 0.05, '#402b24'), on(wall, 72.68, 74.32, 0.14, 2.38, 0.075, '#4f3329'), ...nearOnly([F.solid(disc(s(73.95), 1.25, 0.05, 6), 0.05, 0.16, '#a9aba8'), on(wall, 70.4, 72.0, 0, 0.16, 0.14, STONE), on(wall, 73.6, 74.9, 0, 0.1, 0.14, STONE)]),
    ...lettering(F, s(73.72), 7.36, 0.9, 'S', '#c9ccca', { t: 0.02, deep: 0.1, bold: 0.2 }), ...lettering(F, s(73.72), 6.1, 0.9, 'B', '#c9ccca', { t: 0.02, deep: 0.1, bold: 0.2 }), ...houseNumber(F, s(69.84), 1.98, 0.24, '131', '#c9ccca', OUT + 0.02),
    ...nearOnly([F.solid([[s(72.84), 2.62], [s(73.16), 2.62], [s(73.24), 3.0], [s(73.12), 3.16], [s(72.88), 3.16], [s(72.76), 3.0]], 0.05, OUT + 0.03, '#c6c7c0'), on(wall, 72.88, 73.14, 2.05, 2.5, OUT + 0.04, '#c6c7c0'), F.solid(disc(s(73.5), 2.95, 0.1, 8), 0, 0.12, '#8c4a34'), on(wall, 73.85, 74.35, 3.12, 3.24, 0.2, '#2b2c2d'), on(wall, 63.12, 63.42, 1.95, 2.35, OUT + 0.02, '#cfd0cc'), on(wall, 69.62, 70.05, 0.62, 0.92, OUT + 0.02, '#a23a34')]),
  ];
};
const sides = (): RoofPart[] => {
  const N = K.back(a0, a1, b0), at: Side = lane, out: RoofPart[] = [];
  for (const i of range(9)) {
    const c = 3.6 - i * 4.7;
    for (const [y0, y1] of [[3.0, 4.85], [6.3, 8.75]] as const) { sash(at, c - 1.0, c + 1.0, y0, y1, { rail: 0, tint: TEAL }); out.push(on(at, c - 1.14, c + 1.14, y0 - 0.17, y0, 0.13, STONE), ...nearOnly([on(at, c - 1.05, c + 1.05, y1 + 0.03, y1 + 0.27, 0.012, SOLDIER, 0)])); }
  }
  for (const a of [65.2, 68, 71, 73.8]) sash(N, a - 0.7, a + 0.7, 6.4, 8.4, { rail: 0, lights: 2, tint: TEAL }); sash(N, 71.6, 73.2, 3.0, 4.6, { rail: 0, lights: 2, tint: TEAL });
  return [
    ...out, K.course([[a1, b1], [a1, b0], [a0, b0]], 0, 2.6, 0.025, PAINT, 'painted-brick', '#3f2b24'), ...K.pipe(at, 1.3, 0.1, 10.1, '#5a3b30'), ...K.pipe(at, -17.6, 0.1, 10.1, '#5a3b30'), ...nearOnly([on(at, 0.7, 1.1, 0.4, 2.1, 0.3, '#5a3b30')]),
    ...K.door(N, 65, 67.2, 0.02, 2.6, { frame: '#4c4e4f', leaf: '#5c5f60' }), ...K.door(N, 69.3, 70.3, 0.02, 2.2, { frame: '#4c4e4f', leaf: '#5c5f60' }),
  ];
};
const top = (): RoofPart[] => {
  const cap = (q: readonly P3[]): RoofPart => hull('#5b4a42', ...q.flatMap(([a, , y]): P3[] => [[a, b1 + OUT + 0.03, y], [a, b1 - 0.32, y], [a, b1 + OUT + 0.03, y + 0.05], [a, b1 - 0.32, y + 0.05]])), S = { a0: 68.3, a1: 71.0, b0: -8.5, b1: -3.3 }, c = (S.a0 + S.a1) / 2, y = roof + 0.45, W = (a: number, b: number): RoofPart[] => [slab(a - 0.95, b - 0.6, a + 0.95, b + 0.6, roof + 0.25, roof + 1.25, METAL), ...nearOnly([slab(a - 0.85, b - 0.5, a + 0.85, b + 0.5, roof, roof + 0.25, '#6d7071'), slab(a + 0.2, b - 0.42, a + 0.86, b + 0.42, roof + 1.25, roof + 1.33, '#5d6162')])];
  return [
    K.course([[a0, b1], [a0, b0], [a1, b0], [a1, b1]].reverse().map(([a, b]): readonly [number, number] => [a!, b!]), roof - 0.05, SIDE, 0, BRICK, 'brick', MORTAR, { depth: 0.3 }), ...([[a0, a0 + 0.36, b0, b1], [a1 - 0.36, a1, b0, b1], [a0, a1, b0, b0 + 0.36]] as const).map(([p, q, u, v]) => slab(p - 0.03, u - 0.03, q + 0.03, v - 0.32, SIDE, SIDE + 0.05, '#c3c4bf')), slab(a0, b0, a1, b1 - 0.25, roof - 0.02, roof + 0.03, ROOF),
    hull(BRICK, ...[b1 + OUT - 0.02, b1 - 0.28].flatMap((v): P3[] => [[65.4, v, SIDE - 0.02], [73.1, v, SIDE - 0.02], [73.1, v, step - 0.02], [65.4, v, step - 0.02], [69.2, v, apex - 0.03]])), ...K.rows([a0, b1], [a1, b1], SIDE, apex - 0.1, 4, (h) => { const t = Math.max(0, (h - step) / (apex - step)); return [65.4 + t * 3.8, 73.1 - t * 3.9]; }, { out: OUT, depth: 0.2 }),
    cap([[65.36, 0, step], [69.2, 0, apex]]), cap([[69.2, 0, apex], [73.14, 0, step]]), cap([[a0, 0, SIDE], [65.4, 0, SIDE]]), cap([[73.1, 0, SIDE], [a1, 0, SIDE]]),
    slab(S.a0, S.b0, S.a1, S.b1, roof, y, METAL), hull('#7f959b', ...[S.b0, S.b1].flatMap((b): P3[] => [[S.a0 + 0.08, b, y], [S.a1 - 0.08, b, y], [c, b, y + 0.95]])), ...nearOnly(range(5).flatMap((i) => { const b = S.b0 + 0.04 + (i * (S.b1 - S.b0 - 0.08)) / 4; return ([[S.a0, 1], [S.a1, -1]] as const).map(([a, k]) => hull('#d6d8d6', ...[b - 0.05, b + 0.05].flatMap((v): P3[] => [[a + k * 0.02, v, y], [c, v, y + 0.96], [a + k * 0.02, v, y + 0.07], [c, v, y + 1.03]]))); })),
    ...W(65.6, -20.7), ...W(71.7, -20.3), ...W(64.8, -11.4), ...W(65.5, -2.7), ...W(71.6, -2.4), ...nearOnly([slab(67.66, -30, 67.78, -2.4, roof + 0.12, roof + 0.22, '#b49a4e'), slab(67.7, -20.6, 70.8, -20.5, roof + 0.12, roof + 0.22, '#b49a4e'), ...range(10).map((i) => slab(66.6 + ((i * 3.7) % 7), -34 + i * 2.9, 67.1 + ((i * 3.7) % 7), -33.6 + i * 2.9, roof, roof + 0.18, '#a9adac'))]),
    ...K.stack(63.75, -37.35, 1.0, 1.0, roof - 0.1, 12.9, BRICK, MORTAR, SOLDIER, 0), ...nearOnly([64.6, 74.4].map((a) => bar(wall.F, wall.s(a) - 0.09, wall.s(a) + 0.09, SIDE + 0.05, SIDE + 0.28, 0.32, '#4b4a48', 0.05))),
  ];
};

export default {
  osm: SO_131.osm, name: '131 Baldwin Street',
  style: 'blank', wall: BRICK, roof: ROOF, trim: FRAME, glass: TEAL, surface: 'brick', mortar: MORTAR,
  doors: [{ wall: K.ab(68.24, b1), width: 1.5, height: 2.7, shape: 'rect' }],
  roofParts: [...face(), ...openings(), ...sides(), ...top(), ...K.joinery()],
} satisfies BuildingProfile;
