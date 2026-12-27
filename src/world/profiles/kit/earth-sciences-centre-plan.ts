import type { LocalXZ } from '../../appearance/profile.ts';
import { packGrid } from './pack-grid.ts';
import { face, type Face } from './stonework.ts';

export type AB = readonly [a: number, b: number];
const TURN = 16.83, CENTRE: LocalXZ = [-306.059075318105, 237.47392624838935];
const SHIFT: LocalXZ = [-306.04896005290686 - CENTRE[0], 237.51473639194856 - CENTRE[1]];
const COS = Math.cos((TURN * Math.PI) / 180), SIN = Math.sin((TURN * Math.PI) / 180);
export const corner = ([a, b]: AB): LocalXZ => packGrid(TURN, CENTRE).corner(a, b);
export const ab = (a: number, b: number): LocalXZ => [a * COS + b * SIN - SHIFT[0], b * COS - a * SIN - SHIFT[1]];
export const snap = (p: AB): AB => { const [x, z] = corner(p); return [x * COS - z * SIN, x * SIN + z * COS]; };
export const wall = (l: AB, r: AB, inside: AB): Face => face(ab(...l), ab(...r), ab(...inside));
export const rect = (a0: number, b0: number, a1: number, b1: number): AB[] => [[a0, b0], [a1, b0], [a1, b1], [a0, b1]];

export const BACK = 0.35, NICHE = 0.55;

export interface Line { length: number;  bends: readonly number[]; at(u: number, out?: number): AB;  cut(u0: number, u1: number, out?: number): AB[] }
export function line(points: readonly AB[]): Line {
  const s = [0]; for (let i = 1; i < points.length; i++) s.push(s[i - 1]! + Math.hypot(points[i]![0] - points[i - 1]![0], points[i]![1] - points[i - 1]![1]));
  const length = s[s.length - 1]!;
  const dir = (i: number): AB => { const p = points[i]!, q = points[i + 1]!, l = s[i + 1]! - s[i]!; return [(q[0] - p[0]) / l, (q[1] - p[1]) / l]; };
  const at = (u: number, out = 0): AB => {
    let i = s.findIndex((v) => v > u + 1e-9) - 1; if (i < 0) i = u < 0 ? 0 : points.length - 2;
    const d = dir(i), p = points[i]!, t = u - s[i]!, here: AB = [p[0] + d[0] * t, p[1] + d[1] * t];
    if (out === 0) return here;
    const e = dir(Math.abs(t) < 1e-6 && i > 0 ? i - 1 : i), k = out / (1 + d[0] * e[0] + d[1] * e[1]);
    return [here[0] - (d[1] + e[1]) * k, here[1] + (d[0] + e[0]) * k];
  };
  return { length, bends: s.slice(1, -1), at, cut: (u0, u1, out = 0) => [u0, ...s.slice(1, -1).filter((k) => k > u0 + 0.02 && k < u1 - 0.02), u1].map((u) => at(u, out)) };
}
const packed = (points: readonly AB[]): Line => line(points.map(snap));

export const ARCADE = 4.2, WAY = 4.4, PARKING = 3.6, FIRST = 4.95;
export const DECK = { huronS: 17.2, huronN: 17.5, bay: 16.7, arm: 20.4, terrace: 16.9, willcocks: 16.4, west: 16.2, narrow: 13.5, red: 16.7, pale: 16.2, library: 9.4, link: 13.2, drum: 20.0, tower: 20.7, bay5: 9.8 } as const;

export const E = 30.73, S_END = 75.73, S_TOP = 10.2, N_END = -70.53, N_FOOT = -7.69;
export const BAY = { e: 32.1, n: -7.69, s: 4.2 } as const;
export const PASS = { n: -6.3, s: 3.5, w: 14.87, e: 32.1, piersN: [-4.46, -3.53], piersS: [1.15, 2.18] } as const;
export const HURON_S: Line = packed([[16.95, S_END], [E, S_END], [E, S_TOP]]);
export const HURON_N: Line = packed([[E, N_FOOT], [E, N_END + 1], [E, N_END], [16, N_END]]);
export const hs = (b: number): number => HURON_S.bends[0]! + S_END - b;
export const hn = (b: number): number => N_FOOT - b;

