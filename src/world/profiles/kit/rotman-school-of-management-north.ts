import type { RoofPart } from '../../appearance/profile.ts';
import { glazing } from './glass-walls.ts';
import { nearOnly } from './near-only.ts';
import {
  bar, block, BLIND, box, course, DARK, drawn, FASCIA, FRAME, GLASS, hull, joints, lamp, METAL, onWall, p3, range, ROOF, SEAM, sheet, SKY, STONE, STONE_LINE, stretch, strips, strut, whole, type Front, type Strip,
} from './rotman-school-of-management-pieces.ts';
import { BAND, CAP2, CAP3, DOORS, EAST, endOf, FOOT, NICHE, NORTH, TOWER, type AB } from './rotman-school-of-management-plan.ts';

const N = NORTH, [SL0, SL1] = N.slot, W0 = N.nw[1];
const at = (b: number, d = 0): AB => [endOf(b) - d, b];
const EAVE = 20.5, KNEE = { b: -26.65, y: 22.95 }, RIDGE = { b: -23.2, y: 23.75 }, COURTEAVE = { b: -14.85, y: 19.15 };

const outer = (a0: number | 'end', a1: number, y0: number): RoofPart => {
  const ring = [[W0 + 0.05, y0], [W0 + 0.05, EAVE], [KNEE.b, KNEE.y - 0.1], [N.back, 23.2], [N.back, y0]] as const;
  return hull([...(a0 === 'end' ? [...ring, [N.knee[1], y0], [N.knee[1], 23.2]] as const : ring).map(([b, y]) => [a0 === 'end' ? endOf(b) + 0.04 : a0, b, y] as const), ...ring.map(([b, y]) => [a1, b, y] as const)], METAL);
};
const METALS: RoofPart[] = [
  outer('end', SL0, CAP2), outer(SL1, N.e - 0.04, CAP3),
  hull([[-25, 18], [-25, 23.1], [RIDGE.b, 23.62], [COURTEAVE.b, COURTEAVE.y - 0.1], [COURTEAVE.b, 17.95], [N.back, 17.95]].flatMap(([b, y]) => [[endOf(b!) + 0.04, b!, y!] as const, [N.e - 0.04, b!, y!] as const]), METAL),
  block([[endOf(N.back) + 0.04, N.back], [SL0, N.back], [SL0, N.mid], at(N.mid, -0.04)], CAP2, 18, METAL),
  box(TOWER.a1, N.back, N.e - 0.04, -15.95, CAP3, 18, METAL),
  block([at(N.mid, -0.3), [TOWER.a1, N.mid], [TOWER.a1, N.s - 0.35], [N.stack[0] + 0.35, N.s - 0.35]], 16.4, 18, METAL),
];
const SHEETS: RoofPart[] = [
  ...sheet([[-16.45, COURTEAVE.b, COURTEAVE.y], [N.e + 0.12, COURTEAVE.b, COURTEAVE.y], [N.e + 0.12, RIDGE.b, RIDGE.y], [-18.2, RIDGE.b, RIDGE.y]], { thick: 0.2 }),
  ...sheet([[-18.2, RIDGE.b, RIDGE.y], [N.e + 0.12, RIDGE.b, RIDGE.y], [N.e + 0.12, N.back, 23.36], [-18.05, N.back, 23.36]], { thick: 0.2 }),
  ...([[-18.05, -17.95, -17.7, SL0], [SL1, SL1, SL1, N.e + 0.12]] as const).flatMap(([a0, a1, a2, e]) => [
    ...sheet([[a0, N.back, 23.36], [e, N.back, 23.36], [e, KNEE.b, KNEE.y], [a1, KNEE.b, KNEE.y]], { thick: 0.2 }),
    ...sheet([[a1, KNEE.b, KNEE.y], [e, KNEE.b, KNEE.y], [e, W0 - 0.1, EAVE], [a2, W0 - 0.1, EAVE]], { thick: 0.2 }),
  ]),
];

