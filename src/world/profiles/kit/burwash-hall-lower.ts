import type { RoofPart } from '../../appearance/profile.ts';
import { ACROSS, BAY_L, COURT, DOORS_L, east, FLIGHT, GABLES_E, GABLES_W, LOWER, north, PORCH, RAIL, south, STACKS, STAIRS_E, STEP, west, type AB, type Side } from './burwash-hall-plan.ts';
import { bar, box, cants, door, gable, girdle, GLASS, hull, laid, LEAD, LIME, on, quoins, range, regrain, rubble, saddle, SLATE, slated, strap, string, WALL, WEATHER, win, type Floor, type WindowOptions, at3 } from './burwash-hall-walls.ts';
import { bench, buttress, chimneyHead, cuspedHeads, drain, fence, flags, grate, houseOriel, ivy, porch } from './burwash-hall-lower-doors.ts';
import { nearOnly } from './near-only.ts';
import { face, type Face } from './stonework.ts';

const GROUND: Floor = [1, 2.28], FIRST: Floor = [3.8, 5.03], SECOND: Floor = [6.53, 7.78], ATTIC: Floor = [9.55, 10.55];
const LIGHTS = [0, 0.5, 0.49, 0.45, 0.4, 0.4, 0.52] as const;
const { west: a0, east: a1, parapet: P, eave: Y, ridge: R, crest: C } = LOWER, mid = (ACROSS.b0 + ACROSS.b1) / 2, out: RoofPart[] = [];
const DORMER = '#7f8c8e', LEAD_ROOF = '#98a2a2', GUTTER = '#5d746e';
const lights = (n: number, o: WindowOptions = {}): WindowOptions => ({ light: LIGHTS[n]!, ...o });
const column = (w: Side, at: number, floors: readonly Floor[], n = 2, o: WindowOptions = {}): void => { for (const f of floors) out.push(...win(...on(w, at), f, n, lights(n, o))); };
const backW = (y: number): number => a0 + ((y - P + 0.12) * (C - a0)) / (R - P + 0.12), backE = (y: number): number => C + ((R - y) * (a1 + 0.3 - C)) / (R - Y);
const backN = (y: number): number => ACROSS.b0 + ((y - P + 0.12) * (mid - ACROSS.b0)) / (R - P + 0.1), backS = (y: number): number => mid + ((R - 0.02 - y) * (ACROSS.b1 + 0.3 - mid)) / (R - 0.02 - Y);
const END = { c: 2.72, top: 14 } as const, backEnd = (y: number): number => END.c + ((END.top - y) * (a1 + 0.3 - END.c)) / (END.top - Y);
const wallGable = (w: Side, at: number, half: number, foot: number, apex: number, n = 4, sill = ATTIC): void => {
  const [F, s] = on(w, at), rise = (apex - foot) / half;
  out.push(...gable(F, [s - half, foot], [s, apex], [s + half, foot], { knees: false }), ...win(F, s, sill, n, lights(n)));
  out.push(...nearOnly([
    ...[-1, 1].map((d) => F.solid([[s + d * half, foot - 0.02], [s + d * (half - 0.5), foot - 0.02], [s + d * (half - 0.5), foot + 0.5 * rise]], -0.05, 0.035, LIME)), F.solid([[s, apex - 0.05], [s - 0.42, apex - 0.05 - 0.42 * rise], [s + 0.42, apex - 0.05 - 0.42 * rise]], -0.05, 0.035, LIME),
    ...[-1, 1].map((d) => { const p = F.at3(s + d * (half + 0.1), -0.2, foot + 0.16), q = F.at3(s, -0.2, apex + 0.27); return strap(p, q, 0.52, 0.05, LEAD); }),
  ]));
};
const dormer = (w: Side, at: number, o: { t: number; tb: number; foot: number; head: number; back: number; feet: readonly [number, number, number]; n: number; light: number; sill: Floor; white?: boolean }): void => {
  const [F, s] = on(w, at), { t, tb, foot, head, back, feet: [h0, h1, h2], n, light, sill } = o;
  const c = (h: number, u: number, y: number) => [F.at3(s - h, u, y), F.at3(s + h, u, y)];
  out.push({ type: 'crystal', colour: DORMER, corners: [...c(h0, t, foot), ...c(h1, t, head), ...c(h2, tb, back), ...c(h2, tb, foot)] });
  out.push({ type: 'crystal', colour: LEAD_ROOF, corners: [...c(h1 + 0.02, t + 0.16, head - 0.02), ...c(h1 + 0.02, t + 0.16, head + 0.07), ...c(h2, tb, back + 0.07), ...c(h2, tb, back - 0.02)] });
  const G: Face = { ...F, at: (u, v) => F.at(u, v + t), at3: (u, v, y) => F.at3(u, v + t, y) }, width = n * light + (n + 1) * 0.07;
  out.push({ type: 'stripWindows', windows: [{ left: G.at(s - width / 2, 0), right: G.at(s + width / 2, 0), y: sill[0], height: sill[1] - sill[0], lights: range(n).map(() => 1) }], bar: 0.07, deep: 0.09, out: 0.05, glass: GLASS, colour: o.white ? '#c9c6bb' : '#a4acac' });
  if (!o.white) out.push(...nearOnly([-1, 1].flatMap((d) => [bar(F, s + d * (width / 2 + 0.36) - 0.02, s + d * (width / 2 + 0.36) + 0.02, sill[0] - 0.05, head - 0.02, t + 0.04, '#a4acac', t - 0.02)])));
};
const gaps = (from: number, to: number, list: readonly number[], half: (i: number) => number): [number, number][] => { const o: [number, number][] = []; let x = from; list.forEach((c, i) => { if (c - half(i) - x > 0.15) o.push([x, c - half(i)]); x = Math.max(x, c + half(i)); }); if (to - x > 0.15) o.push([x, to]); return o; };
const parapet = (w: Side, u: number, v: number): void => {
  const p = Math.min(w.s(u), w.s(v)), q = Math.max(w.s(u), w.s(v)), F = w.F;
  out.push(bar(F, p, q, P - 0.13, P + 0.02, 0.035, WEATHER, -0.34), bar(F, p, q, P + 0.02, P + 0.13, 0.1, '#4a5254', -0.3), ...nearOnly([bar(F, p, q, P + 0.12, P + 0.21, -0.02, GUTTER, -0.4)]));
};
const apron = (w: Side, u: number, v: number, k: number): void => {
  const F = w.F, p = Math.min(w.s(u), w.s(v)), q = Math.max(w.s(u), w.s(v)), d = 0.42, y = Y + 0.02;
  out.push({ type: 'crystal', colour: SLATE, corners: [p, q].flatMap((s) => [F.at3(s, 0.3, y - 0.16), F.at3(s, 0.3, y), F.at3(s, 0.3 - d, y + d * k), F.at3(s, 0.3 - d, y - 0.16)]) }, bar(F, p, q, Y - 0.17, Y - 0.02, 0.38, LEAD));
};
const kE = (R - Y) / (a1 + 0.3 - C), kS = (R - 0.02 - Y) / (ACROSS.b1 + 0.3 - mid), kEnd = (END.top - Y) / (a1 + 0.3 - END.c), IN = 0.36;

