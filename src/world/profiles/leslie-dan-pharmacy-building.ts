import type { CrystalPoint } from '../appearance/parts/crystal.ts';
import type { BuildingProfile, RoofPart } from '../appearance/profile.ts';
import { quad } from './kit/glass-walls.ts';
import { lettering, textWidth } from './kit/lettering.ts';
import { nearOnly } from './kit/near-only.ts';
import { at, BOX, corner, LOBBY, rect, SIGN, WELL, type AB } from './kit/pharmacy-plan.ts';
import { circle, face, loft, type Face } from './kit/stonework.ts';

const FRIT = '#a5b4b1', JOINT = '#525b5c', CLEAR = '#55696f', SOFFIT = '#2c3032', CONCRETE = '#c4c1b9', STEEL = '#23282a', POD = '#e6e5df';
const LOBBY_GLASS = '#35534f', CORE = '#7d898c', FLOOR = '#4b4d4d', SLAB = '#8f9392', ROOM = '#c9cac3', GRANITE = '#47494b', BRIGHT = '#dcdedb';
const FELT = '#6b7577', WALK = '#a09b8f', METAL = '#a3a8a8', SKY = '#3f566a';

const { a: A, b: B, soffit: LOW, roof: ROOF, rim: RIM } = BOX, MID: AB = [A / 2, B / 2];
const wall = (l: AB, r: AB): Face => face(corner(...l), corner(...r), at(...MID));
const EAST = wall([A, B], [A, 0]), SOUTH = wall([0, B], [A, B]), WEST = wall([0, 0], [0, B]), NORTH = wall([A, 0], [0, 0]);
const range = (n: number): number[] => Array.from({ length: n }, (_, i) => i);
const block = (a0: number, b0: number, a1: number, b1: number, y: number, height: number, colour: string): RoofPart => ({ type: 'block', outline: quad(at, a0, a1, b0, b1), y, height, colour });
const drum = (a: number, b: number, r: number, y0: number, y1: number, colour: string, n = 10): RoofPart => { const c = circle(at(a, b), r, n); return loft(c, y0, c, y1, colour); };
const shaft = (a: number, b: number, r: number, y0: number, y1: number, colour: string): RoofPart[] => [drum(a, b, r * 0.94, y0, y1 - 0.01, colour, 7), ...nearOnly([drum(a, b, r, y0, y1, colour, 14)])];
const point = (a: number, b: number, y: number): CrystalPoint => { const p = at(a, b); return [p[0], y, p[1]]; };


const STOREY = 4.16, HEADS = range(7).map((k) => 47.62 - k * STOREY), STRIP = 0.66, SECOND = 2.06, THIRD = 3.08;
interface Bays { n: number; width: number }
const DEEP: Bays = { n: 10, width: 3.19 }, LONG: Bays = { n: 13, width: 3 };
const lines = (F: Face, { n, width }: Bays): number[] => range(n + 1).map((i) => F.length / 2 + (i - n / 2) * width);
type Run = readonly [from: number, to: number];

