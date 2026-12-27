import type { CrystalPoint } from '../appearance/parts/crystal.ts';
import type { ReliefBar } from '../appearance/parts/relief-panels.ts';
import type { BuildingProfile, LocalXZ, RoofPart } from '../appearance/profile.ts';
import { lettering } from './kit/lettering.ts';
import { nearOnly } from './kit/near-only.ts';
import {
  ab, COPING, crescent, DECK, DOCK, DOCK_PLAN, EAST, FRONT, HOUSE, LANE_CUT, PATH, PLAIN, PLAIN_COPING, SEAM, SOUTH, TALL, wall, yard, YARD_CUTS, YARD_LENGTH, type AB,
} from './kit/south-borden-building-plan.ts';
import { archOutline, circle, loft, type Face } from './kit/stonework.ts';


const BRICK = '#5d463a', DARK_BRICK = '#4c3b32', GROOVE = '#2f2520', FACTORY = '#77604f', MORTAR = '#6f5f54', PALE_BRICK = '#8a6c58', ORANGE = '#7d5340', RED_PAINT = '#73402f';
const BROWNSTONE = '#7c5c4e', SILL = '#8a8071', PAINT = '#944b33', RED = '#69322b', SKIRT = '#b99f95', SKIRT_LINE = '#8f756b', COPE = '#45474a', STONE = '#8d877b';
const TEAL = '#2c4541', SASH = '#33443c', STEEL = '#4d6147', GREEN = '#47614f', GLASS = '#3b464a', IRON = '#1c1d1e', MEMBRANE = '#8b8f92', CONCRETE = '#97938a', YELLOW = '#c79a2c', DARK = '#211e1c';
const HOUSE_RED = '#a3483b', UNIT = '#c9c7c0', LEAF = '#465033', LEAF2 = '#504f36', LEAF3 = '#3b452e', SIGN = '#1f3274', WHITE = '#cfcfcb';

type Range = readonly [number, number];
const range = (k: number): number[] => Array.from({ length: k }, (_, i) => i);
const box = (s: number, w: number, y0: number, y1: number): Range[] => [[s - w / 2, y0], [s + w / 2, y0], [s + w / 2, y1], [s - w / 2, y1]];
const bar = (F: Face, s0: number, s1: number, y0: number, y1: number, out: number, colour: string, from = -0.05): RoofPart & { type: 'crystal' } => F.solid([[s0, y0], [s1, y0], [s1, y1], [s0, y1]], from, out, colour);
const prism = (at: readonly AB[], y0: number, y1: number, colour: string): RoofPart => ({ type: 'block', outline: at.map(ab2), y: y0, height: y1 - y0, colour });
function ab2([a, b]: AB): LocalXZ { return ab(a, b); }
const slab = (a0: number, b0: number, a1: number, b1: number, y0: number, y1: number, colour: string): RoofPart => prism([[a0, b0], [a1, b0], [a1, b1], [a0, b1]], y0, y1, colour);
const lines = (F: Face, pts: readonly Range[], t: number, dir: 'courses' | 'ribs', pitch: number, width: number, colour: string, start = 0): RoofPart =>
  ({ type: 'scoreLines', faces: [pts.map(([s, y]) => F.at3(s, t, y))], dir, pitch, width, colour, start, out: 0.012 });
const strut = (F: Face, [s0, t0, y0]: CrystalPoint, [s1, t1, y1]: CrystalPoint, w: number, colour = IRON): RoofPart => {
  const h = w / 2, steep = Math.abs(y1 - y0) > Math.max(Math.abs(s1 - s0), Math.abs(t1 - t0)) * 1.5;
  const ring = (s: number, t: number, y: number): CrystalPoint[] => (steep ? [[-h, -h], [h, -h], [h, h], [-h, h]].map(([p, q]) => F.at3(s + p!, t + q!, y))
    : Math.abs(t1 - t0) > Math.abs(s1 - s0) ? [[-h, -h], [h, -h], [h, h], [-h, h]].map(([p, q]) => F.at3(s + p!, t, y + q!)) : [[-h, -h], [h, -h], [h, h], [-h, h]].map(([p, q]) => F.at3(s, t + p!, y + q!)));
  return { type: 'crystal', colour, corners: [...ring(s0, t0, y0), ...ring(s1, t1, y1)] };
};

const course = (u0: number, u1: number, y0: number, y1: number, out: number, colour: string, o: { brick?: boolean; deep?: number; open?: boolean } = {}): RoofPart =>
  ({ type: 'wallCourse', path: FRONT.cut(u0, u1, out), y: y0, height: y1 - y0, depth: out + (o.deep ?? 0.05), colour, ...(o.brick ? { surface: 'brick', mortar: MORTAR } : {}), ...(o.open ? { closed: false } : {}) });
const K = FRONT.knots, L = FRONT.length;
const stretch = (i: number): Face => wall(PATH[i]!, PATH[i + 1]!, [2, 2]);
const TOWER = 0, NORTH = 3, MIDDLE = 5, SOUTH_END = 7, STREET = 12, mid = (i: number): number => (K[i]! + K[i + 1]!) / 2;
const PITCH = 4.4, BAYS = [mid(NORTH), mid(MIDDLE) - PITCH, mid(MIDDLE), mid(MIDDLE) + PITCH, mid(SOUTH_END), mid(STREET)] as const;
const Y = { plinth: 1.52, belt: 5.06, beltTop: 5.7, string: [6.46, 6.62], cornice: 12.78, corniceTop: 13.38, skirt: [13.78, 14.72] } as const;
const ARCH = { w: 2.64, sill: 2.3, h: 2.34 } as const, SPRING = ARCH.sill + ARCH.h - ARCH.w / 2, FAN = 2.08;
const FIRST = { sill: 6.76, h: 2.1 } as const, TOP = { sill: 10.56, h: 1.72 } as const, TRIPLE = 2.16;
const JOINTS = range(6).map((i) => 1.8 + 0.57 * i), JOINT = 0.07;

