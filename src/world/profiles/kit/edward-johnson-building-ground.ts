import type { CrystalPoint } from '../../appearance/parts/crystal.ts';
import type { RoofPart } from '../../appearance/profile.ts';
import { alongA, alongB, bar, box, BRONZE, chance, COPING, crown, flat, foliage, GALVANISED, hull, IRON, letters, lift, line, NAVY, PALE, post, quad, rail, sheet, shrub, SLOT, SOIL, STEP, strokes, turned, WALLS } from './edward-johnson-building-pieces.ts';
import {
  arc, at3, BED, BRIDGE, CORE, DECK, DISC, EAST_BED, FLOOR, FOOT, GLASS_ROOF, HEDGE_BED, INNER_BED, KERB, LAMPS, LOWER, NORTH_BED, PAVILION, pavilion, PLANTER, PLANTERS, RAIL_LINE, RAMP, range, rect, RINGS, SEAT_WALL, SIDE, SIDE_TREADS, STAIR, strips, TREADS,
  WHITE_BED, WHITE_TOP, type AB,
} from './edward-johnson-building-plan.ts';
import type { Stroke } from './lettering.ts';
import { nearOnly } from './near-only.ts';

const GREENS = ['#4d6030', '#5c7038', '#43552b', '#6d8044'], YEW = ['#34432a', '#3d4e2f', '#2c3a24'], RAMP_TOP = '#a19a8d';

export function steps(): RoofPart[] {
  const parts: RoofPart[] = [], fine: RoofPart[] = [], { b0, b1, edge, rise, run, n } = STAIR;
  TREADS.forEach(({ a, top }) => parts.push(box(edge - 0.02, b0, a, b1, 0, top, STEP)));
  for (const [i, t] of [{ a: edge, top: FLOOR }, ...TREADS].entries()) {
    fine.push(box(t.a - 0.05, b0 + 0.01, t.a + 0.006, b1 - 0.01, t.top - rise, t.top - rise + 0.05, SLOT), box(t.a - 0.09, b0 - 0.004, t.a + 0.012, b1 + 0.004, t.top - 0.03, t.top + 0.004, '#a69c90'));
    fine.push(...range(3).map((k) => { const b = b0 + ((k + 1) * (b1 - b0)) / 4 + (chance(i, k) - 0.5) * 0.7; return box(t.a - 0.3, b - 0.008, t.a + 0.014, b + 0.008, t.top - 0.14, t.top + 0.006, '#6f675d'); }));
  }
  const foot = edge + n * run + 0.33, down = (b: number): CrystalPoint[] => [at3(edge + 0.15, FLOOR, b), at3(foot, 0, b)];
  for (const b of [b0 + 0.35, b1 - 0.35]) parts.push(...rail([at3(edge - 0.75, FLOOR, b), ...down(b)], 0.95, BRONZE, { lower: [0.45], gap: 1.9, half: 0.024, thin: 0.02 }));
  parts.push(...rail(down((b0 + b1) / 2), 0.95, BRONZE, { gap: 3.6, half: 0.024 }));
  for (const [b, k] of [[b1 + 0.38, 1], [b0 - 0.38, -1]] as const) {
    const a = 24.35, P = '#7f8382';
    parts.push(turned(at3(a, 0, b), [[0, 0.075], [5.6, 0.06]], 8, P), turned(at3(a, 0, b), [[0, 0.16], [0.25, 0.16]], 8, '#75736d'));
    for (const [d, y] of [[1, 5.42], [-1, 5.3]] as const) {
      const c: AB = [a + d * 0.62, b + k * d * 0.42];
      parts.push(box(c[0] - 0.36, c[1] - 0.36, c[0] + 0.36, c[1] + 0.36, y, y + 0.22, '#8c8981'));
      fine.push(bar(at3(a, y + 0.12, b), at3(a + d * 0.4, y + 0.12, b + k * d * 0.27), 0.05, P), box(c[0] - 0.3, c[1] - 0.3, c[0] + 0.3, c[1] + 0.3, y - 0.02, y, '#d9d3c2'));
    }
  }
  parts.push(turned(at3(25.05, 0, b1 + 0.45), [[0, 0.17], [0.08, 0.17], [0.09, 0.1], [0.9, 0.09], [1, 0.12], [1.12, 0.06]], 8, IRON));
  return [...parts, ...nearOnly(fine)];
}

