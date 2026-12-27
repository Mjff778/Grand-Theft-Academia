import type { LocalXZ } from '../../appearance/profile.ts';
import type { CrystalPoint } from '../../appearance/parts/crystal.ts';
import { packGrid } from './pack-grid.ts';

export type AB = readonly [a: number, b: number];
const CENTRE: LocalXZ = [89.96129369999332, -412.055917370478];
const GRID = packGrid(16.9, CENTRE);
export const { at, corner, wall: gridWall } = GRID;
export const at3 = (a: number, y: number, b: number): CrystalPoint => { const p = at(a, b); return [p[0], y, p[1]]; };
export const rect = (a0: number, b0: number, a1: number, b1: number): AB[] => [[a0, b0], [a1, b0], [a1, b1], [a0, b1]];
export const range = (n: number): number[] => Array.from({ length: n }, (_, i) => i);
export const arc = (c: AB, r: number, q0: number, q1: number, n: number): AB[] => range(n + 1).map((i) => { const q = ((q0 + ((q1 - q0) * i) / n) * Math.PI) / 180; return [+(c[0] + r * Math.cos(q)).toFixed(4), +(c[1] + r * Math.sin(q)).toFixed(4)]; });

export const CORE = { e: 18.6, n: -17.3, s: 36.45 } as const;
export const SLAB = { e: 21.15, n: -19.2, s: 38.8 } as const;
export const DECK = { e: 21.1, n: -20.2, s: 39.1 } as const;
export const CURB = { e: 20.45, n: -19.5, s: 38.35, top: 0.42 } as const;
export const TOWER = { e: 20.9, n: -39.5, s: -21.9, top: 30 } as const;
export const FLOOR = 1.8, DECK_FOOT = 1.3, BAND = [4.74, 5.68] as const, EAVES = 8.96, ROOF = 10.1, BOX_FOOT = 11, BOX_TOP = 14.5;
export const RADIUS = 0.285, EAST_COL = 20.2, SOUTH_COL = 38.05, NORTH_COL = -18.3, PITCH = 6.78, SOUTH_PITCH = 7.56;
export const LONG = range(9).map((i) => 37 - i * PITCH), SOUTH = range(6).map((i) => 18.9 - i * SOUTH_PITCH);
export const DOOR = (LONG[3]! + LONG[4]!) / 2;
export const ARM = 11.75, WINGS = [2.9, 23.8] as const, FACE = 21.65, SOUTH_FACE = 39.4;

export const STAIR = { b0: DOOR - 4.17, b1: DOOR + 4.17, edge: DECK.e, run: 0.48, n: 8, rise: 0.2 } as const;
export const TREADS = range(STAIR.n).map((i) => ({ a: STAIR.edge + (i + 1) * STAIR.run, top: FLOOR - (i + 1) * STAIR.rise }));
export const RAMP = { a0: DECK.e, a1: 22.42, a2: 24.55, a3: 26.35, top: 18.7, turn: 27.65, end: 29.35, foot: 20, mid: 0.85 } as const;
export const UPPER: readonly (readonly [b: number, y: number])[] = range(10).map((i) => [RAMP.top + ((RAMP.turn - RAMP.top) * i) / 9, FLOOR + ((RAMP.mid - FLOOR) * i) / 9]);
export const LOWER: readonly (readonly [b: number, y: number])[] = range(8).map((i) => [RAMP.turn + ((RAMP.foot - RAMP.turn) * i) / 7, RAMP.mid + ((0.12 - RAMP.mid) * i) / 7]);
export const BED = { outline: [[21.25, 29.6], [26.6, 29.6], [26.65, 36.25], [22.05, 36]] as readonly AB[], top: 0.55 };
export const INNER_BED: readonly AB[] = [[22.5, 27.55], [22.5, 17.6], [22.9, 17.35], [23.7, 17.7], [24.1, 18.4], [24.45, 27.55]];
export const NORTH_BED = { outline: [[21.2, 8.85], [21.2, 2.4], [23.6, 2.4], [24.3, 2.8], [24.7, 3.6], [24.7, 8.85]] as readonly AB[], top: 0.45 };
export const PLANTERS: readonly AB[] = [[28.75, 20.1], [28.75, 14.6], [28.75, 8.6], [28.7, 4.6]];
export const PLANTER = { half: 0.62, top: 0.72 } as const;