const between = (half: number): Range[] => { const cuts = [0, ...BAYS.flatMap((u) => [u - half, u + half]), L]; return range(BAYS.length + 1).map((i): Range => [cuts[2 * i]!, cuts[2 * i + 1]!]); };
const rustication = (): RoofPart[] => {
  const edges = [Y.plinth, ...JOINTS, Y.belt], half = (y: number, y1: number): number => (y1 < 2.1 ? 0 : y < 2.3 ? 1.44 : y < SPRING - 0.1 ? ARCH.w / 2 + 0.01 : Math.sqrt(FAN * FAN - (y - SPRING) ** 2));
  const rows = range(edges.length - 1).map((i): Range => [edges[i]! + (i ? JOINT / 2 : 0), edges[i + 1]! - (i < edges.length - 2 ? JOINT / 2 : 0)]);
  const at = (h: number): Range[] => (h === 0 ? [[0, L]] : between(h));
  return [
    ...rows.flatMap(([y0, y1]) => at(half(y0, y1)).map(([u0, u1]) => course(u0, u1, y0, y1, 0.06, DARK_BRICK, { brick: true }))),
    ...JOINTS.flatMap((y) => at(half(y, y + 0.1)).map(([u0, u1]) => course(u0, u1, y - JOINT / 2 - 0.01, y + JOINT / 2 + 0.01, 0.012, GROOVE, { open: true }))),
  ];
};
const fan = (F: Face, s: number): RoofPart[] => {
  const n = 15, r = ARCH.w / 2, out = (q: number): number => Math.min(FAN, (Y.belt - SPRING) / Math.max(0.01, Math.sin(q)));
  return nearOnly(range(n).flatMap((i): RoofPart[] => {
    const q0 = (Math.PI * (i + 0.06)) / n, q1 = (Math.PI * (i + 0.94)) / n, p = (g: number, q: number): Range => [s - g * Math.cos(q), SPRING + g * Math.sin(q)];
    return [F.solid([p(r, q0), p(r, q1), p(out(q1), q1), p(out(q0), q0)], -0.02, 0.065, i % 3 === 1 ? '#54433a' : DARK_BRICK), ...(i ? [F.solid([p(r, q0), p(r, q0 - (0.12 * Math.PI) / n), p(out(q0), q0 - (0.12 * Math.PI) / n), p(out(q0), q0)], -0.02, 0.012, GROOVE)] : [])];
  }));
};
const archSill = (F: Face, s: number): RoofPart => bar(F, s - 1.42, s + 1.42, ARCH.sill - 0.18, ARCH.sill, 0.13, SILL);
const archWindow = (F: Face, s: number, cooler: number): RoofPart[] => {
  const head = archOutline(s, SPRING + 0.08, ARCH.w - 0.08, SPRING + 0.08, ARCH.w / 2 - 0.08, 8), y = SPRING;
  return [
    archSill(F, s), bar(F, s - ARCH.w / 2, s + ARCH.w / 2, y - 0.05, y + 0.07, -0.12, TEAL, -0.31), ...[-0.44, 0.44].map((d) => bar(F, s + d - 0.05, s + d + 0.05, ARCH.sill, y + 1.2, -0.14, TEAL, -0.31)),
    lines(F, head, -0.27, 'ribs', 0.44, 0.035, TEAL), lines(F, head, -0.268, 'courses', 0.38, 0.035, TEAL, (y + 0.45) % 0.38),
    ...nearOnly([...[-1, 1].map((k) => bar(F, s + k * (ARCH.w / 2 - 0.05) - 0.05, s + k * (ARCH.w / 2 - 0.05) + 0.05, ARCH.sill, y, -0.2, TEAL, -0.31)), bar(F, s - ARCH.w / 2, s + ARCH.w / 2, ARCH.sill, ARCH.sill + 0.09, -0.2, TEAL, -0.31)]), ...box3(F, s + cooler, ARCH.sill + (Math.abs(cooler) > 0.5 ? 0.1 : 1.05)),
  ];
};
const blind = (F: Face, s: number, colour: string): RoofPart[] => {
  const outline = archOutline(s, ARCH.sill, ARCH.w - 0.02, SPRING, ARCH.w / 2 - 0.01, 10);
  return [archSill(F, s), F.solid(outline, -0.05, 0.035, colour), lines(F, outline, 0.036, 'courses', 0.075, 0.012, colour === ORANGE ? '#6b4735' : '#3f332d'), ...nearOnly(range(10).map((i) => { const q0 = (Math.PI * i) / 10, q1 = (Math.PI * (i + 1)) / 10, r = ARCH.w / 2, p = (g: number, q: number): Range => [s - g * Math.cos(q), SPRING + g * Math.sin(q)]; return F.solid([p(r - 0.05, q0), p(r - 0.05, q1), p(r + 0.02, q1), p(r + 0.02, q0)], 0, 0.05, GROOVE); }))];
};
function box3(F: Face, s: number, y: number): RoofPart[] { return nearOnly([bar(F, s - 0.32, s + 0.32, y, y + 0.42, 0.22, '#c3c1b9', -0.25), bar(F, s - 0.27, s + 0.27, y + 0.05, y + 0.37, 0.235, '#5b5d5d', 0.2)]); }
const triple = (F: Face, s: number, { sill, h }: { sill: number; h: number }, hood: boolean, cooler = 0): RoofPart[] => {
  const x = TRIPLE / 2, head = sill + h, posts = [-0.47, 0.47], lights: Range[] = [[-x, -0.57], [-0.37, 0.37], [0.57, x]];
  return [
    ...posts.map((d) => bar(F, s + d - 0.1, s + d + 0.1, sill, head, 0.03, BROWNSTONE, -0.31)), ...[-1, 1].map((k) => bar(F, s + k * (x + 0.1) - 0.11, s + k * (x + 0.1) + 0.11, sill - 0.1, head, 0.1, BROWNSTONE)),
    bar(F, s - x - 0.21, s + x + 0.21, head - 0.01, head + (hood ? 0.36 : 0.17), 0.1, BROWNSTONE),
    ...(hood ? [bar(F, s - x - 0.34, s + x + 0.34, head + 0.36, head + 0.5, 0.26, PAINT), ...nearOnly([bar(F, s - x - 0.27, s + x + 0.27, head + 0.27, head + 0.36, 0.17, BROWNSTONE)])] : [bar(F, s - x - 0.27, s + x + 0.27, sill - 0.17, sill, 0.16, SILL)]),
    ...nearOnly(lights.flatMap(([p, q]) => [bar(F, s + p, s + q, sill + h * 0.48, sill + h * 0.48 + 0.07, -0.18, SASH, -0.31), bar(F, s + p, s + q, sill, sill + 0.07, -0.18, SASH, -0.31), bar(F, s + p, s + p + 0.05, sill, head, -0.2, SASH, -0.31), bar(F, s + q - 0.05, s + q, sill, head, -0.2, SASH, -0.31)])),
    ...(cooler ? box3(F, s, cooler > 1 ? head - 0.46 : sill + 0.06) : []),
  ];
};
const HALF = 1.72;
const piers = (): RoofPart[] => {
  const runs: Range[] = [[0.9, BAYS[0] - HALF], ...range(4).map((i): Range => [BAYS[i]! + HALF, BAYS[i + 1]! - HALF]), [BAYS[4] + HALF, K[11]! - 0.05], [K[12]! - 0.3, BAYS[5] - HALF], [BAYS[5] + HALF, K[14]! + 0.62]];
  const bead = (F: Face, s: number): RoofPart => bar(F, s - 0.05, s + 0.05, 6.64, Y.cornice, 0.125, '#523f36', 0.02);
  const bracket = (F: Face, s: number): RoofPart[] => [bar(F, s - 0.32, s + 0.32, 12.32, Y.cornice, 0.17, BRICK, 0.02), ...[-0.22, 0, 0.22].map((d) => bar(F, s + d - 0.055, s + d + 0.055, 12.2, 12.33, 0.15, DARK_BRICK, 0.02))];
  const dress = (i: number, at: readonly number[], beads: readonly number[]): RoofPart[] => { const F = stretch(i); return nearOnly([...at.flatMap((s) => bracket(F, s)), ...beads.map((s) => bead(F, s))]); };
  const w = K[4]! - K[3]!, m = (K[6]! - K[5]!) / 2, b = K[13]! - K[12]!;
  return [
    ...runs.map(([p, q]) => course(p, q, 6.62, Y.cornice + 0.02, 0.07, BRICK, { brick: true, open: true })),
    ...dress(NORTH, [0.9, w - 0.9], [0.38, 1.4, w - 1.4, w - 0.38]), ...dress(SOUTH_END, [0.9, w - 0.95], [0.38, 1.4, w - 1.42, w - 0.4]), ...dress(MIDDLE, [m - PITCH / 2, m + PITCH / 2, m - PITCH * 1.5 + 0.35, m + PITCH * 1.5 - 0.35], [-1, 1].flatMap((k) => [m + k * (PITCH / 2 - 0.42), m + k * (PITCH / 2 + 0.42)])),
    ...dress(STREET, [0.92, b - 0.92], [0.4, 1.36, b - 1.36, b - 0.4]), ...dress(14, [0.35], []), ...dress(TOWER, [0.72, 4.0], [0.3, 1.2, 3.55, 4.4]),
  ];
};
const EGG: ReliefBar[] = [[0.02, 0.02, 0.13, 0.16, 0.035]], DROP: ReliefBar[] = [[0.02, 0, 0.1, 0.08, 0.03]];
const mouldings = (): RoofPart[] => {
  const turn = K[10]!, each = (f: (from: LocalXZ, to: LocalXZ, i: number) => RoofPart, out: number): RoofPart[] => range(PATH.length - 1).map((i) => f(FRONT.at(K[i]!, out), FRONT.at(K[i + 1]!, out), i));
  return [
    course(0, L, Y.plinth - 0.1, Y.plinth, 0.085, DARK_BRICK),
    course(0, L, Y.belt, 5.28, 0.1, RED), course(0, L, 5.28, 5.48, 0.14, DARK_BRICK), course(0, L, 5.48, 5.6, 0.24, RED), course(0, L, 5.6, Y.beltTop, 0.2, DARK_BRICK),
    course(0, turn, Y.string[0], Y.string[1], 0.13, PAINT), course(turn, L, Y.string[0], Y.string[1], 0.13, '#6b4f41'),
    course(0, L, Y.cornice, 13.0, 0.13, RED), course(0, L, 13.0, 13.09, 0.17, '#5b3a32'), course(0, L, 13.09, 13.29, 0.2, DARK_BRICK), course(0, L, 13.29, Y.corniceTop, 0.32, '#5a463c'),
    course(0, L, Y.corniceTop, Y.skirt[0] + 0.02, 0.1, '#69513f', { brick: true, open: true }), course(0, L, Y.skirt[0], Y.skirt[1], 0.2, SKIRT), course(0, L, TALL - 0.08, COPING, 0.17, COPE, { deep: 0.44 }),
    ...each((from, to) => ({ type: 'reliefPanels', from, to, y: 13.09, width: 0.17, panels: [EGG], colour: '#5f4a3f' }), 0.2), ...each((from, to) => ({ type: 'reliefPanels', from, to, y: 5.33, width: 0.13, panels: [DROP], colour: '#5f473d' }), 0.14),
    ...each((p, q) => ({ type: 'scoreLines', faces: [[[p[0], Y.skirt[0], p[1]], [q[0], Y.skirt[0], q[1]], [q[0], Y.skirt[1], q[1]], [p[0], Y.skirt[1], p[1]]]], dir: 'ribs', pitch: 0.2, width: 0.06, colour: SKIRT_LINE, out: 0.012 }), 0.2),
  ];
};
const cellar = (F: Face, at: readonly number[]): RoofPart[] => nearOnly(at.flatMap((s) => [bar(F, s - 0.47, s + 0.47, 0.5, 1.1, 0.02, DARK), bar(F, s - 0.55, s + 0.55, 1.1, 1.24, 0.05, '#6b5f54'), bar(F, s - 0.55, s + 0.55, 0.41, 0.5, 0.07, '#6b5f54')]));
const fronts = (): RoofPart[] => {
  const N = stretch(NORTH), M = stretch(MIDDLE), S = stretch(SOUTH_END), G = stretch(STREET), n = N.length / 2, m = M.length / 2, s = S.length / 2, g = G.length / 2, T = stretch(TOWER), t = T.length / 2;
  return [
    ...rustication(), ...mouldings(), ...piers(),
    ...[[N, n], [M, m - PITCH], [M, m], [M, m + PITCH], [S, s], [G, g]].flatMap(([F, at]) => fan(F as Face, at as number)),
    ...archWindow(N, n, 0.42), ...archWindow(M, m - PITCH, 0.85), ...archWindow(M, m, 0.86), ...blind(M, m + PITCH, '#554237'), ...blind(S, s, ORANGE), ...blind(G, g, ORANGE),
    ...triple(N, n, FIRST, true, 1), ...triple(N, n, TOP, false, 2), ...triple(M, m - PITCH, FIRST, true), ...triple(M, m, FIRST, true), ...triple(M, m + PITCH, FIRST, true), ...triple(M, m - PITCH, TOP, false), ...triple(M, m, TOP, false), ...triple(M, m + PITCH, TOP, false, 1),
    ...triple(S, s, FIRST, true), ...triple(S, s, TOP, false), ...triple(G, g, FIRST, true), ...triple(G, g, TOP, false),
    ...[-1, 1].map((k) => bar(T, t + k * 0.67 - 0.11, t + k * 0.67 + 0.11, TOP.sill - 0.05, TOP.sill + 1.82, 0.1, BROWNSTONE)), bar(T, t - 0.78, t + 0.78, TOP.sill + 1.8, TOP.sill + 1.98, 0.1, BROWNSTONE), bar(T, t - 0.84, t + 0.84, TOP.sill - 0.17, TOP.sill, 0.16, SILL),
    ...nearOnly([bar(T, t - 0.56, t + 0.56, 11.43, 11.51, -0.18, SASH, -0.31), ...[-1, 1].map((k) => bar(T, t + k * 0.53 - 0.03, t + k * 0.53 + 0.03, TOP.sill, 12.36, -0.2, SASH, -0.31))]),
    ...cellar(N, [n - 0.75, n + 0.75]), ...cellar(M, [-PITCH, 0, PITCH].flatMap((d) => [m + d - 0.72, m + d + 0.72])), ...cellar(S, [s - 0.75, s + 0.75]),
  ];
};

