import type { CrystalPoint } from '../appearance/parts/crystal.ts';
import type { StripWindow } from '../appearance/parts/strip-windows.ts';
import type { BuildingProfile, LocalXZ, RoofPart } from '../appearance/profile.ts';
import { ab, at3, BED, bedAt, FRONT, LOUNGE, SEAM, TERRACE, THEATRE, THEATRE_TOP, wall, WING, type AB } from './kit/george-ignatieff-theatre-plan.ts';
import { nearOnly } from './kit/near-only.ts';
import { circle, face, loft, type Face } from './kit/stonework.ts';


const CONCRETE = '#a19c92', JOINT = '#8a857b', EDGE = '#4d4a45';
const PIER = '#b0a899', COURSES = '#a49b8a', SOLDIERS = '#a2998a', STONE_JOINT = '#7f786b';
const ROCK = ['#b2aa9b', '#ada596', '#b6ae9f', '#aea595', '#b1aa9d', '#a8a092'] as const, FOSSIL = '#96918a';
const METAL = '#7b6d5f', METAL_LIT = '#988a7a', COPING = '#5b5046', GLASS = '#2a3032';
const PAVING = '#a5a099', MULCH = '#574a33', GRASS = '#5b7235';
const NEXT_MULCH = '#574a33', NEXT_LEAF = ['#424c29', '#4c562e', '#394325'] as const;
const LEAF = ['#55703a', '#6a8347', '#4c6638', '#7a8f52'] as const, FIR = '#4c6650', FIR_LIT = '#5d7a5c';
const ROOF = '#a9a79f', LOUNGE_ROOF = '#8b8984', DOOR = '#5d483d', POST = '#393d40', LAMP = '#dcdad2', GLAZED = '#5f7378', BAR = '#c3c2bb';

const range = (n: number): number[] => Array.from({ length: n }, (_, i) => i);
const chance = (n: number): number => { const x = Math.sin(n * 12.9898 + 4.137) * 43758.5453; return x - Math.floor(x); };
const P = (a: number, b: number): LocalXZ => { const p = at3(a, b, 0); return [p[0], p[2]]; };
const line = (l: AB, r: AB, inside: AB): Face => face(P(...l), P(...r), P(...inside));
const bar = (F: Face, s0: number, s1: number, y0: number, y1: number, t0: number, t1: number, colour: string): RoofPart => F.solid([[s0, y0], [s1, y0], [s1, y1], [s0, y1]], t0, t1, colour);
const quad = (F: Face, s0: number, s1: number, y0: number, y1: number, t = 0): CrystalPoint[] => [F.at3(s0, t, y0), F.at3(s1, t, y0), F.at3(s1, t, y1), F.at3(s0, t, y1)];
const course = (path: readonly AB[], y0: number, y1: number, depth: number, colour: string, surface?: 'brick' | 'rough-stone'): RoofPart =>
  ({ type: 'wallCourse', path: path.map((p) => P(...p)), y: y0, height: y1 - y0, depth, colour, ...(surface ? { surface, mortar: STONE_JOINT } : {}) });

const { front, deep, north, south, east } = LOUNGE, inside: AB = [2, -10];
const WEST = line([front, north], [front, south], inside), SOUTH = line([front, south], [0, south], inside);
const NORTH = line([east, north], [front, north], inside), EAST = line([east, -14.15], [east, north], inside);
const PANE = wall([front + deep, north + LOUNGE.skin], [front + deep, south - LOUNGE.skin], inside);

const STEP = 0.62, SLIM = 0.33, BROAD = 1.23;
const BEAT: readonly (readonly [open: number, pier: number])[] = [
  [2, STEP], [2, SLIM], [3, SLIM], [1, STEP], [2, STEP], [3, SLIM], [1, STEP], [1, STEP], [2, SLIM], [3, STEP], [2, STEP], [1, SLIM], [3, STEP],
];
const openings: [b0: number, b1: number][] = [], piers: [b0: number, b1: number][] = [];
{ let b = south - BROAD; for (const [open, pier] of BEAT) { openings.push([b - open * STEP, b]); b -= open * STEP; piers.push([b - pier, b]); b -= pier; } }
piers[piers.length - 1]![0] = north;