export const WILL = { n: -84.95, e: 14.89, w: -24.79, deep: 1.6, s: -77.2, back: -78.9 } as const;
export const WILLCOCKS: Line = packed([[14.63, -70.9], [WILL.e, WILL.n], [WILL.w, WILL.n], [-24.78, WILL.back]]);
export const wn = (a: number): number => WILLCOCKS.bends[0]! + WILL.e - a;
export const WEST: Line = line([[-28.74, -78.9], [-28.74, -83.98], [-54.48, -84.5], [-54.63, -66.66], [-49.2, -66.1]]);
export const we = (a: number): number => WEST.bends[0]! + (-28.74 - a) * 1.0002;
export const PARK = { w: -53, e: -41.1 } as const;

const ARC: readonly AB[] = [[-41.62, -59], [-36.2, -61.35], [-30.65, -63.13], [-25.1, -64.2], [-19.37, -64.56], [-13.6, -64.25], [-7.79, -63.29], [-1.4, -61.5], [4.78, -59.12]];
function bays(k: readonly AB[], n: number): AB[] {
  const fine = k.slice(0, -1).flatMap((q, i) => {
    const p = k[Math.max(0, i - 1)]!, r = k[i + 1]!, s = k[Math.min(k.length - 1, i + 2)]!;
    return Array.from({ length: 12 }, (_, j): AB => { const t = j / 12, f = (m: 0 | 1): number => 0.5 * (2 * q[m] + (r[m] - p[m]) * t + (2 * p[m] - 5 * q[m] + 4 * r[m] - s[m]) * t * t + (3 * q[m] - p[m] - 3 * r[m] + s[m]) * t * t * t); return [f(0), f(1)]; });
  });
  const c = line([...fine, k[k.length - 1]!]);
  return Array.from({ length: n + 1 }, (_, i) => c.at((c.length * i) / n));
}
export const ARM_BAYS = 14;
const ARM_FRONT = bays(ARC, ARM_BAYS);
export const ARM: Line = line([[-43.6, -63.4], ...ARM_FRONT, [6.5, -62.33], [9.75, -63.84]]);
export const ARM0 = Math.hypot(ARM_FRONT[0]![0] + 43.6, ARM_FRONT[0]![1] + 63.4), ARM_BAY = Math.hypot(ARM_FRONT[7]![0] - ARM_FRONT[6]![0], ARM_FRONT[7]![1] - ARM_FRONT[6]![1]);
const GLASS_POINTS: readonly AB[] = [[-40.0, -61.6], [-32.1, -65.0], [-23.0, -66.7], [-13.4, -66.6], [-3.8, -64.8], [3.9, -61.6]], GLASS_FOOT: Line = line(GLASS_POINTS);
const GLASS_AT = GLASS_POINTS.map((_, i) => (i ? line(GLASS_POINTS.slice(0, i + 1)).length : 0));
export const ARM_GLASS: readonly { foot: AB; ridge: AB; back: AB }[] = GLASS_AT.map((u) => ({ foot: GLASS_FOOT.at(u), ridge: GLASS_FOOT.at(u, -2.75), back: GLASS_FOOT.at(u, -5.5) }));
export const TOWER = { a: 13, b: -68.2, r: 3.6 } as const;
export const CURTAIN = { b: -62.3, w: 9.75, e: 16.3 } as const;
export const STAIRS = { e: -24.79, w: -28.74, b: -78.9 } as const;

export const NARROW = { s: -37.45, n: -66.3 } as const;
export const NARROW_W: Line = packed([[-49.2, NARROW.n], [-49.7, NARROW.s]]);
export const NARROW_E: Line = packed([[-41.64, NARROW.s], [-41.62, -59.4]]);

export const PORCH = { n: -10.4, s: PASS.n, e: 17.6, landing: 0.9 } as const;
export const RED_W: Line = line([[9.82, -63.84], [10.67, -10.58], [14.87, -10.61]]);
export const NOTCH = -58.6, RED_START = 63.84 + NOTCH;
export const PALE: Line = packed([[14.87, -10.61], [14.87, PORCH.n], [14.8, PASS.n], [14.68, PASS.s], [14.64, 8.04]]);
export const INNER_N = 14.2, INNER_S = 13.2;

