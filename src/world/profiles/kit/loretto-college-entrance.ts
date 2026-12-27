import type { CrystalPoint } from '../../appearance/parts/crystal.ts';
import type { RoofPart } from '../../appearance/profile.ts';
import { lettering, textWidth } from './lettering.ts';
import { at, at3, BY_GARDEN, BY_WALL, DOOR, flight, FRONT_ARC, gridWall, LANDING, MID, PAD, PORCH, RISER, SLAB, TOWER, type ES } from './loretto-college-plan.ts';
import { bar, box, bush, CASE, chance, CONCRETE, COPPER, DARK_GLASS, FASCIA, FRAME, GRANITE, hull, IRON, lay, patch, rail, range, rock, SHADE, STUCCO, YELLOW } from './loretto-college-pieces.ts';
import { onS, SOUTH } from './loretto-college-walls.ts';
import { nearOnly } from './near-only.ts';

const { s: S, e: E } = SLAB, GOLD = '#b08a3c', SEAL = '#b9bdb6', NAVY = '#20294f';

function doorCase(): RoofPart[] {
  const F = SOUTH, l = onS(DOOR.w), r = onS(DOOR.e), b = 0.25, y = DOOR.head;
  const above = patch(F, l - 0.03, r + 0.03, y + b, 5.66);
  const roll = [[0, -0.05], [0, 0.17], [0.07, 0.28], [0.17, 0.3], [0.25, 0.2], [0.25, -0.05]] as const;
  const jamb = (s: number, way: number): RoofPart => ({ type: 'crystal', colour: CASE, corners: [LANDING - 0.02, y + b].flatMap((v) => roll.map(([a, t]): CrystalPoint => F.at3(s + way * a, t, v))) });
  return [
    above, jamb(l - b, 1), jamb(r + b, -1),
    { type: 'crystal', colour: CASE, corners: [l - b, r + b].flatMap((s) => roll.map(([a, t]): CrystalPoint => F.at3(s, t, y + b - a))) },
    lay(F, l - b - 0.04, r + b + 0.04, -0.03, 0.24, y + b, y + b + 0.05, COPPER),
    ...nearOnly([lay(F, l - b + 0.02, r + b - 0.02, 0.2, 0.305, y + b - 0.07, y + b, COPPER)]),
    lay(F, l - b, l, -0.05, 0.16, 0, LANDING, CASE), lay(F, r, r + b, -0.05, 0.16, 0, LANDING, CASE),
  ];
}

