import type { CrystalPoint } from '../appearance/parts/crystal.ts';
import type { FleckFace } from '../appearance/parts/flecks.ts';
import type { StripWindow } from '../appearance/parts/strip-windows.ts';
import type { BuildingProfile, RoofPart } from '../appearance/profile.ts';
import {
  ab, ARCADE, BOXES, FENCE, FOUNTAIN, GATES, HEDGE, LIBRARY, LIBRARY_TREADS, POOL, PORCH, PORCH_TREADS, SCREEN, SEATS, side, SIGN, TOWER, TOWERS, TRELLIS, TRELLISES, type AB, type Side, type Tower, type Tread,
} from './kit/devonshire-house-plan.ts';
import {
  at3, bar, base, BRICK, brick, CAP, course, DARK, EAST, forward, GLASS, grains, joinery, MORTAR, NORTH, OAK, range, slab, SOUTH, STONE, strap, wingEnd, wingFront, wingRoof, type Pt,
} from './kit/devonshire-house-walls.ts';
import { lettering, textWidth } from './kit/lettering.ts';
import { nearOnly } from './kit/near-only.ts';
import { circle, loft, type Face } from './kit/stonework.ts';

const STUCCO = '#ae806c', FIN = '#80746c', GRANITE = '#8a7b75', STEEL = '#5a3d33', DARK_BRICK = '#6b4338', BLUE = '#4d6478', PALE_GLASS = '#75857f', GOLDEN = '#96683a';
const RED = '#a65f45', RED_JOINT = '#8f5440', BUFF = '#a87f62', BUFF_JOINT = '#8c6850', LIME = '#b8b2a4', IRON = '#2b2d2e';
const GREY = '#9a958e', RAIL = '#a7a6a2', PAVING = '#8f8c87', FLAG = '#7f7d79', GRAVEL = '#948f86', BRONZE = '#9c7440', WATER = '#22323a', LEAF = '#39432b', LEAF2 = '#4c5a35', LEAF3 = '#5d5a3c';

const street = (c: number): number[] => [-10.6, -7.85, -5.1, 5.1, 7.85, 10.6].map((d) => c + d), court = (c: number): number[] => [-11.75, -9.0, -6.25, 6.25, 9.1, 11.95].map((d) => c + d), ones = (c: number): number[] => [c - 3.85, c + 3.85];
const mid = ({ bay }: { bay: readonly [number, number] }): number => (bay[0] + bay[1]) / 2;
const N = mid(NORTH), S = mid(SOUTH);
const wings = (): RoofPart[] => [
  ...wingFront(EAST, 'hi', { pairs: [10.47, 7.69, 4.88, -5.25, -8.01, -10.81], bay: 'street', bayDoor: true, crossCellars: [false, true], cellars: [[10.4, 1.15], [4.9, 1.15], [-7.9, 1.15]], pipes: [6.3, -9.4] }),
  ...wingFront(EAST, 'lo', { pairs: [-12.05, -9.47, -6.7, 5.85, 8.74, 11.5], singles: [-4.35, 3.38], bay: 'court', bayGround: false, hidden: 4.86, hiddenBay: 3.9, ground: { range: () => false, cross0: false, cross1: false }, pipes: [7.3] }),
  ...wingFront(NORTH, 'lo', { pairs: street(N), bay: 'street', crossCellars: [true, true], cellars: [[N - 9.2, 1.15], [N - 6.4, 1.15], [N + 6.4, 1.15], [N + 9.2, 1.15]], pipes: [N - 9.3, N + 9.3] }),
  ...wingFront(NORTH, 'hi', { pairs: court(N), singles: ones(N), bay: 'court', bayGround: false, hidden: 4.86, hiddenBay: 3.9, ground: { range: (x) => x < N, cross1: false }, pipes: [N - 7.6] }),
  ...wingFront(SOUTH, 'hi', { pairs: street(S), bay: 'street', crossCellars: [true, true], cellars: [[S - 9.2, 1.15], [S - 6.4, 1.15], [S + 6.4, 1.15], [S + 9.2, 1.15]], pipes: [S - 9.3, S + 9.3] }),
  ...wingFront(SOUTH, 'lo', { pairs: court(S), singles: ones(S), bay: 'court', bayGround: false, hidden: 4.86, hiddenBay: 3.9, ground: { range: (x) => x < S - 1, cross1: false }, pipes: [S - 7.6] }),
  ...wingEnd(NORTH, 'x1', { pairs: [-33.5, -36.16], ground: { sill: 2.62, head: 3.93 }, gablet: -34.75, door: -32.35, pipes: [-30.7, -37.4] }),
  ...wingEnd(SOUTH, 'x1', { pairs: [36.62, 33.83], gablet: 33.83, door: 31.95, cellars: [36.6], pipes: [35.25, 29.85] }),
  ...wingEnd(NORTH, 'x0', { pairs: [-36, -32.6], ground: null, first: false, gablet: -34.3, low: 9 }), ...wingEnd(SOUTH, 'x0', { pairs: [35.9, 32.4], ground: null, first: false, gablet: 34.15, low: 9 }),
  ...base(side([20.95, -21.7], [18.9, -21.7]).F, 0, 2.05),
  ...base(side([18.9, 21.1], [20.95, 21.1]).F, 0, 2.05),
  ...wingRoof(NORTH), ...wingRoof(EAST), ...wingRoof(SOUTH),
  ...chimney(14.6, -3.75, 14.6), ...chimney(-8.5, -35.6, 14.9), ...chimney(-0.4, 36.7, 16),
];
function chimney(a: number, b: number, top: number): RoofPart[] {
  const x = 0.95, z = 0.62, W = [side([a - x, b + z], [a + x, b + z]), side([a + x, b + z], [a + x, b - z]), side([a + x, b - z], [a - x, b - z]), side([a - x, b - z], [a - x, b + z])];
  return [...W.map(({ F }) => brick(F, 0, F.length, 12, top - 0.55, 0, 0.3)), slab(a - x, b - z, a + x, b + z, 12, top - 0.5, BRICK), slab(a - x - 0.1, b - z - 0.1, a + x + 0.1, b + z + 0.1, top - 0.55, top - 0.36, STONE), slab(a - x, b - z, a + x, b + z, top - 0.36, top, STONE), slab(a - x - 0.06, b - z - 0.06, a + x + 0.06, b + z + 0.06, top - 0.06, top + 0.06, CAP)];
}

