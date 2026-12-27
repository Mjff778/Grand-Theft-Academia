import type { RoofPart } from '../../appearance/profile.ts';
import { nearOnly } from './near-only.ts';
import { APSE, APSE_EDGES, BOW, BOW_EDGES, DOOR, DRUM, E, EAVE, GUT, H1, H2, H3, N, PAV, polar, SKIN, TABLE, VE, W, type UV } from './victoria-college-plan.ts';
import { great } from './victoria-college-south.ts';
import {
  arched, archHoles, bar, BLIND, BRONZE, BRONZE_LIGHT, CREAM, cellar, DARK, drum, first, FRAME, gableFront, gableRoof, ground, gutter, IRON, LEDGE, ledge, masonry, pane, PALE, pipe, plane, post, quoins, range, RED, ROCK, rod, roll, sash, shaftOn, slits, small, SMOOTH, STRING, string, storeys, strap, voussoirs, wall, wheel, type Hole, type Wall,
} from './victoria-college-walls.ts';
import { at3 } from './victoria-college-plan.ts';


interface Dormer { half: number; foot: number; apex: number; sill: number; head: number; lights: readonly (readonly [number, number])[]; spring: number; r: number; deep: number; finial?: 'wheel' | 'block'; ledge?: number; quoin?: { short: number; long: number } }
function dormer(Q: Wall, c: number, d: Dormer): RoofPart[] {
  const F = Q.F, out: RoofPart[] = [], L = c + d.lights[0]![0], R = c + d.lights.at(-1)![1], H: Hole[] = [...archHoles(c, d.r + d.deep * 0.5, d.spring, d.spring, d.r + d.deep * 0.5, 5), { s0: L, s1: R, h0: d.sill, h1: d.spring }], g = { s: c, half: d.half, foot: d.foot, apex: d.apex };
  Q.holes.push(...H);
  for (const [a, b] of d.lights) out.push(...sash(F, c + a, c + b, d.sill, d.head));
  d.lights.slice(1).forEach(([a], i) => out.push(...post(F, c + d.lights[i]![1], c + a, d.sill, d.head, true)));
  out.push(bar(F, L, R, d.head, d.spring, SKIN + 0.02, SMOOTH), ...quoins(F, L, -1, d.sill, d.spring, d.quoin), ...quoins(F, R, 1, d.sill, d.spring, d.quoin));
  out.push(...arched(F, c, d.r * 2, d.spring, d.spring, { k: 12, cuts: d.r > 1.2 ? [-0.5, 0.5] : [0] }), ...voussoirs(F, c, d.r, d.spring, d.deep, d.r > 1.2 ? 17 : 11), ...nearOnly(roll(F, c, d.r - 0.02, d.spring, 0.12, SKIN + 0.08, STRING, 12)));
  const k = d.ledge ?? d.sill - 0.13; out.push(...ledge(F, c - d.half + 0.15, c + d.half - 0.15, k));
  out.push(...masonry(Q, c - d.half + 0.012, c + d.half - 0.012, GUT + 0.3, d.foot, LEDGE), ...gableFront(Q, { ...g, from: d.foot, finial: d.finial ?? 'block', teeth: false }), ...gableRoof(F, { ...g, apex: d.apex + 0.02 }, {}));
  out.push(bar(F, c - d.half + 0.02, c + d.half - 0.02, GUT, d.foot, 0.02, PALE, -0.3));
  return out;
}