const cellarDoor = (): RoofPart[] => {
  const G = stretch(STREET), s = 2.35, rail = (p: CrystalPoint, q: CrystalPoint): RoofPart => strut(G, p, q, 0.045), W = 1.32;
  return [
    bar(G, s - 0.72, s + 0.72, 0, 1.36, 0.1, CONCRETE), bar(G, s - 0.52, s + 0.52, 0.02, 1.22, 0.125, '#2a5f86'), ...nearOnly([bar(G, s - 0.44, s + 0.44, 0.35, 1.05, 0.14, '#3f7899'), bar(G, s - 0.35, s + 0.35, 0.62, 0.86, 0.15, '#c9d3d6')]),
    ...nearOnly(range(8).map((i) => bar(G, i ? s + 0.72 + (i - 1) * 0.3 : s - 0.95, s + 0.72 + i * 0.3, 0, 0.02 + i * 0.002, W, ['#2b2927', '#393633', '#474440', '#55524d', '#64605a', '#736f68', '#827e76', '#8f8b83'][i]!))),
    bar(G, s - 1.1, s + 2.9, 0, 0.14, W + 0.16, CONCRETE, W), bar(G, s - 1.1, s - 0.95, 0, 0.14, W, CONCRETE),
    ...[s - 1.02, s + 0.4, s + 1.7, s + 2.82].map((p) => rail([p, W + 0.08, 0], [p, W + 0.08, 1.08])), rail([s - 1.02, W + 0.08, 1.06], [s + 2.84, W + 0.08, 1.06]), rail([s - 1.02, 0, 1.06], [s - 1.02, W + 0.1, 1.06]), rail([s - 1.02, 0.04, 0], [s - 1.02, 0.04, 1.08]),
    ...nearOnly([rail([s - 1.02, W + 0.08, 0.6], [s + 2.84, W + 0.08, 0.6]), rail([s - 1.02, 0, 0.6], [s - 1.02, W + 0.1, 0.6]), bar(G, s - 0.16, s + 0.16, 1.95, 2.13, 0.34, '#d8d5cb'), bar(G, 4.72, 5.0, 2.3, 2.75, 0.13, '#bfc2c2')]),
  ];
};

