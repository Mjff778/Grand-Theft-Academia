import type { RoofPart } from '../../appearance/profile.ts';
import { nearOnly } from './near-only.ts';
import { E1, E2, EAVE2, NW, octagon, ROUND, S1, S3, side, STEP, SW1, W1, W2, WING, type AB, type Side } from './stewart-building-plan.ts';
import {
  arch, archSash, bar, between, CARVED, CHEEK, chequers, closed, column, COPPER, coping, course, DARK, ESCAPE, fence, flat, forward, gutter, hole, hull, louvres, pane, PALE, PLAIN, prism, range, round, sash, SET, SHADOW, skin, slab, steps, STONE, TAN, transomed, YELLOW, YELLOW_MORTAR, type Hole,
} from './stewart-building-pieces.ts';
import { turretLights } from './stewart-building-turrets.ts';
import { ringStones } from './stonework.ts';

const at = (S: Side) => (p: number, q: number, y0: number, y1: number, r = false): Hole => hole(S, p, q, y0, y1, r);

export function eastGable(): RoofPart[] {
  const S = side([E1, STEP], [E1, ROUND.c[1]]), F = S.F, s = S.s, h = at(S), out: RoofPart[] = [], apex = { s: s(-13.75), y: 28.25 }, foot = { s: 0, y: 21.45 };
  const low = h(-11.95, -13.05, 0.6, 1.85), ground = h(-11.95, -13, 3.5, 6.85), second = h(-11.95, -13, 8.5, 10.75), blank = h(-11.95, -13.05, 12.1, 14.4), three = [-11.91, -13.33, -14.75].map((b) => h(b - 0.42, b + 0.42, 16.15, 18.2, true)), cross = [h(-12.72, -13.24, 19.6, 21), h(-13.5, -14.02, 19.6, 21), h(-12.72, -13.24, 21.25, 22.55), h(-13.5, -14.02, 21.25, 22.55)];
  const holes = [low, ground, second, blank, ...three, between(three[0]!, three[2]!, 17.78), ...cross], lim = (y: number): readonly [number, number] => [y < foot.y ? 0 : ((y - foot.y) / (apex.y - foot.y)) * apex.s, y < 15.6 ? F.length : y < 24.9 ? s(-16.3) : apex.s + ((apex.y - y) / 1.12)];
  out.push(...skin(flat(S), 0.004, F.length, 0, apex.y, holes, { lim, cuts: [15.6, 24.9, ...steps(foot.y, apex.y)] }));
  out.push(closed(F, low), ...transomed(F, ground, 5.55, 5.75), ...sash(F, second), closed(F, blank), ...archSash(F, three[0]!), closed(F, three[1]!), closed(F, three[2]!), ...cross.flatMap((q) => sash(F, q, { rail: 0, blind: 0, sill: false, head: false })));
  for (const q of three) out.push(...arch(F, (q.s0 + q.s1) / 2, q.s1 - q.s0, q.y1, { ring: 0.27, out: 0.02 }));
  for (const b of [-12.62, -14.04]) for (const d of [-0.1, 0.1]) out.push(...column(F, s(b + d), -0.12, 0.085, 16.1, 17.8, { wide: 1.6, cap: 0.24 }));
  out.push(bar(F, s(-12.6), s(-14.14), 19.42, 19.6, 0.07, STONE, -0.3), bar(F, s(-12.7), s(-14.04), 21, 21.25, 0.02, STONE, -0.3));
  out.push(coping(F, [-0.12, foot.y - 0.1], [apex.s, apex.y], COPPER, { w: 0.18, out: 0.12, back: 0.36 }), coping(F, [F.length - 0.8, apex.y - (F.length - 0.8 - apex.s) * 1.12], [apex.s, apex.y], COPPER, { w: 0.18, out: 0.12, back: 0.36 }), bar(F, -0.25, 0.45, foot.y - 0.35, foot.y - 0.08, 0.14, STONE, -0.5));
  return out;
}
const DORMERS = [3.34, -1.98, -7.33] as const, ARCHES = [3.43, -1.9, -7.1] as const, BLIND_ARCHES = [7.2, 5.45, 3.67, 1.82, 0.02, -1.8, -3.6, -5.4, -7.2, -9];
export function eastWall(): RoofPart[] {
  const S = side([E2, 7.95], [E2, STEP]), F = S.F, s = S.s, h = at(S), out: RoofPart[] = [], fine: RoofPart[] = [];
  const low = ([[4, 4.94], [2.51, 3.42], [-1.61, -0.65], [-3.05, -2.09], [-6.99, -6.11], [-8.47, -7.56]] as const).map(([p, q]) => h(p, q, 0.45, 2.02)), great = ARCHES.map((b) => h(b - 1.22, b + 1.22, 3.5, 7.36, true));
  const second = ([[6.98, 7.84], [3.85, 5.04], [2.14, 3.35], [-1.59, -0.42], [-3.26, -2.09]] as const).map(([p, q]) => h(p, q, 8.5, 10.75)), shut = ([[-6.96, -5.8], [-8.59, -7.42]] as const).map(([p, q]) => h(p, q, 8.5, 10.75)), blind = h(5.75, 7.2, 16.2, 17.3);
  const arcade = BLIND_ARCHES.filter((_, i) => i !== 2).map((b) => h(b - 0.7, b + 0.7, b === -9 ? 12.25 : 12.2, 14.5, true));
  const gaps = DORMERS.map((b) => h(b - 1.62, b + 1.62, 15.4, EAVE2 + 1));
  out.push(...skin(flat(S), 0.004, F.length, 0, EAVE2, [...low, ...great, ...second, ...shut, blind, ...arcade, ...gaps]));
  arcade.forEach((q, i) => { const c = (q.s0 + q.s1) / 2; out.push(...arch(F, c, 1.4, 14.5, { ring: 0.2, out: 0.015, k: 10 })); if (i === 4 || i === 7) out.push(...archSash(F, { ...q, s0: c - 0.6, s1: c + 0.6, y0: 12.35, y1: 14.35 }, { t: -0.17, rail: 0.45 }), bar(F, q.s0, q.s1, 12.1, 12.36, -0.05, STONE, -0.3)); else out.push(bar(F, q.s0 - 0.02, q.s1 + 0.02, 12.18, 14.52, -0.11, '#998369', -0.33)); });
  { const c = s(3.67); fine.push(...ringStones(F, c, 0.86, 13.55, DARK, { deep: 0.2, out: 0.03, k: 10 }), F.solid(round(c, 13.55, 0.62, 16), -0.1, 0.02, DARK), F.solid(round(c, 13.55, 0.42, 14), -0.1, 0.035, SHADOW), bar(F, c - 0.24, c + 0.24, 13.35, 13.8, 0.12, '#1f1f1e')); }
  for (const q of great) {
    const c = (q.s0 + q.s1) / 2, t0 = 5.3, t1 = 5.52;
    for (const k of [-1, 1]) out.push(...sash(F, { s0: c + (k < 0 ? -1.12 : 0.08), s1: c + (k < 0 ? -0.08 : 1.12), y0: q.y0 + 0.04, y1: t0 }, { frame: TAN, rail: 0.42, sill: false, head: false, blind: 0 }));
    out.push(...archSash(F, { s0: c - 1.14, s1: c + 1.14, y0: t1, y1: 7.28 }, { frame: TAN, rail: 0, sill: false }), ...arch(F, c, 2.44, 7.36, { ring: 0.34, k: 14, out: 0.02 }));
    out.push(bar(F, q.s0, q.s1, t0, t1, SET + 0.12, TAN, -0.3), bar(F, c - 0.08, c + 0.08, q.y0, t0, SET + 0.1, TAN, -0.3), bar(F, q.s0 - 0.1, q.s1 + 0.1, q.y0 - 0.17, q.y0 + 0.02, 0.08, STONE, -0.3));
    fine.push(...ringStones(F, c, 3.12, 6.14, CARVED, { deep: 0.1, out: 0.08, k: 26 }), ...ringStones(F, c, 2.24, 6.14, DARK, { deep: 0.1, out: -0.07, k: 16, t0: -0.2 }), ...[-1, 1].flatMap((k) => [bar(F, c + k * 1.61 - 0.05, c + k * 1.61 + 0.05, q.y0, 6.14, 0.08, CARVED), bar(F, c + k * 1.17 - 0.05, c + k * 1.17 + 0.05, q.y0, 6.14, -0.07, DARK, -0.2)]));
    const G = forward(F, SET); fine.push(...ringStones(G, c, 1.72, 6.14, '#5a5243', { deep: 0.025, out: 0.09, k: 16, t0: 0.03 }), ...range(11).map((i) => { const a = (Math.PI * (i + 1)) / 12, p = (r: number, d: number): [number, number] => [c + r * Math.cos(a) - d * Math.sin(a), 6.14 + r * Math.sin(a) + d * Math.cos(a)]; return G.solid([p(0.87, -0.012), p(0.87, 0.012), p(1.06, 0.012), p(1.06, -0.012)], 0.03, 0.09, '#5a5243'); }), bar(G, c - 1.06, c + 1.06, t1 + 0.27, t1 + 0.295, 0.09, '#5a5243', 0.03), ...range(11).map((i) => bar(G, c - 0.96 + i * 0.192, c - 0.935 + i * 0.192, t1 + 0.06, t1 + 0.28, 0.09, '#5a5243', 0.03)));
  }
  for (const [p, q] of [[7.95, ARCHES[0] + 1.68], [ARCHES[0] - 1.68, ARCHES[1] + 1.68], [ARCHES[1] - 1.68, ARCHES[2] + 1.68], [ARCHES[2] - 1.68, STEP]] as const) out.push(bar(F, s(p), s(q), 5.3, 5.8, 0.012, '#a99779'));
  out.push(...low.flatMap((q) => sash(F, q, { frame: TAN, blind: 0.1 })), ...second.flatMap((q) => sash(F, q)), ...shut.map((q) => closed(F, q)), closed(F, blind));
  out.push(bar(F, 0, F.length, 11.78, 11.95, 0.07, CARVED), ...chequers(flat(S, 0.03), 0, F.length, 11.6, 11.78, DARK, { pitch: 0.16, rows: 1 }));
  for (const b of DORMERS) out.push(...dormer(b));
  for (const [p, q] of [[7.95, DORMERS[0] + 1.62], [DORMERS[0] - 1.62, DORMERS[1] + 1.62], [DORMERS[1] - 1.62, DORMERS[2] + 1.62], [DORMERS[2] - 1.62, STEP]] as const) out.push(...gutter([[E2, p], [E2, q]], 17.75, 18.45));
  for (const b of [7, 3.4, -1.9, -7]) fine.push(bar(F, s(b) - 0.17, s(b) + 0.17, 2.28, 2.46, 0.24, '#e9dcb8'), bar(F, s(b) - 0.19, s(b) + 0.19, 2.44, 2.5, 0.27, '#4a4a48'));
  fine.push(bar(F, s(0.5), s(0.1), 2.0, 2.45, 0.03, '#d8d8d2'), bar(F, s(5.75), s(5.5), 2, 2.32, 0.03, '#cfd0c8'), bar(F, s(-9.2), s(-9.42), 2, 2.32, 0.03, '#cfd0c8'));
  return [...out, ...nearOnly(fine)];
}
function dormer(b: number): RoofPart[] {
  const S = side([E2, b + 1.62], [E2, b - 1.62]), F = S.F, m = F.length / 2, half = 1.62, foot = 20.75, tip = 23.45, out: RoofPart[] = [], fine: RoofPart[] = [], w = 2.06, spring = 20.2, crown = spring + w / 2;
  const rows = [[16.15, 17.35], [17.53, 18.7], [18.88, 20.02]] as const, lights = rows.flatMap(([y0, y1]) => [-1, 1].map((k): Hole => ({ s0: m + (k < 0 ? -w / 2 : 0.13), s1: m + (k < 0 ? -0.13 : w / 2), y0, y1 }))), head: Hole = { s0: m - w / 2, s1: m + w / 2, y0: spring, y1: crown, round: true };
  out.push(...skin(flat(S), 0.004, F.length - 0.004, 15.4, tip, [{ s0: m - w / 2, s1: m + w / 2, y0: rows[0][0], y1: spring }, head], { cuts: steps(foot, tip, 0.12), lim: (y) => { const v = y < foot ? half : half * (1 - (y - foot) / (tip - foot)); return [m - v, m + v]; } }));
  for (const [i, q] of lights.entries()) out.push(...sash(F, q, { rail: 0, blind: i < 2 ? 0.3 : 0, sill: i < 2, head: false }));
  out.push(bar(F, m - 0.13, m + 0.13, rows[0][0], spring, 0, STONE, -0.32), ...rows.slice(1).map(([y]) => bar(F, m - w / 2, m + w / 2, y - 0.18, y, -0.02, STONE, -0.32)), bar(F, m - w / 2, m + w / 2, 20.02, spring + 0.05, -0.02, STONE, -0.32));
  const G = forward(F, -0.1), C3 = [[-0.5, 0.33, 0.27], [0.5, 0.33, 0.27], [0, 0.66, 0.25]] as const;
  out.push(...archSash(F, { s0: m - w / 2 - 0.02, s1: m + w / 2 + 0.02, y0: spring, y1: crown + 0.02 }, { rail: 0, sill: false }), ...arch(F, m, w, crown, { ring: 0.32, k: 12, out: 0.03 }));
  for (const [u, v, r] of C3) fine.push(...range(10).map((i) => { const p = (g: number, j: number): [number, number] => [m + u + g * Math.cos((j * Math.PI) / 5), spring + v + g * Math.sin((j * Math.PI) / 5)]; return G.solid([p(r, i), p(r, i + 1), p(r + 0.1, i + 1), p(r + 0.1, i)], -0.05, 0.04, STONE); }));
  fine.push(G.solid([[m - 0.18, spring], [m + 0.18, spring], [m, spring + 0.36]], -0.05, 0.02, STONE));
  for (const k of [-1, 1]) out.push(coping(F, [m + k * (half + 0.2), foot - 0.3], [m, tip], COPPER, { w: 0.13, out: 0.12, back: 0.26 }), bar(F, m + k * (half - 0.02) - 0.2, m + k * (half - 0.02) + 0.2, foot - 0.45, foot - 0.12, 0.12, STONE, -0.4));
  out.push(prism([[E2 - 0.3, b - half + 0.01], [E2 - 0.3, b + half - 0.01], [E2 - 3.9, b + half - 0.01], [E2 - 3.9, b - half + 0.01]], EAVE2 - 0.3, foot, CHEEK));
  return [...out, ...nearOnly(fine)];
}
export const DORMER = { at: DORMERS, half: 1.62, foot: 20.75, tip: 23.45 } as const;