function skin(F: Face, bays: Bays, second: readonly Run[], third: readonly Run[]): RoofPart[] {
  const T = 0.05, L = F.length, joints = lines(F, bays), edges = [0.05, ...joints, L - 0.05];
  const panes = (y0: number, y1: number, runs: readonly Run[]) => runs.flatMap(([a, b]) => {
    const e = edges.filter((s) => s > a - 0.06 && s < b + 0.06), ends = [...e.filter((_, i) => i % 2 === 0 && i < e.length - 1), e.at(-1)!];
    return ends.slice(1).map((s1, i) => { const m = (ends[i]! + s1) / 2; return { from: F.at3(m, T, y0), to: F.at3(m, T, y1), width: s1 - ends[i]! }; });
  });
  const sheet = [F.at3(0, T, LOW), F.at3(L, T, LOW), F.at3(L, T, RIM), F.at3(0, T, RIM)];
  const score = { type: 'scoreLines', colour: JOINT, out: 0.065 } as const;
  return [
    {
      type: 'crystal', colour: FRIT, glass: CLEAR,
      corners: [-0.1, T].flatMap((t) => [LOW, RIM].flatMap((y) => [F.at3(0, t, y), F.at3(L, t, y)])),
      bands: HEADS.flatMap((y) => [...panes(y - STRIP, y, [[0, L]]), ...panes(y - SECOND, y - STRIP, second), ...panes(y - THIRD, y - SECOND, third)]),
    },
    ...[0, STRIP, SECOND, THIRD].map((d): RoofPart => ({ ...score, faces: [sheet], dir: 'courses', pitch: STOREY, start: HEADS[0]! - d, width: 0.09 })),
    { ...score, faces: joints.map((s) => [F.at3(s - 0.2, T, LOW), F.at3(s + 0.2, T, LOW), F.at3(s + 0.2, T, RIM), F.at3(s - 0.2, T, RIM)]), dir: 'ribs', pitch: 1, width: 0.07 },
  ];
}
function box(): RoofPart[] {
  const e = lines(EAST, DEEP), w = lines(WEST, DEEP), n = lines(NORTH, LONG), deep = EAST.length, long = NORTH.length;
  return [
    ...skin(EAST, DEEP, [[e[4]!, deep]], [[e[7]!, deep]]), ...skin(WEST, DEEP, [[0, w[6]!]], [[0, w[3]!]]),
    ...skin(SOUTH, LONG, [], []),
    ...skin(NORTH, LONG, [[0, n[6]!], [n[10]!, long]], [[0, n[6]!], [n[10]!, long]]),
    ...[[0, 0, A, 0.35], [0, B - 0.35, A, B], [0, 0.35, 0.35, B - 0.35], [A - 0.35, 0.35, A, B - 0.35]].map(([a0, b0, a1, b1]) => block(a0!, b0!, a1!, b1!, ROOF - 0.1, RIM - ROOF + 0.1, '#9ba5a3')),
  ];
}


const COLS = { a: range(7).map((i) => 2.8 + i * 6), b: range(4).map((i) => 2.9 + i * 9.57) };
const SHAFT = { a0: 10.3, a1: 22.3 } as const;
function underside(): RoofPart[] {
  const columns: AB[] = [...COLS.a.flatMap((a): AB[] => [[a, COLS.b[0]!], [a, COLS.b[3]!]]), ...COLS.b.slice(1, 3).flatMap((b): AB[] => [[COLS.a[0]!, b], [COLS.a[6]!, b]])];
  const lamps: AB[] = [
    ...range(11).flatMap((i): AB[] => [[A - 1, 1.3 + i * 3.19], [A - 4.8, 1.3 + i * 3.19]]), ...range(12).flatMap((i): AB[] => [[2.8 + i * 3, B - 1], [2.8 + i * 3, 1]]), ...range(11).map((i): AB => [1, 1.3 + i * 3.19])];
  const N = wall([SHAFT.a1, 0], [SHAFT.a0, 0]), l = N.length;
  return [
    block(0.06, 0.06, A - 0.06, B - 0.06, LOW - 0.06, 0.1, SOFFIT),
    ...columns.filter(([a, b]) => b > 5 || a < SHAFT.a0 - 0.6 || a > SHAFT.a1 + 0.6).flatMap(([a, b]) => shaft(a, b, 0.52, 0, LOW, CONCRETE)),
    ...nearOnly(lamps.map(([a, b]) => drum(a, b, 0.14, LOW - 0.1, LOW, '#f0eee4', 6))),
    block(SHAFT.a0, 0.03, SHAFT.a1, LOBBY.b0 + 1, 0, LOW, CORE),
    ...[0, STRIP, SECOND, THIRD].map((d): RoofPart => ({ type: 'scoreLines', colour: '#4f5a5d', out: 0.1, faces: [[N.at3(0, 0, 0), N.at3(l, 0, 0), N.at3(l, 0, LOW), N.at3(0, 0, LOW)]], dir: 'courses', pitch: STOREY, start: HEADS[0]! - d, width: 0.08 })),
  ];
}