interface Wide { sill: number; h: number; w: number }
const D_TOP: Wide = { sill: 10.66, h: 2.36, w: 4.36 }, D_FIRST: Wide = { sill: 7.48, h: 1.86, w: 4.36 }, LANE_TOP: Wide = { sill: 10.66, h: 2.2, w: 3.25 }, LANE_FIRST: Wide = { sill: 7.42, h: 1.86, w: 3.25 };
const factoryWindow = (F: Face, s: number, { sill, h, w }: Wide, o: { cols?: number; stone?: boolean } = {}): RoofPart[] => {
  const x = w / 2, side = w * 0.16, cols = o.cols ?? 3, pane = (w - 2 * side) / cols, all = box(s, w - 0.04, sill + 0.03, sill + h - 0.03);
  return [
    ...nearOnly(range(cols + 1).map((i) => s - x + side + i * pane).map((u) => bar(F, u - 0.045, u + 0.045, sill, sill + h, -0.19, STEEL, -0.31))), lines(F, box(s, w - 2 * side, sill + 0.03, sill + h - 0.03), -0.27, 'ribs', pane / 3, 0.032, STEEL), lines(F, all, -0.268, 'courses', h / 5, 0.032, STEEL, sill % (h / 5)),
    ...nearOnly([...[-1, 1].flatMap((k) => [bar(F, s + k * (x - side / 2) - side / 2, s + k * (x - side / 2) + side / 2, sill + h * 0.62, sill + h * 0.62 + 0.09, -0.18, STEEL, -0.31), bar(F, s + k * (x - 0.03) - 0.035, s + k * (x - 0.03) + 0.035, sill, sill + h, -0.2, STEEL, -0.31)]), ...[sill, sill + h - 0.07].map((y) => bar(F, s - x, s + x, y, y + 0.07, -0.2, STEEL, -0.31))]),
    bar(F, s - x - 0.12, s + x + 0.12, sill - 0.13, sill, 0.1, o.stone === false ? '#6d5a4c' : SILL),
    ...nearOnly([bar(F, s - x - 0.12, s + x + 0.12, sill + h, sill + h + 0.2, 0.05, '#6c5648'), lines(F, box(s, w + 0.24, sill + h, sill + h + 0.2), 0.052, 'ribs', 0.075, 0.014, '#8c7a6b')]),
  ];
};
const pier = (F: Face, s0: number, s1: number, top = 13.45, from = 0, colour = FACTORY): RoofPart[] => [
  { type: 'wallCourse', path: [F.at(s0, 0.13), F.at(s1, 0.13)], y: from, height: top - from, depth: 0.18, colour, surface: 'brick', mortar: '#8f7f70', closed: false }, bar(F, s0 - 0.03, s1 + 0.03, top, top + 0.14, 0.18, STONE),
];
const cope = (points: readonly AB[]): RoofPart => ({ type: 'wallCourse', path: outward(points), y: PLAIN - 0.05, height: PLAIN_COPING - PLAIN + 0.05, depth: 0.5, colour: COPE });
function outward(points: readonly AB[]): LocalXZ[] {
  const [p, q, r, s] = points as readonly [AB, AB, AB, AB]; return [ab(p[0], p[1] + 0.1), ab(q[0] + 0.1, q[1] + 0.1), ab(r[0] + 0.1, r[1] - 0.1), ab2([s[0], s[1] - 0.1])];
}
const streetBay = (): RoofPart[] => {
  const F = wall([SEAM, SOUTH], [EAST, SOUTH], [2, 2]), s = F.length / 2, base = Y.plinth;
  return [
    ...pier(F, 0, 1.08), ...pier(F, F.length - 1.08, F.length + 0.13), ...pier(stretch(14), 2.92, 3.38, 10.2),
    ...factoryWindow(F, s, D_TOP, { stone: false }), ...factoryWindow(F, s, D_FIRST, { stone: false }),
    bar(F, s - 2.26, s + 2.26, 2.8, 4.8, 0.025, PALE_BRICK), lines(F, box(s, 4.52, 2.8, 4.8), 0.027, 'courses', 0.075, 0.012, '#7f6654'), bar(F, s - 2.4, s + 2.4, 2.66, 2.8, 0.13, SILL), ...nearOnly([bar(F, s - 2.3, s + 2.3, 4.78, 4.86, 0.035, '#5f4f43')]),
    ...nearOnly([
      bar(F, 0, F.length, base - 0.09, base, 0.035, '#6e5b4e'), lines(F, box(s, F.length, base - 0.09, base), 0.037, 'ribs', 0.08, 0.02, '#8f7f70'),
      bar(F, 1.48, 2.84, 0.5, 1.05, 0.02, '#3b322c'), bar(F, 1.4, 2.94, 0.36, 0.5, 0.09, SILL), bar(F, 0.03, 0.9, 2.86, 4.26, 0.16, WHITE), bar(F, 0.03, 0.9, 3.98, 4.26, 0.165, '#b8322b'), F.solid(circleOn(0.465, 3.6, 0.34, 12), 0.16, 0.17, '#a92e2a'), F.solid(circleOn(0.465, 3.6, 0.28, 12), 0.16, 0.178, WHITE),
      bar(F, 0.26, 0.66, 3.5, 3.62, 0.186, DARK), F.solid([[0.3, 3.66], [0.5, 3.86], [0.6, 3.76], [0.42, 3.6]], 0.16, 0.186, DARK), bar(F, 0.12, 0.8, 3.06, 3.16, 0.172, DARK), bar(F, 0.22, 0.7, 2.93, 3.01, 0.172, DARK),
      bar(F, 6.92, 7.18, 1.98, 2.7, 0.142, '#d9d8d2'),
    ]),
    bar(F, 4.7, 5.62, 0, 1.5, 0.05, '#b0aa9b'), bar(F, 4.8, 5.52, 0.02, 1.4, 0.065, '#8c8371'),
    ...nearOnly([bar(stretch(14), 1.16, 1.86, 0.4, 0.98, 0.03, DARK), bar(stretch(14), 1.06, 1.96, 0.98, 1.08, 0.06, STONE)]),
  ];
};
function circleOn(s: number, y: number, r: number, n: number): Range[] { return range(n).map((i): Range => [s + r * Math.cos((2 * Math.PI * i) / n), y + r * Math.sin((2 * Math.PI * i) / n)]); }