function recess(): RoofPart[] {
  const { w, e, back, head } = DOOR, y = LANDING, parts: RoofPart[] = [], fine: RoofPart[] = [], c = (w + e) / 2;
  parts.push(box(w - 0.06, back, w + 0.06, S + 0.02, y - 0.1, head, CASE), box(e - 0.06, back, e + 0.06, S + 0.02, y - 0.1, head, CASE), box(w, back, e, S - 0.02, head - 0.05, head + 0.03, '#b6a9ac'));
  for (const v of range(4)) for (const [a, b] of [[w + 0.05, w + 0.085], [e - 0.085, e - 0.05]] as const) fine.push(box(a, back + 0.16, b, S - 0.12, y + 0.12 + v * 0.74, y + 0.76 + v * 0.74, '#a69f8e'));
  fine.push(box(c - 1.5, back + 0.35, c + 1.5, S - 0.3, head - 0.075, head - 0.04, '#bfb2b4'));
  const F = gridWall([w + 0.06, back], [e - 0.06, back], [0, 0]), L = F.length, m = L / 2, door = 0.94, over = 3.42;
  parts.push({ type: 'stripWindows', bar: 0.07, deep: 0.12, out: 0.05, colour: FRAME, glass: DARK_GLASS, windows: [
    { left: F.at(0, 0), right: F.at(m - door, 0), y, height: over - y }, { left: F.at(m - door, 0), right: F.at(m + door, 0), y, height: over - y, lights: [1, 1] }, { left: F.at(m + door, 0), right: F.at(L, 0), y, height: over - y },
    { left: F.at(0, 0), right: F.at(L, 0), y: over, height: head - 0.05 - over, lights: [m - door, 2 * door, m - door] },
  ] });
  for (const [a, b] of [[m - door + 0.04, m - 0.02], [m + 0.02, m + door - 0.04]] as const) fine.push(lay(F, a, b, 0, 0.14, y + 0.03, y + 0.17, FRAME), lay(F, a, b, 0, 0.14, over - 0.16, over - 0.03, FRAME), lay(F, a, a + 0.08, 0, 0.14, y, over - 0.04, FRAME), lay(F, b - 0.08, b, 0, 0.14, y, over - 0.04, FRAME));
  fine.push(lay(F, m - 0.13, m - 0.08, 0.1, 0.22, y + 0.85, y + 1.3, '#8a7a55'), lay(F, m + 0.08, m + 0.13, 0.1, 0.22, y + 0.85, y + 1.3, '#8a7a55'));
  const size = 0.115, o = { bold: 0.22, t: 0.05, deep: 0.06 }, ly = 3.8, left = textWidth('LORETTO', size), seven = m - 0.13;
  fine.push(...lettering(F, m - 0.17 - left, ly, size, 'LORETTO', GOLD, o), ...lettering(F, m + 0.18, ly, size, 'COLLEGE', GOLD, o), ...lettering(F, m + 0.01, ly - 0.03, 0.17, '0', GOLD, o));
  fine.push(lay(F, seven, seven + 0.12, 0.05, 0.11, ly + 0.11, ly + 0.14, GOLD), F.solid([[seven + 0.09, ly + 0.12], [seven + 0.12, ly + 0.12], [seven + 0.06, ly - 0.03], [seven + 0.03, ly - 0.03]], 0.05, 0.11, GOLD));
  for (const s of [(m - door) / 2, L - (m - door) / 2]) {
    const ring = (y0: number, r: number, n: number, from: number, to: number): void => { fine.push(...range(n).map((i) => { const a = from + ((to - from) * i) / n, b = from + ((to - from) * (i + 1)) / n, p = (q: number, g: number): [number, number] => [s + Math.cos(q) * g, y0 + Math.sin(q) * g]; return F.solid([p(a, r), p(b, r), p(b, r + 0.045), p(a, r + 0.045)], 0.05, 0.085, SEAL); })); };
    ring(2.83, 0.2, 14, 0, Math.PI * 2);
    fine.push(lay(F, s - 0.09, s + 0.09, 0.05, 0.085, 2.85, 2.95, SEAL), F.solid([[s - 0.09, 2.82], [s + 0.09, 2.82], [s, 2.69]], 0.05, 0.085, SEAL));
    ring(2.14, 0.2, 10, Math.PI * 0.4, Math.PI * 1.7);
    fine.push(lay(F, s - 0.1, s + 0.44, 0.05, 0.085, 2.15, 2.23, SEAL), lay(F, s - 0.02, s + 0.3, 0.05, 0.085, 2.04, 2.09, SEAL));
  }
  return [...parts, ...nearOnly(fine)];
}

