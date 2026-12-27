import type { RoofPart } from '../../appearance/profile.ts';
import { glazing } from './glass-walls.ts';
import { nearOnly } from './near-only.ts';
import {
  bar, BLIND, block, box, CANOPY, course, DARK, drawn, FELT, FRAME, GLASS, hull, joints, lamp, METAL, onWall, p3, PAVER, range, ROOF, SEAM, sheet, SKY, STONE, STONE_LINE, stretch, strips, strut, whole, type Front, type Strip,
} from './rotman-school-of-management-pieces.ts';
import { BAND, CAP2, CAP3, COURT, DECK, EAST, FOOT, NORTH, PAVN, SOUTH, type AB } from './rotman-school-of-management-plan.ts';

const E = EAST, S = SOUTH;
const row = (v0: number, v1: number, y0: number, y1: number, n: number, glass = GLASS): Strip => ({ v0, v1, y0, y1, n, glass, rows: [y0 + (y1 - y0) * 0.62] });
const pairs = (list: readonly number[], w: number, y0: number, y1: number, glass = GLASS): Strip[] => list.map((v) => ({ v0: v + w / 2, v1: v - w / 2, y0, y1, n: 2, rows: [y0 + (y1 - y0) * 0.36, y0 + (y1 - y0) * 0.7], glass }));

