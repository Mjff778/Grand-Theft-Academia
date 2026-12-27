import type { RoofPart } from '../../appearance/profile.ts';
import { lettering, textWidth } from './lettering.ts';
import { nearOnly } from './near-only.ts';
import { DEEP, EAVE1, N, PORCH, RIDGE1, ROUND, side, STAIR, type AB } from './stewart-building-plan.ts';
import {
  arch, archSash, bar, between, BRICK, carving, CARVED, CHEEK, chequers, closed, column, coping, DARK, flat, forward, gutter, hole, hull, IRON, louvres, pane, PALE, prism, range, round, sash, SHADOW, skin, slab, SLATE, SLATE_LINE, slates, steps, STONE, TILE, transomed, type Hole, type Pt,
} from './stewart-building-pieces.ts';
import { archOutline, ringStones } from './stonework.ts';

const W_END = -8.48, FRONT = side([ROUND.c[0], N], [W_END, N]), F = FRONT.F, s = FRONT.s;
const h = (p: number, q: number, y0: number, y1: number, r = false): Hole => hole(FRONT, p, q, y0, y1, r);
const BAY = { a0: -3.75, a1: 4.05, out: 0.13, from: 15.95, top: 23.05 } as const;
const DOORS = { e: 1.66, w: -1.56, wide: 2.36, crown: 6.93, spring: 5.75, cap: [4.3, 4.98] } as const;
const LOGGIA = { a0: -2.5, a1: 2.9, y0: 8.45, y1: 10.75 } as const;
const ARCADE = [2.42, 0.93, -0.57, -2.07];

const L = {
  low: h(8, 9.1, 0.65, 1.85), ground: h(7.95, 9.05, 3.5, 6.85), second: [h(8, 9.1, 8.5, 10.75), h(4.98, 6.34, 8.5, 10.75)], third: [h(8, 9.1, 12.15, 14.4), h(4.95, 6.32, 12.15, 14.4)],
  attic: [h(5.64, 6.33, 16.25, 17.95, true), h(4.66, 5.35, 16.25, 17.95, true)],
};
const R = {
  slits: [h(-5.49, -5.1, 3.6, 4.6), h(-6.67, -6.26, 3.6, 4.6)], ground: [h(-5.7, -4.84, 5.65, 8.05), h(-6.92, -6.05, 5.65, 8.05)], second: [h(-5.73, -4.83, 8.9, 10.05), h(-7.01, -6.11, 8.9, 10.05)],
  third: [h(-5.65, -4.74, 12.15, 14.35), h(-7.17, -6.22, 12.15, 14.35)], attic: [h(-5.25, -4.58, 16.05, 17.6, true), h(-6.39, -5.72, 16.05, 17.6, true), h(-7.45, -6.78, 16.05, 17.6, true)], niche: h(-7.1, -6.62, 0.45, 1.95),
};
const SIX = [[2.73, 3.51], [1.63, 2.41], [0.41, 1.08], [-0.61, 0.06], [-1.96, -1.15], [-3.11, -2.33]] as const;

