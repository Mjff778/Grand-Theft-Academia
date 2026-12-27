import type { LocalXZ } from '../../appearance/profile.ts';
import { packGrid } from './pack-grid.ts';
import type { Face } from './stonework.ts';

export type AB = readonly [a: number, b: number];
const GRID = packGrid(15.9, [-72.06349, -237.29449]);
export const { at: ab, corner } = GRID;
export const rect = (a0: number, b0: number, a1: number, b1: number): AB[] => [[a0, b0], [a1, b0], [a1, b1], [a0, b1]];

export interface Wing { along: 'a' | 'b'; x0: number; x1: number; cross0: number; cross1: number; bay: readonly [number, number]; lo: { main: number; cross: number; bay: number }; hi: { main: number; cross: number; bay: number } }
export const WINGS = {
  north: { along: 'a', x0: -26.8, x1: 16.35, cross0: -18.7, cross1: 8.15, bay: [-7.7, -2], lo: { main: -40.3, cross: -40.8, bay: -40.9 }, hi: { main: -28.4, cross: -27.8, bay: -27.8 } },
  east: { along: 'b', x0: -21.7, x1: 21.1, cross0: -13.3, cross1: 12.8, bay: [-3.4, 2.4], lo: { main: 8.7, cross: 8.15, bay: 8.2 }, hi: { main: 20.45, cross: 20.95, bay: 20.95 } },
  south: { along: 'a', x0: -25.7, x1: 17.4, cross0: -17.6, cross1: 9.5, bay: [-6.9, -1.1], lo: { main: 28.2, cross: 27.6, bay: 27.6 }, hi: { main: 40.2, cross: 40.7, bay: 40.8 } },
} as const satisfies Record<string, Wing>;
export const WALL_TOP = 10.3, EAVE = 10.62, RIDGE = 13.7;

export interface Tower { b0: number; b1: number; bay: readonly [number, number]; link: readonly [number, number]; fins: readonly number[] }
export const TOWERS = {
  north: { b0: -27.8, b1: -21.7, bay: [-26.15, -22.65], link: [-22.65, -21.7], fins: [-26.13, -24.97, -23.82, -22.67] },
  south: { b0: 21.1, b1: 27.6, bay: [21.9, 25.45], link: [21.1, 21.9], fins: [21.93, 23.1, 24.26, 25.43] },
} as const satisfies Record<string, Tower>;
export const TOWER = { back: 8.6, wall: 17, front: 20.1, link: 18.9, soffit: 3.6, top: 12.1 } as const;

export const ARCADE = { front: 5.9, side: 25.1, cut: 3.3, turn: 21.3, top: 4.9, low: 3.93, lowE: [-3.25, 2.15], lowW: [-7.9, -1.8] } as const;
export const SCREEN = { a0: -26.2, a1: -8, thick: 0.45, posts: [-25.65, -22.1, -18.55, -15, -11.45], half: 0.62 } as const;

export const BOXES = {
  north: { a0: -33.3, a1: -26.8, b0: -39.0, b1: -28.8, deck: 8.2, top: 9.05, foot: 1.3 },
  south: { a0: -32.55, a1: -25.7, b0: 28.7, b1: 38.6, deck: 8.1, top: 8.85, foot: 1.13 },
} as const;

export interface Tread { outline: readonly AB[]; top: number }
export const flight = (edge: number, b0: number, b1: number, y0: number, n: number, run: number): (Tread & { mass: Tread })[] => Array.from({ length: n - 1 }, (_, i) => {
  const q = edge + (i + 1) * run, top = y0 - ((i + 1) * y0) / n;
  return { outline: rect(edge + i * run - 0.15, b0, q, b1), top, mass: { outline: rect(edge - 0.1, b0 + 0.12, q - 0.06, b1 - 0.12), top: top - 0.05 } };
});
export const LIBRARY = {
  top: 1.4, a0: 20.95, edge: 23.8, b0: -3.75, b1: 2.3, rises: 9, run: 0.32,
  piers: [{ a0: 22.8, a1: 24.2, b0: 0.6, b1: 2.15, top: 2.72 }, { a0: 23.0, a1: 24.2, b0: -3.6, b1: -2.42, top: 2.62 }],
  ramp: { a0: 21.0, a1: 23.0, b1: -21.0 },
} as const;
export const rampAt = (b: number): number => Math.max(0, LIBRARY.top * (1 - (LIBRARY.b0 - b) / (LIBRARY.b0 - LIBRARY.ramp.b1)));
export const LIBRARY_TREADS = flight(LIBRARY.edge, -2.75, 2.7, LIBRARY.top, LIBRARY.rises, LIBRARY.run);
export const PORCH = { top: 0.51, edge: 19.15, end: 20.45, b0: 22.15, b1: 25.15, cheeks: [[21.65, 22.15], [25.15, 25.75]], cap: 1.2, north: [-23.05, -22.55] } as const;
export const PORCH_TREADS = flight(PORCH.edge, PORCH.b0, PORCH.b1, PORCH.top, 3, 0.36);

