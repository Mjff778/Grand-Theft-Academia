import type { CrystalPoint } from '../../appearance/parts/crystal.ts';
import type { RoofPart } from '../../appearance/profile.ts';
import { lettering, textWidth } from './lettering.ts';
import { nearOnly } from './near-only.ts';
import { at3, DOOR, DRUM, E, EAST_TREADS, FAN, FRONT_TREADS, GARDEN, H1, H2, LIFT, LOGGIA, octagon, polar, PORCH, SKIN, STEPS, TABLE, VP, VR, W, WEST_TREADS, type Tread, type UV } from './victoria-college-plan.ts';
import {
  archHoles, arched, bar, box, CREAM, DARK, drum, FRAME, ground, hull, IRON, masonry, OAK, OAK_DARK, pane, PINK, plane, quoins, railing, range, RED, ROCK, rod, roll, round, SMOOTH, STRING, string, storeys, voussoirs, wall, type Pt,
} from './victoria-college-walls.ts';

export const STEP = '#705b54', LANDING = '#9d978d', COPE = '#7b6354', GARDEN_STONE = '#b0a58f', WOOD = '#44322b', POST = '#54402f';
const P = PORCH, floor = P.floor;

const flower = (F: ReturnType<typeof plane>, s: number, h: number, r: number, t: number): RoofPart[] => [
  ...range(8).map((i) => { const a = (i * Math.PI) / 4, q = (d: number, b: number): Pt => [s + d * Math.cos(a + b), h + d * Math.sin(a + b)]; return F.solid([q(r * 0.3, 0), q(r * 0.7, 0.3), q(r, 0), q(r * 0.7, -0.3)], t - 0.03, t + 0.03, '#745d53'); }),
  F.solid(range(6).map((i): Pt => [s + r * 0.18 * Math.cos((i * Math.PI) / 3), h + r * 0.18 * Math.sin((i * Math.PI) / 3)]), t - 0.03, t + 0.045, STRING),
];