const X = E.e - 0.06, FOLD = 16.95, TOP = 19.4, IN = 22.35, WALK = E.inner;
const upper = (b0: number, b1: number, x: number): RoofPart => hull([b0, b1].flatMap((b) => [[15.9, b, CAP2] as const, [x, b, CAP2] as const, [x, b, FOLD] as const, [x - (X - IN), b, TOP - 0.06] as const, [15.9, b, TOP - 0.06] as const]), METAL);
const mansard = (b0: number, b1: number, x: number): RoofPart[] => sheet([[x - (X - IN), b1, TOP], [x + 0.08, b1, FOLD], [x + 0.08, b0, FOLD], [x - (X - IN), b0, TOP]], { thick: 0.1 });
const MID = drawn([X, E.s], [X, E.n]), END = drawn([X, E.end], [X, E.s2]), MW = onWall([E.e, E.s], [E.e, E.n]), SW = onWall([23.57, E.end], [23.57, E.s2]);
const dormer = (b: number): RoofPart[] => {
  const W = drawn([X + 0.1, b + 0.52], [X + 0.1, b - 0.52]);
  return [hull([b - 0.52, b + 0.52].flatMap((v) => [[X + 0.1, v, 16.25] as const, [X + 0.1, v, 17.42] as const, [X - 0.9, v, 17.42] as const, [X - 0.05, v, 16.25] as const]), METAL), box(X - 0.95, b - 0.62, X + 0.25, b + 0.62, 17.4, 17.5, ROOF), ...strips(W, [{ v0: b + 0.42, v1: b - 0.42, y0: 16.35, y1: 17.33, n: 2, rows: [16.95], glass: Math.round(b) % 3 ? GLASS : BLIND }], { bar: 0.06 })];
};
const slot = (b1: number, b0: number, x: number): RoofPart[] => {
  const W = drawn([x + 0.02, b1], [x + 0.02, b0]), f = { s0: 0.12, s1: W.F.length - 0.12 };
  return [bar(W, b1, b0, 0, 18.75, 0.03, METAL), ...([[0.3, 3.9, 4], [4.7, 7.9, 4], [8.6, 11.4, 4], [12.4, 14.9, 3], [15.5, 18.5, 4]] as const).flatMap(([y0, y1, r], i) => glazing(W.F, { ...f, y0, y1 }, 4, r, FRAME, i % 2 ? BLIND : SKY, { out: 0.08, bar: 0.08 }))];
};
const LOUVRES = [6.4, 4.3, 1.75, -0.35, -2.95, -5.0], GROUNDM = [7.9, 4.0, 0.1, -3.8, -7.7], GROUNDS = [27.3, 23.4, 19.8, 15.4], UPS = [27.9, 23.4, 20.8, 18.6, 16.0];
const lowWindow = (W: Front, b: number, w = 3.0): RoofPart[] => [bar(W, b + w / 2, b - w / 2, 0.42, 1.0, 0.05, METAL), ...strips(W, [{ v0: b + w / 2, v1: b - w / 2, y0: 1.0, y1: 3.65, n: 4, rows: [2.35, 3.05], lights: [0.85, 1, 1, 0.85] }], { bar: 0.12, deep: 0.1 })];
const LANE: RoofPart[] = [
  upper(E.n, E.s, X), upper(E.s2, E.end, X + 0.05), hull([E.n2, E.n].flatMap((b) => [[15.9, b, CAP2] as const, [E.notch, b, CAP2] as const, [E.notch, b, 18.75] as const, [15.9, b, TOP - 0.06] as const]), METAL), hull([E.s, E.s2].flatMap((b) => [[15.9, b, CAP2] as const, [E.notch, b, CAP2] as const, [E.notch, b, 18.75] as const, [15.9, b, TOP - 0.06] as const]), METAL),
  ...mansard(E.n - 0.1, E.s + 0.1, X), ...mansard(E.s2 - 0.1, E.end + 0.1, X + 0.05), ...slot(E.s2, E.s, E.notch), ...slot(E.n, E.n2, E.notch),
  ...strips(MID, [row(9.75, 6.45, 9.65, 11.0, 6), row(3.9, -2.95, 9.65, 11.0, 12), row(-5.8, -11.5, 9.65, 11.0, 10), row(6.2, 4.5, 9.6, 11.45, 3, SKY), row(-3.3, -5.1, 9.6, 11.4, 3, SKY),
    row(9.75, 6.45, 13.0, 14.4, 6, BLIND), row(3.9, -3.25, 13.0, 14.4, 12), row(-5.8, -11.7, 13.0, 14.4, 10, BLIND), row(6.2, 4.4, 12.15, 14.85, 3, BLIND), row(-3.4, -5.25, 12.3, 14.95, 3, GLASS)]),
  ...strips(END, [row(30.1, 24.35, 9.65, 11.0, 10), row(21.4, 13.7, 9.65, 11.0, 13), row(24.15, 22.25, 9.6, 11.4, 3, SKY), row(29.9, 24.0, 13.0, 14.35, 10), row(21.45, 13.35, 13.0, 14.35, 13, BLIND), row(23.85, 22.25, 12.0, 14.75, 3, BLIND)]),
  ...[7.33, 4.95, 2.57, 0.2, -2.24, -4.62, -6.98, -9.41, 27.44, 24.97, 22.64, 20.33, 17.96, 15.58].flatMap(dormer),
  joints([whole(MID, CAP2, 16.2), whole(END, CAP2, 16.2)], 0.62, SEAM), joints([whole(MID, CAP2, 16.2), whole(END, CAP2, 16.2)], 2.3, SEAM, 'ribs'),
  ...LOUVRES.flatMap((b): RoofPart[] => [bar(MW, b + 0.85, b - 0.85, 5.2, 7.6, 0.03, '#15181c')]), { type: 'scoreLines', dir: 'courses', pitch: 0.125, width: 0.055, out: 0.05, colour: '#d5d8da', faces: LOUVRES.map((b) => stretch(MW, b + 0.8, b - 0.8, 5.25, 7.55, 0.03)) },
  ...nearOnly(LOUVRES.flatMap((b) => [bar(MW, b + 0.88, b + 0.8, 5.17, 7.63, 0.08, FRAME), bar(MW, b - 0.8, b - 0.88, 5.17, 7.63, 0.08, FRAME), bar(MW, b + 0.88, b - 0.88, 7.55, 7.63, 0.08, FRAME)])),
  ...strips(MW, pairs([-6.95, -9.05], 1.6, 5.25, 7.5, BLIND), { bar: 0.1 }), ...strips(SW, pairs(UPS, 1.6, 5.25, 7.45), { bar: 0.1 }),
  ...GROUNDM.flatMap((b) => lowWindow(MW, b)), ...GROUNDS.slice(1).flatMap((b) => lowWindow(SW, b, 3.0)), ...strips(SW, [{ v0: 29.4, v1: 28.7, y0: 2.2, y1: 2.9, n: 1 }]),
  ...[MW, SW].flatMap((W, i): RoofPart[] => {
    const wins = i ? GROUNDS.slice(1) : GROUNDM, ends = [W.p[1], ...wins.flatMap((b) => [b + 1.5, b - 1.5]), W.q[1]];
    return [bar(W, W.p[1], W.q[1], 0, 0.42, 0.05, STONE), ...range(ends.length / 2).map((k) => bar(W, ends[2 * k]!, ends[2 * k + 1]!, 0.4, FOOT + 0.2, 0.05, STONE)), course(W, 9.0, CAP2 + 0.05, 0.12, STONE, 0.12), joints([whole(W, 0, 0.42, 0.05)], 0.9, STONE_LINE, 'ribs')];
  }),
  ...([[[E.e, E.n], [E.notch, E.n]], [[E.notch, E.s], [E.e, E.s]], [[23.57, E.s2], [E.notch, E.s2]]] as const).flatMap(([p, q]) => { const W = onWall(p, q); return [course(W, 0, FOOT + 0.2, 0.05, STONE), course(W, 9.0, CAP2 + 0.05, 0.12, STONE)]; }),
  ...lamp(MW, 9.72, 4.3), ...lamp(MW, 2.05, 4.3), ...lamp(MW, -9.75, 4.3), ...lamp(SW, 13.3, 4.3), ...lamp(SW, 25.6, 4.3), ...nearOnly([bar(MW, 9.1, 8.5, 3.95, 4.2, 0.05, '#4b4f52')]),
];

