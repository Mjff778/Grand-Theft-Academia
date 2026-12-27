import type { RoofPart } from '../../appearance/profile.ts';
import { BETWEEN, BIG, EAST, FLAT, LOW, NARROW, NORTH, RECESS, SECOND, side, SMALL, THIRD, TIMBER, WALL, WING, type AB, type P3 } from './falconer-hall-plan.ts';
import {
  AC, bar, brick, chimney, COPPER, FRONT, corbel, DECK, forward, GUTTER, gable, gutter, hull, lay, LEAD, MULLION, OAK, pipe, PLASTER, ridge, SASHES, SLATE, slab, slating, slope, STONE, timbered, TIMBER as WOOD, TIMBER_DARK, verge, WORN, type Edge,
} from './falconer-hall-pieces.ts';
import { nearOnly } from './near-only.ts';

const TOP = 11.8, EAVE = 7.15, BIG_TOP = 12.5;
const wall = (l: AB, r: AB) => side(l, r);
const edge = (half: number, foot: number, peak: number, level = 0.32): Edge => [[half, foot], [half - level, foot], [0, peak]];
const sheet = (a0: number, b0: number, a1: number, b1: number, y: number, h = 0.12): RoofPart[] => [slab(a0, b0, a1, b1, y, y + h, COPPER), slab(a0 + 0.06, b0 + 0.06, a1 - 0.06, b1 - 0.06, y + h - 0.02, y + h + 0.02, '#8aa79b')];