export const BRIDGE = { b: DOOR, half: 1.5, foot: -43.2, n: 18 } as const;
export const BRIDGE_LINE: readonly (readonly [a: number, y: number])[] = range(BRIDGE.n + 1).map((i) => [-DECK.e + ((BRIDGE.foot + DECK.e) * i) / BRIDGE.n, FLOOR + ((0.12 - FLOOR) * i) / BRIDGE.n]);

export const PAVILION = { w: -7.9, e: 7.7, n: 40.6, s: 44, r: 1.3, top: 6.5, link: 3.3 } as const;
export const pavilion = (grow: number): AB[] => { const { w, e, n, s, r } = PAVILION; return [[w - grow, n - grow], [e + grow, n - grow], ...arc([e - r, s - r], r + grow, 0, 90, 5), ...arc([w + r, s - r], r + grow, 90, 180, 5)]; };
export const HEDGE_BED: readonly AB[] = [[PAVILION.w + 0.05, 39.2], [-9.55, 39.2], [-9.55, 43], ...arc([-7.4, 43.15], 2.15, 180, 90, 5), [-2.42, 45.3], [-2.42, PAVILION.s - 0.05]];
export const EAST_BED: readonly AB[] = [[PAVILION.e - 0.05, 39.2], [8.95, 39.2], [8.95, 43], ...arc([6.95, 42.95], 1.97, 0, 90, 5), [4.5, 44.92], [4.5, PAVILION.s - 0.05]];
export const DISC = { c: [-0.15, 46] as AB, r: 4.35, y: 1.55, ring: 5.4, ringY: 0.85, run: 0.34, rise: 0.17, north: 45.3 } as const;
export const RINGS = range(4).map((i) => ({ r: DISC.ring + (i + 1) * DISC.run, y: DISC.ringY - (i + 1) * DISC.rise }));
export const SIDE = { a: 4.5, run: 0.37, n: 7, b0: 44.98, b1: 46.6 } as const;
export const SIDE_TREADS = range(SIDE.n).map((i) => ({ a: SIDE.a + (i + 1) * SIDE.run, top: +(DISC.y - ((i + 1) * DISC.y) / (SIDE.n + 1)).toFixed(3) }));
export const WHITE_BED: readonly AB[] = [[4.35, 46.85], [6.75, 46.75], [6.5, 53.4], [0.15, 53.4], [0.15, 52.3], ...arc(DISC.c, DISC.ring + 0.04, 80, 12, 6)];
export const WHITE_TOP = 0.85;

export const KERB: readonly AB[] = [[5.75, 55.4], [5.86, 57.9], [5.06, 59.9], [2.9, 62.65], [-0.35, 64.4], [-3.56, 65.25], [-9.9, 65.2], [-15.6, 65.2]];
export const LAMPS: readonly AB[] = [[8.15, 46.3], [5.95, 47.3], [5.2, 56.1], [2.3, 62.3], [-3.6, 64.7], [-10.2, 64.65], [-23.7, 65.6]];
export const RAIL_LINE: readonly AB[] = [[-21.95, 38.1], [-26.35, 38.1], [-26.45, 65.2], [-23.3, 65.2]];
export const GLASS_ROOF = { w: -31.05, e: -28.5, n: 38.9, s: 64.3, low: 0.35, high: 1.5 } as const;
export const SEAT_WALL: readonly AB[] = [[-33, 24], [-35.4, 24.4], [-37.6, 25.6], [-39, 27.5], [-39.9, 30], [-40.1, 33], [-40.1, 38.4]];
export const FOOT = { w: -24.35, e: -20.9, n: -38.4, s: -24.4, well: -30.3, top: 0.5 } as const;