const rocks = (F: Face, s0: number, s1: number, y0: number, y1: number, seed: number, out = 0.038): RoofPart[] => range(Math.ceil(y1 / 0.35)).flatMap((row) => {
  const lo = Math.max(y0, row * 0.35 + 0.008), hi = Math.min(y1, (row + 1) * 0.35 - 0.008);
  if (hi - lo < 0.09) return [];
  const w = s1 - s0, n = w < 0.7 ? 1 : Math.max(1, Math.round(w / (0.62 + 0.25 * chance(seed + row)))), cuts = range(n + 1).map((i) => s0 + (w * (i + (i > 0 && i < n ? 0.5 * (chance(seed + row * 17 + i) - 0.5) : 0))) / n);
  return range(n).map((i): RoofPart => {
    const k = seed * 3.1 + row * 7.7 + i * 1.3, t = out * (0.35 + 0.65 * chance(k)), u0 = cuts[i]! + (i ? 0.008 : 0), u1 = cuts[i + 1]! - (i < n - 1 ? 0.008 : 0), m = Math.min(0.05, (u1 - u0) / 5), v = Math.min(0.05, (hi - lo) / 4);
    const colour = chance(k + 5) > 0.96 ? FOSSIL : ROCK[Math.floor(chance(k + 9) * ROCK.length)]!;
    return { type: 'crystal', colour, corners: [...quad(F, u0, u1, lo, hi, -0.02), ...quad(F, u0 + m * (0.5 + chance(k + 1)), u1 - m * (0.5 + chance(k + 2)), lo + v * (0.4 + chance(k + 3)), hi - v * (0.4 + chance(k + 4)), t)] };
  });
});

