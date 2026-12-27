import type { BuildingProfile, LocalXZ, RoofPart } from '../appearance/profile.ts';
import { ab, COURT, ENTRANCE, G, galbraith, NORTH_BAYS, PIER, PLAZA, rect, ROOF, SOUTH_BAYS, STAIRS, WEST_BAYS } from './kit/fleming-galbraith-plan.ts';
import { lettering, textWidth } from './kit/lettering.ts';
import { nearOnly } from './kit/near-only.ts';
import { loft, type Face } from './kit/stonework.ts';


const BRICK = '#867560', MORTAR = '#a29580', DARK_BRICK = '#51473e';
const LIME = '#c6bba6', LIME_DARK = '#b3a893';
const NAVY = '#242c41', BLUE = '#2f4488', GLASS = '#3a4750', ALU = '#b3b8b8';
const GRANITE = '#26272a', PAVING = '#77797b', CONCRETE = '#a9a79f', CREAM = '#d6cfbd', BRONZE = '#6a5b47', BLACK = '#1d1f22';
const RED = '#a3261f', WHITE = '#dfe0dc', PLANT = '#b2b5b2', SOLAR = '#1f2b45', STEEL = '#6d7276';

const range = (n: number): number[] => Array.from({ length: n }, (_, i) => i);
const bar = (F: Face, s0: number, s1: number, y0: number, y1: number, out: number, colour: string, t0 = -0.1) => F.solid([[s0, y0], [s1, y0], [s1, y1], [s0, y1]], t0, out, colour);
const slab = (u0: number, v0: number, u1: number, v1: number, y0: number, y1: number, colour: string): RoofPart => ({ type: 'block', outline: rect(u0, v0, u1, v1).map((p) => ab(...p)), y: y0, height: y1 - y0, colour });
type Pane = readonly [s0: number, s1: number, y0: number, y1: number];
const sheet = (F: Face, s0: number, s1: number, y0: number, y1: number, panes: readonly Pane[], frame: string, o: { out?: number; glass?: string } = {}): RoofPart => {
  const { out = 0.05, glass = GLASS } = o;
  return { ...bar(F, s0, s1, y0, y1, out, frame, -0.05), glass, bands: panes.map(([a, b, c, d]) => ({ from: F.at3((a + b) / 2, out, c), to: F.at3((a + b) / 2, out, d), width: b - a })) };
};
const chance = (n: number): number => { const v = Math.sin(n * 91.7 + 13.1) * 43758.5453; return v - Math.floor(v); };

const W = galbraith.alongB(G.u0, G.n, G.s, 0), N = galbraith.alongA(G.north, G.uNorth, G.u1, 0), S = galbraith.alongA(G.s, G.u0, G.uSouth, 0);
const NW = galbraith.alongA(G.n, G.u0, G.uNorth, 0), GARAGE = galbraith.alongB(G.uNorth, G.north, G.n, 0), NE = galbraith.alongB(G.u1, G.north, STAIRS.ne.v, 0), SE = galbraith.alongB(G.uSouth, STAIRS.se.v, G.s, 0);
const STAIR_NE = galbraith.alongA(STAIRS.ne.v, STAIRS.ne.u0, STAIRS.ne.u1, 0), STAIR_SE = galbraith.alongA(STAIRS.se.v, STAIRS.se.u0, STAIRS.se.u1, 0);

