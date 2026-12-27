import type { CrystalPoint } from '../appearance/parts/crystal.ts';
import type { RoofPart } from '../appearance/profile.ts';
import type { StreetEntry } from '../appearance/street-profile.ts';
import { disc, houseKit, letters, painted, range, stroke, type P3, type Pt } from '../profiles/kit/baldwin-north-pieces.ts';
import { CORNER, LONG, ROW, WING } from '../profiles/kit/baldwin-north-plan.ts';
import { archRing, bareBricks, shopDoor, teeth } from '../profiles/kit/shop-front.ts';
import { archOutline, bent, climb, coat as clad, face, forward, hole, hung, line, numerals, panes, patch, ringStones, roundWindow, stave, tag, win, type Box, type Face, type Light } from '../profiles/kit/shop-walls.ts';

const YELLOW = '#a98a4c', GREY = '#8f9196', PINK = '#a35d57', RED = '#8f3a34', PALE = '#b9b9b6', ROOF = '#4c4a48', CREAM = '#bdb6a2', DARK = '#26241f';
const K = houseKit(CORNER, { brick: YELLOW, mortar: '#8d7440', frame: '#c9c7c0', sill: '#8d7440', surface: 'painted-brick' }), { hull, slab } = K, WALL = '#8a857a';
const west = K.west(ROW.a0, ROW.b0, ROW.b1), south = K.front(ROW.a0, WING.end, ROW.b1), wing = K.front(ROW.a1, WING.end, WING.b1), at = (s: number): number => ROW.b0 + s;
const GABLES = [{ s: 5.65, half: 2.4, left: GREY, right: PINK, board: '#4a3a33' }, { s: 16.06, half: 2.05, left: RED, right: PALE, board: '#c9c7c0' }] as const, PEAK = 8.8;

const coat = (l: readonly [number, number], r: readonly [number, number], p: number, q: number, y0: number, y1: number, colour: string): RoofPart[] => K.rows(l, r, y0, y1, 1, () => [p, q], { out: 0.012, depth: 0.1, colour, kind: 'painted-brick' });
const paints = (): RoofPart[] => [
  ...([[0, 5.65, GREY], [5.65, 10.5, PINK], [10.5, 16.06, RED], [16.06, 21.5, PALE]] as const).flatMap(([p, q, c]) => coat([ROW.a0, ROW.b0], [ROW.a0, ROW.b1], at(p), at(q), 3.3, ROW.eave, c)),
  ...K.rows([ROW.a0, ROW.b0], [ROW.a0, ROW.b1], 0.5, ROW.eave, 1, () => [at(21.5), ROW.b1], { out: 0.012, depth: 0.1, colour: YELLOW, kind: 'brick', mortar: '#8d7440' }), ...K.rows([ROW.a0, ROW.b1], [ROW.a1, ROW.b1], 0, ROW.eave, 1, () => [ROW.a0, ROW.a1], { out: 0.012, depth: 0.1, colour: YELLOW, kind: 'brick', mortar: '#8d7440' }),
  ...GABLES.flatMap(({ s, half, left, right, board }): RoofPart[] => {
    const face = (k: 1 | -1, c: string): RoofPart => hull(c, ...[ROW.a0 - 0.03, ROW.a0 + 0.1].flatMap((a): P3[] => [[a, at(s), ROW.eave - 0.02], [a, at(s + k * (half - 0.05)), ROW.eave - 0.02], [a, at(s), PEAK - 0.08]]));
    const rake = (k: 1 | -1): RoofPart => hull(board, ...[ROW.a0 - 0.34, ROW.a0 - 0.28].flatMap((a): P3[] => [[a, at(s + k * (half + 0.12)), ROW.eave - 0.1], [a, at(s + k * (half + 0.12)), ROW.eave - 0.34], [a, at(s), PEAK + 0.06], [a, at(s), PEAK - 0.26]]));
    return [face(-1, left), face(1, right), rake(-1), rake(1)];
  }),
  ...([-1, 1] as const).flatMap((k) => [0.2, 0.42, 0.64, 0.84].map((t) => { const g = GABLES[1], b = at(g.s + k * (g.half + 0.1) * (1 - t)), y = ROW.eave - 0.34 + (PEAK - ROW.eave + 0.1) * t; return hull(g.board, ...[ROW.a0 - 0.33, ROW.a0 - 0.29].flatMap((a) => disc(0, 0, 0.13, 7).map(([u, v]): P3 => [a, b + u, y + v]))); })),
];
const fittings = (): RoofPart[] => {
  const board = (s: number, y0: number, y1: number, out: number, face: string, edge: string): RoofPart[] => [slab(ROW.a0 - out, at(s) - 0.12, ROW.a0 - 0.12, at(s) + 0.12, y0, y1, edge), slab(ROW.a0 - out + 0.07, at(s) - 0.14, ROW.a0 - 0.19, at(s) + 0.14, y0 + 0.08, y1 - 0.08, face), slab(ROW.a0 - 0.14, at(s) - 0.03, ROW.a0 + 0.02, at(s) + 0.03, y1 - 0.4, y1 - 0.34, '#4a4947')];
  const F = west.F, surround = (c: number): RoofPart[] => range(7).map((i) => { const u = (i * Math.PI) / 7, v = ((i + 1) * Math.PI) / 7, p = (r: number, w: number): Pt => [c - r * Math.cos(w), 4.98 + r * Math.sin(w)]; return F.solid([p(0.47, u), p(0.63, u), p(0.63, v), p(0.47, v)], 0, 0.06, '#c9c7c0'); });
  return [
    ...[12.7, 15.35].flatMap((c) => [...surround(c), ...[-1, 1].map((k) => K.on(west, at(c + k * 0.55) - 0.08, at(c + k * 0.55) + 0.08, 3.85, 4.98, 0.06, '#c9c7c0', 0))]),
    slab(ROW.a0 - 0.5, at(13.55), ROW.a0 - 0.12, at(14.45), 4.15, 4.85, '#b9b6a9'), ...board(10.75, 3.95, 6.05, 1.0, '#c79a3d', '#5a4030'), ...board(24.6, 3.7, 6.25, 0.95, '#b3a488', '#3a3633'),
    ...K.pipe(west, at(5.65), 3.8, 5.9, '#8b8c8e'), ...K.pipe(west, at(21.45), 3.6, 5.9, '#c2c0b9'), ...K.stack(-50.4, 3.6, 0.8, 0.8, 8.0, 9.5, '#4a4745', '#3c3a38', '#3c3a38', 0), ...K.stack(-49.2, -21.1, 0.65, 0.65, 8.0, 10.3, '#8a4b35', '#a08070', '#7a4230', 1),
  ];
};
const mural = (): RoofPart[] => {
  const F = south.F, W = wing.F, w0 = ROW.a1 - ROW.a0, w = (s: number): number => s - w0, P = (on: typeof F, c: string, out: number, ...shapes: (readonly Pt[])[]): RoofPart[] => painted(on, shapes, c, out);
  const SHAPES = [[[0.1, 0.1, 0.35, 0.95], [0.35, 0.95, 0.68, 0.15], [0.2, 0.42, 0.6, 0.45]], [[0.15, 0.08, 0.15, 0.92], [0.15, 0.88, 0.6, 0.7], [0.6, 0.68, 0.2, 0.45], [0.25, 0.45, 0.66, 0.08]], [[0.65, 0.85, 0.2, 0.75], [0.18, 0.75, 0.62, 0.38], [0.62, 0.36, 0.12, 0.12]], [[0.1, 0.9, 0.2, 0.15], [0.2, 0.15, 0.64, 0.2], [0.64, 0.18, 0.66, 0.92]], [[0.62, 0.88, 0.15, 0.6], [0.15, 0.62, 0.2, 0.15], [0.2, 0.12, 0.66, 0.25], [0.64, 0.25, 0.42, 0.48]]] as const;
  const tag = (on: typeof F, s0: number, y0: number, n: number, size: number, fill: string, edge: string, turn: number): RoofPart[] => {
    const q = range(n).flatMap((i) => SHAPES[(i * 2 + turn) % SHAPES.length]!.map(([p, v, r, t]) => [s0 + (i * 0.74 + p) * size, y0 + (v + (i % 2) * 0.06) * size, s0 + (i * 0.74 + r) * size, y0 + (t + (i % 2) * 0.06) * size, size * 0.2, size * 0.24] as const));
    return [...P(on, edge, 0.034, ...q.map((x) => stroke(x, size * 0.075))), ...P(on, fill, 0.042, ...q.map((x) => stroke(x, size * 0.015)))];
  };
  K.sash(south, -48.55, -47.8, 4.2, 5.55, { rail: 0.45 }); K.sash(wing, -44.4, -43.8, 4.0, 5.2, { rail: 0.45 }); K.sash(south, -50.4, -49.2, 1.95, 2.6, { rail: 0, lights: 2 }); K.sash(wing, -42.8, -41.6, 1.9, 2.55, { rail: 0, lights: 2 });
  return [
    ...K.barge(ROW.a0 - 0.3, ROW.a1 + 0.3, ROW.eave - 0.12, [(ROW.a0 + ROW.a1) / 2, ROW.ridge + 0.04], ROW.b1 + 0.34, CREAM, 0.3),
    ...coat([ROW.a1, WING.b1], [WING.end, WING.b1], ROW.a1, WING.a1, 0, WING.top - 0.2, '#7e93b3'), ...coat([ROW.a1, WING.b1], [WING.end, WING.b1], WING.a1, WING.end, 0, WING.low - 0.2, '#6f8cbb'),
    ...P(F, '#a9603a', 0.02, [[2.45, 0], [4.3, 0], [4.3, 2.75], [2.45, 3.4]]), ...P(F, '#85878a', 0.02, [[4.3, 0], [9.36, 0], [9.36, 3.75], [5.2, 3.35], [4.3, 2.75]]),
    ...P(W, '#6f7a45', 0.02, [[w(9.4), 0], [w(18.36), 0], [w(18.36), 4.3], [w(17.2), 3.8], [w(15.2), 2.9], [w(12.6), 2.2], [w(9.4), 2.0]]), ...P(W, '#565f38', 0.025, [[w(12.6), 0], [w(18.36), 0], [w(18.36), 2.2], [w(16.4), 1.9], [w(14.6), 1.2]]),
    ...P(W, '#b9c4d2', 0.024, ...([[15.9, 4.4, 0.5], [16.6, 4.75, 0.42], [17.3, 4.95, 0.34], [13.2, 4.9, 0.4], [12.4, 4.7, 0.3], [16.9, 4.55, 0.4]] as const).map(([s, y, r]) => disc(0, 0, 1, 9).map(([u, v]) => [w(s) + u * r * 1.6, y + v * r * 0.3] as const))),
    ...P(F, '#3b4a55', 0.03, [[5.45, 2.92], [5.7, 2.75], [9.1, 2.75], [9.3, 2.92], [8.7, 3.25], [6.1, 3.25]], [[6.4, 3.62], [6.6, 3.5], [8.5, 3.5], [8.7, 3.62], [8.1, 4.1], [7.0, 4.1]], [[7.0, 4.1], [8.1, 4.1], [7.55, 4.4]]), ...P(F, '#9c4337', 0.025, [[6.7, 3.22], [8.4, 3.22], [8.4, 3.52], [6.7, 3.52]], [[6.0, 2.55], [8.95, 2.55], [8.95, 2.77], [6.0, 2.77]], [[6.2, 1.7], [6.35, 1.7], [6.35, 2.55], [6.2, 2.55]], [[8.6, 1.7], [8.75, 1.7], [8.75, 2.55], [8.6, 2.55]]),
    ...P(W, '#3f6b3a', 0.029, disc(w(10.15), 2.75, 0.62, 9), disc(w(10.95), 2.1, 0.7, 9), disc(w(10.1), 1.45, 0.6, 9)), ...P(W, '#4f7d41', 0.033, disc(w(10.55), 2.4, 0.6, 9), disc(w(10.65), 3.2, 0.42, 9), disc(w(10.7), 1.35, 0.5, 9), disc(w(9.95), 2.1, 0.4, 9)),
    ...P(F, '#c9ac52', 0.02, [[1.6, 4.9], [2.3, 5.35], [3.0, 5.35], [2.6, 5.05], [2.0, 4.7]], [[3.0, 5.35], [3.4, 5.1], [2.6, 5.05]]), ...P(F, '#9b4a34', 0.02, [[2.2, 4.6], [2.9, 4.95], [3.5, 4.75], [3.0, 4.72], [2.5, 4.5]]),
    ...P(F, '#96392f', 0.02, [[4.05, 4.75], [4.3, 4.5], [4.75, 4.45], [5.15, 4.65], [5.3, 4.95], [5.1, 5.2], [4.65, 5.25], [4.25, 5.1]], [[5.2, 4.85], [5.75, 5.45], [5.62, 5.0], [5.3, 4.78]], [[5.2, 4.95], [5.62, 5.0], [5.95, 4.7], [5.3, 4.78]], [[4.5, 5.22], [5.0, 5.2], [4.95, 5.55]]), ...P(F, YELLOW, 0.026, disc(4.35, 4.86, 0.06, 7), stroke([4.62, 4.62, 4.7, 5.1, 0.04, 0.04])),
    ...tag(F, 0.1, 3.68, 6, 0.8, '#8d9095', '#26292c', 0), ...tag(F, 5.35, 0.75, 5, 1.1, '#9d9da3', '#2a2a2c', 1), ...tag(W, w(11.35), 3.25, 4, 0.72, '#c3c4c6', '#4a4d50', 3), ...tag(W, w(14.25), 3.1, 6, 0.85, '#b3b5b8', '#1f2022', 2), ...tag(W, w(14.55), 0.95, 5, 1.05, '#23262a', '#c9c9c9', 4),
    K.on(wing, -40.95, -39.95, 0.02, 2.5, 0.04, '#33302c'), ...P(W, '#8f9294', 0.06, ...range(5).flatMap((i) => [stroke([w(13.58) + i * 0.19, 0.1, w(13.72) + i * 0.19, 2.4, 0.03, 0.03]), stroke([w(13.72) + i * 0.19, 0.1, w(13.58) + i * 0.19, 2.4, 0.03, 0.03])])),
    slab(ROW.a1 + 0.3, WING.b1 - 0.2, WING.a1 + 0.06, WING.b1 + 0.17, WING.top - 0.2, WING.top + 0.14, '#a9a59a'), slab(WING.a1 + 0.06, WING.b1 - 0.2, WING.end + 0.1, WING.b1 + 0.17, WING.low - 0.24, WING.low + 0.14, '#4d4a46'),
    ...range(6).flatMap((i) => { const a = -51.9 + i * 2.35; return [slab(a, 7.75, a + 2.2, 8.4, 0, 0.82, '#232528'), slab(a - 0.02, 7.73, a + 2.22, 8.42, 0.82, 1.0, '#63666a')]; }),
  ];
};
const backs = (): RoofPart[] => {
  const S = K.front(ROW.a1, LONG.a1, LONG.b1), E = K.east(LONG.a1, LONG.b0, LONG.b1);
  for (const a of [-42, -38.5, -33.5]) K.sash(S, a - 0.45, a + 0.45, 6.6, 7.9); K.sash(E, -14.6, -13.6, 6.4, 7.8); K.sash(E, -14.6, -13.6, 3.4, 4.8);
  return [...coat([ROW.a1, LONG.b1], [LONG.a1, LONG.b1], ROW.a1 + 0.1, LONG.a1, 0, LONG.top - 0.12, '#a19e95'), K.course([[ROW.a1, LONG.b1], [LONG.a1, LONG.b1], [LONG.a1, LONG.b0], [ROW.a1, LONG.b0]], LONG.top - 0.14, LONG.top + 0.06, 0.07, '#5b5752')];
};
const NAMES = [[1.4, 3.18, 0.36, 'TONIC RX', '#f4f4ee', 2.1], [3.97, 3.19, 0.33, 'AVENUE CLINIC', '#f2ece6', 2.4], [7.92, 3.12, 0.42, 'WHEATSHEAF BAKERY', '#c9a24e', 4.5], [13.3, 2.92, 0.5, 'LUCKY LADLE KITCHEN', '#a02a22', 4.9], [18.78, 3.42, 0.56, 'TEA TREMOR', '#f4f1ea', 4.4], [24.55, 2.86, 0.42, 'LITTLE EMBER BISTRO', '#26282a', 5.1]] as const;
const names = (): RoofPart[] => [...NAMES.flatMap(([s, y, size, text, colour, room]) => letters(west.F, s, y, size, text, colour, 0.125, room)), ...letters(south.F, 1.25, 2.93, 0.34, 'LITTLE EMBER', '#d9d4ae', 0.125, 2.0)];
const own = [...names(), ...paints(), ...fittings(), ...mural(), ...backs(), ...K.joinery()];

