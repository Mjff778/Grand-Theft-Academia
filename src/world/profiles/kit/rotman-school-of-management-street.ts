import type { RoofPart } from '../../appearance/profile.ts';
import { glazing } from './glass-walls.ts';
import { lettering, textWidth } from './lettering.ts';
import { nearOnly } from './near-only.ts';
import {
  bar, BLIND, block, box, CANOPY, CEILING, course, DARK, drawn, FASCIA, FELT, FRAME, GLASS, hull, joints, METAL, onWall, p3, range, SEAM, SKY, STEEL, STONE, STONE_LINE, stretch, strips, strut, UNDER, whole, type Front, type Strip,
} from './rotman-school-of-management-pieces.ts';
import { BAND, BEDS, CAP2, FLOOR, FOOT, landing, LINKS, NORTH, PAVN, PAVS, PIER, PORCH, SIGN, SOUTH, STEPS, type AB } from './rotman-school-of-management-plan.ts';
import type { Face } from './stonework.ts';

const P = PAVN, Q = PAVS;
const foot = (W: Front, v0: number, v1: number, y1 = FOOT + 0.2): RoofPart => bar(W, v0, v1, 0, y1, 0.05, STONE);

const NF = onWall([P.w, P.n], [P.w, P.s]), NS = onWall([P.w, P.s], [P.e, P.s]), NC = onWall([P.cant, P.side], [P.w, P.n]), NN = onWall([P.e + 3, P.side], [P.cant, P.side]);
const UW = P.w + P.back, UF = drawn([UW, P.n + 0.6], [UW, P.s - 0.5]), US = onWall([UW, P.s - 0.5], [P.e, P.s - 0.5]);
const SLOTS = range(13).map((k) => 8.6 - 1.265 * k);
const LOWWIN = [[4.57, 8.21], [0.15, 3.83], [-4.23, -0.69], [-8.6, -5.2]] as const;
const PAVILION: RoofPart[] = [
  ...strips(NF, SLOTS.map((b): Strip => ({ v0: b - 0.23, v1: b + 0.23, y0: 4.9, y1: 7.95, n: 1, rows: [5.95], glass: SKY })), { bar: 0.05 }), ...nearOnly(SLOTS.map((b) => bar(NF, b - 0.3, b + 0.3, 4.76, 4.9, 0.08, STONE))),
  ...strips(NF, LOWWIN.map(([v0, v1], i): Strip => ({ v0, v1, y0: 1.38, y1: 3.63, n: 4, rows: [2.42, 3.02], glass: i % 2 ? GLASS : '#47575a' })), { bar: 0.12, deep: 0.1 }),
  ...LOWWIN.map(([v0, v1]) => bar(NF, v0, v1, 0.42, 1.38, 0.05, METAL)), ...nearOnly(LOWWIN.flatMap(([v0, v1]) => [0, 1, 2, 3, 4].map((i) => bar(NF, v0 + ((v1 - v0) * i) / 4 - 0.05, v0 + ((v1 - v0) * i) / 4 + 0.05, 0.42, 1.4, 0.13, FRAME)))),
  ...[[P.s, 8.21], [4.57, 3.83], [0.15, -0.69], [-4.23, -5.2], [-8.6, P.n]].map(([v0, v1]) => foot(NF, v0!, v1!)), foot(NF, P.n, P.s, 0.42), foot(NC, P.cant, P.w), foot(NN, P.e + 3, P.cant), foot(NS, P.w, PORCH.doors),
  ...[NF, NC, NN].map((W) => course(W, 9.02, CAP2 + 0.05, 0.28, STONE, 0.1)), course(NS, 9.02, CAP2 + 0.05, 0.28, STONE, 0.1),
  joints([whole(NF, 0, FOOT + 0.2, 0.05), stretch(NS, P.w, PORCH.doors, 0, FOOT + 0.2, 0.05), whole(NN, 0, FOOT + 0.2, 0.05)], 0.58, STONE_LINE),
  ...nearOnly([bar(NF, 9.0, 9.75, 1.15, 1.62, 0.08, '#4d4a45'), ...[[8.95, 9.25], [9.45, 9.75]].flatMap(([a, b]) => [[0.62, 0.88], [0.2, 0.46]].map(([y0, y1]) => bar(NF, a!, b!, y0!, y1!, 0.14, '#7a4038')))]),
  bar(UF, P.n + 0.6, P.s - 0.5, CAP2, 12.0, 0.03, METAL),
  ...strips(UF, ([[8.85, 8.3, 1], [7.45, 3.7, 4], [2.95, -0.65, 4], [-1.5, -5.15, 4], [-6.0, -8.3, 2]] as const).map(([v0, v1, n]): Strip => ({ v0, v1, y0: 9.5, y1: 11.85, n, rows: [9.85, 10.2, 10.55, 10.9, 11.25], glass: SKY })), { out: 0.06, bar: 0.1 }),
  hull([P.n + 1.3, P.s + 0.12].flatMap((b) => [[UW - 0.75, b, 12.42] as const, [UW - 0.75, b, 12.92] as const, [UW + 0.1, b, 11.95] as const, [UW + 0.1, b, 12.92] as const]), FASCIA),
  hull([[P.w - 0.2, P.n + 1.3], [UW + 1.2, P.n + 1.3], [P.cant + 0.2, P.side - 0.15], [UW + 0.4, P.n + 0.2]].flatMap(([a, b]) => [[a!, b!, 12.0] as const, [a!, b!, 12.9] as const]), FASCIA),
  ...[US].map((W) => course(W, 11.95, 12.92, 0.35, FASCIA, 0.02)), course(onWall([P.e + 3, P.side], [P.cant + 0.2, P.side]), 11.95, 12.92, 0.14, FASCIA),
  joints([[p3([UW - 0.75, P.n + 1.3], 12.42), p3([UW - 0.75, P.s + 0.12], 12.42), p3([UW - 0.75, P.s + 0.12], 12.92), p3([UW - 0.75, P.n + 1.3], 12.92)]], 1.27, SEAM, 'ribs'),
  ...((W: Front) => [course(W, 0, 12.9, 0.02, METAL), ...glazing(W.F, { s0: 0.08, s1: W.F.length - 0.08, y0: 0.25, y1: 4.0 }, 5, 5, FRAME, GLASS, { out: 0.07 }), ...glazing(W.F, { s0: 0.08, s1: W.F.length - 0.08, y0: 4.55, y1: 8.4 }, 5, 5, FRAME, SKY, { out: 0.07, second: BLIND, dark: (c, r) => r === 2 && c < 3 }), ...glazing(W.F, { s0: 0.08, s1: W.F.length - 0.08, y0: 9.0, y1: 11.95 }, 5, 4, FRAME, SKY, { out: 0.07 }), course(W, 11.98, 12.88, 0.18, FASCIA)])(onWall([-14.55, NORTH.s], [-14.55, P.side])),
  ...strips(NN, [{ v0: -16.2, v1: -17.4, y0: 1.0, y1: 3.4, n: 2, rows: [1.95, 2.65] }]),
];

