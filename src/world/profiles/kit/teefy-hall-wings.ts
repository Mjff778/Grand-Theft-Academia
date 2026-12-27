import type { RoofPart } from '../../appearance/profile.ts';
import { nearOnly } from './near-only.ts';
import { ab, DOORS, FLOORS, FRONTS, NORTH, RAMP, RANGE, SOUTH, SOUTH_X, TREADS, west, type Side } from './teefy-hall-plan.ts';
import { ahead, bar, box, buttress, coursed, gable, gothic, IRON, laid, lantern, OAK, OAK2, pipe, railing, range, regrain, ring, SHADE, SMOOTH, span, STEP, WEATHER, win } from './teefy-hall-walls.ts';

const out: RoofPart[] = [];
const put = (...p: RoofPart[]): void => { out.push(...p); };
regrain(401);

const FORE = 0.2;
const fore = (w: Side, p: number, m: number, q: number, foot: (at: number) => number, apex: number): Side[] => { put(...gable(ahead(w, FORE - 0.02)[0]!, p, m, q, foot(p), apex, { from: 0, foot2: foot(q), thick: 0.6 })); return ahead(w, FORE + 0.02); };
{
  const W = west(NORTH.west, NORTH.b0, NORTH.inner), m = NORTH.lowCrest, k = (NORTH.low - NORTH.eave) / (m - NORTH.b0), k1 = (NORTH.low - NORTH.eave) / (NORTH.inner - m);
  const M = fore(W, -9.8, m, -3.1, (b) => (b < m ? NORTH.eave + (b - NORTH.b0) * k : NORTH.eave + (NORTH.inner - b) * k1), NORTH.low);
  put(...win(M, -7.23, -5.63, 0.3, 1.6, 2, { drip: false }), ...win(M, -7.23, -5.63, 2.72, 4.55, 2), ...win(M, -7.23, -5.63, 5.66, 7.53, 2), ...win(M, -7.15, -5.7, 8.65, 10.2, 2));
  put(...buttress(M[0]!, -9.65, -8.95, 3.2, 5.8, 0.6, 0.27), ...buttress(M[0]!, -3.95, -3.25, 3.2, 5.8, 0.6, 0.27));
  const F = M[0]!.F; put(...nearOnly([bar(F, M[0]!.s(-5.25), M[0]!.s(-4.55), 3.3, 3.68, 0.05, '#6b5636')]));
  laid(W.F, ...span(W, -11, -9.9), 0, 7.2); laid(W.F, ...span(W, -3, -1.85), 0, 7.2); laid(F, ...span(W, -8.8, -4.1), 0, 7.6);
}
regrain(431);
{
  const N = FRONTS.north, tall = { transom: 5.6 };
  put(...win(N, -16.9, -14.35, 0.25, 1.48, 3, { drip: false }), ...win(N, -16.9, -14.35, 2.5, 4.5, 3), ...win(N, -16.9, -14.35, 5.47, 7.0, 3));
  for (const [p, q] of [[-11.6, -8.95], [-6.98, -5.35]] as const) { const n = q - p > 2 ? 3 : 2; put(...win(N, p, q, 2.5, 7.0, n, tall), ...win(N, p + 0.1, q - 0.1, 0.25, 1.48, n, { drip: false })); }
  put(...win(N, -2.7, 0.1, 2.6, 6.9, 3, tall), ...win(N, -2.35, 0.95, 7.8, 9.25, 4), ...win(ahead(N, 0.02), -2.35, -1.75, 10.3, 11.4, 1, { drip: false }));
  put(...win(N, 2.85, 6.1, 5.2, 6.75, 4), ...win(N, 3.35, 4.6, 7.7, 9.35, 2), ...win(ahead(N, 0.02), 5.0, 6.5, 10.4, 12.0, 2));
  put(...pipe(N, -17.95, 7.35), ...pipe(N, -4.85, 7.35), ...pipe(N, 1.35, 9.4));
  put(box(-4.9, -12.7, -1.0, -12.5, 0, 0.14, WEATHER), ...railing([-4.8, -12.6], [-1.1, -12.6], 0.14, 1), ...railing([-4.85, -12.55], [-4.85, -11.15], 0.14, 1), box(-4.8, -12.5, -1.0, -11.12, 0, 0.04, '#4b4a47'));
  for (const [p, q, y] of [[-19.2, -5.2, 7.1], [-5, 0.8, 9.3], [1, 10.9, 9.7]] as const) coursed(N, p, q, 0, y);
}
regrain(463);
{
  const W = west(SOUTH.west, SOUTH.b0, SOUTH.b1);
  const m = SOUTH.crest, rise = SOUTH.ridge - SOUTH.eave, M = fore(W, 33.75, m, 41.7, (b) => (b < m ? SOUTH.eave + ((b - SOUTH.b0) * rise) / (m - SOUTH.b0) : SOUTH.eave + ((SOUTH.b1 - b) * rise) / (SOUTH.b1 - m)), SOUTH.ridge), F = M[0]!.F, s = M[0]!.s;
  put(...win(M, 36.0, 39.44, 5.25, 7.5, 5, { transom: 6.72 }), ...win(M, 36.0, 39.44, 1.75, 4.05, 5, { transom: 3.28 }), ...win(M, 36.0, 39.44, -0.02, 0.6, 5, { drip: false, plain: true }), ...win(M, 35.55, 37.07, 8.75, 10.0, 2), ...win(M, 38.37, 39.89, 8.75, 10.0, 2));
  for (const [b, y] of [[37.17, 11.95], [37.72, 12.35], [38.27, 11.95]] as const) { const c = s(b), x = b === 37.72 ? 0.13 : 0.09; put(F.solid(b === 37.72 ? gothic(c, 11.0, 2 * x, y - 0.25, 0.25, 2) : [[c - x, 11], [c + x, 11], [c + x, y], [c - x, y]], -0.05, 0.045, '#3b3a38'), ...nearOnly([-1, 1].map((k) => bar(F, c + k * (x + 0.05) - 0.05, c + k * (x + 0.05) + 0.05, 10.95, y - 0.05, 0.09, SMOOTH)))); }
  put(...nearOnly([bar(F, s(36.99), s(38.45), 10.82, 10.95, 0.12, WEATHER)]));
  put(...buttress(M[0]!, 33.85, 34.6, 3.05, 6.05, 0.75, 0.32), ...buttress(M[0]!, 40.85, 41.6, 3.05, 6.05, 0.75, 0.32));
  laid(W.F, ...span(W, 32.3, 33.7), 0, 7.4); laid(W.F, ...span(W, 41.8, 43.2), 0, 7.4); laid(F, ...span(W, 34.7, 40.8), 0, 7.6);
  put(...railing([-20.95, 35.0], [-20.95, 43.4]), ...railing([-20.95, 43.4], [-19.5, 43.4]), ...railing([-20.95, 35.0], [-19.5, 35.0]), box(-21.03, 34.92, -20.87, 43.48, 0, 0.06, WEATHER));
}
regrain(499);
{
  const front = FRONTS.south, S = front[0]!, F = S.F, X = front[1]!, X0 = SOUTH_X.a0;
  put(...win(front, -17.4, -15.88, 5.12, 6.72, 2), ...win(front, -9.05, -7.55, 5.0, 6.62, 2), ...win(front, -9.18, -7.65, 1.6, 3.05, 2), ...win(front, -13.38, -11.85, 1.5, 3.08, 2));
  put(...win(ahead(front, 0.02), -13.14, -11.67, 7.97, 9.25, 2));
  {
    const l = S.s(-12.92), r = S.s(-11.95); put(bar(F, l, r, 4.3, 6.85, 0.02, '#a59b8d'), bar(F, l + 0.06, r - 0.06, 5.62, 6.78, 0.03, '#7c746a'), ...nearOnly([bar(F, l - 0.12, l, 4.2, 6.9, 0.09, SMOOTH), bar(F, r, r + 0.12, 4.2, 6.9, 0.09, SMOOTH), bar(F, l - 0.12, r + 0.12, 6.85, 7.02, 0.1, SMOOTH), bar(F, l - 0.06, r + 0.06, 5.48, 5.6, 0.14, WEATHER), bar(F, l + 0.2, r - 0.2, 4.55, 5.25, 0.07, SMOOTH)]));
  }
  put(...win(front, -4.45, -3.03, 8.55, 9.86, 2), ...win(front, -1.78, -0.36, 8.55, 9.86, 2), ...win(front, -3.65, -1.3, 4.95, 7.26, 3, { transom: 6.5 }), ...win(front, -3.7, -1.35, 1.48, 3.7, 3, { transom: 2.94 }));
  put(bar(X.F, X.s(-2.33) - 0.09, X.s(-2.33) + 0.09, 10.75, 12.1, 0.045, '#4a4742'));
  {
    const E = front[2]!, G = E.F, c = E.s(DOORS.end), y = FLOORS.end, top = y + 2.25, steel = '#8b8f91', R = RAMP;
    put(bar(G, c - 0.52, c + 0.52, y, top, 0.03, '#8e9292'), { ...bar(G, c - 0.36, c + 0.4, y + 0.12, top - 0.12, 0.05, '#7d8284'), glass: '#7e9690', bands: [{ from: G.at3(c + 0.02, 0.05, y + 0.2), to: G.at3(c + 0.02, 0.05, top - 0.2), width: 0.62 }] } as RoofPart);
    put(...nearOnly([bar(G, c - 0.68, c - 0.52, y, top, 0.12, SMOOTH), bar(G, c + 0.52, c + 0.68, y, top, 0.12, SMOOTH), bar(G, c - 0.68, c + 0.68, top, top + 0.2, 0.12, SMOOTH), bar(G, c + 0.28, c + 0.32, y + 0.8, y + 1.2, 0.12, IRON)]), ...lantern(front, DOORS.end, top + 0.45));
    put({ type: 'crystal', colour: '#a5a199', corners: [[R.a0, 0.01], [R.a0, 0.03], [R.a1, 0.01], [R.a1, R.y]].flatMap(([a, h]) => [R.b0, R.b1].map((b) => { const q = ab(a!, b); return [q[0], h!, q[1]] as const; })) });
    const T = TREADS.filter((t) => t.b0 === RANGE.b1); for (const t of T) put(box(t.a0, t.b0 + 0.03, t.a1, t.b1, 0, t.y, '#99958e'));
    const slant = (b: number, a0: number, y0: number, a1: number, y1: number): RoofPart[] => [
      ...[0.92, 0.12].map((h): RoofPart => ({ type: 'crystal', colour: steel, corners: [[a0, y0], [a1, y1]].flatMap(([a, v]) => [-0.022, 0.022].flatMap((d) => [-0.022, 0.022].map((e) => { const q = ab(a!, b + d); return [q[0], v! + h + e, q[1]] as const; }))) })),
      ...nearOnly(range(Math.max(2, Math.round(Math.abs(a1 - a0) / 0.14)) + 1).map((i, _, all) => { const k = i / (all.length - 1), a = a0 + k * (a1 - a0), v = y0 + k * (y1 - y0), w = i === 0 || i === all.length - 1 ? 0.024 : 0.009; return box(a - w, b - w, a + w, b + w, v, v + 0.92, steel); })),
    ];
    put(...slant(44.97, R.a0 + 0.1, 0.03, R.a1, R.y), ...slant(44.97, R.a1, R.y, 8.1, R.y), ...slant(44.97, 8.1, R.y, 8.95, 0.05), ...slant(43.85, 8.1, R.y, 8.95, 0.05), ...slant(43.42, R.a0 + 0.1, 0.03, R.a1, R.y));
  }
  put(...pipe(front, -19.05, 7.6), ...pipe(front, X0 - 0.12, 7.6, '#453f39'), ...pipe(front, 1.0, 9.9));
  for (const [p, q, n] of [[-13.35, -11.85, 2], [-9.2, -7.65, 2], [-3.7, -1.35, 3], [-18.95, -18.35, 1]] as const) put(...win(front, p, q, 0.02, 0.62, n, { drip: false, plain: true }));
  for (const [p, q] of [[-15.2, -7.3], [-5.8, -1.0]] as const) put(box(p, 44.12, q, 44.3, 0, 0.12, '#8a5d4b'), box(p, SOUTH.b1 + 0.02, q, 44.12, 0, 0.03, '#57524c'), ...railing([p, 44.21], [q, 44.21], 0.1, 0.95), ...railing([q, 44.21], [q, SOUTH.b1 + 0.05], 0.1, 0.95), ...(p > -10 ? railing([p, 44.21], [p, SOUTH.b1 + 0.05], 0.1, 0.95) : []));
  put(...railing([-19.4, 44.0], [-18.3, 44.0], 0, 1.0));
  const s = S.s(DOORS.south), y = FLOORS.south, w = 1.62, spring = 2.1, rise = 1.24;
  put(F.solid(gothic(s, y, w, spring, rise, 5), -0.05, 0.03, OAK2), bar(F, s - w / 2 - 0.34, s + w / 2 + 0.34, 0, spring, 0.02, SMOOTH), ...ring(F, s, w, spring, rise, 0.36, -0.05, 0.035, SMOOTH, 5));
  put(...nearOnly([
    ...range(8).map((i) => { const x = -w / 2 + 0.04 + i * 0.196, m = Math.abs(x + 0.09), h = spring + rise * Math.max(0, 1 - (m / (w / 2)) ** 1.7) - 0.12; return bar(F, s + x, s + x + 0.18, y + 0.02, h, 0.045, i % 2 ? OAK : '#623a24'); }),
    bar(F, s - 0.012, s + 0.012, y, spring + rise - 0.06, 0.055, '#1e1410'), ...[-1, 1].flatMap((k) => [bar(F, s + k * 0.42 - 0.05, s + k * 0.42 + 0.05, 2.0, 2.35, 0.055, '#1b1f22'), bar(F, s + k * 0.1 - 0.02, s + k * 0.1 + 0.02, 1.6, 1.8, 0.09, IRON)]),
    ...range(2).flatMap((i) => { const x = w + 0.02 + i * 0.2, t = 0.09 + i * 0.05; return [...ring(F, s, x, spring, rise + i * 0.11, 0.095, 0, t, i ? SMOOTH : SHADE, 5), ...[-1, 1].map((k) => bar(F, s + k * (x / 2 + 0.048) - 0.048, s + k * (x / 2 + 0.048) + 0.048, y, spring, t, i ? SMOOTH : SHADE))]; }),
    ...ring(F, s, w + 0.7, spring, rise + 0.42, 0.12, -0.05, 0.21, WEATHER, 5), ...[-1, 1].map((k) => bar(F, s + k * (w / 2 + 0.44) - 0.15, s + k * (w / 2 + 0.44) + 0.15, spring - 0.1, spring + 0.1, 0.24, WEATHER)),
  ]));
  put(...lantern(front, DOORS.south - 1.55, 2.12), ...lantern(front, DOORS.south + 1.7, 2.12));
  const T = TREADS.filter((t) => t.b0 === SOUTH.b1);
  for (const t of T) put(box(t.a0, t.b0 - 0.05, t.a1, t.b1, 0, t.y, STEP), ...nearOnly([box(t.a0 + 0.02, t.b1 - 0.26, t.a1 - 0.02, t.b1 + 0.012, t.y - 0.03, t.y + 0.006, '#b3aa9d')]));
  const t0 = T[0]!; for (const a of [t0.a0 + 0.06, t0.a1 - 0.06]) put(...railing([a, SOUTH.b1 + 0.1], [a, t0.b1 - 0.05], t0.y, 0.9), ...hand(a, t0.b1 - 0.05, t0.y, T[T.length - 1]!.b1 - 0.08, 0.18));
  for (const [p, q, y0, y1] of [[-19.3, -18.1, 0, 7.3], [-18.1, -15.6, 3.9, 7.3], [-15.6, -6.4, 0, 7.3], [-6.1, 0.8, 0, 9.9], [1.1, 6.6, 0, 9.7], [8.3, 10.9, 0, 9.7], [6.6, 8.3, 3.4, 9.7]] as const) coursed(front, p, q, y0, y1);
}
function hand(a: number, b0: number, y0: number, b1: number, y1: number): RoofPart[] {
  const line = [[b0, y0 + 0.9], [b1, y1 + 0.9]] as const;
  return [{ type: 'crystal', colour: IRON, corners: line.flatMap(([b, y]) => [-0.022, 0.022].flatMap((d) => [-0.02, 0.02].map((h) => { const c = ab(a + d, b); return [c[0], y + h, c[1]] as const; }))) }, ...nearOnly([box(a - 0.02, b1 - 0.02, a + 0.02, b1 + 0.02, y1, y1 + 0.9, IRON)])];
}
regrain(541);
{
  const N = FRONTS.southIn;
  for (const [p, q] of [[-12.85, -6.85], [-4.98, 0.4]] as const) put(...win(N, p, q, 1.75, 4.05, 7, { transom: 3.28 }), ...win(N, p, q, 5.25, 7.2, 7, { transom: 6.5 }));
  for (const [p, q, n] of [[-9.3, -7.0, 3], [-12.8, -10.5, 3], [-18.3, -15.7, 3]] as const) put(...win(N, p, q, 0.02, 0.5, n, { drip: false, plain: true }));
  put(...win(N, -4.25, -2.85, 8.4, 9.75, 2), ...win(N, -1.65, -0.25, 8.4, 9.75, 2), ...pipe(N, -5.42, 7.6), ...pipe(N, 0.62, 9.9), ...pipe(N, -18.75, 7.6));
  put(...railing([-18.9, 31.15], [-6.4, 31.15]), ...railing([-18.9, 31.15], [-18.9, 32.1]), ...railing([-6.4, 31.15], [-6.4, 32.1]), box(-18.9, 31.2, -6.4, 32.18, 0, 0.03, '#57524c'));
  for (const [p, q, y] of [[-19.3, -5.5, 7.3], [-5.2, 0.8, 10]] as const) coursed(N, p, q, 0, y);
}
export const WING_PARTS: readonly RoofPart[] = out;
