import type { RoofPart } from '../../appearance/profile.ts';
import { BAYS, CANTED, DOORS, east, HOUSES, LOWER, north, south, STACKS, UPPER, west, WING, type House, type Side } from './burwash-hall-plan.ts';
import { ashlarStack, bar, cants, coping, door, eaves, fin, forward, gable, girdle, hull, jointed, laid, LIME, LOUVRE, on, oriel, pipe, quoins, range, rubble, saddle, slated, stackCap, string, WALL, WEATHER, wedge, win, type Floor, type Pt, type WindowOptions } from './burwash-hall-walls.ts';
import { nearOnly as nearly } from './near-only.ts';
import { face } from './stonework.ts';

interface Floors { ground: Floor; first: Floor; second: Floor }
const OUTER: Floors = { ground: [1.2, 2.95], first: [4.42, 5.96], second: [7.4, 8.95] }, MIDDLE: Floors = { ground: [1.02, 2.95], first: [4.4, 6.08], second: [7.53, 9.2] };
const SHORT: readonly Floor[] = [[1.83, 3.1], [4.95, 6.05], [7.85, 9]], SMALL: readonly Floor[] = [[3.38, 4.42], [6.6, 7.7]];
const out: RoofPart[] = [];
const column = (w: Side, b: number, floors: readonly Floor[], n: number | readonly number[] = 2, o: WindowOptions = {}): void => { floors.forEach((f, i) => out.push(...win(...on(w, b), f, typeof n === 'number' ? n : n[i]!, o))); };
const three = (f: Floors): Floor[] => [f.ground, f.first, f.second];
const sidesOf = (h: House): { W: Side; E: Side } => ({ W: west(UPPER.west, h.b0, h.b1), E: east(UPPER.east, h.b0, h.b1) });
const N = sidesOf(HOUSES.north), M = sidesOf(HOUSES.middle), S = sidesOf(HOUSES.south), G = { W: west(UPPER.west, HOUSES.gate.b0, WING.b0), E: east(UPPER.east, HOUSES.gate.b0, HOUSES.gate.b1) };
const run = (w: Side, b0: number, b1: number): [number, number] => { const p = w.s(b0), q = w.s(b1); return p < q ? [p, q] : [q, p]; };