const END = drawn([endOf(W0 + 0.1), W0 + 0.1], [endOf(-23.4) - 0.02, -23.4]), END2 = drawn([endOf(-23.4) - 0.02, -23.4], [endOf(-15.6), -15.6]);
const poly = (W: Front, pts: readonly (readonly [b: number, y: number])[], out: number, colour: string) => W.F.solid(pts.map(([b, y]) => [W.s(b), y] as const), -0.04, out, colour);
const roofAt = (b: number): number => b < KNEE.b ? EAVE + ((KNEE.y - EAVE) * (b - W0)) / (KNEE.b - W0) : b < RIDGE.b ? KNEE.y + ((RIDGE.y - KNEE.y) * (b - KNEE.b)) / (RIDGE.b - KNEE.b) : RIDGE.y + ((COURTEAVE.y - RIDGE.y) * (b - RIDGE.b)) / (COURTEAVE.b - RIDGE.b);
const wallTop = (b: number): number => b < -25.2 ? 20.7 + (b + 27.2) * 0.35 : 21.4 - (b + 25.2) * 0.2;
const HOLLOW: RoofPart[] = [
  poly(END, [[-27.15, 20.75], [-26.55, 22.7], [-25.2, 23.0], [-25.2, 21.4]], 0.03, DARK), poly(END, [[-25.2, 21.4], [-25.2, 23.0], [-23.45, 23.4], [-23.45, 21.05]], 0.03, DARK),
  poly(END2, [[-23.45, 21.05], [-23.45, 23.4], [-23.2, 23.42], [-16.3, 19.75], [-16.3, 19.62]], 0.03, DARK),
  ...nearOnly(range(15).map((i) => -26.6 + i * 0.68).map((b) => { const W = b < -23.4 ? END : END2, t = roofAt(b) - 0.25, u = b + 0.55; return poly(W, [[b, t], [b + 0.09, t], [u + 0.09, Math.min(roofAt(u) - 0.3, wallTop(u))], [u, Math.min(roofAt(u) - 0.3, wallTop(u))]], 0.16, '#a9b0b3'); })),
  strut([-18.0, KNEE.b, KNEE.y - 0.16], [-18.2, RIDGE.b, RIDGE.y - 0.16], 0.16, 0.3, FASCIA), strut([-18.2, RIDGE.b, RIDGE.y - 0.16], [-16.45, COURTEAVE.b, COURTEAVE.y - 0.16], 0.16, 0.3, FASCIA), strut([-17.75, W0 - 0.05, EAVE - 0.1], [-18.0, KNEE.b, KNEE.y - 0.16], 0.16, 0.3, FASCIA),
];