const landing = (F: Face, s0: number, s1: number, t0: number, t1: number, y: number, ends: readonly ('left' | 'right')[] = [], gap?: Range): RoofPart[] => {
  const top = y + 1.02, side = (p: CrystalPoint, q: CrystalPoint): RoofPart[] => [
    ...nearOnly([strut(F, [p[0], p[1], y + 0.14], [q[0], q[1], y + 0.14], 0.03), strut(F, [p[0], p[1], y + 0.14], [q[0], q[1], top], 0.022), strut(F, [p[0], p[1], top], [q[0], q[1], y + 0.14], 0.022), strut(F, [p[0], p[1], y], [p[0], p[1], top], 0.04), strut(F, [q[0], q[1], y], [q[0], q[1], top], 0.04)]),
  ];
  const n = Math.max(1, Math.round((s1 - s0) / 0.9)), runs = range(n).map((i): Range => [s0 + ((s1 - s0) * i) / n, s0 + ((s1 - s0) * (i + 1)) / n]).filter(([p, q]) => !gap || q < gap[0] + 0.05 || p > gap[1] - 0.05);
  return [
    bar(F, s0, s1, y - 0.1, y, t1, IRON, t0), ...runs.flatMap(([p, q]) => side([p, t1 - 0.03, 0], [q, t1 - 0.03, 0])), ...ends.flatMap((e) => side([e === 'left' ? s0 : s1, t0 + 0.05, 0], [e === 'left' ? s0 : s1, t1 - 0.03, 0])),
    ...(gap ? [[s0, gap[0]], [gap[1], s1]].filter(([p, q]) => q! - p! > 0.1) : [[s0, s1]]).map(([p, q]) => strut(F, [p!, t1 - 0.03, top], [q!, t1 - 0.03, top], 0.045)), ...ends.map((e) => strut(F, [e === 'left' ? s0 : s1, t0 + 0.05, top], [e === 'left' ? s0 : s1, t1 - 0.03, top], 0.045)),
    ...nearOnly([s0 + 0.12, s1 - 0.12].map((s) => strut(F, [s, 0, y - t1 * 0.75], [s, t1 - 0.1, y - 0.08], 0.06))),
  ];
};
const flight = (F: Face, [s0, y0]: Range, [s1, y1]: Range, t0: number, t1: number): RoofPart[] => {
  const n = Math.max(2, Math.round(Math.abs(y1 - y0) / 0.21)), string = (t: number): RoofPart => F.solid([[s0, y0 - 0.24], [s0, y0 + 0.02], [s1, y1 + 0.02], [s1, y1 - 0.24]], t - 0.02, t + 0.02, IRON), run = (s1 - s0) / n;
  return [
    string(t0), string(t1), F.solid([[s0, y0 - 0.1], [s0, y0 - 0.02], [s1, y1 - 0.02], [s1, y1 - 0.1]], (t0 + t1) / 2 - 0.1, (t0 + t1) / 2 + 0.1, IRON), ...nearOnly(range(n - 1).map((i) => { const s = s0 + run * (i + 1), y = y0 + ((y1 - y0) * (i + 1)) / n; return bar(F, s - 0.13, s + 0.13, y - 0.035, y, t1, '#262728', t0); })),
    ...[t0, t1].flatMap((t) => [strut(F, [s0, t, y0 + 0.95], [s1, t, y1 + 0.95], 0.045), ...nearOnly(range(Math.max(2, Math.round(n / 5)) + 1).map((i, _, all) => { const f = i / (all.length - 1); return strut(F, [s0 + (s1 - s0) * f, t, y0 + (y1 - y0) * f], [s0 + (s1 - s0) * f, t, y0 + (y1 - y0) * f + 0.95], 0.035); }))]),
  ];
};
const door = (F: Face, s: number, y: number, w: number, h: number, colour: string, o: { transom?: number; out?: number; glass?: boolean } = {}): RoofPart[] => {
  const out = o.out ?? 0.09, leaf = y + h - (o.transom ?? 0);
  return [bar(F, s - w / 2, s + w / 2, y, y + h, out, colour), ...nearOnly([bar(F, s - w / 2 - 0.06, s + w / 2 + 0.06, y + h, y + h + 0.1, out + 0.03, STONE), bar(F, s - w / 2 + 0.08, s + w / 2 - 0.08, leaf - 0.03, leaf + 0.03, out + 0.03, DARK), bar(F, s - w / 2 + 0.12, s + w / 2 - 0.12, y + 0.15, y + h * 0.36, out + 0.015, '#3a5142'), bar(F, s + w / 2 - 0.2, s + w / 2 - 0.13, y + 0.95, y + 1.12, out + 0.07, '#b9bab6'), ...(o.glass ? [bar(F, s - w / 2 + 0.16, s + w / 2 - 0.16, y + h * 0.42, leaf - 0.16, out + 0.015, '#28302f')] : [])])];
};

