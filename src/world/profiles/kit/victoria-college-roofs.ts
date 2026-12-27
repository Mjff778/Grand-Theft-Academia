import type { CrystalPoint } from '../../appearance/parts/crystal.ts';
import type { RoofPart } from '../../appearance/profile.ts';
import { nearOnly } from './near-only.ts';
import { at3, E, EAVE, N, VB, VR, W, type UV } from './victoria-college-plan.ts';
import { APSE_SLATES } from './victoria-college-sides.ts';
import { box, DARK, DECK, drum, hull, LEAD, range, RED, rod, SLATE, slated, SMOOTH, strap, STRING } from './victoria-college-walls.ts';

const LIP = 0.6, D = { w: -12.4, e: 16.9, n: -10.1, s: 8.9, h: 21.5 } as const, R = { u: -12.67, h: 23.22 } as const;
export function roofs(): RoofPart[] {
  const out: RoofPart[] = [], fine: RoofPart[] = [], q = 0.75, [e, n, s] = [E - q, N + q, VB - q], y = EAVE + LIP + q - 0.02;
  out.push(hull(SLATE, ...([[R.u, n], [e, n], [e, s], [R.u, s]] as const).flatMap(([u, v]) => [[u, v, EAVE - 0.3], [u, v, y]] as const), [D.w, D.n, D.h], [D.e, D.n, D.h], [D.e, D.s, D.h], [D.w, D.s, D.h]));
  slated(at3(-5.5, s, y), at3(e, s, y), at3(D.e, D.s, D.h), at3(-8, D.s, D.h)); slated(at3(-5.5, n, y), at3(e, n, y), at3(D.e, D.n, D.h), at3(-8, D.n, D.h)); slated(at3(e, n, y), at3(e, s, y), at3(D.e, D.s, D.h), at3(D.e, D.n, D.h));
  const w = W + q, x = 2 * R.u - w, [n1, s1] = [N + 0.12, VR - 0.12], up = (u: number): number => y + (R.h - y) * (1 - Math.abs(u - R.u) / (R.u - w));
  out.push(hull(SLATE, [w, n1, EAVE - 0.3], [x, n1, EAVE - 0.3], [w, s1, EAVE - 0.3], [x, s1, EAVE - 0.3], [w, n1, y], [x, n1, y], [R.u, n1, R.h], [w, s1, y], [x, s1, y], [R.u, s1, R.h]));
  slated(at3(w, n1, y), at3(w, s1, y), at3(R.u, s1, R.h), at3(R.u, n1, R.h)); slated(at3(x, n1, y), at3(x, s1, y), at3(R.u, s1, R.h), at3(R.u, n1, R.h));
  fine.push(strap(at3(R.u, n1, R.h + 0.1), at3(R.u, s1, R.h + 0.1), 0.34, 0.16, LEAD));
  for (const f of APSE_SLATES) slated(...(f as CrystalPoint[]));
  const west = -10.9; out.push(hull(DECK, ...[D.h - 0.05, D.h + 0.05].flatMap((h) => [[west, D.n - 0.1, h], [D.e + 0.1, D.n - 0.1, h], [D.e + 0.1, D.s + 0.1, h], [west, D.s + 0.1, h]] as const)));
  fine.push(...range(27).map((i) => box(west + 0.4 + i, D.n, west + 0.43 + i, D.s, D.h, D.h + 0.09, '#6f7870')), ...([[[west, D.n], [D.e, D.n]], [[D.e, D.n], [D.e, D.s]], [[D.e, D.s], [west, D.s]]] as const).map(([a, b]) => strap(at3(a[0], a[1], D.h + 0.14), at3(b[0], b[1], D.h + 0.14), 0.22, 0.16, LEAD)));
  const pale = '#c6c8c5'; out.push(box(-8.2, 1.2, -5.6, 5.6, D.h, 22.9, pale), box(-3.6, -7.6, -1.4, -5.9, D.h, 22.6, pale), box(1.4, 4.6, 3.1, 6.2, D.h, 22.5, pale), box(5.2, -8.4, 7.4, -6.2, D.h, 22.05, '#aebdc4'));
  fine.push(...[[-7.6, 2.4], [-6.3, 2.4], [-7.6, 4.4], [-6.3, 4.4], [-2.5, -6.75], [2.25, 5.4]].map(([u, v]) => drum([u!, v!], 0.5, v! > 0 && u! < -5 ? 22.88 : 22.45, 0.5, v! > 0 && u! < -5 ? 22.98 : 22.65, '#5d6263', 10)), ...[[-1, 1], [4, -3], [13, 0], [8.6, 3.5]].map(([u, v]) => box(u!, v!, u! + 0.7, v! + 0.7, D.h, D.h + 0.42, '#dcdcd6')));
  for (const [u, v] of [[-9.85, 10.3], [-10.2, -6]] as const) out.push(...stack([u, v], up(u + 0.95)));
  out.push(box(9.4, -6.3, 11.8, -4.2, D.h, 23.4, RED), box(9.2, -6.5, 12, -4, 23.4, 23.75, STRING), box(9.45, -6.25, 11.75, -4.25, 23.75, 23.95, SMOOTH)); fine.push(...range(4).map((i) => box(9.7 + i * 0.55, -5.9, 10.05 + i * 0.55, -4.6, 23.95, 24.25, DARK)));
  const p: UV = [-9.85, 10.3]; out.push(rod(at3(...p, 24.9), at3(...p, 28.9), 0.05, '#d3d3ce')); fine.push(drum(p, 0.09, 28.85, 0.02, 29.05, '#4a4a46', 6));
  const fly = (s: number, h: number, t: number): readonly [number, number, number] => [p[0] + 0.07 + s * 0.8, p[1] + 0.16 * Math.sin(s * 3) + t, 28.55 - s * 0.55 - h];
  for (const [a, b, colour] of [[0, 0.55, '#b3222b'], [0.55, 1.65, '#dcdad4'], [1.65, 2.2, '#b3222b']] as const) out.push(hull(colour, ...[a, b].flatMap((s) => [0, 1.1].flatMap((h) => [-0.012, 0.012].map((t) => fly(s, h, t))))));
  fine.push(hull('#b3222b', ...([[0.8, 0.5], [1.1, 0.18], [1.4, 0.5], [1.1, 0.88]] as const).flatMap(([s, h]) => [-0.05, 0.05].map((t) => { const a = fly(0.55, h, t), b = fly(1.65, h, t), k = (s - 0.55) / 1.1; return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k] as const; }))));
  return [...out, ...nearOnly(fine)];
}
function stack([u, v]: UV, foot: number): RoofPart[] {
  const [a, b] = [0.75, 1.08], y0 = foot - 0.4, out: RoofPart[] = [box(u - a, v - b, u + a, v + b, y0, 21.6, RED), box(u - a - 0.08, v - b - 0.08, u + a + 0.08, v + b + 0.08, 21.5, 21.75, STRING), box(u - a + 0.2, v - b + 0.2, u + a - 0.2, v + b - 0.2, 21.7, 23.6, '#6a554d')];
  for (const du of [-0.42, 0.42]) for (const dv of [-0.74, 0, 0.74]) out.push(drum([u + du, v + dv], 0.33, 21.7, 0.33, 23.55, dv ? RED : SMOOTH, 10));
  out.push(box(u - a - 0.06, v - b - 0.06, u + a + 0.06, v + b + 0.06, 23.5, 23.85, STRING), hull('#4b4a49', [u - a - 0.12, v - b - 0.12, 23.85], [u + a + 0.12, v - b - 0.12, 23.85], [u + a + 0.12, v + b + 0.12, 23.85], [u - a - 0.12, v + b + 0.12, 23.85], [u, v - 0.35, 24.6], [u, v + 0.35, 24.6]));
  return out;
}