export function ramp(): RoofPart[] {
  const parts: RoofPart[] = [], { a0, a1, a2, a3, top, turn, end, foot, mid } = RAMP, y1 = LOWER[LOWER.length - 1]![1], N = STAIR.b1;
  parts.push(box(a0 - 0.02, N - 0.02, a1, top, FLOOR - 0.3, FLOOR, RAMP_TOP), box(a0 - 0.02, N - 0.02, a1 - 0.012, top, 0, FLOOR - 0.29, SLOT), alongA([[top, FLOOR - 0.3], [top, FLOOR], [turn, mid], [turn, mid - 0.3]], a0 - 0.02, a1, RAMP_TOP), alongA([[top, 0], [top, FLOOR - 0.29], [turn, mid - 0.29], [turn, 0]], a0 - 0.02, a1 - 0.012, SLOT), box(a0 - 0.02, turn, a3, end, 0, mid, RAMP_TOP), alongA([[turn, 0], [turn, mid], [foot, y1], [foot, 0]], a2, a3, RAMP_TOP));
  const kerb = '#978d80';
  parts.push(alongA([[N, 1.25], [N, FLOOR + 0.06], [top, FLOOR + 0.06], [turn, mid + 0.06], [turn, mid - 0.45], [top, 1.25]], a1 - 0.02, a1 + 0.1, kerb), box(a0, end - 0.02, a3 + 0.1, end + 0.1, 0, mid + 0.06, kerb), alongA([[end, 0], [end, mid + 0.06], [turn, mid + 0.06], [foot, y1 + 0.04], [foot, 0]], a3 - 0.02, a3 + 0.1, kerb));
  const o = { lower: [0.12, 0.5], gap: 1.25, half: 0.024, thin: 0.018 };
  parts.push(
    ...rail([at3(a0 + 0.75, FLOOR, N + 0.06), at3(a1 + 0.04, FLOOR, N + 0.06), at3(a1 + 0.04, FLOOR, top), at3(a1 + 0.04, mid, turn - 0.05), at3(a2 + 0.06, mid, turn - 0.05), at3(a2 + 0.06, y1, foot + 0.1)], 0.98, GALVANISED, o),
    ...rail([at3(a0 + 0.1, FLOOR, top + 0.35), at3(a0 + 0.1, mid, turn), at3(a0 + 0.1, mid, end + 0.02), at3(a3 + 0.04, mid, end + 0.02), at3(a3 + 0.04, mid, turn), at3(a3 + 0.04, y1, foot + 0.1)], 0.98, GALVANISED, o));
  return parts;
}