const lounge = (): RoofPart[] => {
  const s = (b: number): number => b - north, round: AB[] = [[east, -14.15], [east, north], [front, north], [front, south], [0, south]], low = TERRACE - 0.3;
  const panes: StripWindow[] = openings.map(([b0, b1]) => ({ left: PANE.at(b0 - north - LOUNGE.skin + 0.03, 0), right: PANE.at(b1 - north - LOUNGE.skin - 0.03, 0), y: FRONT.glass0, height: FRONT.glass1 - FRONT.glass0 }));
  const back = -deep - 0.06, reveal = -deep + 0.05;
  return [
    ...piers.slice(0, -1).map(([b0, b1]) => course([[front, b0], [front, b1]], low, FRONT.lintel, deep + 0.05, PIER, 'rough-stone')),
    course([[front, south - BROAD], [front, south], [0, south]], low, FRONT.lintel, deep + 0.05, PIER, 'rough-stone'),
    course([[east, -14.15], [east, north], [front, north], [front, piers.at(-1)![1]]], 0, FRONT.lintel, deep + 0.05, PIER, 'rough-stone'),
    course([[front, north], [front, south - BROAD]], low, FRONT.plinth, deep + 0.05, PIER, 'rough-stone'),
    course(round, FRONT.lintel, FRONT.courses, deep + 0.05, COURSES, 'brick'), course(round, FRONT.courses, FRONT.soldiers, deep + 0.05, SOLDIERS),
    course([[east + 0.03, -14.2], [east + 0.03, north - 0.03], [front - 0.03, north - 0.03], [front - 0.03, south + 0.03], [0, south + 0.03]], FRONT.soldiers, FRONT.coping, deep + 0.05, COPING),
    { type: 'stripWindows', windows: panes, bar: 0.05, deep: 0.07, out: 0.02, glass: GLASS, colour: METAL },
    ...openings.flatMap(([b0, b1]): RoofPart[] => {
      const u = s(b0), v = s(b1);
      return [
        { type: 'crystal', colour: METAL, corners: [u, v].flatMap((q) => [WEST.at3(q, -0.015, FRONT.lintel + 0.02), WEST.at3(q, back, FRONT.lintel + 0.02), WEST.at3(q, back, FRONT.glass1 - 0.04), WEST.at3(q, reveal, FRONT.glass1 - 0.02), WEST.at3(q, -0.015, FRONT.lintel - 0.04)]) },
        { type: 'crystal', colour: METAL_LIT, corners: [u, v].flatMap((q) => [WEST.at3(q, -0.01, FRONT.plinth - 0.05), WEST.at3(q, back, FRONT.plinth - 0.05), WEST.at3(q, back, FRONT.glass0 + 0.03), WEST.at3(q, reveal, FRONT.glass0 + 0.02), WEST.at3(q, -0.01, FRONT.plinth + 0.03)]) },
        bar(WEST, u, u + 0.03, FRONT.plinth, FRONT.lintel, back, -0.02, METAL), bar(WEST, v - 0.03, v, FRONT.plinth, FRONT.lintel, back, -0.02, METAL),
      ];
    }),
    { type: 'block', outline: [[front + 0.3, north + 0.3], [east - 0.1, north + 0.3], [east - 0.1, SEAM - 0.1], [0.1, SEAM - 0.1], [0.1, south - 0.3], [front + 0.3, south - 0.3]].map(([a, b]) => ab(a!, b!)), y: 3.6, height: LOUNGE.top + 0.04 - 3.6, colour: LOUNGE_ROOF },
    ...nearOnly([
      ...piers.slice(0, -1).flatMap(([b0, b1], i) => rocks(WEST, s(b0), s(b1), low, FRONT.lintel, i + 1)),
      ...rocks(WEST, 0, STEP, 0.35, FRONT.lintel, 20), ...rocks(WEST, s(south - BROAD), WEST.length, low, FRONT.lintel, 21), ...rocks(SOUTH, 0, SOUTH.length, low, FRONT.lintel, 22, 0.03),
      ...rocks(NORTH, 0, NORTH.length, 0.02, FRONT.lintel, 23, 0.035), ...rocks(EAST, 0.3, EAST.length, 0.7, FRONT.lintel, 24, 0.035),
      bar(WEST, WEST.length - 0.5, WEST.length - 0.46, 5.36, 5.4, -0.02, 0.4, POST), loft(circle(WEST.at(WEST.length - 0.48, 0.42), 0.1, 6), 5.18, circle(WEST.at(WEST.length - 0.48, 0.42), 0.13, 6), 5.4, LAMP),
    ]),
    ...[WEST, SOUTH, NORTH, EAST].flatMap((F, i): RoofPart[] => {
      const up = [quad(F, 0, F.length, FRONT.courses, FRONT.soldiers)];
      return [
        { type: 'scoreLines', faces: up, dir: 'ribs', pitch: 0.265, width: 0.075, out: 0.012, colour: '#aea594' }, { type: 'scoreLines', faces: up, dir: 'ribs', pitch: 0.41, width: 0.07, out: 0.015, colour: '#948a7b' },
        { type: 'scoreLines', faces: up, dir: 'ribs', pitch: 0.09, width: 0.012, out: 0.02, colour: STONE_JOINT }, { type: 'scoreLines', faces: [quad(F, 0, F.length, FRONT.courses - 0.05, FRONT.courses + 0.05)], dir: 'courses', pitch: 99, start: FRONT.courses, width: 0.018, out: 0.02, colour: STONE_JOINT },
        { type: 'brickRuns', faces: [{ left: F.at(0, 0), right: F.at(F.length, 0), y0: FRONT.lintel, y1: FRONT.courses }], share: 0.42, longest: 5, colours: ['#b1a897', '#958b7c', '#aaa08d', '#8d8579'], out: 0.015, seed: i + 1 },
      ];
    }),
  ];
};

const FOOT = -9.45, TOP_B = -2.2, LOW_B = -22.6, EDGE_A = -5.5, LOW = 0.02;
const outer = (b: number): number => EDGE_A + ((b - TOP_B) * (FOOT - EDGE_A)) / (LOW_B - TOP_B);
const fall = (b: number): number => (b >= TOP_B ? TERRACE : LOW + ((b - LOW_B) * (TERRACE - LOW)) / (TOP_B - LOW_B));
const earth = (top: readonly (readonly [a: number, b: number, y: number])[], colour: string): RoofPart =>
  ({ type: 'crystal', colour, corners: [...top.map(([a, b, y]) => at3(a, b, y)), at3(-3.6, Math.min(-0.8, Math.max(-22, top.reduce((n, p) => n + p[1], 0) / top.length)), -2.4)] });
