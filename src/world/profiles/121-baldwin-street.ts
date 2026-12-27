import type { BuildingProfile, RoofPart } from '../appearance/profile.ts';
import { turned } from './kit/baldwin-north-gables.ts';
import { CONCRETE, GLASS, houseKit, nearOnly, range, shrub, WHITE, type P3, type Pt, type Side } from './kit/baldwin-north-pieces.ts';
import { dustbin, houseNumber, wireFence } from './kit/baldwin-south-pieces.ts';
import { BOW_121 as BOW, H121, SO_121 } from './kit/baldwin-south-plan.ts';

const BRICK = '#765343', MORTAR = '#a08b78', BOARDS = '#42322a', SEAM = '#2e231d', TILES = '#4d4d4d', LINE = '#343535', CREAM = '#c4b795', TRIM = '#3c2c25', K = houseKit(SO_121, { brick: BRICK, mortar: MORTAR, frame: WHITE, sill: '#a39d8e' });
const { on, sash, hull, slab, front, back, west, east, side } = K, { a0, a1, b0, b1, eave, attic: A, gable: G, porch: P } = H121, wall = front(a0, a1, b1), top = front(A.a0, A.a1, A.b);

const face = (): RoofPart[] => {
  const key = (S: Side, s: number, y: number): RoofPart => S.F.solid([[s - 0.06, y], [s + 0.06, y], [s + 0.13, y + 0.32], [s - 0.13, y + 0.32]], -0.02, 0.05, '#b9b4a5'), mid = side(BOW[2]!, BOW[3]!), at: Side = { F: mid.F, s: (x) => x };
  sash(wall, 31.2, 32.6, 4.88, 6.46, { rail: 0, lights: 3 }); sash(wall, 34.39, 35.29, 4.92, 6.43, { rail: 0, lights: 2 }); sash(at, 0.26, 1.32, 1.44, 3.44, { rail: 0 });
  return [key(wall, wall.s(31.9), 6.52), key(wall, wall.s(34.84), 6.5), key(at, 0.79, 3.48), ...K.pipe(wall, a1 - 0.16, 0.2, 6.9, WHITE, 0.2), ...nearOnly([on(wall, a0, a1, 6.88, 6.95, 0.04, '#6d4635')]), K.course([...BOW], 0, 0.42, 0.04, '#8f8b80')];
};
const attic = (): RoofPart[] => {
  const F = top.F, s = (a: number): number => top.s(a), o = 0.45, m = (G.y - G.foot) / G.half, arc = (g: number): Pt[] => range(11).map((i) => { const u = i / 5 - 1; return [s(33.08) + u * (1.2 + g), 8.36 + (0.58 + g) * Math.sqrt(Math.max(0, 1 - u * u * 0.96)) - 0.08]; });
  sash(top, 31.9, 32.46, 7.32, 8.32, { rail: 0, sill: false }); sash(top, 32.52, 33.62, 7.32, 8.32, { rail: 0, sill: false }); sash(top, 33.68, 34.26, 7.32, 8.32, { rail: 0, sill: false });
  const roof = (k: 1 | -1): RoofPart[] => K.slope([[G.a + k * G.half, A.b + o, G.foot], [G.a, A.b + o, G.y], [G.a, -2.2, G.y], [G.a + k * G.half, -2.2, G.foot]], '#59595a', LINE, 0.14);
  return [
    K.course([[A.a0, b0], [A.a0, A.b], [A.a1, A.b], [A.a1, b0]], eave, A.top, 0.015, BOARDS, 'siding', SEAM), hull(BOARDS, ...[A.b + 0.03, A.b - 0.15].flatMap((b): P3[] => [[A.a0, b, A.top - 0.05], [A.a1, b, A.top - 0.05], [G.a, b, G.y - 0.12]])),
    F.solid([[s(31.84), 7.24], [s(34.32), 7.24], ...arc(0.08).reverse()], -0.02, 0.02, WHITE), F.solid([[s(31.94), 8.4], [s(34.22), 8.4], ...arc(-0.02).slice(1, -1).reverse().map(([x, y]): Pt => [x, Math.max(8.42, y)])], -0.02, 0.07, GLASS),
    ...roof(1), ...roof(-1), ...K.barge(G.a - G.half - 0.02, G.a + G.half + 0.02, G.foot - 0.01, [G.a, G.y + 0.01], A.b + o + 0.03, TRIM, 0.2, 0.06), ...([-1, 1] as const).map((k) => hull('#4b3a30', ...[A.b, A.b + o].flatMap((b): P3[] => [[G.a, b, G.y - 0.15], [G.a + k * G.half, b, G.foot - 0.15], [G.a, b, G.y - 0.19], [G.a + k * G.half, b, G.foot - 0.19]]))),
    slab(A.a0 - 0.1, b0 - 0.1, A.a1 + 0.1, -2.1, A.top - 0.02, A.top + 0.1, '#4a4a4b'), hull('#4a4a4b', ...[A.a0, A.a1].flatMap((a): P3[] => [[a, -2.3, A.top + 0.08], [a, -2.05, A.top + 0.08], [a, -2.2, A.top + 0.1]]), [G.a, -2.2, G.y - 0.1], [G.a, -2.05, G.y - 0.1]), slab(33.0, -5.4, 34.2, -4.2, A.top + 0.1, A.top + 0.35, '#5a5b5c'),
    ...K.slope([[a0 - 0.3, b1 + 0.38, eave - 0.02], [a1 + 0.24, b1 + 0.38, eave - 0.02], [A.a1 + 0.02, A.b, 7.36], [A.a0 - 0.02, A.b, 7.36]], TILES, LINE, 0.08), ...K.slope([[a1 + 0.24, b1 + 0.38, eave - 0.02], [a1 + 0.24, b0, eave - 0.02], [A.a1, b0, 7.75], [A.a1, A.b, 7.4]], '#8d908d', '#6d706d', 0.08), ...K.slope([[a0 - 0.3, b1 + 0.38, eave - 0.02], [a0 - 0.3, b0, eave - 0.02], [A.a0, b0, 7.65], [A.a0, A.b, 7.4]], TILES, LINE, 0.08),
    K.gutter(a0 - 0.3, a1 + 0.24, b1 + 0.38, eave, TRIM), slab(a0 - 0.02, b1, a1, b1 + 0.36, eave - 0.15, eave - 0.09, '#5a4a40'),
  ];
};
const porch = (): RoofPart[] => {
  const b = P.b, f = P.floor, S = front(32.6, P.a1, b), R = east(P.a1, b1, b), y = P.top, frame = { frame: CREAM, rail: 0, sill: false as const, tint: '#3a4144' }, eaves: P3[] = [[30.05, 2.55, 3.86], [30.75, b + 0.12, 3.86], [32.5, b + 0.12, 3.86], [32.62, b + 0.42, 3.8], [36.35, b + 0.42, 3.8]];
  sash(S, 32.78, 33.58, 1.98, 3.66, frame); sash(S, 33.68, 34.4, 1.98, 3.66, frame); sash(S, 32.78, 33.58, 0.98, 1.9, frame); sash(S, 33.68, 34.4, 0.98, 1.9, frame); sash(S, 34.5, 35.36, 3.02, 3.66, frame); sash(S, 35.48, 35.84, 0.98, 3.66, frame); sash(R, 2.25, 3.0, 1.98, 3.66, frame); sash(R, 2.25, 3.0, 0.98, 1.9, frame);
  return [
    K.course([[32.6, b], [P.a1, b], [P.a1, b1]], f, y, 0.02, CREAM), ...K.door(S, 34.46, 35.4, f, 2.98, { frame: CREAM, leaf: '#b9ad8c', panes: [[0.1, 0.08, 0.9, 0.96]], knob: 'l', out: 0.07 }), ...houseNumber(S.F, S.s(34.93), 3.22, 0.24, '121', '#d6d3c8', 0.075),
    hull(TILES, ...eaves, ...eaves.map(([a, v, h]): P3 => [a, v, h - 0.1]), [30.05, b1, 3.9], [36.35, b1, 3.9], [30.3, b1, 4.62], [36.2, b1, 4.66]), K.slates([[[32.62, b + 0.42, 3.81], [36.35, b + 0.42, 3.81], [36.2, b1, 4.67], [32.62, b1, 4.65]], [[30.75, b + 0.12, 3.87], [32.5, b + 0.12, 3.87], [32.5, b1, 4.65], [30.4, b1, 4.63]]], 0.2, LINE),
    K.gutter(32.6, 36.38, b + 0.42, 3.79, TRIM), K.gutter(30.75, 32.6, b + 0.12, 3.85, TRIM), slab(32.4, b1, 36.0, b + 0.35, 0, f, CONCRETE), ...K.flight(34.15, 35.6, b + 0.35, f, 4, 0.3, CONCRETE), ...nearOnly([slab(35.66, b + 0.4, 35.7, b + 0.44, 0, 1.65, WHITE), slab(35.66, 4.36, 35.7, 4.4, 0, 1.0, WHITE), hull(WHITE, [35.66, b + 0.4, 1.6], [35.7, b + 0.4, 1.6], [35.66, 4.4, 0.95], [35.7, 4.4, 0.95], [35.66, b + 0.4, 1.65], [35.7, b + 0.4, 1.65], [35.66, 4.4, 1.0], [35.7, 4.4, 1.0])]),
  ];
};
const rear = (): RoofPart[] => {
  const N = back(31.9, a1, -14.8), L = back(31.3, a1, -21.8), W = west(31.9, -14.8, b0), E = east(a1, -14.8, b0), rust: P3[] = [[31.2, -21.95, 3.42], [36.2, -21.95, 3.42], [36.2, -18.5, 4.4], [31.2, -18.5, 4.4]];
  sash(N, 32.6, 33.5, 5.4, 6.9); sash(N, 34.4, 35.3, 5.4, 6.9); sash(W, -12.4, -11.5, 4.9, 6.3); sash(E, -12.4, -11.5, 4.9, 6.3); sash(E, -9.6, -8.8, 1.6, 3.0); sash(L, 32, 33.3, 1.1, 2.3, { rail: 0, lights: 2 });
  return [
    slab(31.8, -14.9, a1 + 0.1, b0, 7.98, 8.1, '#5d5e60'), K.course([[a1, b0], [a1, -14.8], [31.9, -14.8], [31.9, b0]], 7.86, 8.04, 0.08, '#7e4a3a'), slab(33.2, -11.6, 34.5, -9.6, 8.1, 8.5, '#a9a79f'), slab(31.5, -18.7, 36.1, -14.8, 4.48, 4.58, '#5d5e60'), slab(33.2, -17.2, 34.4, -16, 4.58, 4.85, '#c9cbc9'), ...nearOnly([slab(33.3, -17.1, 34.3, -16.1, 4.85, 4.88, '#5d6c74')]),
    ...K.slope(rust, '#94583c', '#6f3f2a', 0.12), ...nearOnly([32.6, 34.3].map((a) => hull('#56646c', ...[0, 0.05].flatMap((h): P3[] => [[a, -20.9, 3.74 + h], [a + 0.6, -20.9, 3.74 + h], [a + 0.6, -19.9, 4.02 + h], [a, -19.9, 4.02 + h]])))), hull(BRICK, ...[31.3, a1].flatMap((a): P3[] => [[a, -21.8, 3.3], [a, -18.6, 3.3], [a, -18.6, 4.3]])), ...K.door(L, 34.3, 35.2, 0.02, 2.1, { frame: WHITE, leaf: '#77776f' }),
  ];
};
const yard = (): RoofPart[] => {
  const cone = (a: number, b: number, r: number, h: number, seed: number): RoofPart[] => { const n = 9, ring = (q: number, y: number): P3[] => range(n).map((i) => { const t = (i * 2 * Math.PI) / n + y + seed; return [a + q * r * Math.cos(t), b + q * r * Math.sin(t), y]; }); return [hull('#2f4527', ...ring(0.8, 0.25), ...ring(1, h * 0.22), ...ring(0.8, h * 0.55), ...ring(0.36, h * 0.86), [a, b, h]), ...shrub(K, a, b, r * 0.96, h * 0.72, seed, ['#3a5430', '#466238', '#2c4126'])]; };
  return [
    K.paving(33.9, 4.2, 35.2, 9.3, '#8a6a5e'), ...cone(31.55, 5.6, 0.95, 3.3, 241), ...nearOnly(turned(K, 31.55, 5.6, [[0, 0.1], [0.5, 0.08]], '#5b4a3a', 6)), ...nearOnly(turned(K, 32.7, 4.7, [[0, 0.06], [0.9, 0.05]], '#5b4a3a', 5)), hull('#3a5430', ...range(3).flatMap((j) => range(8).map((i): P3 => { const t = (i * Math.PI) / 4 + j, r = [0.4, 0.52, 0.34][j]!; return [32.7 + r * Math.cos(t), 4.7 + r * Math.sin(t), 0.85 + j * 0.38]; }))),
    ...shrub(K, 33.4, 3.9, 0.35, 0.55, 243), ...shrub(K, 30.9, 3.5, 0.35, 0.6, 244), ...wireFence(K, [[31.2, 9.3], [33.8, 9.3]], 1.05), ...wireFence(K, [[36.2, 9.3], [36.2, 5.0]], 1.0), ...dustbin(K, 36.35, 3.9),
  ];
};
export default {
  osm: SO_121.osm, name: '121 Baldwin Street',
  style: 'blank', wall: BRICK, roof: '#5d5e60', trim: WHITE, glass: GLASS, surface: 'brick', mortar: MORTAR,
  doors: [{ wall: K.ab(34.93, P.b), width: 0.75, height: 2.6, shape: 'rect' }],
  roofParts: [...face(), ...attic(), ...porch(), ...rear(), ...yard(), ...K.joinery()],
} satisfies BuildingProfile;