const PANE = '#3b454c', BLACK = '#222325', NIGHT = '#27335f', SASHWHITE = '#cfcec9';
const arch = (f: Face, s: number, spring: number, half: number, deep: number, colour: string, out = 0.12, k = 6): RoofPart[] => ringStones(f, s, half * 2, spring, colour, { deep, out, k });
const consoles = (f: Face, ats: readonly number[], y0: number, y1: number, out: number, colour: string, w = 0.16): RoofPart[] => ats.map((s) => f.solid([[s - w / 2, y0], [s + w / 2, y0], [s + w / 2, y1], [s - w / 2, y1]], 0, out, colour));
const gooseneck = (f: Face, s: number, y: number, out: number, colour: string): RoofPart[] => [f.slab(s - 0.02, s + 0.02, 0, out, y + 0.24, 0.04, colour), { type: 'crystal', colour, corners: [...disc(0, 0, 0.17, 6).map(([p, q]): CrystalPoint => f.at3(s + p, out + q, y - 0.02)), ...disc(0, 0, 0.06, 6).map(([p, q]): CrystalPoint => f.at3(s + p, out + q, y + 0.24))] }];

const T377 = face([-13.705, -0.104], [-10.305, 11.796], [0, 0]), C377 = face([-12.305, -2.704], [-13.705, -0.104], [0, 0]), H377 = face([-10.105, -2.904], [-6.505, 9.496], [0, 0]), N377 = face([-1.205, -5.404], [-10.105, -2.904], [0, 0]);
const S377 = face([-6.505, 9.496], [2.395, 6.996], [0, 0]), W377 = face([7.995, -7.404], [-1.005, -4.804], [0, 0]), E377 = face([11.095, 3.496], [7.995, -7.404], [0, 0]), WS377 = face([2.395, 6.096], [11.095, 3.496], [0, 0]);
const UMBER = '#362a26', SLATE = '#5d5f58', MAROON = '#5b372d', EAVE = 7.8, KERB = 10.55, INSET = 0.9;
const back377 = (y: number): number => (-INSET * (y - EAVE)) / (KERB - EAVE);
const onSlope = (f: Face, pts: readonly Pt[], colour: string, out = 0.03): RoofPart => {
  const along = pts.map(([s]) => s), width = (Math.max(...along) - Math.min(...along)) * 0.9999;
  return { type: 'scoreLines', dir: 'ribs', pitch: width * 2, width, out, colour, faces: [pts.map(([s, y]): CrystalPoint => f.at3(s, back377(y), y))] };
};
const slates = (f: Face, a: number, b: number, colour: string): RoofPart[] => ([[8.5, 9.0], [9.35, 9.85]] as const).flatMap(([y0, y1]) => {
  const p = a + (y0 - EAVE) * 0.33, q = b - (y0 - EAVE) * 0.33, n = Math.max(2, Math.round((q - p) / 0.32)), w = (q - p) / n;
  return [onSlope(f, [[p, y0], [q, y0], [q, y1], [p, y1]], colour), ...range(n).map((i) => onSlope(f, [[p + i * w, y0 + 0.005], [p + (i + 0.5) * w, y0 - 0.14], [p + (i + 1) * w, y0 + 0.005]], colour))];
});
const dormer377 = (f: Face, s: number, t: number, frame: string): RoofPart[] => {
  const g = forward(f, t), w = 0.56;
  return [
    { type: 'crystal', colour: frame, corners: [-1.0, -0.02].flatMap((d) => [...archOutline(s, 8.0, w * 2, 9.35, w, 4)].map(([p, q]) => g.at3(p, d, q))) },
    ...roundWindow(g, s, 8.15, 0.76, 1.6, MAROON, '#6d7a80', { out: 0.05, bar: 0.07, k: 5 }),
    ...ringStones(g, s, 0.92, 9.37, MAROON, { deep: 0.24, out: 0.2, k: 5 }), ...[-1, 1].map((k) => g.slab(s + k * 0.58 - 0.12, s + k * 0.58 + 0.12, 0, 0.17, 9.1, 0.28, MAROON)),
  ];
};
const player = (f: Face, s: number, y: number, k: number, dark: string, light: string, glow: string, hat: boolean, horn: 'trumpet' | 'trombone' | 'guitar' | 'none', turn: 1 | -1): RoofPart[] => {
  const p = (pts: readonly (readonly [number, number])[]): Pt[] => pts.map(([u, v]) => [s + turn * u * k, y + v * k]), up = (n: number, colour: string, ...shapes: Pt[][]): RoofPart[] => painted(f, shapes, colour, 0.1 + n * 0.012);
  return [
    ...up(0, glow, p([[-0.75, -2.0], [0.8, -2.0], [0.95, -0.6], [0.55, 0.9], [-0.35, 1.0], [-0.85, -0.3]])),
    ...up(1, dark, p([[-0.62, -2.0], [0.66, -2.0], [0.68, -0.5], [0.34, -0.12], [-0.3, -0.12], [-0.66, -0.5]]), p(disc(0, 0.28, 0.32, 8))),
    ...up(2, light, p([[-0.02, -0.02], [0.24, 0.1], [0.28, 0.42], [0.1, 0.52], [0.0, 0.3]]), p([[0.12, -0.2], [0.34, -0.14], [0.6, -0.6], [0.5, -0.95], [0.4, -0.6]]), p([[-0.2, -2.0], [0.05, -2.0], [0.12, -0.3], [-0.04, -0.2]])),
    ...(hat ? [...up(3, dark, p([[-0.5, 0.46], [0.55, 0.4], [0.52, 0.52], [-0.46, 0.6]]), p([[-0.3, 0.54], [0.32, 0.5], [0.24, 0.82], [-0.22, 0.86]])), ...up(4, light, p([[-0.28, 0.56], [0.31, 0.52], [0.3, 0.58], [-0.27, 0.62]]))] : []),
    ...(horn === 'trumpet' ? up(4, '#8fb4cf', stroke([s + turn * 0.25 * k, y + 0.16 * k, s + turn * 1.0 * k, y + 0.3 * k, 0.07 * k, 0.09 * k]), p([[1.0, 0.24], [1.3, 0.1], [1.34, 0.56], [1.0, 0.38]])) : []),
    ...(horn === 'trombone' ? up(4, '#8fb4cf', stroke([s + turn * 0.2 * k, y + 0.1 * k, s + turn * 1.1 * k, y - 0.9 * k, 0.06 * k, 0.06 * k]), stroke([s + turn * 0.1 * k, y - 0.05 * k, s + turn * 1.0 * k, y - 1.05 * k, 0.06 * k, 0.06 * k]), p(disc(1.12, -1.02, 0.24, 8))) : []),
    ...(horn === 'guitar' ? up(4, '#6f8fae', p(disc(-0.25, -1.35, 0.42, 9)), p(disc(0.2, -1.2, 0.32, 9)), stroke([s + turn * 0.3 * k, y - 1.15 * k, s + turn * 1.35 * k, y - 0.7 * k, 0.12 * k, 0.09 * k])) : []),
  ];
};
const tavern = (): RoofPart[] => {
  const BAY: readonly [number, number] = [4.35, 8.75], bay = forward(H377, 0.35), sign = hung(T377, 1.85, [0.12, 1.7], [3.1, 6.4], 0.34, '#7d8283'), dark = '#1c2450';
  const upper: readonly (readonly [number, Face])[] = [[2.45, H377], [5.52, bay], [7.6, bay], [10.75, H377]];
  const cornice = (f: Face, a: number, b: number): RoofPart[] => [f.slab(a, b, -0.05, 0.42, EAVE - 0.14, 0.2, UMBER), f.slab(a, b, 0, 0.22, EAVE - 0.4, 0.26, '#40312c')];
  return [
    ...coat2(H377, [0, 12.91, 4.45, 7.45], NIGHT), ...coat2(S377, [0, 9.24, 4.45, 7.45], NIGHT), ...coat2(N377, [0, 9.24, 0, 7.45], '#2b3c74'), { type: 'block', outline: H377.rect(BAY[0], BAY[1], -0.1, 0.35), y: 4.45, height: 3.35, colour: NIGHT },
    ...cornice(H377, -0.3, 13.2), ...cornice(bay, BAY[0] - 0.3, BAY[1] + 0.3), ...cornice(N377, -0.05, 9.3), ...cornice(S377, 0, 9.3),
    ...consoles(H377, [0.15, 0.5, 3.0, 3.35, 9.9, 10.25, 12.45, 12.8], 6.95, 7.42, 0.24, UMBER), ...consoles(bay, [4.5, 6.3, 6.75, 8.6], 6.95, 7.42, 0.24, UMBER), ...consoles(N377, [0.2, 2.2, 2.5, 4.4, 4.7, 6.8, 7.1, 9.0], 6.95, 7.42, 0.24, UMBER),
    { type: 'mansard', outline: [H377.at(0, 0), H377.at(12.91, 0), H377.at(12.91, -9.2), H377.at(0, -9.2)], y: EAVE, height: KERB - EAVE, inset: INSET, colour: SLATE },
    { type: 'crystal', colour: SLATE, corners: [H377.at3(BAY[0], 0.35, EAVE), H377.at3(BAY[1], 0.35, EAVE), H377.at3(BAY[0], -1.4, EAVE), H377.at3(BAY[1], -1.4, EAVE), H377.at3(BAY[0] + 0.55, -0.55, KERB + 0.06), H377.at3(BAY[1] - 0.55, -0.55, KERB + 0.06), H377.at3(BAY[0] + 0.55, -1.6, KERB + 0.06), H377.at3(BAY[1] - 0.55, -1.6, KERB + 0.06)] },
    ...slates(H377, 0.1, 4.45, '#7f7c6b'), ...slates(H377, 8.65, 12.8, '#7f7c6b'), ...slates(bay, 4.4, 8.7, '#7f7c6b'), ...slates(N377, 0.1, 9.1, '#7b796e'),
    ...upper.flatMap(([s, f]) => dormer377(H377, s, f === bay ? 0.3 : -0.05, '#4d3a31')), ...[3.85, 5.2].flatMap((s) => dormer377(N377, s, -0.05, '#55573f')),
    ...[2.8, 6.5].map((s): RoofPart => N377.slab(s - 0.36, s + 0.36, -0.75, 0.02, EAVE, 3.3, s < 5 ? '#6f5648' : '#8a8274')), H377.slab(1.0, 11.9, -8.2, -0.95, KERB, 0.1, '#45413d'),
    ...upper.flatMap(([s, f]) => roundWindow(f, s, 4.75, 0.82, 1.55, SASHWHITE, '#59666d', { out: 0.06, bar: 0.07, k: 6 })), ...upper.flatMap(([s, f]) => arch(f, s, 5.89, 0.43, 0.2, dark, 0.13)),
    ...stave(H377, 0.35, 5.7, 1.2, 0.11, 0.14, '#6d8fd8', [0.3, 0.75]), ...stave(H377, 3.05, 5.35, 1.15, 0.13, 0.4, '#8f8be0', [0.2, 0.55, 0.85]), ...stave(bay, 4.5, 6.35, 1.7, 0.09, -0.22, '#8a86dd', [0.15, 0.45, 0.8]), ...stave(bay, 8.0, 5.75, 0.68, 0.1, 0.05, '#7f86e0', [0.5]),
    ...stave(H377, 11.55, 5.2, 1.2, 0.12, 0.35, '#5fa8c9', [0.3, 0.8]), ...line(bay, [[6.35, 5.0], [6.3, 5.5], [6.5, 5.7], [6.4, 6.1], [6.65, 6.5], [6.95, 6.55], [7.05, 6.3]], 0.035, '#c98295', 0.09),
    ...([[1.6, '#93a7d8', H377], [9.4, '#63bfae', H377], [11.55, '#a9a48a', H377]] as const).flatMap(([s, c, f]) => [...line(f, [...disc(s, 6.2, 0.25, 7), [s + 0.25, 6.2]], 0.035, c, 0.1), ...line(f, [[s - 0.55, 4.8], [s - 0.45, 5.65], [s - 0.12, 5.9], [s + 0.12, 5.9], [s + 0.45, 5.65], [s + 0.55, 4.8]], 0.035, c, 0.1), ...line(f, [[s - 0.3, 5.0], [s + 0.05, 5.4], [s + 0.3, 5.15]], 0.03, c, 0.1)]),
    ...([[9.15, 9.35, 0.42], [9.65, 8.95, 0.38], [11.75, 9.45, 0.4], [12.1, 8.75, 0.42]] as const).flatMap(([s, y, r]) => [onSlope(H377, disc(s, y, r + 0.07, 9), '#c3c4c2', 0.04), onSlope(H377, disc(s, y, r, 9), '#55585c', 0.05)]),
    panes(T377, [[1.05, 1.4, 1.05, 2.95], [3.45, 1.4, 1.05, 2.95], [8.15, 1.4, 1.05, 2.95], [10.55, 1.4, 1.05, 2.95]], '#1f2022', '#343b40', [1, 1.1, 1]),
    ...[T377, C377].map((f) => f.slab(0, f.length, -0.2, 0.07, 4.42, 0.2, '#8f8a80')), ...[1.25, 2.75, 4.65, 7.15, 8.4, 9.45, 11.0].flatMap((s) => gooseneck(T377, s, 4.3, 0.5, '#4b4640')),
    ...shopDoor(T377, 5.75, 1.1, '#23282a', 2.5), T377.slab(4.97, 5.12, 0, 0.13, 0, 3.15, '#a8a398'), T377.slab(6.38, 6.53, 0, 0.13, 0, 3.15, '#a8a398'), T377.slab(4.97, 6.53, 0, 0.13, 3.05, 0.3, '#b7b2a6'), ...numerals(T377, 5.5, 3.1, 0.18, '377', '#3a3a38', 0.15),
    C377.slab(0.4, 1.0, 0, 0.1, 0, 3.0, '#b99a4e'), C377.slab(1.95, 2.55, 0, 0.1, 0, 3.0, '#b99a4e'), ...shopDoor(C377, 1.47, 0.9, BLACK, 2.3), ...stave(C377, 0.45, 0.9, 0.5, 0.12, 0.2, '#6b4a2a', [0.4, 0.9], 0.13), ...stave(C377, 2.0, 1.6, 0.5, 0.12, -0.2, '#6b4a2a', [0.3, 0.8], 0.13),
    { type: 'crystal', colour: '#4a2e29', corners: [...[[0.2, 0.62, 2.95], [2.75, 0.62, 2.95], [1.47, 0.62, 4.0]], ...[[0.2, 0, 3.0], [2.75, 0, 3.0], [1.47, 0, 4.15]], ...[[0.2, 0.62, 2.85], [2.75, 0.62, 2.85], [0.2, 0, 2.85], [2.75, 0, 2.85]]].map(([s, t, y]) => C377.at3(s!, t!, y!)) }, ...numerals(C377, 1.22, 3.12, 0.22, '379', '#a8794a', 0.66),
    ...sign.box, ...patch(sign.left, [[0.08, 1.5, 3.2, 6.3]], '#c5c6c3', 0.02), ...patch(sign.right, [[0.08, 1.5, 3.2, 6.3]], '#a99a92', 0.02), ...painted(sign.right, [[[0.2, 3.9], [0.79, 3.35], [1.38, 3.9], [1.38, 5.6], [0.79, 6.2], [0.2, 5.6]]], '#22413a', 0.035),
    ...letters(sign.right, 0.79, 5.35, 0.26, 'TWELVE BAR', '#c9d0c4', 0.05, 1.05), ...letters(sign.right, 0.79, 4.95, 0.28, 'TAVERN', '#c9d0c4', 0.05, 1.05), ...letters(sign.right, 0.79, 4.4, 0.2, 'DINING', '#c7a93a', 0.05, 0.9), ...letters(sign.right, 0.79, 4.1, 0.2, 'ROOM', '#c7a93a', 0.05, 0.9),
    ...patch(N377, [[2.2, 9.1, 0.65, 6.2]], '#33508f', 0.085), ...painted(N377, [disc(4.2, 3.6, 1.5, 9), disc(7.9, 4.3, 1.2, 9), disc(6.0, 2.0, 1.4, 9)], '#4470a8', 0.09),
    ...player(N377, 7.9, 5.05, 0.95, '#141c33', '#5b86b8', '#4f82b8', false, 'trumpet', 1), ...player(N377, 3.6, 4.6, 0.92, '#1d2a4a', '#7ea2c4', '#4c7cb0', true, 'trombone', -1), ...player(N377, 6.7, 3.45, 1.15, '#1a2440', '#8a86a8', '#4a78b0', false, 'guitar', 1), ...player(N377, 4.6, 2.6, 1.0, '#4a3a5e', '#8c7698', '#5a86b6', true, 'none', -1),
    panes(N377, [[1.5, 0.8, 4.75, 6.45]], '#b7b5ae', PANE, [1], 0.09), N377.slab(1.0, 2.0, 0, 0.14, 4.6, 0.14, UMBER),
    ...clad(W377, [0, 9.37, 0, 6.9], [], '#5d9384', '#558778', 'stucco', 0.05), W377.slab(-0.1, 9.37, -0.1, 0.28, 6.72, 0.24, '#3b302b'), W377.slab(1.9, 4.75, 0, 0.3, 0, 2.95, '#2f5a4d'), W377.slab(1.75, 4.9, 0, 0.55, 2.95, 0.14, '#35302b'), W377.slab(2.7, 3.6, 0, 0.35, 0.15, 2.1, '#4d3530'),
    W377.slab(0.45, 1.4, 0, 0.1, 0.2, 2.3, '#3a2f2a'), W377.slab(5.7, 6.75, 0, 0.1, 0.2, 2.25, '#4a3730'), W377.slab(5.4, 7.05, 0, 0.7, 2.7, 0.07, '#a4a8a6'), panes(W377, [[8.75, 0.9, 3.4, 4.9]], '#2c3634', PANE), bareBricks(W377, [[5.7, 4.6, 0.7, 0.5], [3.6, 5.3, 0.5, 0.3]], '#a59478'),
    ...clad(E377, [0, 11.33, 0, 6.9], [], '#6b4236', '#7d6358'), ...clad(WS377, [0, 9.08, 0, 6.9], [], '#6b4236', '#7d6358'), panes(E377, [[2.0, 1.1, 3.9, 5.5], [5.6, 1.1, 3.9, 5.5], [9.2, 1.1, 3.9, 5.5]], '#b7b5ae', PANE), E377.slab(1.2, 6.8, 0, 0.14, 2.4, 0.8, '#b9b8b2'), E377.slab(7.6, 8.5, 0, 0.1, 0.1, 2.1, '#4a3730'), E377.slab(-0.1, 11.4, -0.1, 0.22, 6.72, 0.24, '#3b302b'),
  ];
};
function coat2(f: Face, box: Box, colour: string): RoofPart[] { return clad(f, box, [], colour, colour, 'painted-brick', 0.06); }