const BASE = [2.08, 2.48] as const, BANDS = [7.15, 11.9, 16.1] as const, H = 0.12;
const STOREYS = [[BASE[1], BANDS[0] - H], [BANDS[0] + H, BANDS[1] - H], [BANDS[1] + H, BANDS[2] - H], [BANDS[2] + H, ROOF]] as const;
const LIGHT = 0.95;
const strip = (F: Face, s0: number, floors: readonly number[]): RoofPart[] => {
  const s1 = s0 + LIGHT, y0 = STOREYS[floors[0]!]![0], y1 = STOREYS[floors[floors.length - 1]!]![1];
  return [
    sheet(F, s0, s1, y0, y1, floors.map((f): Pane => [s0 + 0.05, s1 - 0.05, STOREYS[f]![0] + 0.8, STOREYS[f]![1] - 0.9]), NAVY),
    ...nearOnly([
      ...floors.flatMap((f) => { const [a, b] = STOREYS[f]!; return [bar(F, s0, s1, a + 0.74, a + 0.81, 0.16, ALU, 0), bar(F, s0, s1, a + 1.16, a + 1.21, 0.13, ALU, 0), bar(F, s0, s1, b - 0.92, b - 0.86, 0.13, ALU, 0), bar(F, s0, s1, a, a + 0.05, 0.13, ALU, 0)]; }),
      ...[s0, s1 - 0.05].map((s) => bar(F, s, s + 0.05, y0, y1, 0.12, ALU, 0)),
    ]),
  ];
};
const cellar = (F: Face, s0: number, s1: number, n = 4): RoofPart[] => {
  const w = (s1 - s0) / n;
  return [sheet(F, s0, s1, 0.34, BASE[0], range(n).map((i): Pane => [s0 + i * w + 0.05, s0 + (i + 1) * w - 0.05, 0.44, BASE[0] - 0.06]), ALU), bar(F, s0, s1, 0, 0.34, 0.13, CONCRETE)];
};
const cooler = (F: Face, s: number, f: number): RoofPart[] => { const y = STOREYS[f]![0] + 1.24; return nearOnly([bar(F, s - 0.33, s + 0.33, y, y + 0.44, 0.62, '#cfccc2', 0.05), bar(F, s - 0.28, s + 0.28, y + 0.05, y + 0.39, 0.64, '#8a8a84', 0.6)]); };
const pier = (F: Face, s: number, y0 = 0, y1 = ROOF): RoofPart => bar(F, s - PIER / 2, s + PIER / 2, y0, y1, 0.28, LIME);
const fascia = (F: Face, s0: number, s1: number, lo: boolean, hi: boolean): RoofPart[] => ([[ROOF - 0.02, ROOF + 0.42, 0.3, LIME], [ROOF + 0.42, ROOF + 0.55, 0.36, '#9d988c']] as const).map(([a, b, out, c]) => bar(F, s0 - (lo ? out : 0), s1 + (hi ? out : 0), a, b, out, c, -0.45));
interface Bays { n: number; at(i: number): number }
const front = (F: Face, B: Bays, floors: (bay: number) => readonly number[], o: { cellar?: (bay: number) => boolean; bands?: readonly number[]; seed?: number } = {}): RoofPart[] => {
  const lo = B.at(0) - PIER / 2, hi = B.at(B.n) + PIER / 2, { seed = 0 } = o;
  return [
    ...range(B.n + 1).map((i) => pier(F, B.at(i))), ...(o.bands ?? BANDS).map((y) => bar(F, lo, hi, y - H, y + H, 0.11, LIME)),
    ...range(B.n).flatMap((i) => {
      const a = B.at(i) + PIER / 2, b = B.at(i + 1) - PIER / 2, f = floors(i);
      return [
        ...(o.cellar?.(i) === false ? [] : [...cellar(F, a, b), bar(F, a, b, BASE[0], BASE[1], 0.14, LIME)]), ...strip(F, a, f), ...strip(F, b - LIGHT, f),
        ...f.flatMap((k) => [a + LIGHT / 2, b - LIGHT / 2].flatMap((s, j) => (chance(seed + i * 7 + k * 3 + j) > 0.87 ? cooler(F, s, k) : []))),
      ];
    }),
  ];
};
const stair = (F: Face, s0: number, s1: number, y0: number, cols: number): RoofPart[] => {
  const w = (s1 - s0) / cols, floors = [y0, 7.3, 11.6, 15.9].filter((y, i) => i === 0 || y > y0 + 1), rows = floors.flatMap((y, i): [number, number][] => { const top = floors[i + 1] ?? ROOF - 0.1, a = y + 0.55, m = (top - a) / 2; return [[a, a + m], [a + m, top]]; });
  return [
    sheet(F, s0, s1, y0, ROOF, rows.flatMap(([a, b]) => range(cols).map((i): Pane => [s0 + i * w + 0.05, s0 + (i + 1) * w - 0.05, a + 0.04, b - 0.04])), ALU, { out: 0.03 }), ...floors.map((y) => bar(F, s0 + 0.03, s1 - 0.03, y + 0.05, y + 0.5, 0.09, BLUE, 0)),
    ...nearOnly([...range(cols + 1).map((i) => bar(F, s0 + i * w - 0.03, s0 + i * w + 0.03, y0, ROOF, 0.17, ALU, 0)), ...rows.map(([a]) => bar(F, s0, s1, a - 0.03, a + 0.03, 0.15, ALU, 0)), ...rows.filter((_, i) => i % 2).map(([a], i) => bar(F, s0 + (i % cols) * w, s0 + ((i % cols) + 1) * w, a + 0.8, a + 0.85, 0.13, ALU, 0))]),
  ];
};
const doors = (F: Face, s0: number, s1: number, y0: number, n: number): RoofPart[] => {
  const w = (s1 - s0) / n;
  return [
    sheet(F, s0, s1, y0, y0 + 2.15, range(n).flatMap((i): Pane[] => [[s0 + i * w + 0.17, s0 + (i + 1) * w - 0.17, y0 + 0.22, y0 + 0.82], [s0 + i * w + 0.17, s0 + (i + 1) * w - 0.17, y0 + 1.02, y0 + 1.98]]), CREAM),
    ...nearOnly([...range(n + 1).map((i) => bar(F, s0 + i * w - 0.04, s0 + i * w + 0.04, y0, y0 + 2.2, 0.12, i % n ? '#b7b09e' : BLACK, 0)), ...range(n).map((i) => bar(F, s0 + i * w + (i % 2 ? 0.1 : w - 0.14), s0 + i * w + (i % 2 ? 0.14 : w - 0.1), y0 + 0.9, y0 + 1.25, 0.16, STEEL, 0.04))]),
  ];
};
const canopy = (F: Face, s0: number, s1: number, y: number, deep: number, post: number): RoofPart[] => [
  bar(F, s0, s1, y, y + 0.3, deep, BLACK, 0), bar(F, s0 - 0.04, s1 + 0.04, y + 0.3, y + 0.35, deep + 0.05, '#a9aaa6', 0), ...nearOnly([bar(F, s0 + 0.12, s1 - 0.12, y - 0.03, y, deep - 0.12, '#c9bfa8', 0.05), bar(F, (s0 + s1) / 2 - 0.25, (s0 + s1) / 2 + 0.25, y - 0.12, y - 0.03, deep / 2 + 0.2, WHITE, deep / 2 - 0.2)]), bar(F, post - 0.11, post + 0.11, 0, y + 0.5, deep + 0.02, BLACK, deep - 0.2),
];

