import type { RoofPart } from '../../appearance/profile.ts';
import { textWidth, lettering } from './lettering.ts';
import { nearOnly } from './near-only.ts';
import { DOORS, FLOORS, FRONTS, on, RANGE, TREADS, type Wall } from './teefy-hall-plan.ts';
import { ahead, bar, box, coursed, hull, lantern, OAK, OAK2, pipe, railing, range, regrain, SMOOTH, STEP, stone, WEATHER, win, type P3 } from './teefy-hall-walls.ts';
import { archway } from './teefy-hall-slype.ts';

const out: RoofPart[] = [];
regrain(211);
const Q = FRONTS.quad, G = FRONTS.quadGables, K = FRONTS.quadMiddle, M = K[1]!;
const put = (...p: RoofPart[]): void => { out.push(...p); };
const stack = (w: Wall, p: number, q: number, n: number, floors: readonly (readonly [number, number])[], drip = true): void => { for (const [y, h] of floors) put(...win(w, p, q, y, h, n, { drip: drip && y > 2 })); };

for (const [p, q] of [[43.0, 39.6], [36.85, 33.45]] as const) { put(...win(Q, p, q, 1.3, 3.03, 4)); put(...win(Q, p, q, 4.3, 6.63, 4, { transom: 5.86 })); }
put(...win(Q, 38.52, 37.92, 4.3, 6.63, 1, { transom: 5.86 }), ...win(Q, 43.0, 39.6, 7.72, 9.12, 4), ...win(Q, 38.52, 37.92, 7.72, 9.12, 1), ...win(Q, 36.85, 33.45, 7.72, 9.12, 4));
put(...pipe(Q, 42.98, 9.85, '#4d5956'), ...pipe(Q, 33.1, 9.85, '#4d5956'));

const FLOORS_S = [[0.5, 1.44], [2.5, 4.1], [5.4, 6.95], [8.05, 9.4]] as const, FLOORS_N = [[0.5, 1.35], [2.4, 3.95], [5.25, 6.75], [7.9, 9.25]] as const;
stack(G, 31.45, 28.8, 3, FLOORS_S); put(...win(ahead(G, 0.02), 30.6, 28.95, 10.68, 12.03, 2));
stack(G, 4.1, 1.55, 3, FLOORS_N); put(...win(ahead(G, 0.02), 4.1, 1.55, 10.55, 11.9, 3));
put(...pipe(Q, 26.95, 9.85, '#46504c'), ...pipe(Q, 5.98, 9.85), ...pipe(Q, -0.16, 9.85));

const PAIR = [[0.94, 2.28], [3.74, 5.0], [6.45, 7.7]] as const, WIDE = [[2.58, 4.12], [5.4, 6.8], [7.95, 9.32]] as const;
for (const [p, q] of [[25.6, 24.1], [8.95, 7.45]] as const) { stack(Q, p, q, 2, PAIR); put(...win(ahead(Q, 0.02), p, q, 9.45, 10.7, 2)); }
stack(Q, 21.65, 20.2, 2, WIDE); stack(Q, 12.62, 11.17, 2, WIDE);
for (const [p, q] of [[21.67, 21.02], [20.1, 19.45], [13.42, 12.77], [11.83, 11.18]] as const) put(...win(Q, p, q, 0.38, 1.42, 1, { drip: false }));