function dressings(): RoofPart[] {
  const F = SOUTH, fine: RoofPart[] = [], parts: RoofPart[] = [];
  for (const e of [-3.44, 1.86]) {
    const s = onS(e);
    parts.push(lay(F, s - 0.065, s + 0.065, 0.04, 0.17, 2.92, 4.02, '#d9cfa6'));
    fine.push(lay(F, s - 0.09, s + 0.09, 0, 0.21, 4.02, 4.13, SHADE), lay(F, s - 0.09, s + 0.09, 0, 0.21, 2.8, 2.92, SHADE), lay(F, s - 0.08, s + 0.08, 0.02, 0.19, 3.44, 3.49, SHADE), lay(F, s - 0.09, s - 0.065, 0, 0.12, 2.9, 4.05, SHADE), lay(F, s + 0.065, s + 0.09, 0, 0.12, 2.9, 4.05, SHADE));
  }
  const c = onS(-0.79);
  parts.push(lay(F, c - 0.3, c + 0.3, 0, 0.07, 4.9, 5.47, '#bdb4a3'));
  for (const [u, a, b] of [[c - 0.135, '#4f749f', '#d3d2ca'], [c + 0.135, '#cfcdc5', '#9c4c45']] as const) {
    fine.push(F.solid([[u - 0.105, 5.3], [u + 0.105, 5.3], [u + 0.105, 5.1], [u, 4.97], [u - 0.105, 5.1]], 0.05, 0.095, a), lay(F, u - 0.1, u - 0.005, 0.08, 0.115, 5.2, 5.29, b), lay(F, u + 0.005, u + 0.1, 0.08, 0.115, 5.09, 5.19, b), lay(F, u - 0.06, u + 0.06, 0.05, 0.1, 5.33, 5.4, '#a08d58'));
  }
  const a = onS(-5.1), b = onS(3.45);
  parts.push(lay(F, a - 0.29, a + 0.29, 0.03, 0.1, 2.4, 4.14, NAVY), lay(F, b - 0.27, b + 0.27, 0.03, 0.1, 2.35, 4.14, '#b9bcc0'));
  fine.push(lay(F, a - 0.31, a + 0.31, 0, 0.13, 4.12, 4.16, IRON), lay(F, b - 0.29, b + 0.29, 0, 0.13, 4.12, 4.16, IRON), lay(F, a - 0.2, a + 0.2, 0.08, 0.12, 3.05, 3.13, '#d8d3c0'), lay(F, a - 0.13, a + 0.13, 0.08, 0.12, 2.92, 2.98, '#d8d3c0'), F.solid(range(8).map((i): [number, number] => [a + 0.15 * Math.cos((i * Math.PI) / 4), 3.45 + 0.17 * Math.sin((i * Math.PI) / 4)]), 0.08, 0.12, '#b59a63'));
  fine.push(lay(F, b - 0.15, b + 0.1, 0.08, 0.12, 3.62, 4.02, '#33363b'), lay(F, b - 0.08, b + 0.04, 0.09, 0.14, 3.68, 3.9, '#d5d3cf'), F.solid([[b - 0.25, 3.62], [b + 0.2, 3.62], [b + 0.25, 3.05], [b - 0.25, 3.05]], 0.08, 0.12, '#e2e3e3'), F.solid([[b - 0.2, 3.05], [b + 0.12, 3.05], [b + 0.25, 2.38], [b - 0.05, 2.38]], 0.08, 0.12, '#3a3d42'));
  return [...parts, ...nearOnly(fine)];
}

const beside = ([a, b]: ES, side: number): ES => [MID + side * a, b];
function steps(): RoofPart[] {
  const parts: RoofPart[] = [], fine: RoofPart[] = [], ring = (p: readonly ES[]) => p.map((q) => at(...q));
  parts.push(box(-7, S - 0.05, 5.35, 14.1, -0.2, PAD, CONCRETE));
  fine.push(box(-6.9, 13.98, -4.9, 14.12, -0.05, PAD + 0.008, YELLOW), box(3.4, 13.98, 5.25, 14.12, -0.05, PAD + 0.008, YELLOW));
  for (const side of [1, -1]) {
    for (const k of range(6)) parts.push({ type: 'block', outline: ring(flight(k, side, 0)), y: 0, height: PAD + (k + 1) * RISER, colour: GRANITE });
    for (const k of range(7)) {
      const a = beside(BY_WALL[k]!, side), b = beside(BY_GARDEN[k]!, side), y = PAD + (k + 1) * RISER, l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = [(b[1] - a[1]) / l, -(b[0] - a[0]) / l].map((q) => q * (side > 0 ? 1 : -1));
      fine.push(hull([[-0.075, a], [0.012, a], [-0.075, b], [0.012, b]].flatMap(([d, p]) => [y - 0.05, y + 0.006].map((v) => { const q = p as ES; return at3(q[0] + n[0]! * (d as number), v, q[1] + n[1]! * (d as number)); })), YELLOW));
    }
  }
  const { w, e, back } = DOOR;
  parts.push({ type: 'block', outline: ring([[w, back - 0.05], [e, back - 0.05], [e, 10.05], [MID + 2.65, 10.2], ...FRONT_ARC.map((p) => beside(p, 1)), [MID - 2.65, 10.2], [w, 10.05]]), y: 0, height: LANDING, colour: GRANITE });
  const tread = (k: number): number => PAD + (k + 1) * RISER, inner = (p: ES, side: number, d: number): ES => beside([p[0] + d, p[1]], side);
  for (const side of [1, -1]) parts.push(...rail([[...beside([2.5, 10.12], side), LANDING] as const, ...range(7).map((i) => 6 - i).map((k) => [...inner(BY_WALL[k]!, side, -0.06), tread(k)] as const)], 0.92, 0.14));
  const up = range(6).map((k) => ({ p: BY_GARDEN[k]!, y: tread(k) })), path = [
    ...up.map(({ p, y }) => [...beside([p[0] + 0.03, p[1] - 0.1], -1), y] as const), ...[...FRONT_ARC].reverse().map((p) => [...beside([p[0], p[1] - 0.09], 1), LANDING] as const), ...[...up].reverse().map(({ p, y }) => [...beside([p[0] + 0.03, p[1] - 0.1], 1), y] as const)];
  parts.push(...rail(path, 0.92, 0.14));
  for (const t of [-1.62, 1.66]) {
    const c: ES = [MID + t, 9.72], disc = (r: number, y: number): CrystalPoint[] => range(10).map((i) => at3(c[0] + r * Math.cos((i * Math.PI) / 5), y, c[1] + r * Math.sin((i * Math.PI) / 5)));
    parts.push(hull([...disc(0.27, LANDING), ...disc(0.47, LANDING + 0.22), ...disc(0.56, LANDING + 0.47)], '#b7b3aa'));
    fine.push(...range(7).map((i) => bush(c[0] + 0.3 * Math.cos(i * 0.9), c[1] + 0.3 * Math.sin(i * 0.9), LANDING + 0.45, 0.17, 0.2, i + 7, ['#445129', '#a19ea1', '#655460'][i % 3]!)));
  }
  return [...parts, ...nearOnly(fine)];
}