const P = WEST_BAYS, OPEN = (i: number): boolean => i >= 4 && i < 8;
const west = (): RoofPart[] => {
  const { u, v0, v1, floor, clear } = ENTRANCE, D = galbraith.alongB(u, v0, v1, -20), mid = P.at(6), side = galbraith.alongA(v0, G.u0, u, -20), other = galbraith.alongA(v1, G.u0, u, 20), head = 3.42, band = 3.95, w = 0.83;
  const edges = [v0, ...range(3).flatMap((i) => { const c = P.at(5 + i); return [c - 1.53, c, c + 1.53]; }), v1].filter((v, i, l) => i === 0 || v - l[i - 1]! > 0.4), lo = mid - 4 * w, hi = mid + 4 * w;
  const title = 'GALBRAITH  BUILDING', size = 0.25;
  return [
    ...front(W, P, (i) => (OPEN(i) ? [1, 2, 3] : [0, 1, 2, 3]), { cellar: (i) => !OPEN(i), seed: 3 }), ...fascia(W, G.n, G.s, true, true),
    bar(W, v0, v1, clear, BANDS[0] - H, 0.06, GRANITE), ...nearOnly(range(4).flatMap((b) => range(3).map((i) => { const s = P.at(4 + b) + PIER / 2 + (i + 1) * 0.98; return bar(W, s - 0.012, s + 0.012, clear, BANDS[0] - H, 0.075, '#4a4b4e', 0.05); }))),
    slab(G.u0 + 0.05, v0, u, v1, clear - 0.08, clear, '#b1a994'), ...[5, 6, 7].map((i) => slab(G.u0 + 0.02, P.at(i) - PIER / 2, G.u0 + 0.62, P.at(i) + PIER / 2, 0, clear, LIME)), ...nearOnly([4.5, 5.5, 6.5, 7.5].flatMap((i) => [slab(-35.6, P.at(i) - 1.1, u - 0.2, P.at(i) - 0.92, clear - 0.11, clear - 0.08, '#ece4cf'), slab(-33.6, P.at(i) + 0.3, -33.2, P.at(i) + 0.7, clear - 0.2, clear - 0.08, BLACK)])),
    ...[5, 6].map((i) => slab(G.u0 + 0.1, P.at(i) + PIER / 2, G.u0 + 0.42, P.at(i + 1) - PIER / 2, 0, floor + 0.42, GRANITE)),
    sheet(D, v0, v1, floor, clear, [
      ...range(edges.length - 1).flatMap((i): Pane[] => { const a = edges[i]!, b = edges[i + 1]!; return [[a + 0.04, b - 0.04, band + 0.04, clear - 0.12], ...(b <= lo + 0.3 || a >= hi - 0.3 ? [[a + 0.04, b - 0.04, floor + 0.28, band - 0.04] as Pane] : [])]; }), ...range(8).map((i): Pane => [lo + i * w + 0.07, lo + (i + 1) * w - 0.07, floor + 0.12, head - 0.1]),
    ], BRONZE, { glass: '#424a4c' }),
    bar(D, lo - 0.1, hi + 0.1, head, band, 0.2, GRANITE, 0), ...nearOnly(lettering(D, mid - textWidth(title, size) / 2, head + 0.14, size, title, '#e2dccb', { bold: 0.2, t: 0.2, deep: 0.05 })),
    ...nearOnly([...edges.map((v) => bar(D, v - 0.035, v + 0.035, floor, clear, 0.16, BRONZE, 0)), ...range(9).map((i) => bar(D, lo + i * w - 0.03, lo + i * w + 0.03, floor, head, 0.12, ALU, 0)), ...range(8).map((i) => bar(D, lo + i * w + 0.1, lo + (i + 1) * w - 0.1, floor + 0.95, floor + 1.15, 0.15, BLACK, 0.05))]),
    bar(side, -35.4, -31.6, 3.55, 4.5, 0.08, '#6b392c'), ...nearOnly(range(34).map((i) => { const s = -35.3 + (i % 17) * 0.215, y = 3.6 + 0.42 * Math.floor(i / 17); return bar(side, s, s + 0.1 + 0.09 * chance(i), y + 0.12 * chance(i + 40), y + 0.24 + 0.14 * chance(i + 80), 0.1 + 0.07 * chance(i + 9), i % 3 ? '#7c4433' : '#5b2f25', 0.05); })), ...nearOnly([bar(other, -33, -32.6, 2.5, 3.1, 0.04, BRONZE, 0)]),
    ...nearOnly([5, 7].flatMap((i) => { const s = P.at(i) - 0.2, y = 4.05, c = '#6f6a60', d = (a: number, b: number, e: number, f: number) => bar(W, s + a, s + b, y + e, y + f, 0.05, c, -0.03); return [...[0, 0.22].flatMap((k) => [0, 0.13, 0.26].map((h) => d(k, k + 0.15, h, h + 0.045))), d(0.11, 0.15, 0, 0.3), d(0.22, 0.26, 0.13, 0.3), d(0.33, 0.37, 0, 0.17)]; })),
  ];
};