const W = west(a0 - 0.085, LOWER.b0, ACROSS.b0), up = [FIRST, SECOND], h = 2.6;
const wDormer = { t: -0.42, tb: -2.95, foot: P - 0.2, head: 10.92, back: 12.55, feet: [1.16, 1.78, 2.86], n: 2, light: 0.62, sill: [9.98, 10.74] } as const;
for (const b of GABLES_W) { wallGable(W, b, h, P + 0.02, 13.45); out.push(...saddle([a0 + 0.4, b - h, P + 0.02], [a0 + 0.4, b, 13.38], [a0 + 0.4, b + h, P + 0.02], [backW(13.38), b, 13.38])); }
{
  const plain = false, cusped = true;
  for (const [b, n, o] of [[26.1, 2, plain], [29.05, 3, plain], [36.5, 3, cusped], [38.8, 3, cusped], [41.6, 3, cusped], [44, 3, cusped], [51.2, 3, plain], [54.2, 2, plain], [56.75, 2, plain], [59.77, 3, plain], [67.1, 3, cusped], [69.5, 3, cusped]] as const) { column(W, b, [GROUND], n); if (o) out.push(...cuspedHeads(...on(W, b), GROUND[1], n, LIGHTS[n]!)); }
  for (const b of [72.35, 74.6]) { column(W, b, [[0.45, 2.28]], 3, { transom: 1.38, light: 0.5 }); for (const y of [2.28, 1.315]) out.push(...cuspedHeads(...on(W, b), y, 3, 0.5)); }
}
for (const [b, n] of [[26.1, 2], [29, 3], [36.05, 3], [38.8, 2], [41.55, 2], [44.35, 3], [51.45, 3], [54.25, 2], [56.85, 2], [59.75, 3], [66.6, 3], [69.45, 2], [72.2, 2], [74.75, 2]] as const) column(W, b, up, n);
DOORS_L.forEach((b, i) => {
  const [F, s] = on(W, b), y = i === 2 ? FLIGHT.treads[1][1] : STEP.top;
  out.push(...porch(F, s, b, y), ...houseOriel(W, b), ...win(F, s, [6.6, 7.78], 2, { light: 0.42 }), ...drain(F, s, s - 2.12));
  if (i < 2) out.push(box(a0 - STEP.out, b - STEP.half, a0, b + STEP.half, -0.05, y, WEATHER));
  else out.push(...FLIGHT.treads.map(([d, top]) => box(a0 - d, b - FLIGHT.half, a0, b + FLIGHT.half, -0.05, top, WEATHER)));
  dormer(W, b, wDormer);
});
for (const b of [27.5, 37.62, 42.82, 52.8, 58.2, 68.3, 73.48]) out.push(...buttress(...on(W, b)));
out.push(...string(W.F, 0, W.F.length, 8.12, 0.2, 0.16));
for (const [u, v] of gaps(LOWER.b0 + 0.3, ACROSS.b0, GABLES_W, () => h)) parapet(W, u, v);