const B0 = -25.5, B1 = -21.2, BAYOUT = 0.42;
const BAY = drawn([endOf(B0) - BAYOUT, B0], [endOf(B1) - BAYOUT, B1]);
const bayHead = (b: number): number => 16.55 + ((b - B0) * 1.3) / (B1 - B0);
const BAYPARTS: RoofPart[] = [
  hull([[endOf(B0) + 0.05, B0], [endOf(B0) - BAYOUT, B0], [endOf(B1) - BAYOUT, B1], [endOf(B1) + 0.05, B1]].flatMap(([a, b]) => [[a!, b!, 4.55] as const, [a!, b!, bayHead(b!) + 0.05] as const]), FASCIA),
  ...glazing(BAY.F, { s0: 0.05, s1: BAY.F.length - 0.05, y0: 5.25, y1: 16.45 }, 8, 16, FRAME, '#6f8488', { out: 0.08, bar: 0.09, second: SKY, dark: (c, r) => (c * 5 + r * 3) % 7 < 2 || r % 5 === 1 }),
  { ...hull([[endOf(-24.6) - BAYOUT - 0.07, -24.6, 16.42], [endOf(B1) - BAYOUT - 0.07, B1 - 0.05, 16.42], [endOf(B1) - BAYOUT - 0.07, B1 - 0.05, 17.72], [endOf(-24.6) - BAYOUT, -24.6, 16.42], [endOf(B1) - BAYOUT, B1 - 0.05, 16.42], [endOf(B1) - BAYOUT, B1 - 0.05, 17.72]], FRAME), glass: SKY,
    bands: [-24.0, -23.4, -22.8, -22.2, -21.6].map((b) => { const f = endOf(b) - BAYOUT - 0.07; return { from: p3([f, b], 16.5), to: p3([f, b], bayHead(b) - 0.1), width: 0.5 }; }) },
  hull([[endOf(B0) - 0.95, B0 - 0.05], [endOf(B1) - 0.95, B1 + 0.05], [endOf(B1) + 0.02, B1 + 0.05], [endOf(B0) + 0.02, B0 - 0.05]].flatMap(([a, b]) => [[a!, b!, bayHead(b!) - 0.02] as const, [a!, b!, bayHead(b!) + 0.14] as const]), '#c4cbcc'),
  joints([stretch(BAY, B0, B1, 4.55, 5.2)], 0.34, SEAM, 'courses', { start: 4.9 }), joints([stretch(BAY, B0, B1, 4.55, 5.2)], 1.05, SEAM, 'ribs'),
  ...strips(BAY, [5.95, 10.15, 14.35].flatMap((y): Strip[] => [{ v0: -24.35, v1: -23.35, y0: y, y1: y + 1.36, n: 2 }, { v0: -22.28, v1: -21.78, y0: y, y1: y + 1.36, n: 1 }]), { out: 0.11, deep: 0.05 }),
];
const K1 = onWall(at(W0), N.knee), K2 = onWall(N.knee, N.stack), G1 = drawn(at(W0), at(B0));
const SW = onWall(N.stack, [-14.55, N.s]);
const ribbon = (y: number): RoofPart[] => {
  const p: AB = [endOf(-19.9) - 0.34, -19.9], q: AB = [N.stack[0] - 0.34, N.s + 0.34], r: AB = [-14.6, N.s + 0.34], U = drawn(p, q), V = drawn(q, r);
  return [block([p, q, r, [-14.6, N.s - 0.05], [N.stack[0] + 0.05, N.s - 0.05], [endOf(-19.9) + 0.05, -19.9]], y - 0.1, y + 1.62, FRAME),
    ...strips(U, [{ v0: -19.78, v1: N.s + 0.24, y0: y, y1: y + 1.5, n: 7, rows: [y + 0.72], glass: y > 9 && y < 10 ? BLIND : GLASS }], { frame: '#959c9f', bar: 0.09 }), ...strips(V, [{ v0: q[0] + 0.1, v1: r[0] - 0.05, y0: y, y1: y + 1.5, n: 2, rows: [y + 0.72] }], { frame: '#959c9f', bar: 0.09 })];
};
const DOOR = drawn([endOf(DOORS.b[0]) + DOORS.back, DOORS.b[0]], [endOf(DOORS.b[1]) + DOORS.back, DOORS.b[1]]);
const PANE = drawn([NICHE.back - 0.07, NICHE.b[0]], [NICHE.back - 0.07, NICHE.b[1]]);
const foot = (W: Front, v0: number, v1: number, y1 = FOOT): RoofPart => bar(W, v0, v1, 0, y1, 0.05, STONE);
const STREET: RoofPart[] = [
  ...[5.1, 9.45, 13.2].flatMap(ribbon),
  foot(K1, W0, NICHE.b[0]), bar(K2, NICHE.b[1] - 0.02, DOORS.b[0] + 0.02, 0, FOOT, 0.1, STONE), foot(K2, DOORS.b[1], N.s),
  bar(K1, W0, B0, 4.45, BAND, 0.05, STONE), bar(K2, B1, N.s, 4.45, BAND, 0.05, STONE), bar(K2, B1, N.s, 8.0, 8.47, 0.05, STONE), bar(K1, W0, B0, 8.98, CAP2 + 0.03, 0.1, STONE), bar(K2, B1, N.s + 0.12, 16.08, 16.48, 0.12, STONE),
  foot(SW, N.stack[0], -14.55), bar(SW, N.stack[0], -14.55, 4.45, BAND, 0.05, STONE), bar(SW, N.stack[0], -14.55, 8.0, 8.47, 0.05, STONE), course(SW, 16.08, 16.48, 0.12, STONE),
  joints([stretch(K1, W0, NICHE.b[0], 0, FOOT, 0.05), stretch(K2, NICHE.b[1], DOORS.b[0], 0, FOOT, 0.05), stretch(K2, DOORS.b[1], N.s, 0, FOOT, 0.05)], 0.52, STONE_LINE),
  joints([whole(G1, CAP2, 20.3)], 0.62, SEAM), joints([whole(END2, 18, 19.6)], 0.62, SEAM),
  ...strips(drawn(at(N.mid, -0.3), [N.stack[0] + 0.35, N.s - 0.35]), [{ v0: N.mid + 0.1, v1: N.s - 0.45, y0: 16.55, y1: 17.85, n: 9, rows: [17.2], glass: SKY }]),
  course(DOOR, 0, DOORS.head, 0.04, FRAME),
  ...strips(DOOR, [{ v0: -20.7, v1: -20.25, y0: 0.12, y1: 2.2, n: 1 }, { v0: -20.15, v1: -18.6, y0: 0.12, y1: 2.2, n: 2, rows: [1.02] }, { v0: -18.5, v1: -18.35, y0: 0.12, y1: 2.2, n: 1 }, { v0: -18.25, v1: -16.7, y0: 0.12, y1: 2.2, n: 2, rows: [1.02] }, { v0: -20.7, v1: -16.6, y0: 2.32, y1: 2.8, n: 5, glass: SKY }], { out: 0.07, bar: 0.1 }),
  ...([[[NICHE.back, NICHE.b[1]], [endOf(NICHE.b[1]), NICHE.b[1]]], [[endOf(DOORS.b[0]) + DOORS.back, DOORS.b[0]], [endOf(DOORS.b[0]), DOORS.b[0]]]] as const).map(([p, q], i) => course(onWall(i ? q : p, i ? p : q), 0, FOOT, 0.05, STONE)), ...([[[NICHE.back, NICHE.b[0]], [endOf(NICHE.b[0]), NICHE.b[0]]], [[endOf(DOORS.b[1]) + DOORS.back, DOORS.b[1]], [endOf(DOORS.b[1]), DOORS.b[1]]]] as const).map(([p, q], i) => course(onWall(i ? p : q, i ? q : p), 0, FOOT, 0.05, STONE)),
  course(PANE, 0, 0.95, 0.05, STONE), ...strips(PANE, [{ v0: -25.1, v1: -22.0, y0: 0.98, y1: 2.95, n: 4, rows: [1.95], glass: '#4a585b' }], { bar: 0.12, deep: 0.12 }),
];