const northWest = (): RoofPart[] => {
  const { u0, u1 } = STAIRS.nw, edge = G.u0 + PIER;
  return [
    pier(NW, G.u0 + PIER / 2), ...strip(NW, edge, [0, 1, 2, 3]), ...BANDS.map((y) => bar(NW, G.u0, edge + LIGHT, y - H, y + H, 0.11, LIME)), bar(NW, G.u0, edge + LIGHT, BASE[0], BASE[1], 0.14, LIME), bar(NW, u0 - 0.5, u0, 0, ROOF, 0.12, LIME), ...fascia(NW, G.u0, u1, true, false),
    sheet(NW, -29.1, -28.35, 12.9, 14.6, [[-29.04, -28.41, 13.3, 14.54]], ALU), sheet(NW, -26.35, -25.45, 2.9, 5.3, [[-26.28, -25.52, 3.7, 5.24]], NAVY), ...nearOnly([bar(NW, -27.8, -26.9, 3.7, 5, 0.45, '#d8d8d2', 0.1), bar(NW, -27.9, -26.8, 3.55, 3.68, 0.5, BLACK, 0)]),
    ...stair(NW, u0, u1, 2.35, 4), ...doors(NW, u0 + 0.15, u1 - 0.35, 0.05, 3), bar(NW, u0, u1, 2.2, 2.4, 0.06, BLUE),
    pier(GARAGE, G.north + PIER / 2), ...fascia(GARAGE, G.north, G.n, true, false), bar(GARAGE, -31.2, -27.5, 0.05, 3.2, 0.06, WHITE), ...nearOnly([...range(6).map((i) => bar(GARAGE, -31.2, -27.5, 0.5 + i * 0.48, 0.53 + i * 0.48, 0.09, '#aeb0ab', 0)), bar(GARAGE, -29.6, -29.1, 3.9, 4.15, 0.35, BLACK, 0)]),
  ];
};