const F371 = face([-10.363, -5.287], [-6.163, 9.313], [0, 0]), N375 = face([6.737, -10.287], [-10.363, -5.287], [0, 0]), E371 = face([10.937, 4.413], [8.537, -4.087], [0, 0]), Y375 = face([7.837, -6.487], [6.737, -10.287], [0, 0]);
const CHALK = '#b3b0a8', COAL = '#46484d', ROSE = '#a5594d';
const UP371: readonly (readonly [Light, string])[] = [[[1.55, 0.75, 4.45, 6.1], CHALK], [[3.6, 0.75, 4.45, 6.1], CHALK], [[6.4, 0.75, 4.5, 6.15], COAL], [[8.6, 0.75, 4.5, 6.15], COAL], [[11.65, 0.78, 4.5, 6.15], ROSE], [[13.7, 0.78, 4.5, 6.15], ROSE]];
const three = (): RoofPart[] => {
  const f = F371, holes = UP371.map(([w]) => hole(w)), blade = hung(f, 12.75, [0.12, 1.05], [4.6, 5.9], 0.22, '#8f2f30');
  return [
    ...([[0, 5.05, CHALK], [5.05, 10.05, COAL], [10.05, 15.19, ROSE]] as const).flatMap(([a, b, c]) => [...clad(f, [a, b, 3.5, 7.7], holes, c, c, 'painted-brick'), f.slab(a + 0.25, b - 0.2, 0, 0.13, 7.38, 0.14, c), ...teeth(f, a + 0.4, b - 0.35, 7.2, 0.18, 0.2, 0.12, 0.42, c)]),
    ...UP371.flatMap(([w, c]) => [...arch(f, w[0], w[3] - w[1] / 2, w[1] / 2, 0.22, c === CHALK ? '#c2bfb7' : c === COAL ? '#3b3d42' : '#8f4a40', 0.13), f.slab(w[0] - 0.55, w[0] + 0.55, 0, 0.18, w[2] - 0.17, 0.15, c === CHALK ? '#a5a39c' : c === COAL ? '#3c3e43' : '#97503f')]),
    f.slab(0, 5.05, -0.35, 0.1, 7.68, 0.32, '#565b61'), f.slab(5.05, 10.05, -0.35, 0.12, 7.68, 0.36, '#54565b'), f.slab(10.05, 15.19, -0.35, 0.1, 7.6, 0.12, '#5d4a45'),
    ...([[0.12, CHALK], [5.0, CHALK], [10.05, '#8d4c42'], [15.05, '#8d4c42']] as const).flatMap(([s, c]) => [f.slab(s - 0.12, s + 0.12, 0, 0.2, 6.75, 0.95, c), f.slab(s - 0.13, s + 0.13, 0, 0.22, 3.6, 0.45, c)]),
    f.slab(0.2, 4.95, 0, 0.26, 3.92, 0.17, '#85847e'), f.slab(0.3, 1.62, 0, 0.09, 0.05, 2.9, '#1b1c1e'), ...shopDoor(f, 2.05, 0.75, BLACK), ...letters(f, 4.02, 3.08, 0.13, 'BAO   BANH MI   COFFEE', '#b45a3c', 0.13, 1.4),
    ...patch(f, [[2.95, 4.68, 0.86, 1.3]], '#4f7d46', 0.05), ...patch(f, [[2.95, 3.3, 1.3, 2.8], [4.35, 4.68, 1.3, 2.7]], '#7a6fa6', 0.05), ...painted(f, [disc(3.45, 1.85, 0.2, 7), disc(4.35, 1.95, 0.19, 7), disc(4.25, 1.15, 0.24, 7), disc(3.2, 2.55, 0.18, 7)], '#b5663f', 0.065), ...painted(f, [disc(3.42, 1.8, 0.13, 6), disc(4.25, 1.1, 0.16, 6)], '#36578f', 0.075), ...line(f, [...disc(3.8, 2.45, 0.2, 7), [4.0, 2.45]], 0.035, '#d76a52', 0.07),
    ...shopDoor(f, 7.7, 0.85, '#b9b8b4'), f.slab(5.2, 7.2, 0, 0.09, 2.45, 0.07, '#b9b8b4'), f.slab(9.25, 9.95, 0, 0.1, 0, 3.35, '#8d8d8a'), { type: 'scoreLines', dir: 'ribs', pitch: 0.14, width: 0.05, out: 0.02, colour: '#4a4b4d', faces: [[f.at3(9.28, 0.1, 0.05), f.at3(9.92, 0.1, 0.05), f.at3(9.92, 0.1, 3.3), f.at3(9.28, 0.1, 3.3)]] },
    ...patch(f, [[5.35, 5.95, 1.25, 2.35], [6.1, 6.95, 1.25, 2.35]], '#a5503c', 0.06), ...painted(f, [disc(5.65, 1.7, 0.2, 7), disc(6.5, 1.7, 0.22, 7), disc(7.7, 1.55, 0.2, 7)], '#c9b48e', 0.075),
    { type: 'crystal', colour: '#3a3a3e', corners: [[10.2, 0, 3.5], [15.05, 0, 3.5], [10.2, 0.34, 3.55], [15.05, 0.34, 3.55], [10.2, 0, 4.12], [15.05, 0, 4.12]].map(([s, t, y]) => f.at3(s!, t!, y!)) },
    ...clad(f, [10.1, 15.15, 2.5, 3.5], [], '#c0c0bf', '#9fa0a0', 'siding'), ...clad(f, [10.1, 10.42, 0, 2.5], [], '#c0c0bf', '#9fa0a0', 'siding'), ...clad(f, [14.0, 15.15, 0, 2.5], [], '#c0c0bf', '#9fa0a0', 'siding'), f.slab(10.38, 14.05, 0, 0.12, 2.42, 0.1, '#7e7f80'),
    ...letters(f, 12.35, 2.8, 0.42, 'KOKO LOCO', '#c8703f', 0.1, 2.9, 0.24), ...painted(f, [disc(14.25, 3.0, 0.22, 9)], '#4c4d50', 0.1), ...shopDoor(f, 13.4, 0.85, '#33302e'), ...patch(f, [[10.75, 11.3, 1.35, 2.2], [11.6, 12.1, 1.35, 2.2], [12.4, 12.95, 1.35, 2.2]], '#b98a94', 0.06),
    ...blade.box, ...patch(blade.left, [[0.06, 0.87, 4.68, 5.82]], '#b5383a', 0.02), ...patch(blade.right, [[0.06, 0.87, 4.68, 5.82]], '#b5383a', 0.02), ...[blade.left, blade.right].flatMap((g) => letters(g, 0.46, 5.0, 0.36, 'KOKO', '#dcd6cd', 0.04, 0.7)),
    ...clad(N375, [3.6, 17.75, 4.5, 7.5], [], NIGHT, NIGHT, 'painted-brick', 0.05), ...stave(N375, 9.2, 5.6, 3.2, 0.14, 0.35, '#4fa9a0', [0.1, 0.35, 0.6, 0.85]), ...stave(N375, 13.4, 5.4, 3.4, 0.15, -0.4, '#a9a652', [0.15, 0.4, 0.62, 0.88]), ...stave(N375, 5.0, 5.7, 3.2, 0.14, 0.3, '#6d78cc', [0.2, 0.5, 0.8]),
    panes(E371, [[1.7, 0.9, 4.6, 6.1], [4.4, 0.9, 4.6, 6.1], [7.1, 0.9, 4.6, 6.1]], '#a9a7a0', PANE), panes(Y375, [[1.0, 0.8, 4.5, 6.0], [2.9, 0.8, 4.5, 6.0]], '#a9a7a0', PANE),
  ];
};

