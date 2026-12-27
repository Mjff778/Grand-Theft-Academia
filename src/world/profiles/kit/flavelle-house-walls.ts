import type { RoofPart } from '../../appearance/profile.ts';
import { ANNEX, BAY, BOW, CENTRE, DRIVE, erect, ev, HEEL, KNEE, LAWN, LOBBY, MAIN, RANGE, rect, side, STAIR, WING, type AB, type Side } from './flavelle-house-plan.ts';
import { bar, box, column, COPPER, course, CREAM, DARK, disc, DOOR, entablature, fence, flat, forward, GLASS, GREEN, halfRound, hull, IRON, LEAD, ORDER, pilaster, pipe, prism, quoins, range, SASH, SASHES, SHADE, SLATE, STONE, WHITE, WORN, type Look, type P3, type Pt } from './flavelle-house-pieces.ts';
import { lettering, textWidth } from './lettering.ts';
import { nearOnly } from './near-only.ts';
import { ringStones, type Face } from './stonework.ts';

const w: Record<'wingW' | 'wingE' | 'wingN' | 'knee' | 'mainN' | 'mainE' | 'gableE' | 'south' | 'rangeS' | 'rangeW' | 'stairN' | 'stairE' | 'stairW', Side> = {
  wingW: side([WING.a0, WING.b0], [WING.a0, RANGE.b0]), wingE: side([WING.a1, KNEE[1]], [WING.a1, WING.b0]), wingN: side([WING.a1, WING.b0], [STAIR.a1, WING.b0]), knee: side(ev(CENTRE.u0, 0.05), KNEE),
  mainN: side(ev(MAIN.u1, 0), ev(CENTRE.u1, 0)), mainE: side(ev(MAIN.u1, MAIN.step), ev(MAIN.u1, 0)), gableE: side(ev(MAIN.gable, MAIN.v1), ev(MAIN.gable, MAIN.step)), south: side(HEEL, ev(MAIN.gable, MAIN.v1)),
  rangeS: side([RANGE.a0, RANGE.b1], HEEL), rangeW: side([RANGE.a0, RANGE.b0], [RANGE.a0, RANGE.b1]),
  stairN: side([STAIR.a1, STAIR.b0], [STAIR.a0, STAIR.b0]), stairE: side([STAIR.a1, WING.b0], [STAIR.a1, STAIR.b0]), stairW: side([STAIR.a0, STAIR.b0], [STAIR.a0, WING.b0]),
};
const add = (q: Side, at: AB, y0: number, y1: number, wide: number, o?: Look): void => SASHES.add(q.F, q.s(at), y0, y1, wide, o);
const EVEN = { long: 0.6, short: 0.6 } as const;
const UP = [5.58, 7.75] as const;
const SASH_UP: Look = { cols: 3, rows: 2, rail: 0.5 };