export function southWalls(): RoofPart[] {
  const out: RoofPart[] = [];
  const W = side([W2, S1], [WING.a0, S1]), w = at(W), a = [w(-5.6, -4.5, 14.95, 16.85), w(-5.6, -4.5, 11.75, 13.85), w(-5.6, -4.5, 8.25, 10.4), w(-5.6, -4.5, 4.6, 6.6), w(-2.85, -2.02, 13.2, 15.1), w(-2.85, -2.02, 8.95, 11.5), w(-2.85, -2.02, 5.2, 7.2)];
  out.push(...skin(flat(W), 0.004, W.F.length, 0, EAVE2, a), ...a.flatMap((q) => sash(W.F, q)), ...gutter([[W2, S1], [WING.a0, S1]], 17.75, 18.2, { out: 0.32 }));
  const V = side([WING.a0, WING.b], [WING.a1, WING.b]), v = at(V), b = [w0(1.35, 2.35, 15.25, 17.2), w0(1.35, 2.35, 10.4, 12.4), w0(1.35, 2.35, 6.2, 8.2)], apex = { s: V.s(0.95), y: 22.5 }, foot = 18.35;
  function w0(p: number, q: number, y0: number, y1: number): Hole { return v(p, q, y0, y1); }
  const lim = (y: number): readonly [number, number] => (y < foot ? [0, V.F.length] : [((y - foot) / (apex.y - foot)) * apex.s, y < 20.9 ? V.F.length : apex.s + (apex.y - y) * 0.7]);
  out.push(...skin(flat(V), 0.004, V.F.length, 0, apex.y, b, { lim, cuts: [20.9, ...steps(foot, apex.y)] }), ...b.flatMap((q) => sash(V.F, q)));
  out.push(coping(V.F, [-0.15, foot - 0.12], [apex.s, apex.y], STONE, { w: 0.2, back: 0.45 }), coping(V.F, [apex.s + 1.2, apex.y - 1.75], [apex.s, apex.y], STONE, { w: 0.2, back: 0.45 }));
  for (const S of [side([WING.a0, S1], [WING.a0, WING.b]), side([WING.a1, WING.b], [WING.a1, S3])]) out.push(...skin(flat(S), 0.004, S.F.length, 0, S.F.length > 1.5 ? 18.6 : foot, []));
  const R = side([WING.a1, S3], [9.75, S3]), r = at(R), F = R.F, c = [r(7.9, 8.9, 15, 16.85), r(7.9, 8.9, 11.95, 13.75), r(7.9, 8.9, 8.3, 10.4), r(7.9, 8.9, 3.15, 5.5)], vent = r(7.85, 8.8, 0.25, 1.75), d = [r(5.35, 6.35, 13.55, 16.6), r(5.35, 6.35, 10.35, 12.85), r(5.35, 6.35, 6.75, 9.2), r(5.35, 6.35, 3.25, 6.0)];
  out.push(...skin(flat(R), 0, F.length, 0, EAVE2, [...c, vent, ...d]), ...c.flatMap((q, i) => sash(F, q, i === 3 ? { rail: 0.62 } : {})), ...louvres(F, vent), ...d.map((q) => bar(F, q.s0 - 0.02, q.s1 + 0.02, q.y0 - 0.02, q.y1 + 0.02, -0.12, '#a8925f', -0.32)));
  out.push(...gutter([[WING.a1, S3], [9.75, S3]], 17.75, 18.2, { out: 0.32 }), ...nearOnly([bar(F, F.length - 0.42, F.length - 0.32, 0.2, 17.8, 0.14, '#4a4b45')]));
  const land = [3.2, 6.7, 10.3, 13.5];
  land.forEach((y, i) => {
    out.push(slab(5, S3, 8.2, S3 + 0.95, y - 0.09, y - 0.03, ESCAPE), ...fence([[5, S3 + 0.02, y], [5, S3 + 0.95, y], [8.2, S3 + 0.95, y], [8.2, S3 + 0.02, y]], 1, ESCAPE, { pitch: 0.16, thick: 0.02 }));
    if (i < land.length - 1) out.push(...ladder([i % 2 ? 5.35 : 7.85, S3 + 0.52, y], [i % 2 ? 7.85 : 5.35, S3 + 0.52, land[i + 1]! - 0.06], 'a'));
  });
  return out;
}
function ladder(p: readonly [number, number, number], q: readonly [number, number, number], along: 'a' | 'b', wide = 0.62): RoofPart[] {
  const out: RoofPart[] = [], fine: RoofPart[] = [], put = (t: number, d: number, y: number): [number, number, number] => { const a = p[0] + (q[0] - p[0]) * t, b = p[1] + (q[1] - p[1]) * t; return along === 'a' ? [a, b + d, y] : [a + d, b, y]; }, y = (t: number): number => p[2] + (q[2] - p[2]) * t;
  for (const k of [-1, 1]) for (const [lift, h, into] of [[-0.14, 0.2, out], [0.86, 0.05, out]] as const) into.push(hull(ESCAPE, ...[0, 1].flatMap((t) => [-0.02, 0.02].flatMap((e) => [put(t, (k * wide) / 2 + e, y(t) + lift), put(t, (k * wide) / 2 + e, y(t) + lift + h)]))));
  const n = Math.round((q[2] - p[2]) / 0.24);
  for (const i of range(n)) { const t = (i + 0.5) / n, g = 0.36 / n; fine.push(hull(ESCAPE, ...[t - g, t + g].flatMap((u) => [-wide / 2, wide / 2].flatMap((d) => [put(u, d, y(t) - 0.02), put(u, d, y(t) + 0.02)])))); }
  for (const k of [-1, 1]) for (const i of range(5)) { const t = (i + 0.5) / 5; fine.push(hull(ESCAPE, ...[t - 0.006, t + 0.006].flatMap((u) => [-0.012, 0.012].flatMap((e) => [put(u, (k * wide) / 2 + e, y(t)), put(u, (k * wide) / 2 + e, y(t) + 0.88)])))); }
  return [...out, ...nearOnly(fine)];
}