const north = (): RoofPart[] => {
  const B = NORTH_BAYS, y0 = BASE[1], y1 = BANDS[1] - H, small: readonly [bay: number, side: 0 | 1, y: number][] = [[5, 0, 8.9], [5, 1, 9], [6, 0, 8.9], [5, 1, 4.4], [6, 0, 4.4]];
  const { u0, u1 } = STAIRS.ne;
  return [
    ...front(N, B, () => [2, 3], { bands: [BANDS[1], BANDS[2]], seed: 40 }), ...fascia(N, G.uNorth, G.u1, true, true),
    ...range(B.n).flatMap((i) => [B.at(i) + PIER / 2, B.at(i + 1) - PIER / 2 - LIGHT].flatMap((s) => [bar(N, s, s + LIGHT, y0, y1, 0.03, DARK_BRICK), ...nearOnly(range(40).map((k) => bar(N, s, s + LIGHT, y0 + 0.2 + k * 0.23, y0 + 0.215 + k * 0.23, 0.036, '#6d6256', 0)))])),
    ...small.map(([bay, side, y]) => { const s = side ? B.at(bay + 1) - PIER / 2 - LIGHT : B.at(bay) + PIER / 2; return sheet(N, s, s + LIGHT, y, y + 1.5, [[s + 0.06, s + LIGHT - 0.06, y + 0.36, y + 1.44]], ALU, { out: 0.07 }); }),
    ...nearOnly([1, 4, 8, 10].map((i) => bar(N, B.at(i) + 2.1, B.at(i) + 2.6, 5.4, 5.65, 0.3, BLACK, 0))),
    ...stair(STAIR_NE, u0 + 0.05, u1, 2.75, 4), ...doors(STAIR_NE, u0 + 0.2, u1 - 0.5, 0.05, 4), bar(STAIR_NE, u0, u1, 2.2, 2.75, 0.05, BLACK), ...canopy(STAIR_NE, u0 + 0.1, u1 - 0.1, 2.75, 2.3, u0 + 0.4), ...fascia(STAIR_NE, u0, u1, false, false), pier(NE, G.north + PIER / 2),
    bar(N, G.u1 - 0.03, G.u1 + 0.03, 0.9, 0.96, 1.5, BLACK, -2), ...nearOnly(range(4).map((i) => bar(N, G.u1 - 0.025, G.u1 + 0.025, 0, 0.92, -1.9 + i * 1.12, BLACK, -1.95 + i * 1.12))),
  ];
};

const south = (): RoofPart[] => {
  const { u0, u1 } = STAIRS.se, floor = 0.68;
  return [
    ...front(S, SOUTH_BAYS, () => [0, 1, 2, 3], { seed: 80 }), ...fascia(S, G.u0, G.uSouth, true, true), pier(SE, G.s - PIER / 2),
    ...stair(STAIR_SE, u0, u1 - 0.1, 3.5, 4), ...doors(STAIR_SE, u0 + 0.3, u1 - 0.3, floor, 4), bar(STAIR_SE, u0, u1, floor + 2.15, 3.5, 0.05, BLACK), sheet(STAIR_SE, u0 + 0.3, u1 - 0.3, floor + 2.22, 3.3, [[u0 + 0.4, 19.75, floor + 2.3, 3.22], [19.85, u1 - 0.4, floor + 2.3, 3.22]], BLACK, { out: 0.09 }), ...canopy(STAIR_SE, u0 + 0.1, u1 - 0.1, 3.4, 2.75, u0 + 0.6), ...fascia(STAIR_SE, u0, u1, false, false),
    slab(u0, STAIRS.se.v, u1, 33.2, 0, floor, CONCRETE), ...range(3).map((i) => slab(u0, 33.2 + i * 0.33, u1, 33.53 + i * 0.33, 0, (floor * (3 - i)) / 4, i % 2 ? CONCRETE : '#9d9b93')),
    ...[u0 + 0.12, u1 - 0.12].flatMap((u) => [slab(u - 0.03, 31.6, u + 0.03, 33.25, floor + 0.9, floor + 0.96, BLACK), ...nearOnly([31.7, 32.4, 33.2].map((v) => slab(u - 0.025, v - 0.025, u + 0.025, v + 0.025, floor, floor + 0.92, BLACK)))]),
  ];
};

const court = (): RoofPart[] => {
  const { u0, u1, v0, v1 } = COURT, cn = galbraith.alongA(v0, u0, u1, -12), cs = galbraith.alongA(v1, u0, u1, 15), cw = galbraith.alongB(u0, v0, v1, -15), ce = galbraith.alongB(u1, v0, v1, 16);
  const walls: [Face, number, number, number][] = [[cn, u0, u1, 5], [cs, u0, u1, 5], [cw, v0, v1, 4], [ce, v0, v1, 4]];
  return [
    ...walls.flatMap(([F, lo, hi, n], k) => {
      const w = (hi - lo) / n;
      return [
        ...range(n - 1).map((i) => bar(F, lo + (i + 1) * w - 0.2, lo + (i + 1) * w + 0.2, 0, ROOF, 0.2, LIME_DARK)), ...BANDS.map((y) => bar(F, lo, hi, y - H, y + H, 0.09, LIME_DARK)), ...fascia(F, lo, hi, false, false),
        ...range(n).flatMap((i) => [lo + i * w + 0.25, lo + (i + 1) * w - 0.25 - LIGHT].flatMap((s) => strip(F, s, k === 2 && i > 0 && i < 3 ? [1, 2, 3] : [0, 1, 2, 3]))),
      ];
    }),
    ...(() => { const F = galbraith.alongB(-6.8, -3.4, 5.7, -9); return [sheet(F, -3.1, 5.4, 0.3, 2.9, range(6).map((i): Pane => [-3.02 + i * 1.415, -1.72 + i * 1.415, 0.4, 2.8]), ALU), bar(F, -3.5, 5.8, 3.2, 3.75, 0.15, LIME_DARK, -4)]; })(),
  ];
};