const BL: AB = [-21.77, -13.89], BF: AB = [-23.77, -12.39], BS: AB = [-21.68, -8.86], BB: AB = [-19.93, -12];
const APEX = [-20.9, -10.9, 14.6] as const;
const tier = (F: Face, cols: number): RoofPart[] => ([[5.3, 7.0, 2], [7.0, 8.35, 2], [9.1, 11.7, 4]] as const).flatMap(([y0, y1, rows]) => glazing(F, { s0: 0.08, s1: F.length - 0.08, y0, y1 }, cols, rows, FRAME, SKY, { out: 0.06, bar: 0.08, second: BLIND, dark: (c, r) => y0 === 5.3 && r === 0 && c === 1 }));
const CORNERBAY: RoofPart[] = [
  block([BL, BF, BS, BB], 4.6, 12.0, METAL), ...[drawn(BL, BF), drawn(BF, BS), drawn(BB, BL)].flatMap((W, i) => [...tier(W.F, [3, 4, 3][i]!), course(W, 11.75, 12.05, 0.09, FASCIA, 0.05), joints([whole(W, 4.6, 5.3)], 0.35, SEAM)]),
  { ...hull([[...BL, 12.05], [...BF, 12.05], [...BS, 12.05], [...BB, 12.05], APEX], CANOPY), glass: '#93b0b2',
    bands: [[BL, BF], [BF, BS], [BB, BL]].flatMap(([p, q]) => [0.2, 0.5, 0.8].map((k) => { const f = [p![0] + (q![0] - p![0]) * k, p![1] + (q![1] - p![1]) * k] as const; return { from: p3([f[0] + (APEX[0] - f[0]) * 0.06, f[1] + (APEX[1] - f[1]) * 0.06], 12.05 + 0.15), to: p3([f[0] + (APEX[0] - f[0]) * 0.9, f[1] + (APEX[1] - f[1]) * 0.9], 12.05 + 2.3), width: 0.62 }; })) },
  { ...hull([APEX, [-21.1, -9.3, 12.62], [-19.2, -6.7, 12.62], [-14.5, -7.0, 12.62], [-19.3, -11.9, 12.62]], CANOPY), glass: '#93b0b2', bands: [{ from: p3([-20.2, -9.2], 13.1), to: p3([-17.2, -7.2], 12.8), width: 0.9 }, { from: p3([-19.6, -11.2], 13.1), to: p3([-16.4, -8.5], 12.8), width: 0.8 }] },
  ...([[[-21.8, -8.7], [-17.2, 1.8]], [[-18.4, -11.6], [-14.0, -5.9]]] as const).flatMap(([p, q]) => [strut([...p, 12.95], [...q, 12.95], 0.45, 0.22, '#55504c'), ...nearOnly([strut([p[0] + 0.3, p[1], 13.14], [q[0] + 0.3, q[1], 13.14], 0.12, 0.14, DARK)])]),
];