function windows(): RoofPart[] {
  const rows: [number, number, number, Look][] = [[1.2, 3.1, 1.18, { cols: 3, rows: 2, rail: 0.5 }], [4.25, 5.85, 1.1, { cols: 3, rows: 2, rail: 0.5 }], [7.25, 8.4, 1.06, { cols: 3, rows: 2, rail: 0.5, head: 'none', sill: 'plain' }]];
  for (const [y0, y1, wide, o] of rows) {
    for (const b of [-17.15, -14.27]) add(w.wingW, [WING.a0, b], y0, y1, wide, o);
    for (const b of [-17.12, -14.49]) add(w.wingE, [WING.a1, b], y0, y1, wide, o);
    add(w.wingE, [WING.a1, -11.3], y0, y1, 0.58, { ...o, cols: 2 }); add(w.knee, ev(-6.72, 0.05), y0, y1, 1.08, o);
  }
  add(w.wingW, [WING.a0, -6.75], 0.36, 3.05, 1.0, { cols: 4, rows: 4, mid: true, transom: 0.62, kick: 0.5, sill: 'none' });
  for (const b of [-8.2, -6.5]) add(w.wingW, [WING.a0, b], 5.3, 6.95, 0.98, { cols: 3, rows: 2, rail: 0.5 });
  for (const u of [1.6, 4.35]) { add(w.mainN, ev(u, 0), ...UP, 1.22, SASH_UP); add(w.mainN, ev(u, 0), 0.12, 3.42, 1.42, { cols: 4, rows: 4, mid: true, transom: 1.05, kick: 0.42, sill: 'none' }); }
  for (const u of [7.72, 11.17, 14.62]) add(w.mainN, ev(u, 0), ...UP, 1.22, SASH_UP);
  for (const u of [7.72, 14.62]) add(w.mainN, ev(u, 0), 0.12, 3.42, 1.42, { cols: 4, rows: 4, mid: true, transom: 1.05, kick: 0.42, sill: 'none' });
  add(w.rangeW, [RANGE.a0, 0.8], 5.6, 7.75, 1.2, SASH_UP); add(w.wingW, [WING.a0, -2.3], 5.6, 7.75, 1.1, SASH_UP);
  for (const v of [6.4, 9.6, 12.8]) add(w.gableE, ev(MAIN.gable, v), ...UP, 1.12, SASH_UP);
  add(w.gableE, ev(MAIN.gable, 9.6), 9.75, 10.86, 0.78, { cols: 3, rows: 2, rail: 0.5, head: 'none', sill: 'none' }); for (const v of [8.62, 10.58]) add(w.gableE, ev(MAIN.gable, v), 9.75, 10.72, 0.72, { cols: 2, rows: 3, head: 'none', sill: 'none' });
  for (const a of [-15.6, -11.7]) add(w.rangeS, [a, RANGE.b1], ...UP, 1.15, SASH_UP); add(w.rangeS, [-15.6, RANGE.b1], 0.9, 3.3, 1.2, { cols: 4, rows: 3, rail: 0.5 }); add(w.rangeS, [-7.6, RANGE.b1], ...UP, 1.15, SASH_UP);
  for (const u of [1.8, 4.6, 7.45]) { add(w.south, ev(u, 15.2), ...UP, 1.15, SASH_UP); add(w.south, ev(u, 15.2), 0.9, 3.3, 1.2, { cols: 4, rows: 3, rail: 0.5 }); }
  const gn = side([WING.a1, WING.b0], [WING.a0, WING.b0]); for (const d of [-2.35, 2.35]) add(gn, [WING.mid + d, WING.b0], 9.75, 10.45, 0.95, { cols: 4, rows: 2, head: 'none', sill: 'plain' });
  add(w.wingN, [-5.5, WING.b0], 4.3, 5.9, 1.05, { cols: 3, rows: 2, rail: 0.5 }); add(w.wingN, [-5.5, WING.b0], 1.2, 3.1, 1.05, { cols: 3, rows: 2, rail: 0.5 });
  add(w.stairN, [-12.6, STAIR.b0], 3.4, 5.1, 1.1, { cols: 3, rows: 2, rail: 0.5 });
  const N = w.wingN.F, X = w.stairE.F, x = w.stairE.s([STAIR.a1, -21.35]);
  return [
    course([[WING.a1, KNEE[1]], [WING.a1, WING.b0], [STAIR.a1, WING.b0]], 6.86, 7.04, 0.05, STONE), course([[WING.a0, WING.b0], [WING.a0, BOW[0]![1]]], 6.86, 7.04, 0.05, STONE), course([ev(CENTRE.u0, 0.05), KNEE], 6.86, 7.04, 0.05, STONE),
    course([[STAIR.a1, WING.b0], [STAIR.a1, STAIR.b0], [STAIR.a0, STAIR.b0], [STAIR.a0, WING.b0]], 6.86, 7.02, 0.04, STONE),
    ...quoins(w.wingW.F, 0, 1, 3.3, 6.7, EVEN), ...quoins(w.wingE.F, w.wingE.F.length, -1, 0.5, 8.4, EVEN), ...quoins(N, 0, 1, 0.5, 8.4, EVEN), ...quoins(w.mainE.F, w.mainE.F.length, -1, 0.5, 7.3, EVEN), ...quoins(w.gableE.F, w.gableE.F.length, -1, 5.3, 7.9, EVEN), ...quoins(w.gableE.F, 0, 1, 5.3, 7.9, EVEN),
    ...halfRound(w.gableE.F, w.gableE.s(ev(MAIN.gable, 9.6)), 10.88, 0.39, 0.39, { bars: 'fan', deep: 0.2 }), ...(() => { const G = w.gableE.F, m = w.gableE.s(ev(MAIN.gable, 9.6)); return [bar(G, m - 1.45, m + 1.45, 9.6, 9.75, 0.13, WORN), ...[-1, 1].map((k) => bar(G, Math.min(m + k * 0.4, m + k * 1.42), Math.max(m + k * 0.4, m + k * 1.42), 10.72, 10.9, 0.06, STONE))]; })(),
    ...pipe(w.wingW.F, w.wingW.s([WING.a0, -13.15]), 0.2, 8.5), ...pipe(w.wingE.F, 0.25, 0.2, 8.5), ...pipe(w.mainN.F, w.mainN.s(ev(0.32, 0)), 0.2, 8.3), ...pipe(w.mainE.F, w.mainE.s(ev(MAIN.u1, 0.45)), 3.0, 7.4),
    bar(X, x - 0.95, x + 0.95, 0.03, 2.35, 0.07, DARK), bar(X, x - 1.05, x + 1.05, 2.35, 2.62, 0.08, STONE),
    ...nearOnly([bar(X, x - 0.012, x + 0.012, 0.05, 2.3, 0.08, '#15171a'), ...[-1, 1].flatMap((k) => [bar(X, x + k * 0.47 - 0.24, x + k * 0.47 + 0.24, 1.2, 2.05, 0.078, '#3d444b'), bar(X, x + k * 0.12 - 0.02, x + k * 0.12 + 0.02, 0.9, 1.2, 0.13, '#8d9294')]), bar(X, x - 0.09, x + 0.09, 2.72, 2.98, 0.2, '#d8cfae'), bar(X, x - 0.12, x + 0.12, 2.98, 3.03, 0.23, DARK)]),
    course([[STAIR.a1, WING.b0], [STAIR.a1, STAIR.b0], [STAIR.a0, STAIR.b0], [STAIR.a0, WING.b0]], 8.32, 8.52, 0.1, WHITE), course([[STAIR.a1, WING.b0], [STAIR.a1, STAIR.b0], [STAIR.a0, STAIR.b0], [STAIR.a0, WING.b0]], 8.52, 8.76, 0.28, WHITE),
  ];
}