const forecourt = (): RoofPart[] => {
  const { landing, v0, v1, mid0, mid1, tread, beds } = PLAZA, top = ENTRANCE.floor;
  const skirt = (u0: number, b0: number, u1: number, b1: number, y: number, colour: string): RoofPart[] => [galbraith.alongA(b0, u0, u1, (b0 + b1) / 2), galbraith.alongA(b1, u0, u1, (b0 + b1) / 2)].map((F) => bar(F, u0 - 0.03, u1 + 0.03, 0, y, 0.03, colour)).concat([galbraith.alongB(u0, b0, b1, (u0 + u1) / 2), galbraith.alongB(u1, b0, b1, (u0 + u1) / 2)].map((F) => bar(F, b0 - 0.03, b1 + 0.03, 0, y, 0.03, colour)));
  const LEAF = ['#5d3a30', '#6b4035', '#55472f', '#634a35', '#4d4a2e'];
  const bed = (b0: number, b1: number, skip: (u: number, v: number) => boolean): RoofPart[] => {
    const rows = Math.round((b1 - b0 - 0.6) / 1.6), dv = (b1 - b0 - 0.6) / rows, du = (beds.u1 - beds.u0 - 0.6) / 4;
    const mass: RoofPart[] = [], twigs: RoofPart[] = [];
    for (const i of range(rows * 4)) {
      const u = beds.u0 + 0.3 + ((i % 4) + 0.5) * du, v = b0 + 0.3 + (Math.floor(i / 4) + 0.5) * dv;
      if (skip(u, v)) continue;
      const h = 0.95 + 0.18 * chance(i + 11), a = du / 2 + 0.06, b = dv / 2 + 0.06;
      mass.push(loft([[u - a, v - b], [u + a, v - b], [u + a, v + b], [u - a, v + b]].map(([x, z]) => ab(x!, z!)), 0.45, [[u - a + 0.2, v - b + 0.2], [u + a - 0.2, v - b + 0.2], [u + a - 0.2, v + b - 0.2], [u - a + 0.2, v + b - 0.2]].map(([x, z]) => ab(x!, z!)), h, LEAF[i % 3]!));
      for (const k of range(9)) {
        const x = u + ((k % 3) - 1) * du * 0.33 + 0.24 * (chance(i * 9 + k) - 0.5), z = v + (Math.floor(k / 3) - 1) * dv * 0.33 + 0.24 * (chance(i * 9 + k + 500) - 0.5), r = 0.3 + 0.16 * chance(i * 9 + k + 900), top = h + 0.04 + 0.24 * chance(i * 9 + k + 300), q = chance(i + k) * 6;
        const ring = (d: number, n: number, t: number): LocalXZ[] => range(n).map((j) => ab(x + d * Math.cos(t + (j * 2 * Math.PI) / n), z + d * Math.sin(t + (j * 2 * Math.PI) / n)));
        twigs.push(loft(ring(r, 5, q), h - 0.3, ring(r * 0.62, 5, q + 0.4), top, LEAF[(i * 2 + k) % 5]!));
      }
    }
    return [...skirt(beds.u0, b0, beds.u1, b1, 0.44, CONCRETE), slab(beds.u0 + 0.22, b0 + 0.22, beds.u1 - 0.22, b1 - 0.22, 0.4, 0.5, '#4d4234'), ...mass, ...nearOnly(twigs)];
  };
  return [
    slab(G.u0 - 0.02, ENTRANCE.v0, ENTRANCE.u, ENTRANCE.v1, 0, top, PAVING), slab(landing + 0.08, v0 + 0.08, G.u0, v1 - 0.08, 0, top, PAVING),
    ...skirt(landing, v0, G.u0, v1, top - 0.07, GRANITE), ...skirt(-43.2, mid0, landing, mid1, 0.73, GRANITE), ...skirt(-47.2, mid0 - 1.4, -43.2, mid1 - 0.8, 0.33, GRANITE),
    slab(-43.12, mid0 + 0.08, landing + 0.05, mid1 - 0.08, 0, 0.8, PAVING), slab(-47.12, mid0 - 1.32, -43.1, mid1 - 0.88, 0, 0.4, PAVING),
    ...range(5).flatMap((i) => [slab(landing - tread * (i + 1) - 0.06, mid1 - 0.06, landing - tread * i, v1 + 0.06, 0, top - 0.2 * (i + 1), GRANITE), ...nearOnly([slab(landing - tread * (i + 1) + 0.09, mid1, landing - tread * i, v1, top - 0.2 * (i + 1), top - 0.2 * (i + 1) + 0.012, PAVING)])]),
    { type: 'crystal', colour: PAVING, corners: [[landing, v0, 0], [landing, mid0, 0], [landing, v0, top], [landing, mid0, top], [-47.8, v0, 0], [-47.8, mid0 - 1.4, 0], [-43.2, mid0 - 1.4, 0]].map(([u, v, y]) => { const [x, z] = ab(u!, v!); return [x, y!, z] as const; }) },
    slab(landing, v0 - 0.02, G.u0 - 0.3, v0 + 0.03, top + 0.85, top + 0.9, STEEL), ...nearOnly(range(3).map((i) => slab(landing + 0.05 + i * 1.15, v0 - 0.02, landing + 0.1 + i * 1.15, v0 + 0.03, top, top + 0.86, STEEL))),
    ...bed(beds.n0, beds.n1, () => false), ...bed(beds.s0, beds.s1, (u, v) => u < -40.4 && v > 21.6 && v < 26.6),
    slab(-45.2, 22.2, -41, 26, 0.4, 0.62, '#cfccc3'), slab(-44.1, 22.9, -43.75, 24.3, 0.62, 3.3, RED), slab(-42.5, 23.9, -42.15, 25.3, 0.62, 2.7, RED), slab(-43.75, 23.9, -42.5, 24.25, 1.5, 2, RED),
    loft([[-38.3, -28.7], [-37.4, -28.9], [-36.9, -28.2], [-37.5, -27.6], [-38.3, -27.8]].map(([u, v]) => ab(u!, v!)), 0, [[-38, -28.5], [-37.5, -28.5], [-37.3, -28.1], [-37.9, -28]].map(([u, v]) => ab(u!, v!)), 0.8, '#8b736a'),
  ];
};

