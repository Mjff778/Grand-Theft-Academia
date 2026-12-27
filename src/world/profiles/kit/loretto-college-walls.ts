import type { CrystalPoint } from '../../appearance/parts/crystal.ts';
import type { RoofPart } from '../../appearance/profile.ts';
import { BASEMENT, COLUMNS, DOOR, gridWall, LINK, MID, PITCH, PORCH, ROWS, SIDE, SLAB, SLOT, STRING, TOWER, WEST, WIDE, WING } from './loretto-college-plan.ts';
import { box, BRONZE, CASE, chance, CONCRETE, DRIP, FRAME, IRON, JOINT, lay, LEDGE, metalWindow, patch, range, SHADE, STONE, STONES, STUCCO, windowParts, type Panes } from './loretto-college-pieces.ts';
import { nearOnly } from './near-only.ts';
import { archOutline, type Face } from './stonework.ts';
import { panel, type Hole } from './wall-panel.ts';

const { w: W, e: E, n: N, s: S } = SLAB;
export const SOUTH = gridWall([W, S], [E, S], [0, 0]), NORTH = gridWall([E, N], [W, N], [0, 0]), WEST_END = gridWall([W, N], [W, S], [0, 0]), EAST_END = gridWall([E, S], [E, N], [0, 0]);
export const onS = (e: number): number => e - W, onN = (e: number): number => E - e, onW = (s: number): number => s - N, onE = (s: number): number => S - s;

const [R1, R2, R3, R4, R5] = ROWS;
const TALL = [0.205, 0.78], SQUARE = [0.27];
const SLOTS = range(12).map((k) => MID + (k - 5.5) * (PITCH / 2)), LOW_SLOTS = SLOTS.filter((e) => Math.abs(e - MID) > 3);
const OUTER = COLUMNS.filter((_, k) => k < 8 || k > 13);
const OUT = 0.09;

function base(F: Face, spans: readonly (readonly [number, number])[], open: Hole[], seed: number): RoofPart[] {
  const parts: RoofPart[] = [], beds: CrystalPoint[][] = [], heads: CrystalPoint[][] = [], odd = STONES.map((): CrystalPoint[][] => []);
  const face = (s0: number, s1: number, y0: number, y1: number): CrystalPoint[] => [F.at3(s0, OUT, y0), F.at3(s1, OUT, y0), F.at3(s1, OUT, y1), F.at3(s0, OUT, y1)];
  const lifts = [0, 0.36, 0.76, 1.15, 1.54, STRING];
  for (const [s0, s1] of spans) {
    parts.push(...panel(F, s0, s1, -0.2, STRING, STONE, open.filter((h) => h.at > s0 && h.at < s1), OUT), lay(F, s0, s1, -0.05, 0.13, STRING, R1.y, LEDGE), ...nearOnly([lay(F, s0, s1, 0, 0.1, STRING - 0.03, STRING, DRIP)]));
    lifts.slice(0, -1).forEach((y0, i) => {
      const y1 = lifts[i + 1]!, wide = 1.42, n = Math.ceil((s1 - s0) / wide), shift = i % 2 ? wide / 2 : 0;
      if (i > 0) beds.push(face(s0, s1, y0 - 0.012, y0 + 0.012));
      for (const k of range(n)) {
        const a = s0 + shift + k * wide, b = Math.min(a + wide, s1);
        if (b - a < 0.2 || (y0 < BASEMENT && open.some((h) => h.at + h.width / 2 > a && h.at - h.width / 2 < b && h.y0 < y1 - 0.05 && h.y1 > y0 + 0.05))) continue;
        heads.push(face(a - 0.01, a + 0.01, y0, y1));
        const q = chance(k + i * 71, seed), t = q < 0.16 ? 0 : q < 0.36 ? 1 : q < 0.48 ? 2 : -1;
        if (t >= 0) odd[t]!.push(face(a + 0.012, b - 0.012, y0 + 0.012, y1 - 0.012));
      }
    });
  }
  const clear = beds.flatMap((f) => (open.some((h) => h.y1 > f[0]![1] + 0.02 && h.y0 < f[0]![1]) ? [] : [f]));
  for (const f of clear) parts.push({ type: 'scoreLines', faces: [f], dir: 'courses', pitch: 99, start: f[0]![1] + 0.012, width: 0.016, out: 0.014, colour: JOINT });
  parts.push({ type: 'scoreLines', faces: heads, dir: 'ribs', pitch: 99, width: 0.014, out: 0.014, colour: JOINT });
  odd.forEach((faces, i) => { if (faces.length) parts.push({ type: 'scoreLines', faces, dir: 'ribs', pitch: 99, width: 1.396, out: 0.008, colour: STONES[i]! }); });
  return parts;
}