const plant = (a: number, b: number, y: number, h: number, r: number, i: number, leaf: readonly string[] = LEAF): RoofPart => ({ type: 'crystal', colour: leaf[Math.floor(chance(i * 1.7) * leaf.length)]!, corners: [[0.5, -0.06], [1, h * 0.38], [0.8, h * 0.72], [0.3, h]].flatMap(([w, v], k) => range(k < 3 ? 5 : 3).map((q) => {
  const t = ((q + 0.31 * k + chance(i + q)) * 2 * Math.PI) / (k < 3 ? 5 : 3), d = r * w! * (0.75 + 0.5 * chance(i * 5 + q + k * 9)); return at3(a + d * Math.cos(t), b + d * Math.sin(t), y + v! * (k ? 0.88 + 0.24 * chance(i + q * 3 + k) : 1));
})) });
const rooted = (p: RoofPart, b: number): RoofPart[] => (p.type === 'crystal' ? [{ ...p, corners: [...p.corners, at3(-3.6, Math.min(-0.8, b), -2.4)] }] : []);

const grounds = (): RoofPart[] => {
  const T = TERRACE, stations: [number, string][] = [[SEAM, NEXT_MULCH], [TOP_B, GRASS], [-8, GRASS], [-13, MULCH], [-18, MULCH]];
  const top = (b: number): AB => [b >= TOP_B ? EDGE_A + ((b - TOP_B) / (SEAM - TOP_B)) * (-6 - EDGE_A) : outer(b), b];
  const bank = stations.flatMap(([b, colour], i): RoofPart[] => {
    const e = stations[i + 1]?.[0] ?? LOW_B, p = top(b), q = top(e), at = (r: AB): [number, number, number] => [r[0], r[1], fall(r[1])];
    return [earth([at(p), at(q), [FOOT, b, LOW]], colour), ...(e > LOW_B ? [earth([at(q), [FOOT, b, LOW], [FOOT, e, LOW]], colour)] : [])];
  });
  const ground = (a: number, b: number): number => { const t = top(b)[0]; return LOW + ((a - FOOT) / (t - FOOT)) * (fall(b) - LOW); };
  const wallTop = T + 0.04, stoneFace = line(BED[0], BED[1], inside), bed: AB[] = [[front - 0.02, north + 0.35], [bedAt(north) + 0.33, north + 0.35], [bedAt(TOP_B) + 0.33, TOP_B], [front - 0.02, TOP_B]];
  return [
    ...bank,
    earth([[-6, SEAM, T], [0, SEAM, T], [0, south + 0.02, T], [top(south)[0], south + 0.02, T]], PAVING),
    earth([[top(south)[0], south + 0.02, T], [front + 0.1, south + 0.02, T], [front + 0.1, TOP_B, T], [EDGE_A, TOP_B, T]], PAVING),
    earth([[EDGE_A, TOP_B, T], [bedAt(TOP_B), TOP_B, T], [bedAt(LOW_B), LOW_B, LOW], [FOOT, LOW_B, LOW]], PAVING),
    { type: 'block', outline: [[FOOT - 0.18, LOW_B + 0.2], [bedAt(LOW_B), LOW_B + 0.2], [bedAt(north), north], [FOOT - 0.18, north]].map(([a, b]) => ab(a!, b!)), y: 0, height: 0.025, colour: PAVING },
    course([[front, north], BED[0], BED[1]], 0, wallTop, 0.35, PIER, 'rough-stone'),
    { type: 'crystal', colour: MULCH, corners: bed.flatMap(([a, b]) => [at3(a, b, T - 0.03), at3(a, b, T - 0.6)]) },
    ...nearOnly([
      ...range(18).flatMap((i) => { const s0 = 0.05 + i * 1.2, b = north + s0 * 0.98; return rocks(stoneFace, s0, s0 + 1.2, Math.max(0.02, fall(b + 1.2)), wallTop, 40 + i); }), ...rocks(line([front, north], BED[0], inside), 0, front - BED[0][0], 0.02, wallTop, 60),
      ...range(34).map((i) => { const b = -3 - 0.62 * i, a = front - 0.45 - chance(i) * Math.max(0.3, front - bedAt(b) - 1.1); return plant(a, b, T, 0.28 + 0.4 * chance(i + 50), 0.2 + 0.16 * chance(i + 80), i); }),
      ...range(4).map((i) => loft(circle(ab(-4.35, -15.9), 0.72 - 0.14 * i, 7, i), T + 0.1 + 0.42 * i, circle(ab(-4.35, -15.9), 0.2 - 0.04 * i, 7, i), T + 0.85 + 0.42 * i, i % 2 ? FIR_LIT : FIR)),
    ]),
    ...range(9).flatMap((i) => { const b = -13.4 - 0.6 * i, a = FOOT + 0.3 + chance(i + 7) * Math.max(0.2, outer(b) - FOOT - 0.7); return rooted(plant(a, b, ground(a, b), 0.2 + 0.2 * chance(i + 30), 0.22, i + 1), b); }),
    ...range(8).flatMap((i) => { const b = -0.45 - 0.85 * (i % 2) - 0.4 * chance(i + 3), a = FOOT + 0.45 + 0.42 * i + 0.2 * chance(i + 9); return rooted(plant(a, b, ground(a, b), 0.34, 0.28, i, NEXT_LEAF), b); }),
    ...[-3.6, -11.1, -18.8].flatMap((b): RoofPart[] => { const a = bedAt(b) + 0.6, o = (w: number, d: number): LocalXZ[] => [[a - w, b - d], [a + w, b - d], [a + w, b + d], [a - w, b + d]].map(([p, q]) => ab(p!, q!)); return [{ type: 'block', outline: o(0.06, 0.09), y: T - 0.05, height: 0.93, colour: POST }, { type: 'block', outline: o(0.2, 0.09), y: T + 0.88, height: 0.07, colour: POST }]; }),
  ];
};