export const POOL = { a0: -24.8, b0: -2.5, a1: -7.7, b1: 2.2, rim: 0.22 } as const, FOUNTAIN = { a: -0.36, b: -0.13, r: 2.33 } as const;
export const SIGN = { a0: -29.75, a1: -29.2, b0: -2.5, b1: 2.3 } as const;
export const SEATS: readonly (readonly [a: number, b: number, da: number, db: number])[] = [
  [2.4, -6.8, 0.95, 0.45], [2.4, 6.5, 0.95, 0.45], [1.6, 17.4, 0.95, 0.35], [-15.2, 16.6, 0.95, 0.35], [-16.1, -17.0, 0.95, 0.35], [-30.8, -6.2, 0.35, 0.95], [-30.6, 5.9, 0.35, 0.95],
];
export const TRELLISES: readonly AB[] = [[-10.9, -7], [-19.6, -7.1], [-19.4, 6.4], [-10.6, 6.3], [2.5, 11.6], [2.6, -12.2]];
export const TRELLIS = 0.62;
export const GATES = { a: -34.4, half: 0.45, north: [-18, -24.35, -27.55], south: [19.95, 24.3, 27.15], top: 1.5 } as const;
export const FENCE = {
  top: 1.7, half: 0.14,
  runs: [
    [[-34.4, -55.6], [-34.4, -28.05]], [[-34.4, -17.5], [-34.4, -1.7]], [[-34.4, 1.7], [-34.4, 19.45]], [[-34.4, 27.65], [-34.4, 46]],
    [[-34.25, 46], [26, 46]], [[26, 45.85], [26, 40.4]],
  ] as readonly (readonly [AB, AB])[],
} as const;
export const HEDGE = { a0: -33, a1: 9.5, b0: -43.9, b1: -42.9, top: 1.05 } as const;
const arc = (r: number, k: number): AB[] => Array.from({ length: 9 }, (_, i): AB => [FOUNTAIN.a + r * Math.cos((i * Math.PI) / 8), FOUNTAIN.b + k * r * Math.sin((i * Math.PI) / 8)]);
export const RIMS: readonly (readonly AB[])[] = [
  ...[-1, 1].map((k) => [...arc(FOUNTAIN.r + 0.25, k), ...arc(FOUNTAIN.r, k).reverse()]),
  rect(POOL.a0 - POOL.rim, POOL.b0 - POOL.rim, POOL.a1 + POOL.rim, POOL.b0), rect(POOL.a0 - POOL.rim, POOL.b1, POOL.a1 + POOL.rim, POOL.b1 + POOL.rim),
  rect(POOL.a0 - POOL.rim, POOL.b0, POOL.a0, POOL.b1), rect(POOL.a1, POOL.b0, POOL.a1 + POOL.rim, POOL.b1),
];

export interface Side { F: Face; s(at: number): number }
export function side(l: AB, r: AB): Side {
  const da = r[0] - l[0], db = r[1] - l[1], n = Math.hypot(da, db);
  const F = GRID.wall(l, r, [(l[0] + r[0]) / 2 + (db / n) * 2, (l[1] + r[1]) / 2 - (da / n) * 2]);
  return { F, s: (at) => (Math.abs(da) > Math.abs(db) ? (at - l[0]) * Math.sign(da) : (at - l[1]) * Math.sign(db)) };
}