const entrance = (w: Side, b: number): void => {
  const [F, s] = on(w, b);
  out.push(...door(F, s), ...oriel(F, s, face, { floor: [4.24, 5.76], foot: 2.98, crown: 7.0, half: 1.48, front: 0.84, out: 0.7, n: 3 }), ...win(F, s, OUTER.second));
};
for (const b of [-74.5, -70.9, -64.4, -60.8]) column(N.W, b, three(OUTER));
entrance(N.W, DOORS.north);
column(S.W, -28.65, three(OUTER), [3, 2, 2], { cusps: false }); column(S.W, -25, three(OUTER), [3, 2, 2]); for (const b of [-17.7, -14.1]) column(S.W, b, three(OUTER));
entrance(S.W, DOORS.south);
column(G.W, -2.3, three(OUTER)); column(G.W, 1.2, three(OUTER)); column(G.W, 8.3, three(OUTER), [3, 2, 2]); column(G.W, 11.85, three(OUTER));
entrance(G.W, DOORS.gate);
out.push(...fin(...on(S.W, -26.83), 3.95, { colour: LIME }), ...fin(...on(G.W, 10.15), 3.95, { colour: LIME }));
for (const [w, b] of [[N.W, -72.7], [N.W, -62.6], [S.W, -29.95], [S.W, -15.9], [G.W, -0.55], [G.W, 13.35]] as const) out.push(...pipe(...on(w, b), 9.75));
for (const b of [-51.65, -48.15, -40.95, -37.3]) column(M.W, b, three(MIDDLE));
for (const b of [-53.25, -35.75]) out.push(...pipe(...on(M.W, b), 10.5));
for (const b of CANTED.at) {
  const [F, s] = on(M.W, b), { half, front, out: d, top } = CANTED, [L, C, R] = cants(F, s, half, front, d, face), g = (y0: number, y1: number, e: number, c: string, e0?: number): RoofPart => girdle(F, s, half, front, d, y0, y1, e, c, e0);
  out.push(g(0, 0.62, 0.05, WEATHER, 0.12), g(6.25, 6.45, 0.12, WEATHER, 0.05), g(top - 0.02, top + 0.12, 0.09, WEATHER));
  for (const f of [[1.02, 2.85], [4.42, 6.05]] as const) {
    out.push(g(f[0] - 0.22, f[1] + 0.24, 0.03, LIME), ...nearly([g(f[0] - 0.3, f[0] - 0.12, 0.13, WEATHER, 0.05), g(f[1] + 0.2, f[1] + 0.32, 0.1, WEATHER, 0.04)]));
    out.push(...win(forward(C, 0.03), C.length / 2, f, 2, { bare: true, light: 0.72 }), ...[L, R].flatMap((q) => win(forward(q, 0.03), q.length / 2 + (q === L ? 0.12 : -0.12), f, 1, { bare: true, light: 0.6 })));
  }
  for (const q of [L, C, R]) out.push(...(q === L ? [] : quoins(q, 0, 1, 0.62, top, 0.14)), ...(q === R ? [] : quoins(q, q.length, -1, 0.62, top, 0.14)), ...nearly([0.3, 0.7].map((k) => bar(q, q.length * k - 0.05, q.length * k + 0.05, 6.85, 7.55, 0.02, '#2a2b2b'))));
  out.push(...win(F, s, MIDDLE.second));
}
{
  const [F, s] = on(M.W, DOORS.middle), h = 1.5, d = 0.72, B = forward(F, d), front = (y0: number, y1: number, e: number, c: string): RoofPart => bar(F, s - h - e, s + h + e, y0, y1, d + e, c);
  out.push(...door(F, s, { top: 2.46, label: false }), front(3.5, 11.2, 0, LIME), front(11.18, 11.32, 0.08, WEATHER), hull('#a89b98', ...([[2.95, 0.15], [3.52, d]] as const).flatMap(([y, t]) => [-h, h].flatMap((k) => [UPPER.west + 0.05, UPPER.west - t].map((a) => [a, DOORS.middle + k, y] as const)))));
  out.push(...win(B, s, [4.38, 5.98], 3, { bare: true }), ...win(B, s, [7.52, 9.17], 3, { bare: true }));
  out.push(...nearly([...[3.5, 4.02, 6.24, 7.2, 9.4, 10.1].map((y) => front(y, y + 0.13, 0.07, WEATHER)), ...range(4).map((i) => bar(B, s - 1.2 + i * 0.8 - 0.28, s - 1.2 + i * 0.8 + 0.28, 6.5, 7.08, 0.04, WEATHER)), ...[-0.8, 0, 0.8].map((k) => bar(B, s + k - 0.06, s + k + 0.06, 10.38, 11.1, 0.02, '#2a2b2b')),
    B.solid([[s - 0.3, 3.95], [s + 0.3, 3.95], [s + 0.3, 3.5], [s, 3.15], [s - 0.3, 3.5]], -0.3, 0.08, WEATHER)]));
}
for (const [w, h, y, gaps] of [
  [N.W, HOUSES.north, 6.3, [[-69.1, -66.1]]], [S.W, HOUSES.south, 6.3, [[-22.85, -19.85]]], [G.W, { b0: -4.6, b1: 14.2 }, 6.3, [[3.1, 6.1]]], [M.W, HOUSES.middle, 6.75, [[-57.95, -53.55], [-46, -43], [-35.4, -31]]],
] as const) {
  let from: number = h.b0;
  for (const [g0, g1] of [...gaps, [h.b1, h.b1]] as const) { out.push(...string(w.F, ...run(w, from, g0), y)); from = g1; }
}