const shrubs = (list: readonly (readonly [a: number, b: number, r: number, h: number])[], y: number, leaves: readonly string[], k0 = 0, size = 0.13): RoofPart[] => list.flatMap(([a, b, r, h], i) => shrub(a, b, y, r, h, i + k0, leaves, size));
export function beds(): RoofPart[] {
  const parts: RoofPart[] = [], fine: RoofPart[] = [], B = BED.top;
  parts.push(flat(BED.outline, 0, B, '#8f8578'), box(21.45, 29.85, 26.35, 35.75, B - 0.2, B + 0.03, SOIL));
  parts.push(...shrubs(range(26).map((i) => { const row = i % 3, n = Math.floor(i / 3); return [23.25 + row * 1.15 + chance(i) * 0.35, 30.3 + n * 0.66 + chance(i, 2) * 0.3, 0.42 + chance(i, 3) * 0.16, 0.3 + (2 - row) * 0.1 + chance(i, 4) * 0.2] as const; }).filter(([a, b]) => !(a > 25.2 && b > 33 && b < 35)), B, ['#5f7045', '#76865a', '#87956a', '#6a7b4b'], 3, 0.1));
  parts.push(...shrubs([[25.75, 35.2, 0.36, 0.35], [25.3, 35.45, 0.34, 0.3], [24.7, 35.4, 0.36, 0.32]], B, ['#7f9038', '#94a23f', '#a5b04c'], 33, 0.15));
  for (const [c0, c1] of [[30, 32.4], [32.9, 35.4]] as const) parts.push(box(21.5, c0, 22.7, c1, B, 1.75, YEW[0]!), foliage([...sheet([22.74, c1], [22.74, c0], B, 1.8), ...sheet([21.5, c1 + 0.03], [22.7, c1 + 0.03], B, 1.8), ...sheet([21.6, c1], [22.6, c0], 1.7, 1.95)], 40, 0.16, YEW));
  parts.push(flat(INNER_BED, 0, 0.18, '#857c70'), ...shrubs(range(14).map((i) => [23 + (i % 2) * 0.7 + chance(i) * 0.2, 18.2 + i * 0.68, 0.5, 0.55 + chance(i, 2) * 0.35] as const), 0.15, GREENS, 20));
  const L = NORTH_BED;
  parts.push(flat(L.outline, 0, L.top, '#827d76'), flat([[21.4, 8.6], [21.4, 2.65], [23.5, 2.65], [24.05, 3], [24.4, 3.7], [24.4, 8.6]], 0.3, L.top + 0.03, SOIL));
  fine.push(...[0.14, 0.29].map((y) => box(24.5, 3.6, 24.712, 8.86, y, y + 0.012, '#5f5a54')));
  parts.push(...shrubs([[22, 3.4, 0.7, 0.9], [22, 4.6, 0.7, 0.95], [22, 5.9, 0.7, 1], [22, 7.2, 0.7, 0.9], [22, 8.2, 0.5, 0.8], [23.5, 3.7, 0.6, 0.5], [23.7, 4.9, 0.6, 0.45], [23.8, 7.4, 0.6, 0.5], [23.6, 8.2, 0.5, 0.5]], L.top, [...YEW, '#4d6030'], 40));
  parts.push(turned(at3(23.2, L.top, 6.1), [[0, 0.09], [1.3, 0.06]], 6, '#5b4c40'), ...[[23, 6.2, 1.8, 1.05, 1.75], [23.4, 5, 1.5, 0.95, 1.2], [22.9, 7.3, 1.6, 0.95, 1.25], [23.9, 6.5, 1.45, 0.75, 0.95]].flatMap(([a, b, y, r, h], i) => shrub(a!, b!, y!, r!, h!, 200 + i * 9, ['#6d302e', '#5e2928', '#7f3b35', '#4f2222'], 0.17)));
  for (const [i, [a, b]] of PLANTERS.entries()) {
    const h = PLANTER.half, C = '#a0978a';
    parts.push(box(a - h + 0.05, b - h + 0.05, a + h - 0.05, b + h - 0.05, 0, 0.36, C), box(a - h, b - h, a + h, b + h, 0.33, PLANTER.top, C));
    fine.push(box(a - h + 0.02, b - h + 0.02, a + h - 0.02, b + h - 0.02, 0.31, 0.35, SLOT), box(a - h + 0.09, b - h + 0.09, a + h - 0.09, b + h - 0.09, 0.6, PLANTER.top + 0.02, SOIL));
    parts.push(...shrub(a, b, PLANTER.top - 0.05, 0.62, 0.48, i + 60, ['#74863a', '#8a993f', '#98a349', '#67793a'], 0.12), foliage(crown(a, b, 0.42, 1.08, 1.42, 4, i + 9), 70, 0.1, ['#b3262b', '#c7373a', '#9c1f26']));
  }
  parts.push(box(9.9, 39.45, 17.2, 40.35, 0, 0.95, '#59602f'), foliage([...sheet([9.9, 40.39], [17.2, 40.39], 0.05, 1), ...sheet([17.24, 40.35], [17.24, 39.45], 0.05, 1), ...sheet([9.9, 39.9], [17.2, 39.9], 0.9, 1.08)], 34, 0.16, ['#6a7238', '#5a6230', '#7a8142', '#4d552a']));
  return [...parts, ...nearOnly(fine)];
}