function east(): RoofPart[] {
  const E = wall([EAST, BIG.b0], [EAST, NORTH]), G = wall([BIG.a, BIG.b1], [BIG.a, BIG.b0]), S = wall([EAST, SMALL.b1], [EAST, SMALL.b0]), N = wall([NARROW.a, NARROW.b], [NARROW.a, BIG.b1]);
  const g = G.F.length / 2, c = S.F.length / 2, foot = 9.45, small = 10.05;
  const up = wall([BIG.a, BIG.b0], [11, BIG.b0]).F, down = wall([11, BIG.b1], [BIG.a, BIG.b1]).F, sN = wall([EAST, SMALL.b0], [10.6, SMALL.b0]).F, sS = wall([10.6, SMALL.b1], [EAST, SMALL.b1]).F;
  const south = wall([9.9, NARROW.b], [NARROW.a, NARROW.b]);
  return [
    hull(DECK, ...([[3.5, -9.1], [9.7, -9.1], [9.7, 5.2], [3.5, 5.2]] as const).flatMap(([a, b]): P3[] => [[a, b, WALL], [a, b, TOP]])), slab(9.55, NORTH + 0.3, 9.83, 5.1, TOP - 0.1, TOP + 0.05, COPPER),
    ...([[BIG.b0 + 0.02, SMALL.b1 + 0.02], [SMALL.b0 - 0.02, NORTH + 0.1]] as const).map(([b, d]) => slope([14.05, b, EAVE], [14.05, d, EAVE], [9.7, d, TOP], [9.7, b, TOP], EAVE - 0.13)), hull(SLATE, ...([[13.3, 7.9], [9.7, TOP], [13.3, 7.1], [9.7, 7.1]] as const).flatMap(([a, y]): P3[] => [[a, SMALL.b1 + 0.05, y], [a, SMALL.b0 - 0.05, y]])), ...gutter(E, BIG.b0, SMALL.b1, 0.55, EAVE), ...gutter(E, SMALL.b0, NORTH, 0.55, EAVE),
    slab(5, -7.7, 6.6, -6.6, TOP, TOP + 0.42, LEAD), slab(5.12, -7.58, 6.48, -6.72, TOP + 0.4, TOP + 0.48, '#c3cbcf'), slab(2.9, -0.45, 4.2, 1.3, TOP - 0.05, TOP + 0.2, '#64737e'), slab(1.1, -0.45, 2.92, 1.3, TOP - 0.3, TOP - 0.02, DECK),
    brick(G.F, 0, 2 * g, WALL, 8.1), ...gable(G.F, g, 8.1, edge(g + 0.14, 10.2, 13.3), edge(g + 0.14, 10.2, 13.3)), corbel(G.F, 0, -1, 8.12, 0.18), corbel(G.F, 2 * g, 1, 8.12, 0.18),
    brick(up, 0, 4.1, WALL, foot), brick(down, 0, 4.1, WALL, foot),
    slope([15, BIG.b0 - 0.32, foot], [9.7, BIG.b0 - 0.32, foot], [9.7, BIG.mid, BIG_TOP], [15, BIG.mid, BIG_TOP], foot - 0.14), slope([15, BIG.b1 + 0.32, foot], [9.2, BIG.b1 + 0.32, foot], [9.2, BIG.mid, BIG_TOP], [15, BIG.mid, BIG_TOP], foot - 0.14),
    slope([10.2, 9.35, EAVE], [5, 9.35, EAVE], [5, BIG.mid, TOP], [10.2, BIG.mid, TOP], EAVE - 0.1), ...ridge([[9.2, BIG.mid, BIG_TOP], [15, BIG.mid, BIG_TOP]]),
    bar(up, 0.1, 3.4, foot - 0.16, foot + 0.02, 0.42, GUTTER, 0.28), bar(down, 0.7, 4, foot - 0.16, foot + 0.02, 0.42, GUTTER, 0.28),
    brick(S.F, 0, 2 * c, WALL - 0.02, 8.6), ...gable(S.F, c, 8.6, edge(c + 0.12, 10.15, 11.9), edge(c + 0.12, 10.15, 11.9)), corbel(S.F, 0, -1, 8.62, 0.16), corbel(S.F, 2 * c, 1, 8.62, 0.16),
    brick(sN, 0, 2.9, WALL, small), brick(sS, 0, 2.9, WALL, small),
    slope([13.4, SMALL.b1 + 0.2, small], [10.3, SMALL.b1 + 0.2, small], [10.3, SMALL.mid, 11.45], [13.4, SMALL.mid, 11.45], small - 0.12), slope([13.4, SMALL.b0 - 0.2, small], [10.3, SMALL.b0 - 0.2, small], [10.3, SMALL.mid, 11.45], [13.4, SMALL.mid, 11.45], small - 0.12), ...ridge([[10.3, SMALL.mid, 11.45], [13.4, SMALL.mid, 11.45]]),
    slope([NARROW.a + 0.42, NARROW.b - 0.1, EAVE], [NARROW.a + 0.42, 7.6, EAVE], [12.2, 7.6, 10.1], [12.2, NARROW.b - 0.1, 10.1], EAVE - 0.13), slope([9.8, NARROW.b - 0.1, EAVE], [9.8, 7.6, EAVE], [12.2, 7.6, 10.1], [12.2, NARROW.b - 0.1, 10.1], EAVE - 0.13),
    ...gutter(N, NARROW.b - 0.2, BIG.b1, 0.42, EAVE), ...ridge([[12.2, 7.6, 10.1], [12.2, NARROW.b, 10.1]]), ...gable(south.F, 2.3, WALL, edge(2.25, 8, 10.55), edge(2.2, 8, 10.55)),
    ...dormer(12.75, 10.4, -9.85, -6.7, 8.3, 10.45, TIMBER_BOARD),
  ];
}
const TIMBER_BOARD = '#46322b';
function dormer(a1: number, a0: number, b0: number, b1: number, y0: number, y1: number, colour: string): RoofPart[] {
  const F = wall([a1, b1], [a1, b0]), l = F.F.length;
  FRONT.add(F.F, F.s(-6.88), F.s(-9.67), 8.8, 10.14, { n: 4, gap: 0.06, under: [3, 4], stone: 'none', ac: [0, 3] });
  return [slab(a0, b0, a1, b1, y0, y1, colour), bar(F.F, 0, l, 8.52, 8.64, 0.1, colour, 0), ...nearOnly([bar(F.F, 0.02, l - 0.02, 8.64, 8.69, 0.14, FRONT.tone.worn, 0), bar(F.F, 0, 0.11, y0, y1, 0.06, colour, 0), bar(F.F, l - 0.11, l, y0, y1, 0.06, colour, 0), bar(F.F, 0, l, y1 - 0.16, y1, 0.26, GUTTER, 0)]), ...sheet(a0 - 0.1, b0 - 0.2, a1 + 0.32, b1 + 0.2, y1, 0.07)];
}