const F357 = bent(face([-17.244, -11.395], [-7.444, 22.805], [0, 0]), [[0, 0], [4.97, 0.072], [15.07, 0.053], [28.8, 0.036], [35.58, 0]]), N369 = bent(face([23.756, -23.195], [-17.244, -11.395], [0, 0]), [[0, 0], [23.8, 0.087], [42.66, 0]]), S357 = face([-7.444, 22.805], [24.256, 13.705], [0, 0]), E357 = face([24.256, 13.705], [22.456, 7.205], [0, 0]), E359 = face([8.856, 11.105], [5.056, -2.095], [0, 0]), E369 = face([25.156, -18.395], [23.756, -23.195], [0, 0]);
const LIMEWASH = '#aca49b', EMBER = '#94513b', CLARET = '#74422f', IRONPALE = '#a3a39c', IRONBROWN = '#665850', WALNUT = '#61402f', BAND = '#a39a88', CHAR = '#2f363b';
const HIGH: readonly Light[] = [[1.65, 0.85, 8.2, 9.95], [3.4, 0.85, 8.2, 9.95], [6.7, 0.88, 8.35, 9.97], [8.7, 0.88, 8.35, 9.97], [11.75, 0.88, 8.35, 9.97], [13.5, 0.88, 8.35, 9.97], [16.55, 0.85, 8.4, 10.05], [18.15, 0.85, 8.4, 10.05], [20.8, 0.85, 8.4, 10.05], [22.55, 0.85, 8.4, 10.05], [25.6, 0.85, 8.42, 9.95], [27.4, 0.85, 8.42, 9.95]];
const LOW: readonly Light[] = [[2.55, 2.5, 4.68, 6.8], [7.75, 2.9, 4.68, 6.85], [12.65, 2.7, 4.68, 6.85], [16.65, 0.98, 4.7, 6.85], [18.1, 0.98, 4.7, 6.85], [20.95, 1.0, 4.7, 6.85], [22.4, 1.0, 4.7, 6.85], [25.6, 0.95, 4.85, 6.85], [27.4, 0.95, 4.85, 6.85]];
const SIXTIES: readonly Light[] = [[30.65, 2.6, 4.85, 6.6], [33.68, 2.55, 4.85, 6.6], [30.65, 2.6, 7.95, 9.65], [33.68, 2.55, 7.95, 9.65]];
const dressed = (a: number, b: number, high: readonly Light[], brickwork: string, stone: string, mid: number): RoofPart[] => {
  const f = F357;
  return [
    ...high.flatMap(([s, w, , y1]) => [...arch(f, s, y1 - w / 2, w / 2 + 0.02, 0.2, brickwork, 0.1), ...arch(f, s, y1 - w / 2, w / 2 + 0.36, 0.13, brickwork, 0.15, 7)]),
    f.slab(a + 0.25, b - 0.25, 0, 0.15, 8.06, 0.2, stone), f.slab(a + 0.2, b - 0.2, 0, 0.14, 10.95, 0.12, brickwork), ...archRing(f, mid, 5.3, 2.72, 1.55, 0.24, brickwork, 7, 0.13), f.solid([[mid - 0.13, 7.45], [mid + 0.13, 7.45], [mid + 0.18, 8.06], [mid - 0.18, 8.06]], 0, 0.2, stone),
  ];
};
const pier = (s: number, colour: string, stone: string, y1 = 11.5, w = 0.34): RoofPart[] => [F357.slab(s - w / 2, s + w / 2, 0, 0.14, 4.6, y1 - 4.6, colour), F357.slab(s - w / 2 - 0.05, s + w / 2 + 0.05, 0, 0.24, 4.35, 0.4, stone)];
const six = (): RoofPart[] => {
  const f = F357, holes = [...HIGH, ...LOW, ...SIXTIES].map(hole), big = hung(f, 25.55, [0.25, 1.95], [5.25, 9.85], 0.4, '#353a3c'), under = hung(f, 25.55, [0.25, 1.95], [4.3, 5.2], 0.4, '#353a3c'), slip = hung(f, 4.95, [0.15, 1.35], [3.0, 4.45], 0.3, '#4b4b4d');
  const corrugated = (a: number, b: number): RoofPart[] => ([[7.6, 11.35, IRONPALE, '#74746f'], [4.15, 7.6, IRONBROWN, '#453b36']] as const).flatMap(([y0, y1, c, d]) => {
    const cuts = holes.filter((h) => h[0] < b && h[1] > a && h[2] < y1 && h[3] > y0), xs = [a, ...cuts.flatMap((h) => [h[0], h[1]]), b].sort((p, q) => p - q);
    const ribs = (p: number, q: number, u: number, v: number): RoofPart[] => (q - p < 0.08 || v - u < 0.08 ? [] : [{ type: 'scoreLines', dir: 'ribs', pitch: 0.15, width: 0.06, out: 0.02, colour: d, faces: [[f.at3(p, 0.09, u), f.at3(q, 0.09, u), f.at3(q, 0.09, v), f.at3(p, 0.09, v)]] }]);
    return [...clad(f, [a, b, y0, y1], holes, c, c, 'panel', 0.09), ...Array.from({ length: xs.length / 2 }, (_, i) => ribs(xs[2 * i]!, xs[2 * i + 1]!, y0, y1)).flat(), ...cuts.flatMap((h) => [...ribs(h[0], h[1], y0, h[2]), ...ribs(h[0], h[1], h[3], y1)])];
  });
  return [
    ...clad(f, [0, 5.0, 4.35, 11.5], holes, LIMEWASH, '#8d857d', 'painted-brick'), ...clad(f, [5.0, 15.1, 3.97, 11.6], holes, EMBER, '#8a6a58'), ...clad(f, [28.9, 35.58, 0, 12.5], [...holes, [29.35, 34.3, 0, 3.35]], WALNUT, '#4c342a'),
    ...dressed(0, 5.0, HIGH.slice(0, 2), '#a39b92', '#97907f', 2.55), ...dressed(5.0, 10.2, HIGH.slice(2, 4), '#a86249', BAND, 7.75), ...dressed(10.2, 15.1, HIGH.slice(4, 6), '#a86249', BAND, 12.65), ...dressed(15.1, 19.6, HIGH.slice(6, 8), '#7f4a36', '#bbb8b0', 17.4), ...dressed(19.6, 24.15, HIGH.slice(8, 10), '#7f4a36', '#bbb8b0', 21.7),
    ...pier(0.17, '#a69e95', '#8f887b'), ...pier(5.0, EMBER, BAND), ...pier(10.2, EMBER, '#8a5a48'), ...pier(15.02, EMBER, BAND), ...pier(19.6, '#7b4734', '#8f877a'), ...pier(24.05, '#7b4734', '#8f877a'),
    ...([[6.2, 9.3], [11.2, 14.1], [15.85, 18.95], [20.1, 23.2]] as const).map(([a, b]) => f.slab(a, b, 0, 0.16, 6.95, 0.3, '#cbcac5')), f.slab(1.15, 3.95, 0, 0.13, 6.88, 0.22, '#a19a90'), f.slab(5.2, 14.9, 0, 0.18, 4.4, 0.22, BAND), f.slab(0.3, 4.85, 0, 0.18, 4.38, 0.2, '#9a9283'),
    ...clad(f, [2.48, 2.62, 4.7, 6.8], [], '#4b3c36', '#4b3c36', 'panel', 0.1),
    f.slab(0, 5.0, -0.35, 0.1, 11.45, 0.14, '#4e4a48'), f.slab(5.0, 15.1, 0, 0.12, 11.08, 0.5, '#55433b'), f.slab(5.0, 15.1, -0.35, 0.16, 11.56, 0.12, '#46403e'), ...tag(f, 6.0, 11.12, 3, 0.4, '#a9a7a2', '', 2, 0.13), ...tag(f, 7.9, 11.12, 4, 0.4, '#a9a7a2', '', 7, 0.13), ...tag(f, 12.2, 11.12, 3, 0.4, '#9a9893', '', 4, 0.13),
    ...([[15.15, 19.55], [19.65, 24.05], [24.25, 28.85]] as const).flatMap(([a, b]) => [f.slab(a, b, -0.35, 0.42, 12.15, 0.25, '#6d4a38'), f.slab(a, b, 0, 0.26, 11.85, 0.3, '#80685a'), f.slab(a, b, 0, 0.14, 11.35, 0.5, '#5a3a2e'), ...teeth(f, a + 0.15, b - 0.15, 11.7, 0.16, 0.12, 0.24, 0.32, '#8a7365')]), f.slab(28.85, 35.62, -0.5, 0.1, 12.45, 0.12, '#443c3a'),
    ...patch(f, [[20.55, 21.35, 4.85, 6.3], [22.0, 22.8, 5.75, 6.3]], '#b48c5c', 0.07), ...climb(f, 15.35, 5.0, 4, 0.42, '#c9c8c6', 0), ...climb(f, 18.85, 5.0, 4, 0.42, '#c9c8c6', 3), ...climb(f, 15.35, 9.0, 3, 0.4, '#c9c8c6', 7), ...climb(f, 24.4, 5.0, 4, 0.34, '#c0bfbd', 2, 0.13),
    { type: 'crystal', colour: '#2a2a2d', corners: [[0.15, 0, 3.66], [4.75, 0, 3.66], [0.15, 0.36, 3.7], [4.75, 0.36, 3.7], [0.15, 0, 4.3], [4.75, 0, 4.3]].map(([s, t, y]) => f.at3(s!, t!, y!)) },
    ...clad(f, [0.1, 0.55, 0, 2.9], [], '#b3ada0', '#8d8779', 'siding'), f.slab(2.55, 4.7, 0, 0.1, 0.05, 0.72, '#b3ada0'), ...shopDoor(f, 1.65, 0.85, '#a7a297'), ...patch(f, [[2.7, 4.6, 0.95, 2.05]], '#a83a35', 0.06), ...patch(f, [[2.7, 4.6, 2.1, 2.7]], '#7fa39b', 0.06), ...painted(f, range(8).map((i) => disc(2.95 + (i % 4) * 0.47, 1.25 + Math.floor(i / 4) * 0.48, 0.15, 6)), '#cbb48a', 0.075),
    ...slip.box, ...[slip.left, slip.right].flatMap((g) => [...patch(g, [[0.06, 1.14, 3.08, 4.37]], '#b0afac', 0.02), ...letters(g, 0.6, 3.75, 0.24, 'STEAM', '#a5332c', 0.04, 0.9), ...letters(g, 0.6, 3.35, 0.2, 'ROLLERS', '#3a3a3a', 0.04, 0.9)]),
    ...shopDoor(f, 9.2, 0.92, '#b1b4b6'), ...shopDoor(f, 10.85, 0.92, '#b1b4b6'), ...([[5.6, 8.62], [11.42, 14.5]] as const).flatMap(([a, b]) => [1.18, 1.72, 2.26].map((y) => f.slab(a, b, 0, 0.08, y, 0.05, '#b1b4b6'))), f.slab(9.78, 10.3, 0, 0.12, 0, 2.6, '#a5a8aa'),
    ...numerals(f, 11.6, 3.15, 0.3, '365', '#cfcfcb', 0.13), ...letters(f, 13.45, 3.15, 0.3, 'SPADINA AVE', '#cfcfcb', 0.13, 1.95, 0.12), f.slab(5.3, 14.85, 0, 0.3, 3.95, 0.12, CHAR),
    ...([[15.25, 19.45, '#3c3a3b'], [19.75, 24.0, '#2c2c2f']] as const).map(([a, b, c]): RoofPart => ({ type: 'crystal', colour: c, corners: [[a, 0, 4.15], [b, 0, 4.15], [a, 0.5, 4.22], [b, 0.5, 4.22], [a, 0, 4.62], [b, 0, 4.62]].map(([s, t, y]) => f.at3(s!, t!, y!)) })),
    ...shopDoor(f, 18.7, 0.8, '#aeb0b0'), f.slab(16.3, 16.72, 0, 0.1, 0.05, 2.2, '#2a2b2d'), f.slab(16.3, 16.72, 0, 0.1, 2.2, 1.5, '#bdbdbb'), f.slab(18.0, 18.25, 0, 0.1, 0, 3.0, '#bdbdbb'), ...patch(f, [[17.0, 17.3, 1.1, 1.95], [17.45, 17.7, 1.1, 1.95]], '#7c8f94', 0.05), f.slab(15.42, 16.28, 0, 0.09, 2.35, 1.1, '#b27c42'),
    f.slab(19.72, 24.1, 0, 0.13, 2.98, 0.52, '#c9c8c4'), ...letters(f, 21.9, 3.12, 0.27, 'BRAISED BEEF NOODLES', '#26282b', 0.16, 4.0), ...shopDoor(f, 23.05, 0.85, '#b4b6b8'), ...patch(f, [[20.0, 20.7, 1.85, 2.75], [20.8, 21.5, 1.85, 2.75], [21.6, 22.3, 1.85, 2.75]], '#a83c36', 0.06), ...painted(f, [disc(21.1, 1.15, 0.27, 7), disc(21.95, 1.15, 0.2, 7)], '#a5613a', 0.06),
    ...corrugated(24.3, 28.45), f.slab(26.2, 26.75, 0, 0.12, 7.6, 3.75, '#6f5f55'), f.slab(28.4, 28.9, 0, 0.14, 4.15, 7.2, '#6f5f55'), ...arch(f, 25.6, 9.52, 0.47, 0.14, '#413a35', 0.16), ...arch(f, 27.4, 9.52, 0.47, 0.14, '#413a35', 0.16),
    ...shopDoor(f, 25.15, 0.9, '#a9acad', 2.45), f.slab(24.42, 24.5, 0, 0.13, 0.1, 2.7, '#dcdcd4'), f.slab(28.4, 28.48, 0, 0.13, 0.1, 2.7, '#dcdcd4'), ...patch(f, [[27.9, 28.3, 1.2, 1.7]], '#9a5a3c', 0.06),
    ...big.box, ...[big.left, big.right].flatMap((g) => [...patch(g, [[0.08, 1.62, 5.35, 9.75]], '#93303a', 0.02), ...letters(g, 1.15, 6.6, 0.34, 'PEPPER', '#c08a34', 0.04, 0.85), ...letters(g, 1.15, 6.05, 0.34, 'GARDEN', '#c08a34', 0.04, 0.85), ...line(g, [[0.35, 5.8], [0.5, 6.6], [0.32, 7.2], [0.52, 7.9], [0.34, 8.5], [0.45, 9.3]], 0.09, '#b98a3a', 0.04), ...line(g, [[0.7, 5.6], [1.5, 5.6], [1.5, 9.5], [0.7, 9.5], [0.7, 5.6]], 0.03, '#c9b4a4', 0.04)]),
    ...under.box, ...[under.left, under.right].flatMap((g) => [...patch(g, [[0.06, 0.95, 4.38, 5.12]], '#cfccc6', 0.02), ...patch(g, [[0.95, 1.64, 4.38, 5.12]], '#a92f35', 0.02), ...line(g, [[0.25, 4.5], [0.25, 5.0]], 0.09, '#a92f35', 0.04), ...line(g, [[0.5, 4.5], [0.5, 5.0]], 0.09, '#a92f35', 0.04), ...line(g, [[0.74, 4.5], [0.74, 5.0]], 0.09, '#a92f35', 0.04), ...painted(g, [disc(1.3, 4.75, 0.26, 8)], '#cfccc6', 0.04)]),
    ...(({ box, left, right }) => [...box, ...[left, right].flatMap((g) => painted(g, [disc(0.33, 3.98, 0.24, 9)], '#b5343a', 0.02))])(hung(f, 24.2, [0.1, 0.75], [3.65, 4.3], 0.12, '#cbc8c2')),
    f.slab(29.4, 34.25, 0, 0.05, 0, 3.32, '#2a2422'), ...range(5).map((i) => f.slab(29.4, 31.45, 0, 0.26 - i * 0.045, i * 0.185, 0.18, '#6a5046')), f.slab(31.45, 34.25, 0, 0.1, 0.15, 0.85, '#232326'),
    panes(f, [[29.98, 0.75, 0.98, 2.6]], '#b9bcbd', '#9a9438', [1], 0.07), panes(f, [[30.88, 0.75, 0.98, 2.6]], '#b9bcbd', '#7e3632', [1], 0.07), ...patch(f, [[29.65, 30.3, 2.7, 3.25]], '#a9a43c', 0.08), ...patch(f, [[31.4, 32.25, 1.1, 2.6]], '#dedbd4', 0.1), ...patch(f, [[32.4, 33.2, 1.15, 3.2]], '#a4542f', 0.08), ...patch(f, [[33.35, 34.15, 1.05, 3.2]], '#8a2f28', 0.08), ...line(f, [[31.55, 2.4], [32.1, 2.4]], 0.09, '#b0403a', 0.12), ...line(f, [[31.55, 2.15], [32.0, 2.15]], 0.07, '#b0403a', 0.12), ...painted(f, [disc(31.8, 1.55, 0.27, 8)], '#b98d5e', 0.12),
    f.slab(33.45, 34.15, 0, 0.12, 1.65, 0.95, '#b7b5b0'), ...letters(f, 32.5, 3.42, 0.66, 'WINGNUTS', '#d5d1c8', 0.12, 2.75, 0.31), ...letters(f, 32.5, 3.42, 0.66, 'WINGNUTS', '#b03a26', 0.135, 2.75, 0.2), ...painted(f, [[[32.33, 4.2], [32.67, 4.2], [32.5, 4.55]], [[32.33, 4.43], [32.5, 4.1], [32.67, 4.43]]], '#c07a34', 0.13),
    f.slab(31.25, 33.75, 0, 0.17, 2.98, 0.3, '#bda53c'), ...letters(f, 32.5, 3.04, 0.18, 'CHICKEN N DONUTS', '#262422', 0.19, 2.3),
    ...([[11.5, 14.5, 0.5, 6.5, 14.5, '#8d8982'], [11.5, 15.05, 13.5, 18.9, 16, '#9a968d']] as const).flatMap(([a, b, d0, d1, top, c]) => {
      const mid = f.at((a + b) / 2, -(d0 + d1) / 2), front = face(f.at(a, -d0), f.at(b, -d0), mid), north = face(f.at(a, -d1), f.at(a, -d0), mid), south = face(f.at(b, -d0), f.at(b, -d1), mid);
      return [front, north, south].flatMap((g) => clad(g, [0, g.length, 11.55, top], [], c, '#7c7972', c === '#8d8982' ? 'painted-brick' : 'stucco', 0.08)).concat(tag(north, 0.6, top - 2.2, 3, 1.6, '#2a2c2f', '', 2, 0.12, 0.2), front.slab(-0.08, b - a + 0.08, -(d1 - d0) - 0.08, 0.1, top, 0.12, '#5f5c58'));
    }),
    ...clad(S357, [0, 32.98, 6.9, 10.4], [], WALNUT, '#4c342a'), ...clad(S357, [0, 0.55, 10.35, 12.4], [], WALNUT, '#4c342a'), ...patch(S357, [[0.7, 11.5, 7.1, 9.7]], '#8fa3b0', 0.09), ...tag(S357, 0.9, 7.2, 5, 2.0, '#b9c2c6', '#2e3338', 1, 0.11), ...tag(S357, 6.6, 7.4, 4, 1.5, '#a98a4a', '#333a4a', 6, 0.12),
    ...clad(N369, [0, 42.66, 7.1, 10.7], [], '#74463a', '#5d3a30'), ...clad(N369, [23.8, 42.66, 10.7, 11.45], [], '#74463a', '#5d3a30'), ...tag(N369, 33.4, 7.7, 6, 1.7, '#a9a79f', '#2c2c2e', 5, 0.11),
    panes(E357, [[1.8, 1.1, 4.5, 6.2], [4.8, 1.1, 4.5, 6.2], [1.8, 1.1, 7.7, 9.3], [4.8, 1.1, 7.7, 9.3]], '#a9a7a0', PANE), panes(E359, [2.2, 4.6, 7.0, 9.4, 11.8].flatMap((s): Light[] => [[s, 0.9, 5.4, 7.0], [s, 0.9, 8.6, 10.1]]), '#a9a7a0', PANE), panes(E369, [[2.5, 0.8, 4.4, 5.9], [2.5, 0.8, 7.5, 9.0]], '#a9a7a0', PANE),
  ];
};