function front(P: Panes, B: Panes): RoofPart[] {
  const F = SOUTH;
  OUTER.forEach((e, k) => { metalWindow(P, F, onS(e), R1.y, WIDE, R1.h, 2, TALL, k, { sill: false }); metalWindow(P, F, onS(e), R2.y, WIDE, R2.h, 2, TALL, k + 30); });
  LOW_SLOTS.forEach((e, k) => metalWindow(P, F, onS(e), R1.y, SLOT, R1.h, 1, TALL, k + 60, { sill: false }));
  SLOTS.forEach((e, k) => metalWindow(P, F, onS(e), R2.y, SLOT, R2.h, 1, TALL, k + 70));
  [R3, R4, R5].forEach((r, i) => COLUMNS.forEach((e, k) => metalWindow(P, F, onS(e), r.y, WIDE, r.h, 2, SQUARE, k + 100 + i * 30)));
  const low = [...OUTER.map((e) => [e, WIDE] as const), ...LOW_SLOTS.map((e) => [e, SLOT] as const)];
  low.forEach(([e, w], k) => metalWindow(B, F, onS(e), 0.05, w, BASEMENT - 0.05, w > 1 ? 2 : 1, [], k + 200, { sill: false, glass: '#23292b' }));
  return base(F, [[-0.09, onS(DOOR.w) - 0.22], [onS(DOOR.e) + 0.22, F.length + 0.09]], low.map(([e, w]): Hole => ({ at: onS(e), width: w, y0: 0.05, y1: BASEMENT })), 3);
}

function back(P: Panes, B: Panes): RoofPart[] {
  const F = NORTH, free = (e: number, top: number): boolean => e < SIDE.w - 0.9 || e > LINK.e + 0.9 || top > 12.5;
  const cols = COLUMNS.filter((_, k) => k !== 10);
  ROWS.forEach((r, i) => cols.forEach((e, k) => { if (free(e, r.y)) metalWindow(P, F, onN(e), r.y, WIDE, r.h, 2, i < 2 ? TALL : SQUARE, k + 300 + i * 30, { sill: i > 0 }); }));
  const low = cols.filter((e) => free(e, 0));
  low.forEach((e, k) => metalWindow(B, F, onN(e), 0.05, WIDE, BASEMENT - 0.05, 2, [], k + 470, { sill: false, glass: '#23292b' }));
  return base(F, [[-0.09, onN(LINK.e)], [onN(SIDE.w), F.length + 0.09]], low.map((e): Hole => ({ at: onN(e), width: WIDE, y0: 0.05, y1: BASEMENT })), 5);
}