const lane = (w: Side, at: (d: number) => number, bay: boolean): void => {
  column(w, at(1.35), three(OUTER)); column(w, at(4.15), SHORT, 3, { light: 0.5 }); out.push(...pipe(...on(w, at(2.75)), 9.75), ...pipe(...on(w, at(14.35)), 9.75));
  column(w, at(12.6), three(OUTER)); column(w, at(15.95), three(OUTER)); column(w, at(10.35), SMALL, 1, { light: 0.42, teeth: false });
  out.push(...door(...on(w, at(10.35)), { w: 0.98, top: 2.3, label: false }));
  { const [F, s] = on(w, at(10.35)); out.push(...nearly([bar(F, s - 0.1, s + 0.1, 2.86, 3.02, 0.26, '#2c2d2e'), bar(F, s - 0.07, s + 0.07, 2.78, 2.86, 0.23, '#d9d2bd')])); }
  if (!bay) return;
  const [F, s] = on(w, at(8.25)), h = 1.3, d = 0.5, B = forward(F, d), f = (y0: number, y1: number, e: number, c: string): RoofPart => bar(F, s - h - e, s + h + e, y0, y1, d + e, c);
  out.push(f(2.85, 10.65, 0, LIME), f(10.6, 10.75, 0.08, WEATHER), wedge(F, s - 0.32, s + 0.32, 0, 2.3, 0.6, 0.62, WALL), F.solid([[s - 0.9, 2.2], [s + 0.9, 2.2], [s + h, 2.87], [s - h, 2.87]], -0.05, 0.34, WEATHER));
  out.push(...win(B, s, [3.15, 4.78], 3, { bare: true, light: 0.6 }), ...win(B, s, [6.2, 9], 3, { bare: true, light: 0.6, transom: 7.5 }), ...nearly([2.85, 5.05, 5.95, 9.25].map((y) => f(y, y + 0.13, 0.07, WEATHER))));
  jointed(B, s - h, s + h, 5.2, 5.95, 0); jointed(B, s - h, s + h, 9.4, 10.6, 0);
};
lane(S.E, (d) => -12.75 - d, true); lane(N.E, (d) => -76.15 + d, true); lane(G.E, (d) => -3.8 + d, false);
column(S.E, -18.65, [[5.2, 6.15], [7.95, 8.9]], 1, { light: 0.24, teeth: false });
{
  const [F, s] = on(G.E, 4.45), half = 1.55, front = 0.72, d = 0.85, [L, C, R] = cants(F, s, half, front, d, face), g = (y0: number, y1: number, e: number, c: string, e0?: number): RoofPart => girdle(F, s, half, front, d, y0, y1, e, c, e0);
  out.push(g(2.95, 9.25, 0, WALL), g(9.2, 9.4, 0.08, WEATHER), ...range(3).map((i): RoofPart => girdle(F, s, half * (0.35 + i * 0.22), front * (0.35 + i * 0.22), d * (0.35 + i * 0.22), 2.2 + i * 0.26, 2.47 + i * 0.26, 0.05, i % 2 ? LIME : WEATHER)));
  for (const f of [[3.35, 4.85], [6.4, 8.1]] as const) {
    out.push(g(f[0] - 0.22, f[1] + 0.24, 0.03, LIME), ...win(forward(C, 0.03), C.length / 2, f, 2, { bare: true, light: 0.5 }), ...[L, R].flatMap((q) => win(forward(q, 0.03), q.length / 2, f, 1, { bare: true, light: 0.46 })));
    out.push(...nearly([g(f[0] - 0.3, f[0] - 0.14, 0.11, WEATHER, 0.04), g(f[1] + 0.2, f[1] + 0.32, 0.09, WEATHER, 0.03)]));
  }
}
for (const b of [15.9, 20.2]) column(G.E, b, three(OUTER));
out.push(...pipe(...on(G.E, 22.6), 9.75));
{ const [F, s] = on(G.E, 9.9); out.push(...nearly([bar(F, s - 0.5, s + 0.5, 0, 0.95, 0.04, LIME), ...range(5).map((i) => wedge(F, s - 0.32, s + 0.32, 0.12 + i * 0.14, 0.22 + i * 0.14, 0.07, 0.12, LOUVRE))])); }
column(M.E, -32.6, three(MIDDLE)); column(M.E, -40.75, SHORT, 3, { light: 0.5 }); column(M.E, -49.6, three(MIDDLE)); column(M.E, -57.05, three(MIDDLE), 1, { teeth: false });
column(M.E, -42.75, [[2.06, 2.9], [5.2, 6.1]], 1, { light: 0.24, teeth: false }); column(M.E, -47.4, SMALL, 1, { light: 0.42, teeth: false });
out.push(...win(...on(M.E, -45.1), [6.3, 9.2], 2, { light: 0.5, transom: 7.9 }), ...win(...on(M.E, -45.1), [3.1, 4.5], 2, { light: 0.5 }), ...win(...on(M.E, -45.1), [0.7, 1.8], 2, { light: 0.5 }));
out.push(...door(...on(M.E, -47.4), { w: 0.98, top: 2.3, label: false }), ...pipe(...on(M.E, -50.75), 10.5), ...pipe(...on(M.E, -33.5), 10.5));
for (const b of BAYS.at) {
  const w = east(BAYS.a, b - BAYS.half, b + BAYS.half), F = w.F, s = w.s(b), h = BAYS.half, y = BAYS.top + 0.05, crest = 12.5;
  out.push(...win(F, s, [7.25, 9.1], 3), ...win(F, s, [4.4, 5.7], 4, { light: 0.5 }), ...win(F, s, [1.45, 3], 4, { light: 0.5 }), ...win(F, s, [10.55, 11.35], 1, { light: 0.26, teeth: false }));
  out.push(...quoins(F, 0, 1, 0, y), ...quoins(F, F.length, -1, 0, y), ...gable(F, [0, y], [s, crest], [F.length, y]), ...string(F, 0, F.length, 6.75));
  out.push(...saddle([BAYS.a - 0.35, b - h, y], [BAYS.a - 0.35, b, crest - 0.06], [BAYS.a - 0.35, b + h, y], [5.2, b, crest - 0.06]));
}