export const DRUM = { a: -1, b: 19.9, ra: 11.1, rb: 13.5, cut: 24.6, core: 1.8 } as const;
export const drum = (deg: number, out = 0): AB => { const t = (deg * Math.PI) / 180; return [DRUM.a + (DRUM.ra + out) * Math.cos(t), DRUM.b + (DRUM.rb + out) * Math.sin(t)]; };
export const DRUM_BAY = 22.5, DRUM_FIRST = 161.1, DRUM_WINDOW = 7.2;
const DRUM_KNOTS = Array.from({ length: 16 }, (_, i) => DRUM_FIRST - i * DRUM_BAY).flatMap((c) => [c + DRUM_WINDOW, c, c - DRUM_WINDOW]);
const DRUM_ALL = [DRUM_FIRST + DRUM_BAY / 2, ...DRUM_KNOTS, DRUM_FIRST - 15.5 * DRUM_BAY];
export const DRUM_WALL: Line = line(DRUM_ALL.map((d) => drum(d)));
const DRUM_U = [0]; for (let i = 1; i < DRUM_ALL.length; i++) { const p = drum(DRUM_ALL[i - 1]!), q = drum(DRUM_ALL[i]!); DRUM_U.push(DRUM_U[i - 1]! + Math.hypot(q[0] - p[0], q[1] - p[1])); }
export const drumAt = (deg: number): number => {
  const d = Math.min(DRUM_ALL[0]!, Math.max(DRUM_ALL[DRUM_ALL.length - 1]!, deg)), i = Math.max(1, DRUM_ALL.findIndex((v) => v <= d + 1e-9)), t = (DRUM_ALL[i - 1]! - d) / (DRUM_ALL[i - 1]! - DRUM_ALL[i]!);
  return DRUM_U[i - 1]! + t * (DRUM_U[i]! - DRUM_U[i - 1]!);
};
const ellipse = (inset: number, keep: (p: AB) => boolean = () => true): AB[] => Array.from({ length: 48 }, (_, i) => drum(7.5 * i, -inset)).filter(keep);
const northOf = (inset: number): AB[] => {
  const cut = Math.asin((DRUM.cut - DRUM.b) / (DRUM.rb - inset)), x = (DRUM.ra - inset) * Math.cos(cut);
  const arc = Array.from({ length: 33 }, (_, i): AB => { const t = Math.PI - cut + ((Math.PI + 2 * cut) * i) / 32; return [DRUM.a + (DRUM.ra - inset) * Math.cos(t), DRUM.b + (DRUM.rb - inset) * Math.sin(t)]; });
  return [[DRUM.a - x, DRUM.cut], ...arc.slice(1, -1), [DRUM.a + x, DRUM.cut]];
};

export const URSULA: Line = line([[-22.5, 66.74], [-22.07, 79.5], [14.37, 80.07], [14.75, 72.15]]);
export const uf = (a: number): number => URSULA.bends[0]! + (a + 22.07) * 1.00012;
export const RED_WEST = -4.05;
export const ENTRY = { w: 10.2, e: 13.0, floor: 0.75, top: 4.7 } as const;
const STEP = 0.32;
export const COURT_S: Line = line([[9.57, 63.77], [-3.97, 63.44], [-4.01, 64.11], [-11.95, 66.09]]);
export const COURT_E: Line = line([[9.89, 26.21], [9.57, 63.77]]);
export const COURT_W: Line = line([[-11.95, 66.09], [-11.18, 26.33]]);

export const LIB_W: Line = line([[-26.69, 10.21], [-34.67, 9.74]]), LIB_E: Line = line([[-9.6, 10.07], [-20.34, 10.13]]);
export const GLASS_BAY: Line = line([[-20.3, 10.4], [-21.04, 8.38], [-26.63, 9.05], [-26.69, 10.4]]);
export const LINK: readonly AB[] = [[-27.4, 17], [-11.2, 13.5], [-11.6, 18.9], [-26, 22]];
export const SHARED: readonly [AB, AB] = [[-33.9, 10.8], [-34.23, 33.42]];
export const LANE: Line = packed([[-35.6, 33.7], [-26.95, 32.04], [-19.35, 66.77], [-18.6, 66.7]]);
export const SLANT: Line = line([[14.7, 8.02], [7.02, 10.13]]);