const NW = onWall([SL0, W0], N.nw), NWU = drawn([SL0, W0 + 0.05], [endOf(W0) + 0.05, W0 + 0.05]), NE = onWall([N.e, W0], [SL1, W0]), NEU = drawn([N.e - 0.04, W0 + 0.05], [SL1, W0 + 0.05]);
const row = (v0: number, v1: number, y0: number, y1: number, n: number, glass = GLASS): Strip => ({ v0, v1, y0, y1, n, glass, rows: [y0 + (y1 - y0) * 0.62] });
const pairs = (W: Front, list: readonly (readonly [number, number])[], y0: number, y1: number, glass = GLASS): RoofPart[] => strips(W, list.map(([v0, v1]) => ({ v0, v1, y0, y1, n: 2, rows: [y0 + (y1 - y0) * 0.36, y0 + (y1 - y0) * 0.7], glass })), { out: y0 < FOOT ? 0.08 : 0.03 });
const slats = (W: Front, from: number, to: number, step: number, y0: number, y1: number): RoofPart[] => strips(W, range(Math.floor(Math.abs(to - from) / step)).map((i) => { const v = from + Math.sign(to - from) * (i + 0.5) * step; return { v0: v - step * 0.36, v1: v + step * 0.36, y0, y1, n: 1, glass: i % 3 ? '#6d7f86' : GLASS }; }));
const GARDEN: RoofPart[] = [
  ...strips(NWU, [row(6.8, -4.4, 16.1, 17.55, 18), row(-7.7, -15.9, 16.1, 17.55, 14, BLIND), row(6.8, -4.3, 12.85, 14.3, 18, BLIND), row(-7.4, -15.8, 12.85, 14.3, 14), row(6.6, -4.7, 9.7, 11.0, 18), row(-7.3, -15.8, 9.7, 11.0, 14, BLIND), ...[[15.4, 18.0], [12.0, 14.7], [9.65, 11.55]].map(([y0, y1]) => row(-4.55, -7.15, y0!, y1!, 4, SKY))]),
  ...slats(NWU, 6.6, -4.2, 1.02, 19.05, 20.1), ...slats(NWU, -7.6, -16.2, 1.02, 19.05, 20.1),
  ...strips(NEU, [row(23.3, 19.6, 16.1, 17.55, 6), row(16.2, 9.9, 16.1, 17.55, 10), row(23.3, 19.6, 13.05, 14.45, 6, BLIND), row(16.2, 9.9, 13.05, 14.45, 10), ...[[15.4, 17.95], [13.0, 14.95]].map(([y0, y1]) => row(19.3, 16.5, y0!, y1!, 4, SKY))]),
  ...slats(NEU, 23.1, 9.9, 1.0, 19.05, 20.1),
  joints([whole(NWU, CAP2, 20.4), whole(NEU, CAP3, 20.4)], 0.62, SEAM),
  ...pairs(NW, [[5.4, 3.6], [3.05, 1.25], [0.75, -1.1], [-1.6, -3.6], [-6.65, -8.65], [-9.7, -11.5]], 5.6, 7.8),
  ...strips(NW, ([[5.3, 1.6], [0.2, -3.8], [-5.1, -8.5], [-8.9, -11.9]] as const).map(([v0, v1]) => ({ v0, v1, y0: 0.95, y1: 3.65, n: 4, rows: [2.15, 2.85] })), { bar: 0.1, out: 0.08 }),
  foot(NW, SL0, N.nw[0]), course(NW, 4.45, BAND, 0.05, STONE), course(NW, 8.98, CAP2 + 0.03, 0.1, STONE, 0.1),
  ...[5.0, 9.35].flatMap((y): RoofPart[] => {
    const c: AB = [N.e + 0.3, W0 - 0.3], U = drawn([N.e + 0.3, -26.5], c), V = drawn(c, [11.6, W0 - 0.3]);
    return [block([[N.e + 0.3, -26.5], c, [11.6, W0 - 0.3], [11.6, W0 + 0.05], [N.e - 0.05, W0 + 0.05], [N.e - 0.05, -26.5]], y - 0.1, y + 1.72, FRAME), ...strips(U, [row(-26.6, W0 - 0.2, y, y + 1.6, 2)], { frame: '#959c9f' }), ...strips(V, [row(N.e + 0.2, 11.7, y, y + 1.6, 18, y > 6 ? GLASS : BLIND)], { frame: '#959c9f' })];
  }),
  foot(NE, N.e, SL1), course(NE, 4.45, BAND, 0.05, STONE), course(NE, 12.45, CAP3 + 0.03, 0.1, STONE, 0.1),
  ...pairs(NE, [[21.6, 19.8], [18.6, 16.8], [14.4, 12.6]], 1.0, 3.6),
  ...glazing(drawn([SL1, N.back], [SL0, N.back]).F, { s0: 0.05, s1: SL1 - SL0 - 0.05, y0: 0.15, y1: 18.4 }, 4, 18, FRAME, SKY, { out: 0.06, second: BLIND, dark: (c, r) => (c + r * 3) % 5 === 0 }),
];