function north(): RoofPart[] {
  const W = wall([LOW.a2, NORTH], [LOW.a2, -5.3]), N = wall([EAST, NORTH], [LOW.a2, NORTH]), m = -9.08;
  return [
    slope([LOW.a2 + 0.1, NORTH - 0.45, EAVE], [9.7, NORTH - 0.45, EAVE], [9.7, m, TOP], [LOW.a2 + 0.1, m, TOP], EAVE - 0.13), slope([LOW.a2 + 0.1, -4.95, EAVE + 0.1], [3.6, -4.95, EAVE + 0.1], [3.6, m, TOP], [LOW.a2 + 0.1, m, TOP], EAVE - 0.05),
    ...ridge([[LOW.a2, m, TOP], [9.6, m, TOP]]), ...gutter(N, 5.8, LOW.a2, 0.45, EAVE), ...gable(W.F, W.s(m), WALL, edge(W.s(m) + 0.02, 8.75, 12.25, 0.58), edge(W.F.length - W.s(m) + 0.02, 8.75, 12.25, 0.58)),
    slope([5.75, NORTH + 0.1, EAVE], [5.75, m, EAVE], [9.7, m, TOP], [9.7, NORTH + 0.1, TOP], EAVE - 0.1), ...gable(N.F, N.s(9.7), WALL, edge(3.45, 8.6, 12.25), edge(3.45, 8.6, 12.25)),
    slab(4.4, NORTH - 0.12, 6.35, NORTH + 1.4, WALL, 8.75, TIMBER_BOARD), ...sheet(4.3, NORTH - 0.3, 6.45, NORTH + 1.5, 8.75),
    slope([1.85, -5.2, EAVE], [1.85, -0.5, EAVE], [3.55, -0.5, TOP], [3.55, -5.2, TOP], EAVE - 0.12),
  ];
}