export function east(): RoofPart[] {
  const out: RoofPart[] = [], S = wall([E, VE], [E, DRUM.c[1] + 3.45]), B = wall([E, DRUM.c[1] - 3.45], [E, N]), s = S.s, n = B.s;
  const span = (f: (v: number) => number, list: readonly (readonly [number, number])[]): [number, number][] => list.map(([a, b]) => [f(a), f(b)]);
  out.push(...ground(S, span(s, [[12.34, 10.86], [10.35, 8.95], [8.44, 6.96]])), ...first(S, span(s, [[12.48, 10.94], [10.42, 8.9], [8.38, 6.84]])));
  out.push(...dormer(S, s(9.55), { half: 3.7, foot: 18.2, apex: 21.9, sill: 14.3, head: 16.86, lights: [[-2.22, -1.02], [-0.56, 0.56], [1.02, 2.22]], spring: 17.25, r: 1.68, deep: 0.95, ledge: 13.95, quoin: { short: 0.62, long: 1 } }));
  out.push(...storeys(S, 0, S.L), ...gutter(S.F, 0.5, s(13.35)), ...gutter(S.F, s(5.75), S.L), ...pipe(S.F, s(5.55), 0, GUT + 0.4));
  out.push(...ground(B, span(n, [[-5.65, -7.03], [-7.62, -9], [-9.6, -10.98], [-11.6, -12.98]])), ...first(B, span(n, [[-7.5, -8.98], [-9.5, -10.98], [-11.5, -12.95]]), { lintel: 12.2 }), ...cellar(B, span(n, [[-6.13, -7.18], [-8.65, -10.03], [-11.85, -13.2]])));
  const c = n(-10.23); out.push(...great(B, c, 2.7, 14.25, 0.92, { deep: 1.1, sill: 13.85 }), ...ledge(B.F, c - 3, c + 3, 13.7));
  const g = { s: c, half: 4.75, foot: 16.65, apex: 21.4 };
  out.push(...storeys(B, 0, B.L, { top: 16.65 }), ...gableFront(B, { ...g, from: 16.65 }), ...gableRoof(B.F, { ...g, foot: 16.1, apex: 20.85 }, { reach: 7, cheek: PALE }), ...gutter(B.F, 0, n(-4.2)));
  for (const v of [-4.55, N + 0.02]) out.push(...shaftOn([E + 0.03, v], 0.48, { foot: 11.45, cone: 17.6, tip: 20.7, rings: [14.3, 16.1], red: [[13.1, 13.7], [16.55, 17.1]] }));
  return out;
}

