import type { BuildingProfile, LocalXZ, RoofPart } from '../appearance/profile.ts';
import type { CrystalPoint } from '../appearance/parts/crystal.ts';
import { lettering, textWidth } from './kit/lettering.ts';
import { nearOnly } from './kit/near-only.ts';
import { PAVILIONS, PIECES, PORCH, rect, uv } from './kit/koffler-plan.ts';
import { archOutline, circle, corbels, face, loft, ringStones, type Face } from './kit/stonework.ts';


const BUFF = '#b5a682', SOOTY = '#857b69', MORTAR = '#90866e';
const STONE = '#b8af9b', PALE = '#c9c1af', WORN = '#8f8675';
const SASH = '#453229', STEEL = '#5a564c', GLASS = '#37424a', COPPER = '#7fa08e', IRON = '#1d2023', DOOR = '#4c2c26', GLOBE = '#efece2';
const FLAT = '#83857f', TIN = '#d9dbd7', STEP = '#aaa294', BLUE = '#2b62b5', WHITE = '#eceae4', CLAY = '#c4a083';

const plan = (u0: number, v0: number, u1: number, v1: number): LocalXZ[] => rect(u0, v0, u1, v1).map(([u, v]) => uv(u, v));
const box = (u0: number, v0: number, u1: number, v1: number, y0: number, y1: number, colour: string): RoofPart => ({ type: 'block', outline: plan(u0, v0, u1, v1), y: y0, height: y1 - y0, colour });
const p3 = (u: number, v: number, y: number): CrystalPoint => { const [x, z] = uv(u, v); return [x, y, z]; };
const S = (v: number): Face => face(uv(0, v), uv(100, v), uv(0, v - 10)), N = (v: number): Face => face(uv(0, v), uv(100, v), uv(0, v + 10));
const E = (u: number): Face => face(uv(u, 0), uv(u, 100), uv(u - 10, 0)), W = (u: number): Face => face(uv(u, 0), uv(u, 100), uv(u + 10, 0));
const range = (n: number): number[] => Array.from({ length: n }, (_, i) => i);
const bar = (F: Face, s0: number, s1: number, y0: number, y1: number, out: number, colour: string, t0 = -0.12): RoofPart & { type: 'crystal' } => F.solid([[s0, y0], [s1, y0], [s1, y1], [s0, y1]], t0, out, colour);
const post = (u: number, v: number, r0: number, r1: number, y0: number, y1: number, colour: string, n = 8): RoofPart => loft(circle(uv(u, v), r0, n), y0, circle(uv(u, v), r1, n), y1, colour);

const grid = (F: Face, s: number, y: number, w: number, h: number, cols: number, rows: number, o: { out?: number; frame?: string; gap?: number } = {}): RoofPart => {
  const { out = 0.07, frame = SASH, gap = 0.08 } = o, pw = w / cols, ph = h / rows;
  return { ...bar(F, s - w / 2, s + w / 2, y, y + h, out, frame), glass: GLASS, bands: range(cols * rows).map((i) => { const a = s - w / 2 + ((i % cols) + 0.5) * pw, b = y + Math.floor(i / cols) * ph; return { from: F.at3(a, out, b + gap / 2), to: F.at3(a, out, b + ph - gap / 2), width: pw - gap }; }) };
};
const great = (F: Face, s: number, y: number, w: number, h: number, o: { brick?: string; panel?: boolean; swag?: boolean } = {}): RoofPart[] => {
  const { brick = '#c0b18d', panel = true, swag = false } = o, rise = w * 0.13, spring = y + h - rise, out = 0.07, pw = w / 3, top = y + h;
  const rows: readonly [number, number][] = [[y + 0.08, y + h * 0.36], [y + h * 0.36 + 0.12, y + h * 0.66], [y + h * 0.66 + 0.1, top]];
  return [
    { ...F.solid(archOutline(s, y, w, spring, rise, 6), -0.12, out, SASH), glass: GLASS, bands: range(3).flatMap((c) => rows.map(([a, b]) => ({ from: F.at3(s + (c - 1) * pw, out, a), to: F.at3(s + (c - 1) * pw, out, b), width: pw - 0.1 }))) },
    ...nearOnly([
      ...ringStones(F, s, w, spring, brick, { deep: 0.42, out: 0.12, k: 6, rise }), ...[-1, 1].map((d) => bar(F, s + d * (w / 2 + 0.11) - 0.11, s + d * (w / 2 + 0.11) + 0.11, y, spring, 0.12, brick)),
      ...ringStones(F, s, w - 0.12, spring - 0.05, SASH, { deep: 0.07, out: 0.13, k: 6, rise: rise - 0.03, t0: 0.02 }),
      bar(F, s - w / 2 - 0.32, s + w / 2 + 0.32, y - 0.2, y, 0.26, PALE),
      F.solid([[s - 0.2, top + 0.12], [s + 0.2, top + 0.12], [s + 0.27, top + 0.92], [s - 0.27, top + 0.92]], -0.05, 0.3, PALE), F.solid([[s - 0.3, top + 0.8], [s + 0.3, top + 0.8], [s + 0.3, top + 0.95], [s - 0.3, top + 0.95]], -0.05, 0.36, PALE),
      ...(swag ? [-1, 1].flatMap((d) => [F.solid([[s + d * 0.25, top + 0.55], [s + d * 0.25, top + 0.85], [s + d * 0.75, top + 0.62], [s + d * 0.75, top + 0.42]], -0.05, 0.16, PALE), F.solid([[s + d * 0.72, top + 0.4], [s + d * 0.98, top + 0.62], [s + d * 0.98, top + 0.86], [s + d * 0.72, top + 0.7]], -0.05, 0.18, PALE)])
        : [-1, 1].map((d) => bar(F, s + d * (w / 2 - 0.05) - 0.55, s + d * (w / 2 - 0.05) + 0.55, top + 0.62, top + 0.78, 0.13, WORN))),
      ...(panel ? [bar(F, s - w / 2 - 0.05, s + w / 2 + 0.05, y - 1.1, y - 0.36, 0.06, brick), bar(F, s - w / 2 + 0.12, s + w / 2 - 0.12, y - 0.96, y - 0.5, 0.075, brick)] : []),
    ]),
  ];
};
const slit = (F: Face, s: number, w: number, y0: number, y1: number, out: number): RoofPart => ({ ...bar(F, s - w / 2, s + w / 2, y0, y1, out, SASH), glass: GLASS, bands: [{ from: F.at3(s, out, y0 + 0.07), to: F.at3(s, out, y1 - 0.07), width: w - 0.14 }] });