const PAINT_TOP = 6.4;
const lane = (): RoofPart[] => {
  const F = wall([EAST, SOUTH], [EAST, LANE_CUT], [2, 2]), E = wall([EAST, LANE_CUT], [EAST, PATH_NE], [2, 2]), c = (SOUTH - LANE_CUT + 0.35) / 2, at = [-1.5, -0.5, 0.5, 1.5].map((k) => c + k * 5.07), last = E.length / 2;
  const [b1, ...rest] = at as [number, number, number, number], paint = (G: Face, s0: number, s1: number, y0: number): RoofPart => ({ type: 'wallCourse', path: [G.at(s0, 0.04), G.at(s1, 0.04)], y: y0, height: PAINT_TOP - y0, depth: 0.05, colour: RED_PAINT, surface: 'brick', mortar: '#5f3529', closed: false });
  const post = (G: Face, s0: number, s1: number): RoofPart[] => [...pier(G, s0, s1, 13.3, PAINT_TOP), ...pier(G, s0, s1, PAINT_TOP - 0.14, 1.7, RED_PAINT).slice(0, 1)];
  return [
    ...pier(F, -0.13, 0.62, 13.45, 6.4), ...pier(F, -0.13, 0.62, 6.26, 1.7, RED_PAINT).slice(0, 1), ...at.slice(0, 3).flatMap((s) => post(F, s + 2.09, s + 2.98)), ...post(F, F.length - 0.35, F.length), ...post(E, 0, 0.55), ...post(E, E.length - 0.8, E.length + 0.13),
    paint(F, 0, F.length, 1.7), paint(E, 0, E.length, 1.7), bar(F, 0.02, F.length, 0, 1.7, 0.07, '#7f7b72'), bar(E, 0, E.length, 0, 1.7, 0.07, '#7f7b72'),
    ...at.flatMap((s) => [...factoryWindow(F, s, LANE_TOP), ...factoryWindow(F, s, LANE_FIRST)]), ...factoryWindow(E, last, { ...LANE_FIRST, w: 2.9 }),
    bar(F, b1 - 0.55, b1 + 0.5, 9.7, 12.8, 0.02, GREEN, -0.31), bar(F, b1 - 0.55, b1 + 0.5, 7.15, 9.25, 0.02, GREEN, -0.31), ...nearOnly([bar(F, b1 - 0.4, b1 + 0.35, 10.7, 11.7, 0.03, '#2a3532'), bar(F, b1 - 0.4, b1 + 0.35, 8.1, 8.95, 0.03, '#2a3532')]),
    ...landing(F, 0.95, 3.3, 0.06, 1.05, 9.65, ['left']), ...flight(F, [3.3, 9.65], [4.75, 8.4], 0.1, 1.0), ...landing(F, 4.7, 5.75, 0.06, 2.1, 8.4, ['right']), ...flight(F, [3.3, 7.1], [4.75, 8.4], 1.12, 2.02), ...landing(F, 0.95, 3.3, 0.06, 2.1, 7.1, ['left']),
    ...flight(F, [3.3, 7.1], [7.3, 3.9], 0.1, 1.0), ...landing(F, 7.25, 8.3, 0.06, 1.05, 3.9), ...flight(F, [8.3, 3.9], [12.9, 0], 0.1, 1.0),
    bar(F, 1.38, 3.9, 1.7, 5.78, 0.06, '#3a2b24'), bar(F, 1.46, 3.82, 5.02, 5.7, 0.075, '#3c4b3f'), bar(F, 1.46, 3.82, 1.88, 4.96, 0.075, '#49362c'), lines(F, box(2.64, 2.36, 1.88, 4.96), 0.077, 'courses', 0.62, 0.05, '#2c211c'), ...nearOnly([bar(F, 2.5, 2.72, 3.3, 3.56, 0.09, WHITE), bar(F, 1.38, 3.9, 5.78, 5.92, 0.1, STONE)]),
    bar(F, 1.1, 4.15, 0, 0.42, 2.72, CONCRETE, 0.2), bar(F, 1.05, 4.2, 1.52, 1.86, 2.7, '#4d6f93', 0.25), ...nearOnly([1.35, 3.9].flatMap((s) => [strut(F, [s, 0.45, 0.42], [s, 2.4, 1.55], 0.1, '#2d3f55'), strut(F, [s, 2.4, 0.42], [s, 0.45, 1.55], 0.1, '#2d3f55')])),
    ...[[1.1, 2.66], [4.14, 2.66], [4.14, 0.3]].map(([s, t]) => strut(F, [s!, t!, 1.86], [s!, t!, 2.92], 0.055, YELLOW)), strut(F, [1.1, 2.66, 2.9], [4.14, 2.66, 2.9], 0.055, YELLOW), strut(F, [4.14, 0.3, 2.9], [4.14, 2.66, 2.9], 0.055, YELLOW), ...nearOnly([strut(F, [1.1, 2.66, 2.4], [4.14, 2.66, 2.4], 0.045, YELLOW), strut(F, [4.14, 0.3, 2.4], [4.14, 2.66, 2.4], 0.045, YELLOW)]),
    ...nearOnly([[2.3, 13.6], [2.55, 6.6], [4.55, 7.7], [15.2, 6.9]].map(([s, y]) => bar(F, s! - 0.2, s! + 0.2, y!, y! + 0.24, 0.3, '#d5d2c8', 0.02))), ...door(F, rest[2]!, 0, 1.0, 2.2, '#6c5a4c', { out: 0.08 }), bar(F, rest[1]! - 1.5, rest[1]! + 1.5, 2.9, 4.9, 0.05, '#66392b'),
    ...nearOnly([strut(F, [-0.55, 0.55, 0], [-0.55, 0.55, 1.15], 0.18, YELLOW)]),
  ];
};
const PATH_NE = -10.3;

const yardWall = (): RoofPart[] => {
  const F = wall(yard(0), yard(YARD_LENGTH), [2, 2]), [y1, y2, , y3] = YARD_CUTS, a = (y1 + y2) / 2, b = (y3 + YARD_LENGTH) / 2, sash = (s: number, y: number, h: number, w = 1.7): RoofPart[] => [
    bar(F, s - w / 2 - 0.12, s + w / 2 + 0.12, y - 0.16, y, 0.12, SILL), bar(F, s - 0.07, s + 0.07, y, y + h, -0.15, STEEL, -0.31),
    ...nearOnly([bar(F, s - w / 2 - 0.1, s + w / 2 + 0.1, y + h, y + h + 0.2, 0.06, '#5a473c'), bar(F, s - w / 2, s + w / 2, y + h * 0.5, y + h * 0.5 + 0.06, -0.2, STEEL, -0.31), ...[-1, 1].map((k) => bar(F, s + k * (w / 2 - 0.03) - 0.04, s + k * (w / 2 - 0.03) + 0.04, y, y + h, -0.18, STEEL, -0.31))]),
  ];
  const old = (y: number, s0: number, s1: number): RoofPart => bar(F, s0, s1, y, y + 0.09, 0.09, '#45362e');
  return [
    ...pier(F, -0.13, 0.75), ...pier(F, 6.25, 7.4), ...pier(F, 12.95, 13.4, 13.45, 0),
    ...factoryWindow(F, (0.35 + y1) / 2, YARD_WIDE), ...[a, b].flatMap((s) => [...sash(s, 10.45, 1.9), ...sash(s, 6.55, 2.1)]),
    ...door(F, 3.85, DOCK.top, 1.35, 3.3, GREEN, { transom: 1.05, glass: true }), bar(F, 11.95, 12.93, DOCK.top, 4.0, 0.08, '#26332d'), F.solid(archOutline(12.44, 3.9, 0.98, 3.95, 0.28, 6), -0.05, 0.08, '#26332d'), ...nearOnly([bar(F, 11.97, 12.91, 3.34, 3.42, 0.11, GREEN), bar(F, 12.41, 12.47, DOCK.top, 3.34, 0.1, GREEN), ...[11.95, 12.93].map((s) => bar(F, s - 0.04, s + 0.04, DOCK.top, 4.0, 0.11, GREEN)), ...range(6).map((i) => { const q = (i - 2.5) * 0.21; return F.solid([[12.44 + q - 0.1, 4.2 - Math.abs(q) * 0.3], [12.44 + q + 0.1, 4.2 - Math.abs(q) * 0.3], [12.44 + q * 1.15 + 0.11, 4.52 - Math.abs(q) * 0.3], [12.44 + q * 1.15 - 0.11, 4.52 - Math.abs(q) * 0.3]], 0, 0.1, '#5c4a3f'); })]),
    ...door(F, 12.45, 6.3, 0.95, 2.6, GREEN), ...door(F, 14.45, 9.4, 0.95, 2.75, GREEN),
    ...nearOnly([bar(F, 3.55, 4.05, 4.95, 5.6, 0.09, '#8fa6c0'), bar(F, 7.55, 7.67, 0, 13.4, 0.12, '#4b3d35'), bar(F, 13.35, 13.65, 2.05, 2.55, 0.16, '#a3a5a3'), bar(F, 14.0, 14.4, 2.05, 2.6, 0.18, '#a3a5a3')]),
    old(5.95, 15.3, YARD_LENGTH - 0.3), old(4.95, 15.6, YARD_LENGTH - 0.3), ...nearOnly(range(7).map((i) => { const q = (i - 3) * 0.22; return F.solid([[b + q - 0.1, 4.3 - q * q * 0.35], [b + q + 0.1, 4.3 - q * q * 0.35], [b + q * 1.12 + 0.11, 4.62 - q * q * 0.35], [b + q * 1.12 - 0.11, 4.62 - q * q * 0.35]], 0, 0.09, '#5c4a3f'); })), ...sash(b, 1.95, 2.35, 1.35),
    ...landing(F, 9.7, 12.95, 0.06, 2.1, 6.3, ['left']), ...flight(F, [11.3, 6.3], [14.55, 9.4], 1.12, 2.02), ...landing(F, 13.8, 14.6, 0.06, 1.05, 9.4, ['left']), ...landing(F, 14.55, 15.8, 0.06, 2.1, 9.4, ['right']),
    ...flight(F, [12.95, 6.3], [15.45, 3.95], 0.1, 1.0), ...landing(F, 15.4, 16.1, 0.06, 1.05, 3.95), ...flight(F, [16.1, 3.95], [20.2, 0], 0.1, 1.0),
    prism(DOCK_PLAN, DOCK.top, DOCK.top + 0.03, '#a5a197'), ...bumpers(), ...range(6).map((i) => bar(F, DOCK.far - 0.12, DOCK.far + (i + 1) * 0.28, 0, DOCK.top - (i + 1) * 0.171, 1.15, i % 2 ? '#8b877e' : CONCRETE, 0.02)),
    strut(F, [DOCK.far, 1.2, DOCK.top + 0.95], [DOCK.far + 1.75, 1.2, 1.0], 0.045, '#a5a8a8'), ...nearOnly([strut(F, [DOCK.far, 1.2, DOCK.top], [DOCK.far, 1.2, DOCK.top + 0.97], 0.045, '#a5a8a8'), strut(F, [DOCK.far + 1.75, 1.2, 0], [DOCK.far + 1.75, 1.2, 1.02], 0.045, '#a5a8a8'), strut(F, [DOCK.far, 1.2, DOCK.top + 0.5], [DOCK.far + 1.75, 1.2, 0.55], 0.035, '#a5a8a8')]),
  ];
};
const YARD_WIDE: Wide = { sill: 7.3, h: 1.8, w: 4.6 };
const bumpers = (): RoofPart[] => {
  const [, q, r, s] = DOCK_PLAN as readonly [AB, AB, AB, AB];
  return [wall(r, q, [2, 2]), wall(s, r, [2, 2])].flatMap((F) => [bar(F, 0, F.length, 0.82, DOCK.top + 0.02, 0.1, '#3a3632', -0.05), bar(F, 0, F.length, 0, 0.84, 0.03, CONCRETE)]);
};