function middle(): RoofPart[] {
  const N = wall([1.9, -3], [-9, -3]), W = wall([-9, -3], [-9, 5.9]), rb = 1.4;
  const cross = (mid: number, half: number, peak: number, k: number): RoofPart[] => {
    const s = N.s(mid), foot = peak - half * 1.5, w = half - 0.16, F = N.F, over: P3[] = [[mid - half, rb - 0.1, foot], [mid + half, rb - 0.1, foot], [mid, rb - 0.1, peak], [mid - half, -2.95, foot], [mid + half, -2.95, foot], [mid, -2.95, peak]];
    SASHES.add(F, s - 0.62 + k, s + 0.62 + k, 8.95, 10.05, { n: 2, gap: 0.12, post: WOOD, under: [2, 3], stone: 'none' });
    lay(over[3]!, over[0]!, over[2]!, over[5]!); lay(over[4]!, over[1]!, over[2]!, over[5]!);
    return [
      slab(mid - w, -3, mid + w, 0.8, WALL, foot, PLASTER), ...timbered(F, [[s - w, WALL + 0.05], [s + w, WALL + 0.05], [s + w, foot + 0.1], [s, peak - 0.2], [s - w, foot + 0.1]], { rails: [WALL + 0.05, 8.7, 10.1], hole: [s - 0.62 + k, s + 0.62 + k, 8.95, 10.05] }),
      hull(SLATE, ...over, [mid - half, rb - 0.1, foot - 0.12], [mid + half, rb - 0.1, foot - 0.12], [mid - half, -2.95, foot - 0.12], [mid + half, -2.95, foot - 0.12]), ...[-1, 1].flatMap((d) => verge(F, [s, peak], [s + d * half, foot], -0.1, 0.42, WOOD, 0.22)), ...ridge([[mid, -3.4, peak], [mid, rb, peak]]),
    ];
  };
  return [
    slope([-8.95, -3.45, EAVE], [2, -3.45, EAVE], [2, rb, TOP], [-8.95, rb, TOP], EAVE - 0.13), slope([-8.95, 5.95, EAVE], [4.8, 5.95, EAVE], [4.8, rb, TOP], [-8.95, rb, TOP], EAVE - 0.13), ...ridge([[-9, rb, TOP], [4.8, rb, TOP]]),
    ...gable(W.F, 4.4, WALL, [[4.4, EAVE + 0.1], [0, 11.95]], [[4.45, EAVE + 0.1], [0, 11.95]], { cope: 0.1, out: 0.03 }), ...cross(-5.6, 1.85, 11.55, 0), ...cross(0.4, 1.95, 11.6, 0),
    hull(DECK, [-1.6, 5.2, WALL], [1.9, 5.2, WALL], [-1.6, BETWEEN + 0.1, WALL], [1.9, BETWEEN + 0.1, WALL], [-1.6, 5.2, 7.9], [1.9, 5.2, 7.9], [-1.6, BETWEEN + 0.1, 7.2], [1.9, BETWEEN + 0.1, 7.2]), slab(WING.a1, 7.2, SECOND.a0, RECESS - 0.25, WALL - 0.05, WALL + 0.08, DECK),
    brick(wall([WING.a1, RECESS], [SECOND.a0, RECESS]).F, 0, 2.9, WALL, 7.45), slab(WING.a1, RECESS - 0.32, SECOND.a0, RECESS + 0.05, 7.45, 7.56, STONE), slab(-4.55, 4, -3.75, 4.7, 9.75, 10.4, '#66808c'),
  ];
}

function garden(): RoofPart[] {
  const T = wall([THIRD.a0, THIRD.b], [THIRD.a1, THIRD.b]), S = wall([SECOND.a0, SECOND.b], [SECOND.a1, SECOND.b]), m = THIRD.mid, s = S.s(SECOND.mid), half = 2.7, foot = EAVE;
  SASHES.add(T.F, T.s(m) - 0.95, T.s(m) + 0.95, 9.2, 10.15, { n: 3, under: [2, 3] });
  SASHES.add(S.F, s - 0.85, s + 0.85, 8.35, 9.4, { n: 3, gap: 0.11, post: WOOD, under: [2, 3], stone: 'none' });
  return [
    slope([m - 2.85, THIRD.b - 0.1, foot], [m - 2.85, 1.5, foot], [m, 1.5, TOP], [m, THIRD.b - 0.1, TOP], foot - 0.1), slope([m + 2.85, THIRD.b - 0.1, foot], [m + 2.85, 1.5, foot], [m, 1.5, TOP], [m, THIRD.b - 0.1, TOP], foot - 0.1), ...ridge([[m, 1.5, TOP], [m, THIRD.b, TOP]]),
    ...gable(T.F, T.s(m), WALL, edge(T.s(m), 8.1, 12.45), edge(T.F.length - T.s(m), 8.1, 12.45)),
    slope([SECOND.mid - half, SECOND.b, foot], [SECOND.mid - half, 1.5, foot], [SECOND.mid, 1.5, TOP - 0.1], [SECOND.mid, SECOND.b, TOP - 0.1], foot - 0.12), slope([SECOND.mid + half, SECOND.b, foot], [SECOND.mid + half, 1.5, foot], [SECOND.mid, 1.5, TOP - 0.1], [SECOND.mid, SECOND.b, TOP - 0.1], foot - 0.12), ...ridge([[SECOND.mid, 1.5, TOP - 0.1], [SECOND.mid, 13.45, TOP - 0.1]]),
    ...timbered(S.F, [[0.02, 4.55], [S.F.length - 0.02, 4.55], [S.F.length - 0.02, EAVE], [s, TOP - 0.45], [0.02, EAVE]], { rails: [4.55, 6.98, 8.1, 9.45], hole: [s - 1.32, s + 1.32, 5.3, 6.8] }), ...[-1, 1].flatMap((d) => verge(S.F, [s, TOP - 0.1], [s + d * half, foot], -0.05, 0.98, WOOD)),
    slab(7.05, 6.7, 9.3, 8.55, EAVE, 9.05, TIMBER_BOARD), ...sheet(6.95, 6.55, 9.4, 8.75, 9.05),
  ];
}