const walls = (): RoofPart[] => {
  const holes = [
    L.low, L.ground, ...L.second, ...L.third, ...L.attic, between(L.attic[1]!, L.attic[0]!, 17.6), between(R.attic[0]!, R.attic[2]!, 17.265), h(ARCADE.at(-1)! - 0.45, ARCADE[0]! + 0.45, 12.3, 14), ...R.slits, ...R.ground, ...R.second, ...R.third, ...R.attic, R.niche, h(BAY.a0, BAY.a1, BAY.from, EAVE1 + 1),
    h(DOORS.w - DOORS.wide / 2, DOORS.e + DOORS.wide / 2, PORCH.floor, DOORS.cap[0]), ...[DOORS.e, DOORS.w].map((a) => h(a - DOORS.wide / 2, a + DOORS.wide / 2, DOORS.cap[0], DOORS.crown)),
    h(LOGGIA.a0, LOGGIA.a1, LOGGIA.y0, LOGGIA.y1), ...ARCADE.map((a) => h(a - 0.45, a + 0.45, 12.3, 14.45, true)),
  ];
  const out: RoofPart[] = [...skin(flat(FRONT), 0.004, F.length, 0, EAVE1, holes, { cuts: [15.6], lim: (y) => [y < 15.6 ? 0 : s(ROUND.west), F.length] }), ...skin(flat(side([ROUND.west, -19.2], [ROUND.west, N])), 0, 1.1, 15.6, EAVE1, [], { depth: 0.2 })];
  out.push(...sash(F, L.low, { blind: 0 }), ...transomed(F, L.ground, 5.55, 5.75), ...[...L.second, ...L.third].flatMap((q) => sash(F, q)));
  out.push(...R.slits.flatMap((q) => sash(F, q, { rail: 0, blind: 0 })), ...R.ground.flatMap((q) => transomed(F, q, 7, 7.13)), ...R.second.flatMap((q) => sash(F, q, { head: false })), ...R.third.flatMap((q) => sash(F, q)), closed(F, R.niche));
  out.push(bar(F, s(-4.72), s(-7.05), 5.2, 5.63, 0.08, STONE, -DEEP));
  { const c = s(-5.92), r = 2.4, y = 10.25, half = 0.532, p = (q: number, g: number): Pt => [c + (r + g) * Math.sin(q), y - r * Math.cos(half) + (r + g) * Math.cos(q)]; out.push(...nearOnly(range(14).map((i) => { const q0 = -half + (i * 2 * half) / 14, q1 = q0 + (2 * half) / 14 - 0.006; return F.solid([p(q0, 0), p(q1, 0), p(q1, 0.42), p(q0, 0.42)], -0.05, 0.03, i % 2 ? DARK : '#947b58'); }))); }
  for (const q of [...L.attic, ...R.attic]) out.push(...archSash(F, q), ...arch(F, (q.s0 + q.s1) / 2, q.s1 - q.s0, q.y1, { ring: 0.3, out: 0.025 }));
  for (const [a, y0, y1] of [[5.495, 16.2, 17.6], [-5.485, 16, 17.27], [-6.585, 16, 17.27]] as const) out.push(...column(F, s(a), -0.12, 0.1, y0, y1, { wide: 1.9 }));
  return out;
};

const arcade = (): RoofPart[] => {
  const out: RoofPart[] = [];
  for (const a of ARCADE) out.push(...archSash(F, h(a - 0.45, a + 0.45, 12.3, 14.45), { sill: false, blind: chance2(a) }), ...arch(F, s(a), 0.9, 14.45, { ring: 0.29, out: 0.02 }), ...nearOnly(ringStones(F, s(a), 1.46, 14, CARVED, { deep: 0.08, out: 0.07, k: 14, t0: -0.05 })));
  for (const a of [1.675, 0.18, -1.32]) for (const d of [-0.15, 0.15]) out.push(...column(F, s(a + d), -0.13, 0.115, 12.28, 14, { wide: 1.45, cap: 0.34 }));
  for (const a of ARCADE.slice(0, 1).map((q) => q + 0.5).concat(ARCADE.at(-1)! - 0.5)) out.push(...column(F, s(a), -0.2, 0.1, 12.28, 14, { wide: 1.4, cap: 0.34 }));
  out.push(bar(F, s(3.3), s(-3.05), 11.85, 12.28, 0.1, CARVED, -DEEP), ...chequers(flat(FRONT, 0.1), s(3.2), s(-2.95), 11.92, 12.17, PALE, { pitch: 0.13 }), bar(F, s(3.36), s(-3.11), 12.19, 12.3, 0.17, STONE, -DEEP), ...[3.22, -2.97].flatMap((a) => nearOnly([bar(F, s(a) - 0.14, s(a) + 0.14, 11.78, 12.34, 0.22, STONE)])));
  return out;
};
const chance2 = (a: number): number => (a > 0 ? 0.35 : 0.1);