const LN = face([9.42, -8.238], [-13.38, -1.738], [0, 0]), LE = face([12.22, 1.462], [9.42, -8.238], [0, 0]), LS = face([-10.58, 7.962], [12.22, 1.462], [0, 0]), LW = face([-13.38, -1.738], [-10.58, 7.962], [0, 0]);
const loft = (): RoofPart[] => {
  const C = '#a19c93', STEP = 3.2, side = (f: Face, bays: number, from: number): RoofPart[] => {
    const w = f.length / bays, floors = range(6).map((i) => 0.3 + i * STEP).filter((y) => y >= from - 0.1);
    return [
      ...floors.map((y) => f.slab(0, f.length, 0, 0.12, y + STEP - 0.35, 0.4, C)), ...range(bays + 1).map((i) => { const s = Math.min(f.length - 0.2, Math.max(0.2, i * w)); return f.slab(s - 0.22, s + 0.22, 0, 0.14, from, 19.5 - from, C); }),
      panes(f, floors.flatMap((y) => range(bays).flatMap((i): Light[] => [[(i + 0.5) * w - 0.62, 1.05, y + 0.9, y + 2.55], [(i + 0.5) * w + 0.62, 1.05, y + 0.9, y + 2.55]])), '#bdbcb7', PANE),
    ];
  };
  const iron = '#27282a';
  return [
    ...side(LE, 2, 0.3), ...side(LN, 4, 9.9), ...side(LS, 4, 3.5), ...tag(LW, 0.8, 12.2, 3, 3.0, '#232427', '', 2, 0.1, 0.15), ...tag(LN, 14.0, 11.1, 5, 1.9, '#b7b5ae', '#2a2a2d', 6, 0.17), ...tag(LN, 13.0, 14.6, 4, 1.4, '#c3c1ba', '#3a3a44', 1, 0.17),
    ...range(3).flatMap((k): RoofPart[] => { const y = 10.0 + k * STEP; return [LN.slab(0.5, 4.9, 0.05, 1.0, y, 0.08, iron), LN.slab(0.5, 4.9, 0.94, 1.0, y + 0.9, 0.05, iron), ...[0.5, 2.7, 4.85].map((s) => LN.slab(s, s + 0.05, 0.94, 1.0, y, 0.95, iron)), ...(k < 2 ? [LN.solid(k % 2 ? [[1.0, y + 0.1], [1.2, y + 0.1], [4.4, y + STEP], [4.2, y + STEP]] : [[4.4, y + 0.1], [4.2, y + 0.1], [1.0, y + STEP], [1.2, y + STEP]], 0.35, 0.85, iron)] : [])]; }),
  ];
};