function bow(): RoofPart[] {
  const faces = BOW.slice(1).map((q, i) => side(BOW[i]!, q).F);
  faces.forEach((F, i) => { const c = F.length / 2, wide = i === 1 ? 0.98 : 0.74; SASHES.add(F, c, 1.05, 3.1, wide, { cols: i === 1 ? 3 : 2, rows: 2, rail: 0.5 }); SASHES.add(F, c, 5.3, 7.05, wide, { cols: i === 1 ? 3 : 2, rows: 2, rail: 0.5, head: 'none' }); });
  const south = BAY.map(([u, v]) => ev(u, v)), F = side(south[1]!, south[2]!).F;
  for (const s of [0.85, F.length - 0.85]) { SASHES.add(F, s, 0.9, 3.3, 1.0, { cols: 3, rows: 2, rail: 0.5 }); SASHES.add(F, s, 5.58, 7.4, 1.0, { cols: 3, rows: 2, rail: 0.5, head: 'none' }); }
  return [
    course(BOW, 4.9, 5.14, 0.05, STONE), course(BOW, 7.08, 7.3, 0.05, STONE), course(BOW, 7.62, 7.78, 0.1, WHITE), course(BOW, 7.78, 8.06, 0.3, WHITE), course(BOW, 8.06, 8.14, 0.36, LEAD), prism(BOW, 7.98, 8.12, LEAD),
    course(south, 7.8, 8.3, 0.2, WHITE),
  ];
}

function oriel(): RoofPart[] {
  const at = (g: number): AB[] => [ev(MAIN.u1 - 0.1, 3.55 + g), ev(17.62 + g, 3.05 + g * 0.6), ev(17.62 + g, 1.45 - g * 0.6), ev(MAIN.u1 - 0.1, 0.95 - g)], p = at(0), ring = (g: number, y: number): P3[] => at(g).map(([a, b]) => [a, b, y]);
  p.slice(1).forEach((q, i) => { const F = side(p[i]!, q).F, two = i === 1; SASHES.add(F, F.length / 2 + (i === 0 ? 0.06 : i === 2 ? -0.06 : 0), 5.35, 7.2, two ? 1.36 : 0.66, { cols: two ? 4 : 2, rows: 4, mid: two, head: 'none', sill: 'none' }); });
  return [
    prism(p, 4.8, 7.42, WHITE), hull(WHITE, ...ring(0.1, 4.95), ...ring(0.1, 4.82), ...ring(-0.02, 4.6)), hull(WHITE, ...ring(-0.04, 4.62), ...ring(-0.12, 4.38), ...ring(-0.42, 4.12)), hull(WHITE, ...ring(0.05, 7.3), ...ring(0.2, 7.42), ...ring(0.2, 7.52)),
    hull(SLATE, ...ring(0.22, 7.52), ...at(0.22).slice(0, 1).map(([a, b]): P3 => [a, b, 8.05]), ...at(0.22).slice(3).map(([a, b]): P3 => [a, b, 8.05]), ...at(-0.3).slice(1, 3).map(([a, b]): P3 => [a, b, 7.9])),
  ];
}