function westEnd(P: Panes): RoofPart[] {
  const F = WEST_END, cols = [-4.28, -1.86, 0.56], parts: RoofPart[] = [], fine: RoofPart[] = [], d0 = onW(WEST.n), d1 = onW(WEST.s);
  cols.forEach((s, k) => { metalWindow(P, F, onW(s), R2.y, WIDE, R2.h, 2, TALL, k + 400); [R3, R4, R5].forEach((r, i) => metalWindow(P, F, onW(s), r.y, WIDE, r.h, 2, SQUARE, k + 410 + i * 10)); });
  metalWindow(P, F, onW(-4.2), R1.y, 1.1, 1.7, 2, [0.25], 440, { sill: false }); metalWindow(P, F, onW(0.5), R1.y, 1.1, 1.7, 2, [0.25], 441, { sill: false });
  parts.push(...base(F, [[-0.09, d0 - 0.16], [d1 + 0.16, F.length + 0.09]], [], 7));
  parts.push(lay(F, d0 - 0.17, d0 + 0.02, -0.05, 0.13, 0, WEST.head + 0.16, CASE), patch(F, d0 - 0.03, d1 + 0.03, WEST.head + 0.16, 5.66), lay(F, d1 - 0.02, d1 + 0.17, -0.05, 0.13, 0, WEST.head + 0.16, CASE), lay(F, d0 - 0.17, d1 + 0.17, -0.05, 0.13, WEST.head - 0.02, WEST.head + 0.16, CASE));
  parts.push(box(W, WEST.n - 0.05, WEST.back, WEST.n + 0.05, 0, WEST.head, STUCCO), box(W, WEST.s - 0.05, WEST.back, WEST.s + 0.05, 0, WEST.head, STUCCO), box(W + 0.02, WEST.n, WEST.back, WEST.s, WEST.head - 0.04, WEST.head + 0.02, '#aba0a2'));
  const D = gridWall([WEST.back, WEST.n], [WEST.back, WEST.s], [0, 0]);
  parts.push(lay(D, 0, D.length, -0.05, 0.05, WEST.top - 0.05, WEST.head, BRONZE), { type: 'stripWindows', windows: [{ left: D.at(0.35, 0.06), right: D.at(1.6, 0.06), y: WEST.top + 0.05, height: 2.1, lights: [1] }], bar: 0.12, deep: 0.05, out: 0.02, colour: FRAME });
  const { out, n, landing, run, top } = WEST;
  parts.push(box(out, n - 0.37, W + 0.02, landing, 0, top, CONCRETE), box(W, WEST.n, WEST.back + 0.02, WEST.s, 0, top, CONCRETE), ...[0.45, 0.3, 0.15].map((y, i) => box(out, landing - 0.15, W - 0.02, landing + (i + 1) * run, 0, y, CONCRETE)));
  parts.push(...railWest());
  fine.push(lay(F, onW(8.33), onW(8.43), 0, 0.12, 1.1, SLAB.brick, '#6d5a4a'), lay(F, onW(0.1), onW(0.6), 0, 0.07, 3.92, 4.5, SHADE), lay(F, onW(-7.75), onW(-7.5), 0, 0.08, 3.3, 3.7, SHADE));
  for (const [s, y] of [[5.4, 4.3], [-6.1, 4.3], [-2, 3.62]] as const) fine.push(lay(F, onW(s) - 0.14, onW(s) + 0.14, 0, 0.26, y, y + 0.26, '#4a443c'), lay(F, onW(s) - 0.1, onW(s) + 0.1, 0.2, 0.28, y + 0.03, y + 0.17, '#d9d2bf'));
  fine.push(lay(F, onW(7.0), onW(7.35), 0.08, 0.11, 1.25, 1.75, '#dcdbd6'), lay(F, onW(8.95), onW(9.25), 0.08, 0.13, 0.75, 1.0, '#8d3b30'), lay(F, onW(8.95), onW(9.3), 0.08, 0.12, 0.4, 0.68, '#3d3833'));
  for (const y of [0.35, 0.95]) fine.push(lay(F, onW(6.45), onW(8.4), 0.1, 0.17, y, y + 0.07, '#5a544b'));
  for (const s of [6.5, 7.2, 7.75, 8.36]) fine.push(lay(F, onW(s) - 0.035, onW(s) + 0.035, 0.1, 0.17, 0.05, s > 8 ? 1.2 : 1, '#5a544b'));
  fine.push(lay(F, onW(6.6), onW(7.05), 0.12, 0.42, 0.45, 0.9, '#7f8079'), lay(F, F.length - 0.35, F.length + 0.15, 0.02, 0.14, 5.2, 5.4, '#d6d7d3'), lay(F, F.length - 0.05, F.length + 0.45, 0.1, 0.24, 5.24, 5.38, '#d6d7d3'));
  parts.push(...[6.6, 7.45, 8.5].map((s) => box(W - 1.25, s - 0.09, W - 1.07, s + 0.09, -0.2, 1.1, '#c8a24a')), box(W + 0.6, S + 0.55, W + 0.78, S + 0.73, -0.2, 0.95, IRON));
  return [...parts, ...nearOnly(fine)];
}
function railWest(): RoofPart[] {
  const F = gridWall([WEST.out, N], [WEST.out, S], [0, 0]), y = WEST.top, a = onW(WEST.n - 0.3), b = onW(WEST.landing), c = b + 3 * WEST.run, high = 0.92, parts: RoofPart[] = [], fine: RoofPart[] = [];
  parts.push(lay(F, a, b, -0.09, -0.045, y + high - 0.04, y + high, IRON));
  parts.push({ type: 'crystal', colour: IRON, corners: [-0.09, -0.045].flatMap((t) => [F.at3(b, t, y + high - 0.04), F.at3(b, t, y + high), F.at3(c, t, high - 0.04), F.at3(c, t, high)]) });
  for (const k of range(20)) { const s = a + ((c - a) * k) / 19, floor = s < b ? y : Math.max(0, y - ((s - b) / (c - b)) * y); fine.push(lay(F, s - 0.012, s + 0.012, -0.08, -0.055, floor, floor + high - 0.02, IRON)); }
  return [...parts, ...nearOnly(fine)];
}

function eastEnd(P: Panes): RoofPart[] {
  const F = EAST_END, fine: RoofPart[] = [];
  ROWS.forEach((r, i) => [-6.9, -3.9].forEach((s, k) => metalWindow(P, F, onE(s), r.y, WIDE, r.h, 2, i < 2 ? TALL : SQUARE, k + 500 + i * 7, { sill: i > 0 })));
  fine.push(lay(F, -0.45, 0.05, 0.1, 0.24, 5.22, 5.38, '#d6d7d3'), lay(F, -0.1, 0.3, 0.02, 0.16, 5.18, 5.42, '#d6d7d3'));
  return [...base(F, [[-0.09, onE(PORCH.doors)], [onE(TOWER.n), F.length + 0.09]], [], 9), ...nearOnly(fine)];
}