const theatre = (): RoofPart[] => {
  const mid: AB = [12, -8], H = THEATRE_TOP;
  const side = (l: AB, r: AB): Face => wall(l, r, mid);
  const N = side([20.3, -19.9], [9.1, -19.9]), CUT = side([9.1, -19.9], [3.5, -14.15]), W = side([3.5, -14.15], [3.5, -2.3]), E = side([20.3, -10.1], [20.3, -19.9]), E2 = side([21.3, -3.6], [21.3, -9.1]), CUT2 = side([21.3, -9.1], [20.3, -10.1]), SE = side([18.3, -1.2], [21.3, -3.6]);
  const joints: [Face, number[]][] = [[N, [0.56, 2.64, 4.64, 6.64, 8.64, 10.56]], [CUT, [0.55, 2.4, 4.4, 6.4, 7.6]], [W, [0.6, 2.6, 4.6, 6.6, 8.6, 10.6]], [E, [1.6, 3.6, 5.6, 7.6, 9.3]], [E2, [0.6, 2.6, 4.6]], [CUT2, []], [SE, [0.6, 2.6]]];
  const lines = joints.flatMap(([F, at]) => at.map((u) => quad(F, u - 0.06, u + 0.06, 0, H)));
  const vent = P(10.9, -18.1), small = P(16.2, -7.2);
  return [
    { type: 'scoreLines', faces: lines, dir: 'ribs', pitch: 99, width: 0.035, out: 0.045, colour: JOINT },
    ...THEATRE.map((p, i): RoofPart => { const q = THEATRE[(i + 1) % THEATRE.length]!; return course([q, p], H - 0.02, H + 0.09, 0.3, EDGE); }),
    loft(circle(vent, 0.3, 10), H, circle(vent, 0.3, 10), H + 0.55, LAMP), loft(circle(vent, 0.52, 10), H + 0.5, circle(vent, 0.18, 10), H + 0.85, LAMP), loft(circle(small, 0.3, 8), H, circle(small, 0.22, 8), H + 0.45, '#8f918f'),
    ...nearOnly([
      bar(N, 6.9, 7.85, TERRACE + 0.95, TERRACE + 1.62, -0.02, 0.3, '#474643'), bar(N, 6.8, 7.95, TERRACE + 1.62, TERRACE + 1.7, -0.02, 0.42, '#3b3a38'),
      bar(N, 9.3, 9.42, 0, TERRACE + 2.6, 0.02, 0.14, '#d9d8d4'),
    ]),
  ];
};