function west(): RoofPart[] {
  const S = wall([WING.a0, WING.b1], [WING.a1, WING.b1]), N = wall([WING.a1, WING.b0], [WING.a0, WING.b0]), W = wall([WING.a0, TIMBER.b1], [WING.a0, WING.b1]), m = WING.mid, O = wall([-14.6, 5.5], [-14.6, 9.7]);
  const T = wall([TIMBER.a, TIMBER.b0], [TIMBER.a, TIMBER.b1]), t = T.s(TIMBER.mid), half = 2.7, peak = 9, foot = 6.1, J = { ...T.F }, w0 = t - 1.25, w1 = t + 1.2, front = 0.1;
  const D = wall([-8.75, 8.3], [-8.75, 7.15]), window = wall([SECOND.mid - 2, 6.4], [SECOND.mid - 2, 7.6]);
  SASHES.add(S.F, S.s(m) - 0.95, S.s(m) + 0.95, 8.95, 9.95, { n: 3, under: [2, 3] });
  SASHES.add(forward(J, front), w0, w1, 5.45, 6.4, { n: 4, gap: 0.09, post: OAK, under: [1, 1], stone: 'none', ac: 2, low: true, slight: true });
  SASHES.add(O.F, 1.98, 2.22, 8.9, 9.75, { stone: 'lintel', thin: true });
  SASHES.add(D.F, 0.15, 1, 7.75, 8.6, { n: 2, gap: 0.08, stone: 'none' });
  SASHES.add(window.F, 0.15, 1.05, 8.05, 8.9, { n: 2, gap: 0.08, stone: 'none' });
  const shaped: Edge = [[2.1, 8.05], [1.72, 8.05], [1.2, 8.75], [0.92, 9.6], [0.8, 10.05], [0, 10.95]];
  return [
    slope([-15.4, WING.b1 - 0.1, EAVE], [-15.4, WING.b0 + 0.1, EAVE], [m, WING.b0 + 0.1, TOP], [m, WING.b1 - 0.1, TOP], EAVE - 0.13), slope([-8.2, WING.b1 - 0.1, EAVE], [-8.2, WING.b0 + 0.1, EAVE], [m, WING.b0 + 0.1, TOP], [m, WING.b1 - 0.1, TOP], EAVE - 0.13), ...ridge([[m, WING.b0, TOP], [m, WING.b1, TOP]]),
    ...gutter(W, WING.b0, 6.1, 0.4, EAVE), ...gutter(W, 9.8, WING.b1 - 0.1, 0.4, EAVE),
    ...gable(S.F, S.s(m), WALL, edge(S.s(m) + 0.05, 8.2, 12.3), edge(S.F.length - S.s(m) + 0.05, 8.2, 12.3)), ...gable(N.F, N.s(m), 6.1, edge(N.s(m) - 0.35, 8.4, 12.2), edge(N.F.length - N.s(m) - 0.35, 8.4, 12.2)),
    ...gable(O.F, 2.1, WALL, shaped, shaped, { thick: 0.34 }), hull(COPPER, [-14.4, 5.7, 8.1], [-14.4, 9.5, 8.1], [-14.4, 7.6, 10.2], [-13, 7.6, 10.2], [-14, 5.7, 8.1], [-14, 9.5, 8.1]),
    slab(-11, 7.15, -8.75, 8.3, EAVE, 8.75, TIMBER_BOARD), ...sheet(-11, 7.05, -8.55, 8.4, 8.75, 0.1), slab(SECOND.mid - 2, 6.4, SECOND.mid - 0.8, 7.6, EAVE, 9, TIMBER_BOARD), ...sheet(SECOND.mid - 2.2, 6.3, SECOND.mid - 0.7, 7.7, 9, 0.1), slab(-9.25, 3.6, -7.95, 5.1, EAVE, 9.4, COPPER),
    ...timbered(J, [[-0.04, 4.42], [T.F.length + 0.04, 4.42], [T.F.length + 0.04, foot + 0.08], [t, peak - 0.35], [-0.04, foot + 0.08]], { out: front, pitch: 0.46, rails: [6.44], hole: [w0, w1, 5.3, 6.45], stud: 0.085 }),
    bar(J, -0.06, T.F.length + 0.06, 4.4, 4.7, front + 0.06, WOOD, 0), bar(J, w0 - 0.12, w1 + 0.12, 5.27, 5.44, front + 0.05, WOOD, 0), ...nearOnly([w0 - 0.1, w1 + 0.1].map((s) => bar(J, s - 0.09, s + 0.09, 5.3, 6.45, front + 0.045, WOOD, 0))),
    slab(TIMBER.a + 0.02, TIMBER.b0, -8.8, TIMBER.b1, TIMBER.top - 0.02, foot, PLASTER), ...side4(),
    slope([-16.2, TIMBER.mid - half, foot], [-7.6, TIMBER.mid - half, foot], [-7.6, TIMBER.mid, peak], [-16.2, TIMBER.mid, peak], foot - 0.14), slope([-16.2, TIMBER.mid + half, foot], [-8.8, TIMBER.mid + half, foot], [-8.8, TIMBER.mid, peak], [-16.2, TIMBER.mid, peak], foot - 0.14), ...ridge([[-17, TIMBER.mid, peak], [-8.8, TIMBER.mid, peak]]),
    ...[-1, 1].flatMap((d) => verge(J, [t, peak], [t + d * half, foot], -0.1, 0.82, OAK)), ...nearOnly([[-2.12, 6.28], [2.12, 6.28], [1.05, 7.42], [-1.05, 7.42]].map(([d, y]) => { const s = t + d!, p = (u: number, v: number, k: number) => J.at3(s + k, u, v); return { type: 'crystal', colour: TIMBER_DARK, corners: [-0.05, 0.05].flatMap((k) => [p(front, y! - 0.5, k), p(front, y!, k), p(0.7, y!, k), p(0.62, y! - 0.12, k), p(front + 0.12, y! - 0.5, k)]) } as RoofPart; })),
    slope([-15.35, 1.1, 6.3], [-15.35, WING.b0 + 0.05, 6.3], [-8.9, WING.b0 + 0.05, 8.8], [-8.9, 1.1, 8.8], 6.1), bar(W.F, 0.3, 2.65, 6.13, 6.32, 0.46, GUTTER, 0.32), ...pipe(W.F, 2.35, 0.9, 6.1),
  ];
}
function side4(): RoofPart[] { const F = wall([-9.8, TIMBER.b0], [TIMBER.a, TIMBER.b0]).F; return timbered(F, [[0.02, FLAT - 0.4], [F.length - 0.02, FLAT - 0.4], [F.length - 0.02, 5.98], [0.02, 5.98]], { pitch: 0.85, out: 0.03 }).concat(timbered(wall([TIMBER.a, TIMBER.b1], [WING.a0, TIMBER.b1]).F, [[0.02, TIMBER.top - 0.02], [1.18, TIMBER.top - 0.02], [1.18, 5.98], [0.02, 5.98]], { pitch: 0.55, out: 0.02 })); }