const STEELS: StripWindow[] = [], PEBBLES: FleckFace[] = [], BIG: StripWindow[] = [];
const sides4 = (a0: number, b0: number, a1: number, b1: number, y0: number, y1: number): CrystalPoint[][] => ([[a0, b1, a1, b1], [a1, b1, a1, b0], [a1, b0, a0, b0], [a0, b0, a0, b1]] as const).map(([p, q, u, v]) => [at3(p, q, y0), at3(u, v, y0), at3(u, v, y1), at3(p, q, y1)]);
function leaf(F: Face, s0: number, s1: number, y0: number, y1: number, cols: number, rows: number): RoofPart[] {
  const w = s1 - s0, stile = 0.13, foot = 0.24, bw = 0.13, pw = (w - 2 * stile - (cols - 1) * bw) / cols, ph = (y1 - y0 - foot - 0.14 - (rows - 1) * bw) / rows;
  const g: RoofPart = { ...F.solid([[s0, y0], [s1, y0], [s1, y1], [s0, y1]], -0.05, 0.06, GOLDEN), glass: GLASS, bands: range(cols).map((i) => { const u = s0 + stile + i * (pw + bw) + pw / 2; return { from: F.at3(u, 0.06, y0 + foot), to: F.at3(u, 0.06, y1 - 0.14), width: pw }; }) };
  return [g, ...nearOnly(range(rows - 1).map((i) => { const y = y0 + foot + (i + 1) * ph + i * bw; return bar(F, s0 + 0.02, s1 - 0.02, y, y + bw, 0.15, GOLDEN); }))];
}

const LAMPS: RoofPart[] = [];
const pier = (F: Face, s: number, w = 1.2, foot = 0): RoofPart[] => {
  LAMPS.push({ ...F.solid([[s - 0.11, 1.88], [s + 0.11, 1.88], [s + 0.11, 2.26], [s - 0.11, 2.26]], 0.12, 0.34, IRON), glass: '#e8c98e', bands: [{ from: F.at3(s, 0.34, 1.91), to: F.at3(s, 0.34, 2.17), width: 0.17 }] });
  return [
    course(F, s - w / 2, s + w / 2, foot, 3.6, 0.12, 'rough-stone', BUFF, BUFF_JOINT), bar(F, s - w / 2 - 0.04, s + w / 2 + 0.04, 3.6, 3.75, 0.2, LIME),
    ...nearOnly([bar(F, s - 0.05, s + 0.05, 2.2, 3.62, 0.17, IRON), bar(F, s - 0.035, s + 0.035, 3.75, 4.88, 0.09, IRON), bar(F, s - 0.05, s + 0.05, 1.7, 1.92, 0.2, IRON)]),
  ];
};
const glazed = (F: Face, s: number, w = 1.86): RoofPart[] => {
  const y = 0.5, y1 = 3.72; BIG.push({ left: F.at(s - w / 2, 0), right: F.at(s + w / 2, 0), y, height: y1 - y, lights: [1, 1] });
  return [bar(F, s - w / 2 - 0.05, s + w / 2 + 0.05, 0.26, y, 0.3, LIME), ...nearOnly([bar(F, s - w / 2 + 0.05, s + w / 2 - 0.05, 1.26, 1.36, 0.1, GOLDEN), bar(F, s - w / 2, s + w / 2, y, y + 0.16, 0.11, GOLDEN), bar(F, s - 0.1, s + 0.1, y, y1, 0.115, GOLDEN)])];
};
const archDoor = (F: Face, s: number): RoofPart[] => {
  const h = 1.25, spring = 2.42, rise = 0.9, k = 12, cols = [-0.93, -0.4, 0.4, 0.93];
  const at = (d: number, g = 0): Pt => { const u = d / h; return [s + u * (h + g), spring + (rise + g) * (0.7 * Math.sqrt(Math.max(0, 1 - u * u)) + 0.3 * (1 - Math.abs(u)))]; }, ds = range(k + 1).map((i) => -h * Math.cos((Math.PI * i) / k));
  return [
    { ...F.solid([...ds.map((d) => at(d)), [s + h, 0.03], [s - h, 0.03]], -0.05, 0.05, GOLDEN), glass: GLASS, bands: cols.map((d) => ({ from: F.at3(s + d, 0.05, 0.3), to: F.at3(s + d, 0.05, at(Math.abs(d) + 0.19)[1] - 0.13), width: 0.36 })) },
    ...ds.slice(1).map((d, i) => F.solid([at(ds[i]!), at(d), at(d, 0.26), at(ds[i]!, 0.26)], -0.05, 0.09, i % 2 ? RED_JOINT : '#9a5a42')),
    ...nearOnly([...range(5).map((i) => bar(F, s - h + 0.05, s + h - 0.05, 0.66 + i * 0.42, 0.8 + i * 0.42, 0.14, GOLDEN)), bar(F, s - 0.03, s + 0.03, 0.05, spring + rise - 0.04, 0.155, '#5d3d25'), ...[-1, 1].map((j) => bar(F, s + j * 0.13 - 0.02, s + j * 0.13 + 0.02, 0.95, 1.6, 0.2, IRON))]),
    bar(F, s - h - 0.2, s + h + 0.2, 0, 0.05, 0.5, LIME),
  ];
};
const coping = (F: Face, s0: number, s1: number, y: number, back = -0.4): RoofPart => bar(F, s0, s1, y, y + 0.15, 0.13, LIME, back);
const redBrick = (F: Face, s0: number, s1: number, y0: number, y1: number, out = 0.04, depth?: number): RoofPart => brick(F, s0, s1, y0, y1, out, depth, RED, RED_JOINT);
const arcade = (): RoofPart[] => {
  const A = ARCADE, out: RoofPart[] = [], E = side([A.front, -A.turn], [A.front, A.turn]), [l0, l1] = A.lowE, at = (b: number): number => E.s(b), L = E.F.length;
  out.push(redBrick(E.F, 0, at(l0), 3.72, A.top), redBrick(E.F, at(l1), L, 3.72, A.top), coping(E.F, -0.1, at(l0) + 0.12, A.top), coping(E.F, at(l1) - 0.12, L + 0.1, A.top), coping(E.F, at(l0), at(l1), A.low));
  for (const b of [-4.92, -8.71, -12.4, -16.1, -19.75, 3.92, 7.77, 11.59, 15.4, 19.2]) out.push(...glazed(E.F, at(b)));
  for (const b of [-18, -14.2, -10.53, -6.8, -2.98, 2.02, 5.85, 9.68, 13.5, 17.35]) out.push(...pier(E.F, at(b)));
  out.push(...archDoor(E.F, at(-0.52)));
  for (const k of [-1, 1] as const) {
    const P = (a: number): AB => [a, k * A.side], [lo, hi] = A.lowW, W = k < 0 ? side(P(lo), P(A.cut)) : side(P(A.cut), P(lo)), s = W.s, [p, q] = [s(hi), s(A.cut)].sort((x, y) => x - y) as [number, number], [u, v] = [s(lo), s(hi)].sort((x, y) => x - y) as [number, number];
    out.push(redBrick(W.F, p, q, 3.72, A.top), coping(W.F, p - 0.12, q + 0.05, A.top), coping(W.F, u, v, A.low), ...glazed(W.F, s(0.75), 2.3), ...pier(W.F, s(-1.15)), ...pier(W.F, s(2.68), 1.1), ...archDoor(W.F, s(-4.75)), ...pier(W.F, s(-7.3), 1.1));
    const D = k < 0 ? side([A.cut, k * A.side], [A.front, k * A.turn]) : side([A.front, k * A.turn], [A.cut, k * A.side]), m = D.F.length / 2;
    out.push(bar(D.F, 0, D.F.length, 3.0, A.top, 0.12, LIME), coping(D.F, -0.05, D.F.length + 0.05, A.top), ...[-1, 1].flatMap((j) => [bar(D.F, m + j * 1.38 - 0.24, m + j * 1.38 + 0.24, 0, 3.0, 0.12, LIME), ...leaf(D.F, m + (j < 0 ? -1.12 : 0.01), m + (j < 0 ? -0.01 : 1.12), 0.03, 2.98, 2, 5)]));
    for (const j of [-1, 1]) BIG.push({ left: D.F.at(m + j * 1.95 - 0.28, 0), right: D.F.at(m + j * 1.95 + 0.28, 0), y: 0.05, height: 2.9 });
    const Q = (a: number): AB => [a, k * A.side], G = k < 0 ? side(Q(SCREEN.a0), Q(SCREEN.a1)) : side(Q(SCREEN.a1), Q(SCREEN.a0));
    out.push(...screen(k, G));
  }
  return out;
};
function screen(k: 1 | -1, G: Side): RoofPart[] {
  const { a0, thick, posts, half } = SCREEN, A = ARCADE, L = G.F.length, back = -(28.4 - A.side), out: RoofPart[] = [];
  out.push(redBrick(G.F, 0, L, 3.5, A.top, 0, thick), bar(G.F, -0.06, L + 0.06, A.top, A.top + 0.15, 0.1, LIME, -thick - 0.1));
  posts.forEach((a, i) => { const s = G.s(a), w = i ? half : 0.7; out.push(...nearOnly([bar(G.F, s - w - 0.05, s + w + 0.05, 3.42, 3.56, 0.1, LIME, -thick - 0.08)]), ...(i ? nearOnly([bar(G.F, s - 0.035, s + 0.035, 2.2, 3.42, 0.05, IRON)]) : [])); LAMPS.push({ ...G.F.solid([[s - 0.11, 1.88], [s + 0.11, 1.88], [s + 0.11, 2.26], [s - 0.11, 2.26]], 0, 0.24, IRON), glass: '#e8c98e', bands: [{ from: G.F.at3(s, 0.24, 1.91), to: G.F.at3(s, 0.24, 2.17), width: 0.17 }] }); });
  const slats = range(16).map((i) => { const s = G.s(a0 + 0.3 + i * 0.6); return bar(G.F, s - 0.05, s + 0.05, 3.85, 4.0, -thick + 0.03, IRON, back + 0.7); });
  out.push(...nearOnly(slats), ...[-0.62, back + 0.8].map((t) => bar(G.F, Math.min(G.s(a0), G.s(a0 + 9.6)), Math.max(G.s(a0), G.s(a0 + 9.6)), 3.68, 3.85, t + 0.06, IRON, t - 0.06)));
  const D = k < 0 ? side([ARCADE.lowW[0], -28.4], [ARCADE.lowW[0], -A.side - 0.02]) : side([ARCADE.lowW[0], A.side + 0.02], [ARCADE.lowW[0], 28.3]), m = D.F.length / 2;
  out.push(bar(D.F, 0.1, D.F.length - 0.1, 2.85, 3.9, 0.1, GREY), ...[-1, 1].flatMap((j) => [bar(D.F, m + j * 1.25 - 0.22, m + j * 1.25 + 0.22, 0, 2.85, 0.1, GREY), ...leaf(D.F, m + (j < 0 ? -1.02 : 0.01), m + (j < 0 ? -0.01 : 1.02), 0.03, 2.84, 2, 6)]));
  return out;
}