export function westGable(): RoofPart[] {
  const o = octagon(NW.c, NW.flat), L = o[6]!, S = side(L, [W1, SW1]), F = S.F, s = S.s, h = at(S), out: RoofPart[] = [], holes: Hole[] = [];
  const apex = { s: s(-13.75), y: 28.3 }, foot = { s: s(SW1), y: 21.55 }, m = s(NW.c[1]);
  turretLights(F, m, (w, y0, y1, d = 0, r = false) => { const g = { s0: m + d - w / 2, s1: m + d + w / 2, y0, y1, round: r }; holes.push(g); return g; }, out);
  const small = [h(-16.95, -16.05, 19.15, 20.45), h(-13.8, -12.8, 21.75, 23.1)], shut = [h(-13.45, -12.2, 14.95, 17.3), h(-13.5, -12.2, 10.4, 12.7), h(-12.8, -11.8, 3.2, 6.8)], door = h(-14.15, -13.1, 0, 2.6), flap = h(-14.3, -13.35, 19.25, 21.1);
  holes.push(...small, ...shut, door, flap);
  const north = s(-17.75), lim = (y: number): readonly [number, number] => [y < NW.eave ? 0 : y < 23.45 ? north : apex.s - (apex.y - y) / 1.12, y < foot.y ? F.length : foot.s - ((y - foot.y) / (apex.y - foot.y)) * (foot.s - apex.s)];
  out.push(...skin(flat(S), 0.004, north, 0, NW.eave, holes), ...skin(flat(S), north, F.length, 0, apex.y, holes, { colour: YELLOW, mortar: YELLOW_MORTAR, lim, cuts: [NW.eave, 23.45, ...steps(foot.y, apex.y)] }));
  out.push(...small.flatMap((q) => sash(F, q, { rail: 0, blind: 0, colour: PLAIN })), ...shut.map((q) => closed(F, q, '#9c8b6b')), closed(F, flap, '#8d7f62'));
  pane(F, door.s0 + 0.12, door.s1 - 0.12, 2.1, 2.5, { frame: '#4f6f62' }); out.push(bar(F, door.s0, door.s1, 0, 2.6, SET - 0.02, '#4f6f62', -0.32), ...nearOnly([bar(F, door.s0 + 0.1, door.s1 - 0.1, 0.02, 2.02, SET + 0.03, '#5d8172', -0.3), bar(F, door.s1 - 0.27, door.s1 - 0.22, 0.95, 1.2, SET + 0.09, '#b9b9b0', -0.2), bar(F, door.s0 + 0.25, door.s1 - 0.25, 1.2, 1.75, SET + 0.045, '#c9cbc2', -0.2)]));
  out.push(coping(F, [foot.s + 0.12, foot.y - 0.1], [apex.s, apex.y], STONE, { w: 0.22, back: 0.5 }), coping(F, [apex.s - 3.2, apex.y - 3.58], [apex.s, apex.y], STONE, { w: 0.22, back: 0.5 }), bar(F, foot.s - 0.35, foot.s + 0.2, foot.y - 0.75, foot.y - 0.1, 0.12, STONE, -0.5));
  const T = side([W1, SW1], [W2, SW1]); out.push(...skin(flat(T), 0.004, T.F.length, 0, 21.4, [], { colour: YELLOW, mortar: YELLOW_MORTAR }));
  const y0 = 19.15; out.push(slab(W1 - 1, -14.4, W1, -12.6, y0 - 0.09, y0 - 0.03, ESCAPE), ...fence([[W1 - 0.02, -14.4, y0], [W1 - 1, -14.4, y0], [W1 - 1, -12.6, y0]], 1, ESCAPE, { pitch: 0.16, thick: 0.02 }), ...ladder([W1 - 0.5, -9.9, 16.4], [W1 - 0.5, -12.6, y0 - 0.06], 'b'));
  out.push(slab(W1 - 1, -9.95, W2, -9, 16.31, 16.37, ESCAPE), ...fence([[W1 - 0.05, -10.05, 16.4], [W1 - 1, -10.05, 16.4], [W1 - 1, -9, 16.4], [W2 - 1, -9, 16.4]], 1, ESCAPE, { pitch: 0.16, thick: 0.02 }));
  const land = [16.4, 13, 9.7, 6.4, 3.1];
  land.forEach((y, i) => {
    if (i > 0) out.push(slab(W2 - 1, -9.7, W2, -6.3, y - 0.09, y - 0.03, ESCAPE), ...fence([[W2 - 0.02, -9.7, y], [W2 - 1, -9.7, y], [W2 - 1, -6.3, y], [W2 - 0.02, -6.3, y]], 1, ESCAPE, { pitch: 0.16, thick: 0.02 }));
    if (i > 0) out.push(...ladder([W2 - 0.5, i % 2 ? -6.7 : -9.3, y], [W2 - 0.5, i % 2 ? -9.1 : -6.9, land[i - 1]! - 0.06], 'b'));
  });
  return out;
}
export function westWall(): RoofPart[] {
  const S = side([W2, SW1], [W2, S1]), F = S.F, s = S.s, h = at(S), out: RoofPart[] = [], apex = { s: s(9.25), y: 21.6 }, foot = 18.3;
  const top = [[-2.77, -1.93, 15.7, 17.3], [-0.82, 0.13, 15.7, 17.3], [2.49, 3.48, 15.2, 17.15], [4.38, 5.37, 15.2, 17.15], [-0.78, 0.07, 12.35, 14.45], [3.28, 4.24, 12.3, 14.4], [-3.04, -1.96, 8.6, 10.95], [-0.95, 0.15, 8.6, 10.95], [3.15, 4.31, 8.6, 10.95], [7.45, 8.3, 8.45, 10.7]] as const, tall = [[-2.5, -1.55], [-0.6, 0.27]] as const;
  const rows = top.map(([p, q, y0, y1]) => h(p, q, y0, y1)), long = [...tall.map(([p, q]) => h(p, q, 3.2, 7.05)), h(9.1, 10.2, 3, 6.9)], one = h(3.33, 4.27, 4.1, 7.05), pair = [h(7.83, 8.79, 15.1, 17.75, true), h(9.92, 10.9, 15.1, 17.75, true)], slit = h(8.8, 9.35, 9.55, 10.6);
  const doors = [h(3.28, 4.22, 0, 1.95), h(9.24, 10.25, 0, 1.95)], low = [h(-0.98, 0.11, 0.75, 1.75), h(-6.6, -5.7, 0.75, 1.75)], vent = h(5.7, 6.5, 0.6, 1.75), shut = [h(-6.9, -5.9, 12.35, 14.4), h(-6.9, -5.9, 8.6, 10.95), h(-6.9, -5.9, 3.2, 5.4)];
  const lim = (y: number): readonly [number, number] => { if (y < foot) return [0, F.length]; const f = (y - foot) / (apex.y - foot); return [s(6.05) + f * (apex.s - s(6.05)), F.length - f * (F.length - apex.s)]; };
  out.push(...skin(flat(S), 0, F.length, 0, apex.y, [...rows, ...long, one, ...pair, slit, ...doors, ...low, vent, ...shut], { colour: YELLOW, mortar: YELLOW_MORTAR, lim, cuts: [EAVE2, ...steps(foot, apex.y)] }));
  out.push(...rows.flatMap((q) => sash(F, q, { colour: PLAIN })), ...long.flatMap((q) => transomed(F, q, 5.75, 5.87, { rail: 0.52, colour: PLAIN })), ...sash(F, one, { colour: PLAIN }), ...sash(F, slit, { rail: 0, blind: 0, colour: PLAIN }), ...low.flatMap((q) => sash(F, q, { rail: 0, blind: 0, colour: PLAIN })), ...louvres(F, vent), ...shut.map((q) => closed(F, q, '#9c8b6b')));
  for (const q of pair) out.push(...archSash(F, q), ...arch(F, (q.s0 + q.s1) / 2, q.s1 - q.s0, q.y1, { ring: 0.26, colour: YELLOW, stone: '#8f7d59', out: 0.015 }));
  for (const q of doors) out.push(bar(F, q.s0, q.s1, 0, q.y1, SET - 0.02, '#4e463c', -0.32), ...nearOnly([bar(F, q.s0 + 0.08, q.s1 - 0.08, 0.03, q.y1 - 0.06, SET + 0.02, '#5b5246', -0.3), bar(F, q.s0 + 0.25, q.s1 - 0.25, 1.2, 1.65, SET + 0.03, '#cfcfc6', -0.3)]));
  out.push(...gutter([[W2, SW1], [W2, 6]], 17.75, 18.25, { out: 0.32 }), coping(F, [s(5.9), foot - 0.12], [apex.s, apex.y], STONE, { w: 0.2, back: 0.45 }), coping(F, [F.length + 0.12, foot - 0.12], [apex.s, apex.y], STONE, { w: 0.2, back: 0.45 }), bar(F, apex.s - 0.3, apex.s + 0.3, apex.y - 0.05, apex.y + 0.3, 0.12, STONE, -0.45));
  for (const e of [s(6.05), F.length]) out.push(bar(F, e - 0.28, e + (e > 20 ? 0.05 : 0.2), foot - 0.6, foot - 0.12, 0.1, STONE, -0.4));
  out.push(...nearOnly([...[-8, -4.7, -1.3, 1.8, 4.9, 7.7].map((b) => bar(F, s(b) - 0.17, s(b) + 0.17, 2.0, 2.35, 0.02, '#cfcdc4')), ...[-3.6, 2.9, 6.6].flatMap((b) => [bar(F, s(b) - 0.15, s(b) + 0.15, 2.36, 2.52, 0.22, '#55534c')])]));
  return out;
}