const RECESS = onWall([P.e, P.s], [P.e, Q.n]), DOOR = onWall([PORCH.doors, P.s], [PORCH.doors, Q.n]);
const DOORWAY: RoofPart[] = [
  bar(RECESS, P.s, Q.n, PORCH.top, 12.68, 0.02, METAL), ...glazing(RECESS.F, { s0: 0.06, s1: RECESS.F.length - 0.06, y0: PORCH.top + 0.1, y1: 11.9 }, 4, 6, FRAME, SKY, { out: 0.06 }), box(PORCH.doors - 0.02, P.s, P.e, Q.n, PORCH.top, PORCH.top + 0.1, FASCIA),
  { ...hull([[-21.0, P.s - 0.1, 12.3], [-21.0, Q.n - 0.7, 12.3], [-16.6, P.s - 0.3, 12.65], [-16.6, 13.4, 12.95], [-17.6, 11.6, 13.75]], CANOPY), glass: '#93b0b2', bands: [{ from: p3([-20.6, 11.4], 12.6), to: p3([-17.8, 11.5], 13.65), width: 1.5 }, { from: p3([-19.4, 10.4], 12.6), to: p3([-17.6, 11.2], 13.6), width: 1.3 }] },
  bar(DOOR, P.s, Q.n, FLOOR - 0.1, PORCH.top, 0.03, METAL), ...strips(DOOR, [{ v0: 10.32, v1: 10.62, y0: FLOOR + 0.05, y1: 2.75, n: 1, rows: [1.35] }, { v0: 10.72, v1: 12.42, y0: FLOOR + 0.05, y1: 2.75, n: 2, rows: [1.35] }, { v0: 12.52, v1: 12.82, y0: FLOOR + 0.05, y1: 2.75, n: 1, rows: [1.35] }], { out: 0.06, bar: 0.1 }),
  ...nearOnly([11.47, 11.67].map((b) => bar(DOOR, b - 0.02, b + 0.02, 1.1, 1.9, 0.18, '#c5c8c8', 0.1))), box(PORCH.doors, P.s + 0.02, P.w + 0.3, Q.n - 0.02, 2.84, 3.0, '#a7a8a5'), box(PORCH.doors, P.s + 0.03, P.w + 0.28, Q.n - 0.03, 2.825, 2.84, CEILING), box(P.w + 0.3, P.s + 0.02, P.w + 0.1, Q.n - 0.02, 2.84, 3.4, STEEL),
];