export function southPorch(): RoofPart[] {
  const out: RoofPart[] = [], fine: RoofPart[] = [], Q = wall([P.w, VP], [11.94, VP]), F = Q.F, s = Q.s, c = s(P.c), L = Q.L, r = 3.05, spring = 3.02, r1 = 4.36;
  Q.holes.push(...archHoles(c, r + 0.7, floor - 0.4, spring, r + 0.7, 9), { s0: c - r - 0.7, s1: c + r + 0.7, h0: -0.4, h1: floor });
  out.push(...voussoirs(F, c, r, spring, 0.24, 18, { t0: -0.85, out: SKIN - 0.16, tones: [SMOOTH], gap: 0 }), ...voussoirs(F, c, r + 0.22, spring, 0.24, 20, { t0: -0.4, out: SKIN - 0.05, tones: ['#6c5b53'], gap: 0 }), ...voussoirs(F, c, r + 0.44, spring, 0.2, 20, { t0: -0.2, out: SKIN + 0.04, tones: [DARK], gap: 0 }), ...voussoirs(F, c, r + 0.62, spring, 0.45, 31, { out: SKIN + 0.12 }), ...voussoirs(F, c, r + 1.07, spring, 0.24, 26, { out: SKIN + 0.18, tones: [STRING], gap: 0 }));
  const on = (q: number, a: number): Pt => [c - q * Math.cos(a), spring + q * Math.sin(a)];
  fine.push(...roll(F, c, r + 0.02, spring, 0.16, SKIN - 0.08, STRING, 20), ...range(44).map((i) => { const a = ((i + 0.5) * Math.PI) / 44, d = 0.045; return F.solid([on(r + 0.26, a - d), on(r + 0.26, a), on(r + 0.42, a + d), on(r + 0.42, a)], SKIN - 0.08, SKIN + 0.03, i % 2 ? '#786558' : SMOOTH); }));
  fine.push(...range(40).map((i) => { const a = (i * Math.PI) / 40, b = ((i + 1) * Math.PI) / 40; return F.solid([on(r + 0.46, a), on(r + 0.62, (a + b) / 2), on(r + 0.46, b)], SKIN, SKIN + 0.1, '#7a675b'); }), ...range(52).map((i) => { const a = ((i + 0.5) * Math.PI) / 52; return F.solid([on(r + 1.1, a - 0.022), on(r + 1.27, a), on(r + 1.1, a + 0.022), on(r + 1.07, a)], SKIN + 0.15, SKIN + 0.25, i % 2 ? '#796558' : SMOOTH); }));
  for (const k of [-1, 1] as const) {
    const x0 = r1 - 0.98, x1 = 4.72, S = (a: number, b: number, h0: number, h1: number, t: number, col: string, from = -0.05): RoofPart => bar(F, Math.min(c + k * a, c + k * b), Math.max(c + k * a, c + k * b), h0, h1, t, col, from), g = 0.44;
    out.push(S(4.72, 5.18, spring, 6.9, SKIN + 0.1, SMOOTH)); void x0;
    fine.push(...[4.8, 4.95, 5.1].map((d) => S(d - 0.045, d + 0.045, spring + 0.35, 6.1, SKIN + 0.16, SMOOTH)), S(4.66, 5.24, spring, spring + 0.3, SKIN + 0.2, STRING), S(4.68, 5.22, 6.1, 6.24, SKIN + 0.17, STRING), S(4.62, 5.28, 6.72, 6.95, SKIN + 0.26, STRING), ...[4.74, 4.95, 5.16].map((d) => S(d - 0.09, d + 0.09, 6.28, 6.7, SKIN + 0.22, '#7c675c')));
    fine.push(S(3.0, x1, 6.94, 7.02, SKIN + 0.06, SMOOTH, 0));
    const inside = (d: number, h: number, q: number): boolean => Math.hypot(d, h - spring) > r1 + q && d < x1 - q + 0.02 && h > spring;
    for (const j of range(22)) { const h = spring + 0.03 + j * 0.175, d0 = Math.max(2.35, Math.sqrt(Math.max(0, (r1 + 0.08) ** 2 - (h + 0.08 - spring) ** 2))); if (d0 < x1) fine.push(S(d0, x1, h, h + 0.176, SKIN + 0.012, '#b3a48b', 0)); }
    for (const i of range(7)) { const d = x1 - 0.17 - i * 0.33; if (inside(d, 6.66, 0.05)) fine.push(F.solid([[c + k * d - 0.16, 6.88], [c + k * d + 0.16, 6.88], [c + k * d, 6.54]], SKIN, SKIN + 0.035, SMOOTH)); }
    for (const [d, h, q] of [[4.17, 5.98, 0.5], [3.36, 6.28, 0.22]] as const) fine.push(...flower(F, c + k * d, h, q, SKIN + 0.03));
    for (const j of range(8)) { const h = 5.36 - j * 0.31; for (const i of range(5)) { const d = x1 - (i + 0.5) * 0.24; if (!inside(d + 0.08, h + 0.1, 0.02) || h < spring + 0.05) continue; const e = (i % 2 ? 1 : -1) * 0.07, m = c + k * d; fine.push(F.solid([[m - 0.12, h + e], [m + 0.12, h - e], [m + 0.12, h - e + 0.15], [m - 0.12, h + e + 0.15]], SKIN, SKIN + 0.035, j % 2 ? '#6b584f' : '#786359')); } }
    const B = (a: number, b: number, h0: number, h1: number, t0: number, t1: number, col: string): RoofPart => F.solid([[c + k * a, h0], [c + k * b, h0], [c + k * b, h1], [c + k * a, h1]], t0, t1, col);
    out.push(B(3.08, 3.72, -LIFT, spring - 0.36, -0.95, -0.55, RED), B(2.96, 4.72, spring - 0.36, spring + 0.02, -0.95, SKIN + 0.16, STRING), B(3.72, 4.5, -LIFT, spring - 0.36, 0, SKIN + 0.06, SMOOTH), B(2.98, 4.6, floor - 0.42, floor + 0.05, -0.6, SKIN + 0.16, STRING));
    { const p = F.at3(c + k * 3.45, -0.14, 0), D = (r0: number, a: number, q: number, b: number, col: string): RoofPart => ({ type: 'crystal', colour: col, corners: [[r0, a], [q, b]].flatMap(([rr, h]) => range(14).map((i): CrystalPoint => [p[0] + rr! * Math.cos((i * Math.PI) / 7), h! + LIFT, p[2] + rr! * Math.sin((i * Math.PI) / 7)])) }); out.push(D(0.36, floor + 0.05, 0.36, spring - 0.36, PINK)); fine.push(D(0.44, floor + 0.04, 0.38, floor + 0.16, STRING), D(0.37, spring - 0.46, 0.43, spring - 0.36, STRING)); }
    fine.push(...range(9).map((i) => B(3 + i * 0.19, 3.11 + i * 0.19, spring - 0.3, spring - 0.08, SKIN + 0.1, SKIN + 0.2, '#7a665a')));
  }
  out.push(...ground(Q, [[s(5.42), s(6.78)], [s(7.3), s(8.66)]], { h0: 3.02, h1: 6.25 }), ...storeys(Q, 0, L, { first: false, upper: false, band: false, base: false }));
  for (const [a, b] of [[0.012, c - 4.45], [c + 4.45, L]] as const) out.push(...masonry(Q, a, b, -LIFT, TABLE - 0.16, ROCK, { out: SKIN + 0.09 }), string(F, a, b, TABLE - 0.1, { tall: 0.3, out: SKIN + 0.18, colour: '#77655c' }));
  const R = range(5).map((i) => polar([11.94, 17.34], 1.15, 90 - i * 22.5)), sides = [wall([P.w, VR], [P.w, VP]), ...range(4).map((i) => wall(R[i]!, R[i + 1]!)), wall([13.09, 17.34], [13.09, 15.4])];
  for (const S of sides) out.push(...storeys(S, 0, S.L, { first: false, upper: false, band: false, ends: [0.02, 0.02] }));
  for (const S of [Q, ...sides]) out.push(...masonry(S, 0, S.L, H1, H2, ROCK), string(S.F, -0.03, S.L + 0.03, H2 - 0.02, { tall: 0.24, out: SKIN + 0.17 }), bar(S.F, 0, S.L, H1, H2 - 0.1, 0.1, SMOOTH, -0.35));
  const text = 'THE TRUTH SHALL MAKE YOU FREE', size = 8.3 / textWidth(text, 1);
  fine.push(bar(F, c - 4.5, c + 4.55, 7.58, 8.3, SKIN + 0.03, SMOOTH, 0)); fine.push(...lettering(F, c - 4.15, 7.7, size, text, DARK, { bold: 0.13, deep: 0.03, t: SKIN + 0.035 }));
  for (const k of [-1, 1]) for (const d of [0.55, 1.05, 1.5]) fine.push(bar(F, c + k * d - 0.22, c + k * d + 0.22, 7.08 - Math.abs(d - 0.5) * 0.12, 7.42, SKIN + 0.26, d === 1.05 ? '#7c675c' : SMOOTH, 0));
  const [u0, u1] = [P.c - P.room, P.c + P.room], K = plane([u0, P.back], [u1, P.back]), m = K.length / 2, w = (a: number, b: number, h0: number, h1: number, t: number, col: string, from = -0.1): RoofPart => bar(K, m + a, m + b, h0, h1, t, col, from);
  out.push(box(u0 - 0.1, P.back - 0.2, u1 + 0.1, STEPS.top - 0.35, -LIFT, floor, LANDING), box(STEPS.u0, STEPS.top - 0.4, STEPS.u1, STEPS.top, -LIFT, floor, STEP), box(u0 - 0.1, P.back - 0.2, u1 + 0.1, VP - 0.5, 6.95, 7.45, '#8d7b63'), box(P.w + 0.1, 14.2, 12.6, VP - 0.3, 7.5, 7.95, '#6d706e'));
  for (const [x, k] of [[u0, 1], [u1, -1]] as const) out.push(box(Math.min(x, x + k * 0.1), P.back, Math.max(x, x + k * 0.1), VP - 0.3, floor, 6.95, WOOD));
  for (const X of [plane([u0 + 0.1, VP - 0.5], [u0 + 0.1, P.back]), plane([u1 - 0.1, P.back], [u1 - 0.1, VP - 0.5])]) { out.push(bar(X, 0, X.length, 4.35, 4.55, 0.06, POST, 0), bar(X, 0, X.length, 6.6, 6.95, 0.06, POST, 0)); fine.push(...range(6).map((i) => bar(X, 0.1 + (i * (X.length - 0.35)) / 5, 0.24 + (i * (X.length - 0.35)) / 5, floor, 6.6, 0.06, POST, 0)), ...[0, 1, 4].flatMap((i) => [[2.72, 4.35], [4.55, 6.6]].map(([y0, y1]) => bar(X, 0.3 + (i * (X.length - 0.35)) / 5, 0.62 + (i * (X.length - 0.35)) / 5, y0!, y1!, 0.03, CREAM, 0)))); pane(X, 1.35, 2.35, 2.75, 4.2, { t: 0.03 }); }
  out.push(w(-3.6, 3.6, floor, 6.95, 0.04, WOOD), w(-1.2, 1.2, floor, 4.15, 0.1, POST), w(-3.6, 3.6, 4.35, 4.55, 0.14, POST), w(-3.6, 3.6, 6.6, 6.95, 0.14, POST));
  for (const k of [-1, 1]) {
    out.push({ ...w(Math.min(k * 0.04, k * 1.02), Math.max(k * 0.04, k * 1.02), floor + 0.02, 4.0, 0.16, OAK) } as RoofPart); pane(K, m + Math.min(k * 1.72, k * 3.05), m + Math.max(k * 1.72, k * 3.05), 2.75, 4.2, { t: 0.06, lights: [1, 1] });
    fine.push(...range(2).flatMap((i) => range(5).map((j) => { const x = k * (0.29 + i * 0.48); return w(x - 0.18, x + 0.18, floor + 0.12 + j * 0.44, floor + 0.46 + j * 0.44, 0.185, OAK_DARK, 0.1); })), w(k * 0.12 - 0.02, k * 0.12 + 0.02, 2.6, 2.95, 0.24, '#b89a55', 0.1), ...[1.12, 1.6, 3.2].map((x) => w(k * x - 0.07, k * x + 0.07, floor, 6.6, 0.12, POST)), ...[[2.72, 4.25], [4.7, 6.45]].map(([y0, y1]) => w(k * 1.36 - 0.17, k * 1.36 + 0.17, y0!, y1!, 0.08, CREAM)), ...range(3).map((j) => w(Math.min(k * 1.6, k * 3.1), Math.max(k * 1.6, k * 3.1), 1.95 + j * 0.24, 2.13 + j * 0.24, 0.07, POST)));
    pane(K, m + Math.min(k * 0.1, k * 1.15), m + Math.max(k * 0.1, k * 1.15), 4.62, 6.4, { t: 0.06, lights: [1, 1] }); pane(K, m + Math.min(k * 1.72, k * 3.05), m + Math.max(k * 1.72, k * 3.05), 4.62, 6.4, { t: 0.06, lights: [1, 1] });
  }
  const q: UV = [P.c, 16.6]; fine.push(rod(at3(...q, 5.55), at3(...q, 6.98), 0.02, IRON), drum(q, 0.24, 5.4, 0.1, 5.62, IRON, 6)); out.push(drum(q, 0.17, 4.75, 0.22, 5.42, '#d8cda9', 6)); fine.push(drum(q, 0.1, 4.62, 0.2, 4.75, IRON, 6));
  return [...out, ...nearOnly(fine)];
}