export function signsAndRacks(): RoofPart[] {
  const parts: RoofPart[] = [], fine: RoofPart[] = [], F = line([25.95, 34.8], [25.95, 33.4]), B = BED.top, y0 = B + 0.5, W = '#dfe1e6';
  parts.push(F.solid([[0.06, y0], [F.length - 0.06, y0], [F.length - 0.06, y0 + 1.75], [0.06, y0 + 1.75]], -0.03, 0.03, NAVY));
  for (const s of [0, F.length]) parts.push(F.solid([[s - 0.04, 0.3], [s + 0.04, 0.3], [s + 0.04, y0 + 1.6], [s - 0.04, y0 + 1.6]], -0.05, 0.05, IRON));
  fine.push(...letters(F, 0.15, 0.42, y0 + 1.42, 0.19, '80', W, 0.02, 0.05, 0.18), ...letters(F, 0.86, 1.25, y0 + 1.46, 0.13, 'UOFT', W, 0.02, 0.07, 0.2), ...letters(F, 0.13, 1.28, y0 + 0.98, 0.135, 'EDWARD JOHNSON', W, 0.02, 0.07, 0.2), ...letters(F, 0.13, 0.72, y0 + 0.78, 0.135, 'BUILDING', W, 0.02, 0.07, 0.2), ...letters(F, 0.13, 1.28, y0 + 0.56, 0.13, 'FACULTY OF MUSIC', W, 0.02, 0.07, 0.2));
  const arrow: readonly Stroke[] = [[0, 0.5, 1, 0.5], [0.65, 0.85, 1, 0.5], [0.65, 0.15, 1, 0.5]];
  fine.push(...strokes(F, 0.4, 0.66, y0 + 0.16, 0.2, 1, arrow, W, 0.02, 0.07, 0.22), F.solid([[0.16, y0 + 0.16], [0.34, y0 + 0.16], [0.34, y0 + 0.36], [0.16, y0 + 0.36]], 0.02, 0.05, W));
  const ring = (a: number, b: number, along: 'a' | 'b'): void => {
    const c = (q: number): CrystalPoint => { const u = 0.24 * Math.cos(q); return along === 'a' ? at3(a + u, 0.62 + 0.27 * Math.sin(q), b) : at3(a, 0.62 + 0.27 * Math.sin(q), b + u); };
    fine.push(post(at3(a, 0, b), 0.95, 0.03, GALVANISED), ...range(8).map((i) => bar(c((i * Math.PI) / 4), c(((i + 1) * Math.PI) / 4), 0.026, GALVANISED)));
  };
  for (const i of range(6)) ring(27.1, 30.7 + i * 1.02, 'a');
  for (const i of range(5)) ring(22.7 + i * 0.95, 36.95, 'b');
  fine.push(...rail([at3(18.3, 0, 40.6), at3(21.2, 0, 40.6)], 0.85, '#c3c6c4', { gap: 2.9, half: 0.03 }), ...range(7).map((i) => hull([at3(18.6 + i * 0.38, 0.3, 40.6), at3(18.66 + i * 0.38, 0.3, 40.6), at3(18.66 + i * 0.38, 0.84, 40.6), at3(18.6 + i * 0.38, 0.84, 40.6), at3(18.63 + i * 0.38, 0.5, 40.64)], '#c3c6c4')));
  const R = '#8a3038', G = '#3d5a4c', loop = (a: number, b: number, w: number, h: number, colour: string): RoofPart[] => [bar(at3(a, 0, b), at3(a, h, b), 0.018, colour), bar(at3(a, h, b), at3(a + w, h, b + 0.08), 0.018, colour), bar(at3(a + w, h, b + 0.08), at3(a + w, 0, b + 0.08), 0.018, colour)];
  fine.push(...range(13).flatMap((i) => loop(22.3, -6.1 + i * 0.26, 0.65, 0.42, R)), bar(at3(22.3, 0.06, -6.1), at3(22.3, 0.06, -2.9), 0.025, R), bar(at3(22.95, 0.06, -6.1), at3(22.95, 0.06, -2.9), 0.025, R));
  fine.push(...rail([at3(22.7, 0, -1.4), at3(22.7, 0, 1.3)], 0.8, G, { gap: 0.54, half: 0.03, lower: [0.35] }));
  return [...parts, ...nearOnly(fine)];
}