const joints = (F: Face, s0: number, s1: number, ys: readonly number[], out: number): RoofPart[] => nearOnly(ys.map((y) => bar(F, s0, s1, y - 0.018, y + 0.018, out + 0.006, '#988f7c', out - 0.04)));
const base = (F: Face, s0: number, s1: number, o: { top?: number; out?: number; cap?: boolean; stone?: string } = {}): RoofPart[] => {
  const { top = 4.3, out = 0.14, cap = true, stone = STONE } = o;
  return [
    bar(F, s0, s1, 0, top, out, stone), ...nearOnly([bar(F, s0, s1, 0, 0.62, out + 0.12, stone), bar(F, s0, s1, 0.62, 0.72, out + 0.06, WORN)]), ...joints(F, s0, s1, [1.35, 1.98, 2.6, 3.22, 3.8].filter((y) => y < top - 0.3), out),
    ...(cap ? [bar(F, s0, s1, top - 0.12, top + 0.32, out + 0.16, WORN)] : []),
  ];
};
const capital = (F: Face, s: number, w: number, y: number, h: number, out: number, stone = PALE): RoofPart[] => {
  const a = w / 2, col = (c: number, half: number, y0: number, y1: number, t: number, flare = 0): RoofPart => F.solid([[c - half, y0], [c + half, y0], [c + half + flare, y1], [c - half - flare, y1]], -0.05, t, stone);
  return [
    F.solid([[s - a + 0.03, y], [s + a - 0.03, y], [s + a + 0.12, y + h * 0.86], [s - a - 0.12, y + h * 0.86]], -0.05, out + 0.03, stone), F.solid([[s - a - 0.17, y + h * 0.86], [s + a + 0.17, y + h * 0.86], [s + a + 0.17, y + h], [s - a - 0.17, y + h]], -0.05, out + 0.16, stone),
    ...nearOnly([
      bar(F, s - a - 0.04, s + a + 0.04, y - 0.1, y, out + 0.06, stone), ...[-1, 0, 1].map((k) => col(s + k * w * 0.33, w * 0.12, y, y + h * 0.36, out + 0.09, 0.03)), ...[-0.5, 0.5].map((k) => col(s + k * w * 0.36, w * 0.12, y + h * 0.28, y + h * 0.62, out + 0.12, 0.03)),
      ...[-1, 1].map((d) => F.solid(range(6).map((k): [number, number] => [s + d * a * 0.92 + 0.15 * Math.cos((k * Math.PI) / 3), y + h * 0.74 + 0.15 * Math.sin((k * Math.PI) / 3)]), 0, out + 0.2, stone)), col(s, 0.08, y + h * 0.7, y + h * 0.95, out + 0.2),
    ]),
  ];
};
const pilaster = (F: Face, s: number, w: number, y0: number, y1: number, out: number, shaft: string, o: { h?: number; stone?: string } = {}): RoofPart[] => {
  const { h = 1.1, stone = PALE } = o;
  return [
    bar(F, s - w / 2, s + w / 2, y0, y1 - h, out, shaft), ...capital(F, s, w, y1 - h, h, out, stone),
    ...nearOnly([bar(F, s - w / 2 - 0.12, s + w / 2 + 0.12, y0, y0 + 0.2, out + 0.14, stone), bar(F, s - w / 2 - 0.06, s + w / 2 + 0.06, y0 + 0.2, y0 + 0.36, out + 0.08, stone)]),
  ];
};
const entablature = (F: Face, s0: number, s1: number, y: number, o: { out?: number; reach?: number; h?: number; copper?: boolean; stone?: string; turn0?: number; turn1?: number } = {}): RoofPart[] => {
  const { out = 0.16, reach = 0.8, h = 1.9, copper = false, stone = PALE, turn0 = 0, turn1 = 0 } = o, a0 = s0 - turn0, a1 = s1 + turn1, d0 = y + h * 0.53, c0 = y + h * 0.74;
  return [
    bar(F, s0, s1, y, y + h * 0.24, out, stone), bar(F, a0, a1, c0, y + h * 0.95, out + reach, stone), F.solid([[a0, y + h * 0.95], [a1, y + h * 0.95], [a1, y + h], [a0, y + h]], -0.12, out + reach + 0.1, copper ? COPPER : WORN),
    ...nearOnly([bar(F, s0, s1, y + h * 0.2, y + h * 0.27, out + 0.1, stone), bar(F, s0, s1, d0, d0 + 0.09, out + 0.08, stone)]),
    ...corbels(F, s0 + 0.2, s1 - 0.2, c0 - 0.24, 0.26, 0.24, reach * 0.82, 0.62, stone),
  ];
};