const roof = (): RoofPart[] => {
  const y = DECK - 0.02, box2 = (a: number, b: number, wa: number, wb: number, h: number, colour: string, from = 0): RoofPart => slab(a - wa / 2, b - wb / 2, a + wa / 2, b + wb / 2, y + from, y + from + h, colour);
  const pipe = (a: number, b: number, r: number, h: number): RoofPart => loft(circle(ab(a, b), r, 6), y, circle(ab(a, b), r, 6), y + h, '#b9b8b2');
  const at3 = (a: number, b: number, h: number): CrystalPoint => { const p = ab(a, b); return [p[0], y + h, p[1]]; };
  return [
    cope([[SEAM - 0.05, SOUTH], [EAST, SOUTH], [EAST, PATH_NE], yard(YARD_LENGTH - 0.05)]),
    slab(HOUSE.a0 - 0.12, HOUSE.b0 - 0.12, HOUSE.a1 + 0.12, HOUSE.b1 + 0.12, HOUSE.top - 0.12, HOUSE.top + 0.06, '#8a3f35'), slab(HOUSE.a0, HOUSE.b0, HOUSE.a1, HOUSE.b1, HOUSE.top, HOUSE.top + 0.08, '#a9aaa8'),
    ...houseRibs(), slab(-0.6, HOUSE.b1 - 0.03, 0.35, HOUSE.b1 + 0.05, DECK, DECK + 2.1, '#6e3029'), slab(-0.4, -4.9, 0.5, -3.9, HOUSE.top, HOUSE.top + 0.5, '#7d3b31'),
    box2(-7.55, -0.65, 1.45, 2.15, 0.34, '#d0d2d0'), { type: 'crystal', colour: '#d0d2d0', glass: '#6f8790', corners: [...[[-8.15, -1.6], [-6.95, -1.6], [-6.95, 0.3], [-8.15, 0.3]].map(([a, b]) => at3(a!, b!, 0.34)), ...[[-7.55, -1.35], [-7.55, 0.05]].map(([a, b]) => at3(a!, b!, 0.62))], bands: [{ from: at3(-7.85, -1.35, 0.48), to: at3(-7.85, 0.05, 0.48), width: 0.5 }, { from: at3(-7.25, -1.35, 0.48), to: at3(-7.25, 0.05, 0.48), width: 0.5 }] },
    box2(9.55, -4.6, 1.5, 1.9, 1.35, UNIT), box2(9.55, -4.6, 1.7, 2.1, 0.12, '#dcdad3', 1.35), box2(8.3, 12.2, 2.6, 1.15, 0.95, UNIT), box2(9.15, 12.25, 0.8, 0.8, 0.35, '#6d6f70', 0.95), box2(-1.9, 12.2, 1.75, 1.5, 0.8, UNIT), box2(-2.2, 12.2, 0.7, 0.7, 0.3, '#5f6163', 0.8), box2(1.4, 11.0, 0.95, 1.15, 0.32, '#a9a8a0'),
    ...nearOnly(([[10.0, 6.0], [-7.7, 5.7], [-6.9, 3.5], [-6.0, -8.3], [3.2, -7.4], [2.0, -8.0], [6.1, 4.6], [-9.7, -4.3], [5.4, -7.0]] as const).map(([a, b]) => pipe(a, b, 0.13, 0.5))),
    ...nearOnly([box2(8.0, 4.6, 2.8, 2.0, 0.035, '#777a7c'), box2(6.3, -7.2, 3.0, 2.2, 0.035, '#777a7c')]),
  ];
};
const houseRibs = (): RoofPart[] => {
  const { a0, a1, b0, b1, top } = HOUSE, c: readonly AB[] = [[a0, b1], [a1, b1], [a1, b0], [a0, b0]];
  return c.map((p, i): RoofPart => { const F = wall(p, c[(i + 1) % 4]!, [1.4, -4.4]); return lines(F, box(F.length / 2, F.length, DECK, top - 0.12), 0.01, 'ribs', 0.3, 0.05, '#80382e'); });
};