const INNER = drawn([WALK, E.end], [WALK, E.n2]), RIDGE = 21.45, EAVE = 18.45;
const inner = hull([E.n2, E.end].flatMap((b) => [[E.w + 0.05, b, COURT] as const, [WALK, b, COURT] as const, [WALK, b, RIDGE - 0.1] as const, [E.w + 0.05, b, EAVE - 0.1] as const]), METAL);
const CW = onWall([E.w, E.n], [E.w, S.n]), CU = drawn([E.w + 0.05, E.n], [E.w + 0.05, S.n]);
const INSIDE: RoofPart[] = [
  inner, ...sheet([[E.w - 0.25, E.end + 0.1, EAVE], [WALK + 0.12, E.end + 0.1, RIDGE], [WALK + 0.12, E.n2 - 1, RIDGE], [E.w - 0.25, E.n2 - 0.6, EAVE]]),
  box(WALK, E.n2, IN - 0.05, E.end, TOP - 0.1, TOP + 0.02, PAVER), box(WALK, -15.9, IN - 0.3, -14.9, TOP, 20.6, METAL),
  ...strips(INNER, [...range(8).map((i) => 5.93 - 2.37 * i), 16.5, 14.2, 18.9, 21.3, 23.7].map((b): Strip => ({ v0: b + 0.42, v1: b - 0.42, y0: 20.0, y1: 20.85, n: 2, rows: [20.42] }))), joints([whole(INNER, TOP, RIDGE - 0.1)], 0.7, SEAM, 'ribs'),
  bar(CW, -11.9, 12.4, DECK, 13.95, 0.03, METAL), ...strips(CW, [row(-11.8, 12.3, 12.75, 13.85, 34, SKY)], { out: 0.06 }), course(CW, COURT - 0.32, COURT + 0.05, 0.12, STONE), ...strips(CU, [row(-12.6, 12.6, 15.25, 17.1, 36, BLIND)]),
];