export function north(): RoofPart[] {
  const out: RoofPart[] = [], A = wall([E, N], [5.05, N]), B = wall([-5.05, N], [W, N]), a = A.s, b = B.s;
  const span = (f: (u: number) => number, list: readonly (readonly [number, number])[]): [number, number][] => list.map(([p, q]) => [f(p), f(q)]);
  out.push(...ground(A, span(a, [[18.5, 16.95], [16.55, 15.7], [15.2, 13.95]])), ...ground(A, span(a, [[9.58, 8.44], [7.95, 6.87]]), { h0: 3, h1: 5.95, bar: false }));
  out.push(...first(A, span(a, [[19, 17.45], [16.9, 15.35], [14.8, 13.4]])), ...first(A, span(a, [[10.35, 9.25]])), ...first(A, span(a, [[7.45, 6.38]])), ...cellar(A, span(a, [[10.11, 8.32], [7.76, 6.09]]), 0.3, 1.5));
  for (const u of [16.35, 8.75]) out.push(...dormer(A, a(u), { half: 2.35, foot: 18.45, apex: 20.9, sill: 14.05, head: 16.4, lights: [[-1.13, -0.17], [0.17, 1.13]], spring: 16.75, r: 0.98, deep: 0.6, ledge: 13.85 }));
  out.push(...storeys(A, 0, A.L), ...gutter(A.F, 0.5, a(18.85)), ...gutter(A.F, a(13.9), a(11.25)), ...gutter(A.F, a(6.25), A.L));
  const M = wall([-8.1, N - 0.3], [-17.75, N - 0.3]), m = M.s, F = M.F, c = m(-12.9);
  out.push(...ground(B, span(b, [[-6.9, -8.5]])), ...ground(B, span(b, [[-12.82, -14.26], [-15.63, -17.08]])), ...first(B, span(b, [[-6.2, -7.5]])), ...cellar(B, span(b, [[-6.8, -8.45], [-12.93, -14.5], [-15.85, -17.33]])));
  out.push(...first(M, span(m, [[-9.44, -10.49], [-11.3, -12.36], [-13.36, -14.42], [-15.3, -16.36]])));
  M.holes.push({ s0: m(-9.48), s1: m(-16.3), h0: 14.15, h1: 16.35 });
  const five = range(5).map((i): [number, number] => [m(-9.48) + i * 1.43, m(-9.48) + i * 1.43 + 1.1]);
  five.forEach(([p, q], i) => { out.push(...sash(F, p, q, 14.15, 16.35)); if (i) out.push(...post(F, five[i - 1]![1], p, 14.15, 16.35, true)); });
  out.push(...quoins(F, five[0]![0], -1, 14.15, 16.35), ...quoins(F, five[4]![1], 1, 14.15, 16.35), bar(F, five[0]![0] - 0.4, five[4]![1] + 0.4, 16.35, 16.9, SKIN + 0.03, RED, 0), string(F, 0.1, M.L - 0.1, 14.03, { tall: 0.24, out: SKIN + 0.2 }), string(F, 0.1, M.L - 0.1, 17.05));
  out.push(bar(F, 0, M.L, 7.95, 8.35, SKIN + 0.06, SMOOTH, -0.3), ...masonry(M, 0.012, M.L - 0.012, 8.35, 18.2, LEDGE), string(F, -0.05, M.L + 0.05, H2), string(F, -0.05, M.L + 0.05, H3), bar(F, 0.02, M.L - 0.02, 8.2, 18.2, 0, PALE, -0.28));
  out.push(...nearOnly(range(22).map((i) => 0.2 + (i * (M.L - 0.4)) / 21).map((s) => F.solid([[s - 0.12, 7.62], [s + 0.12, 7.62], [s + 0.16, 7.98], [s - 0.16, 7.98]], -0.3, SKIN + 0.02, i7(s)))));
  out.push(...slits(M, [-12.25, -12.9, -13.55].map(m), 0.34, 19.4, 20.8), ...gableFront(M, { s: c, half: 4.83, foot: 18.2, apex: 23.03, from: 18.2 }));
  const G = wall([-5.2, N], [W, N]), gs = G.s(-12.8);
  out.push(...masonry(G, 0.2, G.L - 0.012, 15.7, 18.6, LEDGE, { slope: { s: gs, half: 7.45, foot: 15.7, apex: 23.15 } }));
  for (const k of [-1, 1]) out.push(G.F.solid([[gs + k * 7.75, 15.45], [gs + k * 7.75, 15.8], [gs + k * 4.4, 19.15], [gs + k * 4.4, 18.8]], -0.45, SKIN + 0.14, STRING));
  out.push(...storeys(B, 0, B.L, { top: 15.7 }));
  out.push(...shaftOn([W - 0.02, N - 0.02], 0.48, { foot: 11.45, cone: 17.6, tip: 20.7, rings: [14.3], red: [[13.1, 13.7]] }));
  return out;
}
const i7 = (s: number): string => (Math.round(s * 10) % 2 ? RED : SMOOTH);
export function apse(): RoofPart[] {
  const out: RoofPart[] = [], fine: RoofPart[] = [], c = APSE.c, r = APSE.r, e = APSE_EDGES;
  for (const i of range(e.length - 1)) {
    const a = e[i]!, b = e[i + 1]!, Q = wall(polar(c, r, b), polar(c, r, a)), F = Q.F, L = Q.L, m = L / 2, glazed = i % 2 === 1, o = 0.02;
    if (glazed) {
      const w = i === 1 || i === 9 ? 1.5 : 1.86, spring = 12.2;
      if (i === 1) out.push(...cellar(Q, [[m - w / 2, m + w / 2]], 0.35, 1.45));
      out.push(...ground(Q, [[m - w / 2, m + w / 2]], { h0: 3.3, h1: 6.3, bar: [5.12, 5.38] }));
      Q.holes.push(...archHoles(m, w / 2 + 0.2, spring, spring, w / 2 + 0.2, 4), { s0: m - w / 2, s1: m + w / 2, h0: 9.4, h1: spring });
      out.push(...arched(F, m, w, 9.4, spring, { k: 12 }), ...voussoirs(F, m, w / 2, spring, 0.55, 11, { clip: [0.01, L - 0.01] }), ...quoins(F, m - w / 2, -1, 9.4, spring, { short: 0.12, long: 0.3 }), ...quoins(F, m + w / 2, 1, 9.4, spring, { short: 0.12, long: 0.3 }));
      fine.push(...[10.85, 12.12].map((h) => bar(F, m - w / 2 + 0.05, m + w / 2 - 0.05, h - 0.045, h + 0.045, 0.15, '#c9c5bf')), ...roll(F, m, w / 2 - 0.02, spring, 0.1, SKIN + 0.07, SMOOTH, 12));
    }
    out.push(...masonry(Q, o, L - o, -0.3, TABLE - 0.16, ROCK, { out: SKIN + 0.07 }), ...masonry(Q, 0, L, TABLE - 0.1, H1, ROCK), ...masonry(Q, 0, L, H1, 9.2, LEDGE), ...masonry(Q, 0, L, 9.2, 13.9, LEDGE));
    out.push(string(F, -0.04, L + 0.04, TABLE - 0.1, { tall: 0.3, out: SKIN + 0.16, colour: '#604e45' }), string(F, -0.03, L + 0.03, H1), string(F, -0.03, L + 0.03, 9.24, { tall: 0.24, out: SKIN + 0.17 }));
    const n = Math.max(1, Math.round(L / 0.2)), g = L / n; fine.push(...range(5).flatMap((row) => range(n).filter((j) => (j + row + i) % 2 === 0).map((j) => bar(F, j * g, (j + 1) * g, 13.0 + row * 0.18, 13.18 + row * 0.18, SKIN + 0.05, j % 3 ? SMOOTH : RED, SKIN - 0.05))).filter((_, j) => glazed || j >= 0));
    out.push(...gutterAt(F, -0.02, L + 0.02));
  }
  const Q = wall(polar(c, r, 348), polar(c, r, 322)), F = Q.F, m = Q.L / 2, t = SKIN + 0.08;
  out.push(bar(F, m - 0.95, m + 0.95, -0.3, 1.56, t, '#a3a5a4', 0)); for (const k of [-1, 1]) { pane(F, m + k * 0.45 - 0.3, m + k * 0.45 + 0.3, 0.75, 1.35, { t, glass: '#3a4146' }); fine.push(bar(F, m + k * 0.45 - 0.43, m + k * 0.45 + 0.43, -0.28, 0.6, t + 0.03, '#8d9091', t), bar(F, m + k * 0.08 - 0.015, m + k * 0.08 + 0.015, 0.5, 0.95, t + 0.1, '#c8c9c8', t)); }
  const R = r + 0.42, P = range(17).map((i) => polar(c, R, 180 + (i * 180) / 16)), top = [...at3(c[0], c[1] + 0.1, 21.2)] as [number, number, number];
  out.push({ type: 'crystal', colour: '#4e545c', corners: [...P.map((p) => at3(...p, EAVE)), at3(R, -13.5, EAVE), at3(-R, -13.5, EAVE), top, at3(0, -9.8, 21.2)] });
  APSE_SLATES.push(...range(16).map((i) => [at3(...P[i]!, EAVE), at3(...P[i + 1]!, EAVE), top]));
  out.push(drum([0, -15.5], 0.24, 21.05, 0.1, 21.9, '#8b9193', 8), drum([0, -15.5], 0.09, 21.9, 0.05, 23, '#8b9193', 6), ...nearOnly([rod(at3(-0.42, -15.5, 22.45), at3(0.42, -15.5, 22.45), 0.06, '#8b9193'), drum([0, -15.5], 0.2, 21.9, 0.2, 22.05, '#8b9193', 8)]));
  return [...out, ...nearOnly(fine)];
}
export const APSE_SLATES: (readonly [number, number, number])[][] = [];
const gutterAt = (F: Wall['F'], s0: number, s1: number): RoofPart[] => {
  const n = Math.max(1, Math.round((s1 - s0) / 0.4)), g = (s1 - s0) / n;
  return [bar(F, s0, s1, 13.88, 14.85, SKIN + 0.08, BRONZE), { type: 'crystal', colour: BRONZE, corners: [s0, s1].flatMap((s) => [[-0.05, 14.8], [SKIN + 0.3, 14.85], [SKIN + 0.55, 15.15], [SKIN + 0.55, EAVE], [-0.05, EAVE]].map(([t, h]) => F.at3(s, t!, h!))) },
    ...nearOnly([bar(F, s0, s1, 13.86, 14, SKIN + 0.15, BRONZE_LIGHT, 0), ...range(n).map((i) => s0 + (i + 0.5) * g).map((s) => F.solid([[s - 0.05, 14], [s + 0.05, 14], [s + 0.12, 14.6], [s - 0.12, 14.6]], SKIN, SKIN + 0.17, BRONZE_LIGHT)), bar(F, s0, s1, EAVE - 0.1, EAVE + 0.04, SKIN + 0.6, BRONZE_LIGHT, SKIN + 0.45)])];
};

