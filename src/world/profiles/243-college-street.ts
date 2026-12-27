import type { BuildingProfile, RoofPart } from '../appearance/profile.ts';
import type { StripWindow } from '../appearance/parts/strip-windows.ts';
import { ab, BODY, ENTRY, PARAPET, rect, SHAFT, wall } from './kit/243-college-street-plan.ts';
import { lettering } from './kit/lettering.ts';
import { nearOnly } from './kit/near-only.ts';
import { corbels, ringStones, type Face } from './kit/stonework.ts';


const BRICK = '#6a483d', MORTAR = '#5a4036', PIER = '#6e4b3f', STONE = '#a39c8c', CREAM = '#bdb199', RENDER = '#9c9382', RED = '#7d4437', DEEP = '#543930';
const BLACK = '#2c2a28', TAN = '#8d7243', GOLD = '#8f6d35', GLASS = '#55626b', DARK = '#373d40', WHITE = '#c9c8c2', IRON = '#2d2e2f', TAR = '#77766f';

const N = wall([BODY.e, BODY.n], [BODY.w, BODY.n], [0, 0]), S = wall([BODY.w, BODY.s], [BODY.e, BODY.s], [0, 0]);
const E = wall([BODY.e, BODY.s], [BODY.e, BODY.n], [0, 0]), W = wall([BODY.w, BODY.n], [BODY.w, BODY.s], [0, 0]);

const strip = (F: Face, s0: number, s1: number, y0: number, y1: number, out: number, colour: string, t0 = -0.1): RoofPart => F.slab(s0, s1, t0, out, y0, y1 - y0, colour);
const solid: RoofPart[] = [], fine: RoofPart[] = [], panes: Record<string, StripWindow[]> = {};
function pane(F: Face, s0: number, s1: number, y0: number, y1: number, frame: string, cols = 2, bars: readonly number[] = [], glass = GLASS): void {
  (panes[frame] ??= []).push({ left: F.at(s0, 0), right: F.at(s1, 0), y: y0, height: y1 - y0, lights: Array.from({ length: cols }, () => 1), glass });
  fine.push(...bars.map((y) => strip(F, s0, s1, y - 0.045, y + 0.045, 0.13, frame, 0)));
}
const stud = (F: Face, s: number, y: number, r: number, flat = false, colour = CREAM): void => {
  fine.push(F.solid(flat ? [[s - r, y - r], [s + r, y - r], [s + r, y + r], [s - r, y + r]] : [[s, y - r], [s + r, y], [s, y + r], [s - r, y]], 0, 0.11, colour));
};