function frontDoor(): RoofPart[] {
  const F = w.mainN.F, c = w.mainN.s(ev(DRIVE.mid, 0)), k2 = [-1, 1] as const, at = (k: number, p: number, q: number): [number, number] => [Math.min(c + k * p, c + k * q), Math.max(c + k * p, c + k * q)];
  const arc = (r: number, q: number): Pt => [c + r * Math.cos(q), 3.12 + r * Math.sin(q)], L = textWidth('FLAVELLE HOUSE', 0.15), PANEL = '#4c251b', CARVED = '#a8977a', LIGHT = '#c4b491';
  const sideLight = (k: number): RoofPart[] => { const [l, r] = at(k, 0.72, 1.12); return [bar(F, l, r, 0.62, 2.55, 0.062, GLASS), bar(F, (l + r) / 2 - 0.014, (l + r) / 2 + 0.014, 0.62, 2.55, 0.075, BARSW), ...range(5).map((i) => bar(F, l, r, 0.62 + (i + 1) * 0.32, 0.645 + (i + 1) * 0.32, 0.075, BARSW))]; };
  return [
    bar(F, c - 1.36, c + 1.36, 0, 3.4, 0.05, WHITE), bar(F, c - 0.5, c + 0.5, 0.04, 2.55, 0.08, DOOR), bar(F, c - 1.2, c + 1.2, 2.82, 3.24, 0.065, '#23272b'), bar(F, c - 1.32, c + 1.32, 2.6, 2.76, 0.17, WHITE), bar(F, c - 1.36, c + 1.36, 3.28, 3.44, 0.12, WHITE),
    ...nearOnly([
      ...lettering(F, c - L / 2, 2.955, 0.15, 'FLAVELLE HOUSE', '#d8d2c0', { t: 0.03, deep: 0.06, bold: 0.17 }),
      ...k2.flatMap((k) => sideLight(k)), bar(F, c - 0.47, c + 0.47, 0.06, 0.3, 0.09, '#8d9294'),
      ...k2.flatMap((k) => [[0.38, 0.95], [1.05, 1.85], [1.95, 2.42]].flatMap(([y0, y1]) => [bar(F, ...at(k, 0.07, 0.42), y0!, y1!, 0.088, PANEL), bar(F, ...at(k, 0.11, 0.38), y0! + 0.04, y1! - 0.04, 0.1, DOOR)])), bar(F, c + 0.4, c + 0.45, 1.0, 1.3, 0.13, '#b9a26a'),
      ...k2.flatMap((k) => [0.61, 1.24].flatMap((d) => [F.solid(box(c + k * d - 0.07, c + k * d + 0.07, 0.3, 2.42), 0.04, 0.11, WHITE), F.solid(box(c + k * d - 0.045, c + k * d + 0.045, 0.3, 2.42), 0.1, 0.14, WHITE), bar(F, c + k * d - 0.1, c + k * d + 0.1, 0.04, 0.3, 0.16, WHITE), bar(F, c + k * d - 0.11, c + k * d + 0.11, 2.45, 2.6, 0.16, WHITE), ...[-0.08, 0.08].map((e) => F.solid(disc(c + k * d + e, 2.45, 0.05, 6), 0.05, 0.17, WHITE))])),
    ]),
    ...k2.flatMap((k) => [bar(F, ...at(k, 1.36, 1.76), 0, 3.42, 0.1, STONE), ...range(6).map((i) => bar(F, ...at(k, 1.36, i % 2 ? 1.78 : 1.86), 0.05 + i * 0.57, 0.42 + i * 0.57, 0.19, i % 2 ? CARVED : STONE)), bar(F, ...at(k, 1.36, 1.8), 3.2, 3.42, 0.22, STONE)]),
    bar(F, c - 1.8, c + 1.8, 3.42, 3.68, 0.14, STONE), bar(F, c - 1.86, c + 1.86, 3.68, 3.78, 0.24, STONE), bar(F, c - 1.98, c + 1.98, 3.78, 3.9, 0.38, STONE), ...nearOnly(range(19).map((i) => bar(F, c - 1.77 + i * 0.19, c - 1.67 + i * 0.19, 3.7, 3.78, 0.3, STONE))),
    F.solid([...range(9).map((i) => arc(1.2, Math.PI * (0.22 + (0.56 * i) / 8)))], -0.05, 0.1, CARVED), ...range(8).map((i) => { const q = (n: number): number => Math.PI * (0.2 + (0.6 * n) / 8); return F.solid([arc(1.2, q(i)), arc(1.37, q(i)), arc(1.37, q(i + 1)), arc(1.2, q(i + 1))], -0.05, 0.36, STONE); }),
    ...nearOnly([
      F.solid([[c - 0.27, 4.3], [c - 0.24, 3.92], [c, 3.72], [c + 0.24, 3.92], [c + 0.27, 4.3], [c + 0.1, 4.38], [c - 0.1, 4.38]], 0.05, 0.3, LIGHT), F.solid([[c - 0.19, 4.24], [c - 0.17, 3.96], [c, 3.81], [c + 0.17, 3.96], [c + 0.19, 4.24]], 0.28, 0.34, CARVED), bar(F, c - 0.03, c + 0.03, 3.95, 4.2, 0.37, LIGHT), F.solid(disc(c, 4.23, 0.055, 6), 0.3, 0.38, LIGHT),
      ...k2.flatMap((k) => [...range(4).map((i) => { const q = 0.35 + i * 0.32, p: Pt = [c + k * (0.3 + 0.16 * i), 3.86 + 0.05 * i]; return F.solid([[p[0], p[1]], [p[0] + k * 0.08, p[1] - 0.06], [p[0] + k * (0.08 + 0.26 * Math.cos(q)), p[1] + 0.26 * Math.sin(q)], [p[0] + k * 0.2 * Math.cos(q), p[1] + 0.3 * Math.sin(q)]], 0.08, 0.24 - i * 0.03, i % 2 ? CARVED : LIGHT); }), F.solid(disc(c + k * 0.36, 3.99, 0.1), 0.1, 0.3, LIGHT), F.solid(disc(c + k * 0.2, 4.41, 0.07), 0.1, 0.32, LIGHT)]),
      F.solid(disc(c, 4.45, 0.12), 0.1, 0.42, LIGHT),
    ]),
    ...k2.flatMap((k) => { const [l, r] = at(k, 2.1, 2.38), m = (l + r) / 2; return [bar(F, l, r, 2.72, 3.3, 0.42, '#d9cfa8', 0.14), ...nearOnly([...[[l - 0.02, l + 0.02], [r - 0.02, r + 0.02]].flatMap(([p, q]) => [[0.12, 0.17], [0.39, 0.44]].map(([t0, t1]) => F.solid(box(p!, q!, 2.68, 3.34), t0!, t1!, GREEN))), F.solid(box(l - 0.04, r + 0.04, 2.62, 2.72), 0.1, 0.46, GREEN), hull0(F, m, 0.28, 3.3, 3.58), F.solid(box(m - 0.03, m + 0.03, 3.4, 3.72), 0.02, 0.3, GREEN)])]; }),
    ...nearOnly([bar(F, c + 1.95, c + 2.13, 1.25, 1.55, 0.06, '#7d8284'), bar(F, c - 2.15, c - 1.95, 1.35, 1.7, 0.04, '#d9d6cb')]),
  ];
}
const BARSW = '#dcd9cf';
const hull0 = (F: Face, s: number, t: number, y0: number, y1: number): RoofPart & { type: 'crystal' } => ({ type: 'crystal', colour: GREEN, corners: [F.at3(s - 0.19, t - 0.19, y0), F.at3(s + 0.19, t - 0.19, y0), F.at3(s + 0.19, t + 0.19, y0), F.at3(s - 0.19, t + 0.19, y0), F.at3(s - 0.04, t - 0.04, y1), F.at3(s + 0.04, t + 0.04, y1), F.at3(s + 0.04, t - 0.04, y1), F.at3(s - 0.04, t + 0.04, y1)] });