const SE0 = onWall([19, E.end], [23.57, E.end]), SE1 = onWall([S.e, E.end], [19, E.end]), SE2 = onWall([S.join[0], S.join[1]], [S.e, S.join[1]]), SEU = drawn([S.join[0], E.end - 0.05], [WALK, E.end - 0.05]);
const SOUTHEND: RoofPart[] = [
  hull([S.join[0], WALK].flatMap((a) => [[a, 25, CAP3] as const, [a, E.end - 0.05, CAP3] as const, [a, E.end - 0.05, a < 10 ? 18.2 : RIDGE - 0.15] as const, [a, 25, a < 10 ? 18.2 : RIDGE - 0.15] as const]), METAL),
  ...sheet([[S.join[0] - 0.2, E.end + 0.1, 18.3], [E.w, E.end + 0.1, 18.95], [E.w, 25, 18.95], [S.join[0] - 0.2, 25, 18.3]]),
  ...strips(SEU, [row(8.2, 19.4, 13.3, 14.8, 18), row(8.6, 11.6, 16.0, 17.4, 5, SKY), row(13.4, 19.4, 16.6, 18.1, 10)]), joints([whole(SEU, CAP3, 18)], 0.62, SEAM),
  ...strips(SE1, [{ v0: 14.2, v1: 15.8, y0: 5.25, y1: 7.45, n: 2, rows: [6.0, 6.8] }, { v0: 16.6, v1: 18.2, y0: 5.25, y1: 7.45, n: 2, rows: [6.0, 6.8] }, { v0: 15.4, v1: 17.0, y0: 9.6, y1: 11.2, n: 2, rows: [10.4] }], { bar: 0.1 }), ...strips(SE0, [{ v0: 20.4, v1: 22.0, y0: 5.25, y1: 7.45, n: 2, rows: [6.0, 6.8] }], { bar: 0.1 }),
  course(SE0, 9.0, CAP2 + 0.05, 0.12, STONE, 0.1), course(SE0, 0, FOOT + 0.2, 0.05, STONE), course(SE1, 0, FOOT + 0.2, 0.05, STONE), course(SE1, 12.5, CAP3 + 0.05, 0.12, STONE), course(SE2, 12.5, CAP3 + 0.05, 0.12, STONE), course(SE2, 0, FOOT + 0.2, 0.05, STONE),
];

