import type { RoofPart } from '../../appearance/profile.ts';
import { lettering } from './lettering.ts';
import { nearOnly } from './near-only.ts';
import { archway } from './teefy-hall-slype.ts';
import { CROSSES, DOORS, FLOORS, FRONTS, NORTH, NORTH_X, on, south, TREADS, west, type Side, type Wall } from './teefy-hall-plan.ts';
import { ahead, bar, box, buttress, coursed, gothic, IRON, laid, lantern, pipe, range, regrain, ring, SHADE, SMOOTH, STEP, stone, WEATHER, win, type Pt } from './teefy-hall-walls.ts';

const out: RoofPart[] = [];
regrain(307);
const C = FRONTS.court, G = FRONTS.courtGables, K = FRONTS.courtMiddle, M = K[1]!;
const put = (...p: RoofPart[]): void => { out.push(...p); };
const FLOORS_C = [[0.4, 1.32], [2.4, 3.95], [5.08, 6.6], [7.68, 8.98]] as const;
const stack = (w: Wall, p: number, q: number, n: number, floors: readonly (readonly [number, number])[] = FLOORS_C): void => { for (const [y, h] of floors) put(...win(w, p, q, y, h, n, { drip: y > 2 })); };

stack(G, 1.3, 3.85, 3); put(...win(ahead(G, 0.02), 1.3, 3.85, 10.5, 11.85, 3));
stack(C, 10.87, 12.4, 2); stack(C, 7.0, 9.45, 3, FLOORS_C.slice(1)); put(...win(C, 7.0, 7.7, 0.4, 1.32, 1, { drip: false }), ...win(C, 8.75, 9.45, 0.4, 1.32, 1, { drip: false }));
{ const w = on(C, 8.22), F = w.F, s = w.s(8.22); put(bar(F, s - 0.36, s + 0.36, 0.1, 1.4, 0.05, '#33493f'), ...nearOnly([bar(F, s - 0.46, s - 0.36, 0.05, 1.5, 0.1, SMOOTH), bar(F, s + 0.36, s + 0.46, 0.05, 1.5, 0.1, SMOOTH), bar(F, s - 0.46, s + 0.46, 1.4, 1.52, 0.1, SMOOTH), bar(F, s + 0.2, s + 0.26, 0.7, 0.8, 0.09, IRON)])); }
stack(C, 20.35, 21.8, 2); stack(C, 23.25, 25.75, 3);
stack(G, 28.3, 30.85, 3); put(...win(ahead(G, 0.02), 28.3, 30.85, 10.5, 11.85, 3));
put(...pipe(C, 5.95, 9.85), ...pipe(C, 26.95, 9.85));

for (const [y, h] of [[5.4, 6.95], [8.0, 9.35], [10.7, 12.05]] as const) for (const [p, q] of [[15.55, 16.2], [16.7, 17.35]] as const) put(...win(K, p, q, y, h, 1));
put(...archway(M), stone(M.F, M.s(15.45), M.s(17.45), 3.55, 5.3, 0.012, 0.06), ...lantern(K, 16.45, 6.0));
for (const [p, q] of [[13.66, 14.36], [18.54, 19.24]] as const) put(...buttress(on(K, p), p, q, 2.55, 4.7, 0.8, 0.42));
for (const t of TREADS.filter((u) => u.a1 === CROSSES.middle.west)) put(box(t.a0, t.b0, t.a1 + 0.05, t.b1, 0, t.y, STEP), ...nearOnly([box(t.a0 - 0.012, t.b0 + 0.02, t.a0 + 0.3, t.b1 - 0.02, t.y - 0.03, t.y + 0.006, '#b3aa9d')]));