function chimneys(): RoofPart[] {
  const S = wall([9.9, NARROW.b], [NARROW.a, NARROW.b]).F, N = wall([EAST, NORTH], [LOW.a2, NORTH]).F, n0 = EAST - 10.75, n1 = EAST - 8.55;
  return [
    brick(S, 1.35, 3.25, 0, 9.5, { out: 0.62, depth: 0.7 }), S.solid([[1.3, 9.45], [3.3, 9.45], [2.95, 10.3], [1.65, 10.3]], -0.3, 0.6, WORN), ...chimney(11.75, 9.62, 12.65, 10.42, 9.4, 13.85, { pots: [[12.2, 10.02]], pot: 1.05, cut: 0.2 }),
    ...chimney(8.25, -1.55, 9.35, 0.75, 9.5, 14.25, { pots: [-1.22, -0.81, -0.4, 0.01, 0.42].flatMap((b): AB[] => [[8.52, b], [9.08, b]]), pot: 0.95, cut: 0.22 }), ...chimney(11.55, -6.75, 12.85, -5.45, 8, 13.25, { cut: 0.38 }),
    brick(N, n0, n1, 0, 10.6, { out: 0.5, depth: 0.6 }), N.solid([[n0 - 0.05, 10.55], [n1 + 0.05, 10.55], [n1 - 0.35, 11.5], [n0 + 0.35, 11.5]], -0.2, 0.55, WORN), ...chimney(9.1, -13.35, 10.2, -12.45, 10.5, 15, { pots: [[9.4, -12.9], [9.9, -12.9]], pot: 0.85, cut: 0.2 }),
    ...chimney(-1.85, 10.75, -0.3, 12.35, 0, 13.4, { cut: 0.35 }), ...chimney(6.45, 4.85, 7.55, 5.95, 9, 13.6, { pots: [[6.75, 5.15], [7.25, 5.15], [6.75, 5.65], [7.25, 5.65]] }),
    ...chimney(-12.5, 3.3, -10.95, 4.05, 9, 14.65, { plain: true, pots: [[-12.15, 3.68], [-11.7, 3.68], [-11.25, 3.68]], pot: 0.7 }), ...chimney(-8.35, 4.55, -7.3, 5.95, 8.4, 13.9, { pots: [[-7.82, 4.85], [-7.82, 5.25], [-7.82, 5.65]], pot: 0.7 }),
    ...chimney(-14.5, -4.38, -12.8, -3.4, 4.6, 11.4, { plain: true, pots: [[-14.05, -3.9], [-13.3, -3.9]], pot: 0.75 }), ...nearOnly([hull(WORN, ...([[-13.55, 10.15], [-12.85, 10.15], [-12.85, 10.85], [-13.55, 10.85]] as const).flatMap(([a, y]): P3[] => [[a, -4.42, y], [a, -4.2, y]])), hull('#3f5552', ...([[-13.45, 10.27], [-12.97, 10.27], [-12.97, 10.73], [-13.45, 10.73]] as const).flatMap(([a, y]): P3[] => [[a, -4.44, y], [a, -4.2, y]]))]),
  ];
}
const plant = (): RoofPart[] => [slab(-8, -11.3, -6.9, -10, 4.7, 5.15, AC), slab(-8, -9.4, -7, -7.1, 4.8, 5.1, AC), slab(-7.05, -7.6, -3.9, -7.05, 4.8, 5.1, AC), slab(-5.6, -10.7, -4.6, -9.4, 4.7, 5.3, AC), slab(-4.55, -10.5, -2, -9.4, 4.7, 5.3, AC), slab(-10.9, -5.75, -9.1, -5.05, 4.7, 5.15, AC), ...nearOnly([slab(-7.6, -10, -7.4, -9.45, 4.9, 5.1, AC), slab(-2.9, -8.9, -2.4, -8.4, 4.7, 5.1, MULLION)])];

export const roofs = (): RoofPart[] => [...east(), ...north(), ...middle(), ...garden(), ...west(), ...chimneys(), ...plant(), slating()];