const LEVEL = 3.7, BACK = 17.6, { a0, b0, a1, b1 } = LOBBY;
const lobbyWall = (l: AB, r: AB): Face => face(at(...l), at(...r), at(...MID));
function open(F: Face, ats: readonly number[]): RoofPart[] {
  const bar = (s: number, wide: number, t0: number, t1: number, y0: number, y1: number): RoofPart => F.solid([[s - wide / 2, y0], [s + wide / 2, y0], [s + wide / 2, y1], [s - wide / 2, y1]], t0, t1, STEEL);
  return [
    ...ats.map((s) => bar(s, 0.09, -0.32, 0.06, 0, LOW)),
    ...range(4).map((k) => F.slab(0, F.length, -0.1, 0.05, (k + 1) * LEVEL - 0.05, 0.1, STEEL)),
    F.slab(0, F.length, -0.12, 0.05, 0, 0.12, STEEL), F.slab(0, F.length, -0.1, -0.03, 1.1, 0.05, STEEL), F.slab(0, F.length, -0.2, 0.06, LOW - 0.35, 0.35, STEEL),
  ];
}
function glazed(F: Face, ats: readonly number[], k0: number, glass: string): RoofPart[] {
  const cells = ats.slice(1).map((s1, i): Run => [ats[i]!, s1]), y0 = k0 * LEVEL;
  return [{
    type: 'crystal', colour: STEEL, glass, corners: [-0.05, 0.03].flatMap((t) => [y0, LOW].flatMap((y) => [F.at3(ats[0]!, t, y), F.at3(ats.at(-1)!, t, y)])),
    bands: range(5 - k0).flatMap((k) => cells.map(([p, q]) => ({ from: F.at3((p + q) / 2, 0.03, y0 + k * LEVEL + 0.06), to: F.at3((p + q) / 2, 0.03, y0 + (k + 1) * LEVEL - 0.06), width: q - p - 0.1 }))),
  }];
}
const steps = (from: number, step: number, length: number): number[] => [0, ...range(Math.floor((length - 0.5 - from) / step) + 1).map((i) => from + i * step), length];

function lobby(): RoofPart[] {
  const E = lobbyWall([a1, b1], [a1, b0]), S = lobbyWall([a0, b1], [a1, b1]), W = lobbyWall([a0, b0], [a0, b1]), N = lobbyWall([a1, b0], [a0, b0]), K = face(at(BACK, b1), at(BACK, b0 + 1), at(10, B / 2));
  const s = steps(0.4, 1.5, S.length), split = s.findIndex((v) => v > BACK - a0 - 0.2), n = steps(1.5, 1.5, N.length), core = N.length - (SHAFT.a1 - a0);
  const w = steps(2.6, 3.19, W.length);
  return [
    block(a0 + 0.06, b0 + 0.06, a1 - 0.06, b1 - 0.06, 0, 0.05, FLOOR),
    ...open(E, steps(0.58, 1.595, E.length)), ...open(S, s.slice(split)), ...open(N, [...n.filter((v) => v < core - 0.5), core]),
    block(a0 + 0.04, b0 + 0.04, BACK, b1 - 0.04, 0, LOW - 0.05, STEEL),
    ...glazed(S, s.slice(0, split + 1), 0, LOBBY_GLASS), ...glazed(W, w, 1, LOBBY_GLASS), W.slab(0, W.length, -0.05, 0.06, 0, LEVEL, '#4e5254'),
    ...glazed(N, [...new Set([N.length - (SHAFT.a0 - a0), ...n.filter((v) => v > N.length - (SHAFT.a0 - a0) + 0.5)])], 0, LOBBY_GLASS),
    ...rooms(K), ...pods(), ...entrances(E, S),
  ];
}