export function strips(line: readonly AB[], w: number): AB[][] {
  const n = line.slice(1).map((q, i): AB => { const p = line[i]!, l = Math.hypot(q[0] - p[0], q[1] - p[1]); return [-(q[1] - p[1]) / l, (q[0] - p[0]) / l]; });
  const off = line.map((p, i): AB => { const a = n[Math.max(0, i - 1)]!, b = n[Math.min(n.length - 1, i)]!, k = 1 + a[0] * b[0] + a[1] * b[1]; return [((a[0] + b[0]) / k) * w, ((a[1] + b[1]) / k) * w]; });
  return line.slice(1).map((q, i) => { const p = line[i]!, u = off[i]!, v = off[i + 1]!; return [[p[0] + u[0], p[1] + u[1]], [q[0] + v[0], q[1] + v[1]], [q[0] - v[0], q[1] - v[1]], [p[0] - u[0], p[1] - u[1]]]; });
}

export function inset(o: readonly AB[], d: number): AB[] {
  const n = o.length, turn = Math.sign(o.reduce((sum, p, i) => { const q = o[(i + 1) % n]!; return sum + p[0] * q[1] - q[0] * p[1]; }, 0));
  const side = o.map((p, i): AB => { const q = o[(i + 1) % n]!, l = Math.hypot(q[0] - p[0], q[1] - p[1]); return [(-(q[1] - p[1]) / l) * turn, ((q[0] - p[0]) / l) * turn]; });
  return o.map((p, i): AB => { const u = side[(i + n - 1) % n]!, v = side[i]!, k = Math.max(0.4, 1 + u[0] * v[0] + u[1] * v[1]); return [p[0] + ((u[0] + v[0]) / k) * d, p[1] + ((u[1] + v[1]) / k) * d]; });
}
const IN = 0.1;

const shorter = (l: readonly AB[], d: number): AB[] => { const cut = (p: AB, q: AB): AB => { const n = Math.hypot(q[0] - p[0], q[1] - p[1]); return [p[0] + ((q[0] - p[0]) / n) * d, p[1] + ((q[1] - p[1]) / n) * d]; }; return [cut(l[0]!, l[1]!), ...l.slice(1, -1), cut(l.at(-1)!, l.at(-2)!)]; };

