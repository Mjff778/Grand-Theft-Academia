import type { LocalXZ } from '../../appearance/profile.ts';
import { face, type Face } from './stonework.ts';

export type AB = readonly [a: number, b: number];
const CENTRE: LocalXZ = [223.3237, 306.7587], TURN = (17.1 * Math.PI) / 180, COS = Math.cos(TURN), SIN = Math.sin(TURN);
export const ab = (a: number, b: number): LocalXZ => [180 + a * COS + b * SIN - CENTRE[0], 335 - a * SIN + b * COS - CENTRE[1]];
export const side = (left: AB, right: AB, inside: AB): Face => face(ab(...left), ab(...right), ab(...inside));
export const rect = (a0: number, b0: number, a1: number, b1: number): AB[] => [[a0, b0], [a1, b0], [a1, b1], [a0, b1]];

export const T = 1.2;
export const TOWER = { w: 39.1, e: 61.5, s: 17.1, n: -42.3, nw: -43.9, jog: 49.6 } as const;
export const SOFFIT = 10.1, DECK = 27.3, RIM = 27.6, UPPER = 31.9, ROOF = 57.2, TOP = 58;
export const STOREY = 4.1, SILL = 3.6;
export const LOBBY = { w: 39.95, e: 60.7, s: 15.9, back: 4 } as const;
export const ROOM = { e: TOWER.w + 8.4, back: 13.3, top: 19.75 } as const;
export const PLANT = { w: 41.4, e: 59.2, n: -41.8, s: 8.1 } as const;
export const ATRIUM = { w: 32.62, e: 38.94, n: -38.18, s: 7.18 } as const;
export const BRIDGE = { w: 40.3, e: 43.5, n: -57.7, floor: 22.5, top: 26 } as const;

export const DRUM_TOP = 9.2;
export const DRUM: readonly AB[] = [
  [LOBBY.e, -36], ...Array.from({ length: 11 }, (_, i): AB => { const q = -Math.PI / 2 + (Math.PI * i) / 10; return [61.6 + 5.9 * Math.cos(q), -27.8 + 8.2 * Math.sin(q)]; }), [LOBBY.e, -19.6]];


const along = (line: readonly AB[], b: number): number => {
  const i = Math.max(1, line.findIndex(([, v]) => v >= b)), [a0, b0] = line[i - 1]!, [a1, b1] = line[i]!;
  return a0 + ((a1 - a0) * (b - b0)) / (b1 - b0);
};
const RAIL_LINE: readonly AB[] = [[46.5, 27], [51.9, 35.57], [52.3, 42.14], [52.9, 53]], EAST_LINE: readonly AB[] = [[57.5, 27], [58, 31.19], [61.6, 37.76], [59, 53]];
export const railAt = (b: number): number => along(RAIL_LINE, b);
export const eastAt = (b: number): number => along(EAST_LINE, b);
export const WEST_EDGE = 45;
export const RISE = T / 10;
const LEVELS = [...Array.from({ length: 2 }, (_, i) => ({ b: 31.7 + i * 1.5, top: T - (i + 1) * RISE })), { b: 34.7, top: T - 3 * RISE }, ...Array.from({ length: 6 }, (_, i) => ({ b: 43.4 + i * 1.25, top: T - (i + 4) * RISE }))];
export const TREADS = LEVELS.map((t, i) => ({ ...t, end: LEVELS[i + 1]?.b ?? 50.9 }));
export const RAMP = { b0: 29, b1: 50.9 } as const, EAST_SLOPE = { a0: 58.5, a1: 65, b0: 17.1, b1: 26 } as const, WEST_SLOPE = { a0: 42.6, a1: 37.2, b0: 17.1, b1: 20.8 } as const;
export const slopeAt = (t: number): number => T + (0.12 - T) * Math.min(1, Math.max(0, t) / 0.9);
export const SQUARE: readonly AB[] = [[WEST_SLOPE.a0, 17.1], [EAST_SLOPE.a0, 17.1], [EAST_SLOPE.a0, 26], [57.5, 27], [57.7, RAMP.b0], [railAt(RAMP.b0), RAMP.b0], [railAt(31.7), 31.7], [WEST_EDGE, 31.7], [WEST_EDGE, 26], [WEST_SLOPE.a0, 20.8]];

export const inset = (ring: readonly AB[], d: number): AB[] => ring.map(([a, b], i) => {
  const n = ring.length, p = ring[(i + n - 1) % n]!, q = ring[(i + 1) % n]!, l0 = Math.hypot(a - p[0], b - p[1]), l1 = Math.hypot(q[0] - a, q[1] - b);
  const n0 = [-(b - p[1]) / l0, (a - p[0]) / l0] as const, n1 = [-(q[1] - b) / l1, (q[0] - a) / l1] as const, k = d / Math.max(0.3, 1 + n0[0] * n1[0] + n0[1] * n1[1]);
  return [a + (n0[0] + n1[0]) * k, b + (n0[1] + n1[1]) * k];
});