const tallGable = (w: Side, at: number, half: number, foot: number, apex: number, n: number, sill?: Floor): void => {
  const [F, s] = on(w, at);
  out.push(bar(F, s - half, s + half, Y - 0.25, foot, 0.01, WALL, -1.75), rubble(F, s - half, s + half, Y - 0.2, foot, 0.02, 0.3)); wallGable(w, at, half, foot, apex, n, sill);
};
const eDormer = { t: -0.75, tb: -3.3, foot: 9, head: 10.75, back: 12.55, feet: [0.95, 1.6, 2.86], n: 3, light: 0.42, sill: [9.62, 10.52], white: true } as const;

const E = east(a1, LOWER.b0, ACROSS.end), eHalf = 2.55;
for (const b of GABLES_E) { tallGable(E, b, eHalf, 9.92, 13.4, 4); out.push(...saddle([a1 - 0.4, b - eHalf, 9.92], [a1 - 0.4, b, 13.33], [a1 - 0.4, b + eHalf, 9.92], [b > 80 ? backEnd(13.33) : backE(13.33), b, 13.33])); }
for (const [b, n] of [[26.3, 2], [29.2, 3], [36.15, 3], [39, 2], [41.5, 2], [44.5, 3], [51.4, 3], [54.4, 2], [56.9, 2], [59.85, 3], [66.8, 3], [69.7, 2], [72.15, 2], [75.2, 3]] as const) column(E, b, [GROUND, FIRST, SECOND], n);
column(E, 82.2, [FIRST, SECOND], 3);
STAIRS_E.forEach((b, i) => { column(E, b, i < 3 ? [[0.55, 1.6], [2.85, 3.95], [5.4, 6.5]] : [[2.95, 4.05], [5.4, 6.5]], 3, { light: 0.48 }); dormer(E, b, eDormer); });
for (const b of [34.35, 49.65, 65.05, 77.35]) { const s = E.s(b); out.push(...nearOnly([bar(E.F, s - 0.055, s + 0.055, 0.1, Y - 0.1, 0.17, '#4a4d4e', 0.06)])); }
{
  const [F, s] = on(E, 78.45), t = on(E, BAY_L.b)[1], { half, front, out: d, top } = BAY_L, T = cants(F, t, half, front, d, face);
  out.push(...door(F, s, { label: false, w: 1.05, top: 2.25, y: 0.1, step: false }), ...win(F, on(E, 79.6)[1], [1.05, 2.1], 1, { light: 0.42, teeth: false }));
  T.forEach((S, i) => out.push(...win(S, S.length / 2, [0.85, 2.5], i === 1 ? 2 : 2, { bare: true, transom: 1.85, light: (S.length - 0.5) / 2 })));
  out.push(girdle(F, t, half, front, d, 2.63, top + 0.05, 0.04, LIME), girdle(F, t, half, front, d, 0.5, 0.72, 0.05, LIME), girdle(F, t, half, front, d, top, top + 0.16, 0.12, WEATHER),
    { type: 'crystal', colour: LEAD_ROOF, corners: [...[-1, 1].flatMap((k) => [F.at3(t + k * half, -0.05, top + 0.14), F.at3(t + k * front, d, top + 0.14)]), F.at3(t - half * 0.6, -0.05, top + 0.75), F.at3(t + half * 0.6, -0.05, top + 0.75)] });
}
for (const [u, v] of gaps(LOWER.b0 + 0.35, ACROSS.end - 0.4, GABLES_E, () => eHalf)) apron(E, u, v, v > 85 ? kEnd : kE);