function rockery(): RoofPart[] {
  const arc = [...BY_GARDEN.slice(0, 6), ...FRONT_ARC, ...BY_GARDEN.slice(0, 6).map(([a, b]): ES => [-a, b])], fine: RoofPart[] = [], parts: RoofPart[] = [];
  const high = (a: number): number => 0.92 - Math.max(0, Math.abs(a) - 1.2) * 0.32, GREY = ['#6f6a5f', '#605d54', '#7b7569', '#696357'];
  parts.push(hull([...arc.map(([a, b]) => at3(MID + a * 0.95, high(a), b + 0.14)), ...arc.map(([a, b]) => at3(MID + a * 0.95, 0, b + 0.14)), ...[-3.1, 3.1].flatMap((a) => [at3(MID + a, 0, 13.7), at3(MID + a, 0.2, 13.7)]), at3(MID - 1.5, 0.42, 13.7), at3(MID + 1.5, 0.42, 13.7)], '#463c2e'));
  const stones: readonly (readonly [t: number, s: number, a: number, b: number, h: number])[] = [
    [-2.75, 13.55, 0.95, 0.6, 0.62], [-1.75, 13.62, 1.15, 0.65, 0.72], [-0.55, 13.65, 1.2, 0.6, 0.5], [0.55, 13.66, 1, 0.55, 0.42], [1.5, 13.6, 1.05, 0.6, 0.55], [2.6, 13.6, 1.25, 0.55, 0.5],
    [-1.5, 12.95, 0.8, 0.6, 1.12], [-0.3, 13.05, 0.9, 0.5, 0.95], [0.9, 12.95, 0.8, 0.5, 0.98], [1.9, 13.1, 0.8, 0.5, 0.85],
  ];
  stones.forEach(([t, s, a, b, h], i) => parts.push(rock([MID + t, s], a, b, h, 0, i + 3, GREY[i % 4]!)));
  parts.push(hull([[-0.24, -0.14, 0.5], [0.26, -0.12, 0.5], [0.22, 0.16, 0.5], [-0.2, 0.16, 0.5], [-0.16, -0.1, 1.95], [0.1, -0.08, 2.1], [0.14, 0.1, 1.82], [-0.12, 0.1, 1.7], [0.24, 0, 1.5]].map(([a, b, y]) => at3(MID - 1.02 + a!, y!, 12.8 + b!)), '#6b675c'));
  const MOSS = ['#4a4a2a', '#7f8878', '#414c2a', '#8b9384', '#4f5230', '#7f8878', '#565b34', '#3f4a28', '#8b9384', '#7a5668', '#4a4a2a', '#83403a'];
  fine.push(...range(84).map((i) => { const t = -2.9 + 5.8 * chance(i, 3), v = chance(i, 4), y = high(t) * (1 - v * 0.55); return bush(MID + t, 12.65 + Math.max(0, Math.abs(t) - 1.2) * 0.35 + v * 0.85, y - 0.05, 0.2 + 0.16 * chance(i, 5), 0.1 + 0.1 * chance(i, 6), i, MOSS[i % 12]!); }));
  return [...parts, ...nearOnly(fine)];
}