const L = N.length;
const PIERS = [[0, 0.72], [2.88, 3.6], [5.8, 6.51], [8.67, 9.39], [11.6, L]] as const;
const BAYS = PIERS.slice(1).map(([a], i) => [PIERS[i]![1], a] as const);
const ROWS = [[6.09, 8.21, BLACK], [9.64, 11.8, TAN], [13.2, 15.23, TAN], [16.45, 18.48, BLACK]] as const;
BAYS.forEach(([a, b], bay) => {
  const c = (a + b) / 2, w = 0.98;
  ROWS.forEach(([y0, y1, frame], i) => {
    pane(N, c - w, c + w, y0, y1, frame, 2, [y0 + (y1 - y0) * 0.66], (i + bay) % 4 === 1 ? '#6d7470' : GLASS);
    solid.push(strip(N, a, b, y0 - 0.15, y0, 0.14, CREAM));
    if (i < 3) solid.push(strip(N, a, b, y1, y1 + 0.34, 0.12, CREAM));
    const top = y0 - 0.15, foot = i ? ROWS[i - 1]![1] + 0.34 : 5.2, m = (top + foot) / 2;
    fine.push(strip(N, a + 0.06, b - 0.06, foot + 0.08, top - 0.08, 0.08, DEEP, 0));
    if (i === 0) stud(N, c, m, 0.12);
    else if (i < 3) for (let k = 0; k < 5; k++) stud(N, c + (k - 2) * 0.36, m, 0.085);
    else for (let k = 0; k < 6; k++) stud(N, c + (k - 2.5) * 0.29, m, 0.09, true);
    for (const d of [-1, 1]) for (const v of [foot + 0.16, top - 0.16]) stud(N, c + d * 0.94, v, 0.055, true);
  });
  const y = 18.48;
  solid.push(N.solid([[a, y], [b, y], [b, y + 0.62], [a, y + 0.62]], 0, 0.08, RED));
  fine.push(N.solid([[c - 0.09, y], [c + 0.09, y], [c + 0.16, y + 0.72], [c - 0.16, y + 0.72]], 0, 0.13, CREAM),
    N.solid([[a, y], [a + 0.12, y], [a + 0.02, y + 0.6], [a, y + 0.6]], 0, 0.1, CREAM), N.solid([[b - 0.12, y], [b, y], [b, y + 0.6], [b - 0.02, y + 0.6]], 0, 0.1, CREAM),
    { type: 'scoreLines', faces: [[N.at3(a + 0.12, 0.08, y), N.at3(b - 0.12, 0.08, y), N.at3(b - 0.12, 0.08, y + 0.6), N.at3(a + 0.12, 0.08, y + 0.6)]], dir: 'ribs', pitch: 0.12, width: 0.025, colour: DEEP });
});
PIERS.forEach(([a, b], i) => {
  const end = i === 2 ? 19.45 : 21.35, s = (a + b) / 2;
  solid.push(strip(N, a, b, 5.0, end, 0.16, PIER));
  for (const y of [16.42, 17.12, 17.82, 18.4, ...(i === 2 ? [] : [20.05, 20.75])]) fine.push(strip(N, a - 0.02, b + 0.02, y, y + 0.17, 0.2, CREAM));
  solid.push(strip(N, a - 0.04, b + 0.04, 18.72, 19.42, 0.21, CREAM));
  fine.push(strip(N, s - 0.07, s + 0.07, 18.85, 19.3, 0.235, RED), strip(N, s - 0.22, s + 0.22, 19.0, 19.15, 0.235, RED), stud2(s, 19.07));
  if (i !== 2) solid.push(strip(N, a - 0.03, b + 0.03, 21.3, 21.42, 0.22, '#5f5a50', -0.45));
  if (i < 4) fine.push(N.solid([[s - 0.3, 4.68], [s + 0.3, 4.68], [s + 0.24, 4.25], [s, 3.92], [s - 0.24, 4.25]], 0.05, 0.2, CREAM), N.solid([[s - 0.15, 4.55], [s + 0.15, 4.55], [s, 4.1]], 0.05, 0.25, STONE));
  fine.push(strip(N, s - 0.09, s + 0.09, 5.32, 5.55, 0.32, IRON, 0.1));
});
function stud2(s: number, y: number): RoofPart { return N.solid([[s - 0.06, y - 0.06], [s + 0.06, y - 0.06], [s + 0.06, y + 0.06], [s - 0.06, y + 0.06]], 0.1, 0.25, CREAM); }
const peak = (a: number, b: number): void => {
  const c = (a + b) / 2;
  solid.push(N.solid([[a, 19.2], [b, 19.2], [b, 21.3], [c, 21.55], [a, 21.3]], -PARAPET.deep, 0.07, RENDER), N.solid([[a, 21.26], [c, 21.51], [c, 21.6], [a, 21.35]], -PARAPET.deep, 0.13, '#5f5a50'), N.solid([[c, 21.51], [b, 21.26], [b, 21.35], [c, 21.6]], -PARAPET.deep, 0.13, '#5f5a50'));
};
peak(BAYS[0]![0], BAYS[0]![1]); peak(BAYS[3]![0], BAYS[3]![1]);
solid.push(strip(N, BAYS[1]![0], PIERS[2][0], 19.1, 20.86, 0.07, RENDER), strip(N, PIERS[2][1], BAYS[2]![1], 19.1, 20.86, 0.07, RENDER), strip(N, PIERS[2][0], PIERS[2][1], 19.42, 20.86, 0.07, RENDER), strip(N, BAYS[1]![0], BAYS[2]![1], 20.84, 20.95, 0.13, '#5f5a50', -0.45));