const loggia = (): RoofPart[] => {
  const { a0, a1, y0, y1 } = LOGGIA, out: RoofPart[] = [], back = side([PORCH.a1, PORCH.back], [PORCH.a0, PORCH.back]), B = back.F;
  out.push(slab(PORCH.a0 - 0.1, N + 0.02, PORCH.a1 + 0.1, PORCH.back + 0.2, 7.1, y0 - 0.02, CARVED), slab(PORCH.a0 - 0.1, N + 0.1, PORCH.a1 + 0.1, PORCH.back + 0.2, y1 + 0.02, y1 + 0.3, '#6c6872'));
  out.push(bar(F, s(a1 + 0.22), s(a0 - 0.22), y1, 11.42, 0.03, STONE, -0.4));
  for (const a of [1.12, -0.72]) out.push(...column(F, s(a), -0.2, 0.165, y0, y1, { cap: 0.5, far: true, wide: 1.75, colour: '#a4906f' }));
  for (const [a, k] of [[a1, -1], [a0, 1]] as const) out.push(...nearOnly([F.solid([[s(a) - k * 0.02, 10.2], [s(a) - k * 0.1, 10.75], [s(a) + k * 0.34, 10.75], [s(a) + k * 0.2, 10.5]], -0.3, 0.06, CARVED), F.solid([[s(a) - k * 0.26, 10.25], [s(a) - k * 0.26, 10.72], [s(a) + k * 0.05, 10.72], [s(a) + k * 0.05, 10.25]], -0.1, 0.07, CARVED)]));
  const text = 'STEWART BUILDING', size = 0.36, w = textWidth(text, size);
  out.push(...lettering(F, s(0.18) - w / 2, 10.93, size, text, SHADOW, { bold: 0.12, t: 0.02, deep: 0.06 }));
  out.push(bar(B, 0, B.length, y0 - 0.1, y1 + 0.1, 0.015, '#5c4f3f', -0.1), ...[side([PORCH.a0, PORCH.back], [PORCH.a0, N]), side([PORCH.a1, N], [PORCH.a1, PORCH.back])].map((S) => bar(S.F, 0, S.F.length, y0 - 0.1, y1 + 0.1, 0.03, '#665847', -0.05)));
  for (const a of [-1.75, 1.95]) { pane(B, back.s(a) - 0.5, back.s(a) + 0.5, y0 + 0.7, y1 - 0.25, { t: 0.02 }); }
  pane(B, back.s(0.1) - 0.45, back.s(0.1) + 0.45, y0 + 0.02, y1 - 0.2, { t: 0.02 });
  out.push(...nearOnly([a1 - 0.1, a0 + 0.1].flatMap((a) => [bar(F, s(a) - 0.13, s(a) + 0.13, y0 + 0.05, y0 + 0.3, 0.35, IRON, 0.12)])));
  return out;
};