const line = (o: readonly AB[], ...i: number[]): AB[] => i.map((k) => o[k]!);
export const westLine = (): AB[] => [...line(octagon(NW.c, NW.flat), 0, 7, 6), [W1, SW1]];
export function rounds(front: readonly AB[], bow: readonly AB[], south: readonly AB[]): RoofPart[] {
  const whole: AB[] = [[E1, STEP], ...[...bow].reverse(), ...front.slice(1)], rear: AB[] = [[E2, 7.95], [E2, STEP]], west = westLine(), back: AB[] = [[W2, SW1], [W2, S1], [WING.a0, S1]];
  const out: RoofPart[] = [];
  const eastOf: AB[] = [[E1, STEP], ...[...bow].reverse(), [2.88, front[1]![1]]], westOf: AB[] = [[-2.78, front[1]![1]], front[1]!];
  for (const [path, colour] of [[eastOf, STONE], [westOf, STONE], [rear, STONE], [south, STONE], [west, STONE], [back, '#9c8b6e']] as const) out.push(course(path, 2.52, 2.72, 0.09, colour, undefined, undefined, { depth: 0.2 }), course(path, 0, 0.32, 0.12, '#91877a', 'rough-stone', '#7d7365'));
  for (const [path, colour] of [[whole, '#7f6f58'], [rear, PALE], [south, PALE]] as const) out.push(course(path, 8.12, 8.42, 0.2, colour, undefined, undefined, { depth: 0.3 }), course(path, 7.98, 8.12, 0.05, CARVED, undefined, undefined, { depth: 0.15 }), ...path.slice(1).flatMap((q, i) => { const S = side(path[i]!, q); return S.F.length > 0.3 ? chequers(flat(S, 0.05), 0, S.F.length, 7.97, 8.13, colour, { pitch: 0.17, rows: 1, out: 0.08 }) : []; }));
  return out;
}