const SF = onWall([Q.w, Q.n], [Q.w, SOUTH.leanS]), SFX = drawn([Q.w, Q.n], [Q.w + 0.1, Q.s]), SS = onWall([Q.w + 0.15, Q.s], [Q.e, Q.s]), SN = onWall([PORCH.doors, Q.n], [Q.w, Q.n]), SE = onWall([Q.e, Q.s], [Q.e, SOUTH.leanS]);
const O = 0.45, SBN = 25.2, SBE = -13.9, C0: AB = [Q.w - O, SBN], C1: AB = [Q.w - O, Q.s + O], C2: AB = [SBE, Q.s + O], BW = drawn(C0, C1), BSF = drawn(C1, C2);
const ring = (y0: number, y1: number, o: number, colour: string): RoofPart => block([[Q.w - o, SBN - (o > O ? 0.1 : 0)], [Q.w - o, Q.s + o], [SBE + (o > O ? 0.1 : 0), Q.s + o], [SBE + (o > O ? 0.1 : 0), Q.s - 0.05], [Q.w + 0.2, Q.s - 0.05], [Q.w + 0.05, Q.s - 0.2], [Q.w + 0.05, SBN - (o > O ? 0.1 : 0)]], y0, y1, colour);
const LEV = [5.95, 6.4, 6.85, 7.3], TOPROWS = [10.3, 10.65, 11.0];
const BLOCKS: RoofPart[] = [
  bar(SFX, 14.8, Q.s, 7.75, 12.0, 0.08, METAL), bar(SS, Q.w + 0.15, -18.55, 7.75, 12.0, 0.08, METAL), bar(SFX, 14.8, SBN + 0.05, BAND + 0.45, 7.75, 0.02, METAL),
  ...strips(SFX, ([[14.95, 19.4], [20.0, 24.45]] as const).map(([v0, v1]): Strip => ({ v0, v1, y0: 5.5, y1: 7.7, n: 4, rows: LEV, glass: BLIND })), { out: 0.05, bar: 0.12, deep: 0.12 }),
  ...strips(SFX, ([[14.95, 18.75, 4], [19.4, 23.5, 4], [24.2, 28.3, 4], [29.1, 30.1, 1]] as const).map(([v0, v1, n]): Strip => ({ v0, v1, y0: 9.95, y1: 11.75, n, rows: TOPROWS, glass: SKY })), { out: 0.11, bar: 0.12, deep: 0.1 }),
  ...strips(SS, [{ v0: -22.0, v1: -18.65, y0: 9.95, y1: 11.75, n: 3, rows: TOPROWS, glass: SKY }], { out: 0.11, bar: 0.12, deep: 0.1 }),
  joints([stretch(SFX, 14.8, Q.s, 7.75, 9.9, 0.08), stretch(SS, Q.w + 0.15, -18.55, 7.75, 9.9, 0.08)], 0.44, SEAM, 'courses', { start: 0.1 }), joints([stretch(SFX, 14.8, Q.s, 7.75, 9.9, 0.08)], 1.6, SEAM, 'ribs'),
  ...([[SFX, 14.85, Q.s + 0.32, 0.32], [SFX, Q.n - 0.1, 14.85, 0.1]] as const).map(([W, v0, v1, o]) => bar(W, v0, v1, 11.95, 13.18, o, FASCIA)), bar(SS, Q.w - 0.15, -18.45, 11.95, 13.18, 0.32, FASCIA), bar(SS, -18.45, Q.e + 0.1, 12.25, 13.18, 0.1, FASCIA), course(SE, 12.25, 13.18, 0.1, FASCIA), course(SN, 11.95, 13.18, 0.1, FASCIA),
  joints([stretch(SFX, 14.85, Q.s + 0.3, 11.95, 13.18, 0.32), stretch(SS, Q.w - 0.15, -18.45, 11.95, 13.18, 0.32)], 0.42, SEAM, 'courses', { start: 0.15 }),
  box(Q.w + 0.05, Q.n + 0.1, Q.e - 0.05, Q.s - 0.05, 12.85, 12.98, FELT),
  bar(SFX, Q.n - 0.05, SBN + 0.05, BAND, BAND + 0.45, 0.12, STONE), foot(SF, Q.n, 13.75), foot(SF, 18.13, SBN + 0.3), foot(SF, 13.75, 18.13, FLOOR), course(SS, 0, 1.0, 0.09, STONE, 0.09), bar(SFX, SBN - 0.2, Q.s + 0.05, 0, 1.0, 0.12, STONE), foot(SN, PORCH.doors, Q.w), foot(SE, Q.s, SOUTH.leanS),
  joints([stretch(SF, 18.13, SBN + 0.3, 0, FOOT + 0.2, 0.05), stretch(SF, Q.n, 13.75, 0, FOOT + 0.2, 0.05)], 0.58, STONE_LINE),
  bar(SF, 13.75, 18.13, FLOOR, 1.36, 0.05, METAL), ...strips(SF, [{ v0: 13.78, v1: 18.1, y0: 1.36, y1: 2.8, n: 4, rows: [2.25] }], { bar: 0.12, deep: 0.12 }),
  ring(1.0, 1.2, O, METAL), ring(0.62, 1.0, 0.25, METAL), ring(1.2, 3.75, O - 0.06, FRAME), ring(3.72, 5.5, O, METAL), ring(5.5, 7.85, O - 0.06, FRAME), ring(7.8, 8.2, O + 0.28, FASCIA),
  joints([whole(BW, 3.72, 5.5), whole(BSF, 3.72, 5.5)], 0.44, SEAM, 'courses', { start: 0.05 }),
  ...strips(BW, [{ v0: SBN + 0.1, v1: Q.s + O - 0.12, y0: 1.3, y1: 3.68, n: 6, rows: [2.35, 2.95], glass: BLIND }, { v0: SBN + 0.1, v1: Q.s + O - 0.12, y0: 5.58, y1: 7.8, n: 6, rows: LEV, glass: BLIND }], { out: 0.01, bar: 0.13, deep: 0.11 }),
  ...strips(BSF, [{ v0: Q.w - O + 0.12, v1: SBE - 0.1, y0: 1.3, y1: 3.68, n: 7, rows: [2.35, 2.95], glass: BLIND }, { v0: Q.w - O + 0.12, v1: SBE - 0.1, y0: 5.58, y1: 7.8, n: 7, rows: LEV, glass: BLIND }], { out: 0.01, bar: 0.13, deep: 0.11 }),
];