const entrance = (): RoofPart[] => {
  const { e, w, wide, crown, spring, cap } = DOORS, out: RoofPart[] = [], fine: RoofPart[] = [], half = wide / 2, mid = (e + w) / 2;
  for (const [a, t] of [[e, 0.05], [w, 0.045]] as const) {
    out.push(...arch(F, s(a), wide, crown, { ring: 0, colour: STONE, k: 14, back: 0.6 }));
    out.push(...ringStones(F, s(a), wide, spring, '#a89376', { deep: 0.36, out: t, k: 13, t0: -0.55 }));
    fine.push(...ringStones(F, s(a), wide, spring, DARK, { deep: 0.07, out: 0.11, k: 20, t0: -0.1 }), ...ringStones(F, s(a), wide + 0.72, spring, CARVED, { deep: 0.13, out: 0.13 + t, k: 22, t0: -0.1 }), ...ringStones(F, s(a), wide + 0.8, spring, PALE, { deep: 0.05, out: 0.17 + t, k: 44, t0: 0 }).filter((_, i) => i % 2 === 0));
    for (const k of [-1, 1]) if (Math.abs(a + k * half - mid) > 1) { out.push(bar(F, s(a + k * half) + Math.min(0, -k * 0.36), s(a + k * half) + Math.max(0, -k * 0.36), cap[1], spring, t, '#a89376', -0.55)); fine.push(bar(F, s(a + k * (half + 0.43)) - 0.065, s(a + k * (half + 0.43)) + 0.065, cap[1], spring, 0.17, CARVED)); }
  }
  out.push(bar(F, s(mid + 0.43), s(mid - 0.43), cap[1], spring, 0.047, '#a89376', -0.55));
  for (const [p, q] of [[2.8, 3.92], [-3.7, -2.7]] as const) {
    out.push(...carving(F, s(q), s(p), cap[0], cap[1] - 0.1, 0.1, 0.24), bar(F, s(q) - 0.03, s(p) + 0.03, cap[1] - 0.1, cap[1], 0.19, STONE, -0.5), bar(F, s(q) + 0.02, s(p) - 0.02, cap[0] - 0.08, cap[0], 0.06, STONE, -0.5), bar(F, s(p > 0 ? 2.98 : -2.72), s(p > 0 ? 2.8 : -2.9), cap[0], cap[1], -0.02, CARVED, -0.56));
  }
  const cx = (a: number, b: number): AB => [a, b], M = { a0: mid - 0.68, a1: mid + 0.68, b0: N - 0.12, b1: N + 0.8 };
  out.push(prism([cx(M.a0 + 0.2, M.b0 + 0.14), cx(M.a1 - 0.2, M.b0 + 0.14), cx(M.a1 - 0.2, M.b1 - 0.1), cx(M.a0 + 0.2, M.b1 - 0.1)], cap[0], cap[1] - 0.1, CARVED), slab(M.a0, M.b0, M.a1, M.b1, cap[1] - 0.12, cap[1], STONE), slab(M.a0 + 0.1, N + 0.02, M.a1 - 0.1, M.b1 - 0.12, PORCH.floor, PORCH.floor + 0.22, STONE));
  for (const a of [mid - 0.3, mid + 0.3]) for (const t of [-0.17, -0.55]) out.push(...column(F, s(a), t, 0.175, PORCH.floor + 0.2, cap[1] - 0.1, { cap: 0.62, far: t > -0.3, wide: 1.8, colour: '#a4906f' }));
  for (const a of [3.95, -3.76]) {
    out.push(bar(F, s(a) - 0.26, s(a) + 0.26, 5.7, 7.2, 0.07, BRICK), bar(F, s(a) - 0.3, s(a) + 0.3, 7.2, 8.05, 0.12, STONE), bar(F, s(a) - 0.33, s(a) + 0.33, 7.08, 7.2, 0.17, STONE));
    out.push(...carving(F, s(a) - 0.3, s(a) + 0.3, 5.25, 5.72, 0.13, 0.22)); fine.push(bar(F, s(a) - 0.19, s(a) + 0.19, 7.33, 7.95, 0.135, CARVED), bar(F, s(a) - 0.13, s(a) + 0.13, 7.42, 7.86, 0.15, '#a89272'));
    out.push(...nearOnly([F.solid([[s(a) - 0.24, 8.42], [s(a) + 0.24, 8.42], [s(a) + 0.2, 9.05], [s(a) - 0.2, 9.05]], -0.05, 0.12, CARVED), F.solid(round(s(a), 8.85, 0.13, 6), 0, 0.17, STONE), F.solid(round(s(a), 8.6, 0.1, 6), 0, 0.16, STONE)]));
  }
  out.push(...carving(F, s(3.66), s(-3.47), 7.24, 7.98, 0.06, 0.25), bar(F, s(3.7), s(-3.51), 7.1, 7.22, 0.12, STONE), ...chequers(flat(FRONT, 0.1), s(3.66), s(-3.47), 7.13, 7.21, PALE, { pitch: 0.1, rows: 1 }));
  out.push(...carving(F, s(6.72), s(5.4), 4.2, 5.18, 0.05, 0.24)); fine.push(bar(F, s(6.8), s(5.32), 5.17, 5.24, 0.08, STONE), bar(F, s(6.8), s(5.32), 4.14, 4.21, 0.08, STONE), bar(F, s(6.8), s(6.73), 4.2, 5.18, 0.08, STONE), bar(F, s(5.39), s(5.32), 4.2, 5.18, 0.08, STONE), F.solid(round(s(6.06), 4.7, 0.27, 9), 0, 0.12, STONE), F.solid(round(s(6.06), 4.7, 0.2, 9), 0, 0.14, CARVED));
  for (const [a, y] of [[7.35, 6.15], [7.3, 3.9]] as const) for (const [dx, dy] of [[0.14, 0.14], [0.14, -0.14]] as const) fine.push(F.solid([[s(a) - dx - 0.02, y - dy], [s(a) - dx + 0.02, y - dy], [s(a) + dx + 0.02, y + dy], [s(a) + dx - 0.02, y + dy]], 0, 0.05, IRON));
  const back = side([PORCH.a1, PORCH.back], [PORCH.a0, PORCH.back]), B = back.F, y = PORCH.floor;
  out.push(slab(PORCH.a0, N + 0.05, PORCH.a1, PORCH.back + 0.1, 7.0, 7.14, '#85828c'));
  for (const S of [side([PORCH.a0, PORCH.back], [PORCH.a0, N]), side([PORCH.a1, N], [PORCH.a1, PORCH.back])]) out.push(...skin(flat(S, 0.03), 0, S.F.length - 0.3, y, 7, [], { colour: '#8f7f64', mortar: '#7d6e55', depth: 0.12 }));
  out.push(bar(B, 0, B.length, y, 7, 0.015, '#85765c', -0.05));
  for (const a of [1.3, -1.35]) {
    const c = back.s(a), D = forward(B, 0.02);
    out.push(bar(B, c - 0.72, c + 0.72, y, y + 2.95, 0.07, '#3a332a', 0)); pane(D, c - 0.55, c + 0.55, y + 2.25, y + 2.8, { t: 0.07, frame: '#3a332a' });
    for (const k of [-1, 1]) { fine.push(bar(D, c + k * 0.29 - 0.255, c + k * 0.29 + 0.255, y + 0.02, y + 2.12, 0.085, '#2f2a24', 0.04), bar(D, c + k * 0.06 - 0.015, c + k * 0.06 + 0.015, y + 0.85, y + 1.25, 0.15, '#a08a52', 0.08)); pane(D, c + k * 0.29 - 0.16, c + k * 0.29 + 0.16, y + 1.05, y + 1.9, { t: 0.085, frame: '#2f2a24' }); }
  }
  { const u = back.s(2.82), v = y + 1.68, k = 0.27, seg = (a: number, b: number, c: number, d: number): RoofPart => bar(B, u + a * k, u + c * k, v + b * k, v + d * k, 0.06, IRON, 0.01); fine.push(seg(0, 0, 0.14, 1), seg(0.55, 0.3, 1.15, 0.42), seg(0.55, 0.42, 0.68, 1), seg(0.92, 0, 1.05, 0.8), seg(1.6, 0.88, 2.15, 1), seg(1.6, 0.44, 2.15, 0.56), seg(1.6, 0.56, 1.73, 0.88), seg(2.02, 0, 2.15, 0.88)); }
  return [...out, ...nearOnly(fine)];
};