const CEILING = 8.36, OAK = '#46322a', OAK_DEEP = '#38271f';
function porticoes(): RoofPart[] {
  const eastP = (u0: number, v0: number) => (d: number, e: number, y: number): P3 => { const [a, b] = ev(u0 - d, v0 - e); return [a, b, y]; }, westP = (a0: number, b0: number) => (d: number, e: number, y: number): P3 => [a0 - e, b0 + d, y];
  const g = 0.42, [u0, u1] = [DRIVE.cols[0] - g, DRIVE.cols[3] + g], v = DRIVE.v - g, a = LAWN.a - g, [b0, b1] = [LAWN.cols[0] - g, LAWN.cols[3] + g];
  const n = w.mainN, wW = w.wingW, F = w.rangeW.F, back = (b: number): number => w.rangeW.s([RANGE.a0, b]), roofSide = (path: AB[]): RoofPart[] => entablature(path);
  for (const b of [0.5, 4.65]) SASHES.add(F, back(b), LAWN.floor + 0.03, 3.05, 1.36, { cols: 4, rows: 4, mid: true, transom: 0.45, kick: 0.45, head: 'none', sill: 'none' });
  const dark = wW.s([WING.a0, -2.27]), W = wW.F, SILL = '#8d877b', FOOT = LAWN.floor + 0.26, seat = (G: Face, l: number, r: number): RoofPart => bar(G, l, r, LAWN.floor - 0.02, FOOT, 0.05, SILL);
  return [
    ...DRIVE.cols.flatMap((u) => column(eastP(u, DRIVE.v), 0)), ...[DRIVE.cols[0], DRIVE.cols[3]].flatMap((u) => pilaster(n.F, n.s(ev(u, 0)), 0, 0.62)),
    ...LAWN.cols.flatMap((b) => column(westP(LAWN.a, b), LAWN.floor)), ...column(westP(LAWN.second, LAWN.cols[0]), LAWN.floor), ...pilaster(wW.F, wW.s([WING.a0, LAWN.cols[0]]), LAWN.floor, 0.35),
    seat(F, 0.02, back(0.5) - 0.7), seat(F, back(0.5) + 0.7, back(4.65) - 0.7), seat(F, back(4.65) + 0.7, F.length - 0.02), seat(W, wW.s([WING.a0, -4.2]), dark - 0.64), seat(W, dark + 0.64, W.length - 0.02),
    ...roofSide([ev(u1, 0.05), ev(u1, v), ev(u0, v), ev(u0, 0.05)]), ...roofSide([[WING.a0 + 0.05, b0], [a, b0], [a, b1], [RANGE.a0 + 0.05, b1]]),
    prism(erect(u0 + 0.28, v + 0.28, u1 - 0.28, 0.05), CEILING, 9.05, CREAM), prism(rect(a + 0.28, b0 + 0.28, RANGE.a0 + 0.05, b1 - 0.28), CEILING, 9.05, CREAM), prism(rect(RANGE.a0, b0 + 0.28, WING.a0 + 0.05, RANGE.b0 + 0.05), CEILING, 9.05, CREAM),
    ...[0.5, 4.65].flatMap((b) => { const s = back(b); return [...ringStones(F, s, 1.56, 3.22, SHADE, { deep: 0.24, out: 0.03, k: 8, rise: 0.72 }), ...nearOnly([F.solid([[s - 0.1, 3.9], [s + 0.1, 3.9], [s + 0.15, 4.32], [s - 0.15, 4.32]], -0.05, 0.1, STONE), ...[-1, 1].map((k) => bar(F, s + k * 0.98 - 0.22, s + k * 0.98 + 0.22, 3.05, 3.24, 0.07, STONE))])]; }),
    ...halfRound(W, dark, 2.75, 0.62, 0.62, { bars: 'fan', ring: SHADE }), bar(W, dark - 0.62, dark + 0.62, LAWN.floor + 0.02, 2.75, 0.06, OAK), bar(W, dark - 0.02, dark + 0.02, LAWN.floor + 0.04, 2.72, 0.075, '#241a15'), ...nearOnly([-1, 1].flatMap((k) => ([[0.55, 0.85, OAK_DEEP], [0.95, 1.5, GLASS], [1.62, 2.25, GLASS], [2.35, 2.62, OAK_DEEP]] as const).map(([y0, y1, c]) => bar(W, dark + k * 0.31 - 0.19, dark + k * 0.31 + 0.19, y0, y1, 0.075, c)))),
  ];
}

