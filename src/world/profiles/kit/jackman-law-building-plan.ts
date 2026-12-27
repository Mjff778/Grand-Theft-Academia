import type { LocalXZ, RoofPart } from '../../appearance/profile.ts';
import type { CrystalPoint } from '../../appearance/parts/crystal.ts';
import type { WallFrame } from './wall-frame.ts';

export type XZ = readonly [x: number, z: number];
export const CRESCENT: XZ = [142.279, -317.6831], PAVILION: XZ = [108.7808, -319.5407];
export const local = (c: XZ, p: XZ): LocalXZ => [p[0] - c[0], p[1] - c[1]];
export const range = (n: number): number[] => Array.from({ length: n }, (_, i) => i);

export interface Frame { len: number; w(s: number, t: number): XZ; p(s: number, t: number, y: number): CrystalPoint; box(s0: number, s1: number, t0: number, t1: number, y0: number, y1: number, colour: string): RoofPart; wall: WallFrame }
export function frame(c: XZ, left: XZ, right: XZ): Frame {
  const len = Math.hypot(right[0] - left[0], right[1] - left[1]), u: XZ = [(right[0] - left[0]) / len, (right[1] - left[1]) / len];
  const w = (s: number, t: number): XZ => [left[0] + u[0] * s - u[1] * t, left[1] + u[1] * s + u[0] * t];
  const p = (s: number, t: number, y: number): CrystalPoint => { const q = w(s, t); return [q[0] - c[0], y, q[1] - c[1]]; };
  const box = (s0: number, s1: number, t0: number, t1: number, y0: number, y1: number, colour: string): RoofPart =>
    ({ type: 'crystal', colour, corners: [y0, y1].flatMap((y) => [p(s0, t0, y), p(s1, t0, y), p(s1, t1, y), p(s0, t1, y)]) });
  const wall = { length: len, at: (s: number, t: number): LocalXZ => local(c, w(s, t)), at3: p } as unknown as WallFrame;
  return { len, w, p, box, wall };
}
export const slab = (c: XZ, outline: readonly XZ[], y0: number, y1: number, colour: string): RoofPart =>
  ({ type: 'crystal', colour, corners: [y0, y1].flatMap((y) => outline.map((q): CrystalPoint => [q[0] - c[0], y, q[1] - c[1]])) });

export const E = (level: number): number => +(level - 110.78).toFixed(2);
export const EP = (level: number): number => +(level - 111.78).toFixed(2);

export const FLOOR = E(111.98), FIN = { foot: E(115.48), joint: E(118.2), l3: E(117.33), mid: E(120.4), l4: E(121.35), head: E(124.4), top: E(126.2) } as const;
export const PARAPET = E(126.3), ROOF = 14.9, SCREEN = E(129.8), SOFFIT = E(115.15);
export const COURT = 0.6;

export const SW: XZ = [118.2, -283.1], SE: XZ = [132, -277.7], TIP: XZ = [173.3, -338.3], NW: XZ = [138.7, -347.25];
const ARC = { heading: (24.3 * Math.PI) / 180, straight: 20, r: 114 } as const;
const P1: XZ = [SE[0] + ARC.straight * Math.sin(ARC.heading), SE[1] - ARC.straight * Math.cos(ARC.heading)];
const CENTRE: XZ = [P1[0] + ARC.r * Math.cos(ARC.heading), P1[1] + ARC.r * Math.sin(ARC.heading)];
export const SWEEP = 74.2;
export function sweep(s: number, t = 0): XZ {
  if (s <= ARC.straight) return [SE[0] + s * Math.sin(ARC.heading) + t * Math.cos(ARC.heading), SE[1] - s * Math.cos(ARC.heading) + t * Math.sin(ARC.heading)];
  const a = ARC.heading + (s - ARC.straight) / ARC.r, r = ARC.r - t;
  return [CENTRE[0] - r * Math.cos(a), CENTRE[1] - r * Math.sin(a)];
}
export const EAST_FINS = 45, PITCH = (SWEEP - 0.8) / (EAST_FINS - 1);
export const finAt = (k: number): number => Math.min(k * PITCH, SWEEP);

const WU: XZ = [0.3706, -0.9288];
export const west = (d: number, off = 0): XZ => [SW[0] + WU[0] * d + WU[1] * off, SW[1] + WU[1] * d - WU[0] * off];
export const WEST_LEN = 57.6, SKY = { d0: 35, d1: 55.6, off: 3.7, y: E(122.27) } as const;
export const westFin = (k: number): number => (k === 0 ? 0 : 1.78 + (k - 1) * 1.6);
export const WEST_FINS = 22;
export const HEEL: readonly XZ[] = [NW, [136.6, -338], west(SKY.d1)];