const roofs = (): RoofPart[] => {
  const unit = (u: number, v: number, w: number, d: number, h: number, colour = PLANT, y = ROOF): RoofPart => slab(u - w / 2, v - d / 2, u + w / 2, v + d / 2, y, y + h, colour);
  const pw = galbraith.alongB(-22.6, -20.8, 26.2, -18), pe = galbraith.alongB(-13, -20.8, 26.2, -18), ew = galbraith.alongB(17.2, -18, 6.6, 20), ee = galbraith.alongB(25.8, -18, 6.6, 20);
  const clerestory = (F: Face, a: number, b: number, n: number, y0: number, y1: number): RoofPart => sheet(F, a, b, y0, y1, range(n).map((i): Pane => { const w = (b - a) / n; return [a + i * w + 0.06, a + (i + 1) * w - 0.06, y0 + 0.08, y1 - 0.08]; }), WHITE);
  const panel = (u0: number, u1: number, v0: number, v1: number, y: number, rise: number): RoofPart => ({ type: 'crystal', colour: SOLAR, corners: [u0, u1].flatMap((u) => [[v0, y + rise], [v0, y + rise + 0.06], [v1, y], [v1, y + 0.06]].map(([v, h]) => { const [x, z] = ab(u, v!); return [x, h!, z] as const; })) });
  return [
    clerestory(pw, -20.4, 25.8, 20, 22.6, 24.6), clerestory(pe, -20.4, 25.8, 20, 22.6, 24.6), loft([[-23, -21.1], [-12.6, -21.1], [-12.6, 26.5], [-23, 26.5]].map(([u, v]) => ab(u!, v!)), 25.2, [[-20.7, -20.8], [-14.7, -20.8], [-14.7, 26.2], [-20.7, 26.2]].map(([u, v]) => ab(u!, v!)), 25.95, '#8e918e'),
    ...range(11).flatMap((i) => { const v = -18.6 + i * 4.24; return [slab(-24.4, v - 0.09, -11.2, v + 0.09, 24.9, 26.35, WHITE), slab(-24.4, v - 0.09, -24, v + 0.09, ROOF, 24.9, WHITE), slab(-11.6, v - 0.09, -11.2, v + 0.09, ROOF, 24.9, WHITE), ...(i < 10 ? [slab(-20.4, v + 0.4, -15, v + 3.84, 25.95, 26.06, SOLAR)] : [])]; }),
    clerestory(ew, -17.6, 6.2, 12, 22.8, 24.6), clerestory(ee, -17.6, 6.2, 12, 22.8, 24.6), slab(16.9, -18.3, 26.1, 6.9, 25.4, 25.65, '#c3c7c7'), ...range(9).map((i) => panel(19.2, 23.6, -16.4 + i * 2.3, -14.6 + i * 2.3, 25.7, 0.55)),
    slab(6.6, -18.4, 12.2, -9.2, 25, 25.15, WHITE),
    ...range(9).map((i) => panel(-33.6, -30.6, -13.5 + i * 2.7, -11.9 + i * 2.7, ROOF + 0.15, 0.6)), ...range(6).map((i) => slab(-8 + i * 3.4, 29.4, -6.6 + i * 3.4, 32.4, ROOF + 0.2, ROOF + 0.5, SOLAR)),
    ...[[-31, -23, 2.4, 2, 1.7], [-27.4, 22, 1.8, 2.6, 1.6], [-28, 30, 2.6, 2.2, 1.9], [-22, 31, 2, 1.8, 1.3], [-32, 29, 2.2, 2.2, 1.5], [-16, -27, 2.6, 1.8, 1.4], [-8.5, -28.5, 1.8, 1.5, 1.2], [-3, -14, 4.6, 3.4, 2.4], [2.4, -22, 2.2, 1.7, 1.6], [4, -27.5, 2.6, 1.8, 1.4], [16, -29, 1.7, 1.4, 1.1], [30, -28, 1.6, 1.4, 1], [31, -18, 2.4, 1.6, 1.1], [7, 28, 2.6, 2, 1.5], [15, 26, 2, 1.6, 1.2]].map(([u, v, w, d, h], i) => unit(u!, v!, w!, d!, h!, i % 3 ? PLANT : '#8f9493')),
    ...[[8.5, 16, 7, 1], [8.5, 18.2, 7, 1], [6, 20.4, 9.5, 1]].map(([u, v, w, d]) => slab(u!, v!, u! + w!, v! + d!, ROOF + 0.6, ROOF + 1.6, WHITE)), ...[8.5, 11.5, 14.5].map((u) => slab(u, 14.4, u + 0.95, 21.4, ROOF + 0.5, ROOF + 2.1, WHITE)),
    slab(-20.4, -30.6, 34.6, -30.2, ROOF + 0.35, ROOF + 0.8, PLANT), slab(34.2, -30.2, 34.6, -14, ROOF + 0.35, ROOF + 0.8, PLANT), slab(-10, 13.4, 5.6, 14, ROOF + 0.4, ROOF + 1, PLANT), slab(-10, 24.8, 12, 25.2, ROOF + 0.4, ROOF + 0.8, PLANT),
  ];
};