const rail = (b: number): RoofPart[] => {
  const pts = [[-25.95, 0.02], [-25.95, 0.82], [-24.75, 1.42], [-24.6, 1.4], [-24.52, 1.22], [-24.52, FLOOR]] as const;
  return nearOnly(pts.slice(1).map(([a, y], i) => { const [a0, y0] = pts[i]!; return hull(Math.abs(a - a0) < 0.05 ? [-0.025, 0.025].flatMap((d) => [-0.025, 0.025].flatMap((e) => [[a + d, b + e, Math.min(y, y0)] as const, [a + d, b + e, Math.max(y, y0)] as const])) : [-0.025, 0.025].flatMap((e) => [[a0, b + e, y0 - 0.03] as const, [a0, b + e, y0 + 0.02] as const, [a, b + e, y - 0.03] as const, [a, b + e, y + 0.02] as const]), '#b9bcbc'); }));
};
const EDGE = [[-24.95, 10.1], [-24.95, 18.1]] as const, low = 3.36, high = (b: number): number => 3.95 + (b - 10.1) * 0.05;
const DOORSTEP: RoofPart[] = [
  ...range(STEPS).map((i) => block(landing(STEPS - 1 - i), 0, FLOOR - (STEPS - 1 - i) * 0.16, i === STEPS - 1 ? '#bdb6aa' : STONE)),
  box(P.w - 0.02, P.s, PORCH.doors + 0.02, Q.n, 0, FLOOR, '#bdb6aa'), ...[10.3, 11.6, 13.4, 14.95].flatMap(rail),
  strut([...EDGE[0], 3.1], [...EDGE[1], 3.1], 0.16, 0.5, STEEL), strut([-24.95, 18.1, 3.1], [Q.w, 19.3, 3.1], 0.14, 0.46, STEEL), strut([-24.95, 10.1, 3.1], [P.w, 10.1, 3.1], 0.14, 0.46, STEEL), box(-24.9, 10.1, Q.w + 0.02, 18.1, 2.87, 2.93, CEILING),
  ...plate([[-25.15, 10.05, low], [-25.15, 18.15, low], [-22.4, 19.35, high(19)], [-22.4, Q.n, high(13)], [P.w - 0.05, 10.05, high(10) - 0.15]]),
  ...nearOnly(range(8).map((i) => 10.25 + i * 1.1).map((b) => strut([-25.25, b, low - 0.1], [-22.5, b, high(b) - 0.12], 0.07, 0.2, STEEL))),
];