const G0 = 20.6, G1 = 23.3, Y0 = 12.7;
const GABLE = drawn([S.w, S.n], [S.w, S.ridge]), HIGH = drawn([S.w, S.ridge], [E.w + 1.6, S.ridge]), LEANW = drawn([S.w, S.ridge], [S.w, S.leanS]), LEANS = drawn([S.w, S.leanS], [S.lean, S.leanS]);
const slope = (b: number): number => 20.95 - ((b - S.ridge) * 2.0) / (S.leanS - S.ridge);
const V0: AB = [S.w, 19.5], V1: AB = [S.w, 23.95], VP: AB = [S.w - 1.35, 23.1];
const wedge: RoofPart[] = [
  hull([[...V0, Y0], [...V1, Y0], [...VP, Y0], [...V0, 19.6], [...V1, 19.75], [...VP, 16.5]].map(([a, b, y]) => [a!, b!, y!] as const), FRAME),
  ...((W: Front) => glazing(W.F, { s0: 0.12, s1: W.F.length - 0.1, y0: Y0 + 0.15, y1: 16.35 }, 5, 5, FRAME, BLIND, { out: 0.05, second: SKY, dark: (c, r) => (c + r) % 3 === 0 }))(drawn(V0, VP)), ...((W: Front) => glazing(W.F, { s0: 0.08, s1: W.F.length - 0.08, y0: Y0 + 0.15, y1: 16.35 }, 2, 5, FRAME, SKY, { out: 0.05 }))(drawn(VP, V1)),
  { ...hull([[S.w - 0.02, 19.45, 19.62], [S.w - 0.02, 24.0, 19.78], [S.w - 1.42, 23.12, 16.45], [S.w - 0.02, 19.45, 19.74], [S.w - 0.02, 24.0, 19.9], [S.w - 1.42, 23.12, 16.57]], FRAME), glass: '#9dbccb', bands: [0.25, 0.5, 0.75].map((k) => ({ from: p3([S.w - 1.3, 23.05], 16.8), to: p3([S.w - 0.1, 19.6 + k * 4.2], 19.72), width: 0.85 })) },
];
const MANS = { y: 17.4, b: 28.35, top: 20.4 } as const, SU = drawn([S.lean, S.wall - 0.05], [S.join[0], S.wall - 0.05]), SB = onWall([S.lean, S.wall], [S.join[0], S.wall]), WB = onWall([S.lean, S.leanS], [S.lean, S.wall]);
const southDormer = (a: number): RoofPart[] => {
  const y0 = 16.6, b = S.wall + 0.08, W = drawn([a - 0.62, b], [a + 0.62, b]);
  return [hull([a - 0.62, a + 0.62].flatMap((v) => [[v, b, y0] as const, [v, b, 18.45] as const, [v, b - 1.0, 18.45] as const, [v, b - 0.15, y0] as const]), METAL), block([[a - 0.75, b - 1.1], [a + 0.75, b - 1.1], [a + 0.75, b + 0.15], [a - 0.75, b + 0.15]], 18.4, 18.52, ROOF), ...strips(W, [{ v0: a - 0.5, v1: a + 0.5, y0: y0 + 0.12, y1: 18.3, n: 2, rows: [17.6] }])];
};
const SOUTHRANGE: RoofPart[] = [
  hull([S.w, E.w + 1.6].flatMap((a) => [[a, S.n, Y0] as const, [a, S.ridge, Y0] as const, [a, S.ridge, G1 - 0.1] as const, [a, S.n, G0 - 0.1] as const]), METAL), ...sheet([[S.w - 0.12, S.ridge + 0.1, G1], [E.w + 1.7, S.ridge + 0.1, G1], [E.w + 1.7, S.n - 0.12, G0], [S.w - 0.12, S.n - 0.12, G0]]),
  joints([[p3([S.w, S.n], Y0), p3([S.w, S.ridge], Y0), p3([S.w, S.ridge], G1 - 0.1), p3([S.w, S.n], G0 - 0.1)], whole(HIGH, 20.5, G1 - 0.1)], 0.62, SEAM, 'ribs'),
  ...strips(GABLE, [row(14.05, 19.2, 17.25, 18.75, 9), row(14.05, 19.2, 13.3, 14.9, 9, BLIND)]), ...wedge, ...strips(HIGH, [{ v0: -6.6, v1: -2.0, y0: 21.7, y1: 22.8, n: 10, rows: [22.25], glass: BLIND }]),
  ...strips(drawn([E.w + 1.6, S.n], [S.w, S.n]), [row(5.6, -13.2, 17.25, 18.75, 26), row(9.6, -13.2, 13.3, 14.9, 32, BLIND)]), bar(HIGH, -13.2, -11.2, 21.2, 22.6, 0.25, '#d5d6d2'), ...strips(drawn([E.w + 1.6, S.ridge], [E.w + 1.6, S.n]), [23.6, 21.4].map((b): Strip => ({ v0: b + 0.5, v1: b - 0.5, y0: 21.2, y1: 22.3, n: 1, glass: '#c9cdca' }))),
  hull([[S.w, S.ridge], [S.w, S.leanS], [S.lean, S.leanS], [S.lean, S.ridge]].flatMap(([a, b]) => [[a!, b!, Y0] as const, [a!, b!, slope(b!) - 0.08] as const]), METAL), ...sheet([[S.w - 0.1, S.leanS + 0.1, slope(S.leanS)], [S.lean, S.leanS + 0.1, slope(S.leanS)], [S.lean, S.ridge, 20.95], [S.w - 0.1, S.ridge, 20.95]]),
  ...strips(LEANW, [{ v0: 25.25, v1: 29.1, y0: 16.85, y1: 18.6, n: 6, rows: [17.4, 18.0], glass: SKY }, { v0: 25.25, v1: 27.2, y0: 18.67, y1: 19.4, n: 3, glass: SKY }, { v0: 25.25, v1: 29.1, y0: 13.8, y1: 16.0, n: 6, rows: [14.35, 14.9, 15.45] }], { bar: 0.1 }), joints([stretch(LEANW, S.ridge, S.leanS, Y0, 18.6)], 0.7, SEAM, 'ribs'),
  ...glazing(LEANS.F, { s0: 0.15, s1: 3.0, y0: 11.2, y1: 18.3 }, 3, 9, FRAME, SKY, { out: 0.06, second: '#8fa09b', dark: (c, r) => r % 3 === 1 }),
  ...((W: Front) => [course(W, 0, 11.2, 0.02, METAL), ...glazing(W.F, { s0: 1.05, s1: W.F.length - 0.1, y0: 0.3, y1: 11.1 }, 4, 14, FRAME, GLASS, { out: 0.07, second: SKY, dark: (c, r) => (c + r * 2) % 5 === 0 })])(onWall([S.w, S.leanS], [S.lean, S.leanS])),
  hull([S.lean, S.join[0] + 0.2].flatMap((a) => [[a, S.ridge, CAP3] as const, [a, S.wall - 0.05, CAP3] as const, [a, S.wall - 0.05, MANS.y] as const, [a, MANS.b, MANS.top] as const, [a, S.ridge, MANS.top] as const]), METAL), ...sheet([[S.lean - 0.1, S.wall + 0.05, MANS.y], [S.join[0] + 0.2, S.wall + 0.05, MANS.y], [S.join[0] + 0.2, MANS.b, MANS.top + 0.06], [S.lean - 0.1, MANS.b, MANS.top + 0.06]], { thick: 0.1 }),
  box(S.lean, S.ridge, E.w + 1.6, MANS.b, MANS.top - 0.05, MANS.top + 0.05, FELT), box(S.join[0], S.ridge, E.w + 1.6, MANS.b + 0.2, 18, MANS.top, METAL), ...[-7.5, -4.3, -1.1, 2.1, 5.3].flatMap(southDormer),
  ...strips(SU, [row(-9.2, 6.9, 13.35, 14.95, 22)]), joints([whole(SU, CAP3, 16.5)], 0.62, SEAM),
  course(SB, 12.5, CAP3 + 0.05, 0.12, STONE), course(SB, 0, FOOT + 0.2, 0.05, STONE), course(WB, 0, FOOT + 0.2, 0.05, STONE),
  ...strips(SB, [row(-4.6, 1.8, 9.2, 11.3, 6, BLIND), { v0: 3.6, v1: 5.2, y0: 9.2, y1: 11.3, n: 2, rows: [10, 10.7] }, { v0: -8.6, v1: -7.0, y0: 5.2, y1: 7.5, n: 2, rows: [6, 6.8] }, { v0: -5.6, v1: -2.4, y0: 5.2, y1: 7.5, n: 4, rows: [6, 6.8] }, { v0: -1.0, v1: 2.2, y0: 5.2, y1: 7.5, n: 4, rows: [6, 6.8] }, { v0: 3.6, v1: 5.2, y0: 5.2, y1: 7.5, n: 2, rows: [6, 6.8] }], { bar: 0.1 }),
  box(4.6, 16.0, 7.2, 18.2, 21.0, 22.6, '#d9d9d4'), ...nearOnly(range(4).map((i) => box(7.7 + i * 0.9, 14.0 + (i % 2) * 0.8, 8.1 + i * 0.9, 14.1 + (i % 2) * 0.8, 20.75, 21.35, DARK))),
];