function rooms(K: Face): RoofPart[] {
  const out = 2.6, n = 8, w = K.length / n;
  const flight = (from: number, to: number, y0: number, y1: number, b: number): RoofPart => ({
    type: 'crystal', colour: SLAB, corners: [b, b + 1.9].flatMap((v) => [point(from, v, y0), point(from, v, y0 + 0.35), point(to, v, y1), point(to, v, y1 - 0.45)]) });
  return [
    { type: 'crystal', colour: ROOM, glass: '#7f8d8a', corners: [-0.05, 0.04].flatMap((t) => [0, LOW - 0.1].flatMap((y) => [K.at3(0, t, y), K.at3(K.length, t, y)])),
      bands: range(5).flatMap((k) => range(n).filter((i) => (i + k * 3) % 4 !== 1).map((i) => ({ from: K.at3((i + 0.5) * w, 0.04, k * LEVEL + 0.15), to: K.at3((i + 0.5) * w, 0.04, k * LEVEL + 3), width: w - 0.35 }))) },
    ...range(4).flatMap((k): RoofPart[] => { const y = (k + 1) * LEVEL; return [K.slab(0, K.length, 0, out, y - 0.4, 0.4, SLAB), K.slab(0, K.length, out - 0.08, out, y, 1.05, '#6d7f7e')]; }),
    ...[COLS.b[1]!, COLS.b[2]!].flatMap((b) => shaft(BACK + 3.4, b, 0.5, 0, LOW, CONCRETE)),
    block(SHAFT.a1, b0 + 0.6, SHAFT.a1 + 6.5, b0 + 5.2, LEVEL - 0.4, 0.4, SLAB), block(SHAFT.a1, b0 + 0.6, SHAFT.a1 + 1.6, b0 + 7, 2 * LEVEL - 0.4, 0.4, SLAB),
    flight(SHAFT.a1 + 11.5, SHAFT.a1 + 6.5, 0, LEVEL, b0 + 0.8), flight(SHAFT.a1 + 6.4, SHAFT.a1 + 1.4, LEVEL, 2 * LEVEL, b0 + 3.1),
  ];
}

function pod(a: number, b: number, ra: number, rb: number, rings: readonly (readonly [y: number, k: number])[], bridge: number): RoofPart[] {
  const ring = (k: number, n: number): AB[] => range(n).map((i): AB => { const q = (2 * Math.PI * i) / n; return [a + ra * k * Math.cos(q), b + rb * k * Math.sin(q)]; });
  const [top, last] = rings.at(-1)!, flat = (k: number) => ring(k, 20).map(([p, q]) => at(p, q));
  const wide = (y: number): number => { const i = rings.findIndex(([v]) => v >= y), [y0, k0] = rings[i - 1]!, [y1, k1] = rings[i]!; return k0 + ((k1 - k0) * (y - y0)) / (y1 - y0); };
  const foot = rings[0]![0], seams = range(Math.floor((top - foot - 0.9) / 0.95)).map((i) => foot + 0.9 + i * 0.95);
  return [
    { type: 'crystal', colour: POD, corners: rings.filter((_, i) => i % 2 === 0).flatMap(([y, k]) => ring(k * 0.97, 12).map(([p, q]) => point(p, q, y + (y === top ? -0.02 : 0.02)))) },
    ...nearOnly([
      ...rings.slice(1).map(([y1, k1], i) => { const [y0, k0] = rings[i]!; return loft(flat(k0), y0, flat(k1), y1, POD); }),
      loft(flat(last * 0.95), top - 0.1, flat(last * 0.95), top + 0.03, '#55585a'), ...seams.map((y) => loft(flat(wide(y) * 1.003), y, flat(wide(y + 0.05) * 1.003), y + 0.05, '#8e918f')),
    ]),
    ...nearOnly(range(4).map((i) => { const q = Math.PI / 4 + (i * Math.PI) / 2, x = a + ra * last * 0.93 * Math.cos(q), z = b + rb * last * 0.93 * Math.sin(q), r = 0.05, h = [[x - r, z - r], [x + r, z - r], [x + r, z + r], [x - r, z + r]] as const;
      const up = 1 + (0.35 * (LOW - top)) / 9, foot4 = h.map(([p, v]) => at(p, v)), head = h.map(([p, v]) => at(p + (a - x) * (1 - 1 / up), v + (b - z) * (1 - 1 / up))); return loft(foot4, top - 0.4, head, LOW, STEEL); })),
    block(BACK + 2.5, b - 1.1, a - ra * 0.6, b + 1.1, bridge - 0.45, 0.45, '#3a3f40'), ...[-1.1, 1.04].map((d) => block(BACK + 2.5, b + d, a - ra * 0.8, b + d + 0.06, bridge, 1.05, '#3a3f40')),
  ];
}
const pods = (): RoofPart[] => [
  ...pod(28.4, B - 14.7, 5.3, 6.5, [[3.1, 0.5], [3.3, 0.68], [3.8, 0.84], [4.7, 0.95], [6.1, 1], [7.7, 0.985], [9.2, 0.93]], 2 * LEVEL),
  ...pod(28.6, B - 25.8, 4.8, 3.9, [[10.6, 0.32], [10.85, 0.52], [11.5, 0.75], [12.6, 0.92], [14, 1], [15.5, 0.97], [16.9, 0.88]], 4 * LEVEL),
];