export function footbridge(): RoofPart[] {
  const parts: RoofPart[] = [], fine: RoofPart[] = [], { b, half, foot } = BRIDGE, a0 = -DECK.e + 0.02, up = (a: number): number => 0.12 + ((FLOOR - 0.12) * (a - foot)) / (a0 - foot);
  parts.push(hull([b - half, b + half].flatMap((c) => [at3(a0, 0, c), at3(a0, FLOOR, c), at3(foot, 0, c), at3(foot, 0.12, c)]), '#a3a096'));
  for (const c of [b - half + 0.07, b + half - 0.07]) {
    const p = (a: number, h: number): CrystalPoint => at3(a, up(a) + h, c), end = foot + 0.35;
    parts.push(bar(p(a0, 1.08), p(end, 1.08), 0.05, IRON), hull([[-0.045, 0], [0.045, 0]].flatMap(([d]) => [0, 0.04].flatMap((h) => [at3(a0, up(a0) + h, c + d!), at3(foot, up(foot) + h, c + d!)])), '#7f7c74'));
    fine.push(...[0.2, 0.36, 0.52, 0.68, 0.84].map((h) => bar(p(a0, h), p(end, h), 0.013, IRON)));
    fine.push(...range(16).map((i) => { const a = a0 + ((end + 0.1 - a0) * i) / 15; return hull([[0, 0.075], [1.04, 0.045]].flatMap(([h, w]) => [-1, 1].flatMap((k) => [-1, 1].map((m) => at3(a + k * w!, up(a) + h!, c + m * 0.014)))), IRON); }));
    const curl = range(6).map((i): CrystalPoint => { const q = Math.PI / 2 + (Math.PI * i) / 5; return at3(end + 0.24 * Math.cos(q), up(end) + 0.84 + 0.24 * Math.sin(q), c); });
    fine.push(...curl.slice(1).map((q, i) => bar(curl[i]!, q, 0.045, IRON)));
    for (const a of [-27, -36]) { const o = c < b ? c + 0.03 : c - 0.03; fine.push(hull([-0.13, 0.13].flatMap((d) => [0.25, 0.85].flatMap((h) => [0, 0.02].map((t) => at3(a + d, up(a) + h, o + t)))), '#d9d8d4'), hull([-0.13, 0.13].flatMap((d) => [0.7, 0.86].flatMap((h) => [-0.004, 0.024].map((t) => at3(a + d, up(a) + h, o + t)))), '#b2323a')); }
  }
  const S = line([foot + 0.75, b - half + 0.02], [foot + 1.75, b - half + 0.02]), y = up(foot + 1.2) + 0.12;
  fine.push(S.solid([[0, y], [1, y], [1, y + 0.95], [0, y + 0.95]], -0.03, 0.01, '#b9bcbb'), ...[[0.3, 0.7, 0.8], [0.22, 0.78, 0.58], [0.34, 0.66, 0.46], [0.2, 0.8, 0.22], [0.3, 0.7, 0.12]].map(([s0, s1, h]) => S.solid([[s0!, y + h!], [s1!, y + h!], [s1!, y + h! + 0.05], [s0!, y + h! + 0.05]], 0.005, 0.02, '#5d6265')));
  return [...parts, ...nearOnly(fine)];
}

