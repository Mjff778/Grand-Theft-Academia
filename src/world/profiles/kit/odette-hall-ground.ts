import type { RoofPart } from '../../appearance/profile.ts';
import { lettering, textWidth } from './lettering.ts';
import { nearOnly } from './near-only.ts';
import { bar, box, bush, CONCRETE, DARK, hull, prism, range } from './odette-hall-pieces.ts';
import { BED, COOLER, COVER, side, type AB } from './odette-hall-plan.ts';

const at = (k: number, p: AB, q: AB): AB => [p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k];

const textFit = (text: string, width: number): number => width / textWidth(text, 1);

function sign(): RoofPart[] {
  const S = side([-7.8, 13.62], [-6.92, 13.52]), F = S.F, w = F.length, out: RoofPart[] = [];
  out.push(F.solid(box(0, w, 0.58, 1.76), -0.09, 0.09, '#c9c6bd'));
  const back = side([-6.92, 13.38], [-7.8, 13.48]).F;
  for (const s of [0.12, w - 0.12]) out.push(F.solid(box(s - 0.05, s + 0.05, 0, 0.6), -0.05, 0.05, '#54585c'));
  out.push(F.solid(box(-0.12, w + 0.12, 0, 0.05), -0.13, 0.13, '#54585c'));
  const row = (G: typeof F, t: number, s0: number, s1: number, y: number, h: number, colour: string): RoofPart => G.solid(box(s0, s1, y, y + h), t - 0.06, t + 0.012, colour);
  for (const [G, t] of [[F, 0.09], [back, 0.09]] as const) out.push(
    ...lettering(G, 0.06, 1.56, 0.13, 'OH', '#3a78a8', { bold: 0.24, t: t - 0.04, deep: 0.055 }), ...lettering(G, 0.06, 1.39, textFit('ODETTE HALL', 0.68), 'ODETTE HALL', '#3b3f45', { bold: 0.22, t: t - 0.06, deep: 0.072 }), row(G, t, 0.05, w - 0.05, 1.3, 0.014, '#3a4a9a'),
    ...range(8).map((i) => row(G, t, 0.06, 0.32 + 0.07 * ((i * 7) % 5), 1.2 - i * 0.055, 0.024, '#5a5e64')), row(G, t, 0.06, 0.62, 0.67, 0.05, '#4a4e54'),
  );
  const M = (s: number, y: number): [number, number] => [0.1 + s * 0.2, 1.78 + y * 0.2];
  out.push(...([[0, 0, 0, 1], [0, 1, 0.5, 0.45], [0.5, 0.45, 1, 1], [1, 1, 1, 0]] as const).map(([a, b, c, d]) => { const p = M(a, b), q = M(c, d), l = Math.hypot(q[0] - p[0], q[1] - p[1]), u = (-(q[1] - p[1]) / l) * 0.024, v = ((q[0] - p[0]) / l) * 0.024; return F.solid([[p[0] - u, p[1] - v], [q[0] - u, q[1] - v], [q[0] + u, q[1] + v], [p[0] + u, p[1] + v]], -0.03, 0.03, '#3a78a8'); }));
  const [a, b] = [-16.6, 12.95] as const;
  out.push(prism([[a - 0.03, b - 0.03], [a + 0.03, b - 0.03], [a + 0.03, b + 0.03], [a - 0.03, b + 0.03]], 0, 0.95, DARK), hull('#6d5a3c', ...[0, 0.03].flatMap((h) => [[a - 0.26, b + 0.17, 0.88 + h], [a + 0.26, b + 0.17, 0.88 + h], [a + 0.26, b - 0.17, 1.08 + h], [a - 0.26, b - 0.17, 1.08 + h]] as const)));
  return nearOnly(out);
}

function cooler(): RoofPart[] {
  const parts: RoofPart[] = [prism(COOLER, 0.12, 1.95, '#8f9392')], fine: RoofPart[] = [], [p, q, r, s] = COOLER as [AB, AB, AB, AB];
  for (const u of [0.27, 0.73]) for (const v of [0.27, 0.73]) { const m = at(v, at(u, p, q), at(u, s, r)), ring = (d: number, y: number): [number, number, number][] => range(8).map((i) => [m[0] + d * Math.cos((i * Math.PI) / 4), m[1] + d * Math.sin((i * Math.PI) / 4), y]); fine.push(hull('#c4c7c5', ...ring(0.46, 1.95), ...ring(0.46, 2.06)), hull('#3d4144', ...ring(0.38, 2.05), ...ring(0.38, 2.075))); }
  for (const [e, f] of [[q, p], [r, q], [s, r], [p, s]] as const) { const w = side(e, f); for (const i of range(6)) fine.push(bar(w.F, 0.12, w.F.length - 0.12, 0.35 + i * 0.25, 0.4 + i * 0.25, 0.02, '#6c706f', 0)); }
  return [...parts, ...nearOnly(fine)];
}
function cover(): RoofPart[] {
  const [p, q, r, s] = COVER as [AB, AB, AB, AB], parts: RoofPart[] = [prism(COVER, 0, 0.3, '#b7b5ac')], pane: RoofPart[] = [];
  for (const i of range(4)) { const u0 = 0.05 + i * 0.228, u1 = u0 + 0.2; pane.push(prism([at(0.05, at(u0, p, q), at(u0, s, r)), at(0.05, at(u1, p, q), at(u1, s, r)), at(0.95, at(u1, p, q), at(u1, s, r)), at(0.95, at(u0, p, q), at(u0, s, r))], 0.2, 0.33, '#3a4750')); }
  return [...parts, ...pane];
}

function beds(): RoofPart[] {
  const { wall: W, north: N, west: K, south: S, kerb } = BED, parts: RoofPart[] = [], bushes: RoofPart[] = [], WHITE = '#cbc8bf';
  parts.push(prism([[W.a0, W.b0], [W.a1, W.b0], [W.a1, W.b1], [W.a0, W.b1]], 0, W.top, WHITE), prism([[N.a0, N.b], [W.a0, N.b], [W.a0, N.b + kerb], [N.a0, N.b + kerb]], 0, 0.16, CONCRETE), prism([[K.a, K.b0], [K.a + kerb, K.b0], [K.a + kerb, S.b], [K.a, S.b]], 0, 0.16, CONCRETE), prism([[K.a, S.b - kerb], [W.a0, S.b - kerb], [W.a0, S.b], [K.a, S.b]], 0, 0.16, CONCRETE));
  for (const i of range(5)) parts.push(...nearOnly([prism([[W.a0 + 0.01, W.b0 + 3.1 + i * 3.2], [W.a1 - 0.01, W.b0 + 3.1 + i * 3.2], [W.a1 - 0.01, W.b0 + 3.12 + i * 3.2], [W.a0 + 0.01, W.b0 + 3.12 + i * 3.2]], W.top - 0.02, W.top + 0.004, '#a8a59b')]));
  for (const i of range(5)) for (const j of range(3)) bushes.push(bush([21.35 + j * 0.85, -8.3 + i * 1.02], 0.42, 0.6, i * 3 + j), ...(i < 5 ? [bush([19.9 + j * 1.45, -1 + i * 1.35], 0.5, 0.65, 40 + i * 3 + j)] : []));
  parts.push(...range(11).map((i) => bush([8.8 + i * 0.74, 7.25 + 0.1 * (i % 2)], 0.62, 0.95, 80 + i)));
  return [...parts, ...nearOnly(bushes)];
}

export const ground = (): RoofPart[] => [...sign(), ...cooler(), ...cover(), ...beds()];