function three(s: number, y: number, size: number, colour: string): RoofPart[] {
  const line = [[0, 0.92], [0.2, 1], [0.5, 0.95], [0.55, 0.7], [0.2, 0.54], [0.58, 0.38], [0.55, 0.1], [0.3, 0], [0, 0.08]] as const, h = 0.07 * size;
  return line.slice(1).map(([u1, v1], i) => {
    const [u0, v0] = line[i]!, l = Math.hypot(u1 - u0, v1 - v0), du = ((u1 - u0) / l) * h, dv = ((v1 - v0) / l) * h;
    const x0 = s + u0 * size, y0 = y + v0 * size, x1 = s + u1 * size, y1 = y + v1 * size;
    const ring = [[x0 - dv, y0 + du], [x1 - dv, y1 + du], [x1 + dv, y1 - du], [x0 + dv, y0 - du]] as const;
    return { type: 'crystal', colour, corners: [0.14, 0.18].flatMap((t) => ring.map(([p, q]) => N.at3(p, t, q))) };
  });
}
const OPEN = BAYS.slice(0, 3).map(([a, b]) => (a + b) / 2), HW = 0.98;
const DOOR = [BODY.e - ENTRY.e, BODY.e - ENTRY.w] as const;
const walls: readonly (readonly [number, number])[] = [[0, OPEN[0]! - HW], [OPEN[0]! + HW, OPEN[1]! - HW], [OPEN[1]! + HW, OPEN[2]! - HW], [OPEN[2]! + HW, DOOR[0]], [DOOR[1], L]];
walls.forEach(([a, b]) => {
  solid.push(strip(N, a, b, 0, 5.02, 0.12, STONE));
  for (const y of [2.03, 2.75]) fine.push(strip(N, a + 0.02, b - 0.02, y, y + 0.38, 0.14, RED));
});
OPEN.forEach((c) => {
  pane(N, c - HW, c + HW, 1.86, 4.18, GOLD, 2, [3.28], '#7c8783');
  pane(N, c - HW, c + HW, 0.1, 1.14, TAN, 2, [], DARK);
  solid.push(strip(N, c - HW, c + HW, 1.14, 1.86, 0.12, STONE), strip(N, c - HW, c + HW, 4.18, 5.02, 0.12, STONE));
  for (const d of [-1, 1]) solid.push(N.solid([[c + d * HW, 3.86], [c + d * HW, 4.2], [c + d * 0.4, 4.2]], 0, 0.12, STONE));
  fine.push(strip(N, c - HW - 0.05, c + HW + 0.05, 1.7, 1.86, 0.17, CREAM), ...ringStones(N, c, 2 * HW, 3.86, CREAM, { deep: 0.12, out: 0.16, k: 6, rise: 0.32 }));
});
solid.push(strip(N, DOOR[0], DOOR[1], ENTRY.head, 5.02, 0.12, STONE), strip(N, 0, DOOR[0], 1.5, 1.6, 0.16, CREAM), strip(N, DOOR[1], L, 1.5, 1.6, 0.16, CREAM), strip(N, 0, L, 4.72, 4.86, 0.2, CREAM), strip(N, -0.05, L + 0.05, 4.86, 5.06, 0.34, CREAM));
fine.push(...corbels(N, 0.25, L - 0.25, 4.56, 0.16, 0.12, 0.2, 0.42, CREAM), strip(N, 0.2, L - 0.2, 5.12, 5.18, 0.4, '#dcdcd8', 0.3), ...lettering(N, 8.62, 2.45, 0.22, '24', '#d8cfb4', { bold: 0.14, t: 0.14, deep: 0.04 }), ...three(9.0, 2.45, 0.22, '#d8cfb4'));

const IN = BODY.n + ENTRY.depth, D = wall([ENTRY.e, IN], [ENTRY.w, IN], [0, 0]);
const box = (a0: number, b0: number, a1: number, b1: number, y: number, height: number, colour: string): RoofPart => ({ type: 'block', outline: rect(a0, b0, a1, b1).map(([a, b]) => ab(a, b)), y, height, colour });
solid.push(box(ENTRY.w, BODY.n - 0.02, ENTRY.e, IN + 0.05, 0, 0.17, STONE), box(ENTRY.w - 0.05, BODY.n, ENTRY.w + 0.06, IN, 0.17, ENTRY.head - 0.17, IRON), box(ENTRY.e - 0.06, BODY.n, ENTRY.e + 0.05, IN, 0.17, ENTRY.head - 0.17, IRON), box(ENTRY.w, BODY.n + 0.05, ENTRY.e, IN, ENTRY.head - 0.07, 0.12, '#4a4843'));
pane(D, 0.08, 1.82, 0.18, 2.45, IRON, 2, [1.15], '#46423a'); pane(D, 0.08, 1.82, 2.5, 4.0, IRON, 2, [], '#46423a');
fine.push(strip(D, 0.87, 0.91, 0.95, 1.45, 0.16, WHITE, 0.08), strip(D, 1.0, 1.04, 0.95, 1.45, 0.16, WHITE, 0.08));