const gutter = (w: Side, y: number, spans: readonly (readonly [number, number])[]): void => { for (const [p, q] of spans) out.push(...eaves(w.F, ...run(w, p, q), y)); };
const { north: Hn, middle: Hm, south: Hs, gate: Hg } = HOUSES;
gutter(N.W, Hn.eave, [[Hn.b0 + 0.35, Hn.b1 - 0.4]]); gutter(M.W, Hm.eave, [[Hm.b0 + 0.4, DOORS.middle - 1.6], [DOORS.middle + 1.6, Hm.b1 - 0.4]]); gutter(S.W, Hs.eave, [[Hs.b0 + 0.4, Hs.b1]]); gutter(G.W, Hg.eave, [[Hg.b0, WING.b0]]);
gutter(N.E, Hn.eave, [[Hn.b0 + 0.35, -69.25], [-66.55, Hn.b1 - 0.4]]); gutter(M.E, Hm.eave, [[Hm.b0 + 0.4, BAYS.at[0] - 2.35], [BAYS.at[0] + 2.35, BAYS.at[1] - 2.35], [BAYS.at[1] + 2.35, Hm.b1 - 0.4]]); gutter(S.E, Hs.eave, [[Hs.b0 + 0.4, -22.35], [-19.65, -12.9]]); gutter(G.E, Hg.eave, [[-3, Hg.b1]]);
const O = 0.3, C = UPPER.ridge;
for (const [h, l0, l1] of [[Hn, Hn.b0 + 0.3, Hn.b1], [Hm, Hm.b0, Hm.b1], [Hs, Hs.b0, Hs.b1], [Hg, -4.65, Hg.b1]] as const) out.push(...slated([UPPER.west - O, h.eave], [UPPER.east + O, h.eave], [C, h.ridge], l0, l1));
const cross = (b: number, eave: number, ridge: number, piers: number | null, lift = 0.34): void => {
  for (const e of [UPPER.west, UPPER.east]) {
    const d = Math.sign(e - C), foot = e + d * 0.12, t = 0.28;
    out.push(hull(WALL, ...[b - t, b + t].flatMap((v) => [[foot, v, eave - 0.6], [C, v, eave - 0.6], [foot, v, eave + lift], [C, v, ridge + lift]] as const)));
    out.push(hull(WEATHER, ...[b - t - 0.06, b + t + 0.06].flatMap((v) => [[foot, v, eave + lift - 0.04], [C, v, ridge + lift - 0.04], [foot, v, eave + lift + 0.12], [C, v, ridge + lift + 0.12]] as const)));
  }
  if (piers === null) return;
  for (const w of [west(UPPER.west, b - 2, b + 2), east(UPPER.east, b - 2, b + 2)]) {
    const [F, s] = on(w, b), p = 0.4;
    out.push(bar(F, s - p, s + p, 0, piers, 0.2, LIME, -0.4), F.solid([[s - p - 0.07, piers - 0.05], [s + p + 0.07, piers - 0.05], [s + p + 0.07, piers + 0.08], [s, piers + 0.42], [s - p - 0.07, piers + 0.08]], -0.46, 0.28, WEATHER));
    jointed(F, s - p, s + p, 0, piers, 0.2); out.push(...nearly([bar(F, s - p - 0.05, s + p + 0.05, 0, 0.5, 0.27, WEATHER), wedge(F, s - p - 0.02, s + p + 0.02, 6.2, 6.42, 0.14, 0.3, WEATHER)]));
  }
};
cross(-58.5, Hm.eave, Hm.ridge, 11.5); cross(-30.4, Hm.eave, Hm.ridge, 11.5);
for (const s of STACKS.ridge) out.push(...ashlarStack(s, s[1] < -70 || s[1] > 0 ? 13.6 : 14.6));
{
  const w = north(Hn.b0, UPPER.west, UPPER.east), F = w.F;
  out.push(...gable(F, [0, Hn.eave + 0.55], [w.s(C), Hn.ridge + 0.42], [F.length, Hn.eave + 0.55], { thick: 0.5 }), rubble(F, 0, F.length, Hn.eave - 0.12, Hn.eave + 0.5, 0.03, 0.5));
  out.push(...win(F, w.s(-1.6), OUTER.second), ...win(F, w.s(4.4), OUTER.second));
}
out.push(hull(WALL, ...[-11.45, -11.2].flatMap((b) => [[-4.7, b, 9.9], [0, b, 9.9], [0, b, 13.5], [-4.7, b, 10.4]] as const)), hull(WEATHER, ...[-11.5, -11.15].flatMap((b) => [[-4.75, b, 10.38], [0, b, 13.48], [-4.75, b, 10.54], [0, b, 13.64]] as const)));
out.push(hull(WALL, ...[-4.65, -4.4].flatMap((b) => [[-4.7, b, 9.9], [0, b, 9.9], [0, b, 13.5], [-4.7, b, 10.4]] as const)), hull(WEATHER, ...[-4.7, -4.35].flatMap((b) => [[-4.75, b, 10.38], [0, b, 13.48], [-4.75, b, 10.54], [0, b, 13.64]] as const)));