export function lawnPavilion(): RoofPart[] {
  const P = PAVILION, T = P.top, parts: RoofPart[] = [], fine: RoofPart[] = [], F = line([P.w - 0.08, P.s + 0.08], [P.e + 0.08, P.s + 0.08]), s = (a: number): number => a - P.w + 0.08, joint = '#a5a69f', y = DISC.y;
  parts.push(flat(pavilion(0.08), 0, T, PALE), box(-P.link - 0.08, CORE.s, P.link + 0.08, P.n + 0.5, 0, T, PALE), flat(pavilion(0.12), T - 0.05, T + 0.06, COPING), flat(pavilion(-0.25), T - 2, T + 0.08, '#a39d92'), box(-P.link - 0.12, CORE.s, P.link + 0.12, P.n + 0.45, T - 0.05, T + 0.05, COPING));
  parts.push({ type: 'scoreLines', dir: 'ribs', pitch: 1.2, width: 0.03, out: 0.012, colour: joint, faces: [quad(F, P.r, s(-2.5), 1.4, T - 0.95), quad(F, s(4.35), F.length - P.r, 1.4, T - 0.95)] });
  const skin = pavilion(0.092).slice(2);
  fine.push(...skin.slice(1).map((q, i) => { const p = skin[i]!; return bar(at3(p[0], T - 0.94, p[1]), at3(q[0], T - 0.94, q[1]), 0.012, joint); }));
  const w0 = -2.1, w1 = 2.55;
  parts.push({ type: 'stripWindows', windows: [{ left: F.at(s(w0), 0), right: F.at(s(w1), 0), y: 3.3, height: 2.25, lights: [1, 1, 1, 1, 1] }], bar: 0.07, deep: 0.1, out: 0.04, glass: '#33413f', colour: '#cfd2cd' });
  const f = 1.22, slope = (a: number, v: number): CrystalPoint => F.at3(s(a), f + (0.05 - f) * v, 2.3 + 0.95 * v);
  parts.push({ type: 'crystal', colour: '#c9ccc6', glass: '#6d95a3', corners: [w0, w1].flatMap((a) => [F.at3(s(a), -0.02, y - 0.2), F.at3(s(a), f, y - 0.2), slope(a, 0), slope(a, 1), F.at3(s(a), -0.02, 3.25)]), bands: range(5).map((i) => { const a = w0 + ((i + 0.5) * (w1 - w0)) / 5; return { from: slope(a, 0.05), to: slope(a, 0.95), width: (w1 - w0) / 5 - 0.09 }; }) });
  for (const a of [w0 - 0.36, w1]) parts.push(hull([a, a + 0.36].flatMap((c) => [F.at3(s(c), -0.02, y - 0.2), F.at3(s(c), f + 0.12, y - 0.2), F.at3(s(c), f + 0.12, 2.42), F.at3(s(c), 0.1, 3.5), F.at3(s(c), -0.02, 3.5)]), PALE));
  fine.push(...range(4).map((i) => F.slab(s(-1.4 + i * 0.75), s(-1.28 + i * 0.75), f - 0.03, f + 0.02, 1.85, 0.14, '#77786f')));
  parts.push(F.slab(s(3.28), s(4.28), -0.05, 0.05, y, 2.3, '#8d8f89'));
  fine.push(F.slab(s(3.35), s(4.21), 0, 0.07, y + 0.02, 2.2, '#d9dcdb'), F.slab(s(3.45), s(3.52), 0.05, 0.14, y + 0.9, 0.35, '#7c7f80'));
  const c: AB = [0.25, 41.95], r = 1.5, h0 = T + 0.05, h1 = T + 1.45, apex = at3(c[0], h1, c[1]), base = rect(c[0] - r, c[1] - r, c[0] + r, c[1] + r).map(([a, b]) => at3(a, h0, b)), mid3 = (p: CrystalPoint, q: CrystalPoint, k = 0.5): CrystalPoint => [p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k, p[2] + (q[2] - p[2]) * k];
  parts.push({ type: 'crystal', colour: '#d5d8d4', glass: '#8fb9c4', corners: [...base, apex], bands: base.map((p, i) => { const m = mid3(p, base[(i + 1) % 4]!); return { from: mid3(m, apex, 0.04), to: mid3(m, apex, 0.93), width: 2.8 }; }) }, box(c[0] - r - 0.1, c[1] - r - 0.1, c[0] + r + 0.1, c[1] + r + 0.1, T - 0.2, h0 + 0.04, COPING));
  fine.push(...base.flatMap((p, i) => { const q = base[(i + 1) % 4]!; return [bar(lift(p, 0.03), lift(apex, 0.03), 0.045, '#dfe2de'), ...[0.27, 0.5, 0.73].map((k) => bar(lift(mid3(p, q, k), 0.04), lift(k === 0.5 ? apex : mid3(mid3(p, q, k), mid3(k < 0.5 ? p : q, apex, 0.55), 1), 0.04), 0.035, '#dfe2de'))]; }));
  parts.push(flat(HEDGE_BED, 0, 1.42, WALLS), flat(EAST_BED, 0, 1.3, WALLS));
  const hedge: AB[] = [[-9.35, 39.5], [-9.35, 43.1], ...arc([-7.4, 43.15], 1.95, 180, 90, 5), [-2.55, 45.1], [-2.55, 44.12], [-6.6, 44.12], ...arc([-6.6, 42.7], 1.42, 90, 180, 4), [-8.02, 39.5]];
  parts.push(flat(hedge, 1.4, 2.3, '#3f4a28'));
  const front = hedge.slice(0, 8);
  parts.push(foliage([...front.slice(1).flatMap((q, i): ReturnType<typeof sheet> => { const p = front[i]!; return [{ left: sheet(p, q, 0, 1)[0]!.left, right: sheet(p, q, 0, 1)[0]!.right, y0: 1.42, y1: 2.36 }]; }), ...sheet([-9.35, 41], [-8, 41], 2.2, 2.42), ...sheet([-8.6, 39.6], [-8.6, 43], 2.2, 2.42), ...sheet([-7, 44.6], [-2.6, 44.6], 2.2, 2.42)], 44, 0.15, ['#4f5c30', '#435028', '#5c6938', '#38441f']));
  parts.push(...shrubs([[8.4, 40.6, 0.4, 0.5], [8.4, 42, 0.45, 0.6], [8.2, 43.6, 0.45, 0.5], [6.6, 44.5, 0.35, 0.4]], 1.28, GREENS, 70));
  return [...parts, ...nearOnly(fine)];
}