export const CANT = { recess: 1.5, clear: 2.45, back: 1.75, shelf: 3, sill: 3.42, w: 9.6, e: 9.7 } as const;
export const PIER = finAt(38.22), GLASS: readonly [XZ, XZ] = [[163.7, -330.6], [165.4, -339.9]], COLUMN: XZ = [166.2, -340.15];
export const RECESS = { s0: finAt(35.02), s1: finAt(37.06), deep: 1.8, top: 3.7 } as const;

const JO: XZ = [167.75, -341.1], JD: XZ = [0.9682, 0.2502];
export const fore = (s: number, t: number): XZ => [JO[0] + JD[0] * s + JD[1] * t, JO[1] + JD[1] * s - JD[0] * t];
export const STAIR = { half: 1.15, risers: 8, run: 0.3, cheek: 0.42 } as const;
export const LANDING = { door: -7.7, s: -1.27, n: 1.55 } as const;
export const RAMP = { s0: -1.3, s1: 0.45, t0: STAIR.half + STAIR.cheek, t1: 13.6 } as const;
export const rampTop = (t: number): number => (FLOOR * (RAMP.t1 - t)) / (RAMP.t1 - RAMP.t0);

export const WALK = { e0: [113.6, -272.8], e1: [121.25, -292.7], w0: [111, -272.9], w1: [118.65, -292.9] } as const;
const mix = (a: XZ, b: XZ, k: number): XZ => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];
export const walkEdge = (k: number, side: 'e' | 'w', off = 0): XZ => { const p = side === 'e' ? mix(WALK.e0, WALK.e1, k) : mix(WALK.w0, WALK.w1, k); return [p[0] + off * 0.934, p[1] + off * 0.357]; };
export const KERB: readonly XZ[] = [[126.9, -315.7], [124.4, -314.8], [121.9, -313.1], [120, -311.8], [118, -311.7], [116, -311.2], [115.4, -309.7], [116.3, -308], [115.9, -305.7], [116.1, -303.7], [117.9, -301.6], [118.2, -299.4], [119.5, -297.6], [118.9, -296.3]];

export const LIB = {
  nw: [82.4, -330.4], step: [91.9, -333.3], sw: [94.8, -288.9], se: [117.5, -296.1], inner: [112.8, -311.8], court: [128.2, -316.5],
  g0: [92.1, -333.45], g1: [126.4, -343.4], back: 2.9, ledge: 5.72,
  foot: EP(112.23), joint: EP(114.47), mid: EP(116.1), l3: EP(117.33), head: EP(120.45), top: EP(122.21), parapet: EP(122.31), roof: 9.8, glassTop: EP(121.93),
} as const;
export const PLANT: readonly XZ[] = [[97.1, -326.7], [125.1, -334.9], [128.6, -322.1], [101, -313.6]], PLANT_TOP = EP(126.01), PLANT_STEP = 12.9;
export const GLASS_FRAME = (c: XZ): Frame => frame(c, LIB.g1, LIB.g0);
export const GAP = { mouth: [126.45, -343.42], south: [129.7, -344.36], north: [129.1, -346.46], y: 7.6, block: 10.2 } as const;

const IN = 0.22;
function inset(ring: readonly XZ[], d: number): XZ[] {
  return ring.map((p, i) => {
    const a = ring[(i + ring.length - 1) % ring.length]!, b = ring[(i + 1) % ring.length]!;
    const n = (q: XZ, r: XZ): XZ => { const l = Math.hypot(r[0] - q[0], r[1] - q[1]); return [(r[1] - q[1]) / l, -(r[0] - q[0]) / l]; };
    const m = n(a, p), o = n(p, b), k = 1 + m[0] * o[0] + m[1] * o[1];
    return [p[0] + ((m[0] + o[0]) / k) * d, p[1] + ((m[1] + o[1]) / k) * d];
  });
}
export interface Piece { outline: readonly XZ[]; top: number;  under?: number; at?: XZ }

const front = (s0: number, s1: number, t = -IN): XZ[] => {
  const n = Math.max(1, Math.round((s1 - s0) / 4.9));
  return range(n + 1).map((i) => sweep(s0 + ((s1 - s0) * i) / n, t));
};
const backW = west(CANT.w, -IN), backE = sweep(CANT.e, -IN);
export const north = (q: number, t = 0): XZ => { const l = Math.hypot(NW[0] - TIP[0], NW[1] - TIP[1]), u: XZ = [(NW[0] - TIP[0]) / l, (NW[1] - TIP[1]) / l]; return [TIP[0] + u[0] * q - u[1] * t, TIP[1] + u[1] * q + u[0] * t]; };
export const NORTH_LEN = Math.hypot(NW[0] - TIP[0], NW[1] - TIP[1]);
const glassN: XZ = north(8.3, -IN), glassS = sweep(PIER, -IN);
const top = ROOF;
const FLAVELLE = { heel: [138.9, -349.2], bay0: [150.3, -346.5], bay1: [150.8, -344.9], bay2: [153.7, -344], bay3: [155.3, -345.35], nook: [156.45, -344.95], e0: [156.7, -345.95] } as const;
export const DOOR_N: readonly [XZ, XZ] = [fore(LANDING.door, LANDING.s), fore(LANDING.door, 3)];