const N = north(ACROSS.b0, ACROSS.a0, ACROSS.a1), S = south(ACROSS.b1, ACROSS.a0, ACROSS.end0), hN = 2.7;
for (const a of ACROSS.gables) { wallGable(N, a, hN, P + 0.02, 13.45); out.push(...saddle([a - hN, ACROSS.b0 + 0.4, P + 0.02], [a, ACROSS.b0 + 0.4, 13.36], [a + hN, ACROSS.b0 + 0.4, P + 0.02], [a, backN(13.36), 13.36])); }
dormer(N, -11.2, { ...wDormer, tb: -2.85, feet: [1.05, 1.62, 2.6], light: 0.48, sill: [9.98, 10.7] });
column(N, -5.25, up, 2, { light: 0.4 }); column(N, -5.25, [[1.12, 2.1]], 2, { light: 0.36, teeth: false }); column(N, -11.2, [[1.3, 2.35]], 2, { light: 0.4 });
column(N, -11.2, up, 3, { light: 0.36 }); column(N, -14.65, up, 3, { light: 0.49 }); column(N, -17.45, up, 2, { light: 0.5 }); column(N, -15.85, [[0.95, 2.72]], 6, { light: 0.52, transom: 2 });
{
  const [F, s] = on(N, ACROSS.door);
  out.push(...door(F, s, { w: 1.3, top: 2.3, colour: '#2d2b2a' }), ...houseOriel(N, ACROSS.door), ...win(F, s, SECOND, 2, { light: 0.4 }));
}
out.push(...string(N.F, 0, N.F.length, 8.12, 0.2, 0.16));
for (const [u, v] of gaps(ACROSS.a0, ACROSS.a1, ACROSS.gables, () => hN)) parapet(N, u, v);