function porch(): RoofPart[] {
  const { w, e, front, doors, clear, top } = PORCH, F = gridWall([E, doors], [TOWER.e, doors], [30, 0]), parts: RoofPart[] = [], fine: RoofPart[] = [];
  parts.push(box(w, TOWER.s - 0.1, e, front + 0.15, clear, top, '#a8aaa8'), box(w + 0.06, TOWER.s - 0.1, e - 0.06, front + 0.09, top, top + 0.06, FASCIA), box(w + 0.1, doors - 0.1, e - 0.1, front + 0.05, clear - 0.03, clear + 0.02, '#8f8a80'));
  parts.push(box(33.98, TOWER.s, 34.46, front - 0.55, -0.2, clear, STUCCO), lay(F, 0, F.length, -0.06, 0.04, 0, clear, '#5b4d40'));
  parts.push({ type: 'stripWindows', bar: 0.09, deep: 0.1, out: 0.055, colour: '#665843', glass: '#3d4a4c', windows: [{ left: F.at(0.3, 0), right: F.at(2.2, 0), y: 0.03, height: 2.07, lights: [1, 1] }] });
  fine.push(...[[0.38, 1.2], [1.3, 2.12]].map(([a, b]) => lay(F, a!, b!, 0.05, 0.13, 0.95, 1.01, '#b3b1a8')), lay(F, 2.27, 2.5, 0.03, 0.07, 1.9, 2.05, '#8f3230'), lay(F, 2.33, 2.42, 0.03, 0.08, 1, 1.1, '#bdb9ae'), box(32.35, 8.4, 32.7, 8.75, clear - 0.09, clear - 0.02, '#e6dcb8'));
  fine.push(lay(SOUTH, onS(30.62), onS(30.74), 0.09, 0.21, 0.15, clear + 0.2, '#4d4339'));
  parts.push(box(34.62, 8.6, 35.2, 9.6, -0.2, 0.62, '#2d3033'), hull(range(8).flatMap((i) => [0, 1.1, 1.22].map((y, k) => at3(33.95 + (k === 2 ? 0.09 : 0.17) * Math.cos((i * Math.PI) / 4), y - 0.05, 10.9 + (k === 2 ? 0.09 : 0.17) * Math.sin((i * Math.PI) / 4)))), '#8c867a'));
  fine.push(...range(3).map((i) => bush(34.9, 8.8 + i * 0.3, 0.55, 0.22, 0.3, i, '#6a4a40')));
  return [...parts, ...nearOnly(fine)];
}

function railings(): RoofPart[] {
  const parts: RoofPart[] = [], s = 11.05;
  for (const [a, b] of [[-28, -6.3], [4.6, 30.35]] as const) {
    parts.push(box(a - 0.1, s - 0.12, b + 0.1, s + 0.12, -0.2, 0.14, CONCRETE), ...rail([[a, s, 0.14], [b, s, 0.14]], 0.86, 0.17, { r: 0.018 }));
    for (const e of [a, b]) parts.push(...rail([[e, s, 0.14], [e, S + 0.1, 0.02]], 0.86, 0.17, { r: 0.018 }));
  }
  parts.push(hull(range(8).flatMap((i) => [[0.19, 0.05], [0.25, 0.8], [0.12, 0.98]].map(([r, y]) => at3(-6.75 + r! * Math.cos((i * Math.PI) / 4), y!, 11.75 + r! * Math.sin((i * Math.PI) / 4)))), '#2c2d2f'));
  parts.push(...nearOnly([bar([-6.75, 11.75, 0.78], [-6.75, 11.75, 0.84], 0.2, '#454648')]));
  return parts;
}

export const entrance = (): RoofPart[] => [...doorCase(), ...recess(), ...dressings(), ...steps(), ...rockery(), ...porch(), ...railings()];