function centrepiece(): RoofPart[] {
  const S = side(ev(CENTRE.u1, CENTRE.v), ev(CENTRE.u0, CENTRE.v)), F = S.F, c = S.s(ev(CENTRE.mid, CENTRE.v)), L = F.length, CARVED = '#a8977a';
  const round: AB[] = [ev(0, 0), ev(0, CENTRE.v), ev(CENTRE.u0, CENTRE.v), ev(CENTRE.u0, 0.05)], all = (y0: number, y1: number, out: number, colour = STONE): RoofPart => course(round, y0, y1, out, colour);
  SASHES.add(F, c, 1.0, 2.42, 1.35, { cols: 4, rows: 2, rail: 0.5 }); for (const k of [-1, 1]) SASHES.add(F, c + k * 1.78, 1.0, 2.42, 0.66, { cols: 2, rows: 2, rail: 0.5 });
  SASHES.add(F, c, 3.95, 6.72, 1.75, { cols: 4, rows: 4, mid: true, transom: 0.95, kick: 0.45, head: 'none', sill: 'none' });
  const floor = 3.84, out = 0.92, W = 1.6, pil = (s: number): RoofPart[] => { const G = F; return [
    bar(G, s - 0.23, s + 0.23, 4.72, 8.02, 0.13, STONE), bar(G, s - 0.29, s + 0.29, 4.6, 4.74, 0.2, STONE), bar(G, s - 0.26, s + 0.26, 4.74, 4.84, 0.17, STONE), bar(G, s - 0.27, s + 0.27, 8.2, 8.32, 0.22, STONE),
    ...nearOnly([bar(G, s - 0.24, s + 0.24, 7.96, 8.02, 0.16, STONE), bar(G, s - 0.24, s + 0.24, 8.02, 8.2, 0.17, CARVED), ...[-1, 1].map((e) => G.solid(disc(s + e * 0.21, 8.1, 0.1), -0.02, 0.24, STONE)), G.solid(disc(s, 8.12, 0.05, 6), 0.1, 0.23, STONE)])]; };
  const E = side(ev(0, 0), ev(0, CENTRE.v)).F, Q = side(ev(CENTRE.u0, CENTRE.v), ev(CENTRE.u0, 0.05)).F;
  const at = (s: number, t: number, y: number): P3 => { const [x, , z] = F.at3(s, t, y), q = (16.46 * Math.PI) / 180; return [x * Math.cos(q) - z * Math.sin(q), x * Math.sin(q) + z * Math.cos(q), y]; };
  return [
    { type: 'scoreLines', faces: [flat(F, box(0, L, 0.3, 3.7)), flat(E, box(0, E.length, 0.3, 3.7)), flat(Q, box(0, Q.length, 0.3, 3.7))], dir: 'courses', pitch: 0.42, width: 0.05, out: 0.008, colour: SHADE },
    all(3.62, 3.84, 0.07), all(4.2, 4.34, 0.1), all(4.34, 4.6, 0.04), all(8.32, 8.5, 0.1), all(8.5, 8.82, 0.05), all(8.82, 8.94, 0.18), all(8.94, 9.15, 0.36, WHITE),
    ...[0.62, L - 0.62].flatMap((s) => [bar(F, s - 0.6, s + 0.6, 8.32, 8.5, 0.24, STONE), bar(F, s - 0.58, s + 0.58, 8.5, 8.82, 0.2, STONE), bar(F, s - 0.62, s + 0.62, 8.82, 8.94, 0.3, STONE), bar(F, s - 0.6, s + 0.6, 4.2, 4.6, 0.2, STONE)]),
    ...[0.32, 0.92, L - 0.92, L - 0.32].flatMap((s) => pil(s)), bar(E, E.length - 0.6, E.length - 0.12, 4.6, 8.3, 0.1, STONE), bar(Q, 0.12, 0.6, 4.6, 8.3, 0.1, STONE), ...quoins(E, 0, 1, 4.7, 8.2, { long: 0.7, short: 0.45, pitch: 0.55, colour: STONE }), ...quoins(Q, Q.length, -1, 4.7, 8.2, { long: 0.7, short: 0.45, pitch: 0.55, colour: STONE }),
    ...halfRound(F, c, 6.72, 0.875, 0.875, { bars: 'fan', deep: 0.27, t: 0.04 }), ...[-1, 1].flatMap((k) => [bar(F, c + k * 1.03 - 0.17, c + k * 1.03 + 0.17, 6.5, 6.72, 0.12, STONE), bar(F, c + k * 1.0 - 0.13, c + k * 1.0 + 0.13, 3.95, 6.5, 0.05, STONE)]),
    bar(F, c - W, c + W, floor - 0.12, floor, out, STONE), bar(F, c - W + 0.08, c + W - 0.08, floor - 0.22, floor - 0.12, out - 0.1, CARVED),
    ...[-1, 1].flatMap((k) => { const s = c + k * 1.12; return [hull(STONE, ...[-0.14, 0.14].flatMap((d) => [at(s + d, 0, 3.62), at(s + d, 0, 3.0), at(s + d, 0.16, 2.98), at(s + d, 0.42, 3.3), at(s + d, 0.72, 3.46), at(s + d, 0.74, 3.62)])), ...nearOnly([F.solid(disc(s, 3.12, 0.13), 0, 0.24, CARVED)])]; }),
    ...fence([at(c - W + 0.05, 0.03, floor), at(c - W + 0.05, out - 0.06, floor), at(c + W - 0.05, out - 0.06, floor), at(c + W - 0.05, 0.03, floor)].map(([a, b, y]) => [a, b, y] as const), 0.92, IRON, { pitch: 0.12, foot: 0.08 }),
    ...nearOnly([...[-W + 0.05, -0.55, 0.55, W - 0.05].flatMap((d) => [bar(forward(F, out - 0.06), c + d - 0.03, c + d + 0.03, floor, floor + 1.02, 0.03, IRON, -0.03), forward(F, out - 0.06).solid(disc(c + d, floor + 1.08, 0.055, 6), -0.05, 0.05, IRON)]), ...range(4).map((i) => forward(F, out - 0.06).solid(disc(c + (i - 1.5) * 0.24, floor + 0.5, 0.1), -0.012, 0.012, IRON))]),
  ];
}