export function terrace(): RoofPart[] {
  const D = DISC, parts: RoofPart[] = [], fine: RoofPart[] = [], PAVER = '#b1a792', FACE = '#a19e94', y = D.y, BLUE = '#8199a3';
  parts.push(flat([...arc(D.c, D.r, -9, 189, 18), [-2.42, 45.25], [-2.42, PAVILION.s + 0.02], [SIDE.a, PAVILION.s + 0.02], [SIDE.a, D.north]], 0, y, FACE), flat([...arc(D.c, D.r - 0.02, -9, 189, 18), [-2.42, 45.27], [SIDE.a - 0.02, 45.27]], y - 0.06, y + 0.01, PAVER));
  parts.push(box(2.9, 45.2, SIDE.a, SIDE.b1, 0, y, FACE), box(2.9, 45.2, SIDE.a - 0.02, SIDE.b1 - 0.02, y - 0.06, y + 0.008, PAVER));
  parts.push(flat([[0.4, 46.4], ...arc(D.c, D.ring, 6, 184.5, 18)], 0, D.ringY, FACE));
  RINGS.forEach(({ r, y: top }) => parts.push(flat([[0.42, 46.5], ...arc(D.c, r, 85, 184.5, 14)], 0, top, FACE)));
  for (const { r, y: top } of [{ r: D.ring, y: D.ringY }, ...RINGS]) fine.push(...range(14).map((i) => flat([...arc(D.c, r + 0.012, 85 + i * 7.1, 85 + (i + 1) * 7.1, 1), ...arc(D.c, r - 0.09, 85 + (i + 1) * 7.1, 85 + i * 7.1, 1)], top - 0.03, top + 0.006, '#b5b1a6')));
  const chord = (d: number): number => Math.sqrt(Math.max(0, (D.r - 0.12) ** 2 - d * d));
  for (const i of range(9)) { const d = (i - 4) * 0.95, l = chord(d); fine.push(box(D.c[0] + d - 0.012, 45.35, D.c[0] + d + 0.012, D.c[1] + l, y, y + 0.016, '#948974')); }
  for (const i of range(5)) { const d = i * 0.95 - 0.2, l = chord(d); fine.push(box(D.c[0] - l, D.c[1] + d - 0.012, D.c[0] + l, D.c[1] + d + 0.012, y, y + 0.016, '#948974')); }
  parts.push(...SIDE_TREADS.map(({ a, top }) => box(SIDE.a - 0.03, SIDE.b0, a, SIDE.b1, 0, top, FACE)));
  const last = SIDE_TREADS[SIDE.n - 1]!;
  for (const b of [SIDE.b0 + 0.1, SIDE.b1 - 0.1]) parts.push(...rail([at3(SIDE.a - 0.35, y, b), at3(SIDE.a + 0.05, y, b), at3(last.a - 0.1, last.top, b)], 0.92, BLUE, { gap: 2.4, half: 0.027 }));
  parts.push(flat(WHITE_BED, 0, WHITE_TOP, WALLS), flat([[4.7, 47.1], [6.45, 47.05], [6.2, 53.1], [0.45, 53.1], [0.45, 52.5], ...arc(D.c, D.ring + 0.3, 80, 14, 6)], 0.5, WHITE_TOP + 0.03, SOIL));
  parts.push(...shrubs([[5.9, 48.6, 0.55, 0.8], [5.8, 50.1, 0.75, 1.1], [5.3, 51.6, 0.9, 1.3], [3.9, 52.4, 0.75, 1], [2.3, 52.6, 0.55, 0.7], [1.2, 52.8, 0.35, 0.5]], WHITE_TOP, GREENS, 90));
  return [...parts, ...nearOnly(fine)];
}