const TIP = [-27.35, -17.0], WALLA = [endOfWall(-21.0), -21.0], WALLB = [-15.75, -15.6];
function endOfWall(b: number): number { return -17.21 + (1.49 * (b + 23.39)) / 8.07; }
const FREE = [[-27.1, -20.1, 4.75], [-18.35, -21.75, 3.75]] as const, LOW = 3.32;
const lerp = (p: readonly number[], q: readonly number[], k: number): [number, number, number] => [p[0]! + (q[0]! - p[0]!) * k, p[1]! + (q[1]! - p[1]!) * k, (p[2] ?? LOW) + ((q[2] ?? LOW) - (p[2] ?? LOW)) * k];
function plate(pts: readonly (readonly [number, number, number])[]): RoofPart[] { const slab = (y0: number, y1: number, colour: string): RoofPart => hull(pts.flatMap(([a, b, y]) => [[a, b, y + y0] as const, [a, b, y + y1] as const]), colour); return [slab(0, 0.05, CANOPY), slab(-0.025, -0.004, UNDER)]; }
const PLAZA: RoofPart[] = [
  strut([TIP[0]!, TIP[1]!, 3.08], [WALLA[0]!, WALLA[1]!, 3.08], 0.16, 0.44, STEEL), strut([TIP[0]! + 0.3, TIP[1]! + 0.4, 3.08], [WALLB[0]!, WALLB[1]!, 3.08], 0.16, 0.44, STEEL),
  ...plate([[TIP[0]!, TIP[1]!, LOW], [TIP[0]! + 0.35, TIP[1]! + 0.5, LOW + 0.04], [WALLB[0]! - 0.05, WALLB[1]!, LOW + 0.25], [WALLA[0]! - 0.05, WALLA[1]!, LOW]]),
  ...plate([[TIP[0]!, TIP[1]!, LOW], [WALLA[0]! - 0.05, WALLA[1]!, LOW], [FREE[1][0], FREE[1][1], FREE[1][2]], [FREE[0][0], FREE[0][1], FREE[0][2]]]),
  ...nearOnly(range(9).flatMap((i) => { const k = 0.04 + i * 0.115, p = lerp(TIP, WALLA, k), q = lerp(FREE[0], FREE[1], k), r = lerp([TIP[0]! + 0.3, TIP[1]! + 0.4], WALLB, k); return [strut([p[0], p[1], p[2] - 0.1], [q[0], q[1], q[2] - 0.1], 0.08, 0.2, STEEL), strut([p[0], p[1], p[2] - 0.1], [r[0], r[1] + (i > 3 ? 0.5 : 0.1), LOW - 0.08], 0.07, 0.16, STEEL)]; })),
  box(PIER[0]![0] - 0.06, PIER[0]![1] - 0.06, PIER[2]![0] + 0.06, PIER[2]![1] + 0.06, 0, 1.42, STONE), block([[-24.4, -16.1], [-24.05, -16.1], [-24.05, -15.8], [-24.4, -15.8]], 1.4, 2.9, STEEL),
  ...((b0: number, n: number) => [
    box(LINKS.w - 0.02, n, LINKS.e + 0.02, b0, 3.0, 3.06, UNDER), box(LINKS.w - 0.02, n, LINKS.e + 0.02, b0, LINKS.top - 0.02, LINKS.top + 0.06, CANOPY), box(LINKS.w - 0.18, n, LINKS.w, b0, 2.9, 3.3, STEEL), box(LINKS.e, n, LINKS.e + 0.18, b0, 2.9, 3.3, STEEL), box(LINKS.w, n - 0.12, LINKS.e, n, 2.95, 3.3, STEEL),
    ...plate([[LINKS.w - 0.1, b0, LOW], [LINKS.w - 0.1, n, LOW], [LINKS.w - 2.0, n, 3.95], [LINKS.w - 2.3, b0, 4.15]]),
    ...nearOnly(range(7).flatMap((i) => { const b = b0 - 0.5 - i * 0.98; return [strut([LINKS.w, b, LOW - 0.1], [LINKS.w - 2.2, b, 4.0], 0.07, 0.18, STEEL), box(LINKS.w, b - 0.035, LINKS.e, b + 0.035, 2.9, 3.0, STEEL)]; }))])(NORTH.n - 0.12, LINKS.n),
];