const garden = (): RoofPart[] => {
  const EIGHT_SEVEN = [[0, 0, 0.035, 0.17], [0.065, 0, 0.1, 0.17], [0, 0, 0.1, 0.03], [0, 0.07, 0.1, 0.1], [0, 0.14, 0.1, 0.17], [0.15, 0.14, 0.25, 0.17], [0.215, 0, 0.25, 0.15]] as const;
  const shrub = (at: LocalXZ, r: number, h: number, i: number): RoofPart => ({ type: 'crystal', colour: [LEAF, LEAF2, LEAF3][(i * 5) % 3]!, corners: [[0.55, 0], [1, 0.4], [0.72, 0.85], [0.25, 1.05]].flatMap(([g, v], k) => circle(at, r * g!, k === 3 ? 4 : 7, i + k).map(([x, z], j): CrystalPoint => [x, h * v! * (1 + 0.1 * ((i + j * 3) % 3) * (k ? 1 : 0)), z])) });
  const bush = (s: number, out: number, r: number, h: number, i: number): RoofPart => shrub(ab(...crescent(s, out)), r, h, i);
  const B = wall(crescent(0.35, 2.15), crescent(1.55, 2.0), [2, 2]), m = B.length / 2;
  return [
    ...nearOnly([
      ...range(34).map((i) => { const s = 1.9 + i * 0.68; return bush(s, (s > 6 && s < 18.8 ? 0.0 : 0.8) + [0.15, 0.75, 0.4][i % 3]!, 0.55 + 0.08 * ((i * 5) % 4), 0.62 + 0.1 * ((i * 7) % 6), i); }),
      ...range(6).map((i) => { const p = ab(-6.7 + i * 0.6, SOUTH + 0.6 + 0.35 * (i % 2)); return shrub(p, 0.42, 0.6 + 0.12 * (i % 3), i); }),
    ]),
    bar(B, 0, B.length, 0.45, 1.95, 0.05, SIGN, -0.05), ...[0.06, B.length - 0.06].map((s) => bar(B, s - 0.05, s + 0.05, 0, 1.98, 0.06, '#2b2f3a', -0.06)),
    ...nearOnly([...lettering(B, 0.16, 1.62, 0.17, '4', WHITE, { bold: 0.22, t: 0.05, deep: 0.05 }), ...EIGHT_SEVEN.map(([u0, v0, u1, v1]) => bar(B, 0.32 + u0, 0.32 + u1, 1.62 + v0, 1.62 + v1, 0.1, WHITE, 0.05)), bar(B, m + 0.1, m + 0.22, 1.6, 1.8, 0.08, WHITE), ...['SOUTH', 'BORDEN', 'BUILDING'].flatMap((word, i) => lettering(B, 0.16, 1.32 - i * 0.2, 0.135, word, WHITE, { bold: 0.23, t: 0.05, deep: 0.05 }))]),
  ];
};

const inside = (i: number): LocalXZ[] => [ab(...halfway(-0.2, i))];
function halfway(out: number, i: number): AB { const p = PATH[i]!, q = PATH[i + 1]!, l = Math.hypot(q[0] - p[0], q[1] - p[1]); return [(p[0] + q[0]) / 2 - ((q[1] - p[1]) / l) * out, (p[1] + q[1]) / 2 + ((q[0] - p[0]) / l) * out]; }
const holes = (at: LocalXZ, part: LocalXZ[], length: number, r: { sill: number; h: number; w: number }, n = 1, spacing = 50, shape: 'rect' | 'arch' = 'rect') =>
  ({ walls: [at], parts: part, window: { shape, width: r.w, height: r.h, spacing, margin: Math.max(0, (length - r.w - (n - 1) * spacing) / 2 - 0.2) }, firstSill: r.sill, floorHeight: 20, rows: 1, add: true });
const front = (i: number, n = 1, arches = n) => {
  const at = ab(...halfway(0, i)), part = inside(i), l = K[i + 1]! - K[i]!;
  return [holes(at, part, l, { ...FIRST, w: TRIPLE }, n, PITCH), holes(at, part, l, { ...TOP, w: TRIPLE }, n, PITCH), ...(arches ? [holes(at, part, l, ARCH, n, PITCH, 'arch')] : [])];
};
const on = (p: AB, q: AB, d: AB): { at: LocalXZ; part: LocalXZ[]; length: number } => { const m: AB = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2]; return { at: ab(...m), part: [ab(m[0] + d[0], m[1] + d[1])], length: Math.hypot(q[0] - p[0], q[1] - p[1]) }; };
const row = (w: ReturnType<typeof on>, r: Wide, n = 1, spacing = 50) => holes(w.at, w.part, w.length, r, n, spacing);
const D = on([SEAM, SOUTH], [EAST, SOUTH], [0, -0.17]), LANE = on([EAST, SOUTH - 0.35], [EAST, LANE_CUT], [-0.17, 0]), LANE5 = on([EAST, LANE_CUT], [EAST, PATH_NE], [-0.17, 0]);
const YARD = ([[0.35, YARD_CUTS[0]], [YARD_CUTS[0], YARD_CUTS[1]], [YARD_CUTS[1], YARD_CUTS[2]], [YARD_CUTS[2], YARD_CUTS[3]], [YARD_CUTS[3], YARD_LENGTH - 0.1]] as const).map(([s0, s1]) => on(yard(s0), yard(s1), [0, 0.17]));

export default {
  osm: 'w14748575',
  name: 'South Borden Building',
  style: 'blank', wall: BRICK, roof: MEMBRANE, trim: SASH, glass: GLASS, surface: 'brick', mortar: MORTAR,
  facades: [
    ...front(NORTH), ...front(MIDDLE, 3), ...front(SOUTH_END, 1, 0), ...front(STREET, 1, 0), holes(ab(...halfway(0, TOWER)), inside(TOWER), 4.7, { sill: TOP.sill, h: 1.8, w: 1.12 }),
    row(D, D_TOP), row(D, D_FIRST), row(LANE, LANE_TOP, 4, 5.07), row(LANE, LANE_FIRST, 4, 5.07), row(LANE5, { ...LANE_FIRST, w: 2.9 }), row(YARD[0]!, YARD_WIDE),
    ...[YARD[1]!, YARD[4]!].flatMap((w) => [row(w, { sill: 10.45, h: 1.9, w: 1.7 }), row(w, { sill: 6.55, h: 2.1, w: 1.7 })]), row(YARD[4]!, { sill: 1.95, h: 2.35, w: 1.35 }),
  ],
  wallColours: [
    { parts: [ab((HOUSE.a0 + HOUSE.a1) / 2, (HOUSE.b0 + HOUSE.b1) / 2)], colour: HOUSE_RED, minLength: 0.1 },
    { parts: [...D.part, ...LANE.part, ...LANE5.part, ...YARD[0]!.part, ...YARD[1]!.part, ...YARD[2]!.part], colour: FACTORY, minLength: 0.1 }, { parts: [ab(...yard((DOCK.near + DOCK.far) / 2, 1.2))], colour: CONCRETE, minLength: 0.1 },
  ],
  roofParts: [...fronts(), ...cellarDoor(), ...streetBay(), ...lane(), ...yardWall(), ...roof(), ...garden()],
} satisfies BuildingProfile;