const title = (F: Face, s: number, y: number, size: number, text: string, colour: string, t: number, bold = 0.2): RoofPart[] => lettering(F, s - textWidth(text, size) / 2, y, size, text, colour, { bold, t, deep: 0.06 });

function entrances(E: Face, S: Face): RoofPart[] {
  const c = 8.5 - (B - b1), half = 2.05, out = 3.6, head = 2.95, P = face(at(a1 + out, b1 - c + half), at(a1 + out, b1 - c - half), at(...MID));
  const sideBands = [b1 - c + half, b1 - c - half].flatMap((v) => [0, 1].map((i) => ({ from: point(a1 + 0.95 + i * 1.75, v, 0.1), to: point(a1 + 0.95 + i * 1.75, v, head - 0.1), width: 1.6 })));
  const d = 29.95, tile = ['#2a7fb8', '#7cc04b', '#1d2f5f', '#3aa6a0'];
  return [
    { type: 'crystal', colour: STEEL, glass: '#5b7072', corners: rect(a1, b1 - c - half, a1 + out, b1 - c + half).flatMap(([a, b]) => [point(a, b, 0), point(a, b, head)]),
      bands: [...range(4).map((i) => ({ from: P.at3(0.55 + i * 1, 0, 0.1), to: P.at3(0.55 + i * 1, 0, head - 0.12), width: 0.88 })), ...sideBands] },
    block(a1 - 0.05, b1 - c - half - 0.08, a1 + out + 0.12, b1 - c + half + 0.08, head, 0.36, BRIGHT),
    ...nearOnly([P.slab(0.12, 3.98, 0, 0.12, 1.02, 0.07, '#b9bdbc'), ...[0.95, 1.15, 2.95, 3.15].map((s) => P.slab(s - 0.03, s + 0.03, 0.05, 0.16, 0.85, 0.5, BRIGHT))]),
    { type: 'crystal', colour: STEEL, glass: '#5b7072', corners: [-0.05, 0.1].flatMap((t) => [0, 2.35].flatMap((y) => [S.at3(d - 1.02, t, y), S.at3(d + 1.02, t, y)])),
      bands: [-0.48, 0.48].map((o) => ({ from: S.at3(d + o, 0.1, 0.1), to: S.at3(d + o, 0.1, 2.27), width: 0.84 })) },
    S.slab(d - 1, d + 1, 0, 0.22, 2.42, 0.86, '#eceeed'),
    ...nearOnly([...title(S, d + 0.3, 2.9, 0.17, 'DISCOVERY', '#22303c', 0.2, 0.22), ...title(S, d + 0.3, 2.6, 0.17, 'PHARMACY', '#22303c', 0.2, 0.22),
      ...range(4).map((i) => S.slab(d - 0.92 + (i % 2) * 0.2, d - 0.76 + (i % 2) * 0.2, 0.2, 0.26, 2.66 + Math.floor(i / 2) * 0.2, 0.16, tile[i]!)), ...[-0.12, 0.12].map((s) => S.slab(d + s - 0.03, d + s + 0.03, 0.08, 0.2, 0.8, 0.7, BRIGHT))]),
    S.slab(d + 1.2, d + 2.5, 0, 0.3, 0, 2.75, '#1d2f5f'), S.slab(d + 1.15, d + 2.55, -0.02, 0.34, 2.75, 0.25, BRIGHT),
    ...nearOnly(range(27).filter((i) => i % 5 !== 3).map((i) => S.slab(d + 1.28 + (i % 3) * 0.4, d + 1.6 + (i % 3) * 0.4, 0.28, 0.33, 0.15 + Math.floor(i / 3) * 0.285, 0.2, tile[(i * 7) % 4 === 2 ? 1 : (i * 7) % 4]!))),
    ...ground(E),
  ];
}