const pavilion = (c: number): RoofPart[] => {
  const F = S(PAVILIONS.face), h = PAVILIONS.half, lo = c < 20 ? -8.4 : c - h, hi = c > 20 ? 48.5 : c + h, half = 5.6, foot = 14.9, rise = 2.9, k = 14;
  const R = (half * half + rise * rise) / (2 * rise), top = (s: number, grow = 0): number => foot + rise - R + Math.sqrt((R + grow) ** 2 - (s - c) ** 2);
  const xs = range(k + 1).map((i) => c - half + (i * 2 * half) / k);
  const ring = (g0: number, g1: number, t0: number, t1: number, colour: string): RoofPart[] => range(k).map((i) => F.solid([[xs[i]!, top(xs[i]!, g0)], [xs[i + 1]!, top(xs[i + 1]!, g0)], [xs[i + 1]!, top(xs[i + 1]!, g1)], [xs[i]!, top(xs[i]!, g1)]], t0, t1, colour));
  return [
    ...[-4.5, -2.75, 2.75, 4.5].flatMap((d) => pilaster(F, c + d, 1.3, 4.6, 12.95, Math.abs(d) > 4 ? 0.22 : 0.3, BUFF)),
    ...[c > 20 ? hi - 0.95 : lo + 0.95].flatMap((s) => [bar(F, s - 0.9, s + 0.9, 4.6, 12.1, 0.14, BUFF), bar(F, s - 0.95, s + 0.95, 12.1, 12.95, 0.24, PALE), ...nearOnly([bar(F, s - 0.98, s + 0.98, 4.6, 4.9, 0.28, PALE), ...range(8).map((i) => bar(F, s - 0.78 + i * 0.2, s - 0.72 + i * 0.2, 12.2, 12.75, 0.26, WORN))])]),
    ...entablature(F, lo - 0.02, hi + 0.02, 12.95, { out: 0.34, reach: 0.72, h: 1.95, turn0: c < 20 ? 0.86 : 0.1, turn1: c > 20 ? 0.86 : 0.1 }), bar(F, lo, hi, 15.5, 15.68, 0.12, PALE, -0.65),
    F.solid([...xs.map((s): [number, number] => [s, top(s)]), [c + half, foot], [c - half, foot]], -0.55, 0.16, BUFF), ...ring(0, 0.42, -0.6, 0.95, PALE), ...nearOnly([...ring(-0.24, 0, -0.1, 0.4, PALE), ...ring(0.42, 0.5, -0.6, 1.05, WORN)]),
    ...nearOnly([F.solid([[c, 15.75], [c + 0.42, 16.3], [c, 16.85], [c - 0.42, 16.3]], 0, 0.24, PALE), ...range(k * 2 - 2).map((i) => { const s = c - half + ((i + 1.5) * half) / k, y = top(s, -0.24); return bar(F, s - 0.1, s + 0.1, y - 0.2, y + 0.06, 0.62, PALE); })]),
    ...base(F, lo, hi), bar(F, c - 5.4, c + 5.4, 0, 4.62, 0.3, STONE),
  ];
};
const greatDoor = (): RoofPart[] => {
  const c = PAVILIONS.east, F = S(PAVILIONS.face), f = PAVILIONS.face, floor = 2.3, r = floor / 15;
  const lamp = (u: number, v: number): RoofPart[] => {
    const y = 2.3, globes = [[0, 0, 2.72], [0.27, 0, 2.42], [-0.27, 0, 2.42], [0, 0.27, 2.42], [0, -0.27, 2.42]] as const;
    return [
      box(u - 0.72, v - 0.72, u + 0.72, v + 0.72, 0, y - 0.12, STONE), box(u - 0.8, v - 0.8, u + 0.8, v + 0.8, y - 0.12, y, PALE),
      ...nearOnly([post(u, v, 0.34, 0.3, y, y + 0.16, IRON), post(u, v, 0.24, 0.13, y + 0.16, y + 0.55, IRON), post(u, v, 0.13, 0.1, y + 0.55, y + 2, IRON), post(u, v, 0.1, 0.2, y + 2, y + 2.2, IRON), post(u, v, 0.05, 0.05, y + 2.1, y + 2.6, IRON),
        ...[0, 1].map((k) => { const [a, b] = k ? [0.03, 0.27] : [0.27, 0.03]; return box(u - a!, v - b!, u + a!, v + b!, y + 2.2, y + 2.26, IRON); }),
        ...globes.flatMap(([a, b, h]) => [post(u + a, v + b, 0.09, 0.155, y + h - 0.15, y + h, GLOBE), post(u + a, v + b, 0.155, 0.09, y + h, y + h + 0.15, GLOBE)])]),
    ];
  };
  const line = (text: string, y: number, size: number): RoofPart[] => lettering(F, c - textWidth(text, size) / 2, y, size, text, '#6e3f30', { t: 0.5, deep: 0.03, bold: 0.18 });
  const rail = (v0: number, y0: number, v1: number, y1: number): RoofPart[] => [{ type: 'crystal', colour: IRON, corners: [[v0, y0], [v1, y1]].flatMap(([v, y]) => [-0.03, 0.03].flatMap((d) => [p3(c + 0.2 + d, v!, y!), p3(c + 0.2 + d, v!, y! + 0.06)])) }, ...[[v0, y0], [v1, y1]].map(([v, y]) => box(c + 0.17, v! - 0.03, c + 0.23, v! + 0.03, y! - 0.95, y!, IRON))];
  return [
    ...[-1, 1].flatMap((d) => [bar(F, c + d * 1.52 - 0.37, c + d * 1.52 + 0.37, floor, 7.15, 0.5, PALE), ...nearOnly([bar(F, c + d * 1.72 - 0.17, c + d * 1.72 + 0.17, floor, 7.75, 0.58, PALE)])]), bar(F, c - 1.89, c + 1.89, 7.1, 7.85, 0.5, PALE),
    F.solid([[c - 0.34, 7], [c + 0.34, 7], [c + 0.5, 8], [c - 0.5, 8]], 0, 0.72, PALE), bar(F, c - 2.6, c + 2.6, 8, 8.35, 0.85, PALE), bar(F, c - 2.8, c + 2.8, 8.35, 8.75, 1.15, WORN),
    { ...bar(F, c - 1.15, c + 1.15, floor, 7.1, 0.34, DOOR), glass: GLASS, bands: [{ from: F.at3(c, 0.34, 5.25), to: F.at3(c, 0.34, 6.9), width: 1.9 }, ...[-1, 1].map((d) => ({ from: F.at3(c + d * 0.5, 0.34, 2.75), to: F.at3(c + d * 0.5, 0.34, 4.6), width: 0.5 }))] },
    ...nearOnly([bar(F, c - 1.15, c + 1.15, 4.85, 5.15, 0.5, DOOR), bar(F, c - 0.03, c + 0.03, floor, 4.85, 0.38, '#2d1a17'), ...lettering(F, c - 0.52, 5.45, 0.34, '2', '#d8c37a', { t: 0.36, deep: 0.04 }), bar(F, c - 0.13, c - 0.07, 5.45, 5.79, 0.4, '#d8c37a', 0.36), ...lettering(F, c + 0.14, 5.45, 0.34, '4', '#d8c37a', { t: 0.36, deep: 0.04 }), ...[-1, 1].map((d) => bar(F, c + d * 0.13 - 0.03, c + d * 0.13 + 0.03, 3.3, 3.75, 0.42, '#b79a55', 0.34))]),
    bar(F, c - 1.62, c + 1.62, 8.75, 10.75, 0.3, PALE), F.solid(archOutline(c, 10.7, 3, 10.75, 0.55, 8), -0.1, 0.34, PALE),
    ...nearOnly([bar(F, c - 1.25, c + 1.25, 9.15, 10.5, 0.48, CLAY), ...[-1, 1].flatMap((d) => [bar(F, c + d * 1.45 - 0.14, c + d * 1.45 + 0.14, 8.9, 10.7, 0.44, PALE), F.solid(range(6).map((k): [number, number] => [c + d * 1.1 + 0.24 * Math.cos((k * Math.PI) / 3), 10.86 + 0.24 * Math.sin((k * Math.PI) / 3)]), 0, 0.48, PALE)]), post(...[c, f + 0.3] as const, 0.18, 0.24, 10.95, 11.4, PALE),
      ...line('KOFFLER', 10.16, 0.2), ...line('STUDENT SERVICES', 9.75, 0.185), ...line('CENTRE', 9.33, 0.2),
      F.solid([[c - 0.2, 11.55], [c + 0.2, 11.55], [c + 0.3, 12.3], [c - 0.3, 12.3]], -0.05, 0.3, PALE), ...[-1, 1].map((d) => F.solid([[c + d * 0.28, 11.95], [c + d * 0.28, 12.25], [c + d * 1.2, 12.15], [c + d * 1.2, 11.8]], -0.05, 0.16, PALE))]),
    slit(F, c - 3.62, 0.34, 5, 6.6, 0.1),
    ...nearOnly([bar(F, c - 3.62, c - 2.12, 2.6, 3.85, 0.36, BLUE, 0.2), ...lettering(F, c - 2.87 - textWidth('BOOK', 0.36) / 2, 3.2, 0.36, 'BOOK', WHITE, { t: 0.36, deep: 0.03, bold: 0.2 }), ...lettering(F, c - 2.87 - textWidth('STORE', 0.32) / 2, 2.72, 0.32, 'STORE', WHITE, { t: 0.36, deep: 0.03, bold: 0.2 })]),
    box(c - 2.9, f, c + 2.9, f + 1, 0, floor, STEP), ...range(6).map((i) => box(c - 2.9, f, c + 2.9, f + 1 + (i + 1) * 0.3, 0, floor - (i + 1) * r, STEP)), box(c - 4.92, f - 0.02, c + 4.92, f + 3.35, 0, 8 * r, STEP),
    ...range(7).map((i) => box(c - 4.92 - (i + 1) * 0.3, f - 0.02, c + 4.92 + (i + 1) * 0.3, f + 3.35 + (i + 1) * 0.29, 0, (7 - i) * r, i % 2 ? STEP : '#a59d8e')),
    ...lamp(c - 4.1, f + 1.2), ...lamp(c + 4.1, f + 1.2), ...nearOnly([...rail(f + 0.9, floor + 0.95, f + 2.9, 2.2), ...rail(f + 2.9, 2.2, f + 5.4, 1.05)]),
  ];
};
const westPavilion = (): RoofPart[] => {
  const c = PAVILIONS.west, F = S(PAVILIONS.face);
  return [
    ...great(F, c, 6.7, 2.2, 4.7, { panel: false, swag: true }), bar(F, c - 1.6, c + 1.6, 5.05, 5.4, 0.95, PALE), bar(F, c - 1.45, c + 1.45, 4.6, 5.05, 0.55, PALE), bar(F, c - 1.5, c + 1.5, 5.4, 6.35, 0.75, PALE, 0.55),
    ...nearOnly([bar(F, c - 1.58, c + 1.58, 6.35, 6.5, 0.85, PALE, 0.45), F.solid([[c - 0.3, 5.5], [c + 0.3, 5.5], [c + 0.5, 5.9], [c + 0.42, 6.55], [c, 6.8], [c - 0.42, 6.55], [c - 0.5, 5.9]], 0.6, 0.92, PALE), F.solid([[c - 0.18, 5.75], [c + 0.18, 5.75], [c + 0.28, 6.1], [c, 6.5], [c - 0.28, 6.1]], 0.6, 0.99, STONE), ...[-1, 1].map((d) => F.solid([[c + d * 1.2 - 0.15, 4], [c + d * 1.2 + 0.15, 4], [c + d * 1.2 + 0.18, 5.05], [c + d * 1.2 - 0.18, 5.05]], 0.1, 0.8, PALE))]),
    ...[-1, 1].map((d) => bar(F, c + d * 0.95 - 0.22, c + d * 0.95 + 0.22, 0, 3.6, 0.5, PALE)), bar(F, c - 1.17, c + 1.17, 3.2, 3.8, 0.5, PALE), { ...bar(F, c - 0.75, c + 0.75, 0.05, 3.2, 0.36, DOOR), glass: GLASS, bands: [{ from: F.at3(c, 0.36, 2.5), to: F.at3(c, 0.36, 3.05), width: 1.2 }, { from: F.at3(c, 0.36, 0.95), to: F.at3(c, 0.36, 2.2), width: 0.6 }] },
    slit(F, c - 3.6, 0.7, 1.4, 3.3, 0.33), slit(F, c + 3.6, 0.7, 1.4, 3.3, 0.33), slit(F, c + 3.62, 0.34, 5, 6.6, 0.1),
    ...nearOnly([bar(F, c + 1.7, c + 2.7, 1.8, 2.8, 0.36, BLUE, 0.2), bar(F, c + 1.85, c + 2.55, 2.15, 2.5, 0.38, WHITE, 0.3)]),
  ];
};
const southRange = (): RoofPart[] => {
  const F = S(PAVILIONS.wall), m = PAVILIONS.middle, lo = PAVILIONS.west + PAVILIONS.half, hi = PAVILIONS.east - PAVILIONS.half, gap = 5.18;
  const end = (T: Face, wall: number): RoofPart[] => {
    const mids = [86.6, 90.8, 95];
    return [
      ...base(T, 82.4, PAVILIONS.face + 0.12), ...mids.flatMap((s) => great(T, s, 6.1, 2, 4.95)), ...mids.map((s) => slit(T, s, 1.2, 1.3, 3.35, 0.19)), ...entablature(T, 82.4, PAVILIONS.face + 0.1, 12.95, { reach: 0.72, h: 1.95, turn1: 0.9 }),
      bar(T, 97.7, PAVILIONS.face, 4.6, 12.1, 0.14, BUFF), bar(T, 97.65, PAVILIONS.face + 0.1, 12.1, 12.95, 0.24, PALE), ...nearOnly([...[84.4, 88.7, 92.9].map((s) => bar(T, s - 0.5, s + 0.5, 4.6, 12.9, 0.09, BUFF)), T.solid([[90.6, 15.35], [91, 15.8], [90.6, 16.25], [90.2, 15.8]], 0, 0.12, PALE)]),
      box(wall - 0.32, 85.7, wall + 0.32, 95.5, 16.45, 16.65, PALE), box(wall - 0.32, 82.4, wall + 0.32, 85.7, 15.55, 15.72, PALE), box(wall - 0.32, 95.5, wall + 0.32, PAVILIONS.face, 15.55, 15.72, PALE),
    ];
  };
  return [
    ...base(F, lo, hi), ...range(6).flatMap((i) => { const s = m + (i - 2.5) * gap; return [...great(F, s, 6.1, 2.1, 4.95, { swag: true }), slit(F, s - 0.95, 0.95, 1.2, 3.4, 0.19), slit(F, s + 0.95, 0.95, 1.2, 3.4, 0.19)]; }),
    ...range(5).flatMap((i) => pilaster(F, m + (i - 2) * gap, 1.15, 4.6, 12.95, 0.2, BUFF)), ...entablature(F, lo, hi, 12.95, { out: 0.24, reach: 0.72, h: 1.95 }), bar(F, lo, hi, 15.5, 15.68, 0.1, PALE, -0.6),
    ...end(E(48.5), 48.25), ...end(W(-8.4), -8.15),
  ];
};