const LANE = onWall([N.e, EAST.n2], [N.e, W0]), LANEU = drawn([N.e - 0.04, EAST.n2], [N.e - 0.04, W0]);
const HANG = { b0: -19.3, b1: -23.4, out: 0.55 }, HB = drawn([N.e + HANG.out, HANG.b0], [N.e + HANG.out, HANG.b1]);
const LANEEND: RoofPart[] = [
  box(N.e - 0.06, HANG.b1, N.e + HANG.out, HANG.b0, 12.7, 18.7, METAL), ...glazing(HB.F, { s0: 0.08, s1: HB.F.length - 0.08, y0: 13.0, y1: 15.2 }, 7, 3, FRAME, BLIND, { out: 0.05, second: GLASS, dark: (c, r) => r === 0 && c % 3 === 1 }), ...glazing(HB.F, { s0: 0.08, s1: HB.F.length - 0.08, y0: 15.75, y1: 17.95 }, 7, 3, FRAME, BLIND, { out: 0.05, second: GLASS, dark: (c, r) => r === 0 && c % 3 === 2 }),
  ...strips(LANEU, [15.75, 13.1].map((y): Strip => ({ v0: -16.0, v1: -19.1, y0: y, y1: y + 2.1, n: 5, rows: [y + 0.7, y + 1.4], glass: GLASS }))), ...strips(LANEU, [16.1, 13.05].map((y) => row(-26.75, W0 - 0.0, y, y + 1.45, 1))),
  joints([[p3([N.e, EAST.n2], CAP3), p3([N.e, W0 + 0.05], CAP3), p3([N.e, W0 + 0.05], 20.4), p3([N.e, KNEE.b], 22.8), p3([N.e, RIDGE.b], 23.5), p3([N.e, EAST.n2], 19.5)]], 0.62, SEAM), joints([stretch(LANEU, EAST.n2, W0 + 0.4, CAP3, 20)], 2.1, SEAM, 'ribs'),
  ...pairs(LANE, [[-16.55, -18.35], [-18.75, -20.55], [-21.55, -23.35]], 9.5, 11.05), ...pairs(LANE, [[-16.55, -18.35], [-18.75, -20.55], [-21.55, -23.35]], 5.3, 7.5, BLIND), ...pairs(LANE, [[-16.8, -18.6], [-21.3, -23.1]], 1.0, 3.5),
  foot(LANE, EAST.n2, W0), course(LANE, 4.45, BAND, 0.05, STONE), course(LANE, 12.45, CAP3 + 0.03, 0.1, STONE, 0.1), ...lamp(LANE, -17.0, 4.25), ...lamp(LANE, -25.3, 4.25),
];