const bay = (): RoofPart[] => {
  const S = side([BAY.a1, N - BAY.out], [BAY.a0, N - BAY.out]), G = S.F, g = S.s, W = flat(S), out: RoofPart[] = [], at = (p: number, q: number, y0: number, y1: number, r = false): Hole => hole(S, p, q, y0, y1, r);
  const six = SIX.map(([p, q]) => at(p, q, 16.3, 18)), GABLES = [{ a: 2.6, half: 1.45 }, { a: -2.3, half: 1.45 }] as const, tip = 26.35, foot = 24;
  const lights = [[2.81, 3.59], [1.65, 2.43], [0.37, 0.96], [-0.51, 0.07], [-2.01, -1.18], [-3.13, -2.33]] as const;
  const lower = lights.map(([p, q]) => at(p, q, 19.63, 20.95)), upper = lights.map(([p, q]) => at(p, q, 21.25, 22.42)), lunes = GABLES.map(({ a }) => at(a - 0.92, a + 0.92, 22.95, 23.87, true));
  const cut = [...six, ...lower, ...upper, ...lunes];
  out.push(...skin(W, 0, G.length, BAY.from, BAY.top, cut));
  for (const { a, half } of GABLES) {
    const lo = g(a) - half, hi = g(a) + half;
    out.push(...skin(W, Math.max(0, lo), Math.min(G.length, hi), BAY.top, tip, cut, { cuts: steps(foot, tip, 0.12), lim: (y) => { const w = y < foot ? half : Math.max(0.12, half * (1 - (y - foot) / (tip - foot))); return [g(a) - w, g(a) + w]; } }));
    out.push(...arch(G, g(a), 1.84, 23.87, { ring: 0.36, k: 12, out: 0.025 }), ...louvres(G, { s0: g(a) - 0.9, s1: g(a) + 0.9, y0: 22.95, y1: 23.8 }, '#38332c', 0.13));
    out.push(bar(G, g(a) - 1.02, g(a) + 1.02, 22.72, 22.95, 0.05, STONE, -DEEP));
    for (const k of [-1, 1]) {
      out.push(coping(G, [g(a) + k * (half + 0.12), foot - 0.18], [g(a), tip - 0.02], STONE, { w: 0.27, out: 0.1, back: 0.55 }));
      out.push(bar(G, g(a) + k * half - 0.16, g(a) + k * half + 0.16, foot - 0.2, foot + 0.75, 0.1, STONE, -0.5), ...nearOnly([G.solid([[g(a) + k * half - 0.2, foot - 0.55], [g(a) + k * half + 0.2, foot - 0.55], [g(a) + k * half + 0.24, foot - 0.2], [g(a) + k * half - 0.24, foot - 0.2]], -0.1, 0.2, CARVED), G.solid(round(g(a) + k * half - k * 0.05, foot - 0.36, 0.17, 7), 0, 0.27, STONE)]));
    }
    out.push(bar(G, g(a) - 0.17, g(a) + 0.17, tip - 0.05, tip + 0.4, 0.13, STONE, -0.5));
    const rise = (y: number): number => N - 0.04 + ((y - 20.35) / (RIDGE1.y - 20.35)) * (RIDGE1.b - N + 0.04), b1 = rise(tip), w = half + 0.02;
    out.push(hull(SLATE, [a - w, N + 0.08, foot], [a + w, N + 0.08, foot], [a, N + 0.08, tip - 0.05], [a - w, rise(foot), foot], [a + w, rise(foot), foot], [a, b1, tip - 0.05]), slates([-1, 1].map((k) => [[a + k * w, N + 0.08, foot], [a, N + 0.08, tip - 0.05], [a, b1, tip - 0.05], [a + k * w, rise(foot), foot]] as const), 0.2, SLATE_LINE));
    out.push(prism([[a - half, N + 0.16], [a + half, N + 0.16], [a + half, rise(foot) + 0.2], [a - half, rise(foot) + 0.2]], EAVE1 - 0.3, foot - 0.02, CHEEK));
    for (const k of [-1, 1] as const) { const p: AB = [a + k * half, N + 0.15], q: AB = [a + k * half, rise(foot) - 0.1]; out.push(...gutter(k > 0 ? [q, p] : [p, q], foot - 0.3, foot + 0.02, { out: 0.2 }).slice(0, 2)); }
  }
  out.push(...gutter([[1.12, N - BAY.out], [-0.82, N - BAY.out]], 22.75, 23.2, { out: 0.32 }), prism([[-0.9, N + 0.16], [1.2, N + 0.16], [1.2, N + 2.6], [-0.9, N + 2.6]], EAVE1 - 0.3, 23.05, DARK), hull(SLATE, ...[-0.9, 1.2].flatMap((a): [number, number, number][] => [[a, N - 0.2, 23.1], [a, N + 1.2, 24.6], [a, N + 3.6, 24.6], [a, N + 2.6, 23.1]])));
  for (const q of six) out.push(...sash(G, q));
  lower.forEach((q, i) => out.push(...(i === 2 || i === 3 ? louvres(G, q, '#38332c', 0.12) : sash(G, q, { rail: 0, blind: 0, sill: false, head: false }))));
  for (const q of upper) out.push(...sash(G, q, { rail: 0, sill: false, head: false }));
  for (const [p, q] of [[3.72, 1.5], [1.05, -0.62], [-1.02, -3.25]] as const) out.push(bar(G, g(p), g(q), 20.95, 21.25, 0.02, STONE, -DEEP - 0.04), bar(G, g(p) - 0.05, g(q) + 0.05, 19.42, 19.63, 0.07, STONE, -DEEP), bar(G, g(p), g(q), 22.42, 22.62, 0.02, STONE, -DEEP));
  for (const [p, q] of [[[BAY.a1, N + 0.3], [BAY.a1, N - BAY.out]], [[BAY.a0, N - BAY.out], [BAY.a0, N + 0.3]]] as const) out.push(...skin(flat(side(p, q)), 0.004, BAY.out + 0.3, BAY.from, foot, [], { depth: 0.2 }));
  return out;
};