export interface Piece { outline: readonly AB[]; top: number;  under?: number; at?: AB }
const inset = (l: Line, u0: number, u1: number, by = BACK): AB[] => l.cut(u0, u1, -by);
const back = (p: readonly AB[]): AB[] => [...p].reverse();
export const PIECES: readonly Piece[] = [
  { outline: Array.from({ length: 20 }, (_, i): AB => [TOWER.a + TOWER.r * Math.cos((i * Math.PI) / 10), TOWER.b + TOWER.r * Math.sin((i * Math.PI) / 10)]), top: DECK.tower, under: ARCADE, at: [TOWER.a, TOWER.b] },
  { outline: rect(9.8, -70.85, 16.3, CURTAIN.b - BACK), top: DECK.arm + 0.01, under: ARCADE, at: [9.95, -64] },
  { outline: rect(11.6, WILL.s, 14.5, -70.85), top: DECK.arm + 0.01, under: ARCADE, at: [12, -76] },
  { outline: [[-36.7, -77.5], [-30.5, -77.5], [-30.5, -78.5], [STAIRS.w, -78.5], [STAIRS.w, STAIRS.b], [STAIRS.e, STAIRS.b], [STAIRS.e, WILL.s], [11.6, WILL.s], [11.6, -70.85], [9.8, -70.85], [9.8, -64.2], [6.3, -64.2], ...back(ARM_GLASS.map((g) => g.back)), [-42.4, -67.4], [-36.7, -69.8]], top: DECK.arm },
  { outline: northOf(DRUM.core), top: DECK.drum + 0.01 },
  { outline: northOf(BACK), top: DECK.drum, under: ARCADE, at: drum(-90, -1) },
  { outline: [[E - NICHE, N_FOOT], [E, N_FOOT], [E, N_END + 1], [E - NICHE, N_END + 1]], top: DECK.huronN + 0.02, under: FIRST, at: [E - 0.2, -40] },
  { outline: [...inset(RED_W, RED_START + BACK, 53.26), [INNER_N, -10.95], [INNER_N, NOTCH + BACK]], top: DECK.huronN + 0.01, under: ARCADE, at: [12, -40] },
  { outline: [[14.87, PORCH.n], [PORCH.e, PORCH.n], [PORCH.e, PORCH.s], [14.8, PORCH.s]], top: DECK.huronN + 0.01, under: ARCADE, at: [16, -8] },
  { outline: [[14.8, PASS.n], [E - 0.3, PASS.n], [E - 0.3, PASS.s], [14.68, PASS.s]], top: DECK.huronN + 0.01, under: WAY, at: [22, -1] },
  { outline: [[16, N_END], [E, N_END], [E, N_END + 1], [E - NICHE, N_END + 1], [E - NICHE, N_FOOT], [E - 0.3, N_FOOT], [E - 0.3, PASS.n], [PORCH.e, PASS.n], [PORCH.e, PORCH.n], [14.87, PORCH.n], [14.87, -10.61], [INNER_N, -10.95], [INNER_N, NOTCH + BACK], [16, NOTCH + BACK]], top: DECK.huronN },
  { outline: [[14.68, PASS.s], [E - 0.3, PASS.s], [E - 0.3, 4.2], [29.4, 4.2], [29.4, S_TOP + 0.5], [14.9, S_TOP + 0.5], [14.64, 8.04]], top: DECK.huronN },
  { outline: rect(E - NICHE, S_TOP, E, S_END - 1), top: DECK.huronS + 0.02, under: FIRST, at: [E - 0.2, 40] },
  { outline: [[14.9, S_TOP], [E - NICHE, S_TOP], [E - NICHE, S_END - 1], [E, S_END - 1], [E, S_END], [16.95, S_END], [16.8, 72.2], [14.4, 72.2], [14.4, 63.9], [INNER_S, 63.9], [INNER_S, 26.2], [14.9, 26.2]], top: DECK.huronS },
  { outline: rect(WILL.w, WILL.n, WILL.e, WILL.n + WILL.deep).map((p, i): AB => (i > 1 ? [p[0] + (i === 2 ? -0.03 : 0), p[1]] : p)), top: DECK.willcocks + 0.02, under: ARCADE, at: [0, WILL.n + 0.5] },
  { outline: [[11.6, WILL.n + WILL.deep], [WILL.e - 0.03, WILL.n + WILL.deep], [14.65, -70.9], [11.6, -70.9]], top: DECK.willcocks + 0.01, under: ARCADE, at: [13, -80] },
  { outline: rect(WILL.w, WILL.n + WILL.deep, 11.6, WILL.s), top: DECK.willcocks },
  { outline: [[-43.4, -63.6], ...inset(ARM, ARM0, ARM0 + ARM_BAY * ARM_BAYS), [6.2, -62.75], [9.8, -64.2], [9.8, -66], [5.6, -66], ...back(ARM_GLASS.map((g) => [g.back[0], g.back[1] - 0.3] as AB)), [-42.4, -67.4]], top: DECK.terrace },
  { outline: [[RED_WEST, 63.8], [ENTRY.w - 0.1, 64.13], [ENTRY.w - 0.1, 79.65], [RED_WEST, 79.43]], top: DECK.red },
  { outline: [[ENTRY.e + 0.1, 64.2], [14.4, 64.2], [14.35, 72.2], [14.03, 79.71], [ENTRY.e + 0.1, 79.69]], top: DECK.red },
  { outline: rect(30.4, -7.34, 31.75, PASS.n), top: DECK.bay }, { outline: rect(E - 0.3, PASS.n, 31.75, PASS.s), top: DECK.bay + 0.01, under: WAY, at: [31.3, -1] }, { outline: rect(E - 0.3, PASS.s, 31.75, 3.98), top: DECK.bay },
  { outline: [[-36.7, -77.5], [-30.5, -77.5], [-30.5, -78.5], [-29.09, -78.5], [-29.09, -83.63], [PARK.e, -83.88], [PARK.e, -66.7], [-36.7, -69.8]], top: DECK.west },
  { outline: [[PARK.w, -84.1], [PARK.e, -83.88], [PARK.e, -66.45], [PARK.w, -66.45]], top: DECK.west + 0.01, under: PARKING, at: [-47, -75] },
  { outline: [[-54.13, -84.14], [PARK.w, -84.1], [PARK.w, -66.45], [-54.28, -66.6]], top: DECK.west },
  { outline: [[-21.72, 67.1], [-12, 66.5], [RED_WEST, 64.5], [RED_WEST, 79.43], [-21.73, 79.15]], top: DECK.pale },
  { outline: [[-49.2, NARROW.n], [-41.62, NARROW.n], [-41.62, -59.4], [-41.64, NARROW.s], [-49.7, NARROW.s]], top: DECK.narrow },
  { outline: LINK, top: DECK.link },
  { outline: [[-26.5, 10.4], [-26.4, 9.25], [-21.2, 8.62], [-20.6, 10.4]], top: DECK.bay5 },
  { outline: [[-33.9, 10.8], [-34.6, 10.75], [-34.6, 10.1], [-20.4, 10.55], [-20.4, 15.4], [-11, 14], [-12.0, 26.4], [-12.3, 66.0], [-19.35, 66.77], [-26.95, 32.04], [SHARED[1][0], 33.42]], top: DECK.library },
  { outline: ellipse(BACK, (p) => p[1] > DRUM.cut - 0.8), top: 12.5 },
  { outline: rect(10.1, CURTAIN.b - BACK, 16, NOTCH + BACK), top: 5, under: ARCADE, at: [13, -61] },
  { outline: rect(INNER_S, S_TOP, 14.9, 26.2), top: 5 },
  { outline: [[-20.4, 10.42], [-9.9, 10.42], [-10.6, 14.2], [-20.4, 15.4]], top: 4.6 },
  { outline: [[9.95, 16], [INNER_S, 16], [INNER_S, 63.8], [ENTRY.e, 63.8], [ENTRY.e, 77.1], [ENTRY.w, 77.1], [ENTRY.w, 63.8], [9.75, 63.6]], top: ENTRY.floor },
  ...[0, 1, 2, 3].flatMap((i) => { const top = ENTRY.floor - 0.15 * (i + 1) - 0.05; return [{ outline: rect(ENTRY.w + 0.12, 77.1 + i * STEP, ENTRY.e - 0.12, 77.1 + (i + 1) * STEP - 0.05), top }, { outline: rect(10.4, 16 - (i + 1) * STEP + 0.05, INNER_S, 16 - i * STEP), top }]; }),
];
export const STEPS = { s: 77.1, n: 16, tread: STEP, count: 4 } as const;
export const LIFTED = PIECES.flatMap(({ at, under }) => (at && under !== undefined ? [{ at, clear: under }] : []));