export interface Piece { outline: readonly AB[]; top: number }
const block = (a0: number, b0: number, a1: number, b1: number, top: number): Piece => ({ outline: rect(a0, b0, a1, b1), top });
const dm = (y: number): number => Math.max(0.1, Math.floor(y * 10 + 1e-6) / 10);
const { e: E, n: N, s: S } = CORE, [W0, W1] = WINGS;
const LAID: readonly Piece[] = [
  block(-TOWER.e, TOWER.n, TOWER.e, TOWER.s, TOWER.top),
  { outline: [[-ARM, TOWER.s], [ARM, TOWER.s], [ARM, W0], [E, W0], [E, W1], [ARM, W1], [ARM, S], [-ARM, S], [-ARM, W1], [-E, W1], [-E, W0], [-ARM, W0]], top: BOX_TOP - 0.1 },
  block(ARM, N, E, W0, ROOF - 0.1), block(ARM, W1, E, S, ROOF - 0.1), block(-E, N, -ARM, W0, ROOF - 0.1), block(-E, W1, -ARM, S, ROOF - 0.1),
  block(ARM, TOWER.s, 15.1, N, ROOF - 0.1), block(-15.1, TOWER.s, -ARM, N, ROOF - 0.1),
  block(-PAVILION.link, S, PAVILION.link, PAVILION.n + 0.3, PAVILION.top - 0.1), { outline: pavilion(0), top: PAVILION.top - 0.1 },
  block(E, STAIR.b0 + 0.06, DECK.e - 0.05, RAMP.top - 0.06, FLOOR - 0.1), block(-DECK.e + 0.05, BRIDGE.b - BRIDGE.half + 0.06, -E, BRIDGE.b + BRIDGE.half - 0.06, FLOOR - 0.1),
  block(-CURB.e + IN, CURB.n + IN, CURB.e - IN, CURB.s - IN, 0.4),
  ...TREADS.map(({ a, top }) => block(DECK.e - 0.05, STAIR.b0 + IN, a - IN, STAIR.b1 - IN, dm(top - 0.05))),
  block(RAMP.a0 - 0.05, STAIR.b1 - 0.06, RAMP.a1 - IN, RAMP.top, FLOOR - 0.1),
  ...UPPER.slice(1).map(([b, y], i) => block(RAMP.a0 - 0.05, UPPER[i]![0], RAMP.a1 - IN, b, dm(y - 0.01))),
  block(RAMP.a0 - 0.05, RAMP.turn, RAMP.a3 - IN, RAMP.end - IN, 0.8),
  ...LOWER.slice(1).map(([b, y], i) => block(RAMP.a2 + IN, b, RAMP.a3 - IN, LOWER[i]![0], dm(y - 0.01))),
  { outline: inset(BED.outline, IN), top: 0.5 }, { outline: inset(INNER_BED, 0.08), top: 0.1 },
  { outline: inset(NORTH_BED.outline, IN), top: 0.4 },
  ...PLANTERS.map(([a, b]) => block(a - 0.46, b - 0.46, a + 0.46, b + 0.46, 0.3)),
  ...BRIDGE_LINE.slice(1).map(([a, y], i) => block(a, BRIDGE.b - BRIDGE.half + IN, BRIDGE_LINE[i]![0], BRIDGE.b + BRIDGE.half - IN, dm(y - 0.01))),
  { outline: inset(HEDGE_BED, IN), top: 1.3 }, { outline: inset(EAST_BED, IN), top: 1.2 },
  { outline: [[-2.4, PAVILION.s + 0.03], [SIDE.a - 0.05, PAVILION.s + 0.03], [SIDE.a - 0.05, SIDE.b1 - IN], [2, SIDE.b1 - IN], [-2.4, 46.6]], top: 1.5 },
  { outline: [...arc(DISC.c, DISC.r - 0.13, -9, 189, 18), [-2.4, 45.3], [SIDE.a - 0.2, 45.3]], top: 1.5 },
  ...SIDE_TREADS.map(({ a, top }) => block(SIDE.a - 0.05, SIDE.b0 + 0.05, a - 0.05, SIDE.b1 - 0.05, dm(top - 0.03))),
  { outline: [[0.4, 46.4], ...arc(DISC.c, DISC.ring - 0.13, 8, 184, 18)], top: 0.8 },
  ...RINGS.map(({ r, y }, i): Piece => ({ outline: [[0.4 - 0.02 * i, 46.5], ...arc(DISC.c, r - 0.13, 86.5 - 0.3 * i, 184 - 0.4 * i, 14)], top: dm(y - 0.03) })),
  { outline: inset(WHITE_BED, IN), top: 0.8 },
  ...strips(shorter(KERB, 0.12), 0.16).map((outline): Piece => ({ outline, top: 0.3 })),
  block(GLASS_ROOF.w + 0.1, GLASS_ROOF.n + 0.1, GLASS_ROOF.e - 0.05, GLASS_ROOF.s - 0.1, 0.3), block(GLASS_ROOF.e - 0.05, 37.1, GLASS_ROOF.e + 0.33, 65.75, 0.4),
  ...[RAIL_LINE.slice(0, 2), RAIL_LINE.slice(2)].flatMap((l) => strips(shorter(l, 0.12), 0.12)).map((outline): Piece => ({ outline, top: 0.1 })),
  ...strips(shorter(SEAT_WALL, 0.12), 0.15).map((outline): Piece => ({ outline, top: 0.4 })),
  block(FOOT.w + IN, FOOT.n + IN, FOOT.e, FOOT.s - IN, 0.4),
];
export const PIECES: readonly Piece[] = (() => {
  const all = LAID.flatMap((p) => p.outline);
  return LAID.map(({ outline, top }) => ({ top, outline: outline.flatMap((p, i): AB[] => {
    const q = outline[(i + 1) % outline.length]!, l = Math.hypot(q[0] - p[0], q[1] - p[1]), u = [(q[0] - p[0]) / l, (q[1] - p[1]) / l] as const, on: { t: number; c: AB }[] = [];
    for (const c of all) { const t = (c[0] - p[0]) * u[0] + (c[1] - p[1]) * u[1], off = Math.abs((c[1] - p[1]) * u[0] - (c[0] - p[0]) * u[1]); if (off < 0.02 && t > 0.08 && t < l - 0.08 && !on.some((o) => Math.abs(o.t - t) < 0.08)) on.push({ t, c }); }
    return [p, ...on.sort((a, b) => a.t - b.t).map(({ c }) => c)];
  }) }));
})();