const fin = (F: Face, s: number, y0: number, y1: number, tip: number, out = 0.32, w = 0.09, from = -0.04): RoofPart[] => [
  F.solid([[s - w, y0], [s + w, y0], [s + w, y1 - 0.45], [s + 0.05, y1], [s - 0.05, y1], [s - w, y1 - 0.45]], from, out, FIN),
  F.solid([[s - 0.045, y1 - 0.5], [s + 0.045, y1 - 0.5], [s + 0.014, tip], [s - 0.014, tip]], out - 0.12, out - 0.04, '#b3aaa4'),
  ...nearOnly(range(Math.floor((y1 - y0) / 1.55)).map((i) => bar(F, s - w - 0.004, s + w + 0.004, y0 + 1.4 + i * 1.55, y0 + 1.42 + i * 1.55, out + 0.004, '#5f5652', out - 0.2))),
];
const strips = (F: Face, edges: readonly (readonly [number, number])[], y0: number, y1: number, glass: string): void => { for (const [l, r] of edges) STEELS.push({ left: F.at(l, 0), right: F.at(r, 0), y: y0, height: y1 - y0, glass }); };
const tower = (t: Tower, k: 1 | -1): RoofPart[] => {
  const T = TOWER, [b0, b1] = t.bay, F = side([T.front, b1], [T.front, b0]), out: RoofPart[] = [], fs = t.fins.map((b) => F.s(b)).sort((x, y) => x - y), gaps = fs.slice(1).map((f, i): [number, number] => [fs[i]! + 0.09, f - 0.09]);
  out.push(slab(T.wall - 0.1, b0, T.front, b1, T.soffit, T.top, STUCCO), slab(T.wall, b0 + 0.06, T.front - 0.05, b1 - 0.06, T.soffit - 0.12, T.soffit + 0.02, STEEL), slab(T.wall - 0.1, b0 - 0.03, T.front + 0.03, b1 + 0.03, T.top - 0.06, T.top + 0.06, FIN));
  out.push(bar(F.F, 0, F.F.length, T.soffit + 0.02, 4.98, 0.07, GRANITE), ...fs.flatMap((s) => fin(F.F, s, T.soffit - 0.15, 12.75, 13.7)));
  PEBBLES.push({ left: F.F.at(0, 0.07), right: F.F.at(F.F.length, 0.07), y0: T.soffit + 0.04, y1: 4.96 });
  for (const [y0, y1] of [[5.06, 6.62], [8.14, 9.82]] as const) { strips(F.F, gaps, y0, y1, BLUE); out.push(...nearOnly([bar(F.F, 0, F.F.length, y0 - 0.09, y0, 0.12, STEEL)])); }
  for (const j of [-1, 1] as const) {
    const W = j > 0 ? side([T.wall, b1], [T.front, b1]) : side([T.front, b0], [T.wall, b0]), at = (a: number): number => W.s(a);
    out.push(...nearOnly([bar(W.F, Math.min(at(T.front), at(T.front - 0.14)), Math.max(at(T.front), at(T.front - 0.14)), T.soffit, T.top, 0.05, STEEL)]));
    if (j === k) for (const [y0, y1] of [[5.5, 7.05], [8.6, 10.15]] as const) STEELS.push({ left: W.F.at(Math.min(at(17.25), at(19.65)), 0), right: W.F.at(Math.max(at(17.25), at(19.65)), 0), y: y0, height: y1 - y0, lights: [1, 1, 1], glass: BLUE });
  }
  const [l0, l1] = t.link, K = side([T.link, l1], [T.link, l0]);
  out.push(slab(T.wall - 0.1, l0, T.link, l1, T.soffit - 0.25, 10.8, STUCCO)); strips(K.F, [[0.1, K.F.length - 0.1]], 4.82, 6.26, BLUE); strips(K.F, [[0.1, K.F.length - 0.1]], 7.66, 9.13, BLUE);
  { const J = side([T.wall, t.b1], [T.wall, t.b0]).F, l = J.length, j0 = k > 0 ? 0 : t.b1 - b0 + 0.02, j1 = k > 0 ? t.b1 - b1 - 0.02 : l; out.push(bar(J, j0, j1, T.soffit - 0.1, T.top - 0.05, 0.07, DARK_BRICK)); }
  const D = side([T.wall, t.b1], [T.wall, t.b0]), c = D.s((b0 + b1) / 2) , y = k > 0 ? PORCH.top : 0.06, w = 1.02;
  out.push(bar(D.F, 0, D.F.length, 0, T.top, 0.03, STUCCO), ...[side([T.back, t.b1], [T.wall, t.b1]), side([T.wall, t.b0], [T.back, t.b0])].map((W) => bar(W.F, 0, W.F.length, 10.2, T.top, 0.03, STUCCO)), ...[-1, 1].flatMap((j) => [bar(D.F, c + j * 1.42 - 0.24, c + j * 1.42 + 0.24, y, T.soffit, 0.26, STUCCO), ...leaf(D.F, c + (j < 0 ? -w - 0.12 : 0.01), c + (j < 0 ? -0.01 : w + 0.12), y + 0.02, y + 2.3, 2, 6)]));
  BIG.push({ left: D.F.at(c - 1.15, 0.03), right: D.F.at(c + 1.15, 0.03), y: y + 2.34, height: 0.3 });
  const name = 'MUNK SCHOOL', size = 0.2;
  out.push(bar(D.F, c - 1.18, c + 1.18, y + 2.66, T.soffit - 0.02, 0.1, '#6b5138'), ...nearOnly(lettering(D.F, c - textWidth(name, size) / 2, y + 2.76, size, name, '#d1a868', { bold: 0.2, t: 0.1, deep: 0.05 })));
  for (const j of [-1, 1]) { const s = c + j * 2.05; if (s > 0.35 && s < D.F.length - 0.35) BIG.push({ left: D.F.at(s - 0.3, 0.02), right: D.F.at(s + 0.3, 0.02), y: y + 0.1, height: 3 }); }
  for (const a of [17.9, 19.2]) for (const b of [b0 + 0.9, b1 - 0.9]) LAMPS.push({ type: 'crystal', colour: '#d8d2c4', corners: [0, 1].flatMap((h) => circle(ab(a, b), 0.09, 6).map(([x, z]): CrystalPoint => [x, T.soffit - 0.14 + 0.03 * h, z])) });
  const C = side([T.back, t.b0], [T.back, t.b1]), m = C.s((t.b0 + t.b1) / 2), cf = [-1.75, -0.58, 0.58, 1.75].map((d) => m + d), cg = cf.slice(1).map((f, i): [number, number] => [cf[i]! + 0.09, f - 0.09]);
  out.push(...cf.flatMap((s) => fin(C.F, s, 4.95, 12.75, 13.7)), bar(C.F, 0, C.F.length, 4.9, 12.14, 0.03, STUCCO));
  strips(forward(C.F, 0.04), cg, 5.35, 6.9, BLUE); strips(forward(C.F, 0.04), cg, 8.14, 9.82, BLUE);
  const top = T.top; out.push(slab(T.back - 0.05, t.b0 - 0.02, T.wall, t.b0 + 0.25, top, top + 0.3, FIN), slab(T.back - 0.05, t.b1 - 0.25, T.wall, t.b1 + 0.02, top, top + 0.3, FIN), slab(T.back + 0.2, t.b0 + 0.3, T.wall, t.b1 - 0.3, top, top + 0.05, GRAVEL));
  out.push(slab(12.4, (t.b0 + t.b1) / 2 - 1.3, 15.6, (t.b0 + t.b1) / 2 + 1.3, top, top + 1.35, '#c3c2bc'), ...nearOnly([...range(6).map((i) => slab(12.36, (t.b0 + t.b1) / 2 - 1.34, 15.64, (t.b0 + t.b1) / 2 + 1.34, top + 0.2 + i * 0.17, top + 0.23 + i * 0.17, '#8d8d89')), slab(10.2, (t.b0 + t.b1) / 2 - 0.6, 11.4, (t.b0 + t.b1) / 2 + 0.6, top, top + 0.7, '#b0afa9')]));
  return out;
};
const box = (B: typeof BOXES.north | typeof BOXES.south, k: 1 | -1): RoofPart[] => {
  const W = side([B.a0, B.b0], [B.a0, B.b1]), F = forward(W.F, 0.32), n = 7, L = F.length, out: RoofPart[] = [], e = 0.12, st = (L - 2 * e) / n, fs = range(n + 1).map((i) => e + i * st), gaps = range(n).map((i): [number, number] => [fs[i]! + 0.09, fs[i + 1]! - 0.09]);
  const skin = (y0: number, y1: number, colour: string): void => { out.push(slab(B.a0 - 0.32, B.b0 - 0.14, B.a1 - 0.05, B.b1 + 0.14, y0, y1, colour)); };
  out.push(brick(W.F, 0, L, 0, B.foot, 0.02, undefined, DARK_BRICK));
  PEBBLES.push({ left: F.at(-0.1, 0.005), right: F.at(L + 0.1, 0.005), y0: B.foot + 0.02, y1: 2.3 });
  if (k > 0) { skin(B.foot, 2.32, GRANITE); skin(2.32, 7.06, STEEL); skin(7.06, B.top, '#7d5141'); strips(F, gaps, 2.38, 3.98, PALE_GLASS); strips(F, gaps, 4.04, 5.4, PALE_GLASS); strips(F, gaps, 5.46, 7.02, '#6f828c'); }
  else { skin(B.foot, 2.5, GRANITE); skin(2.5, 4.2, STEEL); skin(4.2, 5.52, STUCCO); skin(5.52, 7.2, STEEL); skin(7.2, B.top, STUCCO); strips(F, gaps, 2.58, 4.16, GLASS); strips(F, gaps, 5.58, 7.15, GLASS); }
  out.push(...fs.flatMap((s) => fin(F, s, 0.55, B.top + 0.42, B.top + 1.35)), slab(B.a0 - 0.36, B.b0 - 0.18, B.a1 - 0.05, B.b1 + 0.18, B.top, B.top + 0.09, '#75716a'));
  for (const j of [-1, 1] as const) {
    const b = j < 0 ? B.b0 : B.b1, X = j < 0 ? side([B.a1, b], [B.a0, b]) : side([B.a0, b], [B.a1, b]), G = forward(X.F, 0.14);
    out.push(brick(X.F, 0, X.F.length, 0, B.foot, 0.02, undefined, DARK_BRICK), bar(G, Math.min(X.s(B.a0 + 0.35), X.s(B.a1)), Math.max(X.s(B.a0 + 0.35), X.s(B.a1)), 2.5, B.top - 0.05, 0.03, STUCCO), ...range(6).flatMap((i) => fin(G, X.s(B.a0 + 0.55 + i * 1.12), 0.55, B.top + 0.42, B.top + 1.35)));
  }
  if (k < 0) out.push(...range(5).map((i) => slab(-31.6 + i * 0.95, -37, -31.05 + i * 0.95, -31.2, B.top + 0.09, B.top + 0.5, '#8e8d88'))); else out.push(slab(-30.6, 32, -28.8, 34.4, B.top + 0.09, B.top + 0.85, '#a9a8a2'));
  return out;
};