const N = south(NORTH.b1, NORTH.neck, NORTH_X.a0), I = south(NORTH.inner, NORTH.west, NORTH.neck), X = south(NORTH_X.b1, NORTH_X.a0, CROSSES.north.west), LOW = [2.6, 4.15] as const, HIGH = [5.35, 6.8] as const;
put(...win(I, -17.75, -16.45, ...LOW, 2), ...win(I, -17.75, -16.45, ...HIGH, 2), ...win(I, -17.75, -16.45, 0.5, 1.42, 2, { drip: false }));
put(...win(N, -13.1, -11.65, ...LOW, 2), ...win(N, -13.1, -11.65, ...HIGH, 2), ...win(N, -13.5, -11.1, 0.5, 1.42, 3, { drip: false }));
put(...win(N, -9.38, -8.76, 5.35, 6.8, 1), ...win(N, -6.45, -5.85, ...LOW, 1), ...win(N, -6.45, -5.85, ...HIGH, 1), ...pipe(N, -5.32, 9.4));
put(...win(X, -3.45, -1.0, 2.4, 3.95, 3), ...win(X, -3.45, -1.0, 5.1, 6.6, 3), ...win(X, -4.2, -2.72, 7.72, 8.98, 2), ...win(X, -2.13, -0.65, 7.72, 8.98, 2), ...[-3.72, -1.75, -0.45].flatMap((a) => win(X, a, a + 0.65, 0.38, 1.3, 1, { drip: false })), ...pipe(X, 0.72, 9.4));
{
  const F = N.F, s = N.s(DOORS.institute), y = FLOORS.institute, w = 1.5, top = 3.35, spring = 1.95, rise = top - spring;
  put(F.solid(gothic(s, y, w, spring, rise, 5), -0.05, 0.03, '#74452c'), bar(F, s - 1.2, s + 1.2, 0, spring, 0.02, SMOOTH), ...ring(F, s, w, spring, rise, 0.44, -0.05, 0.035, SMOOTH, 5));
  for (const d of [-1, 1]) {
    const c = s + d * w * 0.25; put({ ...bar(F, c - 0.24, c + 0.24, 1.62, 2.34, 0.06, '#6b3e27'), glass: '#2b3035', bands: range(8).map((i) => { const u = c + ((i % 2) - 0.5) * 0.22, v = 1.64 + Math.floor(i / 2) * 0.17; return { from: F.at3(u, 0.06, v + 0.02), to: F.at3(u, 0.06, v + 0.15), width: 0.17 }; }) } as RoofPart);
    put(...nearOnly([...range(5).map((i) => bar(F, c - 0.33 + i * 0.132, c - 0.33 + i * 0.132 + 0.12, y + 0.2, 1.55, 0.045, i % 2 ? '#7f4d33' : '#754630')), bar(F, c - 0.27, c + 0.27, y + 0.02, y + 0.14, 0.055, '#8c8a86'), bar(F, s + d * 0.12 - 0.025, s + d * 0.12 + 0.025, 1.15, 1.4, 0.1, IRON)]));
  }
  put(...nearOnly([
    bar(F, s - 0.012, s + 0.012, y, top - 0.05, 0.058, '#1e1410'),
    ...range(2).flatMap((i) => { const x = w + 0.02 + i * 0.18, t = 0.09 + i * 0.05; return [...ring(F, s, x, spring, rise + i * 0.1, 0.085, 0, t, i ? SMOOTH : SHADE, 5), ...[-1, 1].map((k) => bar(F, s + k * (x / 2 + 0.043) - 0.043, s + k * (x / 2 + 0.043) + 0.043, 0.2, spring, t, i ? SMOOTH : SHADE))]; }),
    ...ring(F, s, w + 0.86, spring, rise + 0.52, 0.11, -0.05, 0.2, WEATHER, 5), ...[-1, 1].flatMap((k) => [bar(F, s + k * (w / 2 + 0.52) - 0.15, s + k * (w / 2 + 0.52) + 0.15, spring - 0.1, spring + 0.1, 0.24, WEATHER), bar(F, s + k * (w / 2 + 0.2) - 0.24, s + k * (w / 2 + 0.2) + 0.24, 0, 0.42, 0.17, WEATHER)]),
    ...arcText(F, s, w + 0.62, spring, rise + 0.36, 'PONTIFICIVM·INSTITVTVM·STVDIORVM·AETATIS·MEDIAE'),
  ]));
  put(...lantern(N, DOORS.institute - 1.75, 2.3), ...lantern(N, DOORS.institute + 1.75, 2.3), ...nearOnly(number59(F, s + 1.36, 1.55, 0.16, 0.02, '#3b332a')));
  for (const t of TREADS.filter((u) => u.b0 === NORTH.b1)) put(box(t.a0, t.b0 - 0.05, t.a1, t.b1, 0, t.y, STEP));
}
export function number59(F: Side['F'], s: number, y: number, h: number, t: number, colour: string): RoofPart[] {
  const five = lettering(F, s, y, h, '5', colour, { bold: 0.22, t, deep: 0.06 }), u = s + h * 0.8, nine: [Pt, Pt][] = [[[0.55, 0.05], [0.58, 0.95]], [[0.1, 1], [0.55, 1]], [[0.02, 0.6], [0.05, 0.98]], [[0.06, 0.52], [0.55, 0.52]], [[0.12, 0], [0.55, 0.06]]], d = h * 0.11;
  return [...five, ...nine.map(([p, q]) => { const l = Math.hypot(q[0] - p[0], q[1] - p[1]), nx = (-(q[1] - p[1]) / l) * d, ny = ((q[0] - p[0]) / l) * d, at = ([a, b]: Pt, k: number): [number, number] => [u + a * h + k * nx, y + b * h + k * ny]; return F.solid([at(p, 1), at(q, 1), at(q, -1), at(p, -1)], t, t + 0.06, colour); })];
}
function arcText(F: Side['F'], s: number, w: number, spring: number, rise: number, text: string): RoofPart[] {
  const at = (q: number): [number, number, number, number] => { const k = q < 0.5 ? 1 : -1, v = (k > 0 ? q : 1 - q) * 2 * (Math.PI / 3), x = -k * (w / 2) * (2 * Math.cos(v) - 1), y = (rise * 2 * Math.sin(v)) / Math.sqrt(3), dx = (w / 2) * 2 * Math.sin(v), dy = k * ((rise * 2 * Math.cos(v)) / Math.sqrt(3)), l = Math.hypot(dx, dy); return [s + x, spring + y, dx / l, dy / l]; };
  return [...text].flatMap((c, i) => {
    if (c === '·') return [];
    const [x, y, ux, uy] = at(0.02 + (0.96 * (i + 0.5)) / text.length), h = 0.06, g = 0.026, put2 = (u: number, v: number): [number, number] => [x + ux * u - uy * v, y + uy * u + ux * v], line = (u0: number, v0: number, u1: number, v1: number): RoofPart => { const l = Math.hypot(u1 - u0, v1 - v0), m = (-(v1 - v0) / l) * 0.01, n = ((u1 - u0) / l) * 0.01; return F.solid([put2(u0 + m, v0 + n), put2(u1 + m, v1 + n), put2(u1 - m, v1 - n), put2(u0 - m, v0 - n)], 0, 0.055, '#93887a'); };
    const two = 'NMVAODCEPR'.includes(c);
    return [line(-g + (two ? 0 : g), -h, -g + (two ? 0 : g), h), ...(two ? [line(g, -h, g, h)] : []), ...('TEPRFD'.includes(c) ? [line(-g, h, g, h)] : []), ...('NMVA'.includes(c) ? [line(-g, c === 'A' ? -h * 0.2 : h, g, c === 'A' ? -h * 0.2 : -h)] : [])];
  });
}

for (const [w, p, q, y0, y1] of [[G, 0.4, 5.7, 0, 11.6], [C, 5.9, 13.5, 0, 9.6], [K, 13.7, 15.35, 0, 11.9], [K, 17.55, 19.2, 0, 11.9], [K, 15.5, 17.4, 4.2, 11.9], [C, 19.4, 27, 0, 9.6], [G, 27.2, 32, 0, 11.6], [N, -14.6, -10.6, 0, 7.1], [N, -10.6, -7.6, 3.9, 7.1], [N, -7.6, -5.2, 0, 7.1], [I, -19.3, -14.8, 0, 7.1], [X, -5, 0.8, 0, 9.2]] as const) coursed(w, p, q, y0, y1);
{ const W = west(NORTH.neck, NORTH.inner, NORTH.b1); laid(W.F, 0.05, W.length - 0.05, 0, 7.1); }
export const COURT_PARTS: readonly RoofPart[] = out;