const eastWing = (): RoofPart[] => {
  const { a0, a1, a2, b0, b1, cut0, cut1, top, eave } = WING, N = wall([a1, b0], [a0, b0], [22, -12]), roof = top + 0.02;
  const ring: AB[] = [[a1, b0], [a2, cut0], [a2, cut1], [a1, b1]];
  const slope = (q: number, a: number): [number, number] => { const t = (a - a1) / (a2 - a1), n = b0 + (cut0 - b0) * t, m = b1 + (cut1 - b1) * t; return [n + (m - n) * q, top + (eave - top) * t]; };
  const lay = (q: number, a: number, up: number): CrystalPoint => { const [b, y] = slope(q, a); return at3(a, b, y + up); };
  const l0 = a1 + 0.12, l1 = a2 - 0.1;
  return [
    { type: 'crystal', colour: CONCRETE, glass: GLAZED, corners: [...ring.map(([a, b]) => at3(a, b, 0)), at3(a1, b0, top), at3(a1, b1, top), at3(a2, cut0, eave), at3(a2, cut1, eave)], bands: [{ from: lay(0.05, (l0 + l1) / 2, 0), to: lay(0.95, (l0 + l1) / 2, 0), width: 1.55 }] },
    ...nearOnly(range(10).map((i): RoofPart => { const q = 0.03 + (0.94 * i) / 9, w = 0.007; return { type: 'crystal', colour: BAR, corners: [q - w, q + w].flatMap((k) => [lay(k, a1 + 0.04, -0.02), lay(k, a2 - 0.04, -0.02), lay(k, a1 + 0.04, 0.11), lay(k, a2 - 0.04, 0.11)]) }; })),
    ...([[[a1, b0], [a0, b0]], [[a1, b1], [a1, b0]]] as [AB, AB][]).map((p) => course(p, roof - 0.04, roof + 0.07, 0.25, EDGE)), course([[a0 + 0.6, b1], [a1, b1]], roof - 0.04, roof + 0.07, 0.25, EDGE),
    bar(N, 1.35, 3.45, 0, 2.3, -0.05, 0.05, '#7d776d'), bar(N, 1.43, 2.38, 0.03, 2.2, -0.05, 0.08, DOOR), bar(N, 2.42, 3.37, 0.03, 2.2, -0.05, 0.08, DOOR),
    ...nearOnly([bar(N, 2.2, 2.55, 2.5, 2.66, -0.02, 0.14, LAMP), bar(N, 2.27, 2.3, 0.95, 1.2, 0.05, 0.13, BAR), bar(N, 2.5, 2.53, 0.95, 1.2, 0.05, 0.13, BAR)]),
  ];
};

const northBed = (): RoofPart[] => {
  const h = 0.72, wide = -20.7, out = -22.3, end = 16.6;
  const fill = (pts: readonly (readonly [a: number, b: number, y: number])[]): RoofPart => ({ type: 'crystal', colour: MULCH, corners: pts.map(([a, b, y]) => at3(a, b, y)) });
  return [
    fill([[east, -14.2, h], [9.2, -19.95, h], [9.2, wide, h], [east, wide, h], [east, -14.2, 0], [9.2, wide, 0], [east, wide, 0]]),
    fill([[east, wide, h], [9, wide, h], [9, wide, 0], [east, wide, 0], [east, out, 0], [9, out, 0]]),
    fill([[9, -19.88, h], [end, -19.88, h], [end, wide, h], [9, wide, h], [9, out, 0], [end + 1, out, 0], [20, -21, 0], [20.2, -19.88, 0], [9, -19.88, 0]]),
    ...nearOnly(range(30).map((i) => { const a = 4.2 + i * 0.44, v = chance(i + 11), b = -20.2 - 1.1 * v; return plant(a, b, h * (1 - Math.max(0, wide - b) / 1.6), 0.4 + 0.6 * chance(i + 4), 0.28 + 0.18 * chance(i + 60), i); })),
  ];
};

export default {
  osm: 'w27291427',
  name: 'George Ignatieff Theatre',
  wall: CONCRETE,
  roof: ROOF,
  trim: PIER,
  glass: GLASS,
  style: 'blank',
  roofParts: [...lounge(), ...grounds(), ...theatre(), ...eastWing(), ...northBed()],
} satisfies BuildingProfile;