const CT = onWall([-14.55, N.s], [TOWER.a0, N.s]), CU = drawn([-14.55, N.s - 0.35], [TOWER.a0, N.s - 0.35]);
const T = TOWER, TF = [onWall([T.a0, T.b1], [T.a1, T.b1]), onWall([T.a1, T.b1], [T.a1, T.b0]), onWall([T.a1, T.b0], [T.a0, T.b0]), onWall([T.a0, T.b0], [T.a0, T.b1])];
const COURTSIDE: RoofPart[] = [
  bar(CT, -13.9, 0.4, 13.05, 14.85, 0.3, FRAME), ...strips(drawn([-13.9, N.s + 0.3], [0.4, N.s + 0.3]), [row(-13.8, 0.3, 13.2, 14.7, 24)]), course(CT, 16.08, 16.48, 0.12, STONE), bar(CT, -14.5, 1.1, 12.6, 12.85, 0.08, STONE),
  ...strips(CU, [row(-14.4, 1.0, 16.6, 17.85, 26, SKY)]),
  ...TF.flatMap((W, i): RoofPart[] => [course(W, 22.15, T.top + 0.06, 0.06, '#d0c6b9', 0.06), ...(i === 0 ? [course(W, 19.05, 19.25, 0.06, STONE, 0.06), course(W, 16.2, 16.45, 0.06, STONE, 0.06)] : [course(W, 19.05, 19.25, 0.06, STONE, 0.06)])]),
  ...strips(TF[0]!, [13.4, 14.8, 17.2, 18.3].flatMap((y) => [5.3, 6.5].map((a): Strip => ({ v0: a - 0.24, v1: a + 0.24, y0: y, y1: y + 0.55, n: 1 })))),
  box(T.a0 + 0.35, T.b0 + 0.35, T.a1 - 0.35, T.b1 - 0.35, T.top - 0.05, T.top + 0.09, '#8d887e'), box(2.4, -19.9, 3.9, -18.6, T.top, T.top + 0.5, '#5b5f61'), box(5.0, -19.6, 6.3, -18.4, T.top, T.top + 0.6, '#5b5f61'),
  ...glazing(drawn([T.a1, -16.9], [EAST.w, -16.9]).F, { s0: 0.05, s1: EAST.w - T.a1 - 0.05, y0: 12.7, y1: 17.9 }, 4, 6, FRAME, SKY, { out: 0.06 }), box(T.a1 - 0.02, -17.6, EAST.w + 0.02, -16.9, 12.6, 18, METAL),
];

const down = (b: number): number => roofAt(b) + 0.08;
const ONROOF: RoofPart[] = [
  ...nearOnly([-17.0, -15.6, -14.2].flatMap((a) => [-21.9, -20.2, -18.5, -16.8].flatMap((b) => [box(a - 0.4, b - 0.06, a + 0.4, b + 0.06, down(b), down(b) + 0.32, DARK), box(a - 0.45, b - 0.45, a - 0.35, b + 0.06, down(b) - 0.1, down(b) + 0.2, DARK)]))),
  ...nearOnly(range(6).map((i) => box(-17.95 + i * 0.02, -26.4 + i * 1.9, -17.85 + i * 0.02, -26.3 + i * 1.9, roofAt(-26.35 + i * 1.9), roofAt(-26.35 + i * 1.9) + 0.45, DARK))),
  ...nearOnly(range(7).map((i) => box(N.e - 0.05, -26.0 + i * 1.6, N.e + 0.05, -25.9 + i * 1.6, roofAt(-25.95 + i * 1.6), roofAt(-25.95 + i * 1.6) + 0.45, DARK))),
  block([[18.0, -23.6], [18.35, -23.6], [18.35, -23.25], [18.0, -23.25]], 23.5, 25.4, '#5b3b33'), box(17.2, -22.6, 18.6, -21.6, 22.6, 23.45, ROOF),
];
export const northRange = (): RoofPart[] => [...METALS, ...SHEETS, ...HOLLOW, ...BAYPARTS, ...STREET, ...GARDEN, ...LANEEND, ...COURTSIDE, ...ONROOF];