export const BENCHES: readonly { p: AB; q: AB; y: number }[] = [{ p: [53, 43.2], q: [53.4, 49.6], y: 0.2 }, { p: [47.4, 24.4], q: [50.4, 20.6], y: T }, { p: [59.4, 27.6], q: [63, 26.7], y: 0.62 }, { p: [58.9, 32.8], q: [61.3, 37.2], y: 0.72 }];
export const strip = (p: AB, q: AB, d: number): AB[] => { const l = Math.hypot(q[0] - p[0], q[1] - p[1]), x = (-(q[1] - p[1]) / l) * d, z = ((q[0] - p[0]) / l) * d; return [[p[0] - x, p[1] - z], [q[0] - x, q[1] - z], [q[0] + x, q[1] + z], [p[0] + x, p[1] + z]]; };


export const STAIR = { a: 33.9, b0: -50.4, b1: -47.9, tread: 0.256, rise: 0.163, wide: 9, landing: 0.9, n: 27 } as const;
export const DECK_N = { a0: 41.45, a1: 44.2, b0: STAIR.b0, b1: TOWER.nw, top: STAIR.n * STAIR.rise } as const;
export const STAIR_TREADS = Array.from({ length: STAIR.n - 1 }, (_, i) => { const a = STAIR.a + i * STAIR.tread + (i > STAIR.wide ? STAIR.landing : 0); return { a0: a, a1: a + STAIR.tread + (i === STAIR.wide ? STAIR.landing : 0), top: (i + 1) * STAIR.rise }; });
export const RAMP_N = { a0: 43.2, a1: 36.4, b0: -52.4, b1: -50.75, end: 46, top: 0.5 } as const;

export interface Piece { outline: readonly AB[]; top: number }
const IN = 0.12, under = (top: number): number => Math.max(0.1, Math.floor((top - 0.02) * 10 + 1e-6) / 10);
const slope = (at: (t0: number, t1: number) => readonly AB[]): Piece[] => Array.from({ length: 10 }, (_, i) => ({ outline: at(i ? i / 10 : -0.05, (i + 1) / 10), top: under(slopeAt((i + 1) / 10)) }));

export const LOW_TREADS: readonly Piece[] = STAIR_TREADS.filter(({ top }) => top < 2.15).map(({ a0, a1, top }) => ({ outline: rect(a0 + 0.02, STAIR.b0 + IN, a1 + 0.1, STAIR.b1 - IN), top: under(top) }));
export const PIECES: readonly Piece[] = [
  { outline: rect(PLANT.w, PLANT.n, PLANT.e, LOBBY.back), top: ROOF - 0.7 },
  { outline: [[TOWER.w, LOBBY.back], [TOWER.e, LOBBY.back], [TOWER.e, TOWER.s], [ROOM.e, TOWER.s], [ROOM.e, ROOM.back], [TOWER.w, ROOM.back]], top: DECK },
  { outline: [[TOWER.w, TOWER.nw], [TOWER.jog, TOWER.nw], [TOWER.jog, TOWER.n], [LOBBY.e, TOWER.n], [LOBBY.e, LOBBY.back], [TOWER.w, LOBBY.back]], top: DECK },
  { outline: rect(ATRIUM.w, ATRIUM.n, ATRIUM.e, ATRIUM.s), top: 20 },
  { outline: DRUM, top: DRUM_TOP },
  ...BENCHES.map(({ p, q, y }) => ({ outline: strip(p, q, 0.2), top: under(y + 0.45) })),
  { outline: inset([[WEST_SLOPE.a0, 17.1], [49, 17.1], [49, 31.7], [WEST_EDGE, 31.7], [WEST_EDGE, 26], [WEST_SLOPE.a0, 20.8]], IN), top: under(T) },
  { outline: inset(SQUARE, IN), top: under(T) },
  ...LOW_TREADS,
  { outline: rect(RAMP_N.a0, RAMP_N.b0 + IN, RAMP_N.end - IN, TOWER.nw - 0.02), top: 0.4 },
  ...[0.4, 0.3, 0.2, 0.1].map((top, i) => ({ outline: rect(RAMP_N.a0 - (i + 1) * 1.6, RAMP_N.b0 + IN, RAMP_N.a0 - i * 1.6 + (i ? 0 : 0.1), RAMP_N.b1 - IN), top })),
  ...TREADS.map(({ b, end, top }) => ({ outline: [[WEST_EDGE + IN, b - IN], [railAt(b) - IN, b - IN], [railAt(end) - IN, end - IN], [WEST_EDGE + IN, end - IN]] as AB[], top: under(top) })),
  ...slope((t0, t1) => { const [b0, b1] = [t0, t1].map((t) => RAMP.b0 + t * (RAMP.b1 - RAMP.b0)) as [number, number]; return [[railAt(b0) + IN, b0], [eastAt(b0) - IN, b0], [eastAt(b1) - IN, b1 - (t1 === 1 ? IN : 0)], [railAt(b1) + IN, b1 - (t1 === 1 ? IN : 0)]]; }),
  ...[EAST_SLOPE, WEST_SLOPE].flatMap(({ a0, a1, b0, b1 }) => slope((t0, t1) => rect(a0 + t0 * (a1 - a0), b0, a0 + t1 * (a1 - a0) - (t1 === 1 ? Math.sign(a1 - a0) * IN : 0), b1 - IN))),
];