function ground(E: Face): RoofPart[] {
  const s0 = 12.95 - (B - b1), s1 = 24 - (B - b1), t = 3.9, G = face(at(SIGN.a0, SIGN.b1), at(SIGN.a1, SIGN.b1), at(...MID));
  return [
    E.slab(s0, s1, t, t + 0.08, 0.4, 0.07, '#c3c7c6'), ...nearOnly(range(7).map((i) => { const s = s0 + 0.3 + i * 1.74; return E.slab(s - 0.05, s + 0.05, t, t + 0.08, 0, 0.45, '#c3c7c6'); })),
    E.slab(14.9, 16.7, 1.6, 2.4, 0, 1.05, '#a9a8a2'), ...nearOnly(range(4).map((i) => E.slab(15.05 + i * 0.42, 15.35 + i * 0.42, 2.36, 2.43, 0.78, 0.16, STEEL))),
    E.slab(s0 + 0.1, s0 + 0.75, 2.9, 3.4, 0, 0.62, '#b7b6b0'),
    { type: 'crystal', colour: '#8d857c', corners: ([[0, 1, 0], [0.32, 0.86, 0.04], [0.46, 0.4, -0.12]] as const).flatMap(([y, k, d]) => ([[-0.7, 0.05], [-0.35, -0.4], [0.35, -0.42], [0.72, -0.05], [0.4, 0.36], [-0.3, 0.42]] as const).map(([p, q], i) => point(A + 0.9 + q * k, B - 11.8 + p * k + d, y * (1 + 0.05 * (i % 3))))) },
    { type: 'block', outline: quad(at, SIGN.a0 - 0.06, SIGN.a1 + 0.06, SIGN.b0 - 0.06, SIGN.b1 + 0.06), y: 0, height: SIGN.top + 0.02, colour: GRANITE },
    { type: 'block', outline: quad(at, SIGN.a0 - 0.1, SIGN.a1 + 0.1, SIGN.b0 - 0.1, SIGN.b1 + 0.1), y: SIGN.top + 0.02, height: 0.06, colour: '#6f7274' },
    ...nearOnly([...title(G, 8.6, 0.42, 0.24, 'LESLIE L DAN PHARMACY BUILDING', '#c9b790', 0.04), ...title(G, 10.9, 0.13, 0.15, 'I44 COLLEGE STREET', '#a7a49a', 0.04, 0.22)]),
  ];
}