ACROSS.gablesS.forEach((a, i) => {
  const q = i === 2 ? 2.05 : 2.6, top = i === 2 ? 12.6 : 13.4;
  tallGable(S, a, q, 9.8, top, i === 2 ? 3 : 4); column(S, a, up, 3);
  out.push(...saddle([a - q, ACROSS.b1 - 0.4, 9.8], [a, ACROSS.b1 - 0.4, top - 0.07], [a + q, ACROSS.b1 - 0.4, 9.8], [a, backS(top - 0.07), top - 0.07]));
});
for (const [a, n] of [[-1.8, 3], [-4.8, 3], [-7.7, 3], [-14.4, 3], [-17.5, 2]] as const) column(S, a, [GROUND], n);
column(S, -4.75, up, 2); column(S, -17.5, up, 2);
column(S, -11.05, [[0.55, 1.6], [2.85, 3.95], [5.4, 6.5]], 3, { light: 0.46 }); dormer(S, -11.05, { ...eDormer, feet: [0.95, 1.5, 2.6] });
for (const a of [-3.2, -6.2, -15.9]) out.push(...buttress(...on(S, a)));
{
  const at = (a: number, y: number, up = 0): readonly [number, number, number] => [a, backS(y) + up * 0.79, y + up * 0.61], c = [[0.02, 10], [0.62, 10], [1.4, 11.7], [-1.05, 11.7]] as const;
  out.push(hull('#8d98a2', ...c.flatMap(([a, y]) => [at(a, y, -0.15), at(a, y, 0.09)])));
  out.push(...nearOnly(range(5).map((i) => { const k = (i + 0.5) / 5, p = at(0.02 + 0.6 * k, 10, 0.11), q = at(-1.05 + 2.45 * k, 11.7, 0.11); return strap(at3(...p), at3(...q), 0.06, 0.04, LEAD); })));
}
for (const [u, v] of gaps(ACROSS.a0 + 0.35, ACROSS.end0, ACROSS.gablesS, (i) => (i === 2 ? 2.05 : 2.6))) apron(S, u, v, kS);
{
  const T = south(ACROSS.end + 0.045, ACROSS.end0, a1), F = T.F, s = T.s(END.c), y = Y - 0.05;
  out.push(...gable(F, [0, y], [s, END.top + 0.08], [F.length, y]), ...win(F, T.s(2.52), GROUND, 3, lights(3)), ...up.flatMap((f) => win(F, T.s(2.6), f, 3, lights(3))), ...win(F, s, [10.5, 11.75], 1, { light: 0.42 }), ...quoins(F, 0, 1, 0, y), ...quoins(F, F.length, -1, 0, y));
  out.push(...slated([ACROSS.end0 - 0.25, y - 0.3], [a1 + 0.3 - IN, Y + IN * kEnd], [END.c, END.top], mid - 0.4, ACROSS.end - 0.4));
}
{
  const w = west(ACROSS.a0 - 0.045, ACROSS.b0, ACROSS.b1), F = w.F, s = w.s(79.5);
  out.push(...gable(F, [0, P], [w.s(mid), R + 0.25], [F.length, Y + 0.1]), rubble(F, s - 1.45, s + 1.45, 0, 9.4, 0.35, 0.4), { type: 'crystal', colour: WEATHER, corners: [[9.38, 1.48, 0.38], [10.2, 1.25, 0.23]].flatMap(([y, q, t]) => [-1, 1].flatMap((d) => [F.at3(s + d * q!, t!, y!), F.at3(s + d * q!, -0.1, y!)])) });
  column(w, 83.9, up, 1);
  laid(F, 0, s - 1.5, 0, P - 0.05); laid(F, s + 1.5, F.length, 0, Y); laid(F, s - 1.43, s + 1.43, 0, 9.35, 0.35);
}