export function west(): RoofPart[] {
  const out: RoofPart[] = [], j = 4.0, A = wall([W, N], [W, BOW.c[1] - j]), B = wall([W, BOW.c[1] + j], [W, PAV.back]), a = A.s, b = B.s;
  const span = (f: (v: number) => number, list: readonly (readonly [number, number])[]): [number, number][] => list.map(([p, q]) => [f(p), f(q)]);
  out.push(...ground(B, span(b, [[8.78, 9.76], [10.76, 11.74], [12.74, 13.72]])), ...first(B, span(b, [[8.9, 9.88], [10.87, 11.85], [12.84, 13.82]])));
  out.push(...dormer(B, b(12.85), { half: 2.4, foot: 18.3, apex: 20.75, sill: 14.2, head: 16.6, lights: [[-1.0, -0.15], [0.15, 1.0]], spring: 16.95, r: 0.95, deep: 0.6, ledge: 14 }));
  out.push(...storeys(B, 0, B.L), ...gutter(B.F, b(8.45), b(10.35)), ...gutter(B.F, b(15.35), B.L + 1.6));
  out.push(...ground(A, span(a, [[-7.5, -6.3], [-9.45, -8.25]])), ...ground(A, span(a, [[-13.6, -12.4]])), ...first(A, span(a, [[-7.7, -6.4], [-9.6, -8.3]])), ...first(A, span(a, [[-4.1, -3.1]])), ...first(A, span(a, [[-13.6, -12.4]])), ...cellar(A, span(a, [[-7.8, -5.9], [-13.7, -12.3]])));
  out.push(...dormer(A, a(-8), { half: 2.4, foot: 18.3, apex: 20.75, sill: 14.2, head: 16.6, lights: [[-1.0, -0.15], [0.15, 1.0]], spring: 16.95, r: 0.95, deep: 0.6, ledge: 14 }));
  const [d0, d1] = [a(DOOR.v0), a(DOOR.v1)], F = A.F, sill = DOOR.sill; A.holes.push({ s0: d0, s1: d1, h0: sill, h1: 3.0 }, { s0: d0, s1: d1, h0: 3.55, h1: 4.6 });
  out.push(bar(F, d0, d1, sill, 3, 0.06, CREAM, -0.02), bar(F, a(-4.7), a(-1.95), 3.02, 3.32, SKIN + 1.3, '#a7a49c', 0), bar(F, d0 - 0.3, d1 + 0.3, 4.6, 5.05, SKIN + 0.04, SMOOTH, 0));
  pane(F, d0, d1, 3.55, 4.6, { lights: [1, 1] }); pane(F, d1 - 0.36, d1 - 0.08, 0.5, 2.85, { t: 0.06 }); pane(F, d0 + 0.2, d0 + 0.72, 1.35, 2.35, { t: 0.06, glass: '#3a4146' });
  out.push(...nearOnly([bar(F, d0 + 0.04, d1 - 0.42, sill + 0.03, 2.92, 0.09, '#d8d0bd', 0), bar(F, d1 - 0.5, d1 - 0.46, 1.1, 1.6, 0.19, IRON, 0.08), bar(F, d0 - 0.06, d1 + 0.06, 2.92, 3.02, 0.14, FRAME, 0)]), { type: 'scoreLines', faces: [[F.at3(d0, 0.2, 3.55), F.at3(d1, 0.2, 3.55), F.at3(d1, 0.2, 4.6), F.at3(d0, 0.2, 4.6)]], dir: 'ribs', pitch: 0.12, width: 0.022, out: 0.01, colour: '#8f9290' });
  out.push(...storeys(A, 0, A.L), ...gutter(A.F, 0.5, a(-10.5)), ...gutter(A.F, a(-5.5), a(-3.3)));
  const X = wall([W, BOW.c[1] - 6.2], [W, BOW.c[1] + 6.2]), c = X.L / 2, G = X.F, half = 5.75, foot = 16.35, apex = 22.1, w = 0.5, g = { s: c, half, foot, apex };
  const at = range(7).map((i) => c - 2.64 + i * 0.88); X.holes.push({ s0: at[0]! - w / 2, s1: at[6]! + w / 2, h0: 15.6, h1: 16.7 }, { s0: at[0]! - 0.4, s1: at[6]! + 0.4, h0: 16.7, h1: 17.1 });
  at.forEach((s, i) => { out.push(...arched(G, s, w, 15.6, 16.7, { k: 8 }), ...voussoirs(G, s, w / 2, 16.7, 0.3, 7, { clip: [s - 0.44, s + 0.44] })); if (i) out.push(bar(G, at[i - 1]! + w / 2, s - w / 2, 15.6, 16.72, SKIN, SMOOTH), bar(G, at[i - 1]! + w / 2, s - w / 2, 16.7, 17.1, SKIN - 0.03, RED)); });
  out.push(...quoins(G, at[0]! - w / 2, -1, 15.6, 16.7, { long: 0.4 }), ...quoins(G, at[6]! + w / 2, 1, 15.6, 16.7, { long: 0.4 }), string(G, at[0]! - 0.6, at[6]! + 0.6, 15.5), string(G, c - 3.7, c + 3.7, 18.45), ...slits(X, [c - 0.34, c + 0.34], 0.34, 18.85, 20.15));
  out.push(...masonry(X, c - half + 0.012, c + half - 0.012, H3 + 0.3, foot, LEDGE), ...gableFront(X, { ...g, from: foot }), ...gableRoof(G, { ...g, foot: 15.8, apex: 21.55 }, { reach: 8, cheek: PALE }));
  out.push(bar(G, c - half + 0.03, c + half - 0.03, 14.4, foot, 0.02, PALE, -0.4));
  return out;
}
export function bow(): RoofPart[] {
  const out: RoofPart[] = [], fine: RoofPart[] = [], c = BOW.c, r = BOW.r, e = BOW_EDGES, P = (q: number, d: number): UV => polar(c, q, d);
  for (const i of range(e.length - 1)) {
    const Q = wall(P(r, e[i + 1]!), P(r, e[i]!)), F = Q.F, L = Q.L, m = L / 2, lit = i === 1 || i === 3 || i === 5 || i === 7;
    if (lit) out.push(...ground(Q, [[m - 0.45, m + 0.45]], { bar: [4.7, 4.95] }), ...first(Q, [[m - 0.45, m + 0.45]], { h0: 8.6, h1: 11.65, lintel: 12.3, quoin: false }), bar(F, 0, m - 0.45, 8.5, 12.3, SKIN + 0.02, SMOOTH, 0), bar(F, m + 0.45, L, 8.5, 12.3, SKIN + 0.02, SMOOTH, 0));
    out.push(...masonry(Q, 0, L, -0.3, TABLE - 0.16, ROCK, { out: SKIN + 0.07 }), ...masonry(Q, 0, L, TABLE - 0.1, H1, ROCK), ...masonry(Q, 0, L, H1, H2, ROCK), ...masonry(Q, 0, L, H2, 12.2, i === 4 ? ROCK : LEDGE), ...masonry(Q, 0, L, 12.2, 12.9, ROCK));
    out.push(string(F, -0.04, L + 0.04, TABLE - 0.1, { tall: 0.3, out: SKIN + 0.16, colour: '#604e45' }), string(F, -0.03, L + 0.03, H1), string(F, -0.03, L + 0.03, H2), string(F, -0.06, L + 0.06, 13, { tall: 0.34, out: SKIN + 0.34 }));
    out.push(bar(F, -0.03, L + 0.03, 14.02, 14.3, SKIN + 0.26, STRING, -0.05), bar(F, 0, L, 13.1, 13.24, SKIN + 0.2, STRING, -0.05));
    const n = Math.max(1, Math.round(L / 0.3)); fine.push(...range(n).map((k) => { const s = ((k + 0.5) * L) / n; return F.solid([[s - 0.1, 13.2], [s + 0.1, 13.2], [s + 0.075, 14.05], [s - 0.075, 14.05]], SKIN - 0.08, SKIN + 0.16, '#87695e'); }), ...range(Math.max(1, Math.round(L / 0.25))).map((k) => { const s = ((k + 0.5) * L) / Math.max(1, Math.round(L / 0.25)); return bar(F, s - 0.06, s + 0.06, 12.62, 12.84, SKIN + 0.18, SMOOTH); }));
    out.push(bar(F, 0, L, 13.2, 14.05, SKIN - 0.14, DARK, -0.1));
  }
  return [...out, ...nearOnly(fine)];
}
void [BLIND, EAVE, plane, small, strap, wheel];