const kerb = (o: readonly AB[]): RoofPart[] => { const [[a0, b0], , [a1, b1]] = o as [AB, AB, AB, AB]; return [box(a0 - 0.07, b0 - 0.07, a1 + 0.07, b1 + 0.07, 0, 0.36, '#bdb6a8'), box(a0 + 0.18, b0 + 0.18, a1 - 0.18, b1 - 0.18, 0.3, 0.4, '#5d4c3a')]; };
const flowers = (o: readonly AB[], seed: number): RoofPart[] => { const [[a0, b0], , [a1, b1]] = o as [AB, AB, AB, AB]; return nearOnly(range(64).map((i) => { const k = (i * 0.618 + seed) % 1, m = (i * 0.755 + seed * 1.7) % 1, a = a0 + 0.35 + k * (a1 - a0 - 0.7), b = b0 + 0.35 + m * (b1 - b0 - 0.7), r = 0.13 + (i % 3) * 0.04, h = 0.5 + (i % 4) * 0.05, t = i * 1.3; return hull([[a, b, 0.36], [a, b, h], ...range(4).map((q) => [a + r * Math.cos(t + q * 1.571), b + r * Math.sin(t + q * 1.571), 0.42 + (q % 2) * 0.05] as const)], ['#5b7a3c', '#c5342c', '#5b7a3c', '#e3dfdc', '#c5342c', '#d9788c'][(i * 5 + (seed > 0.5 ? 1 : 0)) % 6]!); })); };
const upright = (at: (u: number, v: number, t: number) => ReturnType<Face['at3']>): Face => ({ at3: (s: number, t: number, y: number) => at(s, y, t) }) as unknown as Face;
const boards: RoofPart[] = [4.2, -0.27, -4.72].flatMap((b, i) => {
  const a0 = P.w - 0.95, a1 = P.w - 0.18, word = i === 1 ? 'HERES WHERE IT CHANGES' : 'ROTMAN', size = i === 1 ? 0.17 : 0.46, y0 = 2.05, y1 = 4.75, len = textWidth(word, size), k = Math.min(1, (y1 - y0 - 0.3) / len), z = size * k;
  return [box(a0, b - 0.09, a1, b + 0.09, y0, y1, '#17171a'), box(a0 + 0.07, b - 0.1, a0 + 0.13, b + 0.1, y0, y1, '#c93257'), ...nearOnly([box(a1, b - 0.03, P.w, b + 0.03, y0 + 0.3, y0 + 0.36, DARK), box(a1, b - 0.03, P.w, b + 0.03, y1 - 0.36, y1 - 0.3, DARK),
    ...[1, -1].flatMap((side) => lettering(upright((u, v, t) => p3([side > 0 ? a1 - 0.18 - v : a0 + 0.24 + v, b + side * (0.08 + t)], y0 + 0.15 + u)), 0, 0, z, word, i === 1 ? '#f1efee' : '#e23a62', { bold: 0.24, deep: 0.05 }))])];
});
const PANEL = drawn([-26.0, -23.55], [-26.0, -22.15]), PANELB = drawn([-25.9, -22.15], [-25.9, -23.55]);
const words = (W: Front, s: number, y: number, z: number, text: string, colour: string, o: { bold?: number; t?: number } = {}): RoofPart[] => lettering(W.F, s, y, z, text, colour, { bold: Math.max(o.bold ?? 0.2, 0.034 / z), t: o.t ?? 0, deep: 0.05 });
const print = (W: Front, s: number, y: number, z: number, text: string, colour: string): RoofPart => { const l = textWidth(text, z); return W.F.solid([[s, y], [s + l, y], [s + l, y + z * 0.7], [s, y + z * 0.7]], -0.02, 0.03, colour); };
const LOWSIGN = drawn([-27.12, SIGN[0]![1]], [-27.12, SIGN[3]![1]]), BOARD = onWall([NORTH.nw[0], NORTH.nw[1]], [NORTH.knee[0], NORTH.knee[1]]);
const SIGNS: RoofPart[] = [
  ...BEDS.flatMap((o, i) => [...kerb(o), ...flowers(o, 0.2 + i * 0.3)]), ...boards,
  box(-26.0, -23.55, -25.9, -22.15, 0.55, 2.5, '#1d2f63'), box(-26.03, -23.72, -25.87, -23.55, 0.3, 2.4, '#4b5157'), box(-26.03, -22.15, -25.87, -21.98, 0.3, 2.4, '#4b5157'),
  ...nearOnly([PANEL, PANELB].flatMap((W) => [...words(W, 0.13, 2.1, 0.2, 'I0S', '#f2f2ef'), print(W, 0.75, 2.16, 0.1, 'TORONTO', '#e6e6e2'), print(W, 0.13, 1.6, 0.1, 'JOSEPH L ROTMAN', '#f2f2ef'), print(W, 0.13, 1.42, 0.07, 'SCHOOL OF MANAGEMENT', '#d9dbdf'), bar(W, W.p[1] + (W === PANEL ? 0.12 : -0.12), W.p[1] + (W === PANEL ? 0.32 : -0.32), 0.68, 0.88, 0.03, '#e9e9e6')])),
  box(-27.12, -12.37, -26.58, -7.83, 0, 1.12, STONE), box(-27.15, -12.4, -26.55, -7.8, 1.1, 1.32, '#bdb4a4'),
  ...nearOnly([print(LOWSIGN, 0.72, 0.76, 0.062, 'JOSEPH L ROTMAN SCHOOL OF MANAGEMENT', '#77705f'), print(LOWSIGN, 0.72, 0.62, 0.062, 'UNIVERSITY OF TORONTO', '#77705f'), ...words(LOWSIGN, 2.68, 0.55, 0.27, 'ROTMAN', '#6b6357', { bold: 0.24 }), bar(LOWSIGN, -11.95, -11.7, 0.56, 0.92, 0.02, '#8d8475')]),
  bar(BOARD, -26.9, -25.95, 2.25, 3.75, 0.1, '#17171a'), ...nearOnly(['HERES', 'WHERE IT', 'CHANGES'].flatMap((w, i) => words(BOARD, 0.62, 2.82 - i * 0.2, 0.13, w, '#e23a62', { t: 0.09, bold: 0.24 }))),
];
export const streetFront = (): RoofPart[] => [...PAVILION, ...CORNERBAY, ...DOORWAY, ...BLOCKS, ...DOORSTEP, ...PLAZA, ...SIGNS];