const F355 = face([-25.697, 7.526], [-23.797, 14.226], [0, 0]), E355 = face([10.103, 4.526], [8.103, -2.274], [0, 0]), G355 = face([14.403, -11.074], [10.903, -23.274], [0, 0]), H355 = face([16.23, 8.56], [14.68, 3.17], [0, 0]), J355 = face([17.42, 14.87], [15.65, 8.72], [0, 0]);
const folding = (): RoofPart[] => {
  const f = F355, MINT = '#6c927f', PLANKS = ['#87705b', '#6e5b4b', '#94806a', '#7a6656', '#a18f7b', '#665548', '#8c7864'], box = hung(f, 0.2, [0.1, 1.0], [4.75, 5.65], 0.22, '#c5c6c6'), moon = hung(f, 0.12, [0.1, 0.8], [2.75, 3.65], 0.12, '#25366f');
  return [
    ...clad(f, [0, 6.96, 0, 5.8], [[0.55, 6.45, 3.95, 5.65], [0.45, 6.6, 0, 2.5]], '#c6c5c1', '#aeada9', 'painted-brick', 0.05), f.slab(0, 6.96, -0.1, 0.16, 5.8, 1.32, '#c9c9c7'), panes(f, [[3.5, 5.85, 3.98, 5.62]], '#cfcfcc', '#56616a', [1, 1, 1, 1, 1, 1, 1, 1]), ...[0.7, 2.1, 3.5, 4.9, 6.3].flatMap((s) => gooseneck(f, s, 7.2, 0.45, '#b9b9b6')),
    ...letters(f, 5.45, 6.05, 0.29, 'SEOULFUL', '#2c3538', 0.18, 2.3, 0.24), ...letters(f, 5.6, 6.47, 0.15, 'COFFEE AND DESSERT', '#4a5254', 0.18, 1.9),
    ...range(20).map((i) => { const w = 6.8 / 20; return f.slab(0.08 + i * w, 0.08 + (i + 1) * w - 0.01, 0, 0.1 + (i % 3) * 0.008, 2.5, 1.4, PLANKS[(i * 5 + (i >> 1)) % PLANKS.length]!); }), f.slab(0.05, 6.9, 0, 0.18, 3.86, 0.09, '#5e4c40'),
    ...letters(f, 1.75, 3.05, 0.48, 'GRILL', '#a9372f', 0.13, 1.5, 0.22), ...letters(f, 4.2, 2.83, 0.2, 'GRILL SEEKERS', '#a9372f', 0.13, 1.6, 0.2), ...letters(f, 5.8, 2.83, 0.2, 'KOREAN BBQ', '#d3d2cd', 0.13, 1.35, 0.2),
    { type: 'crystal', colour: '#33302f', corners: [[0.1, 0, 2.42], [5.6, 0, 2.42], [0.1, 0.5, 2.42], [5.6, 0.5, 2.42], [0.1, 0, 2.62], [5.6, 0, 2.62]].map(([s, t, y]) => f.at3(s!, t!, y!)) },
    ...[1.4, 1.9].map((y) => f.slab(0.6, 4.15, 0, 0.08, y, 0.07, MINT)), ...shopDoor(f, 4.72, 0.8, MINT), { type: 'scoreLines', dir: 'ribs', pitch: 0.15, width: 0.025, out: 0.02, colour: '#557766', faces: [[f.at3(0.6, 0.1, 0.05), f.at3(4.15, 0.1, 0.05), f.at3(4.15, 0.1, 0.85), f.at3(0.6, 0.1, 0.85)]] },
    ...box.box, ...[box.left, box.right].flatMap((g) => letters(g, 0.45, 5.1, 0.2, 'SEOULFUL', '#33383a', 0.03, 0.75)), ...moon.box, ...[moon.left, moon.right].flatMap((g) => painted(g, [disc(0.35, 3.2, 0.24, 9)], '#c9cdd6', 0.02)),
    panes(H355, [[1.5, 1.0, 5.0, 6.4], [4.1, 1.0, 5.0, 6.4]], '#8f8d87', PANE, [1], 0.08), H355.slab(1.0, 4.4, 0, 0.12, 0.05, 2.8, '#5f6466'), panes(J355, [[1.6, 1.0, 4.5, 5.9], [4.7, 1.0, 4.5, 5.9]], '#8f8d87', PANE, [1], 0.08), J355.slab(0.8, 3.6, 0, 0.12, 0.05, 2.6, '#75787a'), J355.slab(4.5, 5.5, 0, 0.12, 0.05, 2.1, '#4a4e50'),
    f.slab(2.4, 5.4, -4.2, -2.6, 6.95, 0.75, '#6e7072'), panes(E355, [[2.0, 0.9, 4.4, 5.8], [5.0, 0.9, 4.4, 5.8]], '#a9a7a0', PANE), panes(G355, [[2.0, 1.0, 4.2, 5.6], [5.0, 1.0, 4.2, 5.6], [8.0, 1.0, 4.2, 5.6], [11.0, 1.0, 4.2, 5.6]], '#a9a7a0', PANE), G355.slab(1.2, 3.8, 0, 0.1, 0.05, 2.7, '#6d7072'), G355.slab(6.0, 8.6, 0, 0.1, 0.05, 2.7, '#8a3a34'),
  ];
};