const longWing = (): RoofPart[] => {
  const F = E(48), a = PORCH.v + PORCH.half, b = 82.4, mids = range(7).map((i) => 48.25 + i * 4.93);
  return [
    ...base(F, a, b), ...mids.flatMap((s) => [...great(F, s, 5.75, 2, 2.6), slit(F, s - 0.93, 0.95, 1.35, 3.25, 0.19), slit(F, s + 0.93, 0.95, 1.35, 3.25, 0.19)]),
    ...nearOnly(range(8).map((i) => bar(F, Math.max(a, 45.78 + i * 4.93 - 0.85), Math.min(b, 45.78 + i * 4.93 + 0.85), 4.62, 11.4, 0.08, BUFF))), bar(F, a, b, 10.95, 11.4, 0.08, BUFF), ...entablature(F, a, b, 11.45, { out: 0.14, reach: 0.36, h: 1.5 }),
    box(47.45, a, 48.08, b, 13.95, 14.12, PALE), ...nearOnly(mids.map((s) => bar(F, s - 0.5, s + 0.5, 11.5, 11.85, 0.22, PALE))),
  ];
};
const porch = (): RoofPart[] => {
  const F = E(PORCH.face), c = PORCH.v, lo = c - PORCH.half, hi = c + PORCH.half, floor = 0.75;
  return [
    ...base(F, lo, hi, { top: 4.25, out: 0.16 }), ...[-1, 1].map((d) => bar(F, c + d * 2.75 - 1.5, c + d * 2.75 + 1.5, 0, 4.28, 0.34, STONE)),
    ...[-3.55, -2.35, 2.35, 3.55].flatMap((d) => pilaster(F, c + d, 0.9, 4.6, 12.5, 0.3, PALE, { h: 1 })), ...[lo + 0.5, hi - 0.5].flatMap((s) => [bar(F, s - 0.45, s + 0.45, 4.6, 11.8, 0.1, SOOTY), bar(F, s - 0.5, s + 0.5, 11.8, 12.5, 0.18, PALE)]),
    ...entablature(F, lo - 0.3, hi + 0.3, 12.5, { out: 0.3, reach: 0.95, h: 2.7, copper: true }), bar(F, lo, hi, 13.15, 13.95, 0.28, PALE),
    ...[N(lo), S(hi)].flatMap((G) => [...entablature(G, 47.6, PORCH.face + 0.3, 12.5, { out: 0.1, reach: 0.9, h: 2.7, copper: true })]),
    box(45.3, 35.5, PORCH.face + 0.1, 43.9, 16.85, 17.05, PALE), box(43.9, lo - 0.1, PORCH.face + 0.1, 35.5, 15.75, 15.95, PALE), box(43.9, 43.9, PORCH.face + 0.1, hi + 0.1, 15.75, 15.95, PALE),
    ...nearOnly([bar(F, c - 1, c + 1, 15.45, 16.5, 0.08, PALE), bar(F, c - 0.8, c + 0.8, 15.62, 16.33, 0.1, WORN), F.solid(range(8).map((k): [number, number] => [c + 0.55 * Math.cos((k * Math.PI) / 4), 15.97 + 0.22 * Math.sin((k * Math.PI) / 4)]), 0, 0.16, PALE)]),
    grid(F, c, 6, 1.4, 2.7, 2, 3, { out: 0.1 }), ...nearOnly([...[-1, 1].map((d) => bar(F, c + d * 0.88 - 0.17, c + d * 0.88 + 0.17, 5.5, 8.9, 0.24, PALE)), bar(F, c - 1.05, c + 1.05, 8.7, 9, 0.24, PALE), bar(F, c - 1.3, c + 1.3, 9.1, 9.35, 0.42, PALE), bar(F, c - 0.95, c + 0.95, 9.45, 11, 0.16, PALE), bar(F, c - 0.7, c + 0.7, 9.7, 10.75, 0.2, STONE)]),
    bar(F, c - 1.95, c + 1.95, 5.15, 5.5, 1.1, PALE), ...nearOnly([bar(F, c - 1.9, c + 1.9, 6.2, 6.38, 1.02, PALE, 0.74), ...[-1, 1].flatMap((d) => [bar(F, c + d * 1.72 - 0.2, c + d * 1.72 + 0.2, 5.5, 6.2, 1.02, PALE, 0.74), F.solid([[c + d * 1.5 - 0.16, 4.2], [c + d * 1.5 + 0.16, 4.2], [c + d * 1.5 + 0.2, 5.15], [c + d * 1.5 - 0.2, 5.15]], 0, 0.85, PALE)]),
      ...range(9).map((i) => F.solid([[c - 1.36 + i * 0.34 - 0.07, 5.5], [c - 1.36 + i * 0.34 + 0.07, 5.5], [c - 1.36 + i * 0.34 + 0.09, 5.85], [c - 1.36 + i * 0.34 + 0.05, 6.2], [c - 1.36 + i * 0.34 - 0.05, 6.2], [c - 1.36 + i * 0.34 - 0.09, 5.85]], 0.8, 0.96, PALE))]),
    ...[-1, 1].map((d) => bar(F, c + d * 1.18 - 0.28, c + d * 1.18 + 0.28, floor, 4.1, 0.42, PALE)), bar(F, c - 1.46, c + 1.46, 3.65, 4.4, 0.42, PALE), ...nearOnly([F.solid([[c - 0.2, 3.6], [c + 0.2, 3.6], [c + 0.3, 4.4], [c - 0.3, 4.4]], 0, 0.58, PALE)]),
    { ...bar(F, c - 0.9, c + 0.9, floor, 3.65, 0.24, DOOR), glass: GLASS, bands: [{ from: F.at3(c, 0.24, 3.05), to: F.at3(c, 0.24, 3.55), width: 1.6 }, ...[-1, 1].map((d) => ({ from: F.at3(c + d * 0.43, 0.24, 1.35), to: F.at3(c + d * 0.43, 0.24, 2.7), width: 0.45 }))] },
    slit(F, c - 2.75, 0.42, 1.95, 3.55, 0.39), slit(F, c + 2.75, 0.42, 1.95, 3.55, 0.39), ...nearOnly([-1.85, 1.85].map((d) => bar(F, c + d - 0.09, c + d + 0.09, 2.9, 3.25, 0.5, IRON, 0.3))),
    box(PORCH.face, c - 1.9, PORCH.face + 1.5, c + 1.9, 0, floor, STEP), ...range(4).map((i) => box(PORCH.face, c - 1.9, PORCH.face + 1.5 + (i + 1) * 0.3, c + 1.9, 0, floor - (i + 1) * 0.15, STEP)),
    { type: 'crystal', colour: STEP, corners: [[c - 1.9, floor], [c - 10.8, 0.04]].flatMap(([v, y]) => [48.72, 50.1].flatMap((u) => [p3(u, v!, 0), p3(u, v!, y!)])) },
    ...nearOnly([...[50.02, 48.8].flatMap((u): RoofPart[] => [0.5, 0.95].map((h) => ({ type: 'crystal', colour: IRON, corners: [[c - 2, floor], [c - 10.8, 0.04]].flatMap(([v, y]) => [-0.025, 0.025].flatMap((d) => [p3(u + d, v!, y! + h - 0.05), p3(u + d, v!, y! + h)])) }))), ...range(7).map((i) => { const v = c - 2.05 - i * 1.45, y = floor - ((i * 1.45 + 0.15) / 8.9) * 0.71; return box(50, v - 0.025, 50.05, v + 0.025, 0, y + 0.95, IRON); }), ...[-1.8, 1.8].flatMap((d): RoofPart[] => [{ type: 'crystal', colour: IRON, corners: [[PORCH.face + 1.4, floor + 0.95], [PORCH.face + 2.7, 1.05]].flatMap(([u, y]) => [-0.025, 0.025].flatMap((e) => [p3(u!, c + d + e, y! - 0.05), p3(u!, c + d + e, y!)])) }, box(PORCH.face + 2.65, c + d - 0.025, PORCH.face + 2.7, c + d + 0.025, 0, 1.05, IRON)])]),
  ];
};
const northWing = (): RoofPart[] => {
  const F = E(48), G = E(PORCH.face), H = N(12.4), a = 20, b = PORCH.v - PORCH.half;
  const bay = (T: Face, s: number, w: number, cols: number): RoofPart[] => [
    grid(T, s, 3.1, w, 2.35, cols, 3, { frame: STEEL }), grid(T, s, 7, w, 2, cols, 2, { frame: STEEL }),
    ...nearOnly([bar(T, s - w / 2 - 0.12, s + w / 2 + 0.12, 6.85, 7, 0.16, PALE), bar(T, s - w / 2 + 0.05, s + w / 2 - 0.05, 5.7, 6.7, 0.05, '#938975'), bar(T, s - w / 2 - 0.02, s + w / 2 + 0.02, 9.5, 10.7, 0.12, PALE), bar(T, s - w / 2 + 0.2, s + w / 2 - 0.2, 9.7, 10.5, 0.15, STONE), bar(T, s - 0.16, s + 0.16, 8.95, 9.5, 0.14, PALE)]),
  ];
  return [
    ...base(F, a, b, { top: 2.85, cap: false }), bar(F, a, b, 2.8, 2.95, 0.3, WORN), ...[32.15, 29.03, 25.91, 22.79].flatMap((s) => bay(F, s, 1.5, 3)), ...bay(F, 33.95, 0.6, 1),
    bar(F, a, b, 11.05, 11.2, 0.12, PALE), bar(F, a, b, 12.15, 12.35, 0.14, PALE), ...nearOnly(range(8).map((i) => bar(F, 20.6 + i * 1.75, 21.5 + i * 1.75, 11.4, 11.95, 0.05, i % 2 ? '#3d3c38' : '#958b77'))),
    bar(F, a, b, 12.35, 12.75, 0.5, PALE), F.solid([[a, 12.75], [b, 12.75], [b, 12.9], [a, 12.9]], -0.12, 0.7, COPPER), ...corbels(F, a + 0.2, b - 0.2, 12.2, 0.18, 0.14, 0.4, 0.4, PALE), box(47.42, a, 48.08, b, 14.35, 14.52, PALE),
    ...base(G, 12.4, a, { top: 2.85, cap: false }), bar(G, 12.35, a + 0.05, 2.8, 2.95, 0.32, WORN), ...bay(G, 16.2, 2.1, 3), ...nearOnly([bar(G, 14.6, 17.8, 6.55, 6.85, 0.6, PALE), ...[13.1, 19.3].map((s) => bar(G, s - 0.6, s + 0.6, 2.95, 11.05, 0.1, SOOTY))]),
    ...[[G, 12.4, a], [H, 47, PORCH.face], [S(a), 48, PORCH.face]].flatMap(([T, p, q]) => { const f = T as Face, s0 = p as number, s1 = q as number; return [bar(f, s0, s1, 11.05, 11.2, 0.12, PALE), bar(f, s0, s1, 12.15, 12.35, 0.14, PALE), bar(f, s0 - 0.02, s1 + 0.02, 12.35, 12.75, 0.5, PALE), bar(f, s0, s1 + 0.02, 12.75, 12.9, 0.7, COPPER)]; }),
    box(45.95, 12.35, PORCH.face + 0.08, a + 0.05, 14.85, 15.02, PALE), bar(H, 46, PORCH.face, 0, 2.85, 0.12, STONE),
  ];
};