{
  const w = west(WING.a, WING.b0, WING.b1), F = w.F, y = WING.top, [g0, gm, g1] = WING.gable;
  out.push(...win(F, w.s(15.95), [1.55, 3.25], 3), ...win(F, w.s(gm), [11.4, 12.3], 2, { teeth: false }), ...quoins(F, 0, 1, 0, y, 0.42), ...quoins(F, F.length, -1, 0, y, 0.3), ...pipe(F, w.s(18.85), 10.6));
  out.push(...gable(F, [w.s(g0), y + 0.1], [w.s(gm), WING.apex], [w.s(g1), y + 0.1] as Pt), ...coping(F, w.s(g1) + 0.1, F.length, y + 0.04, 0.45, [w.s(22.6)]));
  out.push(...saddle([WING.a + 0.35, g0, y + 0.02], [WING.a + 0.35, gm, WING.apex - 0.08], [WING.a + 0.35, g1, y + 0.02], [1.2, gm, WING.apex - 0.35]), ...stackCap(STACKS.wing[0]), ...nearly([bar(F, w.s(17.35), w.s(17.95), 1.95, 2.35, 0.05, '#c9c4b8')]));
  const n = north(WING.b0, WING.a, UPPER.west), t = south(WING.b1, WING.a, LOWER.west);
  for (const f of three(OUTER)) out.push(...win(n.F, n.length / 2 - 0.1, f, 2, { light: 0.4, teeth: false }), ...win(t.F, t.length / 2, f, 2, { light: 0.5, teeth: false }));
  out.push(...quoins(n.F, n.length, -1, 0, y, 0.2), ...quoins(t.F, 0, 1, 0, y, 0.2), ...quoins(t.F, t.length, -1, 0, y, 0.2), ...coping(t.F, 0, t.length, y + 0.04, 0.45, [t.length / 2]), ...coping(n.F, 0, n.length, y + 0.04, 0.4));
}
for (const [w, h] of [[N.W, Hn], [N.E, Hn], [M.W, Hm], [M.E, Hm], [S.W, Hs], [S.E, Hs], [G.W, Hg], [G.E, Hg]] as const) laid(w.F, 0, w.F.length, 0, h.eave - 0.42);
for (const w of [west(WING.a, WING.b0, WING.b1), north(WING.b0, WING.a, UPPER.west), south(WING.b1, WING.a, LOWER.west), ...BAYS.at.map((b) => east(BAYS.a, b - BAYS.half, b + BAYS.half))]) laid(w.F, 0, w.F.length, 0, WING.top - 0.2);
export const UPPER_PARTS: readonly RoofPart[] = out;