function houseDoor(at: number, name: string, d: 1 | -1, arms: number, tiles: readonly [string, string, string, string]): void {
  const W = on(Q, at), F = W.F, s = W.s(at), y = FLOORS.house, w = 1.0, top = 2.7, l = s - w / 2, r = s + w / 2;
  put(bar(F, l - 0.05, r + 0.05, y, top, 0.03, OAK2), { ...bar(F, l + 0.1, r - 0.1, top - 0.68, top - 0.14, 0.05, OAK), glass: '#2b3035', bands: range(8).map((i) => { const u = l + 0.1 + ((i % 4) + 0.5) * 0.2, v = top - 0.68 + Math.floor(i / 4) * 0.27; return { from: F.at3(u, 0.05, v + 0.03), to: F.at3(u, 0.05, v + 0.25), width: 0.15 }; }) } as RoofPart);
  put(...nearOnly([
    ...range(5).map((i) => bar(F, l + 0.09 + i * 0.165, l + 0.09 + i * 0.165 + 0.15, y + 0.2, top - 0.78, 0.055, i % 2 ? OAK : '#613a24')), bar(F, l + 0.05, r - 0.05, y, y + 0.17, 0.06, OAK), bar(F, r - 0.16, r - 0.1, y + 0.95, y + 1.12, 0.09, '#7a6a48'),
    bar(F, l - 0.2, l, y, top, 0.12, SMOOTH), bar(F, r, r + 0.2, y, top, 0.12, SMOOTH), bar(F, l - 0.55, r + 0.55, top, top + 0.5, 0.075, SMOOTH), bar(F, l - 0.2, r + 0.2, top, top + 0.12, 0.13, SMOOTH),
  ]));
  const size = 0.17; put(...nearOnly(lettering(F, s - textWidth(name, size) / 2, top + 0.24, size, name, '#e2dac9', { bold: 0.24, t: 0.07, deep: 0.05 })));
  const u = W.s(arms), v = 3.42, [c0, c1, c2, c3] = tiles;
  put(bar(F, u - 0.3, u + 0.3, v, v + 0.74, 0.05, '#b8ab93'), ...nearOnly([
    F.solid([[u - 0.2, v + 0.3], [u, v + 0.3], [u, v + 0.52], [u - 0.2, v + 0.52]], 0, 0.1, c0), F.solid([[u, v + 0.3], [u + 0.2, v + 0.3], [u + 0.2, v + 0.52], [u, v + 0.52]], 0, 0.1, c1),
    F.solid([[u - 0.2, v + 0.3], [u, v + 0.3], [u, v + 0.05], [u - 0.14, v + 0.14]], 0, 0.1, c2), F.solid([[u, v + 0.3], [u + 0.2, v + 0.3], [u + 0.14, v + 0.14], [u, v + 0.05]], 0, 0.1, c3), bar(F, u - 0.12, u + 0.12, v + 0.55, v + 0.66, 0.1, '#b99b45'), bar(F, u - 0.015, u + 0.015, v + 0.08, v + 0.5, 0.115, '#d8d2c4'),
  ]));
  put(...lantern(Q, at + d * 1.05, 2.42)); const p = W.s(at + d * 1.15), q = W.s(at + d * 2.32);
  put(...nearOnly([bar(F, p - 0.13, p + 0.13, 1.55, 1.88, 0.14, '#2c2f31'), bar(F, p + 0.2, p + 0.32, 1.6, 1.85, 0.08, '#8e9293'), bar(F, q - 0.25, q + 0.25, 2.46, 3.06, 0.06, '#3d4743'), bar(F, q - 0.21, q + 0.21, 2.51, 3.01, 0.07, '#56635d')]));
}
houseDoor(DOORS.fisher, 'FISHER', 1, 22.8, ['#8f3a34', '#e0d9c8', '#e0d9c8', '#33508f']);
houseDoor(DOORS.more, 'MORE', -1, 10.13, ['#e0d9c8', '#2d2b2b', '#2d2b2b', '#b04a3c']);

for (const [y, h] of [[5.45, 7.0], [8.05, 9.4], [10.75, 12.1]] as const) for (const [p, q] of [[17.83, 17.19], [16.5, 15.86]] as const) if (y > 8 || p < 17) put(...win(K, p, q, y, h, 1));
put(...archway(M, 1.6), stone(M.F, M.s(17.45), M.s(15.45), 3.55, 5.32, 0.012, 0.06), ...pipe(Q, 19.5, 9.85, '#46504c'), ...pipe(Q, 13.36, 9.85));

put(...win(Q, -1.4, -2.85, 5.1, 6.7, 2), ...win(Q, -4.0, -5.5, 5.1, 6.7, 2), ...win(Q, -6.6, -9.95, 5.1, 6.7, 4), ...win(Q, -1.2, -2.7, 7.8, 9.2, 2), ...win(Q, -4.75, -5.4, 7.8, 9.2, 1), ...win(Q, -6.95, -9.4, 7.8, 9.2, 3), ...pipe(Q, -10.95, 9.85));
put(box(12.5, -10.05, 12.72, -4.85, 0, 0.14, WEATHER), ...railing([12.61, -10], [12.61, -4.9], 0.14, 1), ...railing([RANGE.east + 0.05, -10], [12.61, -10], 0.14, 1), ...railing([RANGE.east + 0.05, -4.9], [12.61, -4.9], 0.14, 1), box(RANGE.east, -9.95, 12.5, -4.95, 0, 0.04, '#4b4a47'));