const F349 = face([-8.866, -7.194], [-3.766, 10.406], [0, 0]), N353 = face([4.334, -10.994], [-8.866, -7.194], [0, 0]), S349 = face([-3.766, 10.406], [9.434, 6.606], [0, 0]), E349 = face([9.434, 6.606], [4.334, -10.994], [0, 0]);
const HOUSES = [{ a: 0, b: 6.55, at: [1.35, 2.85, 4.4], cornice: '#302a29', light: '#3a3230' }, { a: 6.55, b: 12.42, at: [8.3, 9.7, 11.15], cornice: '#4c5450', light: '#5a635e' }, { a: 12.42, b: 18.32, at: [13.7, 15.25, 16.75], cornice: '#586259', light: '#667066' }] as const;
const RED349 = '#7d4032', DARK349 = '#5c2d23';
const second = HOUSES.flatMap(({ at }): Light[] => at.map((s) => [s, 0.76, 4.35, 6.12])), third = HOUSES.flatMap(({ at }): Light[] => at.map((s) => [s, 0.76, 7.45, 9.05]));
const redRow = (): RoofPart[] => {
  const f = F349, blade = hung(f, 0.16, [0.12, 1.15], [3.75, 4.75], 0.2, '#2f6a45');
  return [
    ...second.flatMap(([s, w, y0, y1]) => [...arch(f, s, y1 - w / 2, w / 2 + 0.02, 0.36, DARK349, 0.09, 7), f.slab(s - 0.52, s + 0.52, 0, 0.15, y0 - 0.17, 0.15, '#8d8274')]), ...third.flatMap(([s, w, y0, y1]) => [f.solid([[s - w / 2 - 0.05, y1 + 0.03], [s + w / 2 + 0.05, y1 + 0.03], [s + w / 2 + 0.16, y1 + 0.4], [s - w / 2 - 0.16, y1 + 0.4]], 0, 0.09, DARK349), f.slab(s - 0.52, s + 0.52, 0, 0.15, y0 - 0.17, 0.15, '#8d8274')]),
    ...HOUSES.flatMap(({ a, b, at, cornice, light }) => [
      f.slab(a + 0.05, b - 0.05, -0.35, 0.72, 10.72, 0.2, cornice), { type: 'crystal', colour: light, corners: [[a + 0.05, 0, 10.1], [b - 0.05, 0, 10.1], [a + 0.05, 0.16, 10.12], [b - 0.05, 0.16, 10.12], [a + 0.05, 0.62, 10.72], [b - 0.05, 0.62, 10.72], [a + 0.05, 0, 10.72], [b - 0.05, 0, 10.72]].map(([s, t, y]) => f.at3(s!, t!, y!)) } satisfies RoofPart,
      ...[a + 0.18, ...at.slice(1).map((s, i) => (s + at[i]!) / 2), b - 0.18].flatMap((s) => [f.solid([[s - 0.07, 9.72], [s + 0.07, 9.72], [s + 0.07, 10.74], [s - 0.07, 10.74]], 0, 0.24, cornice), f.slab(s - 0.07, s + 0.07, 0, 0.6, 10.45, 0.28, cornice)]), ...teeth(f, a + 0.3, b - 0.3, 9.75, 0.14, 0.1, 0.1, 0.3, DARK349), f.slab(a + 0.1, b - 0.1, 0, 0.09, 6.95, 0.1, DARK349),
    ]), ...[6.5, 12.42].map((s) => f.slab(s - 0.17, s + 0.17, 0, 0.1, 3.9, 6.0, '#7f4a3c')),
    f.slab(0.02, 6.4, 0, 0.1, 0, 0.62, '#96918a'), f.slab(0.02, 0.45, 0, 0.1, 0, 2.7, '#99948b'), f.slab(2.95, 3.1, 0, 0.12, 0, 2.7, '#99948b'), f.slab(4.15, 6.4, 0, 0.09, 0, 2.7, '#99948b'), f.slab(0.02, 6.42, 0, 0.13, 2.62, 0.18, '#b9b8b2'), ...letters(f, 3.2, 2.655, 0.11, 'RESTAURANT  L.L.B.O.', '#2f5a40', 0.2, 3.4), ...patch(f, [[0.6, 2.8, 0.65, 1.2]], '#b5bab8', 0.05), ...shopDoor(f, 3.6, 0.8, '#5a4436'),
    ...blade.box, ...[blade.left, blade.right].flatMap((g) => [...patch(g, [[0.05, 0.98, 3.82, 4.68]], '#32734a', 0.02), ...letters(g, 0.51, 4.3, 0.24, 'WOK', '#c5a53a', 0.04, 0.8), ...letters(g, 0.51, 3.95, 0.18, 'THIS WAY', '#c7c8c1', 0.04, 0.8)]),
    f.slab(6.6, 12.4, 0, 0.12, 2.8, 1.12, '#b6b5b0'), ...patch(f, [[8.7, 9.0, 2.8, 3.9], [11.0, 11.35, 3.1, 3.92]], '#7d6455', 0.14), ...patch(f, [[6.65, 8.6, 2.9, 3.85]], '#a7abb0', 0.14), ...letters(f, 7.55, 3.4, 0.36, 'BRANT', '#9399a0', 0.155, 1.6), ...letters(f, 9.55, 3.1, 0.52, 'WH', '#2a2b2d', 0.155, 1.2, 0.24), ...letters(f, 10.75, 3.12, 0.4, 'L', '#2a2b2d', 0.155, 0.6, 0.2), ...letters(f, 11.8, 3.12, 0.4, 'ALE', '#2a2b2d', 0.155, 0.9, 0.22),
    f.slab(6.6, 12.4, 0, 0.1, 2.52, 0.28, '#a3a39d'), ...letters(f, 9.4, 2.58, 0.14, 'MENS AND BOYS WEAR', '#3a3b3d', 0.12, 2.8), ...shopDoor(f, 11.0, 0.85, '#8d8f8e'), { type: 'scoreLines', dir: 'ribs', pitch: 0.16, width: 0.025, out: 0.02, colour: '#a8aaa8', faces: [[f.at3(8.35, 0.05, 0.85), f.at3(9.75, 0.05, 0.85), f.at3(9.75, 0.05, 2.45), f.at3(8.35, 0.05, 2.45)]] }, { type: 'scoreLines', dir: 'courses', pitch: 0.2, width: 0.025, out: 0.02, colour: '#a8aaa8', faces: [[f.at3(8.35, 0.05, 0.85), f.at3(9.75, 0.05, 0.85), f.at3(9.75, 0.05, 2.45), f.at3(8.35, 0.05, 2.45)]] },
    ...patch(f, range(5).map((i): Box => [12.75 + i * 0.27, 12.99 + i * 0.27, 0.75, 2.45]), '#4a6f98', 0.05), ...patch(f, range(5).map((i): Box => [12.77 + i * 0.27, 12.97 + i * 0.27, 1.35 + (i % 2) * 0.3, 1.75 + (i % 2) * 0.3]), '#c8c9c6', 0.065), ...patch(f, range(5).map((i): Box => [15.2 + i * 0.3, 15.47 + i * 0.3, 0.75, 2.45]), '#587ca0', 0.05), ...patch(f, range(5).map((i): Box => [15.23 + i * 0.3, 15.44 + i * 0.3, 1.2 + (i % 3) * 0.3, 1.6 + (i % 3) * 0.3]), '#cfcfca', 0.065),
    ...shopDoor(f, 14.6, 0.85, '#7d8182'), f.slab(17.95, 18.28, 0, 0.2, 0, 3.7, '#4b382e'), f.slab(17.9, 18.32, 0, 0.32, 3.55, 0.5, '#5a4335'), ...letters(f, 16.0, 2.85, 0.13, 'CONVENIENCE', '#5fa39a', 0.14, 1.4),
    ...patch(N353, [[0.4, 13.5, 7.05, 9.9]], '#5f7f70', 0.08), ...tag(N353, 7.2, 7.25, 4, 1.9, '#b9b7b0', '#26282a', 3, 0.1), ...tag(N353, 1.0, 7.3, 4, 1.7, '#8f6f8a', '#2a2c30', 8, 0.1), N353.slab(6.0, 6.9, -0.6, 0.02, 10.4, 1.5, '#7a4032'),
    S349.slab(3.4, 4.3, -0.6, 0.05, 10.4, 1.6, '#7a4032'), S349.slab(0, 13.7, -0.3, 0.06, 10.42, 0.16, '#6b6258'), ...tag(S349, 5.4, 8.0, 3, 1.4, '#a9a7a2', '#2c2c2e', 4, 0.08),
    panes(E349, [1.4, 4.4, 7.2, 13.6, 16.6].flatMap((s): Light[] => [[s, 0.9, 4.3, 5.8], [s, 0.9, 7.4, 8.9]]), '#a9a7a0', PANE), E349.slab(0, 18.32, -0.2, 0.08, 10.42, 0.14, '#55504b'),
  ];
};
const R371 = face([5.921, 0.273], [4.621, -4.027], [0, 0]), RN371 = face([4.621, -4.027], [-4.479, -1.427], [0, 0]), R353 = face([6.384, 0.012], [4.684, -5.788], [0, 0]);