const back = (): RoofPart[] => {
  const F = W(8), A = W(-2.8), B = W(2.2), C = W(5.1), D = S(23.5), G = W(35.3);
  return [
    ...range(4).flatMap((i) => [grid(F, 50.6 + i * 5, 5.4, 4.2, 6, 7, 6, { frame: STEEL, gap: 0.07 })]), ...range(5).map((i) => bar(F, 47.7 + i * 5, 48.5 + i * 5, 0, 12.1, 0.2, BUFF)), bar(F, 43.7, 72, 11.5, 12.2, 0.14, BUFF), ...range(3).map((i) => grid(F, 65.1 + i * 2.4, 1.2, 1.5, 2.6, 3, 4, { frame: STEEL })),
    grid(F, 46, 1, 2, 9.5, 2, 5, { frame: STEEL }),
    ...[2.8, 6.4, 9.7].map((y) => grid(C, 80.2, y, 1.2, 1.4, 2, 2, { out: 0.08 })), ...[7.2, 10].map((y) => grid(C, 74.6, y, 1, 1.2, 2, 2, { out: 0.08 })),
    ...[69.2, 72.6].flatMap((s) => [{ ...A.solid(archOutline(s, 1.35, 1.35, 3, 0.3, 4), -0.1, 0.07, SASH), glass: GLASS, bands: [{ from: A.at3(s, 0.07, 1.42), to: A.at3(s, 0.07, 3.3), width: 1.2 }] }, ...nearOnly([...ringStones(A, s, 1.35, 3, SOOTY, { deep: 0.3, out: 0.12, rise: 0.3, k: 4 }), bar(A, s - 0.8, s + 0.8, 1.2, 1.35, 0.14, PALE)])]),
    bar(A, 77.4, 78.6, 1.1, 3.4, 0.08, '#8d8078'), box(-4.3, 77, -2.8, 79, 0.9, 1.05, STEEL), ...nearOnly(range(6).map((i) => box(-4.3, 79 + i * 0.3, -2.8, 79.3 + i * 0.3, 0.75 - i * 0.15, 0.85 - i * 0.15, STEEL))),
    ...[53.6, 57.4, 61.2].map((s) => grid(B, s, 1.2, 1.6, 1.9, 3, 3, { frame: STEEL })), bar(W(-2), 52.2, 53.6, 0.05, 2.3, 0.08, '#6f716f'),
    ...range(6).flatMap((i) => [grid(D, 14.2 + i * 3.3, 7.3, 1.5, 2.1, 3, 2, { frame: STEEL }), ...(i < 1 ? [grid(D, 13.8, 3.1, 1.5, 2.3, 3, 3, { frame: STEEL })] : [])]), ...range(3).map((i) => grid(G, 25.4 + i * 3.1, 7.3, 1.5, 2.1, 3, 2, { frame: STEEL })),
  ];
};
const roofs = (): RoofPart[] => {
  const [u0, u1, v0, v1, y0, y1] = [27.8, 35.4, 44.4, 76.4, 12.9, 15.6], um = (u0 + u1) / 2, n = 16, w = (v1 - v0) / n, flat = (p: keyof typeof PIECES): LocalXZ => uv(...PIECES[p].at);
  return [
    { type: 'crystal', colour: '#cdcabd', glass: '#51636b', corners: [v0, v1].flatMap((v) => [p3(u0, v, 12.5), p3(u1, v, 12.5), p3(u0, v, y0), p3(u1, v, y0), p3(um, v, y1)]),
      bands: range(n).flatMap((i) => [u0, u1].map((u) => ({ from: p3(u + (um - u) * 0.05, v0 + (i + 0.5) * w, y0 + (y1 - y0) * 0.05), to: p3(u + (um - u) * 0.95, v0 + (i + 0.5) * w, y0 + (y1 - y0) * 0.95), width: w - 0.22 }))) },
    { type: 'crystal', colour: TIN, corners: [...rect(11.5, 12, 47.4, 23.7).map(([u, v]) => p3(u, v, 14.05)), p3(16.8, 17.85, 16.6), p3(42.3, 17.85, 16.6)] }, { type: 'crystal', colour: TIN, corners: [...rect(35.2, 13.5, 47.4, 34.4).map(([u, v]) => p3(u, v, 14.05)), p3(42.3, 17.85, 16.6), p3(42.3, 30.3, 16.6)] },
    { type: 'cornice', parts: (['west', 'middle', 'back', 'stair', 'penthouse', 'annexS', 'annexN', 'lift', 'tower', 'well'] as const).map(flat), height: 0.25, overhang: 0.08, colour: PALE },
    box(-0.15, 81.55, 1.85, 83.55, 18.7, 19.2, PALE), box(0.3, 82, 1.4, 83.1, 19.2, 19.45, IRON), ...nearOnly([box(9.5, 72.6, 13, 74.6, 12.5, 13.3, PALE), box(19.5, 47, 21, 48.2, 12.6, 13.4, '#a95f4a'), box(19.5, 51.6, 21, 52.8, 12.6, 13.4, '#a95f4a'), box(43, 38, 44, 39.5, 18.8, 19.4, TIN),
      box(43.8, 46, 44.6, 75, 13.5, 13.65, CLAY), ...range(13).map((i) => box(43.1, 46.6 + i * 2.3, 45.3, 47.3 + i * 2.3, 13.4, 13.6, CLAY))]),
    ...nearOnly([bar(S(82.4), 15, 26, 15.2, 15.35, 0.06, STONE)]),
  ];
};

export default {
  osm: 'w8099717',
  name: 'Koffler Student Services Centre',
  style: 'blank', wall: BUFF, roof: FLAT, trim: PALE, glass: GLASS,
  surface: 'brick', mortar: MORTAR,
  wallColours: ([['sooty', SOOTY], ['stone', STEP]] as const).map(([wall, colour]) => ({ colour, parts: Object.values(PIECES).filter((p) => p.wall === wall).map((p) => uv(...p.at)), minLength: 0.1 })),
  doors: ([[PAVILIONS.east, PAVILIONS.face, 2.2], [PAVILIONS.west, PAVILIONS.face, 1.5], [PORCH.face, PORCH.v, 1.8], [-2.8, 78, 1.2]] as const).map(([u, v, width]) => ({ wall: uv(u, v), width, height: 2.2, shape: 'rect' as const })),
  roofParts: [...southRange(), ...pavilion(PAVILIONS.east), ...pavilion(PAVILIONS.west), ...greatDoor(), ...westPavilion(), ...longWing(), ...porch(), ...northWing(), ...back(), ...roofs()],
} satisfies BuildingProfile;