const boxPieces: Piece[] = [
  { outline: [sweep(RECESS.s0, -IN), sweep(RECESS.s1, -IN), sweep(RECESS.s1, -RECESS.deep), sweep(RECESS.s0, -RECESS.deep)], top: top + 0.01, under: RECESS.top, at: sweep((RECESS.s0 + RECESS.s1) / 2, -1) },
  { outline: [...front(PIER, SWEEP - 0.5), north(1.2, -IN), glassN, [GLASS[0][0] - 0.2, GLASS[0][1]], glassS], top, under: SOFFIT, at: [167.5, -336.5] },
  { outline: [west(IN, -IN), sweep(IN, -IN), sweep(CANT.recess, -IN), west(CANT.recess, -IN)], top, under: SOFFIT, at: [125.4, -281] },
  { outline: [west(CANT.recess, -IN), sweep(CANT.recess, -IN), backE, backW], top, under: CANT.clear + 0.05, at: [128, -285.5] },
  { outline: [backW, ...front(CANT.e, PIER), [GLASS[0][0] - 0.2, GLASS[0][1]], glassN, north(NORTH_LEN - IN, -IN), [136.8, -338.1], west(SKY.d1, -IN)], top },
];
const jackmanLow: Piece[] = [
  { outline: [west(SKY.d0, -IN), west(SKY.d1 + 0.6, -IN), west(SKY.d1 + 0.6, SKY.off), west(SKY.d0, SKY.off)], top: 11.2 },
  { outline: [GAP.mouth, [138.6, -346.94], [137, -338.2], west(SKY.d1 + 0.5, SKY.off), [127.7, -340], [127.25, -340.6]], top: GAP.block },
  { outline: [GAP.south, GAP.north, FLAVELLE.heel, [138.7, -346.97]], top: GAP.y },
  { outline: [NW, FLAVELLE.heel, FLAVELLE.bay0, FLAVELLE.bay1, FLAVELLE.bay2, FLAVELLE.bay3, FLAVELLE.nook, FLAVELLE.e0, fore(LANDING.door, 2.25), fore(LANDING.door, LANDING.s - 0.4)], top: 5.8 },
  { outline: [west(31.3, 0.1), west(SKY.d0 + 0.2, 0.1), west(SKY.d0 + 0.2, SKY.off - 0.1), west(31.3, 3.4)], top: 4.3 },
];
const under = (h: number): number => Math.floor((h - 0.04) * 10) / 10;
const treads: Piece[] = [
  { outline: [fore(LANDING.door + 0.1, LANDING.s + 0.07), fore(-0.05, LANDING.s + 0.07), fore(-0.05, LANDING.n - 0.07), fore(LANDING.door + 0.1, LANDING.n - 0.07)], top: under(FLOOR) },
  ...range(STAIR.risers - 1).map((i): Piece => ({ outline: [fore(i * STAIR.run - 0.05, -STAIR.half + 0.06), fore((i + 1) * STAIR.run - 0.06, -STAIR.half + 0.06), fore((i + 1) * STAIR.run - 0.06, STAIR.half - 0.06), fore(i * STAIR.run - 0.05, STAIR.half - 0.06)], top: under(FLOOR * (1 - (i + 1) / STAIR.risers)) })),
  ...range(6).map((i): Piece => { const t = (k: number): number => (k === 0 ? LANDING.n - 0.1 : RAMP.t0 + ((RAMP.t1 - 0.12 - RAMP.t0) * k) / 6); return { outline: [fore(RAMP.s0 + 0.07, t(i) - 0.02), fore(RAMP.s1 - 0.07, t(i) - 0.02), fore(RAMP.s1 - 0.07, t(i + 1)), fore(RAMP.s0 + 0.07, t(i + 1))], top: Math.max(0.1, under(rampTop(t(i + 1)))) }; }),
];
export const PAVED: readonly (readonly XZ[])[] = [
  [west(31.25, 0.02), west(31.25, 3.4), KERB[1]!, KERB[2]!, west(28, 0.02)],
  [west(31.25, 3.4), KERB[0]!, KERB[1]!],
  [west(28, 0.02), KERB[2]!, KERB[3]!, west(26, 0.02)],
  [west(26, 0.02), KERB[3]!, KERB[4]!, KERB[5]!, KERB[6]!, KERB[7]!, west(22, 0.02)],
  [west(22, 0.02), KERB[7]!, KERB[9]!, KERB[10]!, west(16, 0.02)],
  [west(16, 0.02), KERB[10]!, KERB[11]!, KERB[12]!, west(13, 0.02)],
  [west(13, 0.02), KERB[12]!, KERB[13]!, WALK.w1, WALK.e1, west(10.6, 0.02)],
];
const court: Piece[] = [
  ...PAVED.map((ring): Piece => ({ outline: ring, top: under(COURT) })),
  ...range(6).map((i): Piece => ({ outline: [walkEdge(1 - i / 6, 'w', 0.07), walkEdge(1 - i / 6, 'e', -0.07), walkEdge(Math.max(0.007, 1 - (i + 1) / 6), 'e', -0.07), walkEdge(Math.max(0.007, 1 - (i + 1) / 6), 'w', 0.07)], top: Math.max(0.1, under((COURT * (5 - i)) / 6)) })),
];
export const FENCE: readonly XZ[] = [[139.3, -280.6], [134, -268.7], [130, -260.7], [126, -254.5], [121.3, -249.1], [116.9, -245.5], [109.5, -243.1]];
export const FENCE_N: readonly XZ[] = [[186.35, -342.55], [183.4, -340.2]];
export const BED: readonly XZ[] = [[164, -324.1], [165.6, -322.5], [178.1, -335.1], [177.25, -335.95], [174.35, -334.1]];
export const SIGN: readonly [XZ, XZ] = [[175.2, -333.3], [178.9, -336.9]];
export const ROUND: readonly XZ[] = [[138.4, -282.8], [135, -283.7], [132.5, -283.3], [130, -282.3], [127.6, -280.8], [126, -279], [125, -276.7], [124.5, -273.8], [124.2, -269.5], [124, -265.2]];
export const PEBBLES: readonly XZ[] = [[121.5, -291.8], [135.4, -286.4], [132.6, -283.6], [130.1, -282.6], [127.4, -281], [125.8, -279.2], [124.7, -276.8], [124.3, -274.6], [116.6, -277.2]];
export const RETAIN: readonly XZ[] = [[91.5, -290], [93.6, -284.5], [94.7, -278.5], [95.8, -274.6], [97.6, -271.7], [100, -270], [102.3, -269.5], [104.7, -269.9]];
export const GATE: readonly [XZ, XZ] = [[171.55, -345.3], [175.1, -344.7]];
export const GATE_BED = [[7, 3.9], [8.9, 3.9], [8.9, 6.2], [7, 6.2]] as const;
const bar = (p: XZ, q: XZ, w: number, a = 0.03, b = 0.97): XZ[] => { const l = Math.hypot(q[0] - p[0], q[1] - p[1]), n: XZ = [(-(q[1] - p[1]) / l) * w, ((q[0] - p[0]) / l) * w], s = mix(p, q, a), e = mix(p, q, b); return [[s[0] - n[0], s[1] - n[1]], [e[0] - n[0], e[1] - n[1]], [e[0] + n[0], e[1] + n[1]], [s[0] + n[0], s[1] + n[1]]]; };
const line = (path: readonly XZ[], w: number): Piece[] => path.slice(1).map((q, i) => ({ outline: bar(path[i]!, q, w), top: 0.1 }));
const outdoors: Piece[] = [
  { outline: bar([SIGN[0][0] - 0.19, SIGN[0][1] - 0.2], [SIGN[1][0] - 0.19, SIGN[1][1] - 0.2], 0.18, 0.05, 0.95), top: 0.6 },
  { outline: inset(BED, 0.25), top: 0.1 },
  { outline: [fore(0.75, 1.9), fore(2.6, 1.9), fore(2.6, 10), fore(0.75, 10)], top: 0.1 },
  { outline: GATE_BED.map(([s, t]) => fore(s, t)), top: 0.1 },
  ...line(FENCE, 0.18), ...line(FENCE_N, 0.18), ...line(ROUND.slice(0, 2), 0.17), ...line(ROUND.slice(5), 0.17),
];
export const CRESCENT_PIECES: readonly Piece[] = [...boxPieces, ...jackmanLow, ...treads, ...court, ...outdoors];

export const PAVILION_PIECES: readonly Piece[] = [
  { outline: inset([...PLANT].reverse(), 0.1), top: PLANT_STEP },
  { outline: inset([LIB.nw, LIB.sw, LIB.se, LIB.inner, LIB.court, west(SKY.d0 + 0.2, SKY.off + 0.03), west(SKY.d1 + 0.5, SKY.off + 0.03), [127.5, -340], [127.2, -340.65], [92.9, -330.65], LIB.step], 0.2), top: LIB.roof },
  { outline: [[126.35, -343.17], [127.1, -340.4], [93, -330.4], [92.25, -333.25]], top: 5.6 },
  ...line(RETAIN, 0.17),
];