const step = (t: Tread, colour = GREY, y0 = 0): RoofPart[] => { const [p, , q] = t.outline; return [slab(p![0], p![1], q![0], q![1], y0, t.top, colour)]; };
const railing = (p: CrystalPoint, q: CrystalPoint, h: number, o: { colour?: string; pitch?: number; tube?: boolean } = {}): RoofPart[] => {
  const colour = o.colour ?? RAIL, l = Math.hypot(q[0] - p[0], q[2] - p[2]), nx = ((q[2] - p[2]) / l) * 0.02, nz = (-(q[0] - p[0]) / l) * 0.02;
  const strip = (y: number, d: number): RoofPart => ({ type: 'crystal', colour, corners: [p, q].flatMap(([x, v, z]) => [-1, 1].flatMap((k) => [y, y + d].map((u): CrystalPoint => [x + nx * k, v + u, z + nz * k]))) });
  const face = (u: CrystalPoint, v: CrystalPoint): CrystalPoint[] => [[u[0], u[1] + 0.08, u[2]], [v[0], v[1] + 0.08, v[2]], [v[0], v[1] + h, v[2]], [u[0], u[1] + h, u[2]]];
  return [strip(h - 0.06, 0.06), ...nearOnly([strip(0.08, 0.04), ...[p, q].map(([x, y, z]): RoofPart => ({ type: 'crystal', colour, corners: circle([x, z], 0.03, 4).flatMap(([u, w]): CrystalPoint[] => [[u, y, w], [u, y + h + 0.05, w]]) }))]), { type: 'scoreLines', faces: [face(p, q), face(q, p)], dir: 'ribs', pitch: o.pitch ?? 0.14, width: 0.045, out: 0.004, colour }];
};
const library = (): RoofPart[] => {
  const L = LIBRARY, y = L.top, B = side([20.95, 2.4], [20.95, -3.4]), F = forward(B.F, 0.07), s = B.s, R = L.ramp, out: RoofPart[] = [];
  out.push(slab(L.a0 - 0.02, L.b0, L.edge, L.b1, 0, y, GREY), ...LIBRARY_TREADS.flatMap((t) => step(t)));
  out.push(...nearOnly(LIBRARY_TREADS.map((t) => { const [, , q] = t.outline; return slab(q![0] - 0.02, -2.77, q![0] + 0.012, 2.72, t.top - 0.045, t.top + 0.004, '#8c8a85'); })));
  for (const p of L.piers) {
    const [ca, cb] = [(p.a0 + p.a1) / 2, (p.b0 + p.b1) / 2];
    out.push(slab(p.a0, p.b0, p.a1, p.b1, 0, p.top - 0.14, '#8f6353'), slab(p.a0 - 0.06, p.b0 - 0.06, p.a1 + 0.06, p.b1 + 0.06, p.top - 0.14, p.top, '#a39d95'), { type: 'scoreLines', faces: sides4(p.a0, p.b0, p.a1, p.b1, 0, p.top - 0.14), dir: 'courses', pitch: 0.33, width: 0.022, out: 0.006, colour: '#754c3e' });
    out.push({ type: 'crystal', colour: IRON, corners: [[-0.5, -0.45], [0.5, -0.45], [0.5, 0.45], [-0.5, 0.45]].flatMap(([u, v]) => [at3(ca + u!, cb + v!, p.top), at3(ca + u!, cb + v!, p.top + 0.62)]) }, ...nearOnly([[-0.5, -0.45], [0.5, -0.45], [0.5, 0.45], [-0.5, 0.45]].map(([u, v]) => slab(ca + u! - 0.03, cb + v! - 0.03, ca + u! + 0.03, cb + v! + 0.03, p.top, p.top + 0.72, IRON))));
  }
  const pl = side([24.2, 2.15], [24.2, 0.6]);
  out.push(bar(pl.F, 0.27, 1.28, 1.5, 2.45, 0.05, BRONZE), ...nearOnly(['JOHN W', 'GRAHAM', 'LIBRARY'].flatMap((w, i) => lettering(pl.F, 0.775 - textWidth(w, 0.135) / 2, 2.2 - i * 0.24, 0.135, w, '#5b4022', { bold: 0.2, t: 0.05, deep: 0.05 }))));
  const c = s(-0.31), oakTop = 3.98;
  out.push(bar(F, c - 1.86, c + 1.86, y, oakTop, 0.03, STEEL), bar(F, c - 0.86, c + 0.86, 3.52, oakTop, 0.12, OAK), bar(F, c - 0.86, c + 0.86, y + 0.02, 3.52, 0.07, OAK), ...leaf(forward(F, 0.05), c - 0.53, c + 0.53, y + 0.02, 3.5, 2, 5));
  for (const j of [-1, 1]) { out.push(...fin(F, c + j * 0.93, y, 3.6, 4.1, 0.3, 0.07), bar(F, c + j * 1.36 - 0.44, c + j * 1.36 + 0.44, y, 2.05, 0.08, GRANITE)); BIG.push({ left: F.at(c + j * 1.36 - 0.42, 0.04), right: F.at(c + j * 1.36 + 0.42, 0.04), y: 2.1, height: 1.35 }); out.push(bar(F, c + j * 1.36 - 0.5, c + j * 1.36 + 0.5, 3.5, oakTop, 0.08, OAK)); }
  out.push(...nearOnly(lettering(F, c - textWidth('GRAHAM LIBRARY', 0.132) / 2, 3.69, 0.132, 'GRAHAM LIBRARY', '#c9a05c', { bold: 0.2, t: 0.12, deep: 0.05 })), ...nearOnly([bar(F, c + 0.36, c + 0.42, y + 0.8, y + 1.55, 0.24, IRON)]));
  const foot = L.edge + (L.rises - 1) * L.run, treadY = (a: number): number => Math.max(0, y - ((a - L.edge) / L.run) * (y / L.rises) - y / L.rises);
  for (const b of [1.72, -1.95]) out.push(...railing(at3(L.edge + 0.42, b, treadY(L.edge + 0.42) + 0.08), at3(foot + 0.05, b, 0.02), 0.95));
  out.push(...railing(at3(L.a0 + 0.15, L.b1 - 0.05, 0.9), at3(22.75, L.b1 - 0.05, 0.9), 2.15, { pitch: 0.16 }), ...railing(at3(24.0, L.b0 + 0.06, y), at3(R.a1 + 0.1, L.b0 + 0.06, y), 0.95));
  const ramp = (b: number): number => Math.max(0.02, y * (1 - (L.b0 - b) / (L.b0 - R.b1)));
  out.push({ type: 'crystal', colour: GREY, corners: [[R.a0, L.b0 + 0.02], [R.a1, L.b0 + 0.02]].flatMap(([a, b]) => [at3(a!, b!, 0), at3(a!, b!, y)]).concat([at3(R.a0, R.b1, 0), at3(R.a1, R.b1, 0), at3(R.a0, R.b1, 0.02), at3(R.a1, R.b1, 0.02)]) });
  for (const [p, q] of [[L.b0, -9.5], [-9.5, -15.2], [-15.2, R.b1 + 0.3]] as const) out.push(...railing(at3(R.a1 - 0.04, p, ramp(p)), at3(R.a1 - 0.04, q, ramp(q)), 0.95));
  return out;
};
const porches = (): RoofPart[] => {
  const P = PORCH, out: RoofPart[] = [slab(TOWER.wall, P.b0, P.edge, P.b1, 0, P.top, GREY), ...PORCH_TREADS.flatMap((t) => step(t, '#b3aca0'))];
  const cheek = (a0: number, b0: number, b1: number): void => { out.push(slab(a0, b0, P.end, b1, 0, P.cap - 0.1, STUCCO), slab(a0, b0 - 0.05, P.end + 0.06, b1 + 0.05, P.cap - 0.1, P.cap + 0.06, STONE)); };
  for (const [b0, b1] of P.cheeks) cheek(TOWER.wall, b0, b1);
  cheek(19, P.north[0], P.north[1]);
  out.push(...nearOnly(railing(at3(P.edge - 0.8, P.b1 - 0.12, P.top), at3(P.end - 0.15, P.b1 - 0.12, 0.02), 0.92, { pitch: 1.2, colour: DARK })), slab(TOWER.wall, -26.6, 20.4, P.north[0], 0, 0.06, PAVING));
  return out;
};