export function lawn(): RoofPart[] {
  const parts: RoofPart[] = [], fine: RoofPart[] = [], G = GLASS_ROOF, STONE = '#bdb29c', BLUE = '#7f96a1', GREEN = '#5f7d70';
  parts.push(...strips(KERB, 0.22).map((o) => flat(o, 0, 0.36, STONE)), ...strips(SEAT_WALL, 0.24).map((o) => flat(o, 0, 0.46, '#a8a294')));
  KERB.slice(1).forEach((q, i) => {
    const p = KERB[i]!, l = Math.hypot(q[0] - p[0], q[1] - p[1]), n = Math.max(1, Math.round(l / 1.05)), u = [(q[0] - p[0]) / l, (q[1] - p[1]) / l] as const, c = (t: number, w: number): AB => [p[0] + u[0] * t - u[1] * w, p[1] + u[1] * t + u[0] * w];
    for (const k of range(n)) { const t = (k * l) / n; if (k + i > 0) fine.push(flat([c(t - 0.012, -0.226), c(t + 0.012, -0.226), c(t + 0.012, 0.226), c(t - 0.012, 0.226)], 0, 0.364, '#7c7360')); }
  });
  parts.push(...rail(RAIL_LINE.map(([a, b]) => at3(a, 0, b)), 1.08, BLUE, { lower: [0.2, 0.42, 0.64, 0.86], gap: 1.9, half: 0.026, thin: 0.02 }));
  parts.push(...strips(RAIL_LINE, 0.15).map((o) => flat(o, 0, 0.12, WALLS)));
  parts.push(box(G.e - 0.02, 37.05, G.e + 0.42, 65.85, 0, 0.5, WALLS), box(G.e + 0.4, 37.3, -26.55, 65.6, 0, 0.07, '#6d573f'));
  parts.push(...shrubs(range(9).map((i) => [-27.3 + chance(i) * 0.3, 41 + i * 2.6 + chance(i, 2), 0.55, 0.7 + chance(i, 3) * 0.7] as const), 0.05, GREENS, 110));
  const F = line([G.w, G.n], [G.w, G.s]), L = F.length, d = G.e - G.w, p = (s: number, v: number): CrystalPoint => F.at3(s, -d * v, G.low + (G.high - G.low) * v), n = 14;
  parts.push({ type: 'crystal', colour: '#93a69e', glass: '#36514f', corners: [0, L].flatMap((s) => [F.at3(s, 0, 0), F.at3(s, -d, 0), p(s, 0), p(s, 1)]), bands: range(n).map((i) => { const s = ((i + 0.5) * L) / n; return { from: p(s, 0.03), to: p(s, 0.97), width: L / n - 0.09 }; }) });
  for (const b of [G.n, G.s]) parts.push(alongB([[G.w - 0.1, 0], [G.w - 0.1, G.low + 0.12], [G.e, G.high + 0.12], [G.e, 0]], b - 0.12, b + 0.12, WALLS));
  parts.push(box(G.w - 0.2, G.n - 0.12, G.w + 0.03, G.s + 0.12, 0, G.low + 0.03, WALLS));
  for (const [i, [a, b]] of LAMPS.entries()) {
    if (i > 1 && i < 6) continue;
    const y = i === 1 ? WHITE_TOP : 0, q = at3(a, y, b);
    parts.push(turned(q, [[0, 0.2], [0.18, 0.2], [0.3, 0.12], [0.9, 0.09]], 8, GREEN), turned(q, [[0.85, 0.075], [3.1, 0.05]], 6, GREEN), turned(q, [[3.18, 0.13], [3.72, 0.24]], 6, '#c9cbb9'), turned(q, [[3.7, 0.3], [3.92, 0.1], [4.02, 0.03]], 6, GREEN));
    fine.push(turned(q, [[3.05, 0.1], [3.2, 0.15]], 6, GREEN), ...range(6).map((k) => { const t = (k * Math.PI) / 3; return bar(at3(a + 0.13 * Math.cos(t), y + 3.18, b + 0.13 * Math.sin(t)), at3(a + 0.24 * Math.cos(t), y + 3.72, b + 0.24 * Math.sin(t)), 0.014, GREEN); }));
  }
  return [...parts, ...nearOnly(fine)];
}

export function towerFoot(): RoofPart[] {
  const { w, e, n, s, well, top } = FOOT, h = 0.95;
  return [
    box(w, n, e + 0.05, s, 0, top, '#aaa598'), box(w + 0.25, well + 0.25, e, s - 0.25, top - 0.2, top + 0.015, '#2f3030'),
    ...rail([at3(e, top, well), at3(w + 0.1, top, well), at3(w + 0.1, top, s - 0.1), at3(e, top, s - 0.1)], h, IRON, { lower: [0.1], gap: 0.16, half: 0.016 }),
  ];
}