const tread = (t: Tread, colour = STEP): RoofPart => hull(colour, ...t.outline.flatMap(([u, v]) => [[u, v, -LIFT], [u, v, t.h]] as const));
export function frontSteps(): RoofPart[] {
  const S = STEPS, out: RoofPart[] = [], fine: RoofPart[] = [], up = S.n - S.lower, v1 = S.top + (up - 1) * S.go, v2 = v1 + S.landing, end = S.top + (S.n - 2) * S.go + S.landing, rise = (floor + LIFT) / S.n, mid = floor - up * rise;
  FRONT_TREADS.forEach((t, i) => { const v = Math.max(...t.outline.map((p) => p[1])); out.push(...(i === up - 1 ? [box(S.u0, v2 - S.landing - 0.15, S.u1, v2, -LIFT, t.h, LANDING)] : [tread(t)])); fine.push(box(S.u0, v - 0.03, S.u1, v + 0.02, t.h - 0.05, t.h + 0.004, '#7c6a63')); });
  for (const k of [-1, 1]) {
    const x = (d: number): number => (k < 0 ? S.u0 - d : S.u1 + d), cheek = (a: number, b: number, v0: number, va: number, vb: number, h0: number, h1: number): RoofPart[] => {
      const P2 = (d: number, v: number, h: number): readonly [number, number, number] => [x(d), v, h], o = 0.07, body = (e: number, y: number): RoofPart => hull(e ? COPE : RED, P2(a - e, v0, h0 - y), P2(b + e, v0, h0 - y), P2(a - e, va, h0 - y), P2(b + e, va, h0 - y), P2(a - e, vb + e, h1 - y), P2(b + e, vb + e, h1 - y), ...(e ? [P2(a - e, v0, h0 - 0.24), P2(b + e, v0, h0 - 0.24), P2(a - e, vb + e, h1 - 0.24), P2(b + e, vb + e, h1 - 0.24)] : [P2(a, v0, -LIFT), P2(b, v0, -LIFT), P2(a, vb, -LIFT), P2(b, vb, -LIFT)]));
      return [body(0, 0.12), body(o, 0.05), hull(COPE, P2(a + 0.1, v0, h0 + 0.05), P2(b - 0.1, v0, h0 + 0.05), P2(a + 0.1, va, h0 + 0.05), P2(b - 0.1, va, h0 + 0.05), P2(a + 0.1, vb, h1 + 0.05), P2(b - 0.1, vb, h1 + 0.05), P2(a - o, v0, h0 - 0.06), P2(b + o, v0, h0 - 0.06), P2(a - o, vb + o, h1 - 0.06), P2(b + o, vb + o, h1 - 0.06))];
    };
    out.push(...cheek(0, 0.72, VP - 0.1, S.top + 0.3, v1 + 0.45, floor + 0.62, mid + 0.75), ...cheek(0.2, 1.1, v1 + 0.45, v1 + 0.7, end + 0.35, mid + 0.55, 0.12));
  }
  for (const d of [-0.06, 0.06]) { const u = (S.u0 + S.u1) / 2 + d; out.push(...railing(at3(u, end + 0.1, -LIFT + 0.05), at3(u, v2 - 0.1, mid), { colour: IRON, bars: false, posts: 2 }), ...railing(at3(u, v2 - 0.1, mid), at3(u, v1 + 0.05, mid), { colour: IRON, bars: false, posts: 2 }), ...railing(at3(u, v1 + 0.05, mid), at3(u, S.top - 0.1, floor), { colour: IRON, bars: false, posts: 3 })); }
  for (const [a, b] of GARDEN) { const F = plane([a[0], a[1] + 0.2], [b[0], b[1] + 0.2]); out.push(box(a[0], a[1] - 0.2, b[0], b[1] + 0.2, -LIFT, 0.12, GARDEN_STONE)); fine.push(...range(Math.floor(F.length / 0.62)).map((i) => { const h = 0.09 + 0.05 * ((i * 7) % 3), s = i * 0.62 + ((i * 5) % 4) * 0.05; return bar(F, s, s + 0.5, -LIFT + 0.12 + ((i * 3) % 2) * 0.11, -LIFT + 0.12 + ((i * 3) % 2) * 0.11 + h, 0.02, ['#a1957f', '#bdb39e', '#a99c88'][i % 3]!, -0.05); }), ...range(Math.floor(F.length / 0.8)).map((i) => bar(F, i * 0.8 + 0.01, i * 0.8 + 0.79, 0.1, 0.19, 0.04, ['#bbb09b', '#ada28d', '#b5aa95'][i % 3]!, -0.44))); }
  return [...out, ...nearOnly(fine)];
}