for (const t of TREADS.filter((u) => u.a0 >= RANGE.east)) put(box(t.a0 - 0.05, t.b0, t.a1, t.b1, 0, t.y, STEP), ...nearOnly([box(t.a1 - 0.3, t.b0 + 0.02, t.a1 + 0.012, t.b1 - 0.02, t.y - 0.03, t.y + 0.006, '#b3aa9d')]));
{
  let seed = 5; const rnd = (): number => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  const rock = (a: number, b: number, r: number): RoofPart => hull(['#8a8784', '#77726e', '#9b8f88', '#a39d96', '#6d6a68'][Math.floor(rnd() * 5)]!, ...range(9).map((i): P3 => { const q = i * 2.4 + rnd(), h = i < 4 ? 0 : i < 8 ? 0.5 : 0.95, k = r * (h > 0.9 ? 0.2 : 0.75 + rnd() * 0.35); return [a + k * Math.cos(q), b + k * Math.sin(q), h * r * 1.15]; }));
  for (const [b0, b1] of [[17.86, 20.4], [12.5, 15.04]] as const) {
    put(box(RANGE.east + 0.1, b0, 12.3, b1, 0, 0.05, '#5c5347'), ...nearOnly([box(12.22, b0, 12.36, b1, 0, 0.12, STEP), ...range(22).map(() => rock(11.72 + rnd() * 0.42, b0 + 0.2 + rnd() * (b1 - b0 - 0.4), 0.12 + rnd() * 0.12))]));
  }
  for (const [b0, b1] of [[38.6, 41.3], [33.95, 35.6]] as const) put(box(RANGE.east + 0.1, b0, 12.3, b1, 0, 0.24, '#8f8a82'), box(RANGE.east + 0.25, b0 + 0.15, 12.15, b1 - 0.15, 0.2, 0.255, '#38322c'));
  for (const b of [37.3, 32.6, 26.5, 7.0, -2, -4.35]) { const r = b < 0 || b === 7.0 ? 0.55 : 0.7, oct = (k: number, y: number): P3[] => range(8).map((i): P3 => [12.35 + k * Math.cos(((i + 0.5) * Math.PI) / 4), b + k * Math.sin(((i + 0.5) * Math.PI) / 4), y]); put(hull('#9d9a92', ...oct(r * 0.82, 0), ...oct(r, 0.56), ...oct(r, 0.64)), ...nearOnly([hull('#4b3d2f', ...oct(r * 0.86, 0.6), ...oct(r * 0.86, 0.655)), ...range(16).map((i) => { const q = i * 2.4, k = r * 0.7 * Math.sqrt((i + 0.5) / 16), a = 12.35 + k * Math.cos(q), c = b + k * Math.sin(q), h = 0.2 + rnd() * 0.25; return hull(['#54702f', '#6a8439', '#456128'][i % 3]!, [a - 0.1, c, 0.68], [a + 0.09, c + 0.05, 0.66], [a, c - 0.09, 0.7], [a + 0.12 * Math.cos(q), c + 0.12 * Math.sin(q), 0.64 + h]); })])); }
}

regrain(223);
for (const [w, p, q, y0, y1] of [[Q, 33, 43.1, 0, 9.6], [G, 27.2, 32.8, 0, 11.6], [Q, 19.4, 27, 0, 9.6], [K, 13.7, 15.35, 0, 11.9], [K, 17.55, 19.2, 0, 11.9], [K, 15.5, 17.4, 4.2, 11.9], [Q, 5.9, 13.5, 0, 9.6], [G, 0.1, 5.7, 0, 11.6], [Q, -11, -0.1, 0, 9.6]] as const) coursed(w, p, q, y0, y1);
export const QUAD_PARTS: readonly RoofPart[] = out;