const attic = (): RoofPart[] => {
  const out: RoofPart[] = [...gutter([[ROUND.west, -19.3], [ROUND.west, N], [BAY.a1, N]], 18.7, 19.4), ...gutter([[BAY.a0, N], [-8.45, N]], 18.55, 19.3)];
  out.push(...gutter([[ROUND.west, -19.3], [ROUND.west, N], [BAY.a1, N]], 20.05, 20.45, { out: 0.3 }), ...gutter([[BAY.a0, N], [-8.6, N]], 20.05, 20.45, { out: 0.3 }));
  const D = { a: -6.05, half: 1.7, b: -19.7, foot: 20.75, eave: 22.55, tip: 24.45 }, S = side([D.a + D.half, D.b], [D.a - D.half, D.b]), G = S.F, m = G.length / 2, back = -16.1, tipBack = -16.6;
  out.push(prism([[D.a - D.half, D.b], [D.a + D.half, D.b], [D.a + D.half, back], [D.a - D.half, back]], 20.1, D.eave, '#4a4c4c'), bar(G, 0, G.length, D.foot - 0.1, D.eave, 0.03, '#5c6158'));
  for (const i of range(4)) { const c = m + (i - 1.5) * 0.74; pane(G, c - 0.29, c + 0.29, D.foot + 0.35, D.eave - 0.2, { t: 0.04, frame: '#6b7266' }); }
  out.push(bar(G, 0.05, G.length - 0.05, D.foot + 0.18, D.foot + 0.32, 0.12, '#6b7266'), bar(G, 0, G.length, D.eave - 0.12, D.eave + 0.08, 0.12, '#6b7266'));
  out.push(G.solid([[0.05, D.eave], [G.length - 0.05, D.eave], [m, D.tip - 0.12]], -0.2, 0.04, TILE), { type: 'scoreLines', faces: [[G.at3(0.05, 0.04, D.eave), G.at3(G.length - 0.05, 0.04, D.eave), G.at3(m, 0.04, D.tip - 0.12)]], dir: 'courses', pitch: 0.15, width: 0.022, out: 0.012, colour: '#50363c' });
  out.push({ ...G.solid(archOutline(m, D.eave + 0.1, 1, D.eave + 0.35, 0.5, 8), 0, 0.07, '#6b7266'), glass: '#3a4246', bands: [{ from: G.at3(m, 0.07, D.eave + 0.16), to: G.at3(m, 0.07, D.eave + 0.8), width: 0.84 }] }, ...nearOnly(ringStones(G, m, 0.98, D.eave + 0.35, '#6b7266', { deep: 0.1, out: 0.13, k: 9, t0: 0 })));
  for (const k of [-1, 1]) out.push(G.solid([[m + k * (D.half + 0.14), D.eave - 0.1], [m + k * (D.half + 0.14), D.eave + 0.08], [m, D.tip + 0.16], [m, D.tip - 0.04]], -0.25, 0.14, '#5c6158'));
  out.push(hull(SLATE, [D.a - D.half - 0.1, D.b + 0.1, D.eave], [D.a + D.half + 0.1, D.b + 0.1, D.eave], [D.a, D.b + 0.1, D.tip], [D.a - D.half - 0.1, back, D.eave], [D.a + D.half + 0.1, back, D.eave], [D.a, tipBack, D.tip]), slates([-1, 1].map((k) => [[D.a + k * (D.half + 0.1), D.b + 0.1, D.eave], [D.a, D.b + 0.1, D.tip], [D.a, tipBack, D.tip], [D.a + k * (D.half + 0.1), back, D.eave]] as const), 0.2, SLATE_LINE));
  return out;
};