const door = (u: number, v: number, width: number, height: number): { wall: LocalXZ; width: number; height: number; shape: 'rect' } => ({ wall: ab(u, v), width, height, shape: 'rect' });

export default {
  osm: 'r76177',
  name: 'Galbraith Building',
  style: 'blank', wall: BRICK, roof: '#6d6b66', trim: LIME, glass: GLASS,
  surface: 'brick', mortar: MORTAR,
  wallColours: [
    { parts: [ab(-18, 0), ab(21, -5), ab(9, -14)], colour: '#cdd0cd', minLength: 0.1 },
    { parts: [ab(-38, -7), ab(-41, 0), ab(-45, -1), ...range(5).map((i) => ab(PLAZA.landing - PLAZA.tread * (i + 0.5), 6))], colour: GRANITE, minLength: 0.1 }, { parts: [ab(-42, -17), ab(-42, 20)], colour: CONCRETE, minLength: 0.1 },
  ],
  doors: [
    door(ENTRANCE.u, WEST_BAYS.at(6), 6.4, 2.2), door((STAIRS.nw.u0 + STAIRS.nw.u1) / 2, G.n, 2.8, 2.1), door((STAIRS.ne.u0 + STAIRS.ne.u1) / 2, STAIRS.ne.v, 3.6, 2.1), door((STAIRS.se.u0 + STAIRS.se.u1) / 2, STAIRS.se.v, 4, 2.6),
  ],
  roofParts: [...west(), ...northWest(), ...north(), ...south(), ...court(), ...forecourt(), ...roofs()],
} satisfies BuildingProfile;