const H0 = 12.95, hipW = -9.2, hipE = 8.4, hipN = -12.2, hipS = 10.4;
type Point = readonly [a: number, b: number, y: number];
const rn: Point = [-0.6, -6.9, 16.5], rm: Point = [-0.1, 1.9, 15.9], rs: Point = [0, 6.2, 14.9], NW: Point = [-2.8, hipN - 0.05, H0 + 0.05], NE: Point = [2.6, hipN - 0.05, H0 + 0.05], PW: Point = [-0.9, 1.9, 14.95], PE: Point = [1.6, 1.9, 14.95], GSW: Point = [-2.5, hipS - 0.2, H0 + 0.08], GSE: Point = [2.4, hipS - 0.2, H0 + 0.08];
const mid = (p: Point, q: Point, k: number): Point => [p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k, p[2] + (q[2] - p[2]) * k];
const rafters = (p: Point, q: Point, u: Point, v: Point, n: number): RoofPart[] => range(n - 1).flatMap((i) => { const k = (i + 1) / n, x = mid(p, v, k), y = mid(u, q, k), m = x[2] > y[2] ? x : y; return [strut(mid(p, q, k), m, 0.07, 0.1, BAR), strut(m, mid(u, v, k), 0.07, 0.1, BAR)]; });
const PANE = '#7f9b9f', BAR = '#c9d2d3';
const panes = (a0: number, b0: number, y0: number, a1: number, b1: number, y1: number, width: number) => ({ from: p3([a0, b0], y0), to: p3([a1, b1], y1), width });
const COURTROOF: RoofPart[] = [
  box(-14.5, -15.25, E.w, S.n, DECK - 0.03, DECK + 0.07, PAVER), box(PAVN.e + 0.05, -12.6, -14.5, S.n, DECK - 0.03, DECK + 0.07, PAVER), box(hipW - 0.3, hipN - 0.3, hipE + 0.3, hipS + 0.3, DECK, H0, STONE),
  hull([[hipW, hipN, H0], [hipE, hipN, H0], [hipE, hipS, H0], [hipW, hipS, H0], [-0.4, -5.2, 15.4], [-0.4, 3.6, 15.4]], ROOF),
  joints([[p3([hipW, hipN], H0), p3([hipW, hipS], H0), p3([-0.4, 3.6], 15.4), p3([-0.4, -5.2], 15.4)], [p3([hipE, hipS], H0), p3([hipE, hipN], H0), p3([-0.4, -5.2], 15.4), p3([-0.4, 3.6], 15.4)], [p3([hipE, hipN], H0), p3([hipW, hipN], H0), p3([-0.4, -5.2], 15.4)], [p3([hipW, hipS], H0), p3([hipE, hipS], H0), p3([-0.4, 3.6], 15.4)]], 0.6, '#75818c', 'ribs', { width: 0.04, out: 0.06 }),
  { ...hull([NW, NE, PW, PE, rn, rm], PANE), glass: '#7f9da1', bands: [panes(-1.7, hipN + 0.2, 13.2, -0.7, -6.9, 16.2, 1.1), panes(0, hipN + 0.1, 13.1, -0.5, -6.8, 16.3, 1.1), panes(1.6, hipN + 0.2, 13.2, -0.3, -6.9, 16.2, 1.1)] },
  { ...hull([[PW[0], PW[1], 14.75], [PE[0], PE[1], 14.75], GSW, GSE, rm, rs], PANE), glass: '#7f9da1', bands: [panes(-1.4, hipS - 0.5, 13.2, -0.6, 6.6, 14.7, 1.1), panes(0.9, hipS - 0.5, 13.2, -0.2, 6.6, 14.7, 1.1)] },
  ...([[rn, rm], [rm, rs], [NW, rn], [NE, rn], [GSW, rs], [GSE, rs], [NW, PW], [NE, PE], [PW, GSW], [PE, GSE], [NW, NE], [GSW, GSE], [PW, rm], [PE, rm]] as const).map(([p, q]) => strut(p, q, 0.13, 0.14, BAR)),
  ...nearOnly([...rafters(NW, PW, rn, rm, 7), ...rafters(NE, PE, rn, rm, 7), ...rafters(PW, GSW, rm, rs, 4), ...rafters(PE, GSE, rm, rs, 4), ...[1, 2, 3].flatMap((k) => [strut(mid(NW, NE, k / 4), rn, 0.07, 0.1, BAR), strut(mid(GSW, GSE, k / 4), rs, 0.07, 0.1, BAR)])]),
  box(PAVN.w + 0.9, PAVN.n + 1.6, PAVN.e + 0.1, PAVN.s - 0.6, DECK - 0.02, DECK + 0.2, FELT), box(-17, 8.4, -14.8, 11.6, DECK, DECK + 0.85, '#8d8a80'), box(-16.8, 8.6, -15.0, 11.4, DECK + 0.85, DECK + 0.95, '#a7a59c'),
  ...nearOnly([box(-14.36, -1.06, -14.24, -0.94, 12.6, 14.4, DARK), box(-14.5, -1.6, -14.1, -0.6, 14.3, 14.4, DARK)]),
];
const RETURNS: RoofPart[] = [
  ...[onWall([E.e, E.n], [E.notch, E.n]), onWall([E.notch, E.s], [E.e, E.s]), onWall([23.57, E.s2], [E.notch, E.s2]), onWall([E.notch, E.n], [E.notch, E.n2]), onWall([E.notch, E.s2], [E.notch, E.s])].map((W) => course(W, 0, FOOT, 0.05, STONE)),
  ...[onWall([E.notch, E.n2], [NORTH.e, E.n2]), onWall([NORTH.slot[1], NORTH.n], [NORTH.slot[1], NORTH.back]), onWall([NORTH.slot[0], NORTH.back], [NORTH.slot[0], NORTH.n])].flatMap((W) => [course(W, 0, FOOT, 0.05, STONE), course(W, 4.45, BAND, 0.05, STONE)]),
];
export const eastAndSouth = (): RoofPart[] => [...RETURNS, ...LANE, ...INSIDE, ...SOUTHEND, ...SOUTHRANGE, ...COURTROOF];