const stairs = (): RoofPart[] => {
  const { b0, b1, e, w, n, tread } = STAIR, y = PORCH.floor, out: RoofPart[] = [], fine: RoofPart[] = [], ends = { e: e + 12 * tread + 0.22, w: w - 12 * tread - 0.16 }, CAP = '#a89a80', TREAD = '#968b77';
  out.push(slab(w, b1 - 0.03, e, N, 0, y, TREAD), slab(PORCH.a0, N, PORCH.a1, PORCH.back + 0.15, y - 0.4, y + 0.004, '#8f8674'));
  for (const i of range(n - 1).map((k) => k + 1)) {
    const top = y * (1 - i / n), r0 = (i - 1) * tread - (i === 1 ? 0.1 : 0.15), r1 = i * tread;
    out.push(slab(e + r0, b1 - 0.03, e + r1, N + 0.02, 0, top, TREAD), slab(w - r1, b1 - 0.03, w - r0, N + 0.02, 0, top, TREAD));
    fine.push(slab(e + r1 - 0.012, b1, e + r1 + 0.02, N, top - 0.05, top - 0.004, '#857a66'), slab(w - r1 - 0.02, b1, w - r1 + 0.012, N, top - 0.05, top - 0.004, '#857a66'));
  }
  out.push(slab(ends.e - 0.32, b1, ends.e - 0.02, N - 0.05, 0, 0.02, TREAD), slab(ends.w + 0.02, b1, ends.w + 0.32, N - 0.05, 0, 0.02, TREAD));
  const lo = 1.02, hi = 3.12, E = { s0: 3.62, s1: 3.12 }, V = { s0: -2.86, s1: -2.36 }, gap = 2.33;
  const reach = (y1: number): readonly [number, number] => (y1 < lo ? [ends.e, ends.w] : [E.s0 + ((hi - y1) / (hi - lo)) * (ends.e - E.s0), V.s0 - ((hi - y1) / (hi - lo)) * (V.s0 - ends.w)]);
  for (const S of [side([ends.e, b0], [ends.w, b0]), side([ends.w, b1], [ends.e, b1])]) {
    const lim = (v: number): readonly [number, number] => { const [p, q] = reach(v), m = [S.s(p), S.s(q)].sort((i, j) => i - j); return [m[0]!, m[1]!]; };
    out.push(...skin(flat(S), 0, S.F.length, 0, hi, [hole(S, E.s1, V.s1, gap, hi + 1)], { colour: '#a0896a', mortar: '#8c7b5f', depth: 0.175, lim, cuts: steps(lo, hi, 0.15) }));
  }
  const cope = (p: number, y0: number, q: number, y1: number): RoofPart => hull(CAP, ...[[p, y0], [q, y1]].flatMap(([a, v]) => [b0 - 0.07, b1 + 0.07].flatMap((b) => [[a!, b, v! - 0.12], [a!, b, v! + 0.1]] as const)));
  out.push(cope(ends.e + 0.05, lo, E.s0, hi), cope(E.s0, hi, E.s1 - 0.04, hi), cope(ends.w - 0.05, lo, V.s0, hi), cope(V.s0, hi, V.s1 + 0.04, hi), cope(E.s1, gap, V.s1, gap));
  const m = (b0 + b1) / 2; out.push(hull(IRON, ...[E.s1, V.s1].flatMap((a) => [m - 0.05, m + 0.05].flatMap((b) => [[a, b, hi - 0.16], [a, b, hi + 0.02]] as const))));
  fine.push(hull(IRON, ...[E.s1, V.s1].flatMap((a) => [m - 0.03, m + 0.03].flatMap((b) => [[a, b, gap + 0.2], [a, b, gap + 0.26]] as const))), ...range(4).map((i) => { const a = V.s1 + ((i + 0.5) * (E.s1 - V.s1)) / 4; return prism([[a - 0.035, m - 0.035], [a + 0.035, m - 0.035], [a + 0.035, m + 0.035], [a - 0.035, m + 0.035]], gap + 0.08, hi - 0.1, IRON); }));
  const RF = side([E.s1, m], [V.s1, m]).F, bars = [RF.at3(0, 0, gap + 0.24), RF.at3(RF.length, 0, gap + 0.24), RF.at3(RF.length, 0, hi - 0.14), RF.at3(0, 0, hi - 0.14)];
  fine.push({ type: 'scoreLines', faces: [bars, [...bars].reverse()], dir: 'ribs', pitch: 0.13, width: 0.028, out: 0.006, colour: IRON });
  for (const [p, q] of [[e + 0.1, ends.e - 0.3], [w - 0.1, ends.w + 0.3]] as const) {
    out.push(hull(IRON, ...[[p, y + 0.92], [q, 0.95]].flatMap(([a, v]) => [N - 0.2, N - 0.08].flatMap((b) => [[a!, b, v! - 0.14], [a!, b, v!]] as const))));
    fine.push(...range(4).map((i) => { const f = (i + 0.5) / 4, a = p + (q - p) * f, v = y + 0.8 + (0.85 - y - 0.8) * f; return hull(IRON, ...[a - 0.02, a + 0.02].flatMap((c) => [N - 0.16, N + 0.02].flatMap((b) => [[c, b, v - 0.03], [c, b, v + 0.03]] as const))); }));
  }
  const S = side([ends.e, b0], [ends.w, b0]), text = 'COLLEGE STREET';
  fine.push(...lettering(S.F, S.s(0.9), 1.88, 0.2, text, '#8a8070', { bold: 0.17, t: 0.01, deep: 0.05 }), bar(S.F, S.s(-2.85), S.s(-3.35), 1.35, 1.72, 0.03, '#8d8f8e'), ...range(5).map((i) => bar(S.F, S.s(-2.88), S.s(-3.32), 1.39 + i * 0.065, 1.42 + i * 0.065, 0.045, '#55585a')), bar(S.F, S.s(5.4), S.s(5.15), 0.75, 0.95, 0.02, '#6b5a44'));
  return [...out, ...nearOnly(fine)];
};

const plates = (): RoofPart[] => nearOnly([bar(F, s(7.42), s(7.17), 1.55, 2.0, 0.03, '#2b4a86'), bar(F, s(7.36), s(7.23), 1.72, 1.9, 0.036, '#e8e8e4'), F.solid(round(s(-3.2), 3.55, 0.13, 8), 0, 0.05, '#4a4438')]);

export const front = (): RoofPart[] => [...walls(), ...arcade(), ...loggia(), ...entrance(), ...bay(), ...attic(), ...stairs(), ...plates()];
export const FRONT_LINE: readonly AB[] = [[ROUND.c[0], N], [W_END, N]];