const upper = (at: number, width: number, height: number, sill: number, more: object = {}) => ({ at, width, height, sill, ...more });
const entries: StreetEntry[] = [
  {
    osm: 'w261942136', archetype: 'shop-row', front: [-12.0, 5.85], note: '377 Spadina Avenue (Cecil Street corner)',
    wall: '#bcb5a6', roof: '#57534e', trim: '#23282a', glass: '#343b40',
    bands: [{ material: 'stone', mortar: '#968f84', window: 'none' }], roofShape: { shape: 'flat' },
    shop: { height: 3.05, frame: '#23282a', riser: { height: 0.62, colour: '#2f4a41' } },
    shops: [{ from: 5.1, to: 6.4, height: 3.05, mullions: { count: 1 }, door: { at: 0.65, width: 1.0 } }, { wall: [-13.0, -1.4], from: 1.0, to: 1.95, height: 2.85, door: { at: 0.475, width: 0.7 } }],
    parts: tavern(),
  },
  {
    osm: 'w804457338', archetype: 'shop-row', front: [-8.26, 2.0], note: '371-375 Spadina Avenue',
    wall: '#85807a', roof: '#5b5a59', trim: '#cfcec9', glass: '#59666d',
    bands: [{ material: 'painted-brick', window: 'none' }], roofShape: { shape: 'flat' },
    floors: [{ height: 3.5, frame: SASHWHITE, lintel: 'none', windows: UP371.map(([w]) => win(4.0, w, { head: 'round', panes: [1, 2] })) }],
    shop: { height: 4.0, frame: BLACK, riser: { height: 0.72 } },
    shops: [
      { from: 0.25, to: 4.9, height: 3.8, signHeight: 0.85, sign: { text: 'BUN INTENDED                 ', colour: '#26282c', textColour: '#c9603c', weight: 'bold' }, riser: { height: 0.78, colour: '#26282b' }, mullions: { count: 1 }, door: { at: 1.8, width: 0.75 } },
      { from: 5.15, to: 10.0, height: 4.1, signHeight: 0.7, sign: { text: 'BLAZING SLURPS', colour: '#b0383a', textColour: '#e2dfd8', weight: 'bold' }, frame: '#b9b8b4', riser: { height: 0.68, colour: '#a9aba9' }, mullions: { count: 4 }, door: { at: 2.55, width: 0.85 } },
      { from: 10.42, to: 14.0, height: 2.5, frame: '#4a3f39', riser: { height: 0.66, colour: '#4a3f39' }, mullions: { count: 3 }, door: { at: 2.98, width: 0.85 } },
    ],
    parts: three(),
  },
  {
    osm: 'w804457329', archetype: 'low-rise', front: [5.27, -1.88], note: '371 Spadina Avenue, rear',
    wall: '#8b857a', roof: '#5f5e5c', trim: '#6d6a64', glass: PANE, bands: [{ material: 'stucco', window: 'none' }], roofShape: { shape: 'flat' },
    parts: [panes(R371, [[1.0, 0.8, 1.6, 2.7]], '#8f8d87', PANE), R371.slab(2.2, 4.2, 0, 0.1, 0.05, 2.4, '#5b6062'), panes(RN371, [[2.0, 0.9, 1.6, 2.7], [5.5, 0.9, 1.6, 2.7]], '#8f8d87', PANE)],
  },
  {
    osm: 'w804457394', archetype: 'shop-row', front: [-15.5, -5.3], note: '357-369 Spadina Avenue',
    wall: CLARET, roof: '#5a5450', trim: SASHWHITE, glass: '#5b676e',
    bands: [{ to: 4.1, material: 'brick', mortar: '#5a3a2f', window: 'none' }, { material: 'brick', mortar: '#5a3a2f', window: 'none' }], roofShape: { shape: 'flat' },
    floors: [
      { height: 3.5, frame: SASHWHITE, lintel: 'none', windows: [win(4.3, LOW[0]!, { panes: [2, 2], frame: '#4b3c36' }), ...LOW.slice(1, 3).map((w) => win(4.3, w, { panes: [2, 3] })), ...LOW.slice(3, 7).map((w) => win(4.3, w, { panes: [1, 3], frame: '#a8a498' })), ...LOW.slice(7).map((w) => win(4.3, w, { panes: [1, 3], frame: '#3f3833' })), ...SIXTIES.slice(0, 2).map((w) => win(4.3, w, { panes: [2, 1] }))] },
      { height: 3.4, frame: SASHWHITE, lintel: 'none', windows: [...HIGH.map((w, i) => win(7.8, w, { head: 'round', panes: [1, 2], ...(i < 2 ? { frame: '#5b4b44' } : i > 9 ? { frame: '#3f3833' } : {}) })), ...SIXTIES.slice(2).map((w) => win(7.8, w, { panes: [2, 1] }))] },
    ],
    shop: { height: 4.3, frame: '#b1b4b6', riser: { height: 0.62 } },
    shops: [
      { from: 0.6, to: 4.8, height: 3.65, signHeight: 0.75, sign: { text: 'STEAM ROLLERS', colour: '#c9c7c2', textColour: '#b23a33', weight: 'bold' }, frame: '#a7a297', riser: { height: 0.75, colour: '#aaa497' }, mullions: { count: 2 }, door: { at: 1.05, width: 0.85 } },
      { from: 5.35, to: 10.02, height: 3.95, signHeight: 1.32, sign: { text: 'THE BIRCH CENTRE', colour: CHAR, textColour: '#dcdcd8', weight: 'bold' }, mullions: { count: 5 }, door: { at: 3.85, width: 0.92 } },
      { from: 10.04, to: 14.8, height: 3.95, signHeight: 1.32, fascia: CHAR, mullions: { count: 5 }, door: { at: 0.81, width: 0.92 } },
      { from: 16.75, to: 19.45, height: 3.75, signHeight: 0.7, sign: { text: 'HEEBIES', colour: '#232528', textColour: '#dcdcda', weight: 'bold' }, frame: '#bdbdbb', riser: { height: 0.75, colour: '#bdbdbb' }, door: { at: 1.95, width: 0.8 } },
      { from: 19.75, to: 24.05, height: 4.2, signHeight: 0.7, sign: { text: 'BEEF ENCOUNTERS', colour: '#b1332f', textColour: '#e2dfd8', weight: 'bold' }, frame: '#b4b6b8', riser: { height: 0.78, colour: '#a53b38' }, mullions: { count: 4 }, door: { at: 3.3, width: 0.85 } },
      { from: 24.3, to: 28.75, height: 3.75, signHeight: 0.9, sign: { text: 'FORTUNE COOKERY', colour: '#a62c35', textColour: '#e0dcd6', weight: 'bold' }, frame: '#33373b', riser: { height: 0.95, colour: '#33373b' }, mullions: { count: 2 }, door: { at: 0.85, width: 0.9 } },
    ],
    doors: [{ at: 15.85, width: 0.8, height: 2.1, colour: '#36437a', panels: 3, recess: 0 }],
    parts: six(),
  },
  {
    osm: 'w804457330', archetype: 'slab', front: [10.8, -3.4], note: '365 Spadina Avenue, rear',
    wall: '#4e3c37', roof: '#a5a39c', trim: '#a19c93', glass: PANE, bands: [{ material: 'brick', mortar: '#63524b', window: 'none' }], roofShape: { shape: 'flat' }, parts: loft(),
  },
  {
    osm: 'w804457398', archetype: 'low-rise', front: [2.4, -1.0], note: '365 Spadina Avenue, lift house',
    wall: '#8f8a82', roof: '#76736e', trim: '#8f8a82', glass: PANE, bands: [{ material: 'concrete', window: 'none' }], roofShape: { shape: 'flat' },
  },
  {
    osm: 'w804457342', archetype: 'shop-row', front: [-24.75, 10.88], note: '355 Spadina Avenue',
    wall: '#8c867c', roof: '#6b6a68', trim: '#c9c9c7', glass: '#56616a',
    bands: [{ material: 'brick', mortar: '#79736a', window: 'none' }], roofShape: { shape: 'flat' },
    shop: { height: 2.45, frame: '#6c927f', riser: { height: 0.88 } },
    shops: [
      { from: 0.5, to: 4.24, mullions: { count: 3 } }, { from: 4.26, to: 5.2, door: { at: 0.47, width: 0.68 } },
      { from: 5.3, to: 6.55, frame: '#c3c3c0' },
    ],
    parts: folding(),
  },
  {
    osm: 'w804457391', archetype: 'low-rise', front: [5.53, -2.9], note: '351-353 Spadina Avenue, rear',
    wall: '#754539', roof: '#5b5a58', trim: '#a9a7a0', glass: PANE, bands: [{ material: 'brick', mortar: '#8a7468', window: 'none' }], roofShape: { shape: 'flat' },
    parts: [panes(R353, [[1.4, 0.9, 4.2, 5.6], [4.4, 0.9, 4.2, 5.6]], '#a9a7a0', PANE)],
  },
  {
    osm: 'w804457333', archetype: 'shop-row', front: [-6.3, 1.6], note: '349-353 Spadina Avenue',
    wall: RED349, roof: '#5a5653', trim: SASHWHITE, glass: '#56626a',
    bands: [{ to: 3.9, material: 'brick', mortar: '#5f3328', window: 'none' }, { material: 'brick', mortar: '#5f3328', window: 'none' }], roofShape: { shape: 'flat' },
    floors: [{ height: 3.1, frame: SASHWHITE, lintel: 'none', windows: second.map((w) => win(4.0, w, { head: 'round', panes: [1, 2] })) }, { height: 3.0, frame: SASHWHITE, lintel: 'none', windows: third.map((w) => win(7.1, w, { head: 'segment', panes: [1, 2] })) }],
    shop: { height: 4.0, frame: '#8d8f8e', riser: { height: 0.65 } },
    shops: [
      { from: 0.3, to: 6.42, height: 3.75, signHeight: 0.95, sign: { text: 'WOK THIS WAY', colour: '#2f7a4b', textColour: '#c9a93c', weight: 'bold' }, frame: '#99948b', riser: { height: 0.64, colour: '#99948b' }, door: { at: 3.3, width: 0.8, colour: '#5a4436' } },
      { from: 8.2, to: 12.3, height: 2.52, frame: '#8d8f8e', riser: { height: 0.8, colour: '#2f3453' }, mullions: { count: 2 }, door: { at: 2.8, width: 0.85 } },
      { from: 12.6, to: 16.95, height: 3.85, signHeight: 1.05, sign: { text: 'ROUND & ROUND', colour: '#26292b', textColour: '#6db0a6', weight: 'bold' }, frame: '#8d9091', riser: { height: 0.66, colour: '#9b9c98' }, mullions: { count: 2 }, door: { at: 2.0, width: 0.85 } },
    ],
    doors: [{ at: 5.35, width: 0.85, height: 2.1, colour: '#5d6468', recess: 0 }, { at: 7.55, width: 0.85, height: 2.2, colour: '#b4b3ad', panels: 2, recess: 0 }, { at: 17.42, width: 0.85, height: 2.25, colour: '#2f2723', panels: 3, recess: 0 }],
    parts: redRow(),
  },
  {
    osm: CORNER.osm, archetype: 'shop-row', front: K.ab(ROW.a0, -8), note: '339-347 Spadina Avenue',
    wall: WALL, roof: ROOF, trim: '#c9c7c0', glass: '#2e3438',
    bands: [{ to: 0.6, material: 'painted-brick', colour: '#5a554e', window: 'none' }, { material: 'painted-brick', window: 'none' }],
    roofShape: { shape: 'side-gable', eave: ROW.eave, pitch: 29, gableFill: 'brick', gableColour: YELLOW, gables: GABLES.map(({ s, half, left }) => ({ at: s, width: half * 2, depth: 4.5, pitch: (Math.atan((PEAK - ROW.eave) / half) * 180) / Math.PI, fill: 'painted-brick' as const, colour: left })) },
    floorsFrom: 3.6,
    floors: [{ height: 2.4, windows: [
      upper(2.0, 0.85, 1.65, 0.25, { head: 'segment', panes: [1, 2], frame: '#3b3634' }), upper(4.45, 0.85, 1.65, 0.25, { head: 'segment', panes: [1, 2], frame: '#3b3634' }), upper(6.7, 0.8, 1.55, 0.3, { panes: [1, 2] }), upper(9.0, 0.8, 1.55, 0.3, { panes: [1, 2] }),
      upper(12.7, 0.9, 1.6, 0.25, { head: 'round', panes: [1, 2], lintel: 'none' }), upper(15.35, 0.9, 1.6, 0.25, { head: 'round', panes: [1, 2], lintel: 'none' }), upper(16.95, 0.75, 1.1, 0.75), upper(19.6, 0.75, 1.1, 0.75), upper(23.0, 1.4, 1.35, 0.5, { panes: [2, 1], frame: '#7c7468' }), upper(26.1, 1.4, 1.35, 0.5, { panes: [2, 1], frame: '#7c7468' }),
    ] }],
    shop: { height: 3.75, frame: '#8d9092', mullions: { count: 1 }, riser: { height: 0.5 } },
    shops: [
      { from: 0.2, to: 2.6, signHeight: 0.8, fascia: '#86b03c' },
      { from: 2.65, to: 5.3, signHeight: 0.8, fascia: '#7a2038', awning: '#7d2342', door: { at: 1.3 } },
      { from: 5.45, to: 10.4, signHeight: 0.85, frame: '#7b7771', fascia: '#2b2524', door: { at: 0.75 } },
      { from: 10.65, to: 15.95, height: 3.65, signHeight: 0.95, frame: '#3f4a45', fascia: '#d3a63f', riser: { height: 0.95, colour: '#4c5e57', material: 'stone' }, door: { at: 4.1 } },
      { from: 16.15, to: 21.4, height: 4.25, signHeight: 1.15, frame: '#1f1e1e', fascia: '#8f8d8b', riser: { height: 0.25 }, mullions: { count: 3 }, door: { at: 1.5, width: 1.1 } },
      { from: 21.65, to: 27.45, height: 3.55, signHeight: 0.95, frame: '#3d3733', fascia: '#cfcfcd', riser: { height: 0.9, colour: '#66544c', material: 'stone' }, mullions: { count: 2 }, door: { at: 5.1, colour: '#5a3d2a' } },
      { wall: K.ab(-50, ROW.b1), from: 0.1, to: 2.4, height: 3.55, signHeight: 0.9, frame: '#2b2a29', fill: '#8b9194', fascia: '#232423', riser: { height: 0.85, colour: '#a4522f' } },
    ],
    parts: own,
  },
];
export default entries;