export function eastPorch(): RoofPart[] {
  const out: RoofPart[] = [], fine: RoofPart[] = [], c = LOGGIA.c, r = LOGGIA.r, inn = r - 0.75, spring = 4.12, a0 = 1.24, deg = 180 / Math.PI / r, lim = 80;
  const at = (q: number, d: number, h: number): readonly [number, number, number] => { const p = polar(c, q, d); return [p[0], p[1], h]; };
  for (const mid of [-42.7, 0, 42.7]) {
    const n = 11, p = (g: number, i: number): readonly [number, number] => { const q = (Math.PI * i) / n; return [mid - (a0 + g) * Math.cos(q) * deg, spring + (a0 + g) * Math.sin(q)]; };
    for (const i of range(n)) { const [b0, b1, b2, b3] = [p(0, i), p(0, i + 1), p(0.72, i + 1), p(0.72, i)]; out.push(hull(['#5c4b43', '#73625a', '#79685f', '#6e5b51'][(i * 3 + 1) % 4]!, ...[b0, b1, b2, b3].flatMap(([d, h]) => [at(inn, d, h), at(r + 0.05, d, h)]))); fine.push(hull(SMOOTH, ...[p(-0.02, i), p(-0.02, i + 1), p(0.12, i + 1), p(0.12, i)].flatMap(([d, h]) => [at(r, d, h), at(r + 0.1, d, h)]))); }
  }
  const N = 66; for (const i of range(N)) {
    const d0 = -66 + (i * 132) / N, d1 = d0 + 132 / N, m = (d0 + d1) / 2, foot = Math.max(spring, ...[-42.7, 0, 42.7].map((q) => { const x = (m - q) / deg; return Math.abs(x) < a0 + 0.5 ? spring + Math.sqrt((a0 + 0.5) ** 2 - x * x) : 0; }));
    if (foot < 6.18) out.push(hull(RED, ...[d0, d1].flatMap((d) => [foot, 6.2].flatMap((h) => [at(inn, d, h), at(r, d, h)]))));
  }
  out.push(round(c, r, 6.15, H1, ROCK, 26, { from: -lim, to: lim, depth: 0.5 }));
  for (const [f, t] of [[-lim, -66], [66, lim]] as const) out.push(round(c, r, -LIFT, 6.2, ROCK, 3, { from: f, to: t, depth: 0.75 }), round(c, r + 0.09, -LIFT, TABLE - 0.1, ROCK, 3, { from: f, to: t, depth: 0.3 }));
  const belt = (q: number, h0: number, h1: number, col: string, n = 26, depth = 0.45): void => { for (const i of range(n)) { const d0 = -lim + (i * 2 * lim) / n, d1 = d0 + (2 * lim) / n; out.push(hull(col, ...[d0, d1].flatMap((d) => [h0, h1].flatMap((h) => [at(q - depth, d, h), at(q, d, h)])))); } };
  belt(r + 0.13, H1 - 0.08, H1 + 0.1, STRING); belt(r + 0.02, H1 + 0.1, H1 + 0.24, SMOOTH, 26, 0.3); belt(r + 0.12, 8.22, 8.46, STRING, 26, 0.5);
  for (const row of [0, 1]) for (const i of range(54)) { const d = -lim + ((i + 0.5 * row + 0.25) * 2 * lim) / 54, w = lim / 54; out.push(...(row ? [] : [])); fine.push(hull(SMOOTH, ...[d - w * 0.56, d + w * 0.56].flatMap((x) => [H1 + 0.24 + row * 0.245, H1 + 0.485 + row * 0.245].flatMap((h) => [at(r - 0.24, x, h), at(r - 0.02, x, h)])))); }
  belt(r - 0.12, H1 + 0.24, 8.22, '#483c36', 26, 0.06);
  for (const d of [-64, -21.35, 21.35, 64]) {
    const p = polar(c, r - 0.36, d), end = Math.abs(d) > 60, F = plane(polar(c, r + 0.12, d + 9.4), polar(c, r + 0.12, d - 9.4)), L = F.length;
    out.push(F.solid([[0, -LIFT], [L, -LIFT], [L, 2.12], [0, 2.12]], -0.95, 0, RED)); fine.push(bar(F, -0.05, L + 0.05, 2.1, 2.26, 0.05, STRING, -1), bar(F, -0.03, L + 0.03, 1.35, 1.47, 0.04, STRING, -0.98), ...range(3).map((i) => bar(F, 0.04 + (i % 2) * 0.1, L - 0.05 - (i % 3) * 0.08, 0.02 + i * 0.45, 0.4 + i * 0.45, 0.03, ['#5c4b43', '#79685f', '#6e5b51'][i]!, 0)));
    out.push(drum(p, 0.33, 2.24, 0.31, 3.5, PINK, 14)); fine.push(drum(p, 0.46, 2.24, 0.36, 2.44, STRING, 14), drum(p, 0.33, 3.42, 0.62, 3.95, SMOOTH, 12), ...range(12).map((i) => drum(polar(p, 0.44, i * 30), 0.05, 3.5, 0.12, 3.84, i % 2 ? '#7c675c' : STRING, 5, i * 30)));
    out.push(F.solid([[0.05, 3.92], [L - 0.05, 3.92], [L - 0.05, spring + 0.02], [0.05, spring + 0.02]], -0.9, 0.02, STRING)); void end;
  }
  const disc = (q: number, h0: number, h1: number, col: string, half: number): RoofPart => hull(col, ...range(13).map((i) => polar(c, q, -half + (i * 2 * half) / 12)).flatMap(([u, v]) => [[u, v, h0], [u, v, h1]] as const), ...[-1, 1].flatMap((k) => [[E - 0.1, c[1] + k * r * 0.98, h0], [E - 0.1, c[1] + k * r * 0.98, h1]] as const));
  out.push(disc(r - 0.5, 5.95, 6.15, '#b9ab92', 80), disc(r - 0.1, H1 + 0.05, H1 + 0.25, '#77756f', 80));
  out.push(hull('#7d6c60', ...octagon(DRUM.c, DRUM.a - SKIN).flatMap(([u, v]) => [[u, v, 7.55], [u, v, 19.2]] as const)));
  const Q = wall([E, 5.05], [E, -1.85]), F = Q.F, s = Q.s, [d0, d1, w0, w1] = [s(3.45), s(1.75), s(0.35), s(-0.95)]; Q.holes.push({ s0: d0, s1: d1, h0: -LIFT, h1: 5.2 });
  out.push(...ground(Q, [[w0, w1]], { h0: 2.9, h1: 5.1, bar: [4.2, 4.4] }), ...storeys(Q, 0, Q.L, { band: false, first: false, upper: false, base: false }), bar(F, d0, d1, floor, 4.25, 0.04, OAK), bar(F, d0 - 0.15, d1 + 0.15, 5.2, 5.6, SKIN + 0.04, SMOOTH, 0), bar(F, d0, d1, 4.25, 4.42, 0.14, OAK_DARK)); pane(F, d0, d1, 4.42, 5.2, { lights: [1, 1] });
  fine.push(...[0, 1].flatMap((i) => range(4).map((j) => { const x = d0 + (d1 - d0) * (0.25 + i * 0.5), w = 0.32; return bar(F, x - w, x + w, floor + 0.14 + j * 0.6, floor + 0.62 + j * 0.6, 0.075, j % 2 ? '#7a4a2b' : OAK_DARK, 0); })), bar(F, (d0 + d1) / 2 - 0.02, (d0 + d1) / 2 + 0.02, floor, 4.25, 0.09, OAK_DARK, 0));
  const q: UV = [24.1, c[1]]; fine.push(rod(at3(...q, 5.3), at3(...q, 6), 0.02, IRON)); out.push(drum(q, 0.16, 4.75, 0.2, 5.3, '#d8cda9', 6)); fine.push(drum(q, 0.24, 5.28, 0.08, 5.45, IRON, 6));
  const D = (R: number, half: number): UV[] => range(19).map((i) => polar(c, R, -half + (i * 2 * half) / 18));
  out.push(hull(STEP, ...D(FAN.r, FAN.half).flatMap(([u, v]) => [[u, v, -LIFT], [u, v, floor]] as const), ...[-3.1, 5.9].flatMap((v) => [[E - 0.05, v, -LIFT], [E - 0.05, v, floor]] as const)));
  for (const t of EAST_TREADS) { const k = EAST_TREADS.indexOf(t), R = FAN.r + (k + 1) * FAN.go, ringOut = range(19).map((i) => polar(c, R, -FAN.half + (i * 2 * FAN.half) / 18)), ringIn = range(19).map((i) => polar(c, R - FAN.go - 0.15, -FAN.half + (i * 2 * FAN.half) / 18)); for (const i of range(18)) out.push(hull(i % 6 === 2 ? '#836d65' : STEP, ...[ringOut[i]!, ringOut[i + 1]!, ringIn[i + 1]!, ringIn[i]!].flatMap(([u, v]) => [[u, v, -LIFT], [u, v, t.h]] as const))); }
  for (const k of [-1, 1]) {
    const d = k * (FAN.half + 1.6), g = 1.5, R0 = r + 0.1, R1 = FAN.r + (FAN.n - 1) * FAN.go + 0.1, A = (q: number, e: number, h: number): readonly [number, number, number] => at(q, d + e, h);
    out.push(hull(COPE, ...[-g, g].flatMap((e) => [A(R0, e, -LIFT), A(R1, e, -LIFT), A(R0, e, floor + 0.12), A(FAN.r, e, floor + 0.12), A(R1, e, -LIFT + 0.16)])));
    out.push(...railing(at3(...A(R1 - 0.1, 0, -LIFT + 0.14)), at3(...A(FAN.r, 0, floor + 0.1)), { posts: 4 }));
  }
  return [...out, ...nearOnly(fine)];
}

export function westSteps(): RoofPart[] {
  const D = DOOR, out: RoofPart[] = [box(-D.out, D.p0, W + 0.25, D.p1, -LIFT, D.sill, LANDING), ...WEST_TREADS.map((t) => tread(t, LANDING))], end = -D.out - 3 * 0.32;
  for (const v of [D.p0 + 0.06, D.p1 - 0.06]) out.push(...railing(at3(W - 0.35, v, D.sill), at3(-D.out + 0.05, v, D.sill), { posts: 3 }), ...railing(at3(-D.out + 0.05, v, D.sill), at3(end, v, -LIFT + 0.05), { posts: 2 }));
  return out;
}
export function northRails(): RoofPart[] {
  const h = -LIFT + 0.02, o = { colour: '#a2a5a5', posts: 3, bars: false };
  return [...railing(at3(6.25, -15.9, h), at3(6.25, -19.4, h), o), ...railing(at3(4.6, -20.3, h), at3(6.25, -19.4, h), { ...o, posts: 2 })];
}
void [arched, FRAME, quoins, string];