function wing(P: Panes): RoofPart[] {
  const parts: RoofPart[] = [], fine: RoofPart[] = [];
  const west = gridWall([WING.w, WING.n], [WING.w, WING.s], [5, -16]), east = gridWall([WING.e, WING.s], [WING.e, WING.n], [5, -16]);
  for (const [F, c] of [[west, 2.45], [east, 1.75]] as const) {
    parts.push(lay(F, c - 1.28, c - 1.06, -0.05, 0.14, 0, 11.75, CASE), lay(F, c + 1.06, c + 1.28, -0.05, 0.14, 0, 11.75, CASE), lay(F, c - 1.28, c + 1.28, -0.05, 0.14, 11.55, 11.8, CASE), lay(F, c - 1.1, c + 1.1, -0.05, 0.12, 4.15, 4.75, CASE));
    for (const k of range(3)) {
      const s = c + (k - 1) * 0.71;
      parts.push({ ...F.solid(archOutline(s, 4.75, 0.6, 11.15, 0.3, 4), -0.05, 0.06, BRONZE), glass: '#3a4650', bands: [{ from: F.at3(s, 0.06, 4.8), to: F.at3(s, 0.06, 11.44), width: 0.54 }] });
      fine.push(...[6, 7.3, 8.6, 9.9, 11.1].map((y) => lay(F, s - 0.3, s + 0.3, 0, 0.12, y, y + 0.05, BRONZE)));
    }
    for (const k of [-0.355, 0.355]) parts.push(lay(F, c + k - 0.055, c + k + 0.055, -0.05, 0.14, 4.7, 11.6, CASE));
    parts.push(lay(F, c - 1.06, c + 1.06, -0.05, 0.05, 0, 4.15, F === west ? '#5b4439' : '#6b5546'));
    if (F === west) fine.push(lay(F, c - 0.95, c + 0.95, 0, 0.09, 0.05, 2.35, '#463a33'), lay(F, c - 0.02, c + 0.02, 0, 0.11, 0.05, 2.35, SHADE));
  }
  const side = gridWall([SIDE.w, WING.s], [SIDE.w, N], [5, -12]);
  for (const s of [1.9, 3.9]) metalWindow(P, side, s, 4.3, 1, 1.5, 2, [0.25], 520 + s);
  parts.push(...panel(side, 0, side.length, -0.2, 2.9, STONE, [{ at: 1.5, width: 1, y0: 0, y1: 2.15 }, { at: 3.7, width: 2.1, y0: 0.75, y1: 2.15 }], 0.08), lay(side, 0, side.length, -0.05, 0.13, 2.9, 3.03, LEDGE));
  P.list.push({ left: side.at(1, 0.03), right: side.at(2, 0.03), y: 0.02, height: 2.13, lights: [1], glass: '#2b3331' });
  metalWindow(P, side, 3.7, 0.75, 2.1, 1.4, 3, [], 530, { sill: false });
  return [...parts, ...nearOnly(fine)];
}

export function walls(): RoofPart[] {
  const P: Panes = { list: [], fine: [] }, B: Panes = { list: [], fine: [] };
  const parts = [...front(P, B), ...back(P, B), ...westEnd(P), ...eastEnd(P), ...wing(P)], F = SOUTH, fine: RoofPart[] = [];
  for (const e of [-25.6, -13.1, 12.1, 24.6]) fine.push(lay(F, onS(e) - 0.16, onS(e) + 0.16, OUT, OUT + 0.02, 1.2, 1.7, '#dcdbd6'), lay(F, onS(e) - 0.1, onS(e) + 0.1, OUT + 0.012, OUT + 0.027, 1.45, 1.6, '#9a6a62'));
  for (const e of [-21.6, 17.6]) fine.push(lay(F, onS(e) - 0.13, onS(e) + 0.13, 0, 0.3, 5.05, 5.3, SHADE));
  for (const e of [MID - 1.45, MID + 1.45]) fine.push(lay(F, onS(e) - 0.05, onS(e) + 0.05, 0, 0.3, 6.5, 6.62, '#d8d8d4'), lay(F, onS(e) - 0.09, onS(e) + 0.09, 0, 0.06, 6.42, 6.7, '#c7c6c0'));
  fine.push(lay(F, onS(MID) - 0.08, onS(MID) + 0.08, 0, 0.2, 6.45, 6.62, '#4a443c'), lay(F, onS(-3.95), onS(-3.78), 0, 0.2, 4.2, 4.34, '#d0d0cb'));
  return [...parts, ...windowParts(P), { type: 'stripWindows', windows: B.list, bar: 0.05, deep: 0.05, out: 0.012, colour: '#4b463c' }, ...nearOnly(fine)];
}