const rand = (i: number, k: number): number => { const v = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453; return v - Math.floor(v); };
const courtyard = (): RoofPart[] => {
  const out: RoofPart[] = [], w = 0.25, { a, b, r } = FOUNTAIN, P = POOL;
  for (const [p0, q0, p1, q1] of [[P.a0 - w, P.b0 - w, P.a1 + w, P.b0], [P.a0 - w, P.b1, P.a1 + w, P.b1 + w], [P.a0 - w, P.b0, P.a0, P.b1], [P.a1, P.b0, P.a1 + w, P.b1]] as const) out.push(slab(p0, q0, p1, q1, 0, 0.11, IRON));
  const c = ab(a, b), ring = circle(c, r + 0.27, 24), inner = circle(c, r - 0.06, 24);
  out.push(...range(24).map((i): RoofPart => { const j = (i + 1) % 24; return { type: 'crystal', colour: FLAG, corners: [ring[i]!, ring[j]!, inner[i]!, inner[j]!].flatMap(([x, z]): CrystalPoint[] => [[x, 0, z], [x, 0.18, z]]) }; }));
  out.push(loft(circle(c, 0.62, 10), 0, circle(c, 0.62, 10), 0.115, WATER), loft(circle(c, 0.16, 6), 0.1, circle(c, 0.05, 6), 0.75, '#c9d3d6'), ...nearOnly([loft(circle(c, 0.42, 8), 0.1, circle(c, 0.1, 8), 0.3, '#c2cdd1')]));
  for (const [x, z, da, db] of SEATS) out.push(slab(x - da, z - db, x + da, z + db, 0.06, 0.46, LIME), ...nearOnly([slab(x - da + 0.08, z - db + 0.08, x + da - 0.08, z + db - 0.08, 0, 0.08, IRON)]));
  const M = SIGN, F = side([M.a0, M.b0], [M.a0, M.b1]).F, L = F.length;
  out.push({ type: 'crystal', colour: '#a9a6a0', corners: [at3(M.a0, M.b0, 0.2), at3(M.a1, M.b0, 0.2), at3(M.a1, M.b1, 0.2), at3(M.a0, M.b1, 0.2), at3(M.a0, M.b0, 0.95), at3(M.a1, M.b0, 0.95), at3(M.a1, M.b1, 0.95), at3(M.a0, M.b1, 0.95)] }, ...[0.7, L - 1.1].map((s) => bar(F, s, s + 0.4, 0, 0.22, -0.1, IRON, -0.45)));
  for (const [word, y] of [['MUNK SCHOOL OF GLOBAL AFFAIRS', 0.64], ['   PUBLIC POLICY', 0.36]] as const) { const size = Math.min(0.17, 4.5 / textWidth(word, 1)); out.push(...nearOnly(lettering(F, (L - textWidth(word, size)) / 2, y, size, word, '#7a5530', { bold: 0.22, deep: 0.05 }))); }
  {
    const size = Math.min(0.17, 4.5 / textWidth('   PUBLIC POLICY', 1)), s0 = (L - textWidth('   PUBLIC POLICY', size)) / 2, h = 0.11 * size, pts: Pt[] = [[0.7, 0], [0.18, 0.72], [0.22, 0.95], [0.38, 1], [0.5, 0.86], [0.44, 0.68], [0.06, 0.38], [0.04, 0.12], [0.22, 0], [0.46, 0.08], [0.68, 0.42]];
    out.push(...nearOnly(pts.slice(1).map(([u1, v1], i): RoofPart => { const [u0, v0] = pts[i]!, l = Math.hypot(u1 - u0, v1 - v0), du = ((u1 - u0) / l) * h, dv = ((v1 - v0) / l) * h, q = (u: number, v: number): Pt => [s0 + u * size, 0.36 + v * size], [x0, y0] = q(u0, v0), [x1, y1] = q(u1, v1); return { type: 'crystal', colour: '#7a5530', corners: [0, 0.05].flatMap((o) => ([[x0 - dv, y0 + du], [x1 - dv, y1 + du], [x1 + dv, y1 - du], [x0 + dv, y0 - du]] as const).map(([x, y]) => F.at3(x, o, y))) }; })));
  }
  for (const [k, [p, q, u]] of [[-1, GATES.north], [1, GATES.south]] as const) {
    const g = GATES.a, h = GATES.half, t = GATES.top;
    for (const z of [p, q, u]) {
      out.push(slab(g - h, z - h, g + h, z + h, 0, t - 0.08, '#94604a'), slab(g - h - 0.05, z - h - 0.05, g + h + 0.05, z + h + 0.05, t - 0.08, t, CAP), slab(g - 0.27, z - 0.27, g + 0.27, z + 0.27, t, t + 0.3, IRON), { type: 'scoreLines', faces: sides4(g - h, z - h, g + h, z + h, 0, t - 0.1), dir: 'courses', pitch: 0.24, width: 0.018, out: 0.006, colour: '#7a4d3b' });
    }
    const inner = p + k * h, outer = q - k * h, m = (inner + outer) / 2, r = { colour: IRON, pitch: 0.13 };
    if (k > 0) out.push(...railing(at3(g, inner, 0.05), at3(g, m - 0.02, 0.05), 1.3, r), ...railing(at3(g, m + 0.02, 0.05), at3(g, outer, 0.05), 1.3, r));
    else out.push(...railing(at3(g + h, inner - 0.05, 0.05), at3(g + h + 2, inner - 0.05, 0.05), 1.3, r), ...railing(at3(g + h, outer + 0.05, 0.05), at3(g + h + 2, outer + 0.05, 0.05), 1.3, r));
    out.push(...railing(at3(g + h, u, 0.05), at3(g + h + 1.6, u, 0.05), 1.3, r));
  }
  TRELLISES.forEach(([x, z], n) => {
    const t = TRELLIS, h = 2.5, tip = 3.15, cs = [[-t, -t], [t, -t], [t, t], [-t, t]] as const;
    out.push({ type: 'crystal', colour: '#2b3121', corners: [...cs.flatMap(([u, v]) => [at3(x + u * 0.86, z + v * 0.86, 0.05), at3(x + u * 0.86, z + v * 0.86, h - 0.05)]), at3(x, z, tip - 0.25)] });
    out.push(...cs.map(([u, v]) => slab(x + u - 0.03, z + v - 0.03, x + u + 0.03, z + v + 0.03, 0, h, IRON)), slab(x - t - 0.03, z - t - 0.03, x + t + 0.03, z + t + 0.03, 0, 0.13, IRON), ...cs.flatMap(([u, v], i) => { const [p, q] = cs[(i + 1) % 4]!; return [strap(at3(x + u, z + v, h), at3(x + p, z + q, h), 0.05, 0.06, IRON), strap(at3(x + u, z + v, h), at3(x, z, tip), 0.05, 0.05, IRON), ...nearOnly([[0.06, h / 2], [h / 2, 0.06], [h / 2, h - 0.06], [h - 0.06, h / 2]].flatMap(([y0, y1]) => [strap(at3(x + u, z + v, y0!), at3(x + p, z + q, y1!), 0.03, 0.04, IRON)]))]; }));
    out.push(...nearOnly(range(170).map((i): RoofPart => { const f = (j: number): number => rand(i + n * 97, j), g = Math.floor(f(1) * 4), [u, v] = cs[g]!, [p, q] = cs[(g + 1) % 4]!, m = 0.1 + 0.8 * f(2), cc = ab(x + (u + (p - u) * m) * 0.88, z + (v + (q - v) * m) * 0.88), y = 0.15 + f(3) * 2.25, rr = 0.07 + 0.09 * f(4); return { type: 'crystal', colour: [LEAF, LEAF2, LEAF3][i % 3]!, corners: [...circle(cc, rr, 4, 6 * f(5)).map(([X, Z], j): CrystalPoint => [X, y - 0.05 + 0.1 * f(6 + j), Z]), [cc[0], y + 0.13, cc[1]], [cc[0], y - 0.13, cc[1]]] }; })));
  });
  return out;
};