export interface Piece { outline: readonly AB[]; top: number }
const wing = (w: Wing): Piece[] => {
  const box = (x0: number, x1: number, y0: number, y1: number): Piece => ({ outline: w.along === 'a' ? rect(x0, y0, x1, y1) : rect(y0, x0, y1, x1), top: WALL_TOP });
  return [box(w.x0, w.cross0, w.lo.cross, w.hi.cross), box(w.cross1, w.x1, w.lo.cross, w.hi.cross), box(w.bay[0], w.bay[1], w.lo.bay, w.hi.bay), box(w.x0, w.x1, w.lo.main, w.hi.main)];
};
const IN = 0.07;
const arcade = (k: 1 | -1): Piece[] => {
  const { front, side: s, cut, turn, top, low, lowW } = ARCADE, back = k * 28.6, y = (b0: number, b1: number): [number, number] => [Math.min(b0, b1), Math.max(b0, b1)];
  const edge = k < 0 ? ARCADE.lowE[0] : ARCADE.lowE[1], [p, q] = y(k * s, back);
  return [
    { outline: [[lowW[1], k * s], [cut, k * s], [front, k * turn], [front, edge], [8.9, edge], [8.9, back], [lowW[1], back]], top },
    { outline: rect(lowW[0], p, lowW[1], q), top: low },
    ...SCREEN.posts.map((a, i): Piece => { const [b0, b1] = y(k * s, k * (s - SCREEN.thick)); return { outline: rect(a - (i ? SCREEN.half : 0.75), b0, a + SCREEN.half, b1), top }; }),
  ];
};
export const PIECES: readonly Piece[] = [
  ...Object.values(TOWERS).map((t): Piece => ({ outline: rect(TOWER.back, t.b0, TOWER.wall, t.b1), top: TOWER.top })),
  ...Object.values(WINGS).flatMap((w) => wing(w)),
  ...Object.values(BOXES).map(({ a0, a1, b0, b1, deck }): Piece => ({ outline: rect(a0, b0, a1 + 0.5, b1), top: deck })),
  ...arcade(-1), ...arcade(1), { outline: rect(ARCADE.front, ARCADE.lowE[0], 8.9, ARCADE.lowE[1]), top: ARCADE.low },
  { outline: rect(LIBRARY.a0 - 0.3, LIBRARY.b0 + IN, LIBRARY.edge - IN, LIBRARY.b1 - IN), top: LIBRARY.top - 0.05 },
  ...LIBRARY.piers.map(({ a0, a1, b0, b1, top }): Piece => ({ outline: rect(a0 + 0.05, b0 + 0.05, a1 - 0.05, b1 - 0.05), top: top - 0.1 })),
  ...LIBRARY_TREADS.map((t) => t.mass),
  ...Array.from({ length: 9 }, (_, i): Piece => { const l = (LIBRARY.b0 - LIBRARY.ramp.b1) / 9, b = LIBRARY.b0 - i * l; return { outline: rect(LIBRARY.ramp.a0, b - l, LIBRARY.ramp.a1 - 0.05, i ? b : b + 0.2), top: Math.max(0.06, rampAt(b - l) - 0.02) }; }),
  { outline: rect(TOWER.wall - 0.2, PORCH.b0, PORCH.edge - IN, PORCH.b1), top: PORCH.top - 0.05 }, ...PORCH_TREADS.map((t) => t.mass),
  ...PORCH.cheeks.map(([b0, b1]): Piece => ({ outline: rect(TOWER.wall - 0.2, b0 + 0.03, PORCH.end - 0.04, b1 - 0.03), top: PORCH.cap - 0.15 })),
  { outline: rect(TOWER.wall - 0.2, -26.6, 20.4, PORCH.north[0]), top: 0.06 }, { outline: rect(19.0, PORCH.north[0] + 0.03, PORCH.end - 0.04, PORCH.north[1] - 0.03), top: PORCH.cap - 0.15 },
  ...RIMS.map((outline): Piece => ({ outline, top: 0.08 })), { outline: rect(FOUNTAIN.a - 0.4, FOUNTAIN.b - 0.4, FOUNTAIN.a + 0.4, FOUNTAIN.b + 0.4), top: 0.1 },
  { outline: rect(SIGN.a0 + 0.1, SIGN.b0 + 0.1, SIGN.a1 - 0.1, SIGN.b1 - 0.1), top: 0.8 },
  ...[...GATES.north, ...GATES.south].map((b): Piece => ({ outline: rect(GATES.a - 0.4, b - 0.4, GATES.a + 0.4, b + 0.4), top: GATES.top - 0.1 })),
  ...FENCE.runs.map(([p, q]): Piece => { const h = FENCE.half, x = p[0] === q[0]; return { outline: rect(Math.min(p[0], q[0]) - (x ? h : 0), Math.min(p[1], q[1]) - (x ? 0 : h), Math.max(p[0], q[0]) + (x ? h : 0), Math.max(p[1], q[1]) + (x ? 0 : h)), top: 0.06 }; }),
  { outline: rect(HEDGE.a0 + 0.1, HEDGE.b0 + 0.1, HEDGE.a1 - 0.1, HEDGE.b1 - 0.1), top: 0.06 },
  ...SEATS.map(([a, b, da, db]): Piece => ({ outline: rect(a - da + 0.05, b - db + 0.05, a + da - 0.05, b + db - 0.05), top: 0.4 })),
  ...TRELLISES.map(([a, b]): Piece => ({ outline: rect(a - TRELLIS, b - TRELLIS, a + TRELLIS, b + TRELLIS), top: 0.1 })),
];
export const local = (p: AB): LocalXZ => corner(p[0], p[1]);