const BACK = [0.62, 3.62, 6.62, 9.62] as const, FLOORS = [2.0, 5.7, 9.3, 12.9, 16.35] as const;
BACK.forEach((a, bay) => {
  FLOORS.forEach((y, i) => {
    pane(S, a, a + 2.2, y, y + 2.25, BLACK, 2, [y + 1.5], (i + bay) % 3 === 0 ? '#6d7470' : GLASS);
    fine.push(strip(S, a - 0.08, a + 2.28, y - 0.17, y, 0.13, CREAM), strip(S, a - 0.05, a + 2.25, y + 2.25, y + 2.47, 0.06, DEEP));
  });
  if (bay !== 2) pane(S, a + 0.2, a + 2.0, 0.35, 1.2, BLACK, 2, [], DARK);
});
fine.push(strip(S, 7.85, 9.0, 0, 2.1, 0.08, '#4b4d4c'));
[[0, 0.42], [3.02, 3.42], [6.02, 6.42], [9.02, 9.42], [S.length - 0.42, S.length]].forEach(([a, b]) => solid.push(strip(S, a!, b!, 0, 19.6, 0.12, PIER)));
fine.push(strip(S, 3.14, 3.26, 0.2, 19.4, 0.26, '#8d8a82', 0.1));
for (const s of [2.4, 6.1]) for (const y of FLOORS) { pane(E, s, s + 1.7, y, y + 2.0, BLACK, 2, [y + 1.3], DARK); fine.push(strip(E, s - 0.06, s + 1.76, y - 0.15, y, 0.11, CREAM)); }
for (const s of [14.5, 22.5]) for (const y of [9.3, 12.9, 16.35]) pane(E, s, s + 1.0, y, y + 1.8, BLACK, 1, [y + 0.9], DARK);
for (const s of [8, 16, 26, 34]) for (const y of [9.3, 12.9, 16.35]) pane(W, s, s + 1.0, y, y + 1.8, BLACK, 1, [y + 0.9], DARK);
solid.push(strip(E, E.length - 0.7, E.length, 0, 5.02, 0.06, STONE), strip(W, 0, 0.7, 0, 5.02, 0.06, STONE));

const R = BODY.roof;
const roofs: RoofPart[] = [
  ...([[E, 0, E.length - 0.45], [W, 0.45, W.length], [S, 0, S.length]] as const).map(([F, a, b]) => strip(F, a, b, R + 0.33, R + 0.41, 0.05, '#5f5a50', -0.34)),
  box(SHAFT.w - 0.1, SHAFT.n - 0.1, SHAFT.e + 0.1, SHAFT.s + 0.1, SHAFT.top - 0.12, 0.2, CREAM),
  box(-5.2, -12.5, -4.4, 6.5, R + 0.4, 0.7, '#b4b6b3'), box(-4.4, -12.5, -1.6, -11.7, R + 0.4, 0.7, '#b4b6b3'), box(-4.4, -1.0, 0.3, -0.2, R + 0.4, 0.7, '#b4b6b3'), box(-3.9, 1.6, -1.0, 6.2, R, 1.0, '#a3aaaa'), box(-3.6, 8.2, -1.8, 10.2, R, 1.5, '#9b9d98'),
  box(2.2, -11.0, 4.2, -9.0, R, 1.1, '#9b9d98'), box(1.0, 12.5, 1.9, 13.4, R, 0.6, '#85867f'),
];
const SN = wall([SHAFT.e, SHAFT.n], [SHAFT.w, SHAFT.n], [2, 0]);
fine.push(strip(SN, 1.2, 2.8, 23.4, 24.7, 0.06, '#3f3f3e'), ...[23.6, 23.9, 24.2, 24.5].map((y) => strip(SN, 1.2, 2.8, y, y + 0.07, 0.1, '#6b6a66')));

export default {
  osm: 'w204344889',
  name: '243 College Street',
  wall: BRICK,
  roof: TAR,
  trim: CREAM,
  glass: GLASS,
  style: 'blank',
  surface: 'brick',
  mortar: MORTAR,
  doors: [{ wall: ab((ENTRY.w + ENTRY.e) / 2, IN), width: 1.4, height: 2.1, shape: 'rect' }],
  roofParts: [
    ...solid, ...roofs,
    ...Object.entries(panes).map(([colour, windows]): RoofPart => ({ type: 'stripWindows', windows, bar: 0.08, deep: 0.11, out: 0.065, colour })),
    ...nearOnly(fine),
  ],
} satisfies BuildingProfile;