const FENCE_GREY = '#666862';
const grounds = (): RoofPart[] => {
  const out: RoofPart[] = [], k = FENCE.half, t = FENCE.top, H = HEDGE;
  for (const [p, q] of FENCE.runs) {
    const l = Math.hypot(q[0] - p[0], q[1] - p[1]), n = Math.max(1, Math.round(l / 6)), on = (u: number): AB => [p[0] + ((q[0] - p[0]) * u) / l, p[1] + ((q[1] - p[1]) * u) / l], x = p[0] === q[0];
    const box = (u: number, half: number, y0: number, y1: number, colour: string): RoofPart => { const [a, b] = on(u); return slab(a - half, b - half, a + half, b + half, y0, y1, colour); };
    out.push(slab(Math.min(p[0], q[0]) - (x ? k : 0), Math.min(p[1], q[1]) - (x ? 0 : k), Math.max(p[0], q[0]) + (x ? k : 0), Math.max(p[1], q[1]) + (x ? 0 : k), 0, 0.08, FLAG));
    for (const i of range(n)) { const [u, v] = [on((i * l) / n), on(((i + 1) * l) / n)]; out.push(...railing(at3(u[0], u[1], 0.06), at3(v[0], v[1], 0.06), t - 0.06, { colour: FENCE_GREY, pitch: 0.13 })); }
    out.push(...range(n + 1).map((i) => box((i * l) / n, 0.04, 0, t + 0.06, FENCE_GREY)), ...nearOnly(range(Math.floor(l / 2.4)).map((i) => box((i + 0.5) * 2.4, 0.1, 1.0, 1.2, IRON))));
  }
  for (const b of [-1.7, 1.7]) out.push(slab(GATES.a - 0.09, b - 0.09, GATES.a + 0.09, b + 0.09, 0, 2.1, IRON));
  const m = 5, w = (H.a1 - H.a0) / m;
  out.push(...range(m).map((i) => slab(H.a0 + i * w, H.b0 + 0.03 * (i % 2), H.a0 + (i + 1) * w, H.b1 - 0.02 * (i % 3), 0, H.top - 0.04 * (i % 2), i % 2 ? '#4a4b2f' : '#4e4f32')));
  out.push(...nearOnly(range(420).map((i): RoofPart => {
    const f = (j: number): number => rand(i + 911, j), a = H.a0 + f(1) * (H.a1 - H.a0), up = f(2) > 0.55, b = up ? H.b0 + f(3) * (H.b1 - H.b0) : f(3) > 0.35 ? H.b0 : H.b1, y = up ? H.top - 0.02 : 0.1 + f(4) * 0.9, r = 0.08 + 0.08 * f(5), c = ab(a, b);
    return { type: 'crystal', colour: ['#565a38', LEAF2, '#5d5a3c'][i % 3]!, corners: [...circle(c, r, 4, 6 * f(6)).map(([x, z], j): CrystalPoint => [x, y + (j % 2 ? 0.05 : -0.05), z]), [c[0], y + 0.07, c[1]]] };
  })));
  return out;
};