function roof(): RoofPart[] {
  const y = ROOF, { a0: w0, b0: n0, a1: w1, b1: n1 } = WELL, Q = face(at(4.6, 10.4), at(36.6, 10.4), at(20, 7)), len = 32;
  const deck = ([p0, q0, p1, q1]: readonly [number, number, number, number]) => block(p0, q0, p1, q1, y - 0.05, 0.1, WALK), ledge = (p0: number, q0: number, p1: number, q1: number, h = 0.5, c = WALK) => block(p0, q0, p1, q1, y - 0.05, h + 0.05, c);
  const fan = (a: number, b: number, r: number, y0: number, y1: number): RoofPart[] => [...shaft(a, b, r, y0, y1, METAL), ...nearOnly([drum(a, b, r * 0.82, y1 - 0.1, y1 + 0.02, '#3d4243', 10)])];
  return [
    ...([[1.5, 1.4, 40.1, 2.6], [1.5, 31.9, 40.1, 33.1], [1.5, 2.6, 2.7, 31.9], [38.9, 2.6, 40.1, 31.9], [2.7, 22.9, 38.9, 23.7], [25.3, 23.7, 26.1, 31.9]] as const).map(deck),
    { type: 'crystal', colour: '#7c8688', corners: [4.6, 36.6].flatMap((a) => [point(a, 5.2, y - 0.05), point(a, 10.4, y - 0.05), point(a, 5.2, y + 0.55), point(a, 10.4, y + 1.35)]), glass: SKY,
      bands: range(16).map((i) => ({ from: point(4.6 + (i + 0.5) * (len / 16), 5.35, y + 0.57), to: point(4.6 + (i + 0.5) * (len / 16), 10.25, y + 1.33), width: len / 16 - 0.14 })) },
    ...nearOnly([1, 2, 3].map((k): RoofPart => { const b = 5.2 + k * 1.3, h = y + 0.55 + k * 0.2; return { type: 'crystal', colour: '#7c8688', corners: [4.7, 36.5].flatMap((a) => [point(a, b - 0.04, h - 0.1), point(a, b + 0.04, h - 0.1), point(a, b - 0.04, h + 0.1), point(a, b + 0.04, h + 0.1)]) }; })),
    ...nearOnly(range(8).map((i) => Q.slab(2 + i * 4 - 0.05, 2 + i * 4 + 0.05, -0.02, 0.06, y, 1.3, '#5d6668'))),
    ledge(w0 - 0.4, n0 - 0.4, w1 + 0.4, n0), ledge(w0 - 0.4, n1, w1 + 0.4, n1 + 0.4), ledge(w0 - 0.4, n0, w0, n1), ledge(w1, n0, w1 + 0.4, n1),
    block(14.8, 11.2, 26.6, 13, y + 2.2, 0.35, METAL), ...[15, 18.8, 22.6, 26.2].flatMap((a) => [11.35, 12.7].map((b) => block(a - 0.1, b - 0.1, a + 0.1, b + 0.1, y, 2.2, METAL))),
    ...range(5).flatMap((i) => fan(16 + i * 2.3, 12.1, 0.95, y + 2.55, y + 3.6)),
    ...[[19.6, 16.1], [21, 16.1], [19.6, 17.5], [21, 17.5]].flatMap(([a, b]) => fan(a!, b!, 0.6, WELL.floor, 59.8)),
    block(22.8, 15, 26.4, 19.4, WELL.floor, 2.6, METAL), block(17.6, 18.4, 21.8, 20, WELL.floor, 1.9, '#8d9292'),
    ...fan(12.8, 15, 0.7, y, y + 1.7), ...fan(12.8, 17.2, 0.7, y, y + 1.7), ...fan(29.2, 14.6, 0.7, y, y + 2.2), ...fan(29.2, 16.6, 0.7, y, y + 2.2),
    block(8.8, 25.2, 20.4, 28, y, 1.8, '#8f9594'), block(10.4, 29.8, 11.6, 30.8, y, 0.9, METAL), block(5.4, 29.6, 6.4, 30.4, y, 1.1, METAL), block(8.2, 26, 8.8, 27.2, y, 1.2, METAL),
    ledge(26.1, 29.6, 31.1, 33.6, 0.35), block(26.5, 30, 30.7, 31.8, y, 0.4, '#262b2d'),
    ...([[35.6, 0.5, 40.6, 1.3], [40.2, 28, 41.1, 33.4], [0.5, 0.5, 3.6, 1.3]] as const).map(([p0, q0, p1, q1]) => block(p0, q0, p1, q1, y, 0.08, '#262b2d')),
  ];
}

export default {
  osm: 'w12873582',
  name: 'Leslie Dan Pharmacy Building',
  wall: FRIT,
  roof: FELT,
  trim: '#c4c9cc',
  glass: CLEAR,
  style: 'blank',
  roofParts: [...box(), ...underside(), ...lobby(), ...roof()],
} satisfies BuildingProfile;