function eastWing(): RoofPart[] {
  const A = ANNEX, round: AB[] = [ev(A.u0, A.v1), ev(A.u1, A.v1), ev(A.u1, A.v0), ev(A.u0, A.v0)], n = side(round[2]!, round[3]!), e = side(round[1]!, round[2]!), s = side(round[0]!, round[1]!), out: RoofPart[] = [];
  const arched = (F: Face, at: number, r: number): void => {
    SASHES.add(F, at, 1.12, 3.16, 2 * r, { cols: 6, rows: 3, mid: true, transom: 0.72, head: 'none', sill: 'plain' });
    out.push(...halfRound(F, at, 3.2, r, r, { bars: 'fan', deep: 0.3 }));
  };
  const row = (F: Face, mids: readonly number[], r: number): void => {
    for (const m of mids) arched(F, m, r);
    const ends = [mids[0]! - (mids[1]! - mids[0]!), ...mids, mids.at(-1)! + (mids[1]! - mids[0]!)];
    out.push(...nearOnly(ends.slice(1).map((q, i) => { const p = ends[i]!, l = Math.max(0.02, p + r + 0.02), k = Math.min(F.length - 0.02, q - r - 0.02); return bar(F, l, k, 3.0, 3.22, 0.09, STONE); })));
  };
  row(n.F, [26.35, 24.6, 22.85, 21.1].map((u) => n.s(ev(u, A.v0))), 0.64); row(e.F, [12.95, 10.48, 8.01, 5.54].map((v) => e.s(ev(A.u1, v))), 0.7); row(s.F, [18.65, 21.1, 23.55, 26].map((u) => s.s(ev(u, A.v1))), 0.7);
  const lobby: AB[] = [ev(LOBBY.u1, LOBBY.v1), ev(LOBBY.u1, LOBBY.v0), ev(MAIN.u1, LOBBY.v0)], ln = side(lobby[1]!, lobby[2]!), le = side(lobby[0]!, lobby[1]!), d = le.s(ev(LOBBY.u1, 2.95));
  SASHES.add(ln.F, ln.s(ev(18.6, LOBBY.v0)), 1.3, 2.12, 0.86, { cols: 4, rows: 2, rail: 0.5, cap: 0.32 });
  SASHES.add(le.F, d, 0.05, 2.25, 0.95, { cols: 3, rows: 4, kick: 0.7, head: 'flat', sill: 'none' });
  return [
    ...out, course(round, 0.85, 1.0, 0.07, WORN), course(round, 4.3, 4.42, 0.08, WHITE), course(round, 4.42, 4.5, 0.2, WHITE), course(round, 4.5, 4.62, 0.3, WHITE), course(round, 5.05, 5.24, 0.06, '#5d5248', undefined, { depth: 0.42 }),
    course(lobby, 2.66, 2.8, 0.08, STONE), course(lobby, 2.8, 2.98, 0.16, WORN),
    ...(() => { const F = side(ev(20.0, 2.0), ev(18.95, 2.0)).F; return [bar(F, 0, 0.98, 2.98, 3.7, 0.02, '#d9d9d3', -0.34), ...nearOnly([F.solid(disc(0.42, 3.34, 0.29, 12), 0, 0.035, '#3a3d40'), F.solid(disc(0.42, 3.34, 0.1, 8), 0, 0.05, '#8b8e90')])]; })(),
    ...nearOnly([bar(ln.F, ln.F.length - 0.5, ln.F.length - 0.36, 0.2, 2.6, 0.1, '#5b4035')]),
  ];
}
function eaves(): RoofPart[] {
  const plain = (path: AB[]): RoofPart[] => [course(path, 8.5, 8.68, 0.07, WHITE), course(path, 8.68, 8.92, 0.2, WHITE), course(path, 8.92, 9.13, 0.46, WHITE), course(path, 9.05, 9.17, 0.53, COPPER)];
  return [
    ...plain([[WING.a0 + 1.1, WING.b0], [WING.a0, WING.b0], [WING.a0, -12.45]]), ...plain([[WING.a0, -9.75], [WING.a0, -5.9]]), ...plain([ev(CENTRE.u0 - 0.3, 0.05), KNEE, [WING.a1, WING.b0], [WING.a1 - 1.1, WING.b0]]),
    ...entablature([ev(5, 0), ev(0.3, 0)], 8.0, ORDER.cornice, 0.5, { low: false }), ...entablature([ev(MAIN.gable, MAIN.step + 1.3), ev(MAIN.gable, MAIN.step), ev(MAIN.u1 + 0.02, MAIN.step), ev(MAIN.u1, 0.3)], 8.0, ORDER.cornice, 0.5, { low: false }),
    ...plain([[RANGE.a0 + 0.2, RANGE.b1], HEEL, ev(11, MAIN.v1)]), ...entablature([ev(16.7, MAIN.v1), ev(MAIN.gable, MAIN.v1), ev(MAIN.gable, MAIN.v1 - 1.3)], 8.0, ORDER.cornice, 0.5, { low: false }),
  ];
}
export const walls = (): RoofPart[] => [...windows(), ...bow(), ...oriel(), ...frontDoor(), ...porticoes(), ...centrepiece(), ...eastWing(), ...eaves()];