const BUILT: RoofPart[] = [...wings(), ...arcade(), ...tower(TOWERS.north, -1), ...tower(TOWERS.south, 1), ...box(BOXES.north, -1), ...box(BOXES.south, 1), ...library(), ...porches(), ...courtyard(), ...grounds()];

const TOWER_AT = [ab(12, -24.7), ab(12, 24.4)], BOX_AT = [ab(-30, -34), ab(-29.5, 33.5)], ARCADE_AT = [ab(7, -10), ab(7, 0), ab(7, 10), ab(0, -26.5), ab(0, 26.5), ab(-5, -26.5), ab(-5, 26.5), ...SCREEN.posts.flatMap((a) => [ab(a, -24.9), ab(a, 24.9)])];
const LOW_AT = [...[...LIBRARY_TREADS, ...PORCH_TREADS].map(({ mass: { outline: [, , q] } }) => ab(q![0] - 0.08, q![1] - 0.3)), ab(22, 0), ab(22, -3.2), ab(18, 23.6), ab(18.5, -25), ...range(9).map((i) => ab(21.4, -4.6 - i * 1.92)), ...SEATS.map(([a, b]) => ab(a, b)), ab((SIGN.a0 + SIGN.a1) / 2, 0), ...FENCE.runs.map(([p, q]) => ab((p[0] + q[0]) / 2, (p[1] + q[1]) / 2)), ab((HEDGE.a0 + HEDGE.a1) / 2, (HEDGE.b0 + HEDGE.b1) / 2)];
const DARK_AT = [...TRELLISES.map(([a, b]) => ab(a, b)), ab(-16, POOL.b0 - 0.1), ab(-16, POOL.b1 + 0.1), ab(POOL.a0 - 0.1, 0), ab(POOL.a1 + 0.1, 0), ab(FOUNTAIN.a, FOUNTAIN.b), ab(FOUNTAIN.a, FOUNTAIN.b - FOUNTAIN.r - 0.12), ab(FOUNTAIN.a, FOUNTAIN.b + FOUNTAIN.r + 0.12)];
export default {
  osm: 'w10334994',
  name: 'Devonshire House',
  style: 'blank', wall: BRICK, roof: GRAVEL, trim: OAK, glass: GLASS, surface: 'brick', mortar: MORTAR,
  wallColours: [{ parts: TOWER_AT, colour: STUCCO, minLength: 0.05 }, { parts: BOX_AT, colour: DARK_BRICK, minLength: 0.05 }, { parts: ARCADE_AT, colour: RED, minLength: 0.05 }, { parts: LOW_AT, colour: GREY, minLength: 0.05 }, { parts: [...GATES.north, ...GATES.south].map((b) => ab(GATES.a, b)), colour: '#94604a', minLength: 0.05 }, { parts: DARK_AT, colour: IRON, minLength: 0.05 }],
  doors: [ab(20.95, -0.31), ab(ARCADE.front, -0.52), ab(TOWER.wall, 23.6), ab(TOWER.wall, -24.4)].map((wall) => ({ wall, width: 1, height: 2, shape: 'rect' as const })),
  roofParts: [...BUILT, ...joinery(), { type: 'stripWindows', windows: BIG, bar: 0.1, deep: 0.115, out: 0.055, glass: GLASS, colour: GOLDEN }, { type: 'stripWindows', windows: STEELS, bar: 0.055, deep: 0.1, out: 0.055, glass: BLUE, colour: STEEL }, { type: 'flecks', faces: PEBBLES, density: 90, size: 0.05, colours: ['#6f625d', '#b8aca5', '#7d6a63'], out: 0.01 }, ...LAMPS, ...grains()],
} satisfies BuildingProfile;