out.push(...slated([a0 + 0.02, P - 0.12], [a1 + 0.3 - IN, Y + IN * kE], [C, R], LOWER.b0 + 0.3, mid + 0.02), ...slated([ACROSS.b0 + 0.02, P - 0.12], [ACROSS.b1 + 0.3 - IN, Y + IN * kS], [mid, R - 0.02], ACROSS.a0 + 0.35, C + 0.2, true));
for (const s of STACKS.lower) out.push(...chimneyHead(s));
{
  const b = LOWER.b0 + 0.15, t = 0.22;
  for (const [e, y] of [[a0, P - 0.1], [a1 + 0.1, Y + 0.25]] as const) out.push(hull(WALL, ...[b - t, b + t].flatMap((v) => [[e, v, 7.6], [C, v, 7.6], [e, v, y + 0.3], [C, v, R + 0.3]] as const)), hull(WEATHER, ...[b - t - 0.06, b + t + 0.06].flatMap((v) => [[e, v, y + 0.26], [C, v, R + 0.26], [e, v, y + 0.42], [C, v, R + 0.42]] as const)));
}

RAIL.runs.forEach(([b0, b1], i) => { const a = RAIL.a, e = a0 - 0.05; out.push(...fence(i === 3 ? [[e, b0], [a, b0], [a, b1], [a - 0.75, b1], [a - 0.75, ACROSS.b0 - 0.05]] : i === 0 ? [[a, b0], [a, b1], [e, b1]] : [[e, b0], [a, b0], [a, b1], [e, b1]]), ...grate(a, b0, a0, b1)); });
const wells: readonly (readonly AB[])[] = [
  [[-13.7, ACROSS.b0 - 0.05], [-13.7, ACROSS.b0 - 1.15], [-18, ACROSS.b0 - 1.15], [-18, ACROSS.b0 - 0.05]],
  [[-13.4, ACROSS.b1 + 0.05], [-13.4, ACROSS.b1 + 1.1], [-18.6, ACROSS.b1 + 1.1], [-18.6, ACROSS.b1 + 0.05]], [[-0.5, ACROSS.b1 + 1.1], [-8.9, ACROSS.b1 + 1.1], [-8.9, ACROSS.b1 + 0.05]],
  [[a1 + 0.05, 28], [a1 + 1.95, 28], [a1 + 1.95, 52.9], [a1 + 2.6, 52.9], [a1 + 2.6, 58.4], [a1 + 0.05, 58.4]],
];
for (const p of wells) out.push(...fence(p));
out.push(...grate(-18, ACROSS.b0 - 1.15, -13.7, ACROSS.b0), ...grate(-18.6, ACROSS.b1, -13.4, ACROSS.b1 + 1.1), ...grate(-8.9, ACROSS.b1, -0.5, ACROSS.b1 + 1.1), ...grate(a1, 28, a1 + 1.95, 52.9), ...grate(a1, 52.9, a1 + 2.6, 58.4));
for (const b of [27.2, 29.8, 38.6, 43.6, 52.4, 55.3, 58.4, 72.2]) out.push(...bench(b));
for (const [b0, b1] of [[25, 31.1], [33.9, 46.5], [49.3, 61.6], [64.8, 75.4]] as const) out.push(...flags(b0, b1));
{
  const { a0: l, a1: r, b0: n, b1: s, cols, rows, top } = COURT, da = (r - l) / cols, db = (s - n) / rows, low = 0.02, j = 0.012;
  const up = (a: number, b: number): number => low + (top - low) * Math.min(1, (a - l) / da, (r - a) / da, (b - n) / db, (s - b) / db);
  const ring = (a0: number, b0: number, a1: number, b1: number, y: number) => ([[a0, b0], [a1, b0], [a1, b1], [a0, b1]] as const).map(([a, b]) => at3(a, b, y));
  out.push({ type: 'crystal', colour: '#a6a39b', corners: [...ring(l, n, r, s, -0.1), ...ring(l, n, r, s, low), ...ring(l + da, n + db, r - da, s - db, top)] });
  const joint = (a0: number, b0: number, a1: number, b1: number): RoofPart => {
    const across = a0 === a1 ? [j, 0] as const : [0, j] as const, ends = [[a0, b0], [a1, b1]] as const;
    return { type: 'crystal', colour: '#6f6d67', corners: ends.flatMap(([a, b]) => [-1, 1].flatMap((k) => [-0.02, 0.008].map((h) => at3(a + k * across[0], b + k * across[1], up(a, b) + h)))) };
  };
  const line = (stops: readonly AB[]): RoofPart[] => stops.slice(1).map((q, i) => joint(...stops[i]!, ...q));
  out.push(...nearOnly([
    ...Array.from({ length: cols - 1 }, (_, i) => l + (i + 1) * da).flatMap((a) => line([[a, n], [a, n + db], [a, s - db], [a, s]])),
    ...Array.from({ length: rows - 1 }, (_, i) => n + (i + 1) * db).flatMap((b) => line([[l, b], [l + da, b], [r - da, b], [r, b]])),
  ]));
}
{
  const pane = (b: number, n: number, [y0, y1]: Floor): readonly [number, number, number, number] => { const q = (n * 0.45 + (n - 1) * 0.13) / 2 + 0.2; return [b - q, b + q, y0 - 0.15, y1 + 0.15]; };
  const bush = (b: number, y: number, mb: number, rb: number, ry: number): boolean => ((b - mb) / rb) ** 2 + (y / ry) ** 2 < 1;
  out.push(...ivy(W, 64.35, 69.2, 7, (b, y) => bush(b, y, 65.6, 3.1, 4.4) || (b < 66.2 && b > 64.4 && y < 6.6 - Math.abs(b - 65.2) * 1.8), [pane(67.1, 3, GROUND), pane(66.6, 3, FIRST), pane(66.6, 3, SECOND)]));
  out.push(...ivy(W, 57.6, 61.6, 4, (b, y) => bush(b, y, 60.6, 2.6, 3.5), [pane(59.77, 3, GROUND)]));
  out.push(...ivy(W, 49.35, 51.4, 5, (b, y) => bush(b, y, 49.9, 1.3, 4.9), [pane(51.2, 3, GROUND), pane(51.45, 3, FIRST)]), ...ivy(W, 33.9, 38, 5, (b, y) => bush(b, y, 34.6, 2.8, 4), [pane(36.5, 3, GROUND), pane(36.05, 3, FIRST)]));
}
{
  let from = 0;
  for (const b of DOORS_L) { const s = W.s(b), q = PORCH.half + 0.06; laid(W.F, from, s - q, 0, P - 0.05); laid(W.F, s - q, s + q, 2.9, P - 0.05); from = s + q; }
  laid(W.F, from, W.F.length, 0, P - 0.05);
}
for (const [w, y] of [[E, Y - 0.15], [N, P - 0.05], [S, Y - 0.15], [south(ACROSS.end + 0.045, ACROSS.end0, a1), Y - 0.1]] as const) laid(w.F, 0, w.F.length, 0, y);
out.push({ type: 'brickRuns', faces: [...[LOWER.b0, ...DOORS_L].map((b, i) => ({ left: W.F.at(W.s(i ? b + 1.12 : b), 0), right: W.F.at(W.s((i < 3 ? DOORS_L[i]! - 1.12 : ACROSS.b0)), 0), y0: 0, y1: P - 0.05 })), { left: N.F.at(0, 0), right: N.F.at(N.F.length, 0), y0: 0, y1: P - 0.05 }], share: 0.16, colours: ['#4a4743', '#77706a', '#5c5852', '#403e3c', '#6a645c'], longest: 7, out: 0.018, seed: 23 });
regrain(906183984);
export const LOWER_PARTS: readonly RoofPart[] = out;
